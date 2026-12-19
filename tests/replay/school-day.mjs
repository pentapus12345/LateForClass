import { survey } from './sign-survey.mjs';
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
        'chooser', 'lower', 'attendance', 'explore', 'recall', 'late', 'stairs', 'recover', 'shortcut', 'profile'
    ].includes(mode)
);
if (process.env.STILLS) {
    await mkdir(process.env.STILLS, { recursive: true });
}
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
            scenes: [[305,331,40,47],[353,379,40,47],[535,562,28,44],[405,424,30,58]].map(rect => {
                const samples = sorted.filter(row => row[6]>=rect[0] && row[6]<=rect[1] &&
                    row[7]>=rect[2] && row[7]<=rect[3]);
                return { rect, n:samples.length, ms:[.5,.95,1].map(p=>samples[Math.ceil(samples.length*p)-1]?.[0]) };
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
        await face(lesson==='botany'?550:teacher.x, teacher.z);
        await sleep(320);
        console.log('SEAT', lesson, await ev("document.querySelector('#objective').textContent"));
        await tap('KeyE');
        await wait(() => observe('g.session.attendance?.seated != null'));
        await sleep(2200);
        await shot(lesson + '-place');
        if (lesson === 'botany') {
            await sleep(1750);
            await tilt(.99);
            await shot('tree');
            await sleep(1840);
            await tilt(0);
            await face(548.4,72.2);
            await shot('rain');
        }
        inClass = false;
    }
    if (lesson === 'botany') {
        return wait(async () => (await state()).phase === 'arrived', 17000);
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
        if (game) {
            console.log('VIEW', name, JSON.stringify(await observe('[p.position.toArray(),p.yaw,p.pitch,Array.from(w.active.keys())]')));
        }
        const image = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
        await writeFile(process.env.STILLS + '/' + name + '.jpg', Buffer.from(image.data, 'base64'));
        if (game && process.env.SURVEY) {
            const data = await observe('(' + survey.toString() + ')(g, THREE)');
            await writeFile(process.env.STILLS + '/' + name + '.json', JSON.stringify(data));
        }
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
    const end = Date.now() / 1000;
    await send('Page.stopScreencast');
    // Chrome sends no frames while a static register remains on screen.
    // Repeat its last sample at stop time to preserve the actual reading time.
    const last = frames.at(-1);
    if (last && end > last.time) {
        frames.push({ file: last.file, time: end });
    }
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
    await wait(async () => (await state()).phase === 'late', (await state()).remaining + 15000);
    console.log('Timed out', await state(), await ev("document.querySelector('#start-button').innerText"));
    assert.equal(await completed(), attended);
    await sleep(900);
    await start();
    assert.equal(await completed(), attended);
    assert.equal(await ev("document.querySelector('#school-time').innerText"), clock);
    console.log('Retained', attended, await state());
}

async function tilt(angle) {
    for (let i = 0; i < 20; i++) {
        const delta = angle - (await state()).pitch;
        if (Math.abs(delta) < .01) {
            return;
        }
        mouseY -= Math.round(Math.min(70, Math.max(-70, delta * 500)));
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mouseX, y: mouseY });
        await sleep(18);
    }
    assert.fail('Unable to look along shaft');
}

function corner(flight) {
    return [[16.3, 27.09], [19.08, 27.09], [19.08, 29.9], [16.3, 29.9]][flight % 4];
}

async function towerWalk(first, last) {
    for (let n = first; ; n += Math.sign(last - first)) {
        await path([...corner(n), .072]);
        const height = n <= 6 ? n * 1.15 : [8.4, 10.04, 11.04][n - 7];
        await wait(() => observe('p.isGrounded && Math.abs(p.position.y - ' + height + ') < .02'), 1000);
        if (n === last) {
            return;
        }
    }
}

async function towerAscent() {
    await path([17.7, 28.5]);
    await tilt(1.52);
    await shot('shaft-up');
    await sleep(550);
    await tilt(.19);
    await path(corner(0));
    await towerWalk(1, 4);
    await face(19, 29);
    await tilt(.83);
    await shot('lancets');
    await tilt(.23);
    await towerWalk(5, 6);
    await face(18.866, 31);
    await shot('tower-link');
    await towerWalk(7, 9);
    await tilt(0);
    await path('KeyE', [18.92, 28.23]);
}

async function towerDescent() {
    const attempt = process.env.FALL;
    await path([18.92, 27.07], [17.79, 27.07, .105]);
    await path([17.77, 27.56, .1]);
    await face(17.57, 28.54);
    await tilt(-1.16);
    await shot('shaft');
    if (attempt) {
        if (attempt === 'drop') {
            await path([17.7, 28.5, .12]);
        } else {
            const target = attempt === 'jump' ? [16.32, 29.88] : [16.32, 28.67];
            await face(...target);
            if (attempt === 'jump') {
                await tap('Space');
            }
            await path(target);
        }
        const heights = [];
        do {
            const [y, grounded] = await observe('[p.position.y,p.isGrounded]');
            heights.push(y);
            if (grounded || heights.length > 150) {
                break;
            }
            if (heights.length === 8) {
                await shot('mid-fall');
            }
            await sleep(20);
        } while (true);
        console.log('FALL', attempt, heights, await state());
        assert.ok(await observe('p.isGrounded'));
        const y = (await state()).y;
        if (attempt === 'drop') {
            assert.ok(Math.abs(y) < .01 && heights.length > 20);
        } else {
            if (attempt === 'jump') {
                assert.equal(y, 8.4);
            } else {
                assert.ok(y > 8.4 && y < 10.04);
            }
        }
        await tilt(0);
        await shot('landed-' + attempt);
    } else {
        await path([17.78, 27.09]);
        await tilt(-.47);
        await towerWalk(8, 0);
        await tilt(0);
        await path([17.7, 28.5]);
    }
    if (!attempt || attempt === 'drop') {
        await tilt(1.54);
        await shot('shaft-up');
        await tilt(0);
        await path(corner(0));
        await face(14, 27.13);
        await use('door');
        await path([14.75, 27.13]);
        await shot('tower-out');
    }
}


async function conduct() {
    await instruction('collect the Hall Pass');
    await face(19.54, 28.5);
    await sleep(850);
    await tap('KeyE');
    assert.ok(await observe('g.prefectTrial.hasPass'));
    await sleep(800);
    await path([18.92, 27.07], [17.8, 27.07], [17.77, 27.69, .055]);
    await face(17.7, 28.5);
    await tilt(-1.43);
    await sleep(650);
    await shot('shaft');
    await tilt(-.55);
    await path([17.78, 27.09]);
    await towerWalk(8, 6);
    await tilt(0);
    await path([18.866, 29.98]);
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

async function converse(who, choice, name, key = 'KeyE') {
    await sleep(150);
    const prompt = await ev("document.querySelector('#objective').textContent");
    assert.ok(prompt.includes(who), prompt + ' expected ' + who);
    await shot(name + '-approach');
    if (process.env.HELD) {
        await set(key, true);
        await sleep(430);
        await set(key, false);
    } else {
        await tap(key);
    }
    await wait(() => ev("!!document.querySelector('#exchange[open]')"));
    assert.ok(await ev("document.activeElement === document.querySelector('#exchange button')"));
    assert.ok(await ev("document.querySelector('#exchange').scrollWidth <= document.querySelector('#exchange').clientWidth"));
    const t = Date.now();
    const frozen = await observe('[g.session.elapsedMs(performance.now()),w.machines.time,p.position.toArray()]');
    await sleep(frameDirectory ? 2140 : 600);
    await shot(name);
    console.log('Exchange', name, await ev("document.querySelector('#exchange').innerText"), Date.now()/1000);
    if (choice) {
        if (process.env.REPLY === 'mouse') {
            const [x, y] = await ev(`(() => {
                const button = document.querySelectorAll('#exchange button')[${choice - 1}];
                const r = button.getBoundingClientRect();
                return [r.x + r.width / 2, r.y + r.height / 2];
            })()`);
            for (const type of ['mousePressed', 'mouseReleased']) {
                await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
            }
        } else if (process.env.REPLY === 'arrows') {
            for (let i = 1; i < choice; i++) {
                await tap('ArrowDown');
            }
            await tap('Enter');
        } else {
            await tap('Digit' + choice);
        }
        await sleep(frameDirectory ? 2300 : 1250);
        await shot(name + '-answer');
    }
    if (process.env.BACK && choice) {
        await tap('Backspace');
        await shot(name + '-back');
        assert.ok(await ev("document.activeElement === document.querySelector('#exchange button')"));
        assert.ok(await ev("!document.querySelector('#exchange .back')"), 'Back must return to the current opening page');
    }
    assert.deepEqual(await observe('[g.session.elapsedMs(performance.now()),w.machines.time,p.position.toArray()]'), frozen);
    await tap('Escape');
    await wait(async () => (await state()).phase === 'running');
    console.log('READ', name, (Date.now()-t)/1000);
}

async function tryStaffDoor() {
    if (process.env.LOCKED) {
        await path([-24, -3], [-24, -5.54]);
        await face(-24, -7);
        await shot('locked');
        await set('KeyW', true);
        await sleep(720);
        await stop();
        await shot('closed');
        const s = await state();
        console.log('Staff door before certification', s);
        assert.ok(s.x < 0 && s.z > -5.96);
        await path([-24, -3], [-25.4, -3], [-25.4, -1.63]);
    }
}

async function evidence() {
    const viaDesk = !!process.env.DESK;
    if (process.env.LIBRARY) {
        assert.match(await observe('g.story.dispute()'), /via Library Court/);
    }
    const libraryWay = [[2.45,34],[14,34],[18,35],[26,35.24],[33,35.29],[40.55,35.15],[44,35.15],[48,35]];
    if (!process.env.NO_SLIP) {
        await path([29.08,16.97]);
        await instruction('Press E — Take Correction Slip');
        await tap('KeyE');
        assert.ok(await observe('!!g.story.bag.Slip'));
    }
    await path([29.02,16],[32,16],[32,-3.5],[10.93,-3.5],[10.93,1.6],[4,1.6],[2.45,2]);
    if (viaDesk) {
        await path(...libraryWay,[48,45]);
        await face(45,45);
        await shot('book-closed');
        await tap('KeyE');
        await shot('book-open');
        await path([44.55,45]);
        await face(44.5,43.5);
        await converse('forms clerk',1,'forms');
        await path([48,45],[48,54.5],'KeyE',[44.6,54.5]);
        await face(43.25,56.27);
        await converse('registrar',2,'discrepancy');
        assert.ok(!(await state()).mark);
        await path([48,54.5],...libraryWay.toReversed(),[2.45,2]);
    }
    await path([-16,2],[-20.8,2],[-20.8,-3],'KeyE',[-25.4,-3],[-25.4,-1.63]);
    await tryStaffDoor();
    await face(-25.4,1);
    if (viaDesk) {
        await converse('porter',1,'passage');
        assert.ok(!await observe('g.story.bag.Counterfoil'));
    }
    await converse('porter',process.env.TALLY ? 4 : 2,'ledger');
    assert.ok(await observe('!!g.story.bag.Counterfoil'));
    if (process.env.PUBLIC) {
        await path([-25.4,-3],[-20.8,-3],[-20.8,2],[-16,2],[2.45,2],...libraryWay);
    } else {
        await path([-24,-3],[-24,-5.54]);
        await face(-24,-7);
        await passPlane(s=>s.x>200);
        await path([207,12.2]);
        await shot('staff');
        await face(207,15);
        await passPlane(s=>s.x<90);
        await path([74.4,42.85]);
        await face(70,42.85);
        await shot('return');
        await path('Space',[71,42.85]);
        await sleep(900);
        await path([73,42.85],[73,35.15],...hall.toReversed().slice(1));
    }
    await path([48,54.5]);
    await face(45,54.5);
    await shot('catalogue-door');
    if (!viaDesk) {
        await tap('KeyE');
    }
    await shot('catalogue-open');
    await path([44.6,54.5]);
    await face(43.25,56.27);
    await converse('registrar',1,'amended');
    await wait(async () => !!(await state()).mark);
    if (viaDesk) {
        inClass = true;
        await path([43.08, 55.25]);
        await face(43.25, 56.27);
        await converse('registrar',0,'filed');
        inClass = false;
        assert.ok(await observe('g.story.flags.filed && !g.story.bag.Counterfoil'));
    }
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

async function checkChooser() {
    for (let i = 1; i <= 15; i++) {
        await send('Page.navigate', { url: base + 'levels/' });
        await wait(() => ev("document.querySelectorAll('#journeys a').length === 15"));
        if (i === 1) {
            await shot('chooser');
        }
        const { x, y, href, name } = await ev(`(() => {
            const a = document.querySelectorAll('#journeys a')[${i - 1}];
            a.scrollIntoView({ block: 'center' });
            const box = a.getBoundingClientRect();
            return { x: box.x + 25, y: box.y + 20, href: a.href, name: a.firstChild.textContent };
        })()`);
        assert.equal(href, base + '?lesson=' + i);
        for (const type of ['mousePressed', 'mouseReleased']) {
            await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
        }
        await nav(href);
        await start();
        const snap = await observe('g.day.snapshot(g.session.phase)');
        assert.equal(name, i + '. ' + snap.className);
        assert.equal(snap.lessons.findIndex(row => row.status === 'active'), i - 1);
        const s = await state();
        assert.ok(s.locked && s.remaining > 0 && !s.mark && !s.block);
        const progress = await observe('[g.story.last, !!g.story.flags.filed, !!g.story.flags.unfolded, Object.keys(g.story.bag)]');
        assert.deepEqual(progress, [s.lesson, i > 8, i >= 13, []]);
        assert.equal(snap.lessons.filter(row => row.mark).length, 0);
        console.log('Chosen', name, s.x, s.y, s.z, s.remaining);
        await shot('journey-' + i);
        await tap('KeyT');
        await wait(() => ev("!!document.querySelector('#exchange[open]')"));
        const page = await ev("document.querySelector('#exchange p').innerText");
        const current = snap.lessons[i - 1];
        const row = page.split('\n').find(line => line.startsWith('•'));
        assert.ok(row.includes(snap.className) && row.includes(current.roomNumber) &&
            row.includes(current.schedule.startTime), row);
        assert.equal(page.includes('Comparative Anatomy'), i >= 13);
        if (i === 13) {
            await shot('timetable');
        }
        await tap('KeyT');
        await wait(async () => (await state()).locked);
    }
    await nav();
    assert.equal((await state()).lesson, 'mathematics');
}

async function run() {
    if (mode === 'chooser') {
        return checkChooser();
    }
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
    if (process.env.TIMEOUT) {
        const before = await state();
        await sleep(before.remaining + 10200);
        assert.equal((await state()).phase, 'late');
        await shot('timeout');
        await start();
        assert.equal((await state()).lesson, before.lesson);
        assert.ok((await state()).remaining > before.remaining - 1000);
        console.log('Timed out and retried', await state());
        return;
    }
    if (process.env.CHECKPOINT) {
        const s = await state();
        await set('KeyW',true);
        await sleep(550);
        await stop();
        await tap('KeyR');
        await wait(() => observe('g.day.retries.some(n=>n===1)'));
        await wait(async () => (await state()).phase === 'running');
        const check = await state();
        assert.equal(check.lesson, s.lesson);
        assert.ok(Math.hypot(check.x-s.x,check.y-s.y,check.z-s.z)<.04);
        assert.ok(check.remaining > s.remaining - 1000);
        console.log('RESET',s.lesson,check.x,check.y,check.z);
        return;
    }
    if (mode === 'explore') {
        assert.equal(await observe('g.day'), null);
        if (process.env.STORES) {
            await path(...cloister, [48, 35.2], [48, 49.25], [40, 49.25], [40, 54.45]);
            await face(36, 54.45);
            await shot('carriers');
            await path([36.37, 54.45], [36.37, 62]);
            await shot('stores');
            await path([36.37, 84], [38.95, 84]);
            await face(38.95, 88);
            await shot('servants');
            await path([38.95, 97.9]);
            await face(45, 98);
            await shot('upper-return');
            await path([38.95, 86]);
            await shot('delivery');
            await path([38.95, 84], [36.37, 84], [36.37, 54.45], [40, 54.45], [40, 57.38]);
            await shot('carriers-door');
            await path('KeyE', [40, 62], [45.45, 62]);
            await shot('old-library');
            await path('KeyE', [48, 62]);
            await shot('library-return');
            assert.ok(await observe('w.active.has("library-gallery")'));
            return;
        }
        await path(...cloister, [48, 35.2], [48, 54.5], [47.55, 54.5], 'KeyE', [44, 54.5]);
        await face(40, 54.5);
        await passPlane(s => s.x > 140.4);
        await path([141.8, -7], [155.2, -7], [161.7, -17.06]);
        await use('selector');
        await path([163.1,-17.06]);
        await use('pump');
        await machineWait(s => s.bridge === 1);
        await path([164, -17.4], [164, -29], [159.7, -29]);
        await use('Vent');
        await path([161.7, -29]);
        await use('selector');
        await use('selector');
        await use('selector');
        await path([163.1, -29]);
        await use('pump');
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
    if (query === '?lesson=7') {
        return towerDescent();
    }
    if (query === '?lesson=6') {
        await path(...longWay.toReversed(), ...hall.toReversed(), [48, 35.4], [18, 35], [14, 34],
            [2.55, 34], [2.55, 30], [14.75, 30], [14.75, 27.02], 'KeyE', [16.24, 27.02]);
        await towerAscent();
        await result();
        return conduct();
    }
    if (query === '?lesson=8') {
        await evidence();
        return result();
    }
    if (query === '?lesson=2') {
        await latinRoute();
        await wait(async () => (await state()).mark);
        console.log('Latin entry', await observe('g.day.marks[1]'));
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
        assert.equal(await observe('g.day.snapshot(g.session.phase).lessons.length'), 15);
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
    await latinRoute();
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
    await path([73, 42.85], [73, 35.15], ...longWay);
    await shot('closet-closed');
    await path('KeyE', [70, 18.575]);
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
        await shot('sighting');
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
    await towerAscent();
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
        await evidence();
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
        width: Number(process.env.WIDTH ?? 1920),
        height: Number(process.env.HEIGHT ?? 1080),
        deviceScaleFactor: 1,
        mobile: false
    });
    for (let i = 0; i < (mode === 'profile' ? Number(process.env.RUNS || 4) : 1); i++) {
        if (i === 1) {
            await send('Network.setCacheDisabled', { cacheDisabled: false });
            await send('Page.navigate', { url: base });
            await wait(() => ev("document.readyState === 'complete' && !!document.querySelector('#start-button')"));
            await ev("localStorage.setItem('level','1');localStorage.setItem('lateForClass.controls',JSON.stringify({soundVolume:.41,level:1,keyboardLayout:'standard'}))");
        }
        await run();
        if (mode === 'profile') {
            assert.equal(await observe('g.day.snapshot(g.session.phase).lessons.length'), 15);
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
            if (recorder) {
                await finish();
                recorder = null;
            }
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
        if (process.env.CANCEL) {
            await path([141.5,-1.78]);
            await face(142.8,-2.96);
            await converse('Mrs Pike',0,'cancel');
            assert.equal(await observe('!!w.machines.state.heldLoad'),false);
        }
        if (alt || wrong || process.env.PIKE || process.env.INTRO) {
            await path([141.5,-1.78]);
            await face(142.8,-2.96);
            await converse('Mrs Pike', process.env.PIKE ? 3 : 2, 'pike');
        }
        if (wrong) {
            await path([142.6, -1.2], [141.8, -7], [151, -7], [141.8, -7]);
        }
        if (alt) {
            await path([141.8, -7.65]);
            await face(150,-5);
            mouseY += 88;
            await send('Input.dispatchMouseEvent',{ type:'mouseMoved', x:mouseX,y:mouseY });
            await shot('A');
            mouseY -= 88;
            await send('Input.dispatchMouseEvent',{ type:'mouseMoved', x:mouseX,y:mouseY });
            await path([155.2,-7]);
            await face(142,-7);
            await shot('reverse');
            await path([163,-4]);
            await face(168,-9.7);
            await shot('B');
            if (process.env.COMPARE) {
                return;
            }
            await path([164,-7]);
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
        const dial = async () => {
            await path([161.7,-17.03]);
            await use('selector');
        };
        const pump = async () => {
            await path([163.1,-17.03]);
            await use('pump');
        };
        await dial();
        if (wrong) {
            await pump();
            await machineWait(s => s.bridge === 1);
            await dial();
            await machineWait(s => s.bridge === 0);
            await shot('drained');
            await converse('', 3, 'water-hint', 'KeyT');
            await dial();
            await dial();
        }
        if (alt || recover) {
            await dial();
            await dial();
            await pump();
            await path([157.43,-16.96]);
            await machineWait(s => s.bypass === 1);
            await path([157.43,-28.13]);
            await face(157.09,-29.27);
            await shot('bleed');
            await use('bleed');
        } else {
            await pump();
            await face(165,-24);
            await sleep(810);
            await shot('bridge');
            await path([165.85,-17.05]);
            await machineWait(s => s.bridge === 1);
            await use('catch');
            await shot('held');
            await dial();
            await pump();
            await path([164,-17.34],[164,-29.52]);
        }
        await machineWait(s => s.bolt === 1);
        await path([157.19, -31]);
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
            await use('brake');
        }
        if (wrong) {
            await machineWait(s => s.carrier === 'loading');
            await path([149, 4.65, .66]);
            await machineWait(s => s.carrier === 'dispatch');
            await path([145.2, 9.24]);
            await shot('dispatch');
            await use('Return carrier');
            await path([144.7, .5], [149, .94]);
        }
        if (process.env.PIKE) {
            await machineWait(s => s.gangway === 1);
            await path([151.58,2.63],[167.72,2.66],[168.5,5]);
        } else {
            await path([150.75, .9]);
            await use('points');
            await face(149, 5);
            await shot('shirts');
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
        }
        await machineWait(s => s.docked);
        await path([168.9, 8]);
        await use('door');
        await path([172, 8]);
        await result();
    }
    if ((await state()).lesson === 'thermodynamics') {
        await path([168.18, 8], [168.18, 14.76]);
        await shot('lift');
        if (process.env.INTRO) {
            await path([169.05,14.82]);
            await face(170.76,14.83);
            await converse('engineer',1,'engineer');
        }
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
            if (!wrong) {
                await path([174.37,18.05]);
                await use('through');
                await path([175.62,16.94]);
            }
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
            if (wrong) {
                await machineWait(s => s.liftY === -10.6 && s.gate > .8);
                await face(175, 14);
                await shot('middle-landing');
                await path([175,15.33],[173.6,15.32]);
                await face(169,15.9);
                await shot('wrong-ground');
                await path([175,15.33],[175,17.34],[175.62,16.94]);
                await use('Ground');
                await path([175,18]);
            }
            await machineWait(s => s.liftY < -13.05);
            await shot('clock-again');
            await face(175, 22);
            await machineWait(s => s.liftY === -17.6 && s.gate > .8);
            await shot('boiler-landing');
            if (mode === 'recall') {
                await path([175.55, 16.92]);
                await use('Return');
                await path([175, 17.5]);
                await machineWait(s => s.liftY === -3.6 && s.gate > .8);
                await path([175, 14.79], [175, 17.52], [175.6, 16.88]);
                await path([174.37,18.05]);
                await use('through');
                await path([175.62,16.94]);
                await use('Ground');
                await path([175, 18]);
                await machineWait(s => s.liftY === -17.6 && s.gate > .8);
            }
        }
        await path([175, 23], [173.9, 27.4]);
        if (process.env.EARLY) {
            await path([180,26.5]);
            await face(183,26.5);
            await passPlane(s=>s.x>202);
            await path([205.2,39.35]);
            await face(205.2,37.57);
            await converse('Kit',1,'key-early');
            await coldCase(40);
            await path([204,40]);
            await face(201,40);
            await passPlane(s=>s.x<190);
            await path([173.9,27.4]);
        }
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
        inClass = false;
        await wait(async () => (await state()).lesson === 'anatomy');
        await shot('tomorrow');
        if (process.env.EARLY && process.env.RETRY_CASE) {
            await wait(async () => (await state()).phase === 'running');
            const possessions = await observe('g.story.bag');
            assert.equal(possessions.Case, 'Spiral');
            await path([-16, -8]);
            await tap('KeyR');
            await wait(() => observe('g.day.retries[12] === 1 && g.session.phase === "running"'));
            assert.deepEqual(await observe('g.story.bag'), possessions);
            assert.ok(!(await state()).mark);
            console.log('Retained early case on retry', possessions);
        }
    }
    if ((await state()).lesson === 'anatomy') {
        await anatomy();
        await result();
    }
    if ((await state()).lesson === 'geography') {
        await geography();
    }
    if ((await state()).lesson === 'botany') {
        await botany();
        await result();
        const marks = await observe('g.day.marks.filter(Boolean)');
        console.log('REGISTER', JSON.stringify(marks));
        const first = Number(new URLSearchParams(query).get('lesson') || 1);
        const links = Array.from({ length: 16 - first }, (_, i) => '?lesson=' + (first + i));
        assert.equal(marks.length, links.length);
        assert.ok(marks.every(mark => mark.count === 1));
        assert.equal(new Set(await observe('g.day.snapshot(g.session.phase).lessons.map(l=>l.schedule.roomId)')).size, 15);
        assert.deepEqual(await ev("[...document.querySelectorAll('#register a')].map(a=>a.search)"), links);
        await shot('register');
        await sleep(2300);
        if (process.env.REPLAY_LEG) {
            // A navigation destroys the audio context and recorder handle.
            if (recorder) {
                await finish();
                recorder = null;
            }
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

async function latinRoute() {
    if (mode === 'library' || mode === 'profile' || mode === 'control' || process.env.LIBRARY) {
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
        if (await observe('!!h.translation')) {
            await set('KeyW',true);
            await wait(async ()=>(await state()).z > 56);
            await stop();
            await shot('shutter');
            if (process.env.STRAIGHT) {
                await set('KeyW', true);
                await sleep(2300);
                await stop();
                const s = await state();
                assert.ok(!s.mark && s.y === 1.2 && s.z < 64);
                await shot('straight');
                console.log('Straight held',s);
            }
            await path([55.15,59.56]);
            if (process.env.KIT) {
                await wait(() => observe('h.walkers.some(a=>a.route.ordinal===1 && a.root.position.z>57.5)'), 10000);
                const point = await observe('h.walkers.find(a=>a.route.ordinal===1).root.position');
                console.log('Near Kit', point);
                if (point.x > 57.5) {
                    await path([point.x - 1.4, point.z - .35]);
                }
                const kit = await observe('h.walkers.find(a=>a.route.ordinal===1).root.position');
                await face(kit.x,kit.z);
                await converse('Kit',Number(process.env.KIT),'kit');
            }
            await face(60.8,61.4);
            if (process.env.KIT) {
                await sleep(3100);
                await face(60.4,71.09);
                await shot('caesar');
                await sleep(1650);
            }
            await shot('gallery-in');
            if (mode === 'curious') {
                await sleep(9500);
                console.log('Kit',await observe('[h.trace,h.walkers.find(a=>a.route.ordinal===1)?.root.position]'));
                await path([60.8,59.5]);
                await face(60.8,64);
                await passPlane(s=>s.z<40);
                await shot('mistake');
                await path([20.9,34.55],[26.2,34.45]);
                await face(26.2,32);
                await passPlane(s=>s.z>55);
                await path([56.3,59.5]);
            }
            await path([58.45,60],[58.45,62.91],[60.8,62.91]);
            await face(60.8,60);
            await shot('gallery-out');
            await passPlane(s=>s.z>70);
            await path([63,72.68]);
            await shot('vestibule');
            if (mode === 'curious') {
                await face(63,69);
                await passPlane(s=>s.z<65);
                await path([60.8,62.79]);
                await face(60.8,60);
                await passPlane(s=>s.z>70);
            }
            console.log('Translation',await observe('[h.trace,h.walkers.map(w=>[w.index,w.root.position])]'));
        } else {
            await cross(true);
        }
    }
    await path([63, 77], [62.05, 77], 'KeyE', [59.35, 77]);
    await wait(async () => !!(await state()).mark || (await state()).phase === 'arrived');
}

async function coldCase(z) {
    await path([206.8,z],[209.37,z]);
    await shot('cabinet');
    if (z === 46) {
        await path([210.3,47.22]);
        await face(210.3,49);
        await converse('chart',0,'index');
    }
    const wrong = !!process.env.MIX;
    const x = wrong ? 210.35 : 215.65;
    await path([x,38.5],[x,35.86]);
    await face(x,34.41);
    await shot('case-approach');
    await use(wrong ? 'Reed' : 'Spiral');
    await shot('case');
    assert.equal(await observe('g.story.bag.Case'),wrong ? 'Reed' : 'Spiral');
    await path([213,40]);
}

async function anatomy() {
    const service = !!process.env.SERVICE;
    const prepared = !!process.env.EARLY;
    const mistake = !!process.env.MIX;
    await shot('clip');
    if (process.env.INTRO) {
        await converse('',2,'pocket','KeyT');
    }
    await path([-16,-8],[-16,2]);
    if (service) {
        await path([-20.8,2],[-20.8,-3],'KeyE',[-25.4,-3],[-25.4,-1.63]);
        await tryStaffDoor();
        await face(-25.4,1);
        await converse('porter',1,'key-staff');
        await path([-24,-3],[-24,-5.54]);
        await face(-24,-7);
        await passPlane(s=>s.x>200);
        await coldCase(46);
    } else {
        await path([2.45,2],[2.45,34],[14,34],[18,35],[26,35.24],[33,35.29],[40.55,35.15],
            [44,35.15],[48,35],[48,45],[48,61.5]);
        await face(51,61.5);
        await shot('oculus');
        await passPlane(s=>s.x>200);
        await path([230,10]);
        await shot('preparation');
        if (!prepared) {
            await path([234.78,10]);
            await use('door');
            await path([238.65,10]);
            await face(239.24,11.86);
            await converse('professor',1,'eleven');
            assert.ok(!(await state()).mark);
            await path([234.5,10],[234.44,6.63]);
            await face(235.7,6.63);
            await converse('chart',0,'allocation');
            await path([232.5,9.2]);
            await face(232.5,7.23);
            await converse('Kit',1,'keeper');
            await path([230,7.21],[230,4.01]);
            await face(230,1);
            await passPlane(s=>s.z>30);
            await path([205.15,40]);
            await coldCase(40);
        }
    }
    if (!prepared) {
        await path([216.16,40]);
        await face(218,40);
        await shot('freight');
        await passPlane(s=>s.y>3);
        await path([250.6,5.44]);
        await face(247.6,11.4);
        await shot('balcony');
        await path([250.61,14.8],[248.56,14.8],[248.56,10],[244,10]);
        if (mistake || service) {
            await path([238.65,10]);
            await face(239.24,11.86);
            await converse('professor',1,'exchange');
            if (service && mistake) {
                await path([237.14,10]);
                await face(236,10);
                await use('door');
            }
            if (mistake) {
                assert.ok(!(await state()).mark);
                await path([234.55,10],[232.5,9.2]);
                await face(232.5,7.23);
                await converse('Kit',1,'spare');
                await path([234.5,10],[238,10]);
            }
        }
    } else {
        assert.equal(await observe('g.story.bag.Case'),'Spiral');
        await path([234.75,10]);
        await use('door');
    }
    await path([242.13,10.38]);
    await face(242.13,8.8);
    await shot('placed-approach');
    await use('Bench 4');
    await shot('placed');
    assert.ok(await observe('g.story.flags.placed && !g.story.bag.Case'));
    await wait(async () => !!(await state()).mark);
}

async function railWait(test, ms = 24000) {
    await wait(() => observe('(' + test + ')(w.railway.state)'), ms);
    console.log('Railway', JSON.stringify(await observe('w.railway.state')));
}

async function geography() {
    await shot('theatre');
    await path([232.31, 10], [232.31, 19.7]);
    await face(240, 44);
    await shot('queue');
    await railWait((s) => s.phase === 'leaving');
    await sleep(840);
    await shot('previous');
    if (process.env.RAMP) {
        await path([247, 21], [263, 21], [263, 23.8], [249, 23.8], [249, 39.7], [240, 40.23]);
    } else if (process.env.BAY) {
        await path([240, 21], [240, 27.7]);
        await face(240, 35);
        await shot('bay');
        if (process.env.BAY === 'jump') {
            await tap('Space');
            await path([240, 33.32, 0.26]);
            await wait(() => observe('p.isGrounded'));
            assert.equal((await state()).y, -0.5);
            await path([240, 40.3]);
        } else {
            await path([240, 29.28]);
            await wait(() => observe('p.isGrounded'));
            assert.ok((await state()).y < -3);
            await path([237, 30], [237, 37], [240, 40.3]);
        }
    } else {
        await path([232.31, 34], [240, 39.6]);
    }
    await face(240, 44);
    await shot('waiting');
    await railWait((s) => s.phase === 'first' && s.doors === 1);
    await shot('platform');
    if (process.env.INTERCEPT) {
        await railWait((s) => s.phase === 'shuttle');
        await shot('missed');
        await path([251, 40.15], [269, 40.15], [292, 40.15]);
        await face(292, 44);
        await shot('intercept');
        await railWait((s) => s.phase === 'second' && s.doors === 1);
        await path([292, 44], [288.37, 44]);
        assert.ok(!(await state()).mark);
        await face(286, 44);
        await converse('porter', 0, 'porter');
        await path([284, 44]);
    } else if (process.env.REPEAT_RAIL) {
        await railWait((s) => s.repeat > 0 && s.phase === 'first' && s.doors === 1, 60000);
        await path([228, 40.38], [228, 44]);
        assert.ok(!(await state()).mark);
        await shot('reading');
        await railWait((s) => s.phase === 'shuttle');
        await face(204, 44);
        await set('KeyS', true);
        try {
            await wait(async () => (await state()).mark === 'geography');
        } finally {
            await set('KeyS', false);
        }
    } else {
        await path([240, 44]);
    }
    await wait(async () => (await state()).mark === 'geography');
    console.log('ATTENDED', 'geography', JSON.stringify(await observe('g.day.marks[13]')));
    await shot('coach');
    if (process.env.STRADDLE) {
        inClass = true;
        await path([240, 41.98]);
        await sleep(1400);
        await railWait((s) => s.doors === 1 && s.x === 240, 2000);
        await path([240, 44]);
        await railWait((s) => s.phase === 'shuttle');
        await tap('KeyT');
        await wait(() => ev("!!document.querySelector('#exchange[open]')"));
        const before = await observe('[w.railway.state.x,p.position.x,g.session.attendance.age]');
        await sleep(900);
        assert.deepEqual(await observe('[w.railway.state.x,p.position.x,g.session.attendance.age]'), before);
        await tap('KeyT');
        await wait(async () => (await state()).locked);
        await railWait((s) => s.phase === 'lesson');
        assert.ok(Math.abs((await state()).x - 280) < 0.18);
        inClass = false;
    }
    if (process.env.SKIP) {
        await tap('Enter');
    } else {
        inClass = true;
        if (await observe('w.railway.state.phase==="first"')) {
            await path([240, 44]);
        }
        await railWait((s) => s.phase === 'lesson');
        await path([280, 44], [277.2, 44], [277.2, 45, 0.12]);
        await face(277.2, 49);
        await shot('seat');
        await use('Sit down');
        console.log('SEAT', 'geography');
        await wait(() => observe('g.session.attendance?.seated != null'));
        for (const [x, name] of [
            [319, 'tables'],
            [367, 'gallery'],
            [400, 'preview']
        ]) {
            await tilt(name === 'tables' ? 0.14 : name === 'gallery' ? -0.21 : 0.34);
            await wait(() => observe('w.railway.state.x>=' + x), 25000);
            await shot(name);
        }
        await tilt(0);
        inClass = false;
    }
    await wait(async () => (await state()).lesson === 'botany', 11000);
}

async function botany() {
    await shot('junction');
    if (process.env.WRONG_STAIR) {
        await path([410.84, 48.8]);
        await face(412.16, 49);
        await converse('gardener', 0, 'gardener');
        await path([410, 54], [410, 51]);
        for (let i = 0; i < 2; i++) {
            await face(410, 58);
            await passPlane((s) => s.x > 480);
            assert.ok((await state()).x < 520);
            await shot('school-hall-' + i);
            await path([500, 16]);
            await face(500, 10);
            await shot('return-' + i);
            await passPlane((s) => s.x < 430);
            assert.ok((await state()).z > 54);
        }
    }
    await path([410, 48.35], [414, 48.35], [422, 48.35], [422, 39.73], [410, 39.73]);
    await face(410, 30);
    await shot('garden-door');
    await passPlane((s) => s.x > 535);
    await shot('garden-hall');
    if (process.env.WRONG_STAIR) {
        await path([550, 17]);
        await face(550, 8);
        await passPlane((s) => s.x < 430);
        assert.ok((await state()).z < 35);
        await face(410, 28);
        await shot('garden-return');
        await passPlane((s) => s.x > 535);
    }
    await path([550, 30], [550, 37]);
    await shot('greenhouse');
    if (process.env.RELOAD) {
        for (let i = 0; i < 2; i++) {
            await wait(() => observe('!w.active.has("railway")'));
            await path([550, 14]);
            await face(550, 10);
            await passPlane((s) => s.x < 430);
            await path([410, 39.2], [422, 39.5]);
            await wait(() => observe('!w.active.has("garden-side")'));
            await path([410, 39.5]);
            await face(410, 28);
            await passPlane((s) => s.x > 535);
            await path([550, 37]);
            console.log(
                'Re-entry',
                await observe(
                    '[w.railway.levels.size,h.workshop.areas.get("garden-side").visitors.length,g.audio.voices.size,g.renderer.info.memory]'
                )
            );
        }
    }
    if (process.env.TROLLEY) {
        return trolleys();
    }
    await path([553, 36.57], [560.71, 36.57], [560.71, 43.09]);
    await face(560.8, 44);
    await shot('wheel');
    await use('wheel');
    await path([560.23, 42.29]);
    await face(550, 51);
    await tilt(-0.32);
    await shot('high');
    await tilt(0);
    await path([560.71, 36.57], [553, 36.57], [550, 36.57], [550, 55]);
    await face(551.55, 55);
    await shot('handle');
    await use('handle');
    await face(550, 68);
    await railWait((s) => s.angle === s.target);
    await shot('second-span');
    await path([550, 69]);
}

async function trolleys() {
    if (process.env.SPLASH) {
        await path([544.88, 43.93]);
        await face(544.88, 50);
        await tilt(-0.49);
        await tap('Space');
        await path([544.88, 49.8, 0.32]);
        await tilt(0);
        await wait(() => observe('p.isGrounded'));
        assert.ok((await state()).y < -2);
        await shot('splash');
        await path([543, 50.12], [542.5, 44]);
    }
    await path([541, 43.94]);
    for (const [from, to] of [
        [44, 49.43],
        [52.02, 57.34],
        [60.98, 66.38]
    ]) {
        await face(541, to);
        await tilt(-0.46);
        await shot('launch-' + from);
        await tap('Space');
        await drive(541, to, 0.37);
        await wait(() => observe('p.isGrounded'));
        console.log('Landed', await state());
        await shot('land-' + from);
        assert.ok((await state()).y > -0.4);
        if (to < 65) {
            await drive(541, from === 44 ? 52.02 : 60.98, 0.18);
        }
    }
    await tilt(0);
    await path([546, 66.8]);
}
