const DRAWERS = [[4, 'Spiral'], [5, 'Reed'], [6, 'Star']];

// Possessions travel with the pupil. Notes survive a retry, the physical
// transactions rewind to the last dismissal. No dialogue node grants a mark.
class Casebook {
    constructor() {
        this.restart();
    }

    restart() {
        this.notes = new Map();
        this.hints = {};
        this.bag = {};
        this.flags = {};
        this.last = null;
        this.latin = null;
    }

    begin(lesson) {
        if (lesson === this.last) {
            this.bag = { ...this.save.bag };
            this.flags = { ...this.save.flags };
        } else {
            if (!this.last && ['hygiene', 'hydrodynamics', 'textiles', 'thermodynamics', 'anatomy', 'geography', 'botany'].includes(lesson)) {
                this.flags.filed = true;
            }
            if (['geography', 'botany'].includes(lesson)) {
                this.flags.unfolded = true;
            }
            if (lesson === 'anatomy') {
                this.clip();
            }
            this.last = lesson;
            this.save = { bag: { ...this.bag }, flags: { ...this.flags } };
        }
        if (lesson === 'latin') {
            this.latin = null;
        }
    }

    note(source, text) {
        this.notes.set(text, source);
        return text;
    }

    passage(time, gallery) {
        this.latin ??= { time, gallery };
    }

    attendance(lesson, time, end) {
        if (lesson === 'latin') {
            this.passage(time, false);
            Object.assign(this.latin, { roll: time, end });
        }
        if (lesson === 'institutional-conduct') {
            this.note('Conduct', this.dispute());
        }
    }

    dispute() {
        const way = this.latin?.gallery ? 'the gallery' : 'Library Court';
        return (this.latin ? 'I went via ' + way + ' to H-002. ' : '') + 'Records has me down as absent from Latin.';
    }

    get staffDoorOpen() {
        return this.last === 'paper-trail' ? !!this.flags.stair :
            this.last === 'anatomy' && !!this.flags.service;
    }

    permits(id, machine) {
        if (id === 'paper-trail') {
            return Boolean(this.flags.filed);
        }
        if (id === 'anatomy') {
            return Boolean(this.flags.placed);
        }
        if (id === 'textiles') {
            return machine.docked;
        }
        return true;
    }

    notebook(day) {
        const pages = day.snapshot().lessons.filter(row => row.schedule.roomId !== 'anatomy' || this.flags.unfolded);
        const text = pages.map(({ schedule, roomNumber, status }) => {
            // The room sign may name a different subject (C-104, History Studies).
            const room = schedule.destinationLabel?.includes(' · ') ? roomNumber : schedule.destinationLabel ?? roomNumber;
            return (status === 'active' ? '• ' : '') + schedule.startTime + '   ' + room + ' · ' + schedule.className + (schedule.landmark ? ' · ' + schedule.landmark : '');
        }).join('\n');
        return ['Pocket timetable', text, [
            ['Pockets & notes', () => this.pages()],
            [this.flags.unfolded ? 'Read clipped line' : 'Lift the brass clip', () => this.clip()],
            ['A hint for this journey', () => this.hint(day.lessonId)]
        ]];
    }

    pages() {
        const items = Object.entries(this.bag).map(([key, text]) => key === 'Case' ? 'Frog case · ' + text : text);
        const notes = [...this.notes.entries()].reverse()
            .filter(([, who]) => !this.flags.filed || !['Registrar', 'Correction Slip', 'Book Office', 'Conduct'].includes(who))
            .map(([text, who]) => who + '   —   ' + text);
        if (this.flags.corrected) {
            notes.unshift('Registrar   —   Present for Latin.');
        }
        return ['Pockets & notes', (items.join('\n') || 'Pockets empty') + '\n\n' + (notes.join('\n') || 'No notes yet.'), []];
    }

    clip() {
        this.flags.unfolded = true;
        return ['Under the clip', this.note('Timetable', 'Comparative Anatomy · N-013 · Bench 4. Bring your own frog.'), []];
    }

    objective() {
        if (this.last === 'paper-trail' && !this.flags.filed) {
            return this.bag.Counterfoil ? 'Give the stamped copy to the registrar.' :
                this.flags.informed ? 'Ask at the Gatehouse for a stamped copy of the Latin register.' : 'You’re marked absent from Latin.';
        }
        if (this.last === 'anatomy' && !this.flags.placed) {
            if (this.bag.Case) {
                return this.flags.mismatch ? 'Kit can swap your case in Preparation.' : 'Frog case · ' + this.bag.Case;
            }
            return this.flags.service ? 'The staff stairs lead to the freezer.' :
                this.bag.Key ? 'You have the freezer key.' : 'Bring your own frog.';
        }
        return '';
    }

    hint(id) {
        const clues = {
            mathematics: ['Find S-001.', 'Look for the East Range.', 'Cross the Cloister and turn into the East Range.'],
            latin: ['Does it matter which side you enter from?', 'Watch Kit go round the frame. You can also go via Library Court.', 'Go round the frame and walk through OUT. Turn left at H-002.'],
            'english-composition': ['Look for G-003.', 'Which building has the school entrance?', 'Go round First Court to the Gatehouse.'],
            cartography: ['Look for the Library.', 'The atlas shelves can move.', 'Use the atlas lift release in the Library or take the stairs to U-102.'],
            'applied-maintenance': ['Look in the Great Hall.', 'Check the small doors.', 'Open the Utility Closet and step inside.'],
            campanology: ['Look up at the tower.', 'The Great Hall has a shortcut.', 'Take SHORT WAY in the Great Hall and climb to G-301.'],
            'institutional-conduct': ['The prefect checks passes.', 'Look near the bell.', 'Take the Hall Pass before leaving the tower. Use the North Link to C-104.'],
            'paper-trail': this.bag.Counterfoil ?
                ['You have proof now.', 'Records is in the Library.', 'Give the registrar in L-002 the stamped copy.'] :
                ['What would prove you went to Latin?', 'The porter at the Gatehouse keeps the Latin register.', 'Ask Mr Vale to stamp “In class · H-002”. Give the copy to the registrar in L-002.'],
            hygiene: ['Look through the counter.', 'Find the tiled floor below.', 'Go through Distribution. Take the stairs or the trolley to B-101.'],
            hydrodynamics: ['Watch the gauge when you change pipes.', 'Can the catch hold the weight while you use the pump?', 'Pump into the tank. When the bridge is down, set the catch. Select Gate and pump again. Or pump into Wash and open the bleed valve across the grille.'],
            textiles: ['What travels with the teacher?', 'Compare the stripes on the carrier with the loads.', 'Set the points for one stripe and board for the shirts. Set the brake for a longer stop.'],
            thermodynamics: ['Two Grounds. Which one is hot?', 'Compare the crests at the lift gates.', 'Take the second Ground, with the backwards crest. Use the piston valve for a footbridge.'],
            geography: ['Look through the waiting room windows.', 'The next train stops twice.', 'Board Coach 2. From the mail van, ask the porter to open the passage.'],
            botany: ['Which landing has muddy footprints?', 'Cross the footbridge. In the Greenhouse, follow the chain up to the wheel.', 'Turn the wheel upstairs, then use the handle in the middle of the pond. Or jump from the trolleys.'],
            anatomy: this.flags.mismatch ?
                ['Check your case against the chart.', 'Kit has a spare.', 'Swap with Kit in Preparation and put the Spiral case on Bench 4.'] :
                ['What does the chart in Preparation say about Bench 4?', 'Kit has the freezer key. The porter can also open the staff stairs.', 'Take the Spiral case from the freezer. Go through Specimens Only and put the case on Bench 4.']
        }[id];
        const n = Math.min(this.hints[id] || 0, 2);
        this.hints[id] = n + 1;
        return ['Hint ' + (n + 1) + ' of 3', clues[n], n < 2 ? [['Another hint', () => this.hint(id)]] : []];
    }

    // A drawer and a bench are transactions, not conversations.
    action(role) {
        const { bag, flags } = this;
        if (flags.placed) {
            return null;
        }
        if (['Spiral', 'Reed', 'Star'].includes(role)) {
            if (bag.Case === role || !(bag.Key || flags.service)) {
                return null;
            }
            return {
                prompt: (bag.Case ? 'Swap for ' : 'Take ') + role + ' case',
                take: () => {
                    bag.Case = role;
                    flags.mismatch = false;
                    return 'Frog case collected · ' + role;
                }
            };
        }
        if (role === 'Bench' && bag.Case === 'Spiral') {
            return {
                prompt: 'Put the case on Bench 4',
                take: () => {
                    flags.placed = true;
                    delete bag.Case;
                    return 'Frog present.';
                }
            };
        }
        return null;
    }

    allocation(role, ask, fact) {
        const { bag, flags } = this;
        const correct = bag.Case === 'Spiral';
        const early = this.last === 'thermodynamics';
        if (role === 'Keeper') {
            if (this.last === 'anatomy' && !flags.service && !bag.Case) {
                ask('Can I get to the freezer from here?', 'I’ve opened the staff stairs. Use the staff entrance to the freezer at the bottom.', () => {
                    flags.service = true;
                });
            }
            if (!bag.Key && !bag.Case && !flags.service) {
                ask('Who has the freezer key?', 'Kit Perry. Try ' + (early ? 'the basement, by the freezer.' : 'Preparation, off the Library.'), () =>
                    fact('Porter', 'Kit borrowed the freezer key.'));
            }
            ask('Where’s Anatomy?', 'Go past the Catalogue Room in the Library. Look for the round window.', () =>
                fact('Porter', 'N-013 is beyond the Catalogue Room, through the round window.'));
            return ['Mr Vale · Porter', flags.service ? 'The staff stairs are open.' : 'What can I do for you?'];
        }
        if (role === 'Kit IV') {
            if (bag.Case && !correct) {
                ask('Yes, please.', 'Here’s the Spiral case. That’s yours.', () => {
                    bag.Case = 'Spiral';
                    flags.mismatch = false;
                });
                return ['Kit Perry', 'That one’s for my bench. Want to swap?'];
            }
            if (!bag.Key && !bag.Case && !flags.placed) {
                ask('Can I borrow the freezer key?', 'Here you go. Bring it back after class.', () => {
                    bag.Key = 'Freezer key · Kit Perry';
                });
            }
            if (!bag.Case && !flags.placed) {
                ask('Which drawer is mine?', 'Check your bench number against the chart ' + (early ? 'inside the freezer.' : 'on the wall here.'), () =>
                    fact('Kit', 'The chart matches bench numbers to drawer symbols.'));
            }
            ask('Where does Specimens Only go?', 'Straight to the theatre balcony. Try to look scientific.', () =>
                fact('Kit', 'Specimens Only leads to the balcony above the benches.'));
            return ['Kit Perry', flags.placed ? 'Have you named yours yet?' : correct ? 'Spiral. That’s Bench 4.' :
                bag.Key ? 'How’s the frog hunt going?' : 'Looking for a frog? I’ve got the freezer key.'];
        }
        if (role === 'Professor') {
            if (flags.placed) {
                return ['Dr March', 'Eleven pupils, eleven frogs. We can begin.'];
            }
            if (bag.Case) {
                if (correct) {
                    ask('Where shall I put it?', 'On Bench 4, by the specimen.');
                } else {
                    flags.mismatch = true;
                    ask('Can I swap it?', 'Yes. Kit has a spare in Preparation, just outside the theatre.');
                }
                return ['Dr March', correct ? 'Good. The Spiral case is yours.' : 'The ' + bag.Case + ' case belongs to another bench.'];
            }
            ask('Where do I get one?', 'They’re in the basement freezer. ' + (flags.service ? 'Use the staff entrance.' :
                bag.Key ? 'You have the key. Take the stairs in Preparation.' : 'Kit borrowed the key. Look in Preparation, just outside.'), () =>
                fact('Dr March', 'The stairs in Preparation lead to the basement freezer.'));
            ask('Am I the last one?', 'I count eleven pupils and ten frogs. I do hope so.');
            return ['Dr March', 'You need a frog for today’s practical. Have you collected yours?'];
        }
        if (role === 'Chart' || role === 'Index') {
            return ['Freezer drawers', fact('Chart', DRAWERS.map(([bench, name]) => 'Bench ' + bench + '   ·   ' + name).join('\n')), []];
        }
        if (role === 'Bench') {
            flags.mismatch = !!bag.Case;
            return ['Bench 4', bag.Case ? 'The ' + bag.Case + ' case belongs to another bench. Kit has a spare in Preparation.' :
                'One frog needed. Ask Dr March.', []];
        }
        return ['Freezer key', fact('Gatehouse', 'Kit Perry borrowed the freezer key.'), []];
    }

    near(game) {
        const { world, player, session } = game;
        if (world.shortWay?.localLevel || session.attendance?.seated != null) {
            return null;
        }
        const cast = world.inhabitants;
        const p = player.position;
        let picked, score = Infinity;
        const consider = (role, prompt, target, actor) => {
            const dx = target.x - p.x, dz = target.z - p.z;
            const d = Math.hypot(dx, dz);
            const dot = -(dx * Math.sin(player.yaw) + dz * Math.cos(player.yaw)) / (d || 1);
            if (d > (actor ? 2.85 : 1.8) || Math.abs(target.y - p.y) > .68 ||
                dot < .68 || d - dot * 2 >= score || world.soundBlocked(p, target)) {
                return;
            }
            if ((role === 'Forms' && this.last !== 'paper-trail') ||
                (['Keeper', 'Hook'].includes(role) && !['thermodynamics', 'anatomy'].includes(this.last))) {
                return;
            }
            const action = this.action(role);
            if (!action && (['Spiral', 'Reed', 'Star'].includes(role) || (role === 'Bench' && this.flags.placed))) {
                return;
            }
            picked = { role, prompt: action?.prompt ?? prompt, actor, take: action?.take };
            score = d - dot * 2;
        };
        for (const kit of cast.workshop?.areas.values() ?? []) {
            for (const item of kit.contacts ?? []) {
                if ((!item.active || item.active()) && (!item.actor || item.actor.root.visible)) {
                    consider(item.role, item.prompt, item.actor?.root.position ?? item, item.actor);
                }
            }
        }
        if (this.last === 'latin') {
            const kit = cast.walkers?.find(w => w.route.ordinal === 1);
            if (kit?.root.visible) {
                consider('Kit', 'Ask Kit', kit.root.position, kit);
            }
        }
        const teacher = cast.lesson?.teacher;
        const role = { latin: 'Master', 'paper-trail': 'Registrar', anatomy: 'Professor' }[this.last];
        if (teacher && role && cast.lesson.root.visible) {
            consider(role, { Master: 'Ask Mr Varro', Registrar: 'Speak to registrar', Professor: 'Ask professor' }[role],
                teacher.root.position, teacher);
        }
        return picked;
    }

    exchange(role, game) {
        const flags = this.flags, bag = this.bag;
        const s = game.world.machines.state;
        const late = game.session.snapshot(performance.now()).remainingMs <= 0;
        const fact = (source, line) => this.note(source, line);
        const rows = [];
        const ask = (question, reply, effect, time) => {
            rows.push([question, () => {
                effect?.();
                return [speaker, typeof reply === 'function' ? reply() : reply, []];
            }, time]);
        };
        let speaker, intro;
        switch (role) {
        case 'Kit':
            speaker = 'Kit Perry';
            intro = flags.shown ? 'See which side I went through?' : 'Trying to get to Latin? I ended up back at Maths twice.';
            ask('What happened?', 'I went straight through. Same classroom, same sums.', () =>
                fact('Kit', 'Kit went straight through and ended up back at Maths.'));
            ask('Can I follow you?', 'Course. Watch which way I go.', () => {
                flags.shown = true;
                game.world.inhabitants.showWay();
            });
            if (!bag.Tally) {
                ask('Were you on door duty?', 'I counted people going through the door. Mr Varro took the register in class.', () => {
                    bag.Tally = 'Kit’s door count';
                    fact('Kit', 'Mr Varro took the Latin register in H-002.');
                });
            }
            break;
        case 'Master':
            speaker = 'Mr Varro';
            intro = late ? 'Tardus means late. Take your seat.' : 'Festina lente. Make haste slowly.';
            ask('Have you marked me in?', 'Yes. The porter keeps the Latin register at the Gatehouse.', () =>
                fact('Mr Varro', 'The porter keeps the Latin register at the Gatehouse.'));
            if (!bag.Initial) {
                ask('Could I have that in writing?', 'Of course. Here are my initials.', () => {
                    bag.Initial = 'Latin · Mr Varro’s initials';
                });
            }
            break;
        case 'Forms':
            speaker = 'Miss Bell · Book Office';
            intro = flags.filed ? 'Your Latin mark is fine now.' : bag.Counterfoil ?
                'Take your stamped copy next door to the registrar in L-002.' :
                'For Latin, ask Mr Vale at the Gatehouse for a stamped copy of the register.';
            if (!flags.filed && !bag.Counterfoil) {
                flags.informed = true;
                fact('Book Office', intro);
                ask('Where do I take it?', 'To the registrar next door, in the Catalogue Room.');
            }
            break;
        case 'Registrar': {
            speaker = 'Registrar';
            const request = 'Ask Mr Vale at the Gatehouse for a stamped copy of the Latin register. Bring it back here.';
            if (flags.filed) {
                intro = 'There you are. Present for Latin.';
            } else if (bag.Counterfoil) {
                intro = 'Do you have the copy from the Gatehouse?';
                ask('Here’s the stamped copy.', 'There you are. Present for Latin.', () => {
                    delete bag.Counterfoil;
                    delete bag.Slip;
                    flags.filed = flags.corrected = true;
                    game.audio?.cue('stamp');
                });
            } else {
                intro = 'You’re marked absent from Latin.';
                const record = () => {
                    flags.informed = true;
                    fact('Registrar', request);
                };
                ask('But I was there.', 'I believe you. The school needs it in writing.', record);
                ask('How do I fix it?', request, record);
            }
            break;
        }
        case 'Porter': {
            speaker = 'Mr Vale · Porter';
            if (flags.filed || bag.Counterfoil) {
                intro = flags.filed ? 'Present for Latin. All sorted.' : 'Take the stamped copy to the registrar in L-002.';
                break;
            }
            const l = this.latin;
            const success = 'Here’s your stamped copy. The staff stairs are open if you’re in a hurry.';
            const stamp = () => {
                bag.Counterfoil = 'Stamped copy of the Latin register · H-002' + (l?.roll ? ' · ' + l.roll : '');
                flags.stair = true;
                game.audio?.cue('stamp');
            };
            intro = 'I’ve got three entries under your name. Which one do you need stamped?';
            ask(l ? 'Passed ' + (l.gallery ? 'the gallery' : 'Library Court') : 'Passed the door',
                'That only proves you went through the door. Which entry shows you were in class?', null, l?.time);
            ask('In class · H-002', success, stamp, l?.roll);
            ask('Left H-002', 'That tells me when you left. Which entry puts you in class?', null, l?.end);
            if (bag.Tally || bag.Initial) {
                ask(bag.Tally ? 'Compare Kit’s door count with the register.' : 'Check Mr Varro’s initials.',
                    'Mr Varro marked you in. ' + success, stamp);
            }
            break;
        }
        case 'Forewoman':
            speaker = 'Mrs Pike · Laundry';
            intro = s.heldLoad ? 'I’ve held the papers back. Check the stripes again.' :
                'Those marks tell us what’s in each load. One stripe for shirts, two for exam papers.';
            ask('Where’s the teacher?', 'She rides with the clean shirts.', () =>
                fact('Mrs Pike', 'The teacher rides with the shirts. One stripe for shirts, two for exam papers.'));
            ask('What’s that click by the pump?', 'That’s the catch. It can hold the weight while the pump does something else.', () =>
                fact('Mrs Pike', 'The catch can hold the weight while the pump does something else.'));
            if (!s.heldLoad) {
                ask('Could you hold a load?', 'I’ll hold the papers back. Check the stripes before you board.', () => {
                    game.world.machines.holdLoad();
                });
            }
            break;
        case 'Engineer':
            speaker = 'Lift engineer';
            intro = 'There are two stops called Ground. Look at the school crest when the gates open.';
            ask('Which one is the boiler floor?', 'The crest’s backwards on the boiler floor.', () =>
                fact('Engineer', 'The backwards crest marks the boiler floor.'));
            ask('How do I get the lift moving?', 'It runs on steam. Turn the steam on before you call it.', () =>
                fact('Engineer', 'Turn on the steam before calling the lift.'));
            break;
        default:
            [speaker, intro] = this.allocation(role, ask, fact);
        }
        return [speaker, intro, rows];
    }
}
