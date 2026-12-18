class GameSession {
    #phase = 'ready';
    #arrivedRoomId = null;
    #arrivalMarginMs = null;
    #schoolClock;

    constructor({ schedule, clock, destinationRoomId }) {
        this.schedule = schedule;
        this.attendance = null;
        this.destinationRoomId = schedule?.roomId ?? destinationRoomId ?? null;
        this.#schoolClock = clock ? new SchoolClock(clock, schedule?.startTime) : null;
    }

    get phase() {
        return this.#phase;
    }

    get isRunning() {
        return this.#phase === 'running';
    }

    get isFinished() {
        return this.#phase === 'arrived' || this.#phase === 'late';
    }

    get hasClock() {
        return this.#schoolClock !== null;
    }

    start() {
        if (this.#phase === 'ready') {
            this.#phase = 'paused';
        }
    }

    reset() {
        if (this.#phase !== 'ready') {
            this.#phase = 'paused';
        }
        this.#arrivedRoomId = null;
        this.#arrivalMarginMs = null;
        this.attendance = null;
        this.#schoolClock?.reset();
    }

    setPlayAccess(allowed, now) {
        if (this.#phase === 'ready' || this.isFinished) {
            return false;
        }
        // A lock or focus loss at the deadline still counts as a timeout.
        if (!allowed && this.checkDeadline(now)) {
            return true;
        }
        this.#phase = allowed ? 'running' : 'paused';
        this.#schoolClock?.setRunning(allowed && !this.attendance, now);
        return this.checkDeadline(now);
    }

    checkDeadline(now) {
        if (!this.isRunning || this.attendance || !this.#schoolClock ||
            this.elapsedMs(now) < this.#schoolClock.durationMs + this.#schoolClock.graceMs) {
            return false;
        }
        this.#finish('late', null, now);
        return true;
    }

    creditEngineStall(durationMs) {
        return this.#schoolClock?.creditEngineStall(durationMs) ?? 0;
    }

    enterRoom(roomId, now, canAttend = true) {
        if (this.checkDeadline(now)) {
            return true;
        }
        if (this.attendance || !this.isRunning || !canAttend || roomId === null || roomId !== this.destinationRoomId) {
            return false;
        }
        this.#finish('arrived', roomId, now);
        if (this.#schoolClock?.graceMs) {
            this.attendance = {
                roomId, margin: this.#arrivalMarginMs, travel: this.elapsedMs(now),
                age: 0, seated: null, progress: 0
            };
            this.#phase = 'running';
        }
        return true;
    }

    advanceClass(seconds, duration, endTime) {
        const entry = this.attendance;
        if (!entry || !this.isRunning) {
            return;
        }
        entry.age += seconds;
        if (entry.seated !== null) {
            entry.seated += seconds;
            entry.progress = Math.min(1, entry.seated / duration);
            const clock = this.#schoolClock;
            const from = clock.startMs + entry.travel * clock.timeScale;
            entry.schoolMs = from + (SchoolClock.parseTime(endTime) - from) * entry.progress;
        }
    }

    dismiss() {
        if (this.attendance) {
            this.#phase = 'arrived';
        }
    }

    confirmLegacyArrival(now) {
        if (this.checkDeadline(now)) {
            return true;
        }
        if (!this.isRunning) {
            return false;
        }
        this.#finish('arrived', null, now);
        return true;
    }

    #finish(phase, roomId, now) {
        this.#phase = phase;
        this.#arrivedRoomId = roomId;
        if (this.#schoolClock) {
            this.#arrivalMarginMs = this.#schoolClock.durationMs - this.#schoolClock.getElapsedMs(now);
        }
        this.#schoolClock?.setRunning(false, now);
    }

    getSchoolTime(now) {
        return this.attendance?.schoolMs ? SchoolClock.formatMs(this.attendance.schoolMs) :
            this.#schoolClock?.formatTime(now) ?? null;
    }

    elapsedMs(now) {
        return this.#schoolClock?.getElapsedMs(now) ?? 0;
    }

    snapshot(now) {
        return {
            ...(this.#schoolClock?.graceMs ? {
                graceLeft: this.#schoolClock.durationMs + this.#schoolClock.graceMs - this.elapsedMs(now),
                registered: Boolean(this.attendance)
            } : {}),
            phase: this.#phase,
            schedule: this.schedule,
            arrivedRoomId: this.#arrivedRoomId,
            schoolTime: this.getSchoolTime(now),
            remainingMs: this.#schoolClock?.getRemainingMs(now) ?? null,
            arrivalMarginMs: this.#arrivalMarginMs
        };
    }
}
