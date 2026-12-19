import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import THREE from '../../assets/vendor/three-r128/three.min.js';
import { PrefectTrial } from '../../js/PrefectTrial.js';
import { PaperTrail } from '../../js/PaperTrail.js';
import { Fittings } from '../../js/Fittings.js';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
globalThis.THREE = THREE;
globalThis.SchoolInhabitants = vm.runInThisContext(read('js/SchoolInhabitants.js') + '\nSchoolInhabitants');
const { dressMill } = await import('../../js/Mill.js');
const files = ['assets/gameConfig', 'js/Wall', 'js/Level', 'js/Player', 'js/World', 'js/SchoolDefinition',
    'js/short-way/Threshold', 'js/SchoolClock', 'js/GameSession', 'js/SchoolDay', 'js/Railway', 'js/LowerSchool', 'js/Machinery', 'js/Game'];
const { Player, Wall, Level, World, Game, Machinery, config, registerSchoolAreas, schoolFromManifest, SchoolDay, addLowerSchool,
    beyondTheBell, SchoolRailway, Threshold } = vm.runInNewContext(files.map(path => read(path + '.js')).join('\n') +
    '\n({ Player, Wall, Level, World, Game, config: GAME_CONFIG, registerSchoolAreas, schoolFromManifest, SchoolDay,' +
    'addLowerSchool, beyondTheBell, Machinery, SchoolRailway, Threshold })', { THREE, document: { hasFocus: () => true },
        getKeyboardAction: code => code === 'KeyE' ? 'interact' : null, performance });
const manifest = JSON.parse(read('assets/schools/first-court.json'));
const exit = addLowerSchool(manifest);
const school = schoolFromManifest(manifest);
const registry = registerSchoolAreas(school);
const conduct = new PrefectTrial(JSON.parse(read('assets/schools/prefect-trial.json')));
const schedule = beyondTheBell(new PaperTrail().extendDay(conduct.extendDay(manifest.daySchedule)));
const start = day => {
    const session = day.createSession();
    session.start();
    session.setPlayAccess(true, 0);
    return session;
};

test('each real door, departure, bell and grace boundary uses the live fifteen-lesson schedule', () => {
    const day = new SchoolDay(schedule, registry);
    for (const duration of [60, 63, 60, 120, 60, 105, 105, 195, 48, 111, 120, 120, 240, 90, 150]) {
        const due = duration * 1000;
        for (const offset of [-1, 0, 1, 9999, 10000]) {
            const session = start(day);
            const room = session.destinationRoomId;
            assert.equal(session.snapshot(0).remainingMs, due);
            assert.equal(session.enterRoom('unrelated-room', 20), false);
            assert.equal(session.enterRoom(room, due - 2, false), false);
            assert.equal(session.enterRoom(room, due + offset), true);
            if (offset === 10000) {
                assert.equal(session.phase, 'late');
                assert.equal(session.attendance, null);
                continue;
            }
            const entry = session.attendance;
            assert.equal(entry.margin, 0 - offset);
            assert.equal(session.enterRoom(room, due + 90000), false);
            assert.equal(session.checkDeadline(due + 999999), false);
            assert.equal(session.elapsedMs(due + 999999), due + offset);
            entry.seated = 0;
            session.advanceClass(1.5, 5, day.current.endTime);
            session.setPlayAccess(false, due + 100000);
            session.advanceClass(20, 5, day.current.endTime);
            assert.equal(entry.progress, .3);
            session.setPlayAccess(true, due + 120000);
            session.advanceClass(3.5, 5, day.current.endTime);
            assert.equal(session.getSchoolTime(due + 130000), day.current.endTime);
            if (offset === -1) {
                assert.equal(day.register(entry), day.register(entry));
            }
        }
        const previous = day.current;
        if (day.advance()) {
            assert.equal(day.checkpoint.roomId, day.lessonId === 'anatomy' ? null : previous.schedule.roomId);
            assert.equal(day.current.clock.startTime, previous.endTime);
        }
    }
    assert.equal(day.marks.length, 15);
    assert.equal(day.snapshot('arrived').phase, 'complete');
    day.restart();
    assert.equal(day.marks.length, 0);
    assert.equal(day.lessonId, 'mathematics');
    day.select(8);
    assert.equal(day.checkpoint.roomId, 'catalogue-room');
    assert.equal(day.snapshot('running').lessons[7].status, 'earlier');
});

test('held E does not sit or skip, an ordinary skip and full class have identical departures and register', () => {
    function run(skip) {
        const day = new SchoolDay(schedule, registry);
        const session = start(day);
        const game = Object.assign(Object.create(Game.prototype), {
            day, session, controlSettings: {}, isPlaying: () => session.isRunning, ui: {}, player: { position: new THREE.Vector3(), clearInput() {} },
            world: { inhabitants: { lesson: { place: {} }, canSit: () => true } },
            resetDayLeg() { this.session = start(day); }
        });
        day.retry();
        session.creditEngineStall(2510);
        assert.equal(session.elapsedMs(2510), 50);
        session.enterRoom(session.destinationRoomId, 63000);
        session.attendance.mark = day.register(session.attendance);
        assert.equal(day.marks[0].retries, 1);
        const press = (code, repeat) => game.onKeyDown({ code, repeat, preventDefault() {} });
        press('KeyE', true);
        assert.equal(session.attendance.seated, null);
        press('Enter', true);
        if (skip) {
            press('Enter', false);
        } else {
            press('KeyE', false);
            assert.equal(session.attendance.seated, 0);
            session.advanceClass(5, 5, day.current.endTime);
            game.dismiss();
        }
        assert.equal(day.lessonId, 'latin');
        return [day.marks, day.checkpoint, game.session.snapshot(0)];
    }
    assert.deepEqual(run(false), run(true));
});

// Use actual static slabs, machine controls and Player contacts without the GPU.
function rig() {
    const world = Object.assign(Object.create(World.prototype), { active: new Map(), config });
    const machines = world.machines = new Machinery(world, null, exit.gallery);
    function load(id) {
        const definition = registry.areas.get(id).definition;
        const level = Object.assign(Object.create(Level.prototype), {
            definition, solids: definition.platforms.map(b => new Wall(b))
        });
        world.active.set(id, level);
        machines.activate(id, level);
    }
    load('distribution');
    load('boiler-works');
    const p = new Player(config, {});
    const stand = (x, y, z) => p.resetPosition({ x, y, z }, null, world);
    const use = name => machines.controls.find(c => c.name === name).action(machines.state);
    const tick = (seconds, hz = 60) => {
        for (let i = 0; i < Math.round(seconds * hz); i++) {
            p.update(1 / hz, world);
        }
    };
    return { world, p, use, load, stand, machines, tick, s: machines.state };
}

test('both parcel tracks clear the full sweep of the suspended laundry', () => {
    const { world, p, use, s, stand } = rig();
    const kit = new Fittings(new THREE.Group());
    const model = new THREE.Group();
    model.animations = ['Idle', 'Stride'].map(name => new THREE.AnimationClip(name, 1, []));
    let parcel;
    kit.actions = [];
    kit.lamp = () => {};
    kit.clock = () => () => {};
    kit.panel = (group, x, y, z, width, height, yaw, lines) => {
        if (lines[0] === 'IV') {
            parcel = group;
        }
        return Object.assign(new THREE.Object3D(), { inscription: { lines } });
    };
    dressMill(kit, { library: { get: () => model } });
    const bounds = group => {
        const box = new THREE.Box3();
        for (const [matrix] of kit.batches.get(group).flat()) {
            const unit = new THREE.Box3(new THREE.Vector3(-.5, -.5, -.5), new THREE.Vector3(.5, .5, .5));
            box.union(unit.applyMatrix4(matrix));
        }
        return box;
    };
    // Include even the tallest stack. A gap between wagons in one frame
    // cannot establish clearance for a call made at an arbitrary time.
    const rail = new THREE.Box3();
    const carts = kit.root.children.filter(group => group.position.z === 2.64);
    assert.equal(carts.length, 7);
    for (const cart of carts) {
        rail.union(bounds(cart).translate(cart.position));
    }
    rail.min.x = 140;
    rail.max.x = 179;
    stand(149, -3.6, .9);
    use('call');
    const box = bounds(parcel);
    const elevations = new Set();
    for (let step = 0; step <= 132; step++) {
        for (const action of kit.actions) {
            action(s, step / 60, p);
        }
        if (parcel.visible) {
            parcel.updateMatrix();
            elevations.add(parcel.position.y);
            assert.equal(rail.intersectsBox(box.clone().applyMatrix4(parcel.matrix)), false);
        }
    }
    assert.equal(elevations.size, 2);
    assert.equal(parcel.visible, false);
    assert.ok(world.isBlocked(new THREE.Vector3(155, -3.6, .86), config.playerRadius, config.playerHeight));
    assert.ok(!world.isBlocked(new THREE.Vector3(155, -3.6, 0), config.playerRadius, config.playerHeight));
    kit.visitors.forEach(actor => actor.dispose());
    kit.dispose();
});

for (const hz of [30, 60, 120]) {
    test('carrier, launch, mid-ride unload and reversal at ' + hz + ' Hz', () => {
        const { p, world, machines, stand, use, s, tick, load } = rig();
        stand(149, -3.6, 1.51);
        use('call');
        use('points');
        tick(1.5, hz);
        stand(149, -3.6, 5);
        tick(2, hz);
        p.update(.24, world);
        assert.ok(s.deckX > 152);
        assert.ok(Math.abs(s.deckX - p.position.x) < 1e-7);
        const pos = p.position.clone();
        const controls = machines.controls.length;
        machines.deactivate('distribution');
        world.active.delete('distribution');
        load('distribution');
        assert.equal(machines.controls.length, controls);
        assert.deepEqual(p.position, pos);
        tick(4, hz);
        assert.equal(s.carrier, 'teaching');
        assert.equal(p.position.x, 165);
        tick(4, hz);
        assert.ok(p.position.x < 165);
        const velocity = p.deck.x;
        p.pressAction('jump');
        const takeoff = p.position.x;
        tick(.3, hz);
        assert.ok(Math.abs(p.position.x - takeoff - velocity * .3) < .0001);
        const rise = p.velocity.y;
        p.pressAction('jump');
        assert.equal(p.velocity.y, rise);
        tick(1, hz);
        assert.equal(p.isGrounded, true);
        assert.equal(p.launch, null);
        machines.reset('textiles');
        assert.equal(machines.state.carrier, 'away');
        assert.equal(machines.state.bridge, 1);
    });

    test('lift, held gate, pause, jumping and recall at ' + hz + ' Hz', () => {
        const { p, machines, stand, use, s, tick, world } = rig();
        stand(174, -3.6, 14.74);
        use('upper bell');
        assert.equal(s.target, null);
        use('upper regulator');
        use('upper bell');
        tick(5, hz);
        assert.equal(s.liftY, -3.6);
        use('upper handle');
        tick(1, hz);
        stand(175, -3.6, 15.56);
        use('floor');
        tick(1, hz);
        assert.equal(s.gate, 1);
        assert.equal(s.target, null);
        stand(175, -3.6, 17.5);
        use('floor');
        tick(2, hz);
        const y = s.liftY;
        p.clearInput();
        p.update(0, world);
        assert.equal(s.liftY, y);
        p.pressAction('jump');
        tick(2, hz);
        assert.equal(p.position.y, s.liftY);
        assert.equal(s.liftY, -10.6);
        use('floor');
        tick(4, hz);
        assert.equal(s.liftY, -17.6);
        assert.equal(s.gate, 1);
        use('floor');
        tick(6, hz);
        assert.equal(p.position.y, -3.6);
        assert.equal(p.camera.position.y, p.position.y + config.cameraHeight);
        stand(174, -3.6, 14.73);
        use('lower bell');
        tick(6, hz);
        assert.equal(s.liftY, -17.6);
        assert.equal(machines.state.gate, 0);
    });
}

test('water controls work in reverse, wait for feet and cannot be operated through masonry or a portal', () => {
    const { machines, p, use, tick, stand, s, world } = rig();
    stand(163.1, -3.6, -17);
    assert.equal(machines.near(p.position).name, 'near pull');
    world.shortWay = { localLevel: {} };
    assert.equal(machines.near(p.position), undefined);
    world.shortWay = null;
    const walls = world.active.get('distribution').solids;
    walls.push(new Wall({ x: 163.1, z: -17.35, y: -3.6, width: 4, height: 2, depth: .1 }));
    assert.equal(machines.operate(p.position), false);
    walls.pop();
    use('near dial');
    assert.equal(machines.operate(p.position), true);
    tick(2);
    stand(164, -3.6, -23);
    use('far vent');
    tick(2);
    assert.equal(s.bridge, 1);
    stand(161.7, -3.6, -29);
    use('far dial');
    use('far dial');
    use('far dial');
    use('far pull');
    tick(2);
    assert.equal(s.bridge, 0);
    assert.equal(s.bypass, 1);
    stand(157.4, -3.6, -24);
    p.pressAction('moveBack');
    tick(1.5);
    assert.ok(p.position.z > -18 && p.isGrounded);
    use('near vent');
    tick(2);
    assert.equal(s.bypass, 0);
});

test('measured takeoff, movement on the recovery belt, moving footway and all lower floor envelopes', () => {
    const { p, world, tick, stand, use } = rig();
    stand(154, -7, 6);
    tick(1);
    assert.ok(Math.abs(p.position.z - 8.52) < .01);
    stand(158, -3.6, -5);
    p.pressAction('moveRight');
    p.pressAction('jump');
    let apex = 0;
    let steps = 0;
    do {
        tick(1 / 120, 120);
        apex = Math.max(apex, p.position.y + 3.6);
        steps++;
    } while (!p.isGrounded && steps < 240);
    const distance = p.position.x - 158;
    assert.ok(Math.abs(apex - 1) < .001 && distance > 5.4 && distance < 5.5);
    console.log({ apex, distance, speed: distance / (steps / 120), step: config.maxStepHeight });
    stand(168, -17.6, 29);
    use('feed-1');
    tick(2);
    p.pressAction('moveBack');
    tick(2);
    assert.ok(p.isGrounded && p.position.z > 40);
    let samples = 0;
    for (const [x0, x1, z0, z1, y] of [[140, 180, -37, -13, -6.6], [140, 180, -13, 14, -7],
        [166, 180, 14, 15.5, -3.6], [166, 180, 15.5, 21, -21.2], [154, 182, 21, 54, -21.2]]) {
        for (let x = x0; x < x1; x += .25) {
            for (let z = z0; z < z1; z += .25) {
                const support = world.getVerticalCollision({ x, y: 0, z }, y - .01, .01, 1.8);
                assert.ok(support !== null && support >= y - .001, [x, y, z].join(','));
                samples++;
            }
        }
    }
    console.log({ samples });
});

test('walk on the moving deck, miss deliberately, land on the belt and regain the public stair', () => {
    const { machines, stand, p, tick, use, s } = rig();
    stand(149, -3.6, 1.5);
    use('points');
    use('call');
    tick(1.2);
    stand(149, -3.6, 4.55);
    p.pressAction('moveBack');
    tick(.2);
    p.clearInput();
    tick(.5);
    assert.ok(Math.abs(p.position.z - 5.75) < .001);
    assert.ok(Math.abs(p.position.x - s.deckX) < .001);
    p.pressAction('jump');
    p.pressAction('moveBack');
    tick(.7);
    p.clearInput();
    tick(1.1);
    assert.equal(p.position.y, -7);
    assert.ok(p.isGrounded);
    tick(1.6);
    // A very early jump delivers us against the high side of the
    // stair. Walk along it until the belt feeds the bottom tread.
    assert.ok(p.position.z > 10.65 && p.position.z <= 10.7);
    p.pressAction('moveRight');
    tick(.6);
    p.clearInput();
    tick(.4);
    assert.ok(p.position.z >= 11.29);
    p.pressAction('moveLeft');
    tick(1.57);
    assert.equal(p.position.y, -3.6);
    assert.ok(p.isGrounded);
    assert.equal(machines.near(p.position)?.name, 'dispatch points');
});

test('a retry at each new checkpoint is supported and returns machinery to its lesson configuration', () => {
    const day = new SchoolDay(schedule, registry);
    const { machines, p, stand, world, tick, use } = rig();
    for (let index = 8; index < 12; index++) {
        day.select(index);
        const { x, y, z } = day.checkpoint.position;
        if (index > 8) {
            stand(x, y, z);
            assert.equal(p.isGrounded, true);
            assert.equal(world.isBlocked(p.position, .3, 1.8), false);
        }
        machines.reset(day.lessonId);
        const initial = JSON.stringify(machines.state);
        use('near dial');
        use('near pull');
        use('call');
        use('upper regulator');
        use('upper bell');
        use('feed1');
        tick(.5);
        machines.reset(day.lessonId);
        assert.equal(JSON.stringify(machines.state), initial);
        assert.equal(machines.time, 0);
        assert.equal(machines.caption, '');
    }
});

test('the shared landing streams on both sides and remains supported after repeated visits', () => {
    const { world, load, machines } = rig();
    world.areas = registry.areas;
    world.school = school;
    const ids = ['distribution', 'boiler-works'];
    const initial = ids.map(id => world.active.get(id).solids.length);
    for (let i = 0; i < 12; i++) {
        for (const id of ids) {
            machines.deactivate(id);
            world.active.delete(id);
            load(id);
        }
        assert.deepEqual(ids.map(id => world.active.get(id).solids.length), initial);
        const pos = { x: 168.15, y: -3.6, z: 14 };
        assert.deepEqual(Array.from(world.requiredAreasAt(pos, .32)), ids);
        for (const z of [13.8, 13.99, 14, 14.01, 14.2]) {
            const step = { ...pos, z };
            assert.equal(world.getVerticalCollision(step, pos.y, .3, 1.8), pos.y);
            assert.equal(world.isBlocked(step, .3, 1.8), false);
        }
    }
});

function railwayRig(id = 'railway') {
    const definition = registry.areas.get(id).definition;
    const level = new Level(definition, config);
    level.solids = definition.platforms.map((b) => new Wall(b));
    const world = Object.assign(Object.create(World.prototype), { active: new Map([[id, level]]), config });
    const rail = (world.railway = new SchoolRailway());
    rail.reset(id === 'railway' ? 'geography' : 'botany');
    rail.activate(id, level);
    const player = new Player(config, {});
    const stand = (x, y, z) => player.resetPosition({ x, y, z }, null, world);
    const tick = (seconds, hz = 60) => {
        for (let n = 0; n < Math.round(seconds * hz); n++) {
            player.update(1 / hz, world);
        }
    };
    return { level, world, player, rail, s: rail.state, stand, tick };
}

for (const hz of [30, 60, 120]) {
    test('Railway holds the threshold, then carries the passenger and lesson at ' + hz + ' Hz', () => {
        const { player, world, rail, s, stand, tick } = railwayRig();
        stand(232, 0, 19);
        tick(1, hz);
        assert.equal(world.getEnteredRoomId({ x: 240, y: -3, z: 44 }), null);
        tick(14, hz);
        assert.equal(s.phase, 'first');
        assert.equal(s.doors, 1);
        for (const x of [228, 240, 252]) {
            for (let z = 41; z < 44; z += 0.05) {
                assert.equal(world.isBlocked({ x, y: -3, z }, 0.3, 1.8), false);
            }
        }
        stand(240, -3, 41.85);
        tick(17, hz);
        assert.equal(s.doors, 1);
        assert.equal(world.getEnteredRoomId(player.position), null);
        stand(240, -3, 44);
        assert.equal(world.getEnteredRoomId(player.position), 'geography');
        s.admitted = true;
        tick(2.3, hz);
        assert.equal(s.phase, 'shuttle');
        player.update(0.28, world);
        tick(3.1, hz);
        assert.ok(Math.abs(s.x - player.position.x) < 1e-6);
        assert.equal(player.position.y, -3);
        assert.equal(world.getEnteredRoomId(player.position), 'geography');
        tick(3, hz);
        assert.equal(s.phase, 'lesson');
        rail.reset('botany');
        assert.equal(world.getEnteredRoomId({ x: 410, y: -3, z: 44 }), 'geography');
        for (let z = 44; z < 49.9; z += 0.05) {
            assert.equal(world.isBlocked({ x: 410, y: -3, z }, 0.3, 1.8), false);
        }
    });

    test('Staggered crossings, reversible handle and trolley contact at ' + hz + ' Hz', () => {
        const { world, rail, s, player, stand, tick } = railwayRig('garden-side');
        const supported = (z) => world.getVerticalCollision({ x: 550, y: 0, z }, 0, 0.3, 1.8) === 0;
        assert.equal(supported(46), false);
        assert.equal(supported(64), false);
        stand(541, -0.1, 50);
        tick(1, hz);
        assert.ok(Math.abs(player.position.x - rail.truckX(50)) < 1e-6);
        player.update(0.25, world);
        assert.equal(player.isGrounded, true);
        stand(560.8, 3.15, 43);
        rail.near(player.position).run();
        tick(1, hz);
        assert.equal(s.angle, 0);
        for (let z = 44; z < 55; z += 0.05) {
            assert.ok(supported(z));
        }
        assert.equal(supported(58), false);
        stand(550, 0, 55);
        for (let i = 0; i < 3; i++) {
            rail.near(player.position).run();
            tick(1.6, hz);
            assert.equal(supported(51), i === 1);
            assert.equal(supported(59), i !== 1);
        }
        for (let z = 55; z < 68; z += 0.05) {
            assert.ok(supported(z));
        }
    });
}

test('Both services return, a closing gate reopens and unloading releases each moving wall', () => {
    const { player, rail, level, s, stand } = railwayRig();
    stand(232, 0, 19);
    for (let n = 0; n < 2000 && !s.closing; n++) {
        rail.step(0.02, player);
    }
    assert.ok(s.closing && s.doors < 1);
    stand(228, -3, 41.7);
    rail.step(0.02, player);
    assert.equal(s.doors, 1);
    assert.equal(s.closing, false);
    stand(240, -3, 40);
    for (let i = 0; i < 2; i++) {
        for (const phase of ['second', 'first']) {
            for (let n = 0; n < 2000 && s.phase !== phase; n++) {
                rail.step(0.02, player);
            }
            assert.equal(s.phase, phase);
        }
    }
    assert.equal(s.repeat, 2);
    const total = level.solids.length;
    for (let i = 0; i < 10; i++) {
        rail.deactivate('railway');
        assert.equal(level.solids.length, level.definition.platforms.length);
        rail.activate('railway', level);
        assert.equal(level.solids.length, total);
    }
    rail.reset('geography');
    assert.equal(rail.state.phase, 'waiting');
    assert.equal(rail.state.mail, false);
});

test('Junction doors return to their own stair at every lateral offset', () => {
    const pairs = school.doorways.filter((pair) => pair[0].areaId === 'railway');
    assert.equal(pairs.length, 2);
    for (const [from, to] of pairs) {
        assert.equal(to.areaId, from.z > 44 ? 'school-side' : 'garden-side');
        const a = new Threshold(from),
            b = new Threshold(to);
        a.connect(b);
        b.connect(a);
        for (const x of [-0.85, 0, 0.85]) {
            const p = a.origin.clone().add(new THREE.Vector3(x, 1.6, 0));
            assert.ok(b.mapPoint(a.mapPoint(p)).distanceTo(p) < 1e-6);
        }
    }
});
