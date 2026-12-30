"""Model the two shop windows on the surveyed Bel Building corner (metres).

Run with Blender 4.3.2 in background mode. Geometry is grouped by role so the
game can change the lighting when the shop closes, without exporting any
of the surrounding map or a second set of collision surfaces.
"""

import json
import math
from math import sin, cos, pi, atan2, hypot, sqrt
from pathlib import Path
import random
import sys
from collections import defaultdict

import bpy
import bmesh
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
args = sys.argv[sys.argv.index('--') + 1 :] if '--' in sys.argv else []
OUT = Path(args[0]) if args else ROOT / 'workbench/owndays/output'
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
rng = random.Random(61)
origin = (48.33, -61.65)
city = json.loads((ROOT / 'public/city.json').read_text())
lot = next(b for b in city['buildings'] if b['id'].startswith('bldg_cfb5cd6d-'))
corners = [(x - origin[0], origin[1] - z) for x, z in lot['p']]


# Blender (x, y, z) becomes Three.js (x, z, -y). u follows the window
# from left to right, d is positive INTO the shop, h measures from the sill.
class Bay:
    def __init__(self, xy, angle):
        self.x, self.y = xy
        self.angle = angle
        self.c, self.s = cos(angle), sin(angle)

    def __call__(self, u, d, h):
        return (self.x + u * self.c - d * self.s, self.y + d * self.c + u * self.s, h)

    def at(self, u, d, turn=0):
        return Bay(self(u, d, 0)[:2], self.angle + turn)


def span(a, b):
    x, y = b[0] - a[0], b[1] - a[1]
    return Bay(a, atan2(y, x)), hypot(x, y)


datum = Bay((0, 0), 0)
station, ws = span(corners[3], corners[4])
corner, wc = span(corners[4], corners[5])
park, wp = span(corners[5], corners[0])
# The pavement on this side is about 20 mm above the Bel Building datum.
floor = 0.034
# The surveyed 38.41 m maximum includes a penthouse. The six upper storeys
# kept by Three.js start at the first division of the 31.89 m street wall.
height = 7.34 + (31.89 - 7.34) / 7
# A single material per exported batch. RGB is stored on vertices, not in a
# photograph. The lighting rig is used only in the editable .blend file.
parts = defaultdict(list)


def add(role, tint, verts, faces, bevel=0):
    parts[role, bevel].append((verts, faces, tint))


faces6 = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def box(f, role, tint, u, d, h, w, depth, rise, b=0, pitch=0):
    # Sloped trays rotate around the transverse (u) axis.
    a, z = cos(pitch), sin(pitch)
    coords = []
    for k in [-rise / 2, rise / 2]:
        for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
            v = j * depth / 2
            coords.append(f(u + i * w / 2, d + v * a - k * z, h + k * a + v * z))
    add(role, tint, coords, faces6, b)


def pane(f, role, tint, u, d, h, w, rise):
    add(
        role,
        tint,
        [f(u + i * w / 2, d, h + j * rise / 2) for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]],
        [(0, 1, 2, 3)],
    )


def rod(f, role, tint, start, end, r=0.012, n=8):
    a, b = Vector(f(*start)), Vector(f(*end))
    axis = (b - a).normalized()
    i = axis.orthogonal().normalized() * r
    j = axis.cross(i)
    rings = [i * cos(k * 2 * pi / n) + j * sin(k * 2 * pi / n) for k in range(n)]
    vertices = [tuple(p + v) for p in (a, b) for v in rings]
    faces = [(k, (k + 1) % n, (k + 1) % n + n, k + n) for k in range(n)]
    add(role, tint, vertices, faces + [tuple(reversed(range(n))), tuple(range(n, 2 * n))])


def ribbon(f, role, tint, points, d, width, depth=0.034, closed=False):
    # Continuous extruded strokes. Rounded joins on the letters, rims and icon.
    vertices, faces = [], []
    n = len(points)
    p = [Vector(a) for a in points]
    for k, pt in enumerate(p):
        left = (pt - p[k - 1]).normalized() if k or closed else (p[1] - p[0]).normalized()
        right = (p[(k + 1) % n] - pt).normalized() if k + 1 < n or closed else left
        a = (left + right).normalized()
        offset = Vector((-a.y, a.x)) * (0.5 * width / max(0.42, left.dot(a)))
        for side, back in [(-1, 0), (1, 0), (1, 1), (-1, 1)]:
            x, y = pt + side * offset
            vertices.append(f(x, d + depth * back, y))
        if k or closed:
            for j in (0, 3) if role in prototypes else range(4):
                l, m = ((k - 1) % n) * 4, k * 4
                faces.append((l + j, m + j, m + (j + 1) % 4, l + (j + 1) % 4))
    if not closed and role not in prototypes:
        faces.extend([(0, 1, 2, 3), tuple(reversed(range(4 * n - 4, 4 * n)))])
    add(role, tint, vertices, faces)


def oval(x, z, w, h, n=24, power=1, lean=0):
    def curve(v):
        return math.copysign(abs(v) ** power, v)

    return [
        (
            x + 0.5 * w * curve(cos(k * 2 * pi / n)) + lean * sin(k * 2 * pi / n),
            z + 0.5 * h * curve(sin(k * 2 * pi / n)),
        )
        for k in range(n)
    ]


def slab(role, tint, h):
    add(role, tint, [(x, y, h) for x, y in corners], [tuple(range(len(corners)))])


def emit():
    # Bevel the meshes in Blender before constructing the exported vertex layer.
    # Keep front and back of fine trim crisp without adding an extra draw call.
    roles = defaultdict(list)
    for (role, bevel), items in parts.items():
        vertices, faces, colours = [], [], []
        for v, faces1, colour in items:
            n = len(vertices)
            vertices.extend(v)
            faces.extend([tuple(k + n for k in row) for row in faces1])
            colours.extend([colour] * len(v))
        geom = bpy.data.meshes.new(role)
        geom.from_pydata(vertices, [], faces)
        geom.update()
        layer = geom.color_attributes.new(name='Colour', type='BYTE_COLOR', domain='POINT')
        for i, rgb in enumerate(colours):
            layer.data[i].color_srgb = (
                (rgb >> 16) / 255.0,
                ((rgb >> 8) & 255) / 255.0,
                (rgb & 255) / 255.0,
                1,
            )
        if bevel:
            bm = bmesh.new()
            bm.from_mesh(geom)
            bmesh.ops.bevel(
                bm, geom=list(bm.edges), offset=bevel, segments=2, affect='EDGES', clamp_overlap=True
            )
            bm.to_mesh(geom)
            bm.free()
        roles[role].append(geom)
    for role, meshes in roles.items():
        bm = bmesh.new()
        for m in meshes:
            bm.from_mesh(m)
        bm.normal_update()
        # The strokes have both caps, orient them consistently after extrusion.
        if role not in ('Glazing', 'Floor', 'Mirror'):
            bmesh.ops.recalc_face_normals(
                bm, faces=[face for face in bm.faces if all(e.is_manifold for e in face.edges)]
            )
        geo = bpy.data.meshes.new(role + 'Mesh')
        bm.to_mesh(geo)
        bm.free()
        for m in meshes:
            bpy.data.meshes.remove(m)
        geo.update()
        obj = bpy.data.objects.new(role, geo)
        scene.collection.objects.link(obj)
        geo.materials.append(material(role))
        geo.color_attributes.active_color_index = 0
        geo.color_attributes.render_color_index = 0
        if role in prototypes:
            obj.name = role
            prototype_objects[role] = obj


def material(role):
    mat = bpy.data.materials.new(role)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    color = nodes.new('ShaderNodeVertexColor')
    color.layer_name = 'Colour'
    color.location = (-420, 270)
    links.new(color.outputs['Color'], shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value = 0.49
    if role in ['Metal', 'RimGold', 'Mirror', 'Steel']:
        shader.inputs['Metallic'].default_value = 0.72
        shader.inputs['Roughness'].default_value = 0.25
    if role in ('Glazing', 'Lens'):
        shader.inputs['Transmission Weight'].default_value = 0.14
        shader.inputs['Alpha'].default_value = 0.13
        shader.inputs['Roughness'].default_value = 0.09
        mat.surface_render_method = 'BLENDED'
    if role in ['Sign', 'LED', 'Lamp', 'Diffuser', 'Warm']:
        links.new(color.outputs['Color'], shader.inputs['Emission Color'])
        shader.inputs['Emission Strength'].default_value = {
            'Sign': 1.9,
            'Lamp': 4.8,
            'LED': 2.4,
            'Warm': 0.6,
            'Diffuser': 0.45,
        }[role]
    return mat


# Composition in real local units. The opening is on the long (park) side.
graphite = 0x202128
trim = 0x44434A
steel = 0xB5AFA4
bronze = 0x856A50
soot = 0x121417
alabaster = 0xF7EEE1
ivory = 0xFFF6E7
light = 0xFFEDD5
wood = 0xD5B58E
prototypes, prototype_objects, placements = set(), {}, []


def name(f, u, d, h, size, role, tint, width=0.077, depth=0.038):
    # Lettered fronts, with a real return on every stroke. No font dependency.
    paths = [
        [(oval(0, 0, 0.74, 1, 24, 0.89), True)],
        [([(-0.49, 0.5), (-0.264, -0.50), (0, 0.29), (0.26, -0.50), (0.49, 0.5)], False)],
        [([(-0.328, -0.50), (-0.328, 0.49), (0.328, -0.49), (0.328, 0.50)], False)],
        [
            (
                [(-0.326, -0.5), (-0.326, 0.5), (-0.085, 0.5)]
                + [(-0.08 + 0.45 * sin(i * pi / 16), 0.5 * cos(i * pi / 16)) for i in range(1, 17)],
                True,
            )
        ],
        [([(-0.375, -0.5), (0, 0.5), (0.375, -0.5)], False), ([(-0.25, -0.176), (0.25, -0.176)], False)],
        [([(-0.36, 0.5), (0, -0.065), (0.36, 0.5)], False), ([(0, -0.053), (0, -0.50)], False)],
        [
            (
                [
                    (0.29, 0.38),
                    (0.21, 0.46),
                    (0.11, 0.50),
                    (-0.08, 0.5),
                    (-0.21, 0.46),
                    (-0.29, 0.38),
                    (-0.31, 0.28),
                    (-0.29, 0.19),
                    (-0.23, 0.12),
                    (-0.13, 0.068),
                    (0.16, -0.016),
                    (0.264, -0.085),
                    (0.312, -0.177),
                    (0.31, -0.288),
                    (0.269, -0.382),
                    (0.159, -0.469),
                    (0.04, -0.50),
                    (-0.12, -0.493),
                    (-0.238, -0.445),
                    (-0.32, -0.36),
                ],
                False,
            )
        ],
    ]
    for i, strokes in enumerate(paths):
        for path, loop in strokes:
            points = [(u + size * (x + (i - 3) * 1.306), h + z * size) for x, z in path]
            ribbon(f, role, tint, points, d, size * width, depth, loop)


def icon(f, u, z):
    for i in (-1, 1):
        ring = oval(u + i * 0.219, z + i * 0.036, 0.358, 0.289, 24, 0.77)
        ribbon(f, 'Sign', ivory, ring, -0.152, 0.026, 0.038, True)
        ribbon(
            f,
            'Sign',
            ivory,
            [(u + i * 0.367, z + i * 0.04 + 0.088), (u + i * 0.461, z + i * 0.043 + 0.147)],
            -0.152,
            0.026,
        )
    ribbon(
        f,
        'Sign',
        ivory,
        [(u - 0.051, z + 0.002), (u - 0.023, z + 0.046), (u + 0.016, z + 0.056), (u + 0.063, z + 0.041)],
        -0.152,
        0.024,
    )


def facade(f, L, side):
    is_short, diagonal = side == 'station', side == 'chamfer'
    start, end = (0.23, 0.128) if is_short else (0.13, 0.29)
    if diagonal:
        start = end = 0.08
    mid = L * 0.5
    # Deep, nearly black joint lines in the fascia.
    box(f, 'Facade', soot, mid, 0.023, 3.876, L + 0.016, 0.126, 2.754)
    n = 3 if diagonal else 4 if is_short else 6
    for k in range(n):
        box(
            f,
            'Facade',
            [0x28292E, 0x27282D, 0x292A30][k % 3],
            (k + 0.5) * L / n,
            -0.045,
            3.89,
            L / n - 0.007,
            0.046,
            2.69,
            0.004,
        )
    for y, depth, rise, tint in [
        (2.505, 0.18, 0.085, soot),
        (5.22, 0.19, 0.071, trim),
        (5.275, 0.17, 0.042, 0x9B9691),
        (6.913, 0.23, 0.097, 0x45474E),
    ]:
        box(f, 'Facade', tint, mid, -0.055, y, L + 0.04, depth, rise, 0.006)
    # The second storey restaurant has warm mullions on one side and
    # largely dark glass on the other. The frosted letters belong one floor up.
    box(f, 'Upper', 0x14151C, mid, 0.07, 6.06, L + 0.03, 0.09, 1.82)
    panes = 3 if is_short else 2 if diagonal else 6
    step = L / panes
    for k in range(panes):
        x = (k + 0.5) * step
        col = [0x6F442C, 0x532C21, 0x764721][k] if is_short else 0x37353A if k % 3 else 0x302F35
        box(f, 'Upper', col, x, 0.003, 6.075, step - 0.065, 0.018, 1.545)
        if is_short or (k == 0 and not diagonal):
            for j in range(4):
                box(f, 'Upper', 0x2A1C19, x + (j - 1.5) * 0.224, -0.026, 6.061, 0.046, 0.04, 1.53)
            box(f, 'Warm', 0xE5AD66, x + 0.28, -0.051, 5.989, 0.031, 0.02, 1.36)
            if is_short:
                for j in range(3):
                    box(f, 'Warm', 0xFFCE93, x - 0.23, -0.048, 5.55 + j * 0.22, 0.294, 0.027, 0.016)
                box(f, 'Warm', 0xA9672F, x + 0.36, -0.055, 6.12, 0.086, 0.018, 1.272)
            for j in range(6):
                box(
                    f,
                    'Warm',
                    0xFFDB92,
                    x + rng.uniform(-0.44, 0.44),
                    -0.06,
                    rng.uniform(5.4, 6.76),
                    0.038,
                    0.022,
                    0.022,
                )
        box(f, 'Metal', 0xB0B0A9, k * step, -0.057, 6.05, 0.048, 0.082, 1.617)
    box(f, 'Facade', graphite, mid, 0.003, 7.165, L + 0.038, 0.166, 0.47)
    box(f, 'Facade', 0xB9B8BA, mid, 0.031, (7.258 + height) / 2, L + 0.045, 0.185, height - 7.258)
    box(f, 'Upper', 0x929298, mid, -0.082, 9.02, L + 0.017, 0.035, 2.615)
    for y, th in [(7.34, 0.15), (8.09, 0.065), (10.27, 0.083), (height - 0.04, 0.063)]:
        box(f, 'Metal', 0xD5D4D3, mid, -0.123, y, L + 0.05, 0.13, th, 0.009)
    for j in range(panes + 1):
        box(f, 'Metal', 0xD0D1CE, j * step, -0.139, 9.02, 0.062 if 0 < j < panes else 0.121, 0.118, 2.53)
    # Vertical ribs frame the three sides of this corner.
    for x in [0, L]:
        box(f, 'Facade', graphite, x, 0.01, 3.62, 0.189, 0.2, 7.31, 0.012)
        box(f, 'Facade', 0xEEEAE3, x, -0.052, (7.285 + height) / 2, 0.18, 0.32, height - 7.285, 0.008)
    if not diagonal:
        s = 0.316 if is_short else 0.47
        name(f, mid, -0.138, 3.868, s, 'Sign', 0xFFF8ED, 0.091)
        icon(f, 0.55, 2.972)
        name(f, mid, -0.117, 9.13, (L - 0.34) / 8.79, 'Upper', 0x424249, 0.069, 0.013)
        for j in range(3 if is_short else 5):
            x = 0.34 + (L - 0.68) * j / (2 if is_short else 4)
            box(f, 'Facade', 0x101114, x, -0.179, 5.166, 0.135, 0.284, 0.115, 0.016)
            box(f, 'Lamp', light, x, -0.239, 5.099, 0.100, 0.092, 0.017)
        box(f, 'Facade', 0x1C1B1D, mid, -0.022, 2.424, L + 0.02, 0.18, 0.108)
        # Separate casing, reveals and sill. The long opening has a pair
        # of offset sliding doors above an entry mat.
        for x in (start / 2, L - end / 2):
            box(f, 'Facade', graphite, x, 0.022, 1.23, start if x < L / 2 else end, 0.292, 2.52, 0.015)
        lo, hi = start, L - end
        if is_short:
            cuts = [lo, 1.27, 2.41, hi]
            entrance = -10
        else:
            cuts = [lo, 1.17, 2.37, 3.43, 4.49, 5.64, hi]
            entrance = 3.43
            box(f, 'Metal', 0xE1DFD6, entrance, 0.017, 2.316, 2.31, 0.117, 0.127, 0.009)
            box(f, 'Metal', soot, entrance, -0.059, 2.297, 0.25, 0.054, 0.08, 0.009)
            box(f, 'Floor', 0x48433D, entrance, 0.766, floor + 0.005, 1.84, 0.84, 0.01)
            for j in range(15):
                box(f, 'Floor', 0x38342F, entrance, 0.39 + j * 0.054, floor + 0.011, 1.8, 0.017, 0.003)
        # A recessed shoe runs under the fixed glass, stopping at each jamb.
        # The bronze floor track is confined to the door reveal. A wrapping
        # metal plinth here looks like a second step out on the pavement.
        posts = set()
        for a, b in zip(cuts, cuts[1:]):
            is_door = abs((a + b) / 2 - entrance) < 1.0
            depth = 0.121 if is_door else 0.037
            top, bottom = (2.252, floor + 0.017) if is_door else (2.38, floor + 0.041)
            pane(
                f,
                'Glazing',
                0xABC7D0,
                (a + b) / 2,
                depth,
                (top + bottom) / 2,
                b - a - 0.023,
                top - bottom,
            )
            for x in (a, b):
                if (x, depth) in posts:
                    continue
                posts.add((x, depth))
                foot = floor + 0.005
                box(f, 'Metal', 0xC6C6BA, x, depth, (top + foot) / 2, 0.035, 0.068, top - foot, 0.003)
                box(
                    f,
                    'Metal',
                    0xF6F3E0,
                    x - 0.012,
                    depth - 0.037,
                    (top + foot) / 2,
                    0.008,
                    0.007,
                    top - foot,
                )
            shoe(f, a, b, depth, is_door)
            if is_door:
                for t in (-1, 1):
                    box(
                        f,
                        'LED',
                        0xFFFEE8,
                        (a + b) * 0.5 + 0.049 * t,
                        depth - 0.013,
                        1.076,
                        0.043,
                        0.01,
                        0.049,
                    )
                box(
                    f,
                    'Metal',
                    0xF0ECE4,
                    (a + b) / 2,
                    depth - 0.007,
                    1.037,
                    b - a - 0.036,
                    0.007,
                    0.012,
                )
    else:
        # Short glazed returns, then a solid stepped corner pier, not a third door.
        for a, b in [(0.08, mid - 0.43), (mid + 0.43, L - 0.08)]:
            pane(f, 'Glazing', 0xA1C9D0, (a + b) / 2, 0.037, 1.24, b - a, 2.33)
            shoe(f, a, b, 0.037)
        box(f, 'Facade', soot, mid, 0.078, 1.24, 0.878, 0.409, 2.52, 0.027)
        box(f, 'Facade', 0x26262A, mid, -0.035, 3.633, 0.824, 0.159, 7.31, 0.008)
        box(f, 'Facade', 0x111118, mid, -0.136, 1.36, 0.793, 0.067, 1.929, 0.009)
        for x in [mid - 0.416, mid + 0.416]:
            box(f, 'Facade', 0x36373E, x, -0.134, 3.638, 0.048, 0.066, 7.286)
        for z in [0.525, 0.869, 1.37, 2.08]:
            box(f, 'Metal', 0x383839, mid, -0.18, z, 0.756, 0.025, 0.018)
        box(f, 'Metal', 0xB0A084, mid, -0.186, 2.05, 0.32, 0.065, 0.093)
        # O2 includes an interchangeable white panel. Typeset a neutral
        # vertical name and frame motifs instead of an unverified promotion.
        box(f, 'Facade', 0x15161C, mid, -0.151, 4.471, 0.819, 0.104, 4.81)
        box(f, 'Facade', 0xFFFAF1, mid, -0.214, 4.471, 0.677, 0.034, 4.64)

        def rotated(u, d, h):
            return f(mid + h, d, 5.265 - u)

        name(rotated, 0, -0.242, 0, 0.274, 'Facade', 0x2F3035, 0.094, 0.007)
        ribbon(f, 'Facade', 0xBD1E3D, oval(mid, 3.648, 0.37, 0.521, 32), -0.243, 0.078, 0.007, True)
        for j in range(3):
            for k in (-1, 1):
                ribbon(
                    f,
                    'Facade',
                    0x2A2A2C,
                    oval(mid + 0.134 * k, 2.449 + j * 0.243, 0.228, 0.145, 18, 0.59 + 0.2 * j),
                    -0.244,
                    0.018,
                    0.008,
                    True,
                )
            box(f, 'Facade', 0x242529, mid, -0.243, 2.485 + j * 0.243, 0.068, 0.01, 0.018)
        for x in [0.4, L - 0.4]:
            box(f, 'Metal', 0xB4B4B6, x, -0.13, (7.34 + height) / 2, 0.107, 0.112, height - 7.34)


def shoe(f, a, b, depth, door=False):
    x, width = (a + b) / 2, b - a
    # A matte return closes the gap to the paving. Only the narrow rail
    # catches light from the street.
    if door:
        # A single narrow track. Keep the tread 4 mm above the slab so the
        # two layers cannot flicker after GLB quantisation.
        box(f, 'Floor', 0xCDBDA8, x, 0.079, floor - 0.021, width, 0.158, 0.05)
        box(f, 'Metal', 0xA59D93, x, depth, floor + 0.011, width - 0.032, 0.043, 0.014)
    else:
        box(f, 'Facade', 0x474441, x, depth + 0.008, floor - 0.021, width, 0.071, 0.052)
        box(f, 'Metal', 0xAA9E8C, x, depth, floor + 0.020, width - 0.002, 0.076, 0.032, 0.002)
        box(f, 'Facade', soot, x, depth, floor + 0.039, width - 0.003, 0.025, 0.009)


for f, L, side in [(station, ws, 'station'), (corner, wc, 'chamfer'), (park, wp, 'park')]:
    facade(f, L, side)


# Each linked mesh carries its own front, temples and finish all the way out
# to the last readable size in the game. No shared brown rectangle at a distance.
def frames():
    def rim(role, col, shape, t, width, height, lift=0, shade=None, folded=False):
        prototypes.add(role)
        for k in (-1, 1):
            # Swept corners on the brow frames, flat tops on the optical
            # rectangles. Keep the hinges and bridge attached as size varies.
            cx = k * (0.008 + width / 2)
            ring = oval(cx, 0, width, height, 14 if shape > 0.8 else 12, shape)
            ring = [(u, z + lift * (k * (u - cx) / width + 0.05)) for u, z in ring]
            ribbon(datum, role, col, ring, 0, t, 0.005, True)
            if shade:
                add(role, shade, [datum(u, 0.001, z) for u, z in ring], [tuple(range(len(ring)))])
            outer = 0.008 + width
            hinge = outer + 0.003
            brow = 0.006 + lift / 2
            # A metal pin and a folded temple with a darker ear tip.
            # A real brass hinge barrel and inset pin. A printed face here
            # disappeared completely when looking along the counter from the side.
            box(datum, role, 0x9C855F, k * outer, 0.0008, brow, 0.0067, 0.0058, 0.0049)
            pane(datum, role, 0xE8CCA1, k * outer, -0.0024, brow, 0.0026, 0.0025)
            if not folded:
                # Nose supports sit behind the bridge, clear of the ticket.
                box(datum, role, 0xB6A384, k * 0.0087, 0.004, -0.0008, 0.0016, 0.009, 0.0016)
                box(datum, role, 0xE9D8B9, k * 0.0083, 0.0091, -0.003, 0.003, 0.005, 0.009, pitch=0.295)
            if folded:
                # A second pair of hinges lies behind the lenses on a felt pad.
                d = 0.014 + k * 0.003
                box(datum, role, col, k * outer, d / 2, brow, 0.005, d, 0.005)
                ribbon(
                    datum,
                    role,
                    col,
                    [(k * outer, brow), (-k * 0.026, 0.005), (-k * 0.054, -0.002)],
                    d,
                    0.004,
                    0.003,
                )
                continue
            add(
                role,
                col,
                [
                    (k * x, d, z)
                    for x, d, z in [
                        (outer - 0.003, 0, brow + 0.002),
                        (hinge, 0.003, brow + 0.002),
                        (hinge, 0.081, 0.01),
                        (hinge - 0.005, 0.121, -0.016),
                        (hinge - 0.005, 0.121, -0.021),
                        (hinge, 0.081, 0.006),
                        (hinge, 0.003, brow - 0.003),
                        (outer - 0.003, 0, brow - 0.003),
                        (hinge - 0.003, 0.081, 0.01),
                    ]
                ],
                [(0, 1, 6, 7), (1, 2, 5, 6), (2, 3, 4, 5), (0, 8, 2, 1)],
            )
            add(
                role,
                0x80756C if shade else 0xE3DCC8,
                [
                    (cx - 0.015, 0.0002, 0.004),
                    (cx - 0.009, 0.0002, 0.01),
                    (cx - 0.002, 0.0002, 0.011),
                    (cx - 0.009, 0.0002, 0.008),
                ],
                [(0, 1, 2, 3)],
            )
        ribbon(datum, role, col, [(-0.010, 0.004), (0, 0.009), (0.010, 0.004)], 0, t, 0.004)

    rim('RimGold', 0xB1874B, 1, 0.0023, 0.048, 0.044)
    rim('RimBlack', 0x18181D, 0.55, 0.004, 0.055, 0.033)
    rim('Tortoise', 0x814228, 0.74, 0.0041, 0.052, 0.041, 0.004)
    rim('Brow', 0x8B3543, 0.87, 0.0035, 0.052, 0.036, 0.011)
    rim('Titanium', 0x657988, 0.69, 0.0022, 0.051, 0.030)
    rim('Sun', 0x211D24, 0.76, 0.0046, 0.056, 0.042, 0.002, 0x34343E)
    rim('Tea', 0x9B633C, 1, 0.003, 0.049, 0.042, 0, 0x79513B)
    rim('NavyFold', 0x2C425B, 0.52, 0.0042, 0.054, 0.035, folded=True)
    rim('RoseFold', 0xBF665D, 0.96, 0.003, 0.05, 0.042, 0.004, folded=True)
    prototypes.add('Slip')
    # One angled price card sits on the same pad as the frame. The narrow
    # printed lines follow its slope instead of floating out in front of it.
    box(datum, 'Slip', 0xFAF7EF, 0, -0.018, -0.017, 0.059, 0.026, 0.003, pitch=0.36)
    for k in [-1, 1]:
        box(
            datum,
            'Slip',
            0x635549,
            -0.007,
            -0.0195 + k * 0.004,
            -0.0153 + k * 0.0015,
            0.027 + k * 0.008,
            0.0018,
            0.0007,
            pitch=0.36,
        )
    # Thin leather tray with turned edges. The sloping label is anchored
    # to a foot. A felt lining meets the hinge tips and follows the tray.
    box(datum,'Slip',0xAE9173,0,.0595,-.02215,.136,.127,.0027)
    box(datum,'Slip',0xE8DBC7,0,.0595,-.0203,.126,.124,.001)
    box(datum,'Slip',0xA79B86,0,-.015,-.023,.057,.032,.001)
    box(datum,'Slip',0xAC9782,0,-.011,-.0193,.047,.002,.0064)
    for k in [-1,1]:
        box(datum,'Slip',0xD5BA93,.065*k,.059,-.02,.004,.126,.0025)
    # A thin darker strip beneath the rims gives contact through the glass.
    add(
        'Slip',
        0xBCA98E,
        [
            (x, d, -0.01965)
            for x, d in [(-0.058, 0.003), (0.058, 0.003), (0.053, 0.022), (-0.053, 0.022)]
        ],
        [(0, 1, 2, 3)],
    )
    # Inexpensive alternating leaves for the shop's planted column.
    prototypes.add('Ivy')
    for i in range(12):
        a = rng.random() * pi * 2
        f = datum.at(0, 0, a)
        k = rng.uniform(0.04, 0.126)
        add(
            'Ivy',
            rng.choice([0x62763A, 0x59732B, 0x879357, 0x385629, 0x324832]),
            [
                f(0, 0, 0),
                f(-0.031, k * 0.45, 0.013),
                f(0, k, 0.012 - k * 0.64),
                f(0.033, k * 0.45, 0.014),
                f(0, k * 0.42, 0.027),
            ],
            [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)],
        )
    prototypes.add('Globe')
    for i in range(10):
        ring = []
        for j in range(7):
            for k in (i, i + 1):
                ring.append(
                    (
                        0.115 * sin(j * pi / 6) * cos(k * pi / 5),
                        0.115 * sin(j * pi / 6) * sin(k * pi / 5),
                        0.115 * cos(j * pi / 6),
                    )
                )
        add(
            'Globe',
            0xFFF4DE,
            ring,
            [(0, 2, 3), (10, 12, 11)] + [(j, j + 2, j + 3, j + 1) for j in [2, 4, 6, 8]],
        )


# Plan the display in small collections. Neighbours usually share a colour
# family. The window trays have more breathing room than the upper shelves.
stock = random.Random(1521)
collections = [
    ('RimBlack', 'Titanium', 'RimBlack', 'Tortoise'),
    ('RimGold', 'RimGold', 'Brow', 'Titanium'),
    ('Brow', 'Tortoise', 'Brow', 'RimGold'),
    ('Titanium', 'RimGold', 'RimBlack', 'Titanium'),
    ('Tortoise', 'Tortoise', 'RimGold', 'RimBlack'),
]
suns = ('Sun', 'Tea', 'Sun', 'Tea')
folds = ('NavyFold', 'RoseFold')


def assortment(count, sunglasses=False, folded=False):
    # Pick each row as a group. Let related pairs sit together, without a
    # whole shelf or tray of identical silhouettes from independent draws.
    pool = folds if folded else suns if sunglasses else stock.choice(collections)
    row = []
    while len(row) < count:
        available = [style for style in pool if row[-2:] != [style, style]]
        if len(set(pool)) >= 3 and len(set(row)) < 3 and len(row) >= count - 2:
            available = [style for style in available if style not in row]
        row.append(stock.choice(available))
    return row


def product(f, style, u, d, h, tilt=0, featured=False):
    # d,h describe a contact on the shelf, not the centre of the lenses.
    # Keep the card aligned with the fixture even if a frame is slightly turned.
    scale = stock.uniform(0.89, 1.021)
    angle = stock.uniform(-0.065, 0.065) if not featured else stock.choice([-0.10, 0.10])
    lift = 0.0235 * scale
    pad = f(u, d - sin(tilt) * lift, h + cos(tilt) * lift)
    # The thick bottom rims need another fraction of a millimetre above
    # the felt, independent of the position of the label and its pad.
    point = f(u, d - sin(tilt) * (lift + 0.0007), h + cos(tilt) * (lift + 0.0007))
    if style in folds:
        point = f(
            u, d + 0.045 * cos(tilt) - 0.021 * sin(tilt), h + 0.045 * sin(tilt) + 0.021 * cos(tilt)
        )
    placements.append((style, point, f.angle + angle, tilt - (1.06 if style in folds else 0), scale))
    placements.append(('Slip', pad, f.angle, tilt, scale))


def card(f, u, d, h, tint, wide=False):
    # A small generic category card. No claims about prices or brand stock.
    width = 0.155 if wide else 0.131
    box(f, 'Stock', 0x7F7467, u, d, h + 0.006, width, 0.058, 0.012)
    box(f, 'Wood', 0xFEFAF0, u, d, h + 0.067, width, 0.008, 0.117)
    box(f, 'Stock', tint, u, d - 0.005, h + 0.093, width - 0.009, 0.003, 0.056)
    for j in range(3):
        box(
            f,
            'Stock',
            0xA89580,
            u - 0.012 * j,
            d - 0.005,
            h + 0.053 - 0.012 * j,
            width - 0.039 - 0.024 * j,
            0.003,
            0.004,
        )
    for t in (-1, 1):
        ribbon(
            f,
            'Stock',
            0xFCF3D9,
            oval(u + t * 0.021, h + 0.093, 0.033, 0.025, 10, 0.78),
            d - 0.008,
            0.0025,
            0.001,
            True,
        )
    box(f, 'Stock', 0xFCF3D9, u, d - 0.008, h + 0.095, 0.011, 0.002, 0.003)


def dressing_mirror(f, u, h):
    # A narrow counter mirror, seen only on the two open-backed trays.
    # Feet and tilt lie within d=.196..302, behind even the long temples.
    brass = 0xB69C71
    box(f, 'Metal', brass, u, 0.249, h + 0.006, 0.175, 0.104, 0.012, 0.004)
    rod(f, 'Metal', brass, (u, 0.254, h + 0.012), (u, 0.254, h + 0.105), 0.009)
    for k in [-1, 1]:
        rod(f, 'Metal', brass, (u, 0.254, h + 0.067), (u + k * 0.137, 0.254, h + 0.105), 0.005)
        rod(f, 'Metal', brass, (u + k * 0.137, 0.254, h + 0.105),
            (u + k * 0.137, 0.254, h + 0.237), 0.005)
    rod(f, 'Metal', brass, (u - 0.144, 0.254, h + 0.231), (u + 0.144, 0.254, h + 0.231), 0.009)
    contour = oval(u, h + 0.231, 0.245, 0.272, 32, 0.85)
    def tilted(x, z, inset):
        return f(x, 0.246 + 0.122 * (z - h - 0.231) + inset, z)
    n = len(contour)
    sides = [tilted(x, z, d) for d in [-0.007, 0.006] for x, z in contour]
    rim = [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    add('Metal', brass, sides, rim + [tuple(reversed(range(n, 2 * n)))])
    # Opaque backing, with a thin, tilted reflective face in front of it.
    add('Stock', 0x555554, [tilted(x, z, -0.004) for x, z in contour], [tuple(range(n))])
    inner = oval(u, h + 0.231, 0.231, 0.258, 32, 0.85)
    add('Mirror', 0xC1CDCD, [tilted(x, z, -0.006) for x, z in inner], [tuple(range(n))])
    trim = sides[:n] + [tilted(x, z, -0.007) for x, z in inner]
    add('Metal', brass, trim, [(a, d, c, b) for a, b, c, d in rim])


def case_pair(f, u, h, shell):
    # Two slim clamshells on an inset plinth. The open lid shows a felt pad.
    pad = 0xE1D2BA
    box(f, 'Stock', 0x483931, u, 0.249, h + 0.009, 0.411, 0.113, 0.018, 0.005)
    box(f, 'Metal', 0xB59864, u, 0.193, h + 0.008, 0.398, 0.003, 0.004)
    for k in [-1, 1]:
        x = u + k * 0.097
        tint = 0x663526 if k < 0 else shell
        box(f, 'Stock', tint, x, 0.243, h + 0.031, 0.18, 0.072, 0.027, 0.012)
        box(f, 'Stock', pad, x, 0.243, h + 0.044, 0.164, 0.057, 0.006, 0.002)
        if k < 0:
            box(f, 'Stock', tint, x, 0.243, h + 0.059, 0.18, 0.072, 0.025, 0.012)
            box(f, 'Metal', bronze, x, 0.206, h + 0.046, 0.024, 0.005, 0.01)
        else:
            box(f, 'Stock', tint, x, 0.284, h + 0.078, 0.18, 0.072, 0.023, 0.01, 1.34)
            box(f, 'Stock', 0xA08E7A, x, 0.272, h + 0.081, 0.16, 0.056, 0.005, 0.002, 1.34)
            for side in [-1, 1]:
                ribbon(f, 'Stock', ivory, oval(x + side * 0.013, h + 0.081, 0.021, 0.016, 12),
                       0.266, 0.002, 0.002, True)
            box(f, 'Stock', ivory, x, 0.266, h + 0.082, 0.008, 0.002, 0.002)


def credenza(f, width, rows=6, sunglasses=False):
    # Wall niches, smoked mirror strip, LED under each lip, replaceable
    # graphics in the header and cases on the two low shelves.
    mid = width * 0.5
    box(f, 'Wood', 0xB69A82, mid, 0.221, 1.24, width, 0.138, 2.428)
    box(f, 'Diffuser', 0xFFEFD8, mid, 0.139, 1.295, width - 0.06, 0.045, 1.48)
    for k in range(2):
        x = k * (width - 0.035) + 0.0175
        box(f, 'Wood', 0xE6D4BC, x, -0.038, 1.26, 0.035, 0.43, 2.357, 0.005)
        box(f, 'Metal', 0xCAC5BB, x, -0.26, 1.26, 0.039, 0.027, 2.37)
    box(f, 'Wood', 0x9B826E, mid, -0.04, 0.116, width, 0.41, 0.168)
    for h in [0.213, 0.411, 0.635]:
        box(f, 'Wood', alabaster, mid, -0.055, h, width, 0.371, 0.025)
    for k in range(5):
        for h in [0.318, 0.515]:
            box(
                f,
                'Stock',
                rng.choice([0x754335, 0x483334, 0xBC986D, 0x393D43, 0x976045]),
                width * (k + 0.5) / 5,
                -0.083,
                h,
                0.127,
                0.152,
                0.161,
            )
            if (k + int(h * 10)) % 3:
                x = width * (k + 0.5) / 5
                box(f, 'Stock', 0xD6B486, x, -0.160, h + 0.041, 0.126, 0.004, 0.006)
                box(f, 'Stock', 0xF2E8D1, x, -0.161, h - 0.026, 0.069, 0.003, 0.019)
    count = int((width - 0.078) / 0.162)
    feature = stock.randrange(1, rows - 1)
    dark_rows = stock.choice((1, 2, 2, 3)) if not sunglasses else rows - 1
    for i in range(rows):
        z = 0.683 + i * (1.348 / rows)
        box(f, 'Wood', 0xF6EADD, mid, -0.042, z, width - 0.04, 0.349, 0.031, 0.004)
        box(f, 'LED', light, mid, -0.174, z - 0.015, width - 0.065, 0.026, 0.011)
        box(f, 'Metal', 0xA3A099, mid, -0.213, z - 0.007, width - 0.07, 0.022, 0.012)
        box(f, 'Warm', 0xEDD8AE, mid, -0.105, z + 0.029, width - 0.07, 0.201, 0.021)
        span_count = count - stock.choice((0, 0, 1, 1, 2))
        row = assortment(span_count, i >= rows - dark_rows, folded=i == feature and not sunglasses)
        gap = stock.randrange(span_count) if span_count >= 4 and stock.random() < 0.4 else -1
        sign = stock.choice((0, span_count - 1)) if i == feature else -1
        for j in range(span_count):
            u = 0.042 + (width - 0.084) * (j + 0.5) / span_count
            if j == sign:
                card(f, u, -0.139, z + 0.0395, stock.choice([0x804435, 0x53777C, 0x342F30]))
            elif j != gap:
                product(
                    f,
                    row[j],
                    u + stock.uniform(-0.004, 0.004),
                    stock.uniform(-0.164, -0.142),
                    z + 0.0395,
                )

    box(f, 'Wood', 0xEBE0D5, mid, -0.056, 2.033, width, 0.399, 0.047, 0.005)
    box(f, 'LED', light, mid, -0.186, 2.001, width - 0.071, 0.052, 0.017)
    box(f, 'Stock', 0x352C28, mid, -0.202, 2.222, width - 0.072, 0.038, 0.324)
    box(
        f,
        'Warm',
        rng.choice([0xB32322, 0xAA2C21, 0x2B2B2B, 0x322B28]),
        mid,
        -0.229,
        2.222,
        0.40,
        0.03,
        0.233,
    )
    name(f, mid, -0.248, 2.222, 0.037, 'LED', ivory, 0.089, 0.003)


def island(f, w, mirror=True):
    # Sloping merchandising trays, lens cases and subtly raised paper tags.
    box(f, 'Wood', 0x694937, 0, 0.046, 0.175, w - 0.097, 0.793, 0.306)
    box(f, 'Wood', 0xD4BDA2, 0, 0.043, 0.505, w, 0.831, 0.63, 0.019)
    box(f, 'Wood', alabaster, 0, 0.043, 0.825, w + 0.034, 0.856, 0.079, 0.012)
    box(f, 'LED', light, 0, -0.403, 0.773, w - 0.031, 0.017, 0.021)
    for i in range(3):
        x = w * (i - 1) / 3
        box(f, 'Wood', 0xDAC3A9, x, -0.38, 0.476, w / 3 - 0.015, 0.025, 0.521, 0.006)
        box(f, 'Metal', bronze, x, -0.398, 0.68, 0.12, 0.024, 0.013)
    slope = 0.307
    box(f, 'Wood', 0xCAB699, 0, -0.072, 0.95, w, 0.57, 0.086, pitch=slope)

    def plane(s, h):
        return (-0.072 + s * cos(slope) - h * sin(slope), 0.95 + s * sin(slope) + h * cos(slope))

    # Shallow rectangular inserts like the white trays in the shop photos.
    # Separate ranges by a raised rail and feature one style on a small riser.
    bay_count = 3 if w > 2 else 2
    span = (w - 0.046) / bay_count
    feature_bay = stock.randrange(bay_count)
    for i in range(bay_count):
        center = span * (i + 0.5 - bay_count / 2)
        width = span - 0.016
        tint = stock.choice([0xF6F0E4, 0xFFF9EE, 0xEEE6DB])
        box(f, 'Diffuser', tint, center, *plane(0, 0.052), width, 0.553, 0.018, pitch=slope)
        box(
            f, 'Wood', alabaster, center - span / 2, *plane(0, 0.064), 0.014, 0.564, 0.042, pitch=slope
        )
        for row in range(4):
            box(
                f,
                'Wood',
                tint,
                center,
                *plane((row - 1.5) * 0.18, 0.07),
                width,
                0.009,
                0.018,
                pitch=slope
            )
        columns = int(width / 0.164) - (1 if i == 1 and width > 0.8 else 0)
        pitch = width / columns
        for j in range(1, columns):
            box(
                f,
                'Wood',
                0xF7EDE3,
                center - width / 2 + pitch * j,
                *plane(0, 0.065),
                0.005,
                0.538,
                0.008,
                pitch=slope
            )
        # Keep related frames side by side instead of alternating every other pair.
        groups = [
            assortment(columns, folded=i == 0),
            assortment(columns, folded=i == 2),
            assortment(columns, i == 0 or stock.random() < 0.35),
        ]
        vacancy = stock.randrange(1, columns * 2 - 1) if i == 0 or i == bay_count - 1 else -1
        for row, group in enumerate(groups):
            s = (row - 1) * 0.18
            for j in range(columns):
                # On the two mirrored cases the shelf overhangs the back row.
                # Put the raised pad in the middle so the temples clear it.
                featured = i == feature_bay and row == (1 if mirror else 2) and j == columns // 2
                if row * columns + j == vacancy and not featured:
                    continue
                x = center + pitch * (j + 0.5 - columns / 2)
                lift = 0
                if featured:
                    lift = 0.047
                    box(
                        f,
                        'Stock',
                        0x554B42,
                        x,
                        *plane(s, 0.061 + lift / 2),
                        0.15,
                        0.166,
                        lift,
                        pitch=slope
                    )
                product(
                    f,
                    group[j],
                    x + stock.uniform(-0.003, 0.003),
                    *plane(s - 0.046 + stock.uniform(-0.004, 0.003), 0.061 + lift),
                    slope,
                    featured
                )
    box(f, 'Wood', alabaster, (w - 0.046) / 2, *plane(0, 0.064), 0.014, 0.564, 0.042, pitch=slope)

    # Return cap, thumb pulls and removable divider stops. There is a
    # physical fascia under the bevel where the sloping tray meets its stand.
    box(f, 'Metal',0xAF9072,0,*plane(-.281,.018),w-.009,.012,.047,pitch=slope)
    for i in range(bay_count):
        x=span*(i+.5-bay_count/2)
        box(f,'Wood',0xC5A487,x,*plane(-.281,.066),.101,.009,.016,pitch=slope)
        box(f,'Metal',0x8F7359,x,*plane(-.288,.066),.088,.007,.007,pitch=slope)
        for side in [-1,1]:
            box(f,'Metal',0xC6AD83,x+side*(span*.5-.04),*plane(-.277,.07),.017,.024,.021,pitch=slope)

    # Tall rear edge and metal-framed display case only on selected counters.
    box(f, 'Wood', 0xB49778, 0, 0.249, 0.972, w, 0.125, 0.249)
    if not mirror:
        dressing_mirror(f, -w * 0.302, 1.0965)
        case_pair(f, w * 0.224, 1.0965, 0x235952 if w > 2 else 0x324155)
        card(f, -w * 0.08, 0.246, 1.0965, 0x887669 if w > 2 else 0x925242, True)
        return
    box(f, 'Metal', 0xB3A89B, 0, 0.242, 1.437, w + 0.009, 0.26, 0.046, 0.009)
    box(f, 'LED', ivory, 0, 0.132, 1.407, w - 0.04, 0.026, 0.026)
    # Narrow bronze frame behind the top shelf and individual sample slots.
    for h in [1.115,1.39]:
        box(f,'Metal',0x9D927F,0,.259,h,w-.047,.018,.012)
    pane(f, 'Mirror', 0xAEBEC6, 0, 0.262, 1.249, w - 0.047, 0.323)
    for k in [-1, 1]:
        box(f, 'Metal', steel, (w / 2 - 0.019) * k, 0.222, 1.237, 0.038, 0.2, 0.417, 0.006)
    box(f, 'Metal', 0x968674, 0, 0.199, 1.14, w, 0.212, 0.018)
    count = int((w - 0.12) / 0.197)
    row = assortment(count // 2) + [None] + assortment(count - count // 2 - 1, True)
    for j in range(count):
        if j!=0:
            # The underside is embedded in the support channel. Keep the
            # folded return visible from both ends of the window instead.
            at=(w-.12)*(j/count-.5)
            add('Metal',0xB1A18B,[f(at+u,d,z) for d in [.1045,.2595] for u,z in [
                (-.002,1.149),(-.002,1.161),(.002,1.161),(.002,1.149)]],
                [(3,2,1,0),(5,4,0,1),(6,5,1,2),(7,6,2,3)])
        x = (w - 0.12) * ((j + 0.5) / count - 0.5)
        if j == count // 2:
            card(f, x, 0.169, 1.149, 0xBA645A)
        else:
            product(f, row[j], x, 0.129, 1.149)


def planting(f):
    box(f, 'Wood', 0x344821, 0, 0, 1.239, 0.58, 0.369, 2.423)
    # Vary growth in three axes. Preserve the anchor at the back of
    # each tuft. Wrap the outer columns slightly around the return.
    for i in range(7):
        for j in range(19):
            placements.append(
                (
                    'Ivy',
                    f(-.279 + i*.093 + rng.uniform(-.024,.024),-.198+.014*sin(3.45*i+2.21*j),.145+j*.119+.035*sin(i*17.23+j*7.34)),
                    f.angle + rng.uniform(-.584,.584) + .572*(i-3)/3,
                    1.346+.358*cos(i*4.14-j*17.93),
                    rng.uniform(.83,1.205),
                )
            )


def seating(f):
    for k in [-1, 1]:
        for j in [-1, 1]:
            box(f, 'Wood', 0xA67141, k * 0.59, j * 0.192, 0.176, 0.047, 0.056, 0.296)
    box(f, 'Stock', 0x212226, 0, 0, 0.372, 1.404, 0.544, 0.182, 0.031)
    for j in range(6):
        for k in range(2):
            box(
                f,
                'Stock',
                0x383637,
                (j - 2.5) * 0.233,
                (k - 0.5) * 0.266,
                0.457,
                0.231,
                0.264,
                0.059,
                0.026,
            )


frames()
slab('Floor', 0xCEBDA7, floor)
slab('Wood', 0xF7ECDF, 2.51)
# The existing building backs onto the next shop. Keep the window displays
# inside the surveyed envelope and leave a strip behind the mullions.
for k in range(3):
    f, L = span(corners[k], corners[k + 1])
    box(f, 'Wood', 0xB8A38D, L / 2, 0.095, 1.26, L, 0.151, 2.47)
    box(f, 'Upper', 0x272527, L / 2, 0.163, 3.84, L, 0.2, 2.73)
for i in range(6):
    credenza(Bay((4.23 - i * 1.125, -5.59), pi), 1.123, 7, i == 0)
# Start beyond the *back* of the angled station counter, not at the window.
# Stop short of the perpendicular cabinets at the far end of this wall.
counter = station.at(ws * 0.5, 0.806)
side_start = min(counter(x, 0.471, 0)[1] for x in (-1.377, 1.377)) - 0.18
side_pitch = (side_start + 5.21) / 4
for i in range(4):
    credenza(Bay((4.21, side_start - i * side_pitch), -pi / 2), side_pitch - 0.005, 6, i == 2)
box(datum, 'Wood', 0xD3BAA1, 0.967, -5.979, 1.26, 6.994, 0.193, 2.47)
island(counter, 2.72, False)
island(park.at(1.224, 0.962), 1.75)
island(park.at(5.551, 0.956), 1.757, False)
island(Bay((1.96, -2.968), pi - 0.12), 2.12)
seating(Bay((0.013, -3.537), pi / 2))
# A planter near the rear counter and one in the entrance sightline.
planting(Bay((-0.96, -4.63), pi))
planting(Bay((3.503, -4.67), -pi * 0.65))
# Cabinets visible behind the entrance and the right display. The till
# behind the divider would be invisible from the pavement.
for j in range(3):
    credenza(Bay((-1.61 - j * 1.11, -7.21), pi), 1.106, 6, j == 0)
box(datum, 'Wood', 0xDFCEB5, -2.382, -7.95, 1.26, 5.22, 0.109, 2.479)
# Lighting positions are shared by the Blender rig and the fixture meshes.
spots = []
for begin, end, y in [(-0.18, 3.99, -0.737), (-1.21, 3.89, -2.42), (-2.367, 3.886, -4.29)]:
    box(datum, 'Stock', 0x655D50, (begin + end) / 2, y, 2.465, end - begin, 0.054, 0.053)
    for i in range(6):
        x = begin + (i + 0.5) * (end - begin) / 6
        rod(datum, 'Metal', 0xD7D1C6, (x, y, 2.425), (x, y, 2.323), 0.042)
        rod(datum, 'Lamp', 0xFFEED6, (x, y, 2.322), (x, y, 2.314), 0.038)
        spots.append((x, y, 2.282))
for x, y in [(2.44, -0.95), (0.18, -1.06), (-1.54, -2.39), (3.56, -3.77)]:
    rod(datum, 'Metal', 0x42413A, (x, y, 2.5), (x, y, 2.222), 0.009)
    placements.append(('Globe', (x, y, 2.148), 0, 0, 1))

emit()
for k, (role, position, angle, tilt, scale) in enumerate(placements):
    original = prototype_objects[role]
    obj = bpy.data.objects.new(role + 'Item', original.data)
    scene.collection.objects.link(obj)
    obj.location = position
    obj.rotation_euler = (tilt, 0, angle)
    obj.scale = (scale, scale, scale)
for obj in prototype_objects.values():
    bpy.data.objects.remove(obj, do_unlink=True)
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(
    filepath=str(OUT / 'shop.glb'),
    export_format='GLB',
    export_yup=True,
    export_normals=True,
    export_texcoords=False,
    export_materials='EXPORT',
    export_vertex_color='ACTIVE',
    export_cameras=False,
    export_lights=False,
    export_animations=False,
    export_apply=False,
)


# Offline comparison. These lights, plinth and cameras never enter the GLB.
def source(name, kind, pos, power, col, size=0, target=None):
    l = bpy.data.lights.new(name, kind)
    l.energy = power
    l.color = col
    if kind == 'AREA':
        l.shape = 'RECTANGLE'
        l.size = size
        l.size_y = size * 0.61
    if kind in ['POINT', 'SPOT']:
        l.shadow_soft_size = size
    obj = bpy.data.objects.new(name, l)
    scene.collection.objects.link(obj)
    obj.location = pos
    if target:
        obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()
    return obj


for j, (x, y, z) in enumerate(spots):
    source('Track', 'POINT', (x, y, z - 0.047), 10.8, (1, 0.765, 0.502), 0.12)
for x, y in [(2.4, -1.71), (-0.9, -2.23), (2, -4.16), (-0.9, -4.37), (-3.71, -6.42)]:
    source('Interior', 'AREA', (x, y, 2.37), 44, (1, 0.725, 0.456), 1.94)
for f, L in [(station, ws), (park, wp)]:
    for i in range(3 if f == station else 5):
        x = 0.34 + i * (L - 0.68) / (2 if f == station else 4)
        light_obj = source(
            'Spot', 'SPOT', f(x, -0.243, 5.073), 7, (1, 0.868, 0.695), 0.047, f(x, -0.03, 4.17)
        )
        light_obj.data.spot_size = 0.94
        light_obj.data.spot_blend = 0.85
    source('Box', 'AREA', f(L / 2, -0.236, 3.77), 3.8, (1, 0.682, 0.44), 1.766, f(L / 2, 0, 3.77))
# Diffuse illumination from the opposite buildings.
source('Court', 'AREA', (-6.72, 6.5, 11.9), 936, (0.722, 0.81, 1), 9, (-0.12, -2, 5.21))
source('Sky', 'AREA', (6, 6, 14), 1230, (1, 0.89, 0.764), 7, (0, -1.8, 5))
world = bpy.data.worlds.new('Evening')
scene.world = world
world.use_nodes = True
world.node_tree.nodes.get('Background').inputs[0].default_value = (0.28, 0.336, 0.464, 1)
world.node_tree.nodes.get('Background').inputs[1].default_value = 0.75
# Reduce the variance of the product strips behind the glass. Track lights
# supply illumination, the long LED faces remain visible to the camera.
for mat in bpy.data.materials:
    if mat.name in ('Diffuser', 'LED', 'Warm', 'Lamp', 'Sign') and hasattr(
        mat.cycles, 'emission_sampling'
    ):
        mat.cycles.emission_sampling = 'NONE'
    if mat.name == 'Glazing':
        nodes, links = mat.node_tree.nodes, mat.node_tree.links
        clear = nodes.new('ShaderNodeBsdfTransparent')
        clear.inputs[0].default_value = (0.96, 0.966, 0.965, 1.0)
        links.new(clear.outputs[0], nodes.get('Material Output').inputs['Surface'])
bpy.ops.mesh.primitive_plane_add(size=150, location=(0, 0, -0.011))
plinth = bpy.context.object
plinth.name = 'Studio ground'
stone = bpy.data.materials.new('Paving')
stone.use_nodes = True
pnode = stone.node_tree.nodes.get('Principled BSDF')
pnode.inputs['Base Color'].default_value = (0.221, 0.211, 0.193, 1)
pnode.inputs['Roughness'].default_value = 0.64
plinth.data.materials.append(stone)
for obj in scene.objects:
    obj.select_set(False)


def camera(key, x, z, angle, pitch, vfov):
    data = bpy.data.cameras.new(key)
    obj = bpy.data.objects.new(key, data)
    scene.collection.objects.link(obj)
    data.sensor_fit = 'VERTICAL'
    data.lens = data.sensor_height / (2 * math.tan(math.radians(vfov / 2)))
    obj.location = (x - origin[0], origin[1] - z, 1.78 - 0.17)
    obj.rotation_euler = (pi / 2 + pitch, 0, -angle)
    return obj


views = {
    'corner': camera('From crossing', 42.45, -75.5, 2.73357, 0.21613, 42.49102),
    'station': camera('From station', 50.6, -65.1, 2.95322, -0.04596, 61.95021),
    'close': camera('Showcase', 50.52, -63.44, 2.77639, -0.20759, 55.02615),
    'door': camera('Entrance', 43.25, -59.8, 2.06221, -0.10311, 65.54626),
}
scene.camera = views['corner']
scene.render.engine = 'CYCLES'
scene.cycles.samples = 64
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 5
scene.cycles.transparent_max_bounces = 6
scene.render.resolution_x = 1440
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = '//corner.png'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.render.film_transparent = False
bpy.context.preferences.filepaths.save_version = 0
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_perspective = 'CAMERA'
bpy.ops.wm.save_as_mainfile(filepath=str((OUT / 'owndays.blend').resolve()), compress=True)
print('Written', OUT, len(placements), 'linked instances')
for view in args[1:]:
    scene.camera = views[view]
    scene.render.filepath = str((OUT / (view + '.png')).resolve())
    bpy.ops.render.render(write_still=True)
