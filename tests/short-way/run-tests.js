const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../..');
const context = vm.createContext({
    THREE: require(path.join(root, 'assets/vendor/three-r128/three.min.js'))
});
for (const file of [
    'assets/gameConfig.js', 'js/controls.js', 'js/Wall.js', 'js/SchoolDefinition.js',
    'js/Level.js', 'js/Player.js', 'tests/short-way/Threshold.js',
    'tests/short-way/ThresholdPlayer.js', 'tests/short-way/FixtureSpaces.js'
]) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}

function run(code) {
    return vm.runInContext(`(() => {
        const f = createFixtureSpaces(GAME_CONFIG, false);
        const player = new ThresholdPlayer(GAME_CONFIG);
        const v = (x, y, z) => new THREE.Vector3(x, y, z);
        const check = (condition, message) => { if (!condition) throw new Error(message); };
        const close = (a, b) => Math.abs(a - b) < 1e-6;
        function advance(seconds) {
            for (let t = 0; t < seconds - 1e-9;) {
                const step = Math.min(1 / 60, seconds - t);
                player.update(step);
                t += step;
            }
        }
        function aim(direction) {
            player.turnCamera(Math.atan2(-direction.x, -direction.z) - player.yaw, 0);
        }
        function from(mouth, distance, sideways = 0) {
            const start = mouth.origin.clone().addScaledVector(mouth.normal, -distance)
                .addScaledVector(mouth.right, sideways);
            player.spawn(mouth.space, start, start.clone().add(mouth.normal).add(v(0, 1.6, 0)));
        }
        ${code}
    })()`, context);
}

test('East and north frames apply inverse rigid maps to pose, lateral offset, and velocity', () => {
    assert.equal(run(`
        const source = v(6.88, 1.73, 2.52);
        const velocity = v(6, -2, 1.2);
        const mapped = f.east.mapPoint(source);
        check(f.far.mapPoint(mapped).distanceTo(source) < 1e-8, 'position round trip');
        check(f.far.mapDirection(f.east.mapDirection(velocity)).distanceTo(velocity) < 1e-8, 'velocity round trip');
        check(f.east.mapDirection(v(1, 0, 0)).distanceTo(v(0, 0, -1)) < 1e-8, 'east normal maps inward');
        check(close(mapped.y, source.y) && close(f.east.mapDirection(velocity).y, velocity.y), 'up preserved');
        check(f.north.mapDirection(v(0, 0, 1)).distanceTo(v(0, 0, 1)) < 1e-8, 'north axes');
        return true;
    `), true);
});

test('Signed, directional plane sweep filters stationarity, tangential motion, and capsule edges', () => {
    assert.equal(run(`
        const hit = f.north.crossing(v(3.1, 0, 5.9), v(3.2, 0, 6.1), .3, 1.8);
        check(hit && close(hit.fraction, .5), 'diagonal fraction');
        check(!f.north.crossing(v(3, 0, 6), v(3.3, 0, 6), .3, 1.8), 'tangent');
        check(!f.north.crossing(v(3, 0, 6), v(3, 0, 6), .3, 1.8), 'stationary');
        check(!f.north.crossing(v(3, 0, 6.1), v(3, 0, 5.9), .3, 1.8), 'wrong direction');
        check(!f.north.crossing(v(3.91, 0, 5.9), v(3.91, 0, 6.1), .3, 1.8), 'blocked jamb');
        check(!f.north.crossing(v(3, 1.15, 5.9), v(3, 1.15, 6.1), .3, 1.8), 'blocked head');
        return true;
    `), true);
});

test('Held walking carries unused stride from both mouths across the seven-metre passage', () => {
    assert.equal(run(`
        for (const [entry, exit] of [[f.north, f.east], [f.east, f.north]]) {
            from(entry, .11, .31);
            const initialYaw = player.yaw;
            player.turnCamera(0, .18);
            player.pressAction('moveForward');
            advance(1.4);
            check(player.space === f.hall && player.crossings === 2, 'wrong topology');
            check(close(exit.distance(player.position), -1.29), 'lost displacement');
            check(close(Math.abs(exit.right.dot(player.position.clone().sub(exit.origin))), .31), 'lateral drift');
            check(close(Math.abs(Math.cos(player.yaw - initialYaw)), 0), 'hall headings must differ by 90 degrees');
            check(close(player.pitch, .18) && player.camera.rotation.z === 0 && player.isGrounded, 'camera/ground continuity');
            check(player.pressedActions.has('moveForward'), 'input released at a seam');
        }
        return true;
    `), true);
});

test('Quarter, halfway and three-quarter retreats return through the original entrance', () => {
    assert.equal(run(`
        for (const mouth of [f.north, f.east]) {
            for (const part of [.25, .5, .75]) {
                from(mouth, .4, .3);
                const start = player.position.clone();
                player.pressAction('moveForward');
                advance((.4 + PASSAGE_LENGTH * part) / 6);
                check(player.space === f.passage && player.crossings === 1, 'not inside the passage');
                player.turnCamera(Math.PI, 0);
                advance((.4 + PASSAGE_LENGTH * part) / 6);
                check(player.space === f.hall && player.position.distanceTo(start) < 1e-6, 'returned at wrong mouth');
            }
        }
        return true;
    `), true);
});

test('Boundary jitter, jamb collision and a jumping crossing leave the capsule stable', () => {
    assert.equal(run(`
        from(f.east, 0);
        advance(.3);
        check(player.space === f.hall && player.crossings === 0, 'stationary switch');
        player.pressAction('moveRight');
        advance(.07);
        check(player.space === f.hall && player.crossings === 0, 'strafe switch');
        from(f.east, .5, 1.07);
        player.pressAction('moveForward');
        advance(.3);
        check(player.space === f.hall && f.east.distance(player.position) < 0, 'clipped through jamb');
        from(f.east, .2);
        player.pressAction('moveForward');
        player.pressAction('jump');
        advance(.08);
        check(player.space === f.passage && player.velocity.y > 3 && !player.isGrounded, 'air state at seam');
        aim(f.far.normal);
        for (let i = 0; i < 10; i++) {
            advance(.08);
            check(player.space === f.hall, 'seam reverse failed');
            aim(f.east.normal);
            advance(.08);
            check(player.space === f.passage, 'seam entry failed');
            aim(f.far.normal);
        }
        return true;
    `), true);
});

test('Ten reciprocal circuits use one hall and one marker, with a deterministic restart', () => {
    assert.equal(run(`
        from(f.north, .4);
        const hall = player.space;
        const marker = f.marker;
        f.setMarker(true);
        player.pressAction('moveForward');
        for (let i = 0; i < 10; i++) {
            advance(1.45);
            check(player.space === hall && f.marker === marker && marker.active, 'lost the hall state');
            player.turnCamera(Math.PI, 0);
            advance(1.45);
            check(player.space === hall && f.marker === marker && marker.active, 'lost reciprocal state');
            player.turnCamera(Math.PI, 0);
        }
        f.setMarker(false);
        player.spawn(hall, v(0, 0, 0), v(1, 1.6, 1));
        check(player.crossings === 0 && player.pressedActions.size === 0 && !marker.active, 'restart retained state');
        return true;
    `), true);
});
