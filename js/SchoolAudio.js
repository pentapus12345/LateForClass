const SCHOOL_AUDIO_RATE = 22050;
// Start slot, distinct takes, slots per take. Each slot is 16 MP3 frames.
// See scripts/build_foley.py for the trims and the source recording list.
const FOLEY_SLOT = .576;
const STONE = [0, 5, 1];
const OAK = [5, 5, 1];
const PAPER = [29, 3, 1];
const FOLEY = {
    stone: STONE, stairs: STONE, boards: OAK, timberStairs: OAK,
    carpet: [10, 3, 1], grass: [13, 5, 1], gravel: [18, 5, 1],
    door: [23, 2, 3], pass: PAPER, paper: PAPER, stamp: [32, 3, 1], cloth: [35, 2, 1],
    creak: [37, 3, 3], close: [46, 2, 3], bird: [52, 3, 4], leaves: [64, 2, 5],
    voices: [74, 3, 5], whisper: [89, 2, 4], chalk: [97, 3, 3], chair: [106, 2, 2],
    cutlery: [110, 3, 2], clock: [116, 2, 4]
};
// Minimum pause and additional random pause in seconds *after* each event.
// 'passing' is a short sequence of separate footsteps moving past the listener.
const SCHOOL_ROOMS = {
    courtyard: [5, 10, ['bird', 'leaves', 'bird', 'voices', 'passing']],
    cloister: [4, 8, ['passing', 'voices', 'bird']],
    corridors: [5, 9, ['voices', 'close', 'passing', 'chalk']],
    east: [4, 7, ['voices', 'passing', 'close']],
    classroom: [4, 8, ['chalk', 'paper', 'chair']],
    hall: [4, 8, ['voices', 'cutlery', 'chair']],
    library: [10, 14, ['paper', 'whisper']],
    tower: [4, 8, ['clock', 'creak', 'leaves']],
    laundry: [4, 7, ['cloth', 'creak', 'passing']],
    station: [4, 7, ['chair', 'clock', 'passing']],
    greenhouse: [5, 8, ['leaves', 'clock', 'bird']],
    foundry: [6, 8, ['creak', 'clock']]
};
const DISTANT_LEVELS = {
    cloth: .16, bird: .167, leaves: .069, voices: .145, close: .153, passing: .104,
    chalk: .132, chair: .118, paper: .081, whisper: .052, cutlery: .14, clock: .119, creak: .137
};

const BELL_MODES = [[164, .24, .73], [329, .38, .96], [394, .17, 1.4], [501, .16, 2.0],
    [668, .12, 3.4], [873, .09, 5.2], [1212, .06, 9], [1740, .04, 15]];
const BELL_STRIKES = [0];
const SCHOOL_CUES = {
    railJoint: [108, .39],
    glassTick: [2310, .23],
    drip: [688, .29],
    roller: [98, 1.16],
    whistle: [794, .69],
    inspection: [176, .21],
    refused: [104, .28],
    allowed: [345, .25],
    arrival: [568, .44]
};

function buildSchoolSound(context, name) {
    const cue = SCHOOL_CUES[name];
    const duration = name === 'bell' ? 4.7 : cue.at(-1);
    const buffer = context.createBuffer(1, Math.ceil(SCHOOL_AUDIO_RATE * duration), SCHOOL_AUDIO_RATE);
    const data = buffer.getChannelData(0);
    const tau = Math.PI * 2;
    let seed = 9127;
    for (const letter of name) {
        seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619);
    }
    let low = 0;
    let bass = 0;
    const cutoff = 1480;
    const filter = 1 - Math.exp(-tau * cutoff / SCHOOL_AUDIO_RATE);
    for (let index = 0; index < data.length; index++) {
        const t = index / SCHOOL_AUDIO_RATE;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const noise = seed / 0x80000000 - 1;
        low += (noise - low) * filter;
        bass += (noise - bass) * .018;
        const attack = Math.min(1, t * 700);
        let sample;
        if (name === 'bell') {
            sample = 0;
            for (const strike of BELL_STRIKES) {
                const age = t - strike;
                if (age >= 0) {
                    for (const [pitch, gain, decay] of BELL_MODES) {
                        sample += Math.sin(tau * pitch * age) * gain * Math.exp(-decay * age) *
                            Math.min(1, age * 500);
                    }
                    sample += low * .2 * Math.exp(-age * 35);
                }
            }
        } else if (name === 'railJoint') {
            // The wheel strikes the gap, then the rail and timber ring down separately.
            sample = (low*.62 + bass*.87) * Math.exp(-23*t) +
                .32*Math.sin(tau*108*t)*Math.exp(-18*t) + .095*Math.sin(tau*476*t)*Math.exp(-12*t);
        } else if (name === 'drip' || name === 'glassTick') {
            const pitch = cue[0] * (name === 'drip' ? 1 + .28*t : 1);
            sample = (low*.26 + .21*Math.sin(tau*pitch*t) + .08*Math.sin(tau*pitch*1.84*t))*Math.exp(-28*t);
        } else if (name === 'whistle') {
            const phase = tau * (cue[0] * t + .77 * Math.sin(22 * t) - 1.21 * Math.exp(-t * 28));
            sample = (.34 * Math.sin(phase) + .082 * Math.sin(phase * 2.02) + .17 * low) *
                Math.min(1, t * 19) * Math.exp(-Math.max(0, t - .34) * 13);
        } else if (name === 'roller') {
            // Same sixteen slats and eased travel as the service mechanism.
            const u = Math.min(1, t / 1.15);
            const phase = 16 * u * u * (3 - 2 * u);
            const rail = Math.exp(-8 * (phase % 1)) * 4 * u * (1 - u);
            sample = (low * .86 + .2 * Math.sin(tau * 690 * t)) * Math.exp(-35 * t) +
                (low * .64 + .34 * Math.sin(tau * 153 * t)) * rail +
                (bass + .082 * Math.sin(tau * (92 * t + 2 * phase))) * Math.sin(Math.PI * u);
        } else {
            const [pitch] = cue;
            sample = (Math.sin(tau * pitch * t) * .19 + Math.sin(tau * pitch * 1.47 * t) * .065 +
                low * .23) * Math.exp(-t * (name === 'arrival' ? 10 : 22));
        }
        data[index] = sample * attack * Math.min(1, (duration - t) * 22);
    }
    return buffer;
}

class SchoolAudio {
    constructor(settings) {
        this.settings = settings;
        this.buffers = new Map();
        this.lastTake = new Map();
        this.voices = new Set();
        this.resetMotion();
    }

    unlock() {
        if (this.disposed) {
            return;
        }
        if (!this.context) {
            const Context = window.AudioContext ?? window.webkitAudioContext;
            if (!Context) {
                return;
            }
            try {
                this.context = new Context();
                this.master = this.context.createGain();
                this.master.connect(this.context.destination);
                this.setSettings(this.settings);
                if (this.context.decodeAudioData) {
                    this.loading = this.loadFoley();
                }
            } catch {
                this.dispose();
                return;
            }
        }
        if (this.context.state !== 'running') {
            this.context.resume().catch(() => {});
        }
    }

    async loadFoley() {
        this.request = new AbortController();
        try {
            const response = await fetch('assets/audio/foley.mp3?v=school-2', {
                cache: 'no-cache', signal: this.request.signal
            });
            if (!response.ok) {
                throw new Error('Foley bank HTTP ' + response.status);
            }
            const buffer = await this.context.decodeAudioData(await response.arrayBuffer());
            if (!this.disposed) {
                this.foley = buffer;
            }
        } catch (error) {
            if (!this.disposed) {
                console.warn('Recorded school sounds are unavailable', error);
            }
        }
    }

    chooseTake([first, count, size]) {
        const last = this.lastTake.get(first);
        let index = Math.floor(Math.random() * (last == null ? count : count - 1));
        if (index >= last) {
            index++;
        }
        this.lastTake.set(first, index);
        return (first + index * size) * FOLEY_SLOT;
    }

    // Short, damped early reflections. Keep the dry sound centred on
    // the source and share one room response between all local shoes.
    setRoom(name) {
        this.clearRoom();
        if (!this.context.createDelay || name === 'courtyard') {
            return;
        }
        const [time, level, cutoff] = {
            laundry: [.056, .15, 3100], foundry: [.086, .18, 2300],
            station: [.063, .19, 2450], greenhouse: [.039, .09, 4250],
            hall: [.072, .205, 3200], cloister: [.046, .16, 3400], classroom: [.022, .074, 2450], tower: [.065, .218, 3060], library: [.023, .054, 1800]
        }[name] ?? [.027, .105, 2900];
        const filter = this.context.createBiquadFilter();
        filter.frequency.value = cutoff;
        const nodes = [filter];
        for (const factor of name === 'tower' ? [1, 1.54, 2.21, 3.48] : [1, 1.67, 2.64]) {
            const delay = this.context.createDelay(.25);
            delay.delayTime.value = time * factor;
            const gain = this.context.createGain();
            gain.gain.value = level / factor;
            filter.connect(delay).connect(gain).connect(this.master);
            nodes.push(delay, gain);
        }
        this.reflections = nodes;
    }

    clearRoom() {
        for (const node of this.reflections ?? []) {
            node.disconnect();
        }
        this.reflections = null;
    }

    setSettings(settings) {
        this.settings = settings;
        if (this.master) {
            this.master.gain.setTargetAtTime(settings.soundMuted ? 0 : settings.soundVolume,
                this.context.currentTime, .018);
        }
        if (settings.soundMuted || settings.soundVolume === 0) {
            this.stopAll();
        }
    }

    get audible() {
        return this.context?.state === 'running' && !this.settings.soundMuted && this.settings.soundVolume > 0 &&
            !document.hidden && document.hasFocus();
    }

    play(name, { gain = .5, pan = 0, rate = 1, cutoff = 0, group = 'world', distant = false } = {}) {
        if (!this.audible || this.voices.size >= (distant ? 7 : 14)) {
            return null;
        }
        const context = this.context;
        const clip = FOLEY[name];
        if (clip && !this.foley) {
            return null;
        }
        if (!clip && !this.buffers.has(name)) {
            this.buffers.set(name, buildSchoolSound(context, name));
        }
        const source = context.createBufferSource();
        source.buffer = clip ? this.foley : this.buffers.get(name);
        if (clip) {
            rate *= .972 + Math.random() * .056;
            gain *= .925 + Math.random() * .15;
        }
        source.playbackRate.value = rate;
        const volume = context.createGain();
        volume.gain.value = gain;
        const stereo = context.createStereoPanner();
        stereo.pan.value = pan;
        const filter = cutoff ? context.createBiquadFilter() : null;
        if (filter) {
            filter.frequency.value = cutoff;
            source.connect(filter);
        }
        (filter ?? source).connect(volume).connect(stereo).connect(this.master);
        if (clip && group === 'world' && this.reflections) {
            stereo.connect(this.reflections[0]);
        }
        const voice = { source, volume, stereo, group };
        this.voices.add(voice);
        source.onended = () => {
            this.voices.delete(voice);
            source.disconnect();
            filter?.disconnect();
            volume.disconnect();
            stereo.disconnect();
        };
        if (clip) {
            source.start(0, this.chooseTake(clip), clip[2] * FOLEY_SLOT);
        } else {
            source.start();
        }
        return voice;
    }

    stop(voice, fade = .025) {
        if (voice.stopping) {
            return;
        }
        voice.stopping = true;
        const now = this.context.currentTime;
        voice.volume.gain.setTargetAtTime(0, now, fade / 4);
        voice.source.stop(now + fade);
    }

    stopWorld() {
        this.clearRoom();
        for (const voice of this.voices) {
            if (voice.group === 'world') {
                this.stop(voice);
            }
        }
        this.room = null;
        this.event = null;
        this.resetMotion();
    }

    stopAll() {
        this.stopWorld();
        for (const voice of this.voices) {
            this.stop(voice);
        }
    }

    resetMotion() {
        this.distance = 0;
        this.rightFoot = false;
        this.strideLength = .68;
        this.idleTime = 0;
        this.airTime = 0;
    }

    updateAmbient(player, world, elapsedMs) {
        const name = world.soundscape(player.position);
        if (name !== this.room) {
            if (this.event?.voice) {
                this.stop(this.event.voice, .18);
            }
            this.setRoom(name);
            this.room = name;
            this.event = null;
            const delay = name === 'library' ? 6 : name === 'east' ? .45 : 1.2;
            this.nextEvent = elapsedMs + 1000 * delay * (1 + Math.random());
        }
        if (!this.foley) {
            return;
        }
        if (elapsedMs >= this.nextEvent) {
            const [pause, spread, sounds] = SCHOOL_ROOMS[name];
            const choices = sounds.filter(sound => sound !== this.lastEvent);
            const sound = choices[Math.floor(Math.random() * choices.length)];
            const source = world.soundSource(player.position, name, sound);
            const passing = sound === 'passing';
            const duration = passing ? 2.2 : FOLEY[sound][2] * FOLEY_SLOT;
            this.nextEvent = elapsedMs + 1000 * (duration + pause + spread * Math.random());
            this.lastEvent = sound;
            this.event = { sound, source, remaining: passing ? 4 : 1, due: elapsedMs };
        }
        const event = this.event;
        if (!event) {
            return;
        }
        const { sound, source } = event;
        if (event.remaining && elapsedMs >= event.due) {
            const passing = sound === 'passing';
            if (passing) {
                source.z += .67;
            }
            const blocked = world.soundBlocked(player.position, source);
            const lesson = (name === 'corridors' || name === 'east') && (sound === 'voices' || sound === 'chalk');
            const cutoff = blocked ? 790 : lesson ? 1280 : sound === 'voices' ? 2360 : 0;
            event.level = DISTANT_LEVELS[sound] * (blocked ? .46 : 1);
            const rate = sound === 'leaves' && name === 'tower' ? .77 : 1;
            event.voice = this.play(passing ? 'stone' : sound, { gain: 0, rate, cutoff, distant: true });
            event.remaining--;
            event.due = elapsedMs + 350 + 110 * Math.random();
        }
        // Keep the sound in the world as the listener turns or moves away.
        if (event.voice && this.voices.has(event.voice)) {
            const dx = source.x - player.position.x;
            const dz = source.z - player.position.z;
            const distance = Math.hypot(dx, dz);
            const pan = (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / Math.max(1, distance);
            const now = this.context.currentTime;
            event.voice.stereo.pan.setTargetAtTime(pan, now, .022);
            event.voice.volume.gain.setTargetAtTime(event.level / (1 + distance * .21), now, .015);
        } else if (!event.remaining) {
            this.event = null;
        }
    }

    walk(before, player, world, deltaTime, elapsedMs = 0) {
        if (!this.audible || !before) {
            return;
        }
        this.updateAmbient(player, world, elapsedMs);
        const { x, y, z } = player.position;
        const distance = Math.hypot(x - before.x - (player.transportX || 0), z - before.z - (player.transportZ || 0));
        if (distance > player.config.moveSpeed * deltaTime + .04 || Math.abs(y - before.y) > 1) {
            // A threshold can change coordinates discontinuously.
            this.resetMotion();
            return;
        }
        if (!player.isGrounded) {
            if (!this.airTime && player.velocity?.y > 0) {
                this.play('cloth', { gain: .14, rate: 1.12 });
            }
            this.airTime += deltaTime;
            return;
        }
        if (!before.grounded || this.airTime) {
            const airTime = this.airTime;
            this.resetMotion();
            if (airTime > .09) {
                this.play(world.footstepSurface(player.position), {
                    gain: .28 + Math.min(.29, airTime * .27), rate: .935
                });
                this.strideLength = 1.31;
            }
            return;
        }
        if (distance < .001) {
            this.idleTime += deltaTime;
            if (this.idleTime > .18) {
                this.distance = 0;
                this.strideLength = .68;
            }
            return;
        }
        this.idleTime = 0;
        this.distance += distance;
        if (this.distance < this.strideLength) {
            return;
        }
        const floor = world.footstepSurface(player.position);
        const stairs = floor === 'stairs' || floor === 'timberStairs' || Math.abs(y - before.y) > .05;
        const speed = Math.min(1, distance / (deltaTime * player.config.moveSpeed));
        this.distance -= this.strideLength;
        this.rightFoot = !this.rightFoot;
        this.strideLength = (.62 + 1.15 * speed) * (stairs ? .89 : 1) * (.965 + .07 * Math.random());
        this.play(floor, {
            pan: this.rightFoot ? .055 : -.055,
            rate: .93 + .08 * speed + (stairs ? .024 : 0),
            gain: (.18 + .165 * speed) * (stairs ? .92 : 1)
        });
    }

    cue(name) {
        this.play(name, { group: 'cue', gain: name === 'bell' ? .59 : name === 'arrival' ? .38 : .43 });
    }

    door(door, player) {
        const dx = door.x - player.position.x;
        const dz = door.z - player.position.z;
        const pan = (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / 2.6;
        this.play('door', { pan: Math.max(-.8, Math.min(.8, pan)), gain: .40 });
    }

    dispose() {
        this.disposed = true;
        this.request?.abort();
        this.foley = null;
        this.stopAll();
        this.buffers.clear();
        this.context?.close().catch(() => {});
        this.master?.disconnect();
        this.voices.clear();
    }
}
