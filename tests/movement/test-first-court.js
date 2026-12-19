// Exercise the shipped school through the same spatial queries used by Player.
function registerFirstCourtTests(test, manifest, levelsUrl) {
    function check(condition, message) {
        if (!condition) {
            throw new Error(message);
        }
    }

    test('the school-day sequence validates destination IDs, chronology and departure data', () => {
        const world = registerSchoolAreas(schoolFromManifest(manifest));
        const data = manifest.daySchedule;
        const day = new SchoolDay(data, world);
        check(day.createSession().destinationRoomId === 'ER-G-01', 'Wrong first scheduled classroom');
        check(day.advance() && day.checkpoint.roomId === 'ER-G-01', 'Missing departure from the previous classroom');
        const latin = day.createSession();
        check(latin.getSchoolTime(0) === '09:45' && latin.snapshot(0).remainingMs === 30000,
            'The Latin clock must start from the preceding lesson end');
        check(day.advance() && day.checkpoint.roomId === 'north-latin', 'Missing departure from Latin');
        check(day.advance() && day.checkpoint.roomId === 'GH-G-02', 'Missing departure from English Composition');
        const cartography = day.createSession();
        check(cartography.destinationRoomId === 'upper-cartography' &&
            cartography.getSchoolTime(0) === '12:30' && cartography.snapshot(0).remainingMs === 102000,
            'The Cartography clock must allow 102 seconds from 12:30');
        check(day.advance() && day.checkpoint.roomId === 'upper-cartography', 'Missing departure from Cartography');
        const maintenance = day.createSession();
        check(maintenance.getSchoolTime(0) === '14:45' && maintenance.destinationRoomId === 'utility-closet' &&
            maintenance.schedule.destinationLabel === 'Great Hall Utility Closet', 'Wrong fifth lesson');
        check(day.advance() && day.checkpoint.roomId === 'utility-closet', 'Missing departure from Applied Maintenance');
        const campanology = day.createSession();
        check(campanology.destinationRoomId === 'bell-chamber' && campanology.getSchoolTime(0) === '16:00' &&
            campanology.snapshot(0).remainingMs === 80000 && campanology.schedule.destinationLabel === 'G-301 · Bell Chamber',
            'Campanology must depart at 16:00 with the approved classroom and 80 seconds');
        check(!day.advance(), 'The school day must end after Campanology');
        day.restart();
        check(!day.checkpoint && day.createSession().getSchoolTime(0) === '08:15', 'Day reset failed');
        const twoClassDay = new SchoolDay({ ...data, lessons: data.lessons.slice(0, 2) }, world);
        check(twoClassDay.advance() && !twoClassDay.advance(), 'Two-lesson schedules must still finish after Latin');
        for (const modify of [
            lessons => { lessons[1].id = lessons[0].id; },
            lessons => { lessons[1].roomId = 'map-store'; },
            lessons => { lessons[1].startTime = '09:45'; },
            lessons => { lessons[0].departure.position.x = -16; },
            lessons => { lessons[0].departure.doorId = 'north-latin'; },
            lessons => { lessons[1].endTime = '10:15'; },
            lessons => { delete lessons[1].departure; },
            lessons => { lessons[1].departure.position.z = 72; },
            lessons => { lessons[2].startTime = '11:00'; }
        ]) {
            const invalid = JSON.parse(JSON.stringify(data));
            modify(invalid.lessons);
            let rejected = false;
            try {
                new SchoolDay(invalid, world);
            } catch {
                rejected = true;
            }
            check(rejected, 'Invalid school-day data was accepted');
        }
    });

    test('English Composition requires entry to Room G-003 strictly before the bell', () => {
        const day = new SchoolDay(manifest.daySchedule, registerSchoolAreas(schoolFromManifest(manifest)));
        day.advance();
        day.advance();
        for (const [arrivalAt, phase] of [[44999, 'arrived'], [45000, 'late']]) {
            const session = day.createSession();
            check(session.getSchoolTime(0) === '11:00' && session.snapshot(0).remainingMs === 45000,
                'The return leg must start at 11:00 with 45 seconds');
            session.start();
            session.setPlayAccess(true, 0);
            check(!session.enterRoom(day.checkpoint.roomId, 100), 'Staying in Latin must never satisfy the return leg');
            check(session.enterRoom('GH-G-02', arrivalAt) && session.phase === phase, 'Incorrect bell boundary result');
            check(session.snapshot(arrivalAt).arrivedRoomId === (phase === 'arrived' ? 'GH-G-02' : null),
                'The deadline must win over attempted room entry');
        }
    });

    async function withSchool(run) {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
        const scene = new THREE.Scene();
        try {
            world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
            await Promise.all([...world.areas.keys()].map(id => world.loadArea(id)));
            for (const id of world.areas.keys()) {
                world.activateArea(id);
            }
            await run(world, scene);
        } finally {
            world.dispose();
        }
    }

    test('Cartography requires upstairs room entry strictly before 14:12', () =>
        withSchool(world => {
            const day = new SchoolDay(manifest.daySchedule, world);
            day.advance();
            day.advance();
            day.advance();
            for (const approach of [
                { x: 44, y: 3.24, z: 98.4 },
                { x: 65.1, y: 0, z: 92.2 },
                { x: 63, y: 3.24, z: 98.4 }
            ]) {
                check(world.openDoor(approach), 'Expected an accessible annex room');
            }
            const upstairs = { x: 63, y: 3.24, z: 102 };
            const wrongDestinations = [
                [{ ...upstairs, y: 0 }, null],
                [{ x: 44, y: 3.24, z: 102 }, 'upper-writing'],
                [{ x: 65, y: 0, z: 96 }, 'upper-records']
            ];
            for (const [arrivalAt, phase] of [[101999, 'arrived'], [102000, 'late']]) {
                const session = day.createSession();
                session.start();
                session.setPlayAccess(true, 0);
                for (const [position, roomId] of wrongDestinations) {
                    check(world.getEnteredRoomId(position) === roomId, 'Unexpected room at wrong destination: ' + roomId);
                    check(!session.enterRoom(roomId, 100), 'Wrong destination satisfied Cartography');
                }
                const destination = world.getEnteredRoomId(upstairs);
                check(destination === 'upper-cartography', 'Cartography arrival was not recognized upstairs');
                check(session.enterRoom(destination, arrivalAt) && session.phase === phase,
                    'Cartography must enforce the exact 14:12 boundary');
            }
        }));

    test('First Court registers reciprocal links and rejects broken paths to the scheduled room', () => {
        const school = schoolFromManifest(manifest);
        const { areas, rooms } = registerSchoolAreas(school);
        check(rooms.get(manifest.challenge.schedule.roomId) === 'east-range', 'Missing East Range room');
        for (const { from, to } of manifest.connections) {
            check(areas.get(from).neighbors.includes(to) && areas.get(to).neighbors.includes(from), 'One-way link');
        }
        const [ab, bc] = manifest.connections;
        for (const [connections, expected] of [
            [[ab], /Unreachable scheduled room/],
            [[ab, bc, ab], /Invalid school connection/],
            [[ab, { ...bc, to: 'missing' }], /Invalid school connection/],
            [[ab, { ...bc, approachFrom: [0, 1, 2] }], /Invalid school connection/],
            [[ab, { ...bc, approachFrom: [0, 8, 8, 36] }], /Streaming regions must cover/],
            [[ab, { ...bc, aperture: { ...bc.aperture, max: bc.aperture.min } }], /Invalid school connection/]
        ]) {
            let message = '';
            try {
                schoolFromManifest({ ...manifest, connections });
            } catch (error) {
                message = error.message;
            }
            check(expected.test(message), 'Invalid graph accepted or incorrect error: ' + message);
        }
        for (const mutate of [
            data => { data.areas[1].id = data.areas[0].id; },
            data => { data.areas[1].required = []; },
            data => { data.areas[1].definition.rooms[0].id = data.areas[0].definition.rooms[0].id; },
            data => { data.challenge.schedule.roomId = 'unknown-room'; },
            data => { data.challenges.latin.schedule.roomId = 'old-library'; }
        ]) {
            const invalid = JSON.parse(JSON.stringify(manifest));
            mutate(invalid);
            let accepted = false;
            try {
                registerSchoolAreas(schoolFromManifest(invalid));
                accepted = true;
            } catch (error) {
                check(/Invalid|Duplicate|Unreachable/.test(error.message), error.message);
            }
            check(!accepted, 'Invalid area or room was accepted');
        }
    });

    test('First Court streams ten alternating loops with reversals, stable resources and restored door swings', async () => {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
        const scene = new THREE.Scene();
        world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
        const requests = new Map();
        const readTemplate = world.cache.readTemplate.bind(world.cache);
        world.cache.readTemplate = url => {
            requests.set(url, (requests.get(url) ?? 0) + 1);
            return readTemplate(url);
        };
        const doors = [[-21, -3], [1, 23], [26, 37]];
        const [a, b, c] = manifest.areas.map(area => area.id);
        const retained = [];
        const retired = new Set();
        const route = [[-19.8, -12.8], [-19.8, 2], [-7, 2], [-5, 2], [-7, 2], [2.45, 2], [2.45, 34],
            [9, 34], [11, 34], [9, 34], [18, 34], [18, 35], [26, 35], [26, 37], [26, 35],
            [18, 35], [18, 42], [11, 42], [9, 42], [11, 42], [-13, 42], [-13, 22], [-19.8, 22], [-19.8, 2], [-19.8, -12.8]];
        const player = new Player(GAME_CONFIG);
        let now = 0;
        async function update(delta) {
            now += delta * 1000;
            const missing = world.updateResidency(player.position, now, GAME_CONFIG.moveSpeed * delta + GAME_CONFIG.playerRadius);
            check(!missing, 'Hold on a prepared route: ' + missing);
            await Promise.all([...world.areas.values()].map(area => area.streaming));
            for (const id of [a, b, c]) {
                if (!world.active.has(id)) {
                    retired.add(id);
                }
            }
            player.update(delta, world);
        }
        async function walk(x, z, airborne) {
            const dx = x - player.position.x;
            const dz = z - player.position.z;
            const distance = Math.hypot(dx, dz);
            player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
            player.pressAction('moveForward');
            const orientation = player.camera.quaternion.clone();
            let remaining = distance / GAME_CONFIG.moveSpeed;
            while (remaining > 1e-8) {
                const delta = Math.min(1 / 30, remaining);
                await update(delta);
                remaining -= delta;
            }
            player.clearInput();
            check(Math.hypot(player.position.x - x, player.position.z - z) < 0.01, 'Broken streamed route at ' + [x, z]);
            check(airborne ? player.position.y > 0.1 : Math.abs(player.position.y) < 0.001,
                'Unexpected seam height at ' + [x, z]);
            check(orientation.angleTo(player.camera.quaternion) < 1e-6, 'Streaming changed orientation');
        }
        function open(x, z) {
            check(world.openDoor({ x, y: 0, z }), 'Door did not open at ' + [x, z]);
        }
        function swing(id) {
            const [doorId] = world.area(id).doors.keys();
            return [doorId, world.active.get(id).doors.find(door => door.id === doorId).panel.rotation.y];
        }
        function verifySwing(id, [doorId, angle]) {
            const level = world.active.get(id);
            const door = level?.doors.find(door => door.id === doorId);
            check(door?.isOpen, 'Restored door was closed: ' + id);
            check(angle === door.panel.rotation.y, 'Restored door changed swing: ' + id);
        }
        function measure() {
            return JSON.stringify([
                [...world.active.keys()].sort(), world.cache.templates.size, scene.children.length,
                [...world.active.values()].reduce((sum, level) => sum + level.solids.length, 0),
                world.lighting.fixtures.length, world.lighting.lights.filter(light => light.castShadow).length
            ]);
        }
        try {
            await Promise.all(world.initialAreaIds.map(id => world.streamArea(id)));
            check(world.active.has(a) && world.active.has(b) && !world.active.has(c), 'Startup did not defer the range');
            player.resetPosition({ x: -19.8, y: 0, z: -12.8 }, null, world);
            open(...doors[0]);
            open(...doors[1]);
            const original = [swing(a), swing(b)];
            for (let loop = 0; loop < 10; loop++) {
                const points = loop % 2 ? route.slice().reverse() : route;
                for (let index = 1; index < points.length; index++) {
                    const point = points[index];
                    const reversing = loop === 0 && points[index - 1].join() === points[index + 1]?.join();
                    if (reversing) {
                        player.pressAction('jump');
                        await walk(...point, true);
                        await walk(...points[++index], true);
                        await update(0.4);
                        check(player.isGrounded, 'Player lost floor support after reversing in the air');
                    } else {
                        await walk(...point, false);
                    }
                    if (point[0] === 26 && point[1] === 37 && !original[2]) {
                        open(...doors[2]);
                        original[2] = swing(c);
                    }
                    for (const [index, id] of [a, b, c].entries()) {
                        if (original[index] && world.active.has(id)) {
                            verifySwing(id, original[index]);
                        }
                    }
                }
                // Let the area keep interval elapse in the same A+B viewpoint each lap.
                await update(0.6);
                retained.push(measure());
            }
            check(retired.size === 3 && !world.active.has(c), 'One or more areas never retired');
            check(retained.every(value => value === retained[0]), 'Retained resources grew: ' + retained);
            check(requests.size === world.cache.templates.size &&
                [...requests.values()].every(count => count === 1), 'Shared template fetched or parsed twice');
            world.reset();
            check(world.active.has(a) && world.active.has(b) && !world.active.has(c) &&
                [...world.areas.values()].every(area => !area.doors.size), 'Restart did not restore the initial area and doors');
        } finally {
            world.dispose();
        }
        check(scene.children.length === 0 && world.cache.templates.size === 0 &&
            world.lighting.registrations.size === 0, 'World teardown retained resources');
    });

    test('First Court ignores a late preparation after retreat and can immediately request it again', async () => {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
        try {
            const scene = new THREE.Scene();
            world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
            await Promise.all(world.initialAreaIds.map(id => world.streamArea(id)));
            const destination = [...world.areas.keys()].find(id => !world.initialAreaIds.includes(id));
            const prepare = world.cache.prepare.bind(world.cache);
            let complete;
            world.cache.prepare = () => new Promise(resolve => { complete = resolve; });
            const approach = { x: -13, z: -4.7 };
            const spawn = manifest.playerStart;
            check(!world.updateResidency(approach, 0, 0.4), 'Prefetch held movement');
            const obsolete = world.area(destination).streaming;
            check(obsolete, 'No prefetch started');
            world.updateResidency(spawn, 600, 0.4);
            world.cache.prepare = prepare;
            world.updateResidency(approach, 700, 0.4);
            await world.area(destination).streaming;
            const activeLevel = world.active.get(destination);
            complete();
            await obsolete;
            check(activeLevel && world.active.get(destination) === activeLevel &&
                world.passageState(destination) === 'ready', 'Stale load replaced the current request');
        } finally {
            world.dispose();
        }
    });

    test('First Court requests scenery before the corner and guards views in either direction', () =>
        withSchool(async world => {
            for (const [id, approach, view] of [
                ['library-gallery', [2.5, 25], [2.5, 30.2]],
                ['library-gallery', [18, 42], [18, 41]],
                ['north-teaching', [37, 35], [45.3, 35]],
                ['book-passage', [40, 35], [45.3, 35]]
            ]) {
                // The previous view had all areas resident. Retire the destination
                // and inspect the upcoming physics step before its load resolves.
                for (const area of world.areas.values()) {
                    area.keepUntil = 500;
                }
                world.unloadArea(id);
                check(!world.updateResidency({ x: approach[0], z: approach[1] }, 0, 0.4),
                    'Premature hold on approach to ' + id);
                const pending = world.area(id).streaming;
                check(pending, 'No request before the turn to ' + id);
                check(world.updateResidency({ x: view[0], z: view[1] }, 1, 0.4) === id,
                    'Pending scenery could be revealed at ' + view);
                await pending;
                check(world.passageState(id) === 'ready', 'Passage did not become ready');
            }
        }));

    if (typeof window !== 'undefined') {
        test('First Court corridor panoramas match the full school using only guaranteed residency', () =>
            withSchool((world, scene) => {
                const renderer = new THREE.WebGLRenderer();
                const target = new THREE.WebGLRenderTarget(384, 216);
                const camera = new THREE.PerspectiveCamera(80, 16 / 9, 0.1, 160);
                const full = new Uint8Array(target.width * target.height * 4);
                const resident = full.slice();
                scene.background = new THREE.Color(manifest.skyColor);
                scene.fog = new THREE.Fog(manifest.skyColor, GAME_CONFIG.fogNear, GAME_CONFIG.fogFar);
                const capture = buffer => {
                    renderer.render(scene, camera);
                    renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, buffer);
                };
                try {
                    renderer.setRenderTarget(target);
                    for (const level of world.active.values()) {
                        for (const door of level.doors) {
                            level.swingDoor(door, 1);
                        }
                    }
                    const uncovered = [];
                    for (const [x, y, z] of [
                        [44, 8.6, 35], [48.6, 8.6, 35], [48.6, 8.6, 28], [48.6, 8.6, 23.2],
                        [48.6, 8.6, 18.75], [48.6, 8.6, 13.2], [48.6, 8.6, 7.75],
                        [36.25, 8.6, 22.7], [36.25, 8.6, 26], [36.25, 8.6, 7.3], [36.25, 8.6, 19.15],
                        [38.6, 8.6, 27.8], [34.6, 2.9, 15.3], [41.2, 5.75, 15.3], [2.81, 0, 3.70], [4.23, 0, 17.08], [2.5, 0, 33.5], [18, 0, 38.4], [48, 0, 35],
                        [31.75, 4.86, 32.5], [31.75, 8.6, 32.5], [39.92, 8.6, 34.2],
                        [48, 0, 39], [64.45, 0, 75.8], [58, 0, 84], [45.3, 2.4, 62],
                        [48, 0, 45], [64, 0, 50], [50.85, 0, 42.7], [64, 0, 46.8],
                        [64, 0, 35.75], [71.9, 0, 39], [55.1, .48, 35.15]]) {
                        const optional = [...world.areas].filter(([, area]) =>
                            !area.required.some(region => withinRegion({ x, y, z }, region))).map(([id]) => id);
                        for (const h of [1.6, 2.55]) {
                            for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
                                camera.position.set(x, y + h, z);
                                camera.lookAt(x + dx, y + h, z + dz);
                                capture(full);
                                const programs = renderer.info.programs.length;
                                for (const id of optional) {
                                    world.deactivateArea(id);
                                }
                                capture(resident);
                                check(renderer.info.programs.length === programs,
                                    'Retirement compiled a new shader for the same view at ' + [x, z]);
                                for (const id of optional) {
                                    world.activateArea(id);
                                }
                                if (!full.every((value, i) => Math.abs(value - resident[i]) <= 1)) {
                                    const view = [x, y + h, z, dx, dz];
                                    const previous = uncovered.length;
                                    for (const id of optional) {
                                        world.deactivateArea(id);
                                        capture(resident);
                                        if (!full.every((value, i) => Math.abs(value - resident[i]) <= 1)) {
                                            uncovered.push(id + ' at ' + view);
                                        }
                                        world.activateArea(id);
                                    }
                                    if (uncovered.length === previous) {
                                        uncovered.push(optional.join(', ') + ' together at ' + view);
                                    }
                                }
                            }
                        }
                    }
                    check(!uncovered.length, 'Visible unloaded areas: ' + uncovered.join('; '));
                } finally {
                    renderer.setRenderTarget(null);
                    target.dispose();
                    renderer.dispose();
                }
            }));

        test('First Court unload leaves the same rendered scenery and lighting at sheltered viewpoints', async () => {
            const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
            const scene = new THREE.Scene();
            const renderer = new THREE.WebGLRenderer();
            const camera = new THREE.PerspectiveCamera(75, 16 / 9, 0.1, GAME_CONFIG.fogFar);
            const target = new THREE.WebGLRenderTarget(320, 180);
            const before = new Uint8Array(target.width * target.height * 4);
            const after = before.slice();
            const [a, b, c] = manifest.areas.map(area => area.id);
            function capture(buffer) {
                renderer.render(scene, camera);
                renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, buffer);
            }
            try {
                scene.background = new THREE.Color(manifest.skyColor);
                scene.fog = new THREE.Fog(manifest.skyColor, GAME_CONFIG.fogNear, GAME_CONFIG.fogFar);
                world.attach(scene, new LightingManager(scene, renderer));
                renderer.setRenderTarget(target);
                for (const [id, from, to] of [
                    [c, [-16, 1.6, -13], [-6, 1.8, 2]],
                    [c, [2.45, 1.6, 2], [-6, 1.8, 2]],
                    [c, [-19.88, 1.6, 6.35], [-19.6, 1.45, 16.1]],
                    [c, [-19.8, 1.6, 19.4], [-19.97, 1.43, 10.7]],
                    [c, [-19.95, 2.55, 19.72], [-16.7, 1.48, 22.65]],
                    [c, [-16.60, 1.6, 16.03], [-14.45, 1.46, 19.20]],
                    [c, [-15.44, 1.6, 32.15], [-18.95, 1.50, 32.13]],
                    [c, [2.55, 1.6, 7.45], [0, 3.6, 7.45]],
                    [c, [2.53, 2.55, 25.15], [2.5, 4.8, 30.1]],
                    [a, [4.23, 1.6, 29], [17.7, 9.5, 28.5]],
                    [a, [4.23, 1.6, 29], [0, 1.8, 23]],
                    [a, [34.63, 3.04, 41.85], [17.7, 9.5, 28.5]],
                    [b, [-13, 1.6, 30], [-13, 1.8, 42]]
                ]) {
                    await Promise.all([a, b, c].map(areaId => world.streamArea(areaId)));
                    camera.position.set(...from);
                    camera.lookAt(...to);
                    capture(before);
                    world.unloadArea(id);
                    capture(after);
                    check(before.every((value, index) => Math.abs(value - after[index]) <= 1),
                        'Visible geometry or lighting changed at ' + from);
                }
            } finally {
                world.dispose();
                renderer.setRenderTarget(null);
                target.dispose();
                renderer.dispose();
            }
        });
    }

    test('Furnished First Court classrooms share their models and keep the teaching aisles clear', () =>
        withSchool((world, scene) => {
            const object = name => {
                const instance = scene.getObjectByName(name);
                check(instance, 'Missing room fitting: ' + name);
                return instance;
            };
            const bounds = name => new THREE.Box3().setFromObject(object(name));
            for (const kind of ['teacher desk', 'standing chalkboard']) {
                const schoolroom = object('Schoolroom ' + kind);
                const mathematics = object('Mathematics ' + kind);
                check(schoolroom.getObjectByProperty('isMesh', true).geometry ===
                    mathematics.getObjectByProperty('isMesh', true).geometry, 'Teaching model is not shared: ' + kind);
            }
            for (const [caseName, rows] of [['west', ['books', 'lower books']], ['east', ['books', 'upper books']]]) {
                const shelf = bounds('Reading bookcase ' + caseName);
                for (const row of rows) {
                    check(shelf.containsBox(bounds('Reading bookcase ' + caseName + ' ' + row)),
                        'Reading books extend past their case');
                }
            }
            const rug = bounds('Reading_room_rug');
            check(rug.min.y > 0.005 && rug.max.y < 0.012, 'Reading rug is not separated from the floor');
            for (const name of ['Reading room print and rug', 'Schoolroom copywork on slate', 'Mathematics geometry on slate',
                'Porter counter and waiting area', 'Reception plaster and oak',
                'East Range plaster and oak', 'Cloakroom peg shelf and work aprons']) {
                object(name);
                check(!scene.getObjectByName(name + ' collision'), 'Unexpected decorative collision: ' + name);
            }
            for (const [approach, aisle, roomId] of [
                [[-19.35, 16], [[-18.3, 16], [-17, 16], [-16.65, 16], [-14.5, 16.4], [-14.5, 17.45]], 'GH-G-02'],
                [[26, 37], [[26, 38], [26, 40], [26, 41.2], [26, 43.5]], 'ER-G-01']
            ]) {
                const [x, z] = approach;
                check(world.openDoor({ x, y: 0, z }), 'Cannot open classroom ' + roomId);
                for (const [aisleX, aisleZ] of aisle) {
                    check(!world.isBlocked({ x: aisleX, y: 0, z: aisleZ }, GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight),
                        'Obstructed classroom aisle in ' + roomId + ' at ' + [aisleX, aisleZ]);
                }
                const [insideX, insideZ] = aisle.at(-1);
                check(world.getEnteredRoomId({ x: insideX, y: 0, z: insideZ }) === roomId, 'Room identity changed');
            }
            check(world.isBlocked({ x: -18.23, y: 0, z: 32.6 }, GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight),
                'Reading table has no fitted collision');
        }));

    test('First Court roof joints, plaster corner and lookout recess cover the former visible defects', () =>
        withSchool((world, scene) => {
            const meshes = [];
            scene.updateMatrixWorld(true);
            scene.traverseVisible(object => {
                if (object.isMesh && object.material.visible && object.material.opacity > 0.95) {
                    meshes.push(object);
                }
            });
            for (const [from, to, name] of [
                [[-19.5, 2, 20.506], [-18.2, 2, 20.506], 'Soft_limewash'],
                [[-19.5, 2, 20.510], [-18.2, 2, 20.510], 'Soft_limewash'],
                [[-14.45, 1.6, -8.65], [-14, 9.26, -15.82], 'GatehouseJoints_arrival_gable'],
                [[2.55, 1.6, 7.45], [2.5, 5.1, 4.035], 'CloisterJoints_stone_joints'],
                [[2.53, 2.55, 25.15], [2.5, 5.77, 28.97], 'CloisterJoints_stone_joints'],
                [[33.75, 3.04, 41.85], [30.65, -0.12, 40.85], 'EastRangeJoints_recess_paving']
            ]) {
                const eye = new THREE.Vector3(...from);
                const direction = new THREE.Vector3(...to).sub(eye).normalize();
                const hit = new THREE.Raycaster(eye, direction).intersectObjects(meshes)[0]?.object;
                check(hit?.name === name, 'Expected ' + name + ' from ' + from + ', found ' + hit?.name);
            }
            for (const level of world.active.values()) {
                check(!level.solids.some(solid => solid.id.includes('%20fitted%20joins')),
                    'Fitted joins added new collision in ' + level.areaId);
            }
        }));

    test('Scholars’ Passage finishes continue through both turns and leave thresholds clear', () =>
        withSchool((world, scene) => {
            const [gatehouse] = world.initialAreaIds;
            const level = world.active.get(gatehouse);
            const finishes = scene.getObjectByName('Scholars Passage finishes');
            const portrait = scene.getObjectByName('Scholars Passage portrait');
            const runner = scene.getObjectByName('Worn_Scholars_Passage_runner');
            const trim = scene.getObjectByName('Scholars_oak_moulding');
            const notice = scene.getObjectByName('Schoolroom notices');
            check(finishes && portrait && runner && trim && notice, 'Passage finishes are missing');
            check(!level.solids.some(solid => solid.id.startsWith(gatehouse + '/placement/Scholars')),
                'Passage finishes added a collider');
            const runnerBounds = new THREE.Box3().setFromObject(runner);
            check(runnerBounds.min.y > 0.005 && runnerBounds.max.y < 0.012,
                'Runner is coplanar with the floor or raised above the boards');
            const finishBounds = new THREE.Box3().setFromObject(finishes);
            check(finishBounds.min.z >= 4.17 && finishBounds.max.z <= 43.33 &&
                finishBounds.min.x >= -21.49 && finishBounds.max.x <= 9.83,
            'Finish mesh extends outside the passage');

            scene.updateMatrixWorld(true);
            const visible = [];
            scene.traverseVisible(object => {
                if (object.isMesh && object.material.opacity !== 0 && object.material.visible) {
                    visible.push(object);
                }
            });
            function materialAt(position, direction) {
                const ray = new THREE.Raycaster(new THREE.Vector3(...position), new THREE.Vector3(...direction));
                return ray.intersectObjects(visible)[0]?.object.material.name;
            }

            const runs = [
                [-19.8, 6.6, 1, 0], [-17.8, 22, 0, 1], [-13, 28.25, 1, 0],
                [-7.25, 42, 0, 1], [13.45, 42, 0, 1]
            ];
            for (const [x, z, dx, dz] of runs) {
                for (const direction of [-1, 1]) {
                    const towardWall = [dx * direction, 0, dz * direction];
                    check(materialAt([x, 1.85, z], towardWall) === 'Soft limewash',
                        'Limewash interrupted at ' + [x, z]);
                    check(/^Scholars (recessed oak|oak moulding)$/.test(materialAt([x, 0.55, z], towardWall)),
                        'Panel run interrupted at ' + [x, z]);
                    check(materialAt([x, 1.046, z], towardWall) === 'Scholars oak moulding',
                        'Cap height changed at ' + [x, z]);
                }
                check(materialAt([x, 0.4, z], [0, -1, 0]) === 'Faded russet wool',
                    'Missing runner at ' + [x, z]);
            }
            for (const [x, z] of [[-19.4, 12.55], [-13, 36.5], [-6, 42], [13.45, 42]]) {
                check(materialAt([x, 3, z], [0, 1, 0]) === 'Scholars oak moulding',
                    'Missing transverse tie at ' + [x, z]);
            }
            check(materialAt([9.92, 2.0, 42], [0, 0, -1]) === 'Existing weathered stone',
                'Scholars cross-passage reveal lost its masonry');
            check(materialAt([2.45, 1.6, 14.0], [-1, 0, 0]) === 'Existing weathered stone',
                'Cloister spine lost its continuous stone');
            for (const [label, x, z] of [['Room G-002', -19.8, 11.48], ['Room G-003', -19.8, 14.47],
                ['Room G-004', -13, 33.52]]) {
                const plaque = scene.getObjectByName(label);
                const eye = new THREE.Vector3(x, 1.6, z);
                const ray = new THREE.Raycaster(eye, plaque.position.clone().sub(eye).normalize());
                check(ray.intersectObjects(visible)[0]?.object === plaque, label + ' is visually obstructed');
            }
            const runnerSupport = world.getVerticalCollision({ x: -19.8, y: 0.3, z: 12 }, -0.1, 0.3, 1.8);
            check(runnerSupport !== null && Math.abs(runnerSupport) < 1e-6, 'Runner changed floor contact');
            for (const z of [10, 16]) {
                check(world.isBlocked({ x: z === 10 ? -21.3 : -18.3, y: 0, z }, 0.3, 1.8), 'Closed door leaked');
            }
            check(world.openDoor({ x: -19.35, y: 0, z: 16 }) &&
                !world.isBlocked({ x: -18.3, y: 0, z: 16 }, 0.3, 1.8), 'Schoolroom threshold is obstructed');

            world.toggleDebugView();
            check(!finishes.visible && !portrait.visible && notice.visible &&
                scene.getObjectByName('East school wall chair rail 1 collision').visible,
            'Debug view lost the original outlines or shows decorative meshes over them');
        }));

    test('First Court seams support walking, jumping and immediate reversal across their clear width', () =>
        withSchool(world => {
            const { cameraHeight, playerHeight, playerRadius } = GAME_CONFIG;
            for (const { aperture } of manifest.connections.slice(0, 3)) {
                const { plane, min, max, ceiling } = aperture;
                const center = (min + max) / 2;
                check(world.isBlocked({ x: plane, y: ceiling - playerHeight + 0.04, z: center },
                    playerRadius, playerHeight), 'Missing portal lintel');
                for (const z of [min + playerRadius + 0.02, center, max - playerRadius - 0.02]) {
                    for (const jump of [false, true]) {
                        const player = new Player(GAME_CONFIG);
                        player.resetPosition({ x: plane - 0.55, y: 0, z }, { x: plane + 1, y: cameraHeight, z }, world);
                        const orientation = player.camera.quaternion.clone();
                        if (jump) {
                            player.pressAction('jump');
                        }
                        player.pressAction('moveForward');
                        player.update(0.2, world);
                        check(player.position.x > plane + 0.6, 'Blocked crossing at ' + [plane, z]);
                        check(jump ? player.position.y > 0.5 : Math.abs(player.position.y) < 0.001, 'Unexpected seam height');
                        player.releaseAction('moveForward');
                        player.pressAction('moveBack');
                        player.update(0.2, world);
                        check(Math.abs(player.position.x - (plane - 0.55)) < 0.001, 'Blocked reverse crossing');
                        check(orientation.angleTo(player.camera.quaternion) < 0.000001, 'Camera turned at a seam');
                    }
                }
            }
        }));

    test('All seven First Court pointed doorways share a fitted reveal and retain the original head collision', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const visible = [];
            scene.traverseVisible(object => {
                if (object.isMesh && object.material.opacity !== 0 && object.material.visible) {
                    visible.push(object);
                }
            });
            let portalCount = 0;
            for (const [areaId, level] of world.active) {
                for (const { name, x, y, z, rotationY, archOpening } of level.definition.environmentObjects ?? []) {
                    if (archOpening !== 'pointedOak' || name === 'Library Court passage head') {
                        continue;
                    }
                    portalCount++;
                    const alongX = rotationY === 0;
                    const walls = level.solids.filter(wall =>
                        wall.id.startsWith(areaId + '/placement/' + encodeURIComponent(name) + '/'));
                    check(walls.length === 16, name + ' changed the number of collision bands');
                    for (const wall of walls) {
                        const depth = alongX ? wall.maxZ - wall.minZ : wall.maxX - wall.minX;
                        const width = alongX ? wall.maxX - wall.minX : wall.maxZ - wall.minZ;
                        check(Math.abs(depth - 0.802) < 0.00001 && Math.abs(width - 1.8 / 16) < 0.00001 &&
                            Math.abs(wall.maxY - (y + 1.65)) < 0.00001, name + ' changed the collision bounds');
                    }
                    const reveal = scene.getObjectByName(name).getObjectByName('Fitted_limestone_arch_and_jambs');
                    const eye = new THREE.Vector3(x + (alongX ? 0 : -0.13), 1.45, z + (alongX ? -0.13 : 0));
                    for (const direction of [new THREE.Vector3(0, 1, 0),
                        new THREE.Vector3(alongX ? 1 : 0, 0, alongX ? 0 : 1),
                        new THREE.Vector3(alongX ? -1 : 0, 0, alongX ? 0 : -1)]) {
                        const hit = new THREE.Raycaster(eye, direction).intersectObjects(visible)[0];
                        check(reveal && hit?.object === reveal, name + ' has a competing or missing reveal face');
                    }
                }
            }
            check(portalCount === 7, 'Unexpected number of pointed First Court doorways');
        }));

    test('First Court doors, arrival bounds, stair treads and courtyard parapet match the playable routes', () =>
        withSchool(world => {
            const { playerRadius, playerHeight } = GAME_CONFIG;
            for (const [x, z, approach] of [[-22, -3, { x: -21, y: 0, z: -3 }],
                [26, 38, { x: 26, y: 0, z: 37 }]]) {
                const threshold = { x, y: 0, z };
                check(world.isBlocked(threshold, playerRadius, playerHeight), 'Closed doorway permits passage');
                check(world.openDoor(approach), 'Unable to open reachable door');
                check(!world.isBlocked(threshold, playerRadius, playerHeight), 'Open door blocks the threshold');
                check(world.getEnteredRoomId(threshold) === null, 'Threshold counted as arrival');
            }
            check(world.getEnteredRoomId({ x: -25, y: 0, z: -3 }) === null, 'Lodge counted as classroom');
            check(world.getEnteredRoomId({ x: 26, y: 0, z: 40 }) === 'ER-G-01', 'Missing classroom arrival');
            const player = new Player(GAME_CONFIG);
            player.resetPosition({ x: 35.45, y: 0, z: 37.5 }, { x: 35.45, y: 1.6, z: 42 }, world);
            player.pressAction('moveForward');
            player.update(0.7, world);
            check(player.isGrounded && Math.abs(player.position.y - 1.44) < 0.001, 'Stair landing inaccessible');
            player.releaseAction('moveForward');
            player.pressAction('moveBack');
            player.update(0.7, world);
            check(player.isGrounded && Math.abs(player.position.y) < 0.001, 'Cannot descend to the corridor');
            player.resetPosition({ x: 4.15, y: 0, z: 17 }, { x: 6, y: 1.6, z: 17 }, world);
            player.pressAction('jump');
            player.pressAction('moveForward');
            player.update(1.1, world);
            check(player.position.x < 4.75 && player.isGrounded, 'Player jumped through the courtyard parapet');
        }));

    test('First Court supports walking and jumping across the visible courtyard floor', () => withSchool(world => {
        const player = new Player(GAME_CONFIG);
        const routes = [
            [6.25, 4.45, 6.25, 3.45, -0.195],
            [14, 4.45, 14, 3.45, -0.195],
            [23.65, 4.45, 23.65, 3.45, -0.195],
            [6.25, 3.55, 23.65, 3.55, -0.195, 'moveBack'],
            [23.65, 3.55, 23.65, 28.8, -0.195],
            [23.65, 25.4, 6.25, 25.4, -0.195],
            [6.25, 28.8, 6.25, 3.55, -0.195],
            [6.25, 6, 23.5, 24, -0.195],
            [14, 4.45, 14, 8, -0.195, 'moveForward', true],
            [14, 6, 14, 24, -0.121],
            [6.25, 30, 3.8, 30, -0.195],
            [3.8, 30, 6.25, 30, -0.195]
        ];
        for (const [x, z, targetX, targetZ, minimumY, action = 'moveForward', jump] of routes) {
            const floor = world.getVerticalCollision({ x, y: 0, z }, -0.25, GAME_CONFIG.playerRadius,
                GAME_CONFIG.playerHeight) ?? -0.195;
            const direction = action === 'moveBack' ? -1 : 1;
            player.resetPosition({ x, y: floor, z }, {
                x: x + (targetX - x) * direction, y: floor + GAME_CONFIG.cameraHeight,
                z: z + (targetZ - z) * direction
            }, world);
            player.pressAction(action);
            if (jump) {
                player.pressAction('jump');
            }
            const distance = Math.hypot(targetX - x, targetZ - z);
            const steps = Math.ceil(distance / GAME_CONFIG.moveSpeed * 120);
            for (let step = 0; step < steps; step++) {
                player.update(1 / 120, world);
                const position = player.position;
                if (position.y < minimumY - 0.01) {
                    const below = [...world.active.values()].flatMap(level => level.solids.filter(solid =>
                        solid.maxY <= minimumY + 0.1 &&
                        position.x >= solid.minX && position.x <= solid.maxX &&
                        position.z >= solid.minZ && position.z <= solid.maxZ))
                        .sort((a, b) => b.maxY - a.maxY).slice(0, 3)
                        .map(solid => ({ id: solid.id, top: solid.maxY }));
                    throw new Error(JSON.stringify({
                        route: [x, z, targetX, targetZ], position: position.toArray(),
                        minimumY, activeAreas: [...world.active.keys()], surfacesBelow: below
                    }));
                }
            }
            check(Math.hypot(player.position.x - targetX, player.position.z - targetZ) < 0.3,
                'Obstructed courtyard route to ' + [targetX, targetZ] + ' at ' + player.position.toArray());
            player.clearInput();
        }
    }));

    test('All school rooms have unique public labels and only classrooms are schedulable', () =>
        withSchool((world, scene) => {
            const approved = new Map([
                ['porters-lodge', 'G-001'], ['bursar', 'G-002'], ['GH-G-02', 'G-003'],
                ['reading-room', 'G-004'], ['cloakroom', 'G-005'], ['HT-S-226', 'A-201'],
                ['HT-S-227', 'A-202'], ['HT-S-228', 'A-203'], ['SC-G-01', 'C-001'],
                ['SC-G-02', 'C-002'], ['EC-G-01', 'C-003'], ['EC-G-02', 'C-004'],
                ['EC-G-03', 'C-005'], ['SC-F-01', 'C-101'], ['SC-F-02', 'C-102'],
                ['EC-F-01', 'C-103'], ['EC-F-02', 'C-104'], ['EC-F-03', 'C-105'],
                ['ER-F-01', 'S-101'], ['ER-S-01', 'S-201'], ['ER-G-01', 'S-001'],
                ['map-store', 'S-002'], ['book-office', 'L-001'], ['catalogue-room', 'L-002'],
                ['old-library', 'L-003'], ['north-history', 'H-001'], ['north-latin', 'H-002'],
                ['north-greek', 'H-003'], ['binding-room', 'L-004'], ['map-room', 'L-005'],
                ['upper-writing', 'U-101'], ['upper-cartography', 'U-102'], ['upper-records', 'U-001'],
                ['great-hall', 'Great Hall'], ['utility-closet', 'Utility Closet'], ['bell-chamber', 'G-301'],
            ]);
            check(world.roomNumbers.size === approved.size &&
                [...approved].every(([id, number]) => world.roomNumbers.get(id) === number),
                'Public room codes differ from the approved map');
            for (const [id, number] of world.roomNumbers) {
                const title = id === 'great-hall' ? 'West Walk hall entrance' :
                    id === 'utility-closet' ? 'Utility Closet' : 'Room ' + number;
                check(scene.getObjectByName(title), 'Missing public plaque for ' + id);
            }
            for (const [x, z, dx, dz, open] of [
                [-22, -3, 1, 0, true], [-21.3, 10, 1, 0, false], [-18.3, 16, -1, 0, true],
                [-14.5, 32, 1, 0, true], [0, 23, 1, 0, true], [26, 38, 0, -1, true], [39.5, 38, 0, -1, false],
                [46.5, 45, 1, 0, true], [46.5, 54.5, 1, 0, true], [46.5, 62, 1, 0, true],
                [50, 73.5, 0, -1, true], [61, 77, 1, 0, true], [65, 77, -1, 0, true],
                [79.3, 62.5, -1, 0, true], [79.3, 55, -1, 0, false],
                [40, 58.5, 0, -1, true], [58.5, 81.5, 0, 1, true]
            ]) {
                const threshold = { x, y: 0, z };
                const approach = { x: x + dx, y: 0, z: z + dz };
                const blocked = () => world.isBlocked(threshold, GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight);
                check(blocked(), 'Door missing its collision at ' + [x, z]);
                check(world.canOpenDoor(approach) === open && world.openDoor(approach) === open, 'Wrong interaction');
                check(blocked() !== open, 'Incorrect passage after interaction at ' + [x, z]);
            }
            for (const roomId of world.roomNumbers.keys()) {
                const schedule = { ...manifest.challenge.schedule, roomId };
                let valid = true;
                try {
                    schoolFromManifest({ ...manifest, challenge: { ...manifest.challenge, schedule } });
                } catch (error) {
                    if (!error.message.includes('Unreachable scheduled room')) {
                        throw error;
                    }
                    valid = false;
                }
                check(valid === ['GH-G-02', 'ER-G-01', 'ER-F-01', 'ER-S-01', 'north-history', 'north-latin', 'north-greek',
                    'upper-writing', 'upper-cartography', 'utility-closet', 'bell-chamber',
                    'SC-G-01', 'SC-G-02', 'EC-G-01', 'EC-G-02', 'EC-G-03', 'SC-F-01', 'SC-F-02', 'EC-F-01', 'EC-F-02', 'EC-F-03',
                    'HT-S-226', 'HT-S-227', 'HT-S-228'].includes(roomId),
                    'Wrong schedule eligibility for ' + roomId);
            }
            const invalid = JSON.parse(JSON.stringify(manifest));
            invalid.areas[0].definition.rooms[1].number = 'G-001';
            let errorMessage = '';
            try {
                registerSchoolAreas(schoolFromManifest(invalid));
            } catch (error) {
                errorMessage = error.message;
            }
            check(errorMessage.includes('Duplicate room number'), 'Duplicate number accepted');
        }));

    test('Library Court streams ten loops, preserves shared assets and restores doors after retirement', async () => {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
        const scene = new THREE.Scene();
        world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
        const player = new Player(GAME_CONFIG);
        const district = ['library-gallery', 'north-teaching', 'book-passage'];
        const route = [[4, 42], [18, 42], [18, 35], [48, 35], [48, 50], [48, 72], [63, 72], [63, 77],
            [63, 72], [78, 72], [78, 50], [48, 50], [48, 35], [18, 35], [18, 42], [4, 42]];
        let now = 0;
        async function walk(x, z, elevation = 0) {
            const dx = x - player.position.x;
            const dz = z - player.position.z;
            player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
            player.pressAction('moveForward');
            let remaining = Math.hypot(dx, dz) / player.config.moveSpeed;
            while (remaining > 1e-8) {
                const delta = Math.min(1 / 20, remaining);
                now += delta * 1000;
                const hold = world.updateResidency(player.position, now, GAME_CONFIG.moveSpeed * delta + GAME_CONFIG.playerRadius);
                check(!hold, 'Unexpected hold at ' + player.position.toArray());
                await Promise.all([...world.areas.values()].map(area => area.streaming));
                player.update(delta, world);
                remaining -= delta;
            }
            player.clearInput();
            check(Math.hypot(player.position.x - x, player.position.z - z) < 0.025 &&
                Math.abs(player.position.y - elevation) < 0.01, 'Could not walk to ' + [x, elevation, z] +
                ' from ' + player.position.toArray());
        }
        try {
            await Promise.all([...world.initialAreaIds, 'east-range'].map(id => world.streamArea(id)));
            player.resetPosition({ x: 4, y: 0, z: 42 }, null, world);
            check(district.every(id => !world.active.has(id)), 'District loaded at startup');
            check(world.roomNumbers.get('north-latin') === 'H-002', 'Latin identity depends on loading');
            let retained;
            let swing;
            for (let loop = 0; loop < 10; loop++) {
                const path = loop % 2 ? route.slice().reverse() : route;
                for (const [x, z] of path.slice(1)) {
                    await walk(x, z);
                    if (x === 63 && z === 77) {
                        const door = world.active.get('north-teaching').doors.find(item => item.definition.id === 'north-latin');
                        if (loop === 0) {
                            await walk(62.05, 77);
                            check(world.openDoor(player.position), 'Latin door would not open');
                            await walk(59.35, 77);
                            check(world.getEnteredRoomId(player.position) === 'north-latin', 'Latin arrival not detected');
                            await walk(63, 77);
                            swing = door.panel.rotation.y;
                        }
                        check(door.isOpen && door.panel.rotation.y === swing, 'The streamed Latin door lost its swing');
                    }
                }
                check(district.every(id => world.area(id).status === 'unloaded'), 'District stayed resident after exit');
                const resources = [world.cache.templates.size, scene.children.length, world.lighting.fixtures.length,
                    [...world.active.values()].reduce((total, level) => total + level.solids.length, 0)].join(',');
                retained ??= resources;
                check(resources === retained, 'Loop retained additional resources');
            }

            await walk(18, 42);
            await walk(18, 35);
            await walk(48, 35);
            scene.updateMatrixWorld(true);
            const entry = new THREE.Raycaster(new THREE.Vector3(39, 1.6, 35), new THREE.Vector3(1, 0, 0));
            const entryHit = entry.intersectObjects(scene.children, true).find(hit => hit.object.isMesh && hit.object.visible);
            check(Math.abs(entryHit?.point.x - 49.312) < 0.02,
                'The East Range sightline ends before the far wall of the district');
            await walk(48, 62);
            for (const [x, z] of [[63, 81.5], [79.3, 50.35], [76.7, 60]]) {
                check(world.isBlocked({ x, y: 0.9, z }, GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight),
                    'Unopened bay or court barrier can be crossed at ' + [x, z]);
            }
            check(world.openDoor(player.position), 'Old Library entrance would not open');
            await walk(39.5, 62);
            check(world.getEnteredRoomId(player.position) === 'old-library', 'Old Library cannot be entered');
            await walk(39.5, 67.35);
            await walk(45.3, 67.35, 2.4);
            await walk(45.3, 61.9, 2.4);
            scene.updateMatrixWorld(true);
            const view = new THREE.Raycaster(new THREE.Vector3(45.3, 4, 61.9), new THREE.Vector3(1, -0.14, 0).normalize());
            const viewHits = view.intersectObjects(scene.children, true).filter(hit => hit.object.isMesh);
            check(viewHits.findIndex(hit => hit.object.name === 'Library projecting window glazing') >= 0 &&
                viewHits.findIndex(hit => hit.object.name === 'West walk court gallery light glazing') >
                    viewHits.findIndex(hit => hit.object.name === 'Library projecting window glazing'),
            'Upper gallery cannot see through both court windows');
            await walk(45.3, 67.35, 2.4);
            await walk(39.5, 67.35);
            await walk(39.5, 62);
            await walk(48, 62);
        } finally {
            world.dispose();
        }
    });

    test('Library Court shares its fitted model and keeps each Latin surround out of the opening', () =>
        withSchool((world, scene) => {
            const [gallery, teaching, books] = ['library-gallery', 'north-teaching', 'book-passage'].map(id =>
                world.area(id).level);
            const finishModel = [...gallery.models.keys()].find(path => path.split('?')[0].endsWith('/library_court.glb'));
            check(finishModel && teaching.models.get(finishModel) === gallery.models.get(finishModel) &&
                books.models.get(finishModel) === gallery.models.get(finishModel), 'District copied the finish template');
            scene.updateMatrixWorld(true);
            const oriel = new THREE.Raycaster(new THREE.Vector3(46.4, 2.6, 62.5),
                new THREE.Vector3(0, -1, 0), 0, 0.25);
            const deck = oriel.intersectObjects(gallery.objects, true).find(hit => hit.object.isMesh);
            check(deck?.object.material.name === 'Worn oak', 'The projecting window deck exposes a bare door head');
            const fittings = scene.getObjectByName('NorthTeaching fitted surfaces');
            for (const [doorId, start, across, direction, finish] of [
                ['north-latin', [62.05, 0, 77], [61, 1.55, 77], [0, 0, 1], 'Painted olive joinery'],
                ['north-latin-candidates', [58.5, 0, 82.55], [58.5, 1.55, 81.5], [1, 0, 0], 'Dressed limestone']
            ]) {
                const door = teaching.doors.find(item => item.definition.id === doorId);
                check(door.panel.children.length === 1, 'Door is missing its finished leaf');
                const [x, y, z] = start;
                check(world.openDoor({ x, y, z }), 'Cannot open ' + doorId);
                check(!world.isBlocked({ x: across[0], y: 0, z: across[2] },
                    GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight), 'Finished surround obstructs ' + doorId);
                const ray = new THREE.Raycaster(new THREE.Vector3(...across), new THREE.Vector3(...direction), 0, 0.8);
                const first = ray.intersectObject(fittings, true)[0];
                check(first?.object.material.name === finish && Math.abs(first.distance - .774) < .005,
                    'Ill-fitting jamb at ' + doorId);
            }
            world.toggleDebugView();
            check(!fittings.visible && scene.getObjectByName('Library gallery guard collision').visible,
                'Architectural finish obscures the collision view');
        }));

    test('Fitted Hall joinery follows the table collider and leaves the West Walk throat open', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const hall = scene.getObjectByName('GreatHall');
            const centers = hall.userData.candleCenters;
            check(centers.length > 0 && centers.length % 3 === 0 && centers.every(Number.isFinite),
                'The fitted model must supply local xyz flame positions');
            const panels = [];
            hall.traverse(node => {
                if (node.isMesh && /^Refectory .*oak/.test(node.material.name)) {
                    check(node.material.normalMap && node.material.map, 'Missing directional grain or relief');
                    panels.push(node);
                }
            });
            const table = world.active.get('great-hall').definition.platforms.find(item => item.name === 'North table 1');
            const edge = table.x + table.width / 2;
            const endRay = new THREE.Raycaster(new THREE.Vector3(edge + 1, table.height - .04, table.z - .35),
                new THREE.Vector3(-1, 0, 0));
            check(Math.abs(endRay.intersectObjects(panels)[0]?.point.x - edge) < .005,
                'Table end must coincide with the solid edge');
            for (const z of [44.55, 45, 45.45]) {
                const opening = new THREE.Raycaster(new THREE.Vector3(48.35, 1.55, z), new THREE.Vector3(1, 0, 0), 0, 1.9);
                check(!opening.intersectObjects(scene.children, true).some(({ object }) =>
                    object.isMesh && object.material.visible && object.material.opacity > 0),
                'The fitted surround covers the walkable opening');
            }
        }));

    test('Unloading Library Gallery releases each sign backing, strap and shared timber material once', () =>
        withSchool((world, scene) => {
            const fittings = scene.getObjectByName('Book Office fork board').children;
            const resources = new Set(fittings.flatMap(mesh => [mesh.geometry, mesh.material]));
            check(resources.size === 4, 'Expected three hanging sign meshes and a shared finish');
            const counts = new Map();
            for (const resource of resources) {
                resource.addEventListener('dispose', () => counts.set(resource, (counts.get(resource) ?? 0) + 1));
            }
            world.unloadArea('library-gallery');
            check([...resources].every(resource => counts.get(resource) === 1), 'Sign fittings leaked or disposed twice');
        }));

    if (typeof window !== 'undefined') {
        test('Refectory lighting keeps shared finishes intact through release and reactivation', async () => {
            const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
            const scene = new THREE.Scene();
            const renderer = new THREE.WebGLRenderer();
            try {
                world.attach(scene, new LightingManager(scene, renderer));
                await Promise.all(['library-gallery', 'great-hall'].map(id => world.loadArea(id)));
                const level = world.area('great-hall').level;
                const floor = level.objects.find(object => object.name === 'Great Hall flagstone floor');
                const flags = floor.material;
                world.activateArea('library-gallery');
                for (let pass = 0; pass < 2; pass++) {
                    world.activateArea('great-hall');
                    const glow = scene.getObjectByName('Candle glow');
                    check(floor.material !== flags && glow?.isPoints, 'Missing local floor or candle batch');
                    const released = new Set();
                    for (const resource of [glow.geometry, glow.material, floor.material]) {
                        resource.addEventListener('dispose', () => released.add(resource));
                    }
                    world.deactivateArea('great-hall');
                    check(floor.material === flags && !glow.parent && released.size === 3,
                        'Hall release must restore borrowed materials and dispose local resources');
                }
            } finally {
                world.dispose();
                renderer.dispose();
            }
        });
    }

    test('Library Court finishes cover the exposed junctions and the Book Office sign clears both door swings', () =>
        withSchool((world, scene) => {
            function firstSurface(from, to) {
                scene.updateMatrixWorld(true);
                const start = new THREE.Vector3(...from);
                const direction = new THREE.Vector3(...to).sub(start).normalize();
                const ray = new THREE.Raycaster(start, direction);
                return ray.intersectObjects(scene.children, true).find(({ object }) =>
                    object.isMesh && object.material.visible && !object.material.transparent)?.object;
            }
            for (const [from, to, finish] of [
                [[13, 1.6, 35.6], [10.196, 1.6, 35.08], /Existing weathered stone/],
                [[48.79, 1.6, 35.95], [46.5, 1.72, 36.5], /Soft limewash/],
                [[47.6, 1.6, 35.05], [45.5, .5, 36.32], /Scholars recessed oak/],
                [[72, 1.6, 72.15], [79.12, 1.75, 71.8], /Dressed limestone/],
                [[44.3, 1.6, 82.55], [46, 1.65, 81.78], /Old passage lime render/],
                [[48, 1.6, 49.66], [49.884, 1.6, 48.88], /Soft limewash/],
                [[40, .45, 56.185], [40.884, .45, 58.32], /Dressed limestone/],
                [[53.685, .45, 82.4], [55.858, .45, 83.3], /Dressed limestone/]
            ]) {
                const surface = firstSurface(from, to);
                check(finish.test(surface?.material.name), 'Unfinished face at ' + to + ': ' + surface?.name);
            }
            const gallery = world.area('library-gallery').level;
            const door = gallery.doors.find(item => item.definition.id === 'book-office');
            for (const swing of [0, 1, -1]) {
                if (swing) {
                    gallery.swingDoor(door, swing);
                }
                for (const from of [[48.6, 1.6, 47.1], [48.75, 1.6, 43.5]]) {
                    const sign = scene.getObjectByName('Room L-001');
                    check(sign.inscription.lines.join(' ') === 'Book Office L-001', 'Book Office needs one complete plaque');
                    for (const offset of [-.55, 0, .55]) {
                        const { x, y, z } = sign.position;
                        check(firstSurface(from, [x, y, z + offset]) === sign,
                            'Book Office caption obscured with door swing ' + swing);
                    }
                }
            }
        }));

    test('Every school sign has a clear face, continuous backing and clearance through the door sweep', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const meshes = [];
            scene.traverseVisible(object => {
                if (object.isMesh && object.material.visible && object.material.opacity !== 0) {
                    meshes.push(object);
                }
            });
            const signs = [];
            const sweeps = [];
            for (const level of world.active.values()) {
                for (const room of level.rooms.filter(room => room.sign)) {
                    signs.push(scene.getObjectByName('Room ' + room.number));
                }
                for (const sign of level.definition.signs) {
                    signs.push(scene.getObjectByName(sign.name));
                }
                for (const { definition: door, panel } of level.doors) {
                    const bounds = new THREE.Box3().setFromObject(panel);
                    const alongZ = door.axis === 'x';
                    const hinge = alongZ ? door.z + door.width / 2 : door.x - door.width / 2;
                    const depthAxis = alongZ ? 'x' : 'z';
                    const halfDepth = Math.max(door[depthAxis] - bounds.min[depthAxis],
                        bounds.max[depthAxis] - door[depthAxis]);
                    const tip = alongZ ? hinge - bounds.min.z : bounds.max.x - hinge;
                    sweeps.push({ door, bounds, alongZ, hinge, halfDepth, radius: Math.hypot(tip, halfDepth) });
                }
            }
            const stairBoardName = 'Great Stair public approach';
            const stairBoard = scene.getObjectByName(stairBoardName);
            const stairBoardData = world.active.get('upper-schools').definition.signs
                .find(sign => sign.name === stairBoardName);
            const normal = stairBoard.getWorldDirection(new THREE.Vector3());
            const arrow = stairBoardData.lines[0].startsWith('←')
                ? new THREE.Vector3(-normal.z, 0, normal.x)
                : new THREE.Vector3(normal.z, 0, -normal.x);
            const publicApproach = new THREE.Vector3(63, 1.6, 82.3);
            const hallEntrance = new THREE.Vector3(63, 1.6, 86.6);
            check(normal.dot(publicApproach.clone().sub(stairBoard.position)) > 0 &&
                arrow.dot(hallEntrance.sub(publicApproach)) > 0,
                'The public approach sign must face the vestibule and point into the stair hall');
            for (const [name, approach, next] of [
                ['Great Hall from Cartography landing', [63, 4.84, 98.2], [59.8, 4.84, 98.2]],
                ['Great Hall from stair foot', [60, 1.6, 88.7], [63, 1.6, 88.7]],
                ['Great Hall from North Teaching junction', [63, 1.6, 76], [48, 1.6, 72]],
                ['Great Hall via West Walk', [48, 1.6, 67], [48, 1.6, 45]]
            ]) {
                const board = scene.getObjectByName(name);
                const { lines: [label] } = [...world.active.values()].flatMap(level => level.definition.signs)
                    .find(sign => sign.name === name);
                const front = board.getWorldDirection(new THREE.Vector3());
                const arrow = label.includes('↑') ? front.clone().negate() : label.includes('←')
                    ? new THREE.Vector3(-front.z, 0, front.x) : new THREE.Vector3(front.z, 0, -front.x);
                const eye = new THREE.Vector3(...approach);
                check(front.dot(eye.clone().sub(board.position)) > 0 &&
                    arrow.dot(new THREE.Vector3(...next).sub(eye)) > 0,
                    'The board does not face or point along the Great Hall route: ' + name);
            }
            const storesBoard = scene.getObjectByName('Lower Stores entrance sign');
            const storesEye = new THREE.Vector3(40.62, 1.6, 51.7);
            for (const side of [-.44, .44]) {
                for (const height of [-.38, .38]) {
                    const target = storesBoard.position.clone().add(new THREE.Vector3(
                        0, storesBoard.geometry.parameters.height * height, storesBoard.geometry.parameters.width * side));
                    const direction = target.sub(storesEye).normalize();
                    const ray = new THREE.Raycaster(storesEye, direction);
                    check(ray.intersectObjects(meshes)[0]?.object === storesBoard,
                        'The Lower Stores board is obscured from the carriers’ approach');
                }
            }
            const signsByMesh = new Set(signs);
            for (const sign of signs) {
                const { width, height } = sign.geometry.parameters;
                const normal = sign.getWorldDirection(new THREE.Vector3());
                const tangent = new THREE.Vector3(normal.z, 0, -normal.x);
                const ray = new THREE.Raycaster();
                ray.far = .48;
                for (const u of [-.499, -.25, 0, .25, .499]) {
                    for (const v of [-.499, 0, .499]) {
                        const eye = sign.position.clone().addScaledVector(tangent, width * u).addScaledVector(normal, .4);
                        eye.y += height * v;
                        ray.set(eye, normal.clone().negate());
                        const hits = ray.intersectObjects(meshes);
                        const backing = hits.find(hit => hit.object !== sign);
                        check(hits[0]?.object === sign && backing && !signsByMesh.has(backing.object) &&
                            backing.distance > .4001, sign.name + ' has an obstructed or unsupported face at ' + [u, v]);
                    }
                }
                const board = new THREE.Box3().setFromObject(sign);
                for (const { door, bounds, alongZ, hinge, halfDepth, radius } of sweeps) {
                    if (board.min.y > bounds.max.y || board.max.y < bounds.min.y) {
                        continue;
                    }
                    // From -90 to +90 degrees the whole leaf stays within this half-disc,
                    // extended behind the hinge by the thickness of the leaf and its fittings.
                    const far = alongZ ? hinge - board.min.z : board.max.x - hinge;
                    const pivot = new THREE.Vector3(alongZ ? door.x : hinge, sign.position.y, alongZ ? hinge : door.z);
                    check(far < -halfDepth || board.distanceToPoint(pivot) > radius,
                        sign.name + ' enters the swing envelope of ' + door.name);
                }
            }
        }));

    for (const reverse of [false, true]) {
        test('Library Court passage circuits work with doors first opened from the ' +
            (reverse ? 'reverse' : 'forward') + ' approach', () => withSchool((world, scene) => {
            // Stop within interaction range on both sides. Each direction starts with all doors closed.
            const circuits = [
                { room: 'old-library', route: [[48, 49.25], [40, 49.25], [40, 57.45, 'old-library-carriers'],
                    [40, 59.55, 'old-library-carriers'], [40, 62], [45.45, 62, 'old-library'],
                    [47.55, 62, 'old-library'], [48, 62], [48, 49.25]], interior: [40, 62] },
                { room: 'north-latin', route: [[48, 72], [44.4, 72], [44.4, 82.5], [56.85, 82.5],
                    [56.85, 83.75], [58.5, 83.75], [58.5, 82.55, 'north-latin-candidates'],
                    [58.5, 80.45, 'north-latin-candidates'], [58.5, 77], [59.95, 77, 'north-latin'],
                    [62.05, 77, 'north-latin'], [63, 77], [63, 72], [48, 72]], interior: [58.5, 77] }
            ];
            const player = new Player(GAME_CONFIG);
            for (const { room, route, interior } of circuits) {
                const path = reverse ? [...route].reverse() : route;
                const [startX, startZ] = path[0];
                player.resetPosition({ x: startX, y: 0, z: startZ }, null, world);
                player.pressAction('moveForward');
                const opened = new Set();
                for (const [x, z, door] of path.slice(1)) {
                    const dx = x - player.position.x;
                    const dz = z - player.position.z;
                    player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                    player.update(Math.hypot(dx, dz) / GAME_CONFIG.moveSpeed, world);
                    check(player.isGrounded && Math.hypot(player.position.x - x, player.position.z - z) < 0.001,
                        'Broken circuit at ' + [x, z]);
                    if (door && !opened.has(door)) {
                        check(world.nearbyDoor(player.position)?.door.definition.id === door &&
                            world.openDoor(player.position), 'Cannot open ' + door + ' at ' + [x, z]);
                        opened.add(door);
                    }
                    if (x === interior[0] && z === interior[1]) {
                        check(world.getEnteredRoomId(player.position) === room, 'Wrong room after doorway');
                    }
                }
            }
            world.toggleDebugView();
            for (const name of ['Carriers return floor', 'Candidates north return floor']) {
                check(scene.getObjectByName(name + ' collision').visible && !scene.getObjectByName(name).visible,
                    'Missing passage collision outline for ' + name);
            }
        }));
    }

    test('Humanities furnishings fit the corridor walls and clear all four classroom leaves', () =>
        withSchool((world, scene) => {
            const level = world.active.get('north-teaching');
            const furnishings = level.objects.find(object => object.name === 'Humanities furnishings');
            check(furnishings, 'North Teaching did not mount its furnishings');
            scene.updateMatrixWorld(true);
            const art = [
                ['Humanities tapestry', 'z', 73.32, -1], ['Grammar folio', 'z', 73.32, -1],
                ['Humanities oak wainscot', 'z', 73.32, -1], ['Older humanist', 'x', 61.18, 1],
                ['Younger linguist', 'x', 64.82, -1], ['Examination distinctions', 'z', 83.30, -1],
                ['Candidates textile', 'x', 45.35, -1]
            ].map(([name, axis, wall, inward]) => {
                const piece = furnishings.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));
                check(piece, name + ' is missing from the model');
                const bounds = new THREE.Box3().setFromObject(piece);
                const back = inward > 0 ? bounds.min[axis] : bounds.max[axis];
                const front = inward > 0 ? bounds.max[axis] : bounds.min[axis];
                check(Math.abs(back - wall) < .025 && (front - wall) * inward < .17,
                    name + ' floats or projects too far into the corridor');
                return { name, bounds };
            });
            for (const door of level.doors) {
                for (const swing of [0, -1, 1]) {
                    if (swing === 0) {
                        level.closeDoor(door);
                    } else {
                        level.swingDoor(door, swing);
                    }
                    const leaf = new THREE.Box3().setFromObject(door.panel);
                    for (const { name, bounds } of art) {
                        check(!bounds.intersectsBox(leaf), name + ' intersects ' + door.definition.name);
                    }
                }
            }
        }));

    test('Campus furnishings stay within their rooms and preserve two-way classroom access', () =>
        withSchool(world => {
            const areas = ['east-range', 'library-gallery', 'north-teaching', 'book-passage'];
            const player = new Player(GAME_CONFIG);
            let entrances = 0;
            let furniture = 0;
            for (const id of areas) {
                const level = world.active.get(id);
                const placements = level.definition.environmentObjects.filter(item =>
                    item.asset?.startsWith('campus') && item.collidable);
                for (const { name } of placements) {
                    const prefix = `${id}/placement/${encodeURIComponent(name)}/`;
                    const solid = level.solids.find(wall => wall.id.startsWith(prefix));
                    check(solid, name + ' lacks a furniture collider');
                    check(level.rooms.some(({ bounds }) => bounds &&
                        Math.abs(solid.minY - bounds.minY) < .01 &&
                        solid.minX >= bounds.minX - .32 && solid.maxX <= bounds.maxX + .32 &&
                        solid.minZ >= bounds.minZ - .32 && solid.maxZ <= bounds.maxZ + .32),
                    name + ' projects outside its room');
                    for (const other of level.solids) {
                        if (other === solid) continue;
                        const overlaps = ['X', 'Y', 'Z'].every(axis =>
                            Math.min(solid['max' + axis], other['max' + axis]) -
                            Math.max(solid['min' + axis], other['min' + axis]) > .04);
                        check(!overlaps, name + ' intersects ' + decodeURIComponent(other.id));
                    }
                    furniture++;
                }
                for (const door of level.doors) {
                    const { x, y, z, axis, roomId } = door.definition;
                    const room = level.rooms.find(item => item.id === roomId);
                    if (!room?.bounds) continue;
                    const { minX, maxX, minZ, maxZ } = room.bounds;
                    const alongX = axis === 'x';
                    const direction = Math.sign(alongX ? (minX + maxX) / 2 - x : (minZ + maxZ) / 2 - z);
                    const side = inward => ({ x: x + (alongX ? inward : 0), y, z: z + (alongX ? 0 : inward) });
                    const inside = side(direction * 1.13);
                    const outside = side(-direction * 1.13);
                    for (const [origin, destination] of [[outside, inside], [inside, outside]]) {
                        level.closeDoor(door);
                        player.resetPosition(origin, null, world);
                        check(world.nearbyDoor(player.position)?.door === door && world.openDoor(player.position),
                            'Cannot open ' + door.definition.name);
                        const dx = destination.x - player.position.x;
                        const dz = destination.z - player.position.z;
                        player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                        player.pressAction('moveForward');
                        player.update(Math.hypot(dx, dz) / GAME_CONFIG.moveSpeed, world);
                        player.clearInput();
                        check(player.isGrounded && Math.hypot(player.position.x - destination.x,
                            player.position.z - destination.z) < .01, 'Blocked doorway at ' + door.definition.name);
                        if (destination === inside) {
                            check(world.getEnteredRoomId(player.position) === roomId,
                                'Unrecognized entry through ' + door.definition.name);
                        }
                    }
                    level.closeDoor(door);
                    entrances++;
                }
            }
            check(furniture >= 25 && entrances >= 23, 'Academic furnishings or openings were skipped');
        }));

    test('Great Hall firebox has continuous dark returns behind the stone surround', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const joinery = scene.getObjectByName('Great Hall roof and joinery');
            const ray = (origin, direction) => new THREE.Raycaster(new THREE.Vector3(...origin), direction.normalize())
                .intersectObject(joinery, true);
            for (const side of [-1, 1]) {
                const origin = [53.29, 1.31, 35.10 + side * .82];
                const direction = new THREE.Vector3(-.5, 0, side * .22);
                const hits = ray(origin, direction);
                check(hits[0]?.object.material.name === 'soot' && Math.abs(hits[0].point.x - 52.79) < .002,
                    'Exposed masonry in firebox cheek ' + side);
                check(!hits.slice(1).some(hit => Math.abs(hit.distance - hits[0].distance) < .001),
                    'Coincident firebox cheek surfaces ' + side);
            }
            const crown = ray([52.90, 1.79, 35.22], new THREE.Vector3(0, 1, 0))[0];
            const back = ray([53.30, 2.39, 35.22], new THREE.Vector3(-1, 0, 0))[0];
            check(crown?.object.material.name === 'soot' && Math.abs(crown.point.y - 2.54) < .02,
                'Missing firebox arch lining');
            check(back?.object.material.name === 'fireback' && Math.abs(back.point.x - 52.429) < .002,
                'Missing firebox back at the arch');
        }));

    test('Great Hall south gallery lights clear the railing and fit the two wall faces', () =>
        withSchool((world, scene) => {
            const hall = manifest.areas.find(area => area.id === 'great-hall').definition;
            const rail = hall.platforms.find(platform => platform.name === 'South viewing gallery front');
            const bays = hall.platforms.filter(wall => wall.name.startsWith('South Hall bay ') && wall.windowOpening);
            const meshes = [];
            scene.updateMatrixWorld(true);
            scene.traverseVisible(object => {
                if (object.isMesh && !object.material.transparent) {
                    meshes.push(object);
                }
            });

            check(bays.length === 5, 'Expected five south gallery window bays');
            for (const bay of bays) {
                const { center, width, bottom, height } = bay.windowOpening;
                check(bottom > rail.y + rail.height + .5 && bottom + height < bay.height,
                    bay.name + ' intersects the railing or the wall head');
                const pane = hall.platforms.find(wall => wall.name === bay.name + ' glazing collision');
                check(pane?.x === center && pane.z === bay.z && pane.y === bottom &&
                    pane.width === width && pane.height === height, bay.name + ' has mismatched glazing collision');
                for (const [z, direction] of [[26.7, 1], [27.7, -1]]) {
                    const ray = new THREE.Raycaster(new THREE.Vector3(center - .24, bottom + .52, z),
                        new THREE.Vector3(0, 0, direction), 0, .8);
                    const hit = ray.intersectObjects(meshes)[0];
                    check(hit?.object.material.name === 'opal' && Math.abs(hit.point.z - bay.z) < .02,
                        bay.name + ' has obstructed or missing glazing from Z=' + z);
                }
                check(world.isBlocked({ x: center, y: 3.05, z: bay.z },
                    GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight), bay.name + ' still has a low opening');
            }
        }));

    test('Great Hall streams through both public arches and supports the dais on re-entry', async () => {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
        const scene = new THREE.Scene();
        world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
        const player = new Player(GAME_CONFIG);
        let now = 0;

        async function walk(points) {
            for (const [x, z] of points) {
                const dx = x - player.position.x;
                const dz = z - player.position.z;
                player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                player.pressAction('moveForward');
                let remaining = Math.hypot(dx, dz) / player.config.moveSpeed;
                while (remaining > 1e-8) {
                    const delta = Math.min(.04, remaining);
                    now += delta * 1000;
                    const hold = world.updateResidency(player.position, now,
                        GAME_CONFIG.moveSpeed * delta + GAME_CONFIG.playerRadius);
                    check(!hold, 'Hold in prepared hall route: ' + hold);
                    await Promise.all([...world.areas.values()].map(area => area.streaming));
                    player.update(delta, world);
                    remaining -= delta;
                }
                player.clearInput();
                check(Math.hypot(player.position.x - x, player.position.z - z) < .025,
                    'Hall route blocked at ' + [x, z] + ' from ' + player.position.toArray());
            }
        }

        const approach = [[-15.8, 1.98], [2.45, 2], [2.45, 33.98], [14, 34], [18, 35], [48, 35]];
        const westLobby = [[48, 45], [50.85, 45], [50.85, 42.7]];
        const hallAisle = [[53.5, 42.7], [56.9, 42.7], [56.9, 35.15], [64, 35.15], [64, 43.05]];
        const bookLink = [[64, 46.5], [64, 50]];
        try {
            await Promise.all(world.initialAreaIds.map(id => world.streamArea(id)));
            check(world.area('great-hall').status === 'unloaded', 'Hall loaded with the initial areas');
            player.resetPosition(manifest.playerStart, manifest.playerLookAt, world);
            await walk([...approach, ...westLobby]);
            const level = world.active.get('great-hall');
            check(level && !world.canOpenDoor(player.position), 'West entrance is not an open arch');
            await walk(hallAisle.slice(0, 3));
            await walk([[55.16, 35.15]]);
            check(Math.abs(player.position.y - .48) < .01, 'Dais did not support the player');
            const blocked = (x, y, z) => world.isBlocked({ x, y, z },
                GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight);
            for (const [x, y, z] of [[52.95, .48, 35.1], [54.28, .48, 35.1],
                [60, 0, 31.33], [69, 0, 41], [68.75, 0, 27.82]]) {
                check(blocked(x, y, z), 'Missing fitted Hall collision at ' + [x, y, z]);
            }
            for (const [x, z] of [[64, 31.33], [64, 39.65], [60, 35.15], [69, 42.87], [73.5, 31.65]]) {
                check(!blocked(x, 0, z), 'Hall furniture intrudes into circulation at ' + [x, z]);
            }
            await walk([[56.9, 35.15], ...hallAisle.slice(3)]);
            check(world.getEnteredRoomId(player.position) === 'great-hall', 'Hall identity missing');
            check(!world.canOpenDoor(player.position), 'Book Passage entrance is not an open arch');
            await walk(bookLink);
            await walk([[48, 50], [48, 35], [18, 35], [14, 34], [2.45, 33.98]]);
            check(world.area('great-hall').status === 'unloaded', 'Hall remained loaded after retreat');
            const templates = world.cache.templates.size;
            await walk([[14, 34], [18, 35], [48, 35], [48, 50], [64, 50]]);
            await walk([bookLink[0], ...hallAisle.slice().reverse(), ...westLobby.slice().reverse()]);
            const restored = world.active.get('great-hall');
            check(restored !== level && restored.doors.every(door => !door.isOpen) &&
                world.cache.templates.size === templates, 'Hall reload lost doors or duplicated model templates');
            for (const [x, z] of [[52.18, 30.8]]) {
                check(world.isBlocked({ x, y: 0, z }, GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight),
                    'Reserved Hall wall can be crossed at ' + [x, z]);
            }
        } finally {
            world.dispose();
        }
    });

    test('Permanently open Short Way arches keep one streamed Hall and reciprocal walking', async () => {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
        const scene = new THREE.Scene();
        world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
        const player = new Player(GAME_CONFIG);
        const hallId = 'great-hall';

        function forward(distance) {
            player.pressAction('moveForward');
            player.update(distance / GAME_CONFIG.moveSpeed, world);
            player.clearInput();
        }
        function aim(dx, dz) {
            player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
        }
        try {
            await world.streamArea(hallId);
            const hall = world.active.get(hallId);
            const shortWay = world.shortWay;
            player.resetPosition({ x: 72, y: 0, z: 43.25 }, null, world);
            aim(0, 1);
            check(!world.canOpenDoor(player.position), 'North arch still has an interactive leaf');
            forward(4.75);
            check(shortWay.localLevel && Math.abs(player.position.z - 3.5) < .001 &&
                player.isGrounded && world.getEnteredRoomId(player.position) === null,
                'Local passage entry failed or reported a classroom');
            check(world.updateResidency(player.position, 0, .35) !== hallId &&
                world.active.get(hallId) === hall, 'Local coordinates discarded the destination Hall');
            aim(0, -1);
            forward(4.75);
            check(!shortWay.localLevel && Math.abs(player.position.z - 43.25) < .001,
                'Midway reversal failed to return to the north door');
            aim(0, 1);
            forward(9.25);
            check(!shortWay.localLevel && player.position.x < 76 && player.position.x > 74.5 &&
                player.isGrounded && player.camera.rotation.z === 0 && world.active.get(hallId) === hall,
                'East threshold changed the Hall, the player support, or the camera roll');
            aim(1, 0);
            forward(9);
            check(!shortWay.localLevel && Math.abs(player.position.x - 72) < .001 &&
                player.position.z < 44.5 && player.position.z >= 43.25 - .001, 'East to north return failed');
            check(hall.doors.length === 1 && hall.doors[0].definition.id === 'utility-closet', 'An arch still has a door leaf');

            world.unloadArea(hallId);
            check(!world.shortWay && shortWay.passage.level.objects.length === 0, 'Passage resources survived retirement');
            await world.streamArea(hallId);
            check(world.shortWay !== shortWay && world.shortWay.hall.mouths.length === 2,
                'Hall reload lost its open apertures');
        } finally {
            world.dispose();
        }
    });

    test('The Hall decorations stay on demand and the honours cabinet clears West Walk', async () => {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
        const scene = new THREE.Scene();
        const cabinetName = 'West Walk honours cabinet';
        const asset = manifest.modelCatalog.greatHallHonoursCabinet.model;
        const loaded = () => [...world.cache.templates.keys()].filter(url => url.endsWith(asset)).length;
        try {
            world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
            for (const id of world.initialAreaIds) {
                await world.streamArea(id);
            }
            check(!loaded() && !scene.getObjectByName(cabinetName), 'Hall décor loaded at startup');
            await world.streamArea('library-gallery');
            await world.streamArea('great-hall');
            const cabinet = scene.getObjectByName(cabinetName);
            const hall = world.active.get('great-hall');
            const fitted = hall.solids.filter(solid => solid.id.includes('/placement/' + encodeURIComponent(cabinetName)));
            const bounds = new THREE.Box3().setFromObject(cabinet);
            check(loaded() === 1 && fitted.length === 1 && Math.abs(fitted[0].minX - bounds.min.x) < .001 &&
                Math.abs(fitted[0].maxZ - bounds.max.z) < .001 && bounds.max.z < 43.10 && bounds.min.x > 48.87,
                'The case collider or its clearance differs from the visible cabinet');
            check(!hall.solids.some(solid => solid.id.includes('/placement/') &&
                /College|tapestry|Portrait|banner/.test(decodeURIComponent(solid.id))),
                'A flat decoration added a collider');
            const player = new Player(GAME_CONFIG);
            player.resetPosition({ x: 48, y: 0, z: 40 }, { x: 48, y: 1.6, z: 45 }, world);
            player.pressAction('moveForward');
            player.update(5 / GAME_CONFIG.moveSpeed, world);
            check(player.position.z > 44.95 && player.isGrounded && world.openDoor(player.position),
                'The cabinet blocked the West Walk approach to the Book Office');
            player.clearInput();
            player.turnCamera(Math.PI / 2 - player.yaw, 0);
            player.pressAction('moveForward');
            player.update(2.24 / GAME_CONFIG.moveSpeed, world);
            check(world.getEnteredRoomId(player.position) === 'book-office', 'Book Office access changed');
            world.unloadArea('great-hall');
            check(!scene.getObjectByName(cabinetName), 'Hall décor remained in the scene after unloading');
            await world.streamArea('great-hall');
            check(scene.getObjectByName('Portrait of the natural philosopher') &&
                scene.getObjectByName(cabinetName) !== cabinet && loaded() === 1,
                'The same cached Hall décor failed to reappear on re-entry');
        } finally {
            world.dispose();
        }
    });

    test('East Court retaining masonry stays outside the ground corridor', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const garden = scene.getObjectByName('East Range upper roofs');
            for (const x of [28, 32, 35]) {
                const ray = new THREE.Raycaster(new THREE.Vector3(x, .65, 18.5), new THREE.Vector3(0, 0, 1), 0, 1.2);
                check(Boolean(ray.intersectObject(garden, true).length) === (x === 35),
                    'Retaining masonry is missing outside or intruding into the occupied range at X=' + x);
            }
            const player = new Player(GAME_CONFIG);
            for (const [start, finish] of [[17, 22], [22, 17]]) {
                player.resetPosition({ x: 32, y: 0, z: start }, { x: 32, y: 1.6, z: finish }, world);
                player.pressAction('moveForward');
                for (let step = 0; step < 100; step++) {
                    player.update(1 / 120, world);
                }
                player.clearInput();
                check(Math.abs(player.position.z - finish) < .001 && player.isGrounded,
                    'The corridor beside History Studies must remain walkable in both directions');
            }
        }));

    test('South gallery exterior masonry sits outside the portal view', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const gallery = world.shortWay.doorways.find(mouth => mouth.destination.normal.x === -1);
            const hallModel = scene.getObjectByName('Great Hall roof and joinery');
            const outside = gallery.origin.clone().addScaledVector(gallery.normal, .25);
            outside.y += 1.25;
            const ray = new THREE.Raycaster(outside, gallery.normal.clone().negate(), 0, .33);
            const blind = ray.intersectObject(hallModel, true)[0];
            check(blind?.object.material.name === 'Exterior gallery blind limestone' &&
                gallery.distance(blind.point) > .001,
                'The exterior disguise is missing or visible from inside the incoming portal view');
        }));

    if (typeof window !== 'undefined') {
        test('Institutional Conduct departs from the streamed Bell Chamber floor', async () => {
            const { PrefectTrial } = await import('../../js/PrefectTrial.js?v=20261209');
            const trial = await PrefectTrial.load();
            const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
            const scene = new THREE.Scene();
            try {
                const day = new SchoolDay(trial.extendDay(manifest.daySchedule), world);
                while (day.advance()) {
                    // Advance the timetable to the departure being tested.
                }
                trial.setEnabled(world, true);
                world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
                const checkpoint = day.checkpoint;
                const { playerRadius, playerHeight } = GAME_CONFIG;
                const areaIds = new Set([checkpoint.areaId, ...world.requiredAreasAt(checkpoint.position, playerRadius)]);
                for (const id of areaIds) {
                    await world.loadArea(id);
                    world.activateArea(id);
                }
                const player = new Player(GAME_CONFIG);
                const game = {
                    world, config: GAME_CONFIG, pendingDayCheckpoint: checkpoint,
                    resetRun(position, lookAt) { player.resetPosition(position, lookAt, world); },
                    updateInterface() {}
                };
                Game.prototype.prepareDayCheckpoint.call(game);
                check(!game.dayCheckpointError && !game.pendingDayCheckpoint && player.isGrounded,
                    'A supported Bell Chamber departure must be accepted');
                check(world.getEnteredRoomId(player.position) === 'bell-chamber' &&
                    !world.isBlocked(player.position, playerRadius, playerHeight),
                    'The player must start inside the Bell Chamber with a clear footing');
                check(trial.canTakePass(player.position), 'The issuing point must be within reach at departure');
                scene.updateMatrixWorld(true);
                const notice = scene.getObjectByName('Hall Pass issue notice');
                const direction = notice.position.clone().sub(player.camera.position);
                const ray = new THREE.Raycaster(player.camera.position, direction.clone().normalize(), 0, direction.length() + .005);
                const firstSurface = ray.intersectObjects(scene.children, true).find(hit =>
                    hit.object.visible && hit.object.parent.visible && hit.object.material.opacity > 0);
                check(firstSurface?.object === notice, 'The tower louvre must not obscure the Hall Pass notice');

                // The first departure still faces the exit. A genuine timeout
                // retries the same checkpoint on a fresh clock facing the rack.
                game.day = day;
                game.prefectTrial = trial;
                game.ui = { renderSchedule() {} };
                game.session = day.createSession();
                game.session.start();
                game.session.setPlayAccess(true, 0);
                check(game.session.snapshot(0).remainingMs === 85000, 'The practice bell must be at 19:10');
                check(game.session.checkDeadline(85000), 'The seventh lesson did not time out at the bell');
                game.prepareDayCheckpoint = Game.prototype.prepareDayCheckpoint;
                Game.prototype.resetDayLeg.call(game);
                const rack = trial.definition.retryLookAt;
                const directionToRack = new THREE.Vector3(rack.x, rack.y, rack.z).sub(player.camera.position).normalize();
                check(player.camera.getWorldDirection(new THREE.Vector3()).dot(directionToRack) > .9999 &&
                    player.isGrounded && !trial.hasPass && game.session.snapshot(85000).remainingMs === 85000,
                    'A late retry must face the rack, grounded, without a pass and with a fresh deadline');
                check(day.snapshot('ready').lessons.slice(0, 6).every(lesson => lesson.status === 'attended'),
                    'Retry lost a previous attendance');

                await world.loadArea(trial.definition.gateAreaId);
                world.activateArea(trial.definition.gateAreaId);
                scene.updateMatrixWorld(true);
                for (const [side, target] of Object.entries(trial.definition.gateApproaches)) {
                    player.resetPosition(target.position, target.lookAt, world);
                    check(player.isGrounded && !world.isBlocked(player.position, playerRadius, playerHeight),
                        side + ' notice return must be a clear grounded position');
                    const warningRay = new THREE.Raycaster(player.camera.position,
                        player.camera.getWorldDirection(new THREE.Vector3()), 0, 3);
                    const warning = warningRay.intersectObjects(scene.children, true).find(hit =>
                        hit.object.visible && hit.object.parent.visible && hit.object.material.opacity > 0);
                    check(warning?.object.name === (side === 'north' ? 'North stair restriction' : 'Court Schools restriction'),
                        side + ' return is not facing a visible restriction sign');
                }
            } finally {
                world.dispose();
            }
        });

        test('The SHORT WAY figure is visible only after the two-mouth return', async () => {
            const { SelfSighting } = await import('../../js/short-way/SelfSighting.js?v=20261209');
            await withSchool((world, scene) => {
                const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true });
                const self = new SelfSighting();
                const player = new Player(GAME_CONFIG);
                const camera = player.camera;
                const hall = world.shortWay;
                let figurePasses = 0;
                renderer.setSize(320, 200, false);
                player.resizeCamera(320, 200);
                const gl = renderer.getContext();
                const readFrame = () => {
                    const pixels = new Uint8Array(320 * 200 * 4);
                    gl.readPixels(0, 0, 320, 200, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
                    return pixels;
                };
                const drawSelf = (scene, draw) => self.draw(scene, player, () => {
                    check(renderer.getRenderTarget(), 'The first-person screen received the figure');
                    check(self.figure.position.equals(player.position) && self.figure.rotation.y === player.yaw,
                        'The rendered figure did not use the current player pose');
                    figurePasses++;
                    draw();
                });
                try {
                    for (const mouth of hall.hall.mouths) {
                        player.resetPosition({ x: 72, y: 0, z: 35 }, {
                            x: mouth.origin.x, y: 1.6, z: mouth.origin.z
                        }, world);
                        world.renderPortals(renderer, camera);
                        const baseline = readFrame();
                        const passes = hall.apertures.passes;
                        figurePasses = 0;
                        world.renderPortals(renderer, camera, drawSelf);
                        check(figurePasses > 0 && hall.apertures.passes === passes,
                            'The figure required a new portal pass or was never drawn');
                        const frame = readFrame();
                        check(frame.some((value, index) => Math.abs(value - baseline[index]) > 12),
                            'The figure was fully occluded at the reciprocal sightline');
                        check(!self.figure.parent, 'The figure leaked into the world scene');
                    }
                    const animate = () => {
                        const before = player.position.clone();
                        player.update(1 / 30, world);
                        self.updateMotion(player, before, 1 / 30);
                    };
                    player.pressAction('moveForward');
                    animate();
                    const walking = self.legs.map(leg => leg.rotation.x);
                    check(Math.abs(walking[0]) > .05 && walking[0] === -walking[1],
                        'Walking must visibly alternate the leg swing');
                    const forwardPhase = self.phase;
                    player.releaseAction('moveForward');
                    player.pressAction('moveBack');
                    animate();
                    check(self.phase < forwardPhase, 'The gait must reverse with backwards movement');
                    player.clearInput();
                    animate();
                    check(self.legs.every(leg => leg.rotation.x === 0), 'Standing still must stop the gait');
                    player.pressAction('jump');
                    animate();
                    check(player.position.y > 0 && self.legs.every(leg => leg.rotation.x < -.1),
                        'A real jump uses the distinct airborne pose');
                    self.resetMotion();
                    check(self.phase === 0 && self.legs.every(leg => leg.rotation.x === 0),
                        'Reset must clear the procedural pose');
                    for (const mouth of hall.doorways.slice(0, 4)) {
                        camera.position.copy(mouth.origin).addScaledVector(mouth.normal, -1.3);
                        camera.position.y += 1.5;
                        camera.lookAt(mouth.origin.clone().addScaledVector(mouth.up, 1.5));
                        figurePasses = 0;
                        check(world.renderPortals(renderer, camera, drawSelf) &&
                            hall.apertures.passes > 1 && figurePasses === 0,
                            'An ordinary balcony aperture rendered the first-person figure');
                    }
                    check(!scene.getObjectByName(self.figure.name), 'The figure persisted after rendering');
                } finally {
                    self.dispose();
                    renderer.dispose();
                }
            });
        });

        test('Every impossible doorway renders only the receiving side of its clip plane', () =>
            withSchool((world, scene) => {
                const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true });
                const camera = new THREE.PerspectiveCamera(75, 240 / 144, .015, 160);
                camera.rotation.order = 'YXZ';
                const pixel = new Uint8Array(4);
                const marker = new THREE.Mesh(new THREE.PlaneGeometry(.45, .45),
                    new THREE.MeshBasicMaterial({ color: 0xff00ff, side: THREE.DoubleSide }));
                const shortWay = world.shortWay;
                function verifyMouth(mouth) {
                    const receiving = mouth.destination;
                    const focus = mouth.origin.clone().addScaledVector(mouth.up, 1.25);
                    camera.position.copy(focus).addScaledVector(mouth.normal, -1.4).addScaledVector(mouth.right, .33);
                    camera.lookAt(focus);
                    const sample = () => {
                        check(world.renderPortals(renderer, camera) &&
                            (world.shortWay ?? world.schoolDoorways).apertures.passes > 1,
                        'Doorway did not render from ' + mouth.origin.toArray());
                        gl.readPixels(120, 72, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
                        return [...pixel];
                    };
                    const base = sample();
                    receiving.space.scene.add(marker);
                    marker.position.copy(mouth.mapPoint(focus)).addScaledVector(receiving.normal, .045);
                    marker.lookAt(marker.position.clone().add(receiving.normal));
                    const outside = sample();
                    marker.position.addScaledVector(receiving.normal, -.09);
                    const inside = sample();
                    receiving.space.scene.remove(marker);
                    check(base.every((value, i) => Math.abs(value - outside[i]) <= 1),
                        'Exterior shutter leaked at ' + mouth.origin.toArray());
                    check(inside[0] > 225 && inside[1] < 30 && inside[2] > 225,
                        'Receiving aperture hid the interior test marker at ' + mouth.origin.toArray() + ': ' + inside);
                }
                renderer.setSize(240, 144, false);
                const gl = renderer.getContext();
                try {
                    for (const level of world.active.values()) {
                        for (const door of level.doors) {
                            level.swingDoor(door, 1);
                        }
                    }
                    for (const mouth of [...shortWay.hall.apertureMouths, ...shortWay.passage.mouths]) {
                        shortWay.space = mouth.space;
                        verifyMouth(mouth);
                    }
                    shortWay.space = shortWay.hall;
                    world.unloadArea('great-hall');
                    for (const mouth of world.schoolDoorways.space.apertureMouths.filter(mouth => mouth.ready())) {
                        verifyMouth(mouth);
                    }
                } finally {
                    marker.parent?.remove(marker);
                    marker.geometry.dispose();
                    marker.material.dispose();
                    shortWay.space = shortWay.hall;
                    renderer.dispose();
                }
            }));
    }

    test('The court staircase returns and language lobby soffit have a single face owner', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const east = world.active.get('east-range');
            const teaching = world.active.get('north-teaching');
            for (const [level, x, z, expected] of [
                [east, 25.28, 32.64, 'North link west return'],
                [east, 25.28, 33.54, 'North link outer masonry'],
                [east, 26.21, 32.64, 'North upper link foot landing'],
                [teaching, 63.15, 73.52, 'Language lobby head']
            ]) {
                const ray = new THREE.Raycaster(new THREE.Vector3(x, 2.5, z), new THREE.Vector3(0, 1, 0), 0, .37);
                const surfaces = new Set(ray.intersectObjects(level.objects, true)
                    .filter(({ object }) => object.isMesh && object.visible && object.material.visible &&
                        object.material.opacity > .99)
                    .map(hit => hit.object.name));
                check(surfaces.size === 1 && surfaces.has(expected),
                    `Expected only ${expected}, found ${[...surfaces].join(', ')}`);
            }
        }));

    test('The two balcony thresholds preserve pose and elevation in both directions', () =>
        withSchool(world => {
            const player = new Player(GAME_CONFIG);
            const hall = world.active.get('great-hall');
            const portal = world.shortWay;
            const [lookout, south, school, east] = portal.doorways;
            check(world.openDoor({ x: 56.65, y: 0, z: 87.2 }), 'Upper Schools balcony leaf did not open');
            for (const mouth of [lookout, south, school, east]) {
                const offset = .12;
                const start = mouth.origin.clone().addScaledVector(mouth.normal, -.75)
                    .addScaledVector(mouth.right, offset);
                player.resetPosition(start, null, world);
                player.turnCamera(Math.atan2(-mouth.normal.x, -mouth.normal.z), 0);
                player.pressAction('moveForward');
                for (let i = 0; i < 32; i++) {
                    player.update(1 / 120, world);
                }
                player.clearInput();
                const destination = mouth.destination;
                check(Math.abs(player.position.y - destination.origin.y) < .001 && player.isGrounded,
                    'Missing floor support after the threshold at ' + mouth.origin.toArray());
                check(Math.abs(destination.distance(player.position) + .85) < .001 &&
                    Math.abs(player.position.clone().sub(destination.origin).dot(destination.right) + offset) < .001,
                    'Crossing changed the residual stride or the lateral offset');
                const cameraForward = player.camera.getWorldDirection(new THREE.Vector3());
                check(cameraForward.dot(destination.normal) < -.999 && player.camera.rotation.z === 0 &&
                    world.active.get('great-hall') === hall && !portal.localLevel,
                    'Crossing changed the local heading or entered a duplicate hall');
            }
        }));

    test('Book Passage flagstones meet at the stream plane and the jump rail has full headroom', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const floors = ['Book Passage link floor', 'South covered walk floor'].map(name =>
                scene.getObjectByName(name));
            for (const x of [63.3, 64, 64.7]) {
                for (const z of [48.699999, 48.7, 48.700001]) {
                    const ray = new THREE.Raycaster(new THREE.Vector3(x, .09, z),
                        new THREE.Vector3(0, -1, 0), 0, .18);
                    check(ray.intersectObjects(floors).some(hit => Math.abs(hit.point.y) < 1e-6),
                        'No rendered flags at ' + [x, z]);
                }
            }
            const { playerHeight, jumpHeight } = GAME_CONFIG;
            const hall = scene.getObjectByName('Great Hall roof and joinery');
            for (let z = 42.4; z <= 43.3; z += .05) {
                const ray = new THREE.Raycaster(new THREE.Vector3(74.5, 0, z),
                    new THREE.Vector3(-1, 0, 0), 0, 1.8);
                for (let y = 3.78 + jumpHeight; y <= 3.78 + jumpHeight + playerHeight; y += .05) {
                    ray.ray.origin.y = y;
                    check(ray.intersectObject(hall, true).length === 0, 'Overhead joinery cuts through jump at ' + [y, z]);
                }
            }
        }));

    test('The infilled lookout has one surface at each side of the balcony floor joint', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const east = world.active.get('east-range');
            const hall = world.active.get('great-hall');
            const floorFaces = (level, x, y, z) => {
                const ray = new THREE.Raycaster(new THREE.Vector3(x, y + .08, z), new THREE.Vector3(0, -1, 0), 0, .09);
                return new Set(ray.intersectObjects(level.objects, true)
                    .filter(hit => hit.object.visible && hit.object.material.visible && hit.object.material.opacity > .95)
                    .map(hit => hit.object));
            };
            for (const [level, x, y, z] of [[east, 34.03, 1.44, 41.28], [east, 34.09, 1.44, 41.28],
                [hall, 56.68, 3.05, 27.21], [hall, 56.68, 3.05, 27.43]]) {
                check(floorFaces(level, x, y, z).size === 1, 'Missing or overlapping floor faces at ' + [x, y, z]);
            }
            check(east.isBlocked({ x: 33.95, y: 2.5, z: 39.31 }, .1, .3) &&
                scene.getObjectByName('Lookout stair balcony directions'), 'The masonry infill or stair sign is missing');
        }));

    test('The main gallery retains a jump while the low east rail admits a deliberate drop', () =>
        withSchool(world => {
            const player = new Player(GAME_CONFIG);
            function advance(steps) {
                for (let i = 0; i < steps; i++) {
                    player.update(1 / 120, world);
                }
            }
            player.resetPosition({ x: 68.8, y: 3.05, z: 28.6 }, null, world);
            player.turnCamera(Math.PI, 0);
            player.pressAction('moveForward');
            player.pressAction('jump');
            advance(130);
            check(player.position.z < 29.23 && player.isGrounded && Math.abs(player.position.y - 3.05) < .001,
                'The viewing gallery let the player jump over its railing');

            player.resetPosition({ x: 74.25, y: 3.78, z: 42.85 }, null, world);
            player.turnCamera(Math.PI / 2, 0);
            player.pressAction('moveForward');
            advance(30);
            check(player.position.x > 73.62 && Math.abs(player.position.y - 3.78) < .001,
                'The low rail did not prevent an ordinary walk off the gallery');
            player.pressAction('jump');
            advance(200);
            check(player.position.x < 73.49 && player.isGrounded && Math.abs(player.position.y) < .001 &&
                world.getEnteredRoomId(player.position) === 'great-hall', 'The jump did not land on the hall floor');
        }));

    test('Upper Bell Tower doorway streams and crosses both ways with Great Hall unloaded', async () => {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, levelsUrl);
        const scene = new THREE.Scene();
        world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
        try {
            await Promise.all(world.initialAreaIds.map(id => world.streamArea(id)));
            await world.streamArea('east-range');
            const player = new Player(GAME_CONFIG);
            check(!world.active.has('bell-tower'), 'Tower fittings loaded on startup');
            const place = { x: 41.25, y: 4.86, z: 36.40 };
            player.resetPosition(place, null, world);
            for (const now of [0, 1700]) {
                world.updateResidency(player.position, now, .5);
                await Promise.all([...world.areas.values()].map(area => area.streaming));
                check(world.active.has('bell-tower'), 'The high approach did not stream the tower');
                // The broad ground-floor Hall residency box also covers this approach.
                world.unloadArea('great-hall');
                check(!world.shortWay, 'The tower check must use the independent doorway renderer');
                player.turnCamera(-Math.PI / 2 - player.yaw, 0);
                player.pressAction('moveForward');
                player.update(.18, world);
                player.clearInput();
                check(Math.abs(player.position.y - 6.9) < .001 && player.position.z < 30.50 &&
                    Math.abs(player.position.x - 18.986) < .02 &&
                    Math.abs(Math.sin(player.yaw / 2)) < .01,
                'Bad mapped height, facing or lateral offset: ' + player.position.toArray() + ' yaw ' + player.yaw +
                    ' collisions: ' + [...world.active.values()].flatMap(level => level.solids.filter(solid =>
                        solid.checkCollision({ x: 41.858, y: 4.86, z: 36.40 }, .3, 1.8) ||
                        solid.checkCollision({ x: 18.986, y: 6.9, z: 30.56 }, .3, 1.8))
                        .map(solid => solid.id)));
                player.pressAction('moveBack');
                player.update(.18, world);
                player.clearInput();
                check(player.position.distanceTo(new THREE.Vector3(place.x, place.y, place.z)) < .02,
                    'The reverse crossing did not return to the original approach');
                world.updateResidency({ x: 9, y: 0, z: 2 }, now + 800, .5);
                check(world.area('bell-tower').status === 'unloaded', 'Tower retained far from either doorway');
                await world.streamArea('east-range');
            }
        } finally {
            world.dispose();
        }
    });

    test('Bell Tower finishes leave both portal mouths clear and hang the bell above the chamber', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            for (const [id, x, y, z, dx, dz, distance] of [
                ['east-range', 40.42, 6.46, 36.28, 1, 0, 1.438],
                ['bell-tower', 18.866, 8.50, 29.81, 0, 1, .75]
            ]) {
                const ray = new THREE.Raycaster(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, 0, dz), 0, distance);
                const blocking = ray.intersectObjects(world.active.get(id).objects, true)
                    .find(({ object }) => object.visible && object.isMesh && object.material.opacity > .99);
                check(!blocking, `Visible geometry blocks ${id}: ${blocking?.object.name}`);
            }
            const bell = scene.getObjectByName('Aged_cast_bronze');
            check(bell, 'Missing the streamed Bell Chamber bell');
            const bounds = new THREE.Box3().setFromObject(bell);
            check(Math.abs(bounds.min.y - 13.06) < .001 && Math.abs(bounds.max.y - 13.85) < .001,
                'The bell moved away from its authored height');
        }));

    test('Bell Tower stair supports a walking round trip and entry at chamber height', () =>
        withSchool(world => {
            const player = new Player(GAME_CONFIG);
            const south = 27.02;
            const north = 29.98;
            const west = 16.24;
            const east = 19.02;
            function walk(x, z, elevation) {
                const dx = x - player.position.x;
                const dz = z - player.position.z;
                const distance = Math.hypot(dx, dz);
                if (distance > .02) {
                    player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                }
                player.pressAction('moveForward');
                for (let elapsed = 0; elapsed < distance / GAME_CONFIG.moveSpeed; elapsed += 1 / 120) {
                    player.update(1 / 120, world);
                }
                player.clearInput();
                player.update(.15, world);
                check(Math.hypot(player.position.x - x, player.position.z - z) < .08 &&
                    Math.abs(player.position.y - elevation) < .015 && player.isGrounded,
                'Bell Tower route blocked at ' + JSON.stringify({ target: [x, elevation, z], actual: player.position,
                    solids: [...world.active].flatMap(([id, level]) => level.solids.filter(solid =>
                        solid.checkCollision({ ...player.position, z: player.position.z + .035 }, .3, 1.78)
                    ).map(solid => [id, solid])) }));
            }
            player.resetPosition({ x: 2.55, y: 0, z: 30 }, null, world);
            walk(14.75, 30, -.195);
            walk(14.75, south, -.195);
            check(world.openDoor(player.position), 'Missing swinging tower door');
            walk(west, south, 0);
            const stairs = [];
            const corners = [[east, south], [east, north], [west, north], [west, south]];
            for (const [i, rise] of [1.15, 2.3, 3.45, 4.6, 5.75, 6.9, 8.4, 10.04, 11.04].entries()) {
                stairs.push([...corners[i % 4], rise]);
            }
            stairs.forEach(point => walk(...point));
            check(world.openDoor(player.position), 'Missing swinging Bell Chamber door');
            walk(18.92, 28.23, 11.04);
            check(world.getEnteredRoomId(player.position) === 'bell-chamber', 'Missing arrival upstairs');
            check(world.getEnteredRoomId({ x: 18.92, y: 8.28, z: 28.23 }) !== 'bell-chamber',
                'The flight under the room counted as arrival');
            [...stairs.reverse(), [west, south, 0], [14.22, south, -.195],
                [14.22, 30, -.195], [2.55, 30, 0]].forEach(point => walk(...point));
        }));

    test('Bell Tower open well supports a gravity drop, a lower tread and a jumped landing', () =>
        withSchool(world => {
            const player = new Player(GAME_CONFIG);
            function leaveLip(x, z, jump) {
                player.resetPosition({ x: 17.77, y: 11.04, z: 27.69 }, null, world);
                const dx = x - player.position.x, dz = z - player.position.z;
                check(player.isGrounded, 'Missing chamber lip');
                player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                player.pressAction('moveForward');
                if (jump) {
                    player.pressAction('jump');
                }
                player.update(Math.hypot(dx, dz) / GAME_CONFIG.moveSpeed, world);
                player.clearInput();
                const start = player.position.y, speed = player.velocity.y;
                check(!player.isGrounded && (jump ? speed > 0 : speed < 0), 'Inner edge blocked');
                let elapsed = 0;
                while (!player.isGrounded && elapsed < 2) {
                    player.update(1 / 120, world);
                    elapsed += 1 / 120;
                    if (!player.isGrounded) {
                        const expected = start + elapsed * (speed - GAME_CONFIG.gravity * elapsed / 2);
                        check(Math.abs(player.position.y - expected) < .001, 'Unexpected change in free fall');
                    }
                }
                check(player.isGrounded && Math.hypot(player.position.x - x, player.position.z - z) < .01,
                    'Missed the surface below');
                return player.position.y;
            }
            check(leaveLip(17.7, 28.5, false) === 0, 'Central fall intercepted before the stone floor');
            const tread = leaveLip(16.37, 28.64, false);
            check(tread > 8.4 && tread < 10.04, 'Missed the west flight');
            check(leaveLip(16.34, 29.85, true) === 8.4, 'Missed the north-west landing');
        }));

    test('Long Way is an ordinary reversible route to the Utility Closet classroom', () =>
        withSchool(world => {
            const player = new Player(GAME_CONFIG);
            const route = [[73.5,31.65],[85.1,31.65],[85.1,18.575],[72.55,18.575],[69.8,18.575]];
            player.resetPosition({ x: 73.5, y: 0, z: 35.15 }, null, world);
            function walk(points) {
                for (const [x, z] of points) {
                    const dx = x - player.position.x;
                    const dz = z - player.position.z;
                    if (Math.hypot(dx, dz) < .001) {
                        continue;
                    }
                    player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                    player.pressAction('moveForward');
                    player.update(Math.hypot(dx, dz) / GAME_CONFIG.moveSpeed, world);
                    player.clearInput();
                    check(Math.hypot(player.position.x - x, player.position.z - z) < .01 &&
                        player.isGrounded && !world.shortWay.localLevel, 'Long Way blocked at ' + [x,z]);
                }
            }
            walk(route.slice(0,-1));
            check(world.getEnteredRoomId(player.position) === null, 'The service corridor counted as arrival');
            check(world.openDoor(player.position), 'The Utility Closet door did not open');
            walk(route.slice(-1));
            check(world.getEnteredRoomId(player.position) === 'utility-closet', 'The Utility Closet did not report arrival');
            walk(route.slice(0,-1).reverse());
            check(world.getEnteredRoomId(player.position) === 'great-hall', 'Long Way did not return on foot to the hall');
        }));

    test('Upper Schools streams from reception and reloads with an older model cached at the original URL', async () => {
        const school = schoolFromManifest(manifest);
        const world = new World(school, GAME_CONFIG, levelsUrl);
        const scene = new THREE.Scene();
        world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
        const player = new Player(GAME_CONFIG);
        const readTemplate = world.cache.readTemplate.bind(world.cache);
        world.cache.readTemplate = async url => {
            const template = await readTemplate(url);
            if (url.endsWith('/library_court.glb')) {
                // A pre-annex cached GLB has the original district meshes only.
                const getObjectByName = template.getObjectByName.bind(template);
                template.getObjectByName = name =>
                    ['UpperSchools', 'LowerStores'].includes(name) ? undefined : getObjectByName(name);
            }
            return template;
        };
        let now = 0;
        const route = [[-15.8, 1.98], [2.45, 2], [2.45, 33.98], [14, 34], [18, 35],
            [48, 35], [48, 72], [63, 72], [63, 87.8], [60, 88.45], [60, 97.6]];
        async function walk(points) {
            for (const [x, z] of points) {
                const dx = x - player.position.x;
                const dz = z - player.position.z;
                player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                player.pressAction('moveForward');
                for (let remaining = Math.hypot(dx, dz) / player.config.moveSpeed; remaining > 1e-8;) {
                    const delta = Math.min(.05, remaining);
                    now += delta * 1000;
                    world.updateResidency(player.position, now,
                        GAME_CONFIG.moveSpeed * delta + GAME_CONFIG.playerRadius);
                    await Promise.all([...world.areas.values()].map(area => area.streaming));
                    for (const [id, area] of world.areas) {
                        check(!area.loadError, id + ' failed: ' + area.loadError);
                    }
                    player.update(delta, world);
                    remaining -= delta;
                }
                check(Math.hypot(player.position.x - x, player.position.z - z) < .025, 'Blocked at ' + [x, z]);
            }
        }
        try {
            await Promise.all(world.initialAreaIds.map(id => world.streamArea(id)));
            check(!world.active.has('upper-schools') && !world.active.has('lower-stores'), 'Annex resident at startup');
            player.resetPosition(manifest.playerStart, manifest.playerLookAt, world);
            await walk(route);
            const firstLevel = world.active.get('upper-schools');
            check(firstLevel && Math.abs(player.position.y - 3.24) < .01, 'First ascent failed');
            await walk(route.slice(4, -1).reverse());
            check(world.area('upper-schools').status === 'unloaded', 'Annex did not unload after retreat');
            const templates = world.cache.templates.size;
            await walk(route.slice(5));
            check(world.active.get('upper-schools') && world.active.get('upper-schools') !== firstLevel &&
                world.cache.templates.size === templates && Math.abs(player.position.y - 3.24) < .01,
            'Re-entry did not rebuild the level from its cached templates');
        } finally {
            world.dispose();
        }
    });

    test('Annex wall and threshold junctions present a single front-facing surface', () => withSchool((world, scene) => {
        scene.updateMatrixWorld(true);
        const meshes = [];
        for (const id of ['upper-schools', 'lower-stores', 'library-gallery']) {
            for (const object of world.active.get(id).objects) {
                object.traverseVisible(mesh => {
                    if (mesh.isMesh && mesh.material.visible && mesh.material.opacity > 0) {
                        meshes.push(mesh);
                    }
                });
            }
        }
        for (const [label, eye, direction, distance] of [
            ['service side of stair wall', [39.3, 1.41, 87.12], [1, 0, 0], .55],
            ['public side of stair wall', [40.7, 1.41, 87.12], [-1, 0, 0], .55],
            ['gallery planks above stair footing', [39.94, 4.24, 98.23], [0, -1, 0], 1],
            ['recess sill', [35.29, .1, 64.08], [0, -1, 0], 1],
            ['lower tower sill', [38.92, .1, 84.94], [0, -1, 0], 1],
            ['Book-carriers’ threshold', [38.96, 1, 54.28], [0, -1, 0], 1]
        ]) {
            const ray = new THREE.Raycaster(new THREE.Vector3(...eye), new THREE.Vector3(...direction), 0, distance + .001);
            const hits = ray.intersectObjects(meshes);
            check(hits.length === 1 && Math.abs(hits[0].distance - distance) < .001,
                label + ' expected one surface at ' + distance + ', found ' +
                hits.map(hit => hit.object.name + ' at ' + hit.distance).join(', '));
        }
    }));

    test('The Upper Schools stairs and threshold loop work both ways on the original movement controller', () =>
        withSchool(world => {
            const route = [
                [63, 79.8, 0], [63, 87.8, 0], [60, 88.45, 0], [60, 97.6, 3.24],
                [38.9, 97.6, 3.24], [38.9, 88.9, 0], [45, 88.9, 0], [38.9, 88.9, 0],
                [38.9, 84.05, -.9], [36.42, 84.05, -.9], [35.86, 54.4, -.9], [40, 54.4, 0]
            ];
            const player = new Player(GAME_CONFIG);
            const [startX, startZ, startY] = route[0];
            player.resetPosition({ x: startX, y: startY, z: startZ }, null, world);
            player.pressAction('moveForward');
            for (const [x, z, y] of [...route.slice(1), ...route.slice(0, -1).reverse()]) {
                const dx = x - player.position.x;
                const dz = z - player.position.z;
                player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                player.update(Math.hypot(dx, dz) / GAME_CONFIG.moveSpeed, world);
                check(Math.hypot(player.position.x - x, player.position.z - z) < .001 &&
                    Math.abs(player.position.y - y) < .001 && player.isGrounded,
                'Broken annex traversal at ' + [x, y, z] + ' from ' + [player.position.x, player.position.y, player.position.z]);
            }
            player.resetPosition({ x: 54, y: 3.24, z: 97.45 }, { x: 54, y: 4.84, z: 95 }, world);
            player.pressAction('moveForward');
            player.pressAction('jump');
            player.update(1.1, world);
            check(player.position.z >= 96.9 && player.position.y === 3.24 && player.isGrounded,
                'Gallery guard let the player cross the edge');
        }));

    test('The East Range public stair serves both stacked classrooms and returns to the ground passage', () =>
        withSchool((world, scene) => {
            const player = new Player(GAME_CONFIG);
            const start = { x: 31.45, y: 0, z: 35 };
            const lower = [[31.45, 33.9], [40.42, 33.9]];
            const upper = [[40.42, 32.73], [31.45, 32.73], [31.45, 35]];
            const classroom = [[39.2, 35.25], [39.2, 36.83], [39.2, 39.4]];
            const floorApproach = [40.42, 35.25];
            player.resetPosition(start, null, world);
            function walk(points) {
                for (const [x, z] of points) {
                    const dx = x - player.position.x;
                    const dz = z - player.position.z;
                    player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                    player.pressAction('moveForward');
                    player.update(Math.hypot(dx, dz) / GAME_CONFIG.moveSpeed, world);
                    player.clearInput();
                    player.update(.12, world);
                    check(Math.hypot(player.position.x - x, player.position.z - z) < .01 && player.isGrounded,
                        'Blocked or unsupported on the public stair at ' + [x, z]);
                }
            }
            function visit(room, elevation) {
                check(Math.abs(player.position.y - elevation) < .01, 'Reached the wrong storey');
                walk(classroom.slice(0, -1));
                check(world.openDoor(player.position), 'The upper classroom door did not open');
                walk(classroom.slice(-1));
                check(world.getEnteredRoomId(player.position) === room, 'Upper classroom arrival was not recognized');
                walk(classroom.slice(0, -1).reverse());
            }
            walk(lower);
            walk([floorApproach]);
            visit('ER-F-01', 4.86);
            walk([floorApproach, lower[1], ...upper]);
            visit('ER-S-01', 8.6);
            walk([upper[2], upper[1], upper[0], lower[1], lower[0], [start.x, start.z], [41, 35]]);
            check(Math.abs(player.position.y) < .001, 'Descent did not return to the ground corridor');
            for (const y of [0, 4.86, 8.6]) {
                const support = world.getVerticalCollision({ ...start, y: y + .2 }, y - .05,
                    GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight);
                check(support !== null && Math.abs(support - y) < .001,
                'Missing floor at the shared corridor coordinate and elevation ' + y);
                check(world.isBlocked({ x: 31.65, y: y + .8, z: 32 }, GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight),
                    'Window did not protect the drop');
            }
            check(world.isBlocked({ x: 36, y: 8.6, z: 33.35 }, GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight),
                'The top stairwell parapet did not protect the opening');
            const roof = scene.getObjectByName('East Range upper roofs');
            const bounds = new THREE.Box3();
            roof.traverse(object => {
                if (object.isMesh && object.name.endsWith('slate')) {
                    bounds.union(new THREE.Box3().setFromObject(object));
                }
            });
            check(!bounds.isEmpty() && bounds.min.y > 11.53 && bounds.min.z > 31.5 && bounds.max.z < 43.8,
                'The slate projects into the teaching floors or extends past its supporting walls');
        }));

    function walkCourtWaypoint(player, world, x, z, y) {
        const dx = x - player.position.x;
        const dz = z - player.position.z;
        player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
        player.pressAction('moveForward');
        let remaining = Math.hypot(dx, dz) / player.config.moveSpeed;
        while (remaining > 1e-8) {
            const frame = Math.min(remaining, 1 / 60);
            player.update(frame, world);
            remaining -= frame;
        }
        player.clearInput();
        check(Math.hypot(x - player.position.x, z - player.position.z) < .04 &&
            (y === undefined || Math.abs(y - player.position.y) < .04),
            'Walk blocked before ' + [x, z, y] + ' at ' +
            [player.position.x, player.position.z, player.position.y]);
    }

    test('High Teaching Wing connects its occupied floor and independent stair in both directions', () =>
        withSchool((world, scene) => {
            const hall = world.area('great-hall');
            check(hall.required.some(region => withinRegion({ x: 48.6, y: 8.6, z: 18.75 }, region)) &&
                !hall.required.some(region => withinRegion({ x: 48.6, y: 0, z: 18.75 }, region)),
                'The high-floor sightline changed residency at ground level');
            const player = new Player(GAME_CONFIG);
            const walk = points => {
                for (const [x, z, y] of points) {
                    walkCourtWaypoint(player, world, x, z, y);
                }
            };
            player.resetPosition({ x: 40, y: 8.6, z: 35 }, null, world);
            walk([[48.5, 35, 8.6], [48.5, 22.7, 8.6], [36.5, 22.7, 8.6], [48.5, 22.7, 8.6]]);
            for (const [number, z] of [[226, 9.4], [227, 18.7], [228, 26]]) {
                walk([[48.5, z, 8.6], [47.42, z, 8.6]]);
                check(world.openDoor(player.position), 'Door did not open for Room ' + number);
                walk([[43, z, 8.6]]);
                check(world.getEnteredRoomId(player.position) === 'HT-S-' + number,
                    'Room entry was not recognized for Room ' + number);
                walk([[48.5, z, 8.6]]);
            }
            walk([[48.5, 15.95, 8.6], [41.2, 15.95, 5.75], [32.8, 15.95, 2.9],
                [32.8, 14.65, 2.9], [41.2, 14.65, 5.75], [48.5, 14.65, 8.6],
                [48.5, 35, 8.6], [40, 35, 8.6]]);
            check(world.isBlocked({ x: 50.46, y: 9.86, z: 18.75 },
                GAME_CONFIG.playerRadius, GAME_CONFIG.playerHeight), 'East window did not protect the drop');
            const roof = scene.getObjectByName('High Teaching roof and fittings');
            const slate = roof.getObjectByName('HighTeachingWing_slate');
            const bounds = new THREE.Box3().setFromObject(slate);
            check(Math.abs(bounds.min.z - 4.7) < .01 && Math.abs(bounds.max.z - 38) < .01 &&
                bounds.min.y >= 11.66 && bounds.max.y > 14,
            'The slate roof misses the supported footprint or extends across another range');
        }));

    const receptionApproach = [[-15.8, 1.98, 0], [2.45, 2, 0]];
    test('First Court paving meets all four walls and remains supported through the arcade gate', () =>
        withSchool(async world => {
            const { playerRadius, playerHeight } = GAME_CONFIG;
            const at = (x, z) => ({ x, y: -.195, z });
            // These are the dressed ashlar faces measured in CourtRanges.
            // Check both the glass bays and the junction at the range boundary.
            function press(x, z, dx, dz) {
                const feet = at(x, z);
                const required = world.requiredAreasAt(feet, playerRadius);
                const supported = required.some(id =>
                    world.active.get(id).getVerticalCollision(feet, feet.y - .01, playerRadius, playerHeight) !== null);
                check(supported, 'No resident paving at ' + [x, z]);
                const beyond = at(x + .04 * dx, z + .04 * dz);
                check(required.some(id => world.active.get(id).isBlocked(beyond, playerRadius, playerHeight)),
                    'Open masonry at ' + [x, z]);
            }
            for (let i = 0; i <= 378; i++) {
                const x = 5.56 + i * .05;
                press(x, 3.53, 0, -1);
                press(x, 30.47, 0, 1);
            }
            for (let i = 0; i <= 538; i++) {
                const z = 3.54 + i * .05;
                press(24.47, z, 1, 0);
                if (z >= 4 && z < 29.07) {
                    press(5.43, z, -1, 0);
                }
            }
            for (const id of ['east-range', 'west-cloister']) {
                world.unloadArea(id);
                check(world.requiredAreasAt(at(8, 30.4), playerRadius).includes(id),
                    'Stream guard must hold an approach until ' + id + ' is resident');
                await world.loadArea(id);
                world.activateArea(id);
                press(8, 30.47, 0, 1);
                press(12, 30.47, 0, 1);
            }
            // Normal input is 6 m/s. Also exercise short walking steps at 2 m/s.
            for (const moveSpeed of [2, GAME_CONFIG.moveSpeed]) {
                const player = new Player({ ...GAME_CONFIG, moveSpeed });
                player.resetPosition({ x: 4, y: 0, z: 30 }, null, world);
                walkCourtWaypoint(player, world, 7, 30, -.195);
                walkCourtWaypoint(player, world, 4, 30, 0);
                for (const [x, z, dx, dz] of [
                    [8, 30, 0, 1], [10, 30, 0, 1], [13, 30, 0, 1], [22, 30, 0, 1],
                    [24, 30, 1, 1], [24, 4, 1, -1], [6, 4, -1, -1], [6, 30, -1, 1],
                    [24, 17, 1, 0], [13, 4, 0, -1], [6, 14, -1, 0], [6, 28.8, -1, 0]
                ]) {
                    for (const jump of [false, true]) {
                        player.resetPosition(at(x, z), { x: x + dx, y: 1.4, z: z + dz }, world);
                        player.pressAction('moveForward');
                        if (jump) {
                            player.pressAction('jump');
                        }
                        for (let i = 0; i < 40; i++) {
                            player.update(1 / 30, world);
                            check(player.position.y >= -.196, 'Fell through ' + [x, z, moveSpeed, jump]);
                        }
                        check(player.isGrounded && (player.position.x < 5 || player.position.z < 30.5),
                            'Lost court edge ' + [x, z, jump, moveSpeed, player.position.toArray()]);
                    }
                }
            }
        }));

    test('Actual school rooms select local sounds and a closed door muffles a lesson', () =>
        withSchool(world => {
            for (const [x, z, name] of [
                [2.5, 18, 'cloister'], [7, 18, 'courtyard'], [26, 40, 'classroom'],
                [48, 54, 'library'], [62, 60, 'courtyard'], [64, 35, 'hall'], [17, 28, 'tower']
            ]) {
                check(world.soundscape({ x, y: 0, z }) === name, 'Wrong soundscape at ' + [x, z]);
            }
            const listener = { x: 26, y: 0, z: 36.9 };
            const teacher = { x: 26, z: 41 };
            check(world.soundBlocked(listener, teacher), 'Closed classroom let through full-band sound');
            check(world.openDoor(listener), 'Mathematics door did not open');
            check(!world.soundBlocked(listener, teacher), 'Open Mathematics door still muffled the lesson');
        }));

    const courtStairChecks = [
        {
            name: 'Reception stair from the inside edge of the porch opening',
            route: [...receptionApproach, [4, 1.12], [10.9, 1.12, 2.9], [4, 1.12, 0]]
        },
        {
            name: 'North stair from the east jamb of the upper approach',
            route: [...receptionApproach, [4, 1.6], [10.9, 1.6, 2.9], [10.9, -3.5], [32, -3.5],
                [32, 30.5], [26.68, 30.5], [26.68, 32.96, 2.9], [31.45, 32.96, 4.86],
                [26.68, 32.96, 2.9], [26.68, 30.5, 2.9]]
        }
    ];
    for (const { name, route } of courtStairChecks) {
        test(name, () => withSchool(world => {
            const player = new Player(GAME_CONFIG);
            player.resetPosition(manifest.playerStart, null, world);
            for (const point of route) {
                walkCourtWaypoint(player, world, ...point);
            }
        }));
    }

    test('The inhabited South and East Court ranges connect Reception and Public East Stair on two levels', () =>
        withSchool(world => {
            const player = new Player(GAME_CONFIG);
            player.resetPosition(manifest.playerStart, null, world);
            const walk = (...point) => walkCourtWaypoint(player, world, ...point);
            function visitRooms(floor, y) {
                for (const [index, x] of [14.25, 21].entries()) {
                    walk(x, -3.5, y);
                    walk(x, -2.5, y);
                    check(world.openDoor(player.position), 'South Court classroom door did not open');
                    walk(x, -.4, y);
                    check(world.getEnteredRoomId(player.position) === `SC-${floor}-0${index + 1}`,
                        'Wrong South Court classroom or storey');
                    walk(x, -3.5, y);
                }
                walk(32, -3.5, y);
                for (const [index, z] of [7.05, 16, 25.04].entries()) {
                    walk(32, z, y);
                    walk(31.34, z, y);
                    check(world.openDoor(player.position), 'East Court classroom door did not open');
                    walk(28.1, z, y);
                    check(world.getEnteredRoomId(player.position) === `EC-${floor}-0${index + 1}`,
                        'Wrong East Court classroom or storey');
                    walk(32, z, y);
                }
            }
            const south = [[10.9, 1.12, 2.9], [10.9, -3.5, 2.9], [32, -3.5, 2.9]];
            const east = [[32, 30.5, 2.9], [26.68, 30.5, 2.9], [26.68, 32.96, 2.9],
                [31.45, 32.96, 4.86], [31.45, 35, 4.86]];
            const stair = [[40.42, 35, 4.86], [40.42, 33.9, 4.86], [31.45, 33.9, 0], [31.45, 35, 0]];
            const ground = [[14, 34, 0], [2.45, 34, 0], [2.45, 1.6, 0], [4, 1.12, 0]];
            for (const point of [...receptionApproach, ground.at(-1)]) walk(...point);
            for (const point of south.slice(0, 2)) walk(...point);
            visitRooms('F', 2.9);
            for (const point of [...east, ...stair, ...ground]) walk(...point);
            for (const point of [...south, ...east, ...stair, ...ground].slice(0, -1).reverse()) walk(...point);
            walk(4, 1.12, 0);
            walk(5.68, 1.6, 0);
            walk(5.68, -3.5, 0);
            visitRooms('G', 0);
            walk(32, 29.8, 0);
            walk(28.8, 29.8, 0);
            walk(28.8, 34.4, 0);
        }));

    test('The entire First Court loop is walkable in both directions with all room doors closed', () =>
        withSchool(world => {
            const route = [[-19.8, 2], [-19.8, 22], [-13, 22], [-13, 42], [18, 42],
                [18, 34], [2.45, 34], [2.45, 2], [-19.8, 2]];
            const player = new Player(GAME_CONFIG);
            player.resetPosition({ x: route[0][0], y: 0, z: route[0][1] }, null, world);
            player.pressAction('moveForward');
            for (const [x, z] of [...route.slice(1), ...route.slice(0, -1).reverse()]) {
                const dx = x - player.position.x;
                const dz = z - player.position.z;
                player.turnCamera(Math.atan2(-dx, -dz) - player.yaw, 0);
                player.update(Math.hypot(dx, dz) / GAME_CONFIG.moveSpeed, world);
                check(Math.hypot(player.position.x - x, player.position.z - z) < 0.001 && player.isGrounded,
                    'Broken loop approaching ' + [x, z]);
            }
        }));

    test('The cloister sees the original courtyard tower and the closed lookout bay is opaque', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const target = new THREE.Vector3(17.7, 14.17, 28.5);
            const meshes = [];
            scene.traverseVisible(object => {
                if (object.isMesh && !object.material.transparent) {
                    meshes.push(object);
                }
            });
            const tower = scene.getObjectByName('Courtyard bell tower');
            check(world.area('west-cloister').level.objects.includes(tower), 'Tower owner changed');
            const towerMeshes = new Set();
            tower.traverse(node => {
                if (node.isMesh) {
                    towerMeshes.add(node);
                }
            });
            const eye = new THREE.Vector3(4.23, 1.6, 17.08);
            const ray = new THREE.Raycaster(eye, target.clone().sub(eye).normalize());
            const first = ray.intersectObjects(meshes)[0]?.object;
            check(towerMeshes.has(first), 'Tower sightline blocked by ' + first?.name);
            const landing = new THREE.Vector3(34.63, 3.04, 39.31);
            const formerView = new THREE.Raycaster(landing, new THREE.Vector3(-1, 0, 0));
            check(formerView.intersectObjects(meshes)[0]?.object.name.startsWith('Lookout balcony portal'),
                'The old window bay still exposes the courtyard');
        }));

    test('First Court belfry openings are recessed on all four faces', () =>
        withSchool((world, scene) => {
            scene.updateMatrixWorld(true);
            const tower = scene.getObjectByName('Courtyard bell tower');
            const masonryDistance = 2.22;
            for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
                const center = new THREE.Vector3(17.7, 12.15, 28.5);
                const outward = new THREE.Vector3(dx, 0, dz);
                const jamb = new THREE.Raycaster(center.clone().addScaledVector(outward, 3), outward.clone().negate());
                const origin = jamb.ray.origin.clone().add(new THREE.Vector3(dz * 0.71, 0, -dx * 0.71));
                const opening = new THREE.Raycaster(origin, jamb.ray.direction);
                const face = jamb.intersectObject(tower, true)[0];
                const inset = opening.intersectObject(tower, true)[0];
                check(face && Math.abs(face.distance - (3 - masonryDistance)) < 0.001, 'Tower face is open or displaced');
                check(inset && inset.distance - face.distance > 0.24, 'Belfry mouth is filled in or missing its backing');
            }
        }));
}
