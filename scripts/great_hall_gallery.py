"""Assemble the south gallery elevation and the Hall's woven hangings."""

from math import ceil, cos, pi, sin
from pathlib import Path

import bpy
import numpy as np

from architectural_finishes import platform_edge
from build_great_hall_identity import BLUE, GOLD, GREEN, SILVER, WINE, emblem, painted_material
from great_hall_furnishings import bar, quad


def gallery_lights(f, wall):
    opening = wall['windowOpening']
    center, half = opening['center'], opening['width'] / 2
    bottom, top = opening['bottom'], opening['bottom'] + opening['height']
    plane = wall['z']
    left, right = center - half, center + half
    transom = bottom + (top - bottom) * .72
    f.opening(wall['name'], 'cut', casing=.10, depth=.061)
    f.box('cut', left-.16, right+.16, bottom-.123, bottom-.035, plane-.275, plane+.257)
    for a,b in ((left,center-.033), (center+.033,right)):
        for low, high in ((bottom,transom-.03), (transom+.03,top)):
            f.box('opal', a,b,low,high,plane-.015,plane+.015)
            # A leaded lozenge in each light leaves a legible pattern on both elevations.
            mid = (a+b)/2
            y = (low+high)/2
            points = [(a,y), (mid,high), (b,y), (mid,low)]
            for start,end in zip(points,points[1:]+points[:1]):
                bar(f,'lead', (*start,plane), (*end,plane), .018)
    f.box('cut', center-.035,center+.035,bottom,top,plane-.072,plane+.072)
    f.box('cut', left,right,transom-.032,transom+.032,plane-.069,plane+.069)


def gallery_blank(f):
    # Only the exterior sees the recessed back of this impossible opening.
    portal = f.wall('Hall south gallery portal')['windowOpening']
    half = portal['width']/2 + .024
    center = portal['center']
    low, high = portal['bottom']-.018, portal['bottom']+portal['height']+.018
    z = 27.025
    # Board faces are set into the opening. The masonry clips their round head.
    for i in range(7):
        start = center-half + 2*half*i/7
        end = center-half + 2*half*(i+1)/7
        inset = .003 if i else 0
        quad(f, 'blindOak', [(end,low,z),(start+inset,low,z),
                            (start+inset,high,z),(end,high,z)], .81)
    for y in (low+.30,low+1.51):
        quad(f, 'shutterIron', [(center+half,y,z-.004),(center-half,y,z-.004),
                               (center-half,y+.055,z-.004),(center+half,y+.055,z-.004)])



def under_gallery(f, supports):
    wall, top = 27.36, 2.53
    # Full-height framed work replaces the low dado on the south elevation.
    shadow, edge, face = wall+.017, wall+.066, wall+.099
    start, end = 52.36, 75.64
    f.box('oak', start,end,0,top,wall-.004,shadow,.87)
    for low, high, front in ((0,.16,face),(.16,.22,edge),(.93,1.00,edge),
                             (2.36,2.42,edge),(2.42,2.51,face),(2.51,top,edge)):
        f.box('trim',start,end,low,high,shadow,front,.86)

    # The oak wall plate meets the gallery deck behind its transverse corbels.
    f.box('trim',53.5,74.35,top,2.808,wall-.002,wall+.19,.96)
    piers = (start, *supports, end)
    for left,right in zip(piers,piers[1:]):
        count = ceil((right-left)/.94)
        for i in range(count):
            a = left + (right-left)*i/count
            b = left + (right-left)*(i+1)/count
            gap = .13 if i == 0 else .036
            other_gap = .13 if i == count-1 else .036
            for low,high in ((.266,.88), (1.06,2.3)):
                f.box('trim',a+gap,b-other_gap,low,high,shadow,edge,.76)
                f.box('oak',a+gap+.036,b-other_gap-.036,low+.055,high-.055,edge-.003,edge+.009,.89)
            if i < count-1:
                f.box('trim',b-.024,b+.024,.22,2.42,shadow,face,.80)
    for order,x in enumerate(supports):
        # Pilaster capitals take the same axis as the stone corbels above.
        for half, low, high, front in ((.18,.035,.17,.129),(.149,.17,.31,.105),
                                        (.104,.31,2.18,.119),(.134,2.18,2.29,.127),
                                        (.169,2.29,2.38,.134),(.181,2.38,2.50,.146)):
            f.box('trim', x-half,x+half,low,high,edge-.015,wall+front,.78)
        for axis in (-.06,0,.06):
            f.box('oak',x+axis-.012,x+axis+.012,.40,2.09,wall+.117,wall+.126,.89)
        center_y = 1.42 if order % 2 else 1.66
        p = [(x,center_y-.13),(x+.057,center_y),(x,center_y+.13),(x-.057,center_y)]
        quad(f,'carvedStone',[(u,v,wall+.128) for u,v in p], .5)


def panel_design(tile, image, x, y):
    hues = [WINE, GREEN, (157,113,50), (45,63,92), (112,46,41), GREEN]
    image[:] = hues[tile]
    distance = np.minimum.reduce([x, 1-x, y, 1-y])
    gold = (191,144,76)
    if tile < 3:
        if tile == 0:
            image[(abs(x-.5)<.26) & (y>.07) & (y<.93)] = (123,48,49)
        elif tile == 1:
            image[(abs(x-y) < .15) | (abs(x+y-1) < .15)] = (64,88,65)
        else:
            image[(y>.68) | (y<.24)] = (125,82,46)
        motif = ('key','bell','stars')[tile]
        emblem(image,(x-.5)/.63+.5,(y-.55)/.75+.5,motif,SILVER if tile!=1 else GOLD)
        image[((distance>.034) & (distance<.052)) | ((distance>.076) & (distance<.086))] = gold
        return

    # Stylised woven landscapes tied to the Hall's own symbols.
    inside = distance > .105
    if tile == 3:
        ridge = .33 + .076*np.cos(x*7) + .04*np.cos(x*20+.5)
        image[inside & (y<ridge)] = (59,98,83)
        image[inside & (y<ridge-.09)] = (30,60,68)
        for i in range(26):
            cx, cy = .12+(i*.149% .76), .35+(i*.173% .52)
            image[inside & (((x-cx)**2+(y-cy)**2)<.004**2)] = (196,170,105)
        emblem(image,(x-.50)/.57+.5,(y-.65)/.58+.5,'stars',GOLD)
        emblem(image,(x-.50)/.55+.5,(y-.29)/.35+.5,'book',SILVER)
    else:
        image[inside & (y < .33 + .055*np.cos(x*12))] = (64,105,75)
        image[inside & ((x-.5)**2+(y-.56)**2<.22**2)] = (143,68,46)
        emblem(image,(x-.50)/.52+.5,(y-.55)/.62+.5,'bell',GOLD)
        for side in (-1, 1):
            cx = .50+side*.28
            image[inside & (abs(x-cx-.025*np.cos(y*10))<.016) & (y<.79)] = (160,106,71)
            for j in range(9):
                lift = .34+j*.048
                offset = cx+(-1)**j*.052
                leaf = ((x-offset+(y-lift)*side*.45)/.065)**2+((y-lift)/.022)**2
                image[inside & (leaf<1)] = (114,139,66) if j%2 else (165,151,74)
    ivy = abs((x*16) % 1-.5) + abs((y*18) % 1-.5) < .34
    image[(distance>.041) & (distance<.094) & ivy] = (212,164,91)
    image[((distance>.028) & (distance<.039)) | ((distance>.096) & (distance<.111))] = gold


def woven_heraldry(temporary):
    size = 256
    row, column = np.mgrid[0:2*size,0:3*size]
    x, y = (column % size + .5)/size, (row % size + .5)/size
    rgb = np.empty((*x.shape,3),dtype=np.float32)
    rgb[size:,2*size:] = GREEN
    for tile in range(5):
        area = np.s_[tile//3*size:(tile//3+1)*size, tile%3*size:(tile%3+1)*size]
        panel_design(tile,rgb[area],x[area],y[area])
    wear = .91 + .049*np.cos(column*pi) + .037*np.cos(row*pi) + .054*np.sin(column*.097+row*.069)
    wear += np.random.default_rng(67).normal(0,.023,row.shape)
    pixels = np.ones((*row.shape,4),dtype=np.float32)
    pixels[:,:,:3] = np.clip(rgb/255*wear[...,None],0,1)
    image = bpy.data.images.new('Great Hall woven panels',width=3*size,height=2*size)
    image.pixels.foreach_set(pixels.ravel())
    image.filepath_raw = str(Path(temporary)/'Great Hall woven panels.jpg')
    image.file_format = 'JPEG'
    image.save(quality=83)
    material = painted_material('Great Hall heraldic tapestry weave',bpy.data.images.load(image.filepath_raw))
    material.use_backface_culling = False
    return material


def hanging(f, tile, width, height, top, origin, wall_normal, notch):
    x,z = origin
    nx,nz = wall_normal

    def place(u,y,depth):
        return (x+u*nz+depth*nx,y,z-u*nx+depth*nz)

    def drape(u,v,back=0):
        hem = notch*(1-abs(2*u-1)) + .032*cos(u*16)
        y = top-(1-v)*(height-hem)
        folds = cos(u*pi*9+v*.65) * (.035+.04*(1-v))
        return place(width*(u-.5),y,.105+folds+back)

    mesh = f.mesh('heraldry')
    def patch(face, uv):
        mesh.quad([(px,-pz,y) for px,y,pz in face],uv)

    def atlas(u,v):
        return ((tile%3+.015+u*.97)/3,(tile//3+.015+v*.97)/2)

    columns, rows = 24, 10
    for i in range(columns):
        for j in range(rows):
            a,b = i/columns,(i+1)/columns
            c,d = j/rows,(j+1)/rows
            coords = [(a,c),(b,c),(b,d),(a,d)]
            patch([drape(u,v) for u,v in coords],[atlas(u,v) for u,v in coords])
        a,b = i/columns,(i+1)/columns
        patch([drape(a,0),drape(b,0),drape(b,0,-.025),drape(a,0,-.025)],
              [atlas(a,.003),atlas(b,.003),atlas(b,.026),atlas(a,.026)])
    for u in (0,1):
        for j in range(rows):
            c,d = j/rows,(j+1)/rows
            patch([drape(u,c),drape(u,d),drape(u,d,-.023),drape(u,c,-.023)],
                  [atlas(u,c),atlas(u,d),atlas(u,d),atlas(u,c)])
    bar(f,'trim',place(-width/2-.11,top+.054,.11),place(width/2+.11,top+.054,.11),.037)
    for offset in (-.43,.43):
        bar(f,'iron',place(width*offset,top+.054,-.012),place(width*offset,top+.054,.128),.021)
    for i in range(7):
        u = .06+.88*i/6
        bar(f,'brass',drape(u,.985),place(width*(u-.5),top+.059,.11),.0135)
    if tile >= 3:
        for i in range(40):
            u = (i+.5)/40
            a = drape(u,0)
            b = (a[0],a[1]-.042-(i%3)*.008,a[2])
            bar(f,'brass', a,b,.009)


def hall_hangings(f):
    for tile,x,width,height,notch in ((0,58.93,1.96,1.08,0),
                                    (1,66.74,2.02,1.07,.15),
                                    (2,70.15,1.62,1.04,.05)):
        hanging(f,tile,width,height,2.914,(x,29.36),(0,1),notch)
    hanging(f,3,2.46,2.41,6.62,(64.05,44.14),(0,-1),0)
    hanging(f,4,4.38,2.59,6.68,(75.64,29.92),(-1,0),0)


def chest(f, wall):
    x,z,top = (wall[k] for k in ('x','z','height'))
    a,b = (platform_edge(wall,'x',side) for side in (-1,1))
    c,d = (platform_edge(wall,'z',side) for side in (-1,1))
    f.box('oak',a+.033,b-.033,.074,top-.10,c+.031,d-.031,.53)
    f.box('trim',a,b,top-.10,top,c,d,.57)
    f.box('trim',a,b,.035,.14,c+.018,d-.018,.52)
    front = d if z < 30 else c
    inward = -1 if z < 30 else 1
    low,high = sorted((front,front+inward*.055))
    for cx in (x-.40,x+.40):
        f.box('trim',cx-.145,cx+.145,.16,top-.11,low,high)
        f.box('brass',cx-.019,cx+.019,top-.209,top-.128,front-.007,front+.007)
    f.box('iron',x-.042,x+.042,top-.24,top-.123,front-.007,front+.007)
