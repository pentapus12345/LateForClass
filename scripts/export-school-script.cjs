// Run from the repository root. Optional arguments are SURVEY still directories.
// Read the same definitions and execute the same responses as the game. This is
// an editorial export, never imported into the game or served as dialogue data.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(file, 'utf8');
const out = console.log;
const heading = title => out('\n' + title + '\n' + '─'.repeat(title.length));
const court = JSON.parse(read('assets/schools/first-court.json'));
const gate = JSON.parse(read('assets/schools/prefect-trial.json'));
const load = (file, value, globals = {}) => vm.runInNewContext(
    read('js/' + file + '.js').replace(/^import .*$/gm, '').replace(/^export /gm, '').replaceAll('import.meta.url', 'null') + '\n' + value,
    { performance, ...globals });
const Casebook = load('Casebook', 'Casebook');
const { rooms, remark } = load('Lesson', '({ rooms: ROOMS, remark: Lesson.prototype.line })', { Fittings: class {} });
const service = load('LowerSchool', 'SERVICE_CLASSES');
const extend = load('SchoolDay', 'beyondTheBell', { SERVICE_CLASSES: service });
const conduct = new (load('PrefectTrial', 'PrefectTrial'))(gate);
const records = new (load('PaperTrail', 'PaperTrail'))();
const { lessons } = extend(records.extendDay(conduct.extendDay(court.daySchedule)));
const numbers = new Map([...court.areas.flatMap(a => a.definition.rooms ?? []), ...service]
    .map(room => [room.id, room.number]));
const choices = (who, state = {}) => {
    const book = new Casebook();
    book.begin(state.lesson ?? 'paper-trail');
    Object.assign(book.flags, state.flags);
    Object.assign(book.bag, state.bag);
    book.latin = state.latin;
    const machines = { state: { heldLoad: state.held }, holdLoad() {} };
    const game = { world: { machines, inhabitants: { showWay() {} } },
        session: { snapshot: () => ({ remainingMs: state.late ? -1 : 5000 }) } };
    return { book, lines: book.exchange(who, game) };
};
const conversation = (lesson, role, condition, state = {}) => {
    const open = () => choices(role, { lesson, ...state });
    const { book, lines: [speaker, line, answers] } = open();
    out('\n  ' + condition + ' • ' + speaker + '\n  ' + line);
    const previous = book.pages()[1];
    for (const [index, [prompt, , time]] of answers.entries()) {
        const next = open();
        const [, reply] = next.lines[2][index][1]();
        out('    ' + (time ? time + '   ' : '') + prompt + '\n      → ' + reply);
        for (const addition of next.book.pages()[1].split('\n')) {
            if (addition && !previous.includes(addition)) {
                out('      Pocket / note   ' + addition);
            }
        }
        if (book.objective() !== next.book.objective()) {
            out('      Task   ' + (next.book.objective() || 'cleared'));
        }
    }
};
const hints = (book, condition) => {
    out('  ' + condition);
    book.hints = {};
    for (let i = 1; i <= 3; i++) {
        out('    ' + i + '   ' + book.hint(book.last)[1]);
    }
};

out('LateForClass  /  Pupil copy and speaking parts');
out('Generated from SchoolDay, LowerSchool, PrefectTrial, PaperTrail, Casebook and Lesson in js/.');
out('The times in braces below stand for actual clock readings. A chooser start has no invented history.');
out('A reply is printed below each question. Physical items and notes are listed where they change.');
for (const [index, { id, className, startTime, endTime, landmark, roomId }] of lessons.entries()) {
    const book = new Casebook();
    book.begin(id);
    const talk = (...args) => conversation(id, ...args);
    heading([index + 1, className, numbers.get(roomId), landmark, startTime + '–' + endTime]
        .filter(Boolean).join('   ·   '));
    if (id === 'geography' || id === 'botany') {
        const lines = load('Railway', 'RAILWAY_LINES', { Wall: class {} });
        for (const key of id === 'geography' ? ['porter', id] : ['gardener', 'handle', id]) {
            out('  ' + key + '   ' + lines[key]);
        }
        hints(book, 'Requested hints');
        continue;
    }
    const [, , , title, answer, ...remarks] = rooms[id];
    const reaction = (margin, count = 1) => remark.call({ remarks }, { margin, mark: { count } });
    out('  Board   ' + title + '   /   ' + answer);
    out('  On time   ' + reaction(6000) + '\n  Under six seconds left   ' + reaction(5999) +
        '\n  Grace period   ' + reaction(0) + '\n  Repeat   ' + reaction(6000, 2));
    if (book.objective()) {
        out('  Travel   ' + book.objective());
    }
    hints(book, 'Requested hints');
    if (id === 'latin') {
        talk('Kit', 'First encounter');
        talk('Kit', 'After following', { flags: { shown: true }, bag: { Tally: true } });
        talk('Master', 'Before the bell');
        talk('Master', 'Grace period, already initialled', { late: true, bag: { Initial: true } });
    }
    if (id === 'institutional-conduct') {
        for (const gallery of [true, false, null]) {
            book.latin = gallery === null ? null : { gallery };
            out('  At dismissal   ' + book.dispute());
        }
    }
    if (id === 'paper-trail') {
        talk('Forms', 'Book Office');
        talk('Registrar', 'No proof');
        talk('Porter', 'Chooser start');
        for (const gallery of [true, false]) {
            const latin = { gallery, time: '{passed}', roll: '{in class}', end: lessons[1].endTime };
            talk('Porter', gallery ? 'Gallery, with door count' : 'Library Court, with initials',
                { latin, bag: gallery ? { Tally: '✓' } : { Initial: '✓' } });
        }
        for (const role of ['Forms', 'Porter', 'Registrar']) {
            talk(role, 'Carrying proof', { bag: { Counterfoil: '✓' } });
            talk(role, 'Filed', { flags: { filed: true, corrected: true } });
        }
        book.bag.Counterfoil = true;
        hints(book, 'Carrying proof');
    }
    if (id === 'hygiene') {
        talk('Forewoman', 'Laundry, available throughout Distribution');
        talk('Forewoman', 'Papers held', { held: true });
    }
    if (id === 'thermodynamics') {
        talk('Engineer', 'Before the descent');
        talk('Kit IV', 'Early visit to the freezer');
    }
    if (id === 'anatomy') {
        out('  Clip   ' + book.clip()[1]);
        for (const role of ['Hook', 'Keeper', 'Kit IV', 'Chart', 'Professor', 'Bench']) {
            talk(role, 'No case');
        }
        for (const [what, state] of [
            ['Staff access', { flags: { service: true } }],
            ['Borrowed key', { bag: { Key: '✓' } }],
            ['After hand-in', { flags: { placed: true } }]
        ]) {
            talk('Professor', what, state);
            talk('Kit IV', what, state);
        }
        book.bag.Key = true;
        for (const name of load('Casebook', 'DRAWERS').map(row => row[1])) {
            delete book.bag.Case;
            const take = book.action(name);
            out('\n  Drawer   ' + take.prompt + ' → ' + take.take() + ' / ' + book.objective());
            for (const role of ['Professor', 'Kit IV', 'Bench']) {
                const action = book.action(role);
                if (action) {
                    out('  ' + action.prompt + ' → ' + action.take());
                    book.flags.placed = false;
                } else {
                    talk(role, name, { bag: { Case: name } });
                }
            }
        }
        book.flags.mismatch = true;
        hints(book, 'Wrong case identified');
    }
}

heading('Permanent plaques and notices   /   assets/schools');
const signs = (area, definition) => {
    const show = (name, lines) => out('  ' + area + '/' + name + '   —   ' + lines.join('   /   '));
    for (const room of definition.rooms ?? []) {
        if (room.sign) {
            show(room.id, [room.sign.title, room.number].filter(Boolean));
        }
    }
    for (const sign of definition.signs ?? []) {
        const lines = [...(sign.lines ?? sign.notices.flat())];
        if (sign.roomRange) {
            lines.push('Rooms ' + sign.roomRange.map(id => numbers.get(id)).join('–'));
        }
        show(sign.name, lines);
    }
};
court.areas.forEach(({ id, definition }) => signs(id, definition));
heading('During Conduct   /   prefect-trial.json');
Object.entries(gate.areas).forEach(([area, definition]) => signs(area, definition));
heading('Model lettering   /   scripts');
for (const name of fs.readdirSync('scripts').filter(file => file.endsWith('.py'))) {
    for (const match of read('scripts/' + name).matchAll(/\.body\s*=\s*['"]([^'"]+)['"]/g)) {
        out('  ' + name + '   —   ' + match[1]);
    }
}

const panels = new Map();
for (const dir of process.argv.slice(2)) {
    for (const file of fs.readdirSync(dir).filter(file => file.endsWith('.json'))) {
        for (const { id, source, lines } of JSON.parse(read(path.join(dir, file))).faces ?? []) {
            const row = id + '   —   ' + lines.join(' / ');
            if (source !== 'Level' || id.endsWith('Correction Slip')) {
                panels.set(row, source);
            }
        }
    }
}
heading('Generated faces and visible states   /   recorded surveys');
for (const [row, source] of [...panels].sort()) {
    out('  ' + source + '   ' + row);
}

// Source references supplement the live exchanges, including variant machine
// states, prompt templates, accessibility text, menus and fallback messages.
heading('Other copy and conditions   /   file and line');
out('Menu, instructions, doors, prefect, in-world prompts and alternate results. Slash separates variants.');
out('Entries with substitutions are templates. The controller inserts room, key and time at runtime.');
out('Machine controls and reactions appear in order, including both sides of the pump and all lift stops.');
out('Level list   ' + JSON.parse(read('assets/levels.json')).levels.filter(level => level.id !== 4)
    .map(level => level.name).join('   /   '));
for (const file of ['index.html', 'levels/index.html', ...[
    'main', 'level-picker', 'GameUI', 'Game', 'Casebook', 'Lesson', 'PrefectTrial', 'PaperTrail', 'Changeover',
    'FirstTwoBells', 'Machinery', 'Workshop', 'Foundry', 'Mill', 'ServiceDoor', 'LowerSchool'
].map(name => 'js/' + name + '.js')]) {
    out('\n' + file);
    const text = read(file);
    for (const [i, raw] of text.split('\n').entries()) {
        const line = raw.trim();
        if (file.endsWith('.html')) {
            if (i < text.slice(0, text.indexOf('<body')).split('\n').length - 1) {
                continue;
            }
            const visible = line.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            if (visible && /[a-z]/i.test(visible)) {
                out('  ' + (i + 1) + '   ' + visible);
            }
        } else if (!line.startsWith('//') && !line.startsWith('import ')) {
            if (file.endsWith('Casebook.js') && !/notebook|timetable|Pocket|notes|hint|[Tt]ake |Swap for|empty|clip/i.test(line)) {
                continue;
            }
            if (file.endsWith('Lesson.js') && !/\.panel\(/.test(line)) {
                continue;
            }
            if (file.endsWith('Machinery.js') && !/control\(|\.say\(|wash: '/.test(line)) {
                continue;
            }
            const labels = Array.from(line.matchAll(/(['"\x60])((?:(?!\1).)*)\1/g), match => match[2])
                .filter(label => !label.startsWith('#') && !label.includes('.js') &&
                    (/^[A-Z][a-z]{2,}/.test(label) || /[ ·←→↑⌒…]/.test(label.trim()) || /^[A-Z]{2,}$/.test(label)))
                .filter(label => !/^(Key[A-Z]|Arm|Spine|Root|Elbow|Neck|Hand|Head|Boot|Canvas|Mesh|Chest|SkinnedMesh|[.]\/|Failed to|Invalid )/.test(label));
            if (labels.length) {
                out('  ' + (i + 1) + '   ' + labels.join('   /   '));
            }
        }
    }
}
