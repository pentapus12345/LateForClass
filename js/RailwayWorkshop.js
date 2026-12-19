import { Walker } from './Cast.js?v=morning-1';
import { conservatory, silhouette, plant } from './Conservatory.js?v=railway-1';

const PI = Math.PI,
    gold = 0xe7b351,
    brass = 0xaa7137,
    teak = 0x9b4926,
    chocolate = 0x482218;
const dark = 0x182529,
    iron = 0x284343,
    cream = 0xffe2ae,
    green = 0x16463f,
    red = 0x882e22;
const sides = [-1, 1];

export function dressRailway(k, cast) {
    const rail = cast.world.railway;
    k.author = 'Railway';
    const person = (g, name, x, y, z, yaw, staff = false) => {
        const actor = new Walker(cast.library.get(name), { name, points: [[x, z]], facing: yaw, staff });
        (k.visitors ??= []).push(actor);
        actor.root.position.y = y;
        g.add(actor.root);
        let last = rail.state.time;
        k.actions.push(() => {
            const t = rail.state.time,
                dt = Math.max(0, t - last);
            actor.animate(t + x, dt, dt * (actor.walk || 0));
            last = t;
        });
        return actor;
    };
    const lesson = (roomId, place, teacher, line) => {
        k.classroom = { area: k.area, roomId, place, teacher, line: () => line, dispose() {} };
    };
    if (k.area === 'railway') {
        platform(k, rail);
        train(k, rail, person, lesson);
        junction(k, rail, person);
        for (const [x, y] of [
            [318, -3],
            [366, -10.1]
        ]) {
            greatHall(k, x, y, 46.5, true);
        }
        silhouette(k, 398, -1.4, 85);
    } else {
        const east = k.area === 'garden-side';
        greatHall(k, east ? 550 : 500, 0, 10, false);
        if (east) {
            conservatory(k, rail, person, lesson);
        } else {
            silhouette(k, 500, 0, 63);
        }
    }
}

function platform(k, rail) {
    const g = k.root;
    const box = (...args) => k.solid(g, ...args);
    const library = k.group(225.87, 0, 10, PI / 2);
    k.solid(library, 0, 2.27, 0, 2.43, 4.54, 0.08, green);
    for (let j = 0; j < 22; j++) {
        k.solid(library, 0, 0.11 + j * 0.206, 0.06, 2.43, 0.022, 0.034, iron);
    }
    k.board(library, 0, 1.86, 0.152, 2.12, 0.52, 0, ['←  Station']);
    k.actions.push(() => {
        const s = rail.state;
        if (!rail.returnClosed) {
            s.raised ??= s.time;
        }
        library.visible = s.lesson === 'geography';
        library.position.y = rail.returnClosed ? 0 : Math.min(4.65, (s.time - s.raised) * 7);
    });
    const shutter = k.group(232.25, 0, 18);
    box(232.25, 3, 17.83, 3.3, 0.22, 0.26, chocolate);
    k.board(g, 232.25, 3, 17.68, 2.22, 0.39, PI, ['Station']);
    k.solid(shutter, 0, 1.5, 0, 2.9, 3, 0.16, green);
    for (let i = 0; i < 19; i++) {
        k.solid(shutter, 0, 0.15 * i + 0.08, -0.09, 2.9, 0.019, 0.023, iron);
    }
    k.actions.push(() => {
        shutter.visible = !['geography', 'explore'].includes(rail.state.lesson);
    });
    for (let i = 0; i < 10; i++) {
        const x = 225 + i * 2.5;
        if ((x > 230 && x < 235) || (x > 238 && x < 242) || x > 248) {
            continue;
        }
        box(x, 1.92, 22.91, 0.095, 2.9, 0.15, teak);
    }
    for (const [a, b] of [
        [225, 230],
        [235, 238],
        [242, 248]
    ]) {
        for (const y of [0.79, 2.67, 3.32]) {
            box((a + b) / 2, y, 22.92, b - a, 0.09, 0.16, chocolate);
        }
    }
    for (const x of [230, 235]) {
        for (let i = 0; i < 5; i++) {
            k.pipe(g, x, 0.47 - 0.75 * i, 23 + 2.4 * i, 0.063, 1, brass);
        }
        box(x, -0.53, 27.8, 0.078, 0.083, 10.15, teak, false, 0.303);
    }
    for (let i = 0; i < 16; i++) {
        box(232.5, -0.079 - i * 0.1875, 23.56 + i * 0.6, 5, 0.03, 0.062, brass);
    }
    for (let i = 0; i < 10; i++) {
        const x = 227.5 + i * 7.5;
        for (const z of [26, 38]) {
            k.pipe(g, x, 0.93, z, 0.21, 7.86, iron);
            for (const [y, d, h] of [
                [-2.62, 0.46, 0.76],
                [-2.19, 0.5, 0.09],
                [3.66, 0.36, 0.35],
                [3.5, 0.4, 0.07]
            ]) {
                k.pipe(g, x, y, z, d, h, brass);
            }
            for (const s of sides) {
                box(x + s * 1.23, 3, z, 0.13, 3.48, 0.14, iron, false, 0, -s * 0.81);
                box(x, 2.93, z + s * 1.3, 0.1, 3.42, 0.15, iron, false, s * 0.85);
            }
            box(x, 4.3, z, 7.5, 0.5, 0.32, green);
            box(x, 4.03, z, 7.5, 0.08, 0.4, brass);
        }
        box(x, 4.1, 30, 0.34, 0.37, 24, iron);
        k.pipe(g, x, 2.98, 38, 0.05, 2, brass);
        k.pipe(g, x, 1.98, 38, 0.88, 0.12, green);
        k.lamp(g, x, 1.7, 38, 0.44, 0.5, 0.44, 0xffdb86);
        k.pipe(g, x, 1.44, 38, 0.51, 0.072, brass);
        box(x, 4.7, 24, 5, 0.075, 7, 0xb9dad9);
        for (let j = -2; j <= 2; j++) {
            box(x + j, 4.62, 24, 0.06, 0.09, 7, iron);
        }
    }
    // Brass-edged tracks for the luggage wheels sit just over the fine risers.
    for (const z of [19.52, 21.92]) {
        box(255.2, -1.46, z, 14.65, 0.037, 0.27, brass, false, 0, -0.205);
    }
    k.tick = k.clock(g, 243.8, 0.47, 38, PI, 1.67);
    k.board(g, 251.5, -0.48, 38.1, 3.5, 0.49, PI, ['Next stop  ←'], 3.8);
    const dial = k.panel(g, 243.8, -0.8, 38, 2.35, 0.51, PI, [], '#181a17');
    const ctx = dial.material.map.image.getContext('2d');
    let last;
    k.actions.push(() => {
        const s = rail.state;
        const delays = {
            prior: 13.8,
            leaving: 9.6,
            returning: 4.6,
            first: 16,
            shuttle: 22.7,
            second: 16,
            missed: 8.4
        };
        const text =
            s.phase === 'waiting'
                ? 'Next train'
                : s.phase === 'first'
                  ? 'Board now'
                  : 'Next train   ' + Math.max(1, Math.ceil((delays[s.phase] || 1) - s.elapsed)) + ' s';
        if (last !== text) {
            last = text;
            ctx.fillStyle = '#182421';
            ctx.fillRect(0, 0, 512, 112);
            ctx.fillStyle = '#ffe8a3';
            ctx.font = 'bold 57px Georgia';
            ctx.fillText(text, 256, 55);
            dial.material.map.needsUpdate = true;
        }
    });
    // A continuous track. Recessed sleepers and two disjoint iron running surfaces.
    for (const z of [42.92, 45.08]) {
        box(303, -3.86, z, 280, 0.18, 0.125, 0x8f8473);
        box(303, -3.94, z, 280, 0.05, 0.24, dark);
    }
    box(303, -4.2, 44, 280, 0.26, 7, 0x322e2a);
    for (let x = 165; x < 436; x += 0.81) {
        box(x, -4.01, 44, 0.25, 0.13, 3.5, chocolate);
    }
    for (const [a, b] of [
        [164, 225],
        [297, 305],
        [331, 353],
        [379, 390],
        [428, 443]
    ]) {
        for (let i = 0; i < 16; i++) {
            const angle = ((i + 0.5) * PI) / 16;
            box(
                (a + b) / 2,
                -2.97 + 3.6 * Math.sin(angle),
                44 + 3.6 * Math.cos(angle),
                b - a,
                0.73,
                0.35,
                i % 2 ? 0x292728 : 0x212023,
                false,
                -angle
            );
        }
        for (const z of [40.55, 47.45]) {
            box((a + b) / 2, -3.6, z, b - a, 1.5, 0.42, dark);
        }
    }
    box(261, -0.02, 48, 72, 9, 0.36, 0x453631);
    box(261, 4.77, 44, 72, 0.31, 8, 0x272626);
    for (const x of [225, 297]) {
        box(x, 2.92, 44, 0.42, 4.1, 8, 0x292521);
        box(x, -1.14, 47.52, 0.46, 4.1, 1.13, 0x423c37);
    }
    for (let x = 226; x < 297; x += 4) {
        box(x, -0.48, 47.68, 0.59, 7, 0.54, 0x605144);
        k.lamp(g, x, -0.21, 47.36, 0.32, 0.53, 0.18, 0xffce83);
    }
    for (const side of [42, 46]) {
        const on = side === 42;
        for (const stop of on ? [240, 280] : [410]) {
            for (const offset of [-12, 0, 12]) {
                const x = stop + offset,
                    z = on ? 41.84 : 46.15;
                const gate = k.group(x, -3, z);
                for (const s of sides) {
                    box(x + s * 1.04, -1.86, z, 0.088, 2.28, 0.14, iron);
                    k.pipe(g, x + s * 1.04, -0.7, z, 0.14, 0.09, gold);
                }
                for (let i = -4; i <= 4; i++) {
                    k.pipe(gate, i * 0.219, 0.57, 0, 0.039, 1.13, green);
                }
                for (const y of [0.09, 1.12]) {
                    k.solid(gate, 0, y, 0, 2, 0.075, 0.08, brass);
                }
                k.actions.push(() => {
                    const s = rail.state;
                    gate.position.y = -3 - (s.x === stop ? s.doors * 1.32 : 0);
                });
            }
        }
        for (const y of [-2.92, -1.85, -0.72]) {
            const z = on ? 41.84 : 46.15;
            let start = on ? 225 : 392;
            for (const end of on ? [227, 239, 251, 267, 279, 291, 297] : [397, 409, 421, 428]) {
                box((start + end) / 2, y, z, end - start, 0.067, 0.09, y === -1.85 ? brass : iron);
                for (let x = start; x < end && y === -0.72; x += 2) {
                    box(x, -1.86, z, 0.045, 2.28, 0.06, green);
                }
                start = end + 2;
            }
        }
    }
    for (let i = 0; i < 18; i++) {
        const x = 227 + i * 4;
        for (const y of [-1.84, -0.92, 0.02]) {
            box(x, y, 47.74, 3.76, 0.858, 0.058, (i + Math.round(y)) % 2 ? 0x513f34 : 0x47382f);
        }
    }
    box(261, -2.997, 41.49, 72, 0.007, 0.08, cream);
    box(261, -3.4, 41.97, 72, 0.64, 0.12, chocolate);
}

function train(k, rail, person, lesson) {
    const train = k.group(240, -3, 44);
    // The train and every hinged or rotating part retain carriage-local transforms.
    const box = (...args) => k.solid(train, ...args);
    const wheels = [];
    for (const c of [-12, 0, 12]) {
        box(c, -0.16, 0, 11.86, 0.28, 3.97, chocolate);
        box(c, 0.001, 0, 11.88, 0.009, 1.19, c ? green : red);
        for (const side of sides) {
            box(c, 0.007, side * 0.54, 11.88, 0.007, 0.033, brass);
            for (let i = 0; i < 11; i++) {
                box(c, 0.002, side * (0.68 + i * 0.12), 11.87, 0.011, 0.115, i % 2 ? 0x94562e : 0x7b4427);
            }
            for (const dz of [-1.31, 1.31]) {
                box(c + side * 5.91, 1.41, dz, 0.13, 2.82, 1.31, teak);
                box(c + side * 5.83, 1.4, dz, 0.06, 2.41, 1.11, chocolate);
                box(c + side * 5.77, 1.39, dz, 0.08, 2.29, 0.99, 0x7c361e);
            }
            box(c + side * 5.91, 2.54, 0, 0.13, 0.65, 1.32, chocolate);
            const axle = c + side * 3.68;
            box(axle, -0.44, 0, 3.15, 0.37, 2.33, dark);
            for (const dx of [-0.9, 0.9]) {
                const wheel = k.group(axle + dx, -0.43, 0, 0, train);
                wheels.push(wheel);
                k.pipe(wheel, 0, 0, 0, 0.16, 2.95, dark, 'z');
                for (const s of sides) {
                    k.pipe(wheel, 0, 0, s * 1.08, 0.68, 0.19, 0x99958d, 'z');
                    k.pipe(wheel, 0, 0, s * 1.19, 0.58, 0.07, dark, 'z');
                    for (let i = 0; i < 5; i++) {
                        k.solid(wheel, 0, 0, s * 1.23, 0.047, 0.56, 0.044, iron, false, 0, i * 0.628);
                    }
                    k.pipe(wheel, 0, 0, s * 1.32, 0.21, 0.25, 0x514b41, 'z');
                    box(axle + dx, -0.38, s * 1.45, 0.34, 0.32, 0.15, iron);
                }
            }
            for (let n = 0; n < 5; n++) {
                box(axle, -0.52 + n * 0.046, side * 1.39, 1.1 + n * 0.18, 0.032, 0.12, 0x695749);
            }
            for (let i = 0; i < 5; i++) {
                const a = i * 0.134;
                box(
                    c,
                    2.28 + 0.77 * Math.cos(a),
                    side * 3.59 * Math.sin(a),
                    11.94,
                    0.137,
                    0.52,
                    iron,
                    false,
                    a * 0.23
                );
            }
            box(c, 2.8, 0, 11.93, 0.086, 3.85, cream);
            for (const h of [0.1, 2.28, 2.67]) {
                box(c, h, side * 1.96, 11.95, h === 0.1 ? 0.069 : 0.129, 0.12, chocolate);
                box(c, h + 0.025, side * 2.025, 11.95, 0.02, 0.017, gold);
            }
            for (const d of sides) {
                const center = c + d * 3.47;
                const pane = new THREE.Mesh(
                    k.own(new THREE.PlaneGeometry(4.86, 1.17)),
                    k.own(
                        new THREE.MeshPhongMaterial({
                            color: 0xa7c8c0,
                            opacity: 0.065,
                            transparent: true,
                            depthWrite: false,
                            side: THREE.DoubleSide,
                            shininess: 74
                        })
                    )
                );
                pane.position.set(center, 1.51, side * 1.946);
                train.add(pane);
                box(center, 0.46, side * 1.91, 4.91, 0.9, 0.14, teak);
                box(center, 2.47, side * 1.91, 4.91, 0.78, 0.14, teak);
                for (let i = 0; i < 4; i++) {
                    const x = c + d * (1.62 + i * 1.215);
                    box(x, 0.46, side * 1.993, 1.14, 0.72, 0.05, chocolate);
                    box(x, 0.46, side * 2.026, 1.045, 0.628, 0.044, i % 2 ? 0xa74d28 : 0x963d1b);
                    for (const y of [0.15, 0.77]) {
                        box(x, y, side * 2.05, 1.025, 0.016, 0.024, gold);
                    }
                    box(x, 0.46, side * 1.825, 1.13, 0.57, 0.055, 0x79351c);
                    box(x + d * 0.57, 1.51, side * 1.93, 0.121, 1.24, 0.14, chocolate);
                    box(x + d * 0.57, 1.48, side * 1.833, 0.044, 1.01, 0.026, 0x48231b);
                    for (let j = 0; j < 5; j++) {
                        box(x + d * 0.57, 1.67 - j * 0.144, side * 1.812, 0.018, 0.017, 0.012, gold);
                    }
                    box(x, 0.94, side * 1.875, 1.24, 0.081, 0.29, brass);
                    box(x, 2.08, side * 1.9, 1.24, 0.065, 0.22, brass);
                    if (!i) {
                        const yaw = side < 0 ? PI : 0;
                        if (d === side) {
                            box(x, 1.62, side * 2.022, 0.64, 0.64, 0.07, brass);
                            box(x, 1.62, side * 1.964, 0.64, 0.64, 0.064, teak);
                            k.panel(
                                train,
                                x,
                                1.62,
                                side * 2.061,
                                0.58,
                                0.58,
                                yaw,
                                [String(c / 12 + 2)],
                                '#ffedc6',
                                '#1b2a31'
                            );
                        } else {
                            k.panel(
                                train,
                                x,
                                0.46,
                                side * 2.058,
                                0.36,
                                0.42,
                                yaw,
                                [],
                                '#193734',
                                '#efc15d',
                                (ctx, w, h) => {
                                    ctx.fillStyle = '#eabd61';
                                    ctx.beginPath();
                                    ctx.moveTo(0.13 * w, 0.16 * h);
                                    ctx.lineTo(0.87 * w, 0.16 * h);
                                    ctx.quadraticCurveTo(0.94 * w, 0.74 * h, 0.5 * w, 0.87 * h);
                                    ctx.quadraticCurveTo(0.06 * w, 0.74 * h, 0.13 * w, 0.16 * h);
                                    ctx.fill();
                                    ctx.fillStyle = '#65331e';
                                    ctx.font = 'bold 216px Georgia';
                                    ctx.fillText('L', w * 0.5, h * 0.46);
                                }
                            );
                        }
                    }
                }
                for (let n = 0; n < 6; n++) {
                    k.pipe(train, center, 2.15, side * (1.29 + n * 0.1), 0.025, 4.58, gold, 'x');
                }
                for (let n = -2; n <= 2; n++) {
                    k.pipe(train, center + n * 1.07, 2.16, side * 1.55, 0.042, 0.63, brass, 'z');
                    k.pipe(train, center + n * 1.07, 2.37, side * 1.27, 0.038, 0.46, gold);
                }
                const leaf = k.group(c + d * 0.5, 0, side * 1.937, 0, train);
                const glazing = pane.clone();
                glazing.scale.set(0.179, 1, 1);
                glazing.position.set(0, 1.5, 0);
                leaf.add(glazing);
                k.solid(leaf, 0, 0.41, 0, 1, 0.82, 0.105, teak);
                k.solid(leaf, 0, 2.22, 0, 1, 0.27, 0.1, teak);
                for (const edge of sides) {
                    k.solid(leaf, edge * 0.46, 1.49, 0, 0.08, 1.52, 0.11, chocolate);
                    k.solid(leaf, 0, 0.42, edge * 0.06, 0.78, 0.56, 0.03, chocolate);
                    k.solid(leaf, 0, 0.42, edge * 0.08, 0.7, 0.48, 0.02, 0xa64e2c);
                    k.pipe(leaf, -d * 0.35, 1.1, edge * 0.12, 0.04, 0.51, gold);
                }
                k.actions.push(() => {
                    const s = rail.state;
                    const open = side > 0 ? Number(s.phase === 'parked') : s.phase === 'parked' ? 0 : s.doors;
                    leaf.position.x = c + d * (0.5 + open * 0.995);
                    leaf.position.z = side * (1.937 + open * 0.155);
                });
            }
            box(c, 0.026, side * 1.91, 2, 0.034, 0.18, brass);
            for (let j = 0; j < 14; j++) {
                box(c - 0.83 + j * 0.131, 0.044, side * 1.92, 0.065, 0.015, 0.135, 0x745239);
            }
        }
        for (const offset of [-4, -2, 0, 2, 4]) {
            k.pipe(train, c + offset, 2.71, 0, 0.52, 0.12, brass);
            k.lamp(train, c + offset, 2.626, 0, 0.32, 0.09, 0.33, 0xffeda6);
        }
    }
    for (const x of [-18, 18]) {
        box(x, 1.31, 0, 0.15, 2.7, 1.6, green);
        for (const dz of [-1.29, 1.29]) {
            k.pipe(train, x * 1.012, -0.21, dz, 0.32, 0.42, dark, 'x');
        }
    }
    // Bookcases sit above the reading benches, clear of the gangway.
    for (const center of [-15, -9]) {
        for (const y of [1.41, 1.84]) {
            box(center, y, -1.71, 3.5, 0.053, 0.26, chocolate);
            for (let i = 0; i < 23; i++) {
                const x = center - 1.56 + 0.14 * i,
                    h = 0.26 + 0.07 * Math.sin(i * 3.37);
                box(x, y + h / 2 + 0.03, -1.69, 0.128, h, 0.21, [green, red, teak, iron][i % 4]);
                box(x, y + 0.1, -1.57, 0.123, 0.023, 0.029, brass);
            }
        }
    }
    const mail = k.group(6, 0, 0, 0, train);
    k.solid(mail, 0, 1.19, 0, 0.15, 2.38, 1.4, green);
    k.pipe(mail, 0, 1, 0.44, 0.06, 0.41, gold, 'x');
    for (const s of sides) {
        for (let i = 0; i < 36; i++) {
            const x = 13.64 + (i % 6) * 0.72;
            box(x, 0.17 + Math.floor(i / 6) * 0.29, s * 1.37, 0.714, 0.265, 1.04, i % 3 ? 0xbb8852 : 0x936139);
            box(x, 0.17 + Math.floor(i / 6) * 0.29, s * 1.37, 0.055, 0.275, 1.06, cream);
        }
        for (const x of [-15, -9, 3]) {
            box(x, 0.76, 1.29 * s, 1.06, 0.094, 1.07, teak);
            k.pipe(train, x, 0.37, 1.29 * s, 0.12, 0.74, brass);
            for (const side of sides) {
                box(x + side * 1.21, 0.39, 1.29 * s, 0.84, 0.32, 1, x > 0 ? red : green);
                box(x + side * 1.61, 0.65, 1.29 * s, 0.16, 1.14, 1, x > 0 ? red : green);
            }
            for (let j = 0; j < 5; j++) {
                box(
                    x,
                    0.84 + j * 0.057,
                    s * 1.22,
                    0.41,
                    0.054,
                    0.34,
                    [red, green, cream][j % 3],
                    false,
                    0,
                    0,
                    0.23 * j
                );
            }
        }
    }
    for (let i = 0; i < 14; i++) {
        box(
            16.8,
            0.13 + i * 0.16,
            0,
            1.83,
            0.15,
            1.78,
            [0xc49158, 0xc4ae8b, 0xd0b18c][i % 3],
            false,
            0,
            0,
            0.08 * Math.sin(i)
        );
    }
    const master = person(train, 'euclid', -4.76, 0, 1.24, PI, true);
    person(train, 'warden', 7.76, 0, -1.1, PI / 3, true);
    person(train, 'finch', -13.1, 0, -1.26, PI / 2);
    box(-2.58, 0.72, 1.61, 1.71, 0.13, 0.48, teak);
    for (const x of [-3.31, -1.83]) {
        box(x, 0.35, 1.61, 0.12, 0.7, 0.47, chocolate);
    }
    k.board(train, -1.92, 0.91, 1.31, 0.48, 0.16, PI, ['Your seat'], undefined, '#855d26');
    box(-4.67, 1.53, 1.73, 2.38, 1.44, 0.058, chocolate);
    k.panel(train, -4.67, 1.53, 1.69, 2.31, 1.37, PI, [], '#16392d', '#dae1b8', (ctx, w, h) => {
        ctx.lineWidth = 4;
        ctx.strokeRect(w * 0.35, h * 0.29, w * 0.3, h * 0.39);
        for (const s of sides) {
            ctx.strokeRect(w * (s < 0 ? 0.15 : 0.68), h * 0.13, w * 0.17, h * 0.7);
            ctx.strokeRect(w * (s < 0 ? 0.18 : 0.72), h * 0.21, w * 0.086, h * 0.47);
        }
        ctx.font = 'italic 48px Georgia';
        ctx.fillText('First Court', w * 0.5, h * 0.47);
        ctx.setLineDash([13, 10]);
        ctx.beginPath();
        ctx.moveTo(w * 0.09, h * 0.68);
        ctx.bezierCurveTo(w * 0.29, h * 1.26, w * 0.67, h * 0.84, w * 0.91, h * 0.39);
        ctx.stroke();
    });
    lesson('geography', new THREE.Vector3(237.2, -3, 45.02), master, RAILWAY_LINES.geography);
    const queue = ['rowan', 'perry', 'ellis'].map((name, i) => person(train, name, 0.07, 0, -2.38 - i * 1.37, 0));
    k.actions.push(() => {
        const s = rail.state;
        train.position.x = s.x;
        for (const wheel of wheels) {
            wheel.rotation.z = -s.travel / 0.34;
        }
        mail.position.z = s.mail ? 1.38 : 0;
        const arm = master.model.getObjectByName('ArmR');
        master.root.rotation.y = s.admitted ? PI - 0.55 : 0.35;
        arm.rotation.x = s.admitted ? -0.46 + 0.22 * Math.sin(s.time * 3) : -1.93 + 0.18 * Math.sin(s.time * 4);
        queue.forEach((actor, i) => {
            const waiting = s.phase === 'waiting' || s.phase === 'prior';
            const u = waiting
                ? Math.max(0, Math.min(1, ((s.phase === 'prior' ? s.elapsed : 0) * 2.61 - i * 1.37) / 3.62))
                : s.phase === 'first' && !i
                  ? Math.min(1, s.elapsed * 0.48)
                  : 1;
            const turn = Math.max(0, (u - 0.72) / 0.28);
            actor.root.visible = waiting || s.phase !== 'returning' || s.elapsed > 2;
            actor.root.position.set(
                0.08 + turn * (i === 1 ? -4.6 : i === 2 ? 2.17 : 1.15),
                0,
                -2.38 - i * 1.37 + u * (3.62 + i * 1.37) - turn * (i === 2 || i === 1 ? 2.47 : 0)
            );
            actor.walk = u > 0 && u < 1 ? 1.72 : 0;
            actor.root.rotation.y = (turn * PI) / 2;
        });
    });
}

function junction(k, rail, person) {
    const g = k.root;
    const box = (...a) => k.solid(g, ...a);
    for (const side of sides) {
        const z = (d) => 44 + side * d;
        const yaw = side > 0 ? PI : 0;
        const y = -3;
        k.board(g, 410, -1.47, z(13.03), 2.59, 0.37, yaw, ['Great Hall']);
        box(410, -1.53, z(13.22), 3.88, 0.61, 0.24, chocolate);
        for (const x of [408.63, 411.37]) {
            box(x, -3.4, z(13.12), 0.24, 3.2, 0.22, teak);
        }
        for (const x of [396, 401, 406, 416, 421, 426]) {
            box(x, 0.14, z(5.84), 0.28, 6.28, 0.35, green);
            k.pipe(g, x, 2.97, z(4), 0.04, 1.3, brass);
            k.lamp(g, x, 2.26, z(4), 0.48, 0.39, 0.48, 0xffdfa5);
        }
        for (const x of [408, 412]) {
            for (let i = 0; i <= 5; i++) {
                box(x, -1.45, z(6 + i * 1.54), 0.18, 7, 0.11, iron);
            }
            box(x, -2.99, z(9), 0.09, 0.07, 6.44, brass, false, side * 0.36);
        }
        for (const d of [2.46, 5.9]) {
            box(416.5, 0.14, z(d), 8.29, 0.09, 0.12, teak, false, 0, 0.53);
            for (let i = 0; i <= 7; i++) {
                k.pipe(g, 413 + i * 1.02, -2.54 + i * 0.6, z(d), 0.078, 1.11, iron);
            }
        }
        if (side > 0) {
            for (const x of [409, 411]) {
                for (let j = 0; j < 4; j++) {
                    box(x, -4.54, z(12.34 + j * 0.12), 0.55, 0.069, 0.09, teak);
                }
                for (const s of sides) {
                    box(x + s * 0.21, -4.79, z(12.5), 0.047, 0.45, 0.35, green);
                }
            }
            person(g, 'warden', 412.16, y, 49, PI * 1.4, true);
        } else {
            box(409, -4.31, z(12.09), 1.15, 0.33, 0.85, green);
            for (const dir of sides) {
                k.pipe(g, 409 + dir * 0.55, -4.64, z(12.09), 0.69, 0.1, iron, 'x');
                plant(k, g, 409 + dir * 0.24, -4.14, z(12.09), 0.47);
            }
            for (let i = 0; i < 14; i++) {
                box(
                    410 + ((i % 2) - 0.5) * 0.35,
                    i < 12 ? -3.067 - i / 6 : -4.98,
                    z(6.21 + i * 0.45),
                    0.146,
                    0.025,
                    0.24,
                    0x4f3929,
                    false,
                    0,
                    0,
                    0.17
                );
            }
        }
        for (const x of [393, 397, 401, 405, 408, 412, 416, 420, 424, 428]) {
            box(x, 1, z(6), 0.095, 6.7, 0.105, green);
        }
        box(404, 4.75, z(4), 24, 0.18, 4.4, 0x26403d);
        box(410, 1.97, z(10), 4.44, 0.25, 8.22, green);
        for (const x of [408, 412]) {
            box(x, -4.56, z(10), 0.26, 1.06, 8, 0x785036);
            box(x, 1.52, z(10), 0.27, 0.76, 8, green);
        }
        // A light well below the windows on the landings, enclosed on all sides.
        box(410, -5.38, z(10), 36, 0.32, 8, 0x605549);
        box(410, -1.68, z(14.43), side > 0 ? 8 : 36, 7.65, 0.49, 0x6a4938);
        for (const x of [392, 428]) {
            box(x, -1.68, z(10), 0.49, 7.65, 8, 0x5a473d);
        }
        for (let j = 0; j < 6; j++) {
            box(410, 1.79, z(6 + j * 1.52), 4, 0.17, 0.16, brass);
        }
        for (const dir of sides) {
            box(410 + dir * 1.59, -3.26, z(13.29), 0.81, 3.33, 0.33, green);
            for (let i = 0; i < 4; i++) {
                if (side < 0 || !i) {
                    box(410 + dir * (2.6 + i * 3.1), -1.36, z(14.1), 0.49, 7.15, 0.33, teak);
                }
            }
        }
        for (const off of [-1, 1]) {
            box(410 + off * 2, -1.6, z(8.7), 0.16, 0.06, 5.5, green);
        }
    }
    for (let i = 0; i <= 8; i++) {
        box(423.79, 2.8, 38 + i * 1.5, 0.11, 3.3, 0.11, green);
        box(422, 4.31, 38 + i * 1.5, 3.86, 0.16, 0.11, green);
    }
    for (const y of [1.3, 2.16, 3.78]) {
        box(423.72, y, 44, 0.13, 0.09, 12, brass);
        box(420.11, y, 44, 0.13, 0.09, 4.8, brass);
    }
    const pupil = person(g, 'perry', 421.33, 1.2, 48.5, PI);
    const seed = k.group(0.12, 1, 0.39, 0, pupil.root);
    k.pipe(seed, 0, 0, 0, 0.24, 0.24, red);
    plant(k, seed, 0, 0.12, 0, 0.32);
    k.actions.push(() => {
        const s = rail.state;
        const u = Math.min(10, Math.max(0, (s.time - 3) * 1.49));
        pupil.root.visible = s.phase === 'parked';
        pupil.root.position.z = 48.98 - u;
        pupil.walk = u > 0 && u < 10 ? 1.49 : 0;
        pupil.model.getObjectByName('ArmR').rotation.x = -1.05;
    });
}

// A shared cutaway for the two passes, with the same oak screens and damaged
// oil portrait in both walkable versions beyond the junction.
function greatHall(k, x, y, z, section) {
    const g = k.group(x, y, z);
    const box = (...a) => k.solid(g, ...a);
    if (section) {
        box(0, -0.16, 10.87, 24, 0.31, 21.9, 0x815132);
        box(0, 6, 21.94, 24, 12, 0.22, 0x927054);
        box(0, 12, 11, 24, 0.25, 22, 0x35201a);
        for (const s of sides) {
            box(s * 12, 6, 11, 0.23, 12, 22, 0x60442f);
        }
    }
    // Echo the checker pavement, crimson hangings and paired curtains of
    // the original refectory. The centre bay stays clear in both Halls.
    for (let i = 0; i < 18; i++) {
        for (let j = 0; j < 16; j++) {
            const tile = (i + j) % 2 ? 0x998879 : 0x514740;
            box((i - 8.5) * 1.31, 0.004, 0.95 + j * 1.31, 1.295, 0.009, 1.295, tile);
        }
    }
    for (const side of sides) {
        const x = side * 8.14;
        k.lamp(g, x, 7.6, 21.38, 2.45, 3.84, 0.06, 0xd4dfe1);
        box(x, 7.6, 21.27, 0.075, 3.84, 0.09, iron);
        box(x, 7.6, 21.27, 2.45, 0.088, 0.09, iron);
        box(x, 9.48, 21.17, 2.96, 0.41, 0.28, red);
        for (const dir of sides) {
            for (let j = 0; j < 4; j++) {
                const post = x + dir * (0.76 + j * 0.14);
                box(post, 8.44, 21.05, 0.19, 2.12, 0.13, j % 2 ? 0x782122 : 0x962922, false, 0, dir * 0.24);
                box(post, 6.56, 21.05, 0.19, 1.88, 0.13, j % 2 ? 0x782122 : 0x962922, false, 0, -dir * 0.24);
            }
            box(x + dir * 1.19, 7.48, 20.94, 0.65, 0.16, 0.13, gold);
        }
        box(side * 2.42, 7.53, 21.1, 1.25, 3.7, 0.06, red);
        box(side * 2.42, 5.74, 21.02, 1.25, 0.06, 0.04, gold);
        box(side * 2.42, 7.53, 21.02, 0.45, 0.45, 0.055, gold, false, 0, PI / 4);
    }
    const tick = k.clock(g, 0, 7.67, 21.28, PI, 2.98);
    const previous = k.tick;
    k.tick = (minutes) => {
        previous?.(minutes);
        tick(minutes);
    };
    for (const side of sides) {
        for (const h of [1.2, 5.63, 10.42]) {
            box(side * 11.83, h, 11, 0.26, 0.22, 22, teak);
        }
        for (const offset of [1.8, 4.3, 6.8, 9.3, 11.8]) {
            box(offset * side, 5.39, 21.7, 0.22, 10.8, 0.42, 0x503023);
            for (const h of [2.8, 4.8, 9]) {
                box((offset - 1.25) * side, h, 21.79, 2.5, 0.12, 0.16, 0x513325);
            }
        }
        box(side * 10.22, 5.64, 11, 3.6, 0.28, 22, chocolate);
        box(side * 8.42, 6.71, 11, 0.15, 0.15, 22, brass);
        for (let i = 0; i < 55; i++) {
            box(side * 8.42, 6.23, 0.3 + i * 0.4, 0.077, 0.93, 0.073, teak);
        }
        for (let i = 0; i < 6; i++) {
            const a = 1 + i * 3.81;
            box(side * 10.68, 5.46, a, 0.31, 10.94, 0.42, 0x533325);
            box(side * 8.28, 9.14, a, 0.35, 6.52, 0.36, 0x5a3222, false, 0, side * 0.825);
            box(0, 11.04, a, 23, 0.51, 0.31, chocolate);
            if (i % 2) {
                box(side * 8.23, 4.25, a, 0.078, 3.13, 1.57, i === 3 ? green : red);
                for (const edge of sides) {
                    box(side * 8.15, 4.25, a + edge * 0.72, 0.06, 3.13, 0.054, gold);
                }
            }
        }
        const tx = side * 5;
        box(tx, 0.918, 11, 2.09, 0.19, 14, 0x92522b);
        box(tx, 1.02, 11, 0.65, 0.022, 13.8, red);
        for (const d of sides) {
            box(tx + d * 1.41, 0.49, 11, 0.45, 0.13, 14, teak);
            for (let i = 0; i < 12; i++) {
                const a = 5 + i * 1.12;
                k.pipe(g, tx + d * 0.68, 1.039, a, 0.45, 0.047, cream);
                k.pipe(g, tx + d * 0.39, 1.15, a + 0.3, 0.135, 0.27, gold);
                if (!(i % 3)) {
                    box(tx + d * 0.84, 0.43, a, 0.14, 0.87, 0.17, chocolate);
                    box(tx + d * 1.42, 0.24, a, 0.11, 0.48, 0.11, chocolate);
                }
            }
        }
    }
    for (const a of [6.5, 14]) {
        k.pipe(g, 0, 9, a, 0.055, 5.54, brass);
        for (let i = 0; i < 12; i++) {
            const t = (i * PI) / 6,
                px = Math.cos(t) * 1.48,
                pz = Math.sin(t) * 1.48;
            box(px, 6.2, a + pz, 0.14, 0.21, 0.82, brass, false, 0, 0, -t);
            box(px / 2, 6.2, a + pz / 2, 1.48, 0.051, 0.05, brass, false, 0, 0, -t);
            box(px, 6.59, a + pz, 0.113, 0.58, 0.113, 0xfff0bc);
            k.lamp(g, px, 6.94, a + pz, 0.079, 0.156, 0.079, 0xffcb61);
        }
    }
    box(5.13, 2.12, 21.2, 5.18, 4.23, 1.23, 0x967559);
    box(5.13, 1.56, 20.56, 3.95, 3.14, 0.16, 0x2d201a);
    for (let j = 0; j < 15; j++) {
        const t = (j + 0.5) * PI / 15;
        box(5.13 + 1.94 * Math.cos(t), 1.4 + 1.56 * Math.sin(t), 20.41,
            0.41, 0.33, 0.21, 0xe2c491, false, 0, t + PI / 2);
    }
    for (const side of sides) {
        box(5.13 + side * 1.94, 0.7, 20.41, 0.33, 1.4, 0.24, 0xe2c491);
    }
    k.lamp(g, 5.13, 0.29, 20.35, 2.87, 0.42, 0.12, 0xff9625);
    box(5.13, 4.12, 20.87, 5.66, 0.27, 1.23, 0xd0ad78);
    for (let i = 0; i < 13; i++) {
        box(
            3.64 + i * 0.248,
            0.4,
            20.35,
            0.32,
            0.5 + 0.51 * Math.cos(i * 6.8),
            0.22,
            i % 2 ? 0xd0581b : 0xffaf42,
            false,
            0,
            i * 0.19
        );
    }
    box(-5.44, 4.16, 21.48, 3.92, 5.68, 0.44, brass);
    k.panel(g, -5.44, 4.16, 21.22, 3.65, 5.43, PI, [], '#382720', '#bf8647', (ctx, w, h) => {
        ctx.scale(w / 300, h / 440);
        const oval = (x, y, a, b, color) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(x, y, a, b, 0, 0, 2 * PI);
            ctx.fill();
        };
        oval(152, 237, 138, 192, '#745038');
        oval(148, 341, 113, 123, '#231920');
        oval(144, 171, 72, 99, '#baa998');
        oval(154, 176, 50, 78, '#b06f47');
        oval(143, 163, 38, 60, '#deac7f');
        oval(132, 162, 5, 4, '#251c19');
        oval(164, 162, 5, 4, '#251c19');
        oval(147, 198, 13, 3, '#794028');
        oval(143, 271, 29, 48, '#d8ceaa');
        ctx.fillStyle = '#20191b';
        ctx.fillRect(43, 84, 207, 22);
        ctx.fillRect(84, 50, 121, 49);
        ctx.strokeStyle = '#160d0b';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(234, 97);
        ctx.lineTo(174, 214);
        ctx.lineTo(202, 197);
        ctx.lineTo(121, 334);
        ctx.stroke();
    });
    if (!section) {
        k.board(g, 0, 3.56, 1.21, 2.57, 0.45, 0, ['Station']);
        for (const s of sides) {
            box(1.32 * s, 1.64, 1.14, 0.22, 3.28, 0.28, teak);
        }
    }
}
