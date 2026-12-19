const GLOBAL_LIGHTING = Symbol('school lighting');
const AREA_KEEP_MS = 500;
const AREA_APPROACH_MARGIN = 2;

class World {
    constructor(school, config, levelsUrl, runAreaWork = work => work()) {
        this.school = school;
        this.initialAreaIds = school.initialActiveAreaIds ?? [school.initialAreaId];
        this.config = config;
        this.runAreaWork = runAreaWork;
        this.cache = new ModelCache(levelsUrl);
        const registry = registerSchoolAreas(school);
        this.areas = registry.areas;
        this.rooms = registry.rooms;
        this.roomNumbers = registry.roomNumbers;
        this.active = new Map();
        this.debugView = false;
        this.disposed = false;
    }

    area(id) {
        const area = this.areas.get(id);
        if (!area) {
            throw new Error(`Unknown area: ${id}`);
        }
        return area;
    }

    loadArea(id) {
        const area = this.area(id);
        if (this.disposed) {
            throw new Error('World is disposed');
        }
        if (area.status !== 'unloaded') {
            return area.pending ?? Promise.resolve(area.level);
        }
        area.status = 'loading';
        const models = this.cache.prepare(area.definition);
        const finish = area.definition.lighting?.finish;
        const residents = this.inhabitants?.prepareArea?.(id);
        const ready = Promise.all([models, residents, finish && this.lighting?.prepareFinish(finish)]);
        const pending = ready.then(() => {
            if (area.pending !== pending) {
                throw new Error(`Area load cancelled: ${id}`);
            }
            return this.runAreaWork(() => this.#buildArea(id));
        }).finally(() => {
            if (area.pending === pending) {
                area.pending = null;
                if (!area.level) {
                    area.status = 'unloaded';
                }
            }
        });
        area.pending = pending;
        return pending;
    }

    #buildArea(id) {
        const area = this.area(id);
        const level = new Level(area.definition, this.config, this.cache.modelsFor(area.definition), id, this.roomNumbers);
        try {
            level.build();
            for (const door of level.doors) {
                if (area.doors.has(door.id)) {
                    level.swingDoor(door, area.doors.get(door.id));
                }
            }
        } catch (error) {
            level.clear();
            throw error;
        }
        area.level = level;
        area.status = 'loaded';
        return level;
    }

    attach(scene, lighting, inhabitants) {
        if (this.disposed || this.scene) {
            throw new Error('World cannot be attached twice or after disposal');
        }
        this.scene = scene;
        this.lighting = lighting;
        this.inhabitants = inhabitants;
        const schoolSpace = { id: 'school', scene };
        schoolSpace.apertureMouths = makeSchoolDoorways(this.school.doorways ?? [], schoolSpace, this);
        this.schoolDoorways = { space: schoolSpace };
        lighting.register(GLOBAL_LIGHTING, this.school.globalLighting);
    }

    activateArea(id) {
        const area = this.area(id);
        if (area.status === 'active') {
            return;
        }
        if (area.status !== 'loaded' || !this.lighting) {
            throw new Error(`Area is not ready for activation: ${id}`);
        }
        const { level } = area;
        if (level.debugView !== this.debugView) {
            level.toggleDebugView();
        }
        this.lighting.register(id, area.definition.lighting, level);
        try {
            for (const object of level.objects) {
                this.scene.add(object);
            }
            this.machines?.activate(id, level);
            this.railway?.activate(id, level);
            this.inhabitants?.activate(id, area.definition.inhabitants, this.debugView, level);
            if (level.definition.shortWay) {
                this.shortWay = new ShortWay(level, this.scene, this.config, this.school.doorways, this);
                this.schoolDoorways.apertures?.dispose();
                this.schoolDoorways.apertures = null;
            }
        } catch (error) {
            this.railway?.deactivate(id);
            this.machines?.deactivate(id);
            this.inhabitants?.deactivate(id);
            for (const object of level.objects) {
                this.scene.remove(object);
            }
            this.lighting.release(id);
            throw error;
        }
        this.active.set(id, level);
        area.status = 'active';
    }

    deactivateArea(id) {
        const area = this.area(id);
        if (!this.active.delete(id)) {
            return;
        }
        this.railway?.deactivate(id);
        this.machines?.deactivate(id);
        this.inhabitants?.deactivate(id);
        if (this.shortWay?.hall.level === area.level) {
            this.shortWay.dispose();
            this.shortWay = null;
        }
        const schoolDoorways = this.schoolDoorways;
        if (schoolDoorways.apertures && !schoolDoorways.space.apertureMouths.some(mouth => mouth.ready())) {
            schoolDoorways.apertures.dispose();
            schoolDoorways.apertures = null;
        }
        for (const object of area.level.objects) {
            this.scene.remove(object);
        }
        this.lighting.release(id);
        area.status = 'loaded';
    }

    unloadArea(id) {
        const area = this.area(id);
        this.deactivateArea(id);
        area.pending = null;
        area.streaming = null;
        area.loadError = null;
        area.keepUntil = 0;
        area.level?.clear();
        area.level = null;
        area.status = 'unloaded';
    }

    updateResidency(position, now, movementReach) {
        let blockedArea = null;
        // Prefetch both approaches before crossing. Once inside, local passage
        // coordinates have no meaning in the ordinary school area rectangles.
        const mouths = this.shortWay?.hall.mouths ?? [];
        const distance = Math.min(...mouths.map(({ origin }) =>
            Math.hypot(origin.x - position.x, origin.z - position.z)));
        const endpoints = mouths.map(mouth => mouth.origin);
        const requiredAnchors = this.shortWay?.localLevel ? endpoints : [position];
        if (!this.shortWay?.localLevel && distance <= movementReach) {
            requiredAnchors.push(...endpoints);
        }
        const approachAnchors = distance < 4 ? [...requiredAnchors, ...endpoints] : [...requiredAnchors];
        const doorwayRequired = new Set();
        const doorwayApproaches = new Set();
        if (!this.shortWay?.localLevel) {
            for (const pair of this.school.doorways ?? []) {
                if (pair.enabled?.() === false) {
                    continue;
                }
                for (const [index, source] of pair.entries()) {
                    const destination = pair[1 - index];
                    if (!pair.preloading?.() && withinRegion(position, source.view, movementReach)) {
                        doorwayRequired.add(destination.areaId);
                        approachAnchors.push(destination);
                    } else if (withinRegion(position, source.view, AREA_APPROACH_MARGIN)) {
                        doorwayApproaches.add(destination.areaId);
                        approachAnchors.push(destination);
                    }
                }
            }
        }
        const nearby = (anchors, regions, margin) => anchors.some(anchor =>
            regions.some(region => withinRegion(anchor, region, margin)));
        for (const [id, area] of this.areas) {
            if (!area.required) {
                continue;
            }
            // Include all positions the player could reach during the upcoming physics step.
            const required = doorwayRequired.has(id) || nearby(requiredAnchors, area.required, movementReach);
            if (required || doorwayApproaches.has(id) || nearby(approachAnchors, area.approaches) ||
                nearby(approachAnchors, area.required, AREA_APPROACH_MARGIN)) {
                area.keepUntil = now + AREA_KEEP_MS;
                this.streamArea(id);
            } else if (now >= (area.keepUntil ?? 0) && (area.status !== 'unloaded' || area.loadError)) {
                this.unloadArea(id);
            }
            if (required && area.status !== 'active') {
                blockedArea ??= id;
            }
        }
        return blockedArea;
    }

    streamArea(id) {
        const area = this.area(id);
        if (area.status === 'active' || area.loadError || area.streaming) {
            return area.streaming;
        }
        const pending = this.loadArea(id).then(() => {
            if (area.streaming === pending) {
                this.runAreaWork(() => this.activateArea(id));
            }
        }).catch(error => {
            if (area.streaming === pending) {
                area.loadError = error;
                console.error(`Could not load passage to ${id}`, error);
            }
        }).finally(() => {
            if (area.streaming === pending) {
                area.streaming = null;
            }
        });
        area.streaming = pending;
        return pending;
    }

    passageState(id) {
        const area = this.area(id);
        return area.status === 'active' ? 'ready' : area.loadError ? 'failed' : 'loading';
    }

    retryPassage(id) {
        this.area(id).loadError = null;
        return this.streamArea(id);
    }

    requiredAreasAt(position, movementReach) {
        const areas = new Set([...this.areas].filter(([, area]) =>
            area.required?.some(region => withinRegion(position, region, movementReach))).map(([id]) => id));
        for (const pair of this.school.doorways ?? []) {
            if (pair.enabled?.() !== false && !pair.preloading?.()) {
                for (const [index, frame] of pair.entries()) {
                    if (withinRegion(position, frame.view, movementReach)) {
                        areas.add(pair[1 - index].areaId);
                    }
                }
            }
        }
        return [...areas];
    }

    resetDoors(departure) {
        for (const [areaId, area] of this.areas) {
            area.doors.clear();
            for (const door of area.level?.doors ?? []) {
                if (areaId === departure.areaId && areaObjectKey('door', door.definition) === departure.doorId) {
                    area.level.swingDoor(door, departure.swing);
                    area.doors.set(door.id, departure.swing);
                } else if (door.isOpen) {
                    area.level.closeDoor(door);
                }
            }
        }
    }

    reset() {
        if (this.disposed) {
            throw new Error('World is disposed');
        }
        for (const [id, area] of this.areas) {
            this.unloadArea(id);
            area.doors.clear();
        }
        for (const id of this.initialAreaIds) {
            this.#buildArea(id);
            this.activateArea(id);
        }
    }

    dispose() {
        this.disposed = true;
        for (const id of this.areas.keys()) {
            this.unloadArea(id);
        }
        this.schoolDoorways?.apertures?.dispose();
        this.lighting?.dispose();
        this.cache.dispose();
    }

    toggleDebugView() {
        if (!this.school.areas.some(area => area.definition.solidRendering)) {
            return false;
        }
        this.debugView = !this.debugView;
        this.inhabitants?.update(0, this.debugView);
        for (const level of this.active.values()) {
            level.toggleDebugView();
        }
        this.lighting.setDebugView(this.debugView);
        return true;
    }

    crossThreshold(player, axis, distance) {
        const link = this.shortWay ?? this.schoolDoorways;
        return link ? moveThroughThreshold(link, player, axis, distance, this) : null;
    }

    renderPortals(renderer, camera, drawSelf) {
        if (this.shortWay) {
            return this.shortWay.render(renderer, camera, drawSelf);
        }
        const link = this.schoolDoorways;
        if (link.space.apertureMouths.some(mouth => mouth.ready() && mouth.visibleFrom(camera.position))) {
            renderThresholds(link, renderer, camera, [link.space]);
            return true;
        }
        return false;
    }

    resetLocalSpace() {
        if (this.shortWay) {
            this.shortWay.space = this.shortWay.hall;
        }
    }

    isBlocked(position, radius, height, includePeople = true) {
        if (this.shortWay?.localLevel) {
            return this.shortWay.localLevel.isBlocked(position, radius, height);
        }
        if (includePeople && this.inhabitants?.blocks?.(position, radius, height)) {
            return true;
        }
        for (const level of this.active.values()) {
            if (level.isBlocked(position, radius, height)) {
                return true;
            }
        }
        return false;
    }

    getStepHeight(position, radius, height, maxStepHeight) {
        if (this.shortWay?.localLevel) {
            return this.shortWay.localLevel.getStepHeight(position, radius, height, maxStepHeight);
        }
        let highest = position.y;
        for (const level of this.active.values()) {
            highest = Math.max(highest, level.getStepHeight(position, radius, height, Infinity) ?? highest);
        }
        return highest > position.y && highest - position.y <= maxStepHeight + CONTACT_TOLERANCE ? highest : null;
    }

    getVerticalCollision(position, targetY, radius, height) {
        if (this.shortWay?.localLevel) {
            return this.shortWay.localLevel.getVerticalCollision(position, targetY, radius, height);
        }
        let contact = null;
        const nearest = targetY > position.y ? Math.min : Math.max;
        for (const level of this.active.values()) {
            const face = level.getVerticalCollision(position, targetY, radius, height);
            if (face !== null) {
                contact = contact === null ? face : nearest(face, contact);
            }
        }
        return contact;
    }

    soundscape(position) {
        if (this.shortWay?.localLevel) {
            return 'tower';
        }
        // Bounds work for departure checkpoints even before a door opens.
        for (const level of this.active.values()) {
            for (const { id, kind, bounds } of level.rooms) {
                if (bounds && bounds.checkCollision(position, .01, .1)) {
                    if (kind === 'reading') {
                        return 'library';
                    }
                    if (kind === 'classroom' && id !== 'bell-chamber') {
                        return 'classroom';
                    }
                }
            }
        }
        if (position.x > 530 && position.z > 32) {
            return 'greenhouse';
        }
        if (position.x > 465) {
            return 'hall';
        }
        if (position.x > 220 && position.z > 18) {
            return 'station';
        }
        if (position.x > 130 && this.machines) {
            return position.z > 14 ? 'foundry' : 'laundry';
        }
        return this.school.soundscapes?.find(({ areaId, bounds }) =>
            this.active.has(areaId) && withinRegion(position, bounds))?.name ?? 'corridors';
    }

    soundSource({ x, y, z }, room, sound) {
        // A lesson belongs on the far side of a classroom door, even
        // when the player cannot see it. Use only currently loaded areas.
        if ((room === 'east' || room === 'corridors') && sound !== 'passing') {
            let nearest = 18;
            let origin;
            for (const level of this.active.values()) {
                for (const { definition: door } of level.doors) {
                    if (Math.abs(door.y - y) > 1.6) {
                        continue;
                    }
                    const distance = Math.hypot(door.x - x, door.z - z);
                    if (distance >= nearest) {
                        continue;
                    }
                    const target = level.rooms.find(r => r.id === door.roomId);
                    if (sound !== 'close' && target?.kind !== 'classroom') {
                        continue;
                    }
                    const b = target?.bounds;
                    nearest = distance;
                    origin = b && sound !== 'close' ?
                        { x: (b.minX + b.maxX) / 2, z: (b.minZ + b.maxZ) / 2 } : { x: door.x, z: door.z };
                }
            }
            if (origin) {
                return origin;
            }
        }
        if (room === 'cloister' && sound !== 'bird') {
            return { x: 2.5, z: Math.max(4, Math.min(28, z + (z < 18 ? 6 : -6))) };
        }
        const angle = Math.random() * Math.PI * 2;
        const range = room === 'courtyard' || room === 'hall' ? 6 + Math.random() * 4 : 2 + Math.random() * 2;
        return { x: x + range * Math.cos(angle), z: z + range * Math.sin(angle) };
    }

    // Segment against the same wall and moving door boxes as Player.
    // Query on a sound onset, never for every frame of a moving source.
    soundBlocked({ x, y, z }, source, ignore) {
        const dx = source.x - x;
        const dz = source.z - z;
        const ear = y + 1.55;
        for (const level of this.active.values()) {
            for (const wall of level.solids) {
                if (ignore?.has(wall) || ear <= wall.minY || ear >= wall.maxY ||
                    Math.max(x, source.x) < wall.minX || Math.min(x, source.x) > wall.maxX ||
                    Math.max(z, source.z) < wall.minZ || Math.min(z, source.z) > wall.maxZ) {
                    continue;
                }
                const nearX = dx ? ((dx > 0 ? wall.minX : wall.maxX) - x) / dx : 0;
                const farX = dx ? ((dx > 0 ? wall.maxX : wall.minX) - x) / dx : 1;
                const nearZ = dz ? ((dz > 0 ? wall.minZ : wall.maxZ) - z) / dz : 0;
                const farZ = dz ? ((dz > 0 ? wall.maxZ : wall.minZ) - z) / dz : 1;
                if (Math.max(nearX, nearZ, 0) < Math.min(farX, farZ, 1)) {
                    return true;
                }
            }
        }
        return false;
    }

    footstepSurface({ x, y, z }) {
        if (this.shortWay?.localLevel) {
            return 'stone';
        }
        // Thin finishes in the authored GLBs sit on top of the real
        // supporting floor. They have no additional collision volume.
        if (Math.abs(y) < .035 && (
            (x >= -19.51 && x <= -16.31 && z >= 30.56 && z <= 34.7) ||
            (x >= 41.19 && x <= 44 && z >= 62.87 && z <= 65.2))) {
            return 'carpet';
        }
        if (Math.abs(y + .13) < .035 && x >= 49.5 && x <= 76.7 && z >= 51.3 && z <= 70.5 &&
            (x <= 50.28 || x >= 75.92 || z <= 52.03 || z >= 69.77)) {
            return 'gravel';
        }
        for (const level of this.active.values()) {
            const floor = level.solids.find(solid => solid.stepSurface && Math.abs(solid.maxY - y) < .035 &&
                x >= solid.minX && x <= solid.maxX && z >= solid.minZ && z <= solid.maxZ);
            if (floor) {
                return floor.stepSurface;
            }
        }
        return 'stone';
    }

    getEnteredRoomId(position) {
        if (this.shortWay?.localLevel) {
            return null;
        }
        for (const level of this.active.values()) {
            const id = level.getEnteredRoomId(position);
            if (id !== null) {
                return id;
            }
        }
        return null;
    }

    canConfirmArrival(position) {
        return !this.shortWay?.localLevel &&
            Array.from(this.active.values()).some(level => level.canConfirmArrival(position));
    }

    nearbyDoor(position) {
        if (this.shortWay?.localLevel) {
            return null;
        }
        let nearest = null;
        for (const level of this.active.values()) {
            const door = level.getNearbyDoor(position);
            if (door) {
                const { x, y, z } = door.definition;
                if (this.machines && this.soundBlocked(position, door.definition,
                    new Set(level.solids.slice(door.solidIndex, door.solidIndex + door.parts.length)))) {
                    continue;
                }
                const distance = Math.hypot(position.x - x, position.y - y, position.z - z);
                if (!nearest || distance < nearest.distance || (distance === nearest.distance && door.id < nearest.door.id)) {
                    nearest = { level, door, distance };
                }
            }
        }
        return nearest;
    }

    canOpenDoor(position) {
        return this.nearbyDoor(position) !== null;
    }

    openDoor(position, onOpen) {
        const candidate = this.nearbyDoor(position);
        if (!candidate) {
            return false;
        }
        const { level, door } = candidate;
        const swing = level.swingDirection(door, position);
        level.swingDoor(door, swing);
        this.area(level.areaId).doors.set(door.id, swing);
        onOpen?.(door.definition);
        return true;
    }
}
