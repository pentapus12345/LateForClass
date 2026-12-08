"""Build the streamed Bell Chamber fittings in tower world coordinates."""

from math import cos, pi, sin
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.dont_write_bytecode = True
from architectural_finishes import passage_box
from build_first_court_joints import finish
from build_vaulted_bays import Mesh, OUTPUT


def turned(mesh, x, z, profile, sides=32):
    """Join successive rings, including the inside of the bell mouth."""
    for (height, radius), (next_height, next_radius) in zip(profile, profile[1:]):
        for side in range(sides):
            a, b = (2 * pi * i / sides for i in (side, side + 1))
            mesh.quad([
                (x + r * cos(angle), -z + r * sin(angle), y)
                for angle, y, r in [(b, height, radius), (a, height, radius),
                                    (a, next_height, next_radius), (b, next_height, next_radius)]
            ], [(0, 0), (1, 0), (1, 1), (0, 1)])


def build():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    materials = {
        'oak': ('523828', 'Dark oak fittings'),
        'edge': ('715137', 'Worn oak edges'),
        'bronze': ('766044', 'Aged cast bronze'),
        'brass': ('b18a4f', 'Bell moulding and fittings'),
        'rope': ('9a8461', 'Worn bell rope'),
        'slate': ('354039', 'Teaching slate'),
        'chalk': ('e3d8ae', 'Chalk resonance diagram')
    }
    meshes = {key: Mesh() for key in materials}

    def box(key, x0, y0, z0, x1, y1, z1):
        passage_box(meshes[key], (x0, y0, z0), (x1, y1, z1), 1)

    for y in (1.70, 4.46, 7.22, 9.98):
        box('oak', 19.27, y + .57, 27.77, 19.56, y + .67, 27.87)

    # The bell hangs above head height between the chamber’s bearing walls.
    x, z = 18.915, 29.13
    box('oak', 18.48, 13.91, 28.89, 19.56, 14.20, 29.13)
    box('edge', 18.67, 13.80, 28.96, 19.16, 13.96, 29.27)
    turned(meshes['bronze'], x, z, [(13.85, .06), (13.79, .27), (13.69, .36),
           (13.42, .40), (13.20, .465), (13.10, .51), (13.06, .51),
           (13.07, .45), (13.19, .43), (13.42, .34), (13.72, .25), (13.77, .03)])
    turned(meshes['brass'], x, z, [(13.13, .490), (13.11, .51), (13.095, .515), (13.085, .51)])
    turned(meshes['oak'], x, z, [(13.68, .026), (13.15, .028),
           (13.09, .073), (13.01, .056), (12.975, 0)], sides=12)
    turned(meshes['rope'], 19.39, 29.13, [(13.97, .023), (11.33, .023), (11.30, .010)], sides=8)

    # Lectern and student bench are fitted against the masonry, off the route.
    box('oak', 19.225, 11.04, 28.435, 19.54, 11.98, 28.765)
    box('edge', 19.20, 11.98, 28.395, 19.56, 12.05, 28.805)
    for x in (18.59, 19.35):
        box('oak', x, 11.04, 30.11, x + .09, 11.42, 30.35)
    box('edge', 18.50, 11.42, 30.10, 19.46, 11.49, 30.36)
    box('oak', 18.480, 12.16, 28.70, 18.555, 13.12, 29.85)
    box('slate', 18.555, 12.22, 28.76, 18.571, 13.06, 29.79)

    # Irregular concentric chalk traces on the slate show the bell's modes.
    for radius in (.09, .19, .31):
        for index in range(24):
            a, b = (pi * i / 12 for i in (index, index + 1))
            meshes['chalk'].quad([
                (18.572, -(29.275 + r * cos(angle)), 12.64 + r * sin(angle))
                for angle, r in ((b, radius), (a, radius), (a, radius + .007), (b, radius + .007))
            ], [(0, 0), (1, 0), (1, 1), (0, 1)])

    root = bpy.data.objects.new('BellChamberFittings', None)
    bpy.context.collection.objects.link(root)
    for key, mesh in meshes.items():
        color, name = materials[key]
        mesh.make_object(name, finish(color, name), use_uv=False)
        bpy.data.objects[name].parent = root
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT / 'bell_chamber.glb'), export_format='GLB')


if __name__ == '__main__':
    build()
