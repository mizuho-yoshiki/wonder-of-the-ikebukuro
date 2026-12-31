"""Yakiton Daio at 1-18-10. Two thin party walls leave a 2.74 m frontage.
A recessed counter is served from the left. Keep a separate way past the stools."""

from math import pi
from model import O, box, pane, bar, rod, ring, path, turn, sign, section
from architecture import (
    W,
    H,
    steel,
    alu,
    wall,
    plinth,
    seal,
    room,
    light,
    framed,
    window,
    plaque,
    drainage,
    vent,
    day,
)
from alley_parts import (
    hours,
    exhaust,
    table_set,
    a_board,
    lantern,
    spotlight,
    soot,
    iron,
    brass,
    cedar,
    cream,
)

skin = 0x9C897D
trim = 0x504336
warm = 0xFFDEA6
section("01 • Clad window bays and stainless flue")
wall(O, 0.013, W - 0.013, skin, 2.504, H, 0.133, 0.235)
for j in range(3):
    z = 3.518 + 2.734 * j
    for x in (0.764, 1.965):
        framed(O, x, 0.056, z + 1.264, 1.138, 1.555, 0x5B544C if j % 2 else 0x514F49, trim, 0.056, "Lacquer")
        box(O, "Iron", alu, x, 0.013, z + 1.419, 1.105, 0.074, 0.046)
    box(O, "Iron", trim, W * 0.5, 0.012, z + 0.473, W - 0.021, 0.283, 0.098)
    wall(O, 0.033, W - 0.033, 0xAF9B8D, z + 2.079, min(H, z + 3.123), 0.059, 0.143)
    seal(O, 0.033, W - 0.033, z + 2.085, min(z + 3.093, H - 0.059), 0.059, skin, 0.217, 0.458)
    bar(O, "Iron", alu, (0.151, -0.246, z + 0.994), (2.57, -0.246, z + 0.994), 0.043)
    for i in range(17):
        x = 0.175 + i * 0.148
        bar(O, "Iron", steel, (x, -0.239, z + 0.504), (x, -0.239, z + 0.985), 0.019)
        if i % 8 == 0:
            bar(O, "Iron", steel, (x, -0.232, z + 0.506), (x, 0.116, z + 0.506), 0.041)
    box(O, "Iron", steel, 1.341, -0.249, z + 0.519, 2.491, 0.043, 0.036)
wall(O, 0.012, W - 0.013, trim, H - 0.113, H, -0.029, 0.374, "Iron")
drainage(O, W - 0.113, -0.111, H - 0.318, 0.046)
exhaust(O, 0.185, -0.189, 4.384, H - 0.137, 0.139, 16)
path(
    O,
    "Iron",
    alu,
    [
        (0.191, -0.189, 4.393),
        (0.208, -0.189, 4.234),
        (0.603, -0.189, 3.714),
        (0.631, -0.189, 3.394),
        (0.631, 0.503, 3.226),
    ],
    0.132,
    16,
)
for h in (4.574, 7.63, 10.907):
    box(O, "Iron", iron, 0.177, 0.011, h, 0.163, 0.441, 0.074)
    ring(O, "Iron", alu, 0.185, -0.189, h, 0.144, 0.013, 16)
box(O, "Iron", alu, 1.427, -0.192, 4.204, 0.402, 0.526, 0.693, 0.021)
vent(O, 1.421, -0.464, 4.376, 0.356, 0.202, 4)
section("02 • Shallow sign, shutter tracks, five strung paper lanterns")
for x in (0.094, W - 0.091):
    wall(O, x - 0.075, x + 0.071, trim, -0.157, 2.986, 0.013, 0.528, "Oak")
    plinth(O, x - 0.074, x + 0.072, iron, 0.005)
wall(O, 0.113, W - 0.104, trim, 2.282, 2.947, 0.019, 0.219, "Oak")
plaque(O, "banner", 1.364, -0.448, 3.193, 2.648, 1.236, "Lit", iron, 0.465, 0.033)
for x in (0.199, 1.436, 2.547):
    bar(O, "Iron", steel, (x, 0.019, 2.281), (x, -0.378, 2.484), 0.053)
    bar(O, "Iron", iron, (x, 0.135, 2.534), (x, -0.642, 2.539), 0.071)
box(O, "Iron", trim, 1.35, -0.314, 2.487, 2.637, 0.748, 0.089)
for x in (0.098, 2.636):
    rod(O, "Iron", iron, (x, -0.374, 2.489), (x, -0.41, 2.597), 0.022)
rod(O, "Iron", iron, (0.047, -0.398, 2.412), (2.662, -0.398, 2.412), 0.021)
box(O, "Glow", day, 1.339, -0.201, 2.409, 2.505, 0.074, 0.029)
# Keep the low point of the lanterns above the entrance.
for i in range(5):
    x = 0.255 + 0.548 * i
    lantern(O, x, -0.398, 2.201 - (0.021 * (i % 3) if i != 3 else 0), 0.123, 0.326, 2.419, "shop", 0xFFA630)
    g = O.at(x + 0.114, -0.578, 0.027 * (i - 2))
    plaque(g, "stripe", 0, -0.013, 2.398, 0.286, 0.097, "Print", cream, 0.009, 0.004)
    for dx in (-0.088, 0.088):
        bar(g, "Iron", steel, (dx, 0.011, 2.551), (dx, 0.011, 2.418), 0.009)
for i in range(3):
    box(O, "Iron", brass, 1.379, 0.083 + i * 0.041, 0.101, 2.593, 0.018, 0.018)
# All glass on one side of the opening, as in the shop photo.
window(O, 0.138, 1.532, 3, 0.157, 0.129, 2.317, trim, 0.318)
box(O, "Iron", steel, 1.614, 0.169, 1.218, 0.051, 0.103, 2.174)
box(O, "Glass", 0xC0CBC2, 1.331, 0.211, 1.203, 0.554, 0.012, 2.103)
for x in (0.102, 1.518, 2.484):
    box(O, "Oak", trim, x, 0.158, 1.228, 0.083, 0.163, 2.231)
wall(O, 2.438, 2.629, 0x392B20, 0.073, 2.297, 0.028, 0.237, "Oak")
plaque(O, "leaf", 2.51, -0.046, 1.396, 0.123, 0.581, "Lit", soot, 0.059, 0.008)
for i, (x, z, label) in enumerate(
    [(0.339, 1.14, "list"), (0.693, 1.064, "list"), (0.549, 1.667, "beer"), (1.138, 1.351, "menu")]
):
    sign(O, label, x, 0.098, z, 0.279, 0.384)
hours(O, 1.358, 0.116, 1.713, 0.185, 0.384)
for x in (1.339, 1.528):
    rod(O, "Iron", alu, (x, 0.096, 0.951), (x, -0.019, 0.951), 0.013)
rod(O, "Iron", alu, (1.339, -0.019, 0.951), (1.524, -0.019, 0.951), 0.016)
# Low timber ramp. Edge and tread share their slope.
for j in range(6):
    z = 0.026 + j * 0.012
    box(O, "Oak", 0x6D4C38, 1.385, -0.429 + 0.091 * j, z, 2.621, 0.088, 0.039, 0.002, 0.129)
    for x in (0.147, 1.49, 2.631):
        rod(
            O, "Iron", steel, (x, -0.428 + 0.091 * j, z + 0.019), (x, -0.428 + 0.091 * j, z + 0.024), 0.006, 6
        )
for x in (0.097, 0.913, 1.701, 2.658):
    bar(O, "Oak", 0x593A2C, (x, -0.475, 0.005), (x, 0.066, 0.063), 0.034)
box(O, "Twill", 0xA8291E, 2.001, -0.121, 0.093, 0.676, 0.316, 0.022, 0.003, 0.128)
a_board(O.at(0.803, -0.231, 0.014, 0.061), 1.278, 1.058, "pavement", soot)
# Frame of the illuminated menu and low weighted trolley on the right.
box(O, "Iron", alu, 2.485, -0.209, 0.103, 0.399, 0.396, 0.054, 0.016)
for dx in (-0.151, 0.151):
    for dy in (-0.15, 0.15):
        rod(O, "Iron", iron, (2.47 + dx, -0.209 + dy, 0.054), (2.512 + dx, -0.209 + dy, 0.054), 0.047, 9)
box(O, "Iron", 0xE7D7BD, 2.494, -0.197, 0.81, 0.333, 0.194, 1.362, 0.023)
sign(O, "lightbox", 2.494, -0.301, 0.82, 0.295, 1.314, "Lit")
section("03 • Prep line, drink rail and staff space")
room(
    O,
    0.051,
    W - 0.057,
    8.638,
    2.554,
    0.096,
    0.0,
    0x725246,
    0xAD9381,
    0x83694E,
    0x4C3930,
    rake=0.061,
    left_rake=0.05,
)
for i in range(16):
    y = 0.416 + i * 0.496
    box(
        O, "Oak", 0x745139 if i % 5 else 0x6D5040, 1.366 + 0.055 * y, y, 0.097, 2.359 + 0.01 * y, 0.487, 0.011
    )
for i, k in enumerate(("menu", "list", "beer", "chalk", "menu", "list", "menu", "beer")):
    y = 1.491 + 0.825 * i
    f = O.at(2.521 + 0.061 * y, y, -pi * 0.5 + 0.061)
    plaque(f, k, 0, -0.037, 1.649, 0.509, 0.723, "Print", iron, 0.062, 0.011)
# The chair backs stay within the line of the bar, leaving the wall aisle clear.
g = O.at(0.151, 0.684, -0.055, 0.102)
wall(g, 0.873, 1.194, cedar, 0.006, 0.928, 0.631, 4.102, "Oak")
box(g, "Oak", 0xAC6C3E, 1.031, 2.686, 0.968, 0.535, 4.283, 0.082, 0.011)
box(g, "Iron", brass, 1.303, 2.679, 0.987, 0.017, 4.247, 0.028)
bar(g, "Iron", alu, (1.372, 0.666, 0.232), (1.372, 4.691, 0.232), 0.032)
for y in (0.803, 2.771, 4.562):
    bar(g, "Iron", steel, (1.17, y, 0.232), (1.393, y, 0.232), 0.039)
for j in range(6):
    y = 0.937 + j * 0.681
    x = 1.537 + 0.026 * (j % 2)
    f = g.at(x, y, -pi / 2 - 0.026 * j)
    turn(f, "Iron", iron, 0, 0, 0, [(0.158, 0), (0.163, 0.028), (0.038, 0.074), (0.035, 0.596)], 13)
    turn(f, "Twill", 0x7E3426, 0, 0, 0.595, [(0.162, 0), (0.19, 0.032), (0.181, 0.082)], 15)
    for dx in (-0.159, 0.159):
        rod(f, "Iron", steel, (dx, 0.104, 0.639), (dx, 0.167, 0.904), 0.013)
    box(f, "Oak", cedar, 0, 0.16, 0.904, 0.341, 0.044, 0.079, 0.012, -0.122)
    if j % 3 == 0:
        table_set(g.at(0.985, y + 0.294, pi * 0.5, 1.009), True)
    # Hanging shelf only. Do not squeeze the prep side between two benches.
    box(g, "Oak", 0x5A4130, 0.138, y, 2.019, 0.194, 0.612, 0.032)
    for k in range(3):
        turn(
            g,
            "Lacquer",
            0x673F28 if k % 2 else 0x49513B,
            0.144,
            y - 0.182 + 0.183 * k,
            2.035,
            [(0.038, 0), (0.04, 0.142), (0.018, 0.184), (0.019, 0.246)],
            9,
        )
        turn(g, "Iron", brass, 0.144, y - 0.182 + 0.183 * k, 2.276, [(0.019, 0), (0.019, 0.019)], 9)
    light(g, 1.291, y, 2.428, 32)
# Relocate the working bench to the widened back of the room, alongside
# the end of the bar rather than pinching the long working aisle.
for i in range(3):
    y = 5.864 + i * 0.554
    box(O, "Oak", 0x5A4130, 0.749, y, 0.484, 0.521, 0.534, 0.762)
    box(O, "Iron", steel, 0.746, y, 0.891, 0.53, 0.548, 0.055)
    if i == 0:
        for k in range(3):
            turn(O, "Iron", alu, 0.794, y - 0.16 + 0.16 * k, 0.919, [(0.066, 0), (0.073, 0.119)], 10)
    else:
        turn(O, "Iron", soot, 0.761, y, 0.919, [(0.189, 0), (0.182, 0.038)], 12)
        turn(O, "Iron", steel, 0.752, y, 0.958, [(0.133, 0), (0.149, 0.155)], 11)
# Rear service rack seen in the narrow gap past the stools.
wall(O, 0.506, 1.575, 0x6D4532, 0.102, 1.075, 7.334, 0.609, "Oak")
for z in (1.097, 1.604, 1.955):
    box(O, "Oak", 0x9B7042, 1.037, 7.628, z, 1.201, 0.605, 0.044)
    for j in range(6):
        for k in range(3):
            turn(
                O,
                "Wall",
                cream,
                0.587 + 0.18 * j,
                7.419,
                z + 0.022 + k * 0.032,
                [(0.041, 0), (0.076, 0.049), (0.076, 0.066)],
                9,
            )
for x, y in ((0.855, 0.793), (2.118, 0.936), (1.304, 6.016), (2.203, 7.972)):
    light(O, x, y, 2.529, 43)
views = {
    "front": ((1.37, -4.757, 1.6), (1.398, 0.168, 2.192), 57),
    "detail": ((0.512, -2.223, 1.611), (1.448, 0.029, 1.736), 57),
    "interior": ((2.09, 0.621, 1.588), (1.361, 4.628, 1.074), 56),
}
