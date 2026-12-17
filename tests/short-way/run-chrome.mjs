import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const profile = await mkdtemp(join(tmpdir(), 'short-way-chrome-'));
const chrome = spawn(process.env.CHROME_BIN ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    ...(process.env.CHROME_HEADLESS ? ['--headless=new'] : []),
    '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--window-size=1440,900',
    `--user-data-dir=${profile}`, 'about:blank'
], { stdio: ['ignore', 'ignore', 'inherit', 'pipe', 'pipe'] });

const pending = new Map();
const errors = [];
let buffer = '';
let sequence = 0;
let sessionId;
let traceStream;
chrome.stdio[4].setEncoding('utf8');
chrome.stdio[4].on('data', chunk => {
    buffer += chunk;
    let boundary;
    while ((boundary = buffer.indexOf('\0')) >= 0) {
        const message = JSON.parse(buffer.slice(0, boundary));
        buffer = buffer.slice(boundary + 1);
        const reply = pending.get(message.id);
        if (reply) {
            pending.delete(message.id);
            reply(message);
        }
        if (message.method === 'Tracing.tracingComplete') {
            traceStream = message.params.stream;
        }
        if (message.method === 'Runtime.exceptionThrown') {
            errors.push(message.params.exceptionDetails.text);
        }
        if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error' &&
            !message.params.entry.url?.endsWith('/favicon.ico')) {
            errors.push(message.params.entry.text);
        }
    }
});

function send(method, params = {}, session = sessionId) {
    return new Promise((resolve, reject) => {
        const id = ++sequence;
        const timer = setTimeout(() => {
            pending.delete(id);
            reject(new Error('Chrome did not reply to ' + method));
        }, 30000);
        pending.set(id, message => {
            clearTimeout(timer);
            if (message.error) {
                reject(new Error(JSON.stringify(message.error)));
            } else {
                resolve(message.result);
            }
        });
        chrome.stdio[3].write(JSON.stringify({ method, params, id, sessionId: session }) + '\0');
    });
}

async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    assert.equal(result.exceptionDetails, undefined, JSON.stringify(result.exceptionDetails));
    return result.result.value;
}

async function until(expression, name, timeout = 8000) {
    const limit = Date.now() + timeout;
    while (Date.now() < limit) {
        if (await evaluate(expression)) {
            return;
        }
        await delay(12);
    }
    const state = await evaluate(`(() => {
        const player = window.shortWayFixture?.player;
        return { lock: Boolean(document.pointerLockElement), position: player?.position.toArray(),
            space: player?.space.id, pressed: player && [...player.pressedActions] };
    })()`);
    throw new Error(name + ' timed out: ' + JSON.stringify(state));
}

function key(code, type) {
    return send('Input.dispatchKeyEvent', { type, code, key: code.startsWith('Key') ? code.at(-1).toLowerCase() : code });
}

async function tap(code) {
    await key(code, 'keyDown');
    await key(code, 'keyUp');
}

async function hold(code, condition, name) {
    await key(code, 'keyDown');
    try {
        await until(condition, name);
    } finally {
        await key(code, 'keyUp');
    }
}

async function frameWith(position, direction, space) {
    await evaluate(`pose(${JSON.stringify(position)}, ${JSON.stringify(direction)}, ${JSON.stringify(space)})`);
}

async function imageData() {
    const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    return 'data:image/png;base64,' + shot.data;
}

try {
    const { targetInfos } = await send('Target.getTargets');
    ({ sessionId } = await send('Target.attachToTarget', {
        targetId: targetInfos.find(target => target.type === 'page').targetId,
        flatten: true
    }));
    for (const method of ['Page.enable', 'Runtime.enable', 'Log.enable', 'Page.bringToFront']) {
        await send(method);
    }
    await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Network.enable');
    await send('Network.setCacheDisabled', { cacheDisabled: true });
    const url = new URL('/tests/short-way/', process.env.TEST_ORIGIN ?? 'http://127.0.0.1:8090');
    await send('Page.navigate', { url: url.href });
    await until('!!window.shortWayFixture', 'fixture ready');
    await evaluate(`{
        const f = shortWayFixture;
        const { player: p, spaces: s } = f;
        window.p = p;
        window.s = s;
        window.pose = (point, direction, space) => {
            const [x,y,z] = point;
            const [dx,dy,dz] = direction;
            p.spawn(s[space], {x,y,z}, {x:x+dx,y:y+1.6+dy,z:z+dz});
            f.render();
        };
    }`);
    const enter = await evaluate(`(() => {
        const r = document.getElementById('enter').getBoundingClientRect();
        return [r.x+r.width/2,r.y+r.height/2];
    })()`);
    const [x, y] = enter;
    for (const type of ['mousePressed', 'mouseReleased']) {
        await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    }
    // Wait for pointerlockchange, which clears input as it closes the menu.
    await until("!!document.pointerLockElement && document.getElementById('menu').hidden", 'pointer lock');

    await tap('KeyE');
    assert.equal(await evaluate('s.marker.active'), true);
    await frameWith([2.51, 0, 5.35], [.16, .1, 1], 'hall');
    await hold('KeyW', 'p.space === s.passage && p.position.z > .62', 'oblique north entry');
    // Send actual mouse movements through Pointer Lock while standing in the passage.
    const beforePitch = await evaluate('p.pitch');
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 714, y: 447 });
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 727, y: 460 });
    await until(`Math.abs(p.pitch - ${beforePitch}) > .001`, 'Mouse look in passage');
    assert.equal(await evaluate('p.camera.rotation.z'), 0);
    await evaluate('p.turnCamera(-p.yaw - Math.PI, -p.pitch)');
    await hold('KeyW', 'p.space === s.hall && p.position.x < 6.35', 'north to east');
    assert.ok(await evaluate('s.marker.active && p.isGrounded && Math.abs(Math.sin(p.yaw) - 1) < 1e-6'));

    // Both endpoints and all three turn-back depths use real held-key movement.
    for (const [entry, sign] of [['north', 1], ['east', -1]]) {
        for (const fraction of [.25, .50, .75]) {
            await frameWith(entry === 'north' ? [2.85, 0, 5.5] : [6.5, 0, 2.15],
                entry === 'north' ? [0, 0, 1] : [1, 0, 0], 'hall');
            const depth = sign > 0 ? 7 * fraction : 7 * (1 - fraction);
            await hold('KeyW', `p.space === s.passage && (p.position.z-${depth})*${sign} >= 0`, `${entry} at ${fraction}`);
            await evaluate('p.turnCamera(Math.PI, 0)');
            await hold('KeyW', 'p.space === s.hall', 'retreat');
            assert.ok(await evaluate(entry === 'north' ? 'p.position.z > 5' : 'p.position.x > 6'));
        }
    }

    await frameWith([2.85, 0, 4.95], [0, 0, 1], 'hall');
    await evaluate(`{
        const a = shortWayFixture.apertures;
        const draw = a.render.bind(a);
        window.samples = [];
        let last = performance.now();
        a.render = (...args) => {
            const start = performance.now();
            draw(...args);
            samples.push([start-last, performance.now()-start, a.passes, a.depthLimited]);
            last = start;
        };
    }`);
    await send('Tracing.start', { categories: 'devtools.timeline', transferMode: 'ReturnAsStream' });
    for (let index = 0; index < 10; index++) {
        for (const [side, arrived] of [['north', 'p.position.x < 6.4'], ['east', 'p.position.z < 5.4']]) {
            const count = await evaluate('p.crossings');
            await hold('KeyW', `p.crossings === ${count + 2} && p.space === s.hall && ${arrived}`, side);
            assert.ok(await evaluate('s.marker.active && p.isGrounded && p.camera.rotation.z === 0'));
            await evaluate('p.turnCamera(Math.PI, 0)');
        }
    }
    assert.equal(await evaluate('p.crossings'), 40);
    const samples = await evaluate('samples.slice(2)');
    await send('Tracing.end');
    const traceLimit = Date.now() + 10000;
    while (!traceStream && Date.now() < traceLimit) {
        await delay(20);
    }
    assert.ok(traceStream, 'Chrome returned no compositor trace');
    let trace = '';
    for (let eof = false; !eof;) {
        const part = await send('IO.read', { handle: traceStream });
        trace += part.data;
        eof = part.eof;
    }
    await send('IO.close', { handle: traceStream });
    const presented = JSON.parse(trace).traceEvents.filter(event => event.name === 'AnimationFrame::Presentation')
        .map(event => event.ts).sort((a, b) => a - b);
    const gaps = presented.slice(1).map((time, index) => (time - presented[index]) / 1000);
    function stats(series) {
        const ordered = series.slice().sort((a, b) => a - b);
        return { max: ordered.at(-1), p95: ordered[Math.ceil(ordered.length * .95) - 1], count: ordered.length };
    }

    await tap('KeyR');
    assert.ok(await evaluate("p.space === s.hall && p.crossings === 0 && !s.marker.active"));
    await evaluate('document.exitPointerLock()');
    await until('!document.pointerLockElement', 'pause');

    // Use the actual canvas output on either side of the seam, including the exact
    // plane. The shared asymmetric clock and the N mouth must remain in view.
    await evaluate("document.getElementById('menu').hidden = true");
    const beforePose = [.4, 0, 6.997];
    const afterPose = [6.997, 0, 2.55];
    await frameWith(beforePose, [.4, .2, 1.5], 'passage');
    const before = await imageData();
    await frameWith([.4, 0, 7], [.4, .2, 1.5], 'passage');
    const exact = await imageData();
    await frameWith(afterPose, [-1.5, .2, .4], 'hall');
    const after = await imageData();
    const difference = await evaluate(`(async () => {
        async function pixels(src) {
            const img = new Image();
            img.src = src;
            await img.decode();
            const canvas = document.createElement('canvas');
            canvas.width = 64; canvas.height = 40;
            const context = canvas.getContext('2d');
            context.drawImage(img,0,0,64,40);
            return context.getImageData(0,0,64,40).data;
        }
        const imgs = await Promise.all([${JSON.stringify(before)}, ${JSON.stringify(exact)}, ${JSON.stringify(after)}].map(pixels));
        return imgs.slice(0,2).map(pixel => pixel.reduce((sum, v, i) => sum + Math.abs(v-imgs[2][i]),0) / pixel.length);
    })()`);
    assert.ok(difference.every(delta => delta < 12), 'The doorway flashed or shifted at the crossing: ' + difference);
    await frameWith([-.35, 0, -.15], [5.25, .09, 5.55], 'hall');
    assert.equal(await evaluate('s.hall.mouths.filter(mouth => mouth.surface.visible).length'), 2);
    assert.equal(await evaluate('shortWayFixture.apertures.depthLimited'), 0);
    assert.deepEqual(errors, []);
    const graphics = await evaluate(`(() => {
        const { renderer, apertures } = shortWayFixture;
        const gl = renderer.getContext();
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        return { target: [apertures.layers[0].targets[0].width, apertures.layers[0].targets[0].height],
            drawCalls: renderer.info.render.calls, triangleCount: renderer.info.render.triangles,
            programs: renderer.info.programs.length, gpu: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
            fixtureBytes: performance.getEntriesByType('resource').reduce((sum,r) => sum+r.transferSize,performance.getEntriesByType('navigation')[0].transferSize) };
    })()`);
    console.log(JSON.stringify({ passed: 4, crossings: 40, difference, presented: stats(gaps),
        intervals: stats(samples.map(sample => sample[0])), submit: stats(samples.map(sample => sample[1])),
        maxPasses: Math.max(...samples.map(sample => sample[2])),
        depthLimitedFrames: samples.filter(sample => sample[3]).length, graphics }, null, 2));
} finally {
    const closed = new Promise(resolve => chrome.once('close', resolve));
    chrome.kill();
    await closed;
    await rm(profile, { recursive: true, force: true });
}
