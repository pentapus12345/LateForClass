const assert = require('node:assert/strict');
const test = require('node:test');
const THREE = require('../../assets/vendor/three-r128/three.min.js');
const { inspectSchool } = require('./audit.cjs');
const { SpatialGrid, coplanarPatch, meshFaces } = require('./spatial.cjs');

const vector = (x, y, z) => new THREE.Vector3(x, y, z);
const config = { playerRadius: .3, playerHeight: 1.8, cameraHeight: 1.62, maxStepHeight: .25 };

function triangleFace(points) {
    const geometry = new THREE.BufferGeometry().setFromPoints(points.map(point => vector(...point)));
    const material = new THREE.MeshBasicMaterial();
    const mesh = new THREE.Mesh(geometry, material);
    return meshFaces(THREE, [{ mesh, material, start: 0, end: Infinity }])[0];
}

function box(name, position, sizes, color = 0x806448) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...sizes), new THREE.MeshBasicMaterial({ color }));
    mesh.name = name;
    mesh.position.set(...position);
    return mesh;
}

function audit(areas, { from = vector(0, 0, -.17), to = vector(0, 0, .17), exemptions, connections = [], solids = {} } = {}) {
    const scene = new THREE.Scene();
    const active = new Map(Object.entries(areas).map(([areaId, objects]) => {
        scene.add(...objects);
        return [areaId, { areaId, objects, definition: {}, doors: [], solids: solids[areaId] ?? [] }];
    }));
    const world = { active, getVerticalCollision: () => 0, isBlocked: () => false };
    const samples = [from, to].map(feet => ({ feet, space: 'school', grounded: true }));
    const walk = { samples, segments: [{ from, to, space: 'school', grounded: true }], routes: [] };
    return inspectSchool({ THREE, world, scene, config, manifest: { connections }, walk, exemptions, all: true });
}

test('Spatial grid deduplicates large entries and excludes nearby non-overlapping entries', () => {
    const grid = new SpatialGrid();
    const near = { bounds: new THREE.Box3(vector(-.1, -1, -.1), vector(2.01, 1, 2.01)) };
    const far = { bounds: new THREE.Box3(vector(2.5, 0, 2.5), vector(3, 1, 3)) };
    grid.insert(near);
    grid.insert(far);
    assert.deepEqual([...grid.query(near.bounds)], [near]);
});

test('Coplanar overlap distinguishes sloped near-coplanar faces, adjoining edges and opposing normals', () => {
    const base = [[0, 0, 0], [0, 0, 1], [1, 1, 0]];
    const face = triangleFace(base);
    const offset = height => triangleFace(base.map(([x, y, z]) => [x, y + height, z]));
    assert.ok(coplanarPatch(face, offset(.0008)).area > .7);
    assert.equal(coplanarPatch(face, offset(.004)), null);
    assert.equal(coplanarPatch(face, triangleFace([[1, 1, 1], [1, 1, 0], [0, 0, 1]])), null);
    assert.equal(coplanarPatch(face, triangleFace(base.slice().reverse())), null);
});

test('Production-route samples identify a rendered obstruction without a collider', () => {
    const floor = box('Flagstones', [0, -.1, 0], [4, .2, 4]);
    const curb = box('Retained masonry', [0, .35, 0], [2, .7, .08]);
    const result = audit({ interior: [floor], exterior: [curb] });
    const intrusion = result.findings.find(finding => finding.kind === 'walkable-space-intrusion');
    assert.equal(intrusion.severity, 'high');
    assert.equal(intrusion.sources[0].id, 'exterior/Retained masonry');
    assert.equal(Math.abs(intrusion.point[2]), .04);
    assert.equal(intrusion.pose.space, 'school');
    assert.ok(result.findings.some(finding => finding.kind === 'visible-wall-without-matching-collision'));
});

test('An exemption is local and does not hide a duplicate surface elsewhere in the same mesh pair', () => {
    const near = box('Interior finish', [0, -.1, 0], [3, .2, 3], 0x64482e);
    const other = box('Exterior finish', [0, -.1, 0], [3, .2, 3], 0x94642e);
    const initial = audit({ interior: [near], exterior: [other] });
    const top = initial.findings.find(f => f.kind === 'cross-area-overlap' && f.point[1] === 0);
    assert.equal(top.severity, 'high');
    const exemption = { kind: 'cross-area-overlap', sources: top.sources.map(source => source.id),
        min: [-1.6, -.01, -1.6], max: [1.6, .01, 1.6], reason: 'Fixture author identified an intentional shared upper face.' };
    const result = audit({ interior: [near], exterior: [other] }, { exemptions: [exemption] });
    assert.ok(result.exemptions[0].matches > 0);
    assert.ok(result.findings.some(finding => finding.kind === 'cross-area-overlap' && finding.point[1] !== 0));
    assert.ok(!result.findings.some(finding => finding.kind === 'cross-area-overlap' && finding.point[1] === 0));
});

test('Invalid collider bounds are failures even when an exemption matches', () => {
    const floor = box('Floor', [0, -.1, 0], [3, .2, 3]);
    const invalid = { id: 'bad-bound', minX: 0, maxX: 0, minY: 2, maxY: 3, minZ: 0, maxZ: 1 };
    const result = audit({ interior: [floor] }, { solids: { interior: [invalid] },
        exemptions: [{ kind: 'invalid-collider', sources: ['bad-bound'], min: [-1, 1, -1], max: [1, 3, 1],
            reason: 'Invariant failures must never be exempt.' }] });
    assert.equal(result.findings[0].severity, 'failure');
    assert.equal(result.exemptions[0].matches, 0);
});

test('A streamed aperture distinguishes a visible floor gap from a collision obstruction', () => {
    const floor = box('North flags', [0, -.1, -.95], [3, .2, 1.9]);
    const obstruction = box('Legacy boundary wall', [0, 1.1, .04], [2.1, 2.2, .04]);
    const connections = [{ from: 'north', to: 'south',
        aperture: { plane: 0, axis: 'z', min: -1.1, max: 1.1, floor: 0 } }];
    const result = audit({ north: [floor], south: [obstruction] }, { connections });
    assert.equal(result.counts.seamProbes, 3);
    assert.ok(result.findings.some(finding => finding.kind === 'boundary-floor-render-gap'));
    assert.ok(result.findings.some(finding => finding.kind === 'boundary-visible-obstruction'));
    assert.ok(!result.findings.some(finding => finding.kind === 'boundary-floor-or-clearance'));
});
