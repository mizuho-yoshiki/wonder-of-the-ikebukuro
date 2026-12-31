"""39 Building, 1-19-1. One restaurant with entrances on two streets.

O faces the bus loop. K faces Komachi Street. The diagonal between them
is a different address below grade. Measurements along the three edges
come from PLATEAU. Door and counter details are fitted to the photographs.
"""

import json
from math import pi, sin
from architecture import (
    H,
    W,
    frame,
    wall,
    seal,
    steel,
    alu,
    plaque,
    framed,
    drainage,
    graphite,
    light,
    day,
    vent,
)
from model import (
    O,
    box,
    bar,
    rod,
    turn,
    path,
    grid,
    pane,
    sign,
    letters,
    section,
    instance,
    add,
    faces6,
    outlines,
    output,
)
from katsu_dining import dining

A, D = frame(1)
K, L = frame(2)
outlines.update(json.loads((output / "type-katsu.json").read_text()))
milk, coal, cream, framebrown = 0xEAE5D8, 0x28252C, 0xFFEDC7, 0x514444
tile, rail = 0xC8C2B9, 0x47413D
sill = 0.052
# Keep in sync with the stair opening in junctionAccess.ts. Only the first
# 13 treads are open to the sky. Below that the stairs have >2.08 m headroom.
stairwell = (-1.055, 1.022, 2.381, 2.239)


def deck(f, a, b, y0, y1, z, h, c=tile, mat="Wall", edge=0):
    box(f, mat, c, (a + b) / 2, (y0 + y1) / 2, z - h / 2, b - a, y1 - y0, h, edge)


def header(f, a, b):
    # Fluted black fascia. The small blade on the clipped edge is the
    # basement restaurant's, not an extension of this sign.
    w = b - a
    n = round(w / 0.078)
    wall(f, a, b, 0x212227, 2.634, 3.89, -0.186, 0.44)
    for i in range(n):
        x = a + (i + 0.5) * w / n
        box(f, "Iron", 0x3D3B40, x, -0.212, 3.262, 0.033, 0.067, 1.244)
    for h in (2.636, 3.878):
        box(f, "Iron", graphite, (a + b) * 0.5, -0.108, h, w, 0.31, 0.028)
    plaque(f, "kat", a + 0.618, -0.369, 3.259, 0.904, 0.902, "Lit", coal, 0.131)
    # The channel lettering stands on hidden backing rails.
    for h in (3.16, 3.34):
        box(f, "Iron", coal, a + 0.486 * w, -0.259, h, w - 0.47 - 0.937 - 1.51, 0.072, 0.041)
    letters(f, "かつや", a + 0.491 * w, -0.329, 3.268, w - 3.238, 0.716, 0xFFF7EA, 0.109)
    for i, t in enumerate(("rice", "pork")):
        g = f.at(b - 0.403 - 0.523 * i, 0)
        # Small independently lit printed panels held off the ribs.
        plaque(g, t, 0, -0.363, 3.266, 0.409, 0.912, "Lit", 0xCC6221, 0.13)
    for u in (a + 0.2, b - 0.2):
        box(f, "Iron", coal, u, -0.072, 2.565, 0.07, 0.186, 0.106)
    # Brown canvas roller over each entrance with folded piping.
    rod(f, "Iron", alu, (a + 0.093, -0.125, 2.582), (b - 0.093, -0.125, 2.582), 0.049, 10)
    box(f, "Twill", 0x685148, a + w / 2, -0.172, 2.496, w - 0.126, 0.068, 0.189, 0.007)
    box(f, "Cotton", 0xB19580, a + w / 2, -0.176, 2.403, w - 0.145, 0.074, 0.012)
    sign(f, "cloth", a + w / 2, -0.21, 2.489, 0.416, 0.127)


def sliding(f, x, y, opening, facing, walltop=2.397):
    """Single leaf plus a fixed sidelight. x is the opening centre.
    Facing is the side of the pocket. A 75 mm step between tracks
    clears both the leaf and the safety decals for the complete stroke.
    """
    w = opening + 0.07
    mid = x + facing * w * 0.5
    for h in (0.067, 2.294):
        box(f, "Iron", rail, mid, y + 0.041, h, 2 * w + 0.143, 0.17, 0.029 if h < 1 else 0.117)
    box(f, "Iron", coal, mid, y - 0.017, 2.262, 0.324, 0.154, 0.101, 0.007)
    box(f, "Case", 0x465063, mid, y - 0.099, 2.241, 0.177, 0.016, 0.035)
    for j in (-1, 1):
        box(f, "Iron", rail, mid + j * (w + 0.029), y + 0.046, 1.165, 0.056, 0.156, 2.211)
    for fixed in (0, 1):
        a = x + facing * fixed * w
        b = y + fixed * 0.075
        pane(f, "Case" if f is O else "Glass", 0xD5E2DA, a, b, 1.158, w - 0.037, 2.136)
        for j in (-1, 1):
            box(f, "Iron", 0x5B5350, a + j * (w - 0.023) * 0.5, b, 1.164, 0.022, 0.036, 2.159)
        for height in (0.113, 2.18):
            box(f, "Iron", rail, a, b, height, w, 0.046, 0.071)
        box(f, "Lacquer", 0xE97924, a, b, 1.033, w - 0.032, 0.016, 0.031)
        if not fixed:
            sign(f, "kat", a, b - 0.013, 1.501, 0.348, 0.348)
            sign(f, "times", a, b - 0.013, 0.898, 0.555, 0.201)
            sign(f, "inward" if facing > 0 else "door", a, b - 0.014, 1.035, 0.158, 0.041)
        else:
            sign(f, "kat", a, b - 0.012, 1.512, 0.276, 0.276)
    wall(f, mid - w - 0.071, mid + w + 0.071, rail, 2.345, walltop + 0.034, y - 0.033, 0.193, "Iron")


def vestibule():
    section("01 • Station side / setback, directory, twin tracks")
    header(O, 0.085, W - 0.047)
    # The queue turns to face the second automatic door. The split at the
    # back of the lobby leaves a separate entrance for the upstairs offices.
    wall(O, 0.003, 2.463, 0xDDD9CB, -0.212, 2.674, 0.012, 0.168)
    seal(O, 0.065, 2.391, 0.021, 2.566, 0.008, 0x99918A, 0.371, 0.394)
    wall(O, 0.013, 0.11, steel, -0.13, 2.621, -0.013, 0.285, "Iron")
    wall(O, 6.478, W, milk, -0.207, 2.685, 0.003, 2.51)
    wall(O, 2.331, 2.484, 0xBEB6A6, -0.184, 2.69, 0, 1.019)
    deck(O, 2.397, 6.485, 0, 2.359, sill, 0.22, 0xC6B8AB)
    for j in range(1, 11):
        deck(O, 2.445 + j * 0.351, 2.457 + j * 0.351, 0.082, 1.888, sill + 0.003, 0.008, 0x958779)
    for j in range(1, 6):
        deck(O, 2.426, 6.472, 0.032 + j * 0.337, 0.043 + j * 0.337, sill + 0.004, 0.009, 0x8D847C)
    deck(O, 2.464, 6.48, 0.015, 2.42, 2.687, 0.137, milk)
    deck(O, 2.464, 4.94, 2.359, 2.5, sill, 0.208)
    deck(O, 2.491, 4.853, 0.729, 1.451, sill + 0.014, 0.016, 0x503C32, "Twill", 0.004)
    for i in range(3):
        x = 2.842 + i * 0.835
        light(O, x, 0.711, 2.552, 19, day, 0.053)
    # Open street screen. The two side leaves are parked in narrow channels.
    for x in (2.519, 4.909):
        box(O, "Iron", alu, x, 0.098, 1.279, 0.067, 0.164, 2.476, 0.004)
    # Two 590 mm sliding leaves span the 1.143 m clear gap at closure.
    for x in (2.8475, 4.5805):
        for j in range(2):
            g = O.at(x, 0.087 + 0.079 * j)
            pane(g, "Glass", 0xD4E0DE, 0, 0, 1.164, 0.556, 2.13)
            for side in (-1, 1):
                box(g, "Iron", alu, side * 0.2805, 0, 1.157, 0.029, 0.041, 2.168)
            for z in (0.105, 2.194):
                box(g, "Iron", alu, 0, 0, z, 0.59, 0.043, 0.075)
    wall(O, 2.489, 4.941, alu, 2.218, 2.605, 0.026, 0.26, "Iron")
    box(O, "Iron", graphite, 3.716, 0.036, 2.29, 0.183, 0.075, 0.071)
    sliding(O, 3.148, 1.576, 1.073, 1, 2.554)
    # A brown stone return masks the tracks from the service corridor.
    wall(O, 4.884, 5.013, 0xC8C1B5, -0.117, 2.69, 1.537, 0.928)
    wall(O, 2.396, 2.528, 0xC8C1B5, 1.034, 2.66, 0.931, 1.512)
    wall(O, 2.457, 2.553, 0xE5E0D1, -0.189, 1.038, 1.042, 1.413)
    wall(O, 4.937, 6.534, milk, -0.17, 2.633, 0.033, 0.27)
    # Separate frames behind the wall's glazing, not posters over the doorway.
    for i in range(6):
        x = 5.348 + 0.693 * (i % 2)
        z = 1.863 - 0.648 * (i // 2)
        plaque(O, "up" + str(i), x, -0.025, z, 0.649, 0.602, "Print", 0xA29F97, 0.069)
        pane(O, "Glass", 0xB1D0CC, x, -0.035, z, 0.66, 0.606)
    # Recess at the right of the internal door, return past the directory.
    wall(O, 5.012, 6.537, milk, -0.137, 2.64, 2.288, 0.181)
    framed(O, 5.71, 2.281, 1.08, 1.187, 2.035, 0x928683, rail, inset=0.013)
    plaque(O, "mark", 5.701, 2.197, 2.315, 0.464, 0.153, d=0.097)
    # Recessed office lobby. Separate the brushed door leaves and
    # connect the call panel to the adjacent pier.
    box(O, "Iron", coal, 5.71, 2.282, 1.08, 0.012, 0.014, 1.947)
    box(O, "Iron", steel, 6.39, 2.265, 1.19, 0.087, 0.058, 0.443, 0.004)
    box(O, "Iron", coal, 6.39, 2.228, 1.251, 0.063, 0.018, 0.094)
    box(O, "Iron", cream, 6.39, 2.229, 1.118, 0.034, 0.026, 0.034)
    plaque(O, "stairnote", 1.768, -0.128, 1.493, 0.827, 1.201, "Print", steel, 0.146)
    box(O, "Iron", rail, 1.783, -0.238, 2.181, 0.778, 0.503, 0.038, 0.01)
    rod(O, "Glow", cream, (1.433, -0.401, 2.148), (2.13, -0.401, 2.148), 0.017)
    plaque(O, "toriMenu", 0.567, -0.078, 1.383, 0.801, 1.18, "Print", coal, 0.104)
    box(O, "Iron", steel, 0.611, -0.052, 0.395, 0.932, 0.136, 0.569, 0.009)
    vent(O, 0.609, -0.129, 0.396, 0.545, 0.217)
    deck(O, 2.438, 4.997, -0.045, 0.246, sill + 0.008, 0.036, alu, "Iron")


def sample():
    turn(O, "Object", 0xE7E3DE, 0, 0, 0, [(0.026, 0), (0.031, 0.011), (0.031, 0.112), (0.025, 0.12)], 10)


def machine(f, u, variant):
    # Recessed pair of refrigerated drink machines. The neighbouring shop's
    # passage uses the opposite side of this pier. No intrusion on the road.
    f = f.at(u, 0.068)
    red = 0xB71920 if variant else 0xD12622
    for x in (-0.375, 0.375):
        box(f, "Iron", coal, x, 0.356, 0.101, 0.108, 0.557, 0.099, 0.009)
    box(f, "Lacquer", red, 0, 0.352, 1.023, 0.975, 0.709, 1.787, 0.022)
    box(f, "Wall", 0x383237, 0, -0.008, 1.365, 0.908, 0.067, 0.972, 0.006)
    box(f, "Glow", 0xE0EFFB, 0, -0.047, 1.385, 0.867, 0.029, 0.898)
    for row in range(3):
        z = 1.007 + 0.292 * row
        box(f, "Iron", 0xD2DFDD, 0, -0.104, z, 0.873, 0.119, 0.035, 0.005)
        sign(f, "iced", 0, -0.169, z, 0.247, 0.032)
        for i in range(10):
            x = (i - 4.5) * 0.085
            idx = (i // 2 + variant * 3 + row * 4) % 5
            unit = f.at(x, -0.109, 0, z + 0.019)
            instance("aluminium cans", unit, sample)
            grid(
                "Print",
                0xFFFFFF,
                6,
                1,
                lambda t, v: unit(0.032 * sin(pi * (t - 0.5)), -0.032 * sin(pi * t), 0.011 + 0.102 * v),
                "can" + str(idx),
            )
            if idx == 1 or idx == 3:
                rod(unit, "Case", 0xC3DEF1, (0, 0, 0.115), (0, 0, 0.159), 0.026, 8, 0.013)
                rod(
                    unit,
                    "Lacquer",
                    0x3268A4 if idx == 1 else 0xE77336,
                    (0, 0, 0.158),
                    (0, 0, 0.176),
                    0.018,
                    8,
                )
            box(f, "Object", 0x39353F, x, -0.083, z - 0.047, 0.063, 0.033, 0.027)
            box(
                f,
                "Glow",
                0x5097BF if idx != 2 or not variant else 0xF18151,
                x,
                -0.105,
                z - 0.051,
                0.047,
                0.012,
                0.013,
            )
        box(f, "Glow", 0xD6E6F2, 0, -0.102, z + 0.218, 0.862, 0.087, 0.027)
    for x in (-0.456, 0.456):
        box(f, "Lacquer", red, x, -0.088, 1.394, 0.04, 0.186, 0.998, 0.005)
    box(f, "Lacquer", red, 0, -0.039, 0.533, 0.932, 0.117, 0.773)
    box(f, "Lacquer", red, 0, -0.097, 1.903, 0.964, 0.175, 0.041)
    pane(f, "Glass", 0xD8EFFF, 0, -0.18, 1.407, 0.87, 0.954)
    plaque(f, "vend", -0.193, -0.118, 0.702, 0.438, 0.218, "Print", milk, 0.033)
    box(f, "Lacquer", graphite, 0.241, -0.127, 0.685, 0.319, 0.091, 0.318, 0.023)
    for x, z, tint, r in (
        (0.196, 0.716, 0x82B6AF, 0.047),
        (0.338, 0.775, steel, 0.031),
        (0.312, 0.607, 0xE77124, 0.022),
    ):
        rod(f, "Lacquer", tint, (x, -0.172, z), (x, -0.184, z), r, 12)
    box(f, "Iron", coal, 0.336, -0.185, 0.776, 0.007, 0.012, 0.043)
    box(f, "Iron", 0xE0DECD, 0.158, -0.177, 0.601, 0.123, 0.05, 0.046)
    box(f, "Iron", coal, 0.158, -0.205, 0.602, 0.105, 0.019, 0.016)
    box(f, "Iron", alu, -0.061, -0.099, 0.375, 0.691, 0.07, 0.186, 0.015)
    box(f, "Case", 0x252229, -0.061, -0.142, 0.375, 0.642, 0.045, 0.158, 0.008)
    box(f, "Iron", 0x948476, -0.061, -0.163, 0.418, 0.608, 0.046, 0.017)
    vent(f, 0.34, -0.133, 0.371, 0.081, 0.142, 5)
    box(f, "Iron", steel, 0, -0.089, 0.151, 0.917, 0.059, 0.068)


def alley():
    section("02 • Komachi Street / vending machines, second entrance")
    header(K, 0.716, 7.406)
    # Building services to the left of the two recessed cabinets.
    wall(K, 0, 0.704, 0x656165, -0.203, 2.798, 0.014, 0.517)
    drainage(K, 0.188, -0.059, 3.647, 0.041)
    vent(K, 0.423, -0.106, 1.976, 0.322, 0.621)
    wall(K, 0.698, 2.858, 0xBDAAA1, -0.19, 2.782, 0.826, 0.141)
    wall(K, 2.751, 2.944, milk, -0.182, 2.791, 0.023, 0.891)
    wall(K, 5.34, 7.433, milk, -0.186, 2.683, 0.037, 0.358)
    wall(K, 2.853, 5.449, framebrown, 2.336, 2.68, 0.02, 0.489, "Iron")
    deck(K, 0.637, 7.411, -0.123, 0.65, 0.05, 0.185, rail, "Iron")
    deck(K, 0.689, 2.844, 0.387, 0.96, 0.06, 0.207, tile)
    deck(K, 2.792, 7.391, 0.36, 0.866, sill, 0.188, tile)
    deck(K, 2.918, 5.285, 0.347, 0.837, sill + 0.012, 0.013, alu, "Iron")
    sliding(K, 4.712, 0.282, 1.078, -1, 2.386)
    for i, x in enumerate([1.237, 2.237]):
        machine(K, x, i)
    plaque(K, "take", 6.169, -0.068, 1.378, 1.201, 1.962, "Print", coal, 0.111)
    for z in (0.358, 2.404):
        box(K, "Iron", alu, 6.169, -0.087, z, 1.237, 0.049, 0.026)
    for x in (6.914, 7.23):
        box(K, "Iron", steel, x, -0.017, 1.243, 0.173, 0.138, 2.421)
    box(K, "Iron", graphite, 7.431, 0.186, 1.234, 0.152, 0.53, 2.53)
    # The first storey above the pocket uses the projecting side wall as its sill.
    deck(K, 0, 7.461, -0.005, 0.915, 2.689, 0.141, milk)
    wall(K, 7.371, L, 0x383134, -0.193, 2.61, 0.018, 0.077, "Iron")


def basement():
    section("03 • Toritetsu / corner landing, return and stair")
    # Chamfer / west jamb. A one-step turn towards the east keeps the
    # flight below the vestibule, clear of both entrances and the kitchen.
    wall(A, 0, 0.179, rail, -0.231, 2.51, -0.011, 0.22, "Iron")
    wall(A, 1.794, D, 0xCBC5BE, -0.17, 2.543, 0.04, 0.161)
    wall(A, -0.018, D, graphite, 2.405, 2.737, -0.106, 0.404, "Iron")
    wall(A, 0.025, D - 0.025, rail, 2.719, 3.206, -0.101, 0.451)
    # A clipped slab follows the exact chamfer and stops at the first riser.
    edge = [(-2.79, 1.812), (-1.014, 0.682), (-1.014, 2.271), (-2.768, 2.271)]
    add("Wall", 0xB7784E, [O(x, y, z) for z in (-0.189, 0.051) for x, y in edge], faces6)
    wall(O, -2.683, 2.445, milk, -3.472, 2.58, 2.225, 0.156)
    wall(O, -1.042, 2.42, tile, -3.465, 2.663, 0.907, 0.137)
    wall(O, -2.737, -2.632, milk, -0.193, 2.398, 1.814, 0.529)
    deck(O, -2.881, 2.449, 1.901, 2.409, 2.651, 0.194)
    deck(A, 0.045, 1.791, 0.02, 1.437, 2.585, 0.152, milk)
    # 18 rises down, with high contrast nosings and a wall handrail.
    for i in range(18):
        x = -1.025 + 0.26 * i
        z = sill - 0.179 * (i + 1)
        deck(O, x, x + 0.26, 1.026, 2.245, z, 0.196, 0xAC6142)
        deck(O, x - 0.014, x + 0.064, 1.039, 2.226, z + 0.004, 0.027, 0xD49467, "Wall", 0.004)
        deck(O, x - 0.005, x + 0.014, 1.043, 2.219, z + 0.006, 0.01, 0x433331, "Iron")
    deck(O, 3.65, 4.99, 1.033, 2.235, -3.17, 0.216, framebrown)
    wall(O, 2.401, 5.085, framebrown, -3.38, -0.205, 2.22, 0.17)
    wall(O, 2.397, 5.098, framebrown, -3.38, -0.207, 0.894, 0.143)
    wall(O, 4.926, 5.063, coal, -3.419, -0.205, 1.032, 1.244)
    deck(O, 2.397, 5.013, 1.017, 2.252, -0.174, 0.114, framebrown)
    deck(O, 2.362, 2.47, 1.027, 2.248, 0.073, 0.253, rail)
    deck(O, -1.028, 2.451, 1.008, 2.244, 2.665, 0.189, milk)
    box(O, "Wall", framebrown, -1.824, 2.216, 1.401, 1.656, 0.058, 0.597)
    sign(O, "stamp", -1.814, 2.176, 1.412, 0.745, 0.413)
    # The decal follows the slope of the stair and stays visible between menus.
    bar(O, "Oak", framebrown, (-1.019, 2.192, 1.384), (3.831, 2.192, -1.952), 0.594, 0.047)
    for i in range(7):
        x = -0.812 + i * 0.455
        sign(O, "lunch" if i % 2 == 0 else "spit", x, 2.16, 1.25 - 0.688 * (x + 0.81), 0.12, 0.393)
    for y, d in ((1.137, -1), (2.122, 1)):
        path(O, "Oak", 0x79472B, [(-1.004, y, 0.86), (3.611, y, -2.314), (4.072, y, -2.314)], 0.034, 10)
        for i in range(5):
            x = -0.88 + i * 0.977
            h = 0.86 - (x + 1.004) * 0.688
            rod(O, "Iron", alu, (x, y, h), (x, y + d * 0.115, h - 0.041), 0.014, 6)
    # A corner mat and first set of lunch menus, all behind the curb.
    deck(A, 0.194, 1.378, 0.133, 0.742, sill + 0.014, 0.017, 0x322C29, "Twill")
    sign(A, "stamp", 0.786, 0.433, sill + 0.027, 0.851, 0.462, "Print", -pi / 2)
    for x, z in ((2.153, 1.847), (2.907, 1.847), (2.55, 0.836)):
        plaque(
            A,
            "yakitori" if z < 1 else "toriMenu",
            x,
            -0.051,
            z,
            0.679 if z > 1 else 1.266,
            0.991 if z > 1 else 0.856,
            "Print",
            coal,
            0.106,
        )
    plaque(A, "tori", D * 0.5, -0.134, 2.935, D - 0.129, 0.435, "Lit", coal, 0.077)
    # Rolled sunshade on the lintel, steel brackets, angled light over the landing.
    rod(A, "Iron", 0xA49C92, (0.025, -0.299, 2.517), (D - 0.017, -0.299, 2.517), 0.076, 12)
    for x in (0.164, D - 0.179):
        box(A, "Iron", steel, x, -0.17, 2.543, 0.062, 0.346, 0.131)
    for x in (0.463, 1.533, 2.718):
        light(A, x, 0.033, 2.402, 17, day, 0.047)
    light(A, 0.894, 0.871, 2.436, 34)
    light(O, 0.338, 1.642, 2.479, 23)
    light(O, 1.926, 1.712, 2.479, 28)
    # Two-sided blade visible up and down the crossing.
    f = A.at(0.118, -0.489, pi / 2)
    box(f, "Iron", rail, 0, 0, 2.97, 0.904, 0.123, 0.421, 0.009)
    for t in (0, pi):
        sign(f.at(0, 0, t), "tori", 0, -0.065, 2.971, 0.88, 0.383, "Lit")


def upper():
    section("04 • 39 Building / display casing and the two rental windows")
    for i, (f, w) in enumerate(((O, W), (A, D), (K, L))):
        # The street fascia stops short of each jamb. Continue the spandrel
        # behind it, covering the narrow piers at both ends of the sign.
        wall(f, 0, w, milk if i < 2 else 0xBFBCB4, 3.12 if i == 1 else 2.59, H, 0.023, 0.238)
        seal(f, 0, w, 3.9, H - 0.21, 0.02, 0xA9A499, 0.46, 0.37)
        for z in (3.928, 7.076, 11.476, 21.597, H - 0.124):
            box(f, "Iron", 0xA39C96, w / 2, -0.027, z, w, 0.234, 0.076)
        for z in (7.124, 11.521, H - 0.053):
            box(f, "Iron", alu, w / 2, -0.054, z, w, 0.302, 0.078)
        if i == 1:
            continue
        # Mullions in front of the lettering; the alley side uses a longer run.
        a, b = (0.201, w - 0.204) if not i else (0.775, w - 0.675)
        label = "minis" if not i else "mini"
        framed(f, (a + b) / 2, -0.023, 5.411, b - a, 2.735, 0x52535A, alu, inset=0.013)
        box(f, "Wall", 0xCFCDC0, (a + b) / 2, -0.054, 5.361, b - a - 0.112, 0.068, 2.256)
        sign(f, label, (a + b) / 2, -0.094, 5.295, b - a - 0.24, 1.664)
        pane(f, "Glass", 0xD3D8D3, (a + b) / 2, -0.117, 5.386, b - a - 0.122, 2.568)
        for j in range(7):
            x = a + 0.054 + j * (b - a - 0.108) / 6
            box(f, "Iron", 0x6E6A65, x, -0.131, 5.398, 0.047, 0.077, 2.612)
        for z in (4.122, 6.39, 6.717):
            box(f, "Iron", 0x918A85, (a + b) / 2, -0.133, z, b - a, 0.079, 0.063)
        for z in (12.623, 16.087, 19.497, 23.168):
            x, wnd = (2.743, 4.43) if not i else (3.627, 6.516)
            framed(f, x, -0.034, z, wnd, 1.109, 0x414449, 0x969490, 0.058, inset=0.013)
            for j in range(6):
                t = x - wnd / 2 + 0.063 + (j + 0.5) * (wnd - 0.126) / 6
                box(
                    f,
                    "Lacquer",
                    (0x687174, 0x92938E, 0x444347, 0x545B5E)[(int(z) + j + i) % 4],
                    t,
                    -0.069,
                    z,
                    (wnd - 0.141) / 6 - 0.037,
                    0.019,
                    0.94,
                )
                if j > 0:
                    box(f, "Iron", steel, t - (wnd - 0.126) / 12, -0.114, z, 0.039, 0.133, 1.014)
                if (j + int(z)) % 4 == 0:
                    for k in range(11):
                        box(
                            f,
                            "Iron",
                            0x918D85,
                            t,
                            -0.122,
                            z + 0.435 - k * 0.059,
                            (wnd - 0.141) / 6 - 0.052,
                            0.053,
                            0.022,
                        )
            box(f, "Iron", alu, x, -0.101, z - 0.589, wnd + 0.066, 0.311, 0.04)
        if i:
            drainage(f, 0.344, -0.046, H - 0.31, 0.053)
            for z in (9.028, 15.747, 22.617):
                vent(f, 7.435, -0.088, z, 0.73, 0.534, 7)
            for z in (10.16, 13.76, 17.12, 20.64):
                box(f, "Iron", framebrown, 3.519, -0.06, z, 5.866, 0.163, 0.076)
                for j in range(6):
                    box(f, "Iron", rail, 1.114 + j * 0.974, -0.093, z + 0.078, 0.044, 0.143, 0.098)
    # The three faces meet at the bundled conduit, not on the actual screen.
    for f, x in ((O, 0.034), (O, W - 0.062), (A, 0.018), (K, 0.733), (K, L - 0.47)):
        box(f, "Iron", alu, x, -0.084, 7.763, 0.118, 0.26, 8.298)
    plaque(A, "toriz", D / 2, -0.38, 4.787, D - 0.411, 2.875, "Lit", coal, 0.428)
    # Two separate stone wings conceal the supports of the folded sign.
    for x in (0.091, D - 0.101):
        box(A, "Iron", 0xB4A183, x, -0.126, 7.609, 0.191, 0.412, 8.443)
    box(A, "Wall", 0xE5E1D3, D / 2, -0.262, 8.549, D - 0.19, 0.345, 4.416)
    plaque(A, "b1", 2.844, -0.546, 7.232, 0.427, 2.155, "Print", framebrown, 0.124)
    for z in (3.251, 6.218, 11.207):
        rod(A, "Iron", steel, (0.01, -0.211, z), (D, -0.211, z), 0.135, 12)
    # Published LED aperture, not the outer case. The old block model had a
    # solid six-panel placeholder. The case and pultruded frame belong here.
    box(O, "Iron", coal, W / 2, -0.231, 9.247, 6.556, 0.476, 3.74, 0.019)
    sign(O, "screen", W / 2, -0.478, 9.247, 6.4, 3.52, "Lit")
    for x in (0.068, W - 0.068):
        box(O, "Iron", alu, x, -0.271, 9.222, 0.129, 0.581, 4.157)
    for z in (7.314, 11.249):
        box(O, "Iron", 0x968C7C, W / 2, -0.173, z, W, 0.693, 0.136)
    for x in (1.401, 4.98):
        bar(O, "Iron", rail, (x, -0.351, 11.269), (x, -0.806, 11.24), 0.062)
        box(O, "Iron", framebrown, x, -0.784, 11.207, 0.251, 0.246, 0.125)
        box(O, "Glow", cream, x, -0.748, 11.138, 0.225, 0.166, 0.023)
    # Service bands and fading panel seams in place of unconfirmed rooftop ads.
    for f, w in ((O, W), (A, D), (K, L)):
        wall(f, 0, w, 0xB4AE9E, 24.27, H - 0.082, -0.116, 0.158, "Iron")
        for i in range(1, round(w / 0.872)):
            box(f, "Iron", 0x938D83, i * w / round(w / 0.872), -0.133, 25.524, 0.021, 0.037, 2.47)
        for z in (24.314, 26.803):
            box(f, "Iron", 0x868177, w / 2, -0.149, z, w, 0.117, 0.067)
    plaque(A, "mark", D / 2, -0.205, 25.396, 2.463, 1.031, "Print", graphite, 0.106)


vestibule()
alley()
basement()
upper()
dining()
views = {
    "front": ((2.364, -9.435, 1.707), (3.263, 0.248, 4.491), 57),
    "wide": ((-6.456, -19.763, 1.774), (0.616, 0.6, 11.346), 62),
    "detail": (K(4.545, -1.642, 1.631), K(4.398, 4.836, 1.26), 51),
    "door": ((3.622, -1.338, 1.654), (3.449, 3.621, 1.291), 51),
    "street": (K(2.482, -6.166, 1.671), K(3.896, 0.04, 2.403), 58),
    "counter": ((1.286, 4.374, 1.453), (3.844, 6.937, 1.229), 64),
    "drinks": (K(0.004, -1.2, 1.28), K(1.975, 0.084, 1.223), 54),
    "basement": (A(0.336, -0.748, 1.661), A(1.351, 1.196, 0.747), 55),
}
