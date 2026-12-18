import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = name => readFileSync(new URL(`../../js/${name}.js`, import.meta.url), 'utf8');

class AudioNode {
    gain = { value: 1, setTargetAtTime: value => { this.gain.value = value; } };
    pan = {};
    playbackRate = {};
    connect(target) { return target; }
    disconnect() {}
    start() {}
    stop() { this.onended?.(); }
}

class Context {
    destination = new AudioNode();
    state = 'suspended';
    sampleRate = 44100;
    currentTime = 0;
    createGain() { return new AudioNode(); }
    createStereoPanner() { return new AudioNode(); }
    createBufferSource() { return new AudioNode(); }
    createBuffer(channels, size) {
        const data = new Float32Array(size);
        return { getChannelData: () => data };
    }
    resume() {
        this.state = 'running';
        return Promise.resolve();
    }
    close() {
        this.state = 'closed';
        return Promise.resolve();
    }
}

test('sound starts after unlock, schedules only actual ground steps and cleans up world voices', () => {
    const { SchoolAudio } = vm.runInNewContext(read('SchoolAudio') + '\n({ SchoolAudio })', {
        window: { AudioContext: Context }, document: { hasFocus: () => true, hidden: false }
    });
    const audio = new SchoolAudio({ soundVolume: .55, soundMuted: false });
    assert.equal(audio.play('stone'), null);
    assert.equal(audio.context, undefined);
    audio.unlock();
    const calls = [];
    const play = audio.play.bind(audio);
    audio.play = (name, options) => { calls.push(name); return play(name, options); };
    const player = { position: { x: 0, y: 0, z: 0 }, config: { moveSpeed: 6, maxStepHeight: .35 }, isGrounded: true };
    const world = { soundscape: () => 'library', footstepSurface: () => 'boards' };
    audio.walk({ ...player.position, grounded: true }, player, world, .1);
    assert.deepEqual(calls, []);
    for (let i = 0; i < 3; i++) {
        const before = { ...player.position, grounded: true };
        player.position.x += .5;
        audio.walk(before, player, world, .1);
    }
    assert.deepEqual(calls, ['boards']);
    player.isGrounded = false;
    audio.walk({ x: 1, y: 0, z: 0, grounded: true }, player, world, .1);
    player.isGrounded = true;
    audio.walk({ x: -100, y: 0, z: 0, grounded: true }, player, world, .1);
    assert.deepEqual(calls, ['boards']);
    audio.stopWorld();
    assert.equal(audio.voices.size, 0);
    audio.cue('bell');
    assert.equal(audio.voices.size, 1);
    audio.setSettings({ soundVolume: .55, soundMuted: true });
    assert.equal(audio.voices.size, 0);
    assert.equal(audio.play('arrival'), null);
    audio.dispose();
    assert.equal(audio.context.state, 'closed');
    assert.equal(audio.buffers.size, 0);
});

test('inhabitant pose has deterministic walks, planted idle periods and continuous turns', () => {
    const pose = vm.runInNewContext(read('SchoolInhabitants') + '\ninhabitantPose');
    const route = { from: [0, 0, 0], to: [4, 0, 0], speed: 1, offset: 0 };
    assert.equal(pose(route, 1).fraction, .25);
    assert.notEqual(pose(route, 1).stride, 0);
    assert.equal(pose(route, 4.5).fraction, 1);
    assert.equal(Math.abs(pose(route, 4.5).stride), 0);
    assert.ok(pose(route, 4.5).idle > 0);
    assert.ok(pose(route, 7).yaw > pose(route, 6.5).yaw);
    assert.ok(Math.abs(pose(route, 7.349).yaw - pose(route, 7.351).yaw) < .001);
    assert.ok(pose(route, 8).fraction < 1);
});

test('clock result freezes active-time arrival margin and allows one bell per retry', () => {
    const GameSession = vm.runInNewContext(read('SchoolClock') + read('GameSession') + '\nGameSession');
    const session = new GameSession({
        schedule: { roomId: 'room', startTime: '09:01' }, clock: { startTime: '09:00' }
    });
    session.start();
    session.setPlayAccess(true, 0);
    session.setPlayAccess(false, 400);
    session.setPlayAccess(true, 2500);
    assert.equal(session.checkDeadline(3099), false);
    assert.equal(session.checkDeadline(3100), true);
    assert.equal(session.checkDeadline(3101), false);
    assert.equal(session.snapshot(4500).arrivalMarginMs, 0);
    session.reset();
    assert.equal(session.snapshot(4500).arrivalMarginMs, null);
    session.setPlayAccess(true, 4500);
    assert.equal(session.enterRoom('room', 4750), true);
    assert.equal(session.snapshot(9999).arrivalMarginMs, 750);
});

test('Foley varies real sample offsets without consecutive repeats and landing makes one contact', () => {
    const { SchoolAudio, FOLEY } = vm.runInNewContext(read('SchoolAudio') + '\n({ SchoolAudio, FOLEY })', {
        window: { AudioContext: Context }, document: { hasFocus: () => true, hidden: false }
    });
    const audio = new SchoolAudio({ soundVolume: .55, soundMuted: false });
    audio.unlock();
    audio.foley = { duration: .576 * 124 };
    for (const family of Object.values(FOLEY)) {
        let last;
        for (let n = 0; n < 100; n++) {
            const take = audio.chooseTake(family);
            assert.notEqual(take, last);
            assert.ok(take >= family[0] * .576 && take < (family[0] + family[1] * family[2]) * .576);
            last = take;
        }
    }
    const events = [];
    audio.play = (name, options) => events.push([name, options]);
    const world = { footstepSurface: () => 'carpet', soundscape: () => 'hall' };
    const player = {
        position: { x: 0, y: 0, z: 0 }, config: { moveSpeed: 6 }, isGrounded: false, velocity: { y: 4 }
    };
    const step = grounded => audio.walk({ ...player.position, grounded }, player, world, .1);
    for (let i = 0; i < 8; i++) {
        step(false);
    }
    player.isGrounded = true;
    step(false);
    step(true);
    assert.deepEqual(events.map(event => event[0]), ['cloth', 'carpet']);
    assert.ok(events[1][1].gain > .4);
});

test('Rugs and Library Court gravel override only their own local floor', () => {
    const World = vm.runInNewContext(read('World') + '\nWorld');
    const world = Object.create(World.prototype);
    world.active = new Map([['room', { solids: [
        { minX: 49.5, maxX: 76.7, minZ: 51.3, maxZ: 70.5, maxY: -.13, stepSurface: 'grass' }
    ] }]]);
    const sample = (x, y, z) => world.footstepSurface({ x, y, z });
    assert.equal(sample(42, 0, 63), 'carpet');
    assert.equal(sample(42, 3, 63), 'stone');
    assert.equal(sample(-18, 0, 32), 'carpet');
    assert.equal(sample(50, -.13, 55), 'gravel');
    assert.equal(sample(53, -.13, 55), 'grass');
    assert.equal(sample(53, -.13, 70), 'gravel');
    assert.equal(sample(53, 0, 70), 'stone');
});

test('Room sounds are individual spatial events with quiet gaps and no paused-time catch-up', () => {
    const { SchoolAudio, SCHOOL_ROOMS, FOLEY } = vm.runInNewContext(
        read('SchoolAudio') + '\n({ SchoolAudio, SCHOOL_ROOMS, FOLEY })', {
            window: { AudioContext: Context }, document: { hasFocus: () => true, hidden: false }
        });
    const player = { yaw: 0, position: { x: 0, z: 0, y: 0 } };
    const audio = new SchoolAudio({ soundVolume: .55, soundMuted: false });
    audio.unlock();
    audio.foley = { duration: 124 * .576 };
    for (const [name, [pause, , sounds]] of Object.entries(SCHOOL_ROOMS)) {
        const calls = [];
        const world = {
            soundscape: () => name,
            soundSource: () => ({ x: 2, z: 1 }),
            soundBlocked: () => true
        };
        audio.play = (sound, options) => {
            calls.push({ sound, options });
            return null;
        };
        audio.updateAmbient(player, world, 0);
        assert.equal(calls.length, 0);
        const due = audio.nextEvent;
        audio.updateAmbient(player, world, due);
        assert.equal(calls.length, 1);
        const { sound, options } = calls[0];
        assert.ok(sounds.includes(sound) || (sound === 'stone' && sounds.includes('passing')));
        assert.equal(options.cutoff, 790);
        assert.equal(options.distant, true);
        assert.ok(audio.nextEvent >= due + (pause + FOLEY[sound][2] * .576) * 1000);
        for (let frame = 0; frame < 500; frame++) {
            audio.updateAmbient(player, world, due);
        }
        assert.equal(calls.length, 1);
        audio.stopWorld();
        assert.equal(audio.event, null);
    }
});
