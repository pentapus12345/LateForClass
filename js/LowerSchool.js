// Survey coordinates in metres. Storey heights are the same on both sides of
// each ordinary door. Only the distribution hatch and final exit fold space.
const BOILER_DRUMS = [[161.58, 46.8, 5.98], [165.55, 50.1, 2.89], [180.16, 47.26, 1.68]];
const SERVICE_CLASSES = [
    { id: 'hygiene', className: 'Personal Hygiene', number: 'B-101',
        box: [168, 178, -12, -3], door: ['x', 168, -7, 1], departure: [169.35, -3.6, -7, -3, 0, 1] },
    { id: 'hydrodynamics', className: 'Hydrodynamics', number: 'B-102',
        box: [147, 156, -35, -27], door: ['x', 156, -31, -1], departure: [154.55, -3.6, -31, 3, 0, -1] },
    { id: 'textiles', className: 'Textile Management', number: 'B-201',
        box: [170, 179, 4, 13], door: ['x', 170, 8, 1], departure: [171.4, -3.6, 8, -3, 0, 1] },
    { id: 'thermodynamics', className: 'Thermodynamics', number: 'G-000',
        box: [169, 178, 43, 51], door: ['z', 173, 43, 1] }
];

function addLowerSchool(manifest) {
    const y = -3.6;
    const bottom = -17.6;
    const service = 'distribution';
    const resident = manifest.areas[0].definition.inhabitants?.find(p => p.name === 'Reception pupil');
    if (resident) {
        resident.to[0] = resident.from[0] = -16.8;
    }
    const library = manifest.areas.find(a => a.id === 'library-gallery').definition;
    library.environmentObjects = library.environmentObjects.filter(o => !o.name.startsWith('Catalogue Room '));
    // In the live rooms we fit paired rows and animate the wall slates.
    // Retire the loose teaching aids and individual desks they replace.
    for (const { definition } of manifest.areas) {
        if (definition.environmentObjects) {
            definition.environmentObjects = definition.environmentObjects.filter(item =>
                !/^(Mathematics (row |geometry on slate|standing chalkboard)|Schoolroom (copywork on slate|standing chalkboard)|Latin board)/.test(item.name));
        }
    }
    const steam = 'boiler-works';
    const areas = [
        { id: service, required: [[139, 181, -38, 15], [162, 181, 13, 20, -8, 5]] },
        { id: steam, required: [[162, 181, 10, 22], [153, 183, 20, 55]] }
    ];
    const finishes = { ...manifest.areas[0].definition.surfaceFinishes,
        ashlar: manifest.areas.find(a => a.definition.surfaceFinishes?.ashlar).definition.surfaceFinishes.ashlar };
    for (const area of areas) {
        area.definition = { platforms: [], doors: [], signs: [], rooms: [], surfaceFinishes: finishes };
        manifest.areas.push(area);
    }
    // Portals are already navigable edges in World. The shared loading
    // apron is also an ordinary streamed seam between sorting and power.
    manifest.connections.push({ from: service, to: steam,
        aperture: { axis: 'z', plane: 13, min: 166, max: 169.5, floor: y, ceiling: 0 },
        approachFrom: [162, 180, 1, 14], approachTo: [162, 180, 12, 22] });
    const opening = (areaId, x, y, z, normalX, normalZ, width, height, view) =>
        ({ areaId, x, y, z, normalX, normalZ, width, height, view });
    // Keep the two-metre prefetch margin off the Library through route.
    // The first step towards the recessed counter prepares the sorting hall.
    const hatch = [
        opening('library-gallery', 42.16, 0, 54.5, -1, 0, 3.4, 2.95, [42, 45.8, 51.8, 57.2, 0, 3.5]),
        opening(service, 140, 0, 0, -1, 0, 3.4, 2.95, [139.8, 157, -10, 10, -1.15, 5])
    ];
    const exit = [
        opening(steam, 173, bottom, 50.25, 0, 1, 2.4, 2.85, [168, 179, 42, 51]),
        opening('gatehouse', -14, 0, -15.4, 0, -1, 2.4, 2.85, [-18, -10, -16, -6])
    ];
    exit.enabled = () => Boolean(exit.unlocked);
    const gallery = [
        opening('library-gallery', 48.91, 0, 40.2, 1, 0, 2.08, 2.56, [46.5, 49, 36, 43]),
        opening('upper-schools', 67.3, 3.24, 98.1, 1, 0, 2.08, 2.56, [60, 68, 96, 100, 3, 6])
    ];
    gallery.enabled = () => Boolean(gallery.open);
    manifest.doorways.push(hatch, exit, gallery);
    exit.gallery = gallery;
    let definition = areas[0].definition;
    for (const [index, area] of areas.entries()) {
        const fixtures = index ? [[174, -13, 26, '#ff9548'], [170, -14, 42, '#fb802e'],
            [174, -15.2, 47, '#ffdd91'], [175, -4, 16, '#ffdc89']] :
            [[147, 2, 0, '#fff7da'], [163, .4, -20, '#bdefff'], [156, 1.5, 5, '#ffe4c2'],
                [172, -.5, -7, '#edfaff'], [173, -.5, 8, '#ffdfb4']];
        // Borrow lights well outside both portal views. Keep the number of
        // active point lights constant, so the renderer can reuse shaders.
        const replaces = index ? ['Tower entry lantern light', 'Tower middle flight light',
            'Bell Chamber light', 'Candidates’ corner light'] :
            ['Reading lantern light', 'Scholars passage lamp light', 'North passage lantern light',
                'Cloakroom work light', 'Schoolroom lamp light'];
        area.definition.lighting = { replaces, lights: fixtures.map(([x, y, z, color], i) => ({
            name: area.id + ' arc ' + i, type: 'point', color, position: { x, y, z },
            intensity: index ? 1.18 : .81, distance: index ? 15 : 12, decay: 1
        })) };
    }
    function block(label, x0, x1, z0, z1, low, high, finish = 'ashlar', opacity) {
        const name = label + ' ' + definition.platforms.length;
        definition.platforms.push({ name, x: (x0 + x1) / 2, y: low, z: (z0 + z1) / 2,
            width: x1 - x0, depth: z1 - z0, height: high - low,
            ...(finish.startsWith('#') ? { surfaceColor: finish, opacity } : { surfaceFinish: finish }) });
    }
    const slab = (name, a, b, c, d, top, finish = 'flags') => block(name, a, b, c, d, top - .24, top, finish);
    function steps(x, z, dx, dz, width, from, to, count) {
        for (let i = 0; i < count; i++) {
            const a = x + dx * i, b = z + dz * i;
            const h = from + (to - from) * (i + .5) / count;
            slab('Service tread', Math.min(a, a + dx), Math.max(a, a + dx) + (dx ? 0 : width),
                Math.min(b, b + dz), Math.max(b, b + dz) + (dz ? 0 : width), h);
        }
    }
    function room({ id, number, className, box, door }) {
        const [a, b, c, d] = box;
        const [axis, x, z, swing] = door;
        const h = id === 'thermodynamics' ? bottom : y;
        const side = axis === 'x';
        const top = h + 3.85;
        const glass = id === 'textiles' || id === 'hydrodynamics';
        const wall = (x0, x1, z0, z1, low = h, high = top) => {
            const finish = id === 'thermodynamics' ? 'boards' : id === 'hygiene' ? '#b8d4d2' : 'ashlar';
            if (glass && low === h) {
                block('Sill', x0, x1, z0, z1, h, h + .89, '#30494e');
                block('Glazing', x0, x1, z0, z1, h + .89, h + 3.28, '#8fcad1', .16);
                low = h + 3.28;
            }
            block('Partition', x0, x1, z0, z1, low, high, finish);
        };
        for (const u of [a, b]) {
            if (side && x === u) {
                wall(x - .1, x + .1, c, z - .9);
                wall(x - .1, x + .1, z + .9, d);
                wall(x - .1, x + .1, z - .9, z + .9, h + 2.46);
            } else {
                wall(u - .1, u + .1, c, d);
            }
        }
        for (const v of [c, d]) {
            if (!side && z === v) {
                wall(a, x - .9, v - .1, v + .1);
                wall(x + .9, b, v - .1, v + .1);
                wall(x - .9, x + .9, v - .1, v + .1, h + 2.46);
            } else {
                wall(a, b, v - .1, v + .1);
            }
        }
        slab('Lantern roof', a - .2, b + .2, c - .2, d + .2, top + .24, 'boards');
        definition.doors.push({ id, roomId: id, name: number + ' oak door', axis, x, y: h, z,
            width: 1.8, depth: .12, height: 2.46, color: '#604327', interactionRadius: 1.8,
            asset: 'pointedOakDoor' });
        definition.rooms.push({ id, number, kind: 'classroom', destinationLabel: number + ' · ' + className,
            bounds: { x: (a + b) / 2, z: (c + d) / 2, y: h, width: b - a - .3, depth: d - c - .3, height: 3.8 } });
        definition.signs.push({ name: number + ' plaque', lines: [number, className], x: side ? x - swing * .15 : x + 2,
            y: h + 1.61, z: side ? z - 2.15 : z - .15, rotationY: side ? -90 * swing : 180,
            width: 1.83, height: .59, style: 'oak' });
    }

    slab('Sorting pit', 139.5, 180, -13, 14, -7);
    slab('Distribution counter', 139.5, 144, -11, 2, 0, 'boards');
    steps(144, -9, .5, 0, 4, 0, y, 20);
    slab('Linen inspection', 144, 154, -5, 2, y);
    slab('Public walk', 154, 180, -13, 2, y);
    slab('Porter walk', 140, 154, -13, -9, y);
    slab('Laundry return', 140, 144, -9, 2, y);
    block('Sorting trolley', 143.2, 144, -2.45, 1.97, 0, .66, '#395960');
    slab('Sorting table', 144, 148, -2.45, 2, -.65, 'boards');
    // The washdown pit is safe even with both paths retracted.
    slab('Water sump', 139.5, 180, -37, -13, -6.6);
    slab('Valve platform', 139.5, 180, -19, -13, y);
    slab('Demonstration', 139.5, 180, -37, -27, y);
    slab('West passage', 139.5, 146, -27, -19, y);
    block('Pipe chase', 145.8, 146, -27, -13, y, 1.2);
    block('Wash bay return', 146, 154, -13.2, -13, y, 1.2);
    steps(150, -26.8, 0, .43, 3, y, -6.6, 17);
    slab('Receiving dock', 146, 152, 2, 3, y);
    slab('Teaching dock', 167, 180, 2, 14, y, 'boards');
    slab('Flying gallery', 154, 167, 8.4, 10.8, y, 'boards');
    slab('Dispatch', 140, 146, 2, 14, y);
    steps(153.6, 11, -.4, 0, 2.6, -7, y, 19);
    block('Dispatch rail', 152.1, 166.9, 1.9, 2.08, y, y + 1.41, '#263c41');
    block('Parcel return', 154.63, 155.37, .49, 1.91, y, -1.4, '#386060');
    block('Parcel riser', 154.63, 155.37, .49, 1.23, -1.4, -.1, '#386060');
    block('Sorting screen', 166.9, 180, 1.9, 2.08, y, y + 4.7);
    block('Loading guide', 145.8, 146, 3, 6.75, y, y + 1.32, '#294046');
    block('Carriage screen', 153.8, 154, -8.95, 1.85, -7, y - .3);
    block('Belt side', 139.5, 146, 1.82, 2, -7, y - .24);
    for (const x of [139.4, 180]) {
        block('Mill frontage', x - .1, x + .1, -37, 14, -7.3, 7.8);
    }
    block('Mill end', 139.5, 180, -37.2, -37, -7.3, 7.8);
    block('Sorting end', 139.5, 166, 14, 14.2, -7.3, 7.8);
    block('Sorting end', 170, 180, 14, 14.2, -7.3, 7.8);
    block('Hoist lintel', 166, 170, 14, 14.2, -.44, 7.8);
    block('Hoist sill', 166, 170, 14, 14.2, -7.3, y - .24);
    block('Loading dock retaining wall', 166.86, 167.1, 2, 14, -7, y - .24);
    block('Stair retaining wall', 140, 154, -9.2, -9, -7, y);
    block('Passage retaining wall', 140, 180, -13.2, -13, -7, y);
    block('Rail foot', 139.5, 140, -11, 2, -7, 0);
    block('Distribution rail', 139.5, 144, 1.95, 2.05, 0, 1.32, '#374c52');
    block('Stair cheek', 144, 154, -5.08, -5, y, 0);
    block('Stair guard', 139.5, 144, -11.1, -11, 0, 1.33, '#374c52');
    block('Landing guard', 143.9, 144, -11, -9, 0, 1.33, '#374c52');
    block('Landing guard', 143.9, 144, -5, -2.45, 0, 1.33, '#374c52');
    slab('Mill ceiling', 139.5, 180, -37, 14, 8);
    for (const spec of SERVICE_CLASSES.slice(0, 3)) {
        room(spec);
    }

    definition = areas[1].definition;
    slab('Lift lobby', 166, 180, 14, 15.5, y);
    slab('West landing', 166, 173, 15.5, 17, y);
    slab('Engine house floor', 154, 182, 15, 54, bottom - 3.6);
    slab('Lower landing', 166, 180, 15, 21, bottom);
    slab('Stokehold', 154, 182, 21, 30, bottom);
    slab('Boiler platform', 154, 182, 39, 54, bottom, 'boards');
    steps(157, 30, 0, .42, 3, bottom, bottom - 3.6, 20);
    for (const x of [154, 182]) {
        block('Cinder wall', x - .1, x + .1, 21, 54, bottom - 4, 3);
    }
    block('Chimney wall', 154, 182, 54, 54.2, bottom - 4, 3);
    slab('Smoke vault', 154, 182, 21, 54, 3.2);
    for (const x of [173, 177]) {
        block('Lift glazing', x - .07, x + .07, 15.5, 19.5, bottom, 0, '#9bc4bb', .13);
    }
    block('Upper shaft', 173, 177, 15.35, 15.5, bottom, y, '#263839');
    block('Lower shaft', 173, 177, 19.5, 19.65, bottom + 2.7, 0, '#263839');
    for (let i = 0; i < 4; i++) {
        const h = y - i * 3.5;
        const left = i % 2 === 0;
        const x = left ? 166.4 : 169.5;
        steps(x, left ? 17 : 25, 0, left ? .4 : -.4, 2.42, h, h - 3.5, 20);
        slab('Half landing', 166.4, 172.4, left ? 25 : 15, left ? 27 : 17, h - 3.5);
    }
    for (const x of [166, 180]) {
        block('Lift tower wall', x - .12, x + .12, 14, 21, bottom - 4, 1);
    }
    block('Lift back', 166, 180, 14.8, 15, bottom - 4, y - .24);
    block('Lobby wall', 177, 180, 15.5, 15.7, y, 1);
    block('Lift shaft hopper', 172.55, 173, 15.5, 20.7, y, 1);
    block('Engine wall', 154, 166, 20.85, 21, bottom - 4, 3);
    block('Engine wall', 180, 182, 20.85, 21, bottom - 4, 3);
    block('Lift roof', 166, 180, 14, 21, 1, 1.24);
    block('Stair cheek', 166.28, 166.4, 21, 27, bottom, 1);
    block('Stair cheek', 171.96, 172.08, 17, 27, bottom + 2.5, 1);
    block('Stair window', 166.4, 172.4, 27, 27.13, bottom + 2.3, 1, '#8ca3a2', .27);
    // Taper the drum courses around the same centre lines as the millwork.
    for (const [x, z, r] of BOILER_DRUMS) {
        for (let j = -6; j < 6; j++) {
            const reach = r * Math.sqrt(1 - ((j + .5) / 6) ** 2);
            block('Boiler course', x - reach, x + reach, z + j * r / 6, z + (j + 1) * r / 6,
                bottom, .85, '#583225');
        }
        block('Firebox', x - 2.05, x + 2.05, z - r - .49, z - r + .13, bottom, -13.87, '#263238');
    }
    room(SERVICE_CLASSES[3]);
    // The atlas release is a reciprocal shortcut through two existing
    // walls. Join the gallery parapet to the outer wall behind the case.
    definition = manifest.areas.find(a => a.id === 'upper-schools').definition;
    block('Atlas case end wall', 67.8, 68, 96.48, 99.7, 3.24, 6.45, '#63432a');
    return exit;
}
