"""Original teaching uniforms, derived from the project's articulated morning cast.

Run python3 -B scripts/build_tutors.py from the repository root.
"""
from build_cast import tailor
from build_morning_cast import Scholar

# Hair, fit, jaw, skin, shadow, hair pigments, coat, facing and tie.
STAFF = {
    'euclid': ('staff', 1.06, 1.14, 'c2835d', '824333', '33251e', '6c5443', '273948', '515464', 'c9a347'),
    'cicero': ('curls', .94, .99, '905236', '5f332a', '29191b', '483332', '682d39', '391b24', 'e2b647'),
    'quill': ('bob', .95, .93, 'e5b384', 'ad6449', '7a4832', 'aa6448', '214741', '306056', 'd4b797'),
    'mercator': ('wave', 1.04, 1.11, 'd59a6b', '9b5840', 'b6ada1', 'd6cdbd', '675437', '533927', '37535b'),
    'engineer': ('part', 1.14, 1.17, 'a86448', '613c33', '32211a', '614a39', '334849', '243032', 'aa6d2b'),
    'registrar': ('bob', 1.04, .91, 'c68763', '874630', '574138', '9c8e81', '452438', '6a3953', 'ccaa56'),
    'chemist': ('curls', .97, .93, '995332', '704239', '262225', '3c3231', 'b9c5bf', '879c9b', '354a68'),
    'kelvin': ('staff', 1.16, 1.13, 'dbab85', 'a36850', 'a19385', 'd7cab3', '6f5134', '826745', '762430')
}


class Tutor(Scholar):
    def __init__(self, name, profile):
        super().__init__(name, (profile[0], 'free', *profile[1:]))
        self.doc['asset']['generator'] = 'LateForClass / scripts/build_tutors.py'
        self.palette.update(dict(zip(['504337', '675748', 'ba9251', 'd5a180', '995b43'],
                                     [self.coat, self.lapel, self.tie, self.skin, self.shade])))

    def finish_tailoring(self):
        super().finish_tailoring()
        if self.name == 'cicero':
            self.box('Head', '181724', 0, 1.719, 0, .35, .026, .35)
            self.box('Head', 'b9a161', .165, 1.636, 0, .013, .172, .013)
        if self.name in ('quill', 'registrar'):
            self.oval('Head', self.dark, 0, 1.598, -.15, .092, .09, .092, 16)
            self.oval('Chest', 'e6ca8e', 0, 1.314, .139, .038, .038, .01)
        if self.name == 'engineer':
            self.box('Spine', '926240', 0, 1.006, .145, .258, .33, .034)
            self.box('Spine', '624527', 0, 1.03, .171, .195, .116, .021)
        if self.name == 'kelvin':
            self.loft('Head', self.light, [(1.368, .029, .045, 0, .086),
                (1.416, .071, .073, 0, .075), (1.457, .094, .077, 0, .049),
                (1.49, .089, .06, 0, .025)], 18)
            for s in [-1, 1]:
                self.oval('Chest', self.tie, s * .037, 1.333, .137, .043, .027, .018)
        if self.name in ('euclid', 'registrar'):
            self.loft('Hips', self.coat, [(.323, .282, .219, 0, -.041),
                (.71, .242, .205, 0, -.008), (.92, .193, .133, 0, 0)], 20)


if __name__ == '__main__':
    for name, profile in STAFF.items():
        tailor(True, Tutor(name, profile))
