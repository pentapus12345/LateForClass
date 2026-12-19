import { Cast } from './Cast.js?v=morning-1';

const OPEN_AT = 3.25;
const EAST = 'east-range';
const NORTH = 'north-teaching';
const COHORT = [
    // Two pupils already in the East Court passage, then the pair from C-005.
    [[28.8,31], [28.8,34.3], [30.5,35.3], [42,35.3], [47.8,36.4]],
    [[28.8,29.9], [28.8,33.5], [27.5,34.3], [12,34.3], [4,34]],
    [[29.45,25.04], [32.32,25.04], [32.32,30.25], [28.8,30.25], [28.8,34.4], [30.4,35.7], [44,35.65]],
    [[28.38,25.04], [32.32,25.04], [32.32,30.25], [28.8,30.25], [28.8,33.5], [27.3,34.2], [12,34.2]],
    // Wider turning radii in the open hall let the queue fan out even
    // when the player is standing on the exact centre of a bend.
    [[26.48,38.91], [26.47,36.6,.62], [27.33,36.04,.62], [45,36.04]],
    [[26.48,40.15], [26.44,35.8,.62], [25,35.35,.62], [7,35.35]],
    [[26.48,41.41], [26.47,36.85,.62], [27.5,36.42,.62], [41,36.42]],
    [[26.48,42.6], [26.38,35.7,.62], [24.5,35.74,.62], [13,35.74]]
];
const DELAYS = [.24, .69, .96, 1.59, .4, .89, 1.44, 1.89];
const UNIFORMS = [
    [0xc78155, 0x7f422a, 0x532c1e, 0x943f32],
    [0x704028, 0x4e251a, 0x150f13, 0x966126],
    [0xa96238, 0x76361f, 0x956338, 0x32554a]
];

function variation(model, palette, bareHead) {
    const { bareHeadCount, uniformPalette } = model.getObjectByName('Figure').userData;
    const geometry = model.getObjectByProperty('isSkinnedMesh', true).geometry;
    // Only colour and the cap draw range vary. The skin, index and positions
    // are borrowed from the same master, along with both animation clips.
    const variant = new THREE.BufferGeometry();
    variant.setIndex(geometry.index);
    for (const [name, attribute] of Object.entries(geometry.attributes)) {
        variant.setAttribute(name, name === 'color' ? attribute.clone() : attribute);
    }
    const colors = variant.attributes.color;
    const swatches = palette.map(value => new THREE.Color(value));
    for (let i = 0; i < colors.count; i++) {
        const index = uniformPalette.findIndex(([r, g, b]) =>
            Math.abs(colors.getX(i) - r) + Math.abs(colors.getY(i) - g) + Math.abs(colors.getZ(i) - b) < .0001);
        if (index !== -1) {
            const { r, g, b } = swatches[index];
            colors.setXYZ(i, r, g, b);
        }
    }
    if (bareHead) {
        variant.setDrawRange(0, bareHeadCount);
    }
    return variant;
}

function procession() {
    const routes = COHORT.map((points, index) => ({
        name: index === 1 ? 'Duty prefect' : `Form IV · ${index + 1}`,
        points, delay: DELAYS[index], once: true, offset: index * .47,
        speed: 1.56 - (index % 4) * .065, scale: [.91, 1, .97, .94][index % 4]
    }));
    routes.push({ name: 'East Range usher', staff: true, delay: 3.7, facing: 1.14, once: true,
        points: [[23.22,33.3], [20.5,33.56], [14,33.57]] });
    return routes;
}

// The shutters telescope into their lintels. Both frames sit proud of the existing
// masonry by a player's radius, leaving the real wall solid behind the seam.
function makeFrame(frame) {
    const root = new THREE.Group();
    root.name = 'Changeover office';
    root.position.set(frame.x, frame.y, frame.z);
    root.rotation.y = frame.normalZ < 0 ? 0 : Math.PI;
    const wood = new THREE.MeshLambertMaterial({ color: 0x40271b });
    const bead = new THREE.MeshLambertMaterial({ color: 0x845136 });
    const gold = new THREE.MeshLambertMaterial({ color: 0xc19856 });
    const green = new THREE.MeshLambertMaterial({ color: 0x1c4039 });
    const box = new THREE.BoxGeometry();
    function block(parent, material, x, y, z, w, h, d) {
        const part = new THREE.Mesh(box, material);
        part.position.set(x, y, z);
        part.scale.set(w, h, d);
        parent.add(part);
    }
    const half = frame.width / 2;
    const top = frame.height;
    for (const side of [-1, 1]) {
        block(root, wood, side * (half + .095), top / 2, -.143, .19, top, .425);
        block(root, bead, side * (half + .095), top / 2, .082, .122, top, .046);
        block(root, gold, side * (half + .022), top / 2, .082, .024, top, .025);
        for (const y of [.12, top - .12]) {
            block(root, wood, side * (half + .098), y, 0, .224, .24, .228);
            block(root, gold, side * (half + .098), y + .069, .12, .22, .027, .03);
        }
    }
    block(root, wood, 0, top / 2, -.218, frame.width, top, .068);
    block(root, wood, 0, top + .254, -.09, 2.19, .508, .39);
    block(root, bead, 0, top + .536, -.04, 2.26, .058, .37);
    block(root, gold, 0, top + .249, .122, 2.08, .432, .03);
    block(root, gold, 0, .008, -.005, frame.width, .016, .135);
    const shutter = new THREE.Group();
    root.add(shutter);
    block(shutter, green, 0, -top / 2, .014, frame.width, top, .024);
    for (const x of [-.775, -.04, .04, .775]) {
        block(shutter, wood, x, -top / 2, .04, .07, top, .045);
    }
    for (const y of [-.07,-.8,-1.5,-top+.06]) {
        block(shutter, bead, 0, y, .047, frame.width, .085, .036);
    }
    block(shutter, gold, 0, -top + .113, .05, frame.width, .035, .04);
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    const map = new THREE.CanvasTexture(canvas);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.02, .38), new THREE.MeshBasicMaterial({ map }));
    sign.position.set(0, top + .249, .141);
    root.add(sign);
    let printed;
    return {
        root,
        update(seconds, live) {
            const t = Math.max(0, Math.min(1, (seconds - 2.1) / (OPEN_AT - 2.1)));
            shutter.visible = !live;
            shutter.position.y = top;
            shutter.scale.y = Math.max(.002, 1 - t * t * (3 - 2 * t));
            if (printed !== live) {
                printed = live;
                ctx.fillStyle = live ? '#113a32' : '#562a23';
                ctx.fillRect(0, 0, 1024, 192);
                ctx.textAlign = 'center';
                ctx.fillStyle = '#e9ca8e';
                ctx.font = 'bold 43px Georgia';
                ctx.fillText(live ? 'TRANSLATION GALLERY' : 'STAND CLEAR', 512, 58);
                ctx.fillStyle = '#fff4d9';
                ctx.font = 'bold 81px Georgia';
                ctx.fillText(frame.areaId === EAST ? 'LATIN   ·   H-002' : 'S-001   ·   MATHS', 512, 151);
                sign.inscription = {
                    id: frame.areaId + '/shutter', area: frame.areaId, source: 'Changeover', surface: 'shutter',
                    lines: [live ? 'Translation Gallery' : 'Stand clear', frame.areaId === EAST ? 'Latin · H-002' : 'S-001 · Maths']
                };
                map.needsUpdate = true;
            }
        },
        dispose() {
            for (const resource of [wood, bead, gold, green, box, sign.geometry, sign.material, map]) {
                resource.dispose();
            }
        }
    };
}

export class Changeover extends Cast {
    constructor(scene, world, audio) {
        super(scene, world);
        this.audio = audio;
        this.eventId = 'mathematics-latin';
        this.frames = new Map();
        this.pair = [
            { areaId: EAST, x: 26.2, y: 0, z: 32.57, normalX: 0, normalZ: -1,
                width: 1.62, height: 2.18, view: [19, 33, 32.4, 40.7, -.1, 2.4] },
            { areaId: NORTH, x: 63, y: 0, z: 71.09, normalX: 0, normalZ: -1,
                width: 1.62, height: 2.18, view: [49, 71, 70.7, 80.5, -.1, 2.4] }
        ];
        this.pair.enabled = () => this.enabled;
        this.pair.preloading = () => this.seconds < 2.1;
        this.pair.onCross = frame => this.trace.push(frame.areaId + ':cross');
        world.school.doorways.push(this.pair);
    }

    activate(id, definitions, debugView) {
        if (this.enabled && id === EAST) {
            this.resumeCast();
        } else {
            super.activate(id, definitions, debugView);
        }
        if (this.enabled) {
            this.mount(id);
        }
    }

    createFrame(frame) {
        return makeFrame(frame);
    }

    mount(id) {
        const frame = this.pair.find(item => item.areaId === id);
        if (!frame || this.frames.has(id)) {
            return;
        }
        const gate = this.createFrame(frame);
        if (id === EAST) {
            const sign = this.scene.getObjectByName('Public stair wayfinding from Mathematics');
            if (sign) {
                gate.stairSign = { sign, original: sign.position.x };
                sign.position.x = 23.55;
            }
        }
        this.frames.set(id, gate);
        this.scene.add(gate.root);
        gate.update(this.seconds, this.open);
    }

    unmount(id) {
        const gate = this.frames.get(id);
        if (gate) {
            if (gate.stairSign) {
                gate.stairSign.sign.position.x = gate.stairSign.original;
            }
            this.scene.remove(gate.root);
            gate.dispose();
            this.frames.delete(id);
        }
    }

    deactivate(id) {
        if (id === EAST && this.walkers.length) {
            this.departed = this.walkers.map(({ root, index, speed, stride, weight, wait, beat }) => ({
                x: root.position.x, z: root.position.z, yaw: root.rotation.y, index, speed, stride, weight, wait, beat
            }));
            this.empty();
        }
        this.unmount(id);
        super.deactivate(id);
    }

    resumeCast() {
        if (this.walkers.length || this.seconds > 24) {
            return;
        }
        this.populate(this.routes());
        this.dressCast();
        this.restorePositions();
    }

    routes() {
        return procession();
    }

    dressCast() {
        const model = this.walkers[0].model;
        this.uniforms = UNIFORMS.map((palette, index) => variation(model, palette, index !== 1));
        for (const [index, style] of [0, 1, -1, 2, 2, -1, 0, 1].entries()) {
            const pupil = this.walkers[index].model;
            if (style !== -1) {
                pupil.getObjectByProperty('isSkinnedMesh', true).geometry = this.uniforms[style];
            }
            if (index % 3 === 0) {
                pupil.scale.x *= -1;
            }
        }
        const prefect = this.walkers[1].model;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(.074, .072, .081, 12),
            new THREE.MeshLambertMaterial({ color: 0xb68938 }));
        band.position.set(0, -.13, 0);
        band.scale.z = 1.25;
        prefect.getObjectByName('ArmR').add(band);
        this.band = band;
    }

    restorePositions() {
        // A reloaded area resumes its existing procession at school time.
        for (const [index, state] of (this.departed ?? []).entries()) {
            const walker = this.walkers[index];
            const { x, z, yaw, ...motion } = state;
            Object.assign(walker, motion);
            walker.root.position.set(x, 0, z);
            walker.root.rotation.y = yaw;
            walker.animate(this.seconds, 0, 0);
        }
    }

    reset(debugView, lesson) {
        this.empty();
        this.departed = null;
        this.trace = [];
        this.notice = '';
        this.enabled = lesson === 'latin';
        this.open = false;
        this.seconds = 0;
        this.cueIndex = 0;
        const world = this.world;
        for (const { areaId } of this.pair) {
            this.unmount(areaId);
            if (this.enabled && world.active.has(areaId)) {
                this.mount(areaId);
            }
        }
        if (world.active.has(EAST)) {
            super.deactivate(EAST);
            if (this.enabled) {
                this.resumeCast();
                world.streamArea(NORTH);
            } else {
                super.activate(EAST, world.area(EAST).definition.inhabitants, debugView);
            }
        }
        super.reset(debugView);
    }

    empty() {
        for (const geometry of this.uniforms ?? []) {
            geometry.dispose();
        }
        this.uniforms = null;
        if (this.band) {
            this.band.geometry.dispose();
            this.band.material.dispose();
            this.band = null;
        }
        super.empty();
    }

    blocks(p, radius, height) {
        if (this.enabled && p.y < 2.18 && p.y + height > 0) {
            for (const frame of this.pair) {
                const side = Math.abs(p.x - frame.x);
                if (side < 1.02 + radius && (!this.open || side + radius > frame.width / 2) &&
                    Math.abs(p.z - frame.z) < .09 + radius) {
                    return true;
                }
            }
        }
        return super.blocks(p, radius, height);
    }

    cue(which, player) {
        this.trace.push(which);
        const audio = this.audio;
        if (which === 'bell') {
            audio?.play('bell', { gain: .52 });
        } else if (which === 'classroom') {
            const level = this.world.active.get(EAST);
            const door = level?.doors.find(entry => entry.definition.id === 'EC-G-03');
            if (door && !door.isOpen) {
                level.swingDoor(door, 1);
                this.world.area(EAST).doors.set(door.id, 1);
                audio?.play('door', { gain: .15, pan: .58 });
            }
        } else if (which === 'latch') {
            audio?.door(this.pair[0], player);
        } else if (which === 'prefect') {
            if (audio?.audible) {
                if (!audio.buffers.has('keep-moving')) {
                    audio.buffers.set('keep-moving', prefectCall(audio.context));
                }
                audio.play('keep-moving', { gain: .63, pan: .42 });
            }
        } else if (which === 'through') {
            this.open = true;
            audio?.play('stamp', { gain: .54, rate: .82 });
        }
    }

    footstep(actor, player) {
        const listener = player.position;
        if (listener.y > 2 || this.world.shortWay?.localLevel) {
            return;
        }
        let { x, z } = actor.root.position;
        const [east, north] = this.pair;
        if (this.open && listener.z >= north.z && z >= east.z) {
            // Both mouths face south. A half turn puts the virtual source
            // behind the north opening. Reject rays that miss its jambs.
            x = north.x - (x - east.x);
            z = north.z - (z - east.z);
            const fraction = (listener.z - north.z) / (listener.z - z || 1);
            const intercept = listener.x + (x - listener.x) * fraction;
            if (Math.abs(intercept - north.x) > north.width / 2) {
                return;
            }
        }
        const dx = x - listener.x;
        const dz = z - listener.z;
        const distance = Math.hypot(dx, dz);
        if (distance < 8) {
            const pan = (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / Math.max(1, distance);
            this.audio?.play('stone', { gain: .34 / (1 + distance), rate: 1.05 / actor.scale, pan });
        }
    }

    update(dt, debugView, player, elapsedMs) {
        if (!this.enabled || !dt || elapsedMs == null) {
            super.update(dt, debugView, player);
            return;
        }
        const seconds = elapsedMs / 1000;
        const cues = [[0, 'bell'], [.52, 'classroom'], [1.48, 'prefect'], [2.1, 'latch'], [OPEN_AT, 'through']];
        while (cues[this.cueIndex]?.[0] <= seconds) {
            this.cue(cues[this.cueIndex++][1], player);
        }
        const local = this.world.shortWay?.localLevel;
        const near = !local && Math.hypot(player.position.x - 26, player.position.z - 35) < 10;
        this.notice = near && seconds > 1.46 && seconds < 4.45 ? 'Prefect  “Keep moving. The door has a timetable too.”' : '';
        const elapsed = Math.max(0, seconds - this.seconds);
        super.update(elapsed, debugView, player);
        for (const frame of this.frames.values()) {
            frame.root.visible = !debugView;
            frame.update(seconds, this.open);
        }
        for (const actor of this.walkers) {
            const beat = Math.floor(actor.stride * 2);
            if (beat !== actor.beat && actor.beat != null) {
                this.footstep(actor, player);
            }
            actor.beat = beat;
        }
    }
}

// A short original formant call. Vowels use a descending glottal pulse train,
// consonants filtered noise. This stays on the game's spatial volume and mute bus.
function prefectCall(context) {
    const rate = 22050;
    const buffer = context.createBuffer(1, Math.floor(1.14 * rate), rate);
    const samples = buffer.getChannelData(0);
    let seed = 637;
    for (const [onset, length, pitch, gain, frequencies] of [
        [0, .052, 0, .12, [1600, 2600, 4700]],
        [.04, .19, 193, .44, [315, 2480, 3180]],
        [.252, .034, 0, .12, [1100, 2100, 4300]],
        [.347, .094, 155, .19, [258, 1110, 2360]],
        [.42, .217, 174, .44, [392, 832, 2410]],
        [.61, .09, 0, .08, [720, 2020, 3500]],
        [.69, .155, 144, .42, [420, 1940, 2740]],
        [.82, .24, 124, .28, [269, 1530, 2450]]
    ]) {
        let phase = 0;
        const formants = frequencies.map((frequency, i) => {
            const r = Math.exp(-Math.PI * [85, 109, 165][i] / rate);
            return { a: 2 * r * Math.cos(2 * Math.PI * frequency / rate), b: r * r, x: 0, y: 0 };
        });
        for (let i = 0; i < rate * length; i++) {
            const f = i / (rate * length);
            phase += pitch * (1.06 - .14 * f) / rate;
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            const pulse = pitch ? (phase >= 1 ? 1 : 0) : (seed / 2147483648 - 1) * .28;
            phase %= 1;
            let sample = 0;
            for (const filter of formants) {
                const q = pulse + filter.x * filter.a - filter.y * filter.b;
                filter.y = filter.x;
                filter.x = q;
                sample += q;
            }
            samples[Math.floor(onset * rate) + i] += gain * Math.min(1, f * 9, (1 - f) * 6) * Math.tanh(sample * .15);
        }
    }
    return buffer;
}
