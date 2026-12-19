// Use the same edges as the solid stone treads. The oak work stays below
// the walking surface and never projects past the lip into the well.
export function dressBelfry(k, platforms) {
    const oak = 0x60351f, edge = 0x9b6030, iron = 0x322b28;
    const g = k.root;
    for (const p of platforms) {
        const { x, y, z, width, depth, height } = p;
        if (p.name.startsWith('Tower flight ')) {
            const alongX = width < depth;
            const side = alongX ? Math.sign(28.5 - z) : Math.sign(17.7 - x);
            const dx = alongX ? 0 : side * (width * .5 - .068);
            const dz = alongX ? side * (depth * .5 - .068) : 0;
            k.solid(g, x + dx, y - .071, z + dz, alongX ? width : .132, .162, alongX ? .132 : depth, oak);
            k.solid(g, x + dx, y - .024, z + dz, alongX ? width : .135, .024, alongX ? .135 : depth, edge);
            if (p.name.endsWith('tread 4')) {
                k.solid(g, x, y - .082, z, alongX ? .157 : width, .145, alongX ? depth : .157, oak);
                k.solid(g, x - dx * .43, y - .405, z - dz * .43, alongX ? .105 : .86, .106,
                    alongX ? .86 : .105, oak, false, alongX ? -side * .67 : 0, alongX ? 0 : side * .67);
            }
        } else if (p.name.startsWith('Tower landing ')) {
            for (const offset of [-.32, .32]) {
                k.solid(g, x, y - .103, z + offset, width, .21, .18, oak);
                k.solid(g, x + offset, y - .094, z, .18, .18, depth, oak);
                k.solid(g, x + offset, y + height - .012, z, .052, .018, depth + .004, iron);
            }
        }
    }

    // Recessed leaded glazing in the two formerly bricked-up lancets.
    for (const [x, z, angle] of [[19.579, 28.5, -Math.PI / 2], [17.7, 26.621, 0]]) {
        const frame = k.group(x, 7.485, z, angle);
        k.lamp(frame, 0, 0, 0, .94, 2.83, .012, 0xffefc7);
        for (let i = -4; i <= 4; i++) {
            for (const side of [-1, 1]) {
                k.solid(frame, 0, i * .356, .016, .013, 1.08, .016, iron, false, 0, side * 1.06);
            }
        }
        for (const offset of [-.93, 0, .93]) {
            k.solid(frame, 0, offset, .035, .95, .044, .04, iron);
        }
        k.solid(frame, 0, 0, .06, .047, 2.85, .07, iron);
    }
}
