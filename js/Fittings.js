// A small kit for the fitted rooms and the machinery. Batch fixed parts in
// parent-local space. Nothing here owns the borrowed character meshes.
export class Fittings {
    constructor(parent) {
        this.root = new THREE.Group();
        parent.add(this.root);
        this.resources = new Set();
        this.panelCount = 0;
        this.batches = new Map();
        this.boxShape = this.own(new THREE.BoxGeometry());
        this.roundShape = this.own(new THREE.CylinderGeometry(.5, .5, 1, 20));
        this.finish = this.own(new THREE.MeshPhongMaterial({ specular: 0x24221e, shininess: 21 }));
    }

    own(resource) {
        this.resources.add(resource);
        return resource;
    }

    group(x, y, z, yaw = 0, parent = this.root) {
        const group = new THREE.Group();
        group.position.set(x, y, z);
        group.rotation.y = yaw;
        parent.add(group);
        return group;
    }

    solid(parent, x, y, z, w, h, d, color, cylinder = false, rx = 0, rz = 0, ry = 0) {
        if (!this.batches.has(parent)) {
            this.batches.set(parent, [[], []]);
        }
        const pose = new THREE.Object3D();
        pose.position.set(x, y, z);
        pose.rotation.set(rx, ry, rz);
        pose.scale.set(w, h, d);
        pose.updateMatrix();
        this.batches.get(parent)[Number(cylinder)].push([pose.matrix, new THREE.Color(color)]);
    }

    pipe(parent, x, y, z, dia, length, color, axis = 'y') {
        this.solid(parent, x, y, z, dia, length, dia, color, true,
            axis === 'z' ? Math.PI / 2 : 0, axis === 'x' ? Math.PI / 2 : 0);
    }

    bake() {
        for (const [parent, shapes] of this.batches) {
            shapes.forEach((items, shape) => {
                if (items.length) {
                    const mesh = this.own(new THREE.InstancedMesh(shape ? this.roundShape : this.boxShape,
                        this.finish, items.length));
                    items.forEach(([matrix, color], index) => {
                        mesh.setMatrixAt(index, matrix);
                        mesh.setColorAt(index, color);
                    });
                    mesh.frustumCulled = false;
                    parent.add(mesh);
                }
            });
        }
        this.batches.clear();
    }

    panel(parent, x, y, z, w, h, angle, lines, background = '#123936', ink = '#fff1c7', draw) {
        const canvas = document.createElement('canvas');
        canvas.width = w > 2.9 ? 1024 : 512;
        canvas.height = Math.round(canvas.width * h / w);
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.strokeRect(7, 7, W - 14, H - 14);
        ctx.fillStyle = ink;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        lines.forEach((line, i) => {
            const size = Math.min(H * .64 / lines.length, W * 1.57 / line.length);
            ctx.font = (i ? 'italic ' : 'bold ') + size + 'px Georgia, serif';
            ctx.fillText(line, W / 2, H * (.5 + i) / lines.length, W * .91);
        });
        draw?.(ctx, W, H);
        const map = this.own(new THREE.CanvasTexture(canvas));
        map.anisotropy = 4;
        const mesh = new THREE.Mesh(this.own(new THREE.PlaneGeometry(w, h)),
            this.own(new THREE.MeshBasicMaterial({ map })));
        mesh.position.set(x, y, z);
        mesh.rotation.y = angle;
        const source = this.author ?? 'Workshop';
        mesh.inscription = {
            area: this.area, source, id: [this.area, this.id ?? source, ++this.panelCount].join('/'),
            surface: parent === this.root ? 'fixed' : 'fitting', lines: lines.filter(line => line.trim())
        };
        parent.add(mesh);
        return mesh;
    }

    // Recess the face into an oak frame. For a hanging board the supplied
    // height is the underside of its supporting beam, in the parent's space.
    board(parent, x, y, z, w, h, yaw, lines, beam, color) {
        const dx = Math.sin(yaw), dz = Math.cos(yaw);
        const cx = x - dx * .046, cz = z - dz * .046;
        this.solid(parent, cx, y, cz, w + .08, h + .08, .084, 0x593321, false, 0, 0, yaw);
        if (beam !== undefined) {
            const span = beam - y - h / 2;
            for (const side of [-.4, .4]) {
                this.pipe(parent, cx + side * w * dz, beam - span / 2, cz - side * w * dx,
                    .032, span, 0x876332);
            }
        }
        const face = this.panel(parent, x, y, z, w, h, yaw, lines, color);
        face.inscription.surface = beam === undefined ? 'oak frame' : 'suspended';
        return face;
    }

    lamp(parent, x, y, z, w, h, d, color) {
        const mesh = new THREE.Mesh(this.boxShape, this.own(new THREE.MeshBasicMaterial({ color })));
        mesh.position.set(x, y, z);
        mesh.scale.set(w, h, d);
        parent.add(mesh);
        return mesh;
    }

    clock(parent, x, y, z, yaw, scale) {
        const g = this.group(x, y, z, yaw, parent);
        g.scale.setScalar(scale);
        this.pipe(g, 0, 0, 0, 1.13, .12, 0x4a2714, 'z');
        this.pipe(g, 0, 0, .065, 1.06, .045, 0xbd8942, 'z');
        this.pipe(g, 0, 0, .095, .99, .023, 0xffedbd, 'z');
        for (let i = 0; i < 60; i++) {
            const a = Math.PI * i / 30;
            this.solid(g, .432 * Math.sin(a), .432 * Math.cos(a), .111,
                i % 5 ? .008 : .022, i % 5 ? .026 : .089, .008, 0x241d18, false, 0, -a);
        }
        const hands = [.26, .38].map((len, i) => {
            const hand = this.group(0, 0, .13 + .02 * i, 0, g);
            this.solid(hand, 0, len * .42, 0, .034 - .013 * i, len, .016, 0x151717);
            return hand;
        });
        return minutes => {
            hands[0].rotation.z = -Math.PI * minutes / 360;
            hands[1].rotation.z = -Math.PI * minutes / 30;
        };
    }

    dispose() {
        this.root.parent?.remove(this.root);
        for (const resource of this.resources) {
            resource.dispose();
        }
        this.resources.clear();
    }
}
