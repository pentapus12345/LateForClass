import { Lesson, TUTORS } from './Lesson.js?v=absence-1';
import { Workshop } from './Workshop.js?v=railway-1';
import { serviceDoor } from './ServiceDoor.js?v=morning-1';
import { Walker } from './Cast.js?v=morning-1';
import { Changeover } from './Changeover.js?v=morning-1';
import { Morning } from './Morning.js?v=absence-1';

export class FirstTwoBells extends Changeover {
    constructor(scene, world, audio) {
        super(scene, world, audio);
        this.morning = new Morning();
        if (world.school.areas?.some(area => area.id === 'distribution')) {
            this.translation = true;
            const vestibule = this.pair[1];
            this.pair[1] = { ...vestibule, x: 56.3, y: 1.2, z: 57.65, view: [53, 67, 57, 65, 1, 4] };
            const side = { ...this.pair[1], x: 60.8, z: 61.4, width: 1.8, height: 2.38 };
            this.inward = [{ ...side, normalZ: 1 }, { ...this.pair[0], x: 20.9, width: 1.8, height: 2.38 }];
            this.outward = [side, { ...vestibule, width: 1.8, height: 2.38 }];
            for (const [label, link] of [['IN', this.inward], ['OUT', this.outward]]) {
                link.enabled = () => this.enabled && this.open;
                link.onCross = frame => this.trace.push(label + (frame === link[0] ? ':front' : ':return'));
                world.school.doorways.push(link);
            }
        }
    }

    activate(id, definitions, debugView, level) {
        super.activate(id, definitions, debugView);
        if (this.world.machines) {
            this.workshop ??= new Workshop(this);
            this.workshop.activate(id, level);
        }
    }

    deactivate(id) {
        if (this.lesson?.area === id) {
            this.clearClass();
        }
        this.workshop?.deactivate(id);
        super.deactivate(id);
    }

    clearClass() {
        this.lesson?.dispose();
        this.lesson = null;
    }

    reset(debugView, lesson) {
        this.clearClass();
        this.satchelSeated = false;
        if (this.world.machines && TUTORS[lesson]) {
            this.loadFigure(TUTORS[lesson]).catch(error => console.error('Tutor unavailable', error));
        }
        super.reset(debugView, lesson);
    }

    canSit(p) {
        const seat = this.lesson?.place;
        return seat && !this.world.shortWay?.localLevel && Math.hypot(p.x - seat.x, p.z - seat.z, p.y - seat.y) < 1.25 &&
            this.world.getEnteredRoomId(p) === this.lesson.roomId && !this.world.soundBlocked(p, seat);
    }

    teach(dt, player, session, day, now) {
        if (!day?.continuous) {
            return;
        }
        const [hours, minutes] = session.getSchoolTime(now).split(':').map(Number);
        this.workshop.minutes = hours * 60 + minutes;
        const afternoon = THREE.MathUtils.clamp((this.workshop.minutes - 590) / 480, 0, 1);
        const light = this.daylight ??= this.world.lighting.lights.find(node => node.isHemisphereLight);
        if (light) {
            light.color.setRGB(1, .96 - .14 * afternoon, .94 - .26 * afternoon);
            light.intensity = .74 - .15 * afternoon;
        }
        if (day.lessonId === 'latin' && !this.satchelSeated && this.trace.includes('satchel:cross')) {
            const index = this.walkers.findIndex(p => p.route.ordinal === 1 && p.wait === Infinity);
            if (index >= 0) {
                const [pupil] = this.walkers.splice(index, 1);
                this.scene.remove(pupil.root);
                pupil.dispose();
                this.satchelSeated = true;
            }
        }
        const roomId = session.destinationRoomId;
        const area = this.world.rooms.get(roomId);
        const level = this.world.active.get(area);
        if (!level) {
            return;
        }
        const special = this.workshop.areas.get(area)?.classroom;
        if (special) {
            this.lesson = special;
            if (roomId === 'geography') {
                special.place.x = this.world.railway.state.x - 2.8;
            }
            return;
        }
        const bounds = level.rooms.find(room => room.id === roomId).bounds;
        const p = player.position;
        const shutter = day.lessonId === 'latin' && this.enabled && p.z > 30 && p.z < 45;
        const close = !this.world.shortWay?.localLevel && (shutter || bounds.overlapsFootprint(p, 23)) &&
            p.y > bounds.minY - 5 && p.y < bounds.maxY + 2;
        if (close && !this.lesson && this.library.has(TUTORS[day.lessonId])) {
            this.lesson = new Lesson(this, day.lessonId, area);
            Object.assign(this.lesson, { area, roomId });
        }
        if (this.lesson) {
            this.lesson.root.visible = close && !this.world.debugView;
            if (close) {
                this.lesson.update(dt, player, session, now);
            }
        }
    }

    showWay() {
        const kit = this.walkers.find(w => w.route.ordinal === 1);
        if (kit) {
            kit.route.speed = 2.14;
            kit.wait = 0;
            kit.model.getObjectByName('ArmR').rotation.x = -1.38;
        }
    }

    createFrame(frame) {
        return serviceDoor(frame);
    }

    cue(which, player) {
        if (which === 'prefect' && this.world.machines) {
            this.trace.push(which);
            this.audio?.play('voices', { gain: .18, pan: .42, cutoff: 1940 });
        } else if (which === 'latch') {
            this.trace.push(which);
            const dx = this.pair[0].x - player.position.x;
            const dz = this.pair[0].z - player.position.z;
            const gain = 0.68 / (1 + 0.11 * Math.hypot(dx, dz));
            const pan = THREE.MathUtils.clamp(
                (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / 4,
                -0.8,
                0.8
            );
            this.audio?.play('roller', { gain, pan });
        } else {
            super.cue(which, player);
        }
    }

    prepareDeparture(lesson) {
        // Use the natural attendance break to prepare the far side. This
        // also keeps the first shader upload out of the shutter lift.
        if (lesson === 'mathematics') {
            this.world.streamArea('north-teaching');
        }
    }

    async prepare() {
        this.library = new Map();
        this.world.school.soundscapes?.unshift({
            name: 'east',
            areaId: 'east-range',
            bounds: [9.8, 41.7, 32.1, 37.9, -0.15, 2.5]
        });
        await Promise.all(['marsh', 'warden', 'euclid'].map(name => this.loadFigure(name)));
    }

    async loadFigure(name) {
        if (this.library.has(name)) {
            return;
        }
        const url = new URL(`../assets/models/runtime/cast/${name}.glb?v=morning-1`, import.meta.url);
        const template = await this.world.cache.load(url.href);
        if (!this.library.has(name)) {
            const mesh = template.getObjectByProperty('isSkinnedMesh', true);
            mesh.geometry.computeVertexNormals();
            mesh.material.flatShading = false;
            mesh.material.needsUpdate = true;
            this.library.set(name, template);
        }
    }

    prepareArea(id) {
        if (['east-range', 'distribution', 'boiler-works', 'natural-sciences', 'cold-store', 'railway', 'garden-side'].includes(id)) {
            return Promise.all(['rowan', 'finch', 'ellis', 'perry', 'warden'].map(name => this.loadFigure(name)));
        }
        if (id === 'library-gallery') {
            return Promise.all(['warden', 'registrar'].map(name => this.loadFigure(name)));
        }
        if (id === 'great-hall') {
            return this.loadFigure('ellis');
        }
    }

    createFigure(definition) {
        const name = { pupil: 'marsh', reader: 'ellis', librarian: 'warden', master: 'warden' }[definition.role];
        return new Resident(this.library.get(name), definition);
    }

    routes() {
        const routes = super.routes();
        const styles = ['finch', 'perry', 'marsh', 'ellis', 'rowan', 'ellis', 'perry', 'marsh', 'warden'];
        routes.forEach((route, index) => {
            route.style = styles[index];
            route.ordinal = index;
            if (index >= 5 && index <= 7) {
                route.scale = [0.93, 0.89, 1.01][index - 5];
            }
        });
        // The satchel leaves the queue, turns to look back, then goes
        // through the same physical threshold as the player.
        routes[1].points = [
            [28.8, 29.9],
            [28.8, 33.5],
            [27.52, 34.19],
            [26.56, 33.51],
            [26.56, 32.51],
            [62.64, 72.33],
            [61.6, 72.82],
            [57.5, 72.73]
        ];
        if (this.translation) {
            routes[1].points.splice(5, 3, [56.98, 59.54], [58.63, 60.65], [58.63, 62.82],
                [60.8, 62.82], [60.8, 61.32], [63, 72.15], [61.57, 72.3]);
            routes[1].name = 'Kit';
        }
        routes[1].crossingIndex = 4;
        routes[7].delay = 4.8;
        if (this.satchelSeated) {
            // On re-entry the stored walking file no longer contains Perry.
            routes.splice(1, 1);
        }
        return routes;
    }

    createWalker(route) {
        return new Scholar(this.library.get(route.style), route);
    }

    dressCast() {
        // Variations are authored into the skinned meshes.
        this.mouth = this.world.schoolDoorways.space.apertureMouths.find(
            mouth => mouth.enabled === this.pair.enabled
        );
    }

    clear(point, walker, player) {
        if (this.translation && walker.route.ordinal === 1 && walker.index >= 5 && walker.index <= 9) {
            point.y = 1.2;
            return !this.world.isBlocked(point, .245, 1.8, false) &&
                Math.hypot(player.position.x - point.x, player.position.z - point.z) > .545;
        }
        if (walker.route.crossingIndex === walker.index && point.z <= this.pair[0].z) {
            if (!this.open || !this.mouth.ready() || Math.abs(point.x - this.pair[0].x) > 0.5) {
                return false;
            }
            const target = this.mouth.mapPoint(new THREE.Vector3(point.x, 0, point.z));
            if (this.translation ? this.world.isBlocked(target, .245, 1.8, false) : !super.clear(target, walker, player)) {
                return false;
            }
        }
        return super.clear(point, walker, player);
    }

    update(dt, debugView, player, elapsedMs) {
        super.update(dt, debugView, player, elapsedMs);
        // Looping residents use the same distance-driven stride as the
        // procession. Area activation, turns and idle poses make no sound.
        for (const figures of this.areas.values()) {
            for (const actor of figures) {
                const beat = Math.floor(actor.stride * 2);
                if (player && dt && !debugView && actor.weight > .15 && beat === actor.beat + 1) {
                    this.footstep(actor, player);
                }
                actor.beat = beat;
            }
        }
    }

    footstep(actor, player) {
        const p = player.position;
        if (p.y > 2 || this.world.shortWay?.localLevel) {
            return;
        }
        const feet = actor.root.position;
        const beyond = feet.z > (this.translation ? 53 : 70);
        let source = feet;
        if (!actor.definition && beyond !== (p.z > (this.translation ? 53 : 70))) {
            if (!this.open) {
                return;
            }
            const portal = beyond ? this.mouth.destination : this.mouth;
            source = portal.mapPoint(feet);
            if (!portal.destination.crossing(p, source, 0, 0)) {
                return;
            }
        }
        const dx = source.x - p.x;
        const dz = source.z - p.z;
        const range = Math.hypot(dx, dz);
        if (range < 8) {
            const pan = (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / Math.max(1, range);
            const floor = this.world.footstepSurface(feet);
            const occluded = source === feet && this.world.soundBlocked(p, source);
            const gain = (occluded ? .07 : .19) * (1 - range / 8) / (1 + .45 * range);
            this.audio?.play(floor, { gain, rate: 1 / actor.scale, pan, cutoff: occluded ? 860 : 0, distant: true });
        }
    }
}

// One local, depth-tested ellipse follows each shoe. Feet in the air
// cast a much lighter patch. No screen-space shadows across portal views.
function softenShadow(actor) {
    actor.soles = ['BootL', 'BootR'].map(name => ({
        bone: actor.model.getObjectByName(name),
        patch: new THREE.Vector3()
    }));
    actor.shadow.material.opacity = 0.72;
    actor.shadow.scale.set(1.69, 2.35, 1);
    actor.shadow.material.onBeforeCompile = shader => {
        shader.uniforms.leftFoot = { value: actor.soles[0].patch };
        shader.uniforms.rightFoot = { value: actor.soles[1].patch };
        shader.vertexShader =
            'varying vec2 spot;\n' +
            shader.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\nspot = position.xy * vec2(1.69,-2.35);'
            );
        shader.fragmentShader =
            `
            varying vec2 spot;
            uniform vec3 leftFoot, rightFoot;
            float contact(vec3 foot) {
                vec2 offset = (spot-foot.xz)/vec2(.128,.226);
                return exp2(-dot(offset,offset) * 1.8 - 12.*max(0.,foot.y));
            }
        ` +
            shader.fragmentShader.replace(
                '#include <tonemapping_fragment>',
                `
            gl_FragColor.a *= min(1., contact(leftFoot)+contact(rightFoot)+.29*exp2(-dot(spot,spot)*21.));
            #include <tonemapping_fragment>`
            );
    };
}

function updateShadow(actor) {
    for (const { bone, patch } of actor.soles) {
        patch.set(0, -0.081, 0.04);
        for (let part = bone; part !== actor.root; part = part.parent) {
            patch.multiply(part.scale).applyQuaternion(part.quaternion).add(part.position);
        }
    }
}

function glance(time, center) {
    const d = THREE.MathUtils.clamp((time - center) * 1.7, -1, 1);
    return (1 + Math.cos(Math.PI * d)) / 2;
}

class Scholar extends Walker {
    constructor(template, route) {
        super(template, route);
        if ([5, 6, 7].includes(route.ordinal)) {
            this.model.scale.x *= -1;
        }
        softenShadow(this);
    }

    followPassingLane(next, dt, player) {
        const { ordinal } = this.route;
        const p = this.root.position;
        const { x, z } = player.position;
        if (
            ordinal < 4 ||
            ordinal > 7 ||
            this.index !== 1 ||
            this.wait > 0 ||
            p.z < 36.95 ||
            z < 36.65 ||
            z > 42.5 ||
            x < 25 ||
            x > 26.07
        ) {
            return false;
        }
        // S-001 is wide enough for two abreast. A full sidestep here
        // wedges the leader behind the jamb and blocks the whole line.
        // Keep a continuous file past the player's shoulder even if
        // their velocity drops to zero or they reverse on the sill.
        const step = 1.9 * dt;
        next.x = p.x + THREE.MathUtils.clamp(26.63 - p.x, -step, step);
        this.yieldTime = 0;
        return true;
    }

    step(dt, cast, player) {
        const previous = this.root.rotation.y;
        const crossing = this.index === this.route.crossingIndex;
        const gallery = cast.translation && this.route.ordinal === 1 && this.index >= 5 && this.index <= 9;
        super.step(dt, cast, player);
        const p = this.root.position;
        if (gallery) {
            p.y = 1.2;
            if (this.index === 6 && !this.lookedBack) {
                this.lookedBack = true;
                this.wait = cast.world.story?.flags.shown ? .3 : 3.1;
            }
            if (this.index === 6 && this.wait > .85) {
                const turn = Math.atan2(player.position.x - p.x, player.position.z - p.z) - this.root.rotation.y;
                this.root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 6);
            }
            // If the observer stands on a turning mark, round their shoulder.
            if (this.index < 9 && this.speed < .1) {
                const [x, z] = this.route.points[this.index];
                if (Math.hypot(x - p.x, z - p.z) < .9 && Math.hypot(player.position.x - x, player.position.z - z) < .68) {
                    this.index++;
                }
            }
            if (this.index >= 9 && p.z <= 61.4) {
                const mouth = cast.world.schoolDoorways.space.apertureMouths.find(m => m.enabled === cast.outward.enabled);
                p.copy(mouth.mapPoint(p));
                this.root.rotation.y += mouth.yaw;
                this.index = 10;
                cast.trace.push('Kit:OUT');
            }
        } else if (crossing && p.z <= cast.pair[0].z) {
            p.copy(cast.mouth.mapPoint(p));
            this.root.rotation.y += cast.mouth.yaw;
            this.index = this.route.crossingIndex + 1;
            cast.trace.push('satchel:cross');
        } else if (crossing) {
            this.index = this.route.crossingIndex;
        }
        if (this.speed < 0.25 && !crossing) {
            this.turnTravel = (this.turnTravel ?? 0) + Math.abs(this.root.rotation.y - previous) * 0.18;
        }
    }

    animate(seconds, dt, travel) {
        super.animate(seconds, dt, travel + (this.turnTravel ?? 0));
        this.turnTravel = 0;
        if (this.soles) {
            updateShadow(this);
        }
        const head = this.model.getObjectByName('Head');
        const neck = this.model.getObjectByName('Neck');
        switch (this.route.ordinal) {
            case 0:
                head.rotation.y -= 0.84 * glance(seconds, 3.3);
                break;
            case 1:
                head.rotation.y += 0.8 * glance(seconds, 3.72) - 0.64 * glance(seconds, 6.7);
                break;
            case 4:
                head.rotation.y -= 1.13 * glance(seconds, 2.4);
                neck.rotation.x -= 0.14 * glance(seconds, 2.4);
                break;
            case 7:
                neck.rotation.x += 0.27 * glance(seconds, 3.5);
                break;
            case 8:
                head.rotation.y -= 0.71 * glance(seconds, 2.45);
                neck.rotation.x -= 0.24 * glance(seconds, 2.55);
                break;
        }
    }
}

// The original quiet loops remain non-blocking, including the reception
// pupil. Sample their distance directly so a streamed return keeps phase.
class Resident extends Walker {
    constructor(template, definition) {
        const { name, from, to, scale } = definition;
        super(template, {
            name,
            points: [from, to].map(([x, , z]) => [x, z]),
            scale,
            staff: ['master', 'librarian'].includes(definition.role)
        });
        this.definition = definition;
        softenShadow(this);
    }

    update(seconds) {
        const { from, to, speed, offset } = this.definition;
        const { fraction, yaw, blend, idle } = inhabitantPose(this.definition, seconds);
        this.root.position.set(...from.map((v, i) => v + (to[i] - v) * fraction));
        this.root.rotation.y = yaw + Math.PI;
        const length = Math.hypot(to[0] - from[0], to[2] - from[2]);
        const elapsed = (seconds + offset) % (length / speed + INHABITANT_TURN_SECONDS + INHABITANT_IDLE_SECONDS);
        this.stride = Math.min(length, elapsed * speed) / ((this.route.staff ? 1.18 : 1.04) * this.scale);
        this.weight = blend;
        this.animate(seconds, 0, 0);
        updateShadow(this);
        this.model.getObjectByName('Neck').rotation.x += 0.18 * idle;
    }
}
