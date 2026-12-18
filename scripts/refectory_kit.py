"""Small kit for fitted joinery in game metres. All maps are original and deterministic."""

from math import cos, pi, sin
from pathlib import Path

import bpy
import numpy as np

from architectural_finishes import platform_edge
from great_hall_furnishings import bar, round_profile


def oak_materials(materials, directory):
    """Seamless, long-grain boards. U along timber, V across the growth rings."""
    rng = np.random.default_rng(802)
    y, x = np.mgrid[:256, :512] / np.array([256, 512])[:, None, None]
    warp = y + .011*np.sin(2*pi*(x+3*y)) + .009*np.cos(2*pi*(2*x-5*y))
    knot = np.zeros_like(y)
    for u, v in ((.26,.32),(.75,.75),(.58,.17)):
        radius = ((x-u)*9)**2 + ((y-v)*24)**2
        warp += (y-v)*1.6*np.exp(-radius*.33)
        knot += np.exp(-radius*2)
    rings = np.cos(2*pi*52*warp+.84*np.sin(2*pi*(5*x+6*y)))
    figure = .96 + .085*rings + .066*np.sin(2*pi*17*warp) + .048*np.cos(2*pi*(90*warp-x))
    figure += rng.normal(0,.052,x.shape) - knot*.58
    figure += .057*np.cos(2*pi*warp*4)
    height = .13*rings+.22*figure
    du, dv = (np.roll(height,-1,i)-np.roll(height,1,i) for i in (1,0))
    normal = np.stack([-du*.32, -dv*.36, np.ones_like(x)],axis=2)
    normal /= np.linalg.norm(normal,axis=2,keepdims=True)

    def image(name, rgb, data=False):
        texture = bpy.data.images.new(name, width=512, height=256, alpha=False, is_data=data)
        rgba = np.ones((256,512,4), dtype='f')
        rgba[:,:,:3] = np.clip(rgb,0,1)
        texture.pixels.foreach_set(rgba.ravel())
        texture.filepath_raw = str(Path(directory)/(name+'.jpg'))
        texture.file_format = 'JPEG'
        texture.save(quality=88)
        saved = bpy.data.images.load(texture.filepath_raw)
        if data:
            saved.colorspace_settings.name = 'Non-Color'
        return saved

    grain = image('Quarter sawn oak', figure[:,:,None]*[.339,.198,.109])
    pores = image('Oak pores', normal*.5+.5, True)
    for key, roughness in [('oak',.68), ('trim',.48)]:
        material = materials[key]
        tree = material.node_tree
        shader = tree.nodes.get('Principled BSDF')
        shader.inputs['Roughness'].default_value = roughness
        color = shader.inputs['Base Color'].links[0].from_node
        color.image = grain
        texture = tree.nodes.new('ShaderNodeTexImage')
        texture.image = pores
        relief = tree.nodes.new('ShaderNodeNormalMap')
        relief.inputs['Strength'].default_value = .6
        tree.links.new(texture.outputs['Color'], relief.inputs['Color'])
        tree.links.new(relief.outputs[0], shader.inputs['Normal'])


def beam(f, key, x0, x1, y0, y1, z0, z1, bevel=.009):
    """Long chamfers stay within the specified box. Ends use a transverse cut."""
    low, high = (x0,y0,z0), (x1,y1,z1)
    axis = max(range(3),key=lambda i: high[i]-low[i])
    u, v = (axis+1)%3, (axis+2)%3
    a, b, c, d = low[u], high[u], low[v], high[v]
    r = min(bevel, (b-a)*.33, (d-c)*.33)
    profile = [(a+r,c),(b-r,c),(b,c+r),(b,d-r),(b-r,d),(a+r,d),(a,d-r),(a,c+r)]
    offset = (x0*1.31 + y0*.8 + z0*.45)%1

    def vertex(t, s, h):
        p = [0,0,0]
        p[axis], p[u], p[v] = t,s,h
        return p[0],-p[2],p[1]

    mesh = f.mesh(key)
    for i, first in enumerate(profile):
        second = profile[(i+1)%8]
        corners = [(t,*point) for t,point in [(low[axis],first),(low[axis],second),
                                               (high[axis],second),(high[axis],first)]]
        mesh.quad([vertex(*p) for p in corners],
                  [(t/2.8, (s+1.33*h)/.94+offset) for t,s,h in corners])
    for t, reverse in ((low[axis],True),(high[axis],False)):
        for indices in ((0,1,2,3),(3,4,7,0),(4,5,6,7)):
            corners = [profile[i] for i in (indices[::-1] if reverse else indices)]
            mesh.quad([vertex(t,*q) for q in corners], [(s/.61,h/.82) for s,h in corners])


def lozenge(f, x, y, z, r, depth, finish='brass'):
    edge = [(x,y+r,z),(x,y,z-r),(x,y-r,z),(x,y,z+r)]
    if depth > 0:
        edge.reverse()
    mesh = f.mesh(finish)
    for i, a in enumerate(edge):
        points = (a, edge[(i+1)%4], (x+depth,y,z))
        start = len(mesh.vertices)
        mesh.vertices.extend((px,-pz,py) for px,py,pz in points)
        mesh.faces.append((start,start+1,start+2))
        mesh.uv.append([(pz,py) for px,py,pz in points])


def surround(f, wall, side, ceremonial):
    """Stepped jambs stop at the aperture edges. All mouldings grow outwards."""
    opening = wall['windowOpening']
    center, half = opening['center'], opening['width']/2
    face = platform_edge(wall,'x',side)
    height = opening['height']
    material = 'cut' if ceremonial else 'trim'
    width = .213 if ceremonial else .137

    def member(key, back, front, low, high, a, b):
        x0, x1 = sorted((face+side*back,face+side*front))
        beam(f,key,x0,x1,low,high,a,b)

    for direction in (-1,1):
        edge = center+direction*half
        for lo, hi, inset, spread, depth in (
            (0, height, .0, width, .06),
            (0,.235,.006,width+.028,.103),
            (.235,.30,.012,width+.02,.117),
            (.30,height-.17,.035,width-.03,.089),
            (height-.17,height-.105,.013,width+.012,.102),
            (height-.105,height,.006,width+.025,.113),
        ):
            a,b = sorted((edge+direction*inset,edge+direction*spread))
            member(material, .049 if depth>.06 else -.002, depth, lo,hi,a,b)
        pos = edge+direction*width*.51
        member('trim',.082,.115,.305,height-.172,pos-.023,pos+.023)
        lozenge(f,face+side*.116,height-.054,pos,.042,side*.023)
    for y0,y1,outer,depth,key in ((0,.037,.025,.116,material),
                                  (.037,.141,.014,.081,'oak'),
                                  (.141,.163,.032,.094,material),
                                  (.163,.192,.052,.115,material)):
        span = half+width+outer
        member(key,.002,depth,height+y0,height+y1,center-span,center+span)
    for i in range(-6,7):
        lozenge(f,face+side*.082,height+.089,center+i*(half+width)/7,
                .04 if i%2==0 else .024,side*.021)


def panelling(f):
    # Return towards the Hall around the existing blind corner. Leave the
    # arch spring and the west lantern clear, with no freestanding posts.
    for a,b in [(43.81,44.49),(44.51,45.95)]:
        beam(f,'oak',51.858,52.002 if a<44 else 51.922,.01,2.19,a,b)
        count = 1 if b-a<1 else 2
        for i in range(count):
            z = a+(i+.5)*(b-a)/count
            for side in (-1,1):
                at = z+side*.289
                beam(f,'trim',51.807,51.86,.16,2.125,at-.023,at+.023)
                bar(f,'trim',(51.819,1.65,at),(51.819,2.02,z),.021)
                bar(f,'trim',(51.822,.38,at),(51.822,.21,z),.016)
            lozenge(f,51.855,1.59,z,.105,-.028)
            lozenge(f,51.854,1.32,z,.049,-.03)
        for lo,hi,d in [(0,.16,.112),(.95,1.014,.13),(2.10,2.19,.126),(2.19,2.25,.155)]:
            beam(f,'trim',51.917-d,51.92,lo,hi,a,b)


def high_table_screen(f):
    # A carved surround on the existing flue. No cloth over the hearth.
    center = 35.1
    for side in (-1,1):
        z = center+side*1.02
        beam(f,'oak',52.982,53.037,3.405,6.80,z-.102,z+.102)
        beam(f,'trim',53.038,53.103,3.54,6.72,z-.049,z+.049)
        for y in (3.50,4.22,6.24,6.68):
            beam(f,'brass',53.039,53.12,y-.040,y+.040,z-.093,z+.093)
        round_profile(f,'brass',53.026,6.80,z,[(0,.08),(.10,.055),(.16,.089),(.34,.004)])
        bar(f,'trim',(53.038,6.42,z),(53.038,7.55,center),.075)
        bar(f,'brass',(53.10,6.43,z),(53.10,7.56,center),.016)
        # The gathered side falls are in the strips between the chimney
        # and existing window drapes. Keep both portrait planes exposed.
        mid = center + side*2.16
        for i in range(20):
            def sample(t, v):
                pleat = sin(t*8*pi)
                return (52.493+.082*pleat*(.62+.38*v),
                        5.96-v*(2.40-.42*abs(t-.50)*2+.042*pleat),
                        mid+(t-.5)*1.04)
            for low, high in [(0,.53),(.53,.94),(.94,.965),(.965,1)]:
                corners = [(i/20,low),((i+1)/20,low),((i+1)/20,high),(i/20,high)]
                f.mesh('cloth').quad([(x,-z,y) for x,y,z in (sample(*p) for p in corners)],
                                     [(.92 if i in (0,19) or low==.94 else .04+.21*u,v) for u,v in corners])
        bar(f,'brass',(52.53,5.99,mid-.566),(52.53,5.99,mid+.566),.038)
        for end in (-1,1):
            at = mid+end*.566
            bar(f,'iron',(52.36,5.99,at),(52.53,5.99,at),.034)
    for i in range(-4,5):
        z = center+i*.185
        beam(f,'oak',52.989,53.025,6.22,7.47-abs(i)*.197,z-.09,z+.09)
    for i in range(-3,4):
        at = center+i*.247
        for side in (-1,1):
            bar(f,'trim',(53.022,3.65,at+side*.119),(53.022,4.11,at),.019)
    for y in (3.57,6.28):
        beam(f,'trim',53.028,53.108,y-.083,y+.083,center-.914,center+.914)
        for i in range(-4,5):
            lozenge(f,53.11,y,center+.196*i,.057,.019)
    lozenge(f,53.03,6.82,center,.28,.07)
    lozenge(f,53.104,6.82,center,.101,.022,'iron')


def plank_top(f, wall):
    a,b = (platform_edge(wall,'x',side) for side in (-1,1))
    c,d = (platform_edge(wall,'z',side) for side in (-1,1))
    top = wall['y']+wall['height']
    bench = 'bench' in wall['name']
    count = 2 if bench else 5
    step = (d-c)/count
    # Breadboard ends close the full plank thickness; no overlay on the top.
    for i in range(count):
        beam(f,'oak' if i%3!=1 else 'trim',a+.116,b-.116,top-.08,top,c+step*i,c+step*(i+1),.005)
    for end, direction in ((a,1),(b,-1)):
        left,right = sorted((end,end+direction*.116))
        beam(f,'trim',left,right,top-.08,top,c,d,.012)
        for fraction in (.16,.84):
            pos = c+(d-c)*fraction
            round_profile(f,'brass',end+direction*.067,top-.002,pos,
                          [(0,.018),(.004,.015),(.006,.0001)],8)
        if bench:
            continue
        x = end + direction*.32
        for side in (-1,1):
            bar(f,'trim',(x,.213,wall['z']+side*.054),(x,.714,wall['z']+side*.57),.049)
        lozenge(f,x-direction*.098,.443,wall['z'],.056,-direction*.022)
        # Shouldered trestle and keyed through-tenon below the end apron.
        beam(f,'trim',x-.123,x+.123,.075,.158,wall['z']-.148,wall['z']+.148)
        beam(f,'trim',x-.127,x+.127,.645,.704,wall['z']-.181,wall['z']+.181)
        beam(f,'oak',x-.16,x+.16,.162,.229,wall['z']-.042,wall['z']+.042)
        beam(f,'iron',x-direction*.134-.018,x-direction*.134+.018,.13,.268,wall['z']-.024,wall['z']+.024)
