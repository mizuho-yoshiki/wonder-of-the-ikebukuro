"""Two neighbouring premises facing the station. Separate street return.
The 9.5 m chamfer is the photo frontage. The long side wall is in the lane.
"""

from math import pi
from fittings import stool
from architecture import (
    H,
    W,
    alu,
    blade,
    cabinet,
    day,
    drainage,
    entry,
    frame,
    framed,
    lift,
    light,
    meter,
    plaque,
    plinth,
    room,
    seal,
    staff,
    steel,
    storeys,
    vent,
    wall,
    warm,
    window,
)
from service_tools import pinpad, receipt
from model import O, add, bar, box, letters, pane, path, rng, rod, section, sign, source, turn

pine = 0x243D32
ink = 0x22292B
wood = 0xB5763A
chalk = 0xE9E7DD
slate = 0x49484B
verdant = 0x008456
mustard = 0xFFBC16
porcelain = 0xE8E3DC
right, R = frame(1)
rake = -0.372

section("01  Two vertical bays · office signs and return")
storeys(O, 5.79, 4.211, 5, 2, 0xB8B3AC, 0x676765, "ribbon", 0.113, 0.135)
storeys(O.at(5.79), W - 5.79, 3.637, 6, 2, 0x767878, 0x676864, "ribbon", 0.062, 0.06)
storeys(right, R, 3.637, 6, 5, 0x958C81, slate, "panel", 0.17, 0.19)
wall(O, 5.726, 5.857, 0x848384, 3.638, H, -0.134, 0.301, "Iron")
for u in (0.071, 5.694, W - 0.04):
    box(O, "Iron", 0x625B54, u, -0.091, (4.12 + H) * 0.5, 0.065, 0.161, H - 4.12)
# Matsunaga has blue office film below a continuous 2F sign. The narrow
# adjoining Matsumoto building has a monochrome 2F and a billboard frame.
for j in range(4):
    a, b = 0.118 + j * 1.385, 1.47 + j * 1.385
    pane(O, "Lacquer", 0x227EAA, (a + b) / 2, -0.123, 5.526, b - a, 0.441)
    if j in (1, 3):
        sign(O, "realtor", (a + b) / 2, -0.13, 5.525, 1.179, 0.251)
plaque(O, "realtor", 2.891, -0.221, 8.165, 5.386, 0.966, "Lit", steel, 0.227)
plaque(O, "health", 2.891, -0.208, 12.238, 5.386, 1.069, "Print", steel, 0.203)
plaque(O, "storey2", 7.625, -0.209, 6.974, 3.544, 0.745, "Print", slate, 0.193)
for j in range(2):
    framed(O, 6.735 + j * 1.791, -0.133, 5.373, 1.734, 2.133, 0x26333A, slate)
for x in (5.919, 7.576, W - 0.148):
    box(O, "Iron", 0x434448, x, -0.245, 13.257, 0.068, 0.309, 11.512)
for j in range(16):
    z = 7.645 + j * 0.75
    box(O, "Iron", 0x373639, 7.624, -0.325, z, 3.586, 0.141, 0.052)
    for x in (5.92, 7.579):
        rod(O, "Iron", steel, (x, -0.302, z), (x + 1.65, -0.302, z + 0.737), 0.013, 5)
plaque(O, "loan", 7.632, -0.223, 19.462, 3.434, 1.105, "Print", alu, 0.203)
# Return the two small loan signs around the corner below the black band.
blade(O, "corner", W - 0.221, -0.459, 3.044, 0.902, 0.836, steel)
# No storefront on the through lane beyond the corner office.
wall(right, 0.001, R, 0xB9B5AC, -0.2, 3.662, 0.022, 0.171)
seal(right, 4.031, R, 0.123, 3.629, 0.022, 0x918D86, 0.737, 0.371)
plinth(right, 0.004, R)
for i in range(3):
    framed(right, 0.757 + i * 1.269, -0.036, 1.478, 1.213, 2.159, 0x556165, 0x887D71)
    plaque(right, "rent", 0.749 + i * 1.272, -0.109, 1.422, 0.986, 1.513, "Print", steel, 0.064)
plaque(right, "able", 1.979, -0.184, 3.019, 3.872, 0.897, "Lit", steel, 0.212)
for u in (4.236, 6.163, 10.065):
    drainage(right, u, -0.089)
vent(right, 5.135, -0.009, 1.877, 1.624, 0.686, 12)
meter(right, 6.491, -0.021, 1.531, 3)
for j in range(2):
    cabinet(right, 8.01 + j * 0.911, -0.257, 0.452)
    path(
        right,
        "Iron",
        steel,
        [
            (8.053 + j * 0.986, -0.239, 0.728),
            (8.108 + j * 0.991, -0.104, 1.321),
            (8.185 + j * 0.995, -0.101, 3.576),
        ],
        0.021,
    )
staff(right, 10.468, 11.757, -0.024, 0x797871, 2.342, "private", True)
vent(right, 11.135, -0.023, 2.936, 1.508, 0.403)
section("02  Apartment agency · listings and recessed glazed door")
room(O, 5.686, W, 4.185, 2.54, 0.052, 0.398, 0xD6CABE, 0xE3DECE, 0xA0BB9A, rake=rake)
wall(O, 5.694, W, 0x868881, 2.538, 3.637, -0.102, 0.299, "Iron")
plaque(O, "able", 7.615, -0.197, 3.013, 3.546, 0.891, "Lit", steel, 0.232, 0.044)
box(O, "Iron", 0x8E908C, 7.562, 0.023, 2.553, 3.687, 0.693, 0.057)
for x in (6.171, 7.576, 8.296):
    light(O, x, 0.182, 2.534, 19, day, 0.043)
wall(O, 5.73, 6.847, 0xE6DED2, -0.2, 2.556, 0.042, 0.194)
wall(O, 8.968, W, 0xE3DCCA, -0.2, 2.544, 0.041, 0.181)
plaque(O, "rent", 6.304, -0.032, 1.815, 0.989, 1.231, "Print", ink, 0.087)
plaque(O, "rent", 6.304, -0.029, 0.612, 0.987, 1.074, "Print", ink, 0.084)
plaque(O, "estate", 6.302, -0.044, 1.178, 0.826, 0.124, "Print", slate, 0.017)
window(O, 6.866, 7.534, 1, 0.181, 0.249, 2.519, steel)
entry(O, 7.557, 8.852, 0.533, 2.531, steel, False)
box(O, "Twill", 0x344442, 8.012, 0.327, 0.059, 1.029, 0.522, 0.014)
for i in range(3):
    box(O, "Oak", 0xA68057, 6.817, 1.285 + i * 0.951, 0.434, 1.393, 0.603, 0.762, 0.009)
    box(O, "Wall", 0xE0D9C6, 6.817, 1.285 + i * 0.951, 0.834, 1.434, 0.631, 0.075, 0.006)
    box(O, "Iron", 0x363634, 6.777, 1.277 + i * 0.951, 1.117, 0.49, 0.069, 0.293, 0.006)
    box(O, "Iron", 0x514E47, 6.816, 1.292 + i * 0.951, 0.924, 0.073, 0.076, 0.174)
for y in (1.607, 3.994):
    box(O, "Glow", day, 7.102, y, 2.508, 1.536, 0.224, 0.036, 0.007)
    source(O, 7.117, y, 2.455, (7.046, y, 0.647), 29, 1.584, (1, 0.982, 0.955))
sign(O, "ableWest", 6.861, 4.085, 1.82, 1.813, 0.435)
section("03  Common passage · directory and lift")
room(O, 0, 1.427, 5.657, 2.62, 0.049, 0.418, 0xCABCAD, 0xE4DACF)
lift(O, 0.722, 5.494, 0x8B8378, 0.951)
light(O, 0.811, 1.548, 2.609, 21)
light(O, 0.721, 4.865, 2.609, 32)
# Along the dividing column a small menu is visible from the pavement.
# The directory projects from a narrow, weathered pier, not from the
# common corridor. Conduit bends around the pipe cap below the sign.
wall(O, 0.049, 0.536, 0x817E79, -0.16, 2.625, -0.048, 0.377)
plaque(O, "floors", 0.317, -0.226, 1.679, 0.518, 1.14, "Print", steel, 0.184)
box(O, "Iron", 0x514D47, 0.332, -0.082, 0.574, 0.392, 0.085, 1.071)
for z in (0.479, 0.792):
    box(O, "Iron", 0xCABDAE, 0.33, -0.167, z, 0.292, 0.112, 0.221, 0.009)
    box(O, "Iron", 0x504D43, 0.369, -0.228, z, 0.048, 0.014, 0.014)
for x in (0.279, 0.384):
    path(O, "Iron", 0xDDD5C4, [(x + 0.054, -0.055, 0.103), (x, -0.147, 0.176), (x, -0.147, 0.381)], 0.017)
for r, d, c in ((0.089, 0.188, slate), (0.108, 0.237, 0x353537), (0.076, 0.301, steel)):
    rod(O, "Iron", c, (0.256, -0.122, 0.988), (0.256, -d, 0.988), r, 12)
path(
    O,
    "Iron",
    0xBFB4A0,
    [
        (0.163, -0.141, 0.073),
        (0.059, -0.138, 0.217),
        (0.059, -0.138, 1.011),
        (0.035, -0.141, 1.076),
        (0.035, -0.141, 2.563),
    ],
    0.018,
)
for z in (0.242, 0.737, 1.31, 2.167, 2.477):
    box(O, "Iron", steel, 0.06, -0.091, z, 0.091, 0.155, 0.024)
# Weighted foot and the small amber stair notice beside the mats.
for x in (0.234, 0.519):
    box(O, "Iron", 0x38393D, x, -0.27, 0.072, 0.278, 0.321, 0.145, 0.038)
    box(O, "Iron", 0x16171A, x, -0.424, 0.071, 0.146, 0.022, 0.057, 0.009)
    rod(O, "Iron", slate, (x, -0.238, 0.138), (x, -0.238, 0.166), 0.034, 9)
# Narrow freestanding channel. Neither leg pierces the two plastic weights.
notice = O.at(0.761, -0.261, -1.073)
plaque(notice, "stairs", 0, 0, 0.39, 0.226, 0.699, "Print", alu, 0.032, 0.009)
box(notice, "Iron", slate, 0, 0.018, 0.0085, 0.259, 0.102, 0.018, 0.004)
for u in (-0.104, 0.104):
    bar(notice, "Iron", alu, (u, 0.022, 0.015), (u, 0.022, 0.049), 0.018)
box(O, "Iron", 0xDFD9D0, 1.446, -0.019, 1.289, 0.144, 0.191, 2.769, 0.005)
plaque(O, "menu", 1.442, -0.143, 1.475, 0.51, 0.292, "Print", steel, 0.044)
sign(O, "subhour", 1.446, -0.152, 1.221, 0.429, 0.109)
wall(O, 0.008, 0.107, 0x777571, -0.2, 2.824, -0.033, 0.185)
section("04  Subway · raised letters, cloth valance, menu stand")
wall(O, 0.0, 5.728, porcelain, 2.612, 4.249, -0.101, 0.27)
wall(O, 0.01, 5.722, 0x858889, 4.194, 4.244, -0.139, 0.188, "Iron")
for z in (3.433, 3.817):
    box(O, "Iron", 0xACA79E, 2.943, -0.146, z, 3.172, 0.152, 0.041)
letters(O, "SUB", 2.019, -0.242, 3.635, 1.53, 0.695, mustard, 0.161)
letters(O, "WAY", 3.732, -0.242, 3.635, 1.896, 0.694, verdant, 0.16)


def arrow(x, z, d, c):
    # End arrows in matching metal-sided colours.
    q = [
        (0, -0.047),
        (0.105, -0.047),
        (0.105, -0.153),
        (0.281, 0),
        (0.105, 0.153),
        (0.105, 0.047),
        (0, 0.047),
    ]
    v = [O(x + d * u, y, z + d * h) for y in (-0.321, -0.17) for u, h in q]
    n = len(q)
    add(
        "Letter",
        c,
        v,
        [tuple(range(n)), tuple(reversed(range(n, n * 2)))]
        + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)],
    )


arrow(1.378, 3.339, -1, mustard)
arrow(4.571, 3.929, 1, verdant)
for x in (0.393, 2.487, 5.355):
    bar(O, "Iron", steel, (x, -0.107, 2.982), (x, -0.694, 2.807), 0.042)
box(O, "Iron", slate, 2.861, -0.253, 3.051, 5.721, 0.529, 0.081)
box(O, "Twill", pine, 2.878, -0.408, 2.94, 5.677, 0.674, 0.053, pitch=0.223)
box(O, "Twill", pine, 2.876, -0.721, 2.739, 5.676, 0.034, 0.235, 0.009)
for i in range(46):
    pane(O, "Twill", 0x3B5243, 0.12 + i * 0.122, -0.739, 2.743, 0.029, 0.205)
sign(O, "sub", 3.168, -0.746, 2.753, 0.859, 0.2, "Lit")
for u in (1.821, 2.305, 2.963, 4.002):
    rod(O, "Iron", slate, (u, 0.126, 2.354), (u, 0.138, 2.601), 0.047, 10)
    rod(O, "Glow", warm, (u, 0.124, 2.344), (u, 0.121, 2.355), 0.041, 10)
wall(O, 4.768, 5.786, 0xE6E2DC, -0.21, 2.629, 0.001, 0.247)
plinth(O, 4.766, 5.787)
plaque(O, "rent", 5.293, -0.071, 1.222, 0.895, 1.277, "Print", slate, 0.089)
room(O, 1.471, 5.78, 9.25, 2.634, 0.051, 0.0, 0xC59460, 0xECDFC9, 0xDFD1BD, 0xE9DFCE)
window(O, 1.534, 2.228, 1, 0.327, 0.115, 2.595, slate)
entry(O, 2.254, 3.796, 0.385, 2.613, slate, False)
window(O, 3.81, 4.757, 1, 0.376, 0.077, 2.631, slate)
plaque(O, "baguette0", 4.18, 0.205, 1.723, 0.696, 0.949, "Print", pine, 0.053)
for x in (3.937, 4.477):
    rod(O, "Iron", steel, (x, 0.237, 2.18), (x, 0.237, 2.603), 0.005, 6)
# Two separate mats. The 0.385 m door centre and both tracks lie in
# the bare strip. The woven mat sits on the 51 mm shop floor.
box(O, "Twill", pine, 3.025, 0.804, 0.058, 1.418, 0.621, 0.016)
# A perforated drain mat is flush with the apron, outside the door track.
box(O, "Iron", 0x36383A, 3.025, -0.272, 0.005, 1.534, 0.532, 0.011)
for i in range(29):
    box(O, "Iron", 0x595B58, 2.297 + i * 0.052, -0.272, 0.011, 0.019, 0.508, 0.002)
for i in range(8):
    box(O, "Iron", 0x5D5A58, 3.025, -0.505 + 0.0665 * i, 0.0125, 1.511, 0.018, 0.002)
sign(O, "sub", 3.025, 0.792, 0.068, 0.788, 0.183, "Print", pi / 2)
for x in (3.84, 4.398):
    bar(O, "Iron", alu, (x, -0.411, 0.028), (x, -0.138, 1.167), 0.023)
    bar(O, "Iron", alu, (x, 0.147, 0.081), (x, -0.138, 1.167), 0.023)
    for y, z in ((-0.41, 0.03), (0.143, 0.081)):
        box(O, "Iron", slate, x, y, z, 0.064, 0.071, 0.062, 0.006)
box(O, "Iron", steel, 4.116, -0.262, 0.715, 0.642, 0.046, 0.92, pitch=-0.223)
sign(O, "baguette1", 4.116, -0.291, 0.716, 0.597, 0.877, "Print", -0.223)


section("05  Prep counter · chilled salad pans")
# Cold well to the right as seen through the glass doors, followed by
# the toaster, wraps, card terminal and collection shelf.
# A hand can grasp the oven handle without blocking the whole aisle.
# Allow 78 cm behind the cold well, and 90 cm by the closest seat.
g = O.at(3.515, 4.977, -pi / 2)
box(g, "Oak", wood, 1.956, 0.376, 0.457, 3.891, 0.761, 0.784, 0.012)
for i in range(21):
    box(
        g,
        "Oak",
        rng.choice([0x996146, 0xAB7044, 0xA46139]),
        0.105 + i * 0.185,
        -0.011,
        0.449,
        0.183,
        0.026,
        0.67,
        0.006,
    )
box(g, "Iron", alu, 1.964, 0.343, 0.849, 3.949, 0.847, 0.057, 0.008)
box(g, "Iron", 0x797573, 2.501, 0.384, 0.892, 2.771, 0.657, 0.064)
box(g, "Iron", slate, 2.524, 0.374, 0.917, 2.718, 0.618, 0.048)
for x in (1.132, 2.505, 3.878):
    box(g, "Iron", alu, x, 0.024, 1.183, 0.042, 0.061, 0.655, 0.007)
    bar(g, "Iron", steel, (x, 0.023, 1.476), (x, 0.466, 1.583), 0.043)
    # Clear span over the centre pan, with the two end braces
    # outside the wells instead of driving the middle post into the salad.
    if x != 2.505:
        box(g, "Iron", steel, x + (-0.019 if x < 2 else 0.022), 0.446, 1.235, 0.031, 0.029, 0.72)
box(g, "Iron", steel, 2.505, 0.448, 1.58, 2.795, 0.032, 0.031, 0.003)
pane(g, "Case", 0xE5ECE1, 2.495, 0.019, 1.186, 2.749, 0.597)
pane(g, "Case", 0xE4E3CF, 2.495, 0.227, 1.531, 2.749, 0.449, -1.336)
pane(g.at(3.907, 0, pi / 2), "Case", 0xE4E2D3, 0.226, 0.014, 1.171, 0.408, 0.591)
box(g, "Iron", alu, 2.493, 0.026, 1.453, 2.812, 0.086, 0.106, 0.011)
for i in range(2):
    sign(g, "veg", 1.817 + 1.366 * i, -0.022, 1.463, 1.298, 0.129, "Print")
    box(g, "Glow", day, 1.817 + 1.366 * i, 0.059, 1.405, 1.313, 0.032, 0.019)
for j in (0, 1):
    for i in range(7):
        x, y = 1.344 + i * 0.39, 0.221 + 0.294 * j
        tray = g.at(x, y, 0, 0.953)
        # Raised, folded stainless rims with a dark recess.
        box(tray, "Iron", 0x635E56, 0, 0, 0, 0.368, 0.279, 0.043, 0.009)
        for d in (-1, 1):
            box(tray, "Iron", alu, d * 0.179, 0, 0.014, 0.012, 0.282, 0.044, 0.004)
            box(tray, "Iron", steel, 0, d * 0.136, 0.012, 0.366, 0.014, 0.041, 0.005)
        kind = (i + 2 * j) % 7
        for l in range(3):
            for m in range(5):
                if rng.random() < 0.08 + 0.028 * ((i + j) % 4):
                    continue
                u = (m - 2) * 0.059 + rng.uniform(-0.007, 0.007)
                v = (l - 1) * 0.071 + rng.uniform(-0.007, 0.007)
                tile = tray.at(u, v, rng.uniform(-0.5, 0.5), 0.02)
                # Ruffled lettuce, tomatoes, folded ham, cheese, pepper
                # strips, cut cucumbers and pitted olives each catch different highlights.
                if kind in (0, 4):
                    for e in (-1, 1):
                        c = (
                            rng.choice([0x8DAE37, 0x6A8C36, 0xABC85A])
                            if not kind
                            else rng.choice([0xA6321D, 0xD64422, 0xE65A36])
                        )
                        box(
                            tile.at(0, 0, rng.uniform(-0.481, 0.481)),
                            "Object",
                            c,
                            0,
                            0.009 * e,
                            0.017,
                            0.069,
                            0.036 if not kind else 0.017,
                            0.013,
                            pitch=e * 0.66,
                        )
                elif kind in (1, 5):
                    red = kind == 1
                    turn(
                        tile,
                        "Object",
                        0xC54428 if red else 0x426E30,
                        0,
                        0,
                        0,
                        [(0.032, 0), (0.034, 0.028), (0.029, 0.031)],
                        9,
                    )
                    turn(
                        tile,
                        "Object",
                        0xED6C40 if red else 0xB5C772,
                        0,
                        0,
                        0.031,
                        [(0.025, 0), (0.026, 0.002)],
                        8,
                    )
                    if red:
                        for e in (-1, 1):
                            box(tile, "Object", 0xFCC488, 0, 0.01 * e, 0.034, 0.017, 0.008, 0.002)
                elif kind in (2, 3):
                    for e in range(2):
                        box(
                            tile.at(0, 0, 0.18 * e),
                            "Object",
                            0xB56F57 if kind == 2 else 0xEBCC68,
                            0,
                            0,
                            0.008 + 0.011 * e,
                            0.063,
                            0.056,
                            0.012,
                            0.002,
                            0.043,
                        )
                else:
                    turn(
                        tile,
                        "Object",
                        0x443D22,
                        0,
                        0,
                        0,
                        [(0.012, 0), (0.026, 0.014), (0.018, 0.036), (0.009, 0.037), (0.008, 0.016)],
                        8,
                    )
        if i % 2 == j:
            for k in (-1, 1):
                u = 0.066 + 0.022 * k
                path(
                    tray,
                    "Iron",
                    steel,
                    [(u, 0.012, 0.032), (u + 0.016, 0.087, 0.062), (0.114, 0.123, 0.141)],
                    0.006,
                )
                box(tray, "Iron", alu, u, 0.019, 0.033, 0.026, 0.073, 0.018, 0.004, 0.29)
            box(tray, "Iron", slate, 0.114, 0.124, 0.141, 0.022, 0.027, 0.023, 0.006)
for i in range(2):
    y = 3.884 - i * 1.322
    plaque(O.at(5.532, y, -pi / 2), "menu", 0, -0.027, 1.982, 1.109, 0.609, "Lit", slate, 0.095, 0.026)
    box(O, "Oak", wood, 5.432, y, 0.498, 0.457, 1.304, 0.884)
    box(O, "Iron", steel, 5.417, y, 0.951, 0.571, 1.323, 0.043, 0.006)
for j in range(5):
    for i in range(2):
        box(O, "Wall", 0xEFE8D3, 5.331, 3.682 + 0.471 * i, 0.995 + j * 0.045, 0.289, 0.369, 0.045, 0.005)
        box(O, "Object", pine, 5.184, 3.682 + 0.471 * i, 0.995 + 0.045 * j, 0.009, 0.063, 0.044)
box(O, "Iron", slate, 5.323, 2.62, 1.2675, 0.368, 0.616, 0.59, 0.026)
oven = O.at(5.138, 2.62, -pi / 2)
for i in range(2):
    z = 1.147 + 0.241 * i
    framed(oven, 0, 0, z, 0.497, 0.189, 0x4F3826, steel, 0.019)
    path(
        oven,
        "Iron",
        steel,
        [
            (-0.178, 0.003, z + 0.051),
            (-0.178, -0.056, z + 0.051),
            (0.178, -0.056, z + 0.051),
            (0.178, 0.003, z + 0.051),
        ],
        0.012,
    )
    for e in (-1, 1):
        box(oven, "Object", verdant if e > 0 else 0xE6A548, e * 0.267, -0.011, z, 0.027, 0.037, 0.049, 0.003)
for j in range(12):
    box(oven, "Iron", ink, -0.197 + 0.036 * j, -0.004, 1.012, 0.02, 0.013, 0.039)
box(g, "Iron", alu, 0.56, 0.269, 1.045, 0.064, 0.051, 0.341)
box(g, "Object", ink, 0.562, 0.269, 1.237, 0.416, 0.072, 0.281, 0.008, -0.16)
sign(g, "sub", 0.563, 0.211, 1.24, 0.37, 0.093, "Lit", -0.16)
pinpad(g, 0.422, 0.051, 0.8775, -0.18)
receipt(g, 0.88, 0.294, 0.8775, 0.146, pine)
box(g, "Iron", slate, 0.558, 0.265, 0.887, 0.211, 0.184, 0.019, 0.004)
box(g, "Object", pine, 0.162, 0.051, 0.889, 0.306, 0.249, 0.023, 0.006)
box(g, "Iron", steel, 0.162, 0.051, 0.904, 0.291, 0.226, 0.008, 0.003)
for i in (0, 1):
    rod(O, "Iron", slate, (3.68 + 0.806 * i, 2.116, 2.273), (3.68 + 0.806 * i, 2.116, 2.642), 0.012)
plaque(O, "order", 4.087, 2.062, 2.157, 1.136, 0.216, "Lit", pine, 0.065)
section("06  Tomato prints · long windowless seating room")
for i in range(10):
    x = 1.827 + 0.393 * i
    for j in range(7):
        y = 0.709 + 1.301 * j
        box(O, "Oak", rng.choice([0xD19963, 0xCB935A, 0xDEAB69]), x, y, 0.054, 0.39, 1.296, 0.005)
# A counter follows both sides at the back, leaving the till queue clear.
for signum, x, y, l in [(1, 1.832, 6.74, 4.704), (-1, 5.397, 7.179, 3.846), (1, 1.832, 2.682, 1.837)]:
    box(O, "Oak", wood, x, y, 0.886, 0.518, l, 0.077, 0.008)
    box(O, "Oak", 0x9A5F33, x - signum * 0.222, y, 0.452, 0.077, l, 0.793)
    box(O, "Oak", 0x975927, x - signum * 0.222, y, 0.99, 0.022, l, 0.141)
    for j in range(int(l / 0.609)):
        v = y - l * 0.5 + 0.383 + j * 0.62
        if v > 8.374:
            continue
        u = x + signum * 0.517
        if j % 2 == 0:
            plug = O.at(x - signum * 0.208, v, signum * pi / 2, 0.987)
            box(plug, "Iron", ink, 0, -0.008, 0, 0.139, 0.02, 0.072, 0.004)
            for h in (-1, 1):
                box(plug, "Iron", slate, h * 0.032, -0.019, 0, 0.049, 0.006, 0.039, 0.002)
                for k in (-1, 1):
                    box(plug, "Object", 0x121214, h * 0.032 + 0.009 * k, -0.023, 0, 0.005, 0.003, 0.018)
        stool(O, u, v, 0.057, "footrest", ink, 0x302C28, "Wall", foot=slate, shadow=0.412)
box(O, "Oak", wood, 3.641, 8.936, 0.884, 3.061, 0.41, 0.076, 0.011)
for side in (-1, 1):
    box(O, "Oak", 0x875B35, 3.641 + 1.347 * side, 8.935, 0.452, 0.066, 0.352, 0.793)
    stool(O, 3.641 + side * 0.445, 8.473, 0.057, "footrest", ink, 0x302C28, "Wall", foot=slate, shadow=0.412)
plaque(O, "tomato", 3.582, 9.104, 1.709, 1.529, 1.226, "Print", wood, 0.053)
for s, x in [(1, 1.652), (-1, 5.579)]:
    plaque(O.at(x, 6.312, s * pi / 2), "tomato", 0, 0, 1.705, 1.331, 0.948, "Print", wood, 0.054)
for i in range(2):
    x = 2.23 + 2.534 * i
    box(O, "Iron", slate, x, 4.91, 2.582, 0.058, 8.266, 0.036)
    for j in range(9):
        y = 0.97 + 0.971 * j
        turn(O, "Iron", slate, x, y, 2.454, [(0.053, 0), (0.057, 0.124)], 10)
        light(O, x, y, 2.452, 24 if not j % 2 else 0, day, 0.046)
for y in (3.358, 6.964):
    box(O, "Wall", chalk, 3.506, y, 2.579, 0.883, 0.886, 0.107, 0.013)
    for i in range(13):
        box(O, "Iron", steel, 3.506, y - 0.36 + i * 0.06, 2.521, 0.726, 0.031, 0.021)
sign(O, "exit", 2.067, 4.967, 2.26, 0.342, 0.124, "Lit")
box(O, "Wall", chalk, 2.067, 5.021, 2.26, 0.361, 0.096, 0.148)
rod(O, "Iron", slate, (2.067, 5.021, 2.279), (2.067, 5.021, 2.599), 0.015)
views = {
    "well": ((2.653, 2.846, 1.673), (3.928, 2.536, 1.034), 44),
    "salon": ((3.077, 4.386, 1.599), (3.365, 8.349, 1.107), 59),
    "front": ((1.133, -8.472, 1.613), (4.402, 0.312, 2.349), 49),
    "detail": ((2.51, -0.539, 1.547), (3.876, 2.201, 1.274), 48),
    "lane": ((14.572, -1.29, 1.61), (6.12, 2.273, 1.695), 52),
}
