"""Original LateForClass figures. Run python3 scripts/build_cast.py from the checkout.

Coordinates are metres, Y up, facing +Z. Profiles run from hem to collar.
Each file has one indexed mesh, a deforming skeleton and two looping actions.
"""
import json
import math
import struct
from pathlib import Path

PI = math.pi
TAU = 2 * PI
OUT = Path('assets/models/runtime/cast')


def color(hex_code):
    channels = bytes.fromhex(hex_code)
    # The school renders flat colours to a linear target. Keep cloth legible in shadow.
    return [((c / 255 + .055) / 1.055) ** 1.49 for c in channels]


class Figure:
    def __init__(self):
        self.data = bytearray()
        self.doc = {
            'asset': {'version': '2.0', 'generator': 'LateForClass / scripts/build_cast.py'},
            'scenes': [{'nodes': [0]}], 'scene': 0, 'nodes': [{'name': 'Figure', 'children': []}],
            'accessors': [], 'bufferViews': [], 'animations': []
        }
        self.origin = {'Figure': (0, 0, 0)}
        self.ids = {'Figure': 0}
        self.positions, self.colors, self.indices = [], [], []
        self.joints, self.weights = [], []

    def bone(self, name, parent, p):
        nodes = self.doc['nodes']
        p = (p[0],p[1]+.074,p[2])
        self.origin[name] = p
        self.ids[name] = len(nodes)
        nodes[self.ids[parent]]['children'].append(len(nodes))
        nodes.append({'name': name, 'translation': [a-b for a,b in zip(p, self.origin[parent])], 'children': []})

    def vertex(self, point, fabric, bone):
        # The straight rest legs are 74 mm longer than the flexed standing pose.
        x,y,z = point
        self.positions.append((x, y if isinstance(bone,str) and bone.startswith('Boot') else y+.074, z))
        self.colors.append(color(fabric))
        a,b,w = bone if isinstance(bone, tuple) else (bone, bone, 0)
        self.joints.append([self.ids[a]-1, self.ids[b]-1, 0, 0])
        self.weights.append([1-w, w, 0, 0])

    def loft(self, joint, fabric, rings, count=12, corner=1):
        # Section: elevation, half width/depth, centre X/Z, optional skin weights.
        def power(v):
            return math.copysign(abs(v)**corner, v)
        first = len(self.positions)
        for i, (y, rx, rz, x, z, *skin) in enumerate(rings):
            for k in range(count):
                a = TAU*(k+.5)/count
                weight = skin[0] if skin else joint
                if weight == 'Hem':
                    weight = ('Hips','ThighL' if math.sin(a)>0 else 'ThighR',.84)
                self.vertex((x+rx*power(math.sin(a)), y, z+rz*power(math.cos(a))), fabric, weight)
                p = first + i*count+k
                q = first + i*count+(k+1)%count
                if i:
                    self.indices.extend([p-count,q-count,p, p,q-count,q])
        for i in range(1, count-1):
            last = len(self.positions)-count
            self.indices.extend([first, first+i+1, first+i, last,last+i,last+i+1])

    def oval(self, bone, fabric, x,y,z, a,b,c, count=10):
        self.loft(bone, fabric, [(y+h*b, a*w,c*w,x,z) for h,w in
            [(-.99,.11),(-.68,.74),(0,1),(.68,.74),(.99,.11)]], count)

    def box(self, bone, fabric, x,y,z, w,h,d):
        self.loft(bone, fabric, [(y+i*h/2, w/2,d/2,x,z) for i in (-1,1)], 8, .09)

    def patch(self, bone, fabric, *points):
        for p in points:
            self.vertex(p, fabric, bone)
        i = len(self.positions)-len(points)
        for j in range(1,len(points)-1):
            self.indices.extend([i,i+j,i+j+1])

    def accessor(self, rows, fmt='f', bounds=False):
        n = len(rows[0])
        while len(self.data)%4:
            self.data.append(0)
        data = b''.join(struct.pack('<'+fmt*n,*row) for row in rows)
        views = self.doc['bufferViews']
        record = {'bufferView': len(views), 'componentType': {'f':5126,'B':5121,'H':5123}[fmt],
                  'count':len(rows), 'type':{1:'SCALAR',3:'VEC3',4:'VEC4',16:'MAT4'}[n]}
        if bounds:
            record.update(min=list(map(min,zip(*rows))), max=list(map(max,zip(*rows))))
        views.append({'buffer':0, 'byteOffset':len(self.data), 'byteLength':len(data)})
        self.data.extend(data)
        self.doc['accessors'].append(record)
        return len(self.doc['accessors'])-1

    def animate(self, staff, walk):
        tracks = {}
        def rot(name, axis, angle):
            q = [0,0,0,math.cos(angle/2)]
            q[axis] = math.sin(angle/2)
            tracks.setdefault((name,'rotation'),[]).append(q)
        # A stance foot recedes linearly by half the distance travelled in one cycle.
        length = 1.18 if staff else 1.04
        frames = 48
        for i in range(frames+1):
            phase = i/frames
            sway = math.sin(phase*TAU)
            height = .848 + .038*sway*sway if walk else .894+.003*sway
            tracks.setdefault(('Hips','translation'),[]).append([sway*(.023 if walk else .012),height,0])
            rot('Spine',0,(.025 if staff else .077) + (.014 if walk else .01)*sway)
            rot('Head',1, -.07*sway if walk else (.39 if staff else .26)*sway)
            rot('Neck',0, -.02 if walk else .06+.12*(1-math.cos(phase*TAU)))
            rot('Chest',1, (.095 if staff else .065)*math.cos(phase*TAU) if walk else .046*sway)
            for side, sign in [('L',1),('R',-1)]:
                u = (phase + (0 if sign==1 else .5))%1
                t = max(0, u*2-1)
                z = length*(.25-u + (3-2*t)*t*t) if walk else .022*sign
                up = .113*math.sin(PI*t)**2 if walk else 0
                # Two-link inverse kinematics, with the calf flexing back from the knee.
                vertical = height-.081-up
                bend = math.acos(min(1, math.hypot(vertical,z)/.82))
                thigh = -math.atan2(z,vertical)-bend
                rot('Thigh'+side,0,thigh)
                rot('Shin'+side,0,2*bend)
                rot('Boot'+side,0,-thigh-2*bend+.26*math.sin(TAU*t)*math.sin(PI*t))
                carrying = not staff and sign==1
                swing = sign * math.cos(phase*TAU) * (.31 if staff else .4)
                rot('Arm'+side,0,0 if carrying else swing if walk else .065*sway)
                rot('Elbow'+side,0,0 if carrying else -.14-.055*sway)
        self.write_tracks(tracks, frames, walk)

    def write_tracks(self, tracks, frames, walk):
        action = {'name': 'Stride' if walk else 'Idle', 'channels':[], 'samplers':[]}
        times = self.accessor([[i/frames*(1 if walk else 4.1)] for i in range(frames+1)],bounds=True)
        for (joint,path), values in tracks.items():
            action['channels'].append({'sampler':len(action['samplers']),'target':{'node':self.ids[joint],'path':path}})
            action['samplers'].append({'input':times,'output':self.accessor(values)})
        self.doc['animations'].append(action)

    def export(self, staff):
        doc = self.doc
        nodes = doc['nodes']
        matrices = [[1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1] for x,y,z in list(self.origin.values())[1:]]
        doc['skins'] = [{'skeleton':1,'joints':list(range(1,len(nodes))),'inverseBindMatrices':self.accessor(matrices)}]
        nodes[0]['children'].append(len(nodes))
        nodes.append({'mesh':0,'skin':0})
        for node in nodes:
            if node.get('children') == []:
                del node['children']
        doc['materials'] = [{'doubleSided':True, 'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.86}}]
        doc['meshes'] = [{'primitives':[{'attributes':{
            'POSITION':self.accessor(self.positions,bounds=True),'COLOR_0':self.accessor(self.colors),
            'JOINTS_0':self.accessor(self.joints,'B'),'WEIGHTS_0':self.accessor(self.weights)},
            'indices':self.accessor([[i] for i in self.indices],'H'),'material':0}]}]
        self.animate(staff,True)
        self.animate(staff,False)
        doc['buffers'] = [{'byteLength':len(self.data)}]
        text = json.dumps(doc,separators=(',',':')).encode()
        text += b' '*(-len(text)%4)
        self.data.extend(b'\0'*(-len(self.data)%4))
        glb = struct.pack('<4sIIII',b'glTF',2,28+len(text)+len(self.data),len(text),0x4e4f534a)
        glb += text+struct.pack('<II',len(self.data),0x004e4942)+self.data
        name = getattr(self, 'name', 'usher' if staff else 'scholar')
        (OUT/(name+'.glb')).write_bytes(glb)
        print(name, len(self.positions), len(self.indices)//3, len(glb))


def tailor(staff, figure=None):
    f = figure or Figure()
    loft, oval, box, patch = f.loft, f.oval, f.box, f.patch
    wool, lapel, braid, hair, skin, shade = (
        ('504337','675748','ba9251','877567','d5a180','995b43') if staff else
        ('273f5c','385475','a84a3d','382027','b67954','894930'))
    ink, shirt, gold, boot = '211822','efe2c4','e0b568','4a3028'
    f.bone('Hips','Figure',(0,.827,0))
    f.bone('Spine','Hips',(0,.92,0))
    f.bone('Chest','Spine',(0,1.15,0))
    f.bone('Neck','Chest',(0,1.385,0))
    f.bone('Head','Neck',(0,1.445,0))
    loft('Spine',wool,[
        (.755,.191,.122,0,-.012,'Hips'),(.88,.18,.116,0,-.012,('Hips','Spine',.45)),
        (1.025,.151,.105,0,0),(1.15,.167,.114,0,0,('Spine','Chest',.5)),
        (1.29,.199,.126,0,0,'Chest'),(1.356,.203,.09,0,0,'Chest'),(1.39,.092,.069,0,0,'Chest')],16,.78)
    if staff:
        # Fit the moving hem after adding the leg joints.
        hem = [(.655,.23,.196,0,-.006,'Hem'),(.81,.21,.14,0,-.01),(.927,.18,.117,0,-.01)]
        loft('Spine',boot,[(.977,.164,.12,0,0),(1.013,.164,.12,0,0)],16,.76)
        box('Spine',gold,0,.995,.12,.065,.041,.009)
    patch('Chest',shirt,(-.086,1.39,.073),(0,1.147,.124),(.086,1.39,.073))
    box('Chest',braid,0,1.247,.123,.032,.17,.013)
    oval('Chest',braid,0,1.34,.106,.027,.025,.016)
    for s in (-1,1):
        patch('Chest',lapel,(s*.06,1.39,.081),(s*.143,1.318,.103),
              (s*.097,1.289,.128),(0,1.122,.134))
        if not figure:
            patch('Chest',shirt,(s*.069,1.406,.057),(s*.061,1.311,.12),(0,1.366,.109))
        box('Spine',lapel,s*.122,.941,.09,.093,.026,.021)
    for y,z in [(.866,.112),(.976,.114),(1.08,.119),(1.163,.134)]:
        oval('Spine' if y<1.15 else 'Chest',gold,0,y,z,.011,.011,.006,6)
    box('Chest',braid,-.115,1.237,.11,.06,.063,.009)
    patch('Chest',gold,(-.137,1.25,.117),(-.115,1.215,.117),(-.094,1.25,.117))
    loft('Neck',skin,[(1.362,.058,.055,0,0),(1.52,.064,.059,0,0)])
    if figure:
        loft('Neck',shirt,[(1.364,.075,.073,0,0),(1.391,.068,.064,0,0)],18)
    else:
        loft('Neck',shirt,[(1.363,.081,.075,0,0),(1.413,.072,.067,0,0)])
    if figure:
        figure.portrait()
        cap = []
    else:
        loft('Head',skin,[(1.427,.041,.041,0,.043),(1.46,.072,.081,0,.024),
            (1.521,.096,.106,0,.01),(1.59,.094,.096,0,.009),(1.654,.066,.072,0,0),
            (1.676,.025,.035,0,0)],16)
        oval('Head',shade,0,1.466,.106,.025,.0035,.003,8)
        loft('Head',skin,[(1.49,.018,.015,0,.117),(1.501,.014,.016,0,.121),
                          (1.55,.009,.008,0,.108)],8)
        for s in [-1,1]:
            oval('Head',skin,s*.095,1.51,0,.017,.033,.021,8)
            oval('Head',shade,s*.107,1.51,.006,.005,.016,.011,6)
            oval('Head',ink,s*.039,1.529,.108,.009,.008,.005,8)
            oval('Head',hair,s*.044,1.55,.102,.026,.005,.008,8)
            oval('Head',hair,s*.087,1.565,-.008,.016,.053,.062)
            if staff:
                oval('Head','5d4336',s*.02,1.478,.11,.026,.012,.011,8)
                box('Head',boot,s*.065,1.531,.066,.006,.008,.1)
                for k in range(12):
                    a,b = k*TAU/12,(k+1)*TAU/12
                    patch('Head',boot,*[(s*.039+math.sin(t)*r,1.528+.78*math.cos(t)*r,.122)
                         for t,r in [(a,.03),(b,.03),(b,.035),(a,.035)]])
        if staff:
            box('Head',boot,0,1.533,.124,.02,.006,.006)
        oval('Head',hair,0,1.598,-.024,.107,.089,.109,14)
        oval('Head',hair,0,1.545,-.066,.087,.068,.064,12)
        for x,y,z in [(-.047,1.606,.064),(-.017,1.617,.08),(.047,1.62,.062)]:
            oval('Head',hair,x,y,z,.049,.042,.041)
        if not staff:
            cap_start = len(f.indices)
            loft('Head',wool,[(1.593,.11,.118,0,0),(1.632,.129,.126,0,0),
                              (1.672,.119,.119,0,.01),(1.699,.065,.062,0,0)],16)
            loft('Head',braid,[(1.605,.119,.125,0,0),(1.62,.129,.128,0,0)],16)
            oval('Head',wool,0,1.595,.102,.113,.012,.081,16)
            oval('Head',gold,0,1.626,.127,.016,.021,.006,8)
            cap = f.indices[cap_start:]
            del f.indices[cap_start:]
        else:
            for i in range(4):
                box('Chest',braid,-.113,1.257-i*.013,.113,.04,.004,.008)
    for side,s in [('L',1),('R',-1)]:
        x = .092*s
        leg,knee,foot = 'Thigh'+side,'Shin'+side,'Boot'+side
        f.bone(leg,'Hips',(x,.827,0))
        f.bone(knee,leg,(x,.417,0))
        f.bone(foot,knee,(x,.007,0))
        loft(leg,'36333b' if staff else '43414b',[
            (.112,.064,.069,x,0,knee),(.16,.067,.071,x,.008,knee),
            (.29,.063,.08,x,-.012,knee),(.38,.061,.068,x,0,knee),
            (.417,.065,.072,x,0,(leg,knee,.5)),(.458,.063,.08,x,.005),
            (.642,.077,.09,x,0),(.82,.092,.097,x,0)],10,.86)
        loft(foot,ink,[(0,.071,.133,x,.042),(.027,.074,.14,x,.042)],12,.62)
        loft(foot,boot,[(.026,.071,.135,x,.042),(.065,.07,.132,x,.042),
                        (.096,.065,.101,x,.018),(.14,.06,.068,x,-.005)],12,.72)
        for j in range(3):
            box(foot,'88674b',x,.086+j*.012,.135-j*.018,.064,.006,.008)
        arm, elbow = 'Arm'+side,'Elbow'+side
        x = (.231 if staff else .219)*s
        carry = (figure.grip == 'stack' if figure else not staff) and s==1
        f.bone(arm,'Chest',(x,1.319,0))
        f.bone(elbow,arm,(x,1.04,.037 if carry else 0))
        loft(arm,wool,[(1.015,.06,.066,x,.044 if carry else 0,(arm,elbow,.65)),
                       (1.097,.058,.065,x,.03 if carry else 0),(1.256,.065,.078,x,0),
                       (1.325,.064,.075,x*.92,0),(1.352,.049,.049,x*.85,0,(arm,'Chest',.38)),
                       (1.362,.015,.018,x*.81,0,'Chest')],10)
        if carry:
            loft(elbow,wool,[(.99,.035,.041,x,.06),(1.02,.062,.133,x,.129),
                           (1.08,.064,.143,x,.136),(1.112,.041,.111,x,.154)])
            oval(elbow,shirt,x,1.068,.265,.053,.043,.022)
            oval(elbow,skin,.182,1.073,.298,.069,.046,.037)
            oval(elbow,skin,.157,1.099,.275,.025,.035,.021)
            for j,c in enumerate(['75312c','356052','99562d']):
                y=1.111+j*.053
                for h in [-.023,.023]:
                    box('Chest',c,.115,y+h,.205,.248,.01,.175)
                box('Chest','d8bb89',.113,y,.207,.234,.038,.159)
                box('Chest',c,.115,y,.29,.25,.049,.02)
                for dx in [-.089,.086]:
                    box('Chest',gold,.115+dx,y,.302,.009,.038,.002)
        else:
            loft(elbow,wool,[(.784,.05,.056,x,.018),(.895,.053,.062,x,.011),
                            (1.028,.06,.067,x,0),(1.062,.056,.056,x,0,(arm,elbow,.5))],10)
            loft(elbow,lapel,[(.789,.053,.06,x,.018),(.836,.056,.065,x,.016)])
            loft(elbow,shirt,[(.769,.046,.051,x,.018),(.793,.048,.056,x,.018)])
            oval(elbow,skin,x,.727,.027,.037,.075,.049)
            oval(elbow,skin,x*.908,.73,.063,.02,.046,.022,8)
            for j in range(4):
                oval(elbow,skin,x,.673+.005*j,-.001+.02*j,.024,.026,.012,6)
    if staff:
        loft('Hips',wool,hem,16)
    else:
        # Store one optional silhouette at the tail of the same skinned mesh.
        f.doc['nodes'][0]['extras'] = {'bareHeadCount':len(f.indices),
            'uniformPalette':[color(c) for c in [skin,shade,hair,braid]]}
        f.indices.extend(cap)
    if figure:
        figure.finish_tailoring()
    f.export(staff)


if __name__ == '__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    tailor(False)
    tailor(True)
