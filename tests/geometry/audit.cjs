const { SpatialGrid, cast, coplanarPatch, meshFaces, PLANE_TOLERANCE } = require('./spatial.cjs');
const round = value => Number(value.toFixed(4));
const xyz = point => point.toArray().map(round);
const rank = { failure: 0, high: 1, review: 2 };

function collectMeshes(level, space) {
    const entries = [];
    const platforms = new Set(level.definition.platforms ?? []);
    const definitions = new Map([...(level.definition.environmentObjects ?? []), ...(level.definition.doors ?? []),
        ...platforms].map(item => [item.name ?? item.type, item]));
    const doors = new Set(level.doors.map(door => door.panel));
    for (const root of level.objects) {
        const definition = definitions.get(root.name);
        const finish = level.definition.surfaceFinishes?.[definition?.surfaceFinish];
        const asset = level.definition.modelCatalog?.[definition?.asset ?? finish?.asset];
        const model = definition?.model ?? asset?.model;
        const variant = definition?.modelVariant ?? asset?.modelVariant;
        // Mounted signs have separate backing and strap meshes. Their trim
        // belongs to the sign audit rather than the structural envelope.
        if (root.geometry?.type === 'PlaneGeometry' && root.material?.map?.isCanvasTexture) {
            continue;
        }
        root.traverseVisible(mesh => {
            if (!mesh.isMesh || !mesh.geometry.getAttribute('position')) {
                return;
            }
            const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            const groups = Array.isArray(mesh.material) ? mesh.geometry.groups : [{ start: 0, count: Infinity, materialIndex: 0 }];
            for (const { start, count, materialIndex } of groups) {
                const material = materials[materialIndex];
                if (!material?.visible || material.opacity < .99 || material.transparent || material.wireframe) {
                    continue;
                }
                const id = [level.areaId, root.name, ...(mesh === root ? [] : [mesh.name || mesh.type])].join('/');
                const structural = !doors.has(root) && (finish || (model
                    ? model.includes('/architecture/') && !/campus_|_identity\.glb|portrait|lantern/.test(model) &&
                        !/Fittings|Table|Chalk|Leaf/.test(variant ?? '')
                    : !definition || platforms.has(definition))) &&
                    !/plaque|notice|sign|lantern|portrait|tapestry|poster|wainscot|glazing/i.test(root.name);
                entries.push({ mesh, material, start, end: start + count, id,
                    area: level.areaId, model, variant, structural, space });
            }
        });
    }
    return entries;
}

function inspectSchool({ THREE, world, scene, config, manifest, walk, exemptions = [], all = false }) {
    const result = { counts: {}, findings: [], omittedAdvisories: 0, exemptions: [], routes: walk.routes };
    const candidates = new Map();
    const usedExemptions = new Map();
    const { playerRadius: radius, playerHeight: height, cameraHeight } = config;

    function record(kind, severity, point, sources, detail, pose, fields = {}) {
        const ids = sources.map(source => source.id ?? source).sort();
        const coordinates = xyz(point);
        const exemption = severity !== 'failure' && exemptions.find(rule => rule.kind === kind &&
            rule.sources.length === ids.length && rule.sources.slice().sort().every((id, i) => id === ids[i]) &&
            coordinates.every((value, axis) => value >= rule.min[axis] && value <= rule.max[axis]));
        if (exemption) {
            usedExemptions.set(exemption, (usedExemptions.get(exemption) ?? 0) + 1);
            return;
        }
        const key = JSON.stringify([kind, ids, fields.direction, fields.patch]);
        const previous = candidates.get(key);
        const matches = (previous?.samples ?? 0) + 1;
        if (previous && rank[previous.severity] <= rank[severity]) {
            previous.samples = matches;
            return;
        }
        candidates.set(key, { kind, severity, point: coordinates, sources, detail,
            ...(pose && { pose }), ...fields, samples: matches });
    }

    function sourceFor(face) {
        const { id, area, model, variant, material, space } = face.source;
        return { id, area, ...(model && { model, variant }), material: material.name || material.type,
            ...(material.color && { color: material.color.getHexString() }), triangle: face.index,
            normal: xyz(face.normal), space };
    }

    function scope(level) {
        return level === world.shortWay?.passage.level ? 'short-way' : 'school';
    }

    const levels = [...world.active.values()];
    if (world.shortWay) {
        levels.push(world.shortWay.passage.level);
        world.shortWay.passage.scene.updateMatrixWorld(true);
    }
    const colliders = levels.flatMap(level => level.solids);
    const doorChecks = inspectDoors(THREE, levels, record);
    for (const level of levels) {
        for (const door of level.doors) {
            level.swingDoor(door, 1);
        }
    }
    scene.updateMatrixWorld(true);
    const entries = levels.flatMap(level => collectMeshes(level, scope(level)));
    const allFaces = meshFaces(THREE, entries);
    const grid = new SpatialGrid();
    const routeGrid = new SpatialGrid();
    const structural = new SpatialGrid();
    for (const face of allFaces) {
        grid.insert(face);
        if (face.source.structural) {
            structural.insert(face);
        }
    }
    for (const sample of walk.samples) {
        routeGrid.insert({ sample, bounds: new THREE.Box3(sample.feet, sample.feet) });
    }

    function pose(eye, target, space) {
        return { eye: xyz(eye), target: xyz(target), space };
    }

    function support(point, level = world) {
        const start = point.clone();
        start.y += .15;
        const floor = level.getVerticalCollision(start, point.y - .32, radius, height);
        if (floor === null || level.isBlocked(new THREE.Vector3(point.x, floor + .001, point.z), radius, height)) {
            return null;
        }
        return floor;
    }

    function exposedFrom(face, point) {
        const nearby = new THREE.Box3(point.clone(), point.clone()).expandByScalar(3);
        const eyes = [...routeGrid.query(nearby)].map(({ sample }) => sample)
            .filter(sample => sample.space === face.source.space)
            .map(sample => sample.feet.clone().add(new THREE.Vector3(0, cameraHeight, 0)))
            .filter(eye => face.normal.dot(eye) > face.plane + .025)
            .sort((a, b) => a.distanceToSquared(point) - b.distanceToSquared(point));
        for (const eye of eyes.slice(0, 9)) {
            const target = point.clone().addScaledVector(face.normal, -.004);
            const [first] = cast(THREE, grid, eye, target, other => other.source.space === face.source.space);
            if (first && first.point.distanceTo(point) < .004) {
                return pose(eye, point, face.source.space);
            }
        }
        return null;
    }

    let pairs = 0;
    const scanned = new SpatialGrid();
    const overlapGroups = new Map();
    for (const a of allFaces.filter(face => face.source.structural)) {
        const region = a.bounds.clone().expandByScalar(PLANE_TOLERANCE);
        for (const b of scanned.query(region)) {
            if (a.source.space !== b.source.space) {
                continue;
            }
            pairs++;
            const overlap = coplanarPatch(a, b);
            if (!overlap) {
                continue;
            }
            const ids = [a.source.id, b.source.id].sort();
            const key = JSON.stringify([ids, Math.round(a.plane * 40), a.axes[2]]);
            if (!overlapGroups.has(key)) {
                overlapGroups.set(key, []);
            }
            // Keep the most substantial patches for visual reachability checks.
            const patches = overlapGroups.get(key);
            patches.push({ a, b, ...overlap });
            patches.sort((left, right) => right.area - left.area);
            patches.length = Math.min(patches.length, 4);
        }
        scanned.insert(a);
    }
    for (const patches of overlapGroups.values()) {
        const exposed = patches.map(patch => ({ ...patch, view: exposedFrom(patch.a, patch.point) }))
            .find(patch => patch.view);
        const { a, b, point, area, view } = exposed ?? patches[0];
        const boundary = a.source.area !== b.source.area;
        const finishDiffers = a.material.name !== b.material.name ||
            a.material.color?.getHex() !== b.material.color?.getHex() || a.material.map !== b.material.map;
        record(boundary ? 'cross-area-overlap' : 'coplanar-overlap',
            view && finishDiffers && area >= .025 ? 'high' : 'review', point,
            [sourceFor(a), sourceFor(b)], view ? 'Co-facing surfaces occupy the same exposed patch.' :
                'Co-facing faces overlap. No exposure was confirmed from a sampled route.', view,
            { areaSquareMetres: round(area), planeGapMetres: round(Math.abs(a.normal.dot(b.vertices[0]) - a.plane)),
                patch: a.axes[2] + '=' + round(a.vertices[0][a.axes[2]]) });
    }

    // These segments were taken after actual Player substeps. Traces at
    // three body heights test the axis and both sides of the swept footprint.
    for (const { from, to, space, grounded } of walk.segments) {
        const delta = to.clone().sub(from);
        const distance = Math.hypot(delta.x, delta.z);
        if (distance < .003 || distance > .4 || Math.abs(delta.y) > .25) {
            continue;
        }
        const side = new THREE.Vector3(delta.z, 0, -delta.x).normalize();
        for (const lateral of [0, -.75 * radius, .75 * radius]) {
            for (const elevation of [.26, .83, Math.min(1.52, height - .14)]) {
                const start = from.clone().addScaledVector(side, lateral);
                const end = to.clone().addScaledVector(side, lateral);
                start.y += elevation;
                end.y += elevation;
                const hits = cast(THREE, structural, start, end, face =>
                    face.source.space === space && Math.abs(face.normal.y) < .45, true);
                for (const { face, point } of hits) {
                    const eye = from.clone().addScaledVector(delta.clone().normalize(), -.65);
                    eye.y = from.y + cameraHeight;
                    const center = lateral === 0;
                    const detail = center ? 'The moving player axis crosses an opaque structural face.' :
                        'A side trace near the edge of the moving player footprint crosses a structural face.';
                    record('walkable-space-intrusion', grounded && center ? 'high' : 'review', point,
                        [sourceFor(face)], detail, pose(eye, point, space), { grounded });
                }
            }
        }
    }

    // Local phantom and unsupported-floor checks are useful away from the
    // recorded routes as well. They remain advisory without route evidence.
    for (const face of allFaces) {
        if (face.source.space !== 'school' || !face.source.structural || Math.abs(face.normal.y) > .18 ||
            face.bounds.max.y - face.bounds.min.y < .45) {
            continue;
        }
        const point = face.vertices[0].clone().add(face.vertices[1]).add(face.vertices[2]).divideScalar(3);
        const feet = point.clone();
        feet.y -= .65;
        const floor = support(feet);
        if (floor === null || point.y < floor + .22 || point.y > floor + height) {
            continue;
        }
        feet.y = floor;
        const sideFloorsAgree = [-1, 1].every(sign => {
            const sideY = support(feet.clone().addScaledVector(face.normal, sign * (radius + .12)));
            return sideY !== null && Math.abs(sideY - floor) <= .08;
        });
        if (sideFloorsAgree) {
            const view = exposedFrom(face, point);
            record('visible-wall-without-matching-collision', view ? 'high' : 'review', point, [sourceFor(face)],
                'There is a clear standing envelope and support on both sides of an opaque wall face.', view);
        }
    }

    for (const { feet, space, grounded } of walk.samples) {
        if (!grounded) {
            continue;
        }
        const headBottom = feet.clone().add(new THREE.Vector3(0, .65, 0));
        const eye = feet.clone().add(new THREE.Vector3(0, cameraHeight, 0));
        const [overhead] = cast(THREE, structural, headBottom, feet.clone().add(new THREE.Vector3(0, height - .08, 0)),
            face => face.source.space === space && face.normal.y < -.45);
        if (overhead) {
            record('headroom-intrusion', 'high', overhead.point, [sourceFor(overhead.face)],
                'An opaque downward-facing structural surface intersects standing clearance along a grounded route.',
                exposedFrom(overhead.face, overhead.point) ?? pose(eye, overhead.point, space));
        }
        const origin = feet.clone().add(new THREE.Vector3(0, .18, 0));
        const target = feet.clone().add(new THREE.Vector3(0, -.16, 0));
        const [hit] = cast(THREE, grid, origin, target, face => face.source.space === space && face.normal.y > .4);
        if (hit && Math.abs(hit.point.y - feet.y) < .085) {
            continue;
        }
        const solids = colliders.filter(solid => Math.abs(solid.maxY - feet.y) < .015 && solid.overlapsFootprint(feet, radius));
        // On stairs the player's centre can precede the riser by almost a full
        // radius. Probe just inside the footprint of the actual supporting solid.
        const reachesFloor = solids.some(solid => {
            const x = Math.max(solid.minX + .001, Math.min(feet.x, solid.maxX - .001));
            const z = Math.max(solid.minZ + .001, Math.min(feet.z, solid.maxZ - .001));
            const offset = new THREE.Vector3(x - feet.x, 0, z - feet.z);
            return cast(THREE, grid, origin.clone().add(offset), target.clone().add(offset),
                face => face.source.space === space && face.normal.y > .4)
                .some(hit => Math.abs(hit.point.y - feet.y) < .085);
        });
        if (!reachesFloor) {
            record('unsupported-visible-floor', 'review', feet, [...solids.map(solid => solid.id), ...(hit ? [sourceFor(hit.face)] : [])],
                'A grounded Player sample has no matching visible floor under the swept footprint.',
                pose(feet.clone().add(new THREE.Vector3(.4, cameraHeight, 0)), feet, space));
        }
    }

    let seamProbes = 0;
    for (const { from, to, aperture } of manifest.connections) {
        const { plane, axis, min, max, floor } = aperture;
        const span = max - min;
        for (const fraction of [.22, .5, .78]) {
            if (Math.min(fraction, 1 - fraction) * span < radius) {
                continue;
            }
            const offset = min + span * fraction;
            const point = new THREE.Vector3(axis === 'x' ? plane : offset, floor, axis === 'z' ? plane : offset);
            const left = point.clone();
            const right = point.clone();
            left[axis] -= .38;
            right[axis] += .38;
            seamProbes++;
            const heights = [left, point, right].map(position => support(position));
            const eye = left.clone();
            eye.y += cameraHeight;
            if (heights.some(y => y === null) || Math.max(...heights) - Math.min(...heights) > config.maxStepHeight) {
                record('boundary-floor-or-clearance', fraction === .5 ? 'high' : 'review', point, [from, to],
                    'Support or body clearance is discontinuous across the declared aperture.', pose(eye, right, 'school'), { heights });
            }
            for (const [index, sample] of [left, point, right].entries()) {
                if (heights[index] === null) {
                    continue;
                }
                const feet = sample.clone();
                feet.y = heights[index];
                const floor = cast(THREE, grid, feet.clone().add(new THREE.Vector3(0, .09, 0)),
                    feet.clone().add(new THREE.Vector3(0, -.09, 0)),
                    face => face.source.space === 'school' && face.normal.y > .4);
                if (!floor.length) {
                    record('boundary-floor-render-gap', 'review', feet, [from, to],
                        'The aperture has collision support with no matching visible floor within 0.09 m.',
                        pose(eye, feet, 'school'));
                }
            }
            const aim = right.clone();
            aim.y += cameraHeight;
            const filter = face =>
                face.source.space === 'school' && (face.source.area === from || face.source.area === to);
            const hit = cast(THREE, structural, eye, aim, filter)[0] ?? cast(THREE, structural, aim, eye, filter)[0];
            if (hit && fraction === .5) {
                record('boundary-visible-obstruction', 'high', hit.point, [sourceFor(hit.face), from, to],
                    'An opaque structural face blocks the centre of a declared ordinary opening.', pose(eye, aim, 'school'));
            }
        }
    }

    const portalMouths = world.shortWay ? [...world.shortWay.hall.apertureMouths, ...world.shortWay.passage.mouths] : [];
    for (const [direction, mouth] of portalMouths.entries()) {
        const exit = mouth.destination;
        const sample = mouth.origin.clone().addScaledVector(mouth.right, .17).addScaledVector(mouth.up, .8);
        if (exit.mapPoint(mouth.mapPoint(sample)).distanceTo(sample) > 1e-6 ||
            exit.mapDirection(mouth.mapDirection(mouth.normal)).distanceTo(mouth.normal) > 1e-6) {
            record('nonreciprocal-portal', 'failure', sample, [mouth.space.id, exit.space.id], 'Portal pose fails to round-trip.', null, { direction });
        }
        for (const lateral of [-.36, 0, .36]) {
            const eye = mouth.origin.clone().addScaledVector(mouth.normal, -1.2).addScaledVector(mouth.right, lateral)
                .addScaledVector(mouth.up, Math.min(cameraHeight, mouth.height * .8));
            for (const elevation of [.45, 1.13, 1.67]) {
                const target = mouth.origin.clone().addScaledVector(mouth.up, elevation);
                const mapped = mouth.mapPoint(target);
                const remoteEye = mouth.mapPoint(eye);
                const forward = mapped.clone().sub(remoteEye).normalize();
                const end = mapped.clone().addScaledVector(forward, .11);
                const remoteSpace = scope(exit.space.level);
                const [hit] = cast(THREE, grid, mapped.clone().addScaledVector(forward, .0002), end,
                    face => face.source.space === remoteSpace);
                if (hit && exit.distance(hit.point) < -.0001) {
                    record('unexpected-portal-occluder', 'high', hit.point, [sourceFor(hit.face)],
                        'A visible opaque face sits just inside the receiving clip plane.', pose(eye, target, scope(mouth.space.level)),
                        { direction, entrance: xyz(mouth.origin), clippingPlane: xyz(exit.origin) });
                }
            }
        }
    }

    const ordered = [...candidates.values()].sort((a, b) => rank[a.severity] - rank[b.severity] ||
        a.kind.localeCompare(b.kind) || b.samples - a.samples);
    const visibleAdvisories = new Map();
    for (const finding of ordered) {
        const previous = visibleAdvisories.get(finding.kind) ?? 0;
        if (!all && finding.severity === 'review' && (!finding.pose || previous >= 8)) {
            result.omittedAdvisories++;
        } else {
            result.findings.push(finding);
            if (finding.severity === 'review') {
                visibleAdvisories.set(finding.kind, previous + 1);
            }
        }
    }
    result.exemptions = exemptions.map(rule => ({ ...rule, matches: usedExemptions.get(rule) ?? 0 }));
    result.counts = { areas: world.active.size, meshes: new Set(entries.map(entry => entry.mesh)).size,
        triangles: allFaces.length, broadPhasePairs: pairs, colliders: colliders.length,
        routeSamples: walk.samples.length, routeSegments: walk.segments.length, doorPoses: doorChecks,
        ordinaryBoundaries: manifest.connections.length, seamProbes, directedPortals: portalMouths.length };
    return result;
}

function inspectDoors(THREE, levels, record) {
    let checks = 0;
    for (const level of levels) {
        for (const solid of level.solids) {
            const axes = ['X', 'Y', 'Z'];
            if (axes.some(axis => !Number.isFinite(solid['min' + axis]) ||
                !Number.isFinite(solid['max' + axis]) || solid['min' + axis] >= solid['max' + axis])) {
                record('invalid-collider', 'failure', new THREE.Vector3(solid.minX, solid.minY, solid.minZ),
                    [solid.id], 'Collider has invalid or zero-size bounds.');
            }
        }
        for (const door of level.doors) {
            for (const swing of [0, -1, 1]) {
                if (swing) {
                    level.swingDoor(door, swing);
                } else {
                    level.closeDoor(door);
                }
                door.panel.updateMatrixWorld(true);
                const visual = new THREE.Box3();
                door.panel.traverseVisible(mesh => {
                    if (mesh.isMesh && mesh.material.visible) {
                        mesh.geometry.computeBoundingBox();
                        visual.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
                    }
                });
                const parts = level.solids.slice(door.solidIndex, door.solidIndex + door.parts.length);
                const axes = ['X', 'Y', 'Z'];
                const differences = axes.map((axis, index) => Math.max(
                    Math.abs(visual.min.getComponent(index) - Math.min(...parts.map(part => part['min' + axis]))),
                    Math.abs(visual.max.getComponent(index) - Math.max(...parts.map(part => part['max' + axis])))));
                checks++;
                if (visual.isEmpty() || differences.some(value => value > .16)) {
                    const point = door.panel.position.clone();
                    const eye = point.clone().add(new THREE.Vector3(.8, .4, 1.4));
                    record('door-render-collider-mismatch', 'review', point, [door.id, ...parts.map(part => part.id)],
                        'The rendered leaf and the collider extent differ by more than 0.16 m.',
                        { eye: xyz(eye), target: xyz(point), space: 'school' },
                        { direction: swing, deltaMetres: differences.map(round) });
                }
            }
            level.closeDoor(door);
        }
    }
    return checks;
}

module.exports = { inspectSchool };
