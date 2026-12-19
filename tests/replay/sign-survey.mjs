// Sent by value through CDP. This has no dependency on a game's build or
// physics rate. Test only the scene occupied by the eye, never an offscreen
// passage render composited through an aperture in a different space.
export function survey(game, T) {
    const world = game.world;
    const passage = world.shortWay?.localLevel;
    const scene = passage ? world.shortWay.passage.scene : game.scene;
    const camera = game.player.camera;
    const eye = camera.getWorldPosition(new T.Vector3());
    scene.updateMatrixWorld(true);
    const faces = [], solids = [], findings = [];
    const matrix = new T.Matrix4();
    const proxy = new T.Mesh();
    const ray = new T.Raycaster();
    const v = new T.Vector3();
    const round = v => v.toArray().map(x => +x.toFixed(5) || 0);
    const solid = (mesh, pose) => {
        const box = mesh.geometry.boundingBox.clone().applyMatrix4(pose);
        if (box.distanceToPoint(eye) < 18) {
            solids.push({ mesh, pose, box });
        }
    };
    scene.traverseVisible(mesh => {
        if (!mesh.isMesh || mesh.material.visible === false || mesh.material.opacity < .8 || !mesh.layers.test(camera.layers)) {
            return;
        }
        const data = mesh.inscription;
        if (data?.lines?.length) {
            const { width, height } = mesh.geometry.parameters;
            const at = (u, v) => new T.Vector3(width * u, height * v, 0).applyMatrix4(mesh.matrixWorld);
            const points = [at(-.5, -.5), at(.5, -.5), at(.5, .5), at(-.5, .5)];
            const normal = mesh.getWorldDirection(new T.Vector3());
            const record = { ...data, corners: points.map(round) };
            faces.push({ mesh, at, points, normal, record });
        }
        if (!mesh.geometry.boundingBox) {
            mesh.geometry.computeBoundingBox();
        }
        if (mesh.isInstancedMesh) {
            for (let i = 0; i < mesh.count; i++) {
                mesh.getMatrixAt(i, matrix);
                solid(mesh, matrix.clone().premultiply(mesh.matrixWorld));
            }
        } else {
            solid(mesh, mesh.matrixWorld);
        }
    });

    // Separating axes of both (possibly rotated) coplanar rectangles.
    const overlap = (a, b) => [a, b].every(({ points: p }) => [0, 1].every(i => {
        const axis = p[i + 1].clone().sub(p[i]).normalize();
        const u = a.points.map(pt => axis.dot(pt)), v = b.points.map(pt => axis.dot(pt));
        return Math.min(Math.max(...u), Math.max(...v)) - Math.max(Math.min(...u), Math.min(...v)) > .002;
    }));
    for (const [i, a] of faces.entries()) {
        for (const b of faces.slice(i + 1)) {
            if (a.record.id === b.record.id) {
                findings.push(['duplicate id', a.record.id]);
            }
            if (Math.abs(a.normal.dot(b.normal)) > .99999 &&
                Math.abs(a.normal.dot(v.subVectors(b.points[0], a.points[0]))) < .008 && overlap(a, b)) {
                const duplicate = a.points.every(p => b.points.some(q => p.distanceTo(q) < .008));
                findings.push([duplicate ? 'duplicate face' : 'same plane', a.record.id, b.record.id]);
            }
        }
    }

    // Geometry depth, including individual instances of batched brackets and
    // moving machines. The painted face never counts as its own support.
    const first = (origin, dir, far, ignore, host = false) => {
        ray.set(origin, dir);
        ray.far = far;
        let result;
        for (const { mesh, box, pose } of solids) {
            if (mesh === ignore || (host && mesh.inscription) || box.distanceToPoint(origin) > ray.far ||
                !ray.ray.intersectsBox(box)) {
                continue;
            }
            const hits = [];
            if (mesh.isInstancedMesh) {
                proxy.matrixWorld.copy(pose);
                proxy.geometry = mesh.geometry;
                proxy.material = mesh.material;
                proxy.raycast(ray, hits);
            } else {
                mesh.raycast(ray, hits);
            }
            for (const hit of hits) {
                if (hit.distance < ray.far) {
                    result = mesh;
                    ray.far = hit.distance;
                }
            }
        }
        return result;
    };
    for (const { mesh, at, normal, record } of faces) {
        const centre = at(0, 0);
        if (centre.distanceTo(eye) > 15) {
            continue;
        }
        const back = normal.clone().negate();
        const samples = [];
        let supported = 0, seen = 0, inView = 0;
        const blockers = {};
        const front = v.subVectors(eye, centre).dot(normal) > 0;
        for (const u of [-.49, -.25, 0, .25, .49]) {
            for (const y of [-.49, 0, .49]) {
                const target = at(u, y);
                if (first(target, back, .11, mesh, true)) {
                    supported++;
                }
                const screen = target.clone().project(camera);
                if (!front || Math.max(Math.abs(screen.x), Math.abs(screen.y), Math.abs(screen.z)) > 1) {
                    continue;
                }
                inView++;
                const hit = first(eye, v.subVectors(target, eye).normalize(), eye.distanceTo(target) - .003, mesh);
                if (hit) {
                    const key = hit.inscription?.id ?? (hit.name || hit.parent?.name || 'structure');
                    blockers[key] = (blockers[key] || 0) + 1;
                } else {
                    seen++;
                }
                samples.push({ screen, hit });
            }
        }
        record.support = supported;
        if (supported !== 15) {
            findings.push([supported ? 'edge off host' : 'host beyond 11 cm', record.id, supported]);
        }
        record.inView = inView;
        record.seen = seen;
        if (seen && seen < inView) {
            findings.push(['occlusion', record.id, seen, inView, blockers]);
        }
        if (seen && inView < 15) {
            findings.push(['frame edge', record.id, inView]);
        }
        if (seen) {
            for (const key of new Set(samples.map(p => p.hit?.inscription?.id).filter(Boolean))) {
                findings.push(['projected overlap', key, record.id]);
            }
        }
    }
    return { space: passage ? 'short-way' : 'school', eye: round(eye), direction: round(camera.getWorldDirection(v)),
        doors: [...world.active].flatMap(([area, level]) => level.doors.map(({ definition, isOpen, panel }) =>
            [area, definition.id, isOpen, +panel.rotation.y.toFixed(4)])),
        machine: world.machines?.state, faces: faces.map(f => f.record), findings };
}
