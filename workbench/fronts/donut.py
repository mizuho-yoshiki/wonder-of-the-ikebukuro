"""I.TOWER. Clear shopfront, window seats one flight up, separate stone lobby.
Look across the right-hand case before reaching the tills. No stock against the street glass.
"""

from math import atan2, cos, pi, sin, tau
from service_tools import receipt, pinpad, handled_trays, tong_trough, water_station
from fittings import cup_stack, stool
from architecture import (
    H,
    W,
    alu,
    day,
    directory,
    drainage,
    entry,
    frame,
    framed,
    graphite,
    lift,
    light,
    meter,
    plaque,
    plinth,
    room,
    staff,
    steel,
    storeys,
    vent,
    wall,
    warm,
    window,
)
from model import (
    O,
    add,
    bar,
    box,
    ellipse,
    grid,
    instance,
    letters,
    pane,
    part,
    path,
    rng,
    rod,
    section,
    shade,
    sign,
    source,
    turn,
)

section("01  Folded curtain wall · spandrels")
rear = 0x9B9387
metal = 0x574F4B
red = 0xBC1533
frameWidth = 7.68
# The top two rows disappear behind the slender parapet from the street.
storeys(O, W, 7.35, 8, 6, 0x96938C, 0x918B81, "prism", 0.078, 0.21)
for x in [0.052, 1.73, 3.43, 5.13, 6.83, 8.54, W - 0.14]:
    box(O, "Iron", 0x837C73, x, -0.107, (7.34 + H) * 0.5, 0.065, 0.093, H - 7.34)
for z in (7.335, H - 0.21):
    box(O, "Iron", steel, W * 0.5, -0.096, z, W, 0.241, 0.095)
left, L = frame(1)
storeys(left, L, 3.56, 9, 3, 0x897F74, metal, "ribbon", 0.12, 0.21)
wall(left, 0, L, 0x474743, -0.2, 3.56, 0.007, 0.092)
plinth(left, 0, L)
staff(left, 0.54, 1.65, -0.006, 0x5C5D57, tag="private", vents=True)
vent(left, 3.22, -0.009, 0.94, 1.88, 0.96, 18)
drainage(left, 0.21)
meter(left, 2.02, -0.02, 1.45, 1)
for i in range(5):
    x = 4.49 + i * 0.506
    framed(left, x, -0.021, 1.42, 0.486, 2.43, 0x374246, 0x746E65)
# Smoked backing over the shop. The separate office vestibule keeps
# a pale panel behind its darker raised lettering (photographed return).
wall(O, 0, 7.69, 0x89909A, 2.85, 3.61, 0.002, 0.29)
wall(O, 7.69, W, 0xD0D0C8, 2.85, 3.61, 0.002, 0.29)
# Narrow brushed rebates under the sign, returning into the double track.
for i in range(8):
    x = 0.484 + i * 0.95
    box(O, "Iron", 0xB8B4B0, x, 0.008, 2.83, 0.942, 0.361, 0.047)
    rod(O, "Glow", day, (x, -0.011, 2.803), (x, -0.011, 2.81), 0.033, 10)
wall(O, 0, W, metal, 3.59, 3.66, -0.083, 0.22, "Iron")
for j in (0, 0.2, 1.61, 3.23, 4.85, 6.43, 7.69, 8.86, W - 0.057):
    x = max(0.032, j)
    box(O, "Iron", metal, x, -0.055 if j > 0.3 else -0.016, 3.21, 0.063, 0.111, 0.861)
for z in (2.872, 3.571):
    box(O, "Iron", steel, W / 2, -0.061, z, W, 0.136, 0.052)


# Pale opal backing and a satin return behind each raised red face.
def wordmark(x, y, z, w, h):
    letters(O, "Mister Donut", x, y + 0.033, z - 0.014, w, h + 0.021, 0xE2F2FC, 0.032)
    letters(O, "Mister Donut", x, y, z, w, h, red, 0.049)


wordmark(3.491, -0.184, 3.218, 4.186, 0.435)
for z in (3.10, 3.336):
    box(O, "Iron", 0x665850, 3.39, -0.11, z, 3.936, 0.07, 0.03)
# Ring-shaped crown beside the name.
for j in (-1, 1):
    g = O.at(1.092 + j * 0.077, -0.181, 0, 3.087)
    add(
        "Letter",
        0xD7E3EE,
        [
            g(u * j, 0, v)
            for u, v in ((-0.071, 0.055), (0.078, 0.055), (0.118, -0.182), (0.006, -0.129), (-0.087, -0.18))
        ],
        [(0, 1, 2, 3, 4)],
    )
for r, c, y, m in [
    (0.192, steel, -0.154, "Iron"),
    (0.175, 0xE8EFF8, -0.176, "Letter"),
    (0.106, 0x97A8BB, -0.187, "Iron"),
    (0.088, day, -0.194, "Letter"),
    (0.039, 0x70686B, -0.205, "Iron"),
]:
    rod(O, m, c, (1.09, y + 0.017, 3.25), (1.09, y, 3.25), r, 32)
letters(O, "I.TOWER", 8.893, -0.162, 3.067, 1.299, 0.221, 0x3B3937, 0.048, "Iron")
section("02  Travertine lobby · mats and floor directory")
room(O, 7.678, W, 2.53, 2.85, 0.047, 0.48, 0xD1C6AF, 0xEADFCA, rake=-0.409)
entry(O, 7.97, 9.855, 0.122, 2.83, 0xA0998F, False)
for a, b in [(7.68, 7.97), (9.855, W)]:
    wall(O, a, b, 0xD5CDBB, -0.2, 2.86, 0.016, 0.27)
    plinth(O, a, b)

# The tall directory is mounted to the right wall inside the lobby.
g = O.at(W - 0.157, 0, -pi / 2 + atan2(0.409, 1))
directory(g, -0.718, -0.012, 1.427, 0.832, 1.649)
box(O, "Twill", 0x413A33, 8.732, 0.841, 0.056, 1.464, 1.119, 0.018, 0.005)
sign(O, "iam", 8.732, 0.814, 0.066, 0.689, 0.13, "Print", pi / 2)
lift(O, 8.517, 2.36, 0x865B45, 0.953)
for i in range(8):
    x = 8.113 + i * 0.117
    box(O, "Iron", 0xD1C3AC, x, 2.326, 2.015, 0.041, 0.037, 0.376)
letters(O, "1 F", 7.881, 2.359, 2.285, 0.256, 0.168, 0x5C4D43, 0.01, "Iron")
for y in (0.493, 1.863):
    light(O, 8.486, y)
section("03  Aluminium entrance · stepped glass line")
room(O, 0.0, frameWidth, 6.76, 2.85, 0.047, 0.51, 0x635D51, 0xE6D5B9, 0xBA9476, rake=-0.018)
window(O, 0.105, 2.18, 2, 0.135, 0.141, 2.821, metal)
entry(O, 2.223, 4.56, 0.254, 2.84, metal, True, True)
window(O, 4.606, 7.565, 2, 0.135, 0.141, 2.821, metal)
for x in (0.098, 2.194, 4.58, 7.58):
    box(O, "Iron", 0x70685D, x, 0.035, 1.39, 0.122, 0.217, 2.976, 0.009)
    box(O, "Iron", 0xC2BCB0, x, -0.074, 1.41, 0.067, 0.017, 2.923)
wall(O, 0.12, 2.092, 0x8B8171, 0.135, 0.202, 0.045, 0.25)
wall(O, 4.616, 7.556, 0x8B8171, 0.135, 0.202, 0.045, 0.25)
box(O, "Twill", 0x444247, 3.362, 0.85, 0.054, 2.32, 0.974, 0.014, 0.005)
for x, j, y, z, w in [
    (0.653, 1, 0.169, 1.51, 0.778),
    (6.901, 0, 0.175, 1.64, 0.921),
    (5.342, 2, 0.168, 1.65, 0.532),
]:
    for side in (-1, 1):
        rod(
            O,
            "Iron",
            0x81766B,
            (x + w * 0.4 * side, y, z + w * 0.739),
            (x + w * 0.4 * side, y, 2.82),
            0.002,
            4,
        )
    plaque(O, "promo" + str(j), x, y, z, w, w * 1.5, "Print", 0xE9DEC9, 0.008, 0.008)
# Small lectern in the reveal, leave the threshold clear.
for s in (-1, 1):
    bar(O, "Iron", steel, (4.989 + s * 0.27, 0.488, 0.057), (4.989 + s * 0.27, 0.634, 1.133), 0.027)
    bar(O, "Iron", steel, (4.989 + s * 0.27, 0.879, 0.057), (4.989 + s * 0.27, 0.637, 1.133), 0.027)
sign(O, "promo0", 4.989, 0.563, 0.689, 0.491, 0.747, "Print", -0.138)
box(O, "Iron", steel, 4.989, 0.586, 0.689, 0.519, 0.028, 0.778, pitch=-0.138)
# Square parquet set in running bands where customers move past the counter.
for j in range(7):
    for i in range(3):
        u = 2.28 + i * 0.69
        v = 1.694 + j * 0.69
        box(O, "Oak", rng.choice([0xD69E62, 0xCA904F, 0xD19954]), u, v, 0.0491, 0.687, 0.687, 0.004)
        for side in (-1, 1):
            bar(
                O,
                "Oak",
                rng.choice([0xBE8045, 0xB87939, 0xC68A44]),
                (u - 0.286, v + side * 0.288, 0.052),
                (u + 0.286, v - side * 0.288, 0.052),
                0.004,
                0.092,
            )
            for pos in (-1, 1):
                box(O, "Oak", 0xDEAC73, u + 0.317 * side, v + 0.157 * pos, 0.053, 0.042, 0.349, 0.002)
                box(O, "Oak", 0xE3AA66, u + 0.155 * side, v + 0.317 * pos, 0.053, 0.282, 0.047, 0.002)
# A suspended order display just inside the door.
# Narrow fan housing in the transom and the ceiling bracket of the small monitor.
box(O, "Iron", 0x756E63, 3.391, 0.548, 2.609, 1.511, 0.314, 0.343, 0.019)
for x in (2.879, 3.903):
    box(O, "Iron", steel, x, 0.548, 2.816, 0.077, 0.219, 0.089)
    box(O, "Iron", graphite, x, 0.548, 2.838, 0.169, 0.252, 0.029)
for i in range(6):
    box(O, "Iron", 0x474544, 3.391, 0.384, 2.488 + i * 0.022, 1.455, 0.031, 0.01)
m = O.at(3.799, 2.967, -0.197)
for x in (-0.228, 0.228):
    rod(m, "Iron", graphite, (x, 0.034, 2.491), (x, 0.034, 2.85), 0.011)
plaque(m, "morning", 0, 0, 2.306, 0.681, 0.367, "Lit", 0x302E31, 0.071, 0.019)
# Menu uprights and merchandise above the coffee bench.
for i in range(4):
    a = O.at(7.33, 1.747 + i * 0.802, -pi / 2)
    plaque(
        a,
        ("morning", "coffee", "promo2", "morning")[i],
        0,
        -0.037,
        2.086,
        0.696,
        0.424 if i != 2 else 0.883,
        "Print",
        0x8A735B,
        0.082,
        0.014,
    )
section("04  Tiered bakery case · chilled glass, oak, prices")
g = O.at(4.302, 4.683, -pi / 2)
box(g, "Oak", 0x856549, 1.73, 0.375, 0.458, 3.46, 0.788, 0.763, 0.011)
for j in range(14):
    box(
        g,
        "Oak",
        rng.choice([0xBD8F64, 0xBF9576, 0xB5845E]),
        0.126 + j * 0.247,
        -0.026,
        0.459,
        0.244,
        0.021,
        0.662,
        0.004,
    )
box(g, "Iron", 0x5A4533, 1.73, 0.044, 0.104, 3.46, 0.169, 0.107)
box(g, "Lacquer", 0xFFF0D9, 1.73, 0.307, 0.843, 3.51, 1.034, 0.073, 0.012)
box(g, "Oak", 0x886347, 1.73, 0.38, 2.071, 3.502, 0.847, 0.226, 0.012)
for j in range(21):
    box(
        g,
        "Oak",
        rng.choice([0x865E44, 0x926648, 0x8E6447]),
        0.088 + j * 0.164,
        -0.051,
        2.071,
        0.161,
        0.023,
        0.191,
        0.006,
    )
box(g, "Iron", 0x684B37, 1.73, -0.046, 2.197, 3.537, 0.116, 0.033, 0.006)
box(g, "Iron", 0x71513D, 1.73, -0.042, 1.957, 3.521, 0.107, 0.041)
plaque(g, "case", 1.73, -0.084, 2.082, 1.245, 0.148, "Print", 0x9E7F50, 0.025, 0.006)
box(g, "Iron", graphite, 1.73, 0.741, 1.346, 3.46, 0.084, 1.147)
box(g, "Iron", graphite, 1.73, -0.036, 1.923, 3.502, 0.091, 0.091, 0.005)
for x in (0.022, 1.161, 2.298, 3.439):
    box(g, "Iron", graphite, x, -0.028, 1.39, 0.051, 0.057, 1.047, 0.006)
    box(g, "Iron", steel, x, 0.671, 1.39, 0.05, 0.05, 1.026)
    for z in (0.948, 1.195, 1.442, 1.689):
        box(g, "Iron", steel, x, 0.372, z - 0.035, 0.026, 0.678, 0.023)
# Three pairs of hinged doors. A return on the outer stiles leaves
# the middle of each panel transparent rather than cutting through the price card.
for bay in range(3):
    c = 0.592 + bay * 1.139
    box(g, "Iron", steel, c, -0.042, 1.392, 0.014, 0.028, 1.013, 0.002)
    for side in (-1, 1):
        hinge = c + side * 0.537
        sideEdge = c + side * 0.031
        pane(g, "Case", 0xD0E6DC, c + side * 0.276, -0.039, 1.383, 0.533, 1.003)
        box(g, "Iron", graphite, sideEdge, -0.046, 1.389, 0.031, 0.023, 0.981, 0.003)
        for z in (1.039, 1.781):
            box(g, "Iron", steel, hinge, -0.053, z, 0.058, 0.014, 0.047, 0.003)
            rod(g, "Iron", graphite, (hinge, -0.064, z - 0.027), (hinge, -0.064, z + 0.027), 0.009, 7)
        path(
            g,
            "Iron",
            steel,
            [
                (sideEdge, -0.055, 1.193),
                (sideEdge, -0.117, 1.193),
                (sideEdge, -0.117, 1.384),
                (sideEdge, -0.055, 1.384),
            ],
            0.009,
        )
        rod(g, "Iron", graphite, (sideEdge, -0.117, 1.225), (sideEdge, -0.117, 1.352), 0.0125, 9)
for x in (0.026, 3.434):
    pane(g.at(x, 0, pi / 2), "Case", 0xCAD9D2, 0.341, 0, 1.39, 0.731, 1.028)
for z in (0.915, 1.162, 1.409, 1.656, 1.873):
    box(g, "Iron", 0xB89E86, 1.73, 0.352, z, 3.409, 0.648, 0.024, 0.004)
    box(g, "Glow", warm, 1.73, 0.063, z - 0.016, 3.406, 0.027, 0.017)
    box(g, "Iron", 0x584638, 1.73, 0.026, z, 3.406, 0.019, 0.037)


def pastry(i):
    # Crumb and glaze share a linked mould. The ridged and pearl rings use
    # genuinely different silhouettes, not just different label colours.
    coat = [0xFFDAA1, 0xF09D99, 0x51281D, 0xC37631, 0xECA13B, 0xFFEFD6, 0xAB582C, 0x733A33][i]
    crumb = 0x80432D if i == 2 else 0xD78239
    if i == 5:
        ellipse(O, "Object", 0xDC903F, 0, 0, 0.023, 0.063, 0.054, 0.024, 12)
        ellipse(O, "Object", 0xFFF1CF, 0, 0, 0.031, 0.062, 0.053, 0.013, 12)
        ellipse(O, "Object", 0xDB8436, 0, 0, 0.045, 0.062, 0.054, 0.02, 12)
    elif i in (1, 4):
        for j in range(8):
            a = j * pi / 4
            turn(
                O,
                "Object",
                coat,
                0.041 * cos(a),
                0.041 * sin(a),
                0,
                [(0.012, 0.001), (0.019, 0.012), (0.019, 0.026), (0.011, 0.038)],
                6,
            )
    else:
        petals = 9 if i == 3 else 0
        steps = 27 if petals else 14
        turn(
            O,
            "Object",
            crumb,
            0,
            0,
            0,
            [
                (0.059, 0.018),
                (0.048, 0.032),
                (0.021, 0.029),
                (0.016, 0.015),
                (0.023, 0),
                (0.051, 0.001),
                (0.059, 0.018),
            ],
            steps,
            False,
        )

        def glaze(u, t):
            a = tau * u
            b = pi * (t * 1.03 - 0.043)
            w = 0.038 + (0.022 + 0.003 * sin(petals * a - b * 0.91)) * cos(b)
            return w * cos(a), w * sin(a), 0.018 + 0.018 * sin(b) - 0.003 * cos(7 * a) * (1 - t) ** 3

        grid("Object", coat, steps, 4, glaze, smooth=True)
    if i in (0, 2, 5, 7):
        for j in range(8):
            a = 2.397 * j
            r = rng.uniform(0.031, 0.045)
            box(
                O.at(r * cos(a), r * sin(a), a),
                "Object",
                rng.choice([day, 0xF8C36B, 0xD09867]),
                0,
                0,
                0.064 if i == 5 else 0.035,
                0.007,
                0.003,
                0.003,
            )


for k in range(4):
    z = 0.934 + 0.247 * k
    for col in range(6):
        x = 0.316 + col * 0.564
        kind = (col + 3 * k) % 8
        box(g, "Object", 0xFFE4B1 if k == 2 else 0xEEE1C4, x, 0.313, z, 0.522, 0.484, 0.016, 0.004)
        for j in (-1, 1):
            box(g, "Iron", alu, x, 0.313 + j * 0.236, z + 0.008, 0.523, 0.013, 0.016)
        for j in range(3):
            for i in range(4):
                if j == 2 and rng.random() < 0.35 or j == 1 and rng.random() < 0.12:
                    continue
                u = x + (i - 1.5) * 0.126 + rng.uniform(-0.004, 0.004)
                v = 0.156 + j * 0.138 + rng.uniform(-0.007, 0.007)
                instance(
                    "Bakery · " + str(kind),
                    g.at(u, v, rng.random(), z + 0.009),
                    lambda: pastry(kind),
                    rng.uniform(0.848, 0.939),
                )
        plaque(g, "cake" + str(kind), x, -0.066, z + 0.003, 0.176, 0.063, "Tag", 0x554941, 0.015, 0.003)
        box(g, "Iron", graphite, x, -0.051, z + 0.003, 0.159, 0.021, 0.044)
        box(g, "Iron", steel, x, -0.071, z - 0.028, 0.181, 0.018, 0.008)
# Shallow oak return underneath the customer-side glass.
for x in (0.012, 3.453):
    box(g, "Iron", graphite, x, 0.681, 1.382, 0.055, 0.063, 1.043)
    for j in range(4):
        box(g, "Iron", steel, x, 0.347, 0.915 + 0.247 * j, 0.052, 0.698, 0.028)
box(g, "Iron", steel, -0.334, -0.064, 1.073, 0.076, 0.06, 0.066)
plaque(g, "number", -0.334, -0.094, 1.141, 0.353, 0.115, "Print", steel, 0.042, 0.008)
for i in range(4):
    z = 0.938 + 0.247 * i
    source(g, 1.733, 0.09, z + 0.168, (1.73, 0.26, z), 13, 3.31, (1, 0.863, 0.62), length=0.059)
# Grab-and-go stack, serving tongs and terminal on the return.
section("05  Point of sale · service end")
# A short side shelf on two knee braces, outside the door swing.
box(g, "Oak", 0xC99B74, 2.91, -0.277, 0.854, 0.895, 0.389, 0.05, 0.006)
for x in (2.554, 3.262):
    box(g, "Iron", graphite, x, -0.211, 0.81, 0.043, 0.414, 0.04, 0.005)
    rod(g, "Iron", graphite, (x, -0.369, 0.799), (x, 0.02, 0.548), 0.016)
sign(g, "tray", 2.959, -0.474, 0.853, 0.387, 0.043)
handled_trays(g, 3.071, -0.282, 0.879, 6, c=0x814434)
tong_trough(g, 2.664, -0.261, 0.879, 2)
box(g, "Oak", 0xB98F6B, -0.901, 0.384, 0.526, 1.795, 0.846, 0.926, 0.015)
box(g, "Lacquer", 0xF7F2E5, -0.91, 0.305, 1.005, 1.817, 1.047, 0.08, 0.009)
for x in [-0.5, -1.36]:
    box(g, "Iron", 0x504E48, x, 0.31, 1.168, 0.076, 0.096, 0.256, 0.008)
    box(g, "Object", 0x4A4846, x, 0.269, 1.333, 0.427, 0.078, 0.292, 0.008, -0.21)
    sign(g, "coffee", x, 0.218, 1.343, 0.381, 0.183, "Lit", -0.21)
    box(g, "Iron", graphite, x, 0.31, 1.054, 0.235, 0.19, 0.018, 0.005)
    receipt(g, x + 0.26, 0.247, 1.045, 0.056, pending=x < -1)
    pinpad(g, x - 0.19, -0.063, 1.045, -0.09)
    path(
        g,
        "Iron",
        graphite,
        [(x - 0.19, 0.013, 1.06), (x - 0.19, 0.144, 1.051), (x, 0.17, 1.05), (x, 0.237, 1.05)],
        0.005,
    )
    box(g, "Lacquer", 0x653A32, x + 0.01, -0.078, 1.054, 0.186, 0.127, 0.018, 0.008)
    box(g, "Lacquer", 0x9A6650, x + 0.01, -0.078, 1.064, 0.171, 0.112, 0.004, 0.002)
sign(g, "coffee", -0.897, 0.312, 2.264, 1.466, 0.616, "Lit")
box(g, "Iron", graphite, -0.897, 0.378, 2.263, 1.503, 0.114, 0.653, 0.009)
for i in (-0.43, -1.36):
    rod(g, "Iron", graphite, (i, 0.357, 2.541), (i, 0.357, 2.85), 0.014)
# Coffee machine and shelving behind the bakery.
machine = O.at(7.58, 3.47, -pi / 2)
box(machine, "Oak", 0xA67551, 0, -0.327, 0.49, 5.371, 0.65, 0.901)
box(machine, "Iron", steel, 0, -0.345, 0.965, 5.431, 0.761, 0.06, 0.008)
for x in (-1.76, -0.931):
    for e in (-1, 1):
        box(machine, "Iron", graphite, x + e * 0.264, -0.332, 1.004, 0.063, 0.498, 0.018, 0.004)
    box(machine, "Iron", graphite, x, -0.332, 1.29, 0.695, 0.57, 0.561, 0.014)
    box(machine, "Iron", steel, x, -0.627, 1.441, 0.68, 0.122, 0.212, 0.009)
    for j in (-0.167, 0.167):
        rod(machine, "Iron", alu, (x + j, -0.67, 1.25), (x + j, -0.67, 1.398), 0.025)
        part(machine, "Demitasse", "Object", 0xFDF7EE, x + j, -0.632, 0.995)
        turn(
            machine,
            "Object",
            0x5B392B,
            x + j,
            -0.294,
            1.57,
            [(0.092, 0), (0.133, 0.109), (0.133, 0.224), (0.128, 0.235)],
            12,
        )
water_station(machine, 0.833, -0.396, 0.995, steel)
box(machine, "Iron", graphite, 0.327, -0.046, 1.004, 0.426, 0.157, 0.018, 0.005)
box(machine, "Iron", graphite, 0.327, -0.012, 1.196, 0.048, 0.043, 0.372, 0.004)
plaque(machine, "promo2", 0.327, -0.048, 1.74, 0.548, 0.82, "Print", graphite, 0.05, 0.009)


section("06  Side seating · timber screen")
for x in [0.26, 1.87]:
    box(O, "Iron", graphite, x, 2.93, 1.333, 0.06, 0.077, 2.56)
box(O, "Iron", graphite, 1.058, 2.93, 2.595, 1.652, 0.076, 0.071)
box(O, "Oak", 0xC28953, 1.07, 2.929, 0.549, 1.812, 0.215, 1.00, 0.007)
pane(O, "Case", 0xCEDED7, 1.07, 2.933, 1.824, 1.628, 1.501)
for y in (1.698, 3.961, 5.622):
    box(O, "Oak", 0xE3B37B, 1.03, y, 0.754, 1.104, 0.599, 0.056, 0.013)
    rod(O, "Iron", graphite, (1.03, y, 0.072), (1.03, y, 0.729), 0.048, 12)
    turn(O, "Iron", graphite, 1.03, y, 0.047, [(0.235, 0), (0.235, 0.016), (0.072, 0.035)], 18)
    for s in (-1, 1):
        a = O.at(1.033, y + s * 0.545, 0 if s == 1 else pi)
        turn(
            a,
            "Lacquer",
            0xE5C7A3,
            0,
            0,
            0.458,
            [(0.185, 0), (0.218, 0.021), (0.214, 0.079), (0.182, 0.091)],
            16,
        )
        box(a, "Wall", 0xC79D79, 0, 0.196, 0.638, 0.382, 0.085, 0.32, 0.021, -0.14)
        for j in range(4):
            angle = j * pi / 2 + 0.785
            rod(
                a,
                "Oak",
                0x956441,
                (0.218 * cos(angle), 0.218 * sin(angle), 0.048),
                (0.166 * cos(angle), 0.166 * sin(angle), 0.465),
                0.022,
                6,
            )
        shade(a, 0, 0, 0.0496, 0.578, 0.49)
for i in range(6):
    box(O, "Oak", 0xBE8654, 0.31 + 0.309 * i, 1.549, 2.793, 0.121, 2.448, 0.145, 0.004)
for x in (2.67, 3.87, 6.54):
    for y in (0.781, 2.243, 3.53, 5.922):
        light(O, x, y, watts=47 if x != 3.87 else 34)
vent(O, 3.27, 6.623, 2.289, 0.85, 0.24, 8)
staff(O, 2.024, 3.049, 6.581, 0x997154)
sign(O, "round", 1.115, 6.669, 1.693, 0.773, 0.773, "Lit")
for x in (2.69, 5.26):
    box(O, "Wall", 0xE8E4D9, x, 4.56, 2.809, 0.753, 0.731, 0.074, 0.014)
    for i in range(11):
        box(O, "Wall", 0x89847C, x, 4.314 + 0.049 * i, 2.766, 0.486, 0.026, 0.013)

section("07  Window counter upstairs · globe pendants")
room(O, 0, W, 5.75, 7.188, 3.69, 0, 0x8C6955, 0xC7AC93, rake=-0.409)
window(O, 0.067, W - 0.126, 6, 0.017, 3.777, 7.126, 0x867865, rail=6.808, slim=0.057)
wall(O, 0, W, 0x7C7465, 7.154, 7.369, -0.018, 0.182)
letters(O, "Mister Donut", 4.719, -0.135, 6.124, 4.857, 0.573, red, 0.056)
for x in (2.586, 4.79, 6.779):
    box(O, "Iron", steel, x, -0.036, 6.128, 0.026, 0.166, 0.251)
box(O, "Oak", 0xCF9567, W * 0.5, 0.492, 4.605, W - 0.762, 0.582, 0.093, 0.012)
box(O, "Oak", 0x885944, W * 0.5, 0.265, 4.121, W - 0.396, 0.13, 0.906, 0.005)
for j in range(11):
    x = 0.691 + j * 0.805
    if j:
        stool(O, x, 1.095, 3.69, "disc", graphite, 0xC9AA84, "Twill")
    if j % 2:
        continue
    rod(O, "Iron", steel, (x + 0.308, 0.53, 5.628), (x + 0.308, 0.53, 7.19), 0.007)
    turn(
        O,
        "Iron",
        steel,
        x + 0.308,
        0.53,
        5.614,
        [(0.189, 0), (0.189, 0.045), (0.062, 0.167), (0.048, 0.202)],
        18,
    )
    ellipse(O, "Glow", warm, x + 0.308, 0.53, 5.568, 0.143, 0.143, 0.085, 12)
for i in range(37):
    box(O, "Oak", 0xA06B46, 0.306 + i * 0.265, 0.19, 4.119, 0.251, 0.031, 0.861, 0.004)
# Ceramic cups and napkin dispensers are grouped at the end of the
# service bench, away from the customer side of the pastry case.
for j in range(3):
    cup_stack(machine, 0.896 + 0.131 * j, -0.514, 1.0, 4 + j, day)
for j in range(4):
    box(machine, "Object", 0x6B4B32, 1.654, -0.382, 1.014 + j * 0.026, 0.375, 0.354, 0.024, 0.006)
# Vertical timber screen behind the till, two framed offers on the rear wall.
for j in range(29):
    box(O, "Oak", 0xA4764C, 3.334 + j * 0.144, 6.667, 1.367, 0.128, 0.063, 2.617)
for x, i in ((3.902, 2), (5.238, 1)):
    plaque(O, "promo" + str(i), x, 6.585, 1.79, 0.629, 0.931, "Print", alu, 0.047)
for j in range(13):
    light(O, 0.424 + j * 0.776, 0.393, 7.185, 22)
for j in range(6):
    light(O, 0.539 + j * 1.259, 3.261, 7.185, 49)
    box(O, "Wall", 0xC7BBAB, 0.527 + j * 1.301, 2.917, 7.167, 0.026, 5.814, 0.059)
for x in (2.455, 6.318):
    box(O, "Iron", 0x81796B, x, 1.57, 7.169, 0.919, 0.836, 0.053)
    box(O, "Iron", 0xE1D7C3, x, 1.57, 7.115, 1.04, 0.904, 0.077, 0.016)
    for i in range(11):
        box(O, "Iron", 0x938D84, x, 1.268 + 0.06 * i, 7.069, 0.802, 0.031, 0.017)
    box(O, "Wall", 0xD5C6AE, x, 1.576, 7.053, 0.589, 0.437, 0.036, 0.014)
wall(O, 0, 7.794, 0x74564C, 4.067, 4.711, 4.076, 0.564, "Oak")
for u in (1.23, 3.419, 5.6):
    plaque(O, "promo" + str(int(u / 2)), u, 5.593, 5.757, 0.868, 1.232, "Print", 0x957954, 0.069, 0.053)
source(O, 5.1, 2.201, 7, (5.1, 2.201, 4), 327, 6.7)
# Brushed column immediately behind the left pane. The counter clears
# the sleeve and its fastening bands, so the first stool starts one bay in.
rod(O, "Iron", 0xBFC3C1, (0.667, 1.285, 3.688), (0.667, 1.285, 7.188), 0.357, 32)
for z in (3.72, 4.793, 5.913, 7.057):
    rod(O, "Iron", 0x8E908F, (0.667, 1.285, z), (0.667, 1.285, z + 0.029), 0.369, 32)
    for dx in (-0.15, 0.15):
        rod(O, "Iron", 0x504F4B, (0.667 + dx, 0.945, z + 0.014), (0.667 + dx, 0.961, z + 0.014), 0.009, 6)
views = {
    "pick": ((2.952, 1.671, 1.464), (4.375, 2.124, 1.117), 49),
    "till": ((3.006, 5.015, 1.478), (4.669, 5.579, 1.246), 56),
    "front": ((3.92, -8.56, 1.664), (5, 0.1, 2.93), 48),
    "detail": ((2.750, -0.451, 1.589), (4.863, 2.55, 1.239), 51),
    "lobby": ((8.327, -2.033, 1.593), (9.004, 1.97, 1.493), 47),
}
