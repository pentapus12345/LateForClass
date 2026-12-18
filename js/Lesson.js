import { Fittings } from './Fittings.js?v=absence-1';
import { Walker } from './Cast.js?v=morning-1';

const PI = Math.PI;
// Place, tutor, blackboard centre and direction. Practical demonstrations
// leave a standing brass square in the aisle rather than another chair.
export const TUTORS = {
    mathematics: 'euclid', latin: 'cicero', 'english-composition': 'quill', cartography: 'mercator',
    'applied-maintenance': 'engineer', campanology: 'warden', 'institutional-conduct': 'registrar',
    'paper-trail': 'mercator', hygiene: 'chemist', hydrodynamics: 'engineer', textiles: 'quill',
    thermodynamics: 'kelvin', anatomy: 'chemist'
};
const ROOMS = {
    mathematics: [[26, 0, 41.25, 0], [25.34, 44.12], [26.3, 45.53, PI],
        'IV     ·     Similar triangles', 'Therefore   AB = DE', 'You have time to show your working.', 'Just within the margin.', 'An excellent demonstration of a negative number.'],
    latin: [[58.3, 0, 77, -PI / 2], [55.82, 77.67], [54.42, 76.56, PI / 2],
        'Festina lente', 'Make haste slowly.', 'Very good. Now the ablative.', 'Lente was optional.', 'The Romans have gone home.'],
    'english-composition': [[-14.56, 0, 16.5, 0], [-14.85, 18.48], [-14, 19, PI],
        'The Shortest Way', 'Chapter XXVII', 'We are still on the introduction.', 'One sentence to spare.', 'A rather long preamble.'],
    cartography: [[63, 3.24, 102.1, 0, true], [62.23, 104.82], [62.43, 105.72, PI],
        'Survey of the Upper Schools', 'U-102    •    You are here', 'Kindly stand where the map says you are.', 'We nearly drew you outside.', 'You are now outside the scale.'],
    'applied-maintenance': [[69.85, 0, 18.56, -PI / 2, true], [67.96, 18.67], [67.52, 18.55, PI / 2],
        'Practical V', 'Replace the missing shelf.', 'Come in. Singular.', 'There is room for one more pencil.', 'The spare minute is on order.'],
    campanology: [[18.92, 11.04, 28.44, 0, true], [18.92, 29.64], [18.92, 29.99, PI],
        'Rest', 'Let ring', 'We begin with silence.', 'That was the rehearsal.', 'Did you not hear the bell?'],
    'institutional-conduct': [[27.6, 2.9, 16.6, 0], [27.1, 19.32], [27.7, 20.78, PI],
        'Rule 1    ·    Read Rule 2', 'Rule 2    ·    Observe Rule 1', 'Passes, please. Edges parallel.', 'A passable entrance.', 'Punctuality is on the other page.'],
    'paper-trail': [[44.55, 0, 54.38, 0, true], [43.25, 56.27], [43.95, 57.18, PI],
        'Corrections received', 'PENDING     ·     Distribution →', 'Filed under Pending, as is customary.', 'We shall backdate the queue.', 'The date will need correcting.'],
    hygiene: [[172.35, -3.6, -7, PI / 2], [176.3, -6.48], [177.61, -7, -PI / 2],
        '● Tank     /     ◇ Washdown', 'Bridge     /     Service grille', 'Clean margins, please.', 'Just in time for the rinse.', 'A little behind the timescale.'],
    hydrodynamics: [[152.85, -3.6, -31, -PI / 2, true], [148.68, -31.8], [147.35, -31, PI / 2],
        'Pressure    =    Force / Area', 'Dry your conclusions.', 'Raise your exercise books.', 'Nearly high water.', 'We have already covered the floor.'],
    textiles: [[173.28, -3.6, 8, PI / 2], [177.38, 8.42], [178.68, 8, -PI / 2],
        'The permanent press', 'Found    ·    One collar', 'No creases in the register.', 'A close shave with the rollers.', 'You have missed the first wash.'],
    anatomy: [[240.55, 0, 10, -Math.PI / 2, true], [239.24, 11.86], [236.29, 13.37, PI / 2],
        'Class Amphibia', 'Rana temporaria  ·  IV', 'Both accounted for, provisionally.', 'Just in time. The other one is early.', 'The frog has a note. Have you?'],
    thermodynamics: [[173, -17.6, 46.43, 0], [171.57, 48.6], [170.9, 50.32, PI],
        'Latent heat', 'Tea    ·    Two sugars', 'A moment. The kettle is coming up.', 'Just before boiling point.', 'Your tea has gone cold.']
};
const clamp = n => Math.max(0, Math.min(1, n));

export class Lesson extends Fittings {
    constructor(cast, id) {
        super(cast.scene);
        this.cast = cast;
        this.id = id;
        this.rigs = [];
        this.time = 0;
        const [[x, y, z, yaw, stand], [tx, tz], [bx, bz, angle], title, answer, ...remarks] = ROOMS[id];
        this.place = { x, y, z, stand };
        this.remarks = remarks;
        const tower = id === 'campanology';
        const narrow = tower || id === 'applied-maintenance';
        const w = tower ? .88 : narrow ? 1.9 : id === 'thermodynamics' ? 2.42 : 3.04;
        const boardHeight = tower ? 2.17 : narrow ? 1.82 : id === 'mathematics' ? 2.81 : 1.97;
        const board = this.group(bx, y + boardHeight, bz, angle);
        const h = tower ? .43 : narrow ? .87 : ['mathematics', 'latin'].includes(id) ? 1.45 : 1.16;
        this.solid(board, 0, 0, 0, w + .13, h + .13, .06, 0x724222);
        this.question = this.panel(board, 0, 0, .04, w, h, 0, [title, ' '], '#183536', '#f3e8bc', (ctx, W, H) => {
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const dx = W * (.17 + .12 * i);
                if (id === 'cartography') {
                    if (i !== 2) {
                        ctx.strokeRect(dx, .58 * H, .11 * W, .24 * H);
                    }
                } else if (id === 'hygiene') {
                    ctx.moveTo(dx, .58 * H);
                    ctx.lineTo(dx, H * .78);
                    ctx.lineTo(dx + W * .09, H * .78);
                } else if (id === 'mathematics') {
                    if (i === 0 || i === 3) {
                        const base = i ? .19 : .26;
                        ctx.moveTo(dx, H * .86);
                        ctx.lineTo(dx + base * W * .64, H * (i ? .59 : .46));
                        ctx.lineTo(dx + base * W, H * .86);
                        ctx.closePath();
                    }
                } else {
                    ctx.lineTo(dx, (.67 + .035 * Math.sin(i)) * H);
                }
            }
            ctx.stroke();
        });
        if (id === 'cartography') {
            for (const side of [-1, 1]) {
                this.solid(board, side * 1.29, -.93, -.06, .074, 2.08, .071, 0x59301a);
                this.solid(board, side * 1.29, -1.94, -.06, .14, .061, .71, 0x57341c);
            }
        }
        this.answer = this.panel(board, 0, 0, .042, w, h, 0, [id === 'cartography' ? answer : title,
            id === 'cartography' ? ' ' : answer], '#183536', '#f3e8bc', (ctx, W, H) => {
            if (id === 'cartography') {
                for (let i = 0; i < 6; i++) {
                    const dx = W * (.17 + .12 * i);
                    ctx.strokeRect(dx, .58 * H, .11 * W, .24 * H);
                }
                ctx.fillStyle = '#dda351';
                ctx.fillRect(.41 * W, .58 * H, .11 * W, .24 * H);
            }
        });
        this.answer.visible = false;
        const clockX = tower ? .25 : id === 'cartography' ? -1.26 : -w * .62;
        const clockY = tower ? .35 : id === 'cartography' ? .93 : .25;
        this.solid(board, clockX / 2, clockY * .5, -.05, Math.abs(clockX) + .16, .108, .1, 0x533523);
        this.solid(board, clockX, clockY * .67, -.05, .13, Math.abs(clockY) + .16, .1, 0x533523);
        this.setClock = this.clock(board, clockX, clockY, .04, 0, tower ? .23 : .45);
        const card = this.group(x, y, z, yaw);
        if (!stand) {
            this.desk(card, 0, .84, false);
            this.solid(card, 0, .406, 0, .46, .07, .45, 0x644027);
            for (const u of [-.18, .18]) {
                for (const v of [-.16, .16]) {
                    this.solid(card, u, .199, v, .038, .397, .038, 0x432918);
                }
            }
            this.solid(card, -.22, .775, .91, .29, .026, .24, 0xe4d5aa, false, 0, 0, .12);
            this.solid(card, .22, .774, .89, .02, .018, .28, 0xb27f29, false, 0, 0, -.21);
        }
        this.solid(card, 0, .012, 0, .88, .02, .87, 0xd3a44d);
        this.solid(card, 0, .026, 0, .81, .01, .8, 0x164844);
        const tag = this.group(0, stand ? .05 : .86, stand ? .12 : .72, PI, card);
        this.tag = tag;
        tag.rotation.x = stand ? PI / 2 : .22;
        this.solid(tag, 0, 0, 0, .71, .25, .036, 0x976029);
        this.panel(tag, 0, 0, .021, .68, .23, 0, [stand ? 'STAND HERE' : 'VACANT'], '#ffd982', '#382512');
        const teacherAngle = Math.atan2(x - tx, z - tz);
        this.teacher = this.figure(tx, y, tz, teacherAngle, true);
        this.facing = teacherAngle;
        this.writing = Math.atan2(bx - tx, bz - tz);
        if (id === 'institutional-conduct') {
            const roll = cast.world.story?.latin;
            const approach = roll?.gallery ? 'Gallery' : 'Library Court';
            this.panel(board,0,-.86,.054,3.2,.48,0,[
                'LATIN    ×    ' + approach + '  ' + (roll?.time ?? '') + '    ×    H-002  ' + (roll?.roll ?? ''),
                'Duplicate   ·   strike out BOTH'], '#eddbac', '#7b2218');
        }
        this.populate(x, y, z, yaw);
        this.action = this.demonstration(x, y, z, tx, tz, yaw);
        this.bake();
    }

    desk(g, x, z, chair = true) {
        this.solid(g, x, .724, z, .95, .075, .54, 0x7f4f30);
        this.solid(g, x, .65, z, .92, .085, .46, 0x452e21);
        for (const dx of [-.4, .4]) {
            for (const dz of [-.19, .19]) {
                this.solid(g, x + dx, .327, z + dz, .044, .654, .043, 0x342820);
                if (chair) {
                    this.solid(g, x + dx * .5, .22, z + dz - .59, .034, .44, .035, 0x3b2e23);
                }
            }
        }
        if (chair) {
            this.solid(g, x, .4, z - .59, .5, .065, .44, 0x472e1a);
            this.solid(g, x, .65, z - .8, .5, .52, .053, 0x62402a);
        }
    }

    figure(x, y, z, yaw, staff = false, standing = false) {
        const i = this.rigs.length;
        const styles = this.id === 'latin' ? ['finch', 'perry', 'rowan', 'marsh', 'ellis', 'finch', 'rowan', 'ellis'] :
            ['finch', 'ellis', 'marsh', 'perry', 'rowan'];
        const practical = this.id === 'hydrodynamics' || this.id === 'thermodynamics';
        const style = staff ? TUTORS[this.id] : practical ? ['perry', 'finch', 'marsh'][i % 3] : styles[i % styles.length];
        const rig = new Walker(this.cast.library.get(style) ?? this.cast.library.get('marsh'), {
            name: staff ? 'Form tutor' : 'Scholar ' + i, points: [[x, z]], facing: yaw,
            staff, scale: staff ? 1.04 + this.id.length % 5 * .023 : .91 + (i % 4) * .027
        });
        this.rigs.push(rig);
        rig.root.position.y = y;
        this.root.add(rig.root);
        rig.standing = standing || staff;
        rig.bones = {};
        rig.model.traverse(bone => {
            if (bone.isBone) {
                rig.bones[bone.name] = bone;
            }
        });
        const b = rig.bones;
        rig.model.scale.x *= staff ? .94 + this.id.length % 4 * .07 : .97;
        for (const side of ['L', 'R']) {
            if (!rig.standing) {
                b.Hips.position.y = .446;
                b['Thigh' + side].rotation.x = -1.5;
                b['Shin' + side].rotation.x = 1.51;
                b['Boot' + side].rotation.x = -.01;
            }
            b['Arm' + side].rotation.x = staff ? -.3 : -.6;
            b['Elbow' + side].rotation.x = staff ? -.52 : -1.04;
        }
        if (staff) {
            const accent = [0x295156, 0x634133, 0x303c50, 0x582732][this.id.length % 4];
            this.solid(b.Chest, 0, .08, .135, .072, .22, .026, accent);
            if (this.id === 'campanology') {
                this.defenders = this.group(0, 0, 0, 0, b.Head);
                this.solid(this.defenders, 0, .228, 0, .253, .021, .05, 0x352413);
                for (const side of [-1, 1]) {
                    this.solid(this.defenders, side * .117, .16, 0, .023, .14, .04, 0x352413);
                    this.pipe(this.defenders, side * .114, .082, 0, .145, .072, 0xc98f29, 'x');
                }
            }
        }
        return rig;
    }

    populate(x, y, z, yaw) {
        const add = (dx, dz, custom, standing = false) => {
            const u = x + dx * Math.cos(yaw) + dz * Math.sin(yaw);
            const v = z - dx * Math.sin(yaw) + dz * Math.cos(yaw);
            const pupil = this.figure(u, y, v, yaw + .07 * Math.sin(4 * dx), false, standing);
            if (custom) {
                const g = this.group(u, y, v, yaw);
                this.desk(g, 0, .59);
                const n = this.rigs.length;
                this.solid(g, .035 * Math.cos(n), .776, .56, .34, .024, .24,
                    [0xdac397, 0xe8d8ae, 0xbfbca8][n % 3], false, 0, 0, .18 * Math.sin(n));
            }
            if (this.id === 'hydrodynamics') {
                pupil.book = this.group(0, .89, .34);
                pupil.wrist = new THREE.Vector3();
                const cover = [0x863723, 0x344a38, 0x3f4962][this.rigs.length % 3];
                this.solid(pupil.book, 0, 0, 0, .46, .043, .28, cover);
                this.solid(pupil.book, 0, 0, 0, .466, .025, .284, 0xffe3ae);
            }
        };
        if (this.id === 'anatomy') {
            for (let j = 0; j < 3; j++) {
                for (const z of [5.32, 6.7, 13.3, 14.68]) {
                    const x = 243.59 + 1.78 * j;
                    const height = .18 * (j + 1);
                    this.figure(x, height, z, -PI / 2);
                    this.desk(this.group(x, height, z, -PI / 2), 0, .59);
                }
            }
        } else if (this.id === 'mathematics') {
            for (const dx of [-2.41, -1.37, 1.37, 2.41]) {
                for (const dz of [-1.54, .21, 1.74]) {
                    add(dx, dz, true);
                }
            }
        } else if (this.id === 'english-composition') {
            for (const dx of [-1.04, 1.2]) {
                for (const dz of [-2.11, .55]) {
                    add(dx, dz, false);
                }
            }
        } else if (this.id === 'applied-maintenance') {
            for (const dz of [-1.24, 1.23]) {
                this.figure(73, 0, z + dz, -PI / 2, false, true);
            }
        } else if (this.id === 'campanology') {
            return;
        } else if (this.id === 'paper-trail') {
            this.figure(45.3, 0, 52.38, -.9, false, true);
        } else if (this.id === 'cartography') {
            for (const dx of [-1.7, 1.6, 2.6, 3.5]) {
                add(dx, .25, false, true);
            }
        } else if (this.id === 'institutional-conduct') {
            for (const dx of [-1.45, 1.45]) {
                for (const dz of [-3.7, -2, .08, 1.65]) {
                    add(dx, dz, true);
                }
            }
        } else {
            const latin = this.id === 'latin';
            for (const dx of [-2.42, -1.32, 1.32, 2.42]) {
                for (const dz of latin ? [-.65, .95] : [-1.91, -.32, 1.29]) {
                    // Leave a service aisle from the tap to the front desk.
                    if (this.id === 'thermodynamics' && dx === -1.32 && dz > 1) {
                        continue;
                    }
                    if (latin && dx < -2 && dz < 0) {
                        add(-1.65, dz, true);
                        this.satchel = this.rigs.at(-1);
                    } else if (!(latin && dx === -1.32 && dz < 0)) {
                        add(dx, dz, true);
                    }
                }
            }
        }
    }

    demonstration(x, y, z, tx, tz, yaw) {
        const g = this.group(tx, y, tz, this.facing);
        const prop = this.group(.32, 1, .42, 0, g);
        const box = (...spec) => this.solid(prop, ...spec);
        switch (this.id) {
            case 'anatomy':
                box(0, 0, 0, .42, .032, .29, 0xf0d29b);
                box(.19, .058, 0, .023, .034, .18, 0x692821);
                return t => { prop.rotation.x = .46 + .27 * Math.sin(t * 3); };
            case 'mathematics': {
                const bag = this.group(x, y + .98, z + .83);
                this.solid(bag, 0, 0, 0, .52, .36, .18, 0x783c1e);
                this.solid(bag, 0, .09, 0, .55, .16, .205, 0x97512b);
                for (const u of [-.17, .17]) {
                    this.solid(bag, u, 0, -.105, .045, .27, .017, 0x4c301a);
                    this.solid(bag, u, -.026, -.12, .052, .05, .015, 0xd8a654);
                }
                return t => {
                    bag.position.x = x + 1.21 * clamp(t - .55);
                    bag.position.y = y + .98 - .74 * clamp(2 * t - 3.1);
                    bag.rotation.z = .28 * clamp(t - 1);
                };
            }
            case 'english-composition': {
                const reader = this.rigs[1];
                const page = this.group(0, 1.02, .39, 0, reader.root);
                this.solid(page, 0, 0, 0, .29, .34, .015, 0xffe8b7);
                this.panel(page, 0, 0, .009, .277, .22, 0, ['The Shortest', 'Way'], '#ffe8b7', '#332417');
                box(.11, 0, 0, .22, .016, .32, 0xfff1ce);
                this.solid(g, .32, .96, .42, .46, .05, .335, 0x68332a);
                return t => {
                    prop.rotation.z = PI * clamp(t - 1.25);
                    page.rotation.x = -.24 + .08 * Math.sin(t * 5);
                };
            }
            case 'latin':
                box(0, 0, 0, .39, .03, .33, 0xffe9c4);
                return t => { prop.rotation.z = PI * clamp(t - 1); };
            case 'cartography':
                box(0, .15, 0, .023, .54, .023, 0xf2c23e);
                return t => { prop.rotation.z = -.63 + .27 * Math.sin(Math.min(t, 3) * 5); };
            case 'applied-maintenance':
                this.pipe(prop, 0, .05, 0, .06, .43, 0x744f29);
                box(0, .28, 0, .26, .1, .11, 0x454f51);
                return t => { prop.rotation.x = -.38 + .47 * Math.sin(t * 5); };
            case 'campanology':
                this.pipe(prop, 0, 0, 0, .23, .24, 0xd7a744);
                this.pipe(prop, 0, -.12, 0, .28, .034, 0xb68834);
                return t => {
                    this.defenders.position.y = .31 * (1 - clamp(t * 1.55));
                    this.defenders.visible = t > .07;
                    prop.rotation.z = .52 * Math.sin(t * 6) * Math.exp(-t * .8);
                };
            case 'institutional-conduct':
                box(0, 0, 0, .41, .09, .32, 0x742c26);
                box(0, 0, 0, .405, .066, .332, 0xeddab3);
                return t => { prop.rotation.y = .22 * (1 - clamp(t - .85)); };
            case 'paper-trail':
                this.solid(g, 0, .42, .54, 1.25, .84, .65, 0x4c2e1c);
                box(0, 0, 0, .68, .2, .46, 0x795137);
                box(0, .113, 0, .45, .023, .31, 0xf6dbaf);
                this.panel(prop, 0, 0, .24, .44, .13, 0, ['PENDING'], '#d6b16b', '#3a2114');
                this.panel(prop, 0, .134, .04, .51, .16, 0, ['B-101  ·  DISTRIBUTION'], '#ffe7a5', '#391704').rotation.x = -1.05;
                return t => { prop.position.z = .55 + .45 * clamp(t - .7); };
            case 'hygiene':
                this.solid(g, .36, 1.12, .22, .071, 1.25, .071, 0x355352);
                box(0, 0, 0, .25, .31, .19, 0x518abb);
                for (const h of [-.14, .12]) {
                    box(0, h, 0, .274, .041, .21, 0xcd9843);
                }
                this.pipe(g, .09, 1.06, .44, .128, .146, 0x79543b, 'z');
                const catchArm = this.group(.09, 1.06, .44, 0, g);
                this.solid(catchArm,.149,0,0,.36,.047,.055,0xb23b24);
                return t => {
                    const rise = clamp(t - .38);
                    prop.position.y = .79 + rise * .47;
                    catchArm.rotation.z = -1.32 * (1 - clamp((t - 1.33) * 2));
                };
            case 'hydrodynamics': {
                this.pipe(prop, 0, .26, 0, .41, .1, 0xbd8838, 'z');
                this.pipe(prop, 0, .26, .055, .36, .02, 0xffefbd, 'z');
                this.pipe(prop, 0, 0, 0, .045, .57, 0xb98339);
                const hand = this.group(0, .26, .072, 0, prop);
                this.solid(hand, 0, .053, 0, .02, .19, .02, 0x922819);
                const spray = this.group(0, 0, 0, 0, g);
                this.pipe(g, -.86, .31, .35, .12, .62, 0xbd8838);
                this.pipe(g, -.86, .67, .35, .21, .12, 0x334844);
                for (let i = 0; i < 42; i++) {
                    const f = i / 42;
                    this.solid(spray, -.86 + Math.sin(i * 37) * .25 * f, .7 + f * (1.96 - 2.61 * f),
                        .36 + f * 1.93, .025, .074, .04, i % 2 ? 0xa9ebff : 0x80afda, false, f * 2.71);
                }
                return (t, beat) => {
                    prop.rotation.z = .59 * Math.sin(t * 3);
                    hand.rotation.z = 1.66 * Math.cos(beat * 4);
                    spray.visible = beat > 1.33 && beat < 3.08;
                    spray.position.y = .038 * Math.sin(beat * 47);
                };
            }
            case 'textiles': {
                this.pipe(g, 1.76, 2.44, .42, .09, 4.47, 0x465156, 'x');
                for (const dx of [0, 3.42]) {
                    this.pipe(g, dx, 3.16, .42, .046, 1.46, 0xbc8a44);
                }
                const tray = this.group(0, 0, 0, 0, g);
                this.solid(tray, 0, .926, .42, .63, .06, .42, 0x6a472a);
                this.pipe(tray, 0, 1.71, .19, .038, 1.57, 0x997438);
                this.solid(tray, 0, 2.43, .38, .2, .19, .45, 0x2f3931);
                for (let j = 0; j < 4; j++) {
                    box(0, j * .06, 0, .51, .055, .36, j % 2 ? 0xfff3d7 : 0xaacada);
                }
                return (t, beat) => {
                    tray.position.x = .32 + 3.05 * (1 - clamp(beat * .78)) + 3.05 * clamp(beat - 1.55);
                    prop.position.x = beat < 1.4 ? tray.position.x : .32;
                    prop.position.y = 1 + .16 * clamp((beat - 1.18) * 3);
                };
            }
            case 'thermodynamics': {
                this.pipe(g, .3, 1.3, -1.32, .087, 2.74, 0x9c652f, 'z');
                this.pipe(g, .3, 1.39, .65, .036, .15, 0xb5834a);
                this.pipe(g, .3, 1.47, .65, .046, .28, 0x7c3519, 'x');
                const tea = this.group(.3, 1.12, .75, 0, g);
                this.pipe(tea, 0, 0, 0, .029, .13, 0xa95113);
                this.pipe(g, .3, 1.3, .38, .077, .79, 0xb5834a, 'z');
                this.pipe(g, .3, 1.24, .75, .073, .16, 0xba944d);
                this.pipe(prop, 0, 0, 0, .16, .145, 0xfaf2cf);
                this.pipe(prop, 0, .074, 0, .144, .008, 0x704123);
                this.pipe(prop, 0, -.075, 0, .25, .018, 0xffffff);
                this.pipe(prop, .09, .095, 0, .017, .25, 0xad6c21);
                return (t, beat) => {
                    tea.visible = beat > .4 && beat < 2;
                    prop.position.z = .75 - .4 * clamp(beat - 2);
                    prop.position.y = 1 + .35 * clamp(beat - 2.51);
                };
            }
        }
    }

    line(entry) {
        const { margin, mark } = entry;
        const text = margin <= 0 ? this.remarks[2] : margin < 6000 ? this.remarks[1] :
            mark.count > 1 ? 'Back already? ' + this.remarks[1] : this.remarks[0];
        return '“' + text + '”';
    }

    update(dt, player, session, now) {
        if (this.id === 'textiles') {
            this.root.position.y = this.cast.world.machines.state.coach;
        }
        this.time += dt;
        const entry = session.attendance;
        const t = entry?.age ?? 0;
        const teacher = this.teacher.root.position;
        if (this.id === 'mathematics' && !entry && !this.chalk &&
            Math.hypot(player.position.x - teacher.x, player.position.z - teacher.z) < 8 &&
            !this.cast.world.soundBlocked(player.position, teacher)) {
            this.chalk = this.cast.audio?.play('chalk', { gain: .135, pan: -.14 });
        }
        if (entry && this.chalk) {
            this.cast.audio?.stop(this.chalk, .03);
            this.chalk = null;
        }
        const [hours, mins] = session.getSchoolTime(now).split(':').map(Number);
        this.setClock(hours * 60 + mins);
        this.question.visible = !entry || entry.progress < .45;
        this.answer.visible = !this.question.visible;
        const rig = this.teacher;
        const diff = this.facing - this.writing;
        rig.root.rotation.y = this.writing + Math.atan2(Math.sin(diff), Math.cos(diff)) * clamp(t * 1.1);
        rig.bones.Head.rotation.set(-.41 * Math.sin(PI * clamp(t * .92)), .32 * Math.sin(PI * clamp(t)), 0);
        rig.bones.ArmR.rotation.x = -1.97 + 1.45 * clamp(t * 1.3) + .14 * Math.sin(this.time * 6) * (entry ? .4 : 1);
        if (['anatomy', 'paper-trail'].includes(this.id) && !entry) {
            const turn = Math.atan2(player.position.x - teacher.x, player.position.z - teacher.z);
            const distance = Math.hypot(player.position.x - teacher.x, player.position.z - teacher.z);
            const alpha = clamp((4.5 - distance) / 1.7);
            rig.root.rotation.y = this.facing + alpha * Math.atan2(Math.sin(turn - this.facing), Math.cos(turn - this.facing));
            rig.bones.ArmR.rotation.x = -.43 + .11 * Math.sin(this.time * 2.4);
            rig.bones.ElbowR.rotation.x = -.63 - .2 * Math.cos(this.time);
            rig.bones.Head.rotation.x = .32 * (1 - alpha);
        }
        // Repeat the practical from the player's place, even when they
        // stopped to look around before taking it.
        const beat = entry?.seated ?? 0;
        this.action(t, beat);
        if (this.satchel) {
            this.satchel.root.visible = Boolean(this.cast.satchelSeated);
            this.satchel.bones.Hips.position.y = .446 + .36 * (1 - clamp(t - .2));
            this.satchel.bones.Spine.rotation.x = .22;
        }
        if (this.id === 'mathematics' && entry) {
            rig.bones.Head.rotation.x -= .42 * Math.sin(PI * clamp(t * 1.4));
            rig.bones.Neck.rotation.y = -.63 * Math.sin(PI * clamp(t * 1.34));
        }
        if (this.id === 'thermodynamics') {
            rig.bones.ArmL.rotation.x = -.83 + .32 * Math.sin(beat);
        }
        this.tag.visible = entry?.seated == null;
        if (entry && !this.effect && t > .95) {
            this.effect = true;
            const sounds = { mathematics: 'cloth', latin: 'voices', 'english-composition': 'paper',
                cartography: 'chalk', 'applied-maintenance': 'close', campanology: 'bell',
                'institutional-conduct': 'stamp', 'paper-trail': 'creak', hygiene: 'cloth',
                hydrodynamics: 'roller', textiles: 'cloth', thermodynamics: 'cutlery', anatomy: 'paper' };
            this.cast.world.machines.sound(sounds[this.id], teacher, player, this.id === 'campanology' ? .3 : .25);
        }
        if (entry && entry.progress > .68 && !this.packed) {
            this.packed = true;
            this.cast.audio?.play('chair', { gain: .16, pan: -.33 });
        }
        for (let i = 1; i < this.rigs.length; i++) {
            const a = this.rigs[i], b = a.bones;
            const reaction = Math.sin(PI * clamp((t - i * .117) / 2.2));
            const work = Math.sin(1.46 * this.time + 3.7 * i);
            b.Spine.rotation.x = .13 + .08 * work - .16 * reaction;
            b.Neck.rotation.y = (i % 3 ? .52 : -.44) * reaction;
            b.Head.rotation.y = (i % 3 ? .98 : -.95) * reaction + .13 * work;
            b.Head.rotation.x = .14 + .17 * work - .22 * reaction;
            if (this.id === 'latin') {
                b.Head.rotation.x += .13 * Math.sin(this.time * 8 + i) * (1 - clamp(t * 2 - i * .29));
            }
            if (this.id === 'english-composition' && i === 1) {
                b.Spine.rotation.x = .25;
                b.ArmL.rotation.x = -1.17;
            }
            if (entry && entry.progress > .7) {
                b.Spine.rotation.x += .27 * Math.sin(PI * clamp((entry.progress - .7) * 4 - i * .02));
            }
            b.Chest.rotation.y = .25 * b.Neck.rotation.y;
            b.ArmR.rotation.x = -.57 + .11 * work;
            b.ElbowR.rotation.x = -1.08 - .14 * Math.cos(i + this.time * 3.7);
            if (this.id === 'mathematics' && i === 8) {
                const reach = Math.sin(PI * clamp((t - .25) / 1.64));
                b.Chest.rotation.y -= reach * .78;
                b.ArmR.rotation.z = -reach * 1.15;
                b.ArmR.rotation.x -= reach * .59;
            }
            if (a.book) {
                const raise = clamp((beat - .35 - i * .033) * 2) * (1 - clamp(beat - 3));
                b.ArmL.rotation.x = b.ArmR.rotation.x = -.68 - raise * 1.12;
                b.ElbowL.rotation.x = b.ElbowR.rotation.x = -.96;
                // Use both actual palms so scale, head turns and desk lean
                // never detach a volume from its reader.
                b.ElbowR.updateWorldMatrix(true, false);
                b.ElbowL.updateWorldMatrix(true, false);
                const right = b.ElbowR.localToWorld(a.wrist.set(0, -.32, .026));
                const centre = b.ElbowL.localToWorld(a.book.position.set(0, -.32, .026));
                this.root.worldToLocal(centre.lerp(right, .5));
                centre.y += .045;
                a.book.rotation.y = a.root.rotation.y + b.Chest.rotation.y;
                a.book.rotation.x = -.08 * raise;
            }
            if (a === this.satchel) {
                const sit = clamp(t - .2);
                for (const side of ['L', 'R']) {
                    b['Thigh' + side].rotation.x = -1.5 * sit;
                    b['Shin' + side].rotation.x = 1.51 * sit;
                }
            }
            if (this.id === 'thermodynamics' && beat > 2.5) {
                b.ArmL.rotation.z = -.43 + .25 * Math.sin(14 * this.time + i);
                b.ArmR.rotation.z = -b.ArmL.rotation.z;
            }
        }
    }

    dispose() {
        this.rigs.forEach(rig => rig.dispose());
        super.dispose();
    }
}
