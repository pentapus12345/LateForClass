// Local decorative profiles in metres. One indexed draw per assembly, with
// the darker undersides and the little bevel on each moulding baked in.
export class Joinery {
    constructor(name) {
        this.root = new THREE.Group();
        this.root.name = name;
        this.positions = [];
        this.colors = [];
        this.indices = [];
    }

    block(x, y, z, width, height, depth, color, taper = 0) {
        const offset = this.positions.length / 3;
        const c = new THREE.Color(color);
        for (const side of [-1, 1]) {
            for (const vertical of [-1, 1]) {
                for (const across of [-1, 1]) {
                    this.positions.push(
                        x + across * (width / 2 + vertical * taper),
                        y + (vertical * height) / 2,
                        z + side * (depth / 2 + vertical * taper)
                    );
                    const shade = vertical > 0 ? 1 : 0.84;
                    this.colors.push(c.r * shade, c.g * shade, c.b * shade);
                }
            }
        }
        for (const i of [
            0, 2, 1, 1, 2, 3, 4, 5, 6, 6, 5, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5, 0, 1, 4, 4, 1, 5, 2, 6, 3, 6,
            7, 3
        ]) {
            this.indices.push(offset + i);
        }
    }

    panel(x, y, z, yaw, width, height, draw, pixels = 1024) {
        const canvas = document.createElement('canvas');
        canvas.width = pixels;
        canvas.height = Math.round((pixels * height) / width);
        const context = canvas.getContext('2d');
        const texture = new THREE.CanvasTexture(canvas);
        texture.anisotropy = 4;
        const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(width, height),
            new THREE.MeshBasicMaterial({ map: texture })
        );
        plane.position.set(x, y, z);
        plane.rotation.y = yaw;
        this.root.add(plane);
        const paint = (...args) => {
            const lines = [];
            const write = context.fillText;
            context.fillText = (...params) => {
                lines.push(params[0]);
                write.apply(context, params);
            };
            draw(context, canvas.width, canvas.height, ...args);
            context.fillText = write;
            if (lines.length) {
                const source = this.root.name === 'Through service' ? 'ServiceDoor' : 'Joinery';
                plane.inscription = { id: [this.area, source, x, y, z].join('/'), area: this.area,
                    source, surface: this.root.name, lines };
            }
            texture.needsUpdate = true;
        };
        paint();
        return paint;
    }

    finish() {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
        geometry.setIndex(this.indices);
        geometry.computeVertexNormals();
        const material = new THREE.MeshStandardMaterial({
            vertexColors: true,
            flatShading: true,
            roughness: 0.72
        });
        this.root.add(new THREE.Mesh(geometry, material));
        return this.root;
    }
}

export function releaseFittings(group) {
    group.traverse(node => {
        node.geometry?.dispose();
        node.material?.map?.dispose();
        node.material?.dispose();
    });
}

const OAK = 0x72452b;
const EDGE = 0xb78246;

function glass(ctx, w, h) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#aec9df');
    sky.addColorStop(0.6, '#f9f3df');
    sky.addColorStop(1, '#c1c1af');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(60,65,65,.43)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -h; x < w + h; x += 65) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h * 0.63, h);
        ctx.moveTo(x, 0);
        ctx.lineTo(x - h * 0.63, h);
    }
    ctx.stroke();
}

// Opaque ground glass lends light across interior walls without a false exit.
function classroom(kit, latin) {
    // The active lesson owns the slate and writing on this wall.
    const gx = latin ? 57.6 : 29.76;
    const gz = latin ? 73.75 : 41.4;
    const gy = latin ? 3.08 : 3.48;
    const gw = latin ? 4.12 : 3.66;
    const gh = 0.78;
    kit.panel(gx, gy, gz, latin ? 0 : -Math.PI / 2, gw, gh, glass);
    const frame = (u, v, width, height, depth, c) => {
        if (latin) {
            kit.block(gx + u, gy + v, gz, width, height, depth, c);
        } else {
            kit.block(gx, gy + v, gz + u, depth, height, width, c);
        }
    };
    for (let i = -2; i <= 2; i++) {
        frame((i * gw) / 4, 0, i % 2 ? 0.046 : 0.084, gh + 0.12, 0.15, 0x796044);
    }
    for (const i of [-1, 0, 1]) {
        frame(0, (i * gh) / 2, gw + 0.17, 0.067, 0.18, OAK);
    }
    frame(0, -gh / 2 - 0.07, gw + 0.32, 0.076, 0.31, 0xb59368);
    if (!latin) {
        // Left behind mid-proof. Keep the walking aisle clear.
        for (const [px, pz] of [
            [24, 40.5],
            [28, 42.25],
            [28, 40.5]
        ]) {
            kit.block(px, 0.887, pz, 0.36, 0.008, 0.258, 0xede0be);
            for (let k = 0; k < 5; k++) {
                kit.block(px, 0.892, pz + 0.04 * k - 0.076, 0.225 - k * 0.021, 0.002, 0.005, 0x776e5c);
            }
            kit.block(px - 0.23, 0.898, pz, 0.012, 0.012, 0.17, 0xc48322);
        }
    }
}

export function dressArea(id, platforms) {
    const kit = new Joinery('Morning joinery');
    kit.area = id;
    if (id === 'west-cloister') {
        // Follow the two actual masonry runs. A continuous course across
        // the last bay would leave stone suspended through the court gate.
        for (const wall of platforms.filter(p => p.name.startsWith('Parapet coping '))) {
            const count = Math.ceil(wall.depth);
            const length = wall.depth / count;
            for (let j = 0; j < count; j++) {
                const z = wall.z - wall.depth / 2 + (j + 0.5) * length;
                kit.block(wall.x, wall.y + 0.025, z, wall.width + 0.044, 0.064, length - 0.02,
                    j % 2 ? 0xbba585 : 0xb7a285, 0.008);
            }
        }
        for (let i = 0; i <= 7; i++) {
            const z = 4 + 4 * i;
            for (const [y, w, h, d, color] of [
                [1.49, 0.82, 0.12, 0.62, 0x89745c],
                [2.49, 0.76, 0.08, 0.56, 0x74634e],
                [2.555, 0.89, 0.075, 0.73, 0xd1bca0],
                [2.84, 0.96, 0.091, 0.79, 0xcab49a]
            ]) {
                kit.block(4.92, y, z, w, h, d, color, 0.02);
            }
        }
        for (let i = 0; i < 28; i++) {
            if (i === 18 || i === 19) {
                continue;
            }
            kit.block(0.127, 0.115, 4.5 + i, 0.21, 0.23, 0.993, i % 2 ? 0x948570 : 0x978873);
            kit.block(0.142, 0.244, 4.5 + i, 0.24, 0.047, 0.995, 0xb3a48c, 0.009);
        }
    } else if (id === 'gatehouse') {
        for (const x of [-18, -10]) {
            for (const z of [-6, -15.55]) {
                kit.block(x, 0.29, z, 0.83, 0.58, 0.97, 0x857260);
                for (const y of [0.09, 0.583, 3.81, 4.04]) {
                    kit.block(x, y, z, 0.91, 0.104, 1.04, 0xbfa57c, 0.025);
                }
                for (const side of [-1, 1]) {
                    kit.block(x + side * 0.334, 2.18, z, 0.04, 3.04, 0.54, 0xc9b18c);
                }
            }
        }
    } else if (id === 'east-range') {
        classroom(kit, false);
        // The upper link bears onto the two solid cheeks of the court passage.
        for (const x of [25.22, 27.6, 30.07]) {
            for (let i = 0; i < 5; i++) {
                kit.block(
                    x,
                    2.24 + i * 0.093,
                    32.35 + i * 0.15,
                    0.33 + i * 0.036,
                    0.092,
                    0.45 + i * 0.31,
                    0xa89170,
                    0.009
                );
            }
        }
        kit.block(27.68, 2.648, 33.56, 5.51, 0.123, 0.65, 0x9c8568);
        kit.block(27.68, 2.725, 33.6, 5.62, 0.06, 0.68, 0xc5b08b);
    } else if (id === 'north-teaching') {
        classroom(kit, true);
        for (const x of [61.28, 64.72]) {
            kit.block(x, 1.435, 73.39, 0.172, 2.87, 0.29, OAK);
            for (const y of [0.11, 2.75]) {
                kit.block(x, y, 73.39, 0.26, 0.22, 0.36, EDGE);
            }
        }
        kit.block(63, 2.91, 73.37, 3.74, 0.155, 0.34, OAK);
    } else {
        return;
    }
    return kit.finish();
}
