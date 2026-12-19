const PI = Math.PI,
    green = 0x20443f,
    copper = 0xb9753d,
    gold = 0xf6be5c;

export function plant(k, g, x, y, z, r) {
    for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        k.solid(
            g,
            x + Math.sin(a) * r * 0.3,
            y + r * 0.41,
            z + Math.cos(a) * r * 0.3,
            0.21 * r,
            r,
            0.07 * r,
            [0x367144, 0x7ba23e, 0x558130][i % 3],
            false,
            0.67,
            i * 0.4,
            a
        );
    }
}

export function silhouette(k, x, y, z) {
    const g = k.group(x, y, z);
    k.solid(g, 0, -4, -12, 59, 12, 20, 0x567736);
    k.solid(g, 0, -4, -22, 55, 10, 0.68, 0x74513b);
    for (let j = -8; j <= 8; j++) {
        k.solid(g, j * 3, -2, -22.4, 0.48, 8.22, 0.42, 0x846144);
    }
    for (const s of [-1, 1]) {
        k.solid(g, s * 20, 3, -13, 6, 6, 23, 0x956e48);
    }
    for (let j = -9; j <= 9; j++) {
        k.solid(g, j * 3, -3.9, -23, 2.98, 11.34, 0.54, j % 2 ? 0x93634a : 0xb47b4c);
        k.solid(g, j * 3, 1.89, -23, 3.01, 0.23, 0.76, 0xd19c6c);
    }
    k.solid(g, 0, 6, 0, 33, 9, 12, 0xa3dfc0);
    for (let i = 0; i < 28; i++) {
        const a = ((i + 0.5) * PI) / 28;
        k.solid(
            g,
            16.5 * Math.cos(a),
            10.5 + 9 * Math.sin(a),
            0,
            1.95,
            0.34,
            12,
            0xbad9c7,
            false,
            0,
            -Math.atan2(9 * Math.cos(a), 16.5 * Math.sin(a))
        );
        k.solid(
            g,
            16.5 * Math.cos(a),
            10.5 + 9 * Math.sin(a),
            -6,
            1.97,
            0.21,
            0.41,
            green,
            false,
            0,
            -Math.atan2(9 * Math.cos(a), 16.5 * Math.sin(a))
        );
    }
    for (let i = -16; i <= 16; i++) {
        const h = 8.5 + 9 * Math.sqrt(1 - (i / 16.5) ** 2);
        k.solid(g, i, 2 + h / 2, -6.04, 0.083, h, 0.13, green);
        if (i % 2) {
            plant(k, g, i, 2, -7, 2.4);
        }
    }
    for (const h of [3, 6, 10, 12, 15, 18]) {
        k.solid(g, 0, h, -6.05, h > 10 ? 33 * Math.sqrt(1 - ((h - 10) / 9) ** 2) : 33, 0.16, 0.22, green);
    }
}

export function conservatory(k, rail, person, lesson) {
    const g = k.root;
    const teacher = person(g, 'marsh', 552.9, 0, 73.54, PI, true);
    lesson('botany', new THREE.Vector3(550, 0, 71), teacher, RAILWAY_LINES.botany);
    k.board(g, 550.83, 0.94, 71.73, 0.56, 0.16, PI, ['Your seat'], undefined, '#815327');
    k.board(g, 550, 2.19, 74.31, 4.94, 1.6, PI, ['For Monday,', 'grow a tree.']);
    for (const x of [546, 554]) {
        for (const z of [70, 72]) {
            person(g, x === 546 ? 'perry' : 'rowan', x, 0, z, x === 546 ? PI / 2 : -PI / 2);
        }
    }
    for (const z of [49, 61]) {
        const span = k.group(550, 0, z);
        for (let i = 0; i < 24; i++) {
            k.solid(span, 0, -0.065, (i - 11.5) / 3, 2.3, 0.13, 0.326, i % 2 ? 0x92542a : 0xa66433);
        }
        for (const x of [-1.08, 1.08]) {
            k.solid(span, x, -0.07, 0, 0.086, 0.16, 8, copper);
        }
        k.pipe(g, 550, -1.12, z, 0.82, 1.94, green);
        k.pipe(g, 550, -0.29, z, 1.31, 0.19, copper);
        k.actions.push(() => {
            span.rotation.y = rail.state.angle - (z === 61 ? PI / 2 : 0);
            span.scale.z = rail.extension;
        });
    }
    for (const z of [50, 59]) {
        const cart = k.group(541, -0.1, z);
        k.solid(cart, 0, -0.127, 0, 3.9, 0.18, 5.6, green);
        for (let i = 0; i < 16; i++) {
            k.solid(cart, 0, -0.04, (i - 7.5) * 0.35, 3.9, 0.08, 0.342, 0xbd7f42);
        }
        for (const s of [-1, 1]) {
            for (const d of [-1, 1]) {
                k.pipe(cart, 1.8 * s, -0.51, 2.02 * d, 0.69, 0.25, copper, 'x');
            }
            k.pipe(cart, s * 1.65, 0.21, 0, 0.48, 0.42, 0xba5326);
            plant(k, cart, s * 1.65, 0.42, 0, 0.81);
        }
        k.actions.push(() => {
            cart.position.x = rail.truckX(z);
        });
    }
    garden(k, rail, person);
}

// Folded, arching leaf blades. Batch into one lit mesh per bed or moving crown.
function canopy(k, parent) {
    const vertices = [],
        shades = [];
    const triangle = (a, b, c, tint) => {
        vertices.push(...a, ...b, ...c);
        for (let i = 0; i < 3; i++) {
            shades.push(tint.r, tint.g, tint.b);
        }
    };
    function leaf(x, y, z, angle, length, rise, bend, width, color) {
        const dx = Math.sin(angle),
            dz = Math.cos(angle);
        const tint = new THREE.Color(color);
        const point = (t, s) => {
            const reach = length * t,
                w = width * s * Math.sin(PI * t) ** 0.64;
            return [
                x + dx * reach + dz * w,
                y + rise * t - bend * t * t - Math.abs(w) * 0.42,
                z + dz * reach - dx * w
            ];
        };
        for (let i = 0; i < 6; i++) {
            const a = i / 6,
                b = (i + 1) / 6;
            for (const s of [-1, 1]) {
                const shade = tint.clone().multiplyScalar((s === 1 ? 0.7 : 1) * (0.66 + b * 0.61));
                triangle(point(a, 0), point(b, 0), point(a, s), shade);
                triangle(point(b, 0), point(b, s), point(a, s), shade);
            }
        }
    }
    const finish = () => {
        const geo = k.own(new THREE.BufferGeometry());
        geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
        geo.computeVertexNormals();
        parent.add(
            new THREE.Mesh(
                geo,
                k.own(
                    new THREE.MeshPhongMaterial({
                        side: THREE.DoubleSide,
                        vertexColors: true,
                        specular: 0x425929,
                        shininess: 13
                    })
                )
            )
        );
    };
    return { leaf, finish };
}

function garden(k, rail, person) {
    const g = k.root;
    const box = (...a) => k.solid(g, ...a);
    const foliage = canopy(k, g);
    const glass = k.own(
        new THREE.MeshPhongMaterial({
            color: 0xc4f7ef,
            transparent: true,
            opacity: 0.26,
            specular: 0xffefac,
            shininess: 53,
            side: THREE.DoubleSide,
            depthWrite: false
        })
    );
    const arc = (a, z, r = 18) => [550 + r * Math.cos(a), 8 + r * 0.73 * Math.sin(a), z];
    const rib = (a, z, w, d, r, color) => {
        const p = arc(a, z, r);
        const angle = Math.atan2(0.73 * Math.cos(a), -Math.sin(a));
        box(...p, w, 0.145, d, color, false, 0, angle);
    };
    const shell = k.own(new THREE.BoxGeometry());
    for (let i = 0; i < 32; i++) {
        const a = ((i + 0.5) * PI) / 32,
            width = 1.77 * Math.hypot(Math.sin(a), 0.73 * Math.cos(a));
        const angle = Math.atan2(0.73 * Math.cos(a), -Math.sin(a));
        const p = arc(a, 56.5);
        for (let j = 0; j <= 10; j++) {
            const z = 32 + j * 4.9;
            rib(a, z, width + 0.06, 0.18, 18, green);
            if (!(j % 2)) {
                rib(a, z, width + 0.04, 0.14, 17, green);
                const v = arc(a, z, 17.5);
                box(...v, 0.087, 1.59, 0.096, green, false, 0, angle + (i % 2 ? -0.93 : 0.93));
            }
        }
        box(...arc((i * PI) / 32, 56.5), 0.088, 0.086, 49, green);
        // A real hole in the glazing above the pot.
        for (const [z, d] of i === 15 || i === 16
            ? [
                  [51.3, 38.6],
                  [78, 6]
              ]
            : [[56.5, 49]]) {
            const pane = new THREE.Mesh(shell, glass);
            pane.position.set(p[0], p[1], z);
            pane.scale.set(width, 0.022, d);
            pane.rotation.z = angle;
            g.add(pane);
        }
    }
    for (let i = 0; i <= 20; i++) {
        for (const s of [-1, 1]) {
            const x = 550 + 17.9 * s,
                z = 32 + i * 2.45;
            box(x, 4, z, 0.2, 8, 0.13, green);
            if (!(i % 4)) {
                k.pipe(g, x - s * 0.36, 4, z, 0.36, 8, green);
                for (const y of [1.3, 7.6]) {
                    k.pipe(g, x - s * 0.36, y, z, 0.59, 0.24, copper);
                }
            }
        }
        const h = 8 + 13.1 * Math.sqrt(1 - ((i - 10) / 10) ** 2);
        box(532 + i * 1.8, h / 2, 80.89, 0.093, h, 0.137, green);
    }
    for (const y of [1.5, 3.6, 5.7, 7.8, 9.9, 12, 14.1, 16.2, 18.3, 20.4]) {
        box(550, y, 80.83, 36 * Math.sqrt(1 - (Math.max(0, y - 8) / 13.14) ** 2), 0.11, 0.17, green);
        for (const x of [532, 568]) {
            if (y <= 8) {
                box(x, y, 56.5, 0.12, 0.12, 49, green);
            }
        }
    }
    for (const s of [-1, 1]) {
        for (let j = 0; j < 12; j++) {
            const x = 550 + s * (s === 1 && j < 4 ? 17.4 : 14.62 + Math.sin(2.27 * j) * 2.41);
            const z = 35 + j * 3.85;
            const h = 5.1 + Math.sin(j * 1.93 + s) * 2.37 + (j % 4);
            k.pipe(g, x, h / 2 - 0.52, z, 0.38, h + 1.27, 0x71462a);
            for (let i = 0; i < h * 3; i++) {
                k.pipe(g, x, i * 0.33, z, 0.44, 0.093, 0x8a693f);
            }
            for (let i = 0; i < 16; i++) {
                const a = i * 2.4 + j;
                const length = (s === 1 && j < 4 ? 1.5 : 2.28) + (i % 5) * 0.54;
                foliage.leaf(
                    x,
                    h,
                    z,
                    a,
                    length,
                    4.8 + (i % 4),
                    3 + (i % 5),
                    0.31 + (i % 3) * 0.11,
                    [0x398048, 0x708f2c, 0x186340, 0x73a348][i % 4]
                );
                for (let b = -3; b <= 3; b++) {
                    if (i % 5 === 0) {
                        foliage.leaf(x, h, z, a + b * 0.173, 2.69, 4.7, 1.43 + 0.13 * b * b, 0.24, 0x88ab46);
                    }
                }
            }
        }
        for (let i = 0; i < 108; i++) {
            const x = 550 + s * (s === 1 && i < 29 ? 15.72 : 12.55 + Math.cos(i * 8) * 3.56),
                z = 34 + i * 0.43;
            const y = z > 45 ? -0.82 : 0.56;
            for (let j = 0; j < 9; j++) {
                foliage.leaf(
                    x,
                    y,
                    z,
                    j * 2.41 + i,
                    1.4 + Math.sin(i + j) * 0.77,
                    2.86 + (j % 3) * 0.6,
                    2.67 - (j % 4) * 0.36,
                    0.24,
                    [0x1a6637, 0x3e7b33, 0x8aac33, 0x5b952e, 0x489659][j % 5]
                );
            }
            if (i % 3 === 0) {
                for (let j = 0; j < 5; j++) {
                    foliage.leaf(x, y + 1.58, z, j * 1.26, 0.38, 0.46, 0.28, 0.14, i % 2 ? 0xf9ad25 : 0xdb4824);
                }
            }
        }
        k.pipe(g, 550 + s * 13, 4.52, 56.5, 0.18, 49, copper, 'z');
    }
    foliage.finish();
    // A sunlit lattice across the floor, leaves and water.
    for (let j = 0; j < 18; j++) {
        const z = 32.35 + j * 0.73;
        for (let i = 0; i < 16; i++) {
            box(
                539 + i * 1.42 + j * 0.28,
                0.012,
                z,
                1.29,
                0.009,
                0.66,
                (i + j) % 3 === 0 ? 0x92784d : 0xa48f62,
                false,
                0,
                0,
                -0.03
            );
        }
    }
    const water = new THREE.Mesh(
        k.own(new THREE.PlaneGeometry(36, 36)),
        k.own(
            new THREE.MeshPhongMaterial({
                color: 0x245755,
                transparent: true,
                opacity: 0.79,
                shininess: 52,
                specular: 0xffe8a3,
                side: THREE.DoubleSide
            })
        )
    );
    water.rotation.x = -PI / 2;
    water.position.set(550, -1.48, 63);
    g.add(water);
    for (let j = 0; j < 248; j++) {
        const x = 550 + 16 * Math.sin(j * 1.03),
            z = 63 + 17 * Math.cos(j * 8);
        box(x, -1.453, z, 0.17 + (j % 6) * 0.16, 0.012, 0.05, 0x82cab0);
        if ((x > 557 || x < 538) && j % 2) {
            k.pipe(g, x, -1.43, z, 0.37 + (j % 3) * 0.21, 0.038, 0x639338);
        }
    }
    linkage(k, rail);
    finalLesson(k, rail, person);
}

function linkage(k, rail) {
    const g = k.root;
    for (const [x, y, z] of [
        [560.8, 3.15, 44],
        [551.55, 0, 55],
        [551.55, 0, 66]
    ]) {
        k.pipe(g, x, y + 0.54, z, 0.2, 1.08, green);
        k.pipe(g, x, y + 0.12, z, 0.51, 0.24, copper);
        k.pipe(g, x, y + 1.11, z, 0.32, 0.36, copper, 'z');
        if (z === 66) {
            k.pipe(g, x, y + 1.11, z - 0.19, 0.098, 0.072, green, 'z');
            k.pipe(g, x + 0.63, 0.11, z, 0.16, 1.02, copper, 'x');
            continue;
        }
        const wheel = k.group(x, y + 1.12, z - 0.25, z === 55 ? -PI / 2 : 0);
        if (y > 0) {
            wheel.add(
                new THREE.Mesh(
                    k.own(new THREE.TorusGeometry(0.72, 0.06, 9, 44)),
                    k.own(new THREE.MeshPhongMaterial({ color: 0xd27e37, specular: 0xffe8b6 }))
                )
            );
            for (let i = 0; i < 4; i++) {
                k.solid(wheel, 0, 0, 0, 0.069, 1.44, 0.064, gold, false, 0, (i * PI) / 4);
            }
        } else {
            k.solid(wheel, 0, 0.31, 0, 0.09, 0.77, 0.1, copper);
        }
        k.pipe(wheel, 0, 0.67, -0.1, 0.14, 0.34, 0xad3520, 'z');
        k.actions.push(() => {
            wheel.rotation.z = (rail.state.angle - PI / 4) * (y ? 6 : 1);
        });
    }
    // The chain runs through an exposed guide pulley and down to both journals.
    for (const [x, y, z, dx, dy, dz, n] of [
        [560.81, 3.9, 44, -0.085, -0.112, 0, 39],
        [557.5, -0.47, 44, -0.14, 0, 0.1, 50],
        [550, -0.47, 49, 0, 0, 0.146, 82]
    ]) {
        for (let i = 0; i < n; i++) {
            k.solid(
                g,
                x + dx * i,
                y + dy * i,
                z + dz * i,
                0.176,
                i % 2 ? 0.101 : 0.17,
                0.179,
                i % 2 ? gold : green,
                true,
                0,
                0,
                (i % 2) * 0.7
            );
        }
    }
    for (const x of [559.87, 561.89]) {
        k.pipe(g, x, 1.58, 44.73, 0.19, 3.16, green);
        k.pipe(g, x, 4.17, 41.47, 0.074, 6.98, copper, 'z');
        for (let i = 0; i < 5; i++) {
            k.pipe(g, x, 3.64, 38.1 + i * 1.7, 0.059, 1.06, green);
        }
    }
}

function finalLesson(k, rail, person) {
    const g = k.root;
    const tutor = k.classroom.teacher;
    const sprout = k.group(550, 1.09, 72.27);
    const leaves = canopy(k, sprout);
    for (let i = 0; i < 18; i++) {
        const h = 1.46 * i;
        k.pipe(sprout, 0, h + 0.73, 0, 0.47 - i * 0.022, 1.47, 0x69361e);
        if (i < 3) {
            continue;
        }
        for (const s of [-1, 1]) {
            const a = i * 2.396 + (s * PI) / 2;
            const r = i < 12 ? 1.66 : i < 15 ? 0.86 : 2.3;
            k.solid(
                sprout,
                r * 0.5 * Math.sin(a),
                h + 0.76,
                r * 0.5 * Math.cos(a),
                0.13,
                Math.hypot(1.52, r),
                0.13,
                0x784721,
                true,
                0,
                -Math.atan(r / 1.52),
                a - PI / 2
            );
            for (let j = 0; j < 15; j++) {
                leaves.leaf(
                    r * Math.sin(a),
                    h + 1.45,
                    r * Math.cos(a),
                    j * 2.4,
                    1.32,
                    0.9 + (j % 5) * 0.29,
                    1.29,
                    0.37,
                    [0x6ca43b, 0x418439, 0xa7be31][j % 3]
                );
            }
        }
    }
    leaves.finish();
    const pot = k.group(552.51, 1.21, 73.23);
    k.pipe(pot, 0, 0.143, 0, 0.34, 0.286, 0xa34321);
    k.pipe(pot, 0, 0.28, 0, 0.39, 0.078, 0xd37c3e);
    k.pipe(pot, 0, 0.32, 0, 0.31, 0.017, 0x39261b);
    const gardener = person(g, 'warden', 547.19, 0, 73, PI / 2, true);
    const bucket = k.group(546.7, 0, 72.2);
    k.pipe(bucket, 0, 0.26, 0, 0.54, 0.52, 0x789498);
    k.pipe(bucket, 0, 0.53, 0, 0.566, 0.04, 0xb3cac9);
    k.pipe(bucket, 0, 0.55, 0, 0.49, 0.02, 0x304349);
    const rain = k.group(548.47, 0, 72.2);
    for (let i = 0; i < 46; i++) {
        k.solid(rain, Math.sin(i) * 0.185, 0.61 + i * 0.36, Math.cos(i) * 0.18, 0.021, 0.17, 0.021, 0x8fcfef);
    }
    k.actions.push(() => {
        const s = rail.state;
        const t = s.lesson === 'botany' ? s.progress || 0 : 0;
        const reach = Math.min(1, t * 5),
            pour = Math.min(1, Math.max(0, t * 6 - 4));
        const pass = t > 0 ? Math.sin(Math.min(1, t * 2.5) * PI) : 0;
        tutor.root.position.x = 552.9 - 2.32 * pass;
        tutor.walk = t > 0 && t < 0.4 ? 1.12 : 0;
        tutor.model.getObjectByName('ArmR').rotation.x = -0.41 - 0.97 * pass;
        pot.position.set(
            552.51 - 2.51 * Math.sin((reach * PI) / 2),
            1.21 + 0.17 * Math.sin(reach * PI) - reach * 0.34,
            73.23 - reach * 0.96
        );
        const growth = Math.max(0.0001, Math.min(1, (t - 0.22) * 1.79));
        sprout.scale.setScalar(growth);
        rain.visible = t > 0.64;
        rain.position.y = -((s.time * 7) % 0.35);
        gardener.root.position.x = 546.36 + 1.44 * pour;
        gardener.model.getObjectByName('ArmR').rotation.x = -0.25 - 0.66 * Math.sin(PI * pour);
        gardener.walk = pour > 0 && pour < 1 ? 1 : 0;
        bucket.position.set(546.7 + 1.77 * pour, 0.44 * Math.sin(PI * pour), 72.2);
    });
}
