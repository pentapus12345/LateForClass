// Development only. Run with node scripts/audit-school.cjs, optionally passing
// --manifest PATH and --models DIRECTORY to replay an archived build.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { parseArgs } = require('node:util');
const { inspectSchool } = require('../tests/geometry/audit.cjs');
const { checkGround } = require('../tests/geometry/floor-continuity.cjs');

const project = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(project, file), 'utf8');
const { values: options } = parseArgs({ options: {
    manifest: { type: 'string' }, models: { type: 'string' }, 'inject-phantom': { type: 'boolean' },
    'ground-only': { type: 'boolean' }, all: { type: 'boolean' }, exemptions: { type: 'string' }
} });
const page = 'tests/movement/index.html';
const scripts = [...read(page).matchAll(/<script src="([^"]+)"/g)].map(([, src]) =>
    path.posix.join(path.posix.dirname(page), src.split('?')[0]));
const THREE = { ...require(path.join(project, scripts[0])) };

class OfflineImageLoader extends THREE.Loader {
    isImageBitmapLoader = true;

    load(url, onLoad) {
        onLoad({ width: 1, height: 1 });
    }
}

THREE.ImageBitmapLoader = OfflineImageLoader;
const context = vm.createContext({
    THREE, URL, AbortSignal, ArrayBuffer, Blob, TextDecoder, self: { URL },
    navigator: { userAgent: 'Node.js' }, createImageBitmap: true,
    manifest: JSON.parse(options.manifest ? fs.readFileSync(options.manifest, 'utf8') : read('assets/schools/first-court.json')),
    document: { baseURI: 'http://localhost/', createElement: () => ({
        getContext: () => ({ fillRect() {}, fillText() {} })
    }) },
    async fetch(url) {
        const filename = new URL(url).pathname;
        const archived = options.models && path.join(options.models, path.basename(filename));
        const data = fs.readFileSync(archived && fs.existsSync(archived) ? archived : path.join(project, filename));
        return { ok: true, arrayBuffer: async () => data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) };
    }
});

// Observe real movement substeps in the existing route scenarios. Resets
// and portal jumps never become straight-line sweeps between distant points.
async function traceRoutes(PlayerType, routes) {
    const samples = new Map();
    const segments = new Map();
    const results = [];
    const move = PlayerType.prototype.moveVertically;
    const moveAlongAxis = PlayerType.prototype.moveAlongAxis;
    const reset = PlayerType.prototype.resetPosition;
    let last = new WeakMap();
    let lastSample;
    let blocked;
    const bin = (space, feet) => [space, ...feet.toArray().map(value => Math.round(value * 10))].join(',');
    PlayerType.prototype.resetPosition = function (...args) {
        last.delete(this);
        return reset.apply(this, args);
    };
    PlayerType.prototype.moveAlongAxis = function (axis, displacement, world, allowThreshold) {
        const before = this.position.clone();
        const outcome = moveAlongAxis.call(this, axis, displacement, world, allowThreshold);
        if (Math.abs(displacement) > .001 && this.position.equals(before)) {
            before[axis] += displacement;
            const levels = world.shortWay?.localLevel ? [world.shortWay.localLevel] : [...(world.active?.values() ?? [world])];
            const { playerRadius, playerHeight } = this.config;
            const colliders = levels.flatMap(level => level.solids ?? [])
                .filter(solid => solid.checkCollision(before, playerRadius, playerHeight))
                .map(solid => solid.id);
            blocked = { attemptedFeet: before.toArray(), colliders };
        }
        return outcome;
    };
    PlayerType.prototype.moveVertically = function (delta, world) {
        const previous = last.get(this);
        const outcome = move.call(this, delta, world);
        const space = world.shortWay?.localLevel ? 'short-way' : 'school';
        const sample = { feet: this.position.clone(), grounded: this.isGrounded, space };
        const key = bin(space, sample.feet);
        if (sample.grounded || !samples.has(key)) {
            samples.set(key, sample);
        }
        if (previous?.space === space && previous.feet.distanceTo(sample.feet) > .001 &&
            previous.feet.distanceTo(sample.feet) < .4) {
            // Keep direction and sub-cell endpoints so a zero-width plane
            // falling between two bins cannot disappear during deduplication.
            const along = sample.feet.clone().sub(previous.feet);
            const direction = Math.round(Math.atan2(along.z, along.x) * 4);
            const segmentKey = [bin(space, previous.feet), key, direction,
                ...sample.feet.toArray().map(value => Math.round(value * 40))].join('/');
            segments.set(segmentKey, { from: previous.feet, to: sample.feet, space,
                grounded: previous.grounded && sample.grounded });
        }
        last.set(this, sample);
        lastSample = sample;
        return outcome;
    };
    try {
        for (const { name, run } of routes) {
            last = new WeakMap();
            lastSample = null;
            blocked = null;
            try {
                await run();
                results.push({ name, passed: true });
            } catch (error) {
                results.push({ name, passed: false, error: error.message, lastFeet: lastSample?.feet.toArray(),
                    space: lastSample?.space, lastBlockedMove: blocked });
            }
        }
    } finally {
        PlayerType.prototype.moveVertically = move;
        PlayerType.prototype.moveAlongAxis = moveAlongAxis;
        PlayerType.prototype.resetPosition = reset;
    }
    return { samples: [...samples.values()], segments: [...segments.values()], routes: results };
}

async function main() {
    for (const file of scripts.slice(1)) {
        vm.runInContext(read(file), context, { filename: file });
    }
    const { world, scene, config, routes, PlayerType } = await vm.runInContext(`(async () => {
        const world = new World(schoolFromManifest(manifest), GAME_CONFIG, 'assets/levels.json');
        const scene = new THREE.Scene();
        world.attach(scene, new LightingManager(scene, { shadowMap: {} }));
        for (const id of world.areas.keys()) {
            await world.loadArea(id);
            world.activateArea(id);
        }
        const routes = [];
        registerFirstCourtTests((name, run) => {
            if (/streams|passage circuits|stairs and threshold|public stair serves|inhabited South|entire First Court loop|High Teaching Wing connects|retains a jump|thresholds preserve|reciprocal walking|Long Way is/.test(name)) {
                routes.push({ name, run });
            }
        }, manifest, 'assets/levels.json');
        return { world, scene, config: GAME_CONFIG, routes, PlayerType: Player };
    })()`, context);
    try {
        const ground = checkGround(world, config);
        if (ground.gaps.length) {
            process.exitCode = 1;
        }
        if (options['ground-only']) {
            process.stdout.write(JSON.stringify(ground, null, 2) + '\n');
            return;
        }
        if (options['inject-phantom']) {
            const phantom = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, .08), new THREE.MeshBasicMaterial());
            phantom.name = 'Audit fixture render-only wall';
            phantom.position.set(28.8, .7, 30.2);
            world.active.get('east-range').objects.push(phantom);
            scene.add(phantom);
        }
        const walk = await traceRoutes(PlayerType, routes);
        const exemptions = JSON.parse(options.exemptions ? fs.readFileSync(options.exemptions, 'utf8') :
            read('tests/geometry/exemptions.json'));
        const started = performance.now();
        const report = inspectSchool({
            THREE, world, scene, config, manifest: context.manifest, walk, exemptions, all: options.all
        });
        report.ground = ground;
        report.inputs = {
            manifest: options.manifest ?? 'assets/schools/first-court.json',
            ...(options.models && { modelOverrides: options.models }),
            injectedPhantom: Boolean(options['inject-phantom'])
        };
        report.elapsedMs = Math.round(performance.now() - started);
        process.stdout.write(JSON.stringify(report, null, 2) + '\n');
        if (report.findings.some(finding => finding.severity === 'failure') || report.routes.some(route => !route.passed)) {
            process.exitCode = 1;
        }
    } finally {
        world.dispose();
    }
}

main().catch(error => {
    process.stderr.write(error.stack + '\n');
    process.exitCode = 1;
});
