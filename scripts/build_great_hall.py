"""Export the Great Hall roof, fitted openings and joinery as one streamed asset."""

import json
from math import cos, hypot, pi, sin, sqrt
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
from architectural_finishes import (
    FIRST_COURT_MANIFEST, OAK_CAP, finish_source, panelled_walls, platform_edge,
    reuse_wall_material, scholars_materials,
)
from build_library_court import Finish, door_leaf, solid_material
from build_vaulted_bays import OUTPUT
from great_hall_furnishings import dressing, hearth, joinery
from refectory_kit import beam, high_table_screen, oak_materials, panelling, plank_top
from refectory_bake import bake_plan
from great_hall_gallery import (
    chest, gallery_blank, gallery_lights, hall_hangings, under_gallery, woven_heraldry,
)


SOUTH_CORBELS = (54.3, 57.8, 61.3, 64.8, 68.3, 71.8, 73.6)


class HallFinish(Finish):
    def box(self, finish, x0, x1, y0, y1, z0, z1, repeat=1.2):
        if finish in ('oak','trim') and max(x1-x0,y1-y0,z1-z0) > .37:
            beam(self,finish,x0,x1,y0,y1,z0,z1)
        else:
            super().box(finish,x0,x1,y0,y1,z0,z1,repeat)


def roof_and_trusses(f):
    # World positions in metres. Blender uses negative world Z for its Y axis.
    south, middle, north = 27, 35.75, 44.5
    eaves, ridge = 7.0, 10.2
    for a, b, height_a, height_b, overhang_a, overhang_b in (
        (south, middle, eaves, ridge, south - .35, middle),
        (middle, north, ridge, eaves, middle, north + .35),
    ):
        for finish, left, right, start, end, rise in (
            ('roof', 51.72, 76.28, overhang_a, overhang_b, 0),
            ('soffit', 52, 76, a, b, -.14),
        ):
            points = [(left, -start, height_a + rise), (left, -end, height_b + rise),
                      (right, -end, height_b + rise), (right, -start, height_a + rise)]
            uv = [(x / 2.4, -z / 1.6) for x, z, _ in points]
            if finish == 'soffit':
                uv = [((x-52)/24, (-z-south)/(north-south)) for x,z,_ in points]
                points.reverse()
                uv.reverse()
            f.mesh(finish).quad(points, uv)
    for side, x in ((-1, 52), (1, 76)):
        for a, b, height_a, height_b in ((south, middle, 7, 10.2), (middle, north, 10.2, 7)):
            points = [(x, -a, 6.995), (x, -b, 6.995),
                      (x, -b, height_b - .01), (x, -a, height_a - .01)]
            uv = [(-z / 2.4, y / 1.6) for _, z, y in points]
            if side > 0:
                points.reverse()
                uv.reverse()
            for plane, reverse in ((x, False), (x - .36 * side, True)):
                vertices = [(plane, z, y) for _, z, y in points]
                f.mesh('cut').quad(vertices[::-1] if reverse else vertices, uv[::-1] if reverse else uv)
    for z in (26.68, 44.78):
        f.box('trim', 51.72, 76.28, 6.81, 7.01, z - .057, z + .057)
    f.box('trim', 51.72, 76.28, 10.06, 10.21, 35.67, 35.83)

    def timber(x, a, b, thickness, width):
        z, y = a
        end_z, end_y = b
        dz, dy = end_z - z, end_y - y
        length = hypot(dz, dy)
        oz, oy = -dy / length * thickness / 2, dz / length * thickness / 2
        corners = [(z + oz, y + oy), (z - oz, y - oy),
                   (end_z - oz, end_y - oy), (end_z + oz, end_y + oy)]
        low = [(x - width / 2, -pz, py) for pz, py in corners]
        high = [(x + width / 2, -pz, py) for pz, py in corners]
        faces = [low[::-1], high]
        for i in range(4):
            j = (i + 1) % 4
            faces.append([low[i], low[j], high[j], high[i]])
        for face in faces:
            f.mesh('trim').quad(face, [
                ((-pz*dz+py*dy)/length/2.8, ((pz*dy+py*dz)/length+px)/.81)
                for px,pz,py in face])

    for x in (55.3, 61.15, 66.85, 73.65):
        for edge, inward in ((27.36, 1), (44.14, -1)):
            post = edge + .24 * inward
            tip = edge + 2.22 * inward
            # The east gallery's open jump bay needs 3.78 + 1 + 1.8 m
            # clear. Bear this truss on a shallow high corbel at the eaves.
            above_jump = x == 73.65 and inward < 0
            base, seat, tie = (6.65, 6.83, 7.045) if above_jump else (5.15, 5.46, 6.42)
            f.box('cut', x - .28, x + .28, base, seat, post - .26, post + .26)
            timber(x, (post, seat-.05), (post, max(7.02, tie)), .23, .31)
            timber(x, (post, tie), (tip, tie), .27, .33)
            timber(x, (post, seat+.15), (tip, tie), .19, .29)
            timber(x, (tip, tie), (tip, 7.62), .20, .28)
            timber(x, (tip, 7.02), (middle, 8.90), .23, .28)
            timber(x, (edge, 6.83), (middle, 10.05), .23, .30)
        timber(x, (middle, 8.87), (middle, 10.04), .20, .24)
    for z,y in ((27.48,6.77),(30.13,7.92),(33,8.96),(35.75,10.01),
                (38.50,8.96),(41.37,7.92),(44.02,6.77)):
        f.box('trim', 52.22, 75.78, y-.16, y, z-.075, z+.075)


def glazing(f, wall):
    cut = wall['windowOpening']
    axis = cut['axis']
    center, radius = cut['center'], cut['width'] / 2
    low, high = cut['bottom'], cut['bottom'] + cut['height']
    plane = wall[axis]
    # Court-facing lights use the manifest's transparent collision panes.
    clear_view = axis == 'z' and wall['z'] > 40
    for i in range(3):
        a, b = center - radius + i * 2 * radius / 3, center - radius + (i+1) * 2 * radius / 3
        for j in range(0 if clear_view else 3):
            bottom, top = low + j * (high-low) / 3, low + (j+1) * (high-low) / 3
            if axis == 'z':
                f.box(('glassLight','glassShade')[(i+j) % 2], a+.015,b-.015,bottom+.016,top-.016,plane-.022,plane+.022)
            else:
                f.box(('glassLight','glassShade')[(i+j) % 2], plane-.022,plane+.022,bottom+.016,top-.016,a+.015,b-.015)
        if i:
            if axis == 'z':
                f.box('cut',a-.037,a+.037,low,high,plane-.075,plane+.075)
            else:
                f.box('cut',plane-.075,plane+.075,low,high,a-.037,a+.037)
    for fraction in (1/3, 2/3):
        bar = low + fraction * (high-low)
        if axis == 'z':
            f.box('cut',center-radius,center+radius,bar-.039,bar+.039,plane-.08,plane+.08)
        else:
            f.box('cut',plane-.08,plane+.08,bar-.039,bar+.039,center-radius,center+radius)


def arch(f, wall):
    """Draw the same elliptical head sampled by Level's collision bands."""
    opening = wall['windowOpening']
    axis, center = opening['axis'], opening['center']
    half = opening['width'] / 2
    bottom = opening['bottom']
    top, spring = bottom + opening['height'], wall['archSpring']
    axis_width = wall['width' if axis == 'x' else 'depth']
    inner, outer = wall[axis] - axis_width / 2, wall[axis] + axis_width / 2
    # Let the casing sit proud of the stone faces, keeping the space
    # between the actual opening edges free.
    inner, outer = inner - .05, outer + .05
    ring_width = .142

    def vertex(u, y, plane):
        return (u, -plane, y) if axis == 'z' else (plane, -u, y)

    def quad(profile, reverse=False, reveal=False):
        coords = [(u / 1.3, (plane if reveal else y) / 1.3) for u, y, plane in profile]
        vertices = [vertex(u, y, plane) for u, y, plane in profile]
        if reverse != (axis == 'x'):
            coords.reverse()
            vertices.reverse()
        f.mesh('cut').quad(vertices, coords)

    # Seat the lining just inside the rough opening to avoid a coplanar
    # jamb face shared with the main ashlar wall.
    reveal = .002
    casing_outer = [(center-half-ring_width, center-half+reveal),
                    (center+half-reveal, center+half+ring_width)]
    for a, b in casing_outer:
        if axis == 'z':
            f.box('cut',a,b,bottom,spring,inner,outer)
        else:
            f.box('cut',inner,outer,bottom,spring,a,b)

    profile = [(center + half*t, spring + (top-spring)*sqrt(1-t*t)) for t in
               (i / 8 - 1 for i in range(17))]
    for (a, low), (b, high) in zip(profile, profile[1:]):
        for face, reverse in ((inner, True), (outer, False)):
            quad([(a,low,face),(b,high,face),(b,top+.11,face),(a,top+.11,face)], reverse)
        quad([(a,low,inner),(b,high,inner),(b,high,outer),(a,low,outer)], reveal=True)


def gallery_joinery(f):
    for wall in f.walls:
        name = wall['name']
        if not name.startswith(('South viewing gallery ', 'East jump gallery ')):
            continue
        x0, x1 = (platform_edge(wall, 'x', side) for side in (-1, 1))
        z0, z1 = (platform_edge(wall, 'z', side) for side in (-1, 1))
        y, top = wall['y'], wall['y'] + wall['height']
        if name.endswith('deck'):
            if name.startswith('South'):
                for x in SOUTH_CORBELS:
                    f.box('cut', x-.14, x+.14, y-.51, y-.19, z0, z0+.76)
                    f.box('trim', x-.085, x+.085, y-.20, y, z0, z1+.018)
            else:
                for z in (39.02, 41.0, 43.0):
                    f.box('cut', x1-.76, x1, y-.54, y-.19, z-.14, z+.14)
                    f.box('trim', x0-.018, x1, y-.20, y, z-.085, z+.085)
        elif wall.get('opacity') == 0:
            f.box('trim', x0, x1, y+.075, y+.15, z0, z1)
            f.box('trim', x0, x1, top-.10, top, z0, z1)
            along_x = x1-x0 > z1-z0
            start, end = (x0, x1) if along_x else (z0, z1)
            posts = max(2, round((end-start)/.22) + 1)
            for i in range(posts):
                center = start + .035 + (end-start-.07)*i/(posts-1)
                thickness = .045 if i in (0, posts-1) else .028
                a, b = center-thickness, center+thickness
                if along_x:
                    f.box('oak', a, b, y, top-.10, z0+.025, z1-.025)
                else:
                    f.box('oak', x0+.025, x1-.025, y, top-.10, a, b)


def maintenance_fittings(f):
    for z in (17.10, 19.66):
        f.box('trim',66.69,67.17,.05,1.67,z-.04,z+.04)
    for y in (.43,.91,1.39):
        f.box('oak',66.64,67.14,y,y+.06,17.08,19.70)
    for z in (17.49,18.06,19.24):
        f.box('iron',66.73,66.99,.49,.71,z-.145,z+.145)
        f.box('brass',66.73,66.99,.70,.73,z-.15,z+.15)
    f.box('iron',66.73,66.8,1.05,2.75,19.99,20.08)
    f.box('iron',66.73,69.2,2.71,2.8,19.99,20.08)
    for z in (19.1,19.28):
        f.box('oak',67.04,67.08,.15,1.29,z-.016,z+.016)
        f.box('trim',66.99,67.11,.00,.16,z-.07,z+.07)


def hall(f, definition, gallery_threshold):
    roof_and_trusses(f)
    # Lead covers on the low links meet the existing walls below their rooflines.
    f.box('roof', 49.68, 52.03, 3.358, 3.45, 44, 46.28)
    f.box('roof', 49.66, 52.03, 3.358, 3.45, 41.52, 44)
    for south, north, ya, yb in (
        (44.50, 46.52, 3.38, 3.57), (46.52, 48.52, 3.57, 3.38),
    ):
        f.mesh('roof').quad([(62.47, -south, ya), (62.47, -north, yb),
                             (65.53, -north, yb), (65.53, -south, ya)],
                            [(62.47, south), (62.47, north), (65.53, north), (65.53, south)])
    for x in (62.47, 65.53):
        for south, north, ya, yb in ((44.50, 46.52, 3.38, 3.57), (46.52, 48.52, 3.57, 3.38)):
            points = [(x, -south, 3.359), (x, -north, 3.359), (x, -north, yb), (x, -south, ya)]
            uv = [(-z, y) for _, z, y in points]
            if x > 64:
                points.reverse()
                uv.reverse()
            f.mesh('roof').quad(points, uv)
    for wall in f.walls:
        name = wall['name']
        if wall.get('opacity') == 0 and (' table' in name or ' bench' in name or
                                        name.endswith((' chair', ' sideboard'))):
            joinery(f, wall, plank_top)
        if name.endswith(' chest'):
            chest(f, wall)
        if 'windowOpening' not in wall:
            continue
        if 'archSpring' in wall:
            arch(f, wall)
        elif name.startswith('South Hall bay '):
            gallery_lights(f, wall)
        else:
            f.opening(name,'cut',casing=.115,depth=.054)
            if wall['windowOpening']['bottom'] and name != 'Hall east balcony portal':
                glazing(f,wall)
    panelling(f)
    high_table_screen(f)
    gallery_joinery(f)
    gallery_blank(f, gallery_threshold)
    under_gallery(f, SOUTH_CORBELS)
    # The outdoor elevations read as blind masonry at these bays. The
    # outward-only backs sit beyond the threshold clip planes.
    for mouth in definition['shortWay']['mouths']:
        plane = mouth['plane'] + .075
        half, top = mouth['width'] / 2, mouth['height']
        center = mouth['x'] if mouth['axis'] == 'z' else mouth['z']
        profile = [(center-half,0), (center+half,0), (center+half,top), (center-half,top)]
        points = [(u,-plane,y) if mouth['axis'] == 'z' else (plane,-u,y) for u,y in profile]
        uv = [(u/3.2,y/2.2) for u,y in profile]
        if mouth['axis'] == 'x':
            points.reverse()
            uv.reverse()
        f.mesh('cut').quad(points, uv)
    # Fitted oak boarding below the windows, terminating at each door.
    runs = [
        [(75.64,27.36),(75.64,30.383)],
        [(75.64,32.917),(75.64,33.733)],
        [(75.64,36.267),(75.64,44.14),(73.267,44.14)],
        [(70.733,44.14),(65.292,44.14)],
        [(62.708,44.14),(52.36,44.14),(52.36,43.817)],
        [(52.36,41.583),(52.36,36.76)],
        [(52.36,33.44),(52.36,27.36)],
    ]
    for path in runs:
        panelled_walls(f.mesh('cut'), f.mesh('oak'), f.mesh('trim'), path, OAK_CAP)
    hearth(f)
    center_y, center_z = 4.92, 40.85
    for i in range(32):
        angle, following = i*pi/16, (i+1)*pi/16
        def point(radius, theta, x):
            return (x, -(center_z+radius*cos(theta)), center_y+radius*sin(theta))
        edge = [point(.70, angle, 52.45), point(.70, following, 52.45)]
        inside = [point(.60, angle, 52.45), point(.60, following, 52.45)]
        f.mesh('clockRim').quad([edge[1],edge[0],inside[0],inside[1]], [(0,0)]*4)
        f.mesh('clockFace').quad([inside[1],inside[0],point(0,0,52.46),point(0,0,52.46)], [(0,0)]*4)
    for i in range(12):
        theta = i*pi/6
        y,z = center_y+.49*sin(theta),center_z+.49*cos(theta)
        f.box('iron',52.47,52.485,y-.021,y+.021,z-.021,z+.021)
    for y,z in ((.31,0),(0,.40)):
        f.box('iron',52.474,52.50,center_y-.014,center_y+y+.014,center_z-.014,center_z+z+.014)
    maintenance_fittings(f)
    f.candle_centers = []
    dressing(f)
    hall_hangings(f)
    f.group('GreatHall')
    bpy.data.objects['GreatHall']['candleCenters'] = f.candle_centers


def woven_cloth(temporary):
    row, column = np.mgrid[0:96,0:288]
    palette = np.array([(.42,.108,.139), (.143,.263,.193), (.57,.417,.215)])
    variation = .89 + .055*np.cos(column*pi) + .036*np.cos(row*pi)
    variation += .029*np.sin(row*.29+column*.66)
    variation += np.random.default_rng(37).normal(0,.023,row.shape)
    rgba = np.ones((*row.shape,4),dtype=np.float32)
    rgba[:,:,:3] = np.clip(palette[column//96]*variation[...,None],0,1)
    image = bpy.data.images.new('Refectory woven wool',width=288,height=96)
    image.pixels.foreach_set(rgba.ravel())
    image.filepath_raw = str(Path(temporary)/'Refectory wool.jpg')
    image.file_format = 'JPEG'
    image.save(quality=83)
    cloth = solid_material('Refectory burgundy, pine and gold wool', (.7,.7,.7))
    shader = cloth.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .86
    pigment = cloth.node_tree.nodes.new('ShaderNodeTexImage')
    pigment.image = bpy.data.images.load(image.filepath_raw)
    cloth.node_tree.links.new(pigment.outputs['Color'],shader.inputs['Base Color'])
    return cloth



def soffit_material(temporary):
    # Author three quiet pools of reflected candlelight as an emissive map.
    # No scene light count changes as the Hall crosses a residency boundary.
    material = reuse_wall_material('Aged lime plaster', 'Great Hall roof boards', temporary, (.27,.18,.112), .39)
    shader = material.node_tree.nodes.get('Principled BSDF')
    node = shader.inputs['Base Color'].links[0].from_node
    source = node.image
    width, height = source.size
    texels = np.empty(width*height*4,dtype=np.float32)
    source.pixels.foreach_get(texels)
    texels = texels.reshape(height,width,4)
    row,column = np.mgrid[0:160,0:288]
    x = 52+(column+.5)*24/288
    z = 27+(row+.5)*17.5/160
    boards = texels[((z/1.6)%1*height).astype(int),((x/2.4)%1*width).astype(int)].copy()
    warm = np.zeros(x.shape,dtype=np.float32)
    for center in (58.5,64.15,70.05):
        warm += np.exp(-((x-center)/2.35)**2-((z-35.75)/2.04)**2)
    emission = np.ones_like(boards)
    emission[:,:,:3] = warm[...,None]*np.array([.43,.162,.051])
    for name,pixels,socket in (('Quiet oak roof lining',boards,'Base Color'),
                               ('Reflected chandelier light',emission,'Emission Color')):
        image = bpy.data.images.new(name,width=288,height=160)
        image.pixels.foreach_set(pixels.ravel())
        image.filepath_raw = str(Path(temporary)/(name+'.jpg'))
        image.file_format = 'JPEG'
        image.save(quality=87)
        if socket == 'Emission Color':
            node = material.node_tree.nodes.new('ShaderNodeTexImage')
        node.image = bpy.data.images.load(image.filepath_raw)
        material.node_tree.links.new(node.outputs['Color'],shader.inputs[socket])
    shader.inputs['Emission Strength'].default_value = .54
    return material

def hearth_flame_material(temporary):
    material = solid_material('Hearth flame', (1, 1, 1))
    levels = np.linspace(0, 1, 64)
    stops = (0, .19, .50, .78, 1)
    colors = ((.61,.095,.012), (1,.70,.18), (.98,.36,.046), (.81,.15,.018), (.57,.052,.008))
    gradient = np.ones((64, 4, 4), dtype=np.float32)
    for channel in range(3):
        gradient[:, :, channel] = np.interp(levels, stops, [color[channel] for color in colors])[:, None]
    image = bpy.data.images.new('Hearth flame gradient', width=4, height=64)
    image.pixels.foreach_set(gradient.ravel())
    image.filepath_raw = str(Path(temporary)/'Hearth flame gradient.png')
    image.file_format = 'PNG'
    image.save()
    shader = material.node_tree.nodes.get('Principled BSDF')
    node = material.node_tree.nodes.new('ShaderNodeTexImage')
    node.image = bpy.data.images.load(image.filepath_raw)
    node.extension = 'EXTEND'
    for socket in ('Base Color', 'Emission Color'):
        material.node_tree.links.new(node.outputs['Color'], shader.inputs[socket])
    shader.inputs['Emission Strength'].default_value = .88
    return material


def build(temporary):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    _, oak, trim = scholars_materials(temporary)
    materials = dict(oak=oak.copy(), trim=trim.copy(), cloth=woven_cloth(temporary))
    materials['oak'].name = 'Refectory recessed oak'
    materials['trim'].name = 'Refectory oak moulding'
    oak_materials(materials,temporary)
    materials['cut'] = reuse_wall_material('Weathered masonry','Great Hall limestone',temporary,(.56,.476,.372),.49)
    materials['soffit'] = soffit_material(temporary)
    materials['heraldry'] = woven_heraldry(temporary)
    materials['hearthFlame'] = hearth_flame_material(temporary)
    materials['blindStone'] = materials['cut'].copy()
    materials['blindStone'].name = 'Exterior gallery blind limestone'
    materials['blindStone'].use_backface_culling = True
    for name,color in (
        ('opal',(.42,.48,.47)), ('lead',(.17,.22,.217)),
        ('roof',(.095,.116,.127)),('glassLight',(.39,.51,.53)),('glassShade',(.30,.43,.46)),
        ('iron',(.090,.087,.080)),('brass',(.45,.29,.1)),
        ('clockRim',(.27,.168,.055)),('clockFace',(.79,.67,.45)),
        ('freestone',(.59,.47,.33)),('carvedStone',(.40,.305,.213)),
        ('soot',(.096,.066,.046)),('fireback',(.077,.048,.032)),('char',(.091,.052,.032)),
        ('emberDark',(.24,.043,.012)), ('emberWarm',(.96,.32,.06)),
        ('flame',(.82,.18,.022)),('flameCore',(.95,.55,.092)),
        ('wax',(.82,.70,.48)),('pewter',(.52,.54,.51)),('linen',(.68,.53,.36)),
        ('parchment',(.81,.70,.49)),('ink',(.26,.135,.067)),('leather',(.28,.076,.066)),
        ('stoneware',(.30,.36,.25)),('bread',(.52,.265,.098)),('crumb',(.77,.52,.27)),
    ):
        materials[name] = solid_material(name,color)
    # Author the warm lift in these finishes so Hall residency cannot change
    # the point-light count used to compile shaders for the rest of the school.
    for name, color, strength in (
        ('opal', (.34, .43, .47), .38),
        ('emberDark', (.54, .063, .010), .19),
        ('emberWarm', (1, .32, .055), 1.20),
        ('flame', (1, .26, .034), 1.7),
        ('flameCore', (1, .71, .29), 1.85),
        ('freestone', (.50, .184, .064), .12),
        ('carvedStone', (.33, .108, .025), .18),
        ('wax', (.66, .40, .16), .08),
    ):
        shader = materials[name].node_tree.nodes.get('Principled BSDF')
        shader.inputs['Emission Color'].default_value = (*color, 1)
        shader.inputs['Emission Strength'].default_value = strength
    for key, roughness, metal in [('pewter',.38,.28),('brass',.32,.36),('iron',.58,.28),
                                  ('wax',.53,0),('linen',.93,0),('stoneware',.29,0)]:
        shader = materials[key].node_tree.nodes.get('Principled BSDF')
        shader.inputs['Metallic'].default_value = metal
        shader.inputs['Roughness'].default_value = roughness
    manifest = json.loads(FIRST_COURT_MANIFEST.read_text())
    definition = finish_source(manifest['areas'],'great-hall',key='id')['definition']
    gallery_threshold = next(frame for pair in manifest['doorways'] for frame in pair
                             if frame['areaId'] == 'great-hall' and frame['normalZ'] == -1)
    bake_plan(definition, OUTPUT/'refectory.png')
    hall(HallFinish(definition,materials), definition, gallery_threshold)
    # The utility room borrows the original passage wood.
    leaf_materials = dict(materials,oak=oak,trim=trim)
    door_leaf(Finish({'platforms': []},leaf_materials),'HallOakLeaf','trim','oak')
    leaf = bpy.data.objects['HallOakLeaf']
    leaf.scale = (1.50/1.548,1,2.23/2.25)
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT/'great_hall.glb'),export_format='GLB',
                             export_image_format='AUTO',export_yup=True,export_extras=True)


if __name__ == '__main__':
    with TemporaryDirectory() as directory:
        build(directory)
