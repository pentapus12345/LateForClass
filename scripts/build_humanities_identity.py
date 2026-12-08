"""Export the fitted North Teaching visual sample as one streamed asset."""

import json
from math import cos, pi, sin
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
from architectural_finishes import FIRST_COURT_MANIFEST, platform_edge, scholars_materials
from build_great_hall_identity import emblem_mask, face, group, painted_material, panel
from build_library_court import solid_material
from build_vaulted_bays import OUTPUT


SOURCE = OUTPUT.parents[2] / 'source'
FULL_FACE = [(0, 0), (1, 0), (1, 1), (0, 1)]


def textile(temporary):
    """Original woven laurel, unfurled manuscript and inkwell."""
    height, width = 512, 416
    row, column = np.mgrid[:height, :width]
    x, y = (column+.5)/width, (row+.5)/height
    edge = np.minimum.reduce((x, 1-x, y, 1-y))
    cloth = np.full((height, width, 3), (106, 42, 52), dtype=np.float32)
    cloth[edge < .115] = (71, 78, 51)
    braid = ((column//4 + row//4) % 2) == 0
    cloth[((edge > .034) & (edge < .047)) | ((edge > .098) & (edge < .111))] = (177, 143, 76)
    cloth[(edge > .061) & (edge < .087) & braid] = (148, 132, 72)
    gold, olive = (180, 150, 78), (140, 148, 88)
    for side in (-1, 1):
        # Trace each branch and rotate its leaf ellipses along the stem.
        stem = .5 + side*(.258 - .66*(y-.51)**2)
        cloth[(abs(x-stem) < .006) & (y > .24) & (y < .79)] = gold
        for index in range(9):
            cy = .28 + index*.056
            cx = .5 + side*(.258 - .66*(cy-.51)**2)
            for turn in (-1, 1):
                dx, dy = x-(cx+turn*.023), y-(cy+turn*side*.011)
                s, c = sin(turn*side*.87), cos(turn*side*.87)
                leaf = ((dx*c+dy*s)/.039)**2 + ((-dx*s+dy*c)/.012)**2
                cloth[leaf < 1] = olive if turn < 0 else gold

    def fill(points, color):
        cloth[emblem_mask(x, y, points)] = color

    fill([(.332,.411),(.364,.47),(.35,.66),(.414,.71),(.615,.685),
          (.655,.711),(.638,.648),(.651,.463),(.605,.419)], (182, 150, 87))
    fill([(.356,.457),(.391,.519),(.374,.658),(.416,.685),(.611,.661),
          (.625,.49),(.586,.455)], (215, 184, 119))
    for index in range(7):
        line = .511 + .021*index + .008*np.sin((x-.42)*19)
        cloth[(abs(y-line)<.004) & (x>.410) & (x<.592-.02*(index%3))] = (105, 83, 54)
    fill([(.421,.263),(.451,.294),(.466,.359),(.452,.385),(.540,.385),
          (.529,.354),(.553,.292),(.580,.263)], (40, 47, 49))
    fill([(.502,.379),(.515,.384),(.578,.502),(.627,.536),(.609,.493),(.558,.449)], (221, 179, 91))
    wear = .91 + .052*np.cos(column*pi) + .032*np.cos(row*pi)
    wear += .034*np.sin(x*29+y*37) + np.random.default_rng(35).normal(0,.019,x.shape)
    pixels = np.ones((height, width, 4), dtype=np.float32)
    pixels[:,:,:3] = np.clip(cloth/255 * wear[...,None], 0, 1)
    image = bpy.data.images.new('Humanities laurel weave', width=width, height=height)
    image.pixels.foreach_set(pixels.ravel())
    path = str(Path(temporary)/'humanities-laurel.jpg')
    image.filepath_raw = path
    image.file_format = 'JPEG'
    image.save(quality=83)
    return painted_material('Humanities laurel weave', bpy.data.images.load(path))


def framed(materials, name, canvas, width, height, mouldings):
    f = group(materials)
    f.box('oak', -width/2, width/2, -height/2, height/2, -.012, .023, .47)
    for finish, depth, thickness in mouldings:
        a, b = width/2, height/2
        for side in (-1, 1):
            low, high = sorted((side*(a-thickness), side*a))
            f.box(finish, low, high, -b, b, .024, depth, .56)
            low, high = sorted((side*(b-thickness), side*b))
            f.box(finish, -a+thickness, a-thickness, low, high, .024, depth, .56)
        width -= 2*thickness
        height -= 2*thickness
    a, b = width/2, height/2
    panel(f, canvas, -a, a, -b, b, .037, FULL_FACE)
    f.group(name)


def hanging(materials, name, width, height):
    f = group(materials)

    def cloth(u, v, depth=0):
        x = width*(u-.5)
        y = height*(v-.5) + .022*(1-v)*cos(u*16)
        z = .081 + (.016+.027*(1-v))*cos(28*u+v*.8) + depth
        return (x,y,z)

    columns, rows = 26, 14
    for i in range(columns):
        a, b = i/columns, (i+1)/columns
        for j in range(rows):
            low, high = j/rows, (j+1)/rows
            uv = [(a,low),(b,low),(b,high),(a,high)]
            face(f, 'textile', [cloth(u,v) for u,v in uv], uv)
        face(f, 'hem', [cloth(a,0,-.013),cloth(b,0,-.013),cloth(b,0),cloth(a,0)])
    for u in (0, 1):
        for j in range(rows):
            a, b = j/rows, (j+1)/rows
            points = [cloth(u,a),cloth(u,b),cloth(u,b,-.013),cloth(u,a,-.013)]
            face(f, 'hem', points if u else points[::-1])

    half, top = width/2, height/2
    for i in range(10):
        angles = (i*pi/5, (i+1)*pi/5)
        a,b = [(top+.054+.022*cos(t), .078+.022*sin(t)) for t in angles]
        face(f, 'trim', [(-half-.075,*a), (half+.075,*a),
                          (half+.075,*b), (-half-.075,*b)])
    for side in (-1, 1):
        x = side*(half+.055)
        f.box('brass', x-.022, x+.022, top+.029, top+.079, .051, .105)
        x = side*(half-.105)
        f.box('oak', x-.034, x+.034, top+.037, top+.14, -.008, .031)
        f.box('brass', x-.015, x+.015, top+.038, top+.061, .030, .094)
    for i in range(9):
        x = (.07+.86*i/8-.5)*width
        f.box('hem', x-.018, x+.018, top-.012, top+.067, .061, .098)
    for i in range(32):
        x,y,z = cloth((i+.5)/32,0)
        face(f, 'hem', [(x-.007,y-.028,z),(x+.007,y-.036,z),
                        (x+.009,y+.004,z),(x-.008,y+.004,z)])
    f.group(name)


def oak_dado(materials, name, width):
    f = group(materials)
    half = width/2
    f.box('oak', -half, half, 0, .917, -.008, .025, .72)
    for low, high, depth in ((0,.10,.051),(.10,.146,.047),(.166,.205,.043),
                             (.785,.853,.047),(.853,.925,.059),(.925,.947,.045)):
        f.box('trim', -half, half, low, high, .025, depth, .89)
    for i in range(11):
        x = -half + (width-.056)*i/10 + .028
        f.box('trim', x-.028, x+.028, .145, .868, .026, .047, .58)
        if i == 10:
            continue
        a, b = x+.043, x+(width-.056)/10-.043
        f.box('trim', a,b,.235,.756,.026,.036,.77)
        f.box('oak', a+.032,b-.032,.269,.722,.037,.040,.62)
    f.group(name)


def build(temporary):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    _, oak, trim = scholars_materials(temporary)
    materials = {
        'oak': oak, 'trim': trim, 'textile': textile(temporary),
        'brass': solid_material('Aged bronze', (.34,.23,.108), .23),
        'hem': solid_material('Olive gold binding', (.44,.35,.15)),
        'black': solid_material('Ebonised frame', (.078,.047,.029)),
        'gilt': solid_material('Worn parcel gilt', (.55,.38,.17), .18),
    }
    for name in ('humanist', 'linguist', 'distinctions', 'grammar'):
        material = painted_material(name, bpy.data.images.load(str(SOURCE/f'humanities-{name}.jpg')))
        shader = material.node_tree.nodes.get('Principled BSDF')
        pigment = shader.inputs['Base Color'].links[0].from_socket
        material.node_tree.links.new(pigment, shader.inputs['Emission Color'])
        shader.inputs['Emission Strength'].default_value = .08
        materials[name] = material

    school = json.loads(FIRST_COURT_MANIFEST.read_text())
    teaching = next(area['definition'] for area in school['areas'] if area['id'] == 'north-teaching')
    walls = {wall['name']: wall for wall in teaching['platforms']}
    for name, wall_name, axis, side, station, y, create, dimensions in (
        ('Humanities tapestry', 'North back wall 53.5', 'z', -1, 58.63, 2.10, hanging, (1.83,1.85)),
        ('Older humanist', 'Latin entrance wall', 'x', 1, 79.28, 1.92, framed,
         ('humanist',1.23,1.53,(('black',.090,.076),('brass',.069,.013),('black',.062,.020)))),
        ('Younger linguist', 'Greek entrance wall', 'x', -1, 80.60, 1.95, framed,
         ('linguist',.94,1.27,(('oak',.083,.029),('gilt',.076,.035),('black',.055,.012)))),
        ('Examination distinctions', 'Candidates outer north wall', 'z', -1, 53.18, 1.76, framed,
         ('distinctions',2.07,1.11,(('trim',.064,.062),('oak',.052,.021)))),
        ('Grammar folio', 'North back wall 53.5', 'z', -1, 55.02, 1.69, framed,
         ('grammar',1.16,1.08,(('oak',.053,.047),))),
        ('Humanities oak wainscot', 'North back wall 53.5', 'z', -1, 57.25, 0, oak_dado, (7.46,)),
        ('Candidates textile', 'Candidates inner west return', 'x', -1, 77.57, 1.71, hanging, (.58,.82)),
    ):
        create(materials, name, *dimensions)
        plane = platform_edge(walls[wall_name], axis, side) + side*.011
        x, z = (plane, station) if axis == 'x' else (station, plane)
        root = bpy.data.objects[name]
        root.location = (x, -z, y)
        root.rotation_euler.z = side*pi/2 if axis == 'x' else (pi if side < 0 else 0)

    bpy.ops.export_scene.gltf(filepath=str(OUTPUT/'humanities_identity.glb'), export_format='GLB',
                             export_yup=True, export_image_format='AUTO')


if __name__ == '__main__':
    with TemporaryDirectory() as directory:
        build(directory)
