// Matched oak galleries appear at two physically distinct lift landings.
// The brick flues, windows and side bays differ outside the repeated arch.
const PI = Math.PI;
const iron = 0x263238, brass = 0xc69550, oak = 0x663817, copper = 0x944a25;

export function foundry(k) {
    const g = k.root;
    const box = (...a) => k.solid(g, ...a);
    const tube = (...a) => k.pipe(g, ...a);
    const sign = (...a) => k.board(g, ...a);
    // The school pennant flies towards the hoist on just one floor.
    function landing(parent, x, y, z, angle, reversed) {
        const frame = k.group(x, y, z, angle, parent);
        k.solid(frame, 0, 0, -.048, 2.68, .61, .09, oak);
        const plate = k.panel(frame, 0, 0, 0, 2.6, .54, 0, [], '#153d38', '#ffedbd', (ctx, w, h) => {
            ctx.font = 'bold 51px Georgia';
            ctx.fillText('GROUND', .61 * w, h * .52);
            ctx.translate(w * .184, h * .5);
            ctx.scale(reversed ? -1 : 1, 1);
            ctx.beginPath();
            ctx.moveTo(-36, -35);
            ctx.lineTo(36, -35);
            ctx.quadraticCurveTo(39, 20, 0, 37);
            ctx.quadraticCurveTo(-39, 20, -36, -35);
            ctx.fill();
            ctx.fillStyle = '#812e22';
            ctx.fillRect(-17, -24, 6, 41);
            ctx.beginPath();
            ctx.moveTo(-12, -24);
            ctx.lineTo(25, -12);
            ctx.lineTo(-12, 1);
            ctx.fill();
        });
        plate.inscription.lines = ['Ground', reversed ? '← pennant' : 'pennant →'];
    }
    // Face the passenger at the open gate on each floor. The north arch
    // projects from the shaft above head height, clear of the moving cage.
    for (const x of [173.98, 176.02]) {
        box(x, -15.12, 20.32, .083, .1, 1.42, iron);
        box(x, -14.85, 19.72, .083, .62, .14, iron);
    }
    landing(g, 175, -15.12, 20.94, PI, true);
    for (const x of [172.93, 177.08]) {
        for (const z of [15.54, 19.5]) {
            box(x, -8.64, z, .16, 17.86, .17, iron);
            for (let y = -16.8; y < .1; y += 1.4) {
                box(x, y, z, .23, .09, .23, brass);
            }
        }
    }
    landing(g, 175, -8.59, 15.1, 0, false);
    for (const x of [172.31, 172.45]) {
        tube(x, -11.34, 18.7, .11, 12.45, copper);
        tube(x, -15.93, 23.87, .12, 10.44, copper, 'z');
    }
    const clocks = [];
    for (const [index, y] of [-9.38, -15.73].entries()) {
        const hall = k.group(179.64, y, 17.5, -PI / 2);
        const wood = (...a) => k.solid(hall, ...a);
        wood(0, 0, 0, 6.2, 6.04, .13, index ? 0x472b25 : 0x756146);
        for (let i = -7; i <= 7; i++) {
            wood(.38 * i, -1.76, .11, .35, 1.76, .088, oak);
            wood(.38 * i, -1.76, .157, .28, 1.52, .041, 0x492611);
            wood(.38 * i, -.97, .651, .072, 1.07, .098, oak);
        }
        for (const v of [-1.56, -.5]) {
            wood(0, v, .65, 6, .133, .16, brass);
        }
        for (const side of [-1, 1]) {
            const x = side * 1.36;
            wood(x, .58, .29, .22, 4.42, .49, oak);
            for (const h of [-1.2, -.85, 1.22, 1.51]) {
                wood(x, h, .33, .41, .16, .57, brass);
            }
            wood(side * .77, 1.96, .36, .14, 1.95, .3, oak, false, 0, side * .78);
            if (!index) {
                k.lamp(hall, side * 2.11, .7, .155, .97, 2.76, .03, 0x93bbc2);
                wood(side * 2.11, .7, .22, .059, 2.8, .085, oak);
                wood(side * 2.11, .89, .22, 1, .08, .085, oak);
            } else {
                for (let j = 0; j < 3; j++) {
                    k.pipe(hall, side * (1.72 + j * .42), .52, .29, .32, 4.9, copper);
                    k.pipe(hall, side * (1.72 + j * .42), .33, .29, .38, .17, brass);
                }
            }
        }
        clocks.push(k.clock(hall, 0, .58, .25, 0, 1.83));
        k.lamp(hall, 0, 1.96, .12, 2.18, .087, .11, 0xffc668);
    }
    k.tick = mins => clocks.forEach(update => update(mins));
    for (let i = 0; i < 4; i++) {
        const y = -3.6 - (i + 1) * 3.5;
        const left = i % 2 === 0;
        const z = left ? 26.88 : 15.16;
        if (i % 2) {
            landing(g, 169.5, y + 1.58, z, 0, i === 3);
        } else {
            sign(169.5, y + 1.58, z, 2.14, .45, PI, ['STAIRS  ←']);
        }
        k.lamp(g, 169.5, y + 2.4, z, 2.2, .096, .19, 0xffce87);
        const x = 169.18;
        for (let n = 0; n < 20; n += 2) {
            tube(x, y + .54 + 3.5 * n / 20, (left ? 25 : 17) + n * (left ? -.4 : .4), .047, 1.08, iron);
        }
        box(x, y + 2.83, 21, .11, .095, 8.67, brass, false, left ? .412 : -.412);
    }
    box(169.13, -6.58, 21, .25, 15, .16, iron);
    sign(175.42, -15.29, 24.54, 4.56, .48, PI, ['G-000   ·   THERMODYNAMICS'], 1.2);
    for (const z of [24.6, 30, 39.4, 44.8, 50.2]) {
        for (const x of [154.37, 181.66]) {
            box(x, -8.92, z, .41, 23.9, .57, iron);
            for (let y = -16; y < 2; y += 3.2) {
                box(x, y, z, .63, .18, .74, copper);
            }
        }
        box(168, 1.31, z, 27.71, .37, .27, iron);
        for (let j = 0; j < 12; j++) {
            box(155.35 + j * 2.29, 1.99, z, .12, 2.56, .21, brass, false, 0, j % 2 ? 1 : -1);
        }
    }
    // Twinned riveted pressure drums. The engine-room light comes through
    // the fire bars, rather than from a uniform orange fill.
    for (const [x, z, radius] of BOILER_DRUMS) {
        const diameter = radius * 2;
        tube(x, -8.42, z, diameter, 18.55, 0x583225);
        for (let i = 0; i < 9; i++) {
            const h = -17.16 + i * 2.19;
            tube(x, h, z, diameter + .21, .219, i % 3 ? iron : copper);
            tube(x, h + .114, z, diameter + .23, .04, brass);
            const n = Math.ceil(3 * radius);
            for (let j = -n; j <= n; j++) {
                const angle = j * PI * .68 / n;
                tube(x + Math.sin(angle) * (radius + .13), h, z - Math.cos(angle) * (radius + .13), .092, .083, brass);
            }
        }
        for (let i = -3; i <= 3; i++) {
            const angle = i * .37;
            const u = x + Math.sin(angle) * (radius + .22), v = z - Math.cos(angle) * (radius + .22);
            tube(u, -6.74, v, .33, 14.58, copper);
            tube(u, -10.92, v, .48, .27, brass);
        }
        const mouth = z - radius;
        box(x, -15.71, mouth - .18, 4.1, 3.68, .62, iron);
        k.lamp(g, x, -15.58, mouth - .501, 3.32, 2.67, .05, 0xf35b1c);
        for (let j = 0; j < 27; j++) {
            const h = 1.51 + Math.cos(j * 9) * .4;
            k.lamp(g, x - 1.56 + j * .12, -16.91 + h / 2, mouth - .55, .109, h, .038,
                j % 3 ? 0xffab27 : 0xffcd70);
        }
        for (let j = -6; j <= 6; j++) {
            box(x + j * .274, -15.49, mouth - .6, .085, 3.14, .136, iron);
        }
        box(x, -15.56, mouth - .66, 3.95, .201, .21, iron);
        for (const y of [-12.25, -7.41]) {
            box(x, y, mouth - .33, diameter, .29, 1.76, iron);
            box(x, y + .99, mouth - 1.17, diameter, .089, .081, brass);
            for (let j = 0; j < diameter; j++) {
                box(x - radius + j, y + .48, mouth - 1.17, .07, 1.07, .07, iron);
            }
        }
        clocks.push(k.clock(g, x, -9.94, mouth - .47, PI, 2.22));
    }
    for (let i = 0; i < 4; i++) {
        const z = 31.5 + 1.07 * i;
        tube(168, -3.55 - i * .45, z, .71, 28, i % 2 ? copper : iron, 'x');
        for (let x = 155; x < 181; x += 3) {
            tube(x, -3.55 - i * .45, z, .92, .16, brass, 'x');
        }
    }
    for (const x of [169.1, 170.42, 171.94, 174.06, 175.53, 176.92, 177.93]) {
        box(x, -15.64, 42.86, .149, 3.87, .15, 0x321e12);
        for (const y of [-17.33, -14.32]) {
            box(x, y, 42.85, .23, .12, .26, brass);
        }
    }
    for (let i = 0; i < 10; i++) {
        box(173.5, -13.85 + .181 * i, 47, 9.84 - .95 * i, .23, 8.97, 0x46251c);
    }
    for (const x of [170.85, 175.17]) {
        k.lamp(g, x, -15.34, 42.72, .19, .38, .14, 0xffd581);
    }
    sign(168, -14.49, 29.87, 2.65, .42, PI, ['FOOTBRIDGE'], 1.2);
    sign(161, -19.21, 30.08, 4.34, .53, 0, ['SERVICE STAIR   ←'], -17.7);
    for (const [x, z] of [[168, 29.94], [174, 29.94], [175.42, 24.58]]) {
        tube(x, -6.84, z, .052, 16.3, iron);
    }
    for (const x of [155, 165.04, 168.71, 172.98, 177.63, 181.05]) {
        for (const z of [39.33, 42.72, 51.77]) {
            box(x, -19.44, z, .46, 3.26, .44, iron);
            box(x, -17.97, z, .72, .28, .81, copper);
        }
    }
    box(168, -17.98, 39.3, 28, .37, .51, iron);
    const piston = k.group(174, -20.31, 33);
    k.pipe(piston, 0, .67, 0, 1.25, 3.46, brass);
    k.pipe(piston, 0, 0, 0, 1.81, 1.65, iron);
    tube(174, -20.61, 34.5, .94, 10, copper, 'z');
    k.actions.push((s, t) => {
        piston.position.z = 34.5 + 2.96 * Math.sin(t * 1.12) * (1 - s.lock);
    });
}
