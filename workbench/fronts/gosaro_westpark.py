"""Ikebukuro West Park Building · 3-27-12 Nishi-Ikebukuro.

The entrance points across Theatre-dori. Survey tile 413 distinguishes
the low street wing from the long inset part above the outdoor shop.
The current wood soffit and stone piers supersede the old white porch.
"""

from math import pi, sin, cos, ceil
from architecture import frame, wall, light, plaque, seal, window, entry, staff, shutter, vent, H, W
from model import (
    O,
    instance,
    add,
    box,
    pane,
    section,
    sign,
    rod,
    bar,
    site,
    set_finish,
    turn,
    ellipse,
    letters,
    source,
    rng,
)
from ribbon import Ribbon

views = {
    "front": ((5.367, -34.8, 2.19), (7.83, 1.994, 13.63), 62),
    "stair": ((7.91, 1.82, 1.62), (10.56, 2.548, 1.27), 73),
    "detail": ((3.877, -4.698, 1.665), (4.657, 4.579, 1.947), 62),
    "through": ((6.633, 2.434, 1.61), (5.25, 5.944, 1.491), 70),
    "proof": ((42.971, -6.17, 2.73), (10.64, 8.431, 11.04), 55),
}
set_finish("Iron", roughness=0.297, metallic=0.648)
set_finish("Lacquer", roughness=0.218, metallic=0.304)
set_finish("Oak", roughness=0.493)
metal = 0x797B78
smoke = 0x514C47
white = 0xE5E3DA
tile = 0xDFDFD9
sill = 0xA39F97
glass = 0x536779
ash = 0xB47E4E
gold = 0xBC9159
brass = 0x92785C
dark = 0x303238
pine = 0x0A5547
cap = 34.47 - site["level"]

section("W01 · tiled frontage and the two different roof heights")
# The tower chamfers read as narrow tile returns on the front. Across the
# side, a second line of windows starts above the lower wing.
crown = Ribbon(list(range(9, 21)), closed=True)
crown.band(H - 0.14, cap, 0x757878, 0.27, 0.1)
for h in (H + 0.005, cap - 0.646, cap - 0.139):
    crown.band(h, h + 0.086, 0xC4C3BE, -0.018, 0.223, "Iron")
crown.band(cap - 0.04, cap, metal, 0, 0.306, "Iron")
# Flat cap over the high footprint, behind the coping.
Q = [frame(i)[0]() for i in range(9, 21)]
add(
    "Wall",
    0x8A8C89,
    [(x, y, cap - 0.106) for x, y, z in Q] + [(4.76, 21.67, cap - 0.212)],
    [(12, i, (i + 1) % 12) for i in range(12)],
)


def stack(f, w, base, top, floors, n, margin=0.19, bay=3, wide=False):
    inc = (top - base) / floors
    for i in range(floors):
        z = base + inc * i
        lo = z + 0.724
        hi = z + inc - 0.891
        for k in range(n):
            a = margin + (w - 2 * margin) * k / n
            b = margin + (w - 2 * margin) * (k + 1) / n
            m = (a + b) * 0.5
            wall(f, a, b, tile, z, lo, 0.012, 0.311)
            wall(f, a, b, 0xDCDCD7, hi, z + inc, 0.012, 0.311)
            # Narrow projecting sill and shadow line under the white tiles.
            for h, t in ((lo, 0.085), (hi, 0.04)):
                box(f, "Iron", sill, m, 0.092, h, b - a, 0.221, t)
            pane(
                f,
                "Lacquer",
                rng.choice((glass, 0x75838B, 0x435261, 0x607384)),
                m,
                0.158,
                (lo + hi) / 2,
                b - a,
                hi - lo,
            )
            for j in range(bay + 1):
                x = a + (b - a) * j / bay
                if j == 0 and k:
                    continue
                box(f, "Iron", 0x999E9F, x, 0.12, (lo + hi) / 2, 0.066, 0.157, hi - lo)
            if k == 0 or k == n - 1:
                x = (a if k == 0 else b) + (1 if k == 0 else -1) * 0.5 * (b - a) / bay
                if wide or i % 2 == 0:
                    box(f, "Iron", 0x919697, x, 0.062, hi - 0.423, (b - a) / bay, 0.082, 0.048)
                    pane(f, "Wall", 0x87908D, x, 0.154, lo + 0.54, (b - a) / bay - 0.082, 0.948)
            if (i * 3 + k * 5) % 7 == 0:
                for l in range(8):
                    box(f, "Wall", 0xBAB8A9, m, 0.096, hi - 0.057 - l * 0.074, b - a - 0.09, 0.04, 0.047)
        for j in (0, 1):
            x = 0 if not j else w - margin
            wall(f, x, x + margin, white, z, z + inc, 0.003, 0.435)
            box(f, "Wall", 0xB4B2AD, x + margin * 0.54, 0.002, z + 0.5 * inc, 0.018, 0.012, inc)
        for h in (lo - 0.484, hi + 0.583):
            pane(f, "Wall", 0xBDBCB4, w / 2, 0.002, h, w, 0.022)
    # Flush joints on the upper floors. Retain the exposed face at its
    # original depth, omitting the return faces buried in the tile.
    for k in range(ceil(w / 0.554)):
        x = k * 0.554 + 0.168
        for l in range(floors):
            for q in (0.354, inc - 0.415):
                pane(f, "Wall", 0xC9C8C2, x, 0.005, base + l * inc + q, 0.015, 0.646)


stack(O, W, 8.067, cap - 0.09, 7, 1, 1.062, 6, True)
for idx in [10, 11, 13, 15, 17, 18, 19, 20]:
    f, w = frame(idx)
    floor = H if idx in (11, 13, 15, 17, 18) else 7.968 if idx == 10 else H - 0.072
    wall(f, -0.016, w + 0.016, tile, floor, cap - 0.09, 0.011, 0.319)
    # For the narrow returns, tile the seams rather than colouring
    # separate panels. This retains the light trim at a grazing angle.
    for j in range(39):
        pane(f, "Wall", 0xBDBBB4, w / 2, 0.005, floor + (cap - 0.09 - floor) * (j + 0.5) / 39, w, 0.016)
    for j in range(int(w / 0.53)):
        pane(
            f,
            "Wall",
            0xC8C8BF,
            (j + 0.5) * 0.53,
            -0.0015,
            (floor + cap - 0.09) * 0.5,
            0.012,
            cap - 0.09 - floor,
        )
for idx in [12, 14, 16]:
    f, w = frame(idx)
    stack(f, w, H, cap - 0.094, 6, 8 if idx == 12 else 3, 0.28, 3)
# The rear plant room has a higher roof visible from beyond the shops.
box(O, "Wall", 0xA8A69F, -0.97, 17.8, 36.452, 3.269, 5.823, 5.172)
box(O, "Iron", sill, -0.97, 17.8, 39.08, 3.391, 5.967, 0.136)

section("W02 · low rounded corner / window runs / service vehicle bay")
side, D = frame(4)
wing = Ribbon([1, 2, 3, 4], turn=(2, 1.241, 8))
wing.band(3.874, H, 0x586470, 0.188, 0.36)
for h, t in [(3.874, 4.868), (7.224, 8.955), (11.124, H)]:
    wing.band(h, t, tile, 0.018, 0.22)
    wing.band(h, h + 0.094, 0xA8A59C, -0.025, 0.257, "Iron")
    for j in range(1, int((t - h) / 0.23)):
        wing.band(h + j * 0.23, h + 0.017 + j * 0.23, 0xBCBAB6, 0.008, 0.018)
for h, t in [(4.868, 7.224), (8.955, 11.124)]:
    wing.band(h - 0.018, h + 0.037, sill, -0.07, 0.367, "Iron")
    wing.band(t - 0.172, t - 0.135, white, 0.035, 0.147, "Iron")
    for i, (f, w) in enumerate(wing.path):
        n = max(1, round(w / 1.42))
        for j in range(n):
            box(f, "Iron", sill, j * w / n, 0.116, (h + t) * 0.5, 0.076, 0.168, t - h)
            if w > 4:
                pane(
                    f,
                    "Lacquer",
                    rng.choice((glass, 0x7B8581, 0x637278, 0x465667)),
                    w * (j + 0.5) / n,
                    0.169,
                    (h + t) * 0.5,
                    w / n - 0.03,
                    t - h,
                )
            if w > 1 and j % 5 in (0, 4):
                wall(f, w * j / n, w * (j + 1) / n, 0xDDDCD5, h, t, 0.028, 0.2)
    wing.band(h + 0.49, h + 0.535, sill, 0.052, 0.161, "Iron")
for f, w in [frame(i) for i in [5, 6, 7, 8]]:
    wall(f, -0.09, w + 0.087, white, -0.196, H, 0.025, 0.309)
    seal(f, 0, w, 0, H, 0.023, 0xB2B1AD, 0.601, 0.375)
# Service side of the low wing, leading west from the undercroft.
wall(side, 4.74, D, 0xB9B8B2, -0.21, 3.884, 3.27, 0.48)
wall(side, 29.94, D, white, -0.213, 3.884, 0.018, 3.351)
wall(side, 4.74, 18.88, 0xDEDACE, -0.162, 3.884, 0.044, 3.302)
seal(side, 4.75, 18.77, 0.033, 3.867, 0.04, sill, 0.82, 0.412)
staff(side, 11.018, 12.459, 0.014, 0x898B82, 2.4)
vent(side, 15.69, 0.018, 1.489, 2.238, 1.087)
for x in [1.316, 6.626, 13.927, 18.9, 24.854, 29.91, 36.72]:
    box(side, "Wall", 0x7C7870, x, 0.652, 1.879, 1.164, 1.265, 4.126, 0.057)
    light(side, x, 1.771, 3.722, 10)
box(side, "Wall", 0xDDDAD1, 17.572, 2.056, 3.802, 35.409, 4.118, 0.169)
box(side, "Wall", 0x83827E, 20.58, 2.772, -0.091, 38.95, 5.698, 0.278)
shutter(side, 19.552, 24.21, 3.182, 3.004, 0x9B9D98)
shutter(side, 25.466, 29.206, 3.183, 3.04, 0x727676)
for k in range(4):
    box(side, "Glow", 0xFEFAEF, 19.638 + k * 3.013, 1.73, 3.711, 0.09, 2.36, 0.027)
    box(side, "Iron", 0x565757, 19.638 + k * 3.013, 1.73, 3.724, 0.13, 2.46, 0.031)


section("W03 · faceted columns, sawn oak surround and diamond garden")
# The axes and width come directly from the chamfer surveyed at 1b.
# Deliberately set the wall of glass behind the long public porch.
for x in (0.286, W - 0.297):
    box(O, "Wall", tile, x, 0.253, 4.017, 0.584, 0.471, 8.182)
    seal(O, x - 0.286, x + 0.286, 0, 8.09, 0.014, sill, 0.256, 0.176)
wall(O, 0.477, W - 0.432, tile, 7.664, 8.149, 0.029, 1.447)
for i in range(9):
    x = 0.564 + i * 1.081
    box(O, "Wall", 0xBCBAB4, x, 0.022, 7.977, 0.014, 0.035, 0.414)
wall(O, 0.512, W - 0.506, 0x544D45, 5.191, 7.659, 1.453, 0.214)
window(O, 0.504, W - 0.522, 2, 0.814, 5.095, 7.674, sill, slim=0.094)
for x in (2.943, 7.914):
    pane(O, "Wall", 0x9AABA4, x, 1.231, 6.271, 4.83, 2.52)
    plaque(O, "estate", x, 0.845, 6.35, 4.665, 0.872, "Print", 0xAA1F2B)
    for h in (5.638, 7.023):
        box(O, "Wall", 0xBDC6B8, x, 1.199, h, 4.72, 0.051, 0.447)
box(O, "Oak", 0x6F4227, W / 2, 0.646, 4.642, W - 1, 0.873, 1.384)
for j in range(104):
    box(
        O,
        "Oak",
        rng.choice([0x9C643D, 0xA56339, 0xB77B49]),
        0.569 + j * 0.0942,
        0.179,
        4.635,
        0.038,
        0.19,
        1.383,
    )
for msg, x, z, w, h in (
    ("IKEBUKURO", 9.018, 4.832, 2.277, 0.222),
    ("WEST PARK BLDG.", 8.409, 4.496, 3.523, 0.252),
):
    letters(O, msg, x, 0.069, z, w, h, 0xFFF1D7, 0.042)
for y in (0.079, 0.344, 0.619):
    box(O, "Iron", 0x604534, W / 2, y, 5.374, W - 0.942, 0.076, 0.071)
wall(O, 0.534, W - 0.521, 0x603D29, 7.584, 7.731, 0.043, 1.353, "Oak")
for j in range(62):
    box(O, "Oak", ash, 0.571 + 0.158 * j, 0.739, 7.545, 0.052, 1.323, 0.135)
left = O.at(0.608, 0, pi * 0.5)
right = O.at(W - 0.604, 0, pi * 0.5)
wall(left, 0, 7.51, ash, 0.012, 7.59, 0, 0.334, "Oak")
wall(right, 0.021, 0.915, ash, 0.015, 7.61, -0.102, 0.179, "Oak")
for j in range(8):
    for side in [-1, 1]:
        start = max(0, j * 0.952 - (0.09 if side > 0 else 0.8))
        stop = min(7.612, start + 0.924)
        bar(
            left,
            "Iron",
            0x66472F,
            (0.037 if side < 0 else 0.83, -0.008, start),
            (0.823 if side < 0 else 0.039, -0.008, stop),
            0.018,
        )
        bar(
            right,
            "Iron",
            0x66472F,
            (0.037 if side < 0 else 0.779, 0.079, start),
            (0.772 if side < 0 else 0.039, 0.079, stop),
            0.017,
        )
# Stone floor set above the street datum. Keep the pavement open at 1b.
for j in range(23):
    x = 0.584 + j * 0.721
    for k in range(9):
        y = 0.053 + k * 0.714
        if 13 <= j <= 21 and 2 <= k <= 4:
            continue
        if (j > 13 and k == 0) or (j > 14 and k == 1):
            continue
        if j > 21 and k < 4:
            continue
        box(
            O,
            "Wall",
            rng.choice((0xB4B2AC, 0xB6B4AC, 0xB7B6AD)),
            x + 0.36,
            y + 0.357,
            -0.059,
            0.717,
            0.709,
            0.211,
        )
for x in (5.63, 16.589):

    # The broad stone facets narrow in opposite directions. A staggered
    # middle ring lets the diagonal edges catch the light from the street.
    cx, cy = x, 1.316 if x < 7 else 2.113
    tone = (0x9B9895, 0x837C76, 0x98928B, 0x746F6F, 0x88837D, 0xAEA79D, 0x898784, 0xA6A297)
    turn(O, "Wall", 0x575351, cx, cy, 0.034, [(0.592, 0), (0.592, 0.143), (0.58, 0.148)], 8)
    verts = []
    for j, (h, r) in enumerate(((0.178, 0.588), (1.988, 0.636), (3.912, 0.578))):
        for i in range(8):
            a = i * pi * 0.25 + (pi * 0.106 if j == 1 else 0)
            y = h + (0.46 * cos(i * 2.43) if j == 1 else 0)
            verts.append((cx + r * cos(a), cy + r * sin(a), y))
    for i in range(8):
        n = (i + 1) % 8
        add("Wall", tone[i], verts, [(i, n, i + 8), (i + 8, n + 16, i + 16)])
        add("Wall", tone[(i + 3) % 8], verts, [(i + 8, n, n + 8), (i + 8, n + 8, n + 16)])
# Roller channel in the timber soffit, stainless rails and access hatches.
for d in (2.026, 2.121):
    box(O, "Iron", dark, 5.424, d, 3.773, 9.52, 0.054, 0.068)
box(O, "Iron", brass, 5.424, 2.074, 3.794, 9.52, 0.046, 0.03)
for w in (2.525, 8.153):
    box(O, "Oak", 0x886342, w, 2.615, 3.813, 0.614, 0.586, 0.039)
    box(O, "Oak", ash, w, 2.615, 3.797, 0.589, 0.564, 0.019)
    turn(O, "Iron", white, w + 0.464, 2.583, 3.767, [(0.062, 0.001), (0.078, 0.023), (0.068, 0.047)], 10)
for x, y in ((5.844, 0.389), (8.542, 0.533)):
    box(O, "Iron", metal, x, y, 0.043, 0.568, 0.526, 0.023)
    box(O, "Wall", 0xB8B5AE, x, y, 0.054, 0.545, 0.508, 0.009)
    for shift in (-0.202, 0.202):
        box(O, "Iron", sill, x + shift, y, 0.057, 0.049, 0.094, 0.01)
        box(O, "Iron", smoke, x + shift, y, 0.062, 0.011, 0.065, 0.008)
for x in (2.551, 4.667):
    for y in (0.124, 1.488):
        rod(O, "Iron", metal, (x, y, -0.016), (x, y, 0.782), 0.027, 10)
        turn(O, "Iron", sill, x, y, 0.047, [(0.079, 0), (0.073, 0.023), (0.036, 0.027)], 12)
    rod(O, "Iron", metal, (x, 0.124, 0.778), (x, 1.488, 0.778), 0.031, 10)
for j in range(47):
    x = 0.602 + 0.339 * j
    y = 0.035 if x < 10.906 else 1.31
    box(
        O,
        "Oak",
        rng.choice((0xB48459, 0xB48157, 0xBC8C5E)),
        x + 0.169,
        (y + 6.411) * 0.5,
        3.874,
        0.335,
        6.411 - y,
        0.136,
    )
for k in range(9):
    for y in (1.547, 3.131):
        light(O, 1.02 + k * 1.793, y, 3.803, 23 if k % 2 == 1 else 0, r=0.076)


# Green diamond, planted relief following the left side of the vestibule.
# Folded leaf clusters on a common backing. Render two sprays with
# alternating tips, each linked into the two wall gardens. The front
# plane stays clear of the brushed letters even at the largest size.
def bunch(v):
    greens = (0x375733, 0x769449, 0x587734, 0x3C723A, 0x5D793B, 0x96A957)
    for i in range(17):
        a = i * 2.39996 + v * 0.903
        r = 0.117 * (i / 17) ** 0.704
        dx, dz = cos(a), sin(a)
        px, pz = dx * r, dz * r
        b = a + sin(i * 1.811) * 0.581
        h = 0.029 + 0.036 * cos(i * 0.723) ** 2
        w = h * (0.33 + 0.13 * cos(i * 0.42))
        u, t = cos(b) * h, sin(b) * h
        x, z = -sin(b) * w, cos(b) * w
        y = -0.055 + 0.027 * sin(i * 3.11 + a)
        pts = [
            (px - u * 0.46, y + 0.031, pz - t * 0.46),
            (px + x, y + 0.008, pz + z),
            (px + u, y - 0.013, pz + t),
            (px - x, y + 0.012, pz - z),
            (px, y - 0.007, pz),
        ]
        add("Leaf", greens[(i + v) % len(greens)], pts, [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)])


def spray(f, i, x, y, z):
    instance(
        "Ivy sprig " + str(i % 2),
        f.at(x, y, 0.197 * sin(i * 2.737), z),
        lambda: bunch(i % 2),
        0.938 + 0.137 * cos(i * 1.561),
    )


f = left
diamond = [
    f(0.278, -0.029, 1.612),
    f(1.778, -0.029, 0.227),
    f(3.278, -0.029, 1.612),
    f(1.778, -0.029, 2.995),
]
add("Twill", 0x344E32, diamond, [(0, 1, 2, 3)])
for i in range(205):
    a = rng.uniform(-0.71, 0.71)
    b = rng.uniform(-0.71, 0.71)
    spray(f, i, 1.778 + a + b, -0.108, 1.61 + (a - b) * 0.911)
    ellipse(
        f,
        "Twill",
        rng.choice([0x647B42, 0x2F502F, 0x556D36, 0x244637, 0x53703D]),
        1.778 + a + b,
        -0.061 - rng.random() * 0.032,
        1.61 + (a - b) * 0.911,
        0.12,
        0.058,
        0.123,
        5,
    )
letters(f, "IKEBUKURO", 1.778, -0.248, 1.793, 1.212, 0.128, 0xF3EAD2, 0.035)
letters(f, "WEST PARK", 1.778, -0.248, 1.592, 1.381, 0.131, 0xF3EAD2, 0.035)
# Distinct projecting outdoor-store panel and horizontal signs within.
box(O, "Iron", smoke, 0.272, -0.18, 4.024, 0.821, 0.51, 6.78, 0.027)
sign(O, "peak", 0.272, -0.442, 4.028, 0.763, 6.734, "Lit")
for y in (1.41, 3.771, 6.877):
    box(O, "Iron", dark, 0.272, 0.154, y, 0.572, 0.366, 0.088)
# Wall-set station sign on the first chamfer. The white panels are
# opaque. Through views belong to the shop-window module only.
g, L = frame(1)
# The white return follows the chamfer. The sign is raised on its
# own shallow mounting box, leaving a white frame around the blue face.
box(g, "Wall", tile, 0.693, -0.009, 2.923, 1.321, 0.117, 1.373)
rail = g.at(0.699, -0.228, -0.179)
plaque(rail, "rail", 0, 0, 2.947, 0.852, 0.868, "Lit", 0xE4E3DE, 0.251, 0.088)

section("W04 · underground concourse return, handrails and notice panels")
# Cut is defined in the same local coordinates in junctionAccess.ts.
# Section through the short flight visible under the covered passage.
stairwell = (10.391, 1.605, 16.074, 3.51)
for y, dy in [(1.594, 0.188), (3.509, -0.188)]:
    box(O, "Wall", 0x7C7771, 12.908, y, -1.239, 6.249, 0.225, 4.075)
    box(O, "Iron", 0xA19A91, 12.908, y, 0.829, 6.265, 0.226, 0.069)
    rod(O, "Iron", metal, (9.919, y + dy, 0.815), (10.459, y + dy, 0.815), 0.031, 8)
    rod(O, "Iron", metal, (10.459, y + dy, 0.815), (15.848, y + dy, -2.139), 0.032, 8)
    # Wall brackets follow the inner rail, with a short elbow under
    # the grip. End supports clear the nosings and the return wall.
    for x in (10.013, 10.821, 12.396, 14.011, 15.728):
        h = 0.815 - max(0, x - 10.459) * 2.954 / (15.848 - 10.459)
        rod(O, "Iron", sill, (x, y, h - 0.082), (x, y + dy, h - 0.082), 0.018)
        rod(O, "Iron", metal, (x, y + dy, h - 0.082), (x, y + dy, h), 0.017)
for i in range(19):
    x = 10.269 + i * 0.292
    y = 0.047 - i * 0.161
    tread = (0xA19A8E, 0x90887B, 0x837B6E, 0x766F67, 0x6A6259)[min(i // 2, 4)]
    # Put the slip strip at the exposed lip, not against the next
    # riser. The last tread continues to the wall at the foot.
    extra = 0.36 if i == 18 else 0
    box(O, "Wall", tread, x + extra / 2, 2.55, y - 0.135, 0.304 + extra, 1.821, 0.261)
    if i < 18:
        box(O, "Iron", 0x45403B, x + 0.078, 2.55, y - 0.002, 0.015, 1.814, 0.008)
        box(O, "Iron", sill, x + 0.113, 2.55, y, 0.045, 1.818, 0.013)
box(O, "Wall", 0x50493F, 16.123, 2.546, -1.393, 0.252, 2.096, 4.382)
box(O, "Wall", 0x776E66, 13.633, 3.782, 1.955, 7.173, 0.337, 3.791)
# A reveal over the steps and a metal frame below the return.
for i in range(4):
    x = 14.091 + i * 0.596
    box(O, "Iron", 0x535457, x, 3.588, 2.284, 0.051, 0.103, 2.87)
    if i < 3:
        pane(O, "Lacquer", 0x4E6065, x + 0.293, 3.599, 2.245, 0.586, 2.693)
        box(O, "Oak", 0xAC8F61, x + 0.298, 3.524, 1.973, 0.612, 0.085, 0.056)
        pane(O, "Wall", 0x92A7A4, x + 0.293, 3.589, 3.43, 0.535, 0.123)
        pane(O, "Wall", 0x708183, x + 0.293, 3.588, 1.339, 0.535, 0.729)
seal(O, 10.23, 15.92, -1.861, 0.76, 3.383, 0x665E58, 0.788, 0.581)
for u in (10.016, 11.473, 12.918, 14.364, 15.765):
    for d in (1.481, 3.613):
        box(O, "Iron", 0x484443, u, d, -0.085, 0.019, 0.021, 1.701)
# The rail follows the top of the stone along the street as well as
# the descending flight on the inner face.
rod(O, "Iron", metal, (10.087, 1.576, 0.993), (15.993, 1.576, 0.993), 0.022, 8)
for i in range(6):
    x = 10.113 + 1.171 * i
    rod(O, "Iron", sill, (x, 1.576, 0.847), (x, 1.576, 0.998), 0.019, 7)

box(O, "Wall", 0x958B77, 10.036, 2.512, -0.055, 0.174, 2.159, 0.196)
# The ceiling-facing return of the corner pier over exit 1b.
wall(g, -0.035, L + 0.045, tile, -0.095, 3.912, 0.063, 0.192)
# The wall beside the flight carries a compact directory in a bronze
# surround. Green pockets sit high and low, clear of the rail.
wall(O, 10.231, 13.765, smoke, 0.863, 3.81, 3.522, 0.102)
for k in range(7):
    x = 10.298 + k * 0.55
    box(O, "Iron", 0x725135, x, 3.476, 2.273, 0.038, 0.076, 2.776)
for z in (0.935, 1.53, 2.066, 2.648, 3.519):
    box(O, "Oak", ash, 11.958, 3.461, z, 3.364, 0.113, 0.046)
for k in range(94):
    x = 10.447 + rng.random() * 3.082
    hi = k % 2 and x < 11.434
    z = 2.789 + rng.random() * 0.612 if hi else 1.09 + 0.317 * rng.random()
    spray(O, k, x, 3.426, z)
    ellipse(
        O,
        "Twill",
        rng.choice([0x304B2E, 0x354826, 0x416030, 0x6D7647]),
        x,
        3.444,
        z,
        0.124,
        0.037,
        0.115,
        5,
    )
plaque(O, "way", 12.612, 3.409, 3.082, 1.783, 0.781, "Lit", brass)
plaque(O, "block", 11.943, 3.401, 2.339, 3.163, 0.463, "Lit", ash)
plaque(O, "summit", 11.183, 3.402, 1.798, 1.386, 0.35, "Print", ash)
for i in range(2):
    plaque(O, "tenant", 12.36 + 0.758 * i, 3.41, 1.806, 0.687, 0.411, "Print", ash)
plaque(O, "listing", 10.517, 1.447, 0.434, 0.498, 0.611, "Print", brass)
plaque(O, "way", 11.467, 1.447, 0.442, 1.168, 0.557, "Print", brass)
for y in (1.468, 3.373):
    for i in range(9):
        box(O, "Iron", 0x635E5B, 9.897 + i * 0.679, y, 0.409, 0.016, 0.023, 0.741)
for y in (1.787, 3.321):
    rod(O, "Iron", metal, (9.951, y, 0.025), (9.951, y, 0.821), 0.028, 8)
    turn(O, "Iron", sill, 9.951, y, 0.044, [(0.046, 0), (0.044, 0.028)], 8)
    for i in range(4):
        x = 10.57 + i * 1.404
        z = 0.779 - (x - 10.459) * 0.548
        rod(O, "Iron", metal, (x, y, z), (x, y, z - 0.405), 0.023, 6)
        rod(O, "Iron", metal, (x, y, z - 0.405), (x, y + (0.101 if y > 3 else -0.101), z - 0.405), 0.021, 6)
# Low studs flush with the stone at the head of the descent.
for i in range(4):
    for j in range(32):
        turn(
            O, "Iron", 0x938D80, 9.369 + 0.057 * i, 1.614 + 0.06 * j, 0.048, [(0.017, 0), (0.012, 0.006)], 6
        )
for i in range(6):
    h = 0.438 - 0.538 * i
    box(O, "Iron", 0x2F2D29, 15.985, 2.552, h, 0.052, 1.751, 0.033)
    for side in (-1, 1):
        box(O, "Wall", 0x776E64, 15.985, 2.552 + side * 0.854, h - 0.247, 0.054, 0.046, 0.47)
# A shallow return with a pair of recessed tubes. The landing is
# intentionally outside the playable volume, below the public pavement.
for i in range(4):
    box(O, "Iron", 0x67625B, 15.973, 1.83 + i * 0.48, 0.641, 0.067, 0.018, 0.392)
for i in range(12):
    box(O, "Iron", 0x363234, 15.956, 2.55, 0.489 + i * 0.025, 0.036, 1.624, 0.011)
for i in range(2):
    box(O, "Iron", dark, 15.994, 2.553, 0.28 - i * 0.498, 0.054, 1.617, 0.159)
    housing = 0.276 - i * 0.498
    box(O, "Glow", 0xFFF4CD, 15.95, 2.553, housing, 0.046, 1.467, 0.042)
    for side in (-1, 1):
        box(O, "Iron", sill, 15.939, 2.553 + side * 0.756, housing, 0.075, 0.048, 0.092)
        box(O, "Iron", metal, 15.934, 2.553, housing + side * 0.046, 0.066, 1.517, 0.018)
for x in (1.369, 2.253, 8.961):
    plaque(O, "listing", x, 4.316, 1.361, 0.832, 1.469, "Lit", gold)


section("W05 · outdoor outfitter, recessed passage and cash desk")
# The inner aisle holds the glass well behind the street. Even with the
# shutters down on the outfitter the route to the underground stays lit.
wall(O, 0.587, 10.338, 0x6B655D, 3.567, 5.249, 4.427, 9.94)
wall(O, 0.593, 0.787, 0xEEE7D4, -0.087, 3.819, 4.431, 9.997)
wall(O, 10.139, 10.339, 0xE1D7C2, -0.095, 3.835, 3.959, 10.367)
wall(O, 0.628, 10.152, 0xCEC0A7, -0.169, 3.715, 14.235, 0.216)
box(O, "Wall", 0xD6CFBD, 5.485, 10.542, -0.063, 9.44, 8.432, 0.216)
for x in (1.027, 2.99, 5.752, 8.414, 9.891):
    for y in (6.891, 9.635, 12.472):
        box(O, "Iron", sill, x, y, 3.449, 0.143, 2.36, 0.067)
        box(O, "Glow", 0xFFFAEA, x, y, 3.409, 0.109, 2.312, 0.031)
        if x in (1.027, 5.752, 8.414):
            source(O, x, y, 3.371, (x, y, 0.855), 67, 1.436, (1, 0.908, 0.817))
for j in range(7):
    box(O, "Wall", 0xF2EAD9, 5.461, 5.186 + j * 1.378, 3.518, 9.384, 1.368, 0.111)
# Seam and threshold, solid jambs, wood lining, fixed and sliding leaves.
for x in (0.859, 4.423, 7.217, 9.982):
    box(O, "Oak", ash, x, 4.488, 1.905, 0.282, 0.527, 3.792, 0.013)
    box(O, "Iron", brass, x, 4.448, 0.18, 0.294, 0.552, 0.288)
window(O, 0.947, 4.304, 2, 4.442, 0.207, 2.876, sill)
window(O, 7.357, 9.862, 2, 4.442, 0.209, 2.876, sill)
entry(O, 4.551, 7.071, 4.472, 2.878, sill, True, film=True)
wall(O, 0.853, 10.186, smoke, 2.883, 3.813, 4.428, 0.275)
plaque(O, "hike", 5.434, 4.203, 3.313, 9.055, 0.442, "Lit", pine, 0.236, 0.028)
for x in (2.278, 5.819, 8.546):
    box(O, "Iron", metal, x, 4.243, 3.642, 0.022, 0.022, 0.248)
for x, y, a in [(7.949, 4.948, 0.253), (9.649, 6.491, -pi * 0.5)]:
    g = O.at(x, y, a)
    box(g, "Iron", smoke, 0, 0, 0.093, 0.587, 0.491, 0.065)
    box(g, "Iron", sill, 0, 0, 1.111, 0.046, 0.056, 2.066)
    plaque(g, "alpine", 0, -0.049, 1.431, 0.717, 1.143, "Print", dark)
for x in (1.372, 2.252, 8.961):
    box(O, "Iron", metal, x, 4.395, 0.343, 0.057, 0.054, 0.542)
    box(O, "Iron", gold, x, 4.396, 0.103, 0.496, 0.381, 0.096)
    box(O, "Iron", metal, x, 4.389, 2.24, 0.036, 0.029, 0.324)
    box(O, "Iron", metal, x, 4.386, 2.483, 0.847, 0.051, 0.045)


# Shop hours stand on a steel trolley, outside the fixed window. The
# foot and its little wheels occupy the same clear tile as the collision.
u = 3.672
v = 4.164
box(O, "Iron", metal, u, v, 0.153, 0.827, 0.432, 0.047, 0.007)
for i in (-1, 1):
    for j in (-1, 1):
        a = u + i * 0.306
        b = v + j * 0.162
        rod(O, "Iron", dark, (a - 0.021, b, 0.09), (a + 0.02, b, 0.09), 0.044, 10)
        rod(O, "Iron", sill, (a - 0.023, b, 0.09), (a + 0.023, b, 0.09), 0.022, 9)
        box(O, "Iron", brass, a, b + 0.021, 0.132, 0.061, 0.035, 0.043)
for i in (-0.36, 0.36):
    box(O, "Iron", sill, u + i, v, 0.942, 0.043, 0.063, 1.568)
plaque(O, "trail", u, v - 0.039, 1.015, 0.685, 1.401, "Print", metal, 0.065, 0.012)
# The illuminated timber recess and a single red banner run over the
# aisle. Keep all the suspended fittings above 2.39 m. Vertical rods
# land at the beam, not in the opening between ceiling panels.
for x in (4.05, 7.214):
    box(O, "Oak", 0xCE9A62, x, 8.829, 3.323, 0.123, 7.156, 0.187)
    for i in range(4):
        light(O, x + (-0.379 if x < 5.6 else 0.36), 5.913 + i * 1.725, 3.453, 0, r=0.081)
for i in range(10):
    y = 5.277 + i * 0.789
    box(O, "Oak", 0xCC985B, 5.632, y, 3.316, 3.041, 0.097, 0.154)
    if i % 2 == 0:
        for x in (4.372, 6.893):
            box(O, "Iron", brass, x, y, 3.222, 0.078, 0.116, 0.041)
            light(O, x, y, 3.197, 0, c=0xFFF6DE, r=0.059)
    if i < 9:
        for x in (4.72, 6.54):
            box(O, "Glow", 0xFFF8E5, x, y + 0.396, 3.414, 0.563, 0.615, 0.014)
y = 5.277 + 3 * 0.789
box(O, "Oak", ash, 5.631, y, 3.18, 2.861, 0.173, 0.122)
for i in range(16):
    spray(O, i + 61, 4.428 + 0.16 * i, y - 0.089, 3.145 + sin(i * 2.3) * 0.019)
for x in (4.706, 6.559):
    box(O, "Iron", sill, x, y, 3.001, 0.011, 0.016, 0.261)
# One painted sheet formed from two adjoining UVs.
box(O, "Iron", white, 5.632, y, 2.671, 2.696, 0.048, 0.54)
for x in (4.96, 6.304):
    sign(O, "cut", x, y - 0.028, 2.671, 1.344, 0.528, "Print")
plaque(O, "summit", 5.379, 14.184, 2.548, 5.652, 0.767, "Lit", pine)
# Timber ledge and deep till to the side, outside the main walk-in path.
till = O.at(9.714, 6.414, -pi / 2)
box(till, "Oak", ash, -1.099, -0.813, 0.544, 1.826, 0.625, 0.96, 0.023)
box(till, "Iron", brass, -1.099, -0.82, 0.111, 1.832, 0.632, 0.108)
box(till, "Oak", 0xDBAF83, -1.099, -0.825, 1.045, 1.917, 0.681, 0.071, 0.014)
for k in range(5):
    box(till, "Oak", 0xAE7946, -1.973 + 0.435 * k, -1.129, 0.585, 0.026, 0.032, 0.881)
box(till, "Iron", dark, -1.272, -0.796, 1.13, 0.472, 0.361, 0.087, 0.009)
box(till, "Iron", dark, -1.272, -0.796, 1.283, 0.046, 0.074, 0.238)
box(till, "Iron", 0x292A2E, -1.272, -0.798, 1.449, 0.447, 0.049, 0.285, 0.009, -0.12)
box(till, "Lacquer", 0x48555C, -1.272, -0.83, 1.449, 0.417, 0.011, 0.236, 0, -0.12)
box(till, "Lacquer", 0xF2ECDA, -0.837, -0.761, 1.177, 0.214, 0.248, 0.196, 0.011)
box(till, "Wall", 0xAFA89B, -0.837, -0.768, 1.277, 0.151, 0.018, 0.017)


# Point of sale. A reader tilts towards customers, while the main
# screen faces the clerk. Trail bottles ring the short side of the till.
box(till, "Iron", 0x474643, -1.795, -1.002, 1.119, 0.176, 0.219, 0.071, 0.009)
box(till, "Lacquer", 0x466578, -1.795, -1.039, 1.178, 0.159, 0.144, 0.037, 0, -0.237)
for j in range(3):
    for i in range(3):
        box(
            till,
            "Wall",
            0xAFB6B3,
            -1.839 + i * 0.044,
            -1.047 + j * 0.023,
            1.199 - j * 0.005,
            0.034,
            0.018,
            0.006,
        )
for i in range(4):
    x = -0.294 - i * 0.097
    turn(
        till,
        "Iron",
        (0x427372, 0x536785, 0xB84733, 0xF4B845)[i],
        x,
        -0.924,
        1.078,
        [(0.04, 0), (0.042, 0.179), (0.027, 0.207)],
        9,
    )
    turn(till, "Twill", dark, x, -0.924, 1.285, [(0.029, 0), (0.031, 0.026)], 8)
    pane(till, "Wall", 0xE7DEC8, x, -0.967, 1.168, 0.049, 0.022)

section("W06 · alpine boots, pack suspension and footwear bench")


def boot(c):
    # A wrapped rand, collar, lace stays and tread; the shaft is offset
    # toward the heel and the toe rises clear of the shelf.
    for x in [-0.039, 0.041]:
        for k in range(4):
            box(O, "Twill", dark, x, 0.096 - 0.069 * k, 0.008, 0.031, 0.052, 0.016)
    ellipse(O, "Twill", 0x323437, 0, -0.011, 0.035, 0.074, 0.164, 0.031, 8)
    ellipse(O, "Twill", c, 0, -0.014, 0.084, 0.071, 0.156, 0.067, 8)
    ellipse(O, "Twill", c, 0, 0.063, 0.132, 0.072, 0.074, 0.09, 8)
    ringcol = 0xB6A374 if c == 0x335465 else 0x473831
    turn(O, "Twill", ringcol, 0, 0.067, 0.191, [(0.068, 0), (0.072, 0.015), (0.063, 0.03)], 8)
    turn(O, "Twill", dark, 0, 0.067, 0.218, [(0.052, 0), (0.052, 0.005)], 8)
    for j in range(3):
        a = -0.084 + 0.032 * j
        z = 0.132 + 0.015 * j
        bar(O, "Twill", 0xF5D395, (-0.039, a, z), (0.039, a + 0.038, z + 0.013), 0.008)
        bar(O, "Twill", 0xE6C799, (0.039, a, z), (-0.039, a + 0.038, z + 0.013), 0.008)
    bar(O, "Twill", 0x3F3732, (0.003, 0.13, 0.172), (0.003, 0.136, 0.232), 0.018)


def pack(c):
    # Shaped ripstop body on a contrasting yoke, flap and bungee cord.
    ellipse(O, "Twill", 0x383635, 0, 0.01, 0.274, 0.198, 0.123, 0.271, 7)
    ellipse(O, "Twill", c, 0, -0.052, 0.314, 0.186, 0.127, 0.267, 7)
    ellipse(O, "Twill", c, 0, -0.146, 0.25, 0.136, 0.079, 0.162, 6)
    ellipse(O, "Twill", c, 0, -0.041, 0.506, 0.193, 0.149, 0.101, 6)
    for k in (-1, 1):
        ellipse(O, "Twill", 0x383B3F, k * 0.166, -0.05, 0.194, 0.055, 0.092, 0.106, 6)
        bar(O, "Twill", dark, (k * 0.112, -0.192, 0.151), (k * 0.089, -0.184, 0.473), 0.021)
        box(O, "Twill", 0x878171, k * 0.095, -0.191, 0.383, 0.03, 0.018, 0.043)
        bar(O, "Twill", white, (k * 0.077, -0.213, 0.314), (-k * 0.077, -0.216, 0.185), 0.006)
    box(O, "Twill", 0xEEE1BB, 0, -0.192, 0.51, 0.068, 0.011, 0.022)
    bar(O, "Twill", dark, (-0.059, 0.018, 0.565), (-0.043, 0.028, 0.661), 0.02)
    bar(O, "Twill", dark, (0.059, 0.018, 0.565), (0.043, 0.028, 0.661), 0.02)
    bar(O, "Twill", dark, (-0.043, 0.028, 0.661), (0.043, 0.028, 0.661), 0.02)


# A full run of shoes left of the central aisle. Stack boxes under the
# shelves and leave a few empty slots between display pairs.
bootcol = (0x335465, 0xBA6E38, 0x60564C)
shoewall = O.at(0.804, 5.317, pi / 2)
for k in range(7):
    box(shoewall, "Iron", metal, k * 1.14, 0, 1.36, 0.045, 0.089, 2.56)
for j in range(3):
    for k in range(16):
        x = 0.203 + k * 0.426
        box(
            shoewall,
            "Twill",
            rng.choice((0xAE8850, 0xD9AE76, 0x656B56)),
            x,
            -0.209,
            0.177 + 0.158 * j,
            0.418,
            0.337,
            0.151,
        )
        pane(shoewall, "Wall", white, x - 0.089, -0.379, 0.183 + 0.158 * j, 0.176, 0.069)
for j in range(4):
    z = 0.603 + j * 0.441
    box(shoewall, "Oak", ash, 3.42, -0.239, z, 6.937, 0.451, 0.037)
    box(shoewall, "Glow", 0xFFF6EA, 3.42, -0.41, z - 0.024, 6.74, 0.017, 0.015)
    for k in range(14):
        if (j + k * 3) % 13 == 4:
            continue
        x = 0.184 + 0.491 * k
        c = bootcol[(j + 2 * k) % 3]
        instance(
            "Trek %x" % c,
            shoewall.at(x, -0.248, -0.846 + rng.random() * 0.46, z + 0.019),
            lambda: boot(c),
            rng.uniform(0.89, 1.023),
        )
        pane(shoewall, "Wall", white, x + 0.086, -0.467, z, 0.109, 0.035)
for x, y, n in ((2.956, 5.663, 3), (2.773, 8.847, 4), (6.682, 10.497, 5), (7.943, 5.547, 3)):
    z = 1.933
    for xx in [x - 0.243, x + n * 0.521 - 0.255]:
        box(O, "Iron", dark, xx, y, z * 0.5, 0.054, 0.057, z)
        box(O, "Iron", dark, xx, y, 0.099, 0.096, 0.497, 0.081)
    for j in range(2):
        h = 1.861 - 0.791 * j
        box(O, "Iron", sill, x + n * 0.261 - 0.252, y, h, n * 0.521, 0.045, 0.039)
        for k in range(n):
            xx = x + k * 0.519
            c = rng.choice([0xC55C33, 0x096874, 0xBF9047, 0x465263])
            angle, scale = rng.uniform(-0.23, 0.23), rng.uniform(0.925, 1.019)
            instance(
                "Summit %x" % c,
                O.at(xx, y, angle, h - 0.655 * scale),
                lambda: pack(c),
                scale,
            )
            # The tag is tied to a buckle. Its location follows the
            # size and yaw of the bag even on the low hanging rail.
            tag = O.at(xx, y, angle, h - 0.655 * scale)
            bar(
                tag,
                "Twill",
                dark,
                (-0.095 * scale, -0.19 * scale, 0.384 * scale),
                (-0.139, -0.242, 0.288),
                0.007,
            )
            pane(tag, "Wall", white, -0.139, -0.242, 0.231, 0.081, 0.123)
            pane(tag, "Wall", c, -0.139, -0.244, 0.262, 0.068, 0.019)
            pane(tag, "Wall", dark, -0.139, -0.244, 0.206, 0.044, 0.012)
    box(O, "Oak", ash, x + n * 0.261 - 0.252, y, 0.23, n * 0.514, 0.578, 0.05)
for k in range(3):
    x = 2.636 + k * 0.59
    for y in (7.006, 7.378):
        box(O, "Oak", ash, x, y, 0.246, 0.061, 0.064, 0.383)
box(O, "Twill", 0x5E563A, 3.226, 7.187, 0.481, 1.357, 0.486, 0.126, 0.023)
for j in range(13):
    x = 1.518 + j * 0.631
    box(O, "Oak", ash, x, 14.012, 1.133, 0.047, 0.368, 2.271)
    for k in range(5):
        z = 0.246 + k * 0.389
        box(O, "Oak", gold, x + 0.31, 14.012, z, 0.613, 0.373, 0.036)
        for l in range(3):
            box(
                O,
                "Twill",
                rng.choice([smoke, ash, pine, gold, 0x86402A, 0x333544, 0xAAAB81]),
                x + 0.146 + l * 0.172,
                13.993,
                z + 0.134,
                0.164,
                0.225,
                0.233,
            )

# Short accessories stand between packs and footwear. Maintain the
# central aisle and the space a customer needs in front of the till.
section("W07 · small goods")
for x in (7.688, 8.411):
    box(O, "Oak", ash, x, 9.117, 1.032, 0.702, 0.08, 1.895)
    box(O, "Oak", ash, x, 9.082, 0.116, 0.718, 0.534, 0.128)
    for j in range(4):
        h = 0.461 + j * 0.39
        box(O, "Iron", sill, x, 9.037, h + 0.188, 0.692, 0.049, 0.023)
        for i in range(4):
            u = x - 0.255 + i * 0.17
            c = (0xC08830, 0x64685E, 0xB54B34, 0x31595F, 0x363C47)[(3 * i + j) % 5]
            box(O, "Iron", dark, u, 8.947, h + 0.167, 0.012, 0.18, 0.012)
            box(O, "Wall", white, u, 8.941, h + 0.108, 0.147, 0.028, 0.121)
            box(O, "Twill", c, u, 8.914, h - 0.031, 0.131, 0.087, 0.198, 0.006)
            pane(O, "Wall", white, u, 8.868, h - 0.059, 0.074, 0.04)
            pane(O, "Wall", dark, u, 8.921, h + 0.121, 0.128, 0.028)

# Low pole corral parallel to the merchandise aisle. Full and collapsed
# lengths alternate. Cups on the base and the comb rail both hold the
# lower shaft. The fitting bench remains accessible from the shoe wall.
section("W08 · walking equipment")
box(O, "Oak", gold, 4.286, 7.079, 0.145, 0.41, 1.354, 0.171)
for y in (6.445, 7.719):
    box(O, "Iron", metal, 4.109, y, 0.648, 0.059, 0.054, 1.025)
    box(O, "Iron", metal, 4.226, y, 0.755, 0.236, 0.041, 0.031)
box(O, "Iron", smoke, 4.185, 7.082, 0.832, 0.049, 1.302, 0.054)
box(O, "Iron", sill, 4.346, 7.082, 0.757, 0.027, 1.302, 0.027)
for j in range(10):
    if j == 4:
        continue
    y = 6.531 + 0.121 * j
    t = 1.158 + 0.387 * abs(cos(j * 1.11))
    c = (0xBA4933, 0x2F6264, 0x4D4F53, 0xA6854B, 0x80A33C)[(j // 2) % 5]
    turn(O, "Iron", dark, 4.262, y, 0.218, [(0.042, 0), (0.036, 0.049), (0.016, 0.054)], 7)
    turn(O, "Iron", metal, 4.262, y, 0.263, [(0.011, 0), (0.013, 0.372), (0.019, 0.379)], 6)
    turn(O, "Iron", c, 4.262, y, 0.633, [(0.019, 0), (0.014, 0.046), (0.015, t - 0.71)], 7)
    turn(
        O,
        "Twill",
        dark,
        4.262,
        y,
        t,
        [(0.027, -0.094), (0.023, 0.027), (0.034, 0.066), (0.039, 0.093), (0.028, 0.105)],
        8,
    )
    bar(O, "Twill", dark, (4.284, y, t + 0.072), (4.369, y, t - 0.094), 0.01)
    bar(O, "Twill", dark, (4.369, y, t - 0.094), (4.325, y, t - 0.181), 0.01)
    bar(O, "Twill", dark, (4.325, y, t - 0.181), (4.283, y, t + 0.033), 0.01)
    if j % 3 != 2:
        box(O, "Twill", white, 4.262, y - 0.021, t - 0.153, 0.086, 0.016, 0.119, 0, -0.12)
        pane(O, "Twill", c, 4.262, y - 0.041, t - 0.129, 0.077, 0.022)
for x in (4.185, 4.352):
    for y in (6.504, 7.658):
        box(O, "Iron", dark, x, y, 0.057, 0.091, 0.08, 0.081)
# Remnant rack at the back. The jackets are pinned to a rail at their
# neck seam. Each column has its own colour break and sleeve volume.
for x in (2.159, 4.676):
    box(O, "Iron", sill, x, 11.607, 0.94, 0.053, 0.058, 1.778)
    box(O, "Iron", smoke, x, 11.607, 0.067, 0.107, 0.562, 0.071)
box(O, "Iron", sill, 3.417, 11.607, 1.829, 2.572, 0.042, 0.03)
for j in range(12):
    if j == 5:
        continue
    f = O.at(2.326 + j * 0.199, 11.603, -1.265 + sin(1.662 * j) * 0.094)
    c = (0xB94F35, 0x3D4959, 0x48606E, 0xA3926D, 0xE09D22, 0x46644D)[j // 2]
    h = 0.797 + 0.092 * cos(2.448 * j)
    box(f, "Iron", metal, 0, 0, 1.762, 0.015, 0.015, 0.116)
    ellipse(f, "Twill", c, 0, 0, 1.562, 0.22, 0.068, 0.155, 6)
    box(f, "Twill", c, 0, 0, 1.561 - h * 0.5, 0.373, 0.107, h, 0.026)
    for a in (-1, 1):
        bar(f, "Twill", c, (a * 0.174, -0.011, 1.575), (a * 0.255, -0.024, 1.614 - h), 0.109)
    box(f, "Iron", sill, 0, -0.061, 1.533 - h * 0.5, 0.007, 0.014, h - 0.071)
    box(f, "Twill", white, 0.066, -0.074, 1.421, 0.053, 0.013, 0.034)

# A short, shop-specific gondola seen end-on from the entrance. Leave the
# route to the till clear on the east and give the door an open landing.
section("W09 · trail accessories and end display")
shelf = O.at(7.093, 7.285, -pi / 2)
box(shelf, "Iron", 0xDDD9C9, 0, 0, 0.149, 1.262, 0.57, 0.165)
box(shelf, "Iron", 0xD5D1C2, 0, 0.011, 1.024, 1.221, 0.036, 1.658)
for x in (-0.607, 0, 0.607):
    box(shelf, "Iron", metal, x, 0, 1.006, 0.027, 0.067, 1.781)
    for y in (-0.213, 0.213):
        box(shelf, "Iron", dark, x, y, 0.061, 0.041, 0.058, 0.041)
# Colour-coded sleeves, heel reinforcement, folded toes and Euro-hooks.
palette = (0xDF9A29, 0x768238, 0xCA4638, 0x244057, 0x257B86, 0x928A7A, 0x3C4355)
for row in range(4):
    h = 1.804 - row * 0.321
    for side in (-1, 1):
        box(shelf, "Iron", metal, 0, 0.043 * side, h, 1.214, 0.026, 0.018)
        rack = shelf.at(0, 0, 0 if side == -1 else pi)
        for slot in range(10):
            if (row * 7 + slot * 3 + side) % 29 == 0:
                continue
            u = -0.54 + slot * 0.12
            tone = palette[(slot // 2 + 3 * row + side) % 7]
            band = palette[(row + 2 * slot + 3) % 7]
            box(rack, "Iron", dark, u, -0.163, h, 0.009, 0.216, 0.01)
            height = 0.185 + 0.018 * sin(slot * 6.112 + row * 2.31)
            d = -0.24 + 0.042 * ((slot + row) % 3)
            box(rack, "Twill", tone, u, d, h - 0.048 - height / 2, 0.099, 0.048, height)
            pane(rack, "Twill", band, u, d - 0.025, h - 0.116, 0.098, 0.023)
            pane(rack, "Twill", 0xE6D391, u, d - 0.025, h - 0.098, 0.098, 0.006)
            pane(rack, "Twill", 0x2E3540, u, d - 0.025, h - height - 0.023, 0.099, 0.041)
            box(rack, "Wall", 0xEEECE1, u, d, h - 0.041, 0.103, 0.053, 0.099)
            pane(rack, "Wall", band, u, d - 0.029, h - 0.039, 0.088, 0.024)
            pane(rack, "Wall", dark, u, d - 0.029, h - 0.063, 0.054, 0.009)
    box(shelf, "Iron", white, 0, 0, h - 0.285, 1.254, 0.565, 0.019)
# Small bins of bright rolled pouches, with a horizontal price rail.
for side in (-1, 1):
    rack = shelf.at(0, 0, 0 if side == -1 else pi)
    for j in range(9):
        u = (j - 4) * 0.132
        box(rack, "Twill", palette[(j + side * 3) % 7], u, -0.16, 0.342, 0.124, 0.222, 0.218)
        pane(rack, "Twill", white, u, -0.272, 0.367, 0.119, 0.059)
        pane(rack, "Twill", dark, u, -0.274, 0.371, 0.064, 0.019)
    for x in (-0.609, 0.609):
        box(rack, "Iron", metal, x, -0.156, 0.301, 0.019, 0.278, 0.025)
        box(rack, "Iron", metal, x, -0.212, 0.255, 0.019, 0.019, 0.096)
    for h in (0.305, 1.872):
        box(rack, "Iron", sill, 0, -0.291, h, 1.25, 0.013, 0.054)
        for k in range(5):
            pane(rack, "Wall", white, (k - 2) * 0.242, -0.299, h, 0.108, 0.049)
            pane(rack, "Wall", dark, (k - 2) * 0.242, -0.301, h, 0.049, 0.012)
box(shelf, "Oak", 0xEBDBBF, 0, 0, 1.892, 1.255, 0.601, 0.025)
# Endcap: bottles with a narrow screw top and a paper waist label.
for sx in (-0.22, 0.22):
    box(O, "Iron", metal, 7.093 + sx, 6.576, 0.838, 0.029, 0.158, 1.604)
    box(O, "Iron", dark, 7.093 + sx, 6.553, 0.056, 0.043, 0.124, 0.045)
for j in range(5):
    h = 0.146 + j * 0.324
    box(O, "Oak", ash, 7.093, 6.532, h, 0.55, 0.252, 0.026)
    box(O, "Iron", white, 7.093, 6.411, h + 0.015, 0.554, 0.024, 0.062)
    for k in range(4):
        x = 6.897 + k * 0.13
        pane(O, "Wall", 0xBE3428, x, 6.397, h + 0.013, 0.072, 0.023)
        if j == 4 and k == 2:
            continue
        b = h + 0.013
        tone = palette[(j * 2 + k // 2) % 7]
        t = 0.216 + 0.021 * sin(3 * j + k * 0.64)
        turn(O, "Iron", tone, x, 6.508, b, [(0.044, 0), (0.054, 0.021), (0.054, t - 0.025), (0.033, t)], 8)
        turn(O, "Wall", white, x, 6.508, b, [(0.055, 0.077), (0.055, 0.133)], 8)
        turn(O, "Iron", dark, x, 6.508, b + t, [(0.037, 0), (0.037, 0.036)], 8)
        pane(O, "Wall", tone, x, 6.452, b + 0.103, 0.056, 0.017)
