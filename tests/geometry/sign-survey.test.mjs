import test from 'node:test';
import assert from 'node:assert/strict';
import T from '../../assets/vendor/three-r128/three.min.js';
import { survey } from '../replay/sign-survey.mjs';

function fixture() {
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(60, 1, .01, 50);
    camera.position.z = 5;
    const game = { scene, world: { active: new Map() }, player: { camera } };
    const material = new T.MeshBasicMaterial();
    const face = (id, x = 0, z = 0, parent = scene) => {
        const mesh = new T.Mesh(new T.PlaneGeometry(2, 1), material);
        mesh.inscription = { id, source: 'fixture', area: 'hall', surface: 'oak', lines: [id] };
        mesh.position.set(x, 0, z);
        parent.add(mesh);
        return mesh;
    };
    const box = (width, z) => {
        const instance = new T.InstancedMesh(new T.BoxGeometry(width, 2, .1), material, 1);
        instance.setMatrixAt(0, new T.Matrix4().makeTranslation(0, 0, z));
        scene.add(instance);
        return instance;
    };
    return { scene, game, face, box, check: () => survey(game, T) };
}

test('lettering can share a painted backing but cannot overhang it or occupy the same face twice', () => {
    const { face, box, check } = fixture();
    face('A');
    const oak = box(2, -.055);
    assert.deepEqual(check().findings, []);
    oak.scale.x = .75;
    assert.deepEqual(check().findings, [['edge off host', 'A', 9]]);
    const b = face('A');
    assert.ok(check().findings.some(([code]) => code === 'duplicate face'));
    assert.ok(check().findings.some(([code]) => code === 'duplicate id'));
    b.inscription.id = 'B';
    b.position.x = 1.78;
    b.rotation.z = .24;
    assert.ok(check().findings.some(([code]) => code === 'same plane'));
    b.position.x = 2.2;
    assert.ok(!check().findings.some(([code]) => code === 'same plane'));
});

test('projected obstruction requires visibility in the same space and respects shutter depth', () => {
    const { face, game, box, check } = fixture();
    face('rear');
    box(2, -.055);
    const front = face('front', 1.15, 1);
    const shutter = box(6, 2);
    assert.equal(check().faces[0].seen, 0);
    assert.ok(!check().findings.some(([code]) => code === 'projected overlap'));
    shutter.visible = false;
    assert.ok(check().findings.some(([code, a, b]) => code === 'projected overlap' && a === 'front' && b === 'rear'));
    front.visible = false;
    assert.deepEqual(check().findings, []);
    const passage = { scene: new T.Scene() };
    game.world.shortWay = { localLevel: true, passage };
    face('short', 0, 0, passage.scene);
    assert.deepEqual(check().faces.map(f => f.id), ['short']);
});

test('moving signs keep identity as their corners rotate and translate', () => {
    const { face, scene, check } = fixture();
    const platform = new T.Group();
    scene.add(platform);
    face('deck', 0, 0, platform);
    const a = check().faces[0];
    platform.position.y = 1;
    platform.rotation.y = Math.PI / 2;
    const b = check().faces[0];
    assert.equal(a.id, b.id);
    assert.deepEqual(a.corners[0], [-1, -.5, 0]);
    assert.deepEqual(b.corners[0], [0, .5, 1]);
});
