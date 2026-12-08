"""Build the subject furnishings owned by each existing school streaming area."""

from math import cos, pi, sin
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import sys

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
from architectural_finishes import FIRST_COURT_MANIFEST, platform_edge, reuse_wall_material
from build_great_hall_identity import face, group, painted_material
from build_library_court import solid_material
from build_vaulted_bays import OUTPUT


def sheet(kind, variant, size):
    """Original pen, chalk and drafting marks drawn on aged paper or slate."""
    row, column = np.mgrid[:size, :size]
    u, v = (column + .5) / size, (row + .5) / size
    x, y = u - .5, v - .52
    rng = np.random.default_rng(34 + variant)
    slate = kind in ('geometry', 'orbit')
    base = (47, 64, 60) if slate else (210, 183, 136)
    ink = (210, 219, 187) if slate else (78, 62, 54)
    blue = (96, 146, 140) if slate else (91, 107, 120)
    ochre = (215, 168, 89) if slate else (142, 78, 52)
    rgb = np.empty((size, size, 3), dtype=np.float32)
    rgb[:] = base
    fade = .96 + .06 * np.sin(19*u + 8*v) * np.cos(8*v) - .27*(x*x + y*y)
    rgb *= fade[..., None]
    rgb += rng.normal(0, 2, (size, size, 1))

    def line(a, b, color=ink, thick=.004):
        dx, dy = b[0]-a[0], b[1]-a[1]
        t = np.clip(((u-a[0])*dx + (v-a[1])*dy)/(dx*dx+dy*dy), 0, 1)
        d = np.hypot(u-a[0]-t*dx, v-a[1]-t*dy)
        weight = np.clip((thick+.003-d) / .006, 0, 1)[..., None]
        rgb[:] += (np.array(color)-rgb) * weight

    def contour(points, color=ink, thick=.004):
        for a, b in zip(points, points[1:]):
            line(a, b, color, thick)

    def ellipse(cx, cy, rx, ry, color=ink):
        mask = abs(np.hypot((u-cx)/rx, (v-cy)/ry)-1) < .006 / min(rx, ry)
        rgb[mask] = color

    def annotation(left, right, top, lines):
        for index in range(lines):
            a = left
            y0 = top - index * .032
            while a < right-.024:
                width = min(right-a, rng.uniform(.018, .055))
                line((a,y0), (a+width,y0+rng.uniform(-.005,.004)), blue, .002)
                line((a+.005,y0-.005), (a+.009,y0+.010), blue, .002)
                a += width+rng.uniform(.009,.018)

    contour([(.07,.09),(.93,.09),(.93,.92),(.07,.92),(.07,.09)], ochre, .003)
    line((.12,.864), (.88,.864), ochre, .003)
    annotation(.14, .63, .895, 1)
    if kind == 'geometry':
        for tick in range(2, 9):
            step = tick / 10
            line((step,.27), (step,.82), blue, .0016)
            if tick < 8:
                line((.14,step+.1), (.87,step+.1), blue, .0016)
        ellipse(.48,.56,.23,.23)
        contour([(.25,.56),(.52,.789),(.70,.49),(.25,.56)], ochre, .006)
        contour([(.25,.56),(.70,.56),(.70,.49)], ink, .004)
        annotation(.17,.84,.21,3)
    elif kind == 'orbit':
        for radius in (.09, .16, .235, .31):
            ellipse(.51,.56,radius,radius*.74,blue)
        contour([(.25,.46),(.51,.56),(.79,.65)],ochre)
        for a, b in ((.51,.56),(.64,.622),(.22,.52),(.54,.79)):
            rgb[(u-a)**2+(v-b)**2 < .015**2] = ink
        annotation(.16,.84,.24,4)
    elif kind == 'plan':
        for step in np.arange(.15,.88,.073):
            line((step,.22),(step,.82),blue,.0015)
        for step in np.arange(.22,.83,.073):
            line((.15,step),(.865,step),blue,.0015)
        contour([(.22,.32),(.22,.76),(.37,.76),(.37,.69),(.63,.69),(.63,.78),
                 (.77,.78),(.77,.32),(.56,.32),(.56,.41),(.43,.41),(.43,.32),(.22,.32)],ink,.007)
        for px in (.30,.70):
            ellipse(px,.51,.038,.05,ochre)
        line((.5,.25),(.5,.79),ochre,.003)
        annotation(.17,.82,.17,2)
    elif kind == 'map':
        coast = np.array([(.10,.58),(.23,.79),(.31,.68),(.35,.75),(.47,.68),(.41,.56),
                         (.57,.45),(.55,.35),(.71,.25),(.78,.31),(.86,.22)])
        coast[1:-1, 1] += rng.normal(0,.033,len(coast)-2)
        contour(coast.tolist(), ink, .006)
        for offset in (.05,.09,.13):
            shifted = (coast + np.array([offset,offset*.7]))
            contour(shifted[shifted[:,0] < .91].tolist(), blue, .002)
        for k in range(6):
            left, bottom = rng.uniform(.15,.5), rng.uniform(.28,.60)
            lobe = [(left+i*.019,bottom + .028*sin(i+variant)) for i in range(9)]
            contour(lobe, ochre, .003)
        ellipse(.77,.70,.065,.069)
        for n in range(8):
            angle = n*pi/4
            line((.77,.70),(.77+.074*cos(angle),.70+.078*sin(angle)),blue,.0035)
        annotation(.14,.52,.22,3)
    elif kind == 'cast':
        direction = -1 if variant % 2 else 1
        p = [(0,.24),(-.23,.29),(-.21,.35),(-.08,.40),(-.07,.48),(-.18,.54),
             (-.15,.69),(-.11,.76),(.04,.80),(.14,.77),(.18,.67),(.25,.59),
             (.17,.58),(.19,.54),(.15,.46),(.08,.45),(.06,.38),(.23,.29),(0,.24)]
        contour([(.5+direction*a,b) for a,b in p], ink,.008)
        ellipse(.5+direction*.119,.63,.043,.014,ochre)
        for k in range(7):
            line((.53+.012*k,.41),(.45+.013*k,.33),blue,.0027)
        for k in range(14):
            x0, y0 = .54 + .008*k, .73 - .013*k
            line((x0-.031,y0-.048),(x0,y0),blue,.002)
        contour([(.48,.69),(.51,.72),(.56,.723),(.59,.697)],ochre,.003)
        annotation(.18,.82,.19,2)
    elif kind == 'elevation':
        contour([(.15,.31),(.85,.31),(.85,.60),(.66,.60),(.66,.72),(.50,.80),
                 (.34,.72),(.34,.60),(.15,.60),(.15,.31)],ink,.006)
        for center in (.245,.395,.50,.605,.755):
            arch = [(center-.043,.32), (center-.043,.51), (center,.58),
                    (center+.043,.51), (center+.043,.32)]
            contour(arch,ink,.004)
        for y0 in (.20,.38,.44,.62,.68):
            line((.14,y0),(.86,y0),blue,.002)
        for x0 in np.linspace(.16,.83,12):
            line((x0,.18),(x0,.226),ochre,.0025)
        annotation(.17,.69,.15,1)
    elif kind == 'still-life':
        ellipse(.52,.34,.30,.048,blue)
        contour([(.27,.34),(.28,.47),(.357,.54),(.37,.69),(.34,.72),
                 (.49,.72),(.47,.68),(.49,.53),(.59,.47),(.58,.343),(.27,.34)],ink,.006)
        ellipse(.58,.57,.10,.071,ochre)
        ellipse(.69,.39,.082,.109,ink)
        ellipse(.75,.34,.055,.073,ink)
        for k in range(9):
            line((.38+.014*k,.37),(.33+.022*k,.47),blue,.0025)
        annotation(.18,.82,.19,2)
    elif kind == 'botany':
        for offset, reach, color in ((-.12,.24,ink),(.02,.16,blue),(.13,.10,ochre)):
            points = [(.51+offset+t*reach,.21+t*.59) for t in np.linspace(0,1,8)]
            contour(points,color,.005)
            for n, (a,b) in enumerate(points[2:]):
                sign = (-1)**n
                contour([(a,b),(a+sign*.095,b+.06),(a+sign*.044,b+.067),(a,b)],color,.003)
        ellipse(.74,.69,.115,.115,ochre)
        annotation(.15,.85,.15,1)
    else:
        for axis in (.19, .52):
            line((axis-.023,.27),(axis-.023,.81),ochre,.002)
            annotation(axis,axis+.27,.78,16)
        ellipse(.19,.75,.033,.040,ochre)
        for n in range(3):
            line((.16,.24-n*.016),(.84,.24-n*.016),ochre,.0025)
    return np.clip(rgb, 0, 255).astype(np.uint8)


def atlas(temporary, pieces):
    size, columns = 192, 4
    rows = (len(pieces)+columns-1)//columns
    pixels = np.ones((rows*size,columns*size,4), dtype=np.float32)
    uv = {}
    for i, (name, kind, variant) in enumerate(pieces):
        row, column = divmod(i,columns)
        pixels[row*size:(row+1)*size,column*size:(column+1)*size,:3] = sheet(kind,variant,size)/255
        a, b = (column+.022)/columns, (column+.978)/columns
        s, t = (row+.022)/rows, (row+.978)/rows
        uv[name] = [(a,s),(b,s),(b,t),(a,t)]
    image = bpy.data.images.new('Academic plates', width=columns*size, height=rows*size)
    image.pixels.foreach_set(pixels.ravel())
    path = Path(temporary)/'academic-plates.jpg'
    image.filepath_raw = str(path)
    image.file_format = 'JPEG'
    image.save(quality=85)
    return painted_material('Academic plates', bpy.data.images.load(str(path))), uv


def palette(temporary, pieces):
    texture, uv = atlas(temporary, pieces)
    materials = {'print': texture,
                 'oak': reuse_wall_material('Panelled oak', 'Rubbed oak', temporary, (.20,.106,.055), .72)}
    for key, color in {
        'green': (.094,.156,.113), 'indigo': (.102,.155,.23), 'wine': (.275,.082,.084),
        'beige': (.48,.33,.164), 'brass': (.57,.34,.124), 'iron': (.086,.079,.071),
        'plaster': (.77,.695,.55), 'vellum': (.70,.59,.385), 'rust': (.39,.19,.116),
        'blue': (.11,.24,.30), 'glow': (.92,.66,.34), 'stone': (.39,.39,.315),
    }.items():
        materials[key] = solid_material(key, color, .27 if key == 'brass' else 0)
    shader = materials['glow'].node_tree.nodes.get('Principled BSDF')
    shader.inputs['Emission Color'].default_value = (.93,.61,.26,1)
    shader.inputs['Emission Strength'].default_value = .72
    materials['glass'] = solid_material('Old cabinet glazing', (.52,.58,.53))
    materials['glass'].surface_render_method = 'BLENDED'
    shader = materials['glass'].node_tree.nodes.get('Principled BSDF')
    shader.inputs['Alpha'].default_value = .11
    return materials, uv


class Mount:
    """Orient furniture and mounted details in game coordinates before batching."""

    def __init__(self, batch, x, y, z, facing=0):
        self.batch = batch
        self.x, self.y, self.z = x,y,z
        angle = facing*pi/180
        self.cos, self.sin = cos(angle), sin(angle)

    def point(self, u, v, w):
        return self.x+u*self.cos+w*self.sin, self.y+v, self.z-u*self.sin+w*self.cos

    def quad(self, key, points, uv=None):
        face(self.batch,key,[self.point(*p) for p in points],uv)

    def box(self, key, x, right, y, top, z, far):
        # All furniture boxes are axis aligned in mount space. Use the established
        # metre-scaled box mapping on the schools' cardinal walls.
        a = self.point(x,y,z)
        b = self.point(right,top,far)
        low = tuple(map(min,zip(a,b)))
        high = tuple(map(max,zip(a,b)))
        self.batch.box(key, low[0],high[0],low[1],high[1],low[2],high[2],.74)

    def plate(self, x, y, width, height, key, uv, finish='oak', depth=.06):
        x0,x1 = x-width/2,x+width/2
        y0,y1 = y-height/2,y+height/2
        self.box(finish,x0-.041,x1+.041,y0-.042,y1+.042,depth-.04,depth+.021)
        self.box('brass',x0-.012,x1+.012,y0-.012,y1+.012,depth+.021,depth+.024)
        self.quad('print',[(x0,y0,depth+.026),(x1,y0,depth+.026),(x1,y1,depth+.026),(x0,y1,depth+.026)],uv[key])


def rail(m, width, height, finish):
    """A low paneled lining with engaged stiles and offset mouldings."""
    left,right = -width/2,width/2
    m.box(finish,left,right,0,height,0,.030)
    for start, end, depth in ((.04,.12,.055),(height-.082,height-.013,.054),(height-.013,height,.070)):
        m.box('oak',left,right,start,end,.031,depth)
    count = max(2, round(width/.64))
    for index in range(count+1):
        u = left+.039 + (width-.078)*index/count
        m.box('oak',u-.032,u+.032,.12,height-.082,.031,.048)


def lathe(m, key, x, z, levels, steps=12):
    for (y0,r0),(y1,r1) in zip(levels,levels[1:]):
        for i in range(steps):
            a,b = 2*pi*i/steps,2*pi*(i+1)/steps
            m.quad(key,[(x+r0*cos(b),y0,z+r0*sin(b)),(x+r0*cos(a),y0,z+r0*sin(a)),
                        (x+r1*cos(a),y1,z+r1*sin(a)),(x+r1*cos(b),y1,z+r1*sin(b))])


def ring(m, key, x, y, z, radius, thickness, tilt=0, steps=24):
    def point(angle, r, offset):
        return (x+cos(angle)*r, y+sin(angle)*r*cos(tilt)-offset*sin(tilt),
                z+sin(angle)*r*sin(tilt)+offset*cos(tilt))
    for i in range(steps):
        a,b = 2*pi*i/steps,2*pi*(i+1)/steps
        r = radius-thickness
        m.quad(key,[point(a,r,0),point(a,radius,0),point(b,radius,0),point(b,r,0)])
        m.quad(key,[point(b,radius,-.025),point(a,radius,-.025),point(a,radius,0),point(b,radius,0)])


def globe(m, x, y, z, r, armillary=False):
    lathe(m,'oak',x,z,[(y,.16),(y+.045,.16),(y+.09,.06),(y+.25,.035)],12)
    center = y+.24+r
    ring(m,'brass',x,center,z,r+.030,.019)
    ring(m,'brass',x,center,z,r+.034,.018,pi/2)
    ring(m,'brass',x,center,z,r+.018,.018,pi/3)
    levels = [(center+r*sin(i*pi/10),r*cos(i*pi/10)) for i in range(-5,6)]
    if armillary:
        levels = [(center+t*.083,max(.001,.10*(1-abs(t)*.12))) for t in range(-4,5)]
    for i, segment in enumerate(zip(levels,levels[1:])):
        lathe(m,('blue' if armillary or i in (0,4,7) else 'beige'),x,z,segment,16)


def lamp(m, x, y, z):
    lathe(m,'brass',x,z,[(y,.12),(y+.025,.12),(y+.055,.042),(y+.30,.026),(y+.32,.093)],10)
    lathe(m,'glow',x,z,[(y+.32,.11),(y+.36,.102),(y+.52,.053)],10)
    lathe(m,'green',x,z,[(y+.43,.155),(y+.47,.145),(y+.57,.076),(y+.588,.001)],12)


def bust(m, x, y, z, variant):
    m.box('stone',x-.19,x+.19,y,y+.065,z-.15,z+.15)
    lathe(m,'plaster',x,z,[(y+.065,.13),(y+.13,.13),(y+.18,.075),(y+.19,.182),
                          (y+.25,.174),(y+.30,.088),(y+.35,.057),(y+.38,.082),
                          (y+.43,.108),(y+.54,.104),(y+.592,.067),(y+.61,.002)],12)
    m.box('plaster', x-.025,x+.036,y+.425,y+.48,z+.073,z+.125)
    if variant:
        lathe(m,'beige',x,z,[(y+.535,.109),(y+.58,.097),(y+.619,.048),(y+.626,.001)],12)


def folio(m, x, y, z, key, uv, width=.45, depth=.32):
    m.box('wine',x-width/2,x+width/2,y,y+.026,z-depth/2,z+depth/2)
    m.box('vellum',x-width*.478,x+width*.478,y+.026,y+.051,z-depth*.47,z+depth*.47)
    m.quad('print',[(x-width*.46,y+.052,z+depth*.45),(x+width*.46,y+.052,z+depth*.45),
                    (x+width*.46,y+.052,z-depth*.45),(x-width*.46,y+.052,z-depth*.45)],uv[key])


def worktable(m, w, d, y=.79, finish='oak'):
    a,b = w/2,d/2
    m.box(finish,-a,a,y-.075,y,-b,b)
    m.box('oak',-a+.10,a-.10,y-.22,y-.08,-b*.79,b*.79)
    for x in (-a+.18,a-.18):
        for z in (-b+.12,b-.12):
            m.box('oak',x-.061,x+.061,0,y-.17,z-.058,z+.058)
        m.box('oak',x-.055,x+.055,.145,.216,-b*.80,b*.80)
    m.box('oak',-a+.12,a-.12,.155,.235,-.045,.045)


def cabinet(m, w, h, d, divisions, finish='oak', contents='books'):
    a = w/2
    m.box('oak',-a,a,0,.12,0,d)
    m.box(finish,-a,a,.12,h,0,.048)
    for index in range(divisions+1):
        x = -a+.052 + index*(w-.104)/divisions
        m.box('oak',x-.046,x+.046,.12,h,0,d)
    for y in (.12,h-.10,h-.045):
        m.box('oak',-a,a,y,y+.045,.015,d+.022)
    panels = divisions if contents in ('drawers', 'dispatch') else divisions * 2
    for j in range(panels):
        x = -a+(j+.5)*w/panels
        b = w/panels
        m.box(finish,x-b*.445,x+b*.445,.18,.64,0,d)
        m.box('oak',x-b*.35,x+b*.35,.24,.58,d+.001,d+.016)
        m.box('brass',x-.034,x+.034,.428,.455,d+.018,d+.042)
    shelves = 5 if h > 2.7 else 3 if h > 1.7 else 1
    for i in range(shelves):
        y = .68 + i*(h-.73)/shelves
        m.box('oak',-a+.053,a-.053,y,y+.035,.034,d)
        for j in range(divisions):
            center = -a + (j+.5)*w/divisions
            if contents == 'books':
                available = w/divisions-.17
                rng = np.random.default_rng(j*37+i*11+41)
                cursor = center-available*.5
                while cursor < center+available*.43:
                    width = rng.uniform(.067,.133)
                    high = rng.uniform(.16,.30) if shelves == 5 else rng.uniform(.15,.22)
                    depth = d-rng.uniform(.020,.10)
                    book = ('rust','wine','iron','green','beige','blue')[rng.integers(6)]
                    m.box(book,cursor,cursor+width,y+.035,y+.035+high,.095,depth)
                    if width > .09:
                        m.box('brass',cursor+.007,cursor+width-.007,y+.13,y+.143,depth+.001,depth+.004)
                    cursor += width + .009
            elif contents == 'drawers':
                for delta in (-.16,.16):
                    x = center+delta
                    m.box(finish,x-.144,x+.144,y+.058,y+.218,.05,d+.004)
                    m.box('brass',x-.05,x+.05,y+.116,y+.147,d+.006,d+.035)
            elif contents == 'dispatch':
                m.box('oak',center-.02,center+.02,y+.036,y+.39,.05,d)
                m.box('brass',center-.23,center-.12,y+.036,y+.065,d+.002,d+.015)
                for index in range((i+j)%3 + 1):
                    lower = y+.038+index*.028
                    m.box('vellum',center-.25,center-.06,lower,lower+.023,.12,d-.043-index*.014)
                if (i+j)%2:
                    m.box('wine',center+.063,center+.29,y+.036,y+.106,.077,d-.038)
            elif (j+i) % 4 == 0:
                ring(m,'brass',center,y+.195,d*.75,.138,.02)
                lathe(m,'beige',center,d*.52,[(y+.034,.11),(y+.064,.11),(y+.111,.034)],10)
            elif (j+i) % 4 == 1:
                lathe(m,'plaster',center,d*.56,[(y+.035,.10),(y+.09,.13),(y+.169,.118),(y+.23,.067)],10)
            elif (j+i) % 4 == 2:
                for x, rise in ((center-.12,.22),(center+.075,.17)):
                    lathe(m,'blue',x,d*.59,[(y+.036,.064),(y+rise-.08,.062),
                          (y+rise-.05,.023),(y+rise,.021)],10)
                    lathe(m,'brass',x,d*.59,[(y+rise,.029),(y+rise+.023,.027),(y+rise+.028,.002)],10)
            else:
                for x, depth, height in ((center-.12,.18,.13),(center+.075,.26,.17)):
                    lathe(m,'stone',x,depth,[(y+.035,.082),(y+.082,.105),(y+height,.046),
                                            (y+height+.021,.002)],5)
    if contents == 'specimens':
        for j in range(divisions):
            side = -a+j*w/divisions+.052
            m.quad('glass',[(side,.72,d+.006),(side+w/divisions-.10,.72,d+.006),
                            (side+w/divisions-.10,h-.102,d+.006),(side,h-.102,d+.006)])


def display(m, width, finish, samples, uv):
    """Held pins and a rubbed board under a collection of uneven study plates."""
    m.box(finish,-width/2,width/2,0,1.24,.0,.045)
    for u in (-width/2+.018,width/2-.018):
        m.box('oak',u-.025,u+.025,0,1.24,.045,.069)
    for y in (.024,1.219):
        m.box('oak',-width/2,width/2,y-.023,y+.023,.047,.073)
    for i,key in enumerate(samples):
        spacing = width / len(samples)
        x = -width/2+(i+.5)*spacing
        w,h = spacing*.66, .78-(i%2)*.14
        y = .63+(i%2)*.066
        m.quad('print',[(x-w/2,y-h/2,.052),(x+w/2,y-h/2+.023,.055),
                        (x+w/2,y+h/2+.023,.056),(x-w/2,y+h/2,.056)],uv[key])
        m.box('brass',x-.007,x+.012,y+h/2-.013,y+h/2+.009,.057,.068)


def textile(m, width, length, key, from_y):
    def point(u, proportion, front=0):
        return ((u-.5)*width,from_y-length*proportion+.020*proportion*cos(4*pi*u),
                .064+(.020+.013*proportion)*cos(10*pi*u)+front)

    for i in range(26):
        left, right = i/26, (i+1)/26
        for top, bottom, shade in ((0,.88,key),(.88,.895,'beige'),(.895,.973,key),(.973,1,'oak')):
            m.quad(shade,[point(left,bottom),point(right,bottom),point(right,top),point(left,top)])
        m.quad('oak',[point(left,1,-.009),point(right,1,-.009),point(right,1),point(left,1)])
    m.box('oak',-width/2-.072,width/2+.072,from_y+.009,from_y+.054,.035,.087)
    for x in (-width*.42,width*.42):
        m.box('brass',x-.021,x+.021,from_y+.022,from_y+.085,.000,.078)


def easel(m, key, uv, height):
    for x in (-.32,.32):
        m.box('oak',x-.031,x+.031,0,height+.16,-.02,.055)
    m.box('oak',-.030,.049,0,height+.105,-.36,-.300)
    m.box('oak',-.39,.39,height-.62,height-.561,-.06,.155)
    m.box('oak',-.25,.25,height+.01,height+.07,-.325,.056)
    m.plate(0,height-.255,.62,.71,key,uv,'beige',.086)


class Fittings:
    def __init__(self, area, materials, uv):
        self.area = area
        self.walls = {w['name']:w for w in area['platforms']}
        self.rooms = {r['number']:r for r in area['rooms'] if 'bounds' in r}
        self.materials = materials
        self.detail = group(materials)
        self.uv = uv
        self.units = []

    def at(self, x,y,z,facing=0):
        return Mount(self.detail,x,y,z,facing)

    def wall(self, name, axis, side, center, elevation):
        plane = platform_edge(self.walls[name], axis, side) + side*.026
        if axis == 'x':
            return self.at(plane,elevation,center,side*90)
        return self.at(center,elevation,plane,0 if side > 0 else 180)

    def unit(self, name, room, x,z,facing=0):
        bounds = self.rooms[room]['bounds']
        if not (abs(x-bounds['x']) < bounds['width']/2 + .25 and
                abs(z-bounds['z']) < bounds['depth']/2 + .25):
            raise ValueError(f'{name} sits outside {room}')
        batch = group(self.materials)
        self.units.append((name,batch))
        return Mount(batch,x,bounds['y'],z,facing)


def sciences(f):
    uv = f.uv
    wall = f.wall('Teaching room east side','x',-1,42.07,0)
    rail(wall,5.8,1.01,'green')
    wall.plate(-.56,2.18,2.27,1.36,'geometry',uv,'green')
    wall.plate(1.22,2.02,.84,1.06,'orbit',uv,'green')
    west = f.wall('Teaching room west side','x',1,42.60,0)
    rail(west,5.54,1.01,'green')
    west.plate(-.1,2.16,1.79,1.36,'orbit',uv,'green')
    instrument = f.unit('Mathematics instrument chest','S-001',29.73,43.75,-90)
    cabinet(instrument,1.76,1.12,.54,2,'green','drawers')
    globe(instrument,-.33,1.12,.28,.25)
    ring(instrument,'brass',.46,1.31,.31,.177,.021)
    folio(instrument,.09,1.12,.31,'geometry',uv,.32,.30)
    west = f.wall('Second classroom west wall','x',1,40.60,8.60)
    rail(west,4.45,1.03,'green')
    west.plate(-1.23,1.89,1.26,1.26,'orbit',uv,'green')
    west.plate(.25,1.87,1.12,1.15,'botany',uv,'green')
    rear = f.wall('Second classroom rear wall','z',-1,39.73,8.60)
    rail(rear,3.83,1.03,'green')
    rear.plate(.44,2.01,2.02,1.2,'geometry',uv,'green')
    case = f.unit('Natural Philosophy glazed collection','S-201',41.74,41.88,-90)
    cabinet(case,2.14,2.30,.49,2,'green','specimens')
    demo = f.unit('Natural Philosophy demonstration bench','S-201',38.14,40.46,90)
    worktable(demo,1.28,.53,.88,'green')
    globe(demo,.09,.88,0,.24,True)
    lamp(demo,-.48,.88,-.07)
    bench = f.unit('Natural Philosophy measurement table','S-201',39.41,42.65,180)
    worktable(bench,1.92,.69,.86)
    folio(bench,-.54,.86,.01,'orbit',uv,.49,.40)
    lathe(bench,'brass',.37,-.13,[(.86,.105),(.886,.102),(.93,.028),(1.27,.021)],12)
    bench.box('brass',.07,.68,1.24,1.274,-.145,-.108)
    for x in (.115,.628):
        lathe(bench,'brass',x,.01,[(1.04,.10),(1.066,.098),(1.072,.001)],12)
        bench.box('brass',x-.006,x+.006,1.066,1.25,.004,.016)
        bench.box('brass',x-.012,x+.012,1.236,1.257,-.113,.016)
    bench.box('brass',-.10,.48,.864,.881,.17,.207)
    wall = f.wall('First classroom rear wall','z',-1,39.75,4.86)
    display(wall,2.98,'wine',('folio','annotation','botany'),uv)
    f.wall('First classroom east wall','x',-1,41.15,4.86).plate(-.25,1.86,.99,1.22,'annotation',uv,'green')


def arts(f):
    uv = f.uv
    wall = f.wall('High Teaching south stair cheek','z',-1,40.96,8.60)
    rail(wall,10.20,1.01,'indigo')
    for x,key,w in ((-3.65,'cast',1.18),(-1.64,'elevation',1.39),(.17,'profile',.95),(2.54,'still-life',1.43)):
        wall.plate(x,1.91,w,1.26,key,uv,'indigo')
    for i,(x,z) in enumerate(((39.27,7.04),(41.39,7.45),(43.55,7.90),(39.89,11.08),(42.54,11.68))):
        m = f.unit(f'Drawing Studio easel {i+1}','A-201',x,z,90 if i % 2 else 0)
        easel(m,('cast','profile','plan','elevation','still-life')[i],uv,1.48+.088*(i%3))
    case = f.unit('Drawing Studio plaster casts and materials','A-201',36.97,9.52,90)
    worktable(case,2.17,.82,.93,'indigo')
    bust(case,-.69,.93,0,0)
    bust(case,.6,.93,.08,1)
    folio(case,0,.93,-.09,'cast',uv,.52,.33)
    lamp(case,.37,.93,-.24)
    supplies = f.unit('Drawing Studio pigment and paper shelves','A-201',38.1,13.81,180)
    cabinet(supplies,1.80,1.07,.41,2,'indigo','dispatch')
    for x, pigment, height in ((-.59,'rust',.16),(-.38,'blue',.21),(.56,'green',.18)):
        lathe(supplies,pigment,x,.23,[(1.07,.060),(1.10,.069),(1.07+height,.046)],10)
        lathe(supplies,'brass',x,.23,[(1.07+height,.046),(1.10+height,.049),(1.11+height,.001)],10)
    folio(supplies,.16,1.07,.25,'still-life',uv,.43,.26)
    textile(f.wall('High Teaching Drawing Studio corridor wall','x',1,6.64,8.60),.91,1.43,'indigo',2.44)

    seminar = f.unit('Seminar Room study table','A-202',40.34,19.13)
    worktable(seminar,3.71,1.0,.81,'indigo')
    lamp(seminar,-1.37,.81,-.19)
    lamp(seminar,1.42,.81,.16)
    for x,z,key in ((-.78,.05,'map'),(.3,-.23,'profile'),(.84,.19,'folio')):
        folio(seminar,x,.81,z,key,uv,.48,.32)
    for i,z in enumerate((18.20,20.09),1):
        bench = f.unit(f'Seminar Room bench {i}','A-202',40.53,z)
        worktable(bench,2.82,.36,.46)
        bench.box('wine',-1.34,1.34,.461,.487,-.15,.15)
    wall = f.wall('High Teaching seminar north partition','z',-1,40.97,8.60)
    rail(wall,10.22,.99,'indigo')
    display(f.at(40.03,9.78,21.388,180),4.09,'wine',('profile','still-life','elevation','map'),uv)
    textile(f.at(44.03,8.6,21.385,180),.92,1.49,'beige',2.50)

    wall = f.wall('High Teaching survey south partition','z',1,41.0,8.60)
    rail(wall,10.44,.98,'indigo')
    display(f.at(40.58,9.75,24.01),5.42,'indigo',('map','plan','survey-map','elevation'),uv)
    layout = f.unit('Survey Room plan table','A-203',39.56,25.14)
    worktable(layout,3.45,.83,.88)
    folio(layout,-.9,.88,0,'map',uv,1.06,.58)
    folio(layout,.56,.88,-.03,'plan',uv,.78,.58)
    lamp(layout,1.39,.88,.0)
    for x in (-.17,.14):
        layout.box('brass',x-.014,x+.022,.935,.966,-.32,.25)
    tripod = f.unit('Survey Room brass theodolite','A-203',42.3,26.55)
    for x,z in ((-.24,.20),(.24,.20),(0,-.27)):
        tripod.box('oak',x-.032,x+.032,0,1.15,z-.029,z+.029)
    lathe(tripod,'brass',0,0,[(1.15,.23),(1.21,.23),(1.27,.05),(1.38,.055)],16)
    tripod.box('iron',-.24,.25,1.36,1.46,-.060,.060)
    tripod.box('brass',.17,.26,1.345,1.47,-.073,.073)
    ring(tripod,'brass',0,1.48,-.065,.16,.022)
    wall = f.wall('High Teaching north classroom cross range wall','z',-1,43.8,8.60)
    wall.plate(0,1.85,1.30,1.16,'survey-map',uv,'indigo')


def court(f):
    uv = f.uv
    for storey,y in (('G',0),('F',2.9)):
        upper = storey == 'F'
        f.wall(f'South Court {storey} Room {16 + (100 if upper else 0)} west division','x',1,.76,y).plate(
            -.04,1.76,2.05,1.23,'folio' if upper else 'annotation',uv)
        room = 'C-101' if upper else 'C-001'
        if not upper:
            books = f.unit('Court reading book press',room,12.415,1.01,90)
            cabinet(books,1.80,1.33,.43,2,'wine','books')
        reading = f.unit(f'Court {storey} Reading master table',room,14.25,2.03,180)
        worktable(reading,1.29,.63,.817)
        folio(reading,-.17,.817,0,'folio',uv,.48,.40)
        lamp(reading,.43,.817,.04)
        f.wall(f'South Court {storey} Room {17 + (100 if upper else 0)} east division','x',-1,.83,y).plate(
            -.06,1.66,2.46,1.16,'translation' if upper else 'folio',uv,'wine')
        wall = f.wall(f'South Court {storey} Room {17 + (100 if upper else 0)} west division','x',1,.77,y)
        textile(wall,1.17,1.38,'wine' if upper else 'green',2.14)
        tutor = f.unit(f'Court {storey} Languages writing table','C-102' if upper else 'C-002',21.0,2.03,180)
        worktable(tutor,1.71,.65,.817,'wine')
        folio(tutor,.15,.817,-.05,'translation' if upper else 'annotation',uv,.56,.40)

        drawing = f.wall(f'East Court {storey} Room {18 + (100 if upper else 0)} south division','z',1,27.60,y)
        rail(drawing,4.37,.96,'indigo')
        display(f.at(27.6,y+1.086,3.399),3.80,'indigo',('cast','profile','plan') if upper else
                ('plan','cast','profile'),uv)
        tool_table = f.unit(f'Court {storey} Drawing material table','C-103' if upper else 'C-003',26.77,9.42)
        worktable(tool_table,1.53,.66,.80)
        bust(tool_table,-.39,.80,.03,upper)
        folio(tool_table,.27,.8,.03,'profile',uv)

        wall = f.wall(f'East Court {storey} Room {19 + (100 if upper else 0)} south division','z',1,27.64,y)
        rail(wall,4.34,.92,'wine')
        wall.plate(.31,1.76,2.45,1.36,'survey-map' if upper else 'map',uv,'wine')
        f.wall(f'East Court {storey} Room {20 + (100 if upper else 0)} south division','z',-1,27.67,y).plate(
            .38,1.77,2.23,1.27,'folio' if upper else 'map',uv,'wine')
        archive = f.unit(f'Court {storey} History study table','C-104' if upper else 'C-004',26.52,16.0,90)
        worktable(archive,1.68,.66,.817)
        folio(archive,0,.817,.01,'map',uv,.62,.41)
        lamp(archive,.58,.817,-.02)

        wall = f.wall(f'East Court {storey} Room {20 + (100 if upper else 0)} south division','z',1,27.66,y)
        rail(wall,4.35,.97,'green')
        wall.plate(.44,1.68,2.33,1.12,'flora' if upper else 'botany',uv,'green')
        specimens = f.unit(f'Court {storey} Natural History specimen cabinet',
                           'C-105' if upper else 'C-005',26.67,28.74,180)
        cabinet(specimens,2.36,1.81,.44,2,'green','specimens')
        table = f.unit(f'Court {storey} Natural History field table',
                       'C-105' if upper else 'C-005',26.49,25.04,90)
        worktable(table,1.77,.68,.85,'green')
        folio(table,-.29,.85,-.027,'flora' if upper else 'botany',uv,.59,.49)
        lathe(table,'blue',.52,0,[(.85,.11),(.91,.12),(1.06,.12),(1.12,.052),(1.21,.050)],12)
        lathe(table,'brass',.52,0,[(1.21,.055),(1.24,.059),(1.248,.002)],12)


def library(f):
    uv = f.uv
    # Keep the west reading aisle clear past the full cabinet depth, including pulls.
    shelf = f.unit('Old Library tall book presses','L-003',38.695,61.73,90)
    cabinet(shelf,4.09,3.53,.33,5,'oak','books')
    stack = f.unit('Old Library reference books','L-003',38.695,65.30,90)
    cabinet(stack,1.15,1.84,.33,1,'oak','books')
    east = f.wall('Library east wall 58.5','x',-1,59.43,0)
    rail(east,1.69,.94,'oak')
    east.plate(0,2.59,1.13,1.02,'library-map',uv,'wine')
    north = f.wall('Old Library north wall','z',-1,42.75,0)
    north.plate(.69,4.09,2.46,1.59,'atlas',uv)
    desk = f.unit('Old Library atlas reading table','L-003',42.38,60.89)
    worktable(desk,2.16,.81,.78)
    lamp(desk,-.73,.78,-.11)
    folio(desk,.30,.78,.04,'library-map',uv,.78,.60)
    lamp(f.at(42.65,0,64.58),0,.785,0)
    desk = f.unit('Book Office dispatch pigeonholes','L-001',41.73,45.25,90)
    cabinet(desk,2.61,2.12,.40,3,'oak','dispatch')
    south = f.wall('Book Office south wall','z',1,44.19,0)
    display(south,2.63,'green',('book-list','folio','annotation'),uv)
    north = f.wall('Book Office north wall','z',-1,44.22,0)
    textile(north,.88,1.37,'wine',2.68)
    desk = f.unit('Book Office receiving counter','L-001',43.68,44.86,90)
    worktable(desk,1.35,.65,.88)
    lamp(desk,.45,.88,.03)
    folio(desk,-.21,.88,.025,'book-list',uv,.59,.48)
    sort = f.unit('Catalogue Room index drawers','L-002',41.74,55.04,90)
    cabinet(sort,3.31,2.25,.48,4,'oak','drawers')
    north = f.wall('Catalogue Room north wall','z',-1,44.33,0)
    display(north,2.75,'green',('atlas','book-list','library-map'),uv)
    desk = f.unit('Catalogue Room manuscript consultation table','L-002',44.30,56.11)
    worktable(desk,1.68,.76,.79)
    folio(desk,-.19,.79,.04,'folio',uv,.71,.48)
    for x in (-.635,.235):
        desk.box('oak',x-.019,x+.019,.79,.997,-.26,.313)
    for z in (-.26,.313):
        desk.box('oak',-.635,.235,.79,.997,z-.016,z+.016)
    desk.quad('glass',[(-.635,.997,.313),(.235,.997,.313),(.235,.997,-.26),(-.635,.997,-.26)])
    lamp(desk,.55,.79,0)


def book_passage(f):
    f.wall('Book Passage south wall 66.5','z',1,71.31,1.27).plate(0,.48,2.46,.93,'book-list',f.uv,'oak')
    textile(f.wall('Book Passage south wall 66.5','z',1,68.37,0),.73,1.09,'beige',2.15)
    f.wall('Map Room north wall','z',-1,82.29,0).plate(.22,2.03,3.11,1.61,'atlas',f.uv,'oak')


def humanities(f):
    uv = f.uv
    wall = f.wall('History north wall','z',-1,50.66,0)
    rail(wall,5.23,.94,'wine')
    display(f.at(50.52,1.29,81.294,180),3.87,'wine',('chronicle','folio','map'),uv)
    case = f.unit('History charter and chronicles press','H-001',53.26,80.03,-90)
    cabinet(case,2.20,1.38,.50,2,'wine')
    latin = f.wall('Latin south wall','z',1,57.28,0)
    display(f.at(57.36,1.28,73.713),4.18,'wine',('translation','annotation','folio'),uv)
    rail(latin,5.11,.91,'wine')
    greek = f.wall('Greek north wall','z',-1,68.5,0)
    rail(greek,6.2,.94,'green')
    display(f.at(68.79,1.38,81.294,180),3.88,'green',('greek','profile','chronicle'),uv)
    case = f.unit('Greek study casts','H-003',71.21,79.88)
    worktable(case,1.03,.54,.84,'green')
    bust(case,-.24,.84,0,1)
    folio(case,.24,.84,-.025,'greek',uv,.35,.26)


EAST_PLATES = (
    ('geometry','geometry',0), ('orbit','orbit',1), ('botany','botany',2),
    ('cast','cast',3), ('plan','plan',4), ('profile','cast',4),
    ('map','map',5), ('survey-map','map',9), ('folio','folio',7),
    ('annotation','folio',8), ('translation','folio',9), ('flora','botany',12),
    ('elevation','elevation',13), ('still-life','still-life',14),
)
LIBRARY_PLATES = (
    ('library-map','map',17), ('atlas','map',21), ('book-list','folio',22),
    ('folio','folio',23), ('annotation','folio',24),
)
HUMANITIES_PLATES = (
    ('chronicle','map',29), ('folio','folio',30), ('map','map',31),
    ('translation','folio',32), ('annotation','folio',33), ('greek','folio',34), ('profile','cast',35),
)


def build(school, temporary, area_id, filename, plates, builders):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    materials, uv = palette(temporary, plates)
    f = Fittings(school[area_id],materials,uv)
    for builder in builders:
        builder(f)
    f.detail.group('Mounted academic fittings')
    for name, batch in f.units:
        batch.group(name)
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT/f'{filename}.glb'), export_format='GLB',
                             export_yup=True, export_image_format='AUTO')
    print(filename, [name for name,_ in f.units], flush=True)


if __name__ == '__main__':
    school = {a['id']:a['definition'] for a in json.loads(FIRST_COURT_MANIFEST.read_text())['areas']}
    for area_id, model, plates, builders in (
        ('east-range','campus_east_range',EAST_PLATES,(sciences,arts,court)),
        ('library-gallery','campus_library',LIBRARY_PLATES,(library,)),
        ('book-passage','campus_book_passage',LIBRARY_PLATES,(book_passage,)),
        ('north-teaching','campus_humanities',HUMANITIES_PLATES,(humanities,)),
    ):
        with TemporaryDirectory() as temp:
            build(school,temp,area_id,model,plates,builders)
