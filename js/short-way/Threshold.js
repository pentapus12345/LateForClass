const THRESHOLD_EPSILON = 1e-7;

class Threshold {
    constructor({ space, x, y = 0, z, normalX, normalZ, width, height, spring }) {
        this.space = space;
        this.origin = new THREE.Vector3(x, y, z);
        this.normal = new THREE.Vector3(normalX, 0, normalZ).normalize();
        this.right = new THREE.Vector3(this.normal.z, 0, -this.normal.x);
        this.up = new THREE.Vector3(0, 1, 0);
        this.width = width;
        this.height = height;
        this.spring = spring;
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
        const side = Math.abs(local.dot(this.right)) + radius;
        const crown = this.spring === undefined ? this.height : this.spring +
            (this.height - this.spring) * Math.sqrt(Math.max(0, 1 - (2 * side / this.width) ** 2));
        return side <= this.width / 2 + THRESHOLD_EPSILON &&
            local.y >= -THRESHOLD_EPSILON && local.y + height <= crown + THRESHOLD_EPSILON
            ? { point, fraction } : null;
    }

    corners() {
        return [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([side, top]) =>
            this.origin.clone().addScaledVector(this.right, side * this.width / 2)
                .addScaledVector(this.up, top * this.height));
    }
}

// Called by Player's existing axis sweep. The active collision space changes
// before we spend the part of the stride left over beyond the plane.
function moveThroughThreshold(link, player, axis, distance, collision) {
    const { playerRadius, playerHeight } = player.config;
    const start = player.position;
    const end = start.clone();
    end[axis] += distance;
    for (const mouth of link.space.apertureMouths ?? link.space.mouths) {
        if (mouth.exitOnly || mouth.enabled?.() === false) {
            continue;
        }
        const hit = mouth.crossing(start, end, playerRadius, playerHeight);
        if (!hit || collision.isBlocked(hit.point, playerRadius, playerHeight)) {
            continue;
        }
        const arrival = mouth.mapPoint(hit.point);
        if (mouth.ready?.() === false ||
            (mouth.destination.collision ?? mouth.destination.space.level).isBlocked(arrival, playerRadius, playerHeight)) {
            player.velocity[axis] = 0;
            return 0;
        }
        link.space = mouth.destination.space;
        mouth.onCross?.();
        start.copy(arrival);
        player.velocity.copy(mouth.mapDirection(player.velocity));
        player.grace = player.jumpBuffer = 0;
        player.deck = player.launch = null;
        player.turnCamera(mouth.yaw, 0);
        const remainder = mouth.mapDirection(end.sub(hit.point));
        // One physics substep cannot span the distance between two mouths.
        player.moveAlongAxis('x', remainder.x, collision, false);
        player.moveAlongAxis('z', remainder.z, collision, false);
        return mouth.yaw;
    }
    return null;
}
