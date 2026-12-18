import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';
// Ordinary CDP mouse and keyboard input. Runtime handles only observe the
// game and tap the audio output. Optional instrumentation runs separately.
const mode = process.argv[2] ?? 'day';
const base = process.env.BASE || 'http://localhost:8090/';
const query = process.env.Q || '';
const frameDirectory = process.env.FRAMES;
assert.ok(
    [
        'day',
        'control',
        'conduct',
        'paper',
        'fast',
        'hesitant',
        'curious',
        'counterflow',
        'library',
        'perimeter',
        'listen',
        'lower', 'attendance', 'explore', 'recall', 'late', 'stairs', 'recover', 'shortcut', 'profile'
    ].includes(mode)
);
if (frameDirectory) {
    assert.notEqual(mode, 'profile', 'Do not profile while recording');
    await mkdir(frameDirectory, { recursive: true });
}
const profile = await mkdtemp('/tmp/lfc-8090-');
const chrome = spawn(
    process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    [
        '--headless=new',
        '--mute-audio',
        '--remote-debugging-pipe',
        '--no-first-run',
        '--user-data-dir=' + profile,
        'about:blank'
    ],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] }
);
const exit = once(chrome, 'exit');
let id = 0,
    sid,
    buf = '';
const frameWrites = [];
const frames = [];

const pending = new Map();
function send(method, params = {}) {
    const current = ++id;
    return new Promise((resolve, reject) => {
        const t = setTimeout(() => {
            pending.delete(current);
            reject(Error(method));
        }, 20000);
        pending.set(current, msg => {
            clearTimeout(t);
            msg.error ? reject(Error(JSON.stringify(msg.error))) : resolve(msg.result);
        });
        chrome.stdio[3].write(JSON.stringify({ id: current, sessionId: sid, method, params }) + '\0');
    });
}
chrome.stdio[4].setEncoding('utf8').on('data', c => {
    buf += c;
    let i;
    while ((i = buf.indexOf('\0')) >= 0) {
        const m = JSON.parse(buf.slice(0, i));
        buf = buf.slice(i + 1);
        if (m.method === 'Page.screencastFrame') {
            chrome.stdio[3].write(
                JSON.stringify({
                    id: ++id,
                    sessionId: sid,
                    method: 'Page.screencastFrameAck',
                    params: { sessionId: m.params.sessionId }
                }) + '\0'
            );
            if (frameDirectory) {
                const file = 'frame-' + String(frames.length).padStart(5, '0') + '.jpg';
                frames.push({ file, time: m.params.metadata.timestamp });
                frameWrites.push(writeFile(frameDirectory + '/' + file, Buffer.from(m.params.data, 'base64')));
            }
        }
        if (m.id) {
            pending.get(m.id)?.(m);
            pending.delete(m.id);
        }
        if (m.method === 'Runtime.exceptionThrown') {
            console.error(m.params.exceptionDetails);
        }
        if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) {
            console.log('console', m.params.args.map(a => a.description ?? a.value).join(' '));
        }
        if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) {
            console.log(m.params.response.status, m.params.response.url);
        }
    }
});
async function ev(expression) {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    assert.ok(!r.exceptionDetails, JSON.stringify(r.exceptionDetails));
    return r.result.value;
}
let meter;
function profileFrames() {
    const visits = [];
    const last = [],
        costs = {},
        spikes = [];
    let prev,
        uploads = 0,
        shaders = 0;
    function monitor(obj, name, label) {
        const orig = obj[name];
        if (!orig) {
            return;
        }
        obj[name] = function (...args) {
            const t = performance.now();
            try {
                return orig.apply(this, args);
            } finally {
                const dt = performance.now() - t;
                const c = (costs[label] ??= [0, 0, 0]);
                c[0]++;
                c[1] += dt;
                c[2] = Math.max(c[2], dt);
                if (label === 'buffer' || label === 'texture') {
                    uploads += dt;
                }
                if (label === 'program') {
                    shaders += dt;
                }
                if (dt > 6) {
                    spikes.push([
                        +t.toFixed(1),
                        label,
                        +dt.toFixed(1),
                        typeof args[0] === 'string' ? args[0] : ''
                    ]);
                }
            }
        };
    }
    const gl = g.renderer.getContext();
    for (const k of ['bufferData', 'bufferSubData']) {
        monitor(gl, k, 'buffer');
    }
    for (const k of ['texImage2D', 'texSubImage2D']) {
        monitor(gl, k, 'texture');
    }
    for (const k of [
        'compileShader',
        'linkProgram',
        'getProgramInfoLog',
        'getProgramParameter',
        'getShaderParameter'
    ]) {
        monitor(gl, k, 'program');
    }
    monitor(g.world, 'activateArea', 'activate');
    monitor(g.world, 'unloadArea', 'unload');
    const loader = THREE.GLTFLoader.prototype;
    const parse = loader.parse;
    loader.parse = function (data, path, success, failure) {
        const started = performance.now();
        return parse.call(
            this,
            data,
            path,
            result => {
                const elapsed = performance.now() - started;
                const stats = (costs.decode ??= [0, 0, 0]);
                stats[0]++;
                stats[1] += elapsed;
                stats[2] = Math.max(stats[2], elapsed);
                success(result);
            },
            failure
        );
    };
    monitor(loader, 'parse', 'parse');
    monitor(g.renderer, 'render', 'render');
    const info = g.renderer.info;
    function sample(t) {
        if (prev && g.session.phase === 'running') {
            const { calls, triangles } = info.render,
                { geometries, textures } = info.memory;
            const areas = Array.from(g.world.active.keys()).sort().join(' ');
            if (areas !== visits.at(-1)?.areas) {
                visits.push({ t, areas, geometries, textures, lesson: g.day?.lessonId });
            }
            last.push([
                t - prev,
                calls,
                triangles,
                geometries,
                textures,
                t,
                p.position.x,
                p.position.z,
                uploads,
                shaders
            ]);
        }
        uploads = shaders = 0;
        prev = t;
        requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
    return function () {
        const sorted = last.toSorted((a, b) => a[0] - b[0]);
        return {
            frames: last.length,
            visits,
            metrics: [0, 1, 2, 3, 4].map(i => {
                const a = last.map(row => row[i]).sort((x, y) => x - y);
                return [a[Math.floor(a.length / 2)], a[Math.floor(a.length * 0.95)], a.at(-1)];
            }),
            worst: sorted.slice(-5),
            costs,
            spikes: spikes.filter(e => e[2] > 10).slice(0, 48),
            download: performance
                .getEntriesByType('resource')
                .filter(r => r.startTime > 300 && r.encodedBodySize > 180000)
                .map(r => [r.name.split('/').pop(), r.encodedBodySize, r.duration])
        };
    };
}

let game;
async function observe(expression) {
    const r = await send('Runtime.callFunctionOn', {
        objectId: game,
        returnByValue: true,
        awaitPromise: true,
        functionDeclaration:
            'function(){const g=this,p=g.player,w=g.world,h=w.inhabitants;return ' + expression + ';}'
    });
    assert.ok(!r.exceptionDetails, JSON.stringify(r.exceptionDetails));
    return r.result.value;
}
const state = () =>
    observe(
        '({mark:g.session.attendance?.roomId,lesson:g.day?.lessonId,pitch:p.pitch,x:p.position.x,y:p.position.y,z:p.position.z,yaw:p.yaw,phase:g.session.phase,block:g.blockedArea,status:g.passageState,locked:!!document.pointerLockElement,remaining:g.session.snapshot(performance.now()).remainingMs,local:w.shortWay?.localLevel!=null})'
    );
async function wait(test, ms = 5500) {
    const end = Date.now() + ms;
    do {
        if (await test()) {
            return;
        }
        await sleep(20);
    } while (Date.now() < end);
    throw Error('Timeout ' + test + ' ' + (game ? JSON.stringify(await state()) : ''));
}
let inClass = false;
const keys = new Set();
async function set(code, down) {
    if (keys.has(code) === down) {
        return;
    }
    if (down) {
        keys.add(code);
    } else {
        keys.delete(code);
    }
    await send('Input.dispatchKeyEvent', {
        code,
        key: code.slice(-1).toLowerCase(),
        type: down ? 'keyDown' : 'keyUp'
    });
}
async function tap(code) {
    await set(code, true);
    await set(code, false);
}
async function stop() {
    // Brake with opposing controls. This also makes 1.5 m stair landings repeatable.
    if (keys.has('KeyW')) {
        await set('KeyS', true);
        await sleep(24);
    }
    await Promise.all([...keys].map(code => set(code, false)));
}
let mouseX, mouseY;
async function start(resume = false) {
    await wait(() =>
        ev(
            "!document.querySelector('#start-button').disabled && document.querySelector('#start-button').offsetWidth>0"
        )
    );
    const { x, y } = await ev(
        "(()=>{const r=document.querySelector('#start-button').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()"
    );
    for (const type of ['mousePressed', 'mouseReleased']) {
        await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    }
    await wait(async () => {
        const s = await state();
        return (
            s.phase === 'running' ||
            (s.phase === 'ready' &&
                !s.block &&
                (await observe('!g.pendingDayCheckpoint && !g.dayCheckpointError')))
        );
    });
    if ((await state()).phase === 'ready') {
        // A streamed checkpoint can require a second user gesture for pointer lock.
        await sleep(320);
        assert.ok(!resume, 'Streamed checkpoint did not resume');
        return start(true);
    }
    mouseX = Math.round(x);
    mouseY = Math.round(y);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mouseX, y: Math.round(y) });
}
async function nav(followedLink) {
    const url = followedLink ?? base + query;
    if (!followedLink) {
        await send('Page.navigate', { url });
    }
    await wait(
        () =>
            ev(
                'location.href===' +
                    JSON.stringify(url) +
                    " && document.readyState==='complete' && document.querySelector('#start-button')?.disabled===false"
            ),
        30000
    );
    const t = await ev('performance.now()');
    const proto = (await send('Runtime.evaluate', { expression: 'Game.prototype' })).result.objectId;
    const { objects } = await send('Runtime.queryObjects', { prototypeObjectId: proto });
    game = (
        await send('Runtime.callFunctionOn', {
            objectId: objects.objectId,
            functionDeclaration: 'function(){ return this.find(g=>g.player); }'
        })
    ).result.objectId;
    console.log(
        'START',
        url,
        t,
        await observe(
            "[h?.constructor.name,!!g.drawSelf,document.querySelector('#start-button').textContent,document.querySelectorAll('#day-lessons>li').length,...w.active.keys()]"
        ),
        await transfer()
    );
}
const transfer = () =>
    ev(
        "['navigation','resource'].flatMap(k=>performance.getEntriesByType(k)).reduce((s,r)=>[s[0]+r.transferSize,s[1]+r.encodedBodySize,s[2]+r.decodedBodySize],[0,0,0])"
    );
async function drive(x, z, tol = 0.12, look = false) {
    const end = Date.now() + 13500;
    try {
        while (Date.now() < end) {
            const s = await state();
            if (s.phase === 'arrived' || (s.mark && !inClass)) {
                return;
            }
            if (s.phase === 'paused' && s.status !== 'failed') {
                await stop();
                await start();
                continue;
            }
            assert.equal(s.phase, 'running', JSON.stringify(s));
            const dx = x - s.x,
                dz = z - s.z,
                d = Math.hypot(dx, dz);
            if (d < tol) {
                return;
            }
            const a = Math.atan2(-dx, -dz) - s.yaw;
            const turn = Math.atan2(Math.sin(a), Math.cos(a));
            if (look && Math.abs(turn) < 0.045) {
                return;
            }
            if (Math.abs(turn) > Math.min(0.02, 0.036 / d)) {
                mouseX -= Math.round(Math.min(65, Math.max(-65, turn * 500)));
                await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mouseX, y: mouseY });
            }
            await set('KeyW', !look && Math.abs(turn) < (d < 1 ? 0.3 : 0.115));
            await sleep(10);
        }
        throw Error('Blocked en route to ' + [x, z] + JSON.stringify(await state()));
    } finally {
        await stop();
    }
}
async function path(...points) {
    for (const p of points) {
        if (typeof p === 'string') {
            await tap(p);
        } else {
            await drive(...p);
        }
        const s = await state();
        console.log(p, ...[s.x, s.y, s.z].map(n => n.toFixed(2)), Math.round(s.remaining), s.phase);
    }
}
const face = (x, z) => drive(x, z, 0.1, true);
async function cross(north) {
    await set('KeyW', true);
    try {
        await wait(async () => (north ? (await state()).z > 70 : (await state()).z < 40));
    } finally {
        await stop();
    }
    console.log('Cross', await state());
}
async function result(next = true) {
    await wait(async () => (await state()).mark || (await state()).phase === 'arrived');
    if (mode === 'day') {
        const bank = await observe('[g.audio.foley?.duration, ...g.audio.lastTake.keys()]');
        assert.ok(bank[0] > 21 && bank.length >= 2, 'Recorded footsteps did not load');
        console.log('Foley duration and sample families played', bank);
    }
    console.log(
        'ATTENDED',
        JSON.stringify(
            await observe('[g.day.lessonId,g.session.snapshot(performance.now()),h?.trace,!!g.selfSighting]')
        ),
        Date.now() / 1000,
        await transfer()
    );
    const s = await state();
    if (!s.mark) {
        await sleep(920);
        if (next) {
            await start();
        }
        return;
    }
    const lesson = s.lesson;
    await shot(lesson + '-entry');
    await sleep(900);
    if (!next && lesson !== 'thermodynamics') {
        return;
    }
    if (process.env.SKIP || ['profile', 'fast', 'library'].includes(mode)) {
        await tap('Enter');
    } else {
        inClass = true;
        const [seat, teacher] = await observe('[g.session.attendance.place,h.lesson.teacher.root.position]');
        await drive(seat.x, seat.z, .38);
        await face(teacher.x, teacher.z);
        await sleep(320);
        console.log('SEAT', lesson, await ev("document.querySelector('#objective').textContent"));
        await tap('KeyE');
        await wait(() => observe('g.session.attendance?.seated != null'));
        await sleep(2200);
        await shot(lesson + '-place');
        inClass = false;
    }
    if (lesson === 'thermodynamics') {
        await wait(() => observe('!!g.session.attendance?.dismissed'));
        return;
    }
    await wait(async () => (await state()).lesson !== lesson && (await state()).phase === 'running', 9000);
    console.log('Departure', await state());
    await shot(lesson + '-exit');
}
async function shot(name) {
    if (process.env.STILLS) {
        const image = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
        await writeFile(process.env.STILLS + '/' + name + '.jpg', Buffer.from(image.data, 'base64'));
    }
}

async function record() {
    // A static title page need not produce a compositor frame. Include
    // the real title at its wall-clock timestamp before the click.
    const title = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90 });
    const time = await ev('Date.now()/1000');
    frames.push({ file: 'title.jpg', time });
    await writeFile(frameDirectory + '/title.jpg', Buffer.from(title.data, 'base64'));
    await send('Page.startScreencast', {
        format: 'jpeg',
        quality: 90,
        maxWidth: 1920,
        maxHeight: 1080,
        everyNthFrame: 2
    });
}
let recorder;
async function audio() {
    const info = await send('Runtime.callFunctionOn', {
        objectId: game,
        functionDeclaration: `function(){
        const a=this.audio,d=a.context.createMediaStreamDestination();
        a.master.connect(d);
        const r=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus'}),parts=[];
        r.ondataavailable=e=>parts.push(e.data);
        const time=Date.now()/1000;r.start();return {r,parts,time};
    }`
    });
    recorder = info.result.objectId;
}
async function finish() {
    await send('Page.stopScreencast');
    const data = await send('Runtime.callFunctionOn', {
        objectId: recorder,
        awaitPromise: true,
        returnByValue: true,
        functionDeclaration: `function(){return new Promise(resolve=>{
        this.r.onstop=()=>{const f=new FileReader();f.onload=()=>resolve([f.result.split(',')[1],this.time]);f.readAsDataURL(new Blob(this.parts,{type:this.r.mimeType}));};this.r.stop();
    })}`
    });
    const [audio, time] = data.result.value;
    await writeFile(frameDirectory + '/audio.webm', Buffer.from(audio, 'base64'));
    await writeFile(frameDirectory + '/offset.txt', String(time - frames[0].time));
    await Promise.all(frameWrites);
    await writeFile(
        frameDirectory + '/frames.txt',
        frames
            .map(
                ({ file, time }, i) =>
                    "file '" +
                    file +
                    "'\n" +
                    (i + 1 < frames.length ? 'duration ' + Math.max(0.001, frames[i + 1].time - time) + '\n' : '')
            )
            .join('')
    );
    console.log(frames.length, 'frames', frames[0].time, frames.at(-1).time - frames[0].time);
}
const cloister = [
    [-16, 2],
    [2.45, 2],
    [2.45, 34],
    [14, 34],
    [18, 35],
    [26, 35]
];
const library = [
    [48, 35.4],
    [48, 54],
    [48, 72],
    [63, 72]
];
const courtyard = [
    [18, 42],
    [-13, 42],
    [-13, 22],
    [-19.8, 22],
    [-19.8, 16]
];
const bridge = [
    [63, 87.75],
    [60, 88.7],
    [60, 97.65],
    [63, 98.45]
];
const longWay = [
    [73.5, 31.65],
    [85.1, 31.65],
    [85.1, 18.575],
    [72.55, 18.575]
];
const hall = [
    [48, 45],
    [50.88, 45],
    [50.88, 42.74],
    [56.8, 42.74],
    [56.8, 35.35],
    [65, 35.35],
    [73.5, 35.15]
];
async function instruction(message) {
    await wait(() => ev(`document.querySelector('#objective').textContent.includes(${JSON.stringify(message)})`));
    console.log('Objective', await ev("document.querySelector('#objective').innerText"), Date.now() / 1000);
    await sleep(750);
}

async function checkRetry(attended, clock) {
    const completed = () => ev("document.querySelectorAll('#day-lessons .attended').length");
    assert.equal(await completed(), attended);
    await wait(async () => (await state()).phase === 'late', 155000);
    console.log('Timed out', await state(), await ev("document.querySelector('#start-button').innerText"));
    assert.equal(await completed(), attended);
    await sleep(900);
    await start();
    assert.equal(await completed(), attended);
    assert.equal(await ev("document.querySelector('#school-time').innerText"), clock);
    console.log('Retained', attended, await state());
}

async function conduct() {
    await instruction('collect the Hall Pass');
    await face(19.54, 28.5);
    await sleep(850);
    await tap('KeyE');
    assert.ok(await observe('g.prefectTrial.hasPass'));
    await sleep(800);
    await path(
        [18.91, 27.02],
        [17.79, 27.02],
        [17.79, 29.98],
        [16.24, 29.98],
        [16.24, 27.02],
        [17.79, 27.02],
        [17.79, 29.98],
        [18.866, 29.98]
    );
    await face(18.866, 33);
    await set('KeyW', true);
    await wait(async () => (await state()).x > 35);
    await stop();
    console.log('East Range landing', await state());
    await path([31.25, 36.28], [31.25, 32.65], [26.25, 32.65]);
    await face(26.25, 30);
    await instruction('lift the North Link latch');
    await tap('KeyE');
    await set('KeyW', true);
    await wait(() => ev("!!document.querySelector('#prefect-dialogue[open]')"));
    await stop();
    const paused = await state();
    await sleep(1050);
    assert.equal((await state()).remaining, paused.remaining);
    console.log('Inspection', paused, Date.now() / 1000);
    await tap('Enter');
    await wait(async () => (await state()).phase === 'running');
    await path([26.25, 30.45], [32, 30.45], [32, 16], [31.35, 16], 'KeyE', [28, 16]);
}

async function paperwork() {
    assert.equal(await observe('g.paperTrail.completedSteps'), 0);
    await instruction('Approach the Correction Slip');
    await path([29.08, 16.97]);
    await instruction('Press E — Take Correction Slip');
    await tap('KeyE');
    await instruction('Correction Slip taken.');
    await path(
        [29.02, 16],
        [32, 16],
        [32, -3.5],
        [10.93, -3.5],
        [10.93, 1.6],
        [4, 1.6],
        [2.45, 2],
        [2.45, 34],
        [14, 34],
        [18, 35],
        [26, 35.24],
        [33, 35.29],
        [40.55, 35.15],
        [44, 35.15],
        [48, 35],
        [48, 45],
        'KeyE',
        [44.55, 45]
    );
    await instruction('Press E — Countersign');
    await tap('KeyE');
    await instruction('Correction Slip countersigned.');
    assert.ok(await observe('g.paperTrail.canAttend'));
    await path([48, 45], [48, 54.5], 'KeyE', [45.2, 54.5]);
}

// Reproduce the photographed sightline, then press against the north
// elevation at the original fall site before circling the tower and lawn.
async function perimeter() {
    await path([-16, 2], [2.45, 2], [2.45, 31.55]);
    await face(5, 30);
    await sleep(660);
    if (frameDirectory) {
        const shot = await send('Page.captureScreenshot');
        await writeFile(frameDirectory + '/gate.png', Buffer.from(shot.data, 'base64'));
    }
    await path([2.45, 30], [8, 30]);
    await face(8, 34);
    await set('KeyW', true);
    await sleep(1600);
    await stop();
    const edge = await state();
    console.log('Edge', edge, await observe('[...w.active.keys()]'));
    assert.ok(Math.abs(edge.y + .195) < .001 && edge.z > 30.3 && edge.z < 30.5);
    await tap('Space');
    await set('KeyW', true);
    await set('KeyA', true);
    await sleep(740);
    await stop();
    await sleep(650);
    const corner = await state();
    assert.ok(Math.abs(corner.y + .195) < .001 && corner.z < 30.5);
    await path([8, 30], [14, 30], [14, 24.3], [23.85, 24.3], [23.85, 30],
        [23.85, 4.15], [6, 4.15], [6, 30], [2.45, 30]);
    const back = await state();
    console.log('Returned from perimeter', back);
    assert.equal(back.phase, 'running');
    assert.equal(back.y, 0);
}

async function listen() {
    await path([-16, 2], [2.45, 2], [2.45, 16]);
    await face(8, 18);
    for (let second = 0; second < 24; second++) {
        const output = await observe('[g.audio.room, g.audio.event?.sound, g.audio.voices.size]');
        assert.equal(output[0], 'cloister');
        console.log('Cloister', second, ...output);
        await sleep(1000);
    }
    assert.equal((await state()).phase, 'running');
}

async function run() {
    await nav();
    // Profile mode measures render and upload calls in the browser without
    // altering time, movement, the timetable or the rendered output.
    if (mode === 'profile' || process.env.MEASURE) {
        const r = await send('Runtime.callFunctionOn', {
            objectId: game,
            functionDeclaration: 'function(){const g=this,p=g.player;return (' + profileFrames.toString() + ')();}'
        });
        meter = r.result.objectId;
    }
    if (frameDirectory) {
        await record();
        await send('Page.bringToFront');
        await sleep(1150);
    }
    await start();
    if (frameDirectory) {
        await audio();
    }
    if (mode === 'explore') {
        assert.equal(await observe('g.day'), null);
        await path(...cloister, [48, 35.2], [48, 54.5], [47.55, 54.5], 'KeyE', [44, 54.5]);
        await face(40, 54.5);
        await passPlane(s => s.x > 140.4);
        await path([141.8, -7], [155.2, -7], [163.1, -17.06]);
        await use('bridge');
        await machineWait(s => s.bridge === 1);
        await path([164, -17.4], [164, -29], [159.7, -29]);
        await use('Reset');
        await path([161.7, -29]);
        await use('washdown');
        await path([163.1, -29]);
        await use('washdown');
        await machineWait(s => s.bypass === 1);
        await path([157.4, -29], [157.4, -17], [155.2, -7], [141.8, -7], [141.8, 0]);
        await face(136, 0);
        await passPlane(s => s.x < 60);
        console.log('Explore return', await state());
        return;
    }
    if (mode === 'attendance') {
        return checkAttendance();
    }
    if (mode === 'shortcut') {
        await path(...cloister, [48, 35.2], [48, 38.57]);
        await face(51, 39.2);
        await shot('shelf');
        await use('Release atlas');
        await sleep(1300);
        await path([48, 40.2]);
        await face(51, 40.2);
        await shot('open');
        await passPlane(s => s.x > 60);
        await path([65, 98.1]);
        await shot('gallery');
        await face(69, 98.1);
        await passPlane(s => s.x < 50);
        console.log('Reciprocal release', await state());
        return;
    }
    if (query.includes('lesson=') || mode === 'lower') {
        return lower();
    }
    if (mode === 'perimeter') {
        return perimeter();
    }
    if (mode === 'listen') {
        return listen();
    }
    if (mode === 'conduct' || mode === 'paper') {
        if (mode === 'conduct') {
            await conduct();
        } else {
            await paperwork();
        }
        await wait(async () => (await state()).phase === 'arrived');
        console.log('Practice complete', await state());
        return;
    }
    if (mode === 'day') {
        assert.equal(await observe('!!g.drawSelf && !!h.eventId'), true);
        assert.equal(await observe('g.day.snapshot(g.session.phase).lessons.length'), 12);
    }
    if (!query.includes('practice')) {
        await shot('gate');
        if (mode === 'day' || mode === 'late') {
            await path([-11.6, -5.27]);
            await face(-11.6, 1);
            await shot('hurdle');
            await tap('Space');
            await path([-11.6, -.84], [-8.5, 2], ...cloister.slice(1));
        } else {
            await path(...cloister);
        }
        if (mode === 'late') {
            const remaining = (await state()).remaining;
            await sleep(remaining + 260);
            await shot('grace');
        }
        await path([26, 36.9], 'KeyE');
        await sleep(440);
        await shot('math-door');
        await path([26, 40]);
        if (mode === 'late') {
            assert.ok(await observe('g.session.attendance.margin < 0'));
            await shot('sheepish');
            await sleep(1750);
            await tap('Enter');
            await wait(async () => (await state()).lesson === 'latin');
            await checkRetry(1, '09:00');
            return;
        }
        await result();
    }
    if (mode === 'library' || mode === 'profile' || mode === 'control') {
        await path([26, 35.44], ...library);
    } else {
        if (mode === 'counterflow') {
            await path([26, 38.02]);
            const parked = await state();
            await sleep(5200);
            const later = await state();
            assert.ok(Math.hypot(later.x - parked.x, later.z - parked.z) < 0.02);
            await set('KeyS', true);
            await wait(async () => (await state()).z > 39.75, 3000);
            await set('KeyS', false);
            await sleep(1000);
            console.log('Against the stream', parked, later, await state());
            await path([26.2, 35.37]);
            await face(26.2, 32);
        } else if (mode !== 'fast') {
            await sleep(1460);
            await path([26.2, 35.45]);
            await face(26.2, 32);
            if (mode === 'hesitant') {
                await sleep(19100);
            } else {
                await sleep(5380);
            }
        }
        await cross(true);
        if (mode === 'day') {
            await path([63, 74.3]);
            await face(63, 70);
            await sleep(600);
            await cross(false);
            await path([26.2, 35.29]);
            await face(26.2, 32);
            await sleep(500);
            await cross(true);
        }
    }
    await path([63, 77], [62.05, 77], 'KeyE', [59.35, 77]);
    const full = mode === 'day' || mode === 'control';
    await result(full);
    if (!full) {
        return;
    }
    await path([63, 77], ...library.toReversed(), [18, 35], ...courtyard, [-19, 16], 'KeyE', [-16.75, 16]);
    await result();
    await path(...courtyard.toReversed(), [18, 35], ...library, ...bridge, 'KeyE', [63, 101.4]);
    await result();
    await path(...bridge.toReversed().slice(0, 3), [56.65, 88.7], [56.65, 87.2], 'KeyE');
    await set('KeyW', true);
    await wait(async () => (await state()).x > 70);
    await stop();
    console.log('Balcony', await state());
    await shot('hall');
    await path([74.55, 39.85], [74.55, 42.85], [74.25, 42.85]);
    await face(71, 42.85);
    await path('Space', [71, 42.85]);
    await sleep(1000);
    await path([73, 42.85], [73, 35.15], ...longWay, 'KeyE', [70, 18.575]);
    await result();
    await path(...longWay.toReversed());
    if (mode === 'day') {
        await path([73.5, 35.1], [72, 35]);
        await face(76, 35);
        await sleep(740);
        await tap('Space');
        await sleep(1160);
        await face(72, 44.5);
        await sleep(950);
        console.log('SHORT WAY', await observe('!!g.selfSighting'), Date.now() / 1000);
    }
    await path(
        ...hall.toReversed(),
        [48, 35.4],
        [18, 35],
        [14, 34],
        [2.55, 34],
        [2.55, 30],
        [14.75, 30],
        [14.75, 27.02],
        'KeyE',
        [16.24, 27.02]
    );
    for (let i = 0; i < 8; i++) {
        const z = i % 2 ? 27.02 : 29.98;
        await path([i % 2 ? 17.79 : 16.24, z], [i === 7 ? 18.96 : i % 2 ? 16.24 : 17.79, z]);
    }
    await path('KeyE', [18.92, 28.23]);
    if (mode === 'day') {
        await result();
        if (process.env.RETRIES) {
            await tap('KeyE');
            assert.ok(await observe('g.prefectTrial.hasPass'));
            await checkRetry(6, '13:15');
            assert.ok(await observe('!g.prefectTrial.hasPass'));
        }
        await conduct();
        await result();
        if (process.env.RETRIES) {
            await path([29.08, 16.97], 'KeyE');
            assert.equal(await observe('g.paperTrail.completedSteps'), 1);
            await checkRetry(7, '14:15');
        }
        await paperwork();
        await result();
        return lower();
    }
    await result(false);

    assert.equal(await observe('g.day.snapshot(g.session.phase).phase'), 'complete');
}
try {
    const { targetInfos } = await send('Target.getTargets');
    ({ sessionId: sid } = await send('Target.attachToTarget', {
        targetId: targetInfos.find(t => t.type === 'page').targetId,
        flatten: true
    }));
    for (const method of ['Page.enable', 'Runtime.enable', 'Network.enable', 'Page.bringToFront']) {
        await send(method);
    }
    await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await send('Network.setCacheDisabled', { cacheDisabled: mode !== 'profile' || process.env.COLD === '1' });
    await send('Emulation.setDeviceMetricsOverride', {
        width: 1920,
        height: 1080,
        deviceScaleFactor: 1,
        mobile: false
    });
    for (let i = 0; i < (mode === 'profile' ? Number(process.env.RUNS || 4) : 1); i++) {
        if (i === 1) {
            await send('Network.setCacheDisabled', { cacheDisabled: false });
        }
        if (i === 1) {
            await send('Page.navigate', { url: base });
            await wait(() => ev("document.readyState === 'complete' && !!document.querySelector('#start-button')"));
            await ev("localStorage.setItem('level','1');localStorage.setItem('lateForClass.controls',JSON.stringify({soundVolume:.41,level:1,keyboardLayout:'standard'}))");
        }
        await run();
        if (mode === 'profile') {
            assert.equal(await observe('g.day.snapshot(g.session.phase).lessons.length'), 12);
            if (i >= 1) {
                assert.ok(await observe('Math.abs(g.controlSettings.soundVolume - .41) < .051'));
                console.log('Returning profile retained volume', await observe('g.controlSettings.soundVolume'));
            }
        }
        if (meter) {
            console.log(
                'PROFILE',
                JSON.stringify(
                    (
                        await send('Runtime.callFunctionOn', {
                            objectId: meter,
                            functionDeclaration: 'function(){return this()}',
                            returnByValue: true
                        })
                    ).result.value
                )
            );
            await send('Page.navigate', { url: 'about:blank' });
            await sleep(270);
        }
    }
} catch (error) {
    if (game) {
        await shot('error');
        console.log('Contacts', await observe("Array.from(w.active.values()).flatMap(l=>l.solids.filter(s=>s.checkCollision(p.position,.34,1.79)).map(s=>s.id))"));
        console.log('ERROR', await state(), await ev("document.querySelector('#objective').textContent"));
    }
    throw error;
} finally {
    try {
        if (recorder) {
            await finish();
        }
    } finally {
        chrome.kill();
        await exit;
        await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
}

async function use(name) {
    const prompt = await ev("document.querySelector('#objective').textContent");
    console.log('USE', name, prompt, Date.now() / 1000);
    assert.ok(prompt.includes(name), prompt + ' expected ' + name);
    await sleep(320);
    await tap('KeyE');
}

async function passPlane(check) {
    await set('KeyW', true);
    try {
        await wait(async () => check(await state()), 6000);
    } finally {
        await stop();
    }
}

async function machineWait(test, ms = 10000) {
    const t = Date.now();
    await wait(() => observe('(' + test + ')(w.machines.state)'), ms);
    console.log('WAIT', test.toString(), (Date.now() - t) / 1000, (await state()).lesson);
}

async function lower() {
    const alt = mode === 'stairs';
    const wrong = Boolean(process.env.DETOURS);
    const recover = mode === 'recover';
    if ((await state()).lesson === 'hygiene') {
        await shot('distribution');
        await face(40, 54.5);
        await passPlane(s => s.x > 140.4);
        await shot('linen');
        if (wrong) {
            await path([142.6, -1.2], [141.8, -7], [151, -7], [141.8, -7]);
        }
        if (alt) {
            await path([141.8, -7], [155.2, -7]);
        } else {
            await path([141.72, 0]);
            await face(150, 0);
            await tap('Space');
            await path([150, 0], [158, -7]);
        }
        await path([166.79, -7]);
        await use('door');
        await path([170, -7]);
        await result();
    }
    if ((await state()).lesson === 'hydrodynamics') {
        await path([165, -7], [163, -15.9]);
        await face(163, -32);
        await shot('pressure');
        if (wrong) {
            await path([172, -15.5], [163.1, -17.08]);
            await use('bridge');
            await path([159.7, -17.14]);
            await use('Reset');
        }
        if (alt || recover) {
            await path([161.7, -17.05]);
            await use('washdown');
        }
        await path([163.1, -17.08]);
        await use(alt || recover ? 'washdown' : 'bridge');
        await sleep(800);
        await shot('bridge');
        const x = alt || recover ? 157.4 : 164;
        await path([x, -17.4]);
        await machineWait(alt || recover ? s => s.bypass === 1 : s => s.bridge === 1);
        await path([x, -29.4], [157.19, -31]);
        await use('door');
        await path([154, -31]);
        await result();
    }
    if ((await state()).lesson === 'textiles') {
        await path([158, -31], [158, -35], [158, -36.03], [143, -36.03], [143, -15], [143, -.4], [149, -.4]);
        await face(149, 5);
        await shot('loading');
        await path([149, .95]);
        const watchPost = mode === 'day' && !process.env.SKIP;
        if (watchPost) {
            await face(154, 2.29);
        }
        await use('Call loading');
        if (watchPost) {
            await sleep(385);
            await shot('parcel-feed');
            await face(155, -.68);
            mouseY -= 170;
            await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mouseX, y: mouseY });
            await sleep(1080);
            await shot('parcel-outlet');
            await sleep(360);
            mouseY += 170;
            await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mouseX, y: mouseY });
        }
        if (alt) {
            await path([147.28, .9]);
            await use('Stop at');
        }
        if (wrong) {
            await machineWait(s => s.carrier === 'loading');
            await path([149, 4.65, .66]);
            await machineWait(s => s.carrier === 'dispatch');
            await path([145.2, 9.24]);
            await shot('dispatch');
            await use('Recall and divert');
            await path([144.7, .5], [149, .94]);
        } else {
            await path([150.75, .9]);
            await use('Teaching');
        }
        await machineWait(s => s.carrier === 'loading');
        await path([149, 2.35], [149, 4.65, .66]);
        await face(165, 6.4);
        await shot('travelling');
        if (alt) {
            await machineWait(s => s.carrier === 'teaching');
            await path([168.82, 5]);
        } else {
            await face(153, 16);
            await wait(async () => (await state()).x > (recover ? 150 : 154.25));
            await tap('Space');
            await set('KeyW', true);
            await sleep(775);
            await stop();
            await sleep(650);
            console.log('Transfer', await state());
            await shot('transfer');
            if (recover) {
                assert.ok((await state()).y < -6);
                await path([153.8, 12.26], [144.5, 12.26], [144.5, .5], [149, .94]);
                await machineWait(s => s.carrier === 'loading', 18000);
                await path([149, 4.75, .55]);
                await machineWait(s => s.carrier === 'teaching');
                await path([168.5, 5]);
            } else {
                assert.ok((await state()).y > -4);
                await path([168.3, 9.4]);
            }
        }
        await path([168.9, 8]);
        await use('door');
        await path([172, 8]);
        await result();
    }
    if ((await state()).lesson === 'thermodynamics') {
        await path([168.18, 8], [168.18, 14.76]);
        await shot('lift');
        if (mode === 'recall') {
            await path([172.45, 14.65]);
            await use('steam');
            await path([174, 14.65]);
            await use('Call goods');
            await machineWait(s => s.liftY === -3.6);
            await tap('KeyR');
            await wait(() => observe('g.day.retries[11] === 1'));
            assert.equal(await observe('w.machines.state.steam'), false);
            assert.equal(await observe('w.machines.state.gate'), 0);
            await path([168.18, 8], [168.18, 14.76]);
        }
        if (wrong) {
            await path([174.05, 14.8]);
            await use('Call goods');
            await path([167.8, 16.05], [167.8, 23], [167.8, 16.05]);
        }
        if (alt) {
            await path([167.8, 16.05], [167.8, 26], [171, 26], [171, 16.05],
                [167.8, 16.05], [167.8, 26], [171, 26], [171, 16.05], [172.45, 16.05], [172.45, 21.3]);
        } else {
            await path([172.45, 14.65]);
            await use('steam');
            await path([174, 14.65]);
            await use('Call goods');
            await face(175, 19);
            await machineWait(s => s.liftY === -3.6);
            await path([176.13, 14.66]);
            await use('gate');
            await machineWait(s => s.gate > .8);
            await path([175, 14.85], [175, 17.56], [175.62, 16.94]);
            await use('Ground');
            await path([175, 18]);
            await face(182, 17.47);
            await machineWait(s => s.liftY < -6.94);
            await shot('clock');
            if (mode === 'recall') {
                await tap('Escape');
                await wait(async () => (await state()).phase === 'paused');
                const frozen = await observe('[p.position.y,w.machines.time,g.session.elapsedMs(performance.now())]');
                await sleep(1450);
                assert.deepEqual(await observe('[p.position.y,w.machines.time,g.session.elapsedMs(performance.now())]'), frozen);
                console.log('Paused mid-ride', frozen);
                await start();
            }
            await machineWait(s => s.liftY < -13.05);
            await shot('clock-again');
            await face(175, 22);
            await machineWait(s => s.liftY === -17.6 && s.gate > .8);
            if (mode === 'recall') {
                await path([175.55, 16.92]);
                await use('Return');
                await path([175, 17.5]);
                await machineWait(s => s.liftY === -3.6 && s.gate > .8);
                await path([175, 14.79], [175, 17.52], [175.6, 16.88]);
                await use('Ground');
                await path([175, 18]);
                await machineWait(s => s.liftY === -17.6 && s.gate > .8);
            }
        }
        await path([175, 23], [173.9, 27.4]);
        await face(173.9, 48);
        await shot('furnace');
        if (recover) {
            await path([174, 29.6]);
            await wait(() => observe('w.machines.parts.find(p=>p.name==="piston").z<32.4'));
            await path([174, 32.4]);
            await wait(() => observe('w.machines.parts.find(p=>p.name==="piston").z>35.5'));
            await tap('Space');
            await path([174, 41.1]);
        } else {
            await path([169.9, 28.35]);
            await use('piston');
            await path([168, 29]);
            await machineWait(s => s.lock === 1);
            await path([168, 41.2]);
        }
        await path([173, 41.92]);
        await use('door');
        await path([173, 45]);
        await result();
        inClass = true;
        await path([173.15, 49]);
        await face(173, 55);
        await passPlane(s => s.x < 0);
        await shot('tomorrow');
        await wait(async () => (await state()).phase === 'arrived');
        const marks = await observe('g.day.marks.filter(Boolean)');
        console.log('REGISTER', JSON.stringify(marks));
        const first = Number(new URLSearchParams(query).get('lesson') || 1);
        const links = Array.from({ length: 13 - first }, (_, i) => '?lesson=' + (first + i));
        assert.equal(marks.length, links.length);
        assert.ok(marks.every(mark => mark.count === 1));
        assert.equal(new Set(await observe('g.day.snapshot(g.session.phase).lessons.map(l=>l.schedule.roomId)')).size, 12);
        assert.deepEqual(await ev("[...document.querySelectorAll('#register a')].map(a=>a.search)"), links);
        await shot('register');
        await sleep(2300);
        if (process.env.REPLAY_LEG) {
            const [x, y] = await ev(`(() => {
                const box = document.querySelector('#register a').getBoundingClientRect();
                return [box.x + box.width / 2, box.y + box.height / 2];
            })()`);
            for (const type of ['mousePressed', 'mouseReleased']) {
                await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
            }
            await nav(base + links[0]);
            await start();
            assert.equal(await observe('g.day.snapshot(g.session.phase).lessons.findIndex(l=>l.status==="active")'), first - 1);
            assert.equal(await observe('g.day.marks.filter(Boolean).length'), 0);
            console.log('Replayed from register', await state());
        }
    }
}

async function checkAttendance() {
    await path(...cloister, [26, 36.9]);
    await set('KeyE', true);
    assert.equal(await observe('g.session.attendance'), null);
    await sleep((await state()).remaining - 3200);
    await path([26, 40]);
    await wait(() => observe('!!g.session.attendance'));
    const mark = await observe('g.day.marks[0]');
    assert.ok(mark.margin > 0 && mark.margin < 4000);
    assert.equal(await observe('g.session.attendance.seated'), null);
    console.log('Before the bell', mark);
    inClass = true;
    await path([26, 36.9]);
    await sleep(4200);
    await path([26, 41.25]);
    assert.deepEqual(await observe('g.day.marks[0]'), mark);
    await tap('KeyE');
    await sleep(600);
    await tap('Escape');
    await wait(async () => (await state()).phase === 'paused');
    const seated = await observe('g.session.attendance.seated');
    assert.ok(seated > 0 && seated < 5);
    await sleep(1250);
    assert.equal(await observe('g.session.attendance.seated'), seated);
    await start();
    await wait(async () => (await state()).lesson === 'latin');
    const departure = await state();
    console.log('Seated pause and dismissal', seated, departure);
    await send('Emulation.setFocusEmulationEnabled', { enabled: false });
    const tab = await send('Target.createTarget', { url: 'about:blank' });
    await wait(async () => (await state()).phase === 'paused');
    const remaining = (await state()).remaining;
    await sleep(580);
    assert.equal((await state()).remaining, remaining);
    await send('Target.closeTarget', { targetId: tab.targetId });
    await send('Page.bringToFront');
    await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    if (!(await state()).locked) {
        await start();
    }
    await tap('KeyR');
    await wait(() => observe('g.day.retries[1] === 1'));
    assert.deepEqual(await observe('g.day.marks[0]'), mark);
    assert.equal((await state()).z, departure.z);
    await tap('Escape');
    await wait(async () => (await state()).phase === 'paused');
    const { x, y } = await ev(`(() => {
        const r = document.querySelector('#restart-day-button').getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    })()`);
    for (const type of ['mousePressed', 'mouseReleased']) {
        await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    }
    await wait(async () => (await state()).lesson === 'mathematics');
    assert.equal(await observe('g.day.marks.length'), 0);
    console.log('Focus, retry and restart', await state());
}
