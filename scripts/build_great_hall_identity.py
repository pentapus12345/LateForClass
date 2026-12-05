"""Export the Great Hall visual identity sample as one on-demand asset."""

from math import cos, pi, sin
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
from architectural_finishes import reuse_wall_material
from build_library_court import Finish, solid_material
from build_vaulted_bays import OUTPUT

SOURCE_ATLAS = OUTPUT.parents[2] / 'source' / 'great-hall-scholars.jpg'
SHIELD = [(0.02, .96), (0.98, .96), (.98,.53), (.92,.35), (.79,.21),
          (.65,.11), (.5,.035), (.35,.11), (.21,.21), (.08,.35), (.02,.53)]
GOLD = (198, 154, 79)
SILVER = (204, 207, 194)
WINE = (112, 41, 47)
GREEN = (42, 65, 53)
BLUE = (42, 58, 79)
CHARCOAL = (49, 45, 43)


def emblem_mask(x, y, points):
    inside = np.zeros_like(x, dtype=bool)
    for (x0, y0), (x1, y1) in zip(points, points[1:] + points[:1]):
        if y0 != y1:
            inside ^= ((y > y0) != (y > y1)) & (x < x0 + (y-y0)*(x1-x0)/(y1-y0))
    return inside


def star(center_x, center_y, radius):
    return [(center_x + sin(i*pi/5)*radius*(1 if i % 2 == 0 else .43),
             center_y + cos(i*pi/5)*radius*(1 if i % 2 == 0 else .43)) for i in range(10)]


def emblem(image, x, y, design, color):
    def fill(points):
        image[emblem_mask(x, y, points)] = color

    if design == 'key':
        image[((x-.5)**2+(y-.75)**2 < .15**2) & ((x-.5)**2+(y-.75)**2 > .082**2)] = color
        fill([(.46,.63),(.54,.63),(.54,.16),(.46,.16)])
        fill([(.51,.39),(.68,.39),(.68,.31),(.62,.31),(.62,.24),(.51,.24)])
    elif design == 'book':
        for side in (-1, 1):
            fill([(.50+side*u, v) for u, v in [
                (.025,.28),(.18,.32),(.37,.30),(.37,.68),(.18,.71),(.025,.63)]])
    elif design == 'stars':
        for cx, cy in ((.30,.67),(.69,.67),(.50,.29)):
            fill(star(cx, cy, .151))
    else:
        fill([(.22,.28),(.30,.36),(.33,.59),(.38,.68),(.46,.72),(.46,.80),(.54,.80),
              (.54,.72),(.62,.68),(.67,.59),(.70,.36),(.78,.28),(.78,.23),(.22,.23)])
        image[(x-.5)**2+(y-.155)**2<.052**2] = color


def shield_texture(image, x, y):
    image[emblem_mask(x, y, SHIELD)] = GOLD
    u, v = (x-.5)/.89+.5, (y-.5)/.90+.5
    inner = emblem_mask(u, v, SHIELD)
    fields = [(False, True, GREEN, 'key', SILVER), (True, True, WINE, 'book', GOLD),
              (False, False, BLUE, 'stars', SILVER), (True, False, CHARCOAL, 'bell', GOLD)]
    for right, upper, tint, design, thread in fields:
        region = inner & ((x>.5) == right) & ((y>.53) == upper)
        image[region] = tint
        center_x = .705 if right and upper else .295 if upper else .671 if right else .329
        center_y = .742 if upper else .374
        emblem(image, np.where(region, (x-center_x)/.39+.5, -2),
               (y-center_y)/.335+.5, design, thread)
    seam = inner & ((abs(x-.5)<.006) | (abs(y-.53)<.006))
    image[seam] = GOLD


def cloth_atlas(path):
    row, column = np.mgrid[0:512,0:768]
    x, y = (column % 256+.5)/256, (row+.5)/512
    image = np.empty((512,768,3), dtype=np.float32)
    image[:,:256] = CHARCOAL
    shield_texture(image[:,:256], x[:,:256], y[:,:256])
    for panel, base, edge, motifs in (
        (1, WINE, GOLD, [('book',.50,.66,.79,.26), ('bell',.50,.31,.66,.21)]),
        (2, (60,70,53), (179,146,86), [('key',.33,.53,.36,.60), ('bell',.68,.53,.33,.60)]),
    ):
        sl = slice(panel*256, (panel+1)*256)
        here, u, v = image[:,sl], x[:,sl], y[:,sl]
        here[:] = base
        distance = np.minimum(np.minimum(u,1-u), np.minimum(v,1-v))
        border = ((distance>.046) & (distance<.058)) | ((distance>.113) & (distance<.122))
        here[border] = edge
        diamonds = abs((u*13) % 1 - .5)+abs((v*19) % 1 - .5) < .25
        here[diamonds & (distance>.064) & (distance<.11)] = edge
        for design, cx, cy, width, height in motifs:
            emblem(here, (u-cx)/width+.5, (v-cy)/height+.5, design, SILVER if design=='key' else edge)
    rng = np.random.default_rng(32)
    warp = .94 + .063*np.cos(column*pi) + .039*np.cos((row+column*.5)*pi*.77)
    wear = 1 + .052*np.sin(column*.067+row*.021) + .055*np.cos(row*.103-column*.023)
    grain = rng.normal(0, .027, x.shape)
    rgb = np.clip(image/255*(warp*wear+grain)[...,None],0,1)
    atlas = bpy.data.images.new('Woven heraldry atlas', width=768, height=512)
    rgba = np.concatenate([rgb,np.ones((*rgb.shape[:2],1))],axis=2).astype(np.float32)
    atlas.pixels.foreach_set(rgba.ravel())
    atlas.filepath_raw = str(path)
    atlas.file_format = 'JPEG'
    atlas.save(quality=83)
    return bpy.data.images.load(str(path))


def painted_material(name, image):
    material = solid_material(name, (.8,.8,.8))
    material.use_backface_culling = True
    node = material.node_tree.nodes.new('ShaderNodeTexImage')
    node.image = image
    material.node_tree.links.new(node.outputs['Color'],
        material.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    return material


def group(materials):
    return Finish({'platforms': []}, materials)


def face(f, material, points, uv=None):
    f.mesh(material).quad([(x,-z,y) for x,y,z in points], uv or [(x,y) for x,y,_ in points])


def panel(f, material, x0, x1, y0, y1, z, uv):
    face(f, material, [(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)], uv)


def outline(f, material, points, width, height, z, x_offset=0, y_offset=0):
    def vertex(u, v):
        return ((u-.5)*width+x_offset, (v-.5)*height+y_offset, z)

    middle = vertex(.5,.52)
    for a, b in zip(points, points[1:]+points[:1]):
        face(f, material, [vertex(*b), vertex(*a), middle, middle],
             [(b[0]/3,b[1]),(a[0]/3,a[1]),(.5/3,.52),(.5/3,.52)])


def shield(materials, name, width, height, motto=False):
    f = group(materials)
    for (u, v), (s, t) in zip(SHIELD, SHIELD[1:] + SHIELD[:1]):
        x, y = (u-.5)*(width+.14), (v-.5)*(height+.15)
        a, b = (s-.5)*(width+.14), (t-.5)*(height+.15)
        face(f,'oak',[(x,y,.045),(a,b,.045),(a,b,-.006),(x,y,-.006)],
             [(x,y),(a,b),(a,b-.051),(x,y-.051)])
    outline(f, 'oak', SHIELD, width+.14, height+.15, .045)
    outline(f, 'brass', SHIELD, width+.05, height+.06, .070)
    outline(f, 'textile', SHIELD, width, height, .083)
    if motto:
        y = -height*.51
        f.box('oak', -width*.56, width*.56, y-.105, y+.040, .02, .087, .45)
        f.box('brass', -width*.53, width*.53, y-.100, y-.087, .086, .091)
    f.group(name)
    if motto:
        label = bpy.data.curves.new('College motto lettering', type='FONT')
        label.body = 'AD HORAM, QUOCUMQUE MODO'
        label.align_x = 'CENTER'
        label.size = width*.045
        label.extrude = .0006
        lettering = bpy.data.objects.new(label.name, label)
        bpy.context.collection.objects.link(lettering)
        lettering.location = (0,-.092,y-.058)
        lettering.rotation_euler.x = pi/2
        lettering.data.materials.append(materials['brass'])
        lettering.parent = bpy.data.objects[name]


def portrait(materials, name, frame, index, width, height):
    f = group(materials)
    for trim, depth, thickness in frame:
        a, b = width/2, height/2
        for edge in (-1,1):
            left,right = sorted((edge*(a-thickness),edge*a))
            low,high = sorted((edge*(b-thickness),edge*b))
            f.box(trim,left,right,-b,b,.015,depth,.43)
            f.box(trim,-a+thickness,a-thickness,low,high,.015,depth,.43)
        width -= 2*thickness
        height -= 2*thickness
    a, b = width/2+.003, height/2+.003
    u, U = (index+.018)/3, (index+.982)/3
    panel(f,'portraits',-a,a,-b,b,.047,[(u,.12),(U,.12),(U,.988),(u,.988)])
    f.group(name)


def hanging(materials, name, tile, width, height, pennant):
    f = group(materials)
    def hang_point(i, j):
        u, v = i/12, j/8
        x = width*(u-.5)
        y = height*(v-.5) + (1-v)*(.16*(2*abs(u-.5)) if pennant else .015*cos(u*19))
        z = .053+.03*(1-v)*cos(u*20)+.018*cos(u*14+v*3)
        return (x,y,z), ((tile+.012+u*.976)/3,.013+v*.974)

    for i in range(12):
        for j in range(8):
            points, uv = zip(*(hang_point(u,v) for u,v in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]))
            face(f, 'textile', points, uv)
    a, b = width/2, height/2
    f.box('oak', -a-.087,a+.087,b-.018,b+.035,.017,.103, .55)
    for x in (-a-.087,a+.059):
        f.box('brass',x,x+.028,b-.023,b+.040,.014,.109)
    for x in (-a+.11, a-.11):
        f.box('brass',x-.012,x+.012,b+.031,b+.082,.014,.083)
    if not pennant:
        for i in range(45):
            x,y,z = hang_point(i*12/44,0)[0]
            tail = y-.041-(i%3)*.004
            face(f,'thread',[(x-.006,tail,z+.004),(x+.006,tail,z+.006),
                             (x+.008,y+.005,z),(x-.008,y+.005,z)])
    f.group(name)


def cup(f, material, x, y, z, profile, handles=False):
    sides = 12

    def ring(radius, height, side):
        angle = side*2*pi/sides
        return (x+radius*cos(angle),y+height,z+radius*sin(angle))

    for (height,radius),(rise,spread) in zip(profile,profile[1:]):
        for side in range(sides):
            face(f,material,[ring(radius,height,side+1),ring(radius,height,side),
                             ring(spread,rise,side),ring(spread,rise,side+1)])
    if handles:
        for side in (-1,1):
            for index in range(10):
                def grip(step, edge):
                    angle = step*pi/10
                    return (x+side*(.111+.065*sin(angle)+edge), y+.20+.078*cos(angle), z+.013)
                face(f,material,[grip(index,0),grip(index+1,0),grip(index+1,.015),grip(index,.015)])
                face(f,material,[grip(index,.015),grip(index+1,.015),grip(index+1,0),grip(index,0)])


def cabinet(materials):
    f = group(materials)
    f.box('oak',-.67,.67,0,.18,0,.40,.51)
    f.box('oak',-.67,.67,.18,.67,0,.375,.62)
    f.box('oak',-.66,.66,.67,1.93,0,.042,.70)
    f.box('felt',-.60,.60,.70,1.87,.045,.051)
    for x in (-.64,.60):
        f.box('oak',x,x+.04,.67,1.94,.022,.382,.48)
    for y in (.65,1.22,1.87):
        f.box('oak',-.65,.65,y,y+.045,.030,.383,.50)
    for y, width, projection in ((.03,.705,.420),(.65,.691,.411),(1.90,.687,.408),(1.95,.705,.425)):
        f.box('rim',-width,width,y,y+.036,0,projection,.55)
    half, sill = .627, .696
    for x in (-half,-.026,half-.052):
        f.box('rim',x,x+.052,sill,1.871,.351,.406,.52)
    for y in (sill,1.234,1.827):
        f.box('rim',-.627,.627,y,y+.043,.350,.405,.52)
    for a,b in ((-.575,-.026),(.026,.575)):
        panel(f,'glass',a,b,.737,1.828,.386,[(0,0),(1,0),(1,1),(0,1)])
    for x in (-.083,.083):
        f.box('brass',x-.015,x+.015,1.15,1.24,.406,.420)
    for x in (-.35,.35):
        f.box('rim',x-.260,x+.260,.244,.565,.373,.391,.50)
        f.box('oak',x-.224,x+.224,.278,.531,.389,.398,.45)
    cup(f,'brass',-.34,1.265,.224,[(0,.07),(.035,.07),(.06,.032),(.11,.040),(.13,.068),
                                  (.18,.101),(.26,.123),(.28,.127),(.286,.117),(.247,.109),(.16,.039)],True)
    cup(f,'silver',.17,1.265,.174,[(0,.046),(.06,.029),(.11,.041),(.15,.076),(.232,.079),
                                  (.255,.088),(.255,.077),(.215,.068),(.134,.035)])
    cup(f,'silver',-.36,.698,.208,[(0,.061),(.026,.061),(.055,.035),(.092,.041),(.123,.090),
                                   (.168,.107),(.193,.110),(.193,.100),(.146,.085),(.10,.039)],True)
    f.box('oak',.10,.38,.699,.760,.108,.301,.46)
    f.box('rim',.204,.276,.759,.878,.152,.239,.49)
    badge = [(0,.93),(1,.93),(1,.43),(.84,.24),(.50,0),(.16,.24),(0,.43)]
    outline(f,'brass',badge,.269,.276,.245, x_offset=.24, y_offset=.991)
    outline(f,'textile',SHIELD,.216,.222,.252, x_offset=.24, y_offset=.990)
    for i in range(28):
        angle=i*2*pi/28
        def coin(theta,r):
            return (.44+sin(theta)*r,1.488+cos(theta)*r,.235)
        face(f,'brass',[coin(angle+2*pi/28,.106),coin(angle,.106),(.44,1.488,.239),(.44,1.488,.239)])
    f.box('oak',.365,.515,1.267,1.395,.178,.289,.60)
    f.group('HonoursCabinet')


def build(temporary):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    materials = {
        'oak': reuse_wall_material('Panelled oak', 'Honours figured oak', temporary, (.29,.16,.089), .44),
        'rim': solid_material('Dark oak furniture mouldings', (.154,.077,.044)),
        'brass': solid_material('Antique brass and gilt', (.59,.37,.114), .18),
        'silver': solid_material('Pewter and silver plate', (.42,.46,.45), .23),
        'felt': solid_material('Faded green cabinet lining', (.051,.113,.090)),
        'thread': solid_material('Tapestry jute fringe', (.23,.166,.086)),
        'glass': solid_material('Cabinet glazing', (.57,.67,.65)),
        'portraits': painted_material('Oil paintings', bpy.data.images.load(str(SOURCE_ATLAS))),
        'textile': painted_material('Woven college heraldry', cloth_atlas(Path(temporary)/'heraldry.jpg')),
    }
    glass = materials['glass']
    glass.surface_render_method = 'BLENDED'
    shader = glass.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Alpha'].default_value = .17
    shader.inputs['Roughness'].default_value = .29
    paintings = materials['portraits']
    shader = paintings.node_tree.nodes.get('Principled BSDF')
    pigment = shader.inputs['Base Color'].links[0].from_socket
    paintings.node_tree.links.new(pigment, shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value = .10
    shield(materials, 'DaisArms', 1.68, 1.64, motto=True)
    shield(materials, 'BookPassageCrest', .49, .52)
    portrait(materials,'EarlyMaster',[('rim',.097,.056),('brass',.086,.017),('rim',.065,.014)],0,1.05,1.51)
    portrait(materials,'Headmistress',[('oak',.106,.059),('rim',.083,.031),('brass',.067,.020)],1,1.17,1.55)
    portrait(materials,'NaturalPhilosopher',[('brass',.092,.023),('oak',.083,.052),('brass',.064,.016)],2,1.21,1.60)
    hanging(materials, 'CollegeBanner', 1, 1.31, 2.67, pennant=True)
    hanging(materials, 'HearthTapestry', 2, 1.58, 1.16, pennant=False)
    cabinet(materials)
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT / 'great_hall_identity.glb'), export_format='GLB',
                             export_yup=True, export_image_format='AUTO')


if __name__ == '__main__':
    with TemporaryDirectory() as directory:
        build(directory)
