"""Build the optional Prefect, pass rack and latched oak door leaf."""

from math import cos, pi, sin
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
from architectural_finishes import passage_box
from build_first_court_joints import finish
from build_vaulted_bays import Mesh, OUTPUT


def build():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    materials = {name: finish(color, name) for name, color in {
        'navy wool': '293543', 'charcoal cloth': '383238', 'black leather': '292324',
        'ivory linen': 'dfd4b3', 'burgundy braid': '6e3037', 'skin': 'c79774',
        'brass': 'b19352', 'dark oak': '593b2b', 'worn oak': '77543a'
    }.items()}

    def asset(name, author):
        root = bpy.data.objects.new(name, None)
        bpy.context.collection.objects.link(root)
        meshes = {key: Mesh() for key in materials}

        def box(key, x0, y0, z0, x1, y1, z1):
            passage_box(meshes[key], (x0, y0, z0), (x1, y1, z1), 1)

        def oval(key, x, z, profile, sides=12):
            for (y, rx, rz), (top, tx, tz) in zip(profile, profile[1:]):
                for side in range(sides):
                    a, b = (2 * pi * i / sides for i in (side, side + 1))
                    meshes[key].quad([
                        (x + u * cos(angle), -z + v * sin(angle), h)
                        for angle, h, u, v in ((b, y, rx, rz), (a, y, rx, rz),
                                               (a, top, tx, tz), (b, top, tx, tz))
                    ], [(0, 0), (1, 0), (1, 1), (0, 1)])

        author(box, oval)
        for key, mesh in meshes.items():
            if mesh.vertices:
                label = f'{name} {key}'
                mesh.make_object(label, materials[key], use_uv=False)
                bpy.data.objects[label].parent = root

    def prefect(box, oval):
        for x in (-.10, .10):
            oval('black leather', x, .055, [(0, 0, 0), (.01, .071, .143), (.09, .071, .141), (.13, .059, .09), (.13, 0, 0)])
            oval('charcoal cloth', x, 0, [(.07, .055, .052), (.42, .065, .065), (.84, .09, .083), (.98, .09, .09)])
        oval('navy wool', 0, 0, [(.77, .17, .121), (1.06, .155, .112), (1.37, .232, .119),
                                (1.455, .185, .105), (1.48, .082, .068), (1.48, 0, 0)])
        for x in (-.196, .196):
            oval('navy wool', x, .015, [(.94, .046, .048), (1.13, .055, .059), (1.405, .059, .068), (1.43, 0, 0)])
            oval('skin', x, .025, [(.87, 0, 0), (.891, .033, .035), (.979, .039, .038)])
        oval('skin', 0, 0, [(1.43, .055, .057), (1.49, .052, .06), (1.53, .078, .079),
                           (1.62, .099, .092), (1.71, .09, .09), (1.76, 0, 0)])
        oval('charcoal cloth', 0, -.012, [(1.654, .104, .099), (1.714, .108, .104), (1.759, .095, .093),
                                        (1.787, .069, .074), (1.798, 0, 0)])
        box('ivory linen', -.048, 1.25, .102, .048, 1.46, .131)
        box('burgundy braid', -.016, 1.25, .131, .016, 1.442, .139)
        box('burgundy braid', .079, 1.273, .11, .145, 1.327, .132)
        box('brass', .101, 1.286, .131, .125, 1.313, .139)
        box('dark oak', -.23, .91, .066, -.115, 1.14, .102)
        box('ivory linen', -.218, .936, .102, -.124, 1.13, .107)
        box('brass', -.194, 1.112, .107, -.149, 1.136, .117)

    def rack(box, oval):
        box('dark oak', -.151, -.124, -.019, .151, .124, .017)
        box('worn oak', -.137, -.124, .017, .137, -.084, .074)
        box('brass', -.036, .059, .019, .036, .092, .046)

    def slip(box, oval):
        box('ivory linen', -.108, -.083, .023, .108, .068, .03)
        box('burgundy braid', -.088, .013, .03, .087, .034, .032)

    def gate(box, oval):
        width, height, depth = 1.72, 2.44, .12
        box('dark oak', -width / 2, .009, -depth / 2, width / 2, height, depth / 2)
        for side in (-1, 1):
            near, far = sorted((side * .060, side * .069))
            for x in (-.81, -.38, .39, .76):
                box('worn oak', x, .01, near, x + .039, height, far)
            for y in (.16, 1.00, 2.26):
                box('worn oak', -.807, y, near, .817, y + .06, far)
            near, far = sorted((side * .069, side * .091))
            box('black leather', .62, 1.01, near, .75, 1.23, far)
            near, far = sorted((side * .091, side * .145))
            box('brass', .536, 1.102, near, .743, 1.148, far)

    asset('Prefect', prefect)
    asset('PassRack', rack)
    asset('PassSlip', slip)
    asset('NorthLinkGate', gate)
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT / 'prefect_trial.glb'), export_format='GLB')


if __name__ == '__main__':
    build()
