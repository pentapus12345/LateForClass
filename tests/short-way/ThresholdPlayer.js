class ThresholdPlayer extends Player {
    constructor(config) {
        super(config);
        this.camera.near = .005;
        this.camera.far = 85;
        this.camera.updateProjectionMatrix();
        this.crossings = 0;
    }

    spawn(space, position, lookAt) {
        this.space = space;
        this.crossings = 0;
        this.resetPosition(position, lookAt, space.level);
    }

    update(deltaTime) {
        // Player.update reuses the held-input heading until the next frame.
        this.frameYaw = 0;
        super.update(deltaTime, this);
    }

    getVerticalCollision(...args) {
        return this.space.level.getVerticalCollision(...args);
    }

    moveHorizontally(x, z) {
        const held = MOVEMENT_ACTIONS.some(action => this.pressedActions.has(action));
        const startYaw = this.frameYaw;
        const stride = new THREE.Vector3(x, 0, z);
        if (held && startYaw) {
            stride.applyAxisAngle(this.camera.up, startYaw);
            const velocity = this.velocity.clone().applyAxisAngle(this.camera.up, startYaw);
            this.velocity.copy(velocity);
        }

        this.moveAcrossAxis('x', stride.x);
        // X collision may already have transported us. Carry Z in the same new basis.
        const second = new THREE.Vector3(0, 0, stride.z)
            .applyAxisAngle(this.camera.up, this.frameYaw - startYaw);
        this.moveAcrossAxis('x', second.x);
        this.moveAcrossAxis('z', second.z);
    }

    moveAcrossAxis(axis, distance) {
        if (Math.abs(distance) <= THRESHOLD_EPSILON) {
            return;
        }

        const { playerHeight, playerRadius } = this.config;
        const start = this.position;
        const end = start.clone();
        end[axis] += distance;
        for (const mouth of this.space.mouths) {
            const hit = mouth.crossing(start, end, playerRadius, playerHeight);
            if (!hit || this.space.level.isBlocked(hit.point, playerRadius, playerHeight)) {
                continue;
            }
            const arrival = mouth.mapPoint(hit.point);
            if (mouth.destination.space.level.isBlocked(arrival, playerRadius, playerHeight)) {
                this.moveAlongAxis(axis, distance * hit.fraction, this.space.level);
                this.velocity[axis] = 0;
                return;
            }
            this.space = mouth.destination.space;
            this.position.copy(arrival);
            this.velocity.copy(mouth.mapDirection(this.velocity));
            this.turnCamera(mouth.yaw, 0);
            this.frameYaw += mouth.yaw;
            this.crossings++;

            const remainder = mouth.mapDirection(end.sub(hit.point));
            // Each Player physics substep is shorter than a capsule radius.
            // The fixture's two mouths in a space are metres apart.
            super.moveHorizontally(remainder.x, remainder.z, this.space.level);
            return;
        }

        this.moveAlongAxis(axis, distance, this.space.level);
    }
}
