import { dressRailway } from './RailwayWorkshop.js?v=railway-1';
import { dressBelfry } from './Belfry.js';
import { Fittings } from './Fittings.js?v=absence-1';
import { foundry } from './Foundry.js?v=absence-1';
import { dressMill } from './Mill.js?v=absence-1';
import { Walker } from './Cast.js?v=morning-1';

const PI = Math.PI;
const DRAWER_ORDER = ['Reed', 'Star', 'Spiral'];
const brass = 0xc99a53, iron = 0x263e44, cream = 0xeeddbb, red = 0x94382a;
export class Workshop {
    constructor(cast) {
        this.cast = cast;
        this.areas = new Map();
    }

    activate(id, level) {
        const machines = this.cast.world.machines;
        const kit = new Fittings(this.cast.scene);
        kit.area = id;
        this.areas.set(id, kit);
        kit.actions = [];
        for (const part of machines.parts.filter(p => p.id === id)) {
            this.assemble(kit, part);
        }
        for (const control of machines.controls.filter(c => c.id === id)) {
            this.console(kit, control);
        }
        if (id === 'bell-tower') {
            dressBelfry(kit, level.definition.platforms);
        } else if (id === 'distribution') {
            this.mill(kit);
        } else if (id === 'boiler-works') {
            this.steam(kit);
        } else if (id === 'gatehouse') {
            this.lodge(kit);
        } else if (id === 'library-gallery') {
            this.arch(kit, 42.16, 0, 54.5, PI / 2, 3.4, 'DISTRIBUTION     ·     B-101');
            for (const side of [-1, 1]) {
                const z = 54.5 + side * 2.19;
                kit.solid(kit.root, 42.01, 1.24, z, .59, 2.48, .83, 0x492c1e);
                for (let j = 0; j < 9; j++) {
                    kit.solid(kit.root, 42.32, .18 + j * .26, z, .06, .233, .78, 0x76432a);
                    kit.solid(kit.root, 42.38, .18 + j * .26, z, .055, .071, .217, brass);
                }
            }
            kit.panel(kit.root, 49.21, 2.78, 40.17, 2.81, .34, -PI / 2, ['ATLAS LIFT    ·    U-102']);
        } else if (id === 'upper-schools') {
            this.arch(kit, 67.3, 3.24, 98.1, -PI / 2, 2.08, 'LIBRARY   ·   ATLAS LIFT');
        } else if (id === 'great-hall') {
            kit.tick = kit.clock(kit.root, 53.22, 5.43, 35.2, PI / 2, 2.3);
        }
        if (id === 'north-teaching' || id === 'east-range') {
            translation(kit, id, this.cast);
        }
        if (id === 'records-stair') {
            this.arch(kit, 207, 0, .55, 0, 1.86, 'GATEHOUSE');
            this.arch(kit, 207, 3.78, 13.4, PI, 1.52, 'HALL   ·   OUT');
            for (let i = 0; i < 5; i++) {
                for (const x of [205.22, 208.78]) {
                    kit.solid(kit.root, x, 2.3 + i * .78, 3.6 + i * 1.7, .15, 1.72, 1.26, 0x502e22);
                    kit.lamp(kit.root, x + (x < 207 ? .085 : -.085), 2.3 + i * .78,
                        3.6 + i * 1.7, .03, 1.52, 1.06, 0xe8c979);
                }
            }
            for (const x of [205.35,208.65]) {
                kit.solid(kit.root, x, 2.89, 6.8, .084, .092, 8.5, brass, false, -.461);
            }
        }
        if (['distribution', 'boiler-works', 'natural-sciences'].includes(id)) {
            for (const door of level.doors) {
                fitJoinery(kit, door);
            }
        }
        if (['railway', 'garden-side', 'school-side'].includes(id)) {
            dressRailway(kit, this.cast);
        }
        this.contacts(kit, id);
        kit.bake();
    }

    contacts(k, id) {
        const story = this.cast.world.story;
        if (!story) {
            return;
        }
        k.contacts = [];
        const sign = (role, prompt, x, y, z) => k.contacts.push({ role, prompt, x, y, z });
        const person = (role, prompt, name, x, y, z, yaw, active = () => true) => {
            const actor = new Walker(this.cast.library.get(name), {
                name: role, points: [[x, z]], facing: yaw, scale: name === 'perry' ? 1 : 1.09
            });
            (k.visitors ??= []).push(actor);
            actor.root.position.y = y;
            k.root.add(actor.root);
            k.contacts.push({ role, prompt, actor });
            const chin = actor.model.getObjectByName('Head');
            const wrist = actor.model.getObjectByName('ElbowR');
            const shoulder = actor.model.getObjectByName('ArmR');
            const hands = actor.model.getObjectByName('HandR');
            if (hands) {
                for (const side of [-1, 1]) {
                    const palm = actor.model.getObjectByName(side > 0 ? 'HandR' : 'HandL');
                    k.solid(palm, .033 * side, -.027, .024, .036, .067, .041, 0xbc875e, true, .38);
                }
            }
            // Tie costume and gesture to the job. The porter's chain,
            // foundry bib and laundered apron move with their wearers.
            const chest = actor.model.getObjectByName('Chest');
            if (role === 'Forewoman' || role === 'Engineer') {
                const bib = role === 'Forewoman' ? cream : 0x794222;
                k.solid(chest,0,.037,.144,.237,.27,.024,bib);
                for (const side of [-1,1]) {
                    k.solid(chest,.088*side,.183,.129,.031,.134,.034,bib,false,0,-side*.27);
                }
                k.solid(chest,0,-.123,.15,.36,.12,.036,bib);
                k.solid(chest,0,.015,.166,.123,.068,.014,role === 'Forewoman' ? 0xa8c5c5 : iron);
                k.solid(chest,.029,.084,.165,.015,.079,.011,0xffebcd);
            } else if (role === 'Porter' || role === 'Keeper') {
                for (let i = -6; i <= 6; i++) {
                    k.pipe(chest,i*.017,.076 + .003*i*i,.159,.02,.024,brass,'z');
                }
                k.pipe(chest,0,.051,.155,.064,.031,brass,'z');
            }
            if (name === 'perry') {
                actor.model.getObjectByName('Spine').rotation.z = -.047;
            }
            k.actions.push((s, t, player) => {
                actor.root.visible = active() && !this.cast.world.debugView;
                if (!actor.root.visible || Math.hypot(player.position.x - x, player.position.z - z) > 19) {
                    return;
                }
                const dt = Math.max(0, Math.min(.08, t - (actor.last ?? t)));
                actor.last = t;
                actor.animate(t + x, dt, 0);
                const bearing = Math.atan2(player.position.x - x, player.position.z - z);
                const d = Math.hypot(player.position.x - x, player.position.z - z);
                const turn = Math.atan2(Math.sin(bearing - yaw), Math.cos(bearing - yaw));
                const face = Math.abs(turn) < 2.45 && d < 3.5;
                actor.release = Math.max(0, (actor.release ?? 0) - dt);
                actor.root.rotation.y = yaw + turn * Math.max(actor.release / .56, face ? .6 : 0);
                chin.rotation.y = face ? turn * .38 : .21 * Math.sin(t + z);
                chin.rotation.x = face ? .04 : .16 + Math.sin(t * 1.8 + x) * .13;
                shoulder.rotation.x = -.39;
                wrist.rotation.x = -.68 - .28 * Math.sin(t * 2 + x);
                if (role === 'Forewoman') {
                    shoulder.rotation.z = -.44 * actor.release / .56;
                    shoulder.rotation.x -= .96 * actor.release / .56;
                }
            });
        };
        if (id === 'gatehouse') {
            const door = k.group(-24, 0, -6.35, 0);
            k.solid(door, 0, 2.71, 0, 2.16, .36, .16, 0x523021);
            k.panel(door, 0, 2.71, .085, 1.96, .31, 0, ['STAFF STAIRS']);
            for (const x of [-1, 1]) {
                k.solid(door, x, 1.28, 0, .13, 2.56, .16, 0x523021);
            }
            person('Porter', 'Ask the porter', 'warden', -25.4, 0, .53, PI, () => story.last === 'paper-trail');
            person('Keeper', 'Ask the porter', 'warden', -25.4, 0, .53, PI, () => story.last !== 'paper-trail');
            k.solid(k.root, -25.4, 2.32, .703, 1.96, .42, .2, 0x523021);
            k.panel(k.root, -25.4, 2.32, .598, 1.89, .36, PI, ['Mr Vale   ·   Porter']);
            for (const [y, w, h] of [[.99,.59,.08],[1.11,.14,.18],[1.27,.28,.14]]) {
                k.pipe(k.root, -24.53, y, -.39, w, h, brass);
            }
            k.solid(k.root, -25.61, .98, -.32, .74, .045, .48, cream);
            for (let i = 0; i < 9; i++) {
                k.solid(k.root, -25.6, 1.005, -.52 + i * .049, .69, .004, .006, iron);
            }
            k.pipe(k.root,-21.72,1.97,-4.98,.054,.174,brass,'x');
            k.pipe(k.root,-21.64,1.94,-4.98,.04,.124,brass);
            k.solid(k.root,-21.71,1.84,-4.98,.026,.21,.03,cream);
            k.panel(k.root, -21.79, 1.53, -4.98, .94, .4, PI / 2, ['Freezer key', 'Kit Perry'], '#e6d29f', '#351c11');
            sign('Hook', 'Read key tag', -21.69, 0, -4.98);
        }
        if (id === 'library-gallery') {
            person('Forms', 'Ask the forms clerk', 'registrar', 44.48, 0, 43.66, 0);
        }
        if (id === 'distribution') {
            person('Forewoman', 'Ask Mrs Pike', 'warden', 142.8, 0, -2.96, -1, () => story.last !== 'textiles');
            person('Forewoman', 'Ask Mrs Pike', 'warden', 146.83, -3.6, -1.58, 1, () => story.last === 'textiles');
        }
        if (id === 'boiler-works') {
            person('Engineer', 'Ask the engineer', 'warden', 170.76, -3.6, 14.83, -1.7);
        }
        if (id === 'natural-sciences') {
            person('Kit IV', 'Ask Kit', 'perry', 232.5, 0, 7.23, -.15, () => story.last !== 'thermodynamics');
            sign('Chart', 'Read freezer chart', 235.58, 0, 6.63);
            sign('Bench', 'Check Bench 4', 242.1, 0, 9.08);
            theatre(k, this, story);
        }
        if (id === 'cold-store') {
            person('Kit IV', 'Ask Kit', 'perry', 205.2, 0, 37.57, .25, () => story.last === 'thermodynamics');
            sign('Index', 'Read freezer chart', 210.3, 0, 48.66);
            for (const [i,name] of DRAWER_ORDER.entries()) {
                sign(name, 'Check ' + name + ' drawer', 210.35 + 2.65 * i, 0, 34.47);
            }
            freezer(k, this, story);
        }
        if (id === 'library-gallery') {
            this.arch(k, 48.86, 0, 61.5, -PI / 2, 2.45, 'NATURAL SCIENCES    ·    N-013');
        }
    }

    deactivate(id) {
        const kit = this.areas.get(id);
        kit?.visitors?.forEach(actor => actor.dispose());
        kit?.actor?.dispose();
        kit?.dispose();
        this.areas.delete(id);
    }

    update(machines, player) {
        for (const [id, kit] of this.areas) {
            kit.root.visible = !machines.world.debugView;
            for (const action of kit.actions) {
                action(machines.state, machines.time, player);
            }
            kit.tick?.(this.minutes || 495);
        }
    }

    arch(k, x, y, z, a, width, title) {
        const g = k.group(x, y, z, a);
        for (const s of [-1, 1]) {
            k.solid(g, s * (width / 2 + .09), 1.5, 0, .18, 3, .21, 0x56371f);
            k.solid(g, s * (width / 2 + .015), 1.5, .06, .04, 3, .09, brass);
        }
        k.solid(g, 0, 3, 0, width + .55, .35, .23, 0x56371f);
        if (title) {
            k.panel(g, 0, 3, .12, width, .3, 0, [title]);
        }
    }

    assemble(k, part) {
        const { w, h, d, finish, detail } = part;
        const g = k.group(part.x, part.top, part.z);
        const box = (...spec) => k.solid(g, ...spec);
        if (detail === 'staff door') {
            box(0, -h / 2, 0, w, h, d, finish);
            box(.64, -1.39, .065, .16, .31, .03, brass);
            k.pipe(g, .64, -1.33, .11, .108, .08, brass, 'z');
            k.pipe(g, .64, -1.46, .082, .039, .01, iron, 'z');
            k.actions.push(() => { g.visible = part.top > 0; });
        } else if (detail === 'insulated') {
            box(0, -1.32, 0, .21, 2.64, 2, finish);
            for (const z of [-.86, .86]) {
                box(-.111, -1.32, z, .034, 2.64, .062, brass);
            }
            box(-.179, -1.31, .58, .12, .48, .042, iron);
            k.solid(k.root, 208, 2.81, part.z, .25, .36, 2.19, iron);
            k.panel(k.root, 207.87, 2.81, part.z, 2.09, .31, -PI / 2,
                [part.name === 'Key' ? 'FREEZER' : 'STAFF ENTRANCE']);
        } else if (detail === 'shutter') {
            const vertical = w < d;
            const face = k.group(0, -h / 2, 0, vertical ? Math.PI / 2 : 0, g);
            const length = Math.max(w, d);
            const count = Math.ceil(length / .143);
            for (let i = 0; i < count; i++) {
                k.solid(face, (i + .5) * length / count - length / 2, 0, 0, .047, h, .08, finish);
            }
            for (const y of [-h / 2 + .1, .15, h / 2 - .1]) {
                k.solid(face, 0, y, 0, length, .11, .105, brass);
            }
        } else if (detail === 'gate') {
            for (let i = 0; i < 13; i++) {
                const x = (i - 6) * .3;
                box(x, -1.32, 0, .036, 2.64, .084, iron);
                for (let j = 0; j < 4; j++) {
                    box(x, -.32 - j * .66, .05, .041, .71, .02, brass, false, 0, (i % 2 ? 1 : -1) * .43);
                }
            }
        } else if (detail === 'books') {
            box(0, -1.3, 0, .46, 2.6, 2.3, 0x59381e);
            for (let i = 0; i < 6; i++) {
                for (let j = 0; j < 21; j++) {
                    box(-.236, -.25 - .4 * i, (j - 10) * .101, .05, .28 + .061 * Math.sin(j * i), .096,
                        [0x60241b, 0x3c5844, 0x955221, 0x253846][(i + j) % 4]);
                }
            }
        } else if (detail === 'trolley') {
            box(0, -.15, 0, w, .3, d, finish);
            for (const i of [-1, 1]) {
                box(0, -.07, i * .435, w, .047, .024, brass);
                for (const j of [-1, 1]) {
                    k.pipe(g, j * 1.31, -.45, i * .38, .32, .1, iron, 'z');
                    k.pipe(g, j * 1.31, -.45, i * .38, .13, .12, brass, 'z');
                }
            }
            for (const z of [-.26, .26]) {
                box(-1.57, .176, z, .057, .48, .061, brass);
            }
            k.pipe(g, -1.57, .411, 0, .061, .62, 0x31271e, 'z');
            for (let i = 0; i < 4; i++) {
                const z = -.305 + .191 * i;
                box(-.27, .053, z, 1.67, .094, .164, 0xc59755);
                k.pipe(g, .91, .05, z, .085, .69, 0x3a302a, 'x');
                box(.34, .102, z, .113, .01, .16, 0x932b21);
            }
        } else {
            box(0, -h / 2, 0, w, h, d, finish);
            for (const side of [-1, 1]) {
                box(side * (w / 2 - .08), .005, 0, .11, .012, d, brass);
                box(0, .005, side * (d / 2 - .1), w - .25, .012, .15, 0xffcc62);
                if (detail === 'lift' || detail === 'carrier') {
                    for (const dir of [-1, 1]) {
                        k.pipe(g, side * (w / 2 - .06), 1.5, dir * (d / 2 - .07), .082, 3, iron);
                    }
                    box(side * (w / 2 - .06), 2.94, 0, .11, .12, d, brass);
                }
            }
            for (let j = 0; j < d * 3; j++) {
                box(0, .006, j / 3 - d / 2 + .15, w - .45, .011, .018, iron);
            }
            if (detail === 'carrier') {
                // Repeat the selected load on the moving front crossbar.
                box(0, 2.89, -1.93, w, .14, .12, iron);
                const tag = k.group(0, 2.65, -1.93, PI, g);
                k.solid(tag, 0, 0, 0, .82, .41, .075, cream);
                const stripe = x => {
                    const band = k.group(x, 0, 0, 0, tag);
                    k.solid(band, 0, 0, .042, .095, .4, .018, 0x752a1d);
                    return band;
                };
                const left = stripe(0), right = stripe(.105);
                k.actions.push(s => {
                    right.visible = s.teach === s.heldLoad;
                    left.position.x = right.visible ? -.105 : 0;
                });
            }
            if (detail === 'lift') {
                // Keep the indicator against the roof, above the landing crest.
                const dialY = 2.68;
                const pointer = k.group(.54, dialY, 1.852, 0, g);
                box(0, dialY, 1.9, 1.84, .42, .08, iron);
                k.panel(g, 0, dialY, 1.85, 1.79, .36, PI, ['Laundry    Ground    Ground']);
                k.solid(pointer, 0, -.17, -.024, .084, .096, .024, brass);
                k.actions.push(s => { pointer.position.x = .56 + (s.liftY + 3.6) * .08; });
                box(0, 3.04, 0, w, .19, d, iron);
                for (const x of [-.78, .78]) {
                    k.pipe(g, x, 2.92, 1.9, .046, .12, brass);
                }
                for (const side of [-1, 1]) {
                    box(side * 1.87, .97, 0, .06, .07, 4, brass);
                }
            }
        }
        k.actions.push(() => g.position.set(part.x, part.top, part.z));
    }

    console(k, c) {
        const g = k.group(c.x, c.y, c.z, c.angle);
        const dial = c.kind === 'dial';
        const plate = c.kind === 'plate';
        if (plate) {
            k.solid(g, 0, .015, 0, 1.26, .03, 1.21, brass);
        } else {
            k.pipe(g, 0, .54, 0, .13, 1.08, iron);
            k.pipe(g, 0, .05, 0, .41, .1, iron);
            k.solid(g, 0, 1.04, 0, .51, .57, .15, iron);
            k.pipe(g, 0, 1.06, .09, .41, .07, brass, 'z');
            k.pipe(g, 0, 1.06, .14, .32, .045, dial ? cream : red, 'z');
        }
        const handle = k.group(0, 1.06, .19, 0, g);
        if (c.kind === 'lever' || dial) {
            k.solid(handle, 0, .18, 0, .048, .46, .064, dial ? iron : brass);
            k.pipe(handle, 0, .39, 0, .09, .21, red, 'x');
        }
        const name = c.name.replace(/^(upper|middle|lower|near|far) /, '').replace(/-?1$/, '');
        const labels = {
            points: 'POINTS', pull: 'PUMP', vent: 'RESET', regulator: 'STEAM', through: 'EXPRESS',
            bell: 'CALL', handle: 'GATE', floor: 'GROUND', brake: 'BRAKE', call: 'CALL', feed: 'PISTON',
            'dispatch points': 'RETURN', return: 'CALL', bleed: 'BLEED', release: 'RELEASE'
        };
        if (plate) {
            const face = k.panel(g, 0, .032, 0, .96, .47, 0, ['CALL'], '#402517');
            face.rotation.x = -PI / 2;
        } else {
            const selector = name === 'dial';
            const width = selector ? 1.31 : name === 'dispatch points' ? .7 : .62;
            k.pipe(g, 0, 1.46, -.04, .042, .32, brass);
            k.solid(g, 0, 1.65, -.035, width + .036, .275, .102, brass);
            k.panel(g, 0, 1.65, .02, width, .237, 0, [selector ? 'Tank    Gate    Wash' :
                labels[name] ?? name.toUpperCase()], '#153d38');
            if (selector) {
                for (const [i, colour] of [0x39849a, brass, 0xbc6b45].entries()) {
                    k.pipe(g, (i - 1) * .402, 1.51, .025, .065, .038, colour, 'z');
                }
            }
        }
        k.actions.push(s => {
            g.position.y = c.y;
            const engaged = { points: s.teach, catch: s.latched, through: s.express, bleed: s.bled, pull: !!s.water, regulator: s.steam,
                brake: s.hold, feed: s.pressure, handle: s.gate, release: s.shortcut }[name];
            handle.rotation.z = name === 'dial' ? { '': Math.PI, tank: .86, bolt: 0, wash: -.86 }[s.circuit] :
                engaged ? -.86 : .86;
        });
    }

    lodge(k) {
        const part = this.cast.world.machines.parts.find(p => p.name === 'barrow');
        const actor = new Walker(this.cast.library.get('warden') ?? this.cast.library.get('marsh'),
            { name: 'Groundsman', points: [[-13, -3.2]], facing: PI / 2, scale: 1.07 });
        k.actor = actor;
        k.root.add(actor.root);
        k.actions.push((s, t) => {
            actor.root.position.x = part.x - 2.04;
            actor.animate(t, .016, .018 * Math.abs(Math.cos(t * 1.24)));
            actor.model.getObjectByName('ArmR').rotation.x = -.83;
            actor.model.getObjectByName('ArmL').rotation.x = -.83;
        });
        const clip = k.group(-14,0,-6.1, PI);
        k.panel(clip,0,2.59,.074,4.6,.82,0,['Comparative Anatomy   ·   N-013', 'Natural Sciences via the Library']);
        k.solid(clip,0,2.59,0,4.78,.92,.085,iron);
        for (const x of [-2.07,2.07]) {
            k.solid(clip,x,3.74,0,.035,1.81,.035,brass);
        }
        k.actions.push(() => {
            clip.visible = this.cast.world.story?.last === 'anatomy';
            if (this.cast.world.school.doorways.some(pair => pair.unlocked) && !k.tomorrow) {
                k.tomorrow = true;
                this.arch(k, -14, 0, -15.4, 0, 2.4, 'RETURN');
                k.bake();
            }
        });
    }

    mill(k) {
        k.author = 'Mill';
        dressMill(k, this.cast);
        k.author = 'Workshop';
        this.arch(k, 140, 0, 0, PI / 2, 3.4, 'CATALOGUE ROOM     ·     L-002');
        k.tick = k.clock(k.root, 179.65, 4, 0, -PI / 2, 3.7);
    }

    steam(k) {
        k.author = 'Foundry';
        foundry(k);
        k.author = 'Workshop';
        this.arch(k, 181.38, -17.6, 26.5, -PI / 2, 2.3, 'FREEZER');
        this.arch(k, 173, -17.6, 50.25, PI, 2.4);
        k.solid(k.root, 175.32, -15.96, 50.8, 1.14, .37, .24, 0x472414);
        k.panel(k.root, 175.32, -15.96, 50.672, 1.08, .31, PI, ['EXIT  →']);
    }
}

function translation(k, id, cast) {
    const reverse = id === 'east-range';
    const frame = k.group(reverse ? 20.9 : 63, 0, reverse ? 32.57 : 71.09);

    k.actions.push(() => {
        frame.visible = cast.enabled && cast.open;
    });
    for (const side of [-1, 1]) {
        k.solid(frame, side, 1.22, 0, .2, 2.44, .21, 0x654226);
        k.solid(frame, side, 1.19, .108, .04, 2.38, .02, brass);
    }
    k.solid(frame, 0, 2.61, 0, 2.22, .46, .22, 0x5d3523);
    k.panel(frame, 0, 2.61, .12, 2.06, .37, 0, [reverse ? 'TRANSLATION  ·  IN' : 'TRANSLATION  ·  OUT']);
    if (reverse) {
        return;
    }
    const g = k.root;
    // Balustrade and diagonal braces locate the gallery in the court.
    for (let j = 0; j < 5; j++) {
        const x = 54.68 + 2.64 * j;
        k.solid(g,x,3.01,57.23,.17,3.6,.26,0x523826);
        k.solid(g,x,4.64,57.87,.141,.127,1.62,brass);
        k.solid(g,x,4,57.87,.139,.123,1.69,iron,false,-.81);
        k.solid(g,x,1.26,57.38,.42,.12,.39,0x876444);
        k.solid(g,x,2.14,63.88,.084,1.82,.096,0x72442f);
    }
    k.solid(g,60,4.77,57.96,12,.073,1.72,0x4a534c);
    k.solid(g,60,4.67,58.79,12,.193,.123,0x5b371e);
    k.solid(g, 60.8, 3.78, 61.4, 2.22, .46, .27, 0x654226);
    for (const side of [-1, 1]) {
        const angle = side < 0 ? PI : 0;
        k.panel(g, 60.8, 3.78, 61.4 + side * .143, 1.78, .35, angle, [side < 0 ? 'IN' : 'OUT']);
        for (const x of [59.8, 61.8]) {
            k.solid(g, x, 2.4, 61.4 + side * .14, .044, 2.34, .025, brass);
            for (const y of [1.31, 3.44]) {
                k.solid(g, x, y, 61.4 + side * .136, .27, .12, .1, 0x97673b);
            }
        }
    }
    for (let i = 0; i < 17; i++) {
        const a = i * PI / 16;
        k.solid(g, 59.85 - 1.26 * Math.sin(a), 1.205, 61.4 - 1.26 * Math.cos(a),
            .236, .007, .35, i % 3 ? 0x5b3a2e : 0x4b3228, false, 0, 0, a);
    }
    k.solid(g, 63.41, 1.94, 63.79, 3.43, .59, .06, 0x523523);
    k.panel(g, 63.41, 1.94, 63.754, 3.34, .52, PI, ['Pupils entering by the exit are', 'reminded to leave by the entrance.']);
    for (let i = 0; i < 14; i++) {
        k.solid(g, 54.64 + i * .44, 3.1, 72.78, .44, .09, 1.39, i % 2 ? 0x943727 : cream, false, -.21);
        k.solid(g, 54.64 + i * .44, 2.89, 72.11, .44, .16, .06, i % 2 ? 0x943727 : cream);
    }
    for (let i = 0; i < 8; i++) {
        k.solid(g, 54.21 + i * .94, 1.96, 73.45, .055, 2.3, .21, iron);
    }
    k.solid(g, 57.5, 2.41, 73.46, 6.97, .065, .21, iron);
    k.panel(g, 57.83, 3.42, 73.28, 3.47, .44, PI, ['H-002     •     LATIN']);
    for (const x of [54.31, 65.69]) {
        k.solid(g, x, 2.5, 60.54, .16, .08, 6.9, brass);
    }
    k.solid(g, 60, 2.434, 63.91, 11.75, .06, .18, brass);
    for (let i = 0; i < 12; i++) {
        k.solid(g, 54.5 + i, 1.8, 63.833, .044, 1.18, .035, brass);
    }
    // A battered plaster Caesar under the striped awning.
    const bust = k.group(60.4, 1.12, 71.09, PI);
    for (const [y,w,h,d] of [[.04,.8,.09,.8],[.19,.69,.27,.35],[.4,.23,.26,.23],[.65,.36,.45,.38],[.89,.4,.09,.41]]) {
        k.solid(bust, 0, y, 0, w, h, d, 0xe1cfaa, true);
    }
    k.solid(bust, 0, .635, .19, .06, .16, .08, 0xc4b392);
    for (const side of [-1, 1]) {
        k.solid(bust, side * .077, .71, .16, .094, .036, .05, 0x85735c, false, 0, side * .2);
    }
}


function fitJoinery(k, { definition: d, panel }) {
    const surround = k.group(d.x, d.y, d.z, d.axis === 'x' ? PI / 2 : 0);
    for (const dir of [-1, 1]) {
        const frame = k.group(0, 0, 0, dir === 1 ? 0 : PI, surround);
        for (const side of [-1, 1]) {
            k.solid(frame, side * .97, 1.24, .099, .145, 2.48, .117, 0x45261b);
            k.solid(frame, side * .915, 1.23, .153, .03, 2.46, .036, 0xaf7949);
            k.solid(frame, side * .97, .136, .151, .161, .272, .051, 0x533321);
        }
        k.solid(frame, 0, 2.51, .103, 2.091, .129, .142, 0x593120);
        k.solid(frame, 0, 2.584, .118, 2.176, .039, .194, 0xa87440);
        const leaf = k.group(0, 0, 0, dir === 1 ? 0 : PI, panel);
        for (const side of [-1, 1]) {
            for (const [height, y] of [[1.1, .52], [.71, -.55]]) {
                for (const [inset, colour] of [[0, 0x4b2918], [.036, 0xb17b47], [.064, 0x633920]]) {
                    k.solid(leaf, side * .38, y, .061 + inset * .28, .69 - inset, height - inset, .013, colour);
                }
                for (let j = 0; j < 7; j++) {
                    k.solid(leaf, side * .38 + (j - 3) * .083, y, .093, .081, height - .166, .015,
                        [0x895232, 0x824929, 0x895332][j % 3]);
                }
            }
        }
        k.solid(leaf, 0, -1.095, .074, 1.72, .197, .021, 0xad7e43);
        for (let i = -4; i <= 4; i++) {
            k.pipe(leaf, .203 * i, -1.092, .087, .022, .012, 0x533726, 'z');
        }
        for (const y of [-.91, .92]) {
            k.solid(leaf, -.81 * dir, y, .095, .165, .23, .046, iron);
            k.pipe(leaf, -.897 * dir, y, .093, .047, .268, brass);
        }
        k.solid(leaf, .779 * dir, -.141, .09, .113, .27, .048, 0x45251c);
        k.pipe(leaf, .782 * dir, -.094, .136, .069, .115, brass, 'z');
        k.pipe(leaf, .702 * dir, -.094, .194, .042, .217, 0xf8cb7e, 'x');
    }
}

// Use one set of marks for the posted chart, the notebook and the drawers.
function drawerMark(ctx, name, x, y, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    ctx.lineWidth = .16;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#115148';
    ctx.beginPath();
    if (name === 'Spiral') {
        for (let i = 0; i <= 96; i++) {
            const a = i * Math.PI / 21;
            ctx.lineTo((i + 5) / 100 * Math.cos(a), (i + 5) / 100 * Math.sin(a));
        }
    } else if (name === 'Star') {
        for (let i = 0; i < 10; i++) {
            const a = i * Math.PI / 5;
            const radius = i % 2 ? .45 : 1;
            ctx.lineTo(radius * Math.sin(a), -radius * Math.cos(a));
        }
        ctx.closePath();
    } else {
        for (const side of [-1, 0, 1]) {
            ctx.moveTo(side * .56, .94);
            ctx.lineTo(side * .56, -.51);
            ctx.moveTo(side * .56, -.3);
            ctx.ellipse(side * .56, -.55, .12, .32, 0, 0, 2 * PI);
        }
    }
    ctx.stroke();
    ctx.restore();
}

function allocationChart(k, parent, x, z, yaw) {
    const g = k.group(x, 1.67, z, yaw, parent);
    k.solid(g, 0, 0, -.074, 1.53, 1.03, .13, 0x552c1e);
    const chart = k.panel(g, 0, 0, 0, 1.47, .97, 0, [], '#faefd0', '#34261a', (ctx, w, h) => {
        ctx.font = 'bold 36px Georgia';
        ctx.fillText('Freezer drawers', w / 2, .16 * h);
        ctx.fillRect(.07 * w, .26 * h, .86 * w, 2);
        ctx.font = '32px Georgia';
        ctx.textAlign = 'left';
        for (const [i, [bench, name]] of DRAWERS.entries()) {
            const y = h * (.385 + i * .226);
            ctx.fillText('Bench ' + bench, .13 * w, y);
            drawerMark(ctx, name, .53 * w, y, 24);
            ctx.fillText(name, .66 * w, y);
        }
    });
    chart.inscription.lines = ['Freezer drawers', ...DRAWERS.map(([n, name]) => 'Bench ' + n + ' · ' + name)];
}

function specimen(k, parent, x, y, z, yaw = 0, scale = 1) {
    const g = k.group(x, y, z, yaw, parent);
    g.scale.setScalar(scale);
    const jar = new THREE.Mesh(k.own(new THREE.CylinderGeometry(.197,.204,.423,20)),
        k.own(new THREE.MeshPhongMaterial({ color: 0xbbe9dd, transparent: true, opacity: .24,
            depthWrite: false, shininess: 83, specular: 0xdafcff })));
    jar.position.y = .258;
    g.add(jar);
    k.pipe(g, 0, .027, 0, .42, .054, 0x375251);
    k.pipe(g, 0, .485, 0, .417, .043, brass);
    k.pipe(g, 0, .523, 0, .355, .024, 0x634020);
    k.solid(g, 0, .481, .183, .051, .122, .02, 0x84291e);
    k.solid(g, 0, .147, -.017, .227, .139, .256, 0x53632b, true, -.38);
    k.solid(g, 0, .216, .064, .221, .087, .153, 0x788b42, true);
    k.solid(g, 0, .184, .07, .171, .031, .154, 0xd5c588, true);
    for (const side of [-1,1]) {
        k.solid(g, side * .063, .262, .11, .044, .043, .045, 0xb8994a, true);
        k.pipe(g, side * .063, .265, .132, .021, .009, 0x172310, 'z');
        k.solid(g, side * .119, .106, -.039, .083, .098, .171, 0x798344, true, .21);
        k.solid(g, side * .089, .122, .085, .028, .136, .025, 0x7f8745, true, -.64, side * .23);
        for (let i = -1; i <= 1; i++) {
            k.solid(g, .099 * side + i * .013, .061, .118, .008, .008, .037, 0x975d28, false, 0, 0, i * .32);
        }
    }
    return g;
}

function theatre(k, workshop, story) {
    const g = k.root;
    const box = (...args) => k.solid(g, ...args);
    workshop.arch(k,225.74,0,10,PI/2,2.45,'LIBRARY   ·   L-002');
    workshop.arch(k,230,0,2.71,0,2.2,'FREEZER STAIRS');
    workshop.arch(k,250.5,3.24,2.71,0,2.42,'SPECIMENS ONLY');
    k.panel(g,235.82,2.17,13.42,3.85,.51,-PI/2,['N-013    ·    COMPARATIVE ANATOMY'], '#5a281b');
    allocationChart(k, g, 235.71, 6.63, -PI / 2);
    const window = k.group(253.84,4.83,10,-PI/2);
    k.pipe(window,0,0,0,5.76,.29,0x331d16,'z');
    const sky = new THREE.Mesh(k.own(new THREE.CircleGeometry(2.61,72)), k.own(new THREE.MeshBasicMaterial({ color: 0xecdda6 })));
    sky.position.z = .16;
    window.add(sky);
    for (const [radius, metal] of [[2.64,brass],[2.23,iron],[.91,iron],[.31,brass]]) {
        const ring = new THREE.Mesh(k.own(new THREE.TorusGeometry(radius,.057,8,68)),
            k.own(new THREE.MeshPhongMaterial({ color: metal, shininess: 53 })));
        ring.position.z = .21;
        window.add(ring);
    }
    for (let i = 0; i < 24; i++) {
        const spoke = k.group(0,0,.22,0,window);
        spoke.rotation.z = i * PI / 12;
        const end = i % 2 ? 2.22 : .34;
        k.solid(spoke,0,1.31 + end / 2,0,.047,2.62 - end,.07,iron);
        if (i % 2 === 0) {
            k.solid(spoke,0,2.41,0,.21,.21,.044,0x558f90,false,0,PI/4);
            k.solid(spoke,0,1.46,0,.14,.14,.048,0x941e16,false,0,PI/4);
        }
    }
    for (let i = 0; i < 8; i++) {
        const x = 226.79 + i * 3.64;
        box(x,7.63,10,.26,.34,16,0x3d2417);
        for (const z of [2.25,17.75]) {
            box(x,3.86,z,.32,7.72,.35,0x47271b);
            box(x,.46,z,.44,.92,.5,0x302015);
            for (const h of [1.06,5.11,7.33]) {
                box(x,h,z,.47,.112,.51,brass);
            }
        }
        for (const z of [5.72,14.28]) {
            k.pipe(g,x,6.37,z,.034,2.4,iron);
            k.pipe(g,x,5.21,z,.71,.15,0x416150);
            k.lamp(g,x,5.06,z,.45,.18,.46,0xffd988);
        }
    }
    for (const z of [5.7,14.36]) {
        for (const y of [.25,1.02,1.78,2.54]) {
            box(226,y,z,.94,.087,4.48,0x45261a);
            if (y < 2) {
                for (let j = -2; j <= 2; j++) {
                    specimen(k,g,226.13,y+.051,z+j*.79,1.27+j*.26,.87+.13*Math.sin(j*7+y));
                }
            }
        }
    }
    // The reverse view from the public aisle needs the same landmarks
    // as the high landing. Draw the six specimen plates on aged paper.
    for (const side of [-1, 1]) {
        const z = side < 0 ? 2.13 : 17.87;
        const yaw = side < 0 ? 0 : PI;
        for (let j = 0; j < 7; j++) {
            if (side > 0 && j === 1) {
                continue;
            }
            const frame = k.group(228.61 + j * 3.64, 0, z, yaw);
            k.solid(frame,0,.74,0,3.42,1.48,.098,0x4b281d);
            for (const x of [-1.14,0,1.14]) {
                k.solid(frame,x,.76,.055,1.01,1.19,.053,0x845136);
                k.solid(frame,x,.76,.085,.9,1.05,.042,0x543020);
            }
            k.solid(frame,0,1.53,.052,3.58,.062,.19,brass);
            k.solid(frame,0,5.14,.04,3.58,.14,.16,0x573726);
            if ((j % 2 === 0 || j === 3) && !(j === 6 && side < 0)) {
                k.solid(frame,0,3.46,.12,2.05,2.8,.14,0x452316);
                const n = (j + (side > 0 ? 1 : 0)) % 3;
                const illustration = [['RANA', 'Common frog'], ['HELIX', 'Garden snail'], ['PINUS', 'Scots pine']][n];
                const plate = k.panel(frame,0,3.46,.202,1.91,2.66,0,[],'#dac791','#654224',(ctx,w,h) => {
                    ctx.save();
                    ctx.translate(w*.5,h*.49);
                    ctx.scale(w/460,h/625);
                    ctx.fillStyle = '#553c2a';
                    ctx.font = 'bold 28px Georgia';
                    ctx.fillText(illustration[0],0,-238);
                    ctx.font = 'italic 19px Georgia';
                    ctx.fillText(illustration[1],0,238);
                    ctx.strokeStyle = '#634930';
                    const oval = (x,y,a,b,turn,fill) => {
                        ctx.beginPath();
                        ctx.ellipse(x,y,a,b,turn,0,PI*2);
                        ctx.fillStyle = fill;
                        ctx.fill();
                        ctx.stroke();
                    };
                    if (!n) {
                        for (const dir of [-1,1]) {
                            oval(dir*102,94,41,107,dir*.56,'#676738');
                            oval(dir*87,-25,21,86,-dir*.94,'#adb16d');
                            for (let t = -1; t <= 1; t++) {
                                oval(dir*(159+t*16),-88,6,29,dir*t*.68,'#9b803e');
                            }
                        }
                        oval(0,2,81,126,0,'#7b8144');
                        oval(0,-104,86,56,0,'#a2a55b');
                        for (const dir of [-1,1]) {
                            oval(dir*55,-144,17,16,0,'#c59137');
                            oval(dir*55,-144,12,7,0,'#311f12');
                        }
                        for (let i = 0; i < 18; i++) {
                            oval(Math.sin(i*7)*49,-58+9*i,6,9,.41*i,'#474626');
                        }
                    } else if (n === 1) {
                        oval(0,93,177,33,0,'#757146');
                        oval(-16,-21,134,118,0,'#c29055');
                        ctx.beginPath();
                        for (let i = 0; i < 300; i++) {
                            ctx.lineTo(-16+i*.443*Math.cos(i*.063),-21+i*.373*Math.sin(i*.063));
                        }
                        ctx.lineWidth = 8;
                        ctx.stroke();
                    } else {
                        for (let i = 0; i < 14; i++) {
                            for (const d of [-1,1]) {
                                oval(d*(48-2*i),158-i*22,14,81,d*(.89-i*.039),i%2 ? '#536535' : '#848243');
                            }
                        }
                    }
                    ctx.restore();
                });
                plate.inscription.lines = illustration;
            }
        }
    }
    for (let i = 0; i < 18; i++) {
        box(250.55,3.16-i*.18,6.05+i*.46,3.09,.021,.062,brass);
    }
    k.solid(g, 242.13, .67, 9.034, 1.14, .32, .06, 0x56371f);
    k.panel(g, 242.13, .67, 9.068, 1.08, .28, 0, ['Bench 4'], '#f2d18a', '#412319');
    k.pipe(g,242.16,.922,8.73,.5,.086,brass);
    const present = specimen(k,g,242.16,.967,8.73);
    k.actions.push(() => { present.visible = Boolean(story.flags.placed); });
}

function freezer(k, workshop, story) {
    const g = k.root;
    workshop.arch(k,202.69,0,40,PI/2,2.3,'G   ·   BOILERS');
    workshop.arch(k,205,0,33.72,0,2.2,'PREPARATION   ·   N-013');
    workshop.arch(k,202.69,0,46,PI/2,1.86,'GATEHOUSE');
    workshop.arch(k,217.29,0,40,-PI/2,2.42,'SPECIMENS ONLY');
    allocationChart(k,g,210.3,48.67,PI);
    for (const [i, label] of DRAWER_ORDER.entries()) {
        const x = 210.35 + 2.65 * i;
        for (const y of [.28,.79,1.27,2.37]) {
            k.solid(g,x,y,34.38,2.17,.42,.11,0x335761);
            k.solid(g,x,y,34.43,2.09,.37,.075,0x8ba8ae);
            if (y !== 1.27) {
                k.pipe(g,x,y,34.53,.053,.62,brass,'x');
            }
        }
        k.solid(g,x,1.55,34.57,2.15,.08,.57,iron);
        k.solid(g,x,1.87,34.401,2.13,.57,.08,0x183640);
        const sample = specimen(k,g,x,1.6,34.66);
        const plate = k.panel(g, x, 1.27, 34.473, 1.09, .32, 0, [], '#f3e8c9', '#153737', (ctx, w, h) => {
            drawerMark(ctx, label, .21 * w, .5 * h, .3 * h);
            ctx.font = 'bold 68px Georgia';
            ctx.fillText(label, .62 * w, h * .52);
        });
        plate.inscription.lines = [label];
        k.actions.push(() => { sample.visible = story.bag.Case !== label; });
        k.lamp(g,x,2.168,34.63,1.88,.04,.36,0xe5ffff);
    }
    for (let i = 0; i < 6; i++) {
        const z = 34.2 + i * 2.68;
        k.solid(g,210,3.44,z,15.88,.13,.28,iron);
        for (const x of [204,211,215]) {
            k.lamp(g,x,3.36,z,2.59,.058,.18,0xc0efff);
        }
        for (const h of [.23,2.83]) {
            k.pipe(g,217.75,h,z,.13,2.7,0x35535c,'z');
        }
    }
    const freight = k.group(217.59,1.32,40);
    k.solid(freight,0,0,0,.119,2.64,2.47,0x234246);
    k.panel(freight,-.081,.36,0,1.98,.41,-PI/2,['Closed until dismissal']);
    k.actions.push(() => { freight.visible = story.last === 'thermodynamics'; });
}
