const DEPARTURE = {
    areaId: 'east-range', doorId: 'EC-F-02', swing: 1,
    position: { x: 28.15, y: 2.9, z: 16 },
    lookAt: { x: 30.16, y: 4.5, z: 17.1 }
};
const DESTINATION = {
    className: 'Records & Corrections', roomId: 'catalogue-room',
    destinationLabel: 'L-002 · Catalogue Room', startTime: '21:15'
};
const SLIP = {
    name: 'Correction Slip', x: 30.155, y: 4.38, z: 17.16, rotationY: -90,
    width: .55, height: .69, style: 'document',
    lines: ['CORRECTION', 'SLIP', 'COUNTERSIGN AT L-001']
};
const STATIONS = [
    {
        areaId: 'east-range', roomId: 'EC-F-02', point: SLIP, radius: 1.35, sign: SLIP,
        objective: 'Approach the Correction Slip beside the door',
        prompt: 'Press E — Take Correction Slip',
        confirmation: 'Correction Slip taken.'
    },
    {
        areaId: 'library-gallery', roomId: 'book-office', point: { x: 44.5, z: 44.4 }, radius: 1.5,
        sign: { x: 44.5, y: 1.65, z: 43.19, rotationY: 0, lines: ['COUNTERSIGNATURES', 'Correction slips only'] },
        objective: 'Have the Correction Slip countersigned at L-001 · Book Office',
        prompt: 'Press E — Countersign Correction Slip',
        confirmation: 'Correction Slip countersigned.'
    }
];

export class PaperTrail {
    constructor() {
        this.reset();
    }

    configurePractice(school) {
        school.initialAreaId = DEPARTURE.areaId;
        school.initialActiveAreaIds = school.areas
            .filter(area => area.required.some(region => withinRegion(DEPARTURE.position, region)))
            .map(area => area.id);
        for (const { areaId, sign } of STATIONS) {
            const { definition } = school.areas.find(area => area.id === areaId);
            definition.signs = [...definition.signs, { width: 1.25, height: .4, style: 'oak', ...sign }];
        }
        return {
            name: 'Paper Trail Practice',
            instructions: 'Collect a Correction Slip in C-104 · History Studies, have it countersigned at L-001 · Book Office, then enter L-002 · Catalogue Room.',
            playerStart: DEPARTURE.position,
            playerLookAt: DEPARTURE.lookAt,
            departure: DEPARTURE,
            schedule: DESTINATION,
            clock: { startTime: '19:45', timeScale: 60 }
        };
    }

    reset() {
        this.completedSteps = 0;
        this.confirmationUntil = 0;
    }

    get canAttend() {
        return this.completedSteps === STATIONS.length;
    }

    canInteract(position, roomId) {
        const station = STATIONS[this.completedSteps];
        return Boolean(station) && station.roomId === roomId &&
            Math.hypot(position.x - station.point.x, position.z - station.point.z) <= station.radius;
    }

    interact(position, roomId, now = 0) {
        if (!this.canInteract(position, roomId)) {
            return false;
        }
        this.confirmationUntil = now + 3500;
        this.completedSteps++;
        return true;
    }

    updateVisuals(world) {
        const slip = world.active.get(DEPARTURE.areaId)?.objects.find(object => object.name === SLIP.name);
        if (slip) {
            slip.visible = this.completedSteps === 0;
        }
    }

    objective(position, roomId, doorPrompt, now = 0) {
        const station = STATIONS[this.completedSteps];
        if (this.canInteract(position, roomId)) {
            return station.prompt;
        }
        const next = station?.objective ?? 'Enter L-002 · Catalogue Room with the countersigned slip';
        if (station && roomId === DESTINATION.roomId) {
            return `Paperwork incomplete. ${next}`;
        }
        if (now < this.confirmationUntil) {
            return `${STATIONS[this.completedSteps - 1].confirmation} ${next}.`;
        }
        return doorPrompt ? `${doorPrompt} · ${next}` : next;
    }
}
