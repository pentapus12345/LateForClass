const CELL_SIZE = 2;
const PLANE_TOLERANCE = .001;
const MIN_PATCH = .012;

class SpatialGrid {
    #cells = new Map();

    *keys(bounds) {
        const min = bounds.min.toArray().map(value => Math.floor(value / CELL_SIZE));
        const max = bounds.max.toArray().map(value => Math.floor(value / CELL_SIZE));
        for (let x = min[0]; x <= max[0]; x++) {
            for (let y = min[1]; y <= max[1]; y++) {
                for (let z = min[2]; z <= max[2]; z++) {
                    yield x + ',' + y + ',' + z;
                }
            }
        }
    }

    insert(entry) {
        for (const key of this.keys(entry.bounds)) {
            if (!this.#cells.has(key)) {
                this.#cells.set(key, []);
            }
            this.#cells.get(key).push(entry);
        }
    }

    query(bounds) {
        const result = new Set();
        for (const key of this.keys(bounds)) {
            for (const entry of this.#cells.get(key) ?? []) {
                if (entry.bounds.intersectsBox(bounds)) {
                    result.add(entry);
                }
            }
        }
        return result;
    }
}

function turn(a, b, c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function clipTriangle(subject, clip) {
    const winding = Math.sign(turn(...clip));
    for (const [i, start] of clip.entries()) {
        const end = clip[(i + 1) % clip.length];
        const result = [];
        for (const [j, from] of subject.entries()) {
            const to = subject[(j + 1) % subject.length];
            const before = turn(start, end, from) * winding;
            const after = turn(start, end, to) * winding;
            if (before >= 0) {
                result.push(from);
            }
            if ((before < 0) !== (after < 0)) {
                const fraction = before / (before - after);
                result.push(from.map((value, k) => value + (to[k] - value) * fraction));
            }
        }
        subject = result;
    }
    return subject;
}

function coplanarPatch(a, b) {
    // Opposed faces are normal where two solid volumes meet.
    if (a.normal.dot(b.normal) < .9999 ||
        b.vertices.some(point => Math.abs(a.normal.dot(point) - a.plane) > PLANE_TOLERANCE)) {
        return null;
    }
    const axis = a.axes;
    const project = face => face.vertices.map(point => [point[axis[0]], point[axis[1]]]);
    const polygon = clipTriangle(project(a), project(b));
    const area = Math.abs(polygon.slice(1, -1).reduce((sum, point, i) =>
        sum + turn(polygon[0], point, polygon[i + 2]) / 2, 0)) / Math.abs(a.normal[axis[2]]);
    if (area < MIN_PATCH) {
        return null;
    }
    const point = a.vertices[0].clone();
    for (const [i, coordinate] of axis.slice(0, 2).entries()) {
        point[coordinate] = polygon.reduce((sum, vertex) => sum + vertex[i], 0) / polygon.length;
    }
    point[axis[2]] = (a.plane - a.normal[axis[0]] * point[axis[0]] -
        a.normal[axis[1]] * point[axis[1]]) / a.normal[axis[2]];
    return { point, area };
}

function meshFaces(THREE, meshes) {
    const faces = [];
    const triangle = new THREE.Triangle();
    for (const source of meshes) {
        const { mesh, material } = source;
        const { geometry } = mesh;
        const position = geometry.getAttribute('position');
        const index = geometry.getIndex();
        const count = index?.count ?? position.count;
        const start = Math.max(source.start, geometry.drawRange.start);
        const end = Math.min(source.end, geometry.drawRange.start + geometry.drawRange.count, count);
        for (let first = start; first + 2 < end; first += 3) {
            const vertices = [0, 1, 2].map(offset => new THREE.Vector3().fromBufferAttribute(
                position, index ? index.getX(first + offset) : first + offset).applyMatrix4(mesh.matrixWorld));
            triangle.set(...vertices);
            if (triangle.getArea() < .00005) {
                continue;
            }
            const normal = triangle.getNormal(new THREE.Vector3());
            const axes = ['x', 'y', 'z'].sort((a, b) => Math.abs(normal[a]) - Math.abs(normal[b]));
            faces.push({
                vertices, normal, axes, material, source, index: first / 3,
                plane: normal.dot(vertices[0]),
                bounds: new THREE.Box3().setFromPoints(vertices)
            });
        }
    }
    return faces;
}

// Queries use the segment AABB, followed by triangle intersections. Rendered
// probes respect material sidedness. Intrusion probes can test from either side.
function cast(THREE, grid, origin, target, filter = () => true, twoSided = false) {
    const bounds = new THREE.Box3().setFromPoints([origin, target]).expandByScalar(1e-6);
    const ray = new THREE.Ray(origin, target.clone().sub(origin).normalize());
    const far = origin.distanceTo(target);
    const hit = new THREE.Vector3();
    const results = [];
    for (const face of grid.query(bounds)) {
        if (!filter(face)) {
            continue;
        }
        const [a, b, c] = face.vertices;
        const { side } = face.material;
        const point = !twoSided && side === THREE.BackSide
            ? ray.intersectTriangle(c, b, a, true, hit)
            : ray.intersectTriangle(a, b, c, !twoSided && side !== THREE.DoubleSide, hit);
        if (point) {
            const distance = origin.distanceTo(point);
            if (distance <= far + 1e-6) {
                results.push({ face, distance, point: point.clone() });
            }
        }
    }
    return results.sort((a, b) => a.distance - b.distance);
}

module.exports = { SpatialGrid, cast, coplanarPatch, meshFaces, PLANE_TOLERANCE, MIN_PATCH };
