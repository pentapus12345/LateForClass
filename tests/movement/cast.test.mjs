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
const { Audition } = await import('../../js/Cast.js');

const templates = await Promise.all(['scholar', 'usher'].map(async name => {
    const bytes = readFileSync(new URL(`../../assets/models/runtime/cast/${name}.glb`, import.meta.url));
    const gltf = await new Promise((resolve, reject) =>
        new THREE.GLTFLoader().parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '', resolve, reject));
    gltf.scene.animations = gltf.animations;
    return gltf.scene;
}));

function create() {
    const world = {
        config: { playerRadius: .3 },
        isBlocked: () => false,
        getVerticalCollision: () => 0
    };
    const cast = new Audition(new THREE.Scene(), world);
    cast.templates = templates;
    cast.activate('gatehouse');
    return cast;
}

test('The original two rigs share cached meshes and have separate clips and poses', () => {
    const cast = create();
    const [pupil, staff] = cast.walkers;
    cast.populate([{ name: 'B', points: [[1, 1], [1, 3]] }]);
    const meshes = cast.walkers.map(walker => walker.root.getObjectByProperty('isSkinnedMesh', true));
    assert.equal(meshes[0].geometry, meshes[2].geometry);
    assert.notEqual(meshes[0].skeleton.bones[0], meshes[2].skeleton.bones[0]);
    for (const walker of [pupil, staff]) {
        assert.deepEqual(Object.keys(walker.actions), ['Stride', 'Idle']);
        assert.ok(walker.model.getObjectByName('ShinL'));
        assert.ok(walker.model.getObjectByName('ElbowR'));
    }
    cast.deactivate('gatehouse');
    assert.equal(cast.scene.children.length, 0);
    assert.equal(cast.walkers.length, 0);
});

test('Actor-to-player separation, yield, return and replay at three frame rates', () => {
    for (const rate of [30, 60, 120]) {
        const cast = create();
        const [pupil] = cast.walkers;
        const person = { position: new THREE.Vector3(-16, 0, -8.85), velocity: new THREE.Vector3() };
        for (let i = 0; i < rate * 6; i++) {
            cast.update(1 / rate, false, person);
            assert.equal(cast.blocks(person.position, .3, 1.8), false);
        }
        assert.ok(pupil.root.position.x < -19, pupil.root.position.x);
        const first = pupil.root.position.clone();
        cast.reset(false);
        for (let i = 0; i < rate * 6; i++) {
            cast.update(1 / rate, false, person);
        }
        assert.ok(pupil.root.position.distanceTo(first) < .0001);
        assert.equal(cast.blocks({ ...first, y: 2.9 }, .3, 1.8), false);
        cast.world.shortWay = { localLevel: {} };
        cast.update(.2, false, person);
        assert.ok(pupil.root.position.equals(first));
    }
});

test('Converging actors queue before contact, walls and unsupported ground', () => {
    const cast = create();
    cast.empty();
    cast.populate([{ points: [[1, 0], [4, 0]] }, { points: [[4, 0], [1, 0]] }]);
    for (let i = 0; i < 180; i++) {
        cast.update(1 / 60, false);
        assert.ok(cast.walkers[0].root.position.distanceTo(cast.walkers[1].root.position) >= .49);
    }
    cast.reset(false);
    cast.world.isBlocked = p => p.x > 1.2 && p.x < 2;
    cast.world.getVerticalCollision = p => p.x < 3.8 ? null : 0;
    cast.update(1, false);
    assert.ok(cast.walkers[0].root.position.x <= 1.2 && cast.walkers[1].root.position.x >= 3.8);
});

const { Changeover } = await import('../../js/Changeover.js');

function eventFixture() {
    const world = { school: { doorways: [] }, config: { playerRadius: .3 },
        active: new Map(), isBlocked: () => false, getVerticalCollision: () => 0 };
    const sounds = [];
    const audio = {
        play: (name, settings) => sounds.push({ name, ...settings }),
        door: () => sounds.push({ name: 'door' })
    };
    const event = new Changeover(new THREE.Scene(), world, audio);
    event.templates = templates;
    event.reset(false, 'latin');
    return { event, world, sounds, player: { position: new THREE.Vector3(26, 0, 39.45),
        yaw: 0, velocity: new THREE.Vector3() } };
}

test('Changeover advances once per school clock cue and resets only for another leg or retry', () => {
    const { event, player, world } = eventFixture();
    assert.equal(world.school.doorways.length, 1);
    assert.equal(event.open, false);
    event.update(.1, false, player, 500);
    event.update(.1, false, player, 500);
    assert.deepEqual(event.trace, ['bell']);
    event.update(.1, false, player, 3200);
    assert.equal(event.open, false);
    assert.equal(event.blocks(event.pair[0], .3, 1.8), true);
    event.update(.05, false, player, 3250);
    assert.equal(event.blocks(event.pair[0], .3, 1.8), false);
    assert.equal(event.open, true);
    event.update(0, true);
    event.update(.1, false, player, 15000);
    assert.deepEqual(event.trace, ['bell', 'classroom', 'prefect', 'latch', 'through']);
    event.reset(false, 'latin');
    assert.deepEqual(event.trace, []);
    assert.equal(event.open, false);
    event.reset(false, 'mathematics');
    event.update(.2, false, player, 7000);
    assert.equal(event.pair.enabled(), false);
    assert.deepEqual(event.trace, []);
});

test('The doorway carries aligned footsteps only while open and in the same physical space', () => {
    const { event, player, sounds, world } = eventFixture();
    player.position.set(63, 0, 72.2);
    const actor = { scale: 1, root: { position: new THREE.Vector3(26.2, 0, 35) } };
    event.footstep(actor, player);
    assert.equal(sounds.length, 0);
    event.open = true;
    event.footstep(actor, player);
    assert.equal(sounds.length, 1);
    assert.equal(sounds[0].pan, 0);
    world.shortWay = { localLevel: {} };
    event.footstep(actor, player);
    world.shortWay = null;
    actor.root.position.x += 5;
    event.footstep(actor, player);
    assert.equal(sounds.length, 1);
});

test('The whole procession can clear the Mathematics door after a player waits in front of it', () => {
    const { event, player } = eventFixture();
    event.resumeCast();
    assert.equal(event.walkers.length, 9);
    assert.equal(event.uniforms.length, 3);
    player.position.set(26, 0, 37.12);
    for (let tick = 1; tick <= 720; tick++) {
        if (tick === 180) {
            player.position.set(22, 0, 36);
        }
        event.update(1 / 30, false, player, tick * 1000 / 30);
        assert.equal(event.blocks(player.position, .3, 1.8), false);
    }
    for (const pupil of event.walkers.slice(4, 8)) {
        assert.ok(Math.abs(pupil.root.position.x - 26) > 8);
    }
    event.reset(false, 'english');
    assert.equal(event.scene.children.length, 0);
});
