class SchoolDay {
    #index = 0;
    #lessons;

    constructor({ startTime, timeScale, lessons, graceMs }, world) {
        this.continuous = Boolean(graceMs);
        this.marks = [];
        this.retries = [];
        this.visits = new Map();
        if (!Array.isArray(lessons) || lessons.length < 2 || lessons.length > 15) {
            throw new Error('The school day requires two to fifteen lessons');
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
                (!room.openEntrance && !area.definition.doors?.some(door => door.roomId === roomId && !door.locked))) {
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
                    ...(lesson.landmark && { landmark: lesson.landmark }),
                    destinationLabel: lesson.destinationLabel ?? room.destinationLabel },
                clock: { startTime: entryTime, timeScale, graceMs }
            };
        });
    }

    checkDeparture(departure, room, areaId, area) {
        const { position, lookAt, doorId, swing } = departure ?? {};
        const door = area.definition.doors.find(item => areaObjectKey('door', item) === doorId);
        if (![position, lookAt].every(point => point && ['x', 'y', 'z'].every(axis => Number.isFinite(point[axis]))) ||
            (position.x === lookAt.x && position.z === lookAt.z) ||
            (!room.openEntrance && (door?.roomId !== room.id || door.locked)) || ![-1, 1].includes(swing)) {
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
        if (this.lessonId === 'anatomy') {
            return { position: { x: -14, y: 0, z: -14.36 }, lookAt: { x: -14, y: 1.6, z: -7 },
                roomId: null, areaId: 'gatehouse' };
        }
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

    get current() {
        return this.#lessons[this.#index];
    }

    get final() {
        return this.#index === this.#lessons.length - 1;
    }

    register(entry) {
        if (!this.marks[this.#index]) {
            const count = (this.visits.get(this.lessonId) ?? 0) + 1;
            this.visits.set(this.lessonId, count);
            this.marks[this.#index] = { travel: entry.travel, margin: entry.margin,
                retries: this.retries[this.#index] || 0, count };
        }
        return this.marks[this.#index];
    }

    retry() {
        this.retries[this.#index] = (this.retries[this.#index] || 0) + 1;
    }

    select(index) {
        if (!Number.isInteger(index) || !this.#lessons[index]) {
            throw new Error('Invalid lesson');
        }
        this.first = index;
        this.#index = index;
        this.marks.splice(index);
        this.retries.splice(index);
    }

    restart() {
        this.marks = [];
        this.retries = [];
        this.first = 0;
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
                schedule, roomNumber, mark: this.marks[index],
                status: index < this.first ? 'earlier' : this.marks[index] || index < this.#index || (index === this.#index && phase === 'arrived')
                    ? 'attended' : index === this.#index ? 'active' : 'upcoming'
            }))
        };
    }
}

// The six archived fixtures retain their own clock. The live timetable is
// composed once, after the two document trials have supplied their checkpoints.
const DAY_REGISTER = [
    { className: 'Mathematics', landmark: 'East Range', startTime: '08:35', endTime: '09:00' },
    { className: 'Latin', startTime: '09:21', endTime: '09:40' },
    { className: 'English Composition', landmark: 'Gatehouse', startTime: '10:00', endTime: '10:25' },
    { className: 'Cartography', landmark: 'Upper Schools', startTime: '11:05', endTime: '11:30' },
    { className: 'Applied Maintenance', landmark: 'Great Hall', startTime: '11:50', endTime: '12:15' },
    { className: 'Campanology', landmark: 'Bell Tower', startTime: '12:50', endTime: '13:15' },
    { className: 'Institutional Conduct', landmark: 'Court Schools', startTime: '13:50', endTime: '14:15' },
    { className: 'Records & Corrections', landmark: 'Catalogue Room', startTime: '15:20', endTime: '15:40' },
    { className: 'Personal Hygiene', landmark: 'Distribution', startTime: '15:56', endTime: '16:15' },
    { className: 'Hydrodynamics', landmark: 'Waterworks', startTime: '16:52', endTime: '17:10' },
    { className: 'Textile Management', landmark: 'Laundry', startTime: '17:50', endTime: '18:10' },
    { className: 'Thermodynamics', landmark: 'Boilers', startTime: '18:50', endTime: '19:10' },
    { className: 'Comparative Anatomy', landmark: 'Bench 4', startTime: '20:30', endTime: '20:50' },
    { className: 'Transport Geography', destinationLabel: 'Coach 2', startTime: '21:20', endTime: '21:40' },
    { className: 'Botany', destinationLabel: 'Greenhouse', startTime: '22:30', endTime: '22:50' }
];

function beyondTheBell(day) {
    const lessons = day.lessons.map(lesson => ({ ...lesson }));
    if (lessons.length !== 8 || lessons[7].roomId !== 'catalogue-room') {
        throw new Error('Missing Catalogue Room connection');
    }
    const depart = (doorId, x, y, z, dx, dz, swing) => ({
        doorId, position: { x, y, z }, lookAt: { x: x + dx, y: y + 1.6, z: z + dz }, swing
    });
    lessons[7].departure = depart('catalogue-room', 44.7, 0, 54.5, -2, 0, 1);
    for (const { id, className, number, departure } of SERVICE_CLASSES) {
        lessons.push({ id, roomId: id, className, destinationLabel: number + ' · ' + className,
            departure: departure && depart(id, ...departure) });
    }
    return { startTime: '08:15', timeScale: 20, graceMs: 10000,
        lessons: lessons.map((lesson, index) => ({
            ...lesson, ...DAY_REGISTER[index]
        })) };
}
