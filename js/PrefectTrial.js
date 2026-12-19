const GATE_REARM_DISTANCE = 1;

export class PrefectTrial {
    static async load() {
        const response = await fetch(new URL('../assets/schools/prefect-trial.json', import.meta.url), {
            cache: 'no-cache', signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) {
            throw new Error(`Failed to load the Prefect trial: ${response.status}`);
        }
        return new PrefectTrial(await response.json());
    }

    constructor(definition) {
        this.definition = definition;
        this.gate = definition.areas[definition.gateAreaId].doors.find(door => door.id === definition.gateId);
        this.enabled = false;
        this.originalAreas = new Map();
        this.reset();
    }

    isLesson(id) {
        return id === this.definition.lesson.id;
    }

    extendDay(day) {
        const preceding = day.lessons.at(-1);
        if (preceding.roomId !== this.definition.departure.doorId) {
            throw new Error('Institutional Conduct requires the Bell Chamber checkpoint');
        }
        return { ...day, lessons: [...day.lessons.slice(0, -1), {
            ...preceding, endTime: this.definition.departureTime, departure: this.definition.departure
        }, this.definition.lesson] };
    }

    configurePractice(school) {
        const { departure, departureTime, lesson, departureAreaId } = this.definition;
        school.initialAreaId = departureAreaId;
        school.initialActiveAreaIds = school.areas
            .filter(area => area.required.some(region => withinRegion(departure.position, region)))
            .map(area => area.id);
        return {
            name: 'Prefect and Hall Pass Practice',
            instructions: 'From the Bell Chamber, find C-104. Follow the public stairs or try the restricted passage.',
            playerStart: departure.position,
            playerLookAt: departure.lookAt,
            departure: { ...departure, areaId: departureAreaId },
            schedule: lesson,
            clock: { startTime: departureTime, timeScale: 60 }
        };
    }

    setEnabled(world, enabled) {
        if (enabled === this.enabled) {
            return;
        }
        this.enabled = enabled;
        for (const [id, additions] of Object.entries(this.definition.areas)) {
            const area = world.area(id);
            // Cancel an in-flight build before swapping its source. The existing
            // checkpoint then streams both areas normally before granting control.
            world.unloadArea(id);
            if (enabled) {
                const original = area.definition;
                this.originalAreas.set(id, original);
                area.definition = {
                    ...original,
                    signs: [...original.signs.filter(sign => sign.name !== 'Climb towards Bell Chamber'), ...additions.signs],
                    environmentObjects: [...original.environmentObjects, ...additions.environmentObjects],
                    doors: [...original.doors, ...(additions.doors ?? [])]
                };
            } else {
                area.definition = this.originalAreas.get(id);
                this.originalAreas.delete(id);
            }
        }
        this.reset();
    }

    reset() {
        this.hasPass = false;
        this.authorizedCrossing = false;
        this.encounter = null;
        this.message = '';
        this.messageUntil = 0;
        this.rackLevel = null;
        this.passSlip = null;
    }

    canTakePass(position) {
        const { x, y, z, radius } = this.definition.issuePoint;
        return this.enabled && !this.hasPass && Math.abs(position.y - y) < .2 &&
            Math.hypot(position.x - x, position.z - z) <= radius;
    }

    takePass(position, session, now) {
        if (!session.isRunning || !this.canTakePass(position)) {
            return false;
        }
        this.hasPass = true;
        this.show('Hall Pass collected.', now);
        return true;
    }

    cross(before, after, session) {
        if (!this.enabled || !session.isRunning || this.encounter) {
            return false;
        }
        const { gate } = this;
        const from = before.z - gate.z;
        const to = after.z - gate.z;
        if (Math.abs(from) >= GATE_REARM_DISTANCE || Math.abs(to) >= GATE_REARM_DISTANCE) {
            this.authorizedCrossing = false;
        }
        // Use the actual gate aperture and exclude discontinuous spatial links.
        if (this.authorizedCrossing || (from < 0) === (to < 0) ||
            Math.hypot(after.x - before.x, after.z - before.z) > 2) {
            return false;
        }
        const fraction = from / (from - to);
        const x = before.x + (after.x - before.x) * fraction;
        const y = before.y + (after.y - before.y) * fraction;
        if (Math.abs(x - gate.x) >= gate.width / 2 || y < gate.y - .04 || y >= gate.y + gate.height) {
            return false;
        }
        this.encounter = this.definition.gateApproaches[from < 0 ? 'south' : 'north'];
        return true;
    }

    respond(now) {
        const approach = this.encounter;
        this.encounter = null;
        this.authorizedCrossing = this.hasPass;
        this.show(this.hasPass ? 'Very well. Proceed.' : 'Use the public stairs via the Gatehouse.', now);
        return this.hasPass ? null : approach;
    }

    show(message, now) {
        this.message = message;
        this.messageUntil = now + 3500;
    }

    status(now) {
        return this.enabled ? {
            hasPass: this.hasPass,
            message: now < this.messageUntil ? this.message : ''
        } : null;
    }

    updateVisuals(world) {
        if (!this.enabled) {
            return;
        }
        const level = world.active.get(this.definition.departureAreaId);
        if (this.rackLevel !== level) {
            this.rackLevel = level;
            this.passSlip = level?.objects.find(object => object.name === 'Hall Pass slip');
        }
        if (this.passSlip) {
            this.passSlip.visible = !this.hasPass;
        }
    }
}
