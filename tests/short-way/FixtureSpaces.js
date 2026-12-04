const PASSAGE_LENGTH = 7;
const DOOR_WIDTH = 2.44;
const DOOR_HEIGHT = 2.88;

function createFixtureSpaces(config, draw = true) {
    function space(id, background) {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(background);
        scene.add(new THREE.HemisphereLight(0xfff0d4, 0x87878b, 1.0));
        const light = new THREE.DirectionalLight(0xffefd1, .52);
        light.position.set(-2, 7, -4);
        scene.add(light);
        return { id, scene, mouths: [], level: new Level({}, config) };
    }

    const hall = space('hall', 0xf0dfc7);
    const passage = space('passage', 0xe8cfac);

    function mouth(room, x, z, normalX, normalZ) {
        const item = new Threshold({
            space: room, x, z, normalX, normalZ, width: DOOR_WIDTH, height: DOOR_HEIGHT
        });
        room.mouths.push(item);
        return item;
    }

    const north = mouth(hall, 2.85, 6, 0, 1);
    const east = mouth(hall, 7, 2.15, 1, 0);
    const near = mouth(passage, 0, 0, 0, -1);
    const far = mouth(passage, 0, PASSAGE_LENGTH, 0, 1);
    north.connect(near);
    near.connect(north);
    east.connect(far);
    far.connect(east);

    const materials = new Map();
    function box(room, x0, x1, y0, y1, z0, z1, color, solid = false) {
        const bounds = { x: (x0 + x1) / 2, y: y0, z: (z0 + z1) / 2,
            width: x1 - x0, height: y1 - y0, depth: z1 - z0 };
        if (solid) {
            room.level.solids.push(new Wall(bounds));
        }
        if (!draw) {
            return null;
        }
        if (!materials.has(color)) {
            materials.set(color, new THREE.MeshLambertMaterial({ color }));
        }
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(bounds.width, bounds.height, bounds.depth),
            materials.get(color));
        mesh.position.set(bounds.x, y0 + bounds.height / 2, bounds.z);
        room.scene.add(mesh);
        return mesh;
    }

    function frame(room, entrance, left, right, surface, label) {
        const isX = entrance.normal.x !== 0;
        const side = isX ? entrance.normal.x : entrance.normal.z;
        const plane = isX ? entrance.origin.x : entrance.origin.z;
        const center = isX ? entrance.origin.z : entrance.origin.x;
        const lower = center - entrance.width / 2;
        const upper = center + entrance.width / 2;
        function section(a, b, low, high, thickness, color, solid) {
            const outer = solid ? plane : plane - side * .014;
            const start = Math.min(outer, plane - side * thickness);
            const end = Math.max(outer, plane - side * thickness);
            return isX ? box(room, start, end, low, high, a, b, color, solid)
                : box(room, a, b, low, high, start, end, color, solid);
        }
        if (room === hall) {
            section(left, lower, 0, 4.5, .23, surface, true);
            section(upper, right, 0, 4.5, .23, surface, true);
        }
        section(lower, upper, entrance.height, 4.5, .23, surface, true);
        section(lower - .16, lower + .004, 0, entrance.height, .29, 0x6d4932);
        section(upper - .004, upper + .16, 0, entrance.height, .29, 0x6d4932);
        section(lower - .16, upper + .16, entrance.height - .004, entrance.height + .19, .29, 0x6d4932);
        if (draw && label) {
            labelAt(room, label, entrance.origin.clone().addScaledVector(entrance.normal, -.25)
                .addScaledVector(entrance.up, 3.42), Math.atan2(-entrance.normal.x, -entrance.normal.z), .83, .43);
        }
    }

    function labelAt(room, text, position, angle, width, height, face = '#28332e', ink = '#f4e6bb') {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const context = canvas.getContext('2d');
        context.fillStyle = face;
        context.fillRect(0, 0, 512, 256);
        context.strokeStyle = ink;
        context.lineWidth = 6;
        context.strokeRect(10, 10, 492, 236);
        context.fillStyle = ink;
        context.font = 'bold 120px Georgia';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(text, 256, 131, 460);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(width, height),
            new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) }));
        sign.position.copy(position);
        sign.rotation.y = angle;
        room.scene.add(sign);
    }

    function floor(room, x0, x1, z0, z1, columns, rows, palette) {
        room.level.solids.push(new Wall({ x: (x0 + x1) / 2, y: -.15, z: (z0 + z1) / 2,
            width: x1 - x0, height: .15, depth: z1 - z0 }));
        if (!draw) {
            return;
        }
        // One tiled surface avoids competing depths when viewed edge-on through a portal.
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const context = canvas.getContext('2d');
        context.fillStyle = '#' + palette[0].toString(16);
        context.fillRect(0, 0, 128, 128);
        for (let row = 0; row < 2; row++) {
            for (let column = 0; column < 2; column++) {
                context.fillStyle = '#' + palette[1 + (row + column) % 2].toString(16);
                context.fillRect(column * 64 + 1, row * 64 + 1, 62, 62);
            }
        }
        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(columns / 2, rows / 2);
        texture.anisotropy = 4;
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2),
            new THREE.MeshLambertMaterial({ map: texture }));
        mesh.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
        room.scene.add(mesh);
    }

    const plaster = 0xbd9f7c;
    const timber = 0x634333;
    floor(hall, -7, 7, -6, 6, 14, 12, [0x82705d, 0xc0a784, 0xa68e73]);
    box(hall, -7, 7, 4.46, 4.6, -6, 6, 0xa48c73, true);
    box(hall, -7, 7, 0, 4.5, -6, -5.77, plaster, true);
    box(hall, -7, -6.77, 0, 4.5, -6, 6, plaster, true);
    frame(hall, north, -7, 7, plaster, 'N');
    frame(hall, east, -6, 6, plaster, 'E');
    for (const z of [-4.7, -2.2, .3, 2.8, 5.3]) {
        box(hall, -6.78, 6.78, 4.15, 4.48, z - .12, z + .12, timber);
    }
    box(hall, -6.77, 6.77, 0, 1.04, -5.77, -5.695, timber);
    box(hall, -6.77, -6.695, 0, 1.04, -5.77, 5.77, timber);
    box(hall, -6.77, 1.47, 0, 1.04, 5.695, 5.77, timber);
    box(hall, 4.23, 6.77, 0, 1.04, 5.695, 5.77, timber);
    box(hall, 6.695, 6.77, 0, 1.04, -5.77, .77, timber);
    box(hall, 6.695, 6.77, 0, 1.04, 3.53, 5.77, timber);
    for (const x of [-4.8, -2.5, -.2, 2.1, 4.4]) {
        box(hall, x - .71, x + .71, 1.32, 3.7, -5.77, -5.68, 0x725645);
        box(hall, x - .58, x + .58, 1.46, 3.55, -5.68, -5.64, 0xb1bac0);
        box(hall, x - .025, x + .025, 1.46, 3.55, -5.64, -5.61, 0x725645);
        box(hall, x - .58, x + .58, 2.45, 2.50, -5.64, -5.61, 0x725645);
    }

    const marker = { active: false, mesh: null };
    const markerPosition = new THREE.Vector3(-2.0, 0, -1.6);
    box(hall, -2.65, -1.35, 0, 2.35, -2.22, -.98, 0x674138, true);
    box(hall, -2.70, -1.30, 2.35, 2.53, -2.27, -.93, 0x966641);
    box(hall, -2.73, -1.27, 0, .22, -2.3, -.9, 0x8d6b50);
    if (draw) {
        labelAt(hall, 'XII', new THREE.Vector3(-2, 1.95, -.971), 0, .88, .85,
            '#9f6435', '#fff1c4');
        labelAt(hall, 'XII', new THREE.Vector3(-1.341, 1.95, -1.6), Math.PI / 2, .88, .85,
            '#9f6435', '#fff1c4');
        marker.mesh = box(hall, -2.34, -1.66, 2.55, 2.93, -1.94, -1.26, 0x325a54);
        marker.mesh.material = marker.mesh.material.clone();
    }

    floor(passage, -1.45, 1.45, 0, PASSAGE_LENGTH, 4, 10, [0x595a4d, 0x8d9487, 0x989a8d]);
    box(passage, -1.45, -1.22, 0, 4.5, 0, PASSAGE_LENGTH, 0xa0a48c, true);
    box(passage, 1.22, 1.45, 0, 4.5, 0, PASSAGE_LENGTH, 0xa0a48c, true);
    box(passage, -1.45, 1.45, 3.20, 3.37, 0, PASSAGE_LENGTH, 0xc9bea9, true);
    frame(passage, near, -1.45, 1.45, 0xa0a48c);
    frame(passage, far, -1.45, 1.45, 0xa0a48c);
    box(passage, -1.22, -1.17, 0, .89, .29, 6.71, 0x4d5c4a);
    box(passage, 1.17, 1.22, 0, .89, .29, 6.71, 0x4d5c4a);
    for (const z of [1.20, 3.50, 5.80]) {
        box(passage, -1.20, 1.20, 2.99, 3.21, z - .10, z + .10, timber);
        box(passage, -.28, .28, 2.94, 2.99, z - .065, z + .065, 0xffde9b);
    }

    function setMarker(active) {
        marker.active = active;
        marker.mesh?.material.color.setHex(active ? 0xd99341 : 0x325a54);
    }

    return { hall, passage, north, east, near, far, marker, markerPosition, setMarker };
}
