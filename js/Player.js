const MOVEMENT_ACTIONS = ['moveForward', 'moveBack', 'moveLeft', 'moveRight'];
const BASE_MOUSE_SENSITIVITY = 0.002;
const MAX_PITCH = Math.PI / 2 - 0.01;
const FULL_TURN = 2 * Math.PI;
const MAX_PHYSICS_STEP = 1 / 120;

class Player {
    constructor(config, controlSettings = DEFAULT_CONTROL_SETTINGS) {
        this.config = config;
        this.controlSettings = controlSettings;
        this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
        this.yaw = 0;
        this.pitch = 0;
        this.updateCameraRotation();
        this.position = new THREE.Vector3();
        this.velocity = new THREE.Vector3();
        this.pressedActions = new Set();
        this.isGrounded = false;
    }

    resizeCamera(width, height) {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }

    resetPosition(start, lookAt, level) {
        this.clearInput();
        this.seatDrop = 0;
        this.velocity.y = 0;
        this.position.set(start.x, start.y, start.z);
        const { playerRadius, playerHeight } = this.config;
        const supportY = level.getVerticalCollision(this.position, start.y, playerRadius, playerHeight);
        this.isGrounded = supportY !== null;
        this.position.y = supportY ?? start.y;
        this.updateCameraPosition();

        this.yaw = 0;
        this.pitch = 0;
        if (lookAt) {
            const directionX = lookAt.x - this.camera.position.x;
            const directionY = lookAt.y - this.camera.position.y;
            const directionZ = lookAt.z - this.camera.position.z;
            const horizontalLength = Math.hypot(directionX, directionZ);
            // A vertical target has no horizontal heading. Use the default yaw.
            this.yaw = horizontalLength > 0 ? Math.atan2(-directionX, -directionZ) : 0;
            this.pitch = Math.atan2(directionY, horizontalLength);
        }
        this.updateCameraRotation();
    }

    updateCameraPosition() {
        this.camera.position.set(
            this.position.x,
            this.position.y + this.config.cameraHeight - (this.seatDrop || 0),
            this.position.z
        );
    }

    updateCameraRotation() {
        this.yaw %= FULL_TURN;
        this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch));
        this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
    }

    clearInput() {
        this.jumpBuffer = 0;
        this.grace = 0;
        this.deck = null;
        this.launch = null;
        this.pressedActions.clear();
        this.velocity.x = 0;
        this.velocity.z = 0;
    }

    pressAction(action) {
        if (action !== 'jump') {
            this.pressedActions.add(action);
        } else if (this.isGrounded || this.grace > 0) {
            const { gravity, jumpHeight } = this.config;
            this.velocity.y = Math.sqrt(2 * gravity * jumpHeight);
            this.isGrounded = false;
            this.launch = this.deck;
            this.grace = this.jumpBuffer = 0;
        } else if (this.velocity.y < 0) {
            this.jumpBuffer = .115;
        }
    }

    releaseAction(action) {
        this.pressedActions.delete(action);
    }

    onMouseMove(event) {
        const { mouseLook, mouseSensitivity, invertMouseY } = this.controlSettings;
        if (mouseLook) {
            const sensitivity = BASE_MOUSE_SENSITIVITY * mouseSensitivity;
            this.turnCamera(-event.movementX * sensitivity, event.movementY * sensitivity * (invertMouseY ? 1 : -1));
        }
    }

    turnCamera(yaw, pitch) {
        this.yaw += yaw;
        this.pitch += pitch;
        this.updateCameraRotation();
    }

    inputAxis(positive, negative) {
        return Number(this.pressedActions.has(positive)) - Number(this.pressedActions.has(negative));
    }

    updateKeyboardLook(deltaTime) {
        if (!this.controlSettings.keyboardLook) {
            return 0;
        }
        const angle = this.controlSettings.keyboardLookSpeed * Math.PI / 180 * deltaTime;
        const yaw = this.inputAxis('lookLeft', 'lookRight') * angle;
        const pitch = this.inputAxis('lookUp', 'lookDown') * angle;
        if (yaw || pitch) {
            this.turnCamera(yaw, pitch);
        }
        return yaw;
    }

    update(deltaTime, level) {
        if (deltaTime <= 0) {
            return;
        }

        this.transportX = this.transportZ = 0;
        const yawChange = this.updateKeyboardLook(deltaTime);
        const strafe = this.inputAxis('moveRight', 'moveLeft');
        const forward = this.inputAxis('moveForward', 'moveBack');
        const inputLength = Math.hypot(strafe, forward);
        const hasMovementInput = MOVEMENT_ACTIONS.some(action => this.pressedActions.has(action));
        if (inputLength > 0) {
            const speed = this.config.moveSpeed / inputLength;
            // Walk along the middle heading of a continuous keyboard turn.
            const heading = this.yaw - yawChange / 2;
            const sin = Math.sin(heading);
            const cos = Math.cos(heading);
            this.velocity.x = (strafe * cos - forward * sin) * speed;
            this.velocity.z = (-strafe * sin - forward * cos) * speed;
        } else if (hasMovementInput) {
            this.velocity.x = 0;
            this.velocity.z = 0;
        }

        let { x: desiredX, z: desiredZ } = this.velocity;
        // Interleave horizontal and vertical motion. Small steps preserve wall
        // sliding and resolve platform edges while entering or leaving a footprint.
        const distance = Math.hypot(desiredX, desiredZ) * deltaTime;
        const maxStepDistance = this.config.playerRadius / 2;
        const steps = Math.ceil(Math.max(deltaTime / MAX_PHYSICS_STEP, distance / maxStepDistance));
        const stepTime = deltaTime / steps;
        const friction = hasMovementInput ? 0 : Math.max(0, this.config.friction);
        const damping = Math.exp(-friction * stepTime);
        // Integrate the decaying velocity over the whole step.
        const movementTime = friction > 0 ? -Math.expm1(-friction * stepTime) / friction : stepTime;

        for (let step = 0; step < steps; step++) {
            level.machines?.step(stepTime, this);
            level.railway?.step(stepTime, this);
            this.jumpBuffer = Math.max(0, this.jumpBuffer - stepTime);
            this.grace = Math.max(0, this.grace - stepTime);
            if (hasMovementInput) {
                this.velocity.x = desiredX;
                this.velocity.z = desiredZ;
            }
            const turn = this.moveHorizontally(this.velocity.x * movementTime + (this.launch?.x || 0) * stepTime,
                this.velocity.z * movementTime + (this.launch?.z || 0) * stepTime, level);
            if (hasMovementInput && turn) {
                const cos = Math.cos(turn);
                const sin = Math.sin(turn);
                [desiredX, desiredZ] = [desiredX * cos + desiredZ * sin, desiredZ * cos - desiredX * sin];
            }
            const grounded = this.isGrounded;
            this.moveVertically(stepTime, level);
            if (this.isGrounded) {
                this.grace = 0;
                this.launch = null;
                if (this.jumpBuffer > 0) {
                    this.pressAction('jump');
                }
            } else if (grounded) {
                this.grace = .09;
            }
            this.velocity.x *= damping;
            this.velocity.z *= damping;
        }
        this.updateCameraPosition();
    }

    moveHorizontally(displacementX, displacementZ, level) {
        const { playerRadius, playerHeight, maxStepHeight } = this.config;
        const { x, z } = this.position;
        const firstTurn = this.moveAlongAxis('x', displacementX, level);
        const nextX = firstTurn ? displacementZ * Math.sin(firstTurn) : 0;
        const nextZ = firstTurn ? displacementZ * Math.cos(firstTurn) : displacementZ;
        const secondTurn = this.moveAlongAxis('x', nextX, level);
        const lastTurn = this.moveAlongAxis('z', nextZ, level);

        // Follow a nearby lower tread while grounded. A larger drop uses gravity.
        if (this.isGrounded && (this.position.x !== x || this.position.z !== z)) {
            const supportY = level.getVerticalCollision(
                this.position, this.position.y - maxStepHeight, playerRadius, playerHeight
            );
            this.position.y = supportY ?? this.position.y;
        }
        return firstTurn + secondTurn + lastTurn;
    }

    moveAlongAxis(axis, displacement, level, allowThreshold = true) {
        if (!displacement) {
            return 0;
        }
        if (allowThreshold) {
            const turn = level.crossThreshold?.(this, axis, displacement);
            if (turn != null) {
                return turn;
            }
        }
        const { playerRadius, playerHeight, maxStepHeight } = this.config;
        const position = this.position;
        const previous = position[axis];
        const target = previous + displacement;
        position[axis] = target;
        if (!level.isBlocked(position, playerRadius, playerHeight)) {
            return 0;
        }

        const stepY = this.isGrounded ? level.getStepHeight(position, playerRadius, playerHeight, maxStepHeight) : null;
        position[axis] = previous;
        if (stepY !== null && this.tryStepUp(axis, target, stepY, level)) {
            return 0;
        }
        this.velocity[axis] = 0;
        return 0;
    }

    tryStepUp(axis, target, stepY, level) {
        const { playerRadius, playerHeight } = this.config;
        const position = this.position;
        const { y } = position;
        const support = level.getVerticalCollision(position, y, playerRadius, playerHeight);
        const headContact = level.getVerticalCollision(position, stepY, playerRadius, playerHeight);
        if (support === null || (headContact !== null && headContact < stepY)) {
            return false;
        }

        const previous = position[axis];
        position.y = stepY;
        position[axis] = target;
        if (!level.isBlocked(position, playerRadius, playerHeight)) {
            return true;
        }
        position.y = y;
        position[axis] = previous;
        return false;
    }

    moveVertically(stepTime, level) {
        const { gravity, playerRadius, playerHeight } = this.config;
        let fallTime = stepTime;

        if (this.velocity.y > 0) {
            // Sweep the ascent and descent separately so a step spanning the
            // apex still detects a ceiling reached before the player falls.
            const riseTime = Math.min(stepTime, this.velocity.y / gravity);
            const targetY = this.position.y + (this.velocity.y - gravity * riseTime / 2) * riseTime;
            const ceilingY = level.getVerticalCollision(this.position, targetY, playerRadius, playerHeight);
            this.isGrounded = false;

            if (ceilingY === null) {
                this.position.y = targetY;
                this.velocity.y = Math.max(0, this.velocity.y - gravity * riseTime);
                fallTime -= riseTime;
            } else {
                const riseDistance = Math.max(0, ceilingY - this.position.y);
                const impactSpeed = Math.sqrt(Math.max(0, this.velocity.y ** 2 - 2 * gravity * riseDistance));
                fallTime -= 2 * riseDistance / (this.velocity.y + impactSpeed);
                this.position.y = ceilingY;
                this.velocity.y = 0;
            }
        }

        if (fallTime > 0) {
            const targetY = this.position.y + (this.velocity.y - gravity * fallTime / 2) * fallTime;
            const floorY = level.getVerticalCollision(this.position, targetY, playerRadius, playerHeight);
            this.isGrounded = floorY !== null;
            this.position.y = floorY ?? targetY;
            this.velocity.y = this.isGrounded ? 0 : this.velocity.y - gravity * fallTime;
        }
    }
}
