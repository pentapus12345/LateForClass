import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import THREE from '../../assets/vendor/three-r128/three.min.js';

const source = ['Casebook', 'Wall', 'Machinery', 'short-way/Threshold', 'short-way/ShortWay']
    .map(path => readFileSync(new URL('../../js/' + path + '.js', import.meta.url), 'utf8')).join('\n');
const { Casebook, Machinery, makeSchoolDoorways, moveThroughThreshold } = vm.runInNewContext(
    source + '\n({ Casebook, Machinery, makeSchoolDoorways, moveThroughThreshold })', { THREE, performance });

function fixture() {
    const story = new Casebook();
    const world = { story, soundBlocked: () => false, isBlocked: () => false };
    const machines = world.machines = new Machinery(world);
    const game = { world, session: { snapshot: () => ({ remainingMs: 5000 }) } };
    const choose = (role, prefix) => {
        const [, , rows] = story.exchange(role, game);
        const answer = rows.find(([text]) => text.startsWith(prefix));
        assert.ok(answer, role + ' has no reply ' + prefix);
        return answer[1]();
    };
    const player = { position: new THREE.Vector3(163.1, -3.6, -16.8) };
    const step = (seconds, hz = 30) => {
        for (let i = 0; i < Math.round(seconds * hz); i++) {
            machines.step(1 / hz, player);
        }
    };
    const use = name => machines.controls.find(c => c.name === name).action(machines.state);
    machines.activate('distribution', { solids: [] });
    return { story, world, machines, game, choose, player, step, use };
}

test('inspection, cancellation, register first and filing once, without a dialogue prerequisite', () => {
    const { story, game, choose } = fixture();
    story.begin('latin');
    story.passage('09:03', true);
    story.attendance('latin', '09:12', '09:40');
    story.begin('paper-trail');
    for (const role of ['Porter', 'Forms', 'Registrar']) {
        story.exchange(role, game);
        assert.equal(Object.keys(story.bag).length, 0);
        assert.equal(story.permits('paper-trail'), false);
    }
    const entries = story.exchange('Porter', game)[2];
    assert.deepEqual(Array.from(entries, ([label, , time]) => [time, label]), [
        ['09:03', 'Passed the gallery'], ['09:12', 'In class · H-002'], ['09:40', 'Left H-002']
    ]);
    choose('Porter', 'Passed ');
    choose('Porter', 'Left H-002');
    assert.equal(story.bag.Counterfoil, undefined);
    choose('Porter', 'In class');
    assert.equal(story.flags.stair, true);
    assert.equal(story.permits('paper-trail'), false);
    choose('Registrar', 'Here’s the stamped copy');
    assert.equal(story.permits('paper-trail'), true);
    assert.equal(story.bag.Counterfoil, undefined);
    assert.ok(!story.exchange('Registrar', game)[2].some(([text]) => text.startsWith('Here’s the stamped copy')));
    assert.equal(story.exchange('Porter', game)[2].length, 0);
    assert.equal(story.bag.Counterfoil, undefined);
    story.begin('paper-trail');
    assert.equal(story.permits('paper-trail'), false);
    assert.equal(story.flags.stair, undefined);
    assert.ok(story.notes.size > 0);
});

test('door count and clip are portable evidence, retry restores the last dismissal, restart clears it', () => {
    const { story, choose, game } = fixture();
    story.begin('latin');
    choose('Kit', 'Were you');
    story.passage('09:09', false);
    story.begin('paper-trail');
    assert.match(story.dispute(), /Library Court/);
    choose('Porter', 'Compare');
    choose('Registrar', 'Here’s the stamped copy');
    story.begin('thermodynamics');
    assert.ok(!story.exchange('Keeper', game)[2].some(([t]) => t.startsWith('Can I get to')));
    story.clip();
    choose('Kit IV', 'Can I borrow');
    story.action('Spiral').take();
    story.begin('anatomy');
    assert.ok(story.bag.Key);
    story.action('Bench').take();
    assert.equal(story.permits('anatomy'), true);
    story.begin('anatomy');
    assert.equal(story.permits('anatomy'), false);
    assert.equal(story.bag.Case, 'Spiral');
    assert.ok(story.flags.filed && story.bag.Tally);
    story.restart();
    assert.equal(story.notes.size + Object.keys(story.bag).length + Object.keys(story.flags).length, 0);
    assert.equal(story.latin, null);
});

test('wrong cases, local correction and the staffed lock are independent of the loan key', () => {
    const { story, game, choose, machines, step } = fixture();
    story.begin('anatomy');
    machines.activate('cold-store', { solids: [] });
    const gate = key => machines.parts.find(p => p.name === key).wall.minY;
    assert.equal(gate('Key'), 0);
    choose('Keeper', 'Can I get to');
    step(.2);
    assert.equal(gate('Key'), 0);
    assert.ok(gate('service') > 2);
    story.action('Star').take();
    story.action('Reed').take();
    assert.equal(story.action('Bench'), null);
    const choices = story.exchange('Bench', game)[2];
    assert.ok(!choices.some(([label]) => label.startsWith('Set')));
    assert.equal(story.permits('anatomy'), false);
    choose('Professor', 'Can I swap');
    choose('Kit IV', 'Yes, please');
    assert.equal(story.bag.Case, 'Spiral');
    story.action('Bench').take();
    assert.equal(story.permits('anatomy'), true);
    assert.equal(story.bag.Case, undefined);
    story.begin('anatomy');
    step(.2);
    assert.equal(gate('service'), 0);
    assert.equal(story.bag.Case, undefined);
});

test('all stable hydraulic configurations and transitions, including loss of pressure and local recovery', () => {
    const { machines, use, step } = fixture();
    const commands = ['near dial', 'near pull', 'near catch', 'near vent', 'bleed'];
    const key = s => [s.circuit, s.water, s.latched, s.bridge, s.bypass, s.bled, s.bolt].join(',');
    const start = { ...machines.state };
    const seen = new Map([[key(start), start]]);
    let traversable = 0;
    for (const state of seen.values()) {
        for (const command of commands) {
            machines.state = { ...state };
            use(command);
            step(2);
            const s = machines.state;
            assert.equal(s.bridge, Number(s.latched || s.water === 'tank'));
            assert.equal(s.bypass, Number(s.water === 'wash'));
            assert.equal(s.bolt, Number(s.bled || (s.water === 'bolt' && s.latched)));
            if (s.bolt && s.bridge) {
                traversable++;
            }
            if (!seen.has(key(s))) {
                seen.set(key(s), { ...s });
            }
            use('near vent');
            step(2);
            assert.equal(key(s), key(start));
        }
    }
    assert.ok(seen.size >= 14 && traversable > 0);
    for (const command of commands) {
        machines.reset();
        for (let j = 0; j < 6; j++) {
            use(command);
            step(2);
            assert.equal(machines.state.bolt, 0);
        }
    }
});

for (const hz of [30, 60, 120]) {
    test('divert before and after latching, occupy deck and reverse at ' + hz + ' Hz', () => {
        const { machines, use, player, step } = fixture();
        const s = machines.state;
        use('near dial');
        use('near pull');
        step(.64, hz);
        use('near catch');
        assert.equal(s.latched, false);
        use('near dial');
        step(1, hz);
        assert.equal(s.bridge, 0);
        use('near pull');
        step(1, hz);
        assert.equal(s.bolt, 0);
        use('near dial');
        use('near dial');
        use('near pull');
        step(2, hz);
        use('near catch');
        use('near dial');
        use('near pull');
        step(1, hz);
        assert.equal(s.bolt, 1);
        player.position.set(164,-3.6,-24);
        use('far vent');
        step(2, hz);
        assert.equal(s.bridge, 1);
        player.position.set(163.1,-3.6,-28);
        step(2, hz);
        assert.equal(s.bridge, 0);
    });

    test('brake does not set points, assisted gangway and teaching compartment at ' + hz + ' Hz', () => {
        const { machines, player, use, step, story, choose } = fixture();
        story.begin('hygiene');
        choose('Forewoman', 'Could you');
        story.begin('textiles');
        machines.reset('textiles');
        const s = machines.state;
        assert.ok(s.heldLoad);
        assert.equal(story.permits('textiles',s), false);
        player.position.set(149,-3.6,1);
        use('brake');
        use('points');
        use('call');
        step(3, hz);
        assert.equal(s.gangway, 0);
        assert.equal(s.docked, false);
        use('points');
        step(2, hz);
        assert.ok(s.coach > 0 && s.coach < 3.88);
        step(3, hz);
        assert.equal(s.gangway, 1);
        assert.equal(story.permits('textiles',s), true);
        player.position.set(169.9,-3.6,8);
        use('points');
        step(5, hz);
        assert.equal(s.coach, 0);
    });
}

test('opposed mouths map feet by approach independent of look direction and support reciprocal returns', () => {
    const frame = (x, z, normalZ) => ({ x, y: 0, z, width: 1.8, height: 2.38, normalX: 0, normalZ, areaId: 'a' });
    const space = {};
    const world = { active: new Set(['a']), isBlocked: () => false };
    space.apertureMouths = makeSchoolDoorways([
        [frame(60.8,61.4,1), frame(20.9,32.57,-1)],
        [frame(60.8,61.4,-1), frame(63,71.09,-1)]
    ], space, world);
    for (const dir of [-1,1]) {
        for (const facing of [0, Math.PI]) {
            for (const hz of [30,60,120]) {
                const dz = dir * 6 / hz;
                const player = { config: { playerRadius: .3, playerHeight: 1.8 }, position: new THREE.Vector3(60.8,0,61.4-dz/2),
                    velocity: new THREE.Vector3(0,0,6*dir), yaw: facing, turnCamera(a) { this.yaw += a; },
                    moveAlongAxis(axis, d) { this.position[axis] += d; } };
                const move = d => moveThroughThreshold({ space }, player, 'z', d, world);
                assert.notEqual(move(dz), null);
                assert.equal(player.position.x, dir === 1 ? 20.9 : 63);
                assert.notEqual(move(-Math.abs(dz)), null);
                assert.equal(player.position.x, 60.8);
                assert.ok(Math.abs(player.position.z - (61.4 - dz/2)) < .00001);
            }
        }
    }
});

test('loading both areas does not unlock the staff stair before the porter releases it', () => {
    const opening = (areaId, x) => ({ areaId, x, y: 0, z: 0, normalX: 0, normalZ: -1, width: 1.86, height: 2.53 });
    const pair = [opening('gatehouse', -24), opening('records-stair', 207)];
    let locked = true;
    pair.preloading = () => locked;
    const world = { active: new Set(['gatehouse', 'records-stair']), isBlocked: () => false };
    const space = {};
    space.apertureMouths = makeSchoolDoorways([pair], space, world);
    const player = {
        config: { playerRadius: .3, playerHeight: 1.8 }, position: new THREE.Vector3(-24, 0, .05),
        velocity: new THREE.Vector3(0, 0, -5), turnCamera() {},
        moveAlongAxis(axis, amount) { this.position[axis] += amount; }
    };
    const step = () => moveThroughThreshold({ space }, player, 'z', -.1, world);
    step();
    assert.equal(player.position.x, -24);
    locked = false;
    step();
    assert.equal(player.position.x, 207);
});

test('the lodge leaf follows certification and staffed access, including direct starts and retry', () => {
    for (const id of ['paper-trail', 'anatomy']) {
        const { story, machines, step, choose } = fixture();
        story.begin(id);
        machines.activate('gatehouse', { solids: [] });
        const door = machines.parts.find(p => p.name === 'staff door').wall;
        const closed = () => door.checkCollision({ x: -24, y: 0, z: -6 }, .3, 1.8);
        assert.ok(closed());
        if (id === 'paper-trail') {
            choose('Porter', 'Passed ');
            step(.1);
            assert.ok(closed());
            choose('Porter', 'In class');
        } else {
            choose('Keeper', 'Can I get to');
        }
        step(.1);
        assert.ok(!closed());
        story.begin(id);
        machines.reset(id);
        assert.ok(closed());
    }
});

test('Records on direct starts has no invented times, route, or requirement to collect the slip', () => {
    for (const question of ['But I', 'How do']) {
        const { game, story, choose } = fixture();
        story.begin('paper-trail');
        assert.doesNotMatch(story.dispute(), /gallery|Library Court/);
        const entries = story.exchange('Porter', game)[2];
        assert.equal(entries.length, 3);
        assert.ok(entries.every(([, , time]) => !time));
        choose('Registrar', question);
        assert.match(story.pages()[1], /Gatehouse.*stamped copy/);
        choose('Porter', 'Left');
        assert.equal(story.staffDoorOpen, false);
        choose('Porter', 'In class');
        assert.equal(story.exchange('Registrar', game)[2].length, 1);
        assert.match(story.pages()[1], /Stamped copy of the Latin register/);
        choose('Registrar', 'Here’s');
        assert.ok(story.flags.filed && story.permits('paper-trail'));
        assert.match(story.pages()[1], /Present for Latin/);
        assert.doesNotMatch(story.pages()[1], /Gatehouse|stamped copy/);
        assert.equal(story.objective(), '');
        story.begin('paper-trail');
        assert.doesNotMatch(story.pages()[1], /Present for Latin/);
        assert.equal(story.bag.Counterfoil, undefined);
    }
});

test('the current drawer list and the actual handover agree for both freezer entrances', () => {
    for (const service of [true, false]) {
        const { game, story, choose } = fixture();
        story.begin('anatomy');
        assert.equal(story.action('Spiral'), null);
        assert.match(story.exchange('Professor', game)[1], /collected yours/);
        assert.match(choose('Professor', 'Where')[1], /Kit.*Preparation/);
        assert.equal(story.exchange('Chart', game)[1], story.exchange('Index', game)[1]);
        assert.match(story.pages()[1], /Bench 4.*Spiral/);
        if (service) {
            choose('Keeper', 'Can I get');
        } else {
            choose('Kit IV', 'Can I borrow');
        }
        assert.equal(story.staffDoorOpen, service);
        story.action('Star').take();
        assert.equal(story.action('Bench'), null);
        story.action('Spiral').take();
        assert.equal(story.action('Spiral'), null);
        assert.ok(!story.exchange('Kit IV', game)[2].some(([t]) => t.startsWith('Yes')));
        assert.ok(!story.permits('anatomy'));
        story.action('Bench').take();
        assert.ok(story.permits('anatomy'));
        assert.equal(story.action('Bench'), null);
        assert.equal(story.action('Star'), null);
    }
});
