"""The coffee shop and izakaya share a map footprint. Each has a separate
section, time circuit and depth. A third tenant turns onto Mizuki-dori.
"""

from math import cos, sin, pi
from architecture import (
    H,
    W,
    frame,
    wall,
    room,
    day,
    warm,
    entry,
    window,
    stair,
    light,
    blade,
    ivy,
    vent,
    plaque,
    staff,
    seal,
    meter,
)
from fittings import stool, cup_stack, condiments
from sugiyama_counter import counter, menu_book, steel_pot
from model import (
    O,
    artuv,
    bar,
    box,
    path,
    turn,
    ellipse,
    letters,
    part,
    instance,
    rod,
    pane,
    section,
    sign,
    source,
    ring,
    shade,
    rng,
    grid,
)

views = {
    "front": ((18.67, -17.9, 2.41), (9.17, 0.64, 6.56), 56),
    "detail": ((3.883, -5.787, 1.76), (4.166, 1.612, 1.721), 44),
    "pastries": ((4.714, 0.707, 1.625), (7.124, 3.65, 1.363), 44),
    "seats": ((3.698, 0.567, 1.55), (5.251, 4.55, 1.417), 71),
    "grill": ((14.76, -3.376, 1.634), (14.09, 1.449, 1.322), 56),
    "return": ((27.873, -2.68, 1.71), (22.451, 4.19, 1.76), 61),
}
steel, alu, bronze = 0x988F82, 0xCFC7BC, 0x5C5347
charcoal, ink = 0x312F2E, 0x24202A
white, milk = 0xFCF7EA, 0xE3DACB
gold, red = 0xB98845, 0xBF2829
wallpaper = 0xDFD7CC
navy = 0x162137
brown = 0x76412B
slate = 0x475970
a = 11.152


def painting(f, x, y, z):
    box(f, "Wall", 0x796958, x, y, z, 0.615, 0.039, 0.68, 0.012)
    sign(f, "picture", x, y - 0.022, z, 0.57, 0.626)
    box(f, "Glow", 0xF8EDC6, x, y + 0.023, z, 0.685, 0.013, 0.753, 0.012)


def globe(f, x, y, z, top, r=0.143):
    rod(f, "Iron", ink, (x, y, z + r), (x, y, top), 0.011)
    turn(f, "Iron", bronze, x, y, z + r * 0.86, [(0.058, 0), (0.047, 0.043), (0.027, 0.077)], 10)
    turn(f, "Glow", 0xFFEBC0, x, y, z, [(r * cos(j * 0.276), r * sin(j * 0.276)) for j in range(-5, 6)], 18)
    source(f, x, y, z - r - 0.027, (x, y, 0.85), 12, 0.22, (1, 0.71, 0.381))


def chair(f, fabric=0x254059, high=False):
    # Backrest wraps slightly at the ends. Feet and seat cushion stay
    # registered for both counter and dining heights.
    h = 0.681 if high else 0.419
    for x in (-0.177, 0.177):
        for y in (-0.169, 0.169):
            bar(f, "Oak", brown, (x * 1.122, y * 1.062, 0.002), (x, y, h), 0.038)
        if high:
            bar(f, "Oak", 0x6D5345, (x * 1.06, -0.169, 0.221), (x * 1.06, 0.169, 0.221), 0.029)
    if high:
        bar(f, "Iron", steel, (-0.183, -0.181, 0.207), (0.183, -0.181, 0.207), 0.029)
    box(f, "Cotton", fabric, 0, 0, h, 0.438, 0.462, 0.107, 0.046)
    box(f, "Cotton", fabric, 0, 0.22, h + 0.206, 0.44, 0.088, 0.394, 0.04, -0.109)
    for s in (-1, 1):
        box(f, "Cotton", fabric, s * 0.189, 0.147, h + 0.193, 0.061, 0.154, 0.33, 0.027)
    shade(f, 0, 0, 0, 0.371, 0.351)


def cafeChair(x, y, ang):
    instance("Marine blue cafe", O.at(x, y, ang, 0.05), lambda: chair(O))


def table(f, x, y, w, d, height=0.72, c=0xBF935F):
    turn(
        f,
        "Iron",
        ink,
        x,
        y,
        0.052,
        [(0.219, 0), (0.207, 0.033), (0.047, 0.044), (0.046, height - 0.047)],
        15,
    )
    box(f, "Oak", c, x, y, 0.052 + height - 0.024, w, d, 0.048, 0.012)
    shade(f, x, y, 0.048, 0.278, 0.267)


def caseBoard(f, key, x, y):
    box(f, "Iron", ink, x, y, 0.081, 0.571, 0.532, 0.114, 0.039)
    for dx in (-0.279, 0.279):
        for j in (-1, 1):
            rod(f, "Iron", charcoal, (x + dx, y + j * 0.242, 0.065), (x + dx, y, 1.16), 0.018)
    box(f, "Iron", ink, x, y - 0.123, 0.684, 0.568, 0.044, 0.945, 0.015, -0.219)
    sign(f, key, x, y - 0.15, 0.684, 0.531, 0.918, "Print", -0.219)


section("E01 • Pale render, raised sign and navy terrace shade")
# The party wall on the alley flares 0.315 m per metre. The first jamb
# turns into it rather than embedding the booth in the neighbouring road.
room(
    O,
    0.081,
    8.947,
    9.316,
    2.936,
    0.047,
    0.623,
    0xD0C4AB,
    wallpaper,
    0x8A8B80,
    start=0.154,
    left_rake=0.31521,
)
wall(O, 0, 0.263, wallpaper, -0.198, 4.101, 0.01, 0.346)
wall(O, 8.561, 8.974, 0x403D3B, -0.179, 4.186, 0.01, 0.31)
wall(O, 0.18, 8.62, ink, 2.619, 3.029, 0.167, 0.336)
wall(O, 0.18, 8.638, 0xCAC6BB, 2.998, 4.121, 0.028, 0.558)
for u, v in ((0.255, 3.661), (5.465, 8.593)):
    window(O, u, v, 2, 0.294, 0.114, 2.667, 0x47403D, slim=0.056)
    # Interior concrete ballast with pressed joints, below real glass.
    wall(O, u, v, 0x9D9A90, 0.047, 0.917, 0.42, 0.181)
    wall(O, u, v, 0x7E7B72, 0.467, 0.513, 0.398, 0.058)
    for i in range(1, 13):
        x = u + (v - u) * i / 13
        pane(O, "Wall", 0x706E69, x, 0.416, 0.475, 0.011, 0.81)
        if i % 2:
            for z in (0.242, 0.712):
                rod(O, "Iron", steel, (x + 0.037, 0.412, z), (x + 0.037, 0.427, z), 0.012)
    box(O, "Oak", 0x946845, (u + v) / 2, 0.697, 0.96, v - u - 0.147, 0.625, 0.074, 0.012)
    for j in range(3):
        x = u + (v - u) * (j + 0.5) / 3
        globe(O, x, 0.788, 2.142, 2.94, 0.146)
        instance("Hazel stools", O.at(x, 1.268, 0.052 * sin(j * 2), 0.05), lambda: chair(O, 0x956240, True))
entry(O, 3.663, 5.469, 0.313, 2.679, charcoal, True)
sign(O, "cafe", 5.09, 0.274, 1.356, 0.707, 0.129)
plaque(O, "a1", 5.328, 0.225, 0.761, 0.207, 0.345, "Print", charcoal, 0.053)
box(O, "Cotton", ink, 4.589, 0.956, 0.056, 1.476, 1.091, 0.017, 0.006)
# The awning wraps its rail. There is no glass over the entry ticket.
for x in (0.394, 4.711, 8.174):
    rod(O, "Iron", bronze, (x, 0.021, 2.619), (x, -0.761, 2.388), 0.022)
box(O, "Twill", navy, 4.388, -0.381, 2.628, 8.440, 0.934, 0.057, 0.012, 0.269)
box(O, "Twill", navy, 4.388, -0.839, 2.414, 8.442, 0.051, 0.208, 0.006)
sign(O, "coffee", 5.507, -0.868, 2.412, 1.394, 0.159)
rod(O, "Iron", charcoal, (0.175, -0.828, 2.526), (8.597, -0.828, 2.526), 0.034)
blade(O, "ex", 0.321, -0.515, 3.178, 0.741, 0.827, navy)
box(O, "Iron", 0x484847, 4.916, -0.113, 3.496, 6.363, 0.291, 0.806, 0.028)
for j in range(84):
    x = 1.811 + 0.0746 * j
    box(
        O,
        "Iron",
        rng.choice((0x705E43, 0x423929, 0x3F3636, 0xB59965)),
        x,
        -0.268,
        3.491,
        0.057,
        0.044,
        0.719,
        0.004,
    )
box(O, "Iron", ink, 4.932, -0.292, 3.499, 5.514, 0.107, 0.693, 0.011)
letters(O, "EXCELSIOR CAFFÉ", 4.932, -0.397, 3.491, 5.281, 0.467, 0xFFFAED, 0.146)
for x in (1.053, 4.486, 7.627):
    light(O, x, -0.201, 2.577, 27)
caseBoard(O, "a0", 6.508, -0.446)
caseBoard(O, "a1", 7.123, -0.446)

section("E02 • Communal table, planters, banquette and pastry counter")
box(O, "Wall", 0xBB755E, 3.17, 3.445, 1.493, 0.908, 0.727, 2.895, 0.018)
for z in (0.184, 1.952, 2.706):
    box(O, "Iron", alu, 3.17, 3.445, z, 0.922, 0.749, 0.021)
box(O, "Wall", 0x846E5C, 4.51, 4.333, 0.527, 0.562, 2.717, 0.953, 0.014)
box(O, "Wall", 0xF5EEDF, 4.51, 4.333, 1.02, 1.38, 3.302, 0.067, 0.016)
for j in range(7):
    y = 3.017 + 0.438 * j
    instance(
        "Table ferns", O.at(4.51, y, j * 1.481, 1.0535), lambda: ivy(O, 0, 0, 0), 0.635 + (j % 3) * 0.121
    )
for i in range(4):
    for s in (-1, 1):
        # Leave the two stool positions by the structural pier free.
        if s < 0 and i < 2:
            continue
        instance(
            "Marine stools",
            O.at(4.51 + 0.951 * s, 3.205 + 0.783 * i, -s * pi * 0.5, 0.051),
            lambda: chair(O, 0x263947, True),
        )
# Bench by the far wall. Buttoned backrests, blank clean tables, no diners.
for j in range(4):
    x = 3.926 + j * 1.269
    box(O, "Cotton", slate, x, 8.793, 0.406, 1.241, 0.626, 0.251, 0.083)
    box(O, "Cotton", slate, x, 9.034, 0.837, 1.255, 0.186, 0.856, 0.067, -0.08)
    box(O, "Oak", ink, x, 8.786, 0.178, 1.221, 0.601, 0.259)
    for b in range(5):
        for z in (0.809, 1.048):
            ellipse(O, "Rib", 0x344553, x + (b - 2) * 0.231, 8.924, z, 0.024, 0.02, 0.024)
    table(O, x, 8.173, 0.759, 0.574)
    cafeChair(x, 7.649, pi - 0.091 * (j % 2))
    if j != 1:
        painting(O, x, 9.18, 1.901)
# Register on the right, facing the central aisle.
b = O.at(7, 4.108, -pi / 2)
box(b, "Oak", 0x966B47, 0, 0, 0.572, 4.198, 0.679, 1.048, 0.024)
box(b, "Lacquer", milk, 0, 0, 1.106, 4.241, 0.779, 0.048, 0.012)
counter(b)
for j in range(3):
    h = 1.13
    cup_stack(b, -1.669 + j * 0.199, -0.068, h, 5, white)
box(b, "Lacquer", 0x342F2B, -0.769, 0.011, 1.167, 0.484, 0.431, 0.071, 0.008)
box(b, "Iron", ink, -0.769, 0.011, 1.269, 0.075, 0.132, 0.239)
box(b, "Lacquer", ink, -0.769, -0.061, 1.416, 0.37, 0.042, 0.249, 0.019, -0.24)
pane(b, "Glow", 0xB0CACB, -0.769, -0.086, 1.417, 0.328, 0.207, -0.24)
for j in range(5):
    for i in range(3):
        light(O, 1.25 + 0.512 * j + 2.187 * i, 1.241 + 1.738 * j, 2.934, 32, day, 0.052)
for x, y in ((3.385, 2.118), (6.294, 6.636), (7.284, 2.973)):
    box(O, "Wall", 0xB2A99F, x, y, 2.917, 0.663, 0.661, 0.041, 0.011)
    for j in range(8):
        box(O, "Iron", 0x777368, x - 0.24 + j * 0.071, y, 2.892, 0.019, 0.521, 0.009)


section("E03 • Side alley, shared upper floors and Italian restaurant")
wall(O, 8.936, a, 0xC6B7A9, 2.715, 4.12, 0.093, 0.195)
room(O, 8.989, a - 0.076, 4.423, 2.718, 0.048, 0.394, 0x9A907F, 0xC6B79F, start=0.065, well=(1.818, 4.262))
# Glass door is recessed behind the side canopy, revealing the stair.
stair(O, 9.118, a - 0.204, 0.877, 4.318, 13, 2.316, 0x756C62)
light(O, 10.017, 0.58, 2.716, 27)
box(O, "Twill", 0x922735, 9.987, -0.367, 2.673, 2.814, 0.948, 0.042, 0.006, 0.31)
box(O, "Twill", 0xDCBEA4, 9.987, -0.818, 2.431, 2.806, 0.036, 0.191)
sign(O, "upper", 9.989, -0.84, 2.431, 2.531, 0.174)
for k in range(2):
    plaque(O, "a" + str(k), 10.867, -0.024, 0.932 + 0.806 * k, 0.448, 0.73, "Print", steel, 0.171)
wall(O, 0.018, a, 0xDDC591, 4.029, H, 0.121, 0.26)
for j in range(4):
    h = 4.08 + j * 3.106
    wall(O, 0, 0.396, white, h, min(h + 3.13, H), 0.014, 0.23)
    wall(O, a - 0.369, a, white, h, min(h + 3.13, H), 0.014, 0.23)
    box(O, "Iron", 0x504A43, a * 0.5, -0.001, h, a, 0.227, 0.084)
    u, v = (0.376, a - 0.363) if j < 3 else (1.226, a - 1.239)
    for i in range(7):
        x = u + (v - u) * (i + 0.5) / 7
        w = (v - u) / 7
        z = h + (1.187 if not j else 1.417)
        win = 2.281 if j == 0 else 1.704
        pane(O, "Upper_Wall", 0x454B4F if not j else 0x545960, x, 0.021, z, w - 0.018, win)
        if (i + j) % 5 == 0:
            for n in range(12):
                box(O, "Iron", 0x979188, x, -0.009, z + (0.455 - 0.079 * n) * win, w - 0.086, 0.069, 0.061)
        box(O, "Iron", bronze, x - w / 2, 0.007, z, 0.065, 0.164, win + 0.048)
        for s in (-1, 1):
            box(O, "Iron", alu, x, 0.019, z + s * (win * 0.5), w, 0.128, 0.056)
    if j == 1:
        plaque(O, "hair", 5.357, -0.067, h + 2.662, 6.344, 0.692, "Print", charcoal, 0.221)
wall(O, 0, a, ink, 6.492, 7.126, -0.091, 0.319)
letters(O, "イタリア食堂 ミラネーゼ", 5.447, -0.158, 6.81, 7.43, 0.378, 0xF15443, 0.073)
for j, c in enumerate((0x168154, milk, red)):
    box(O, "Wall", c, 10.011 + j * 0.173, -0.138, 6.812, 0.169, 0.076, 0.569)
side, d = frame(2)
wall(side, 0, d, 0xBAAC92, -0.23, H, 0.002, 0.157)
seal(side, 0, d, 0.09, 3.967, 0, 0x928672, 0.599, 0.33)
for j in range(5):
    h = 3.96 + j * 3.066
    box(side, "Iron", alu, d / 2, 0.001, h, d, 0.176, 0.084)
    if j > 3:
        continue
    for i in range(4):
        x = d * 0.176 + i * 2.894
        pane(side, "Upper_Wall", 0x636A66, x, -0.01, h + 1.712, 1.315, 1.326)
        for s in (-0.68, 0, 0.68):
            box(side, "Iron", steel, x + s, -0.013, h + 1.699, 0.056, 0.087, 1.398)
for j in range(3):
    vent(side, 3.172 + j * 2.698, -0.012, 2.68, 1.321, 0.56)
staff(side, 1.191, 2.38, -0.015, 0x99958A)
meter(side, 4.342, -0.016)

section("K01 • The tall fried skin sign, changing banners and paper screen")
# The roof line of the narrow sign wing stops below the cafe parapet.
q = 16.428
m = (a + q) / 2
wall(O, a, W, 0xC1B389, 3.419, H, 0.022, 0.396)
wall(O, a, q, 0xB6AD97, 3.188, 3.531, 0.047, 0.142)
for i in range(5):
    h = 3.5 + i * 2.871
    box(O, "Iron", alu, (q + W) * 0.5, 0.004, h, W - q, 0.143, 0.083)
plaque(O, "denName", m, -0.271, 4.483, q - a - 0.1, 2.469, "Lit", charcoal, 0.367, 0.046)
plaque(O, "denMeal", m, -0.169, 6.322, q - a - 0.386, 0.921, "Lit", charcoal, 0.266, 0.033)
plaque(O, "den", m, -0.119, 10.945, q - a - 0.051, 8.382, "Lit", alu, 0.243, 0.048)
for k in range(4):
    x = a + 0.447 + k * (q - a - 0.887) / 3
    for z in (5.807, 15.174):
        bar(O, "Iron", charcoal, (x, -0.021, z), (x, -0.912, z + 0.244), 0.031)
        box(O, "Iron", charcoal, x, -0.919, z + 0.231, 0.252, 0.162, 0.216, 0.041, -0.866)
        box(O, "Glow", warm, x, -0.843, z + 0.162, 0.174, 0.05, 0.129, 0.022, -0.866)
room(O, a + 0.035, q - 0.041, 8.034, 3.178, 0.046, 0.466, 0x6D5A43, 0xC29A68, lid=0x43392D, start=0.213)
wall(O, a, a + 0.292, 0x655044, -0.19, 3.5, 0.051, 0.256)
wall(O, q - 0.299, q, 0x704B34, -0.19, 3.51, 0.041, 0.248)
# A recessed timber sash with an unobstructed central pair of sliding doors.
for u, v in ((a + 0.251, m - 0.853), (m + 0.853, q - 0.279)):
    wall(O, u, v, 0x78432B, -0.24, 0.873, 0.255, 0.152, "Oak")
    for j in range(7):
        box(O, "Oak", brown, u + 0.074 + j * (v - u) / 7, 0.234, 0.431, 0.029, 0.041, 0.841)
    window(O, u, v, 2, 0.264, 0.868, 2.678, 0x512A1D, slim=0.074)
    plaque(O, "denMenu", u + 0.398, 0.202, 1.34, 0.58, 0.71, "Lit", 0xC09A6D, 0.044)
entry(O, m - 0.864, m + 0.864, 0.337, 2.68, 0x563623, False)
for x in (m - 0.854, m + 0.854):
    box(O, "Oak", 0x422616, x, 0.27, 1.337, 0.094, 0.192, 2.696)
wall(O, a + 0.291, q - 0.299, brown, 2.677, 3.513, 0.179, 0.392, "Oak")
for j in range(23):
    box(O, "Oak", 0x5E3925, a + 0.355 + j * 0.207, 0.15, 3.014, 0.042, 0.086, 0.687)
rod(O, "Oak", 0x502F1A, (a + 0.17, 0.106, 2.668), (q - 0.17, 0.106, 2.668), 0.032)
# Individual drops cut from a single typeset line.
for i in range(8):
    fw = (q - a - 0.581) / 8
    x = a + 0.286 + fw * i

    def cloth(u, v):
        return O(
            x + 0.008 + u * (fw - 0.016),
            0.075 - 0.038 * cos(2 * pi * u + i) * (1 - v),
            1.924 + 0.724 * v + 0.023 * sin(5 * u + i) * (1 - v),
        )

    grid("Print", 0xFFFFFF, 6, 3, cloth, uvfn=lambda u, v: artuv("denCurtain", (i + u) / 8, v))
plaque(O, "vertical", a + 0.097, 0.006, 1.439, 0.347, 1.762, "Lit", milk, 0.113)
plaque(O, "vertical", q - 0.153, 0.017, 1.439, 0.346, 1.762, "Lit", milk, 0.128)
# Parked return kegs alongside the sash.
for i in range(3):
    x = 15.384 + i * 0.302
    turn(
        O,
        "Iron",
        alu,
        x,
        0.101,
        0.048,
        [
            (0.117, 0),
            (0.132, 0.013),
            (0.132, 0.046),
            (0.12, 0.048),
            (0.12, 0.417),
            (0.137, 0.425),
            (0.137, 0.47),
            (0.094, 0.471),
        ],
        18,
    )
    for z in (0.141, 0.418):
        ring(O, "Iron", 0x9B958A, x, 0.101, z, 0.121, 0.009, 14)
    turn(O, "Lacquer", charcoal, x, 0.101, 0.519, [(0.029, 0), (0.033, 0.025)], 12)
section("K02 • Open galley and long tables")
for i in range(4):
    y = 1.533 + i * 1.579
    table(O, 12.342, y, 1.295, 0.875, 0.738, 0x985528)
    for j in (-1, 1):
        for dx in (-0.296, 0.296):
            stool(O, 12.342 + dx, y + j * 0.536, 0.054, "diner", 0x9C7142, ink)
    f = O.at(11.89, y, pi / 2, 0.791)
    instance("Bar caddies", f, lambda: condiments(O, charcoal))
    # One folding menu rests next to the tabletop set.
    menu_book(O.at(12.235, y + 0.006, pi / 2 - 0.087 + 0.041 * i, 0.79), 0.49)
    light(O, 12.512, y, 3.164, 37)
    light(O, 15.13, y, 3.167, 52)
box(O, "Oak", 0x73442C, 14.354, 4.127, 0.542, 0.58, 5.317, 0.979, 0.016)
box(O, "Oak", 0xB77442, 14.291, 4.127, 1.051, 0.783, 5.401, 0.055, 0.014)
box(O, "Iron", steel, 15.957, 4.262, 0.48, 0.593, 5.301, 0.872)
box(O, "Iron", alu, 15.957, 4.262, 0.934, 0.613, 5.311, 0.057)
box(O, "Iron", 0x484548, 15.981, 4.512, 2.147, 0.881, 3.435, 0.493, 0.064)
box(O, "Iron", steel, 15.607, 4.546, 1.921, 0.118, 3.376, 0.097, 0.006)
for j in range(5):
    g = O.at(13.912, 1.334 + j * 1.355, -pi / 2)
    plaque(g, "strip", 0, 0.009, 2.338, 1.34, 0.587, "Lit", bronze, 0.057)
    plaque(O.at(11.33, 1.334 + j * 1.355, pi / 2), "strip", 0, -0.022, 2.147, 1.349, 0.622, "Lit")
    if j != 4:
        x = 15.916
        y = 2.324 + j * 1.163
        if j in (0, 3):
            # Two sizes of stockpot, with dark handles and lid knobs.
            radius = 0.189 if j == 0 else 0.222
            turn(
                O,
                "Iron",
                steel,
                x,
                y,
                0.961,
                [(radius * 0.82, 0), (radius, 0.043), (radius, 0.214), (radius + 0.009, 0.226)],
                16,
            )
            turn(O, "Iron", alu, x, y, 1.184, [(radius + 0.012, 0), (radius, 0.029), (0.057, 0.071)], 16)
            turn(O, "Iron", ink, x, y, 1.251, [(0.021, 0), (0.039, 0.021), (0.032, 0.038)], 9)
            for side in (-1, 1):
                box(O, "Iron", charcoal, x, y + side * (radius + 0.026), 1.134, 0.152, 0.086, 0.037)
        # Angle menus towards the room, leaving space for tableware.
        instance("Bar caddies", O.at(14.408, y, -pi / 2, 1.078), lambda: condiments(O, ink))
        plaque(
            O.at(14.429, y + (0.423 if j < 3 else -0.376), -pi / 2 + 0.18),
            "denMenu",
            0,
            0.03,
            1.244,
            0.238,
            0.326,
            "Print",
            steel,
            0.04,
        )
for x in (11.73, 14.02):
    rod(O, "Iron", charcoal, (x, 0.612, 3.033), (x, 7.647, 3.033), 0.039)
for i in range(3):
    box(O, "Iron", 0x554E48, 13.813, 1.966 + i * 2.588, 2.831, 1.307, 0.784, 0.415, 0.023)
    vent(O, 13.813, 1.55 + i * 2.588, 2.823, 1.014, 0.32, 5)


# Framed bands of small repeating handwritten slips on the left, menu
# tent backs towards the entrance and a pass with real uprights on the right.
for h in (0.695, 1.06, 1.983, 2.643):
    box(O, "Oak", 0x704026, 11.309, 4.12, h, 0.058, 7.47, 0.057)
for h in (0.327, 0.535, 0.894):
    box(O, "Oak", brown, 11.294, 4.101, h, 0.034, 7.412, 0.191)
for h in (2.018, 2.68):
    box(O, "Oak", 0x75462D, 13.981, 4.019, h, 0.154, 6.86, 0.087)
for j in range(6):
    y = 0.669 + j * 1.357
    box(O, "Iron", ink, 14.001, y, 2.878, 0.044, 0.044, 0.608)
    box(O, "Iron", bronze, 11.348, y, 1.477, 0.036, 0.786, 0.033)
    for k in range(4):
        u = y - 0.338 + 0.198 * k
        if u > 7.94:
            continue
        sign(O.at(11.307, u, pi / 2), "vertical", 0, -0.024, 1.687, 0.175, 0.503)
    if j < 5:
        box(O, "Iron", steel, 13.812, y + 0.66, 2.611, 0.179, 0.824, 0.114)
        box(O, "Glow", day, 13.756, y + 0.66, 2.539, 0.056, 0.771, 0.034)
for j in range(4):
    y = 1.533 + j * 1.579
    # The flat sheet on the table faces up, against a shallow vinyl cover.
    t = O.at(12.599, y - 0.135, (-1 if j % 2 else 1) * 0.093)
    box(t, "Object", 0x69321B, 0, 0, 0.794, 0.227, 0.309, 0.008, 0.003)
    sign(t, "denMenu", 0, 0, 0.801, 0.211, 0.293, "Print", -pi / 2)
    # A narrow dark gap and a grab across the under-counter cabinet doors.
    for s in (-1, 1):
        qy = 1.979 + 1.25 * j + s * 0.263
        box(O, "Oak", 0x965431 if j % 2 else 0x844623, 14.058, qy, 0.523, 0.024, 0.501, 0.806)
        box(O, "Iron", ink, 14.026, qy, 0.814, 0.045, 0.194, 0.021)
for y in (1.617, 4.082):
    box(O, "Oak", 0x633922, 14.041, y, 1.554, 0.069, 0.072, 0.977)
# Stainless work wall with joints. Warm shelves on the wooden service side.
box(O, "Iron", 0x827E7B, 16.251, 4.28, 1.675, 0.082, 5.502, 1.552)
for z in (1.027, 1.862, 2.373):
    box(O, "Iron", alu, 16.192, 4.28, z, 0.041, 5.487, 0.037)
for y in (1.784, 3.014, 4.242, 5.471, 6.707):
    box(O, "Iron", 0x575758, 16.205, y, 1.497, 0.029, 0.018, 1.012)
for y in (2.895, 5.947):
    box(O, "Iron", charcoal, 16.076, y, 2.541, 0.377, 0.541, 0.313)
for z in (1.768, 1.962):
    box(O, "Oak", 0x654527, 14.286, 3.952, z, 0.407, 4.547, 0.053)
    box(O, "Oak", 0xB98855, 14.061, 3.952, z + 0.045, 0.051, 4.543, 0.114)
for y in (2.184, 3.021, 4.536, 5.167, 5.763):
    for j in range(3):
        turn(
            O,
            "Object",
            milk if j < 2 else 0x493731,
            14.287,
            y,
            1.789 + 0.028 * j,
            [(0.079, 0), (0.124, 0.035), (0.123, 0.048)],
            10,
        )
# Twin fryers, inset basket rims, mesh, control dials and removable handles.
for i in range(2):
    y = 3.328 + 0.691 * i
    box(O, "Iron", steel, 15.902, y, 1.104, 0.574, 0.684, 0.292, 0.009)
    box(O, "Iron", ink, 15.85, y, 1.251, 0.368, 0.517, 0.02)
    box(O, "Iron", 0x554B3F, 16.144, y, 1.285, 0.126, 0.644, 0.275, 0.015)
    box(O, "Iron", ink, 15.601, y, 1.085, 0.023, 0.462, 0.124)
    for r in (-1, 1):
        v = y + r * 0.102
        rod(O, "Iron", alu, (15.607, v, 1.092), (15.552, v, 1.092), 0.039, 10)
        rod(O, "Lacquer", red if r < 0 else ink, (15.553, v, 1.092), (15.538, v, 1.092), 0.023, 9)
        path(O, "Iron", alu, [(15.685, v, 1.262), (15.684, v, 1.417), (15.566, v, 1.51)], 0.008, 6)
        rod(O, "Iron", ink, (15.634, v, 1.453), (15.54, v, 1.538), 0.018, 7)
        for k in range(5):
            box(O, "Iron", steel, 15.861, v + 0.04 * (k - 2), 1.266, 0.325, 0.008, 0.009)
        for k in (-1, 1):
            box(O, "Iron", alu, 15.859 + k * 0.161, v, 1.267, 0.011, 0.173, 0.011)
for j, y in enumerate((3.023, 3.593, 3.77, 4.63, 5.306, 5.648)):
    r = 0.033 if j % 2 == 1 else 0.064
    z = 1.584 + 0.073 * (j % 3 == 1)
    rod(O, "Iron", ink, (15.609, y, 1.92), (15.623, y, 1.731), 0.012, 7)
    rod(O, "Iron", alu, (15.623, y, 1.746), (15.623, y, z), 0.009, 6)
    if j % 2:
        box(O, "Iron", 0xB0A698, 15.622, y, z, 0.021, 0.067, 0.089)
    else:
        ellipse(O, "Iron", 0x968571, 15.623, y, z, r, 0.071, 0.074, 8)
for y in (3.186, 4.596, 5.698):
    box(O, "Glow", warm, 15.713, y, 1.892, 0.085, 0.663, 0.043)
# Door at the end of the service aisle is a depth cue, not another exit.
wall(O, 11.24, 16.33, 0x704635, 0.054, 1.151, 7.887, 0.084, "Oak")
wall(O, 12.715, 13.962, 0x442E21, 0.052, 2.339, 7.809, 0.148, "Oak")
wall(O, 12.767, 13.907, 0x865231, 0.091, 2.266, 7.786, 0.036, "Oak")
pane(O, "Wall", 0x352D2A, 13.322, 7.76, 1.736, 0.759, 0.644)
for k in (-1, 1):
    box(O, "Oak", 0x503721, 13.322 + k * 0.357, 7.744, 1.736, 0.031, 0.062, 0.691)
box(O, "Iron", bronze, 13.806, 7.738, 1.004, 0.163, 0.107, 0.038, 0.006)
for k in range(3):
    plaque(
        O,
        "denMenu" if k % 2 else "vertical",
        11.536 + k * 0.441,
        7.928,
        1.713,
        0.389,
        0.585,
        "Print",
        brown,
        0.029,
        0.007,
    )
plaque(O, "denMeal", 15.105, 7.913, 1.985, 1.797, 0.487, "Print", charcoal, 0.05)
box(O, "Iron", ink, 13.437, 7.884, 2.701, 0.69, 0.211, 0.248)
pane(O, "Glow", 0x90CE99, 13.437, 7.773, 2.701, 0.62, 0.203)
for j in range(4):
    x = 11.89 + j * 0.97
    box(O, "Iron", charcoal, x, 7.752, 2.933, 0.052, 0.385, 0.486)
    box(O, "Iron", ink, x, 7.532, 2.777, 0.211, 0.187, 0.178)
    box(O, "Glow", warm, x, 7.495, 2.682, 0.159, 0.096, 0.013)
box(O, "Iron", steel, 15.906, 6.157, 1.291, 0.584, 0.788, 0.659, 0.023)
for j in range(3):
    box(O, "Iron", ink, 15.59, 6.149, 1.384 - 0.123 * j, 0.025, 0.524, 0.054)
box(O, "Iron", 0xB69A70, 14.402, 1.703, 1.096, 0.476, 0.408, 0.036)
turn(
    O,
    "Iron",
    bronze,
    14.423,
    1.705,
    1.108,
    [(0.093, 0), (0.082, 0.044), (0.041, 0.081), (0.041, 0.424), (0.067, 0.439), (0.054, 0.488)],
    12,
)
for k in (-1, 1):
    y = 1.709 + k * 0.067
    bar(O, "Iron", alu, (14.423, 1.705, 1.504), (14.19, y, 1.504), 0.038)
    rod(O, "Iron", alu, (14.203, y, 1.511), (14.203, y, 1.435), 0.015, 8)
    rod(O, "Object", ink, (14.222, y, 1.512), (14.212, y, 1.605), 0.026, 8)
for i in range(2):
    box(O, "Oak", brown, 14.068 + i * 0.496, 6.511, 1.602, 0.042, 0.503, 1.058)
for h in (1.124, 1.416, 1.749):
    box(O, "Oak", brown, 14.306, 6.511, h, 0.468, 0.518, 0.034)
    for i in range(3):
        turn(O, "Object", milk, 14.287, 6.359 + i * 0.155, h + 0.017, [(0.054, 0), (0.059, 0.123)], 7)


section("K03 • Green corner panel and steak rice entrance")
f, L = frame(1)
views["counter"] = (f(5.161, -1.22, 1.626), f(6.127, 2.373, 1.382), 47)
wall(f, 0, L, 0xBAB096, 3.362, H, 0.013, 0.145)
wall(O, q, W, 0xD5C4A6, -0.167, 3.421, 0.045, 0.248)
window(O, q + 0.177, W - 0.139, 1, 0.021, 0.404, 2.888, steel, 2.025)
plaque(O, "beefDish", (q + W) / 2, -0.073, 1.575, 1.171, 1.673, "Lit", alu, 0.087)
for g, w in ((O.at(q, 0), W - q), (f, L)):
    for h in (3.465, 3.754, 8.177, 8.321):
        box(g, "Wall", milk, w / 2, -0.017, h, w, 0.235, 0.089)
    for z in (9.549, 13.036):
        k = round(w / 1.22)
        for j in range(k):
            x = (j + 0.5) * w / k
            pane(g, "Upper_Wall", 0x5C5E5C, x, -0.036, z, w / k - 0.096, 1.393)
            box(g, "Iron", alu, x, -0.049, z, 0.044, 0.067, 1.403)
    box(g, "Wall", 0xD2CEA9, w / 2, 0.045, H - 0.133, w, 0.254, 0.264)
plaque(O, "salon", (q + W) / 2, -0.023, 5.877, W - q - 0.098, 4.133, "Lit", alu, 0.127)
plaque(f, "salon", 5.162, -0.053, 5.866, 9.882, 4.216, "Lit", steel, 0.162)
for j in range(5):
    x = 0.831 + j * 2.212
    bar(f, "Iron", steel, (x, -0.081, 8.23), (x, -0.887, 8.431), 0.048)
    box(f, "Iron", bronze, x, -0.851, 8.357, 0.217, 0.243, 0.167, 0.026)
    box(f, "Glow", warm, x, -0.861, 8.269, 0.179, 0.191, 0.043)
# The counter sits parallel to the street, with the kitchen inside the wedge.
room(
    f,
    1.052,
    10.415,
    4.359,
    2.948,
    0.048,
    0.44,
    0x79756F,
    0xF3EADC,
    lid=0x56504C,
    start=0.162,
    left_rake=0.58,
)
wall(f, 0.008, 1.107, wallpaper, -0.161, 3.457, 0.01, 0.358)
wall(f, 10.398, 10.737, wallpaper, -0.219, 3.511, 0.009, 0.521)
wall(f, 1.041, 10.601, milk, 2.417, 3.603, 0.059, 0.478)
plaque(f, "beef", 5.834, 0.013, 3.116, 5.231, 0.498, "Lit", milk, 0.082)
plaque(f, "eng", 5.834, 0.008, 2.818, 4.17, 0.213, "Print", milk, 0.084)
plaque(f, "beefDish", 0.516, -0.023, 1.63, 0.912, 1.392, "Lit", ink, 0.047)
for x in (0.256, 2.712, 8.923, 10.564):
    box(f, "Wall", milk, x, 0.219, 1.421, 0.235, 0.368, 2.821, 0.017)
    box(f, "Wall", 0xBBAF9A, x, 0.176, 0.23, 0.38, 0.355, 0.49, 0.014)
    # Shaded bronze wall lanterns, anchored above eye height.
    if x != 0.256:
        box(f, "Iron", bronze, x, 0.016, 2.45, 0.118, 0.054, 0.296)
        bar(f, "Iron", ink, (x, 0.012, 2.529), (x, -0.166, 2.54), 0.029)
        turn(
            f,
            "Iron",
            ink,
            x,
            -0.147,
            2.501,
            [(0.108, 0), (0.105, 0.033), (0.026, 0.083), (0.014, 0.121)],
            6,
        )
        turn(f, "Glow", warm, x, -0.147, 2.294, [(0.052, 0), (0.087, 0.205)], 6)
        turn(f, "Iron", ink, x, -0.147, 2.249, [(0.019, 0), (0.064, 0.042), (0.061, 0.061)], 6)
        for j in range(6):
            ang = j * pi / 3
            rod(
                f,
                "Iron",
                ink,
                (x + 0.058 * cos(ang), -0.147 + 0.058 * sin(ang), 2.289),
                (x + 0.088 * cos(ang), -0.147 + 0.088 * sin(ang), 2.513),
                0.007,
                5,
            )
for u, v, n in ((1.199, 2.657, 2), (2.864, 4.117, 2), (6.247, 8.801, 3), (9.061, 10.352, 2)):
    window(f, u, v, n, 0.225, 0.315, 2.399, 0x62645B, rail=1.076)
    for j in range(n):
        x = u + (v - u) * (j + 0.5) / n
        r = 0.46 * (v - u) / n
        path(
            f,
            "Iron",
            0x62645B,
            [(x + r * cos(k * pi / 10), 0.186, 1.892 + 0.368 * sin(k * pi / 10)) for k in range(11)],
            0.022,
        )
        box(f, "Iron", 0x62645B, x, 0.184, 1.887, 2 * r, 0.072, 0.047)
    wall(f, u, v, 0x62645B, -0.189, 0.337, 0.177, 0.27)
# White standing menu is fixed to the narrow left return rather than
# floating across the opening. Four clear panes remain alongside it.
plaque(f, "curry", 1.934, 0.146, 1.423, 0.974, 1.304, "Print", milk, 0.055, 0.031)
for x in (1.513, 2.355):
    box(f, "Iron", bronze, x, 0.19, 1.088, 0.024, 0.054, 1.548)
# Door folds back into edge panels, both a real threshold and an open view.
for x in (4.116, 6.247):
    # The timber counter is shallow. Stack four slim hinged leaves back
    # against each jamb to leave a continuous passage behind the chairs.
    for k in range(4):
        u = x + (k - 1.5) * 0.047
        box(f, "Iron", 0x555A51, u, 0.226, 1.268, 0.034, 0.264, 2.435)
        for d in (0.102, 0.349):
            box(f, "Iron", 0xA4987B, u, d, 1.222, 0.043, 0.022, 2.321)
            if k < 3 and (k % 2 == 0) == (d > 0.2):
                for z in (0.284, 1.212, 2.138):
                    rod(f, "Iron", bronze, (u + 0.023, d, z), (u + 0.023, d, z + 0.087), 0.011, 9)
box(f, "Cotton", 0x822724, 5.198, 0.733, 0.066, 1.972, 1.074, 0.036)
# One full-width illustrated poster in the right-hand reveal.
plaque(f, "curry", 9.703, 0.134, 1.308, 1.19, 1.54, "Lit", milk, 0.037, 0.01)
for k in range(11):
    box(
        f,
        "Cotton",
        0xA9382D if k % 2 == 0 else 0xF1DDBC,
        9.138 + 0.113 * k,
        0.147,
        2.126,
        0.112,
        0.034,
        0.136,
    )
for h in (2.689, 3.514):
    box(f, "Wall", 0x99886B, 5.803, 0.005, h, 6.012, 0.146, 0.078, 0.011)
    box(f, "Glow", warm, 5.803, -0.07, h + (0.049 if h < 3 else -0.049), 5.896, 0.051, 0.028)

box(f, "Oak", 0x9F764A, 6.852, 2.233, 0.481, 6.226, 0.548, 0.866, 0.018)
box(f, "Oak", 0xC8A585, 6.852, 2.099, 0.927, 6.288, 0.739, 0.054, 0.018)
box(f, "Wall", milk, 6.743, 2.411, 1.062, 6.46, 0.071, 0.228)
box(f, "Iron", steel, 6.91, 3.829, 0.504, 6.051, 0.634, 0.891)
box(f, "Wall", 0xD8D6C5, 6.913, 4.209, 1.656, 6.049, 0.107, 1.427)
# Running bond behind the service opening. Leave brass-coloured grout
# visible between the off-white glazed faces, including the two half tiles.
pane(f, "Wall", 0x80776D, 6.926, 4.153, 1.641, 5.976, 1.344)
for row in range(13):
    for col in range(-1, 27):
        u = 3.938 + (col + 0.5 * (row % 2)) * 0.23
        a, b = max(u, 3.938), min(u + 0.23, 9.914)
        if b - a < 0.02:
            continue
        c = (0xD8D5C3, 0xD0CEBE, 0xE0D9C6, 0xDDD8C9)[(col * 23 + row * 7 + row * col) % 4]
        pane(f, "Wall", c, (a + b) / 2, 4.149, 1.021 + row * 0.103, b - a - 0.008, 0.096)
box(f, "Iron", steel, 7.061, 3.814, 2.536, 5.447, 0.906, 0.662, 0.034)
box(f, "Iron", 0x534D45, 7.069, 3.819, 2.189, 5.23, 0.661, 0.044)


# Square upholstered seats, curved stiles and three open horizontal rungs.
# The storage baskets fit under the chairs, separate from the foot rail.
# Bake this small set into the parent material groups. Cake, foliage,
# condiment and cafe furniture repeats stay instanced in the exported GLB.
def curry_chair(t):
    timber = 0x735548
    for dx in (-0.179, 0.179):
        bar(t, "Oak", timber, (dx, -0.216, 0), (dx, -0.183, 0.563), 0.035)
        bar(t, "Oak", timber, (dx, -0.183, 0.556), (dx, -0.226, 0.989), 0.037)
        bar(t, "Oak", timber, (dx, 0.204, 0), (dx, 0.18, 0.566), 0.036)
        bar(t, "Oak", timber, (dx, -0.186, 0.263), (dx, 0.194, 0.263), 0.025)
        box(t, "Oak", timber, dx, 0, 0.556, 0.037, 0.376, 0.064)
    for y in (-0.181, 0.181):
        box(t, "Oak", timber, 0, y, 0.556, 0.354, 0.037, 0.064)
    for j in range(3):
        box(t, "Oak", timber, 0, -0.206 - 0.008 * j, 0.786 + 0.084 * j, 0.364, 0.026, 0.046, 0.007)
    box(t, "Iron", 0x8D8073, 0, 0.199, 0.177, 0.366, 0.033, 0.023)
    box(t, "Cotton", 0xE4D7C6, 0, 0.025, 0.628, 0.416, 0.382, 0.089, 0.036)
    shade(t, 0, 0, 0.004, 0.459, 0.471)


def curry_basket(t):
    box(t, "Object", 0x316054, 0, 0, 0.011, 0.279, 0.313, 0.023)
    for h in (0.053, 0.122, 0.176, 0.212):
        for k in (-1, 1):
            box(t, "Object", 0x417667, 0, k * 0.147, h, 0.279, 0.019, 0.025)
            box(t, "Object", 0x427C6A, k * 0.13, 0, h, 0.019, 0.302, 0.025)
    for v in (-1, 1):
        for k in (-1, 1):
            box(t, "Object", 0x346B5D, v * 0.131, k * 0.146, 0.108, 0.019, 0.022, 0.215)


for i in range(8):
    x = 4.307 + i * 0.743
    # This is the till. Nobody sits facing the receipt printer.
    if i == 2:
        continue
    chair_position = f.at(x, 1.511 + 0.049 * sin(i * 2.7), 0.081 * sin(3.8 * i + 1), 0.048)
    curry_chair(chair_position)
    if i in (0, 3, 5, 7):
        curry_basket(chair_position)
    if i % 2 == 1:
        globe(f, x, 1.91, 2.202, 2.943, 0.127)
        instance("Rice seasonings", f.at(x, 2.226, 0, 0.954), lambda: condiments(O, bronze), 0.742)
        # Pairs of seats share pepper, cards and a clear menu stand.
        plaque(f, "curry", x - 0.29, 2.315, 1.079, 0.206, 0.243, "Print", 0x332923, 0.022, 0.003)
        box(f, "Iron", ink, x - 0.29, 2.282, 0.958, 0.244, 0.158, 0.008)
    if i in (0, 4, 6):
        # Porcelain seasoning jar, a tissue box and the
        # silver utensil cup visible between the pairs of place settings.
        turn(
            f,
            "Iron",
            alu,
            x - 0.061,
            2.245,
            0.954,
            [(0.045, 0), (0.049, 0.084), (0.041, 0.084), (0.041, 0.031)],
            12,
        )
        for j in range(5):
            bar(
                f,
                "Oak",
                0xC7A175,
                (x - 0.074 + j * 0.006, 2.245, 0.99),
                (x - 0.108 + j * 0.024, 2.235 + 0.036 * sin(j), 1.158 + 0.005 * j),
                0.008,
            )
        turn(
            f,
            "Object",
            0xD5CCAE,
            x + 0.052,
            2.241,
            0.954,
            [(0.031, 0), (0.042, 0.049), (0.035, 0.068), (0.016, 0.071)],
            9,
        )
        turn(f, "Object", 0x382D25, x + 0.052, 2.241, 1.025, [(0.034, 0), (0.033, 0.018)], 9)
        box(f, "Object", 0xDFD8C7, x + 0.232, 2.243, 1.005, 0.194, 0.109, 0.102, 0.007)
        box(f, "Cotton", white, x + 0.241, 2.23, 1.068, 0.132, 0.014, 0.049, 0.006, -0.147)
    # A paper menu and a white water mat lie flush on the maple.
    box(f, "Cotton", 0xE7E2D5 if i % 3 else 0xF0EADA, x, 1.928, 0.958, 0.396, 0.282, 0.005)
    if i in (0, 3, 5):
        sign(f.at(x + 0.011, 1.922, (i - 3) * 0.043), "curry", 0, 0, 0.964, 0.301, 0.187, "Print", -pi / 2)

# Warm reclaimed brick fascia in front of the cooler stainless work area.
box(f, "Wall", 0xC3AB96, 6.71, 2.648, 2.609, 6.808, 0.208, 0.365)
bricks = [0xAF7457, 0x6E4638, 0x91513B, 0x9B7362, 0xB5866C, 0xBC8A6C, 0xAD6043]
for row in range(4):
    for col in range(-1, 31):
        u = 3.306 + (col + 0.5 * (row % 2)) * 0.222
        a, b = max(u, 3.306), min(u + 0.222, 10.114)
        if b - a < 0.02:
            continue
        k = (col * 23 + row * 11 + col * col // 3) % 13
        h = 2.48 + row * 0.086
        y = 2.522 + k * 0.001
        box(f, "Wall", bricks[k % len(bricks)], (a + b) / 2, y, h, b - a - 0.012, 0.048, 0.076)
        if k in (2, 3, 7, 11):
            pane(f, "Wall", 0xAD7C61, a + (b - a) * 0.62, y - 0.026, h - 0.016, 0.053, 0.008)
for h in (2.425, 2.795):
    box(f, "Iron", ink, 6.731, 2.646, h, 6.864, 0.236, 0.026)
for x in (3.605, 4.986, 6.371, 7.752, 9.685):
    rod(f, "Iron", ink, (x, 2.628, 2.784), (x, 2.628, 2.95), 0.022)
    turn(f, "Glow", day, x, 2.628, 2.391, [(0.051, 0), (0.062, 0.032)], 9)

# The counter service opening is deliberately broken up: sink and drying
# shelves to the left, hot plate in the centre, curry warmer at the end.
for h in (1.409, 1.794):
    box(f, "Iron", 0x524F48, 4.824, 3.954, h, 1.831, 0.354, 0.039)
    for j in range(3):
        if (h > 1.6 and j < 2) or (h < 1.6 and j > 0):
            continue
        x = 4.247 + j * 0.552
        for k in range(4 + (j * 3 + int(h * 10)) % 4):
            turn(
                f,
                "Object",
                (0xC6BAA1 if k % 2 else 0xF4EDDA) if j != 2 else 0x584739,
                x,
                3.926,
                h + 0.019 + 0.029 * k,
                [(0.088, 0), (0.142, 0.032), (0.143, 0.041)],
                11,
            )
for x in (3.972, 5.666):
    box(f, "Iron", steel, x, 4.113, 1.45, 0.033, 0.097, 0.974)
box(f, "Iron", 0x474542, 4.731, 3.801, 0.955, 1.084, 0.508, 0.02, 0.009)
path(
    f,
    "Iron",
    alu,
    [
        (5.029, 4.084, 0.952),
        (5.029, 4.084, 1.251),
        (5.029, 4.032, 1.294),
        (5.029, 3.887, 1.294),
        (5.029, 3.887, 1.226),
    ],
    0.019,
)
box(f, "Iron", 0x393638, 6.861, 3.801, 1.053, 1.718, 0.571, 0.198, 0.019)
box(f, "Iron", ink, 6.86, 4.065, 1.274, 1.714, 0.036, 0.253, 0.007)
for j in range(4):
    x = 6.252 + j * 0.384
    rod(f, "Iron", ink, (x, 3.53, 1.043), (x, 3.472, 1.043), 0.049, 9)
    rod(f, "Object", 0xBF3229 if j % 3 == 0 else 0xB89053, (x, 3.493, 1.043), (x, 3.464, 1.043), 0.027, 8)
    box(f, "Iron", steel, x, 3.596, 2.178, 0.041, 0.321, 0.058)
    box(f, "Glow", day, x, 3.596, 2.143, 0.034, 0.234, 0.014)
for i in range(3):
    x = 6.184 + 0.513 * i
    rod(f, "Iron", steel, (x, 3.981, 2.225), (x, 3.981, 1.983), 0.011)
    bar(f, "Iron", 0x362C26, (x, 3.981, 2.002), (x, 3.939, 1.743), 0.036)
    rod(f, "Iron", ink, (x, 3.969, 1.569), (x, 3.899, 1.569), 0.166 + 0.017 * (i % 2), 16)
    rod(f, "Iron", 0x63584F, (x, 3.897, 1.569), (x, 3.891, 1.569), 0.114, 14)
for j in range(2):
    x = 8.19 + j * 0.533
    turn(
        f,
        "Iron",
        0x3B3934 if j else steel,
        x,
        3.799,
        0.952,
        [(0.172, 0), (0.222, 0.038), (0.219, 0.297), (0.229, 0.325), (0.079, 0.348)],
        16,
    )
    turn(f, "Iron", ink, x, 3.799, 1.298, [(0.036, 0), (0.049, 0.041)], 9)
    for k in (-1, 1):
        box(f, "Iron", ink, x + 0.227 * k, 3.79, 1.19, 0.072, 0.126, 0.042)
# Clean bowl on the prep bench to the right, clear of both hot pots and handles.
part(f, "Bowl", "Object", milk, 9.411, 3.831, 0.9495)
# The shelf behind the till holds draining baskets, a folded towel,
# dark tea cups and steel bowls. Keep its contents above the counter lip.
for k, x in enumerate((4.128, 4.506, 4.868, 5.249)):
    h = 1.815 if k < 2 else 1.429
    y = 3.922
    if k < 2:
        box(f, "Object", 0xABA899, x, y, h + 0.016, 0.318, 0.27, 0.027)
        for a in (-1, 1):
            for z in (0.044, 0.077, 0.109, 0.142):
                box(f, "Object", milk, x, y + a * 0.131, h + z, 0.328, 0.01, 0.016)
            box(f, "Object", milk, x + a * 0.16, y, h + 0.086, 0.011, 0.267, 0.123)
        for j in range(-6, 7):
            box(f, "Object", white, x + j * 0.025, y - 0.131, h + 0.09, 0.011, 0.011, 0.126)
        for j in range(3):
            box(
                f,
                "Cotton",
                0xBEBCAC if j == 0 else milk,
                x,
                y,
                h + 0.055 + 0.046 * j,
                0.245,
                0.192,
                0.051,
                0.017,
            )
    elif k == 2:
        for j in range(3):
            u = x - 0.117 + 0.105 * j
            turn(f, "Object", 0x474743, u, y, h, [(0.051, 0), (0.04, 0.118)], 10)
            turn(f, "Iron", steel, u, y, h, [(0.053, 0), (0.052, 0.01)], 10)
    else:
        for j in range(3):
            turn(
                f,
                "Iron",
                alu if j != 1 else steel,
                x,
                y,
                h + j * 0.029,
                [(0.063, 0), (0.122, 0.079), (0.127, 0.094), (0.127, 0.101)],
                13,
            )
# Shelf guard rails, rim shadows and the brackets on either side.
for z in (1.409, 1.794):
    box(f, "Iron", alu, 4.824, 3.772, z + 0.014, 1.831, 0.028, 0.026)
    box(f, "Iron", 0x4B4440, 4.824, 3.781, z - 0.024, 1.831, 0.012, 0.023)
    for x in (3.972, 5.666):
        bar(f, "Iron", steel, (x, 3.812, z - 0.018), (x, 4.111, z - 0.202), 0.021)

# Wall storage, metal prep rail and the pair of hangers on the return.
for j in range(6):
    x = 4.8 + j * 0.596
    box(f, "Oak", [0x725341, 0x815D49, 0x674B39][j % 3], x, 3.355, 2.522, 0.586, 0.064, 0.659, 0.005)
    box(f, "Iron", steel, x + 0.175 * (1 - 2 * (j % 2)), 3.305, 2.236, 0.133, 0.038, 0.015)
# Solid cabinet bottoms and miniature under-cabinet luminaires.
box(f, "Oak", 0x4F3E35, 5.205, 3.483, 2.17, 1.392, 0.337, 0.049)
for x in (4.88, 5.301, 5.74):
    turn(f, "Iron", steel, x, 3.52, 2.114, [(0.049, 0), (0.066, 0.037)], 10)
    turn(f, "Glow", warm, x, 3.52, 2.108, [(0.044, 0), (0.044, 0.01)], 10)
box(f, "Iron", steel, 8.092, 4.021, 1.906, 1.754, 0.289, 0.031)
for x in (7.542, 8.315, 8.589):
    turn(
        f,
        "Iron",
        alu,
        x,
        3.995,
        1.921,
        [(0.069, 0), (0.096, 0.091), (0.103, 0.102), (0.094, 0.102), (0.089, 0.092), (0.054, 0.017)],
        11,
    )
box(f, "Oak", 0x665449, 10.291, 1.682, 2.065, 0.064, 2.551, 0.105)
for y in (1.212, 1.847, 2.873):
    rod(f, "Iron", bronze, (10.287, y, 2.054), (10.152, y, 2.054), 0.019)
    path(
        f,
        "Iron",
        ink,
        [
            (10.132, y, 2.032),
            (10.134, y, 2.081),
            (10.152, y, 2.089),
            (10.178, y, 2.064),
            (10.173, y, 1.995),
            (10.153, y, 1.954),
        ],
        0.009,
    )
    path(
        f,
        "Iron",
        ink,
        [
            (10.153, y, 1.954),
            (10.152, y - 0.189, 1.881),
            (10.152, y - 0.213, 1.846),
            (10.152, y + 0.213, 1.846),
            (10.152, y + 0.189, 1.881),
            (10.153, y, 1.954),
        ],
        0.012,
    )
# A dark ticket printer and POS screen read clearly above the low divider.
# Land the order slip, upright illustration, two metal cruets and
# serving tray at separate places. These are clean, unoccupied settings.
for x in (4.546, 7.514, 9.095):
    box(f, "Oak", 0x644630, x, 2.132, 0.964, 0.201, 0.095, 0.02, 0.008)
    box(f, "Object", 0xE8CC97, x, 2.15, 1.07, 0.194, 0.017, 0.19, 0.006)
    sign(f, "beefDish", x, 2.139, 1.075, 0.121, 0.171, "Print")
    for dx in (-0.078, 0.078):
        pane(f, "Object", 0xA03323, x + dx, 2.139, 1.071, 0.017, 0.164)
for x in (4.042, 6.91, 8.383, 9.825):
    steel_pot(f.at(x, 2.232, 0.099 * sin(x), 0.954))
# Tumblers, inverted on a draining mat, alongside the register.
box(f, "Iron", steel, 6.177, 1.976, 0.962, 0.297, 0.219, 0.016, 0.006)
for j in range(3):
    turn(f, "Iron", alu, 6.078 + 0.099 * j, 1.981, 0.97, [(0.046, 0), (0.037, 0.108), (0.033, 0.114)], 11)
sign(f, "coldDrink", 6.177, 1.858, 1.016, 0.091, 0.053)
box(f, "Object", milk, 6.177, 1.867, 1.004, 0.105, 0.011, 0.099, 0.003)
# Black lacquering and shallow raised lip on the tray beside the register.
box(f, "Object", 0x272224, 5.81, 1.935, 0.967, 0.398, 0.25, 0.016, 0.008)
for a in (-1, 1):
    box(f, "Lacquer", 0x763328, 5.81, 1.935 + a * 0.121, 0.981, 0.397, 0.011, 0.016)
    box(f, "Lacquer", 0x763328, 5.81 + a * 0.194, 1.935, 0.981, 0.011, 0.239, 0.016)
box(f, "Cotton", white, 5.86, 1.906, 0.99, 0.191, 0.058, 0.029, 0.012)
turn(f, "Object", 0x514C48, 5.696, 1.976, 0.975, [(0.047, 0), (0.038, 0.104)], 10)
box(f, "Object", ink, 5.764, 2.198, 1.038, 0.233, 0.264, 0.167, 0.012)
box(f, "Iron", steel, 5.924, 2.322, 1.12, 0.064, 0.061, 0.331)
box(f, "Object", ink, 5.924, 2.292, 1.34, 0.389, 0.078, 0.248, 0.011)
pane(f, "Object", 0x374553, 5.925, 2.246, 1.34, 0.353, 0.196)
for j in range(3):
    box(
        f,
        "Object",
        0x87A29D if j else 0xD1DAC8,
        5.905 - 0.018 * j,
        2.24,
        1.392 - 0.042 * j,
        0.25 - 0.04 * j,
        0.01,
        0.014,
    )
box(f, "Iron", bronze, 5.924, 2.28, 0.962, 0.18, 0.145, 0.015)
path(
    f,
    "Object",
    0x262124,
    [
        (6.069, 2.28, 1.218),
        (6.144, 2.317, 1.173),
        (6.199, 2.239, 1.025),
        (6.193, 2.313, 0.975),
        (6.152, 2.384, 0.974),
    ],
    0.007,
)
box(f, "Cotton", milk, 5.764, 2.182, 1.13, 0.138, 0.104, 0.015, 0.005)
wall(f, 10.715, L, 0xBAAD96, -0.145, 3.48, 0.041, 0.152)
staff(f, 11.273, 12.892, 0.042, steel, vents=True)
seal(f, 13.251, L, 0.051, 3.364, 0.039, 0x948568, 0.664, 0.437)
vent(f, 14.155, 0.004, 2.347, 1.41, 0.67)
