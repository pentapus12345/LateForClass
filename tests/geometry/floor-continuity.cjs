// Walk the connected ground plane in ten-centimetre increments. Start on
// public floors on both sides of closed doors. Isolated scenery (e.g. the
// gardens behind the outer wall) cannot turn into a false fall report.
function checkGround(world, config) {
    const { playerRadius: radius, playerHeight, maxStepHeight } = config;
    const bins = new Map();
    const key = (x, z) => x + z * 4096;
    for (const level of world.active.values()) {
        for (const wall of level.solids) {
            if (wall.minY > playerHeight + maxStepHeight || wall.maxY < -2 * maxStepHeight) {
                continue;
            }
            for (let x = Math.floor(wall.minX - radius); x <= wall.maxX + radius; x++) {
                for (let z = Math.floor(wall.minZ - radius); z <= wall.maxZ + radius; z++) {
                    const cell = key(x, z);
                    if (!bins.has(cell)) {
                        bins.set(cell, []);
                    }
                    bins.get(cell).push(wall);
                }
            }
        }
    }
    const queue = [
        [-16, -9], [2, 20], [8, 30], [26, 35], [26, 40], [48, 45],
        [63, 61], [63, 77], [60, 88], [64, 35], [70, 19], [16.24, 27.02]
    ].map(([x, z]) => [10 * x, 10 * z].map(Math.round));
    const mouths = world.shortWay.hall.mouths;
    const visited = new Set();
    const gaps = [];
    let supported = 0;
    for (let i = 0; i < queue.length; i++) {
        const [ix, iz] = queue[i];
        const id = key(ix, iz);
        if (visited.has(id)) {
            continue;
        }
        visited.add(id);
        const x = ix / 10;
        const z = iz / 10;
        // At the Hall exit the player crosses into SHORT WAY's local space.
        if (mouths.some(mouth => {
            const point = { x, y: 0, z };
            const depth = mouth.distance(point);
            const offset = mouth.right.dot(point) - mouth.right.dot(mouth.origin);
            return depth >= 0 && depth <= .1 && Math.abs(offset) <= mouth.width / 2;
        })) {
            continue;
        }
        const cell = bins.get(key(Math.floor(x), Math.floor(z))) ?? [];
        let floor = -Infinity;
        let ceiling = Infinity;
        for (const wall of cell) {
            if (wall.overlapsFootprint({ x, z }, radius)) {
                if (wall.maxY <= maxStepHeight) {
                    floor = Math.max(floor, wall.maxY);
                } else {
                    ceiling = Math.min(ceiling, wall.minY);
                }
            }
        }
        if (ceiling < (Number.isFinite(floor) ? floor : -maxStepHeight) + playerHeight) {
            continue;
        }
        if (!Number.isFinite(floor)) {
            gaps.push([x, z]);
            continue;
        }
        // The lower flights continue below this ground-plane sweep.
        // Require an actual next tread before handing off to the stair tests.
        if (floor < -maxStepHeight) {
            continue;
        }
        supported++;
        queue.push([ix - 1, iz], [ix + 1, iz], [ix, iz + 1], [ix, iz - 1]);
    }
    return { supported, gaps };
}

module.exports = { checkGround };
