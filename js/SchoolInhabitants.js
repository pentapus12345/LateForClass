const INHABITANT_TURN_SECONDS = .85;
const INHABITANT_IDLE_SECONDS = 2.5;

function inhabitantPose({ from, to, speed, offset }, seconds) {
    const walk = Math.hypot(to[0] - from[0], to[2] - from[2]) / speed;
    const leg = walk + INHABITANT_IDLE_SECONDS + INHABITANT_TURN_SECONDS;
    const cycle = (seconds + offset) % (leg * 2);
    const returning = cycle >= leg;
    const time = cycle % leg;
    const progress = Math.min(1, time / walk);
    const walking = time < walk;
    const fraction = returning ? 1 - progress : progress;
    const turn = Math.max(0, (time - walk - INHABITANT_IDLE_SECONDS) / INHABITANT_TURN_SECONDS);
    const yaw = Math.atan2(from[0] - to[0], from[2] - to[2]) +
        Math.PI * (Number(returning) + turn * turn * (3 - 2 * turn));
    const blend = walking ? Math.min(1, time * 4, (walk - time) * 4) : 0;
    return { fraction, yaw, blend, stride: Math.sin(time * speed * 7.8) * blend,
        idle: !walking && turn === 0 ? Math.sin(Math.PI * (time - walk) / INHABITANT_IDLE_SECONDS) : 0 };
}

class SchoolInhabitant {
    constructor(definition) {
        this.definition = definition;
        this.root = new THREE.Group();
        this.root.name = definition.name;
        this.root.scale.setScalar(definition.scale);
        const palette = {
            coat: definition.coat, trim: definition.trim, skin: definition.skin,
            linen: '#e4ddc4', leather: '#39271e', wool: '#302e32', paper: '#c4b68f'
        };
        this.materials = Object.fromEntries(Object.entries(palette).map(([key, color]) =>
            [key, new THREE.MeshLambertMaterial({ color })]));
        this.box = new THREE.BoxGeometry(1, 1, 1);
        this.oval = new THREE.SphereGeometry(1, 10, 7);
        this.contact = new THREE.CircleGeometry(.25, 14);
        this.shadow = new THREE.MeshBasicMaterial({ color: '#302719', transparent: true, opacity: .18, depthWrite: false });
        const ground = new THREE.Mesh(this.contact, this.shadow);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = .007;
        ground.scale.set(1, .65, 1);
        this.root.add(ground);

        this.body = new THREE.Group();
        this.root.add(this.body);
        const staff = definition.role === 'librarian' || definition.role === 'master';
        this.part(this.body, 'coat', 0, 1.13, .008, staff ? .39 : .355, .56, .23);
        if (staff) {
            this.part(this.body, 'coat', 0, .87, .025, .43, .30, .26);
        }
        this.part(this.body, 'linen', 0, 1.337, -.114, .117, .14, .022);
        this.part(this.body, 'trim', 0, 1.265, -.132, .026, .15, .026);
        this.head = new THREE.Group();
        this.head.position.set(0, 1.45, 0);
        this.body.add(this.head);
        this.part(this.head, 'skin', 0, .116, -.02, .101, .129, .102, this.oval);
        this.part(this.head, 'wool', 0, .188, .013, .108, .065, .105, this.oval);
        this.part(this.head, 'skin', 0, .104, -.121, .028, .032, .025, this.oval);
        if (definition.role === 'pupil') {
            this.part(this.head, 'coat', 0, .229, .002, .117, .045, .115, this.oval);
            this.part(this.head, 'coat', 0, .202, -.092, .195, .025, .14);
            this.part(this.body, 'leather', .17, .98, .144, .26, .27, .13);
        } else if (definition.role === 'librarian') {
            this.part(this.head, 'wool', 0, .157, .106, .065, .061, .05, this.oval);
        }
        this.legs = [-1, 1].map(side => {
            const hip = new THREE.Group();
            hip.position.set(.095 * side, .844, .012);
            this.body.add(hip);
            this.part(hip, 'wool', 0, -.368, 0, .139, .746, .15);
            this.part(hip, 'leather', 0, -.788, -.057, .142, .11, .236);
            return hip;
        });
        this.arms = [-1, 1].map(side => {
            const shoulder = new THREE.Group();
            shoulder.position.set(.228 * side, 1.365, .022);
            this.body.add(shoulder);
            this.part(shoulder, 'coat', 0, -.205, 0, .115, .425, .137);
            this.part(shoulder, 'skin', 0, -.445, -.009, .076, .095, .075);
            return shoulder;
        });
        if (definition.role === 'librarian' || definition.role === 'reader') {
            this.part(this.arms[0], 'trim', -.02, -.422, -.082, .203, .244, .053);
            this.part(this.arms[0], 'paper', -.02, -.422, -.106, .167, .213, .021);
        }
    }

    part(parent, material, x, y, z, width, height, depth, geometry = this.box) {
        const mesh = new THREE.Mesh(geometry, this.materials[material]);
        mesh.position.set(x, y, z);
        mesh.scale.set(width, height, depth);
        parent.add(mesh);
    }

    update(seconds) {
        const { from, to, role } = this.definition;
        const { fraction, yaw, blend, stride, idle } = inhabitantPose(this.definition, seconds);
        this.root.position.set(...from.map((value, axis) => value + (to[axis] - value) * fraction));
        this.root.rotation.y = yaw;
        this.body.position.y = Math.abs(stride) * .012;
        this.legs[0].rotation.x = stride * .56;
        this.legs[1].rotation.x = -stride * .56;
        const carrying = role === 'librarian' || role === 'reader';
        this.arms[0].rotation.x = carrying ? -.59 - idle * .36 : -stride * .35 - idle * .13;
        this.arms[1].rotation.x = stride * .35 + (carrying ? -.23 * idle : 0);
        this.head.rotation.x = (carrying ? -.26 : -.07) * idle;
        this.head.rotation.y = Math.cos(seconds * .85) * .25 * (1 - blend);
    }

    dispose() {
        this.box.dispose();
        this.oval.dispose();
        this.contact.dispose();
        this.shadow.dispose();
        for (const material of Object.values(this.materials)) {
            material.dispose();
        }
    }
}

class SchoolInhabitants {
    constructor(scene) {
        this.scene = scene;
        this.areas = new Map();
        this.seconds = 0;
    }

    createFigure(definition) {
        return new SchoolInhabitant(definition);
    }

    activate(id, definitions, debugView) {
        if (!definitions?.length) {
            return;
        }
        const figures = definitions.map(definition => this.createFigure(definition));
        this.areas.set(id, figures);
        for (const figure of figures) {
            figure.root.visible = !debugView;
            figure.update(this.seconds);
            this.scene.add(figure.root);
        }
    }

    deactivate(id) {
        for (const figure of this.areas.get(id) ?? []) {
            this.scene.remove(figure.root);
            figure.dispose();
        }
        this.areas.delete(id);
    }

    update(deltaTime, debugView) {
        this.seconds += deltaTime;
        for (const figures of this.areas.values()) {
            for (const figure of figures) {
                figure.root.visible = !debugView;
                if (!debugView) {
                    figure.update(this.seconds);
                }
            }
        }
    }

    reset(debugView) {
        this.seconds = 0;
        this.update(0, debugView);
    }
}
