function makeSchoolDoorways(doorways, space, world) {
    return doorways.flatMap(pair => {
        const [a, b] = pair.map(frame => {
            const mouth = new Threshold({ ...frame, space });
            mouth.collision = world;
            mouth.exitOnly = frame.exitOnly;
            mouth.enabled = pair.enabled;
            if (pair.onCross) {
                mouth.onCross = () => pair.onCross(frame);
            }
            // Prefetch may make both rooms resident while a physical door
            // is still locked. The same release gates traversal and drawing.
            mouth.ready = () => pair.enabled?.() !== false && !pair.preloading?.() &&
                pair.every(({ areaId }) => world.active.has(areaId));
            mouth.visibleFrom = eye => !frame.exitOnly && !pair.preloading?.() && withinRegion(eye, frame.view, 1.8);
            return mouth;
        });
        a.connect(b);
        b.connect(a);
        return [a, b];
    });
}

function renderThresholds(link, renderer, camera, spaces, renderPass) {
    if (!link.apertures) {
        link.apertures = new ApertureRenderer(renderer, spaces);
    }
    const originalNear = camera.near;
    camera.near = .015;
    camera.updateProjectionMatrix();
    try {
        link.apertures.render(link.space, camera, renderPass);
    } finally {
        camera.near = originalNear;
        camera.updateProjectionMatrix();
        // Also hide the surfaces from ordinary exterior scene renders.
        for (const mouth of spaces[0].apertureMouths) {
            mouth.surface.visible = false;
            mouth.nearSurface.visible = false;
        }
    }
}

// The local passage belongs to the streamed hall but has its own coordinates.
class ShortWay {
    constructor(level, scene, config, doorways = [], world) {
        const { length, mouths } = level.definition.shortWay;
        const width = mouths[0].width;
        const height = mouths[0].height;
        const passageScene = new THREE.Scene();
        passageScene.background = new THREE.Color(0x75644d);
        passageScene.add(new THREE.HemisphereLight(0xffecc4, 0x8c8276, .92));
        const light = new THREE.DirectionalLight(0xffdfab, .42);
        light.position.set(2, 5, 4);
        passageScene.add(light);

        const { models, definition: { surfaceFinishes, modelCatalog } } = level;
        const floor = { name: 'Short Way flags', x: 0, y: -.26, z: length / 2,
            width, height: .26, depth: length, surfaceFinish: 'flags' };
        const wall = { y: 0, z: length / 2, width: .24, height, depth: length, surfaceFinish: 'ashlar' };
        const passageLevel = new Level({
            solidRendering: true, surfaceFinishes, modelCatalog,
            platforms: [floor,
                { ...wall, name: 'Short Way west wall', x: -(width + wall.width) / 2 },
                { ...wall, name: 'Short Way east wall', x: (width + wall.width) / 2 },
                { ...floor, name: 'Short Way ceiling', y: height, surfaceFinish: 'ashlar' }
            ]
        }, config, models, 'short-way');
        passageLevel.build(passageScene);
        this.hall = { id: level.areaId, scene, level, mouths: [] };
        this.passage = { id: 'short-way', scene: passageScene, level: passageLevel, mouths: [] };
        this.space = this.hall;
        for (const [index, { x, y, z, axis, plane, width, height }] of mouths.entries()) {
            const alongZ = axis === 'z';
            // The threshold is at the outer face, beyond the stone reveal.
            const outward = Math.sign(plane - (alongZ ? z : x));
            const source = new Threshold({ space: this.hall, x: alongZ ? x : plane, y,
                z: alongZ ? plane : z, normalX: alongZ ? 0 : outward, normalZ: alongZ ? outward : 0, width, height });
            const target = new Threshold({ space: this.passage, x: 0, z: index ? length : 0,
                normalX: 0, normalZ: index ? 1 : -1, width, height });
            source.connect(target);
            target.connect(source);
            this.hall.mouths.push(source);
            this.passage.mouths.push(target);
        }
        this.hallRoom = level.rooms.find(room => room.id === level.areaId).bounds;
        this.doorways = makeSchoolDoorways(doorways, this.hall, world);
        this.hall.apertureMouths = [...this.hall.mouths, ...this.doorways];
    }

    get localLevel() {
        return this.space === this.passage ? this.passage.level : null;
    }

    render(renderer, camera, drawSelf) {
        const { x, z } = camera.position;
        const { minX, maxX, minZ, maxZ } = this.hallRoom;
        // Include the full door reveals beyond the registered room bounds.
        const inHall = x >= minX && x <= maxX + .36 && z >= minZ && z <= maxZ + .36;
        // A player looking in through either conventional opening can still
        // see the remote views on the other side of the room.
        const inWestLobby = x >= 49.5 && x < minX && z >= 41.55 && z <= 46.25;
        const inBookLink = x >= 62.75 && x <= 65.25 && z > maxZ && z <= 48.7;
        const inServiceEntrance = x > maxX && x <= 84 && z >= 30.525 && z <= 32.775;
        const atDoorway = this.doorways.some(mouth => mouth.ready() && mouth.visibleFrom(camera.position));
        if (!this.localLevel && !inHall && !inWestLobby && !inBookLink && !inServiceEntrance && !atDoorway) {
            return false;
        }
        // A two-hop view through the passage returns to the actual Hall.
        // A balcony or tower pass can never expose the first-person figure.
        const renderPass = drawSelf && this.space === this.hall ? (space, entrance, depth, draw) => {
            if (depth === 2 && space === this.hall && this.hall.mouths.includes(entrance)) {
                drawSelf(space.scene, draw);
            } else {
                draw();
            }
        } : undefined;
        renderThresholds(this, renderer, camera, [this.hall, this.passage], renderPass);
        return true;
    }

    dispose() {
        this.apertures?.dispose();
        this.passage.level.clear(this.passage.scene);
    }
}
