// Moving solids remain part of Level's ordinary contact queries. Their
// coordinates and the paired scenery come from the same persistent state.
class Machinery {
    constructor(world, audio, gallery) {
        this.gallery = gallery;
        this.world = world;
        this.audio = audio;
        this.parts = [];
        this.controls = [];
        this.reset();
    }

    reset(lesson) {
        this.time = 0;
        this.source = null;
        if (this.gallery) {
            this.gallery.open = false;
        }
        this.caption = '';
        this.until = this.nextBeat = 0;
        this.state = {
            circuit: '', latched: false, bolt: 0, bled: false,
            coach: 3.88, docked: false, sent: false, heldLoad: false, gangway: 0, bridge: 0, bypass: 0, spray: 0, water: '',
            teach: false, hold: false, carrier: 'away', elapsed: 0, deckX: 149, deckZ: 8,
            // Park an empty cage one landing down from the busiest stop.
            steam: false, liftY: -7.1, gate: 0, target: null, opening: false,
            pressure: false, lock: 0, shortcut: false, shelf: 0
        };
        // A reverse trip from a classroom must always have a way back.
        if (lesson === 'textiles') {
            Object.assign(this.state, { water: 'bolt', bridge: 1, latched: true, circuit: 'bolt', bolt: 1 });
            if (this.world.story?.flags.heldLoad) {
                this.holdLoad();
            }
        }
        if (['thermodynamics', 'anatomy'].includes(lesson)) {
            Object.assign(this.state, { deckX: 165, deckZ: 5, carrier: 'teaching', teach: true, hold: true, docked: true, coach: 0, sent: true, bolt: 1, bled: true });
        }
        this.place();
    }

    activate(id, level) {
        const add = (name, w, h, d, pose, finish = 0x416563, detail = 'deck') => {
            const wall = new Wall({ x: 0, z: 0, width: w, height: h, depth: d });
            wall.stepSurface = 'boards';
            wall.id = id + '/' + name;
            const part = { id, name, pose, wall, w, h, d, finish, detail };
            this.parts.push(part);
            level.solids.push(wall);
            return part;
        };
        const control = (name, x, y, z, label, action, kind = 'lever', angle = 0) => {
            this.controls.push({ id, name, x, y, z, kind, angle,
                label: () => typeof label === 'string' ? label : label(this.state), action });
        };
        if (id === 'cold-store') {
            for (const [key,z] of [['Key',40],['service',46]]) {
                add(key, .22, 2.64, 2, () => {
                    const story = this.world.story;
                    const open = key === 'Key' ? story?.bag.Key : story?.flags.service;
                    return [208, open ? 5.32 : 2.64, z];
                }, 0x688585, 'insulated');
            }
        }
        if (id === 'gatehouse') {
            // A preloaded destination must not let the camera through the leaf.
            add('staff door', 1.86, 2.56, .1, () => [-24, this.world.story?.staffDoorOpen ? -.1 : 2.56, -6.29],
                0x34534a, 'staff door');
            add('barrow', 3.25, .61, .86, () => [-11.8 + 1.1 * Math.sin(this.time * 1.24), .61, -3.2],
                0x64432b, 'trolley');
        }
        if (id === 'library-gallery') {
            add('shelves', .47, 2.61, 2.3, s => [48.94, 2.61, 40.2 - s.shelf * 2.65], 0x694324, 'books');
            control('release', 48.95, 0, 38.73, 'Release atlas stacks · Upper Gallery', s => {
                s.shortcut = true;
                this.say('Atlas stacks moving · gallery through the opening', 'roller');
            }, 'lever', -Math.PI / 2);
        }
        if (id === 'upper-schools') {
            add('upper stacks', .4, 2.61, 2.3, s => [67.3, 5.85 + s.shelf * 2.7, 98.1], 0x694324, 'books');
            control('release', 67.05, 3.24, 99.3, 'Release atlas stacks · Library', s => {
                s.shortcut = true;
                this.say('Atlas stacks moving · Library through the opening', 'roller');
            }, 'lever', -Math.PI / 2);
        }
        if (id === 'distribution') {
            add('counterweight', 4, .26, 8, s => [164, -3.6 + 5 * (1 - s.bridge), -23]);
            add('grille', 3, .24, 8, s => [157.4, -3.6 + 5 * (1 - s.bypass), -23], 0x995633);
            // The gallery door and the western return share one drawbar.
            add('bolt', .17, 2.68, 2.25, s => [156.26, -.92 + s.bolt * 2.78, -31], 0x47737a, 'shutter');
            add('return screen', .18, 4, 10, s => [145.9, .4 + s.bolt * 3.2, -32], 0x39605c, 'shutter');
            const select = s => {
                s.circuit = { '': 'tank', tank: 'bolt', bolt: 'wash', wash: 'tank' }[s.circuit];
                s.water = '';
                this.say({ tank: 'Tank selected', bolt: 'Gate selected', wash: 'Wash selected' }[s.circuit], 'stamp');
            };
            const pull = s => {
                s.water = s.circuit;
                s.spray = s.water === 'wash' ? 3 : 0;
                this.say({ '': 'Select a pipe first', tank: 'Tank filling', bolt: s.latched ? 'Gate opening' : 'The weight slipped. The gate is shut.',
                    wash: 'Wash grille lowering' }[s.water], 'close');
                this.sound('creak', this.source, this.player, .28, .78);
            };
            const reset = s => {
                Object.assign(s, { water: '', circuit: '', latched: false, bled: false });
                this.say('Pump reset', 'creak');
            };
            for (const [side, z] of [['near', -17.8], ['far', -28.2]]) {
                const a = side === 'near' ? 0 : Math.PI;
                control(side + ' dial', 161.7, -3.6, z, 'Turn selector', select, 'dial', a);
                control(side + ' pull', 163.1, -3.6, z, 'Work pump', pull, 'lever', a);
                control(side + ' vent', 159.7, -3.6, z, 'Vent and reset pump', reset, 'button', a);
                control(side + ' catch', 165.85, -3.6, z, 'Move catch', s => {
                    if (s.bridge === 1) {
                        s.latched = !s.latched;
                    }
                    this.say(s.latched ? 'Catch holding' : s.bridge === 1 ? 'Catch released' : 'The weight is out of reach', 'stamp');
                }, 'lever', a);
            }
            control('bleed', 157.09, -3.6, -29.27, 'Open bleed valve', s => {
                if (s.bypass === 1) {
                    s.bled = true;
                }
                this.say(s.bled ? 'Gate opening' : 'The wash pipe is empty', 'creak');
            }, 'dial');
            add('coach grille', .12, 2.54, 1.82, s => [169.75, -1.06 + (s.docked ? 2.61 : 0), 8], 0x3c5758, 'shutter');
            add('walkway', 15, .23, 1.54, s => [159.5, -6.64 + 3.04 * s.gangway, 2.96], 0x846544);
            add('carrier', 4, .34, 4, s => [s.deckX, -3.6, s.deckZ], 0x395055, 'carrier');
            const call = s => {
                if (['teaching', 'dispatch', 'away'].includes(s.carrier)) {
                    this.route(149, 5, 'loading');
                    s.posted = this.time;
                }
                this.say('Carrier called', 'roller');
            };
            const switchLine = s => {
                s.teach = !s.teach;
                this.sound('whistle', this.source, this.player, .17, .83);
                this.say(s.teach !== s.heldLoad ? 'One stripe' : 'Two stripes', 'close');
            };
            control('call', 149, -3.6, 1.5, 'Call loading deck', call, 'plate', Math.PI);
            control('points', 150.75, -3.6, 1.6, 'Throw points', switchLine, 'lever', Math.PI);
            control('brake', 147.28, -3.6, 1.6, s => s.hold ? 'Release docking brake' : 'Set docking brake', s => {
                s.hold = !s.hold;
                this.say(s.hold ? 'Brake set' : 'Docking brake off', 'stamp');
            }, 'button', Math.PI);
            control('dispatch points', 145.4, -3.6, 9.7, 'Return carrier', s => {
                call(s);
            });
            control('return', 167.8, -3.6, 5, 'Recall teaching deck', s => {
                if (!s.route) {
                    s.hold = true;
                    this.route(165, 5, 'teaching');
                }
            });
        }
        if (id === 'boiler-works') {
            add('cage', 3.84, .26, 4, s => [175, s.liftY, 17.5], 0x573921, 'lift');
            for (const [which, y, z, angle] of [['upper', -3.6, 15.46, Math.PI], ['middle', -10.6, 15.46, Math.PI], ['lower', -17.6, 19.54, 0]]) {
                add(which + ' gate', 4, 2.65, .14, s =>
                    [175 + (s.liftY === y ? s.gate * 4.2 : 0), y + 2.65, z], 0x977345, 'gate');
                const front = z + (which !== 'lower' ? -.38 : .56);
                control(which + ' regulator', 172.45, y, front, 'Divert steam to goods lift', s => {
                    s.steam = true;
                    this.say('Steam up · call the lift', 'creak');
                }, 'dial', angle);
                control(which + ' bell', 174.05, y, front, 'Call goods lift', s => {
                    if (!s.steam) {
                        this.say('No pressure · set the steam regulator first', 'stamp');
                    } else if (s.target === null && s.liftY !== y) {
                        s.target = y;
                        s.called = true;
                        s.opening = false;
                        this.say('Lift moving', 'close');
                    } else {
                        this.say(s.target === null ? 'Lift here · open the gate' : 'Lift in motion', 'stamp');
                    }
                }, 'button', angle);
                control(which + ' handle', 176.13, y, front, 'Open lift gate', s => {
                    s.opening = s.liftY === y && s.target === null;
                    this.say(s.opening ? 'Gate opening' : 'Call the lift first', 'creak');
                }, 'lever', angle);
            }
            control('floor', 176.54, -3.6, 16.47, s => s.liftY === -17.6 ? 'Return to Laundry' : 'Request next Ground', s => {
                if (s.target === null && s.steam) {
                    s.opening = false;
                    s.called = false;
                    s.target = s.liftY === -17.6 ? -3.6 : s.liftY === -3.6 && !s.express ? -10.6 : -17.6;
                    s.express = false;
                    this.say('Stop requested', 'stamp');
                }
            }, 'button', -Math.PI / 2);
            control('through', 173.48, -3.6, 18.37, 'Go straight through to the second Ground', s => {
                s.express = !s.express;
                this.say(s.express ? 'Skipping the first Ground' : 'All stops', 'stamp');
            }, 'lever', Math.PI / 2);
            add('piston', 4, .32, 3, s => [174, -17.6, 34.5 + 2.96 * Math.sin(this.time * 1.12) * (1 - s.lock)], 0x963e21);
            for (const dir of [1, -1]) {
                add('leaf' + dir, 3, .21, 4.5, s => [168, -17.6, 34.5 + dir * (6.75 - s.lock * 4.5)], 0x946130);
                control('feed' + dir, 169.9, -17.6, 34.5 + dir * 5.7, s => s.pressure ? 'Retract footbridge' : 'Stop piston and extend footbridge', s => {
                    s.pressure = !s.pressure;
                    this.say(s.pressure ? 'Footbridge extending' : 'Steam restored', 'roller');
                }, 'dial', dir === 1 ? 0 : Math.PI);
            }
        }
        this.place();
    }

    deactivate(id) {
        this.controls = this.controls.filter(c => c.id !== id);
        this.parts = this.parts.filter(p => p.id !== id);
    }

    route(x, z, stop) {
        const s = this.state;
        s.route = { x, z, startX: s.deckX, startZ: s.deckZ, stop,
            duration: Math.max(.95, Math.hypot(x - s.deckX, z - s.deckZ) / 2.7) };
        s.elapsed = 0;
        s.carrier = 'moving';
    }

    say(text, sound, source = this.source) {
        this.caption = text;
        this.until = this.time + 2.5;
        const player = this.player;
        this.sound(sound, source, player);
    }

    sound(sound, source, player, volume = .53, rate = 1) {
        if (source && player && !this.world.shortWay?.localLevel) {
            const x = source.x - player.position.x, z = source.z - player.position.z;
            const range = Math.hypot(x, z, (source.y ?? player.position.y) - player.position.y);
            if (range > 14) {
                return;
            }
            this.audio?.play(sound, { pan: (x * Math.cos(player.yaw) - z * Math.sin(player.yaw)) / (range + .4),
                rate, gain: volume / (1 + .25 * range), cutoff: this.world.soundBlocked(player.position, source) ? 820 : 0 });
        }
    }

    near(p) {
        if (this.world.shortWay?.localLevel) {
            return;
        }
        let nearest, best = 1.68;
        for (const control of this.controls) {
            const distance = Math.hypot(control.x - p.x, control.z - p.z, control.y - p.y);
            if (control.name === 'through' && (this.state.liftY !== -3.6 || p.z < 15.82 || this.state.target !== null)) {
                continue;
            }
            if (control.name === 'floor' && (p.z < 15.82 || p.z > 19.18 || this.state.target !== null)) {
                continue;
            }
            if (control.name === 'release' && this.state.shortcut) {
                continue;
            }
            if (distance < best && !this.world.soundBlocked(p, control)) {
                best = distance;
                nearest = control;
            }
        }
        return nearest;
    }

    operate(p) {
        this.source = this.near(p);
        this.source?.action(this.state);
        return Boolean(this.source);
    }

    holdLoad() {
        this.state.heldLoad = true;
        if (this.world.story) {
            this.world.story.flags.heldLoad = true;
        }
    }

    sendClean() {
        const s = this.state;
        if (!s.sent) {
            this.sound('whistle', { x: 150, z: 3 }, this.player, .43, .97);
            s.sent = true;
        }
    }

    place(player) {
        const s = this.state;
        for (const part of this.parts) {
            const { wall, w, h, d } = part;
            const [x, top, z] = part.pose(s);
            if (part.x === x && part.top === top && part.z === z) {
                continue;
            }
            const old = !part.name.startsWith('leaf') && part.x !== undefined && player && player.isGrounded &&
                Math.abs(player.position.y - part.top) < .0001 && wall.overlapsFootprint(player.position, .299);
            const dx = x - part.x, dy = top - part.top, dz = z - part.z;
            // A jump inside the moving cage is relative to the cage. Carry
            // its vertical frame until contact so it cannot pass through feet.
            const inCage = part.name === 'cage' && player && !player.isGrounded &&
                wall.overlapsFootprint(player.position, .01) &&
                player.position.y >= part.top && player.position.y <= part.top + 1.1;
            Object.assign(wall, { minX: x - w / 2, maxX: x + w / 2, minY: top - h, maxY: top,
                minZ: z - d / 2, maxZ: z + d / 2 });
            Object.assign(part, { x, top, z });
            if ((old || inCage) && !player.carried) {
                const target = player.position.clone();
                target.x += dx;
                target.y += dy;
                target.z += dz;
                if (!this.world.isBlocked(target, .3, 1.8, false)) {
                    player.position.copy(target);
                    player.transportX += dx;
                    player.transportZ += dz;
                    player.carried = true;
                    player.deck = { x: dx / this.dt, z: dz / this.dt };
                }
            }
        }
        for (const control of this.controls) {
            if (['through', 'floor'].includes(control.name)) {
                control.y = s.liftY;
            }
        }
    }

    step(dt, player) {
        this.player = player;
        this.dt = dt;
        this.time += dt;
        if (this.time > this.until) {
            this.caption = '';
        }
        player.carried = false;
        player.deck = null;
        const p = player.position;
        const s = this.state;
        const approach = (v, dest, speed) => v + Math.min(dt * speed, Math.max(-dt * speed, dest - v));
        s.shelf = approach(s.shelf, Number(s.shortcut), 1);
        if (s.shelf === 1 && this.gallery) {
            this.gallery.open = true;
        }
        s.spray = Math.max(0, s.spray - dt);
        if (p.x > 100) {
            if (this.time >= this.nextBeat && this.audio?.audible) {
                const laundry = p.z > -4 && p.z < 14;
                const furnace = p.z > 21;
                if (laundry) {
                    this.sound('roller', { x: s.deckX, z: s.deckZ }, player, .11, .56);
                    this.sound('cloth', { x: p.x + 2, z: 2.6 }, player, .12, .85);
                } else if (furnace) {
                    this.sound('creak', { x: 166, z: 41 }, player, .34, .46);
                    this.sound('close', { x: 178, z: 42 }, player, .48, .42);
                } else if (s.target !== null) {
                    this.sound('clock', { x: 176.97, z: 17.7 }, player, .21, .67);
                }
                this.nextBeat = this.time + (laundry ? 3.31 : furnace ? 6.73 : 2.07);
            }
            if (player.isGrounded && Math.abs(p.y + 7) < .001 && p.x > 146 && p.x < 166.5 &&
                p.z >= 3 && p.z < 11.29) {
                const z = p.z;
                player.moveAlongAxis('z', dt * 2.52, this.world, false);
                player.transportZ += p.z - z;
            }
            const wash = p.z > -27.4 && p.z < -18.6;
            if (!(wash && Math.abs(p.x - 164) < 2.32)) {
                const previous = s.bridge;
                s.bridge = approach(s.bridge, Number(s.latched || s.water === 'tank'), .62);
                if (previous < 1 && s.bridge === 1) {
                    this.say('Tank full', 'stamp', { x: 165.85, z: -17.8 });
                }
            }
            if (!(wash && Math.abs(p.x - 157.4) < 1.83)) {
                s.bypass = approach(s.bypass, Number(s.water === 'wash'), .74);
            }
            // Don't drop a shutter on anyone. Leave the wash return
            // pressurised after a successful bleed, even on the far bank.
            if (!(Math.abs(p.x - 156.26) < .54 && Math.abs(p.z + 31) < 1.56) &&
                !(Math.abs(p.x - 145.9) < .54 && p.z <= -26.6)) {
                s.bolt = approach(s.bolt, Number(s.bled || (s.water === 'bolt' && s.latched)), 1.3);
            }
            if (s.heldLoad && !s.teach && s.posted !== undefined) {
                this.sendClean();
            }
            if (s.sent) {
                s.coach = approach(s.coach, 0, 1.1);
                s.docked = s.coach === 0;
            }
            if (s.heldLoad && s.sent && !(p.x > 151.65 && p.x < 167.35 && Math.abs(p.z - 2.96) < 1.09 && p.y < -3.6)) {
                s.gangway = approach(s.gangway, 1, .54);
            }
            s.elapsed += dt;
            if (s.route) {
                const r = s.route;
                const t = Math.min(1, s.elapsed / r.duration);
                const f = t * t * (3 - 2 * t);
                s.deckX = r.startX + (r.x - r.startX) * f;
                s.deckZ = r.startZ + (r.z - r.startZ) * f;
                if (t === 1) {
                    s.carrier = r.stop;
                    s.route = null;
                    s.elapsed = 0;
                    this.say(r.stop === 'dispatch' ? 'Dispatch · exam papers' : r.stop === 'teaching' ? 'Laundry · shirts' : 'Loading', 'close', { x: r.x, z: r.z });
                }
            } else {
                const aboard = Math.abs(p.x - s.deckX) < 1.65 && Math.abs(p.z - s.deckZ) < 1.5 && Math.abs(p.y + 3.6) < .05;
                if (s.carrier === 'loading' && aboard) {
                    const clean = s.heldLoad !== s.teach;
                    if (clean) {
                        this.sendClean();
                    }
                    this.route(clean ? 165 : 148, clean ? 5 : 9, clean ? 'teaching' : 'dispatch');
                } else if (s.carrier === 'teaching' && s.elapsed > (s.hold ? 5 : 1.75) && (!s.hold || aboard) && !(p.x > 166.4 && p.x < 167.35 && Math.abs(p.z - 5) < 2.4)) {
                    this.route(149, 5, 'loading');
                } else if (s.carrier === 'dispatch' && s.elapsed > 3) {
                    this.route(149, 5, 'loading');
                }
            }
            const occupied = Math.abs(p.x - 175) < 2.31 && (Math.abs(p.z - 15.5) < .5 || Math.abs(p.z - 19.5) < .5);
            if (occupied && !s.opening && s.gate > 0 && s.target !== null) {
                s.target = null;
                s.opening = true;
                this.say('Gate held · clear threshold and select again', 'stamp');
            }
            if (!occupied || s.opening) {
                s.gate = approach(s.gate, Number(s.opening), 1.35);
            }
            if (!s.gate && s.target !== null) {
                s.liftY = approach(s.liftY, s.target, s.called ? 5 : 3);
                if (s.liftY === s.target) {
                    s.target = null;
                    s.opening = !s.called;
                    this.say(s.called ? 'Lift here · open the gate' : 'Lift at landing · gate opening', 'cutlery', { x: 175, y: s.liftY, z: 17.5 });
                }
            }
            if (s.pressure || !(p.z > 29.7 && p.z < 39.3 && Math.abs(p.x - 168) < 2)) {
                s.lock = approach(s.lock, Number(s.pressure), .68);
            }
        }
        this.place(this.world.shortWay?.localLevel ? null : player);
    }

    render(player) {
        this.player = player;
        this.world.inhabitants?.workshop?.update(this, player);
    }
}
