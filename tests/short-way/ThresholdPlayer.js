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
        super.update(deltaTime, this);
    }

    getVerticalCollision(...args) {
        return this.space.level.getVerticalCollision(...args);
    }

    getStepHeight(...args) {
        return this.space.level.getStepHeight(...args);
    }

    isBlocked(...args) {
        return this.space.level.isBlocked(...args);
    }

    crossThreshold(player, axis, distance) {
        const before = this.space;
        const yaw = moveThroughThreshold(this, player, axis, distance, this);
        if (this.space !== before) {
            this.crossings++;
        }
        return yaw;
    }
}
