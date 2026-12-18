import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import THREE from '../../assets/vendor/three-r128/three.min.js';

globalThis.THREE = THREE;
globalThis.self = globalThis;
await import('../../assets/vendor/three-r128/GLTFLoader.js');
const source = readFileSync(new URL('../../js/SchoolInhabitants.js', import.meta.url), 'utf8');
globalThis.SchoolInhabitants = vm.runInThisContext(source + '\nSchoolInhabitants');
const { FirstTwoBells } = await import('../../js/FirstTwoBells.js');
const { Walker } = await import('../../js/Cast.js');
const files = ['scholar', 'usher', 'marsh', 'finch', 'ellis', 'perry', 'rowan', 'warden'];
const library = new Map();
for (const name of files) {
    const bytes = readFileSync(new URL(`../../assets/models/runtime/cast/${name}.glb`, import.meta.url));
    const gltf = await new Promise((resolve, reject) =>
        new THREE.GLTFLoader().parse(
            bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
            '',
            resolve,
            reject
        )
    );
    gltf.scene.animations = gltf.animations;
    library.set(name, gltf.scene);
}

function drift(name) {
    const staff = ['warden', 'usher'].includes(name);
    const actor = new Walker(library.get(name), {
        staff,
        scale: 1,
        points: [
            [0, 0],
            [0, 2]
        ]
    });
    let max = 0;
    for (const [leg, offset] of [
        ['BootL', 0],
        ['BootR', 0.5]
    ]) {
        const foot = actor.model.getObjectByName(leg);
        const start = new THREE.Vector3();
        for (let frame = 0; frame <= 60; frame++) {
            const phase = offset + frame / 120;
            actor.root.position.z = phase * (staff ? 1.18 : 1.04);
            actor.stride = phase;
            actor.weight = 1;
            actor.animate(phase, 0, 0);
            actor.root.updateMatrixWorld(true);
            const point = foot.localToWorld(new THREE.Vector3(0, -0.081, 0.04));
            if (!frame) {
                start.copy(point);
            }
            max = Math.max(max, start.distanceTo(point));
        }
    }
    actor.dispose();
    return max * 1000;
}

test('Planted sole travel in millimetres over each straight half-stride at 120 Hz', () => {
    for (const [control, current] of [
        ['scholar', 'rowan'],
        ['usher', 'warden']
    ]) {
        const before = drift(control);
        const after = drift(current);
        console.log(control, before.toFixed(2), current, after.toFixed(2));
        assert.ok(after < before / 4 && after < 3);
    }
});

test('The satchel uses the real aperture, waits for a clear destination and remains a single actor', () => {
    const world = {
        school: { doorways: [] },
        config: { playerRadius: 0.3 },
        isBlocked: () => false,
        getVerticalCollision: () => 0
    };
    const cast = new FirstTwoBells(new THREE.Scene(), world);
    const Threshold = vm.runInThisContext(
        readFileSync(new URL('../../js/short-way/Threshold.js', import.meta.url), 'utf8') + '\nThreshold'
    );
    const [east, north] = cast.pair.map(frame => new Threshold(frame));
    east.connect(north);
    north.connect(east);
    east.enabled = cast.pair.enabled;
    east.ready = () => true;
    world.schoolDoorways = { space: { apertureMouths: [east, north] } };
    cast.library = library;
    cast.trace = [];
    cast.open = true;
    cast.populate(cast.routes());
    cast.dressCast();
    assert.equal(new Set(cast.walkers.map(a => a.route.style)).size, 6);
    const pupil = cast.walkers[1];
    cast.walkers[0].root.position.x += 2;
    const stand = { position: new THREE.Vector3(62.64, 0, 71.22), velocity: new THREE.Vector3() };
    for (let i = 0; i < 600; i++) {
        pupil.step(1 / 60, cast, stand);
    }
    assert.equal(cast.trace.length, 0);
    assert.ok(pupil.root.position.z >= 32.57 && pupil.root.position.z < 32.8);
    for (let i = 0; i < 150; i++) {
        pupil.step(1 / 60, cast);
    }
    assert.deepEqual(cast.trace, ['satchel:cross']);
    assert.ok(pupil.root.position.z >= 71.09);
    assert.equal(cast.walkers.length, 9);
    cast.empty();
    assert.equal(cast.scene.children.length, 0);
});

test('The S-001 file can pass a stationary player and one backing through the same doorway', () => {
    for (const reverse of [false, true]) {
        const world = {
            school: { doorways: [] },
            config: { playerRadius: 0.3 },
            // Classroom wall and 1.8 m opening. Chrome exercises the hinged door as well.
            isBlocked: ({ x, z }, radius) =>
                Math.abs(z - 38) < 0.18 + radius && Math.abs(x - 26) + radius > 0.9,
            getVerticalCollision: () => 0
        };
        const cast = new FirstTwoBells(new THREE.Scene(), world);
        cast.library = library;
        cast.populate(cast.routes().slice(4, 8));
        const player = { position: new THREE.Vector3(26, 0, 38.08), velocity: new THREE.Vector3() };
        for (let i = 0; i < 600; i++) {
            player.velocity.z = reverse && i >= 312 && i < 334 ? 6 : 0;
            player.position.z += player.velocity.z / 60;
            for (const pupil of cast.walkers) {
                pupil.step(1 / 60, cast, player);
                assert.ok(pupil.root.position.distanceTo(player.position) >= 0.545);
            }
        }
        assert.ok(cast.walkers.every(pupil => pupil.root.position.z < 37));
        cast.empty();
    }
});

test('The rendered parapet has no trim across the full tower court opening', async () => {
    const { dressArea, releaseFittings } = await import('../../js/Joinery.js');
    const manifest = JSON.parse(readFileSync(new URL('../../assets/schools/first-court.json', import.meta.url)));
    const { platforms } = manifest.areas.find(area => area.id === 'west-cloister').definition;
    const trim = dressArea('west-cloister', platforms);
    trim.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    ray.far = 2;
    for (let z = 29.08; z < 30.93; z += .02) {
        for (const y of [1.424, 1.45, 1.47, 1.49]) {
            ray.set(new THREE.Vector3(4, y, z), new THREE.Vector3(1, 0, 0));
            assert.equal(ray.intersectObject(trim, true).length, 0, 'floating trim at ' + [y, z]);
        }
    }
    ray.set(new THREE.Vector3(4, 1.45, 28.9), new THREE.Vector3(1, 0, 0));
    assert.ok(ray.intersectObject(trim, true).length, 'adjacent parapet still has a dressed edge');
    releaseFittings(trim);
});
