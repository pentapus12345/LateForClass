// Each skeleton owns its
// pose and bone texture. Geometry, colour and clips stay with the world's cache.
const BODY_RADIUS = .245;
const STEP = 1 / 60;
const clamp = value => Math.max(0, Math.min(1, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function instantiate(template) {
    const root = template.clone(true);
    root.traverse(node => {
        if (!node.isSkinnedMesh) {
            return;
        }
        const source = node.skeleton;
        const bones = source.bones.map(bone => root.getObjectByName(bone.name));
        node.bind(new THREE.Skeleton(bones, source.boneInverses), node.bindMatrix.clone());
        node.frustumCulled = false;
    });
    return root;
}

export class Walker {
    constructor(template, route) {
        this.route = route;
        this.root = new THREE.Group();
        this.root.name = route.name;
        this.model = instantiate(template);
        this.scale = route.scale ?? (route.staff ? 1.08 : .96);
        this.model.scale.setScalar(this.scale);
        this.root.add(this.model);
        this.mixer = new THREE.AnimationMixer(this.model);
        this.actions = Object.fromEntries(template.animations.map(clip => [clip.name, this.mixer.clipAction(clip).play()]));
        const shadow = new THREE.Mesh(new THREE.CircleGeometry(.26, 16),
            new THREE.MeshBasicMaterial({ color: 0x211507, transparent: true, opacity: .26, depthWrite: false }));
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = .006;
        this.root.add(shadow);
        this.shadow = shadow;
        this.reset();
    }

    reset() {
        const { points, delay = 0, facing } = this.route;
        this.root.position.set(points[0][0], 0, points[0][1]);
        this.index = 1;
        this.direction = 1;
        this.wait = delay;
        this.speed = 0;
        this.stride = 0;
        this.weight = 0;
        this.yieldTime = 0;
        this.root.rotation.y = facing ?? this.bearing();
        this.animate(0, 0, 0);
    }

    bearing() {
        const [x, z] = this.route.points[this.index];
        return Math.atan2(x - this.root.position.x, z - this.root.position.z);
    }

    animate(seconds, dt, travel) {
        this.stride += travel / ((this.route.staff ? 1.18 : 1.04) * this.scale);
        const { Idle, Stride } = this.actions;
        this.weight += (clamp(travel / (dt * .65 || 1)) - this.weight) * Math.min(1, dt * 12);
        Idle.time = (seconds + (this.route.offset ?? 0)) % Idle.getClip().duration;
        Idle.setEffectiveWeight(1 - this.weight);
        Stride.time = this.stride % 1;
        Stride.setEffectiveWeight(this.weight);
        this.mixer.update(0);
    }

    step(dt, cast, player) {
        const { points, staff, once } = this.route;
        const p = this.root.position;
        const [x, z, reach = .025] = points[this.index];
        const length = Math.hypot(x - p.x, z - p.z);
        this.wait -= dt;
        const turn = this.bearing() - this.root.rotation.y;
        const angle = Math.atan2(Math.sin(turn), Math.cos(turn));
        if (this.wait < .85 && length > .02) {
            const limit = dt * (staff ? 2.8 : 4.4);
            this.root.rotation.y += Math.max(-limit, Math.min(limit, angle));
        }
        const speed = this.route.speed ?? (staff ? .98 : 1.43);
        const moving = this.wait <= 0 && Math.abs(angle) < .49 && length > .02;
        const target = moving ? Math.min(speed, Math.sqrt(6 * length)) : 0;
        this.speed += Math.max(-dt * 4, Math.min(dt * 3.5, target - this.speed));
        const travel = Math.min(length, this.speed * dt);
        const next = { x: p.x + (x - p.x) * travel / (length || 1), y: 0,
            z: p.z + (z - p.z) * travel / (length || 1) };

        // Give the player priority. A prediction only steers the actor, never the camera.
        if (player && player.position.y < 1.7 && !this.followPassingLane?.(next, dt, player)) {
            const v = player.velocity;
            const dx = p.x - player.position.x;
            const dz = p.z - player.position.z;
            const ahead = Math.max(0, Math.min(.46, (dx * v.x + dz * v.z) / (v.x ** 2 + v.z ** 2 || 1)));
            const gap = Math.hypot(dx - ahead * v.x, dz - ahead * v.z);
            if (gap < .88 && this.yieldTime <= 0) {
                const side = dx * v.z - dz * v.x >= 0 ? 1 : -1;
                const magnitude = Math.hypot(v.x, v.z);
                if (magnitude > .2 && (ahead > 0 || gap < .59)) {
                    // Finish the sidestep even if brief contact stopped the player's velocity.
                    this.yieldTime = (.92 - gap) / 1.9;
                    this.yieldX = side * v.z / magnitude;
                    this.yieldZ = -side * v.x / magnitude;
                } else if (travel && distance(next, player.position) < distance(p, player.position)) {
                    next.x = p.x + 1.45 * dt * dz / (gap || 1);
                    next.z = p.z - 1.45 * dt * dx / (gap || 1);
                }
            }
            if (this.yieldTime > 0) {
                const step = 1.9 * Math.min(dt, this.yieldTime);
                next.x = p.x + step * this.yieldX;
                next.z = p.z + step * this.yieldZ;
                this.yieldTime -= dt;
            }
        }
        // A pupil who made room beside a jamb must be able to slide back
        // along the wall before continuing through the aperture.
        if (next.x !== p.x && next.z !== p.z && !cast.clear(next, this, player)) {
            if (cast.clear({ ...next, z: p.z }, this, player)) {
                next.z = p.z;
            } else {
                next.x = p.x;
            }
        }
        if (distance(p, next) > 0 && cast.clear(next, this, player)) {
            this.moved += distance(p, next);
            p.set(next.x, 0, next.z);
        } else {
            this.speed = 0;
        }
        if (length <= reach && this.wait <= 0) {
            const end = this.index === 0 || this.index === points.length - 1;
            if (end && once) {
                this.wait = Infinity;
                return;
            }
            if (end) {
                this.direction *= -1;
                this.wait = staff ? 3.9 : 2.45;
            }
            this.index += this.direction;
        }
    }

    dispose() {
        this.mixer.stopAllAction();
        this.mixer.uncacheRoot(this.model);
        this.model.traverse(node => node.skeleton?.dispose());
        this.shadow.geometry.dispose();
        this.shadow.material.dispose();
    }
}

export class Cast extends SchoolInhabitants {
    constructor(scene, world) {
        super(scene);
        this.world = world;
        this.walkers = [];
    }

    async prepare() {
        this.templates = await Promise.all(['scholar', 'usher'].map(name =>
            this.world.cache.load(new URL(`../assets/models/runtime/cast/${name}.glb?v=2`, import.meta.url).href)));
    }

    createWalker(route) {
        return new Walker(this.templates[Number(Boolean(route.staff))], route);
    }

    populate(routes) {
        for (const route of routes) {
            const figure = this.createWalker(route);
            this.walkers.push(figure);
            this.scene.add(figure.root);
        }
    }

    empty() {
        for (const walker of this.walkers) {
            this.scene.remove(walker.root);
            walker.dispose();
        }
        this.walkers.length = 0;
    }

    blocks(position, radius, height) {
        return position.y < 1.65 && position.y + height > 0 &&
            this.walkers.some(walker => distance(position, walker.root.position) < BODY_RADIUS + radius);
    }

    clear(point, walker, player) {
        const world = this.world;
        return (!player || player.position.y >= 1.7 ||
                distance(point, player.position) >= BODY_RADIUS + world.config.playerRadius) &&
            this.walkers.every(other => other === walker || distance(point, other.root.position) >= BODY_RADIUS * 2) &&
            !world.isBlocked(point, BODY_RADIUS, 1.8, false) &&
            Math.abs(world.getVerticalCollision(point, -.06, BODY_RADIUS, 1.8) ?? Infinity) < .05;
    }

    update(dt, debugView, player) {
        super.update(dt, debugView);
        if (this.world.shortWay?.localLevel) {
            return;
        }
        for (const walker of this.walkers) {
            walker.moved = 0;
            walker.root.visible = !debugView;
        }
        for (let remaining = dt; remaining > 1e-8; remaining -= STEP) {
            for (const walker of this.walkers) {
                walker.step(Math.min(remaining, STEP), this, player);
            }
        }
        for (const walker of this.walkers) {
            walker.animate(this.seconds, dt, walker.moved);
        }
    }

    reset(debugView) {
        for (const walker of this.walkers) {
            walker.reset();
        }
        super.reset(debugView);
    }
}

export class Audition extends Cast {
    activate(id, definitions, debugView) {
        if (id !== 'gatehouse') {
            super.activate(id, definitions, debugView);
            return;
        }
        this.populate([
            { name: 'Reception scholar', points: [[-12.2, -8.85], [-20.4, -8.85]] },
            { name: 'Lodge usher', staff: true, delay: 4.25, facing: -1.8,
                points: [[-21, -3], [-12.1, -3.2]] }
        ]);
    }

    deactivate(id) {
        if (id === 'gatehouse') {
            this.empty();
        }
        super.deactivate(id);
    }
}
