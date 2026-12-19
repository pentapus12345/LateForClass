import { dressArea, releaseFittings } from './Joinery.js?v=absence-1';

// The school uses r128's linear framebuffer. Treat only the morning route,
// before the output encoding and fog stages, including through a doorway.
// Project the actual piers at x=4.93 onto masonry and flags in world space.
const DAYLIGHT = `
varying vec3 schoolPosition;
uniform float surfaceKind;

float pool(vec2 v) {
    return exp2(-dot(v, v));
}

float band(float a, float h, float blur) {
    return 1. - smoothstep(h - blur, h + blur, abs(a));
}

float transom(vec2 q, vec2 halfSize) {
    vec2 g = abs(q / halfSize);
    float edge = band(g.x, 1., .09) * band(g.y, 1., .12);
    return edge * (.22 + .78 * smoothstep(.018, .13, min(abs(g.x - .5), min(g.y, g.x))));
}

vec3 morning(vec3 base) {
    vec3 p = schoolPosition;
    vec2 plan = p.xz;
    vec3 wash = vec3(1.);
    float shade = 1.;
    float shaft = 0.;
    float sky = 0.;
    float mask = 1.;
    float wall = 8.;

    #if AREA == 0
        mask = band(p.x+16., 11., 2.) * band(p.z+6., 11., 2.);
        wall = min(abs(p.x+18.), abs(p.x+10.));
        float pier = length(vec2(wall, min(abs(p.z+6.), abs(p.z+15.55))));
        shade -= .49 * exp2(-2.*pier) * exp2(-2.*abs(p.y));
        wash = vec3(.81,.80,.83);
        sky = .42*pool((plan-vec2(-9.,2.))/vec2(5.,2.)) + .20*pool((plan-vec2(-18.,-3.))/vec2(5.,3.));
        shaft = .48*band(p.z-2.+(p.x+6.)*.18,1.54,.32)*band(p.x+8.,5.,2.);
    #elif AREA == 1
        mask = band(p.x-2.5, 2.91, .5)*band(p.z-18., 14., 1.);
        float x = max(0.,4.93-p.x);
        float bay = abs(mod(p.z-.31*x,4.)-2.);
        float y = p.y + x*.64;
        float penumbra = .037 + x*.038;
        shaft = band(bay,1.70,penumbra)*smoothstep(1.36-penumbra,1.46+penumbra,y)
            * (1.-smoothstep(4.26-penumbra,4.32+penumbra,y+.48*bay*bay));
        float pier = abs(mod(p.z+2.,4.)-2.);
        wall = min(abs(p.x-.06), abs(p.x-4.68));
        sky = .34*exp2(-.3*x)*smoothstep(.0,1.25,pier);
        shade -= .16*exp2(-.63*max(0.,5.5-p.y)) + .32*exp2(-2.1*(pier+x));
        wash = mix(vec3(.83,.91,1.03),vec3(.91,.91,.98),smoothstep(2.,6.5,p.y));
        // Transverse ribs catch sky at the edge, behind each successive web.
        float rib = abs(mod(p.z-.875,6.25)-3.125);
        shade *= 1.-.26*band(rib,.26,.20)*smoothstep(2.6,3.3,p.y);
    #elif AREA == 2
        mask = band(p.z-35.,3.65,.55)*band(p.x-25.,17.6,1.25);
        float room = band(p.x-26.,4.,.16)*band(p.z-42.,4.,.16);
        mask = max(room,mask);
        wall = min(abs(p.z-37.81),abs(p.z-32.18));
        wash = vec3(.88,.90,.94);
        float reveals = abs(mod(p.z-32.,6.)-3.);
        shade *= 1.-.17*smoothstep(2.63,2.97,reveals);
        float depth = p.z-32.18;
        for(int i=0;i<3;i++){
            float x = p.x - (31.4 + float(i)*4.);
            shaft += transom(vec2(x+depth*.42,p.y+depth*.63-2.12),vec2(.75,.81));
            sky += .42*pool(vec2(x*.49,depth*.36));
        }
        sky += .35*pool((plan-vec2(28.8,32.2))/vec2(1.15,2.4))+.26*pool((plan-vec2(11.,34.))/vec2(4.,3.));
        shade -= .26*pool((plan-vec2(26.6,32.7))/vec2(2.3,1.82));
        if(room>.1) {
            float d=29.78-p.x;
            wall=min(abs(abs(p.x-26.)-3.8),abs(abs(p.z-42.)-3.8));
            shaft = transom(vec2(p.z-.31*d-41.4,p.y+.72*d-3.48),vec2(1.83,.39));
            sky = .39*pool(vec2(d*.32,(p.z-41.)*.49));
            wash = vec3(.73,.80,.88);
            float desk = pool(vec2((abs(p.x-26.)-2.)*2., (abs(p.z-41.375)-.875)*2.25));
            float teacher = pool((plan-vec2(24.4,44.9))/vec2(1.0,.55));
            float seats = pool(vec2((abs(p.x-26.)-2.)*3., (abs(p.z-40.465)-.875)*3.));
            shade -= .61*(desk+teacher+seats)*exp2(-8.*abs(p.y));
        }
    #elif AREA == 3
        mask=band(p.x-48.,3.2,.5)*band(p.z-55.,16.,2.);
        wall=abs(abs(p.x-48.)-1.34);
        wash=vec3(.85,.88,.97);
        float arch = abs(mod(p.z-40.25,9.5)-4.75);
        sky = .35*pool(vec2((p.x-49.)*.73,arch*.66));
        shaft=.56*band(arch,.85,.26)*band(p.x-48.,1.5,.25);
    #else
        mask=band(p.x-57.,12.,1.)*band(p.z-76.,5.8,.44);
        float room=band(p.x-57.5,3.45,.2)*band(p.z-77.5,3.9,.2);
        wash=vec3(.81,.88,.94);
        sky=.35*pool((plan-vec2(63.,72.))/vec2(6.,3.2));
        wall=abs(abs(p.x-63.)-1.85);
        if(room>.1) {
            wall=min(abs(abs(p.x-57.5)-3.29),abs(abs(p.z-77.5)-3.81));
            float d=p.z-73.71;
            shaft=transom(vec2(p.x+.42*d-57.6,p.y+.63*d-3.08),vec2(2.06,.39));
            sky=.34*pool(vec2((p.x-57.6)*.38,d*.28));
            shade-=.45*pool((plan-vec2(56.1,79.8))/vec2(.56,1.1))*exp2(-7.*abs(p.y));
        }
    #endif
    mask *= band(p.y-1.6, AREA==1 ? 5. : 3.32,.45);
    if(mask<.001) return base;
    float height = abs(p.y);
    float edge = min(wall, height<.02?10.:height);
    shade *= .72 + .28*smoothstep(.0,.53,edge);
    vec3 pigment=base;
    if(surfaceKind==1.) {
        // Board widths are in metres. Keep the photographed grain and break
        // the repeated tile with staggered end joints and individual planks.
        vec2 q = p.xz;
        float row=floor(q.x*5.);
        float key=fract(sin(row*34.51)*421.1);
        vec2 cell=vec2(q.x*5.,q.y*.32+key);
        vec2 joint=abs(fract(cell)-.5)/vec2(5.,.32);
        float gap=min(.1-joint.x,1.5625-joint.y);
        float seam=1.-smoothstep(.001,.004+fwidth(q.x)+fwidth(q.y),gap);
        pigment = sqrt(max(base,vec3(0.)))*vec3(1.13,1.1,1.04)+vec3(.045,.031,.023);
        pigment*= (.89+key*.22)*(1.-.28*seam);
    } else if(surfaceKind==2.) {
        pigment=sqrt(max(base,vec3(0.)))*vec3(1.06,.97,.84)+vec3(.03,.02,.013);
    } else if(surfaceKind==3.) {
        pigment=mix(base,vec3(dot(base,vec3(.26,.51,.23))),.23);
        pigment=vec3(.047,.048,.054)+.79*pigment;
        pigment*=1.+.054*sin(2.15*p.z+1.08*p.x+sin(p.y*4.1));
    } else if(surfaceKind==4.) {
        pigment=mix(base,sqrt(max(base,vec3(0.))),.21);
    }
    shade *= 1.-.14*smoothstep(2.62,4.44,p.y);
    vec3 ambient=wash+sky*vec3(.72,.87,1.17);
    vec3 lit=pigment*shade*ambient+shaft*(pigment*vec3(.86,.78,.54)+vec3(.09,.079,.051));
    // A soft shoulder retains limewash detail in the brightest patches.
    vec3 high=max(lit-.72,vec3(0.));
    return mix(base,min(lit,vec3(.72))+high/(1.+high*3.7),mask);
}
`;

// Tile joints and skylight falloff are world-space, so the floor meets
// walls and treads at the same scale, including through the aperture.
const INDUSTRIAL = `
varying vec3 schoolPosition;
vec3 machineryLight(vec3 c) {
    vec3 p = schoolPosition;
    bool boiler = p.z > 14.01;
    float wall = smoothstep(.0,.34,abs(p.y+3.6));
    float hot = exp2(-.019 * pow(abs(p.z-41.),2.));
    if (boiler) {
        vec3 glow = vec3(1.,.37,.092)*hot*(.31+.56*exp2(-.036*pow(abs(p.y+15.),2.)));
        float rivet = .045 * sin(1.5 * p.x + .25 * p.y);
        return c * (vec3(.53,.51,.56) + glow + rivet) + glow * .031;
    }
    bool tile = p.z < -13. || (p.x > 167.8 && p.x < 178.2 && p.z > -12.2 && p.z < -2.8);
    if (tile && p.y < .27) {
        vec3 n=abs(cross(dFdx(p),dFdy(p)));
        vec2 q=n.y>max(n.x,n.z) ? p.xz : vec2(n.x>n.z ? p.z : p.x,p.y+3.6);
        q *= 3.6;
        vec2 f=abs(fract(q)-.5);
        float feather=clamp(length(fwidth(q)),.008,.42);
        float joint = smoothstep(.462-feather*.5,.48+feather*.5,max(f.x,f.y));
        float fleck = fract(sin(dot(floor(q),vec2(13.17,8.3)))*146.11);
        vec3 blue = vec3(.096,.29,.39);
        vec3 mortar = vec3(.48,.59,.59);
        float stripe = 1.-step(.14,abs(p.y+2.33));
        vec3 enamel = mix(vec3(.77,.88,.85),blue,stripe);
        if (wall<.1) {
            enamel = mix(blue * .86,vec3(.49,.61,.62),mod(floor(q.x)+floor(q.y),2.));
        }
        vec3 result = mix(enamel * (.87+.11*fleck),mortar,joint);
        vec3 v = normalize(cameraPosition - p);
        vec3 sky = normalize(vec3(-.62,.68,.38));
        float gleam = pow(max(0.,dot(normalize(n),normalize(sky+v))),32.);
        c = mix(c,result * (.65+min(.45,dot(c,vec3(.24)))),.82);
        c += vec3(.21,.25,.24) * gleam * (1.-joint);
    }
    float daylight = .37+.22*cos(.84*p.x+.24*p.y)*cos(.52*p.z);
    vec2 pane = abs(fract(vec2(p.z+.32*p.x-.24*p.y, p.x+.72*p.y)/vec2(6.,10.))-.5);
    float light = 1.-smoothstep(.29,.35,max(pane.x,pane.y));
    daylight += light * smoothstep(-4.,1.,p.y) * .64;
    vec3 wash = mix(vec3(.78,.83,.88),vec3(.97,1.,1.08),daylight);
    float low = smoothstep(-7.2,-3.33,p.y);
    return (c*wash + vec3(.012,.026,.031))*mix(.51,1.,low);
}
`;

// Project the south lancet and its leadwork into the well. Attenuate
// towards the flags below, keeping the louvres a second cool light source.
const SHAFT = `
varying vec3 schoolPosition;
vec3 shaftLight(vec3 c) {
    vec3 p = schoolPosition - vec3(17.7, 0., 28.5);
    float run = p.z + 2.04;
    vec2 glass = vec2(p.x - .31 * run, p.y + .86 * run - 7.485);
    float inset = min(.445 - abs(glass.x), 1.36 - abs(glass.y));
    float blur = .018 + .027 * max(0., run);
    float beam = smoothstep(-blur, blur, inset);
    vec2 bars = abs(vec2(glass.x, mod(glass.y + .465, .93) - .465));
    beam *= .24 + .76 * smoothstep(.0, blur, min(bars.x, bars.y));
    float bounce = exp(-.52 * abs(p.y - 7.4));
    float sky = smoothstep(9., 12., p.y);
    float band = .5 + .5 * cos(27. * (p.y + .68 * p.x));
    vec3 shade = mix(vec3(.38,.43,.53), vec3(.88,.85,.76), bounce);
    shade += vec3(.37,.44,.52) * sky * (.74 + .35 * band);
    shade += vec3(.48,.30,.15) * exp(-.6 * distance(p,vec3(-1.6,1.7,-1.37)));
    return c * (shade + beam * vec3(1.25,1.13,.85)) + beam * vec3(.14,.11,.06);
}
`;


function industrialFinish(source, tower) {
    const material = source.clone();
    material.customProgramCacheKey = () => tower ? 'lancet' : 'steam-and-glaze';
    material.onBeforeCompile = shader => {
        shader.vertexShader = 'varying vec3 schoolPosition;\n' + shader.vertexShader.replace(
            '#include <project_vertex>',
            '#include <project_vertex>\n schoolPosition = (modelMatrix * vec4(transformed,1.)).xyz;');
        shader.fragmentShader = (tower ? SHAFT : INDUSTRIAL) + shader.fragmentShader.replace('#include <tonemapping_fragment>',
            'gl_FragColor.rgb = ' + (tower ? 'shaftLight' : 'machineryLight') + '(gl_FragColor.rgb);\n#include <tonemapping_fragment>');
    };
    return material;
}

const DISTRICTS = ['gatehouse', 'west-cloister', 'east-range', 'library-gallery', 'north-teaching'];

function finish(source, area) {
    const material = source.clone();
    const kind =
        source.name === 'Worn oak'
            ? 1
            : /oak|timber/i.test(source.name)
              ? 2
              : /masonry|stone|ashlar|slate/i.test(source.name)
                ? 3
                : 4;
    material.customProgramCacheKey = () => 'cold-morning-' + area;
    material.onBeforeCompile = shader => {
        shader.uniforms.surfaceKind = { value: kind };
        shader.vertexShader =
            'varying vec3 schoolPosition;\n' +
            shader.vertexShader.replace(
                '#include <project_vertex>',
                `#include <project_vertex>
            schoolPosition = (modelMatrix * vec4(transformed, 1.)).xyz;`
            );
        shader.fragmentShader =
            '#define AREA ' +
            area +
            '\n' +
            DAYLIGHT +
            shader.fragmentShader.replace(
                '#include <tonemapping_fragment>',
                `gl_FragColor.rgb = morning(gl_FragColor.rgb);
            #include <tonemapping_fragment>`
            );
    };
    return material;
}

export class Morning {
    apply(level) {
        const area = DISTRICTS.indexOf(level.areaId);
        const tower = level.areaId === 'bell-tower';
        const service = tower || ['distribution', 'boiler-works'].includes(level.areaId);
        if (area < 0 && !service) {
            return;
        }
        const saved = new Map();
        const finishes = new Map();
        for (const root of level.objects) {
            // The architectural glaze is in room coordinates. A swinging
            // leaf must retain its own woodwork as it crosses the tile field.
            if (service && level.doors?.some(door => door.panel === root)) {
                continue;
            }
            root.traverse(node => {
                const source = node.material;
                if (
                    !node.isMesh || (service && node !== root) ||
                    !source.visible ||
                    source.transparent ||
                    source.isMeshBasicMaterial ||
                    source.customProgramCacheKey() === 'refectory-1' ||
                    /glass|glow|brass/.test(source.name)
                ) {
                    return;
                }
                if (!finishes.has(source)) {
                    finishes.set(source, service ? industrialFinish(source, tower) : finish(source, area));
                }
                saved.set(node, source);
                node.material = finishes.get(source);
            });
        }
        const detail = dressArea(level.areaId, level.definition.platforms);
        if (detail) {
            detail.visible = !level.debugView;
            level.scenery.push(detail);
            level.objects.push(detail);
        }
        return () => {
            if (detail) {
                detail.parent?.remove(detail);
                level.scenery.splice(level.scenery.indexOf(detail), 1);
                level.objects.splice(level.objects.indexOf(detail), 1);
                releaseFittings(detail);
            }
            for (const [node, original] of saved) {
                node.material = original;
            }
            for (const material of finishes.values()) {
                material.dispose();
            }
        };
    }

    dispose() {}
}
