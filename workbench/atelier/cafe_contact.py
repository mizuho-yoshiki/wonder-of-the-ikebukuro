"""A short-range sky-visibility bake, attached to the café's actual meshes.

Regenerate from geometry whenever the fit-out changes. No sunlight, people,
doors, glass, lamps, large-scale shading or time of day are baked into the shop.
The static model itself, and not a proxy photo, determines the footprints.
"""

from __main__ import items, linked, O, faces6, output, surface, tint
from math import sin, cos, sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np
from PIL import Image, ImageFilter

# bounds in café metres, plane, width/height, bake radius. Textures share
# one grayscale atlas with a margin round each island.
planes = {
    "Paving_Wall": (-6.0, 7.3, -6.2, 0.09, 0.066, 936, 448, 0.76),
    "Floor_Wall": (-9.5, 9.5, -2.1, 6.3, 0.21, 1000, 448, 0.85),
    "Stone_Lacquer": (-3.6, 3.5, 1.4, 2.42, 1.154, 1000, 144, 0.49),
    "Back_Iron": (-3.73, 3.73, 3.92, 4.8, 1.14, 1000, 122, 0.48),
}
width = 1024
height = sum(d[6] + 14 for d in planes.values())
offsets = {}
row = 7
for name, (_, _, _, _, _, w, h, _) in planes.items():
    offsets[name] = row
    row += 14 + h


def uv(role, points):
    x0, x1, y0, y1, _, w, h, _ = planes[role]
    return [
        (
            (12.5 + (x - x0) * (w - 1) / (x1 - x0)) / width,
            (offsets[role] + 0.5 + (y - y0) * (h - 1) / (y1 - y0)) / height,
        )
        for x, y, z in points
    ]


def bvh():
    positions, faces = [], []
    for (_, proto, role, _), data in items.items():
        if role.startswith(("Left_", "Right_")) or surface(role) in (
            "Shade",
            "Glow",
            "Case",
            "Glass",
            "Tag",
            "Print",
            "Lit",
            "Leaf",
        ):
            continue
        for f, s in linked[proto] if proto else [(O, (1, 1, 1))]:
            for v, polys, *_ in data:
                pts = [f(x * s[0], y * s[1], z * s[2]) for x, y, z in v] if proto else v
                if max(q[2] for q in pts) < 0.069 or min(q[2] for q in pts) > 2.68:
                    continue
                if max(q[1] for q in pts) < -6.24:
                    continue
                base = len(positions)
                positions.extend(pts)
                faces.extend(tuple(base + i for i in face) for face in polys)
    return BVHTree.FromPolygons(positions, faces)


def exposure(tree, fast):
    atlas = np.ones((height, width), dtype=np.uint8) * 255
    for role, (x0, x1, y0, y1, z, w, h, reach) in planes.items():
        if not fast:
            samples = 16
            rays = []
            for i in range(samples):
                a = i * 2.399963
                h0 = sqrt((i + 0.35) / samples)
                r = sqrt(1 - h0 * h0)
                rays.append(Vector((r * cos(a), r * sin(a), h0)))
            cover = np.zeros((h, w), dtype="float32")
            for j in range(h):
                y = y0 + j * (y1 - y0) / (h - 1)
                for i in range(w):
                    x = x0 + i * (x1 - x0) / (w - 1)
                    if role == "Floor_Wall" and (x * x + (19 + y) ** 2 < 18.91**2 or abs(x) > 8.98):
                        continue
                    pt = Vector((x, y, z + 0.0015))
                    value = 0
                    for d in rays:
                        hit = tree.ray_cast(pt, d, reach)[3]
                        if hit is not None:
                            value += (1 - hit / reach) ** 1.45
                    cover[j, i] = value / samples
            # A small penumbra, retaining the edge directly under feet and appliances.
            plane = Image.fromarray(
                np.rint(255 * np.maximum(0.11, 1.0 - 1.38 * cover) ** 0.4545).astype("uint8")
            )
            image = Image.blend(plane.filter(ImageFilter.GaussianBlur(1.56)), plane, 0.34)
            if role == "Paving_Wall":
                # Square, light aggregate continues below the tables. The
                # width of joints is an estimate from the chair-leg spacing.
                y, x = np.mgrid[y0 : y1 : complex(0, h), x0 : x1 : complex(0, w)]
                grout = np.minimum(abs((x + 0.16) % 0.56 - 0.28), abs((y + 0.10) % 0.56 - 0.28))
                slab = np.cos(np.floor((x + 0.16 + 0.28) / 0.56) * 7.25 + np.floor((y + 0.38) / 0.56) * 5.47)
                value = np.asarray(image) * (0.938 + slab * 0.013 - 0.24 * np.clip(1.0 - grout / 0.012, 0, 1))
                image = np.clip(value, 0, 255).astype("uint8")
            k = offsets[role]
            atlas[k - 6 : k + h + 6, 6 : 18 + w] = np.pad(np.array(image), 6, mode="edge")
        # In game and in Blender, both sample from the same layout.
        for (_, proto, label, _), data in items.items():
            if label != role:
                continue
            assert not proto
            for i, (v, ff, c, tex, sm) in enumerate(data):
                data[i] = (v, ff, c, uv(role, v), sm)
    Image.fromarray(atlas[::-1]).save(output / "contacts.jpg", quality=89, optimize=True)


def ambient(tree):
    """Small utensils, ceramics, snacks and bottles. Shade the crevices
    unreachable by the planar bake, with no extra texture or draw call."""
    rays = []
    for i in range(14):
        a = i * 2.399963
        h = (i + 0.5) / 7 - 1
        r = sqrt(1 - h * h)
        rays.append(Vector((r * cos(a), r * sin(a), h)))
    for (chunk, proto, role, b), data in items.items():
        if (
            proto
            or not chunk.startswith("07")
            or role in planes
            or surface(role) in ("Shade", "Glow", "Case", "Glass", "Leaf", "Lit", "Print", "Tag")
        ):
            continue
        for index, (v, ff, c, tex, sm) in enumerate(data):
            # Avoid applying the same darkening twice on box corners.
            if ff == faces6 and surface(role) not in ("Fine", "Rib"):
                continue
            pts = [Vector(pt) for pt in v]
            mid = sum(pts, Vector()) / len(pts)
            if mid.z < 1.142 or role == "Fine" and mid.y > 3:
                continue
            cols = []
            for i, pt in enumerate(pts):
                edge = (pt - mid).normalized()
                occ = 0
                for ray in rays:
                    if edge.dot(ray) < 0.075:
                        continue
                    d = tree.ray_cast(pt + ray * 0.0015, ray, 0.116)[3]
                    if d is not None:
                        occ += 0.132 * (1 - d / 0.116) ** 1.3
                value = round(max(0.33, 1.0 - occ) * 12) / 12
                rgb = tint(c[i] if isinstance(c, list) else c)
                r, g, blue = [
                    (
                        round(255 * (1.055 * (k * value) ** (1 / 2.4) - 0.055))
                        if k * value > 0.00313
                        else round(3294.6 * k * value)
                    )
                    for k in rgb
                ]
                cols.append((r << 16) + (g << 8) + blue)
            data[index] = (v, ff, cols, tex, sm)


def bake(fast):
    tree = None if fast else bvh()
    exposure(tree, fast)
    if tree:
        ambient(tree)
