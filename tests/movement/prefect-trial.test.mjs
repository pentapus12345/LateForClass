import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { PrefectTrial } from '../../js/PrefectTrial.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const definition = JSON.parse(read('../../assets/schools/prefect-trial.json'));
const firstCourt = JSON.parse(read('../../assets/schools/first-court.json'));
const { GameSession } = vm.runInNewContext(
    read('../../js/SchoolClock.js') + read('../../js/GameSession.js') + '\n({ GameSession })');
const front = { x: 26.25, y: 2.9, z: 31.76 };
const back = { ...front, z: 31.49 };

function attempt() {
    const trial = new PrefectTrial(definition);
    trial.enabled = true;
    const session = new GameSession({
        schedule: definition.lesson,
        clock: { startTime: definition.departureTime, timeScale: 60 }
    });
    session.start();
    session.setPlayAccess(true, 0);
    return { trial, session };
}

test('Presenting a collected Hall Pass permits crossing with no clock debit', () => {
    const { trial, session } = attempt();
    assert.equal(trial.takePass({ ...definition.issuePoint, y: 8 }, session, 100), false);
    assert.equal(trial.takePass(definition.issuePoint, session, 100), true);
    assert.equal(trial.takePass(definition.issuePoint, session, 110), false);
    const remaining = session.snapshot(120).remainingMs;
    assert.equal(trial.cross(front, back, session), true);
    session.setPlayAccess(false, 120);
    assert.equal(session.snapshot(5000).remainingMs, remaining);
    assert.equal(trial.respond(5000), null);
    assert.equal(trial.status(5000).hasPass, true);
    assert.match(trial.status(5000).message, /Proceed/);
    assert.equal(trial.status(8500).message, '');
    session.setPlayAccess(true, 5000);
    assert.equal(session.snapshot(5070).remainingMs, remaining - 70);
    assert.equal(trial.cross(back, front, session), false);
    trial.cross(back, { ...back, z: 30.5 }, session);
    assert.equal(trial.cross(back, front, session), true);
});

test('A pupil without a pass returns to the notice on the side they entered', () => {
    const { trial, session } = attempt();
    for (const [from, to, side] of [[front, back, 'north'], [back, front, 'south']]) {
        assert.equal(trial.cross(from, to, session), true);
        assert.equal(trial.cross(from, to, session), false);
        session.setPlayAccess(false, 100);
        assert.equal(trial.respond(2000), definition.gateApproaches[side]);
        assert.match(trial.status(2000).message, /public stairs via the Gatehouse/);
        assert.equal(session.snapshot(2000).remainingMs, session.snapshot(100).remainingMs);
        session.setPlayAccess(true, 2000);
        assert.equal(trial.cross(from, to, session), true, 'An immediate second attempt cannot bypass the prefect');
        trial.respond(2000);
    }
});

test('Only movement across the physical gate aperture triggers the dialogue', () => {
    const { trial, session } = attempt();
    for (const offset of [{ x: 32 }, { y: 0 }, { y: 6 }]) {
        assert.equal(trial.cross({ ...front, ...offset }, { ...back, ...offset }, session), false);
    }
    assert.equal(trial.cross({ ...front, z: 42 }, back, session), false);
    assert.equal(trial.cross(front, front, session), false);
    assert.equal(trial.cross({ ...front, y: 3.8 }, { ...back, y: 3.8 }, session), true,
        'A jump crossing the aperture also requires inspection');
});

test('Pause prevents a new encounter and retry clears the pass and pending dialogue', () => {
    const { trial, session } = attempt();
    trial.takePass(definition.issuePoint, session, 0);
    session.setPlayAccess(false, 50);
    assert.equal(trial.cross(front, back, session), false);
    session.setPlayAccess(true, 900);
    assert.equal(trial.cross(front, back, session), true);
    trial.reset();
    session.reset();
    assert.equal(trial.encounter, null);
    assert.equal(trial.hasPass, false);
    assert.equal(trial.authorizedCrossing, false);
    assert.equal(trial.status(20000).message, '');
});

test('The optional timetable adds only the Campanology departure and seventh lesson', () => {
    const trial = new PrefectTrial(definition);
    const { daySchedule } = firstCourt;
    const extended = trial.extendDay(daySchedule);
    assert.equal(daySchedule.lessons.length, 6);
    assert.equal(extended.lessons.length, 7);
    assert.deepEqual(extended.lessons.slice(0, 5), daySchedule.lessons.slice(0, 5));
    const { departure, endTime, ...campanology } = extended.lessons[5];
    assert.deepEqual(campanology, daySchedule.lessons[5]);
    assert.deepEqual(departure, definition.departure);
    assert.equal(endTime, definition.departureTime);
    assert.equal(extended.lessons[6].roomId, 'EC-F-02');
    assert.equal(extended.lessons[6].startTime, '19:10');
    assert.equal(attempt().session.snapshot(0).remainingMs, 85000);
});
