import { Fittings } from './Fittings.js?v=bell-1';
import { foundry } from './Foundry.js?v=bell-1';
import { dressMill } from './Mill.js?v=bell-1';
import { Walker } from './Cast.js?v=morning-1';

const PI = Math.PI;
const brass = 0xc99a53, iron = 0x263e44, cream = 0xeeddbb, red = 0x94382a;
export class Workshop {
    constructor(cast) {
        this.cast = cast;
        this.areas = new Map();
    }

    activate(id) {
        const machines = this.cast.world.machines;
        const kit = new Fittings(this.cast.scene);
        this.areas.set(id, kit);
        kit.actions = [];
        for (const part of machines.parts.filter(p => p.id === id)) {
            this.assemble(kit, part);
        }
        for (const control of machines.controls.filter(c => c.id === id)) {
            this.console(kit, control);
        }
        if (id === 'distribution') {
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
            kit.panel(kit.root, 48.95, 2.35, 38.44, .86, .53, PI, ['U-102', 'RELEASE']);
        } else if (id === 'upper-schools') {
            this.arch(kit, 67.3, 3.24, 98.1, -PI / 2, 2.08, 'LIBRARY   ·   ATLAS LIFT');
        } else if (id === 'great-hall') {
            kit.tick = kit.clock(kit.root, 53.22, 5.43, 35.2, PI / 2, 2.3);
        }
        kit.bake();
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
        k.solid(g, 0, 3, 0, width + .55, .24, .23, 0x56371f);
        k.panel(g, 0, 3.04, .126, width, .32, 0, [title]);
    }

    assemble(k, part) {
        const { w, h, d, finish, detail } = part;
        const g = k.group(part.x, part.top, part.z);
        const box = (...spec) => k.solid(g, ...spec);
        if (detail === 'gate') {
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
            k.panel(g, 0, -.18, -.46, 1.6, .21, PI, ['GAMES    ·    CLEAR THE HURDLE']);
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
            if (detail === 'lift') {
                const pointer = k.group(-.75, 2.35, 1.852, 0, g);
                box(-.75, 2.35, 1.9, .91, .42, .08, iron);
                k.panel(g, -.75, 2.35, 1.85, .86, .36, PI, ['I   II   III   G']);
                k.solid(pointer, 0, -.17, -.024, .084, .096, .024, brass);
                k.actions.push(s => { pointer.position.x = -.42 + (s.liftY + 3.6) * .046; });
                box(0, 3.04, 0, w, .19, d, iron);
                k.panel(g, .67, 2.44, 1.92, 1.8, .32, PI, ['GROUND FLOOR  ·  SECOND OCCURRENCE']);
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
        const name = c.name.replace(/^(upper|lower|near|far) /, '').replace(/-?1$/, '');
        const labels = { points: 'POINTS', dial: '●   /   ◇', pull: 'PRESSURE', vent: 'RESET', regulator: 'STEAM',
            bell: 'CALL', handle: 'GATE', floor: 'TRAVEL', brake: 'DOCK STOP', call: 'CALL DECK', feed: 'BYPASS' };
        if (!plate) {
            k.pipe(g, 0, 1.46, -.04, .031, .24, brass);
        }
        k.panel(g, 0, plate ? .32 : 1.59, .1, .78, .2, 0, [labels[name] || name.toUpperCase()]);
        k.actions.push(s => {
            g.position.y = c.y;
            const engaged = { points: s.teach, dial: s.service, pull: !!s.water, regulator: s.steam,
                brake: s.hold, feed: s.pressure, handle: s.gate, release: s.shortcut }[name];
            handle.rotation.z = engaged ? -.86 : .86;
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
        k.panel(k.root, -14, 4.08, 1.768, 4.6, .34, PI, ['FIRST  COURT     •     PORTER’S  LODGE']);
        k.actions.push(() => {
            if (this.cast.world.school.doorways.some(pair => pair.unlocked) && !k.tomorrow) {
                k.tomorrow = k.panel(k.root, -14, 1.92, -6.14, 4.6, .82, PI, ['TOMORROW', 'NORMAL TIMETABLE']);
                for (const x of [-16.07, -11.93]) {
                    k.solid(k.root, x, 3.22, -6.08, .035, 2.11, .035, brass);
                }
                k.solid(k.root, -14, 1.92, -6.09, 4.78, .92, .08, iron);
                this.arch(k, -14, 0, -15.4, 0, 2.4, 'RETURN');
                k.bake();
            }
        });
    }

    mill(k) {
        dressMill(k, this.cast);
        this.arch(k, 140, 0, 0, PI / 2, 3.4, 'CATALOGUE ROOM     ·     L-002');
        k.tick = k.clock(k.root, 179.65, 4, 0, -PI / 2, 3.7);
    }

    steam(k) {
        foundry(k);
        this.arch(k, 173, -17.6, 50.25, PI, 2.4, 'PUPILS OUT');
    }
}
