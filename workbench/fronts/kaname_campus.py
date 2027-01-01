"""The last south-facing doorways in view from the Futamata split.

The Izumi stair, the First Building's two ground approaches and the brick
entrance to Umemoto are measured along the same PLATEAU edge. Keep the slots
for the split-level landings and for the return flight over the west gallery.
"""

import json
from math import atan2, sin, cos, pi, tau, sqrt
from random import Random
from architecture import H, W, blade, day, lift, light, plaque, seal, staff, vent, wall
from model import (
    O,
    add,
    bar,
    box,
    ellipse,
    grid,
    letters,
    outlines,
    output,
    pane,
    ring,
    rod,
    section,
    set_finish,
    shade,
    sign,
    site,
    source,
    turn,
)
from kaname_south import casing, pavers, run, sandwich, slab, tube, vendor


outlines.update(json.loads((output / "campus-type.json").read_text()))
P = site["outline"]
views = {
    "front": ((-1.658, -17.513, 1.782), (4.229, 0.641, 7.371), 54),
    "detail": ((-0.129, -5.547, 1.681), (3.426, 0.267, 2.087), 57),
    "elevation": ((3.691, -5.541, 1.756), (3.779, 0.082, 2.344), 51),
    "dusk": ((0.786, -3.989, 1.657), (3.543, 0.343, 1.752), 56),
    "stairs": ((3.051, -1.466, 1.584), (3.105, 1.451, 1.273), 59),
    "elevator": ((2.92, 1.14, 1.596), (3.854, 2.999, 1.271), 65),
    "hinata": ((3.829, 0.179, 1.568), (1.616, 1.816, 1.481), 57),
    "gyukaku": ((3.576, 1.965, 1.492), (3.512, 3.681, 1.386), 64),
    "grill": ((3.458, 4.917, 1.909), (4.647, 5.765, 1.124), 61),
    "dinner": ((3.267, 4.221, 1.862), (3.525, 7.986, 1.373), 66),
    "ume": ((6.217, -3.971, 1.724), (6.957, 0.367, 1.94), 57),
    "hall": ((7.532, -0.572, 1.787), (7.503, 2.296, 1.429), 68),
    "soda": ((1.292, -2.007, 1.677), (0.54, 0.136, 1.372), 49),
    "izumi": ((-0.025, 0.967, 1.53), (0.587, 1.526, 1.198), 55),
    "curtain": ((-1.512, -5.137, 1.642), (5.264, 0.049, 8.622), 62),
}
white, porcelain, chrome, steel, grey, ash = 0xF8F6EF, 0xE5DED2, 0xBAB8AF, 0x817D74, 0x96918B, 0xB2A997
brick, darkred, mortar, coal, smoke, slate = 0x8F4838, 0x65362D, 0xAB8771, 0x242022, 0x454244, 0x46444A
citrus, honey, clay, red, pink, cream = 0xFFB351, 0xD09753, 0x9B5431, 0xAB3621, 0xD48872, 0xF8E1B4
walnut, mahogany, oak, leather, bronze = 0x583521, 0x674027, 0x9D643A, 0x33241E, 0x76543A
green, navy, gold, orange, iron = 0x147856, 0x264263, 0xB5995A, 0xDF731C, 0x39383A
rng = Random(32903)
base, soffit, deck, ceil = 0.064, 2.573, 0.353, 3.041
west, east = 5.451, 1.354
set_finish("Iron", roughness=0.348, metallic=0.638)
set_finish("Upper_Wall", roughness=0.167, metallic=0.412)
set_finish("Glass", roughness=0.106, metallic=0.047)
set_finish("Lacquer", roughness=0.351, metallic=0.127)
set_finish("Oak", roughness=0.423)
set_finish("Wall", roughness=0.701)


def brickwork(f, x, w, y, a, b, dark=False):
    """Staggered mortar, with a few deeper replacement bricks."""
    wall(f, x, x + w, darkred if dark else brick, a, b, y, 0.173)
    n = max(1, round((b - a) / 0.077))
    h = (b - a) / n
    for k in range(n):
        z = a + k * h
        pane(f, "Rib", mortar, x + w * 0.5, y - 0.003, z + 0.002, w, 0.005)
        u = x + 0.046 + (k % 2) * 0.092
        while u < x + w - 0.016:
            pane(f, "Rib", 0xAE856C, u, y - 0.004, z + h * 0.5, 0.004, h * 0.971)
            if u < x + w - 0.192 and rng.random() < 0.046:
                pane(
                    f,
                    "Rib",
                    rng.choice((0x733F33, 0x985440, 0x794A3E)),
                    u + 0.092,
                    y - 0.002,
                    z + h * 0.5,
                    0.175,
                    h - 0.009,
                )
            u += 0.184


def downlight(x, y, z=soffit, w=16):
    light(O, x, y, z, w, day, 0.056)
    ring(O, "Iron", 0xA69E90, x, y, z - 0.012, 0.058, 0.005, 10)


section("01 · Upper walls and roofline along the common building edge")
slab(O, P, -0.157, 0.042, 0x75746F)
slab(O, P, 14.592, 14.816, 0x827B74)
for i in (1, 2, 3):
    f, w = run(P[i], P[(i + 1) % len(P)])
    # The first risers of the Izumi side stair belong to the neighbouring
    # asset. Leave a real opening through the east return up to the soffit.
    start = 3.127 if i == 3 else -0.168
    top = 14.839 if i == 1 else H - 0.098
    wall(f, 0.004, w - 0.006, 0xACA49A, start, top, 0.023, 0.134)
    seal(f, 0.005, w - 0.01, max(0.025, start), top, 0.022, 0x8F8478, 1.77, 1.282)
    box(f, "Iron", steel, w / 2, 0.062, top - 0.014, w, 0.113, 0.046)
    if i == 1:
        brickwork(f, 0.005, 0.816, 0.009, base, 14.872)
        for z in (0.67, 3.756, 7.915, 11.439):
            vent(f, 2.143, 0.022, z, 0.642, 0.35, 7)
        rod(f, "Iron", steel, (0.902, 0.006, 0.19), (0.902, 0.006, 14.612), 0.044)
        for j in range(8):
            box(f, "Iron", smoke, 0.902, 0.021, 0.645 + 1.868 * j, 0.123, 0.095, 0.041)
    if i == 3:
        wall(f, 0.004, w - 2.064, 0x9D978F, -0.078, 3.167, 0.019, 0.15)
        wall(f, w - 1.141, w - 0.005, 0xA29585, -0.069, 3.151, 0.016, 0.147)
wall(O, 0.008, west, 0x97867A, 14.707, H - 0.132, 0.282, 9.307)
wall(O, west, W - 0.015, 0x887C74, 14.715, 14.848, 0.237, 9.342)
box(O, "Iron", chrome, 2.712, 0.163, H - 0.058, 5.391, 0.158, 0.091)
# Raised characters on the taller easterly wing. The western roof stops
# at the line of the black open rail, below the red brick sign wall.
brickwork(O, east, west - east + 0.007, 0.084, 14.062, H - 0.057)
wall(O, west, W - 0.004, brick, 14.017, 14.876, 0.08, 0.116)
brickwork(O, west, W - west - 0.012, 0.074, 14.142, 14.847)
box(O, "Iron", 0x925545, (east + west) / 2, 0.062, 14.943, west - east, 0.142, 0.063)
wall(O, east, east + 0.063, 0x634E48, 5.136, H - 0.06, 0.023, 0.861)
letters(O, "茜設計", 2.31, 0.009, 15.601, 1.506, 0.31, chrome, 0.101, "Iron")
vent(O, 3.256, 0.067, 15.563, 0.236, 0.247, 5)
for z in (14.917, 15.215):
    box(O, "Iron", iron, (west + W) / 2, 0.181, z, W - west, 0.037, 0.032)
for j in range(27):
    x = west + 0.063 + j * 0.117
    box(O, "Iron", iron, x, 0.181, 15.032, 0.022, 0.027, 0.387)
for x in (west + 0.019, 6.931, W - 0.046):
    bar(O, "Iron", iron, (x, 0.19, 15.192), (x, 0.514, 14.837), 0.031)
box(O, "Iron", steel, (east + west) * 0.5, 0.729, H - 0.098, west - east, 1.161, 0.138)

section("02 · Eastern wing of Izumi, ticket stairs and blue drinks machine")
# Continue the dark bands in kaname_rikkyo.py. The two origins differ by
# 12.1 cm along the inward normal. Ribs end at the same parapet height.
wall(O, 0.001, east, 0x58514B, 2.844, H - 0.006, 0.306, 0.358)
for i in range(4):
    z = 2.768 + 3.052 * i
    wall(O, 0.001, east, 0x625651, z, z + 0.586, 0.018, 0.43)
    wall(O, 0.001, east, 0xD9D0C0, z + 0.586, z + 3.052, 0.029, 0.427)
    for x in (0.007, 0.461, 0.919, 1.337):
        pane(O, "Rib", 0xADA297, x, 0.025, z + 1.816, 0.019, 2.43)
        for k in range(3):
            r = rng.uniform(0.088, 0.477)
            pane(O, "Rib", 0xC3B8A7, x + 0.032 + k * 0.026, 0.023, z + 3.051 - r / 2, 0.007, r)
wall(O, 0.001, east, 0x847B71, 14.976, H, 0.021, 0.421)
for i in range(24):
    box(O, "Iron", 0xBBBCB4, 0.014 + 0.0572 * i, 0.018, 15.493, 0.032, 0.111, 1.005)
# First three steps in Rikkyo end on the party line. The wood rail turns
# back behind the landing. The small stairwell stays clear of the shop.
wall(O, 0.006, east, 0xD6CEC2, 2.218, 2.8, 0.063, 0.854)
wall(O, 0.016, east, 0xB9B09F, 0.043, 3.186, 0.888, 0.222)
wall(O, 0.01, east, porcelain, 0.052, 3.211, 1.991, 0.132)
wall(O, 1.266, east, 0xD1C5B3, 0.032, 3.418, 0.811, 2.117)
wall(O, 0.033, 1.301, 0xD2CBBE, 3.153, 3.454, 1.061, 2.254)
for i in range(4):
    x = i * 0.227
    z = 0.131 + 0.178 * (i + 4)
    wall(O, x, x + 0.227, 0xBEAF9D, 0.099, z, 1.201, 0.79)
    box(O, "Wall", 0x3D3029, x + 0.114, 1.593, z - 0.052, 0.226, 0.815, 0.083)
    box(O, "Wall", 0xD4C3AF, x + 0.114, 1.598, z - 0.026, 0.226, 0.761, 0.053)
    box(O, "Iron", 0x65564D, x + 0.022, 1.592, z, 0.047, 0.774, 0.018)
    rod(O, "Iron", chrome, (x + 0.021, 1.226, z), (x + 0.021, 1.226, z + 0.825), 0.011, 7)
wall(O, 0.908, 1.297, 0xB3A593, 0.052, 1.377, 1.179, 0.847)
tube(
    O,
    "Lacquer",
    honey,
    [
        (0.001, 1.226, 1.656),
        (0.908, 1.226, 2.367),
        (1.169, 1.226, 2.367),
        (1.205, 1.251, 2.302),
        (1.205, 1.251, 2.229),
    ],
    0.025,
    9,
)
downlight(0.559, 1.601, 3.149, 9)
# A tiled double plinth carries the blue machine next to the tenant list.
wall(O, 0.014, 0.908, 0x90867B, 0.011, 0.103, 0.041, 0.801)
wall(O, 0.018, 0.901, porcelain, 0.103, 0.192, 0.065, 0.818)
wall(O, 0.022, 0.907, 0x8E8A83, 0.192, 2.269, 0.794, 0.103)
wall(O, 0.881, east, 0xE4DDCE, 0.033, 2.298, 0.083, 0.835)
seal(O, 0.886, east - 0.002, 0.093, 2.277, 0.081, 0x9D978A, 0.136, 0.142)
box(O, "Iron", steel, 0.452, 0.129, 0.184, 0.897, 0.126, 0.041)
vendor(O.at(0.448, 0.158, 0, 0.193), 3)
downlight(0.426, 0.325, 2.214, 17)
plaque(O, "directoryIzumi", 1.109, 0.029, 1.297, 0.417, 1.129, "Print", chrome, 0.068, 0.013)
plaque(O, "hallsign", 1.111, 0.026, 1.969, 0.423, 0.142, "Print", chrome, 0.066, 0.013)
for i in range(1, 5):
    box(O, "Iron", steel, 1.109, 0.022, 0.729 + i * 0.226, 0.435, 0.023, 0.009)
box(O, "Iron", steel, 1.111, 0.022, 1.295, 0.011, 0.023, 1.131)
plaque(O, "upperList", 1.283, -0.046, 1.083, 0.232, 0.556, "Lit", chrome, 0.138, 0.017)
blade(O, "emilie", 1.159, -0.413, 2.846, 0.712, 0.894, steel, False)


section("03 · Two bronze curtain walls with staggered casements")
# Six rows alternate reflective spandrels and window bays. Both buildings
# meet at a thicker metal stile. The opened panels project toward the road.
bottom, top = 5.146, 14.287
pitch = (top - bottom) / 6
wall(O, east, W - 0.01, 0x82776D, bottom, top + 0.035, 1.113, 0.176)
wall(O, east, W - 0.01, 0x676159, bottom - 0.031, bottom + 0.048, 0.064, 1.118)
wall(O, east, W - 0.01, 0x6C6058, top - 0.066, top + 0.049, 0.164, 1.061)
brickwork(O, east, 0.242, 0.048, bottom - 0.172, 14.369)
brickwork(O, W - 0.236, 0.226, 0.047, 4.978, 14.369)
wall(O, west, west + 0.044, 0x403B39, bottom, top, 0.013, 1.209)


def mirror(f, x, z, w, h, hue, edge, open_leaf=False):
    """Cool sky at the head of a pane and warmer tints along the street."""
    g = f.at(x, 0.003, 0, z)
    # Interpolate across the neighbouring panes to vary the reflection
    # continuously rather than alternating flat dark and light swatches.
    pts = []
    colour = []
    faces = []
    n, m = 5, 4
    for j in range(m + 1):
        for k in range(n + 1):
            u, v = (k / n - 0.5) * w, (j / m - 0.5) * h
            t = (edge + u) * 1.617 + 0.178 * (z + v)
            warm = 0.5 + 0.5 * cos(t)
            q = 0.76 + 0.29 * warm + 0.09 * (j / m) + 0.056 * sin(t * 3.12)
            r, gc, b = hue
            colour.append(
                (int(r * q + warm * 13) << 16) + (int(gc * q + warm * 7) << 8) + int(b * q + (1 - warm) * 14)
            )
            pts.append(g(u, 0, v))
            p = len(pts) - 1
            if k * j:
                faces.append((p - n - 2, p - n - 1, p, p - 1))
    add("Upper_Wall", colour, pts, faces)
    if open_leaf:
        pane(g.at(0, 0.018, pi), "Upper_Wall", 0x55606A, 0, 0, 0, w, h)


for side, (lo, hi) in enumerate(((1.596, west - 0.024), (west + 0.021, W - 0.245))):
    n = 5
    w = (hi - lo) / n
    for i in range(n + 1):
        x = lo + i * w
        box(O, "Iron", iron, x, 0.019, (bottom + top) / 2, 0.044, 0.116, top - bottom + 0.088)
        box(O, "Iron", 0x70635D, x, -0.041, (bottom + top) / 2, 0.022, 0.009, top - bottom + 0.049)
    for j in range(7):
        z = bottom + j * pitch
        box(O, "Iron", 0x454041, (lo + hi) / 2, 0.014, z, hi - lo + 0.036, 0.097, 0.053)
    for j in range(6):
        z = bottom + (j + 0.5) * pitch
        for i in range(n):
            x = lo + (i + 0.5) * w
            opened = (side, i, j) in ((0, 1, 1), (0, 1, 5), (1, 3, 1), (1, 3, 3), (1, 1, 5))
            colour = (128, 113, 103) if j % 2 == 0 else (89, 106, 121)
            if opened:
                # Glazed leaf, dark rebate, separately lit office reveal.
                y = 0.064
                wall(
                    O,
                    x - w / 2 + 0.006,
                    x + w / 2 - 0.009,
                    0x312F2B,
                    z - pitch * 0.5 + 0.021,
                    z + pitch * 0.5 - 0.023,
                    0.883,
                    0.114,
                )
                for s in (-1, 1):
                    box(O, "Wall", 0x675C4E, x + s * (w / 2 - 0.067), 0.51, z, 0.076, 0.921, pitch - 0.09)
                    box(O, "Wall", 0x5B5752, x, 0.51, z + s * (pitch / 2 - 0.055), w - 0.056, 0.936, 0.079)
                if j == 5:
                    box(O, "Wall", 0xD8D0AD, x, 0.583, z + 0.536, w - 0.263, 0.173, 0.022)
                hinge = 1 if side else -1
                leaf = O.at(x + hinge * (w / 2 - 0.046), -0.049, hinge * 0.683)
                u = -hinge * (w - 0.092) * 0.5
                casing(leaf, u, 0.014, z, w - 0.073, pitch - 0.061, smoke, 0.037, 0.073)
                mirror(leaf, u, z, w - 0.144, pitch - 0.132, (81, 90, 99), x, True)
            else:
                mirror(O, x, z, w - 0.037, pitch - 0.042, colour, x)
                if j % 2 and (i + side * 2 + j) % 7 == 3:
                    for k in range(8):
                        pane(O, "Rib", 0x958E83, x, -0.001, z + 0.56 - k * 0.094, w - 0.061, 0.007)
                if j == 1 and side == 0 and i in (0, 2):
                    sign(O, "consult", x, -0.009, z - 0.416, w - 0.055, 0.382, "Tag")
                if j in (3, 5) and (i + j + side) % 6 == 3:
                    pane(O, "Rib", 0xDDD4B7, x, -0.006, z + 0.281, w - 0.118, 0.024)
    # Dark bevels turn in toward the masonry piers, including the centre
    # joint, where the western curtain line is a few centimetres shallower.
    for side2 in (-1, 1):
        q = O.at((lo if side2 < 0 else hi), 0.004, side2 * 0.937)
        for j in range(6):
            z = bottom + (j + 0.5) * pitch
            mirror(q, 0.063 * side2, z, 0.137, pitch - 0.062, (84, 75, 69), hi)
            box(q, "Iron", steel, 0.059 * side2, 0.023, z - pitch * 0.5, 0.162, 0.055, 0.054)
        box(q, "Iron", iron, 0.132 * side2, 0.039, (bottom + top) * 0.5, 0.034, 0.074, top - bottom)

section("04 · First Building, large blossom sign and tenant bays")
# The handrail and slab rise behind the sign. Keep the covered approach
# unbroken to the door at the right of the staircase.
left, right = 1.567, 4.509
wall(O, east, left, porcelain, 0.019, bottom, 0.043, 0.853)
wall(O, right, west, porcelain, 0.019, bottom, 0.049, 0.886)
seal(O, east, left, 0.136, bottom, 0.041, 0x897E74, 0.219, 0.817)
seal(O, right, west, 0.136, bottom, 0.047, 0x897E74, 0.416, 0.818)
wall(O, left, right, porcelain, soffit, bottom + 0.006, 0.044, 0.252)
seal(O, left, right, soffit, bottom, 0.042, 0x776D61, 0.728, 0.662)
for x in (east + 0.022, left - 0.027, right + 0.021, west - 0.019):
    box(O, "Iron", 0xB8AEA0, x, 0.048, 2.631, 0.016, 0.031, 5.045)
wall(O, left, right, 0x86766B, soffit - 0.021, soffit + 0.168, 0.11, 0.234)
for i in range(3):
    box(
        O, "Iron", 0xDED4C4, (left + right) / 2, 0.091, soffit + 0.011 + 0.061 * i, right - left, 0.088, 0.043
    )
x = 3.031
casing(O, 3.236, 0.039, 4.737, 1.953, 0.658, steel, 0.031, 0.061)
pane(O, "Upper_Wall", 0x485359, 3.236, 0.017, 4.737, 1.921, 0.617)
box(O, "Iron", chrome, 3.221, 0.031, 4.732, 0.033, 0.068, 0.637)
for x, z in ((2.417, 4.8), (3.897, 4.762)):
    sign(O, "notice", x, 0.011, z, 0.131, 0.176, "Tag")
plaque(O, "tree", 3.039, -0.21, 3.615, 2.893, 1.315, "Print", iron, 0.272, 0.038)
for x in (1.845, 4.215):
    bar(O, "Iron", iron, (x, 0.078, 4.87), (x, -0.572, 4.995), 0.041)
    box(O, "Iron", iron, x, -0.523, 4.945, 0.216, 0.207, 0.098, 0.006, -0.359)
    box(O, "Glow", day, x, -0.518, 4.903, 0.172, 0.118, 0.018, 0.003, -0.359)
    source(O, x, -0.497, 4.868, (x, -0.183, 3.527), 11, 0.562, (1, 0.885, 0.712), "Blossom panel")
plaque(O, "directory", 4.956, -0.013, 2.781, 0.694, 4.459, "Print", gold, 0.073, 0.022)
for k in range(1, 6):
    box(O, "Iron", gold, 4.956, -0.021, 5.011 - 0.731 * k, 0.744, 0.024, 0.028, 0.002)
plaque(O, "skewers", 1.461, -0.028, 1.421, 0.173, 0.346, "Print", chrome, 0.094, 0.007)
blade(O, "hinata", 1.49, -0.481, 5.846, 0.766, 1.969, steel, False)
# The second sign is green and reads from top to bottom along its long axis.
g = O.at(1.49, -0.481, pi / 2)
box(g, "Iron", steel, 0, 0, 7.804, 0.766, 0.194, 1.877, 0.009)
for p in (0, pi):
    f = g.at(0, 0, p)
    grid(
        "Print",
        0xFFFFFF,
        1,
        1,
        lambda u, v: f((v - 0.5) * 0.711, -0.102, 7.804 + (0.5 - u) * 1.816),
        "glotech",
    )
for z in (7.12, 8.422):
    box(O, "Iron", iron, 1.49, -0.002, z, 0.117, 0.402, 0.113)
blade(O, "office", 1.49, -0.481, 9.763, 0.766, 1.987, steel, False)
blade(O, "gyu", 5.289, -0.427, 4.367, 0.628, 1.363, smoke)
# A fine transparent transom is visible just behind the panel above the
# stair. A strip of darker ceiling separates it from the upper rooms.
wall(O, 1.489, 4.628, 0x988675, 4.943, 5.205, 0.286, 4.784)
wall(O, 1.448, 4.613, smoke, 3.045, 5.124, 4.979, 0.124)


section("05 · Covered lobby, elevator and the two signs on the street")
# On-axis photographs show a continuous pale tiled approach between
# three weighted boards. The dark threshold at the back is two rises up.
wall(O, 1.45, 4.634, 0xB9B3A6, 0.024, base, 0.017, 3.947)
pavers(O, 1.478, 4.584, 0.021, 3.914, base, 0.149, 0x77736C)
for x, y, w, d in ((1.941, 0.168, 0.395, 0.204), (2.684, 0.135, 0.216, 0.194), (3.515, 1.743, 0.637, 0.568)):
    z = base + 0.007
    for p in (-1, 1):
        box(O, "Iron", 0x57534E, x + (w - 0.017) * p / 2, y, z, 0.018, d, 0.007)
        box(O, "Iron", 0x524F47, x, y + (d - 0.017) * p / 2, z, w, 0.018, 0.008)
    if y < 0.5:
        box(O, "Iron", 0x82817B, x, y, z, w - 0.029, d - 0.028, 0.006)
        for i in (-1, 1):
            box(O, "Rib", smoke, x + i * w * 0.309, y, z + 0.004, w * 0.105, 0.016, 0.003)
rod(O, "Iron", steel, (2.313, 0.147, base + 0.003), (2.313, 0.147, base + 0.012), 0.072, 13)
ring(O, "Iron", 0x99968E, 2.313, 0.147, base + 0.012, 0.058, 0.006, 12)
# Front ceiling and the right-hand half beyond the open stair slot.
wall(O, 1.493, 4.601, white, soffit, soffit + 0.213, 0.185, 0.911)
wall(O, 3.011, 4.647, white, soffit, 2.945, 1.061, 2.587)
wall(O, 4.474, west, porcelain, 0.017, 3.871, 0.869, 2.987)
wall(O, 3.061, 4.492, 0x8B7F73, 2.473, 3.143, 3.352, 0.583)
for z in (0.311, 2.251):
    box(O, "Iron", 0xA79887, 4.497, 1.998, z, 0.042, 3.281, 0.017)
for y in (0.967, 1.147, 2.633, 3.199):
    box(O, "Iron", 0x9E9487, 4.462, y, 1.296, 0.023, 0.006, 2.401)
for x in (1.931, 2.662, 3.341, 4.021):
    downlight(x, 0.624, w=16)
for x in (3.325, 4.084):
    downlight(x, 2.316, w=28)
# Wall thickness surrounds the door, brushed-steel header and call pad.
g = O.at(4.457, 1.972, -pi / 2, base)
lift(g, 0, 0, 0xADA69B, 1.124)
box(g, "Iron", chrome, 0, -0.067, 2.244, 1.277, 0.106, 0.067)
plaque(g, "notice", -0.948, -0.027, 1.47, 0.286, 0.366, "Tag", steel, 0.045, 0.006)
plaque(g, "first", 0, -0.038, 2.323, 0.386, 0.059, "Print", steel, 0.073, 0.009)
# A fine shadow lies under each folding menu. The grey ballast is
# separate from the spreader and the carrying slot can be seen from above.
for name, x, y, w, h, c, r in (
    ("drinkmenu", 2.35, 0.319, 0.319, 0.909, iron, -0.039),
    ("mahjong", 2.726, 0.356, 0.322, 0.991, chrome, 0.057),
    ("study", 4.303, 0.351, 0.298, 0.942, iron, -0.053),
):
    sandwich(O, name, x, y, base + 0.005, w, h, c, False, r)
    g = O.at(x, y, r, base + 0.003)
    shade(g, 0, 0, 0.006, w + 0.07, 0.437)
    if name != "drinkmenu":
        box(g, "Lacquer", 0xAAA7A0, 0, 0, 0.056, w - 0.066, 0.277, 0.105, 0.022)
        box(g, "Lacquer", 0xA7A6A0, 0, 0.006, 0.111, 0.123, 0.066, 0.053, 0.009)
        box(g, "Rib", 0x676460, 0, 0.007, 0.131, 0.083, 0.073, 0.026)
# The stairs turn above the orange sign on the back of the lower landing.
# The field of view from the street ends on a screen behind the rail.
section("06 · Illustrated return and Hinata stair")
wall(O, 1.38, left - 0.006, 0xDED9CA, 0.021, 4.984, 0.621, 3.058)
wall(O, left, 3.116, porcelain, 0.024, 4.972, 3.593, 0.282)
wall(O, 3.034, 3.152, 0xE1D8C5, 2.474, 4.966, 1.033, 2.694)
g = O.at(left, 1.918, pi / 2)
plaque(g, "mural", 0, -0.015, 1.777, 2.721, 2.134, "Print", porcelain, 0.028, 0.005)
plaque(g, "skewers", -1.541, -0.039, 1.445, 0.306, 0.581, "Print", chrome, 0.055, 0.011)
sign(g, "notice", -1.532, -0.037, 1.014, 0.206, 0.266, "Tag")
sign(g, "brace", -1.081, -0.023, 1.334, 0.123, 0.065, "Tag")
# Surveillance camera, bracket and short loop of black cord.
rod(g, "Iron", iron, (-1.478, -0.006, 2.399), (-1.434, -0.157, 2.366), 0.017, 6)
box(g, "Iron", coal, -1.427, -0.158, 2.352, 0.079, 0.115, 0.066, 0.006, -0.476)
rod(g, "Case", 0x151621, (-1.429, -0.179, 2.333), (-1.429, -0.228, 2.317), 0.029, 8)
tube(
    g,
    "Iron",
    coal,
    [(-1.471, -0.008, 2.393), (-1.477, -0.065, 2.334), (-1.467, -0.112, 2.332), (-1.441, -0.131, 2.331)],
    0.005,
)
A, B, C = 1.579, 2.347, 3.071
run0, rise0 = 0.229, 0.169
start = 0.584
landing = start + 10 * run0
for i in range(10):
    y = start + run0 * i
    z = base + rise0 * (i + 1)
    wall(O, A, B, 0xAEA18E, base, z, y, run0 + 0.001)
    box(O, "Wall", 0xCCBEA7, (A + B) / 2, y + 0.108, z - 0.009, B - A - 0.014, 0.236, 0.027, 0.004)
    box(O, "Iron", 0x938674, (A + B) / 2, y + 0.01, z + 0.004, B - A, 0.022, 0.014, 0.002)
    for dx in (-0.179, 0, 0.179):
        box(O, "Rib", 0x887B6F, (A + B) / 2 + dx, y + 0.115, z + 0.006, 0.005, 0.223, 0.003)
        box(O, "Rib", 0x857A6B, (A + B) / 2 + dx, y - 0.002, z - 0.093, 0.005, 0.005, rise0 - 0.026)
    # Two small diameter balusters per tread support the sloping handrail.
    for j in range(2):
        v = y + 0.029 + run0 * j / 2
        rod(
            O,
            "Iron",
            porcelain,
            (B - 0.025, v, z),
            (B - 0.025, v, z + 0.776 + rise0 * j / 2),
            0.017 if j == 0 else 0.012,
            7,
        )
wall(O, A, C, 0xBAAC9A, base, base + rise0 * 10, landing, 0.781)
wall(O, A, C, 0x9F9487, 0.143, 4.061, 3.587, 0.231)
pavers(O, A, C, landing, 3.594, base + rise0 * 10, 0.214, 0x786657)
bar(
    O,
    "Iron",
    0xC9B69D,
    (B - 0.017, start + 0.019, base + 0.104),
    (B - 0.017, landing, base + rise0 * 10 - 0.033),
    0.04,
    0.15,
)
tube(
    O,
    "Lacquer",
    0xD9CBB6,
    [
        (B - 0.025, 0.573, 0.826),
        (B - 0.025, 0.634, 1.029),
        (B - 0.025, 2.876, 2.686),
        (B + 0.061, 2.931, 2.699),
    ],
    0.032,
    9,
)
for i in range(7):
    y = landing - run0 * (i + 1)
    z = base + rise0 * (i + 11)
    wall(O, B, C, 0xC1B19B, z - 0.183, z, y, run0 + 0.005)
    box(O, "Iron", 0x817561, (B + C) / 2, y + run0 - 0.012, z + 0.004, C - B, 0.028, 0.022, 0.004)
    rod(O, "Iron", porcelain, (B + 0.044, y + 0.189, z), (B + 0.044, y + 0.189, z + 0.809), 0.017, 7)
bar(O, "Iron", porcelain, (B + 0.044, landing - 0.023, 2.699), (B + 0.044, landing - 1.567, 3.834), 0.048)
box(O, "Wall", 0xDDD8C9, (B + C) / 2, 2.053, 2.133, C - B + 0.023, 2.056, 0.155, 0, -0.636)
wall(O, B, C, 0xD8CFBC, 2.733, 2.923, 0.382, 0.926)
wall(O, B, C, porcelain, 2.571, 2.811, 0.481, 0.826)
wall(O, 3.005, 3.074, porcelain, 2.254, 3.485, 1.029, 1.393)
wall(O, A, 3.093, 0x564C42, 2.24, 4.873, 3.464, 0.087)
plaque(O, "hinata", 2.419, 3.427, 3.095, 0.473, 0.947, "Lit", walnut, 0.063, 0.024)
downlight(2.091, 2.402, 4.932, 28)
# The short perpendicular wall obliquely carries the orange game sign.
wall(O, B - 0.004, 3.064, 0xB95520, 0.061, 1.852, 2.213, 0.709)
plaque(O, "stairs", 2.701, 2.199, 0.915, 0.651, 1.589, "Print", navy, 0.023, 0.012)
wall(O, B - 0.009, B + 0.056, 0xB8531D, 0.065, 0.781, 0.962, 1.263)
box(O, "Iron", navy, B + 0.021, 1.593, 0.799, 0.079, 1.294, 0.039, 0.006)
g = O.at(B + 0.054, 1.596, pi / 2)
plaque(g, "stairs", 0, -0.013, 0.458, 0.897, 0.59, "Print", navy, 0.026, 0.021)
rod(O, "Iron", porcelain, (3.013, 1.797, 0.076), (3.013, 1.797, 0.927), 0.018, 8)
tube(O, "Iron", 0xC8BDA4, [(3.014, 1.714, 0.94), (3.014, 1.798, 0.94), (3.014, 2.204, 0.684)], 0.027, 8)


section("07 · Chamfered two-step approach and Gyu-Kaku doorway")
for i in range(2):
    d = 0.166 * i
    pts = [
        (3.096, 2.82 + d),
        (3.97 - d * 0.36, 2.82 + d),
        (4.192 - d * 0.47, 3.034 + d),
        (4.192 - d * 0.47, 3.822),
        (3.096, 3.822),
    ]
    z = base + (deck - base) * (i + 1) / 2
    # The two edges of the timber cap follow the chamfer.
    slab(O, pts, z - 0.159, z - 0.027, 0x544235)
    slab(O, pts, z - 0.028, z, 0x76583B)
    for p, q in zip(pts[:3], pts[1:4]):
        f, w = run(p, q)
        box(f, "Iron", bronze, w * 0.5, 0.001, z - 0.026, w, 0.017, 0.018)
        box(f, "Rib", 0x392D21, w * 0.5, 0.031, z + 0.002, w - 0.031, 0.01, 0.003)
wall(O, 3.008, 3.166, 0x35231B, base, 2.513, 3.39, 0.487)
wall(O, 4.041, 4.521, 0x31221D, base, 2.524, 3.402, 0.426)
wall(O, 3.091, 4.149, 0x473324, 2.237, 2.582, 3.41, 0.477)
wall(O, 3.16, 4.068, 0x523A26, base, deck - 0.004, 3.436, 0.497)
plaque(O, "gyukaku", 3.758, 3.199, 2.367, 1.233, 0.303, "Lit", coal, 0.213, 0.019)
source(O, 3.754, 3.155, 2.259, (3.687, 2.514, 0.811), 14, 0.667, (1, 0.75, 0.399), "Barbecue fascia")
# A narrow varnished door with two glass stops, black sheathing on the
# right, inset notices, a ribbed kick plate and a bent brass pull.
casing(O, 3.61, 3.624, 1.31, 0.949, 1.98, 0x241E1D, 0.063, 0.168, "Oak")
casing(O, 3.602, 3.597, 1.302, 0.839, 1.844, mahogany, 0.054, 0.109, "Oak")
pane(O, "Glass", 0xC7B9A7, 3.598, 3.604, 1.317, 0.769, 1.732)
box(O, "Iron", 0x715440, 3.598, 3.544, 0.499, 0.768, 0.051, 0.141)
for k in range(12):
    box(O, "Rib", 0xA28460, 3.261 + k * 0.059, 3.516, 0.493, 0.014, 0.018, 0.112)
tube(
    O,
    "Iron",
    gold,
    [(3.921, 3.565, 0.979), (3.915, 3.46, 1.023), (3.915, 3.46, 1.396), (3.921, 3.565, 1.434)],
    0.015,
    9,
)
sign(O, "doortag", 3.823, 3.584, 1.387, 0.082, 0.031, "Tag")
sign(O, "yakiniku", 3.629, 3.583, 1.698, 0.177, 0.167, "Print")
plaque(O, "yakiniku", 4.183, 3.356, 1.82, 0.219, 0.216, "Print", 0x564337, 0.071, 0.008)
plaque(O, "notice", 4.187, 3.364, 1.493, 0.179, 0.231, "Tag", chrome, 0.064, 0.009)
plaque(O, "board", 4.303, 3.357, 0.922, 0.348, 0.532, "Print", mahogany, 0.083, 0.018)
sandwich(O, "board", 2.912, 1.936, base + 0.007, 0.288, 0.804, steel, True, -0.046)
# Planked, raised dining floor. The through aisle reaches both rows of
# tables and the back-wall service hatch, with stools tucked into place.
wall(O, 0.212, 5.394, 0x544232, 0.042, deck - 0.017, 3.829, 5.876)
for j in range(26):
    y = 3.862 + j * 0.225
    x = 0.211
    for u in range(4):
        r = (u + 1) * 1.294 + 0.21 + (rng.uniform(-0.365, 0.34) if u < 3 else 0)
        box(
            O,
            "Oak",
            rng.choice((0x634328, 0x68442A, 0x5B402B, 0x7D5134)),
            (x + r) / 2,
            y + 0.112,
            deck - 0.013,
            r - x - 0.003,
            0.222,
            0.026,
        )
        x = r
wall(O, 0.113, 0.44, 0xD3B386, deck - 0.111, ceil, 3.668, 6.1)
wall(O, 5.198, west, 0xDCB889, deck - 0.127, ceil, 3.736, 6.027)
wall(O, 0.199, 5.247, 0x211E1B, ceil, ceil + 0.151, 3.617, 6.062)
wall(O, 0.118, 3.081, 0xA44E33, deck - 0.095, ceil, 3.661, 0.231)
wall(O, 4.489, 5.259, 0xD39C72, deck - 0.133, ceil, 3.627, 0.286)
wall(O, 0.37, 5.424, 0x9B5539, deck - 0.139, ceil, 9.602, 0.162)
for x, s in ((0.441, 1), (5.195, -1)):
    box(O, "Oak", walnut, x, 6.787, 1.377, 0.047, 5.743, 0.127)
    box(O, "Oak", 0x413429, x, 6.787, 2.762, 0.055, 5.743, 0.082)
    # Red panels are interrupted by the darker leather of the fixed benches.
    for j in range(3):
        box(O, "Wall", 0x99462F, x + s * 0.006, 4.91 + j * 1.92, 0.818, 0.021, 1.899, 0.871)
    vent(O.at(x, 6.132, s * pi / 2), 0, -0.046, 2.336, 0.814, 0.372, 9)
for y in (4.291, 6.235, 7.739, 9.246):
    box(O, "Iron", coal, 2.824, y, 2.895, 4.834, 0.135, 0.109)
for x in (0.697, 2.361, 3.346, 4.969):
    rod(O, "Iron", 0x3A322D, (x, 4.101, 2.779), (x, 9.543, 2.779), 0.043, 8)
box(O, "Iron", coal, 2.997, 6.772, 2.788, 1.177, 0.914, 0.137)
for k in range(12):
    box(O, "Rib", smoke, 2.997, 6.422 + 0.062 * k, 2.719, 0.99, 0.016, 0.019)
for x, y in ((2.854, 4.477), (2.865, 6.311), (3.113, 9.011)):
    rod(O, "Iron", coal, (x, y, 2.778), (x, y, ceil), 0.051, 8)
    light(O, x, y, 2.774, 32, cream, 0.031)
# Semi-private woven divider, with a dark welt and top rail.
box(O, "Twill", 0xA96F3B, 1.357, 5.982, 1.916, 1.844, 0.037, 1.413)
box(O, "Oak", walnut, 1.356, 5.982, 2.649, 1.907, 0.057, 0.061)
box(O, "Oak", mahogany, 2.282, 5.982, 1.909, 0.041, 0.057, 1.461)
for i in range(21):
    box(O, "Rib", 0x855129, 1.354, 5.959, 1.248 + i * 0.062, 1.809, 0.006, 0.008)
# Soft pools bounced from the aisle sides.
for i in (4.431, 7.886):
    source(O, 2.846, i, 2.608, (2.944, i, 0.477), 41, 1.137, (1, 0.762, 0.551), "Bounce over aisle", 2.23)
source(O, 3.059, 9.234, 2.091, (3.059, 8.933, 1.214), 14, 1.954, (1, 0.77, 0.519), "Serving hatch", 0.138)
# Service hatch and warming shelf stand apart from the nearest table.
wall(O, 1.337, 4.823, 0x3A271D, deck, 2.732, 9.488, 0.184)
wall(O, 1.537, 4.578, 0x75634E, 1.081, 2.235, 9.431, 0.126, "Iron")
box(O, "Oak", walnut, 3.091, 9.39, 1.253, 3.164, 0.249, 0.05, 0.006)
box(O, "Oak", walnut, 3.091, 9.412, 1.852, 3.164, 0.191, 0.038, 0.004)
box(O, "Glow", cream, 3.096, 9.353, 2.134, 2.677, 0.048, 0.039)
for i in range(7):
    for j in range(2 + i % 3):
        turn(
            O,
            "Object",
            white,
            1.785 + i * 0.41,
            9.321,
            1.275 + 0.032 * j,
            [(0.081, 0), (0.121, 0.037), (0.115, 0.046)],
            10,
        )
for i in range(5):
    turn(
        O,
        "Lacquer",
        (0x68422A, 0x8B462D, 0x463326)[i % 3],
        2.041 + i * 0.28,
        9.357,
        1.871,
        [(0.048, 0), (0.05, 0.139), (0.02, 0.17), (0.02, 0.218)],
        7,
    )
plaque(O, "exit", 0.779, 9.499, 2.268, 0.449, 0.133, "Lit", steel, 0.103, 0.018)
staff(O, 0.458, 1.291, 9.469, 0x69462F, 2.23, "private")


section("08 · Yakiniku, charcoal wells and leather chairs")


def lamp(f):
    rod(f, "Iron", coal, (0, 0, 2.411), (0, 0, ceil - deck), 0.009, 6)
    turn(
        f,
        "Iron",
        0x23201D,
        0,
        0,
        2.039,
        [(0.182, 0.008), (0.172, 0.077), (0.111, 0.186), (0.056, 0.219), (0.033, 0.261), (0.033, 0.36)],
        16,
        False,
    )
    ring(f, "Iron", iron, 0, 0, 2.048, 0.182, 0.004, 16)
    rod(f, "Glow", 0xFFD587, (0, 0, 2.058), (0, 0, 2.092), 0.176, 14)
    source(f, 0, 0, 2.019, (0, 0, 0.776), 42, 0.347, (1, 0.711, 0.419), "Dining shade")


def upholstered(f):
    # Seam returns and the slightly inclined back sit on four splayed legs.
    for u in (-1, 1):
        for v in (-1, 1):
            bar(f, "Oak", 0x332820, (u * 0.193, v * 0.202, 0.013), (u * 0.174, v * 0.18, 0.428), 0.038, 0.039)
    box(f, "Oak", 0x3F3024, 0, 0, 0.398, 0.412, 0.419, 0.058, 0.007)
    box(f, "Lacquer", leather, 0, 0, 0.442, 0.453, 0.451, 0.079, 0.021)
    box(f, "Lacquer", 0x37271F, 0, 0.219, 0.695, 0.429, 0.079, 0.557, 0.026, -0.094)
    for i in range(3):
        box(f, "Fine", 0x4F352A, -0.133 + i * 0.133, 0.179, 0.706, 0.007, 0.023, 0.484, 0, -0.094)
    shade(f, 0, 0.019, 0.004, 0.529, 0.529)


def panelled_top(f):
    # The opening follows the actual stainless lip. The edge caps are
    # modelled separately so the wood grain turns onto the thickness.
    a, b, c = 0.581, 0.396, 0.046
    poly = [
        (-a, -b + c),
        (-a + c, -b),
        (a - c, -b),
        (a, -b + c),
        (a, b - c),
        (a - c, b),
        (-a + c, b),
        (-a, b - c),
    ]
    vv = []
    uv = []
    faces = []

    for i, p in enumerate(poly):
        q = poly[(i + 1) % len(poly)]
        for j in range(1 + (i % 2 == 1) * 5):
            k = j / (1 + (i % 2 == 1) * 5)
            x = p[0] + (q[0] - p[0]) * k
            y = p[1] + (q[1] - p[1]) * k
            angle = atan2(y, x)
            a = 0.209 * cos(angle)
            b = 0.209 * sin(angle)
            for u, v, z in ((x, y, 0.686), (x, y, 0.749), (a, b, 0.749), (a, b, 0.686)):
                vv.append(f(u, v, z))
                uv.append((u * 0.851 + 0.5, v * 0.7 + 0.5 + (z - 0.749) * 0.841))
    for k in range(0, len(vv), 4):
        q = (k + 4) % len(vv)
        for j in range(4):
            l = (j + 1) % 4
            faces.append((k + j, q + j, q + l, k + l))
    add("Oak", 0x895335, vv, faces, uv=uv)


def brazier(f, close):
    turn(
        f,
        "Iron",
        0x695342,
        0,
        0,
        0.746,
        [
            (0.154, -0.419),
            (0.158, -0.183),
            (0.212, -0.133),
            (0.219, 0.009),
            (0.177, 0.014),
            (0.176, -0.063),
            (0.142, -0.098),
        ],
        20,
        False,
    )
    ring(f, "Iron", 0xC9A272, 0, 0, 0.756, 0.213, 0.005, 20)
    rod(f, "Iron", 0x28201D, (0, 0, 0.618), (0, 0, 0.657), 0.159, 17)
    if close:
        for k in range(24):
            u = k * tau / 24
            g = f.at(0.174 * sin(u), -0.174 * cos(u), u)
            box(g, "Rib", 0x26201E, 0, -0.001, 0.729, 0.014, 0.007, 0.033)
    # Two layers of wire separated vertically. The burner recess remains
    # visible from both sides of the aisle.
    n = 6 if close else 4
    for j in range(-n, n + 1):
        x = j * 0.154 / n
        v = sqrt(0.173**2 - x * x)
        for a, b, z in (((x, -v), (x, v), 0.713), ((-v, x), (v, x), 0.718)):
            rod(f, "Fine", 0xAA9B80, (*a, z), (*b, z), 0.0029, 5)
    for i in (-1, 1):
        box(f, "Oak", 0x503528, i * 0.391, 0, 0.36, 0.092, 0.487, 0.658, 0.007)
        box(f, "Iron", 0x372C25, i * 0.39, 0, 0.061, 0.106, 0.608, 0.081)
    shade(f, 0, 0, 0.004, 1.001, 0.716)


def tableware(f, close):
    # Four three-compartment dishes, wrappers, long spoons and tongs.
    for i in (-1, 1):
        for j in (-1, 1):
            g = f.at(i * 0.336, j * 0.322, 0 if j < 0 else pi, 0.749)
            box(g, "Object", 0xDECCAA, 0, 0, 0.007, 0.206, 0.082, 0.014, 0.003)
            box(g, "Object", 0xFAF5DE, 0, 0, 0.014, 0.203, 0.078, 0.012)
            for k in (-1, 1):
                box(g, "Fine", 0xEADCC6, k * 0.034, 0, 0.021, 0.007, 0.076, 0.009)
            box(g, "Object", 0x9D7950, 0, 0.048, 0.005, 0.236, 0.012, 0.01)
            box(g, "Fine", 0xEDDABC, -0.036, 0.048, 0.009, 0.143, 0.017, 0.009)
            if close:
                for k in (-1, 1):
                    rod(
                        g,
                        "Fine",
                        honey,
                        (0.036, 0.048 + 0.004 * k, 0.013),
                        (0.121, 0.048 + 0.004 * k, 0.013),
                        0.003,
                        5,
                    )
                tube(
                    g,
                    "Iron",
                    chrome,
                    [
                        (-0.117, 0.074, 0.014),
                        (-0.002, 0.067, 0.026),
                        (0.136, 0.083, 0.013),
                        (0.143, 0.089, 0.013),
                        (0.136, 0.094, 0.013),
                        (-0.015, 0.083, 0.024),
                        (-0.119, 0.099, 0.014),
                    ],
                    0.004,
                    5,
                )
    # Printed spread with contrasting margins, inner spine and cover lip.
    g = f.at(-0.413, 0.008, 0.132, 0.749)
    box(g, "Lacquer", 0x301E19, 0, 0, 0.012, 0.282, 0.352, 0.023, 0.004)
    box(g, "Object", 0xECC490, 0, 0, 0.026, 0.273, 0.343, 0.017)
    sign(g, "pair", 0, 0, 0.037, 0.262, 0.332, "Tag", -pi / 2)
    box(g, "Fine", 0x68452F, 0, 0, 0.038, 0.003, 0.338, 0.004)
    if close:
        # A single serving of marbled meat and leaves, awaiting the grill.
        g = f.at(0.403, 0.013, -0.072, 0.752)
        box(g, "Lacquer", 0x302524, 0, 0, 0.011, 0.277, 0.326, 0.023, 0.009)
        box(g, "Object", 0xD8BC94, 0, 0, 0.021, 0.247, 0.305, 0.012, 0.004)
        for i in range(6):
            h = g.at(-0.043 + 0.089 * (i % 2), -0.084 + 0.091 * (i // 2), rng.uniform(-0.177, 0.177), 0.023)
            box(h, "Object", 0xC96A58 if i % 2 else 0xA74937, 0, 0, 0.019, 0.093, 0.072, 0.028, 0.009)
            for k in (-1, 1):
                bar(
                    h,
                    "Fine",
                    0xEEB194,
                    (-0.037, -0.008 + k * 0.013, 0.035),
                    (0.037, 0.01 + k * 0.013, 0.035),
                    0.005,
                )
        for j in range(3):
            ellipse(g, "Object", 0x66873D, -0.081 + 0.018 * j, 0.122, 0.051, 0.031, 0.017, 0.009, 6)
    else:
        box(f, "Lacquer", 0x272421, 0.409, 0, 0.773, 0.223, 0.138, 0.042)
        for j in (-1, 1):
            x = 0.409 + j * 0.048
            turn(
                f,
                "Lacquer",
                0x562A1F if j > 0 else 0x261E1A,
                x,
                0,
                0.794,
                [(0.031, 0), (0.036, 0.119), (0.018, 0.146)],
                7,
            )
            rod(f, "Fine", 0x63251C, (x, 0, 0.94), (x, 0, 0.956), 0.026, 7)


for x, s in ((1.337, 1), (4.304, -1)):
    for i, y in enumerate((5.302, 6.677, 8.051)):
        f = O.at(x, y, -s * pi / 2, deck)
        box(f, "Oak", walnut, 0, -0.629, 0.176, 1.344, 0.431, 0.348)
        box(f, "Lacquer", 0x473025, 0, -0.619, 0.396, 1.368, 0.493, 0.114, 0.027)
        box(f, "Lacquer", 0x3C281F, 0, -0.822, 0.658, 1.366, 0.106, 0.531, 0.019, 0.063)
        for a in (-0.288, 0.288):
            upholstered(f.at(a, 0.604, 0.047 * s if i else -0.045 * s))
        panelled_top(f)
        brazier(f, i == 0)
        tableware(f, i == 0)
        lamp(f)
# The nearest-corner waiter station fills the shelf under the return.
box(O, "Oak", walnut, 1.625, 4.048, 0.823, 1.583, 0.285, 0.927, 0.01)
box(O, "Oak", 0x99643F, 1.621, 4.048, 1.302, 1.599, 0.294, 0.055, 0.008)
for j in range(7):
    x = 1.141 + 0.167 * j
    turn(O, "Object", 0xDFD8C9, x, 4.119, 1.331, [(0.047, 0), (0.061, 0.079), (0.056, 0.092)], 9)
for x in (1.501, 2.129):
    turn(O, "Lacquer", coal, x, 3.972, 1.329, [(0.058, 0), (0.059, 0.126)], 9)
    for j in range(11):
        u, v = x + rng.uniform(-0.025, 0.025), 3.972 + rng.uniform(-0.024, 0.024)
        rod(O, "Fine", honey, (u, v, 1.45), (u + rng.uniform(-0.014, 0.014), v, 1.548), 0.005, 5)


section("09 · Umemoto, curved awning and brick lobby")
# The canopy is a shallow quarter-circle with separate rolled steel ribs.
# Its printed field follows the curved face, not a flat board in front.
wall(O, west, 5.841, brick, -0.098, 5.152, 0.109, 4.086)
wall(O, 8.273, W - 0.002, brick, -0.109, 5.16, 0.117, 6.448)
brickwork(O, west + 0.009, 0.383, 0.041, base, 5.141)
brickwork(O, 8.267, W - 8.278, 0.044, base, 5.141)
brickwork(O, 5.814, 2.458, 0.082, 2.43, 3.917)
wall(O, 5.836, 8.317, 0x665149, 2.409, 2.645, 0.076, 1.755)
wall(O, 5.794, 8.311, 0x464243, 3.866, 5.165, 0.173, 0.303)
for j in range(6):
    x = 5.831 + 0.404 * (j + 0.5)
    pane(O, "Upper_Wall", 0x3C3E46 if j > 2 else 0x555354, x, 0.13, 4.528, 0.396, 1.164)
    box(O, "Iron", bronze, x - 0.197, 0.123, 4.532, 0.021, 0.078, 1.242)
    box(O, "Iron", bronze, x, 0.118, 4.502, 0.412, 0.047, 0.017)
box(O, "Iron", bronze, 7.041, 0.072, 3.981, 2.503, 0.176, 0.043)
plaque(O, "salon", 6.334, 0.013, 3.547, 0.857, 0.257, "Print", chrome, 0.151, 0.023)
for x in (5.93, 6.731):
    rod(O, "Iron", iron, (x, 0.147, 4.406), (x, 0.147, 4.054), 0.01, 6)
    box(O, "Iron", steel, x, 0.111, 4.049, 0.097, 0.115, 0.056)
# The dark oval is mounted on a separate rectangular recess.
box(O, "Wall", 0x6C4037, 7.671, 0.048, 3.419, 0.878, 0.115, 0.969, 0.006)
f = O.at(7.643, 0.011, 0, 3.597)
v = []
fs = []
for i in range(22):
    t = tau * i / 22
    v.extend((f(0.579 * cos(t), -0.109, 0.313 * sin(t)), f(0.579 * cos(t), -0.013, 0.313 * sin(t))))
    j = (i + 1) % 22
    fs.append((2 * i, 2 * i + 1, 2 * j + 1, 2 * j))
fs.extend((tuple(range(0, 44, 2)), tuple(reversed(range(1, 44, 2)))))
add("Lacquer", 0x262529, v, fs)
letters(f, "SOUL", -0.241, -0.127, 0.027, 0.316, 0.092, 0x34835B, 0.033, "Iron")
letters(f, "MJ", 0.177, -0.135, 0.001, 0.497, 0.302, 0x287B53, 0.043, "Iron")
for x in (7.367, 7.871):
    rod(O, "Iron", chrome, (x, 0.091, 4.061), (x, -0.193, 4.038), 0.015, 7)
    box(O, "Iron", smoke, x, -0.191, 4.039, 0.12, 0.116, 0.056, 0.006, -0.232)
    box(O, "Glow", cream, x, -0.179, 4.012, 0.086, 0.078, 0.018)
source(O, 7.621, -0.193, 3.992, (7.621, -0.096, 3.602), 4, 0.501, (0.961, 0.87, 0.676), "Name plaque")

a, b, r, z0 = 5.821, 8.289, 0.457, 2.401


def hood(x, t, d=r):
    return O(x, -0.028 - d * cos(t * pi / 2), z0 + d * sin(t * pi / 2))


grid("Wall", 0xDDDDD4, 1, 14, lambda u, v: hood(a + (b - a) * u, v), smooth=True)
grid(
    "Print",
    0xFFFFFF,
    1,
    8,
    lambda u, v: hood(6.521 + 1.053 * u, 0.064 + 0.397 * v, r + 0.006),
    "ume",
    smooth=True,
)
for x in (a, a + 0.474, a + 1.207, a + 1.961, b):
    tube(O, "Iron", 0x785243, [hood(x, j / 11, r + 0.008) for j in range(12)], 0.014, 6)
    bar(O, "Iron", bronze, (x, 0.068, z0), (x, -0.468, z0), 0.033)
for x in (a, b):
    pts = [O(x, -0.028, z0)] + [hood(x, i / 14) for i in range(15)]
    q = tuple(range(len(pts)))
    add("Iron", 0xD1C8BB, pts, [q if x == a else tuple(reversed(q))])
pane(O, "Wall", 0x8D6F5C, 7.055, -0.199, z0 + 0.018, b - a, 0.506, pi / 2)
for y in (-0.467, -0.084, 0.054):
    box(O, "Iron", bronze, 7.055, y, z0, 2.481, 0.039, 0.041)
box(O, "Iron", iron, 7.055, 0.051, z0 + r, 2.477, 0.242, 0.041)

# Ground gallery and the glazed left reveal.
wall(O, 5.759, 8.361, 0x854733, 0.009, base, 0.015, 6.768)
pavers(O, 5.775, 8.351, 0.018, 6.781, base, 0.124, 0xB2775D)
wall(O, west + 0.019, 5.617, 0xB08363, 0.014, 2.58, 4.008, 3.015)
wall(O, 5.579, 6.828, 0x856458, base, 2.514, 3.369, 3.404)
wall(O, 5.807, 6.771, 0xD7D2C4, 2.339, 2.445, 0.129, 3.278)
wall(O, 6.738, 6.911, 0x9F6858, base, 2.476, 0.137, 0.612)
brickwork(O, 6.712, 0.213, 0.096, base, 2.464, True)
wall(O, 6.779, 8.317, 0xD1BAA1, 2.341, 2.463, 0.933, 1.651)
brickwork(O.at(8.283, 2.814, -pi / 2), 0.006, 2.652, 0.003, base, 2.351, True)
plaque(O, "notice", 5.652, -0.016, 1.308, 0.302, 0.464, "Print", chrome, 0.086, 0.019)
plaque(O, "ume", 6.823, 0.052, 1.523, 0.173, 0.073, "Tag", gold, 0.061, 0.009)
casing(O, 6.276, 0.224, 1.235, 0.913, 2.353, steel, 0.042, 0.079)
pane(O, "Glass", 0xB5BABA, 6.276, 0.217, 1.246, 0.846, 2.197)
for z in (0.132, 0.707, 1.657, 2.334):
    box(O, "Iron", chrome, 6.283, 0.198, z, 0.859, 0.082, 0.044)
for y in (0.641, 1.728, 2.671):
    box(O, "Iron", steel, 6.273, y, 2.314, 0.702, 0.156, 0.049)
    box(O, "Glow", day, 6.27, y, 2.284, 0.635, 0.083, 0.027)
    source(O, 6.271, y, 2.237, (6.195, y, 0.342), 16, 0.495, (0.935, 0.914, 0.845), "Shop fluorescent")
# Ceramic pots on the lit sill, brass handles on the return and house
# directory cards. Detail behind the glass is schematic.
box(O, "Twill", 0x65744A, 6.275, 0.474, 0.113, 0.861, 0.472, 0.067)
for i in range(3):
    x = 6.021 + i * 0.247
    turn(
        O,
        "Object",
        0xE1DAAD,
        x,
        0.453,
        0.147,
        [(0.076, 0), (0.109, 0.055), (0.104, 0.162), (0.061, 0.229), (0.067, 0.251), (0.044, 0.246)],
        11,
    )
    ring(O, "Fine", 0x806B39, x, 0.453, 0.396, 0.061, 0.006, 11)
    for j in range(3):
        u = j * 0.572 - 0.491
        rod(
            O,
            "Object",
            0x697452,
            (x, 0.453, 0.387),
            (x + 0.164 * sin(u), 0.445 + 0.069 * cos(u), 0.427 + 0.041 * (j % 2)),
            0.012,
            5,
        )
        ellipse(
            O.at(x, 0.453, u), "Object", 0x455A40, 0.041, -0.039, 0.423 + 0.026 * j, 0.071, 0.018, 0.027, 7
        )
for j in range(2):
    y = 1.354 + 0.821 * j
    box(O, "Wall", 0xD5C6A9, 6.151, y, 0.503, 0.446, 0.399, 0.873, 0.008)
    box(O, "Wall", 0xE2D9C3, 6.156, y + 0.009, 1.044, 0.427, 0.376, 0.252, 0.053)
    box(O, "Iron", steel, 6.132, y - 0.192, 1.046, 0.338, 0.009, 0.035)
    for i in range(3):
        box(O, "Oak", walnut, 6.156, y - 0.196, 0.342 + i * 0.18, 0.311, 0.017, 0.009)
wall(O, 6.656, 6.821, 0x694B39, 0.066, 2.401, 2.768, 0.671)
wall(O, 6.703, 6.827, bronze, 2.199, 2.426, 0.73, 2.062)
wall(O, 6.739, 6.811, bronze, 0.054, 0.157, 0.732, 2.119)
casing(O.at(6.81, 1.167, pi / 2), 0, 0, 1.127, 0.878, 2.179, bronze, 0.044, 0.073)
pane(O.at(6.81, 1.167, pi / 2), "Glass", 0xB7B9B2, 0, 0.009, 1.126, 0.829, 2.11)
sign(O.at(6.81, 1.191, pi / 2), "salon", 0, -0.004, 1.557, 0.569, 0.174, "Print")
# Two free-standing display shelves against the back of the recess.
wall(O, 5.884, 6.702, 0x583E32, 0.057, 2.389, 3.242, 0.139)
for h in (0.421, 0.78, 1.139, 1.497, 1.853):
    box(O, "Oak", bronze, 6.287, 3.137, h, 0.787, 0.215, 0.031, 0.004)
    for i in range(6):
        x = 5.994 + i * 0.112
        turn(
            O,
            "Object",
            (0xAD8854, 0xDCBFA2, 0x9E7455)[i % 3],
            x,
            3.118,
            h + 0.014,
            [(0.032, 0), (0.037, 0.122), (0.02, 0.154), (0.02, 0.183)],
            7,
        )
        rod(O, "Fine", bronze, (x, 3.118, h + 0.198), (x, 3.118, h + 0.225), 0.019, 6)

g = O.at(6.81, 2.172, pi / 2)
casing(g, 0, 0, 1.126, 1.201, 2.136, bronze, 0.053, 0.086)
pane(g, "Glass", 0x949895, 0, 0.008, 1.126, 1.141, 2.083)
tube(
    g,
    "Iron",
    gold,
    [(-0.439, -0.032, 0.837), (-0.439, -0.128, 0.837), (-0.439, -0.128, 1.334), (-0.439, -0.032, 1.334)],
    0.017,
)
sign(g, "private", -0.044, -0.006, 1.585, 0.286, 0.092, "Tag")
g = O.at(8.261, 1.386, -pi / 2)
for i in range(3):
    for j in range(4):
        u = 0.433 * (j - 1.5)
        z = 0.782 + i * 0.303
        box(g, "Iron", 0x9C8872, u, -0.054, z, 0.428, 0.149, 0.299, 0.005)
        box(g, "Iron", iron, u, -0.132, z + 0.054, 0.281, 0.018, 0.035)
        box(g, "Iron", cream, u - 0.091, -0.138, z - 0.062, 0.144, 0.013, 0.043)
        rod(g, "Fine", bronze, (u + 0.136, -0.128, z - 0.058), (u + 0.136, -0.151, z - 0.058), 0.018, 8)
plaque(g, "ume", 0, -0.046, 1.828, 0.954, 0.174, "Print", bronze, 0.055, 0.023)
# Straight flight above a small landing, with a closed glazed upper door.
wall(O, 6.802, 8.383, 0x7A483A, base, 4.787, 5.312, 0.162)
wall(O, 6.874, 8.298, 0x644535, 4.671, 4.796, 2.41, 3.081)
wall(O, 6.779, 6.968, 0x90604A, 2.292, 4.817, 2.398, 3.108)
wall(O, 6.964, 8.289, 0xBA9B79, 2.341, 4.877, 2.271, 0.133)
for i in range(10):
    y = 2.687 + 0.207 * i
    z = base + (i + 1) * 0.174
    wall(O, 6.868, 8.283, 0x8F5840, base, z, y, 0.209)
    box(O, "Iron", 0xB18E6F, 7.576, y + 0.011, z, 1.402, 0.039, 0.012)
wall(O, 6.874, 8.291, 0x86553C, base, 1.813, 4.749, 0.627)
g = O.at(8.17, 2.657)
tube(
    g, "Iron", bronze, [(0, -0.141, 0.984), (0, -0.049, 0.984), (0, 2.183, 2.79), (0, 2.472, 2.79)], 0.029, 8
)
for i in (0, 3, 6, 9):
    rod(
        g,
        "Iron",
        chrome,
        (0, 0.03 + i * 0.207, 0.95 + i * 0.174),
        (0.17, 0.03 + i * 0.207, 0.95 + i * 0.174),
        0.017,
    )
staff(O.at(0, 0, 0, 1.793), 7.117, 8.069, 5.276, 0x40372E, 2.241, "service")
downlight(7.196, 0.475, 2.401, 24)
downlight(7.503, 1.963, 2.337, 38)
downlight(7.216, 4.155, 4.662, 41)
