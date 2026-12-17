export class SelfSighting {
    constructor() {
        this.figure = new THREE.Group();
        this.figure.name = 'SHORT WAY player reflection';
        const cloth = new THREE.MeshLambertMaterial({ color: '#293647' });
        const trousers = new THREE.MeshLambertMaterial({ color: '#3a3636' });
        const leather = new THREE.MeshLambertMaterial({ color: '#694531' });
        const linen = new THREE.MeshLambertMaterial({ color: '#d3bd99' });
        const braid = new THREE.MeshLambertMaterial({ color: '#73373a' });
        const cap = new THREE.MeshLambertMaterial({ color: '#26272a' });
        this.materials = [cloth, trousers, leather, linen, braid, cap];
        const piece = (geometry, material, x, y, z) => {
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(x, y, z);
            this.figure.add(mesh);
            return mesh;
        };
        const box = (w, h, d, material, x, y, z) => piece(new THREE.BoxGeometry(w, h, d), material, x, y, z);
        this.legs = [-.095, .095].map(x => {
            const hip = new THREE.Group();
            hip.position.set(x, .83, 0);
            hip.add(box(.14, .78, .16, trousers, 0, -.39, 0),
                box(.14, .11, .25, cap, 0, -.765, -.06));
            this.figure.add(hip);
            return hip;
        });
        box(.38, .59, .22, cloth, 0, 1.11, 0);
        box(.125, .19, .034, linen, 0, 1.29, -.114);
        box(.034, .19, .023, braid, 0, 1.27, -.135);
        const head = piece(new THREE.SphereGeometry(.112, 10, 6), linen, 0, 1.55, 0);
        head.scale.set(.88, 1.14, .87);
        piece(new THREE.CylinderGeometry(.107, .123, .068, 12), cap, 0, 1.66, 0);
        box(.188, .021, .095, cap, 0, 1.63, -.084);
        const strap = box(.043, .58, .024, leather, 0, 1.12, -.136);
        strap.rotation.z = -.49;
        box(.22, .28, .18, leather, -.17, .91, .11);
        box(.231, .072, .196, leather, -.17, 1.02, .11);
        this.arms = [-.235, .235].map(x => {
            const shoulder = new THREE.Group();
            shoulder.position.set(x, 1.37, 0);
            shoulder.add(box(.12, .45, .15, cloth, 0, -.219, 0),
                box(.09, .10, .106, linen, 0, -.47, 0));
            this.figure.add(shoulder);
            return shoulder;
        });
        this.resetMotion();
    }

    resetMotion() {
        this.phase = 0;
        for (const limb of [...this.arms, ...this.legs]) {
            limb.rotation.set(0, 0, 0);
        }
    }

    updateMotion(player, before, seconds) {
        if (seconds <= 0) {
            return;
        }
        const { position, yaw, isGrounded, velocity } = player;
        const dx = position.x - before.x;
        const dz = position.z - before.z;
        const distance = Math.hypot(dx, dz);
        const stepReach = player.config.moveSpeed * seconds;
        // A portal crossing is a change of frame, not a stride.
        if (distance > stepReach + .03) {
            this.resetMotion();
            return;
        }
        const forward = -dx * Math.sin(yaw) - dz * Math.cos(yaw);
        const lateral = dx * Math.cos(yaw) - dz * Math.sin(yaw);
        const pace = Math.min(distance / stepReach, 1);
        if (isGrounded) {
            this.phase += distance * (forward < 0 ? -2.5 : 2.5);
        }
        const stride = isGrounded ? Math.sin(this.phase) * pace : 0;
        const forwardShare = distance > 0 ? Math.abs(forward) / distance : 0;
        const sidewaysShare = distance > 0 ? lateral / distance : 0;
        const tuck = isGrounded ? 0 : Math.max(.12, .29 + velocity.y * .033);
        this.legs[0].rotation.set(.48 * stride * forwardShare - tuck, 0, .15 * stride * sidewaysShare);
        this.legs[1].rotation.set(-.48 * stride * forwardShare - tuck * .62, 0, -.15 * stride * sidewaysShare);
        this.arms[0].rotation.x = -.23 * stride + tuck * .3;
        this.arms[1].rotation.x = .23 * stride + tuck * .3;
    }

    draw(scene, player, render) {
        this.figure.position.copy(player.position);
        this.figure.rotation.y = player.yaw;
        scene.add(this.figure);
        try {
            render();
        } finally {
            scene.remove(this.figure);
        }
    }

    dispose() {
        this.figure.traverse(object => object.geometry?.dispose());
        this.materials.forEach(material => material.dispose());
    }
}
