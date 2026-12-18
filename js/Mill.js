import { Walker } from './Cast.js?v=morning-1';

const PI = Math.PI;
const brass = 0xc29955, iron = 0x213f45, teal = 0x386060, linen = 0xfffae7, copper = 0xa55a39;

// Victorian frame, tiled teaching bays and suspended tramway share a
// structural pitch. Dimensioned in metres to match the production supports.
export function dressMill(k, cast) {
    const g = k.root;
    const block = (...args) => k.solid(g, ...args);
    const sign = (...args) => k.panel(g, ...args);
    const pipe = (...args) => k.pipe(g, ...args);
    for (let z = -35; z <= 13; z += 6) {
        for (const x of [139.79, 179.7]) {
            block(x, 1.9, z, .39, 11.6, .51, iron);
            for (const y of [-3, 1.9, 5.6]) {
                block(x, y, z, .59, .2, .72, teal);
                block(x, y + .12, z, .65, .06, .75, brass);
            }
        }
        for (const h of [4.88, 7.15]) {
            block(159.75, h, z, 40.21, .19, .18, iron);
            block(159.75, h - .12, z, 40.21, .058, .37, teal);
        }
        for (let i = 0; i < 20; i++) {
            block(140.76 + i * 2, 6, z, .124, 3, .12, teal, false, 0, (i % 2 ? 1 : -1) * .732);
        }
        for (const x of [144.6, 154.6, 164.6, 174.6]) {
            if (x > 170 && z > 3) {
                continue;
            }
            pipe(x, 4.1, z, .037, 1.57, iron);
            pipe(x, 3.3, z, .41, .32, iron);
            pipe(x, 3.13, z, .79, .1, teal);
            k.lamp(g, x, 3.034, z, .62, .15, .62, 0xffebaf);
        }
    }
    for (const side of [-1, 1]) {
        const x = side < 0 ? 139.61 : 179.87;
        for (let z = -32; z < 14; z += 6) {
            const window = k.group(x, 2.54, z, -side * PI / 2);
            k.lamp(window, 0, 0, 0, 4.85, 3.5, .036, 0x8eabae);
            for (let i = -4; i <= 4; i++) {
                k.solid(window, i * .6, 0, .046, i % 4 ? .031 : .109, 3.6, .1, iron);
            }
            for (let i = -2; i <= 2; i++) {
                k.solid(window, 0, i * .858, .058, 4.9, .064, .12, iron);
            }
        }
    }
    for (let row = 0; row < 4; row++) {
        pipe(140.4 + row * .24, 2, -11.5, .19, 50, row === 3 ? copper : teal, 'z');
        for (let i = 0; i < 12; i++) {
            pipe(140.4 + row * .24, 2, -35 + i * 4, .25, .12, brass, 'z');
        }
    }
    sign(143.804, 1.09, -9.97, 1.74, .51, -PI / 2, ['PUBLIC STAIR', 'B-101     •     B-102']);
    block(143.85, 1.09, -9.97, .081, .56, 1.79, iron);
    for (const z of [-10.72, -9.22]) {
        block(143.92, .74, z, .09, 1.48, .07, teal);
        for (const y of [.896, 1.28]) {
            pipe(143.797, y, z, .043, .025, brass, 'x');
        }
    }
    for (const z of [-9.05, -4.98]) {
        for (let i = 0; i <= 5; i++) {
            pipe(144 + i * 2, .46 - .72 * i, z, .061, 1.09, iron);
            pipe(144 + i * 2, .87 - .72 * i, z, .093, .105, brass);
        }
        block(149, -.8, z, 10.64, .076, .073, teal, false, 0, -.345);
    }
    for (let i = 0; i < 20; i++) {
        block(144.48 + .5 * i, -.18 * (i + .5) + .004, -7, .042, .012, 3.92, i % 5 ? 0x968356 : 0xc4ac74);
    }
    sign(143.16, .39, -.15, 2.89, .36, -PI / 2, ['LINEN ONLY    ·    MIND THE STEP']);
    for (let j = 0; j < 4; j++) {
        pipe(143.35, .68, -1.86 + j * 1.08, .091, 1, brass, 'z');
    }
    for (const x of [143.25, 143.95]) {
        for (const z of [-2.31, 1.8]) {
            block(x, .38, z, .104, .72, .09, brass);
        }
    }
    // Individually pleated stacks with a closing placket and pointed collar.
    const bundle = (parent, x, y, z, n, blue) => {
        const cloth = blue ? 0xbed5db : linen;
        for (let j = 0; j < n; j++) {
            k.solid(parent, x, y + .055 + .108 * j, z, .994, .102, .721,
                j % 2 ? cloth : 0xe0daca, false, 0, 0, Math.sin(x + j) * .027);
        }
        k.solid(parent, x, y + .108 * n, z, .83, .046, .068, cloth);
        for (const side of [-1, 1]) {
            k.solid(parent, x + .28, y + .108 * n + .042, z + side * .084, .215, .054, .113,
                0xfffbed, false, 0, 0, side * .61);
        }
    };
    for (let i = 0; i < 5; i++) {
        bundle(g, 145.7, -.65, -1.96 + i * .81, 3, Boolean(i % 2));
    }
    // The route through the catalogue aperture, the outbound skyway and
    // the live transfer below it can be read in the same sightline.
    for (const z of [2.64, 7.28, 12.8]) {
        const span = z > 4 ? 29.6 : 39.8;
        block(139.9 + span / 2, 1.27, z, span, .25, .24, iron);
        block(139.9 + span / 2, 1.12, z, span, .073, .41, brass);
        for (const x of [148, 158, 168]) {
            pipe(x, 3, z, .091, 3.78, iron);
        }
    }
    for (let i = 0; i < 7; i++) {
        const cart = k.group(0, -.95, 2.64);
        k.solid(cart, 0, 0, 0, 3.76, .14, 1.74, teal);
        for (const u of [-1.75, 1.75]) {
            k.pipe(cart, u, 1.03, 0, .071, 2.15, iron);
            k.pipe(cart, u, 2.15, 0, .314, .41, brass, 'z');
        }
        for (let j = -1; j <= 1; j++) {
            for (const z of [-.4, .4]) {
                bundle(cart, 1.08 * j, .09, z, 6 + (i + j + 2) % 5, j === 0);
            }
        }
        k.actions.push((s, t) => {
            cart.position.x = 138 + ((t * 2.22 + i * 6.42) % 45);
            cart.visible = cart.position.x > 141.6 && cart.position.x < 178;
        });
    }
    for (let x = 146; x < 167; x += .54) {
        pipe(x, -7.04, 7.09, .29, 7, iron, 'z');
    }
    for (const x of [154.2, 160.8, 166.78, 170.2, 178.6]) {
        for (const z of [8.63, 10.54]) {
            block(x, -5.4, z, .22, 3.2, .21, teal);
            block(x, -3.96, z, .49, .26, .43, brass);
        }
    }
    for (const x of [154.5, 156.5, 158.5, 160.5, 162.5, 164.5, 166.5]) {
        block(x, -3.593, 8.48, .88, .013, .15, brass);
    }
    for (const z of [5, 8, 11]) {
        block(149, 1.28, z, .22, .16, 3.14, iron);
    }
    const points = k.group(149, .94, 5);
    k.solid(points, 1.62, 0, 0, 3.63, .22, .23, brass);
    const dispatch = sign(149, -.07, 4.08, 4, .7, PI, ['II    ·    02'], '#6c3326');
    const teach = sign(149, -.07, 4.08, 4, .7, PI, ['I    ·    01']);
    block(149, -.07, 4.18, 4.26, .88, .139, iron);
    for (const x of [147.34, 150.66]) {
        pipe(x, .58, 4.18, .04, 1.17, brass);
    }
    k.actions.push((s, t) => {
        points.rotation.y = s.teach ? 0 : -PI / 2;
        teach.visible = s.teach;
        dispatch.visible = !s.teach;
    });
    sign(157.6, -2.64, 10.74, 3.4, .53, PI, ['Inspection gallery    •   1897']);
    block(157.6, -3.08, 10.8, 3.54, 1.03, .124, teal);
    sign(143.7, -2, 13.96, 3.82, .8, PI, ['EXAMINATION PAPERS', 'Each paper to be counted twice']);
    sign(154.16, -5.65, 13.94, 4.74, .82, PI, ['←    RECOVERY STAIR']);
    sign(149, -.57, 4.08, 4.77, .32, PI, ['PUPILS MUST TRAVEL SEPARATELY FROM LINEN']);
    for (const x of [147.12,150.88]) {
        pipe(x,-.68,3.07,.038,2.17,iron);
    }
    sign(172.8, -1.43, 13.18, 4.1, .6, 0, ['GOODS LIFT   →   G-000']);
    sign(168, -1, 13.88, 3.2, .42, PI, ['G-000   ·   STAIRS   ↑   LIFT   ←']);
    sign(169.95, -.72, 8, 3.31, .47, -PI / 2, ['B-201   •   TEXTILE MANAGEMENT']);
    sign(167.86, -.593, -7, 5, .51, -PI / 2, ['PERSONAL HYGIENE', 'Temporary teaching accommodation since 1894']);
    sign(166.8, -1.17, -11.72, 3.63, .67, 0, ['B-102   ·   WASH HALL    ←']);
    for (const z of [-11.72,-18.69]) {
        const x = z === -11.72 ? 166.8 : 163.26;
        for (const side of [-1,1]) {
            pipe(x+side*1.1, (4.75 - (z === -11.72 ? .89 : .55)) / 2,z,.026,z === -11.72 ? 5.64 : 5.3, iron);
        }
    }
    // One red-tied parcel, two ends of the same short chute. The same
    // mesh changes track while hidden inside the two sorting hoods.
    const parcel = k.group(0, 0, 0);
    k.solid(parcel, 0, 0, 0, .67, .4, .47, 0xd29451);
    for (const x of [-.19, .19]) {
        k.solid(parcel, x, 0, 0, .062, .412, .48, 0xb31524);
    }
    k.panel(parcel, 0, 0, -.244, .26, .18, PI, ['IV'], '#f7e6b2', '#701c19');
    // Feed along the top of the dock rail. Turn the upper run across
    // the aisle, clear of the shirt wagons sweeping z = 1.77 … 3.51.
    const feed = { x: 155, y: -1.88, z: 2.29 };
    const outlet = { x: feed.x, y: .22, z: .86 };
    block(feed.x, feed.y, feed.z, 1.16, .85, .76, teal);
    block(feed.x - 1.45, feed.y - .257, feed.z, 2.9, .094, .62, iron);
    block(feed.x - .584, feed.y, feed.z, .016, .53, .64, 0x10171b);
    for (let i = 0; i < 11; i++) {
        pipe(152.21 + .21 * i, -2.135, feed.z, .11, .67, i % 4 ? iron : brass, 'z');
    }
    block(outlet.x, outlet.y, outlet.z, 1.02, .85, 1.16, teal);
    block(outlet.x, outlet.y - .257, outlet.z - 1.71, .62, .094, 3.42, iron);
    block(outlet.x, outlet.y, outlet.z - .584, .64, .53, .016, 0x10171b);
    for (const h of [-1.14, -.47]) {
        block(feed.x, h, outlet.z, .81, .087, .81, brass);
    }
    sign(outlet.x - .516, outlet.y, outlet.z, .78, .38, -PI / 2, ['POST   IV']);
    // The floor-standing return duct and the rail are solids in LowerSchool.
    block(feed.x, -1.52, 1.76, .74, .43, 1.16, teal);
    for (const z of [outlet.z - .8, outlet.z - 3.25]) {
        for (const x of [outlet.x - .31, outlet.x + .31]) {
            pipe(x, 2.43, z, .062, 5, iron);
        }
    }
    k.actions.push((s, t) => {
        const phase = t - s.posted;
        parcel.visible = phase >= 0 && phase < 2.17;
        if (parcel.visible) {
            const high = phase > 1.05;
            const travel = (phase - 1.05) * 2.7;
            parcel.rotation.y = high ? PI / 2 : 0;
            if (high) {
                parcel.position.set(outlet.x, outlet.y, outlet.z - travel);
            } else {
                parcel.position.set(feed.x + travel, feed.y, feed.z);
            }
        }
    });
    // Four pupils file in towards the washroom before its lesson.
    const pupils = ['marsh', 'finch', 'ellis', 'rowan'].map((name, i) => {
        const rig = new Walker(cast.library.get(name), { name: 'Queue ' + i,
            points: [[160, -7]], facing: PI / 2, scale: .94 });
        k.root.add(rig.root);
        return rig;
    });
    k.visitors = [...pupils];
    k.actions.push((s, t, player) => {
        pupils.forEach((rig, i) => {
            rig.root.position.set(168.6 - Math.max(0, 8 + i * 1.08 - t * 1.4), -3.6, -7);
            rig.root.visible = rig.root.position.x < 167.71 && player.position.x < 155;
            if (rig.root.visible) {
                const dt = t - (rig.last ?? t);
                rig.animate(t, dt, dt * 1.4);
            }
            rig.last = t;
        });
    });
    for (const [a, b, c, d] of [[147, 156, -35, -27], [170, 179, 4, 13]]) {
        for (let i = 0; i <= 9; i++) {
            for (const x of [a, b]) {
                if (c + i <= d && (x !== (a === 147 ? b : a) || Math.abs(c + i - (a === 147 ? -31 : 8)) >= 1)) {
                    block(x, -1.76, c + i, .24, 3.69, .054, teal);
                }
            }
            for (const z of [c, d]) {
                block(a + i, -1.76, z, .054, 3.69, .24, teal);
            }
        }
        for (const y of [-2.72, -.37]) {
            for (const z of [c, d]) {
                block(a + 4.5, y, z, 9.2, .116, .25, brass);
            }
        }
    }
    for (const z of [-11.16, -10.14, -9.12, -8.1, -7.08, -6.06, -5.04, -4.02]) {
        block(177.41, -2.89, z, .72, .18, .96, linen);
        k.solid(g, 177.28, -2.771, z, .44, .08, .72, 0x86a9a9, true);
        pipe(177.67, -2.7, z, .044, .35, brass);
        pipe(177.56, -2.54, z, .05, .24, brass, 'x');
        pipe(177.41, -3.3, z, .11, .6, teal);
    }
    for (let i = 0; i < 5; i++) {
        const x = 169.1 + i * 1.86;
        block(x, -2.39, -11.68, 1.78, 2.17, .13, 0x386066);
        block(x, -2.39, -11.6, 1.59, 1.93, .05, 0x527c7c);
        block(x, -.7, -11.61, .89, .51, .45, linen);
        pipe(x, -1.09, -11.7, .089, 1, brass);
        pipe(x + .61, -2.27, -11.55, .085, .088, brass, 'z');
    }
    for (let i = 0; i < 4; i++) {
        block(173.2, -.6, -4.4 - i * 1.91, 5.45, .12, .17, iron);
        k.lamp(g, 173.2, -.67, -4.4 - i * 1.91, 5.1, .03, .1, 0xffffdd);
    }
    water(k);
    laundry(k);
    if (typeof document !== 'undefined') {
        daylight(k);
    }
}

function water(k) {
    const g = k.root;
    const blue = 0x287eb6;
    for (const [x, color, target, height] of [[161.7, blue, 164, .94], [160.9, copper, 157.4, 1.56]]) {
        for (const z of [-18.62, -27.43]) {
            k.pipe(g, x, (height - 3.6) / 2, z, .21, height + 3.6, color);
            k.pipe(g, (x + target) / 2, height, z, .21, Math.abs(x - target) + .23, color, 'x');
            for (let y = -3; y < height; y++) {
                k.pipe(g, x, y, z, .27, .08, brass);
            }
        }
        k.pipe(g, target, height, -23, .23, 9, color, 'z');
        for (let i = 0; i <= 6; i++) {
            k.pipe(g, target, height, -27.4 + 1.46 * i, .29, .11, iron, 'z');
        }
    }
    for (const x of [155.97, 158.85, 162.16, 165.85]) {
        k.pipe(g, x, -.12, -23, .079, 9.52, iron);
        for (const z of [-19.22, -26.78]) {
            k.pipe(g, x, 1, z, .14, 12, iron);
        }
    }
    const tank = k.group(167.7, 0, -22.5);
    k.pipe(tank, 0, 0, 0, 2.85, 3.02, blue);
    for (const h of [-1.53, -.98, .97, 1.52]) {
        k.pipe(tank, 0, h, 0, 3, .14, brass);
    }
    k.panel(tank, 0, 0, 1.47, 1.54, 1, 0, ['●', 'TANK']);
    const gauge = k.group(164.65, -1.31, -18.97);
    k.pipe(g, 164.65, -2.41, -19.07, .107, 2.37, iron);
    k.pipe(gauge, 0, 0, 0, 1.13, .178, brass, 'z');
    k.pipe(gauge, 0, 0, .091, 1.02, .029, linen, 'z');
    for (let i = -10; i <= 10; i++) {
        const tick = k.group(0,0,.116,0,gauge);
        tick.rotation.z = i * .202;
        k.solid(tick,0,.418,0,.017,i % 2 ? .041 : .098,.02,i < -6 ? 0x9d2717 : iron);
    }
    k.panel(gauge,0,-.276,.115,.472,.137,0,['WEIGHT'],'#fff1c7','#5d2715');
    const needle = k.group(0,0,.143,0,gauge);
    k.solid(needle,0,.149,0,.032,.506,.021,0xb42818);
    k.pipe(gauge,0,0,.155,.099,.048,brass,'z');
    // Four guides carry the cistern, independent of its moving cradle.
    for (const side of [-1,1]) {
        k.solid(tank,side*1.24,-1.64,0,.27,.22,3.27,teal);
        k.solid(tank,0,-1.59,side*1.21,3.4,.27,.29,iron);
        for (const end of [-1,1]) {
            k.pipe(g,167.7+1.6*side,.46,-22.5+end*1.54,.126,14,iron);
            k.pipe(tank,side*1.6,-1.59,1.54*end,.224,.354,brass);
        }
    }
    k.pipe(g,167.7,5.03,-22.5,.36,4.41,teal);
    k.pipe(g,167.7,6.98,-20.52,.33,4.09,teal,'z');
    k.pipe(tank,0,1.92,0,.431,.94,brass);
    k.pipe(tank,1.74,1.13,0,.224,1.1,copper,'x');
    k.pipe(tank,2.22,-.09,0,.22,2.66,copper);
    k.pipe(g,169.92,-2.56,-22.5,.32,8.12,teal);
    for (let i = 0; i < 14; i++) {
        k.solid(tank,-1.53,-1.46+i*.264,1.14,.267,.102,.18,brass,false,0,.34);
    }
    const pawl = k.group(165.76,-.37,-21.39);
    k.solid(pawl,.173,0,0,.57,.157,.27,0xb34324);
    k.pipe(g,165.76,-.37,-21.39,.215,.42,iron,'z');
    k.pipe(g,165.76,-.39,-19.64,.071,3.64,brass,'z');
    // Brass bolt pipe follows the beam to the far shutter. The smaller
    // copper exhaust turns into the low wash return beside it.
    for (const [x,z,h,width,colour] of [[159.9,-30.6,.75,.158,brass],[158.97,-28.89,-1.013,.103,copper]]) {
        const span = -z - 17.93;
        k.pipe(g,x,h,z+span/2,width,span,colour,'z');
        k.pipe(g,x,(h-3.6)/2,-17.93,width,h+3.6,colour);
        k.pipe(g,(x+156.31)/2,h,z,width,x-156.31,colour,'x');
        k.pipe(g,156.31,(h-1.72)/2,z,width,h+1.72,colour);
        for (let j = 0; j < 7; j++) {
            k.pipe(g,x,h,z+j*span/7,width*1.34,.112,iron,'z');
        }
    }
    const bolt = k.group(156.49,-2.1,-30.17);
    k.pipe(bolt,0,0,0,.159,1.68,brass,'z');
    k.pipe(bolt,0,0,.84,.256,.27,iron,'z');
    k.panel(g,156.54,-.54,-31,1.85,.53,PI/2,['Ⅱ   ·   B-102']);
    k.panel(g,157.44,-1.04,-26.92,2.87,.41,0,['◇    LOW RETURN']);
    k.panel(g,163.26,-.78,-18.69,2.94,.51,0,['●  Weight    Ⅱ  Bolt    ◇  Wash']);
    for (const [i,h] of [0,1,2].entries()) {
        const mark = k.group(161.7,-1.74,-17.8);
        k.panel(mark,0,0,.1,1.15,.26,0,[['●   WEIGHT','Ⅱ   BOLT','◇   WASH'][i]],'#762a1a');
        k.actions.push(s => { mark.visible = s.circuit === ['tank','bolt','wash'][h]; });
    }
    const jet = k.group(153.5, 0, -23);
    k.pipe(g, 155.42, 1.56, -23, .17, 4, copper, 'x');
    for (let i = 0; i < 45; i++) {
        k.pipe(jet, Math.sin(i * 9) * .74, -2.34 - .61 * Math.cos(i * 4.1), Math.cos(i * 7) * .72,
            .019, 3.92 + Math.sin(i), 0x88cbe6);
    }
    k.pipe(g, 153.5, .71, -23, .19, 1.82, copper);
    k.pipe(g, 153.5, 0, -23, 1.52, .16, brass);
    k.panel(g, 153.5, .66, -22.5, 2.4, .78, 0, ['◇    WASHDOWN']);
    k.actions.push((s, t) => {
        needle.rotation.z = 2.02 - 4.04 * s.bridge;
        pawl.rotation.z = s.latched ? -.16 : 1.31;
        bolt.position.z = -30.17 + 1.27 * s.bolt;
        tank.position.y = 2.61 - s.bridge * 4.12;
        jet.visible = s.spray > 0;
        jet.rotation.y = t * 11;
        jet.position.y = Math.sin(t * 29) * .13;
    });
    k.panel(g, 164, -.39, -27, 3.8, .56, 0, ['WET FLOOR    •    THEORY ONLY']);
    k.panel(g, 157.49, -.78, -32.79, 2.75, .58, 0, ['←   B-102', 'Loading via west passage']);
    k.panel(g, 148.8, -1.45, -36.89, 4.35, .73, 0, ['←    LOADING    •    B-201']);
    k.panel(g, 143.4, -1.48, -10.94, 3, .53, PI, ['01   •   LOADING    ↑']);
    k.panel(g, 143.4, -1.56, 1.98, 3.6, .64, PI, ['←   CARRIERS    /    DISPATCH   →']);
    for (let z = -34; z < -11; z += 4) {
        for (const x of [140.38, 145.65]) {
            k.solid(g, x, -1.78, z, .32, 3.74, .25, iron);
        }
        k.solid(g, 143, .09, z, 5.9, .24, .24, iron);
        k.lamp(g, 143, -.06, z, 1.82, .105, .29, 0xffecc3);
    }
}

function laundry(k) {
    const g = k.root;
    const coach = k.group(174.5, 0, 8.5);
    for (const y of [-3.68, .008]) {
        k.solid(coach, 0, y, 0, 8.67, .145, 8.67, 0x6a3824);
        for (const h of [.09, -.09]) {
            k.solid(coach, -4.31, y + h, 0, .07, .05, 8.64, brass);
        }
    }
    for (const side of [-1, 1]) {
        for (let j = -4; j <= 4; j++) {
            if (side === 1 || Math.abs(j + .5) > 1) {
                k.solid(coach, side * 4.29, -1.8, j, .1, 3.51, .069, 0x873820);
                k.solid(coach, side * 4.29, -3.01, j, .112, 1.02, .995, 0x984533);
                k.solid(coach, side * 4.29, -.49, j, .114, .83, .995, 0x763b23);
            }
        }
        k.solid(coach, 0, -3.11, side * 4.31, 8.6, .98, .13, 0x6a3320);
        k.solid(coach, 0, -.42, side * 4.31, 8.6, .79, .13, 0x6a3320);
        k.pipe(g, 169.74, .53, 8.5 + side * 4.28, .23, 8.23, iron);
        k.solid(g, 169.82, .23, 8.5 + side * 4.35, .29, 7.7, .27, teal);
    }
    k.panel(coach, -4.35, -.58, 8 - 8.5, 3.2, .62, -PI / 2, ['B-201  ·  LAUNDRY CAR'], '#692318');
    k.actions.push(s => { coach.position.y = s.coach; });
    k.panel(g, 143.968, 1.91, -4, 1.83, .79, -PI / 2, ['I    /    II', 'One nick   ·   Clean', 'Two   ·   Examinations']);
    k.panel(g, 149, -1.49, 3, 4.11, .52, PI, ['I     •     II        /        NEXT PAIR']);
    const tags = ['│    Clean linen', '││   Papers'].map((name, i) => {
        const tag = k.group(149, -2.06, 3.32);
        k.panel(tag, 0, 0, 0, 1.6, .38, PI, [name], i ? '#813423' : '#ece0be', i ? '#ffebc2' : '#152f30');
        k.solid(tag, 0, .28, .026, .032, .25, .036, brass);
        return tag;
    });
    // Follow a model load around the points before sending the full deck.
    const flag = k.group(0, -1.76, 3.61);
    k.solid(flag,0,1.57,0,.032,2.97,.031,brass);
    k.solid(flag, 0, 0, 0, .54, .26, .04, linen);
    k.solid(flag, 0, 0, -.03, .054, .26, .017, iron);
    k.actions.push((s, t) => {
        tags[0].position.x = s.heldLoad ? 148.06 : 149.94;
        tags[1].position.x = s.heldLoad ? 149.94 : 148.06;
        const phase = t % 5;
        flag.position.x = tags[0].position.x + Math.max(0, phase - 1.36) * 4;
        flag.position.z = 3.61 + .43 * Math.min(3, phase);
    });
    for (let i = 0; i < 5; i++) {
        k.solid(g, 141.22, -3.09, 8.17 + i * .89, 1.94, .97, .79, teal);
        for (let n = 0; n < i + 4; n++) {
            k.solid(g, 141.22, -2.58 + n * .055, 8.17 + i * .89, 1.22, .048, .72, 0xeed7a4);
        }
        k.solid(g, 141.22, -2.382 + i * .055, 8.17 + i * .89, .08, .024, .726, 0x9f2318);
    }
    k.panel(g, 141.64, -1.68, 10.18, 2.7, .61, PI / 2, ['DESPATCH   ·   ││', 'Please report illegible handwriting']);
}

function daylight(k) {
    const g = k.root;
    // Baked alpha masks only on fixed flagstones. The cool grid is the
    // same rake in each pool and stops at the water and sorting pits.
    const pass = (x, y, z, width, depth, kind) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 384;
        const c = canvas.getContext('2d');
        const wash = c.createRadialGradient(192,192,0,192,192,192);
        wash.addColorStop(0, kind === 1 ? '#ffb84942' : kind === 2 ? '#100d0eac' : '#ffeea941');
        wash.addColorStop(1, '#00000000');
        c.fillStyle = wash;
        c.fillRect(0,0,384,384);
        if (!kind) {
            c.globalCompositeOperation = 'destination-out';
            c.transform(1,.32,0,1,0,-64);
            for (let i = -1; i < 10; i++) {
                c.fillRect(i * 53, -80, 3, 554);
                c.fillRect(0, i * 53, 384, 4);
            }
        }
        const map = k.own(new THREE.CanvasTexture(canvas));
        const mesh = new THREE.Mesh(k.own(new THREE.PlaneGeometry(width, depth)),
            k.own(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })));
        mesh.rotation.x = -PI / 2;
        mesh.position.set(x,y+.006,z);
        g.add(mesh);
    };
    pass(160, -3.6, -7.3, 11.97, 11.34, 0);
    pass(171.5, -3.6, -15.95, 13, 5.84, 0);
    pass(145, -3.6, -30.2, 6, 11.6, 0);
    pass(164.6, -3.6, -3.9, 6.4, 7.4, 1);
    pass(142, 0, -7.7, 3.75, 5.5, 1);
    pass(167.96, -3.6, -7.47, 1.84, 11, 2);
    pass(156.05, -3.6, -31, 1.77, 9, 2);
    for (const x of [159.7, 161.7, 163.1, 165.85]) {
        pass(x, -3.6, -17.8, 1.23, 1.18, 2);
    }
}
