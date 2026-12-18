"""Original Form IV portraits, tailoring and shared locomotion for First Court.

Run python3 -B scripts/build_morning_cast.py from the repository root.
Each profile is (hair shape, grip, jacket width, chin width, complexion,
underpaint, hair, hair light, blazer, piping, tie).
"""
from math import atan2, acos, cos, sin, sqrt, pi, tau
from build_cast import Figure, tailor, OUT

PROFILES = {
    'rowan': ('wave', 'stack', .96, .91, 'dfa47d', 'ab624b', '994724', 'be7040', '273e5d', '485b7b', '43796c'),
    'finch': ('cap', 'free', 1.04, 1.02, '90604a', '623831', '261c23', '433035', '283858', '405479', 'ae503f'),
    'ellis': ('bob', 'folio', .90, .94, 'e0b698', 'a36451', '3b2826', '593932', '233952', '435369', 'a74a38'),
    'perry': ('curls', 'bag', 1.08, 1.08, 'a2684f', '794433', '352627', '523938', '304157', '4c5b73', 'be853f'),
    'marsh': ('part', 'free', .97, .95, 'c48a65', '924c3b', '614830', '85603c', '263a56', '425471', 'a54b39'),
    'warden': ('staff', 'free', 1.01, 1.09, 'd6a181', '985a4b', '73645b', '998676', '534433', '71614c', 'a88748')
}


def rotation(x=0, y=0, z=0):
    # Rz Ry Rx. The ankle also needs the inverse order for the roll correction.
    a,b,c = sin(x/2),sin(y/2),sin(z/2)
    u,v,w = cos(x/2),cos(y/2),cos(z/2)
    return [a*v*w-u*b*c,u*b*w+a*v*c,u*v*c-a*b*w,u*v*w+a*b*c]


class Scholar(Figure):
    def __init__(self, name, profile):
        super().__init__()
        self.name = name
        self.doc['asset']['generator'] = 'LateForClass / scripts/build_morning_cast.py'
        (self.hair, self.grip, self.fit, self.chin, self.skin, self.shade,
         self.dark, self.light, self.coat, self.lapel, self.tie) = profile
        self.palette = dict(zip(['b67954','894930','273f5c','385475','a84a3d'],
                                [self.skin,self.shade,self.coat,self.lapel,self.tie]))

    def vertex(self, point, fabric, bone):
        x,y,z = point
        if isinstance(bone, str) and bone.startswith('Shin') and y < .2:
            # The rest pose includes the leg extension, but shoes are defined
            # from ground level. Let the trouser cuff fall over the boot.
            y -= .073 if y < .13 else .047
        if bone != 'Head':
            w = self.fit
            if y > .75 and abs(x) < .21:
                # Ease the wool into a sloping shoulder. The shared shoulder
                # bones keep their pivots even with a looser coat.
                y -= max(0, y-1.28)*max(0, abs(x)-.11)*1.35
            if abs(x) > .15 and y > .6 and self.grip == 'folio' and x > 0:
                x += .029
            x *= w
        super().vertex((x,y,z), self.palette.get(fabric,fabric), bone)

    def portrait(self):
        skin, shade, hair, light = self.skin, self.shade, self.dark, self.light
        ink = '292128'
        def egg(c,x,y,z,a,b,d,n=10):
            self.oval('Head',c,x,y,z,a,b,d,n)
        def line(c,x,y,z,w,h,d):
            self.box('Head',c,x,y,z,w,h,d)
        # Chin, jaw, cheek, eye socket and forehead. Profile and three-quarter
        # views should read even when the eyes occupy only two pixels.
        self.loft('Head',skin,[(1.418,.028,.029,0,.047),(1.434,.052*self.chin,.066,0,.033),
            (1.461,.073*self.chin,.083,0,.025),(1.493,.092,.101,0,.014),
            (1.512,.098,.107,0,.01),(1.535,.099,.102,0,.008),(1.558,.099,.109,0,.008),
            (1.595,.098,.107,0,.005),(1.642,.081,.091,0,0),(1.672,.044,.056,0,-.006)],24,.88)
        self.loft('Head',skin,[(1.486,.012,.011,0,.115),(1.495,.018,.018,0,.121),
            (1.505,.012,.019,0,.12),(1.532,.009,.013,0,.11),(1.552,.011,.007,0,.109)],12)
        egg(shade,0,1.461,.108,.024,.003,.0028)
        egg(skin,0,1.454,.105,.018,.005,.004)
        for s in (-1,1):
            egg(skin,s*.097,1.508,0,.016,.033,.022)
            egg(shade,s*.109,1.51,.006,.004,.019,.012)
            egg(skin,s*.108,1.502,.016,.006,.013,.008)
            x=s*.039
            egg(shade,x,1.528,.101,.026,.013,.007)
            egg('eadbc4',x,1.527,.103,.021,.0082,.0075,14)
            egg('49514d',x,1.528,.11,.0078,.008,.0029)
            egg(ink,x,1.529,.112,.0048,.0059,.0022)
            egg('fff4df',x-.0025,1.531,.114,.0019,.0019,.0016,6)
            egg(ink,x,1.535,.104,.023,.0024,.007)
            egg(skin,x,1.518,.105,.02,.0046,.005)
            egg(hair,x-.004*s,1.549,.109,.024,.004,.005)
            egg(hair,x+.018*s,1.548,.098,.014,.0037,.008)
            egg(shade,s*.009,1.49,.128,.004,.002,.004,6)
            egg(shade,s*.021,1.462,.105,.004,.003,.002,6)
            egg(hair,s*.089,1.568,-.017,.017,.056,.076)
        egg(hair,0,1.605,-.029,.111,.094,.113,18)
        egg(hair,0,1.541,-.079,.092,.079,.058,16)
        if self.hair == 'bob':
            self.loft('Head',hair,[(1.421,.13,.107,0,-.064),(1.47,.125,.1,0,-.064),
                (1.574,.112,.11,0,-.046),(1.656,.094,.092,0,-.03)],20)
            for s in [-1,1]:
                egg(hair,s*.101,1.507,.021,.021,.095,.049)
                egg(light,s*.105,1.538,.059,.008,.064,.012)
            egg(hair,-.009,1.619,.07,.108,.059,.06,18)
        elif self.hair in ('cap','curls'):
            for ring in range(3):
                for i in range(12):
                    a=(i+.32*ring)*tau/12
                    d=.091-ring*.028
                    egg(hair if (i+ring)%4 else light,d*sin(a),1.596+.04*ring+.013*cos(3*a),
                        d*cos(a)-.012,.036,.039,.038,8)
            if self.hair=='cap':
                egg(self.coat,0,1.664,-.011,.137,.069,.146,18)
                self.loft('Head',self.tie,[(1.624,.129,.139,0,-.005),(1.64,.135,.143,0,-.005)],20)
                egg(self.coat,0,1.619,.102,.112,.013,.087,18)
                egg('ddbd71',0,1.657,.132,.017,.022,.006)
        else:
            direction = -1 if self.hair=='part' else 1
            for i in range(9):
                x=(i-4)*.021*direction
                y=1.613+.031*sin(i*.59)
                egg(hair if i%3 else light,x,y,.075-4*x*x,.038,.054,.049,16)
            if self.hair=='wave':
                egg(light,-.033,1.657,.049,.072,.049,.068,16)
                egg(hair,.06,1.605,.081,.038,.044,.034)
                egg(light,.071,1.591,.079,.021,.037,.023)
        if self.hair=='staff':
            for s in [-1,1]:
                egg(light,s*.098,1.56,-.016,.012,.05,.071)
                egg(hair,s*.02,1.476,.113,.026,.011,.01)
                line(ink,s*.073,1.534,.067,.006,.007,.113)
                for k in range(18):
                    a,b=k*tau/18,(k+1)*tau/18
                    self.patch('Head',ink,*[(s*.039+sin(t)*r,1.53+.8*cos(t)*r,.126)
                        for t,r in [(a,.03),(b,.03),(b,.034),(a,.034)]])
            line(ink,0,1.532,.128,.021,.005,.005)

    def finish_tailoring(self):
        # Turned-down collar leaves meet at the knot. Closed sections give
        # the collar a thickness and keep the neck from poking through it.
        for side in [-1,1]:
            self.loft('Chest','e7dcc1',[(1.316,.005,.006,side*.044,.136),
                (1.359,.032,.013,side*.043,.115),(1.391,.033,.014,side*.045,.087)],10,.68)
        self.loft('Chest',self.tie,[(1.327,.013,.016,0,.132),(1.36,.025,.013,0,.13)],10,.55)
        if self.grip=='folio':
            # One bound volume held vertically against the inside of the forearm.
            for x in [.151,.209]:
                self.box('ElbowL','70312d',x,.85,.069,.009,.3,.207)
            self.box('ElbowL','dcc792',.18,.85,.069,.05,.286,.194)
            self.box('ElbowL','69342a',.18,.85,.168,.065,.297,.016)
            self.oval('ElbowL',self.skin,.214,.718,.091,.027,.03,.036)
        if self.grip=='bag':
            self.box('Chest','582f20',0,1.08,-.177,.343,.32,.142)
            self.box('Chest','9d5730',0,1.175,-.248,.36,.134,.025)
            for s in [-1,1]:
                self.box('Chest','4d2e24',s*.126,1.13,-.262,.031,.211,.018)
                self.box('Chest','d0a44f',s*.126,1.118,-.274,.044,.036,.009)
                self.box('Chest','6d3c26',s*.135,1.332,-.029,.034,.039,.309)
                self.box('Chest','6d3c26',s*.135,1.217,.111,.034,.25,.019)
        if self.hair=='staff':
            for s in [-1,1]:
                for i in range(3):
                    self.box('Elbow'+('L' if s==1 else 'R'),self.tie,.231*s,.82+i*.018,.012,.114,.006,.119)
                self.patch('Chest',self.lapel,(.036*s,1.385,.097),(.163*s,1.326,.099),
                           (.127*s,1.29,.136),(0,1.113,.139))
        self.doc['nodes'][0]['extras'] = {'grip':self.grip,'style':self.hair}

    def animate(self,staff,walk):
        length=1.18 if staff else 1.04
        frames=48
        tracks={}
        def rot(joint,q):
            tracks.setdefault((joint,'rotation'),[]).append(q)
        for i in range(frames+1):
            phase=i/frames
            sway=sin(phase*tau)
            twist=cos(phase*tau)
            hip=.021*sway if walk else .012*sway
            height=(.841 if staff else .849)+.036*sway*sway if walk else .892+.004*sway
            tracks.setdefault(('Hips','translation'),[]).append([hip,height,0])
            lean={'bag':.11,'stack':.046,'folio':.067,'free':.033}[self.grip]
            rot('Spine',rotation(lean+.014*sway,z=-hip*.9))
            rot('Chest',rotation(y=.114*twist if walk else .05*sway,z=-hip*.45))
            rot('Neck',rotation(-lean+.021*twist if walk else .081+.095*(1-twist)))
            rot('Head',rotation(y=-.073*twist if walk else .32*sway))
            for side,sign in [('L',1),('R',-1)]:
                u=(phase+(0 if sign==1 else .5))%1
                t=max(0, u*2-1)
                z=length*(.25-u+(3-2*t)*t*t) if walk else .023*sign
                up=.124*sin(pi*t)**2 if walk else 0
                down=height-.081-up
                # Roll the thigh to keep the planted ankle fixed laterally
                # as the pelvis shifts over it. Undo roll at the boot.
                roll=atan2(-hip,down)
                vertical=sqrt(down**2+hip**2)
                bend=acos(min(1,sqrt(vertical**2+z*z)/.82))
                thigh=-atan2(z,vertical)-bend
                rot('Thigh'+side,rotation(thigh,z=roll))
                rot('Shin'+side,rotation(2*bend))
                toe=.39*sin(tau*t)*sin(pi*t)
                x,y,k,w=rotation(-thigh-2*bend+toe,z=-roll)
                rot('Boot'+side,[x,-y,k,w])
                fixed=sign==1 and self.grip in ('stack','folio')
                rot('Arm'+side,rotation(0 if fixed else sign*.37*twist if walk else .065*sway,
                                       z=0 if fixed else .053*sign))
                rot('Elbow'+side,rotation(0 if fixed else -.19-.091*sway))
        self.write_tracks(tracks,frames,walk)


if __name__ == '__main__':
    OUT.mkdir(parents=True,exist_ok=True)
    for name,profile in PROFILES.items():
        tailor(name=='warden',Scholar(name,profile))
