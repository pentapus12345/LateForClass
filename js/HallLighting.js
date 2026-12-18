// r128 outputs linear RGB directly. Keep this response local to the refectory
// and its approaches, even when a cached material is also used in another wing.
const HALL_LIGHT = `
varying vec3 hallPosition;
uniform vec4 finishResponse;
uniform sampler2D hallPlan;

float falloff(vec3 d) {
    return exp2(-dot(d, d));
}

float pool(vec3 p, vec3 source, vec3 radius) {
    return falloff((p - source) / radius);
}

float windowLight(vec2 q, float halfWidth) {
    vec2 edge = abs(q) - vec2(halfWidth, 1.725);
    float opening = 1.0 - smoothstep(-.10, .13, max(edge.x, edge.y));
    vec2 bars = abs(abs(q) - vec2(halfWidth, 1.725) / 3.0);
    return opening * (.32 + .68 * smoothstep(.0, .13, min(bars.x, bars.y)));
}

vec3 refectory(vec3 base) {
    vec3 p = hallPosition;
    // The same fitted object spans several corridors. Fade out in world
    // space, never with camera distance or the current portal recursion.
    float walk = smoothstep(40.5, 42.0, p.x) * (1.0 - smoothstep(50.0, 52.0, p.x))
        * smoothstep(38.0, 42.0, p.z) * (1.0 - smoothstep(47.5, 50.0, p.z));
    float room = smoothstep(49.6, 51.0, p.x) * (1.0 - smoothstep(76.0, 78.5, p.x))
        * smoothstep(26.0, 27.0, p.z) * (1.0 - smoothstep(44.5, 47.0, p.z));
    float link = pool(p, vec3(64., 1.6, 46.5), vec3(1.9, 4., 2.9));
    float mask = max(room, max(walk, link)) * (1.0 - smoothstep(10.2, 11., p.y));
    if (mask < .001) return base;

    vec3 plan = texture2D(hallPlan, (p.xz - vec2(52.,27.)) / vec2(24.,17.5)).rgb;
    if (finishResponse.w == 2.) {
        // The unique courses, inlay and shadows belong to this floor alone.
        base = vec3(.46,.435,.395) * pow(plan.r, 1.53);
    }
    vec3 c = pow(max(base, vec3(.0)), vec3(.68)) * finishResponse.rgb;
    float hearth = pool(p, vec3(53.0, 2.2, 35.1), vec3(3.1, 3.7, 3.8));
    float crest = pool(p, vec3(52.9, 5.1, 35.1), vec3(1.55, 2.0, 1.75));
    float lantern = pool(p, vec3(50.9, 2.4, 44.25), vec3(1.55, 1.65, 1.85))
        + pool(p, vec3(45.1, 2.2, 45.0), vec3(1.55, 1.85, 1.7)) + link;
    float wheel = pool(p, vec3(58.5, 4.4, 35.75), vec3(2.0, 4.3, 3.05))
        + pool(p, vec3(64.15, 4.4, 35.75), vec3(2.5, 4.3, 3.5))
        + pool(p, vec3(70.05, 4.4, 35.75), vec3(2., 4.3, 3.05));
    float bay = pool(p, vec3(52.45, 4.7, 30.85), vec3(2.3, 2.35, 1.22))
        + pool(p, vec3(52.45, 4.7, 38.9), vec3(2.3, 2.35, 1.22))
        + pool(p, vec3(75.65, 5.3, 35.75), vec3(2.65, 2.8, 2.3));
    float side = falloff(vec3((p.y-5.4)/2.15, (abs(p.z-35.75)-8.55)/1.98, 0.));
    vec3 light = mix(vec3(.55,.67,.80), vec3(.62,.66,.74), room);
    light += vec3(1.03,.69,.39) * (hearth + .68 * crest + .95 * lantern + .55 * wheel);
    light += vec3(.43,.67,.89) * (bay + side);
    // Project the tall, clear court windows along a common ray.
    float depth = 44.32 - p.z;
    vec2 q = vec2(p.x - .39 * depth, p.y + .47 * depth - 4.175);
    float sun = windowLight(q - vec2(54.55,0.),.9) + windowLight(q - vec2(58.85,0.),.9)
        + windowLight(q - vec2(68.6,0.),.9) + windowLight(q - vec2(74.65,0.),.525);
    light += vec3(1.05,1.14,1.17) * sun * smoothstep(.1,1.,depth);
    light *= .76 + .24 * smoothstep(.0,.82,p.y);
    float tabletop = (1.0-smoothstep(.01,.5,abs(p.y-.89))) * room;
    float contact = (1.0-smoothstep(.006,.011,abs(p.y-.884))) * room;
    light += vec3(1.18,.71,.24) * plan.b * tabletop;
    if (finishResponse.w == 3.) light *= mix(1.,plan.g,contact);
    c *= light;
    if (finishResponse.w == 1.) {
        // Leaded quarries only in the existing opaque gables, never on the
        // clear windows overlooking the court. Fade thin lines at distance.
        vec2 lattice = vec2(p.z*3.5+p.y*2.4, p.z*3.5-p.y*2.4);
        vec2 edge = abs(fract(lattice)-.5);
        float lead = 1. - smoothstep(.01,.07 + .003*distance(p,cameraPosition),min(edge.x,edge.y));
        float fade = 1. - smoothstep(10.,28.,distance(p,cameraPosition));
        float gable = step(10.9,abs(p.x-64.));
        c = vec3(.79,.87,.92) * (.85 + .16 * smoothstep(3.0,6.2,p.y))
            * (1. -.56*lead*fade*gable);
    }
    if (finishResponse.w == 4.) {
        float coals = pool(p,vec3(52.62,1.0,35.1),vec3(.7,.83,.84));
        c += coals * vec3(.76,.16,.017);
    }
    // Keep detail on polished pewter and gilt when the window beam hits.
    vec3 peak = max(c - vec3(.68), vec3(0.));
    c = min(c,vec3(.68)) + peak / (1. + 3.2*peak);
    return mix(base, c, mask);
}
`;

function response(name) {
    if (/^(glassLight|glassShade|opal)$/.test(name)) {
        return new THREE.Vector4(1, 1, 1, 1);
    }
    if (/^fireback|^soot/.test(name)) {
        return new THREE.Vector4(.6, .63, .73, 4);
    }
    if (/oak|wood/i.test(name)) {
        return /recessed/.test(name) ? new THREE.Vector4(.91, .98, 1.09, 3) :
            new THREE.Vector4(1.26, 1.41, 1.54, 3);
    }
    if (/wool|woven|weave|paintings/i.test(name)) {
        return new THREE.Vector4(1.39, 1.35, 1.22, 3);
    }
    if (/stone|lime|ashlar/i.test(name)) {
        return new THREE.Vector4(.92, .98, 1.06, 0);
    }
    return new THREE.Vector4(1, 1, 1, 0);
}

function finish(source, plan, floor) {
    const material = source.clone();
    if (floor) {
        material.map = null;
        material.normalMap = null;
        material.roughnessMap = null;
    }
    material.customProgramCacheKey = () => 'refectory-1';
    material.onBeforeCompile = shader => {
        shader.uniforms.hallPlan = { value: plan };
        shader.uniforms.finishResponse = { value: floor ? new THREE.Vector4(1, 1, 1, 2) : response(source.name) };
        shader.vertexShader = 'varying vec3 hallPosition;\n' + shader.vertexShader
            .replace('#include <project_vertex>', `#include <project_vertex>
                hallPosition = (modelMatrix * vec4(transformed, 1.)).xyz;`);
        shader.fragmentShader = HALL_LIGHT + shader.fragmentShader
            .replace('#include <tonemapping_fragment>', `gl_FragColor.rgb = refectory(gl_FragColor.rgb);
                #include <tonemapping_fragment>`);
    };
    return material;
}

// One depth-tested batch follows the flame positions authored in the GLB.
// It lives under the fitted model so V and all portal clips still apply.
function candleGlow(centers) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(centers, 3));
    const material = new THREE.PointsMaterial({
        size: .86, color: 0xffa145, transparent: true, blending: THREE.AdditiveBlending,
        depthWrite: false, fog: false
    });
    material.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <tonemapping_fragment>', `
            float r = length(gl_PointCoord - vec2(.5));
            gl_FragColor.a *= (.47 * exp(-20. * r) + .16 * exp(-7. * r)) * (1. - smoothstep(.35,.5,r));
            #include <tonemapping_fragment>`);
    };
    const glow = new THREE.Points(geometry, material);
    glow.name = 'Candle glow';
    return glow;
}

function applyHallLighting(level, plan) {
    let candles;
    const originals = new Map();
    const finishes = new Map();
    for (const root of level.objects) {
        if (level.areaId !== 'great-hall' && !/^(Book Office|West walk|LibraryGallery|BookPassage|South covered walk)/.test(root.name)) {
            continue;
        }
        const hall = root.getObjectByName('GreatHall');
        if (hall?.userData.candleCenters) {
            candles = candleGlow(hall.userData.candleCenters);
            hall.add(candles);
        }
        root.traverse(node => {
            const source = node.material;
            if (!node.isMesh || !source.visible || source.transparent || source.isMeshBasicMaterial ||
                /^(flame|ember|Hearth flame)/.test(source.name)) {
                return;
            }
            const floor = node.name === 'Great Hall flagstone floor';
            const key = floor ? node : source;
            if (!finishes.has(key)) {
                finishes.set(key, finish(source, plan, floor));
            }
            originals.set(node, source);
            node.material = finishes.get(key);
        });
    }
    return () => {
        if (candles) {
            candles.parent.remove(candles);
            candles.geometry.dispose();
            candles.material.dispose();
        }
        for (const [node, original] of originals) {
            node.material = original;
        }
        for (const material of finishes.values()) {
            material.dispose();
        }
    };
}

export async function createHallLighting() {
    const url = new URL('../assets/models/runtime/architecture/refectory.png?v=845c3f14a963', import.meta.url);
    const plan = await new THREE.TextureLoader().loadAsync(url.href);
    plan.flipY = false;
    plan.anisotropy = 4;
    return {
        apply: level => applyHallLighting(level, plan),
        dispose: () => plan.dispose()
    };
}
