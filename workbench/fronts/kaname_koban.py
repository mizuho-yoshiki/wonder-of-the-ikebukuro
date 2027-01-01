"""Ikebukuro Futamata Koban.

A curved counter window and two sweeps of glazed white tile with a glass-block
return towards each street follow the irregular lot.
The public counter is visible from both sidewalks.
"""

from math import ceil, cos, sin, pi, tau
from random import Random
from architecture import H, frame, wall, light, plaque, day
from kaname_south import run, slab, curves, cylinder_arc, casing, tube
from model import (
    O,
    add,
    bar,
    box,
    rod,
    turn,
    pane,
    grid,
    section,
    set_finish,
    sign,
    site,
    source,
    ellipse,
    shade,
    artuv,
)


views = {
    "front": ((2.338, -11.835, 1.594), (0.322, 2.114, 3.036), 38),
    "detail": ((1.362, -4.182, 1.57), (0.771, 0.951, 1.517), 54),
    "north": ((12.374, -0.284, 1.616), (2.051, 2.991, 2.948), 54),
    "south": ((-10.008, -0.271, 1.782), (-0.206, 3.38, 3.019), 56),
    "police": ((4.93, -1.549, 1.59), (3.017, 1.213, 0.803), 47),
    "roof": ((11.224, -5.891, 12.726), (0.389, 3.495, 3.809), 45),
}
P = site["outline"]
N, nw = frame(1)
S, sw = frame(2)
silver, steel, trim, coal = 0xC1C2BE, 0x9B9B97, 0x797A7A, 0x333637
ink, ivory, milk, tile = 0x24262A, 0xD4D2CA, 0xF2F2EB, 0xE2E2D9
gold, police, beacon = 0xCAA559, 0x0C4164, 0xD20F19
pitch = 0.057
set_finish("Iron", roughness=0.213, metallic=0.782)
set_finish("Wall", roughness=0.655)
set_finish("Lacquer", roughness=0.235, metallic=0.113)
set_finish("Glass", roughness=0.106, metallic=0.035)
rng = Random(1992)
# Circle fitted to the seven survey vertices of the canopy, not the
# entrance sill. The glass and the waist wall are recessed under it.
cx, cy = 0.727, 3.07
centre = cx, cy
A, B = -0.935, 1.224
r = 3.08
door1, door2 = -0.066, 0.432
sill = 0.831
lintel = 2.316


def on_arc(a, radius, z=0):
    return cx + radius * sin(a), cy - radius * cos(a), z


def tangent(a, radius, z=0):
    x, y, _ = on_arc(a, radius)
    return O.at(x, y, a, z)


def arc(a, b, radius, t, z, h, c, role="Iron", n=20):
    cylinder_arc(O, centre, a, b, radius, t, z, h, c, role, n)


# Thin geometry for each grout line caused pronounced moiré on the phone.
# Unwrap the two curved elevations by true arc length. One filtered patch
# shares the existing Print atlas with the signs, adding no material or draw.
def porcelain(x, z):
    if not (0 <= min(x, z) and max(x, z) <= 48 * pitch):
        raise ValueError(("Tile coordinates outside the padded patch", x, z))
    # artuv maps [0,1] between texel centres (#0 ... #511) in this
    # 512 px patch, leaving the half pixel handling to model.artuv.
    return artuv("porcelain", (15.5 + x * 10 / pitch) / 511, (15.5 + z * 10 / pitch) / 511)


def tiled_face(f, start, w, base, h1, h2):
    if w <= 0 or min(h1, h2) <= base:
        raise ValueError(("Empty tile strip", w, base, h1, h2))
    # The final course follows the unequal heights of the two eaves.
    # End full vertical runs on a grout joint. The wall is already split at
    # each bend. Carry the horizontal phase across its straight segments.
    cols = max(ceil(w / (46 * pitch)), ceil(abs(h2 - h1) / (14 * pitch)))
    span = 32 * pitch
    for k in range(cols):
        x, dx = k * w / cols, w / cols
        low = min(h1 + (h2 - h1) * t / w for t in (x, x + dx))
        stops = [i * span for i in range(max(1, ceil((low - base) / span - 1e-8)))]
        phase = (start + x) % pitch
        for j, z in enumerate(stops):

            def top(u, j=j, stops=stops, x=x, dx=dx):
                if j + 1 < len(stops):
                    return stops[j + 1]
                return h1 - base + (h2 - h1) * (x + dx * u) / w

            grid(
                "Print",
                tile,
                1,
                1,
                lambda u, v, x=x, dx=dx, z=z, top=top: f(x + dx * u, 0, base + z + v * (top(u) - z)),
                uvfn=lambda u, v, phase=phase, dx=dx, z=z, top=top: porcelain(
                    phase + dx * u, v * (top(u) - z)
                ),
            )


section("01 · Plinth, recessed glazing and the open counter")
# Floors extend only to the centre-line of the curved footings, leaving
# enough room for the drain strip and the rounded metal kick plates.
front = [on_arc(A + (B - A) * i / 25, r - 0.252)[:2] for i in range(26)]
slab(O, front + [P[i] for i in (7, 8, 9, 10, 11, 12, 13, 15, 16)], -0.201, 0.073, 0x938F86)
for a, b in ((A, door1), (door2, B)):
    n = 14 if a == A else 12
    if a == A:
        arc(a, b, r - 0.213, 0.199, -0.183, sill, tile, "Wall", n)
        grid(
            "Print",
            tile,
            n,
            1,
            lambda u, v: on_arc(a + (b - a) * u, r - 0.206, -0.183 + v * (sill + 0.183)),
            uvfn=lambda u, v: porcelain(u * (b - a) * (r - 0.206), v * (sill + 0.183)),
            smooth=True,
        )
        arc(a, b, r - 0.184, 0.231, sill - 0.025, sill + 0.025, silver, "Iron", n)
    else:
        arc(a, b, r - 0.216, 0.118, -0.104, 0.153, steel, "Iron", n)
        arc(a, b, r - 0.20, 0.134, 0.151, 0.193, silver, "Iron", n)
    grid(
        "Glass",
        0xA4B7AE,
        n,
        1,
        lambda u, v: on_arc(a + (b - a) * u, r - 0.285, (sill if a == A else 0.187) * (1 - v) + lintel * v),
        smooth=True,
    )
    for ratio in (0.004, 0.513, 0.998):
        f = tangent(a + (b - a) * ratio, r - 0.287)
        z = sill if a == A else 0.188
        box(f, "Iron", silver, 0, 0, (z + lintel) / 2, 0.025, 0.045, lintel - z, 0.002)
    if a == A:
        # Rounded oak counter and a separate inner writing ledge.
        arc(a, b, r - 0.321, 0.517, 0.728, 0.782, 0xCABBA1, "Wall", n)
        arc(a, b, r - 0.801, 0.044, 0.681, 0.791, trim, "Iron", n)
        arc(a + 0.149, b - 0.038, r - 0.528, 0.151, 0.093, 0.718, 0xD1D5CE, "Wall", n)
        sign(tangent(-0.349, r - 0.29), "police", 0, 0.001, 1.166, 0.32, 0.096)
        plaque(
            tangent(-0.182, r - 0.257), "aed", 0, -0.018, 1.055, 0.205, 0.246, "Print", ivory, 0.025, 0.005
        )
# Two independent metal jambs and a curved rim. The door is kept shut.
for alpha in (door1, door2):
    f = tangent(alpha, r - 0.251)
    box(f, "Iron", silver, 0, 0, 1.207, 0.076, 0.149, 2.304, 0.007)
    box(f, "Iron", 0x616568, 0, 0.081, 1.207, 0.04, 0.018, 2.274)
arc(door1, door2, r - 0.192, 0.147, 0.002, 0.133, steel)
arc(door1, door2, r - 0.194, 0.076, 0.142, 0.168, silver)
grid(
    "Glass",
    0x9EAFAD,
    12,
    1,
    lambda u, v: on_arc(door1 + (door2 - door1) * u, r - 0.302, 0.141 + v * 2.16),
    smooth=True,
)
arc(door1, door2, r - 0.23, 0.086, 2.186, 2.267, silver)
arc(door1, door2, r - 0.211, 0.064, 0.169, 0.203, silver)
g = tangent(door2 - 0.047, r - 0.271)
tube(g, "Iron", steel, [(0, 0, 0.758), (0, -0.072, 0.758), (0, -0.072, 1.312), (0, 0, 1.312)], 0.018, 9)
for z in (0.756, 1.311):
    rod(g, "Iron", silver, (0, -0.021, z), (0, 0.031, z), 0.032, 9)
f = tangent(0.192, r - 0.228)
box(f, "Iron", silver, 0, -0.169, 2.334, 1.555, 0.546, 0.076, 0.009)
box(f, "Iron", 0xB3AEA5, 0, -0.416, 2.368, 1.59, 0.034, 0.087, 0.005)
for x in (-0.658, 0.658):
    bar(f, "Iron", trim, (x, -0.377, 2.391), (x, 0.017, 2.619), 0.032)
# A bright metal visor wraps the curved returns and shadows a small porch.
for z, h, rr, t, col, mat in (
    (2.266, 2.303, r - 0.152, 0.391, trim, "Iron"),
    (2.303, 2.376, r, 0.573, 0x979797, "Iron"),
    (2.376, 2.711, r + 0.026, 0.641, 0xBBB9B2, "Iron"),
    (2.711, 2.742, r + 0.036, 0.501, 0xC9C7C0, "Iron"),
    (2.741, 2.769, r - 0.012, 0.056, steel, "Iron"),
):
    arc(A, B, rr, t, z, h, col, mat, 34)
for alpha in (A + 0.044, B - 0.049):
    g = tangent(alpha, r + 0.037)
    box(g, "Iron", ink, 0, -0.018, 2.507, 0.13, 0.101, 0.333, 0.015)
    box(g, "Letter", beacon, 0, -0.097, 2.507, 0.087, 0.115, 0.291, 0.027)
    for j in (-1, 0, 1):
        box(g, "Lacquer", 0x8B2025, 0, -0.155, 2.507 + j * 0.075, 0.097, 0.007, 0.004)
# Custom curved lettering, paired external lamps and the raised brass star.
grid("Print", 0xEAEBE9, 18, 1, lambda u, v: on_arc(-0.128 + u * 0.642, r + 0.03, 2.401 + v * 0.129), "plate")
g = tangent(0.195, r + 0.038)
rod(g, "Iron", gold, (0, -0.104, 2.61), (0, 0.019, 2.61), 0.057, 10)
for j in range(10):
    a = tau * j / 10
    n = 0.104 if j % 2 == 0 else 0.078
    add(
        "Iron",
        gold,
        [
            g(0.018 * cos(a), -0.118, 2.609 + 0.018 * sin(a)),
            g(n * cos(a - 0.203), -0.055, 2.609 + n * sin(a - 0.203)),
            g(n * cos(a), -0.091, 2.609 + n * sin(a)),
            g(n * cos(a + 0.203), -0.055, 2.609 + n * sin(a + 0.203)),
        ],
        [(0, 1, 2), (0, 2, 3)],
    )
for a in (-0.377, 0.077, 0.409, 0.812):
    g = tangent(a, r - 0.093)
    rod(g, "Iron", trim, (0, 0.034, 2.746), (0, -0.037, 2.86), 0.013, 7)
    rod(g, "Iron", coal, (0, -0.038, 2.856), (0, -0.121, 2.824), 0.045, 10)
    rod(g, "Glow", 0xFFE6BF, (0, -0.121, 2.824), (0, -0.126, 2.818), 0.038, 10)
source(O, 1.361, -1.31, 3.106, (1.037, 0.203, 2.48), 39, 1.5, (1, 0.832, 0.667), "Station name")

section("02 · The high curved roof and the south saddle")


# The ground silhouette contains a projecting canopy (1–7). Only the two
# taller volumes continue to the roof. Construct the curved painted soffit
# and fascia as separate surfaces, including the exposed sheet-metal drip.
def skin(points, base, offset=0.086):
    # Counterclockwise exterior, upper edge includes the curve of the roof.
    start = 0
    for p, q in zip(points, points[1:]):
        f, w = run(p, q)
        top1, top2 = p[2] - 0.112, q[2] - 0.112
        tiled_face(f, start, w, base, top1, top2)
        start += w
        add(
            "Iron",
            steel,
            [f(u, d, h) for u, h in ((0, top1), (w, top2)) for d in (0, -offset)],
            [(0, 1, 3, 2)],
        )
        # A sloping folded lip at each edge.
        bar(f, "Iron", silver, (0, -offset, top1 + 0.051), (w, -offset, top2 + 0.051), 0.108, 0.043)


def cap(points, centre):
    count = len(points)
    add("Iron", 0x9B9D9D, points + [centre], [(count, i, (i + 1) % count) for i in range(count)])
    tube(O, "Iron", 0xC8C9C6, points + [points[0]], 0.035, 6)


top = H - 0.112
# A concave leading edge wraps from the west apex to the Kaname facade.
leading = curves(
    [
        (*P[10], H),
        (-2.24, 4.35, H - 0.086),
        (-0.91, 3.294, H - 0.367),
        (*P[0], top - 0.28),
        (1.665, 2.431, top - 0.516),
        (2.92, 2.047, top - 0.579),
        (*P[8], top - 0.422),
    ],
    10,
)
skin(leading, 2.68)
rear = [leading[-1], (*P[9], top - 0.422), leading[0]]
skin(rear[1:], 0.058)
skin([leading[0], (*P[11], 5.044)], 0.058)


# Ruled metal roof, with a raised longitudinal seam every third panel.
def surface(i, v):
    u = i / (len(leading) - 1)
    far = [x * (1 - u) + y * u for x, y in zip(leading[0], rear[1])]
    x, y, z = [a * (1 - v) + b * v for a, b in zip(leading[i], far)]
    return x, y, z - 0.258 * u * sin(v * pi)


for i in range(1, len(leading)):
    if i == 1:
        fan = [leading[0]] + [surface(i, j / 10) for j in range(11)]
        add("Iron", 0xBFBDB6, fan, [(0, j, j + 1) for j in range(1, 11)])
    else:
        grid("Iron", 0xBFBDB6, 1, 10, lambda u, v: surface(i - 1 + round(u), v), smooth=True)
    if i % 3 == 0:
        tube(O, "Iron", 0x858785, [surface(i, j / 10) for j in range(11)], 0.022, 6)
tube(O, "Iron", 0xC5C6BE, leading + [rear[1], leading[0]], 0.036)
tube(O, "Iron", 0xD3D5CF, [surface(i, 0.548) for i in range(len(leading))], 0.012)
for j in range(5):
    f = N.at(0.537 + j * 0.712, 0.19)
    box(f, "Iron", trim, 0, 0, top - 0.355, 0.579, 0.105, 0.065)
    box(f, "Iron", silver, 0, 0, top - 0.316, 0.513, 0.092, 0.025)
# Lower free-form leaf above the front desk and the return facing Rikkyo.
leaf = curves([(*P[1], top - 0.497), (-1.274, 1.55, 5.904), (-0.583, 2.551, 5.641), (*P[0], 5.451)], 11)
skin(leaf, 2.704)
back = curves([(*P[12], 5.211), (-3.652, 4.75, 4.781), (-3.062, 3.181, 4.813), (*P[13], 5.407)], 10)
inner = curves([back[-1], (-2.062, 3.047, 5.206), (-1.958, 3.716, 5.484), (*P[16], 5.631)], 7)
skin(inner, 0.075)
skin([(*P[11], 5.044), back[0]], 0.042)
# Only the outer portion rises at the break. Inner sector ends in the return.
skin([inner[-1], (*P[1], top - 0.497)], 2.685)
cap([back[-1], *inner[1:], *leaf, (*P[11], 5.044), *back[:-1]], (-1.928, 4.389, 5.188))
tube(O, "Iron", steel, back, 0.082, 8)

# The front drum has a solid top and a narrow strip of glazed tile at
# either end of the crescent. Close the sightline at the two junctions.
slab(
    O,
    [on_arc(A + (B - A) * i / 32, r - 0.043)[:2] for i in range(33)] + [P[8], P[9], P[10], P[16]],
    2.306,
    2.695,
    0x969793,
)
for a, b in ((on_arc(B, r - 0.281), P[8]), (P[16], on_arc(A, r - 0.278))):
    f, w = run(a, b)
    wall(f, 0, w, tile, 0.048, 2.74, 0.003, 0.184)
    tiled_face(f, 0, w, 0.075, 2.714, 2.714)
wall(N, 0, nw, 0x898D86, 0.052, 2.329, 0.173, 0.146)
wall(S, 0, sw, 0xB4B3AB, 0.064, 2.011, 0.035, 0.118)

section("03 · Two glass-block elevations and the public street map")


# Each perforated face is set behind proud tile piers. A second transparent
# plane in front of the block field catches the street without giving a
# view through the wall. The small hinged lights interrupt the pattern.
def blocks(f, w, cols, rows, bottom, high, tone, lights=(), peak=None):
    mod = (w - 0.327) / cols
    step = (high - bottom) / rows
    for x in (0.079, w - 0.079):
        wall(f, x - 0.079, x + 0.079, tile, 0.023, high + 0.112, -0.009, 0.156)
        tiled_face(f.at(x - 0.078, -0.014), 0, 0.156, 0.034, high + 0.076, high + 0.076)
    uv = [
        artuv("block", 0.5 + u * d, 0.5 + v * d)
        for d in (0.5, 0.423)
        for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))
    ]
    for j in range(rows):
        z = bottom + (j + 0.5) * step
        for i in range(cols):
            x = 0.163 + (i + 0.5) * mod
            if peak and z + step * 0.48 > peak(i / cols):
                continue
            if any(l <= i < l + 3 and k <= j < k + 3 for l, k in lights):
                continue
            c = rng.choice(tone)
            # The curved shoulder of each square is one ring of lighter
            # vertices. The inset face remains visibly recessed from the joint.
            outer = [
                f(x + u * mod * 0.471, 0.012, z + v * step * 0.471)
                for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))
            ]
            inner = [
                f(x + u * mod * 0.417, 0.002, z + v * step * 0.417)
                for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))
            ]
            add(
                "Lit",
                [0x67736B, 0x81928A, 0xC9D0C3, 0xA4B1AD] + [c] * 4,
                outer + inner,
                [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)],
                uv=uv,
            )
    for l, k in lights:
        x, z = 0.163 + (l + 1.5) * mod, bottom + (k + 1.5) * step
        casing(f, x, -0.001, z, mod * 3, step * 3, silver, 0.048, 0.17)
        pane(f, "Upper_Wall", 0x767771, x, 0.031, z, mod * 2.64, step * 2.63)
        box(f, "Iron", trim, x, -0.044, z + step * 1.335, mod * 2.636, 0.09, 0.041)
    for j in range(0, rows, 6):
        box(f, "Iron", 0x868884, w / 2, -0.005, bottom + step * j, w - 0.294, 0.041, 0.021)
    if not peak:
        for column in (14, 19):
            box(
                f,
                "Iron",
                0x888F86,
                0.163 + column * mod,
                -0.005,
                (bottom + high) / 2,
                0.019,
                0.039,
                high - bottom,
            )
    pane(f, "Case", 0xCAD6CA, w / 2, -0.021, (bottom + high) / 2, w - 0.322, high - bottom)
    wall(f, 0, w, 0xB4B6AB, -0.202, bottom, 0.003, 0.209)
    for x in (0.159, w - 0.159):
        box(f, "Iron", steel, x, 0.012, (bottom + high) / 2, 0.044, 0.085, high - bottom + 0.087)
    box(f, "Iron", steel, w / 2, 0.012, high, w - 0.259, 0.09, 0.042)


nh = top - 0.627
wall(N, 0, nw, 0xB2B0A4, 0.017, nh + 0.184, 0.034, 0.196)
blocks(N, nw, 20, 29, 0.357, nh, (0xB6C2B5, 0xBBC5B9, 0xC0C9BA, 0xABBAB1), ((15, 4), (15, 20)))
box(N, "Iron", steel, nw / 2, 0, nh + 0.169, nw + 0.111, 0.229, 0.108, 0.006)
sh = 4.819
wall(S, 0.024, sw - 0.037, 0xB2B1AC, 0.047, 4.827, 0.044, 0.185)
blocks(S, sw, 16, 18, 1.691, sh, (0xB5C0BB, 0xC3C8BD, 0xBCC3AD), peak=lambda t: sh - 0.20 * sin(pi * t))
for p, q in zip(back, back[1:]):
    g, w = run(p, q)
    add("Iron", 0xC5C3B6, [g(0, 0, 4.748), g(w, 0, 4.748), g(w, 0, q[2]), g(0, 0, p[2])], [(0, 1, 2, 3)])
# Lower civic information case with two independent inset panels, keys,
# an overhead lamp and drop shadows from the outer rim.
box(S, "Iron", steel, 1.914, -0.077, 1.003, 2.497, 0.246, 1.152, 0.015)
for x, w, key in ((1.306, 1.218, "noticeboard"), (2.537, 1.125, "streetmap")):
    casing(S, x, -0.229, 1.021, w, 1.09, silver, 0.044, 0.068)
    sign(S, key, x, -0.208, 1.021, w - 0.074, 1.005)
    pane(S, "Glass", 0xBCCAC6, x, -0.235, 1.021, w - 0.072, 1.002)
    rod(S, "Iron", trim, (x + w * 0.405, -0.271, 0.591), (x + w * 0.405, -0.212, 0.591), 0.021)
box(S, "Iron", trim, 2.889, -0.113, 1.851, 0.149, 0.291, 0.121, 0.011)
rod(S, "Iron", silver, (2.784, -0.264, 1.85), (2.974, -0.269, 1.854), 0.048)
box(S, "Glow", 0xDFECCD, 2.88, -0.278, 1.808, 0.148, 0.039, 0.024)
source(S, 1.894, -1.649, 1.87, (1.68, 0, 1.029), 31, 1.55, (0.88, 0.95, 1), "Street notices")
# Rounded concrete landing above the service recess. A ribbed screen conceals
# the condenser without taking over the public notice board beneath.
arc_points = curves([(-1.652, 0.24), (-1.203, -0.135), (0.181, -0.249), (0.978, 0.026)], 16)
slab(S, arc_points + [(1.026, 0.845), (-1.301, 1.276)], 2.239, 2.547, 0xA8A398)
for a, b in zip(arc_points, arc_points[1:]):
    g, w = run(S(*a), S(*b))
    box(g, "Iron", steel, w / 2, 0.103, 3.347, w + 0.003, 0.039, 0.033)
    box(g, "Iron", trim, w / 2, 0.103, 2.91, w + 0.003, 0.039, 0.017)
    for k in range(5):
        box(g, "Iron", 0xB8B6AC, (k + 0.5) * w / 5, 0.095, 2.939, 0.015, 0.023, 0.821)
box(S, "Iron", 0x938F85, -0.18, 0.517, 2.815, 1.11, 0.606, 0.506, 0.015)
wall(S, -1.634, 0.041, 0x555451, -0.055, 2.338, 0.635, 0.092)
for x in (-1.111, 0.181):
    turn(
        S,
        "Iron",
        steel,
        x,
        -0.182,
        0,
        [(0.074, 0.011), (0.074, 0.052), (0.044, 0.076), (0.044, 0.696), (0.04, 0.707)],
        10,
    )
    turn(S, "Iron", 0xBBA346, x, -0.182, 0, [(0.046, 0.468), (0.046, 0.523)], 10)
tube(
    S,
    "Iron",
    steel,
    [(-1.111 + i * 1.292 / 12, -0.182, 0.601 - 0.248 * sin(i * pi / 12)) for i in range(13)],
    0.009,
    5,
)

section("04 · Public counter, porch lights and wall notices")
# Give the street view a shallow room. The deeper part of the building is
# unseen behind a partition. Details are limited to the public counter area.
wall(O, -1.56, 4.23, 0xC9CFC3, 0.072, 2.338, 2.972, 0.137)
for x in (-1.154, 2.019, 3.614):
    box(O, "Iron", 0xA0A397, x, 2.955, 1.171, 0.033, 0.056, 2.161)
box(O, "Iron", trim, 1.644, 2.938, 0.123, 4.431, 0.041, 0.095)
wall(O, -1.533, -1.378, 0xBBC5BB, 0.069, 2.319, 1.502, 1.593)
wall(O, 3.107, 3.337, 0xBFC3BC, 0.078, 2.325, 1.714, 1.345)
box(O, "Twill", 0x535751, 1.234, 1.117, 0.081, 1.376, 0.982, 0.016, 0.003)
for x in (-0.511, 0.655, 2.103):
    box(O, "Wall", ivory, x, 1.799, 2.288, 0.647, 0.612, 0.069, 0.007)
    box(O, "Glow", 0xE1F4EA, x, 1.799, 2.248, 0.568, 0.538, 0.015)
    source(O, x, 1.79, 2.184, (x, 1.232, 0.501), 44, 0.698, (0.899, 1, 0.96), "Counter light")
for a in (-0.58, -0.264, 0.554, 1.021):
    x, y, _ = on_arc(a, r - 0.393)
    light(O, x, y, 2.283, 7, day, 0.049)
plaque(O, "noticeboard", 2.559, 2.852, 1.451, 0.803, 0.543, "Print", trim, 0.116, 0.029)
plaque(O, "streetmap", -0.534, 2.867, 1.495, 0.944, 1.142, "Print", steel, 0.114, 0.02)
# Radius returns to a short angled writing desk with a pen and small tray.
f = tangent(-0.49, r - 0.675)
box(f, "Wall", 0x6F736D, -0.137, 0.538, 0.408, 0.918, 0.601, 0.681, 0.016)
box(f, "Wall", 0xDFD9C8, -0.136, 0.529, 0.774, 0.954, 0.721, 0.046, 0.013)
for i in range(3):
    box(f, "Object", 0xF6F5F2, 0.076, 0.652, 0.805 + 0.006 * i, 0.214, 0.308, 0.006)
turn(f, "Iron", trim, -0.339, 0.553, 0.8, [(0.029, 0), (0.039, 0.102), (0.038, 0.11)], 9)
for j in range(4):
    rod(
        f,
        "Fine",
        ink,
        (-0.34, 0.549, 0.874),
        (-0.336 + 0.031 * cos(j * pi / 2), 0.552 + 0.032 * sin(j * pi / 2), 0.983),
        0.005,
        5,
    )
box(f, "Wall", steel, -0.644, 0.084, 0.804, 0.357, 0.243, 0.041, 0.006)
for i in (-1, 1):
    box(f, "Iron", silver, -0.644, 0.083 + i * 0.119, 0.843, 0.358, 0.012, 0.033)
for x in (2.441, 2.934):
    box(O, "Iron", steel, x, 2.298, 0.372, 0.47, 0.631, 0.58, 0.003)
    for j in range(3):
        box(O, "Wall", 0xB7BDB5, x, 1.967, 0.207 + 0.19 * j, 0.44, 0.039, 0.173, 0.003)
        box(O, "Iron", trim, x, 1.939, 0.232 + 0.19 * j, 0.187, 0.033, 0.027, 0.002)
box(O, "Wall", 0xDCDBCA, 2.684, 2.243, 0.703, 1.032, 0.794, 0.051, 0.006)
for j in range(5):
    box(O, "Object", ivory, 2.511, 2.107, 0.735 + 0.016 * j, 0.29 - 0.012 * j, 0.302, 0.013)
# Exterior call lights mounted above the glass blocks at each end.
for g, x in ((S, 3.044), (N, 0.36)):
    box(g, "Iron", trim, x, -0.081, 2.812, 0.536, 0.165, 0.211, 0.017)
    box(g, "Glow", 0x9EBC99, x, -0.168, 2.811, 0.483, 0.03, 0.127, 0.008)
    for i in (-1, 1):
        box(g, "Iron", steel, x + 0.219 * i, -0.174, 2.812, 0.013, 0.025, 0.144)
# The hollow inside of the southern service leaf closes above the step.
wall(S, -1.567, 0.044, 0x797366, 2.424, 4.927, 0.758, 0.148)
wall(S, -1.563, -1.416, 0xB8B6AC, 0.049, 4.707, 0.274, 0.61)
for u in (-1.567, -0.873):
    rod(S, "Iron", trim, (u, 0.194, 0.014), (u, 0.194, 2.279), 0.034, 8)
box(S, "Wall", 0x6F6557, -0.727, 0.439, 0.122, 1.377, 0.633, 0.233, 0.006)
box(S, "Iron", 0x5F5E5A, -0.811, 0.588, 1.079, 0.629, 0.216, 1.583, 0.023)
for i in range(6):
    box(S, "Iron", 0x73746A, -0.811, 0.47, 1.636 - i * 0.045, 0.427, 0.029, 0.026)
box(S, "Iron", 0xC8C5BB, -0.697, 0.453, 1.147, 0.19, 0.063, 0.218, 0.004)
# Short, drooping conduits under the curved parapet.
for x in (0.032, 0.124):
    tube(
        S,
        "Iron",
        0x5F5B50,
        [
            (x, 0.198, 4.738),
            (x, -0.064, 4.61),
            (x + 0.11, -0.117, 4.437),
            (x + 0.052, -0.084, 4.13),
            (x + 0.123, -0.116, 3.898),
            (x + 0.119, -0.029, 3.051),
        ],
        0.014,
        6,
    )
box(S, "Iron", trim, 0.125, -0.097, 4.511, 0.206, 0.237, 0.274, 0.014)
for i in range(4):
    box(S, "Iron", 0x726F61, 0.128, -0.219, 4.447 + 0.041 * i, 0.139, 0.044, 0.018)

section("05 · White utility bicycles")


# The two 26-inch wheels have independent tyre, rim, truing spokes and hub.
# The rear carrier holds the low white writing box visible in the 2026 view.
def bicycle(f):
    rim = 0xB2B7B6
    paint = 0xF0EFE3
    rubber = 0x282828

    def pin(p, q, r=0.01, c=steel, role="Iron", n=6):
        rod(f, role, c, p, q, r, n)

    def loop(points, r=0.012, c=paint, role="Iron"):
        tube(f, role, c, points, r, 7)

    for side in (-1, 1):
        x, z = side * 0.532, 0.333

        def ring(radius, thick, colour, n):
            grid(
                "Iron" if colour == rim else "Object",
                colour,
                28,
                n,
                lambda u, v: f(
                    x + cos(u * tau) * (radius + thick * cos(v * tau)),
                    thick * sin(v * tau),
                    z + sin(u * tau) * (radius + thick * cos(v * tau)),
                ),
                smooth=True,
            )

        ring(0.309, 0.024, rubber, 6)
        ring(0.283, 0.012, rim, 5)
        pin((x, -0.076, z), (x, 0.076, z), 0.022, rim, n=9)
        for k in range(24):
            a = k * tau / 24
            pin(
                (x + 0.276 * cos(a), 0, z + 0.276 * sin(a)),
                (x, 0.042 * (-1) ** k, z),
                0.0023,
                trim,
                "Fine",
                4,
            )

        # Half-round painted fenders with small struts to each hub.
        def curve(u, v):
            a = -0.409 + 2.556 * u
            return f(
                x + (0.361 - 0.016 * (2 * v - 1) ** 2) * sin(a) * side,
                0.04 * (2 * v - 1),
                z + (0.361 - 0.016 * (2 * v - 1) ** 2) * cos(a),
            )

        grid("Iron", silver, 14, 4, curve, smooth=True)
        for d in (-1, 1):
            pin((x, d * 0.051, z), (x + side * 0.357, d * 0.034, z + 0.026), 0.005)
            if side < 0:
                pin((x, d * 0.047, z), (x - 0.128, d * 0.094, 0.759), 0.007)
                pin((x, d * 0.047, z), (x + 0.104, d * 0.094, 0.759), 0.006)
        # Low kickstand tied to the rear axle and clear of the mudguard.
        if side < 0:
            loop(
                [
                    (x, -0.078, z),
                    (x - 0.119, -0.157, 0.027),
                    (x - 0.16, -0.143, 0.009),
                    (x - 0.177, 0.11, 0.009),
                    (x - 0.142, 0.125, 0.039),
                    (x, 0.079, z),
                ],
                0.008,
                trim,
            )

    # Twin step-through lower frame, seat post and fork.
    for d in (-1, 1):
        pin((-0.539, 0.052 * d, 0.339), (-0.124, d * 0.033, 0.296), 0.014, paint)
        pin((-0.539, 0.052 * d, 0.348), (-0.217, d * 0.026, 0.701), 0.012, paint)
        loop(
            [
                (0.532, 0.053 * d, 0.332),
                (0.471, 0.048 * d, 0.365),
                (0.411, 0.047 * d, 0.568),
                (0.361, 0.031 * d, 0.716),
                (0.358, 0, 0.747),
            ],
            0.013,
        )
    loop([(-0.117, 0, 0.292), (-0.069, 0, 0.308), (0.328, 0, 0.563), (0.361, 0, 0.679)], 0.024)
    loop([(-0.171, 0, 0.445), (-0.081, 0, 0.438), (0.307, 0, 0.646), (0.347, 0, 0.758)], 0.018)
    pin((-0.117, 0, 0.264), (-0.221, 0, 0.748), 0.021, paint)
    pin((-0.221, 0, 0.743), (-0.233, 0, 0.837), 0.014)
    ellipse(f, "Object", 0x302B29, -0.205, 0, 0.838, 0.125, 0.087, 0.043, 10)
    # Single-speed drive case and both offset pedals. Narrow decal separated
    # from the bike frame so it remains legible against the white paint.
    box(f, "Iron", paint, -0.308, -0.063, 0.316, 0.43, 0.055, 0.104, 0.028)
    for x, radius in ((-0.114, 0.099), (-0.519, 0.067)):
        pin((x, -0.096, 0.312), (x, -0.052, 0.312), radius, paint, n=14)
        pin((x, -0.102, 0.312), (x, -0.082, 0.312), 0.013, trim)
    sign(f, "police", -0.312, -0.091, 0.316, 0.153, 0.047)
    pin((-0.115, -0.131, 0.312), (-0.115, 0.131, 0.312), 0.017, trim)
    for s in (-1, 1):
        pin((-0.115, 0.123 * s, 0.312), (-0.115 + 0.119 * s, 0.125 * s, 0.312 + 0.096 * s), 0.011, trim)
        box(f, "Object", ink, -0.115 + 0.119 * s, 0.164 * s, 0.312 + 0.096 * s, 0.069, 0.09, 0.034, 0.005)
        box(f, "Object", 0xFBA23A, -0.115 + 0.119 * s, 0.21 * s, 0.312 + 0.096 * s, 0.043, 0.007, 0.015)
    # Rear rack, reflector and lockable white case.
    for d in (-1, 1):
        loop([(-0.772, 0.09 * d, 0.754), (-0.424, 0.09 * d, 0.754), (-0.236, 0.026 * d, 0.721)], 0.008)
        pin((-0.772, 0.09 * d, 0.754), (-0.772, -0.09 * d, 0.754), 0.009)
    box(f, "Iron", ivory, -0.593, 0, 0.809, 0.381, 0.303, 0.111, 0.022)
    box(f, "Iron", paint, -0.595, 0, 0.874, 0.396, 0.312, 0.033, 0.014)
    box(f, "Lacquer", beacon, -0.788, 0, 0.808, 0.017, 0.088, 0.037, 0.003)
    box(f, "Iron", trim, -0.594, -0.156, 0.85, 0.052, 0.021, 0.033, 0.003)
    # Swept handlebar, bell, light, white fork crown and brake housings.
    pin((0.387, 0, 0.662), (0.307, 0, 0.889), 0.021, paint)
    pin((0.307, 0, 0.889), (0.282, 0, 0.978), 0.014, rim)
    for d in (-1, 1):
        loop(
            [
                (0.283, 0, 0.977),
                (0.301, 0.094 * d, 0.978),
                (0.288, 0.169 * d, 1.039),
                (0.267, 0.209 * d, 1.054),
                (0.126, 0.23 * d, 1.047),
            ],
            0.011,
            rim,
        )
        pin((0.111, 0.23 * d, 1.047), (0.217, 0.219 * d, 1.052), 0.019, ink, "Object")
        pin((0.234, 0.22 * d, 1.045), (0.147, 0.239 * d, 1.009), 0.006)
        loop(
            [(0.321, 0.072 * d, 0.82), (0.294, 0.166 * d, 0.912), (0.229, 0.195 * d, 1.038)],
            0.004,
            ink,
            "Fine",
        )
    turn(f, "Iron", silver, 0.23, -0.198, 1.059, [(0.031, 0), (0.025, 0.023), (0.014, 0.031)], 9)
    pin((0.416, 0, 0.717), (0.508, 0, 0.717), 0.037, rim, n=9)
    pin((0.509, 0, 0.717), (0.518, 0, 0.717), 0.03, ivory, "Object", 8)
    pin((0.393, 0, 0.68), (0.443, 0, 0.71), 0.01, trim)
    for x in (-0.532, 0.532):
        shade(f, x, 0, 0.003, 0.431, 0.153)


left, _ = frame(7)
right, _ = frame(5)
bicycle(right.at(0.478, -0.311, -0.082))
bicycle(left.at(0.444, -0.312, 0.038))
