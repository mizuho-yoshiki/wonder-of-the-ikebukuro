"""Milano Building, west side of the lane. Adjacent to COTTI.
The restaurant and the tenant stair have separate doors and lighting."""

from math import pi
from model import O, box, bar, pane, sign, turn, grid, rod, ring, section, path
from architecture import (
    W,
    H,
    light,
    day,
    wall,
    plinth,
    seal,
    window,
    frame,
    blade,
    plaque,
    entry,
    framed,
    alu,
    graphite,
    steel,
    stair,
    staff,
    room,
)
from alley_parts import hours, table_set, a_board, iron, soot, brass, paper, cream, cedar, spotlight, exhaust

ox = 0x604438
red = 0x932927
smoke = 0x665E55
brick = 0xA86546
vinyl = 0x922D26
brushed = 0xA49B91
section("01 • Tiled returns and large stacked tenant panels")
wall(O, 0.009, W - 0.014, 0x67594B, 2.494, H, 0.169, 0.249)
for k in range(4):
    y = 3.141 + k * 3.337
    for j in range(3):
        x = 0.991 + j * 1.573
        framed(
            O,
            x,
            0.091,
            y + 1.793,
            1.478,
            1.895,
            [0x494342, 0x474140, 0x514B4A][(j + k) % 3],
            brushed,
            0.064,
            "Lacquer",
        )
        box(O, "Iron", steel, x, 0.048, y + 1.784, 0.042, 0.068, 1.894)
        box(O, "Iron", alu, x, 0.052, y + 1.157, 1.458, 0.083, 0.038)
    wall(O, 0.022, W - 0.016, 0x97877A, y - 0.172, y + 0.841, 0.084, 0.216)
    seal(O, 0.039, W - 0.053, y - 0.163, y + 0.847, 0.084, 0x796D65, 0.375, 0.109)
    box(O, "Iron", iron, W * 0.5, 0.041, y + 0.841, W - 0.027, 0.358, 0.067)
for x in (0.139, 1.342, W - 0.111):
    wall(O, x - 0.104, x + 0.108, 0x806E5D, 2.346, H, -0.056, 0.314)
wall(O, 0.006, W - 0.011, smoke, H - 0.352, H, -0.016, 0.326)
wall(O, 0.009, W - 0.017, graphite, H - 0.089, H, -0.115, 0.598, "Iron")
for id, x, y, z, w, h in [
    ("maru", 3.241, -0.139, 4.69, 3.403, 1.757),
    ("malatang", 3.242, -0.164, 6.117, 3.446, 1.007),
]:
    plaque(O, id, x, y, z, w, h, "Lit", graphite, 0.338, 0.024)
    for dx in [-0.73, 0.73]:
        box(O, "Iron", graphite, x + dx, 0.197, z, 0.062, 0.227, h - 0.053)
plaque(O, "directory", 0.735, -0.358, 3.093, 1.212, 1.279, "Lit", iron, 0.589, 0.038)
plaque(O, "bldg", 0.734, -0.358, 3.857, 1.239, 0.189, "Print", iron, 0.604, 0.026)
blade(O, "perp", 4.785, -0.816, 5.472, 1.053, 3.061, soot)
for z in (4.319, 5.601, 6.581):
    box(O, "Iron", soot, 4.792, -0.066, z, 0.138, 0.823, 0.092)
for x in (2.169, 3.255, 4.341):
    spotlight(O, x, -0.176, 3.917, 0.532)
wall(O, 0.061, 1.443, 0x73372D, 2.289, 2.558, -0.175, 0.707)
wall(O, 1.451, W - 0.024, graphite, 2.439, 3.871, -0.217, 0.699, "Iron", 0.017)
plaque(O, "banner", 3.238, -0.301, 3.234, 3.444, 1.119, "Lit", iron, 0.122, 0.028)
for x in (1.828, 2.679, 3.532, 4.361):
    box(O, "Iron", iron, x, -0.24, 2.512, 0.074, 0.573, 0.124)
    box(O, "Glow", paper, x, -0.241, 2.445, 0.059, 0.538, 0.017)
# The exhaust crosses over the freezer side, not the shared stair.
exhaust(O, 4.979, -0.265, 2.578, 12.881, 0.103, 18)
for h in (3.991, 6.79, 9.971, 12.473):
    box(O, "Iron", iron, 4.967, -0.119, h, 0.118, 0.571, 0.057)
path(
    O,
    "Iron",
    alu,
    [
        (4.979, -0.265, 2.581),
        (4.977, -0.265, 2.45),
        (4.842, -0.265, 2.337),
        (4.723, -0.265, 2.326),
        (4.211, -0.265, 2.326),
        (4.173, 0.207, 2.323),
    ],
    0.098,
    15,
)
section("02 • Independently lit side stair, landing and handrails")
room(O, 0.042, 1.421, 7.225, 2.501, 0.043, 0.308, 0xA39582, 0xCABBA2, 0x84786E, well=(2.362, 5.753))
for a, b in ((0.03, 0.159), (1.302, 1.463)):
    wall(O, a, b, 0x7D423C, -0.186, 2.501, 0.031, 0.799)
    plinth(O, a, b, iron, 0.01)
wall(O, 0.109, 1.311, 0x752E25, 2.131, 2.509, 0.129, 0.571)
box(O, "Glow", day, 0.723, 0.513, 2.129, 0.534, 0.085, 0.011)
stair(O, 0.154, 1.3, 1.941, 6.208, 17, 3.301, 0xB3A892)
box(O, "Wall", 0x837469, 0.726, 6.675, 1.561, 1.149, 0.962, 3.478)
staff(O.at(0, 0, 0, 3.302), 0.217, 1.244, 6.993, 0x653C32, 2.17, "room")
plaque(O.at(0.151, 1.353, pi / 2), "maru", 0, -0.021, 1.518, 0.86, 0.42, "Print", cedar)
plaque(O.at(1.321, 1.273, -pi / 2), "malatang", 0, -0.043, 1.663, 0.933, 0.453, "Print", cedar)
for y, z in ((1.318, 2.485), (3.711, 5.729), (5.951, 5.726)):
    light(O, 0.726, y, z, 54, day)
# Small steel nosing strips stop at the landing, with clear passage under the soffit.
box(O, "Iron", 0xAF936C, 0.735, 0.13, 0.044, 1.164, 0.283, 0.025)
for i in range(5):
    box(O, "Iron", brushed, 0.732, 0.033 + i * 0.044, 0.062, 1.108, 0.019, 0.01)
section("03 • Dining room, matte tile and low glazed doors")
room(O, 1.44, 5.076, 8.92, 2.497, 0.082, 0, 0x75442F, 0x81412F, 0x653F31, 0x322C2B)
for i in range(24):
    box(O, "Oak", 0x864C2B if i % 4 else 0x784529, 3.255, 0.203 + i * 0.358, 0.088, 3.461, 0.353, 0.012)
for x in (1.581, 3.678, 4.861):
    box(O, "Oak", 0x48342A, x, 0.202, 1.249, 0.13, 0.504, 2.594, 0.006)
    box(O, "Iron", iron, x, -0.045, 1.205, 0.067, 0.083, 2.537)
entry(O, 2.091, 3.526, 0.19, 2.447, 0x544432, False)
window(O, 1.548, 2.102, 1, 0.204, 0.11, 2.433, iron, 0.962, 0.837)
window(O, 3.522, 4.902, 2, 0.209, 0.119, 2.412, iron, 0.821, 0.949)
box(O, "Wall", smoke, 2.775, 0.051, -0.053, 1.64, 0.281, 0.271)
box(O, "Iron", steel, 2.794, 0.113, 0.092, 1.473, 0.12, 0.019)
# Deep brown edge of a rubber-backed recessed entrance mat.
box(O, "Cotton", 0x372F2B, 2.807, 0.632, 0.105, 1.361, 0.874, 0.018)
for i, k in enumerate(["beer", "list", "open", "beer"]):
    x = 1.901 if i != 2 else 2.217
    y = 0.087 if i != 2 else 0.121
    if k == "open":
        hours(O, x, y, 1.126 + 0.279 * i, 0.134, 0.255)
    else:
        plaque(O, k, x, y, 1.126 + 0.279 * i, 0.216, 0.242, "Print", 0x533B2C, 0.113, 0.008)
# Large dark boards under the duct on the right.
plaque(O, "menu", 3.987, -0.018, 1.372, 0.616, 1.396, "Print", cedar, 0.224, 0.025)
plaque(O, "chalk", 4.697, -0.023, 1.216, 0.699, 1.66, "Print", cedar, 0.227, 0.017)
for z in (0.381, 1.862):
    for x in (4.179, 4.733):
        rod(O, "Iron", brass, (x, 0.07, z), (x, -0.042, z), 0.012)
a_board(O.at(1.764, -0.221, 0.143, 0.038), 0.527, 0.923)
a_board(O.at(4.569, -0.297, -0.153, 0.037), 0.698, 1.041, "menu")
# Face booths, with enough room to step in from the central aisle.
for i in range(2):
    x = 1.876 if not i else 4.701
    for j in range(16):
        box(
            O, "Oak", 0x713928, x + (-0.268 if not i else 0.26), 0.273 + j * 0.471, 1.398, 0.043, 0.461, 2.163
        )
        if j % 3 == 1:
            f = O.at(x + (-0.22 if not i else 0.219), 0.546 + j * 0.466, pi / 2 if not i else -pi / 2)
            plaque(
                f, "beer" if j % 2 else "list", 0, -0.025, 1.687, 0.306, 0.459, "Print", cedar, 0.066, 0.011
            )
for i in range(3):
    y = 1.46 + 2.009 * i
    for x, rot in [(2.128, pi / 2), (4.355, -pi / 2)]:
        if i == 0 and x < 3:
            continue
        g = O.at(x, y, rot)
        box(g, "Oak", ox, 0, 0, 0.466, 0.468, 0.479, 0.759, 0.014)
        box(g, "Oak", 0x75472B, 0, 0, 0.824, 0.725, 1.078, 0.075, 0.019)
        box(g, "Iron", soot, 0, -0.114, 0.862, 0.552, 0.647, 0.031, 0.014)
        box(g, "Iron", 0x5A4A41, 0, -0.116, 0.878, 0.494, 0.593, 0.011, 0.008)
        for side in (-1, 1):
            box(g, "Oak", ox, side * 0.697, 0, 0.291, 0.443, 1.076, 0.398, 0.019)
            box(g, "Twill", vinyl, side * 0.696, 0, 0.516, 0.446, 1.072, 0.107, 0.03)
            box(g, "Twill", red, side * 0.9, 0.013, 0.758, 0.094, 1.079, 0.557, 0.024)
            box(g, "Oak", ox, side * 0.89, 0.008, 1.041, 0.106, 1.099, 0.043, 0.012)
        table_set(g.at(0, 0.39, 0, 0.864), True)
        box(g, "Iron", iron, 0, 0, 2.439, 0.171, 0.164, 0.091)
        rod(g, "Iron", iron, (0, 0, 2.101), (0, 0, 2.427), 0.009)
        turn(g, "Iron", soot, 0, 0, 2.032, [(0.138, 0), (0.136, 0.039), (0.039, 0.164)], 13)
        rod(g, "Glow", 0xFFBF6C, (0, 0, 2.021), (0, 0, 2.041), 0.069, 10)
        light(g, 0, 0.026, 2.003, 51)
# Staff opening next to a waist-high shelf.
wall(O, 1.589, 3.509, ox, 0.072, 1.152, 7.584, 0.339, "Oak")
box(O, "Oak", cedar, 2.549, 7.756, 1.186, 2.002, 0.394, 0.074, 0.009)
for i in range(4):
    turn(
        O,
        "Lacquer",
        0x624332,
        1.778 + 0.223 * i,
        7.721,
        1.224,
        [(0.052, 0), (0.053, 0.168), (0.021, 0.194), (0.022, 0.267)],
        9,
    )
for y in (1.209, 3.706, 5.882, 8.043):
    light(O, 3.121, y, 2.466, 37)
views = {
    "front": ((2.82, -5.671, 1.64), (2.676, 0.106, 2.891), 58),
    "detail": ((1.18, -2.319, 1.664), (1.951, 0.091, 1.468), 59),
    "interior": ((2.512, 0.878, 1.62), (3.651, 3.71, 0.969), 54),
}
