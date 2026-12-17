import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { PaperTrail } from '../../js/PaperTrail.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const { GameSession } = vm.runInNewContext(
    read('../../js/SchoolClock.js') + read('../../js/GameSession.js') + '\n({ GameSession })');

test('Records & Corrections requires an ordered slip and countersignature before arrival', () => {
    const trial = new PaperTrail();
    const departure = { x: 29.5, y: 2.9, z: 17.15 };
    const office = { x: 44.5, y: 0, z: 44.4 };
    const session = new GameSession({ destinationRoomId: 'catalogue-room' });
    session.start();
    session.setPlayAccess(true, 0);

    assert.equal(trial.interact(office, 'book-office'), false);
    assert.equal(trial.interact(departure, null), false);
    assert.equal(session.enterRoom('catalogue-room', 10, trial.canAttend), false);
    const spawn = { x: 28.15, y: 2.9, z: 16 };
    assert.equal(trial.interact(spawn, 'EC-F-02', 15), false);
    assert.equal(trial.objective(departure, 'EC-F-02', ''), 'Press E — Take Correction Slip');
    assert.equal(trial.interact(departure, 'EC-F-02', 15), true);
    assert.match(trial.objective(departure, 'EC-F-02', '', 15),
        /^Correction Slip taken\. Have the Correction Slip countersigned at L-001/);
    assert.equal(session.enterRoom('catalogue-room', 20, trial.canAttend), false);
    assert.equal(trial.interact(office, 'book-office'), true);
    assert.equal(session.enterRoom('catalogue-room', 30, trial.canAttend), true);

    trial.reset();
    assert.equal(trial.canAttend, false);
    assert.match(trial.objective(departure, 'EC-F-02', ''), /Press E — Take Correction Slip/);
});

test('C-104 masonry stops at the underside of its floor slab', () => {
    const school = JSON.parse(read('../../assets/schools/first-court.json'));
    const platforms = school.areas.find(area => area.id === 'east-range').definition.platforms;
    const floor = platforms.find(part => part.name === 'East Court first floor');
    const wall = platforms.find(part => part.name === 'East Court central gate inner back');
    assert.equal(wall.y + wall.height, floor.y);
    assert.ok(floor.x - floor.width / 2 <= wall.x - wall.width / 2);
    assert.ok(floor.x + floor.width / 2 >= wall.x + wall.width / 2);
    assert.ok(floor.z - floor.depth / 2 <= wall.z - wall.depth / 2);
    assert.ok(floor.z + floor.depth / 2 >= wall.z + wall.depth / 2);
});

test('a model connection failure gets one shared retry while a missing model fails immediately', async () => {
    const requests = [];
    const ModelCache = vm.runInNewContext(read('../../js/ModelCache.js') + '\nModelCache', {
        URL, AbortSignal, document: { baseURI: 'http://localhost/' },
        fetch: async url => {
            requests.push(url);
            if (requests.length === 1) {
                throw new TypeError('Connection reset');
            }
            return { ok: false, status: 404 };
        }
    });
    const cache = new ModelCache('assets/levels.json');
    const url = 'http://localhost/assets/model.glb';
    const load = cache.load(url);
    assert.equal(cache.load(url), load);
    await assert.rejects(load, error => error.cause?.message === 'HTTP 404');
    const missing = 'http://localhost/assets/missing.glb';
    await assert.rejects(cache.load(missing), error => error.cause?.message === 'HTTP 404');
    assert.deepEqual(requests, [url, url, missing]);
});
