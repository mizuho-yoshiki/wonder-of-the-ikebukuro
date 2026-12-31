"""Horumon Yakiniku En. The blue corrugated sheet, small drinks posters,
low seats, in-table grills and the extraction header are separate objects."""

from math import pi, sin, cos
from model import O, box, bar, pane, grid, turn, ellipse, path, rod, ring, sign, section
from architecture import (
    H,
    W,
    wall,
    room,
    plinth,
    shutter,
    seal,
    entry,
    framed,
    light,
    window,
    drainage,
    vent,
    staff,
    plaque,
    stair,
    alu,
    steel,
)
from alley_parts import (
    hours,
    table_set,
    a_board,
    exhaust,
    iron,
    soot,
    cream,
    brass,
    cedar,
    lantern,
    spotlight,
)

clay = 0x99826C
brick = 0x974527
ash = 0x746C60
smoke = 0x49413D
timber = 0x704328
auburn = 0x6C221F
section("01 • Worn openings, an exterior duct and a suspended square sign")
wall(O, 0.012, W - 0.027, clay, 2.387, H, 0.194, 0.391)
for i in range(2):
    h = 3.516 + i * 2.838
    wall(O, 0.017, W - 0.031, 0x978371, h - 0.48, h + 0.429, 0.025, 0.251)
    seal(O, 0.022, W - 0.044, h - 0.44, h + 0.431, 0.025, 0x7A6D60, 0.375, 0.199)
    wall(O, 0.013, 0.391, 0xB19D87, h + 0.401, h + 2.499, 0.022, 0.311)
    wall(O, 2.806, W - 0.032, 0xA39886, h + 0.346, h + 2.453, 0.052, 0.226)
    for x in (0.986, 2.184):
        framed(O, x, 0.048, h + 1.346, 1.18, 1.918, 0x584F45 if x < 2 else 0x484240, smoke, 0.051, "Lacquer")
        box(O, "Iron", steel, x, -0.018, h + 0.819, 1.199, 0.072, 0.042)
        box(O, "Iron", ash, x + 0.231, -0.029, h + 1.539, 0.037, 0.045, 1.412)
    box(O, "Wall", ash, 1.567, -0.049, h + 0.32, 2.589, 0.361, 0.116)
wall(O, 0.018, W - 0.022, 0x97836D, H - 0.568, H, 0.039, 0.369)
box(O, "Iron", smoke, W * 0.5, 0.021, H - 0.075, W, 0.372, 0.15)
drainage(O, 0.113, -0.103, H - 0.268, 0.049)
exhaust(O, 0.562, -0.208, 3.724, H - 0.184, 0.192, 19)
path(
    O,
    "Iron",
    steel,
    [
        (0.564, -0.208, 3.756),
        (0.567, -0.208, 3.646),
        (0.623, -0.212, 3.551),
        (0.711, -0.198, 3.522),
        (1.177, 0.198, 3.542),
    ],
    0.19,
    14,
)
for h in (3.768, 5.861, 8.737):
    box(O, "Iron", iron, 0.559, -0.021, h, 0.452, 0.417, 0.059)
    ring(O, "Iron", alu, 0.562, -0.208, h, 0.195, 0.014, 17)
# The display above the first floor is held in front of the upper wall.
for h in (6.284, 8.402):
    bar(O, "Iron", smoke, (0.962, 0.109, h), (0.964, -0.316, h), 0.071)
    bar(O, "Iron", smoke, (2.32, 0.109, h), (2.32, -0.307, h), 0.071)
plaque(O, "mark", 1.65, -0.443, 7.31, 1.821, 2.272, "Lit", ash, 0.224)
wall(O, 0.021, W - 0.047, 0x413327, 2.284, 2.694, -0.023, 0.281, "Oak")
plaque(O, "banner", 1.53, -0.358, 3.068, 2.952, 0.995, "Lit", smoke, 0.415, 0.024)
for x in (0.224, 1.452, 2.838):
    spotlight(O, x, -0.376, 2.593, 0.53)
section("02 • Sloped turquoise roof, lamps and shutter case")
for i in range(5):
    x = 0.16 + i * 0.684
    bar(O, "Iron", iron, (x, 0.032, 2.497), (x, -0.776, 2.247), 0.048)
    bar(O, "Iron", smoke, (x, 0.04, 2.241), (x, -0.589, 2.292), 0.036)
    bar(O, "Iron", soot, (x, 0.036, 2.41), (x, -0.157, 2.322), 0.064)
box(O, "Iron", smoke, 1.533, -0.759, 2.256, 2.879, 0.064, 0.067)
box(O, "Iron", 0x42646B, 1.512, -0.296, 2.439, 2.93, 0.978, 0.035, 0.005, 0.293)
for i in range(59):
    bar(
        O,
        "Iron",
        0x558496 if i % 7 else 0x496E78,
        (0.081 + i * 0.049, -0.808, 2.307),
        (0.081 + i * 0.049, 0.153, 2.597),
        0.024,
    )
for i in range(5):
    x = 0.547 + i * 0.468
    rod(O, "Iron", soot, (x, -0.349, 2.421), (x, -0.349, 2.241), 0.01)
    turn(O, "Iron", iron, x, -0.349, 2.172, [(0.041, 0), (0.027, 0.096)], 8)
    ellipse(O, "Glow", 0xFFE4AD, x, -0.349, 2.119, 0.061, 0.061, 0.081, 9)
lantern(O, 0.211, -0.483, 1.89, 0.13, 0.394, 2.301, "charcoal", 0xF79B51)
lantern(O, 2.819, -0.337, 1.886, 0.142, 0.414, 2.344, "bbq", 0xFFD58E)
for a, b in ((0.019, 0.202), (0.946, 1.101), (2.137, 2.286), (2.915, 3.093)):
    wall(O, a, b, 0x3F3025, -0.176, 2.453, 0.035, 0.408, "Oak")
    plinth(O, a, b, soot, 0.027)
window(O, 0.187, 0.955, 1, 0.169, 0.295, 2.268, iron, 0.638, 1.119)
window(O, 2.277, 2.948, 1, 0.177, 0.278, 2.314, soot, 0.626, 1.091)
box(O, "Iron", steel, 1.616, 0.045, 0.09, 1.047, 0.344, 0.117)
# Two panels in tracked slots. One slid clear of the path.
for x, y in ((2.347, 0.217), (2.579, 0.315)):
    window(O, x - 0.376, x + 0.374, 1, y, 0.131, 2.324, smoke, 0.777, 1.314)
    rod(O, "Iron", steel, (x - 0.298, y - 0.062, 0.839), (x - 0.298, y - 0.062, 1.35), 0.018)
    for z in (0.868, 1.332):
        rod(O, "Iron", steel, (x - 0.299, y - 0.061, z), (x - 0.299, y + 0.022, z), 0.019)
hours(O, 1.035, -0.018, 1.628, 0.118, 0.283)
a_board(O.at(0.556, -0.252, -0.082, 0.025), 0.763, 1.274, "menu", iron, "Lit")
a_board(O.at(2.592, -0.184, 0.176, 0.033), 0.616, 1.054, "chalk", steel)
for i, x in enumerate((1.042, 2.215)):
    turn(
        O,
        "Wall",
        0xA5997F,
        x,
        -0.198,
        0.041,
        [(0.087, 0), (0.092, 0.191), (0.033, 0.238), (0.026, 0.283)],
        11,
    )
    ring(O, "Iron", steel, x, -0.205, 0.18, 0.091, 0.007, 9)
sign(O, "beer", 0.501, 0.067, 1.474, 0.217, 0.354)
box(O, "Twill", 0x8F3523, 1.553, 0.515, 0.124, 0.978, 0.607, 0.035, 0.003)

section("03 • A grill under each capture hood, a rear stair to the next floor")
room(
    O,
    0.021,
    3.081,
    9.038,
    2.649,
    0.105,
    0,
    0x946648,
    brick,
    0x6F503E,
    0x372A22,
    left_rake=0.037,
    rake=0.031,
    well=(4.773, 5.538),
)
for j in range(20):
    d = j * 0.422 + 0.313
    box(O, "Oak", 0x965E37 if j % 3 else 0x8C502D, 1.548 + d * 0.036, d, 0.107, 2.794, 0.419, 0.01)
    for x in (0.152, 2.958):
        box(O, "Oak", timber, x + d * 0.034, d, 0.423, 0.072, 0.418, 0.622)
stair(O, 0.433, 1.448, 4.624, 8.113, 16, 3.118, 0x9E8266)
box(O, "Wall", 0x7B5640, 0.942, 8.494, 1.552, 1.033, 0.776, 3.132)
staff(O.at(0, 0, 0, 3.12), 0.474, 1.442, 8.842, smoke, 2.095, None)
wall(O, 1.451, 1.568, brick, 0.124, 5.551, 4.815, 4.126)
box(O, "Iron", smoke, 1.061, 4.684, 2.706, 1.263, 0.233, 0.242)
plaque(O, "mark", 1.036, 4.529, 2.561, 0.228, 0.321, "Lit", smoke, 0.091)
light(O, 0.913, 6.18, 5.499, 73)
light(O, 1.073, 8.213, 5.491, 59)
# Storage / serving area opposite the stair.
for i in range(4):
    h = 0.801 + i * 0.338
    box(O, "Oak", timber, 2.682, 8.571, h, 0.924, 0.58, 0.05)
    for j in range(5):
        for k in range(3):
            turn(
                O,
                "Wall",
                cream,
                2.319 + 0.179 * j,
                8.473,
                h + 0.024 + k * 0.043,
                [(0.049, 0), (0.071, 0.047), (0.071, 0.072)],
                9,
            )
for x in (2.187, 3.15):
    box(O, "Oak", cedar, x, 8.577, 1.113, 0.066, 0.594, 2.006)
light(O, 2.278, 6.631, 5.461, 40)
for side in (0, 1):
    for j in range(7):
        f = O.at(
            (3.014 if side else 0.165) + j * 0.027,
            1.169 + 0.879 * j,
            -pi / 2 + 0.031 if side else pi / 2 - 0.037,
        )
        plaque(
            f,
            ["menu", "beer", "list"][(j + side) % 3],
            0,
            -0.059,
            1.258,
            0.367,
            0.486,
            "Print",
            timber,
            0.089,
            0.012,
        )
    x = 2.529 if side else 0.676
    path(O, "Iron", 0x756D62, [(x, 0.321, 2.391), (x + 0.144, 4.663, 2.389)], 0.116, 14)
    for j in range(2):
        y = 1.343 + j * 1.751
        g = O.at(x + 0.041 * j, y, 0.008, 0.112)
        # There is no food on an empty table. The black inset is the grill.
        box(g, "Oak", 0x48352C, 0, 0, 0.334, 0.453, 0.387, 0.667, 0.015)
        box(g, "Oak", 0x5B3924, 0, 0, 0.712, 0.877, 0.681, 0.089, 0.011)
        box(g, "Iron", iron, 0, 0, 0.772, 0.491, 0.316, 0.033, 0.008)
        for i in range(13):
            bar(
                g,
                "Iron",
                0x8F795F,
                (-0.224 + 0.036 * i, -0.133, 0.793),
                (-0.224 + 0.036 * i, 0.133, 0.793),
                0.007,
            )
        for i in range(5):
            bar(g, "Iron", smoke, (-0.23, -0.119 + 0.06 * i, 0.795), (0.232, -0.119 + 0.06 * i, 0.795), 0.006)
        table_set(g.at(0.331 if side else -0.331, 0.047, pi / 2, 0.758))
        for k in (-1, 1):
            box(g, "Oak", 0x795137, 0.021, 0.619 * k, 0.216, 0.365, 0.334, 0.428, 0.019)
            box(g, "Twill", 0x826245, 0.019, 0.619 * k, 0.452, 0.373, 0.348, 0.058, 0.017)
            box(g, "Iron", smoke, 0.019, 0.619 * k - 0.168, 0.293, 0.079, 0.028, 0.026)
        exhaust(g, 0, 0, 1.221, 2.279, 0.096, 12)
        turn(
            g,
            "Iron",
            0x867A6E,
            0,
            0,
            1.113,
            [(0.166, 0), (0.164, 0.047), (0.098, 0.179), (0.097, 0.254)],
            13,
            False,
        )
        ring(g, "Iron", steel, 0, 0, 1.11, 0.171, 0.012)
        rod(g, "Iron", soot, (0, 0, 1.14), (0, 0, 1.193), 0.133)
        turn(g, "Iron", 0x907F69, 0.194, 0, 1.026, [(0.011, 0), (0.013, 0.972)], 7)
        rod(g, "Iron", steel, (0.071, 0, 1.974), (0.204, 0, 1.974), 0.011)
        ellipse(g, "Object", 0x775539, 0.194, 0, 1.012, 0.028, 0.026, 0.054, 8)
        rod(g, "Iron", iron, (0, 0, 2.252), (0, 0, 2.526), 0.016)
        light(g, 0, 0.068, 1.078, 31)
    for j in range(3):
        y = 0.838 + j * 1.602
        x = 2.297 if side else 1.133
        rod(O, "Iron", soot, (x, y, 2.318), (x, y, 2.665), 0.012)
        turn(O, "Iron", soot, x, y, 2.221, [(0.129, 0), (0.128, 0.044), (0.035, 0.176)], 14)
        light(O, x, y, 2.224, 43)
views = {
    "front": ((1.441, -4.998, 1.611), (1.616, 0.116, 2.455), 53),
    "detail": ((2.31, -2.315, 1.681), (1.891, 1.168, 1.58), 53),
    "grills": ((1.701, 0.612, 1.351), (0.792, 2.349, 1.317), 58),
}
