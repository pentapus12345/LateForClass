const THRESHOLD_EPSILON = 1e-7;

class Threshold {
    constructor({ space, x, y = 0, z, normalX, normalZ, width, height }) {
        this.space = space;
        this.origin = new THREE.Vector3(x, y, z);
        this.normal = new THREE.Vector3(normalX, 0, normalZ).normalize();
        this.right = new THREE.Vector3(this.normal.z, 0, -this.normal.x);
        this.up = new THREE.Vector3(0, 1, 0);
        this.width = width;
        this.height = height;
    }

    connect(other) {
        this.destination = other;
        const inward = other.normal.clone().negate();
        this.yaw = Math.atan2(inward.x, inward.z) - Math.atan2(this.normal.x, this.normal.z);
    }

    distance(point) {
        return this.normal.dot(point) - this.normal.dot(this.origin);
    }

    mapDirection(direction) {
        return direction.clone().applyAxisAngle(this.up, this.yaw);
    }

    mapPoint(point) {
        return this.mapDirection(point.clone().sub(this.origin)).add(this.destination.origin);
    }

    crossing(start, end, radius, height) {
        const before = this.distance(start);
        const after = this.distance(end);
        if (before > THRESHOLD_EPSILON || after <= THRESHOLD_EPSILON ||
            after - before <= THRESHOLD_EPSILON) {
            return null;
        }
        const fraction = Math.max(0, -before / (after - before));
        const point = start.clone().lerp(end, fraction);
        const local = point.clone().sub(this.origin);
        return Math.abs(local.dot(this.right)) + radius <= this.width / 2 + THRESHOLD_EPSILON &&
            local.y >= -THRESHOLD_EPSILON && local.y + height <= this.height + THRESHOLD_EPSILON
            ? { point, fraction } : null;
    }

    corners() {
        return [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([side, top]) =>
            this.origin.clone().addScaledVector(this.right, side * this.width / 2)
                .addScaledVector(this.up, top * this.height));
    }
}
