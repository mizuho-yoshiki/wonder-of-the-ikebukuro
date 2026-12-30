"""Local coordinates in metres: +x to the right, y up and z towards the pavement."""

from math import sin, cos, tau, pi
from pathlib import Path
import bpy
import bmesh
from mathutils import Matrix, Vector
from shell import material

E, H, F = 0, 1, 2  # Envelope, furniture, hand-scale objects
oak, iron, bulb, tile, ink, enamel, satin, lit = 1, 2, 3, 4, 5, 8, 9, 10
linen, plastic, steel, china, label = 11, 14, 20, 21, 32
SILVER, BRASS, BLACK, IVORY = 0xA9A9A4, 0xC09856, 0x252630, 0xE8E3D8
models, copies = {}, {}


def lathe(mesh, profile, n):
    rings = [(r * cos(i * tau / n), r * sin(i * tau / n), z) for r, z in profile for i in range(n)]
    sides = [
        (k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i)
        for k in range(0, len(rings) - n, n)
        for i in range(n)
    ]
    # The last ring can return inside the vessel, so its top is the interior floor.
    mesh.from_pydata(rings, [], sides + [tuple(reversed(range(n))), tuple(range(len(rings) - n, len(rings)))])
    for face in mesh.polygons[:-2]:
        face.use_smooth = True


def geometry(name):
    if name in models:
        return models[name]
    m = bpy.data.meshes.new(name)
    if name in ("label", "shadow"):
        m.from_pydata([(-0.5, 0, -0.5), (0.5, 0, -0.5), (0.5, 0, 0.5), (-0.5, 0, 0.5)], [], [(0, 1, 2, 3)])
        uv = m.uv_layers.new(name="Print")
        uv.data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1])
    elif name in ("box", "roll", "cushion", "lip"):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        radius = dict(box=0, roll=0.065, cushion=0.21, lip=0.024)[name]
        if radius:
            bmesh.ops.bevel(
                bm, geom=list(bm.edges), offset=radius, segments=2 if name == "cushion" else 1, affect="EDGES"
            )
        bm.to_mesh(m)
        bm.free()
    elif name == "loop":
        n, k, r = 16, 5, 0.041
        coords = [
            ((0.5 - r + r * cos(b)) * cos(a), (0.5 - r + r * cos(b)) * sin(a), 0.5 * sin(b))
            for a in (tau * j / n for j in range(n))
            for b in (tau * i / k for i in range(k))
        ]
        v = lambda i, j: (i % n) * k + j % k
        m.from_pydata(
            coords,
            [],
            [(v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)) for i in range(n) for j in range(k)],
        )
        m.polygons.foreach_set("use_smooth", [True] * len(m.polygons))
    elif name == "orb":
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=0.5)
        bm.to_mesh(m)
        bm.free()
        for p in m.polygons:
            p.use_smooth = True
    else:
        profile = {
            "post": [(0.5, -0.5), (0.5, 0.5)],
            "coin": [(0.47, -0.5), (0.5, -0.29), (0.5, 0.29), (0.47, 0.5)],
            "cup": [
                (0.34, -0.5),
                (0.36, -0.43),
                (0.474, 0.409),
                (0.5, 0.448),
                (0.5, 0.5),
                (0.45, 0.5),
                (0.32, -0.4),
            ],
            "plate": [
                (0.23, -0.5),
                (0.32, -0.45),
                (0.491, 0.32),
                (0.5, 0.48),
                (0.461, 0.5),
                (0.324, -0.071),
                (0.235, -0.15),
            ],
            "bowl": [
                (0.213, -0.5),
                (0.23, -0.435),
                (0.39, -0.214),
                (0.493, 0.32),
                (0.5, 0.49),
                (0.464, 0.5),
                (0.427, 0.14),
                (0.268, -0.263),
                (0.178, -0.298),
            ],
            "flask": [(0.44, -0.5), (0.5, -0.45), (0.5, 0.17), (0.465, 0.25), (0.214, 0.334), (0.21, 0.5)],
            "jar": [(0.37, -0.5), (0.44, -0.468), (0.5, -0.214), (0.5, 0.314), (0.43, 0.414), (0.43, 0.5)],
        }[name]
        lathe(m, profile, 8 if name == "post" else 14)
    m.update()
    models[name] = m
    return m


def pivot(x, y, z, yaw=0, tilt=0, roll=0):
    return (
        Matrix.Translation((x, -z, y))
        @ Matrix.Rotation(yaw, 4, "Z")
        @ Matrix.Rotation(tilt, 4, "X")
        @ Matrix.Rotation(-roll, 4, "Y")
    )


class Bench:
    def __init__(self, root, key, origin, output, sheet):
        self.root, self.key, self.origin, self.output, self.sheet = root, key, origin, output, sheet
        self.layer = root
        self.tier = H
        self.matrix = origin.copy()

    def group(self, title, at=(0, 0, 0), yaw=0, tilt=0, roll=0, tier=None):
        child = Bench(self.root, self.key, self.origin, self.output, self.sheet)
        child.matrix = self.matrix @ pivot(*at, yaw, tilt, roll)
        child.tier = self.tier if tier is None else tier
        child.layer = bpy.data.collections.new(self.key + " / " + title)
        self.layer.children.link(child.layer)
        return child

    def part(self, shape, rgb, x, y, z, w, h, d, kind=0, yaw=0, tilt=0, roll=0, *, tier=None, uv=None):
        assert min(w, h, d) > 0 and max(w, h, d) < 32
        tag = (shape, kind, rgb, uv, self.sheet if uv else None)
        if tag not in copies:
            m = geometry(shape).copy()
            m.materials.append(material(self.output, kind, color=rgb))
            if uv:
                assert shape == "label"
                m.materials[0] = material(
                    self.output, kind, "prices" if kind >= 32 else "eats" if 17 <= kind <= 19 else self.sheet
                )
                a, b, c, e = uv
                lo = (a + 2) / 2048
                hi = (a + c - 2) / 2048
                bottom = 1 - (b + e - 2) / 1024
                top = 1 - (b + 2) / 1024
                m.uv_layers[0].data.foreach_set("uv", [lo, bottom, hi, bottom, hi, top, lo, top])
            copies[tag] = m
        ob = bpy.data.objects.new(shape, copies[tag])
        self.layer.objects.link(ob)
        ob.matrix_world = self.matrix @ pivot(x, y, z, yaw, tilt, roll) @ Matrix.Diagonal((w, d, h, 1))
        ob["shape"] = shape
        ob["finish"] = kind
        ob["tint"] = rgb
        ob["level"] = self.tier if tier is None else tier
        ob["key"] = self.key
        ob["offset"] = self.origin.translation.x
        if uv:
            ob["ink"] = list(uv)
        return ob

    def box(self, *args, **kw):
        return self.part("box", *args, **kw)

    def edge(self, *args, **kw):
        return self.part("roll", *args, **kw)

    def disc(self, rgb, x, y, z, diameter, height, kind=0, **kw):
        return self.part("coin", rgb, x, y, z, diameter, height, diameter, kind, **kw)

    def ticket(self, uv, x, y, z, w, h, yaw=0, tilt=0, kind=label, **kw):
        return self.part("label", 0xFFFFFF, x, y, z, w, h, 1, kind, yaw, tilt, uv=tuple(uv), **kw)

    def bar(self, rgb, a, b, diameter, kind=iron, **kw):
        start, end = (Vector((x, -z, y)) for x, y, z in (a, b))
        v = end - start
        mid = (start + end) * 0.5
        p = self.part("post", rgb, mid.x, mid.z, -mid.y, diameter, v.length, diameter, kind, **kw)
        p.matrix_world = (
            self.matrix
            @ Matrix.Translation(mid)
            @ v.to_track_quat("Z", "Y").to_matrix().to_4x4()
            @ Matrix.Diagonal((diameter, diameter, v.length, 1))
        )
        return p

    def shadow(self, x, y, z, w, d, **kw):
        self.part("shadow", 0x564439, x, y + 0.0009, z, w, d, 1, 64, tilt=-pi / 2, **kw)
