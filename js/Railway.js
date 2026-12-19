const RAILWAY_LINES = {
    geography: "Keep an eye out for the Great Hall. We'll pass it twice.",
    botany: 'For Monday, grow a tree.',
    porter: 'Geography? I’ll open the passage for you.',
    gardener: 'The greenhouse is over the bridge. This side takes you back to school.',
    handle: "Try the other handle. This one's come off."
};

// Surveyed in the same coordinates as Preparation. The track is level throughout.
// Only the two doors at the foot of the stairs change the frame of reference.
function buildRailway(manifest, { annex, block, slab, steps, opening, link }) {
    const station = annex('railway', [220, 440, 16, 60]);
    // Warm the station during the preceding lesson or a direct departure.
    manifest.areas.at(-1).required.push([226, 245, 8, 18]);
    manifest.connections.push({
        from: 'natural-sciences',
        to: 'railway',
        aperture: { axis: 'z', plane: 18, min: 230.8, max: 233.7, floor: 0, ceiling: 3 },
        approachFrom: [226, 237, 10, 19],
        approachTo: [225, 248, 17, 26]
    });
    const classroom = (id, number, x, y, z, width, depth) => ({
        id,
        number,
        kind: 'classroom',
        openEntrance: true,
        bounds: { x, y, z, width, depth, height: 3.4 }
    });
    station.rooms.push(classroom('geography', 'Coach 2', 410, -3, 44, 11.8, 4));
    station.lighting = {
        replaces: ['Reading lantern light', 'Scholars passage lamp light', 'North passage lantern light'],
        lights: [
            [232, 2, 23, '#ceeeff'],
            [240, 0.5, 39, '#ffb45d'],
            [410, 1, 49, '#ffe7ae']
        ].map(([x, y, z, color], i) => ({
            name: 'Station pendant ' + i,
            type: 'point',
            position: { x, y, z },
            color,
            intensity: 1.7,
            distance: 16,
            decay: 1
        }))
    };
    block('Fanlight', 230.8, 233.7, 17.91, 18.1, 3, 8.2, 'boards');
    slab('Waiting room', 225, 248, 18, 23, 0, 'boards');
    for (const [a, b] of [
        [225, 230.8],
        [233.7, 248]
    ]) {
        block('Waiting room back', a, b, 18.11, 18.3, 0, 5);
    }
    // Clear glass between the iron mullions. The bay at the right has no sill.
    for (const [a, b] of [
        [225, 230],
        [235, 238],
        [242, 248]
    ]) {
        block('Waiting room sill', a, b, 22.86, 23, 0, 0.76, 'boards');
        block('Plate glass', a, b, 22.89, 22.97, 0.76, 3.3, '#cdf5ff', 0.13);
    }
    slab('Parcel bay', 238, 242, 23, 28, 0, 'boards');
    slab('Parcel landing', 238, 242, 31.7, 35, -0.5, 'boards');
    steps(238, 35, 0, 0.35, 4, -0.5, -3, 14);
    steps(230, 23, 0, 0.6, 5, 0, -3, 16);
    // A fine rake of shallow treads returns a missed jump to the main aisle.
    steps(235, 28, 0, 0.23, 8, -4, -3, 20);
    steps(248, 19, 0.3, 0, 4, 0, -3, 48);
    slab('Station concourse', 225, 235, 18, 42, -3);
    slab('Station concourse', 243, 297, 18, 42, -3);
    slab('Station concourse', 235, 243, 18, 28, -3);
    slab('Station concourse', 235, 243, 32.6, 42, -3);
    block('Station west', 224.7, 225, 18, 42, -4, 5);
    block('Station east', 297, 297.3, 18, 42, -4, 5);
    block('Waiting room foundation', 225, 248, 18, 23, -3, -0.24);
    block('Station back', 248, 297, 17.7, 18, -4, 5);
    slab('Undercroft', 225, 297, 18, 42, 5, '#343338');
    block('Parallel passage', 252, 264, 25, 37, -3, 5);
    for (const stop of [240, 280]) {
        let last = stop - (stop === 240 ? 15 : 20);
        for (const x of [stop - 12, stop, stop + 12]) {
            block('Platform glazing', last, x - 1, 41.81, 41.89, -3, -0.72, '#a6c8ce', 0.095);
            last = x + 1;
        }
        block('Platform glazing', last, stop + (stop === 240 ? 20 : 17), 41.81, 41.89, -3, -0.72, '#a6c8ce', 0.095);
    }

    // The train opens on the other side here. The island straddles the track.
    for (const side of [-1, 1]) {
        const z = (d) => 44 + side * d;
        const ends = (a, b) => [Math.min(z(a), z(b)), Math.max(z(a), z(b))];
        slab('Junction platform', 392, 428, ...ends(2, 6), -3);
        for (const x of [392, 428]) {
            block('Buffer wall', x - 0.1, x + 0.1, ...ends(2, 6), -3, 3);
        }
        for (const [a, b] of [
            [392, 408],
            [412, 428]
        ]) {
            block('Landing sill', a, b, ...ends(6, 6.18), -5, -2.2);
            block('Landing glazing', a, b, ...ends(6, 6.18), -2.2, 2, '#9ac7bf', 0.09);
        }
        for (const [a, b] of side < 0
            ? [[392, 428]]
            : [
                  [392, 397],
                  [399, 409],
                  [411, 421],
                  [423, 428]
              ]) {
            block('Junction screen', a, b, ...ends(2.1, 2.19), -3, -0.68, '#98c2ce', 0.11);
        }
        steps(413, Math.min(z(2.4), z(6)), 0.34, 0, 3.6, -3, 1.2, 21);
        steps(408, z(6), 0, side * 0.45, 4, -3, -5, 12);
        slab('Lower landing', 408, 412, ...ends(11.4, 14), -5);
        for (const x of [408, 412]) {
            block('Landing window', x - 0.09, x + 0.09, ...ends(6, 14), -5, 2, '#92becd', 0.17);
        }
        block('Door backing', 408, 412, ...ends(13.84, 14), -5, 2, 'boards');
        for (const s of [-1, 1]) {
            block('Hall jamb', 409.6 + s * 1.6, 410.4 + s * 1.6, ...ends(13.05, 13.68), -5, -1.6, 'boards');
        }
        link(
            opening('railway', 410, -5, z(13.3), 0, side, 2.4, 3.2, [404, 416, ...ends(3, 14)]),
            opening(side > 0 ? 'school-side' : 'garden-side', side > 0 ? 500 : 550, 0, 11, 0, -1, 2.4, 3.2, [
                side > 0 ? 488 : 538,
                side > 0 ? 512 : 562,
                10,
                32
            ])
        );
    }
    // The track-side glazing also closes the narrow wedge beside the upper
    // treads. Its lower edge meets the platform doors, clear of the train.
    for (const z of [41.6, 46.4]) {
        block('Stair glazing', 413, 420.14, z - 0.04, z + 0.04, -3, 3.2, '#9bc6c2', 0.12);
    }
    slab('Footbridge', 420.14, 423.8, 38, 50, 1.2, 'boards');
    block('Bridge window', 423.8, 424, 38, 50, 1.2, 4.35, '#c1effa', 0.16);
    block('Bridge window', 420, 420.14, 41.6, 46.4, 1.2, 4.35, '#c1effa', 0.13);
    for (const z of [38, 50]) {
        block('Landing window', 420.1, 424, z - 0.06, z + 0.06, 1.2, 4.35, '#bedae9', 0.15);
    }
    slab('Bridge roof', 420, 424, 38, 50, 4.55, 'boards');

    for (const x of [500, 550]) {
        const garden = x === 550;
        const hall = annex(garden ? 'garden-side' : 'school-side', [x - 19, x + 19, 8, garden ? 84 : 34]);
        slab('Hall parquet', x - 12, x + 12, 10, 32, 0, 'boards');
        slab('Hammerbeam roof', x - 12, x + 12, 10, 32, 12, 'boards');
        block('Screens passage', x - 12, x + 12, 10, 10.38, 0, 12);
        for (const s of [-1, 1]) {
            block('Hall wall', x + s * 12 - 0.1, x + s * 12 + 0.1, 10, 32, 0, 12);
            block('Oak panelling', x + s * 6.6 - 5.4, x + s * 6.6 + 5.4, 10.38, 11.12, 0, 4, 'boards');
            block('Long table', x + s * 5 - 1.6, x + s * 5 + 1.6, 14, 28, 0, 0.87, 'boards');
            block('Hall glass', x + s * 6.8 - 5.2, x + s * 6.8 + 5.2, 31.9, 32, 0, 12, '#97cedf', 0.17);
        }
        block('Stone hearth', x + 2.54, x + 7.72, 30.36, 31.92, 0, 4.25, 'ashlar');
        block('Portrait frame', x - 7.36, x - 3.52, 31.31, 31.86, 1.39, 6.94, 'boards');
        block('Transom', x - 1.6, x + 1.6, 31.92, 32, 3.34, 12, '#94bdc3', 0.23);
        if (!garden) {
            block('School glass', x - 1.6, x + 1.6, 31.9, 32, 0, 3.34, '#97cedf', 0.17);
            continue;
        }
        hall.rooms.push(classroom('botany', 'Greenhouse', 550, 0, 72, 13, 13));
        hall.lighting = {
            replaces: ['Cloakroom work light', 'Schoolroom lamp light'],
            lights: [542, 553].map((x, i) => ({
                name: 'Garden skylight ' + i,
                type: 'point',
                position: { x, y: 9, z: 43 + i * 24 },
                color: '#fff5c6',
                intensity: 2.3,
                distance: 32,
                decay: 1
            }))
        };
        slab('Tiled promenade', 532, 568, 32, 45, 0);
        slab('Pond bed', 532, 568, 45, 81, -2.15, '#286e70');
        for (const edge of [532, 568]) {
            block('Palm house wall', edge - 0.11, edge + 0.11, 32, 81, -1.7, 10, '#89caba', 0.17);
        }
        block('Garden wall', 532, 568, 81, 81.2, -1.7, 10, '#94c9bf', 0.16);
        for (const [a, b] of [
            [532, 538],
            [562, 568]
        ]) {
            block('Garden return', a, b, 31.8, 32, 0, 10, '#89caba', 0.17);
        }
        slab('Potting apron', 539.6, 540.99, 45, 47.2, -0.1, 'boards');
        for (const x of [532, 562]) {
            block('Fernery', x, x + 6, 32, 45, 0, 0.79, '#9d5936');
            block('Fernery', x, x + 1, 45, 81, -2.15, 0.15, '#995434');
        }
        steps(554, 35, 0.36, 0, 3, 0, 3.15, 16);
        slab('Service walk', 559.76, 562, 35, 45, 3.15, 'boards');
        slab('Turntable pier', 547.8, 552.2, 53, 57, 0, 'boards');
        slab('Teaching island', 543, 557, 65, 79, 0, 'boards');
        slab('Low dock', 539, 543, 64, 68, -0.28, 'boards');
        steps(541, 49.4, 0, -0.44, 3, -2.15, 0, 10);
        steps(554, 49.4, 0, -0.44, 3, -2.15, 0, 10);
        block('Teaching bench', 547.5, 552.5, 71.8, 72.8, 0, 0.87, 'boards');
    }
}

// Distance queries for the two turntables use their local coordinates. The
// conservative horizontal bounds alone would create walkable triangular corners.
class SwingSpan extends Wall {
    constructor(z) {
        super({ x: 550, y: -0.16, z, width: 8, depth: 8, height: 0.16 });
        this.z = z;
    }

    overlapsFootprint(p, radius) {
        const dx = p.x - 550,
            dz = p.z - this.z;
        const c = Math.cos(this.angle),
            s = Math.sin(this.angle);
        return (
            Math.hypot(
                Math.max(0, Math.abs(dx * c - dz * s) - 1.15),
                Math.max(0, Math.abs(dx * s + dz * c) - this.halfLength)
            ) < radius
        );
    }
}

class SchoolRailway {
    constructor(audio) {
        this.audio = audio;
        this.levels = new Map();
        this.reset();
    }

    reset(lesson) {
        const parked = lesson === 'botany';
        this.state = {
            lesson,
            phase: parked ? 'parked' : 'waiting',
            elapsed: 0,
            time: 0,
            x: parked ? 410 : 240,
            doors: parked ? 1 : 0,
            mail: false,
            admitted: false,
            angle: Math.PI / 4,
            target: Math.PI / 4,
            caption: '',
            repeat: 0,
            travel: 0,
            nextJoint: 0
        };
        this.sync();
    }

    get returnClosed() {
        return this.state.lesson === 'geography' && !this.state.library;
    }

    activate(id, level) {
        if (!['railway', 'garden-side'].includes(id)) {
            return;
        }
        const parts = [];
        this.levels.set(id, { level, parts });
        const box = (x, y, z, width, height, depth, kind) => {
            const wall = new Wall({ x, y, z, width, height, depth });
            wall.stepSurface = 'boards';
            parts.push({ wall, x, width, kind, y, height });
            return wall;
        };
        if (id === 'railway') {
            for (const center of [-12, 0, 12]) {
                box(center, -3.23, 44, 12, 0.23, 4, 'train');
                box(center, -0.16, 44, 12, 0.16, 4, 'train');
                for (const side of [-1, 1]) {
                    for (const offset of [-3.5, 3.5]) {
                        box(center + offset, -3, 44 + side * 1.93, 5, 2.9, 0.14, 'train');
                    }
                    box(center, -3, 44 + side * 1.93, 2, 2.9, 0.14, side < 0 ? 'board' : 'exit');
                    for (const dz of [-1.33, 1.33]) {
                        box(center + side * 5.92, -3, 44 + dz, 0.16, 2.92, 1.34, 'train');
                    }
                }
                for (const stop of [240, 280, 410]) {
                    box(stop + center, -3, stop === 410 ? 46.14 : 41.85, 2, 2.28, 0.09, stop);
                }
            }
            for (const x of [-17.9, 17.9]) {
                box(x, -3, 44, 0.2, 2.9, 1.4, 'train');
            }
            box(6, -3, 44, 0.16, 2.65, 1.42, 'mail');
            for (const dz of [-1.24, 1.24]) {
                for (const x of [-15, -9, 3]) {
                    box(x, -3, 44 + dz, 3.7, 0.9, 1.12, 'train');
                }
                box(15.5, -3, 44 + dz, 4.4, 1.17, 1.19, 'train');
            }
            box(16.5, -3, 44, 2.3, 1.6, 1.6, 'train');
            box(-2.58, -3, 45.61, 1.71, 0.79, 0.48, 'train');
            box(232.25, 0, 18, 2.9, 3, 0.18, 'shutter');
        } else {
            for (const z of [49, 61]) {
                parts.push({ wall: new SwingSpan(z), kind: 'span' });
            }
            for (const z of [50, 59]) {
                box(541, -0.318, z, 3.9, 0.218, 5.6, 'truck');
            }
        }
        level.solids.push(...parts.map((p) => p.wall));
        this.sync();
    }

    deactivate(id) {
        const record = this.levels.get(id);
        if (record) {
            const walls = new Set(record.parts.map((p) => p.wall));
            record.level.solids = record.level.solids.filter((w) => !walls.has(w));
            this.levels.delete(id);
        }
    }

    sync(player) {
        const s = this.state;
        const west = this.levels.get('railway');
        if (west) {
            const bounds = west.level.rooms.find((r) => r.id === 'geography').bounds;
            // The earlier train belongs to a different class.
            const center = ['waiting', 'prior', 'leaving'].includes(s.phase) ? -1000 : s.x;
            bounds.minX = center - 5.9;
            bounds.maxX = center + 5.9;
            for (const { wall, x, width, y, height, kind } of west.parts) {
                const fixed = typeof kind === 'number';
                const open =
                    kind === 'shutter'
                        ? ['geography', 'explore'].includes(s.lesson)
                        : kind === 'mail'
                          ? s.mail
                          : kind === 'exit'
                            ? s.phase === 'parked'
                            : kind === 'board'
                              ? s.doors === 1 && s.phase !== 'parked'
                              : fixed && s.x === kind && s.doors === 1 && s.phase !== 'prior';
                const mid = fixed || kind === 'shutter' ? x : x + s.x;
                wall.minX = mid - width / 2;
                wall.maxX = mid + width / 2;
                wall.minY = open ? -100 : y;
                wall.maxY = wall.minY + height;
            }
        }
        const east = this.levels.get('garden-side');
        if (east) {
            for (const { wall, kind } of east.parts) {
                if (kind === 'span') {
                    wall.halfLength = 4 * this.extension;
                    wall.angle = s.angle - (wall.z === 61 ? Math.PI / 2 : 0);
                    continue;
                }
                const x = this.truckX(wall.minZ + 2.8);
                if (
                    player?.isGrounded &&
                    Math.abs(player.position.y - wall.maxY) < 0.001 &&
                    wall.overlapsFootprint(player.position, 0.3)
                ) {
                    const dx = x - (wall.minX + wall.maxX) / 2;
                    player.position.x += dx;
                    player.transportX += dx;
                }
                wall.minX = x - 1.95;
                wall.maxX = x + 1.95;
            }
        }
    }

    get extension() {
        // The two leaves telescope clear of the abutments as they swing.
        return 1 - 0.4 * Math.sin(this.state.angle * 2);
    }

    truckX(z) {
        return 541 + 1.16 * Math.sin(this.state.time * 0.81 + (z === 50 ? 0 : 1.63));
    }

    near(p) {
        const s = this.state;
        const close = (x, y, z, r = 2) => Math.hypot(p.x - x, p.y - y, p.z - z) < r;
        if (!s.mail && close(s.x + 7, -3, 44, 2.8) && p.x > s.x + 6 && p.z > 42 && p.z < 46) {
            return {
                label: 'Ask the porter',
                run: (game) => {
                    s.mail = true;
                    this.audio?.play('door', { gain: 0.28 });
                    game.read(() => ['Porter', RAILWAY_LINES.porter, []]);
                }
            };
        }
        if (s.lesson !== 'botany') {
            return;
        }
        if (close(412.16, -3, 49)) {
            return {
                label: 'Ask the gardener',
                run: (game) => game.read(() => ['Gardener', RAILWAY_LINES.gardener, []])
            };
        }
        const high = close(560.8, 3.15, 43.9);
        if (high || close(551.55, 0, 55, 2.35)) {
            return {
                label: high ? 'Turn the wheel' : 'Pull the handle',
                run: () => {
                    s.target = s.target === 0 ? Math.PI / 2 : 0;
                    this.audio?.play('creak', { rate: 0.76, gain: 0.37 });
                }
            };
        }
    }

    step(dt, player) {
        const s = this.state,
            p = player.position;
        if (!this.levels.size) {
            return;
        }
        s.time += dt;
        s.elapsed += dt;
        if (s.lesson === 'botany') {
            if (!s.called && p.x > 530 && p.z > 35) {
                s.called = s.time;
            }
            s.caption = s.called && s.time < s.called + 5 ? RAILWAY_LINES.handle : '';
            s.angle += Math.sign(s.target - s.angle) * Math.min(Math.abs(s.target - s.angle), dt * 1.08);
            if (p.x > 530 && p.z > 32 && s.time > (s.drip ?? 0)) {
                s.drip = s.time + 3.5 + 4 * Math.random();
                this.audio?.play(s.drop ? 'glassTick' : 'drip', {
                    gain: 0.09,
                    pan: Math.sin(s.time) * 0.6,
                    rate: 0.87 + Math.random() * 0.29
                });
                s.drop = !s.drop;
            }
            this.sync(player);
            return;
        }
        if (!['geography', 'explore'].includes(s.lesson)) {
            return;
        }
        if (p.x < 230.8 && p.z < 18) {
            s.library = true;
        }
        const start = (phase) => {
            s.elapsed = 0;
            s.phase = phase;
        };
        const move = (a, b, duration) => {
            const u = Math.min(1, s.elapsed / duration);
            s.x = a + (b - a) * u * u * (3 - 2 * u);
            return u === 1;
        };
        const aboard = p.z > 42 && p.z < 46 && Math.abs(p.x - s.x) < 18 && p.y < -0.1;
        const obstructed =
            Math.abs(p.z - 41.93) < 0.55 &&
            Math.abs(p.x - s.x) < 18 &&
            Math.abs(p.x - s.x - Math.round((p.x - s.x) / 12) * 12) < 1.31 &&
            p.y < -0.25;
        const previous = s.x;
        switch (s.phase) {
            case 'waiting':
                if (p.z > 14 && p.x < 236) {
                    start('prior');
                }
                break;
            case 'prior':
                s.doors = Math.min(1, Math.max(0, (4.2 - s.elapsed) * 1.6));
                if (s.doors === 0) {
                    start('leaving');
                }
                break;
            case 'leaving':
                if (move(240, 335, 5)) {
                    start('returning');
                }
                break;
            case 'returning':
                if (move(174, 240, 4.6)) {
                    start('first');
                }
                break;
            case 'first':
            case 'second': {
                const dwell = s.phase === 'first' ? 16 : 7;
                if (!s.closing) {
                    s.doors = Math.min(1, s.doors + dt * 1.7);
                }
                if (obstructed && (s.doors === 1 || s.closing)) {
                    s.doors = 1;
                    s.hold = s.time + 1.15;
                    s.closing = false;
                } else if (
                    (s.admitted ? aboard : s.elapsed > dwell) &&
                    s.time > (s.hold || 0) &&
                    (s.phase === 'first' || !aboard || s.admitted)
                ) {
                    if (!s.closing) {
                        this.sound('close', p, 0.27);
                    }
                    s.closing = true;
                    s.doors = Math.max(0, s.doors - dt * 1.6);
                    if (s.doors === 0) {
                        start(s.x === 240 ? 'shuttle' : aboard ? 'lesson' : 'missed');
                        s.closing = false;
                    }
                }
                break;
            }
            case 'shuttle':
                if (move(240, 280, 6)) {
                    start(s.admitted ? 'lesson' : 'second');
                }
                break;
            case 'missed':
                if (move(280, 335, 3.8)) {
                    s.mail = false;
                    s.repeat++;
                    start('returning');
                }
                break;
            case 'lesson':
                if (s.progress) {
                    s.rideStart ??= s.progress;
                    const u = Math.max(0, Math.min(1, (s.progress - s.rideStart) / (0.965 - s.rideStart)));
                    // Constant pace past both openings, with a short run-in and brake.
                    const t = u < 0.1 ? u * u * 5 : u > 0.9 ? 0.9 - 5 * (1 - u) ** 2 : u - 0.05;
                    s.x = 280 + (130 * t) / 0.9;
                }
                break;
        }
        const dx = s.x - previous;
        if (aboard && Math.abs(dx) < 3) {
            p.x += dx;
            player.transportX += dx;
        }
        if (Math.abs(dx) < 3) {
            s.travel += Math.abs(dx);
            if (s.travel > s.nextJoint) {
                this.sound('railJoint', p, 0.23, 0.94 + (s.beat ? 0.09 : 0));
                s.nextJoint = s.travel + (s.beat ? 4.9 : 1.26);
                s.beat = !s.beat;
            }
            if ((previous < 235 && s.x >= 235) || (previous < 405 && s.x >= 405)) {
                this.sound('creak', p, 0.27, 1.29);
                this.sound('chair', p, 0.16, 0.84);
            }
        }
        this.sync();
    }

    sound(name, p, gain, rate = 1) {
        const distance = Math.hypot(Math.max(0, Math.abs(p.x - this.state.x) - 14), p.z - 44);
        if (distance < 36) {
            this.audio?.play(name, {
                gain: gain / (1 + distance * 0.12),
                rate,
                cutoff: distance > 3 ? 1800 : 4200
            });
        }
    }
}
