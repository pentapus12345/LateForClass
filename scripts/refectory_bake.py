"""Pack plan-space flagstones, ambient occlusion and candle bounce into one RGB texture."""

import struct
from zlib import compress, crc32

import numpy as np


def write_png(path, pixels):
    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', crc32(kind + data))

    height, width, _ = pixels.shape
    # PNG Sub filter. No colour profile, these are data channels.
    raw = b''.join(b'\x01' + np.diff(line, axis=0, prepend=np.zeros((1, 3), dtype='u1')).tobytes()
                   for line in pixels)
    path.write_bytes(b'\x89PNG\r\n\x1a\n' +
                     chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)) +
                     chunk(b'IDAT', compress(raw, 9)) + chunk(b'IEND', b''))


def bake_plan(definition, target):
    # Pixel centres, +Z down. The game samples at the same coordinates on
    # the near and remote sides of a doorway, with no camera-relative offset.
    size = 1024
    z, x = (np.arange(size, dtype='f')[:, None]+.5)*17.5/size+27, (np.arange(size, dtype='f')+.5)*24/size+52
    rng = np.random.default_rng(317)
    # Hand-set courses, variable lengths and a pair of dark aisle borders.
    across = abs(z - 35.5)
    row = np.floor(across/.64).astype(int)
    width = rng.uniform(.82, 1.26, 18)[row]
    dx = (x + rng.uniform(-1, 1, 18)[row]) / width
    joint = np.minimum(abs(dx-np.round(dx))*width, abs(across-.64*np.round(across/.64)))
    stone = rng.uniform(.58, .78, (18, 100))[row, np.floor(dx).astype(int)]
    stone *= 1 - .31*np.exp(-(joint/.017)**2) + .08*np.exp(-((joint-.031)/.013)**2)
    stone *= 1 + .043*np.cos(x*4+z*2) + .041*np.sin(x*2.3-z*6)
    # Keep the mineral grain independent of the old court cobble UVs.
    for cells, amount in [(8,.036),(32,.032),(96,.031),(320,.023),(1024,.027)]:
        source = rng.normal(0,amount,(cells,cells))
        t = np.arange(size)*cells/size
        a = t.astype(int)
        b = (a+1)%cells
        f = t-a
        stripe = (1-f)*source[:,a]+f*source[:,b]
        stone += (1-f[:,None])*stripe[a]+f[:,None]*stripe[b]
    band = abs(across-1.92)
    inlay = np.where(band < .133, .46, 1.)
    inlay += .54 * (abs(band-.09)<.014)
    inlay = inlay + .60 * ((abs((x*1.5)%1-.5)*.51+band < .068) & (across>1.7))
    floor = stone * np.where((x>56.44) & (x<74.6), inlay, 1.)
    settings = np.ones_like(floor)
    candles = np.zeros_like(floor)

    def shade(channel, cx, cz, w, d, blur, depth):
        # Evaluate only the local footprint. Each shadow has a soft penumbra.
        ix = np.flatnonzero(abs(x-cx) < w/2+blur*3)
        iz = np.flatnonzero(abs(z-cz) < d/2+blur*3)
        u = np.maximum(0, abs(x[ix]-cx)-w/2)
        v = np.maximum(0, abs(z[iz]-cz)-d/2)
        channel[np.ix_(iz, ix)] *= 1-depth*np.exp(-(u*u+v*v)/blur**2)

    for p in definition['platforms']:
        name = p['name']
        cx, cz, w, d = (p[key] for key in ('x','z','width','depth'))
        bench = ' bench ' in name
        if bench or ' table ' in name:
            shade(floor, cx, cz, w-.2, d-.07, .38, .38 if bench else .56)
            inset = .25 if bench else .32
            for at in (cx-w/2+inset, cx, cx+w/2-inset):
                shade(floor, at, cz, .18 if bench else .28, d-.046, .095, .85)
            if bench:
                continue
            start = cx-w/2
            for i in range(6):
                for side in (-1, 1):
                    if (i+int(name[-1])+side+name.startswith('North')) % 7:
                        at = start+.52+i*(w-1.04)/5+.073*side
                        shade(settings, at, cz+side*.47, .13, .13, .106, .80)
            for fraction in (.26, .71):
                at = start+w*fraction
                candles += np.exp(-((x-at)**2+(z-cz-.08)**2)/.43)
                shade(settings, at, cz+.08, .06, .06, .059, .88)
            for fraction in (.53,.90):
                shade(settings, start+w*fraction, cz, .12, .12, .14, .82)
        elif name in ('Dais lower tread', 'Serving sideboard') or name.endswith(' chest'):
            shade(floor, cx, cz, w, d, .22, .76)
        elif name == 'Head table':
            for offset in (-2.65, -1.24, 1.36, 2.53):
                candles += np.exp(-((x-cx-.14)**2+(z-cz-offset)**2)/.42)

    # Reveal of the open west arch and the passage on the north side.
    edge = np.minimum(44.14-z+1.4*(abs(x-64)<1.3), z-27.36)
    edge = np.minimum(edge, 75.64-x+1.4*(abs(z-35)<1.2))
    edge = np.minimum(edge, x-52.36+1.4*(abs(z-42.7)<1.))
    floor *= .49+.51*np.clip(edge/.47,0,1)
    floor = np.round(floor*40)/40
    write_png(target, np.uint8(np.clip(np.stack([floor, settings, candles], axis=2)*255, 0, 255)))
