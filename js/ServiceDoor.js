import { Joinery, releaseFittings } from './Joinery.js?v=morning-1';

export function serviceDoor(frame) {
    const east = frame.areaId === 'east-range';
    const { height, width } = frame;
    const casework = new Joinery('Through service');
    casework.area = frame.areaId;
    const wood = 0x5f3622;
    const edge = 0xab6934;
    const brass = 0xe4b956;
    const iron = 0x393839;
    const cut = 0xb49977;
    const half = width / 2;
    const depth = east ? 0.36 : 0.4;
    for (const side of [-1, 1]) {
        const x = side * (half + 0.125);
        casework.block(x, height / 2, -depth / 2, 0.25, height, depth, wood);
        casework.block(x, height / 2, 0.043, 0.25, height, 0.15, wood);
        casework.block(x, height / 2, 0.124, 0.157, height, 0.021, edge);
        casework.block(x, height / 2, 0.14, 0.114, height, 0.025, wood);
        casework.block(side * (half + 0.014), height / 2, 0.056, 0.032, height, 0.106, iron);
        casework.block(side * (half + 0.034), height / 2, 0.107, 0.027, height, 0.011, brass);
        for (const y of [0.116, height - 0.107]) {
            casework.block(x, y, 0.048, 0.295, 0.222, 0.27, wood);
            casework.block(x, y + 0.068, 0.052, 0.304, 0.033, 0.28, brass);
        }
        for (const y of [0.36, 1.03, 1.8]) {
            casework.block(x, y, 0.156, 0.033, 0.034, 0.016, brass);
        }
        // Continue the parapet's dressed stone around the reverse opening.
        if (!east) {
            for (let i = 0; i < 6; i++) {
                casework.block(
                    side * 1.112,
                    0.221 + i * 0.441,
                    -0.195,
                    0.228,
                    0.436,
                    0.52,
                    i % 2 ? cut : 0xc1a887
                );
            }
            casework.block(side * 1.112, 0.165, -0.174, 0.34, 0.33, 0.63, cut, -0.02);
        }
    }
    casework.block(0, height / 2, -0.214, width, height, 0.037, wood);
    casework.block(0, 0.008, 0.01, width, 0.016, 0.146, brass);
    casework.block(0, height + 0.211, -0.059, 2.21, 0.45, 0.549, wood);
    casework.block(0, height + 0.218, 0.224, 2.131, 0.415, 0.039, brass);
    casework.block(0, height + 0.45, -0.039, east ? 2.31 : 2.55, 0.069, 0.66, east ? edge : cut, 0.02);
    if (!east) {
        casework.block(0, height + 0.514, -0.04, 2.62, 0.082, 0.72, 0x7f7060, -0.028);
    }
    const print = casework.panel(0, height + 0.218, 0.247, 0, 2.082, 0.377, (ctx, w, h, state = 0) => {
        ctx.fillStyle = state === 2 ? '#123f35' : '#622b25';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f0cd8d';
        ctx.textAlign = 'center';
        ctx.font = 'bold 41px Georgia';
        ctx.fillText(state === 2 ? 'TRANSLATION GALLERY' : 'STAND CLEAR', w / 2, 53);
        ctx.fillStyle = '#fff5dc';
        ctx.font = 'bold 78px Georgia';
        ctx.fillText(!state ? 'CHANGEOVER' : east ? 'LATIN   ·   H-002' : 'S-001   ·   MATHS', w / 2, 148);
    });
    if (east) {
        // Supplement the public stair and west walk signs. The ordinary
        // direction stays visible before, during and after the lift.
        casework.block(-2.56, 1.85, -.365, 2.34, .32, .05, wood);
        casework.panel(-2.56, 1.85, -0.335, 0, 2.29, 0.269, (ctx, w, h) => {
            ctx.fillStyle = '#254b40';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = '#e7d09f';
            ctx.lineWidth = 4;
            ctx.strokeRect(7, 7, w - 14, h - 14);
            ctx.fillStyle = '#fff1cf';
            ctx.textAlign = 'center';
            ctx.font = 'bold 58px Georgia';
            ctx.fillText('LATIN  via  LIBRARY COURT  →', w / 2, 82);
        });
    }
    const root = casework.finish();
    root.position.set(frame.x, frame.y, frame.z);
    const roll = new Joinery('Oak roller shutter');
    const pitch = height / 16;
    for (let i = 0; i < 16; i++) {
        const y = (i + 0.5) * pitch;
        roll.block(0, y, 0.018, width, pitch, 0.054, iron);
        roll.block(0, y + 0.004, 0.054, width - 0.013, pitch - 0.01, 0.035, i % 2 ? 0x255247 : 0x204d43);
        roll.block(0, y + 0.056, 0.071, width - 0.016, 0.009, 0.012, 0x548075);
    }
    roll.block(0, 0.064, 0.086, width, 0.114, 0.048, wood);
    roll.block(0, 0.031, 0.113, width, 0.036, 0.022, brass);
    for (const x of [-0.126, 0.126]) {
        roll.block(x, 0.157, 0.135, 0.034, 0.072, 0.122, brass);
    }
    roll.block(0, 0.16, 0.192, 0.276, 0.041, 0.032, brass);
    const slats = roll.finish();
    root.add(slats);
    const lift = { value: 0 };
    slats.children[0].material.onBeforeCompile = shader => {
        shader.uniforms.lift = lift;
        shader.vertexShader =
            'uniform float lift;\n' +
            shader.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
            transformed.y = min(transformed.y + lift, ${height + 0.035});`
            );
    };
    let state = 0;
    return {
        root,
        update(seconds, open) {
            const t = THREE.MathUtils.clamp((seconds - 2.1) / 1.15, 0, 1);
            lift.value = height * t * t * (3 - 2 * t);
            slats.visible = !open;
            const next = open ? 2 : Number(seconds >= 2.1);
            if (state !== next) {
                state = next;
                print(state);
            }
        },
        dispose() {
            releaseFittings(root);
        }
    };
}
