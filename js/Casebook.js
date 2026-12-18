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
            if (!this.last && ['hygiene', 'hydrodynamics', 'textiles', 'thermodynamics', 'anatomy'].includes(lesson)) {
                this.flags.filed = true;
            }
            if (lesson === 'anatomy') {
                this.flags.unfolded = true;
                this.note('Brass clip', 'Comparative Anatomy · N-013. Bring your own frog. Bench IV · Swift.');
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
            this.note('Conduct · margin', this.dispute());
        }
    }

    dispute() {
        const way = this.latin?.gallery ? 'Translation Gallery' : 'Library Court';
        return way + ' and H-002. Two entries in one hand. Both struck through.';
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
            return (status === 'active' ? '• ' : '') + schedule.startTime + '   ' + room + ' · ' + schedule.className;
        }).join('\n');
        return ['Pocket timetable', text, [
            ['Pockets & notes', () => this.pages()],
            [this.flags.unfolded ? 'Read final line' : 'Lift the brass clip', () => this.clip()],
            ['A hint for this journey', () => this.hint(day.lessonId)]
        ]];
    }

    pages() {
        const list = Object.entries(this.bag).map(([key, text]) => key + '   ·   ' + text);
        const notes = [...this.notes.entries()].reverse().map(([text, who]) => who + '   —   ' + text);
        return ['Pockets & notes', (list.join('\n') || 'Pockets empty') + '\n\n' + (notes.join('\n') || 'No entries yet.'), []];
    }

    clip() {
        this.flags.unfolded = true;
        return ['Under the clip', this.note('Brass clip', 'Comparative Anatomy · N-013. Bring your own frog. Bench IV · Swift.') +
            '\nStores close after tea. Key on loan, see porter’s hook.', []];
    }

    hint(id) {
        const clues = {
            latin: ['Who uses both sides of a door?', 'Kit goes round the jamb. The other route is Library Court.', 'Cross the gallery frame from OUT, then turn left at H-002.'],
            'paper-trail': ['A copy cannot certify itself.', 'Who keeps the original time stamp?', 'Visit the Gatehouse porter. Certify H-002, then speak to the registrar at L-002.'],
            hygiene: ['Look through the counter.', 'Find the glazed tiles.', 'Public stair or linen trolley, then B-101 across the floor.'],
            hydrodynamics: ['Watch the tank when you change pipes.', 'Listen for the pawl. Can it hold the weight?', 'Pump ●, engage the catch at full weight, then pump the bolt. Or follow the wash pipe down to the bleed.'],
            textiles: ['What is travelling with the class?', 'Compare the tags and the points board.', 'Match the clean shirt symbol to a line before boarding. Use the brake for a walking transfer.'],
            thermodynamics: ['Two clocks. Only one is heated.', 'Read the crest and trace the pipes.', 'Continue below the first Ground. At the piston use the relief valve for a footway.'],
            anatomy: ['Compare the date on the allocation with the label on your bench.', 'Ask Kit for the key or show the porter your allocation. Look near the boilers.', 'Swift IV is paired with the spiral this term. Use Specimens Only to reach the theatre.']
        }[id] ?? ['Read the room number in the timetable.', 'Check the directory at the junction.', {
            mathematics: 'Take the Cloister to the East Range. Look for S-001.',
            'english-composition': 'Circle First Court towards the Gatehouse.',
            cartography: 'Look for the atlas release on the Library approach.',
            'applied-maintenance': 'Try the Utility Closet in the Great Hall.',
            campanology: 'The shorter way is in the Great Hall.',
            'institutional-conduct': 'Take the Hall Pass before leaving the tower, then follow the North Link.'
        }[id]];
        const n = Math.min(this.hints[id] || 0, 2);
        this.hints[id] = n + 1;
        return ['Pencil note · ' + (n + 1), clues[n], n < 2 ? [['Another hint', () => this.hint(id)]] : []];
    }

    allocation(role, game, ask, fact) {
        const { bag, flags } = this;
        const current = 'IV · Swift → Spiral. V · Heron → Reed. VI · Wren → Star.';
        const correct = bag.Case === 'Spiral';
        const exchange = () => {
            bag.Case = 'Spiral';
            fact('Kit', 'Spiral exchanged for the spare at the bench.');
        };
        const lend = () => {
            bag.Key = 'Cold stores · north lock. Return to K. Perry, IV.';
            fact('Key tag', 'Keeper’s stair in Preparation. Stores beyond the boiler gallery.');
        };
        if (role === 'Keeper') {
            if (flags.unfolded && this.last === 'anatomy') {
                ask('My allocation is IV. Can you let me in?', 'I’ll release the staff lock. Take my stair. The cabinet index is on your right.', () => {
                    flags.service = true;
                    fact('Porter', 'Staff entrance through the Lodge. Service door inside Cold Stores.');
                });
            }
            ask('Who has the stores key?', 'Perry signed it out again. Try Preparation, off the Library walk.', () =>
                fact('Lodge', 'Kit Perry has the key. Sciences off the tall Library walk.'));
            ask('How far is Natural Sciences?', 'All the way to the Library. Look for the round window beyond the Catalogue Room.', () =>
                fact('Porter', 'N-013 beyond L-002. Look through the circular window.'));
            return ['Mr Vale · Gate porter', flags.service ? 'The service stair is still open.' : 'I’ve two entries for you. Have you come in or gone out?'];
        }
        if (role === 'Kit IV') {
            if (bag.Case && !correct) {
                ask('Swap cases at our bench?', 'That’s the one the next bench wants. I brought their spare by mistake. Take my spiral.', exchange);
            }
            if (!bag.Key) {
                ask('May I borrow the key?', 'Mind the brass tag. My name’s already on enough things.', lend);
            }
            ask('Why is the chart crossed out?', 'We changed cabinets at Michaelmas. Read the dated strip. Swift isn’t Reed any more.', () =>
                fact('Kit', 'Trust the December strip. Swift moved at Michaelmas.'));
            ask('What’s that door for?', 'The cases go up by freight. So do I, if I’m carrying one.', () =>
                fact('Kit', 'Specimens Only comes out above the theatre.'));
            return ['Kit Perry', bag.Key ? 'If anyone asks, that key’s in my pocket.' :
                bag.Tally ? 'You’ve still got my tally. I’m keeping your half of the bench.' : 'You’ve got the dry half of our bench this time.'];
        }
        if (role === 'Professor') {
            if (bag.Case && !correct) {
                ask('Is this mine?', 'No. Perry has the spare for your bench. Exchange it here before you take your place.', () =>
                    fact('Professor', 'Kit will exchange the spare in Preparation.'));
            }
            ask('Can I come in?', 'Certainly. Which one are you?', () =>
                fact('Professor', 'My bench is in the allocation chart by Preparation.'));
            ask('Will you count me in?', correct ? 'As soon as it is on your bench.' : 'Only cases on the correct bench count. The pupils, I take on trust.', () =>
                fact('Professor', 'Seat the case at Swift IV in the theatre.'));
            return ['Dr March', flags.placed ? 'I make that an unusually complete class.' : 'I make that eleven pupils and ten frogs.'];
        }
        if (role === 'Chart' || role === 'Index') {
            ask('Copy the December correction.', current, () => fact('Allocation · 18 December', current));
            ask('Check my label.', bag.Case ? (correct ? 'Spiral. A match for Swift IV.' : bag.Case + ' belongs to another bench. Cases can be exchanged.') :
                'Your seat is Swift IV. Your hands are empty.');
            return ['Cabinet index', 'IV   Swift   ·   Perry and partner    /    Printed in June, Reed.\nAmended 18 December   ·   ' + current];
        }
        if (['Spiral', 'Reed', 'Star'].includes(role)) {
            if (bag.Case !== role && !flags.placed) {
                ask(bag.Case ? 'Exchange my case.' : 'Take sealed case.', role + ' · seal intact.', () => {
                    bag.Case = role;
                    game.audio?.cue('stamp');
                });
            }
            ask('Read drawer card.', 'Common frog. Keep upright. Return to Cold Stores before the next ice delivery.', () =>
                fact('Freezer', 'Check the current cabinet index beside the staff entrance.'));
            return ['Drawer · ' + role, bag.Case === role ? 'Signed out to you.' : 'Rana temporaria · One sealed teaching case.'];
        }
        if (role === 'Bench') {
            if (correct && !flags.placed) {
                ask('Set the case in the cradle.', 'Swift IV. Both names entered, in pencil.', () => {
                    flags.placed = true;
                    delete bag.Case;
                    game.audio?.cue('stamp');
                });
            }
            ask('Read the bench card.', 'Swift · IV. Cabinet changed after Michaelmas.', () => fact('Bench', current));
            return ['Swift IV', flags.placed ? 'Present.' : correct ? 'The seals match.' :
                bag.Case ? 'The seals don’t match. Kit keeps a spare in Preparation.' : 'Brass cradle. One vacancy.'];
        }
        ask('Who signed it out?', 'K. Perry. Form IV. You can tell by the ink on the hook.', () =>
            fact('Loan tag', 'Stores key · K. Perry, Form IV.'));
        return ['Stores', '18 December · Key on loan.'];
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
            picked = { role, prompt, actor };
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
        const ask = (question, reply, effect) => {
            rows.push([question, () => {
                effect?.();
                return [speaker, typeof reply === 'function' ? reply() : reply, []];
            }]);
        };
        let speaker, intro;
        switch (role) {
        case 'Kit':
            speaker = 'Kit Perry';
            intro = flags.shown ? 'I’ve still got both our translations. Hurry up.' :
                late ? 'He’s already doing the ablative.' : 'Mind the buckle. My Latin’s in there somewhere.';
            ask('Why do you go the long way round?', 'Because that side comes back here.', () =>
                fact('Kit', 'The face marked IN brings you back to Mathematics.'));
            ask('Show me.', 'Watch my satchel, then. No copying the rest.', () => {
                flags.shown = true;
                game.world.inhabitants.showWay();
            });
            ask('Were you on door duty?', 'Only for traffic. Here, take my tally. The master keeps the other list.', () => {
                bag.Tally = 'Kit’s brass tally · TG counts passages. H-002 counts pupils.';
            });
            break;
        case 'Master':
            speaker = 'Mr Varro';
            intro = late ? 'Tardus. An adjective. Also an observation.' : 'One person, two doorways. Decline the noun, please.';
            ask('Which door counts?', 'Neither. I enter a pupil at the teaching desk. The porter stamps my list.', () =>
                fact('Mr Varro', 'H-002 is the teaching register. Originals are kept at the Lodge.'));
            ask('Will you initial my copy?', 'Gladly. An initial is evidence of handwriting, nothing more.', () => {
                bag.Initial = 'V · H-002 teaching roll, in the master’s hand';
            });
            break;
        case 'Forms':
            speaker = 'Book Office · Miss Bell';
            intro = 'I keep the catalogue. A surprising number of people expect the books.';
            ask('Can you countersign this?', 'Not my own copy. The original clock was bolted to the Gatehouse in 1886.', () =>
                fact('Book Office', 'Originals · Porter’s Lodge at the Gatehouse.'));
            ask('What does TG mean?', 'Traffic, gallery. We counted a piano there on Tuesday.', () =>
                fact('Index', 'Teaching rolls carry room numbers. Traffic slips do not.'));
            break;
        case 'Registrar':
            speaker = 'The registrar';
            intro = flags.filed ? 'Amended in triplicate. Two copies have already disagreed.' :
                bag.Counterfoil ? 'The stamping seems to have taken.' : '“You’ve been marked absent.”\n“But I’m standing here.”\n“Yes. That’s the discrepancy.”';
            if (bag.Counterfoil) {
                ask('I brought the counterfoil.', 'H-002. You were present for the lesson. I shall have to amend your absence.', () => {
                    delete bag.Counterfoil;
                    delete bag.Slip;
                    flags.filed = true;
                    fact('L-002', 'Attendance amended. The original is filed under Pending.');
                    game.audio?.cue('stamp');
                });
            }
            ask('Who reported me missing?', this.dispute(), () => fact('Registrar', this.dispute()));
            ask('Let me see the original.', 'That is the very thing we lack. The gate porter keeps it beside his clock.', () =>
                fact('Registrar', 'The Lodge keeps the original. Ask for a certified entry.'));
            break;
        case 'Porter': {
            speaker = 'Mr Vale · Gate porter';
            const l = this.latin;
            const stamp = () => {
                if (!flags.filed) {
                    bag.Counterfoil = 'Original · H-002 · ' + (l?.roll || 'certified extract') + ' · Vale';
                    flags.stair = true;
                    game.audio?.cue('stamp');
                }
            };
            intro = bag.Counterfoil ? 'Same stamp, same minute. The staff stair is behind you.' :
                'Three impressions, one pupil. Which am I to certify?';
            intro += '\n' + (l?.time || 'I') + '   ' + (l?.gallery ? 'TG' : 'LC') + ' · passage    /    ' +
                (l?.roll || 'II') + '   H-002 · class    /    ' + (l?.end || 'III') + '   H-002 · out';
            ask('The first one, when I arrived.', 'That admits a satchel too. No master’s initials. Try the next column.', () =>
                fact('Porter', 'The first impression was only a passage.'));
            ask('The teaching-room entry.', 'H-002. Mind the wet ink. You may use the staff stair beside the bench.', stamp);
            ask('When I left the room.', 'That certifies leaving. You have done it very well.', () =>
                fact('Porter', 'The last entry records departure.'));
            if (bag.Tally || bag.Initial) {
                ask('Compare these initials.', 'Varro’s class mark. That settles it. Here’s your original.', stamp);
            }
            break;
        }
        case 'Forewoman':
            speaker = 'Mrs Pike · Laundry';
            intro = s.heldLoad ? 'Your bundle’s waiting. So am I.' : 'Not another collar in the exam papers. I’ve a train to turn round.';
            ask('Whose chalk marks are those?', 'Mine. One nick on a shirt, two on a paper. The professor follows the shirts.', () =>
                fact('Mrs Pike', 'The compartment follows clean linen. Watch the next pair of tags.'));
            ask('What’s tapping below us?', 'A pawl. Takes the weight off the pump. Wish it could take mine.', () =>
                fact('Mrs Pike', 'A full tank can be held while another line takes pressure.'));
            ask('Could you hold a load?', 'I can keep the papers back. Read the flags again before you send anything.', () => {
                game.world.machines.holdLoad();
            });
            break;
        case 'Engineer':
            speaker = 'The engineer';
            intro = 'Don’t lean on the return. It’s hot enough without you.';
            ask('Does the lift stop at Ground?', 'Which one? The house arms face the other way on the heated landing.', () =>
                fact('Engineer', 'A backwards crest and the live steam feed mark the practical floor.'));
            ask('Can I see the boiler card?', 'Certainly. The horizontal pipe is my breakfast. The vertical one is your lesson.', () => {
                bag.Diagram = 'Live steam ↓ past the first clock to the reversed arms.';
            });
            break;
        default:
            [speaker, intro] = this.allocation(role, game, ask, fact);
        }
        return [speaker, intro, rows];
    }
}
