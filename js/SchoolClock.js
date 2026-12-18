const SCHOOL_MINUTE_MS = 60000;
const DEFAULT_SCHOOL_TIME_SCALE = 60;
const MAX_MOVEMENT_FRAME_MS = 250;
const STALL_CHARGE_MS = 50;
const STALL_CREDIT_PER_RUN_MS = 1000;

class SchoolClock {
    #stallCreditRemainingMs;

    constructor({ startTime, timeScale = DEFAULT_SCHOOL_TIME_SCALE, graceMs = 0 }, deadline) {
        this.startMs = SchoolClock.parseTime(startTime);
        this.deadlineMs = SchoolClock.parseTime(deadline);
        if (this.startMs > this.deadlineMs || !Number.isFinite(timeScale) || timeScale <= 0) {
            throw new Error('School clock requires a start time at or before the deadline and a positive time scale');
        }
        this.timeScale = timeScale;
        this.graceMs = graceMs;
        this.durationMs = (this.deadlineMs - this.startMs) / timeScale;
        this.reset();
    }

    static parseTime(time) {
        const parts = typeof time === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
        if (!parts) {
            throw new Error(`Invalid school time ${time}; expected HH:MM`);
        }
        return (Number(parts[1]) * 60 + Number(parts[2])) * SCHOOL_MINUTE_MS;
    }

    reset() {
        this.elapsedMs = 0;
        this.runningSince = null;
        this.#stallCreditRemainingMs = this.graceMs ? Infinity : STALL_CREDIT_PER_RUN_MS;
    }

    get isRunning() {
        return this.runningSince !== null;
    }

    setRunning(running, now) {
        if (running === this.isRunning) {
            return;
        }
        this.elapsedMs = this.getElapsedMs(now);
        this.runningSince = running ? now : null;
    }

    creditEngineStall(durationMs) {
        if (!this.isRunning || durationMs <= MAX_MOVEMENT_FRAME_MS) {
            return 0;
        }
        // Preserve the historical cap for the original standalone challenges.
        const creditMs = Math.min(durationMs - STALL_CHARGE_MS, this.#stallCreditRemainingMs);
        this.#stallCreditRemainingMs -= creditMs;
        this.runningSince += creditMs;
        return creditMs;
    }

    getElapsedMs(now) {
        return this.elapsedMs + (this.isRunning ? now - this.runningSince : 0);
    }

    getRemainingMs(now) {
        return Math.max(0, this.durationMs - this.getElapsedMs(now));
    }

    hasReachedDeadline(now) {
        return this.getElapsedMs(now) >= this.durationMs;
    }

    formatTime(now) {
        const schoolMs = !this.graceMs && this.hasReachedDeadline(now)
            ? this.deadlineMs
            : this.startMs + this.getElapsedMs(now) * this.timeScale;
        return SchoolClock.formatMs(schoolMs);
    }

    static formatMs(schoolMs) {
        const minutes = Math.floor(schoolMs / SCHOOL_MINUTE_MS);
        const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
        return `${hours}:${String(minutes % 60).padStart(2, '0')}`;
    }
}
