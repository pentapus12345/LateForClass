class SchoolDay {
    #index = 0;
    #lessons;

    constructor({ startTime, timeScale, lessons }, world) {
        if (!Array.isArray(lessons) || lessons.length < 2 || lessons.length > 8) {
            throw new Error('The school day requires two to eight lessons');
        }
        const ids = new Set();
        this.#lessons = lessons.map((lesson, index) => {
            const { id, className, roomId, startTime: bell, announcementRoom } = lesson;
            const areaId = world.rooms.get(roomId);
            const area = world.areas.get(areaId);
            const room = area?.definition.rooms?.find(item => item.id === roomId);
            const records = id === 'paper-trail' && roomId === 'catalogue-room' && room?.kind === 'reading';
            if (typeof id !== 'string' || !id.trim() || ids.has(id) ||
                typeof className !== 'string' || !className.trim() || (!records && room?.kind !== 'classroom') || !room.bounds ||
                !area.definition.doors?.some(door => door.roomId === roomId && !door.locked)) {
                throw new Error(`Invalid school-day lesson: ${id}`);
            }
            ids.add(id);
            const entryTime = index === 0 ? startTime : lessons[index - 1].endTime;
            const clock = new SchoolClock({ startTime: entryTime, timeScale }, bell);
            const hasNextLesson = index + 1 < lessons.length;
            if (clock.durationMs <= 0 ||
                (hasNextLesson && SchoolClock.parseTime(lesson.endTime) <= clock.deadlineMs)) {
                throw new Error(`Invalid school-day chronology: ${id}`);
            }
            const departure = hasNextLesson ? this.checkDeparture(lesson.departure, room, areaId, area) : null;
            return {
                id, endTime: lesson.endTime, roomNumber: world.roomNumbers.get(roomId), departure,
                schedule: { className, roomId, startTime: bell, announcementRoom,
                    destinationLabel: lesson.destinationLabel ?? room.destinationLabel },
                clock: { startTime: entryTime, timeScale }
            };
        });
    }

    checkDeparture(departure, room, areaId, area) {
        const { position, lookAt, doorId, swing } = departure ?? {};
        const door = area.definition.doors.find(item => areaObjectKey('door', item) === doorId);
        if (![position, lookAt].every(point => point && ['x', 'y', 'z'].every(axis => Number.isFinite(point[axis]))) ||
            (position.x === lookAt.x && position.z === lookAt.z) ||
            door?.roomId !== room.id || door.locked || ![-1, 1].includes(swing)) {
            throw new Error('Invalid school-day departure checkpoint');
        }
        const bounds = new Wall(room.bounds);
        if (position.x <= bounds.minX || position.x >= bounds.maxX ||
            position.z <= bounds.minZ || position.z >= bounds.maxZ ||
            position.y < bounds.minY || position.y >= bounds.maxY) {
            throw new Error('School-day checkpoint must be inside the preceding classroom');
        }
        return { position, lookAt, areaId, doorId, swing, roomId: room.id };
    }

    get checkpoint() {
        return this.#lessons[this.#index - 1]?.departure;
    }

    get lessonId() {
        return this.#lessons[this.#index].id;
    }

    createSession() {
        return new GameSession(this.#lessons[this.#index]);
    }

    advance() {
        if (this.#index + 1 === this.#lessons.length) {
            return false;
        }
        this.#index++;
        return true;
    }

    restart() {
        this.#index = 0;
    }

    snapshot(phase) {
        const lesson = this.#lessons[this.#index];
        const nextLesson = this.#lessons[this.#index + 1];
        return {
            phase: phase === 'arrived' ? (nextLesson ? 'attended' : 'complete') : phase,
            className: lesson.schedule.className,
            nextClassName: nextLesson?.schedule.className,
            endTime: lesson.endTime,
            lessons: this.#lessons.map(({ schedule, roomNumber }, index) => ({
                schedule, roomNumber,
                status: index < this.#index || (index === this.#index && phase === 'arrived')
                    ? 'attended' : index === this.#index ? 'active' : 'upcoming'
            }))
        };
    }
}
