"""Fitted furnishings for the Great Hall's existing shell."""

from math import cos, pi, sin

from mathutils import Vector

from architectural_finishes import platform_edge


def quad(f, finish, vertices, repeat=1.2):
    a, b, c, _ = map(Vector, vertices)
    normal = (b-a).cross(c-a)
    axis = max(range(3), key=lambda i: abs(normal[i]))
    u, v = ((2,1), (0,2), (0,1))[axis]
    f.mesh(finish).quad(
        [(x, -z, y) for x, y, z in vertices],
        [(point[u]/repeat, point[v]/repeat) for point in vertices],
    )


def joinery(f, platform, plank_top):
    name, y, height = (platform[key] for key in ('name', 'y', 'height'))
    a, b = (platform_edge(platform, 'x', side) for side in (-1, 1))
    c, d = (platform_edge(platform, 'z', side) for side in (-1, 1))
    top = y + height
    if name.endswith('chair'):
        f.box('oak', a, b, y+.43, y+.49, c, d)
        f.box('trim', a, a+.06, y+.46, top, c, d)
        f.box('oak', a+.06, a+.08, y+.57, top-.14, c+.075, d-.075)
        for z in (c+.04, d-.04):
            for x in (a+.043, b-.043):
                f.box('trim', x-.037, x+.037, y, top if x < (a+b)/2 else y+.43, z-.035, z+.035)
        return
    bench = 'bench' in name
    high_table = name == 'Head table'
    sideboard = name == 'Serving sideboard'
    if bench or ' table ' in name:
        plank_top(f,platform)
    else:
        f.box('oak', a, b, top-.08, top, c, d, .85)
    f.box('trim', a+.035, b-.035, top-.125, top-.08, c+.035, d-.035)
    if sideboard:
        f.box('oak', a+.05, b-.05, y+.13, top-.125, c+.04, d-.04)
        for fraction in (.24, .5, .76):
            x = a+(b-a)*fraction
            f.box('trim', x-.32, x+.32, y+.22, top-.17, d-.045, d-.01)
            f.box('brass', x-.064, x+.064, top-.29, top-.264, d-.011, d)
    if high_table:
        f.box('oak', b-.15, b-.038, y+.22, top-.13, c+.1, d-.1)
        for i in range(10):
            z = c+.11+(d-c-.22)*i/9
            f.box('trim', b-.038, b-.012, y+.22, top-.125, z-.018, z+.018)
        f.box('trim', b-.037, b-.006, y+.22, y+.26, c+.09, d-.09)
    along = b-a > d-c
    start, end = (a, b) if along else (c, d)
    low, high = (c, d) if along else (a, b)

    def support(finish, u, v, bottom, finish_y, s, t):
        if along:
            f.box(finish, u, v, bottom, finish_y, s, t)
        else:
            f.box(finish, s, t, bottom, finish_y, u, v)

    trestle = .09 if bench else .14
    inset = .25 if bench else .32
    for u in (start+inset, (start+end)/2, end-inset):
        support('trim', u-trestle, u+trestle, y, y+.072, low+.023, high-.023)
        support('oak', u-trestle*.68, u+trestle*.68, y+.073, top-.125, (low+high)/2-.075, (low+high)/2+.075)
        support('trim', u-trestle, u+trestle, top-.188, top-.124, low+.035, high-.035)
    support('oak', start+inset, end-inset, y+.15, y+.22, (low+high)/2-.044, (low+high)/2+.044)


def hearth(f):
    center, base, spring, rise, radius = 35.10, .48, 1.76, .79, 1.04
    back, front = 52.353, 53.132
    left, right = center-1.66, center+1.66
    face = front + .055
    lining_back = back + .076
    outer_radius = radius + .24
    floor = base + .16
    inner = [(spring + rise*sin(pi*i/24), center + radius*cos(pi*i/24))
             for i in range(25)]
    outer = [(spring + (rise+.24)*sin(pi*i/24), center + outer_radius*cos(pi*i/24))
             for i in range(25)]

    def rectangle(finish, x, low_y, high_y, low_z, high_z):
        quad(f, finish, [(x, low_y, low_z), (x, high_y, low_z),
                         (x, high_y, high_z), (x, low_y, high_z)])

    # The jamb, arch and lining share the same opening edge at every depth.
    for side in (-1, 1):
        z = center + side*radius
        outer_z = center + side*outer_radius
        edge = left if side < 0 else right
        low, high = sorted((outer_z, edge))
        rectangle('cut', front, base, 2.98, low, high)
        low, high = sorted((z, outer_z))
        rectangle('freestone', face, base, spring, low, high)
        for elevation in (.71, 1.61):
            f.box('carvedStone', face, face+.025, elevation, elevation+.09, low, high)
        for plane, direction, low_y, high_y in ((edge, side, base, 2.98), (outer_z, side, base, spring)):
            points = [(back if plane == edge else front, low_y, plane),
                      (front if plane == edge else face, low_y, plane),
                      (front if plane == edge else face, high_y, plane),
                      (back if plane == edge else front, high_y, plane)]
            quad(f, 'cut' if plane == edge else 'freestone', points if direction > 0 else points[::-1])
        for finish, a, b, low_y in (('soot', lining_back, front, floor),
                                     ('freestone', front, face, base)):
            points = [(a, low_y, z), (b, low_y, z), (b, spring, z), (a, spring, z)]
            quad(f, finish, points if side < 0 else points[::-1])

    def strip(finish, a, b, p, q, reverse=False):
        points = [(a,*p), (a,*q), (b,*q), (b,*p)]
        quad(f, finish, points[::-1] if reverse else points)

    for i in range(24):
        p, q = inner[i:i+2]
        op, oq = outer[i:i+2]
        strip('soot', lining_back, front, p, q)
        strip('freestone', front, face, p, q)
        strip('freestone', front, face, op, oq, reverse=True)
        quad(f, 'carvedStone' if i % 8 == 0 else 'freestone',
             [(face,*q), (face,*oq), (face,*op), (face,*p)])
        quad(f, 'cut', [(front,*oq), (front,2.98,oq[1]), (front,2.98,op[1]), (front,*op)])
        quad(f, 'fireback', [(lining_back,spring,q[1]), (lining_back,*q),
                            (lining_back,*p), (lining_back,spring,p[1])])
    rectangle('fireback', lining_back, floor, spring, center-radius, center+radius)
    f.box('soot', lining_back, front, base, floor, center-radius, center+radius)
    f.box('carvedStone', front, face+.095, base, floor, center-radius, center+radius)
    f.box('freestone', back, front+.225, 2.98, 3.10, left-.20, right+.20)
    f.box('carvedStone', back, front+.198, 3.10, 3.29, left-.17, right+.17)
    f.box('freestone', back, front+.29, 3.29, 3.385, left-.24, right+.24)
    for i in range(13):
        z = center + (i-6)*.248
        x, y = front+.202, 3.195
        quad(f, 'freestone', [(x,y-.044,z),(x,y,z-.085),(x,y+.044,z),(x,y,z+.085)])
    # The chimney narrows over the mantel and meets both roof slopes at the gable.
    flue, half = 52.98, 1.14
    for lo, hi in ((left, center-half), (center+half, right)):
        lo_top = 4.12 if lo == center+half else 3.385
        hi_top = 4.12 if hi == center-half else 3.385
        quad(f, 'cut', [(flue,3.385,lo),(flue,lo_top,lo),(flue,hi_top,hi),(flue,3.385,hi)], .85)
        quad(f, 'carvedStone', [(back,lo_top,lo),(flue,lo_top,lo),(flue,hi_top,hi),(back,hi_top,hi)])
    seam = 35.75
    for lo, hi in ((center-half,seam),(seam,center+half)):
        low_top, high_top = (10.06-abs(z-seam)*3.2/8.75 for z in (lo, hi))
        quad(f, 'cut', [(flue,3.385,lo),(flue,low_top,lo),(flue,high_top,hi),(flue,3.385,hi)], 2.2)
    for z, side in ((center-half,-1),(center+half,1)):
        top = 10.06-abs(z-seam)*3.2/8.75
        edge = [(back,4.12,z),(flue,4.12,z),(flue,top,z),(back,top,z)]
        quad(f, 'cut', edge if side < 0 else edge[::-1])
    for elevation in (4.12, 6.12):
        f.box('freestone', back, flue+.055, elevation, elevation+.085, center-half-.035, center+half+.035)
    fire_bed(f, floor, center)


def fire_bed(f, floor, center):
    # Thin wrought-iron andirons frame a low, irregular pile of split fuel.
    for offset in (-.62, .62):
        z = center+offset
        f.box('iron', 52.56, 52.99, floor, floor+.055, z-.025, z+.025)
        f.box('iron', 52.945, 52.997, floor+.055, floor+.265, z-.024, z+.024)
    for x in (52.61, 52.86):
        f.box('iron', x-.024, x+.024, floor+.066, floor+.118, center-.69, center+.69)

    for x, z, turn, length, size, height in (
        (52.66,-.11,-.04,.98,.068,.125), (52.86,.08,.06,1.14,.080,.155),
        (52.73,-.28,.21,.76,.070,.246), (52.74,.30,-.25,.70,.065,.228),
    ):
        def ring(end):
            points = []
            for i in range(9):
                angle = 2*pi*i/9
                radius = size*(1+.14*cos(3*angle+turn))
                points.append((x+end*sin(turn)+radius*cos(angle),
                               floor+height+radius*sin(angle), center+z+end*cos(turn)))
            return points

        a, b = ring(-length/2), ring(length/2)
        for i in range(9):
            j = (i+1)%9
            quad(f, 'char' if i%3 else 'emberDark', [a[i], a[j], b[j], b[i]])
        for end in (a,b):
            midpoint = tuple(sum(point[k] for point in end)/9 for k in range(3))
            for i, point in enumerate(end):
                quad(f, 'char' if i%3 else 'emberDark',
                     [midpoint, point, end[(i+1)%9], midpoint])

    for i in range(25):
        z = center + (((i*17)%29)/28-.5)*1.24
        x = 52.55+((i*7)%17)/16*.35
        size = .016+.006*(i%4)
        round_profile(f, 'emberDark' if i%4 else 'emberWarm', x, floor+.044, z,
                      [(0,size),(.027,size*.84),(.036,size*.33)], 5)

    for x,z,y,width,height,lean in (
        (52.67,-.45,.135,.085,.38,-.083), (52.73,-.26,.19,.103,.54,.10),
        (52.84,-.07,.14,.115,.45,-.125), (52.70,.10,.16,.112,.64,.089),
        (52.81,.29,.15,.096,.42,.092), (52.69,.42,.135,.092,.34,-.065),
        (52.88,.02,.145,.085,.26,-.047), (52.89,-.36,.13,.062,.26,.063),
    ):
        profile = [(0,.44),(.15,.95),(.37,.78),(.58,.63),(.76,.39),(.90,.19),(1,.006)]

        def flame_ring(level, radius, i):
            angle = 2*pi*i/8
            sweep = lean*level + sin(level*pi*1.6)*width*.27
            return (x+.055*level+width*.66*radius*cos(angle),
                    floor+y+height*level, center+z+sweep+width*radius*sin(angle))

        for (low, heel), (high, tip) in zip(profile, profile[1:]):
            for i in range(8):
                points = [flame_ring(low,heel,i+1), flame_ring(low,heel,i),
                          flame_ring(high,tip,i), flame_ring(high,tip,i+1)]
                f.mesh('hearthFlame').quad([(px,-pz,py) for px,py,pz in points],
                                           [(.5,low), (.5,low), (.5,high), (.5,high)])


def round_profile(f, finish, x, y, z, profile, sides=8):
    def ring(h, radius, index):
        angle = index*2*pi/sides
        return (x+radius*cos(angle),y+h,z+radius*sin(angle))

    for (low,radius),(high,spread) in zip(profile, profile[1:]):
        for side in range(sides):
            quad(f, finish, [ring(low,radius,side+1),ring(low,radius,side),
                             ring(high,spread,side),ring(high,spread,side+1)])


def flame(f, x, y, z, width, height):
    round_profile(f, 'flame', x,y,z,[(0,.022),(height*.27,width*.32),(height*.59,width*.22),(height,.001)], 5)
    round_profile(f, 'flameCore', x,y+.004,z+.003,[(0,.018),(height*.16,width*.22),(height*.43,.003)], 5)


def bar(f, finish, start, end, radius):
    a, b = Vector(start), Vector(end)
    forward = (b-a).normalized()
    u = forward.cross(Vector((0,0,1) if abs(forward.z) < .92 else (0,1,0))).normalized()*radius
    v = forward.cross(u)
    offsets = (u+v, v-u, -u-v, u-v)
    for first, second in zip(offsets, (*offsets[1:], offsets[0])):
        quad(f, finish, [a+first, a+second, b+second, b+first])


def candle(f, x, y, z, height=.22, foot='brass'):
    round_profile(f, foot, x,y,z,[(0,.069),(.025,.068),(.046,.027),(.10,.025),(.112,.049)], 7)
    round_profile(f, 'wax', x,y+.109,z,[(0,.032),(height,.026),(height+.006,.009)], 6)
    flame(f,x,y+.12+height,z,.056,.135+height*.22)
    f.candle_centers.extend((x,y+.18+height,z))


def chandelier(f, x, z, radius, y, count):
    rim = [(x+radius*cos(i*pi/12),y,z+radius*sin(i*pi/12)) for i in range(24)]
    for a, b in zip(rim, (*rim[1:], rim[0])):
        bar(f, 'iron', a, b, .046)
    for i in range(4):
        angle = pi*i/2+.16
        outer = (x+radius*cos(angle),y+.035,z+radius*sin(angle))
        shoulder = (x+radius*.72*cos(angle),y+.55,z+radius*.72*sin(angle))
        hook = (x,y+1.13,z)
        bar(f,'iron',outer,shoulder,.024)
        bar(f,'iron',shoulder,hook,.024)
        bar(f,'iron',(x,y-.16,z),outer,.027)
    bar(f,'iron',(x,y+1.1,z),(x,9.88,z),.024)
    for i in range(count):
        angle = i*2*pi/count
        ca,sa = cos(angle),sin(angle)
        bar(f,'iron',(x+radius*.89*ca,y,z+radius*.89*sa),
            (x+radius*1.12*ca,y+.075,z+radius*1.12*sa), .028)
        candle(f,x+radius*1.12*ca,y+.065,z+radius*1.12*sa,.16+.028*(i%4),'iron')
    round_profile(f,'brass',x,y-.25,z,[(0,.027),(.07,.073),(.17,.064),(.25,.03)])


def folded_panel(f, point, columns, rows, tile, direction=1, hem=None):
    for row in range(rows):
        v0, v1 = row/rows, (row+1)/rows
        for column in range(columns):
            u0, u1 = column/columns, (column+1)/columns
            corners = [(u0,v0),(u1,v0),(u1,v1),(u0,v1)]
            if direction < 0:
                corners.reverse()
            rim = column in (0,columns-1) or row == 0
            f.mesh('cloth').quad([(x,-z,y) for x,y,z in (point(u,v) for u,v in corners)],
                 [((.915 if rim else (tile+u*.80+.10)/3), v*.86+.07) for u,v in corners])

    if hem:
        for start, end in (((0,0),(1,0)), ((0,1),(0,0)), ((1,0),(1,1))):
            steps = columns if start[1] == end[1] else rows
            edge = [Vector(point(start[0]+(end[0]-start[0])*i/steps,
                                 start[1]+(end[1]-start[1])*i/steps)) for i in range(steps+1)]
            for first, second in zip(edge, edge[1:]):
                points = [first, second, second+hem, first+hem]
                if direction < 0:
                    points.reverse()
                f.mesh('cloth').quad([(x,-z,y) for x,y,z in points],
                                     [(.898,.12),(.925,.12),(.925,.86),(.898,.86)])


def window_hanging(f, center, wall, direction, width, top, bottom, tile, swag=False, along_gable=False):
    # Hold the cloth at the casing edges and leave the centre lights clear.
    plane = wall + direction*.17
    left, right = center-width*.5, center+width*.5
    def world(point):
        x,y,z = point
        return (z,y,x) if along_gable else (x,y,z)

    def rod(finish, a, b, radius):
        bar(f,finish,world(a),world(b),radius)

    facing = -direction if along_gable else direction
    hem = Vector(world((0,0,-direction*.022)))
    rod('brass',(left-.30,top+.075,plane),(right+.30,top+.075,plane),.028)
    for x in (left-.25,right+.25):
        rod('iron',(x,top+.075,wall-direction*.012),(x,top+.075,plane+direction*.014),.032)
        end_x,end_y,end_z = world((x,top+.03,plane))
        round_profile(f,'brass',end_x,end_y,end_z,[(0,.027),(.046,.061),(.093,.027)])
    for side in (-1,1):
        edge = center+side*(width*.50+.19)

        def drape(u, v):
            # Both drops narrow under their tie, then fall out in heavier pleats.
            tie = max(0,1-abs(v-.39)*3.4)
            gather = .69-.30*tie+.065*cos(v*9)
            x = edge+side*(.08*(1-v)-u*gather)
            y = bottom+(top-bottom)*v+(.075*u+.025*cos(u*22))*(1-v)
            z = plane+direction*(.042+.071*cos(u*5*pi)+.028*cos(v*8+u*8))*(1-.40*tie)
            return x,y,z

        folded_panel(f,lambda u,v: world(drape(u,v)),12,12,tile,-side*facing,hem)
        for fraction in (.14, .40, .66, .87):
            x,y,z = drape(fraction,1)
            rod('brass', (x,y-.022,z), (x,y+.081,plane), .011)
        x0,y0,z0=drape(.02,.39)
        x1,y1,z1=drape(.99,.39)
        rod('brass',(x0,y0,z0+direction*.08),(x1,y1,z1+direction*.08),.016)
        rod('brass',(x1,y1,z1+direction*.08),(x1+side*.075,y1-.26,z1+direction*.089),.013)
    if swag:
        def valance(u,v):
            return (left-.04+u*(width+.08), top-(1-v)*(.12+.26*sin(pi*u)),
                    plane+direction*(.044+.037*cos(u*12*pi)+.024*cos(v*8)))
        folded_panel(f,lambda u,v: world(valance(u,v)),18,5,tile,facing,hem)


def place_setting(f, x, y, z, side, variant):
    round_profile(f,'pewter',x,y,z,[(0,.006),(.002,.103),(.019,.142),(.037,.155),(.040,.147),(.021,.109),(.020,.0001)], 12)
    if variant % 3 != 1:
        goblet_x,goblet_z = x+.23,z-side*.092
        round_profile(f,'brass' if variant % 4 == 0 else 'pewter',goblet_x,y,goblet_z,
                      [(0,.05),(.017,.048),(.035,.02),(.095,.019),(.106,.052),
                       (.181,.060),(.182,.052),(.137,.033)], 7)
    if variant % 4 != 2:
        f.box('linen',x-.23,x-.139,y+.003,y+.041,z-.053,z+.046)
        f.box('parchment',x-.216,x-.150,y+.041,y+.045,z-.041,z+.025)


def pitcher(f, x,y,z, tall, finish):
    round_profile(f,finish,x,y,z,[(0,.099),(.027,.10),(.12*tall,.133),(.23*tall,.12),
                                  (.28*tall,.072),(.36*tall,.063),(.365*tall,.078),(.38*tall,.077),
                                  (.38*tall,.060),(.32*tall,.056)], 14)
    round_profile(f,'brass',x,y,z,[(.264*tall,.092),(.276*tall,.081)],14)
    bends = [(x+.057,y+.321*tall,z),(x+.157,y+.289*tall,z),
             (x+.178,y+.194*tall,z),(x+.131,y+.126*tall,z)]
    for a,b in zip(bends,bends[1:]):
        bar(f,finish,a,b,.019)


def register(f,x,y,z):
    f.box('leather',x-.18,x+.18,y,y+.047,z-.27,z+.27)
    for side in (-1,1):
        inside,outside = z+side*.013,z+side*.249
        panel = [(x-.164,y+.049,inside),(x-.164,y+.103,outside),
                 (x+.161,y+.103,outside),(x+.161,y+.049,inside)]
        quad(f,'parchment', panel if side > 0 else panel[::-1])
        for i in range(5):
            a,b = z+side*.038,z+side*(.202-(i%2)*.044)
            x_line = x-.118+i*.051
            qa,qb = y+.051+abs(a-z)*.229,y+.051+abs(b-z)*.229
            line = [(x_line,qa,a),(x_line,qb,b),(x_line+.006,qb,b),(x_line+.006,qa,a)]
            quad(f,'ink',line if side > 0 else line[::-1])


def dressing(f):
    for x, radius, y, count in ((58.5,1.20,5.74,10),(64.15,1.42,5.58,12),(70.05,1.20,5.74,10)):
        chandelier(f,x,35.75,radius,y,count)
    window_hanging(f,54.55,44.14,-1,1.80,6.18,2.88,0,True)
    window_hanging(f,68.60,44.14,-1,1.80,6.18,2.93,1,True)
    window_hanging(f,30.85,52.36,1,1.65,6.24,3.52,0,True,along_gable=True)
    window_hanging(f,38.90,52.36,1,1.65,6.24,3.61,0,True,along_gable=True)
    for platform in f.walls:
        name = platform['name']
        if not name.startswith(('North table','South table')):
            continue
        a, b = (platform_edge(platform,'x',side) for side in (-1,1))
        z, y = platform['z'], platform['height']
        north = name.startswith('North')
        index = int(name[-1])
        def runner(u,v):
            edge = (u*16-1)/14
            fold = max(0,-edge,edge-1)*14
            return (a-.008+max(0,min(1,edge))*(b-a+.016)+(.018 if u>.5 else -.018)*fold,
                    y+.007-.14*fold+.009*cos(v*18)*fold, z+.25-v*.50)
        # Woven selvedge with a narrow gold stripe on both long edges.
        for i in range(16):
            for v0,v1 in ((0,.042),(.042,.070),(.070,.93),(.93,.958),(.958,1)):
                corners = [(i/16,v0),((i+1)/16,v0),((i+1)/16,v1),(i/16,v1)]
                f.mesh('cloth').quad([(x,-z,y) for x,y,z in (runner(*p) for p in corners)],
                                     [(.91 if v0 in (.042,.93) else (int(north)+.1+u*.8)/3,v) for u,v in corners])
        for i in range(6):
            x = a+.52+i*(b-a-1.04)/5
            for side in (-1,1):
                if (i+index+side+north) % 7 != 0:
                    place_setting(f,x+.073*side,y,z+side*.47,side,i+index+north)
        for offset in (.26,.71):
            candle(f,a+(b-a)*offset,y,z+.08,.18+.10*offset, 'brass' if index == 1 else 'iron')
        pitcher(f,a+(b-a)*.53,y,z-.012,1+.18*north,'pewter' if index==2 else 'stoneware')
        dish = a+(b-a)*.90
        round_profile(f,'pewter',dish,y,z,[(.018,.04),(.025,.155),(.056,.19),(.065,.182)],9)
        if index == 1:
            round_profile(f,'bread',dish,y+.044,z,[(0,.11),(.04,.125),(.09,.112),(.125,.082),(.141,.048),(.143,.001)],14)
            for mark in (-.038,.006,.043):
                bar(f,'crumb',(dish+mark-.018,y+.181,z-.047),(dish+mark,y+.19,z),.005)
                bar(f,'crumb',(dish+mark,y+.19,z),(dish+mark+.018,y+.18,z+.05),.005)
    table = f.wall('Head table')
    x,y,z = table['x'],table['y']+table['height'],table['z']
    def high_cloth(u,v):
        drop = max(0, (v-.80)*5)
        return x-.52+min(v,.80)*1.32+.032*drop, y+.008-.44*drop, z+(u-.5)*2.73
    folded_panel(f,high_cloth,24,10,0)
    register(f,x+.097,y+.009,z)
    for offset,tall in ((-2.65,.28),(-1.24,.37),(1.36,.36),(2.53,.24)):
        candle(f,x+.14,y+.011,z+offset,tall)
    for offset in (-2.22,-.89,.94,2.17):
        place_setting(f,x-.23,y+.008,z+offset,1,2 if offset>0 else 3)
    round_profile(f,'brass',x-.23,y+.011,z+1.82,
                  [(0,.118),(.05,.116),(.102,.055),(.17,.042),(.224,.10),(.33,.147),(.435,.137),(.436,.117),(.32,.104)], 12)
    pitcher(f,x-.21,y+.013,z-1.83,1.16,'pewter')
    pitcher(f,68.84,1.05,27.82,1.1,'stoneware')
    pitcher(f,69.35,1.05,27.81,.80,'pewter')
    for i in range(4):
        f.box('linen',68.0+i*.011,68.41-i*.013,1.052+.039*i,1.087+.039*i,27.57,27.99)
