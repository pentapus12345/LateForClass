const SCHOOL_LEVEL_ID = 4;
// The picker also lists this entry, alongside the complete older levels.
// Entering First Court only needs its own manifest.
const SCHOOL_ENTRY = { id: SCHOOL_LEVEL_ID, name: 'The School — First Court', schoolFile: 'schools/first-court.json' };
const LEVELS_URL = 'assets/levels.json';
const LEVEL_LOAD_TIMEOUT_MS = 10000;
const HALLWAY_OBJECTIVE = 'Reach the far end of the hallway';

class Game {
    constructor(config, ui) {
        this.config = config;
        this.ui = ui;
        this.pointerLockFailed = false;
    }

    async loadLevelEntry(requestedLevelId) {
        if (!Number.isSafeInteger(requestedLevelId) || requestedLevelId <= 0 || requestedLevelId === SCHOOL_LEVEL_ID) {
            return SCHOOL_ENTRY;
        }
        const response = await fetch(LEVELS_URL, {
            cache: 'no-cache',
            signal: AbortSignal.timeout(LEVEL_LOAD_TIMEOUT_MS)
        });
        if (!response.ok) {
            throw new Error(`Failed to load levels.json: ${response.status}`);
        }
        const { levels } = await response.json();
        const entry = levels.find(level => level.id === requestedLevelId) ??
            levels.find(level => level.id === SCHOOL_LEVEL_ID);
        if (!entry) {
            throw new Error(`Level ${requestedLevelId} is missing`);
        }
        return entry;
    }

    async loadDayActivities() {
        const [{ PrefectTrial }, { PaperTrail }] = await Promise.all([
            import('./PrefectTrial.js?v=day-8'),
            import('./PaperTrail.js?v=day-8')
        ]);
        return { conduct: await PrefectTrial.load(), records: new PaperTrail() };
    }

    async createDayCast() {
        const { FirstTwoBells } = await import('./FirstTwoBells.js?v=railway-1');
        return new FirstTwoBells(this.scene, this.world, this.audio);
    }

    async init() {
        this.controlSettings = loadControlSettings();
        const params = new URLSearchParams(window.location.search);
        let levelDefinition = await this.loadLevelEntry(Number(params.get('level') || SCHOOL_LEVEL_ID));
        let school;
        let daySchedule;
        let trialCheckpoint;
        if (levelDefinition.schoolFile) {
            const url = new URL(levelDefinition.schoolFile, new URL(LEVELS_URL, document.baseURI));
            const response = await fetch(url.href, {
                cache: 'no-cache', signal: AbortSignal.timeout(LEVEL_LOAD_TIMEOUT_MS)
            });
            if (!response.ok) {
                throw new Error(`Failed to load ${levelDefinition.schoolFile}: ${response.status}`);
            }
            const manifest = await response.json();

            const firstCourt = levelDefinition.id === SCHOOL_LEVEL_ID;
            const mode = params.get('mode');
            const experiment = params.get('experiment');
            const challengeId = params.get('challenge');
            const namedChallenge = manifest.challenges && Object.hasOwn(manifest.challenges, challengeId);
            const challenge = namedChallenge ? manifest.challenges[challengeId] : manifest.challenge;
            const explore = mode === 'explore';
            const paperTrail = firstCourt && mode === 'practice' && ['paper-trail', 'records'].includes(experiment);
            const prefectPractice = firstCourt && mode === 'practice' && experiment === 'prefect';
            const singleClass = mode !== 'day' && (challengeId === 'mathematics' || namedChallenge);
            if (firstCourt && experiment !== 'audition' && (explore || (!singleClass && !paperTrail && !prefectPractice &&
                !(mode === 'day' && experiment === 'conduct') && experiment !== 'changeover'))) {
                this.returnDoor = addLowerSchool(manifest);
            }
            school = schoolFromManifest(manifest);
            // All school links start the campaign unless they explicitly select another activity.
            if (!explore && !singleClass && !paperTrail && !prefectPractice) {
                daySchedule = manifest.daySchedule;
                if (!daySchedule) {
                    throw new Error('School day schedule is missing');
                }
            }
            const destination = school.areas.flatMap(area => areaRooms(area.definition))
                .find(room => room.id === challenge.schedule?.roomId);
            levelDefinition = {
                ...levelDefinition, ...(explore ? {} : challenge),
                ...(!explore && destination?.destinationLabel
                    ? { schedule: { ...challenge.schedule, destinationLabel: destination.destinationLabel } } : {}),
                playerStart: manifest.playerStart,
                playerLookAt: manifest.playerLookAt,
                skyColor: manifest.skyColor,
                instructions: explore ? manifest.explorationInstructions : manifest.instructions,
                solidRendering: true
            };
            if (paperTrail) {
                const { PaperTrail } = await import('./PaperTrail.js?v=day-8');
                this.paperTrail = new PaperTrail();
                trialCheckpoint = this.paperTrail.configurePractice(school);
                Object.assign(levelDefinition, trialCheckpoint);
            }
            const conductDay = firstCourt && mode === 'day' && experiment === 'conduct';
            if (firstCourt && ((daySchedule && !conductDay) || (explore && experiment === 'self-sighting'))) {
                // ShortWay calls this only for the Hall seen through both mouths.
                // The first such pass can draw normally while the uniform loads.
                this.drawSelf = (scene, draw) => {
                    if (this.selfSighting) {
                        this.selfSighting.draw(scene, this.player, draw);
                        return;
                    }
                    this.sightingLoad ??= import('./short-way/SelfSighting.js?v=20261209').then(({ SelfSighting }) => {
                        if (!this.world.disposed) {
                            this.selfSighting = new SelfSighting();
                        }
                    }).catch(error => console.error('Could not load the SHORT WAY figure', error));
                    draw();
                };
            }
            // The original seven-lesson and changeover links remain comparison controls.
            if (daySchedule && !conductDay && experiment !== 'changeover') {
                const { conduct, records } = await this.loadDayActivities();
                this.prefectTrial = conduct;
                this.dayPaperTrail = records;
                daySchedule = records.extendDay(conduct.extendDay(daySchedule));
                if (this.returnDoor) {
                    daySchedule = beyondTheBell(daySchedule);
                }
            } else if (prefectPractice || conductDay) {
                const { PrefectTrial } = await import('./PrefectTrial.js?v=20261209');
                this.prefectTrial = await PrefectTrial.load();
                if (daySchedule) {
                    daySchedule = this.prefectTrial.extendDay(daySchedule);
                } else {
                    trialCheckpoint = this.prefectTrial.configurePractice(school);
                    Object.assign(levelDefinition, trialCheckpoint);
                }
            }
        } else {
            school = schoolFromLevel(levelDefinition);
        }
        this.definition = levelDefinition;
        if (school.soundscapes) {
            this.audio = new SchoolAudio(this.controlSettings);
        }
        this.world = new World(school, this.config, LEVELS_URL, work => this.runEngineWork(work));
        this.day = daySchedule ? new SchoolDay(daySchedule, this.world) : null;
        if (trialCheckpoint) {
            this.prefectTrial?.setEnabled(this.world, true);
            this.practiceDeparture = trialCheckpoint.departure;
        }
        this.session = this.day?.createSession() ?? new GameSession(levelDefinition);
        const { schedule, destinationRoomId } = this.session;
        this.destinationNumber = this.world.roomNumbers.get(destinationRoomId) ?? destinationRoomId;
        await Promise.all(this.world.initialAreaIds.map(id => this.world.loadArea(id)));

        this.scene = new THREE.Scene();
        const skyColor = levelDefinition.skyColor ?? this.config.backgroundColor;
        this.scene.background = new THREE.Color(skyColor);
        this.scene.fog = new THREE.Fog(skyColor, this.config.fogNear, this.config.fogFar);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });

        let inhabitants;
        const lighting = new LightingManager(this.scene, this.renderer);
        const experiment = params.get('experiment');
        if (this.returnDoor || (this.day && this.dayPaperTrail && experiment !== 'changeover')) {
            inhabitants = await this.createDayCast();
            lighting.morning = inhabitants.morning;
            await inhabitants.prepare();
        } else if (levelDefinition.id === SCHOOL_LEVEL_ID && this.day && experiment === 'changeover') {
            const { Changeover } = await import('./Changeover.js?v=morning-1');
            inhabitants = new Changeover(this.scene, this.world, this.audio);
            await inhabitants.prepare();
        } else if (levelDefinition.id === SCHOOL_LEVEL_ID && params.get('mode') === 'explore' &&
            params.get('experiment') === 'audition') {
            const { Audition } = await import('./Cast.js?v=morning-1');
            inhabitants = new Audition(this.scene, this.world);
            await inhabitants.prepare();
        } else if (school.areas.some(area => area.definition.inhabitants)) {
            inhabitants = new SchoolInhabitants(this.scene);
        }
        if (this.returnDoor) {
            this.returnDoor.unlocked = false;
            if (!this.day) {
                this.returnDoor.enabled = () => this.player?.position.x > 100 || this.returnDoor.unlocked;
                this.returnDoor.onCross = () => { this.returnDoor.unlocked = true; };
            }
            this.world.railway = new SchoolRailway(this.audio);
            this.returnDoor.railway = this.world.railway;
            this.world.machines = new Machinery(this.world, this.audio, this.returnDoor.gallery);
        }
        if (this.returnDoor && (!this.day || this.day.continuous)) {
            this.story = this.world.story = new Casebook();
            this.returnDoor.story = this.story;
        }
        this.world.attach(this.scene, lighting, inhabitants);
        for (const id of this.world.initialAreaIds) {
            this.world.activateArea(id);
        }

        this.ui.configure({
            title: levelDefinition.name,
            message: levelDefinition.instructions ?? (schedule
                ? `${schedule.className} starts at ${schedule.startTime} in ${schedule.destinationLabel ?? `Room ${this.destinationNumber}`}.`
                : `${HALLWAY_OBJECTIVE}.`),
            destinationNumber: this.destinationNumber,
            schedule: this.session.schedule,
            hasClock: this.session.hasClock,
            dayMode: Boolean(this.day),
            journey: params.has('lesson'),
            hasInteraction: school.areas.some(({ definition }) => Boolean(definition.doors?.length || definition.door || definition.classroom)),
            supportsViewToggle: levelDefinition.solidRendering
        });
        this.ui.renderControls(this.controlSettings);
        this.player = new Player(this.config, this.controlSettings);
        this.resizeRenderer();
        if (this.practiceDeparture) {
            this.world.resetDoors(this.practiceDeparture);
        }
        const direct = Number(params.get('lesson'));
        const practice = inhabitants?.eventId && params.get('mode') === 'practice' &&
            ['changeover', 'first-two-bells'].includes(experiment);
        if (practice || (this.day?.continuous && Number.isInteger(direct) && direct >= 2 && direct <= this.day.snapshot().lessons.length)) {
            this.day.select(practice ? 1 : direct - 1);
            const { areaId, position } = this.day.checkpoint;
            // A slow first frame can reach farther than the stationary footprint.
            const reach = this.config.playerRadius + this.config.moveSpeed * MAX_MOVEMENT_FRAME_MS / 1000;
            const areas = new Set([areaId, ...this.world.requiredAreasAt(position, reach)]);
            await Promise.all([...areas].map(id => this.world.streamArea(id)));
            this.resetDayLeg();
        } else {
            this.resetRun();
        }
        this.ui.mountCanvas(this.renderer.domElement);

        this.ui.bindActions({
            start: () => this.start(),
            restartDay: () => this.restartDay(),
            toggleView: () => this.toggleView(),
            setOptionsOpen: open => this.setOptionsOpen(open),
            applyControls: settings => this.applyControlSettings(settings)
        });
        document.addEventListener('keydown', event => this.onKeyDown(event));
        document.addEventListener('keyup', event => {
            this.player.releaseAction(getKeyboardAction(event.code, this.controlSettings.keyboardLayout));
        });
        document.addEventListener('mousemove', event => {
            if (this.isPlaying()) {
                this.player.onMouseMove(event);
            }
        });
        this.renderer.domElement.addEventListener('mousedown', event => {
            if (event.button === 0 && this.controlSettings.clickToJump && this.isPlaying()) {
                this.player.pressAction('jump');
            }
        });
        document.addEventListener('pointerlockchange', () => this.syncPlayState());
        document.addEventListener('visibilitychange', () => this.syncPlayState());
        document.addEventListener('pointerlockerror', () => this.onPointerLockError());
        window.addEventListener('blur', () => this.syncPlayState());
        window.addEventListener('focus', () => this.syncPlayState());
        window.addEventListener('resize', () => {
            this.resizeRenderer();
            this.render();
        });

        // A history restore can bypass all HTTP validation of the document.
        window.addEventListener('pageshow', event => {
            if (event.persisted && !window.location.search) {
                window.location.reload();
            }
        });
        window.addEventListener('pagehide', event => {
            if (!event.persisted) {
                this.dispose();
            }
        });
        this.ui.setEnabled(true);
        this.animate();
    }

    dispose() {
        this.audio?.dispose();
        this.world?.dispose();
        this.selfSighting?.dispose();
        this.renderer?.dispose();
    }

    start() {
        if (this.dayCheckpointError || this.prefectTrial?.encounter) {
            return;
        }
        if (this.blockedArea) {
            const state = this.world.passageState(this.blockedArea);
            if (state === 'failed') {
                this.world.retryPassage(this.blockedArea);
                this.updateInterface();
            }
            if (state !== 'ready') {
                return;
            }
            if (this.pendingDayCheckpoint) {
                this.prepareDayCheckpoint();
                if (this.pendingDayCheckpoint || this.dayCheckpointError) {
                    return;
                }
            } else {
                this.blockedArea = null;
            }
        }
        if (this.session.isFinished) {
            if (!this.day) {
                this.restart();
            } else if (this.session.phase === 'late') {
                this.day.retry();
                this.resetDayLeg();
            } else if (this.day.advance()) {
                this.resetDayLeg();
            } else {
                this.restartDay();
                return;
            }
            if (this.pendingDayCheckpoint || this.dayCheckpointError) {
                return;
            }
        }
        this.audio?.unlock();
        this.session.start();
        this.pointerLockFailed = false;
        this.updateInterface();

        try {
            const request = this.renderer.domElement.requestPointerLock();
            request?.catch(() => this.onPointerLockError());
        } catch {
            this.onPointerLockError();
        }
    }

    hasPlayAccess() {
        return !this.reading && !this.blockedArea && !this.prefectTrial?.encounter && !this.ui.optionsOpen && !document.hidden && document.hasFocus() &&
            document.pointerLockElement === this.renderer.domElement;
    }

    isPlaying() {
        return this.session.isRunning && this.hasPlayAccess();
    }

    syncPlayState(now = performance.now()) {
        const allowed = this.hasPlayAccess();
        const finished = this.session.setPlayAccess(allowed, now);
        if (document.hidden || !document.hasFocus()) {
            this.audio?.stopAll();
        } else if (!allowed) {
            this.audio?.stopWorld();
        }
        this.lastMovementAt = now;
        if (finished) {
            this.presentResult(now);
        } else {
            this.player.clearInput();
            this.updateInterface(now);
        }
    }

    onPointerLockError() {
        this.pointerLockFailed = true;
        this.updateInterface();
    }

    restart() {
        this.world.reset();
        if (this.practiceDeparture) {
            this.world.resetDoors(this.practiceDeparture);
        }
        this.resetRun();
    }

    restartDay() {
        if (this.day) {
            this.story?.restart();
            this.day.restart();
            this.resetDayLeg();
            this.ui.setEnabled(true);
        }
    }

    resetDayLeg(continuing = false) {
        this.continuing = continuing;
        if (this.returnDoor) {
            this.returnDoor.unlocked = this.day.lessonId === 'anatomy';
        }
        this.world.railway?.reset(this.day.lessonId);
        this.pendingDayCheckpoint = this.day.checkpoint;
        this.dayCheckpointError = null;
        if (this.prefectTrial) {
            const conduct = this.prefectTrial.isLesson(this.day.lessonId);
            this.prefectTrial.setEnabled(this.world, conduct);
            if (conduct && this.session.phase === 'late') {
                this.pendingDayCheckpoint = {
                    ...this.pendingDayCheckpoint, lookAt: this.prefectTrial.definition.retryLookAt
                };
            }
        }
        if (this.dayPaperTrail) {
            const active = this.dayPaperTrail.isLesson(this.day.lessonId);
            this.dayPaperTrail.setEnabled(this.world, active);
            this.paperTrail = active ? this.dayPaperTrail : null;
        }
        this.session = this.day.createSession();
        this.destinationNumber = this.world.roomNumbers.get(this.session.destinationRoomId);
        this.ui.renderSchedule(this.session.schedule, this.destinationNumber);
        if (this.pendingDayCheckpoint) {
            this.prepareDayCheckpoint();
        } else {
            this.restart();
        }
    }

    prepareDayCheckpoint() {
        const checkpoint = this.pendingDayCheckpoint;
        const { position, lookAt, areaId, roomId } = checkpoint;
        const { playerRadius, playerHeight } = this.config;
        const required = [areaId, ...this.world.requiredAreasAt(position, playerRadius)];
        this.blockedArea = required.find(id => !this.world.active.has(id)) ?? null;
        if (this.blockedArea) {
            this.world.streamArea(this.blockedArea);
            this.syncPlayState();
            if (!this.continuing && document.pointerLockElement === this.renderer.domElement) {
                document.exitPointerLock();
            }
            return;
        }
        this.world.resetDoors(checkpoint);
        this.pendingDayCheckpoint = null;
        // Check permanent geometry. A pupil on the previous run's path will move
        // back to the start of the procession in resetRun.
        const floorY = this.world.getVerticalCollision(position, position.y, playerRadius, playerHeight);
        const supportedPosition = { ...position, y: floorY };
        if (floorY === null || this.world.getEnteredRoomId(supportedPosition) !== roomId ||
            this.world.isBlocked(supportedPosition, playerRadius, playerHeight, false)) {
            this.dayCheckpointError = 'The departure checkpoint is inaccessible.';
            console.error(this.dayCheckpointError, checkpoint);
            this.updateInterface();
            return;
        }
        this.resetRun(position, lookAt);
        if (this.continuing) {
            this.continuing = false;
            this.session.start();
            this.syncPlayState();
            if (this.day.lessonId !== 'latin') {
                this.audio?.cue('bell');
            }
        }
    }

    resetRun(position = this.definition.playerStart, lookAt = this.definition.playerLookAt) {
        this.blockedArea = null;
        this.audio?.stopAll();
        this.bellRang = false;
        this.story?.begin(this.day?.lessonId ?? 'explore');
        this.world.railway?.reset(this.day?.lessonId ?? 'explore');
        this.world.machines?.reset(this.day?.lessonId);
        this.world.inhabitants?.reset(this.world.debugView, this.day?.lessonId);
        this.world.resetLocalSpace();
        this.player.resetPosition(position, lookAt, this.world);
        this.session.reset();
        this.prefectTrial?.reset();
        this.paperTrail?.reset();
        this.selfSighting?.resetMotion();
        this.pointerLockFailed = false;
        this.syncPlayState();
        this.render();
    }

    read(page, actor, notebook = false) {
        const now = performance.now();
        if (this.session.checkDeadline(now)) {
            this.presentResult(now);
            return;
        }
        this.reading = true;
        this.syncPlayState(now);
        if (actor) {
            const p = this.player.position, a = actor.root;
            if (actor.bones) {
                actor.bones.ArmR.rotation.x = -.44;
                actor.bones.ElbowR.rotation.x = -.8;
                actor.bones.Head.rotation.set(.045,0,0);
            }
            a.rotation.y = Math.atan2(p.x - a.position.x, p.z - a.position.z);
            this.render();
        }
        this.ui.exchange(page, () => {
            this.reading = false;
            if (actor) {
                actor.release = .56;
            }
            this.start();
        }, notebook);
        document.exitPointerLock();
    }

    onKeyDown(event) {
        if (this.reading) {
            return;
        }
        const action = event.code === 'Enter' && this.session.attendance ? 'skip' :
            getKeyboardAction(event.code, this.controlSettings.keyboardLayout);
        if (!action || this.prefectTrial?.encounter || !document.hasFocus()) {
            return;
        }
        const isPlaying = this.isPlaying();
        if (isPlaying) {
            event.preventDefault();
        }
        if (event.repeat) {
            return;
        }
        if (this.ui.optionsOpen) {
            if (action === 'pause') {
                this.setOptionsOpen(false);
            }
            return;
        }

        if (action === 'timetable' && this.day && isPlaying) {
            if (this.story) {
                this.read(() => this.story.notebook(this.day), null, true);
            } else {
                this.ui.toggleTimetable();
            }
            return;
        }
        if (this.session.attendance && !this.session.isFinished && (action === 'skip' || action === 'restart')) {
            if (isPlaying && action === 'skip') {
                this.dismiss();
            }
            return;
        }
        if (action === 'restart') {
            if (this.day && ['running', 'paused', 'late'].includes(this.session.phase)) {
                this.day.retry();
                // Keep pointer lock while a live retry streams its departure.
                // The clock resumes only once the checkpoint is supported.
                const resume = isPlaying && this.day.continuous && Boolean(this.day.checkpoint);
                this.resetDayLeg(resume);
                if (!resume && isPlaying && !this.pendingDayCheckpoint && !this.dayCheckpointError) {
                    this.session.start();
                    this.syncPlayState();
                }
            } else if (!this.day && this.session.phase !== 'ready') {
                this.restart();
            }
            return;
        }
        if (action === 'toggleView') {
            this.toggleView();
            return;
        }
        if (!isPlaying) {
            return;
        }

        if (action === 'pause') {
            document.exitPointerLock();
            return;
        }
        if (action === 'interact') {
            const now = performance.now();
            if (this.session.checkDeadline(now)) {
                this.presentResult(now);
                return;
            }
            const entry = this.session.attendance;
            if (entry && !entry.dismissed && this.world.inhabitants?.canSit?.(this.player.position)) {
                if (entry.seated === null) {
                    entry.place = this.world.inhabitants.lesson.place;
                    entry.seated = 0;
                    entry.approach = this.player.position.clone();
                    this.player.clearInput();
                    this.audio?.play(entry.place.stand ? 'paper' : 'chair', { gain: .31 });
                }
                return;
            }
            const rail = this.world.railway?.near(this.player.position);
            if (rail) {
                rail.run(this);
                this.updateObjective(now);
                return;
            }
            const subject = this.story?.near(this);
            if (subject) {
                if (subject.take) {
                    this.world.machines.say(subject.take(), 'stamp', this.player.position);
                    this.updateObjective(now);
                } else {
                    this.read(() => this.story.exchange(subject.role, this), subject.actor);
                }
                return;
            }
            if (this.world.machines?.operate(this.player.position)) {
                this.updateObjective();
                return;
            }
            if ((!this.story || this.paperTrail?.completedSteps === 0) && this.paperTrail?.interact(this.player.position, this.world.getEnteredRoomId(this.player.position), now)) {
                if (this.story) {
                    this.story.flags.informed = true;
                    this.story.bag.Slip = 'Correction Slip · Latin';
                    this.story.note('Correction Slip', 'Ask the Gatehouse porter for a stamped copy of the Latin register.');
                }
                this.audio?.cue(this.paperTrail.canAttend ? 'stamp' : 'paper');
                this.updateObjective(now);
                return;
            }
            if (this.prefectTrial?.takePass(this.player.position, this.session, now)) {
                this.audio?.cue('pass');
                this.updateObjective(now);
                return;
            }
            if (this.world.openDoor(this.player.position, door => this.audio?.door(door, this.player))) {
                this.updateObjective();
                return;
            }
            if (this.world.canConfirmArrival(this.player.position) && this.session.confirmLegacyArrival(now)) {
                this.presentResult(now);
            }
            return;
        }

        if (this.day?.lessonId === 'geography' && this.session.attendance?.seated != null &&
            MOVEMENT_ACTIONS.includes(action)) {
            this.session.attendance.walking = true;
            this.player.seatDrop = 0;
        }
        this.player.pressAction(action);
    }

    dismiss() {
        const entry = this.session.attendance;
        if (entry.dismissed) {
            return;
        }
        if (this.day.final) {
            this.session.dismiss();
            this.presentResult(performance.now());
        } else if (this.day.lessonId === 'thermodynamics') {
            this.returnDoor.unlocked = true;
            this.world.streamArea('gatehouse');
            entry.dismissed = true;
            entry.progress = 1;
            entry.schoolMs = SchoolClock.parseTime(this.day.current.endTime);
            this.player.seatDrop = 0;
            this.player.clearInput();
            this.audio?.cue('bell');
        } else {
            this.day.advance();
            this.resetDayLeg(true);
        }
    }

    presentResult(now) {
        if (this.session.attendance && !this.session.isFinished) {
            const entry = this.session.attendance;
            entry.mark = this.day.register(entry);
            if (this.day.lessonId === 'geography') {
                this.world.railway.state.admitted = true;
            }
            this.story?.attendance(this.day.lessonId, this.session.getSchoolTime(now), this.day.current.endTime);
            this.world.inhabitants?.prepareDeparture?.(this.day.lessonId);
            entry.place = this.world.inhabitants?.lesson?.place ?? {};
            this.audio?.stopWorld();
            this.audio?.play('paper', { gain: .19 });
            this.updateInterface(now);
            return;
        }
        if (this.session.phase === 'arrived') {
            this.world.inhabitants?.prepareDeparture?.(this.day?.lessonId);
        }
        this.audio?.stopWorld();
        if (!this.session.attendance && !this.bellRang) {
            this.audio?.cue(this.session.phase === 'late' ? 'bell' : 'arrival');
        }
        this.blockedArea = null;
        this.player.clearInput();
        this.updateInterface(now);
        if (document.pointerLockElement === this.renderer.domElement) {
            document.exitPointerLock();
        }
    }

    updateInterface(now = performance.now()) {
        const running = this.session.isRunning;
        this.passageState = this.blockedArea ? this.world.passageState(this.blockedArea) : null;
        this.ui.renderSession(this.session.snapshot(now), this.pointerLockFailed, this.passageState,
            this.day?.snapshot(this.session.phase), this.prefectTrial?.encounter);
        if (this.dayCheckpointError) {
            this.ui.showLoadError(this.dayCheckpointError);
        }
        this.ui.renderView(this.world.debugView, running);
        if (this.prefectTrial) {
            const status = this.prefectTrial.status(now);
            this.ui.renderPrefect(status, !this.ui.optionsOpen && (running || Boolean(status?.message)));
        }
        if (running) {
            this.updateObjective();
        }
    }

    setOptionsOpen(open) {
        this.ui.optionsOpen = open;
        this.syncPlayState();
        this.ui.focusMenu();
    }

    applyControlSettings(settings) {
        this.controlSettings = settings;
        this.player.controlSettings = settings;
        this.audio?.setSettings(settings);
        this.player.clearInput();
        this.ui.renderControls(settings);
        this.ui.renderControlsStatus(saveControlSettings(settings));
    }

    toggleView() {
        if (this.world.toggleDebugView()) {
            this.ui.renderView(this.world.debugView, this.isPlaying());
            this.render();
        }
    }

    updateObjective(now = performance.now()) {
        const { position } = this.player;
        const { classroom } = this.definition;
        const { destinationRoomId } = this.session;
        let instruction = '';
        if (this.prefectTrial?.canTakePass(position)) {
            instruction = 'Press E to collect the Hall Pass';
        } else if (this.prefectTrial?.enabled &&
            this.world.nearbyDoor(position)?.door.definition === this.prefectTrial.gate) {
            instruction = 'Press E to lift the North Link latch';
        } else if (this.world.canOpenDoor(position)) {
            instruction = 'Press E to open the door';
        } else if (classroom && !destinationRoomId && this.world.canConfirmArrival(position)) {
            instruction = 'Press E to enter the classroom';
        }
        if (this.story && this.paperTrail) {
            if (!this.story.bag.Slip && !this.story.flags.filed &&
                this.paperTrail.canInteract(position, this.world.getEnteredRoomId(position))) {
                instruction = 'Press E — Take Correction Slip';
            }
        } else if (this.paperTrail) {
            instruction = this.paperTrail.objective(position, this.world.getEnteredRoomId(position), instruction, now);
        }
        const entry = this.session.attendance;
        const cast = this.world.inhabitants;
        const machines = this.world.machines;
        const control = machines?.near(position);
        if (control) {
            instruction = 'E · ' + control.label();
        }
        if (entry) {
            if (entry.dismissed) {
                instruction = position.x > 100 ? 'Dismissed · Leave by the oak arch behind the boiler class' : '';
            } else {
                const act = entry.place.stand ? 'Take your place' : 'Sit down';
                const hint = cast?.canSit?.(position) ? 'E · ' + act : 'Find the brass place card';
                instruction = (entry.seated === null ? hint + '   ·   ' : '') + 'Enter · Skip lesson';
            }
        }
        const subject = this.story?.near(this);
        if (subject && (!entry || !cast?.canSit?.(position))) {
            instruction = 'E · ' + subject.prompt;
        }
        const rail = this.world.railway;
        const railwayControl = rail?.near(position);
        if (railwayControl) {
            instruction = 'E · ' + railwayControl.label;
        }
        this.ui.task(entry ? '' : this.story?.objective() ?? '');
        this.ui.caption(entry && !entry.dismissed && entry.age < 5 ? cast?.lesson?.line(entry) ?? '' :
            rail?.state.caption || machines?.caption || '');
        this.ui.renderObjective(instruction || cast?.notice || '');
        if (this.prefectTrial) {
            this.ui.renderPrefect(this.prefectTrial.status(now), true);
        }
    }

    resizeRenderer() {
        const { innerWidth: width, innerHeight: height } = window;
        this.player.resizeCamera(width, height);
        this.renderer.setSize(width, height);
    }

    render() {
        this.runEngineWork(() => {
            this.prefectTrial?.updateVisuals(this.world);
            this.paperTrail?.updateVisuals(this.world);
            if (!this.world.renderPortals(this.renderer, this.player.camera, this.drawSelf)) {
                this.renderer.render(this.scene, this.player.camera);
            }
        });
    }

    runEngineWork(work) {
        if (!this.session.hasClock || !this.isPlaying()) {
            return work();
        }
        const startedAt = performance.now();
        try {
            return work();
        } finally {
            // Drop the same interval from the next movement step and the class clock.
            this.lastMovementAt += this.session.creditEngineStall(performance.now() - startedAt);
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const now = performance.now();
        // A driver stall can finish after render() returns. Discount only
        // the unaccounted part while focused, never a real deadline or blur.
        let elapsed = now - this.lastMovementAt;
        if (this.day?.continuous && this.isPlaying() && elapsed > MAX_MOVEMENT_FRAME_MS) {
            elapsed -= this.session.creditEngineStall(elapsed);
        }
        const deltaTime = Math.min(elapsed, MAX_MOVEMENT_FRAME_MS) / 1000;
        this.lastMovementAt = now;
        if (!this.isPlaying()) {
            if (this.pendingDayCheckpoint && this.world.passageState(this.blockedArea) === 'ready') {
                this.prepareDayCheckpoint();
                return;
            }
            if (this.blockedArea && this.passageState !== this.world.passageState(this.blockedArea)) {
                this.updateInterface(now);
            }
            return;
        }
        // Timeout takes precedence over moving into a room on this frame.
        if (this.session.checkDeadline(now)) {
            this.presentResult(now);
            return;
        }
        const reach = this.config.moveSpeed * deltaTime + this.config.playerRadius;
        this.blockedArea = this.world.updateResidency(this.player.position, now, reach);
        if (this.blockedArea) {
            this.syncPlayState(now);
            document.exitPointerLock();
            return;
        }
        const self = this.world.shortWay && this.selfSighting;
        const before = this.prefectTrial?.enabled || self ? this.player.position.clone() : null;
        const footfall = this.audio?.audible ? {
            x: this.player.position.x, y: this.player.position.y, z: this.player.position.z,
            grounded: this.player.isGrounded
        } : null;
        const entry = this.session.attendance;
        if (entry) {
            if (this.world.inhabitants?.lesson) {
                entry.place = this.world.inhabitants.lesson.place;
            }
            const duration = this.day.lessonId === 'geography' ? 27 :
                this.day.lessonId === 'botany' ? 9 : entry.mark.count > 1 ? 2.5 : 5;
            this.session.advanceClass(deltaTime, duration, this.day.current.endTime);
            if (this.world.railway) {
                this.world.railway.state.progress = entry.progress;
            }
            if (entry.dismissed) {
                if (this.player.position.x < 0) {
                    this.day.advance();
                    this.resetDayLeg(true);
                    return;
                }
            } else if (entry.progress === 1) {
                this.dismiss();
                return;
            }
        }
        if (!entry || entry.seated === null || entry.walking || entry.dismissed) {
            this.player.update(deltaTime, this.world);
        } else {
            this.world.machines?.step(deltaTime, this.player);
            const beforeX = this.player.position.x;
            this.player.transportX = this.player.transportZ = 0;
            this.world.railway?.step(deltaTime, this.player);
            if (this.day.lessonId === 'geography') {
                const dx = this.player.position.x - beforeX;
                entry.approach.x += dx;
                entry.place.x += dx;
            }
            const ease = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 1 :
                Math.min(1, entry.seated * 1.9);
            const settle = ease * ease * (3 - 2 * ease);
            if (!entry.place.stand && entry.approach && this.player.isGrounded) {
                // Align with the desk, retaining the player's own look direction.
                const target = entry.approach.clone().lerp(entry.place, settle);
                if (!this.world.isBlocked(target, this.config.playerRadius, this.config.playerHeight) &&
                    this.world.getVerticalCollision(target, target.y, this.config.playerRadius, this.config.playerHeight) !== null) {
                    this.player.position.copy(target);
                }
            }
            this.player.seatDrop = entry.place.stand ? 0 : (this.day.lessonId === 'geography' ? .175 : .46) * settle;
            this.player.updateKeyboardLook(deltaTime);
            this.player.updateCameraPosition();
        }
        const elapsedMs = this.session.elapsedMs(now);
        this.audio?.walk(footfall, this.player, this.world, deltaTime, this.session.hasClock ? elapsedMs : now);
        this.world.inhabitants?.update(deltaTime, this.world.debugView, this.player, elapsedMs);
        this.world.inhabitants?.teach?.(deltaTime, this.player, this.session, this.day, now);
        this.world.machines?.render(this.player);
        if (this.day?.continuous && !entry && !this.bellRang && !this.session.snapshot(now).remainingMs) {
            this.audio?.cue('bell');
            this.bellRang = true;
        }
        self?.updateMotion(this.player, before, deltaTime);
        if (before && this.prefectTrial?.cross(before, this.player.position, this.session)) {
            this.syncPlayState(now);
            document.exitPointerLock();
            this.audio?.cue('inspection');
            this.ui.showPrefectDialogue(this.prefectTrial.hasPass, () => {
                const retreat = this.prefectTrial.respond(performance.now());
                this.audio?.cue(retreat ? 'refused' : 'allowed');
                if (retreat) {
                    this.player.resetPosition(retreat.position, retreat.lookAt, this.world);
                }
                // Resume through the ordinary pointer-lock path. The clock waits
                // for actual play access, including if the browser denies capture.
                this.syncPlayState();
                this.render();
                this.start();
            });
            this.render();
            return;
        }
        const roomId = this.world.getEnteredRoomId(this.player.position);
        if (this.story && this.day?.lessonId === 'latin' && this.player.position.z > 55) {
            this.story.passage(this.session.getSchoolTime(now), this.world.inhabitants.trace.includes('east-range:cross'));
        }
        const permitted = this.story ? this.story.permits(this.day?.lessonId, this.world.machines.state) :
            this.paperTrail?.canAttend;
        if (this.session.enterRoom(roomId, now, permitted)) {
            this.presentResult(now);
        } else {
            this.ui.renderTiming(this.session.snapshot(now));
            this.updateObjective(now);
        }
        this.render();
    }
}
