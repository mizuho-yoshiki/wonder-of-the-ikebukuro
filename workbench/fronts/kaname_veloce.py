"""JRE Ikebukuro 2-chome Bldg. A recessed café on the right and
a separate office entrance on the left. Floor plan past the front
window seating is an estimate based on the views looking back outside.
"""

from math import pi, sin, cos
from architecture import H, W, frame, wall, seal, day, steel, plaque, light, entry, room
from model import (
    O,
    box,
    turn,
    grid,
    add,
    artuv,
    ellipse,
    pane,
    instance,
    shade,
    rod,
    bar,
    ring,
    sign,
    letters,
    path,
    section,
    rng,
)
from fittings import cup_stack
from service_tools import handled_trays, tong_trough, pinpad, receipt, water_station

views = {
    "front": ((16.3, -34.2, 4.18), (4.85, 0.24, 15.48), 58),
    "detail": ((10.4, -4.47, 1.50), (5.59, 1.14, 1.76), 73),
    "case": ((8.21, 0.41, 1.55), (5.4, 6.52, 1.29), 62),
    "inside": ((7.33, 8.156, 1.54), (6.39, 1.36, 1.46), 76),
    "window": ((4.848, -0.504, 1.58), (5.18, 2.204, 1.237), 69),
}
granite, silver, metal = 0x515257, 0xCAC7C2, 0x878480
black, velvet, red = 0x282526, 0x87312A, 0x9C1B32
oak, beech, brass = 0x8D5734, 0xB57947, 0xA97F46
milk, cream, cocoa = 0xF8EFE0, 0xEDD9B7, 0x503224
level = 0.084
top = 3.025
section("V01 | Recessed office windows with rain deflectors")
base = 3.251
wall(O, 0, W, granite, base, H, 0.556, 0.163)
for l, r in [(0, 0.381), (W - 0.39, W)]:
    wall(O, l, r, granite, -0.197, H, 0.0, 0.574, "Wall", 0.008)
    seal(O, l, r, -0.18, H, 0.0, black, 0.468, 0.631)
    wall(O, l - 0.006, r + 0.006, black, -0.15, 0.103, -0.015, 0.608, "Iron")
for idx in [1, 2]:
    f, w = frame(idx)
    wall(f, 0, w, granite, -0.178, H, 0, 0.141)
    seal(f, 0.002, w - 0.005, 0.15, H, 0, 0x3C3C41, 0.53, 1.348)
    wall(f, 0, w, black, -0.145, 0.121, -0.023, 0.155, "Iron")
    if idx == 1:
        for j in range(2):
            wall(f, 0.472 + j * 0.731, 1.194 + j * 0.731, 0x45464A, 0.168, 2.534, -0.045, 0.107, "Iron")
            box(f, "Iron", steel, 1.124 + j * 0.158, -0.076, 1.116, 0.024, 0.081, 0.271)
        plaque(f, "service", 1.575, -0.104, 1.697, 0.521, 0.139)
a, b = 0.362, W - 0.372
wall(O, a, b, silver, 3.233, 4.664, 0.019, 0.555, "Iron")
seal(O, a, b, 3.23, 4.656, 0.018, 0x656266, 2.18, 1.5)
pitch = (H - 1.335 - 4.66) / 8
for i in range(8):
    z = 4.66 + i * pitch
    wall(O, a, b, 0x37383A, z, z + pitch, 0.44, 0.149, "Iron")
    for j in range(4):
        u = a + j * (b - a) / 4
        v = a + (j + 1) * (b - a) / 4
        wall(
            O,
            u + 0.008,
            v - 0.008,
            rng.choice([0xC2C0BC, 0xCDCBCA, 0xC9C8C6]),
            z,
            z + 1.456,
            0.028,
            0.398,
            "Iron",
        )
        pane(O, "Wall", 0x999799, (u + v) / 2, 0.021, z + 0.722, v - u, 0.007)
        # Black reveals and varying blind drops have physical depth behind the glazing.
        drop = rng.choice([0.088, 0.238, 0.55, 0.987])
        wall(O, u + 0.059, v - 0.061, 0x5B636B, z + 1.54, z + pitch - 0.383, 0.407, 0.055)
        for k in range(1 + round(9 * drop)):
            wall(
                O,
                u + 0.062,
                v - 0.065,
                0x929699,
                z + pitch - 0.441 - 0.101 * k,
                z + pitch - 0.356 - 0.101 * k,
                0.296,
                0.046,
                "Iron",
            )
        pane(O, "Glass", 0x92ADB3, (u + v) / 2, 0.204, z + 2.207, v - u - 0.047, 1.474)
        for side in [u + 0.023, v - 0.023]:
            box(O, "Iron", 0x4E5256, side, 0.187, z + 2.143, 0.036, 0.149, 1.387)
        if i in (1, 2, 4, 7) and j != i % 4:
            box(O, "Glow", 0xE6EFE9, (u + v) / 2, 0.349, z + 2.706, 1.544, 0.091, 0.053)
    wall(O, a, b, 0x515457, z + 1.449, z + 1.497, 0.019, 0.343, "Iron")
    for j in range(5):
        wall(
            O,
            a,
            b,
            0x4A4949,
            z + pitch - 0.537 + j * 0.109,
            z + pitch - 0.50 + j * 0.109,
            0.077,
            0.234,
            "Iron",
        )
wall(O, a, b, 0x8E8C8A, H - 1.335, H, 0.003, 0.573, "Iron")
seal(O, a, b, H - 1.327, H, 0.003, 0x4D4F53, 1.04, 0.651)
wall(O, 0, W, steel, H - 0.073, H, -0.034, 0.643, "Iron")

section("V02 | Two lobbies under one soffit")
# All signs and equipment below head height stand *inside* the surveyed lip.
room(O, 0.375, 2.524, 6.82, top, level, 0.472, 0x94928C, 0x49494B, 0x54504D, start=0.003)
room(O, 2.536, 9.424, 15.46, top, level, 0.54, 0xAD9B87, 0xE4CB9E, 0x955C38, start=0.007)
wall(O, 0, W, black, -0.21, level, 0.0, 0.06, "Iron")
wall(O, 0.363, W - 0.379, granite, top - 0.012, base + 0.04, 0.013, 0.935, "Iron")
wall(O, 2.443, 2.683, granite, 0.021, 3.26, 0.001, 1.51)
for j in range(4):
    box(O, "Iron", metal, 2.553, 0.043, 0.151 + 0.761 * j, 0.229, 0.087, 0.01)
entry(O, 0.503, 2.371, 0.884, top, 0x999895, True, film=True)
for x in [0.507, 2.39]:
    box(O, "Iron", metal, x, 0.531, 1.54, 0.08, 0.883, 2.92, 0.004)
    light(O, x + 0.16 if x < 1 else x - 0.16, 0.734, 2.711, 17, day, 0.048)
for x in [1.025, 1.882]:
    wall(O, x - 0.426, x + 0.426, 0x7B817E, 0.117, 2.211, 6.656, 0.104, "Iron")
plaque(O, "elevator", 1.424, 6.616, 2.4, 1.361, 0.166, "Lit")
light(O, 1.407, 3.674, top, 42, day)
box(O, "Iron", silver, 1.325, 0.23, 2.873, 2.588, 1.419, 0.292, 0.012)
plaque(O, "jre", 1.287, -0.495, 2.874, 2.387, 0.198, "Print", 0xC7C4C1, 0.046, 0.008)
# The street lettering is individual raised metal with painted cream fronts.
for y, r, c in [(-0.037, 0.073, 0x611526), (-0.088, 0.03, 0xFFF5DC)]:
    letters(O, "CAFFE VELOCE", 5.383, y, 3.943, 4.07, 0.506, c, r, "Iron" if y > -0.04 else "Letter")
    bar(O, "Iron", c, (4.697, y, 4.31), (4.78, y, 4.25), 0.046, 0.037)
wall(O, 0.086, 0.384, red, 3.335, 6.397, -0.164, 0.192, "Iron")
for i, k in enumerate("VELOCE"):
    letters(O, k, 0.231, -0.189, 5.817 - i * 0.347, 0.186, 0.24, cream, 0.019, "Iron")
for x in [W - 0.196]:
    box(O, "Iron", black, x, -0.314, 4.223, 0.123, 0.719, 0.082)
    box(O, "Iron", black, x, -0.235, 3.638, 0.12, 0.555, 0.057)
    g = O.at(x, -0.682, pi / 2)
    rod(g, "Iron", black, (0, -0.091, 3.943), (0, 0.091, 3.943), 0.414, 32)
    for angle in [0, pi]:
        p = g.at(0, 0, angle)
        # Circular artwork is kept within the rolled rim.
        xy = [(cos(i * pi / 16), sin(i * pi / 16)) for i in range(32)]
        add(
            "Lit",
            0xFFFFFF,
            [p(0.391 * u, -0.103, 3.943 + 0.391 * v) for u, v in xy],
            [tuple(range(len(xy)))],
            uv=[artuv("medallion", 0.5 + 0.5 * u, 0.5 + 0.5 * v) for u, v in xy],
        )
# Only the café uses a burgundy retractable awning. Thin rods carry the valance.
box(O, "Iron", black, 7.627, 0.899, 3.122, 3.588, 0.182, 0.191)
box(O, "Twill", red, 7.581, 0.123, 3.061, 3.571, 1.635, 0.043, 0, 0.093)
wall(O, 5.797, 9.373, red, 2.801, 3.001, -0.689, 0.041, "Twill")
sign(O, "awning", 7.59, -0.693, 2.901, 1.617, 0.185, "Lit")
for x in [5.885, 7.502, 9.319]:
    bar(O, "Iron", black, (x, -0.641, 2.957), (x, 0.953, 3.067), 0.029, 0.043)
for x in [6.078, 6.83, 7.58, 8.291, 9.112]:
    light(O, x, 0.033, 2.858, 14, day, 0.057)
    rod(O, "Iron", black, (x, 0.033, 2.846), (x, 0.033, 3.035), 0.081, 12)
# The left window is a seated counter. The right bay is the public entrance.
wall(O, 2.618, 3.367, red, 0.091, top, 0.921, 0.209, "Lacquer")
wall(O, 5.711, 6.274, granite, 0.091, top, 0.893, 0.24)
wall(O, 9.082, 9.332, red, 0.095, top, 0.895, 0.203, "Iron")
seal(O, 5.719, 6.269, 0.099, top, 0.893, 0x292726, 0.68, 0.652)
for x in [3.386, 4.54, 5.706]:
    box(O, "Iron", black, x, 0.995, 1.535, 0.062, 0.151, 2.857, 0.004)
for i in range(2):
    x = 3.966 + i * 1.15
    pane(O, "Glass", 0xAEC9C7, x, 1.025, 1.704, 1.115, 2.411)
    for z in (0.613, 2.833):
        box(O, "Iron", black, x, 0.974, z, 1.114, 0.121, 0.055)
    for z in (0.662, 2.671):
        box(O, "Iron", brass, x, 0.926, z, 0.968, 0.016, 0.013)
    for u in (x - 0.487, x + 0.487):
        box(O, "Iron", brass, u, 0.926, 1.661, 0.015, 0.016, 2.021)
wall(O, 3.373, 5.722, 0x434042, 0.018, 0.591, 0.941, 0.219, "Iron")
for i in range(8):
    box(O, "Iron", metal, 4.546, 0.927, 0.173 + i * 0.05, 2.25, 0.05, 0.018)
entry(O, 6.312, 9.057, 1.014, top, 0x574B3E, True, film=True)
sign(O, "door", 8.807, 0.952, 1.578, 0.343, 0.067)
plaque(O, "exitbag", 5.983, 0.853, 1.382, 0.394, 0.127, "Print", black, 0.041)
for j in [0, 1]:
    plaque(
        O, "menu" + str(j), 2.826 + 0.331 * j, 0.873, 1.507, 0.318, 0.701, "Print", 0x9B8061, 0.036, 0.008
    )
    x = 2.793 + 0.414 * j
    rod(O, "Iron", black, (x, 0.917, 1.984), (x, 0.77, 2.051), 0.015)
    rod(O, "Iron", black, (x, 0.78, 2.077), (x, 0.817, 1.999), 0.041, 10)
box(O, "Twill", 0x8F2526, 7.729, 0.502, 0.091, 1.759, 0.814, 0.012, 0.004)

section("V03 | Separate curbside menu frames, cordon and lit menu")
for x, sz, angle in [(2.943, 0.57, 0.101), (5.533, 0.516, -0.177), (8.861, 0.566, 0.064)]:
    p = O.at(x, 0.43, angle, level)
    if x < 5 or x > 7:
        box(p, "Iron", black, 0, 0, 0.095, sz, 0.355, 0.087, 0.007)
        for u in [-0.207, 0.207]:
            for v in [-0.145, 0.145]:
                rod(p, "Iron", black, (u - 0.02, v, 0.037), (u + 0.02, v, 0.037), 0.031, 8)
        box(p, "Iron", black, 0, 0.0, 0.623, sz, 0.205, 1.04, 0.021)
        plaque(
            p,
            "menu" + ("1" if x < 5 else "0"),
            0,
            -0.124,
            0.712,
            sz - 0.042,
            0.761,
            "Lit",
            black,
            0.026,
            0.008,
        )
        sign(p, "awning", 0, -0.109, 0.226, sz - 0.054, 0.077, "Print")
        path(
            p,
            "Iron",
            black,
            [
                (sz / 2, 0.06, 0.28),
                (sz / 2 + 0.055, 0.095, 0.041),
                (0.195, 0.209, 0.011),
                (0.138, 0.418, 0.01),
            ],
            0.007,
        )
    else:
        for u in [-0.245, 0.245]:
            for v in [-0.17, 0.17]:
                bar(p, "Iron", black, (u, v, 0), (u, 0.034, 0.943), 0.022, 0.026)
            bar(p, "Iron", black, (u, -0.14, 0.201), (u, 0.132, 0.201), 0.014)
        box(p, "Iron", black, 0, -0.026, 0.609, 0.519, 0.043, 0.693, 0, 0.201)
        sign(p, "menu2", 0, -0.054, 0.612, 0.481, 0.645, "Print", 0.201)
for x in [3.478, 5.048]:
    turn(
        O,
        "Iron",
        steel,
        x,
        0.364,
        level,
        [(0.147, 0), (0.147, 0.045), (0.023, 0.058), (0.018, 0.764), (0.027, 0.798)],
        14,
    )
path(
    O,
    "Iron",
    0x959899,
    [(3.478 + i * 0.098, 0.364, 0.846 - 0.201 * sin(pi * i / 16)) for i in range(17)],
    0.007,
)

section("V04 | Walnut counter and shaped chair backs")


def chair():
    # Bent plywood backrest, upholstered green seat. Locally faces -Y.
    for x in [-0.183, 0.183]:
        for y in [-0.171, 0.171]:
            bar(O, "Oak", oak, (x, y, 0.005), (x * 0.927, y * 0.952, 0.417), 0.034, 0.035)
        bar(O, "Oak", oak, (x * 0.927, 0.163, 0.387), (x * 1.13, 0.221, 0.813), 0.037, 0.034)
    box(O, "Oak", oak, 0, 0.0, 0.419, 0.433, 0.394, 0.052, 0.013)
    box(O, "Lacquer", 0x394C35, 0.0, 0.0, 0.464, 0.424, 0.389, 0.059, 0.021)
    for i in range(5):
        k = (i - 2) * 0.183
        p = O.at(0.469 * sin(k), 0.214 + 0.46 * (cos(k) - 1), -k)
        box(p, "Oak", beech, 0, 0, 0.745, 0.088, 0.035, 0.151, 0.007, -0.116)


def seat(x, y, a):
    instance("V Chairs", O.at(x, y, a, level), chair)
    shade(O, x, y, level + 0.004, 0.66, 0.639)


def tulip():
    turn(O, "Iron", 0xE4D6B6, 0, 0, 0, [(0.081, 0), (0.081, 0.014), (0.069, 0.025), (0.022, 0.036)], 14)
    path(
        O,
        "Iron",
        brass,
        [
            (0, 0, 0.038),
            (0, 0.013, 0.184),
            (0, 0.058, 0.281),
            (0, 0.049, 0.324),
            (0, 0.015, 0.338),
            (0, -0.028, 0.322),
            (0, -0.071, 0.294),
        ],
        0.009,
    )

    # Fluted glass skirt with a rolled scalloped edge, tilted towards the guest.
    def flute(u, v):
        a = u * 2 * pi
        r = 0.035 + 0.039 * v * v + 0.005 * cos(a * 7) * v
        h = -0.093 * v + 0.007 * sin(a * 7) * v**3
        x, y = r * sin(a), r * cos(a)
        return (x, -0.068 + y * 0.883 + h * 0.469, 0.276 + h * 0.883 - y * 0.469)

    grid("Glow", 0xFFDA91, 28, 5, flute, smooth=True)
    rod(O, "Iron", brass, (0, -0.067, 0.306), (0, -0.086, 0.272), 0.032, 14)
    ellipse(O, "Glow", 0xFFEEDB, 0, -0.092, 0.209, 0.033, 0.034, 0.031)


def table(x, y, w=0.658, d=0.573):
    h = level + 0.737
    turn(O, "Iron", black, x, y, level, [(0.204, 0), (0.187, 0.035), (0.035, 0.047), (0.032, 0.694)], 12)
    box(O, "Oak", beech, x, y, h - 0.024, w, d, 0.048, 0.012)
    shade(O, x, y, level + 0.004, 0.659, 0.493)


box(O, "Oak", beech, 4.546, 1.486, 0.858, 2.283, 0.704, 0.071, 0.016)
for u in [3.507, 4.472, 5.544]:
    box(O, "Oak", oak, u, 1.464, 0.453, 0.052, 0.498, 0.744, 0.009)
for j in range(3):
    x = 3.823 + j * 0.707
    seat(x, 2.047 + 0.067 * (j % 2), rng.uniform(-0.095, 0.094))
    y = 1.524
    rod(O, "Iron", cocoa, (x, y, 2.624), (x, y, 3.03), 0.009)
    turn(
        O, "Lacquer", 0xD58C42, x, y, 2.30, [(0.105, 0), (0.122, 0.156), (0.06, 0.314), (0.023, 0.332)], 16
    )
    turn(O, "Glow", 0xFFE3A3, x, y, 2.292, [(0.098, 0), (0.101, 0.022)], 16)
    light(O, x, y, 2.272, 8, r=0.063)
# Right side, individual seats along the frosted partition and the wall banquette.
for i in range(6):
    y = 3.62 + i * 1.227
    seat(8.069 + rng.uniform(-0.06, 0.06), y, pi / 2 + rng.uniform(-0.098, 0.098))
    table(8.566, y, 0.497, 0.634)
    box(O, "Oak", oak, 9.063, y, 0.355, 0.532, 1.217, 0.545)
    box(O, "Lacquer", 0x7A271F, 9.012, y, 0.578, 0.597, 1.191, 0.109, 0.034)
    box(O, "Twill", 0x9E3932, 9.244, y, 1.03, 0.133, 1.204, 0.864, 0.012)
    if i % 2 == 0:
        instance("V Reading lamp", O.at(8.693, y - 0.182, -pi / 2, level + 0.737), tulip)
for i in range(3):
    x = 8.51
    y = 4.46 + i * 2.119
    plaque(
        O.at(9.304, y, -pi / 2), "menu" + str(i), 0, -0.016, 1.982, 0.594, 0.818, "Print", 0x83593D, 0.023
    )
# Broad gangway in front of the case, then an unobstructed route to the rear seats.
wall(O.at(7.647, 0, pi / 2), 5.121, 9.663, oak, 0.084, 1.241, 0, 0.147, "Oak")
pane(O.at(7.628, 0, pi / 2), "Glass", 0xB6CAD0, 7.41, 0.004, 2.115, 4.59, 1.735)
for h in [1.317, 1.351, 1.384, 1.426, 1.483]:
    box(O, "Wall", 0xD2CCB0, 7.612, 7.406, h, 0.009, 4.52, 0.021)
for x in [3.627, 5.873, 8.216]:
    for j in range(2):
        y = 11.821 + j * 2.193
        table(x, y, 0.711, 0.652)
        for s in [-1, 1]:
            seat(x + 0.028 * s, y - 0.582 * s, pi if s == 1 else 0.0)
        if j == 1 and x > 4:
            instance("V Reading lamp", O.at(x - 0.212, y + 0.025, pi / 2, level + 0.737), tulip)

section("V05 | Side-on chilled pastry counter and service station")
# Local x follows the queue towards the back. Positive y is the staff side.
f = O.at(5.926, 3.861, pi / 2)
wall(f, 0, 5.26, cocoa, level, 0.959, 0, 0.772, "Oak")
for i in range(10):
    box(f, "Oak", oak, (i + 0.5) * 0.524, -0.011, 0.538, 0.51, 0.026, 0.804, 0.004)
box(f, "Lacquer", cream, 2.629, 0.383, 0.952, 5.26, 0.829, 0.064, 0.009)
box(f, "Lacquer", black, 1.214, 0.36, 1.068, 2.406, 0.745, 0.168, 0.008)
for j in range(2):
    for k in range(2):
        x = 0.653 + 1.156 * k
        z = 1.166 + j * 0.224
        box(f, "Iron", steel, x, 0.276, z, 1.127, 0.483, 0.043, 0.007)
        box(f, "Glow", 0xFFDDAD, x, 0.075, z + 0.035, 1.049, 0.054, 0.024)
        box(f, "Oak", beech, x, 0.265, z + 0.036, 1.084, 0.425, 0.023, 0.006)
        for i in range(6):
            if i == 3 and k == j:
                continue
            p = f.at(
                x - 0.439 + 0.174 * i,
                0.205 + rng.uniform(-0.037, 0.051),
                rng.uniform(-0.092, 0.098),
                z + 0.051,
            )
            ellipse(
                p, "Object", rng.choice([0xC77D3E, 0xD79443, 0xDFAB6B]), 0, 0, 0.053, 0.078, 0.113, 0.052
            )
            if not j:
                for y in [-0.041, 0, 0.041]:
                    bar(p, "Object", cream, (-0.067, y, 0.083), (0.067, y - 0.029, 0.084), 0.008, 0.013)
            else:
                ellipse(p, "Object", 0x8A5B3B, 0.007, 0.02, 0.085, 0.058, 0.064, 0.027)
        sign(f, "tag", x, 0.019, z + 0.005, 0.183, 0.067, "Tag")
for x in [0.018, 1.224, 2.404]:
    for y in [0.051, 0.553]:
        bar(f, "Iron", silver, (x, y, 1.062), (x, y + 0.12, 1.618), 0.026, 0.028)
pane(f, "Case", 0xBECFD5, 1.214, 0.112, 1.373, 2.364, 0.508, 0.212)
pane(f.at(0.006, 0.385, -pi / 2), "Case", 0xBED6D2, 0.0, 0, 1.371, 0.537, 0.484)
box(f, "Iron", metal, 1.212, 0.417, 1.612, 2.434, 0.559, 0.041, 0.006)
box(f, "Glow", day, 1.217, 0.18, 1.579, 2.228, 0.052, 0.023)
# Small moulded ice-cream display on top of the shelf, as in the interior photo.
x, y = 0.297, 0.409
turn(f, "Iron", steel, x, y, 1.634, [(0.084, 0), (0.082, 0.012), (0.013, 0.016), (0.012, 0.155)], 12)
turn(f, "Object", 0xCA8235, x, y, 1.703, [(0.017, 0), (0.102, 0.206), (0.118, 0.219), (0.118, 0.235)], 16)
for j in range(4):
    r = 0.104 - j * 0.014
    turn(
        f,
        "Object",
        milk,
        x,
        y,
        1.935 + j * 0.041,
        [(0.6 * r, 0), (r, 0.023), (0.95 * r, 0.043), (0.53 * r, 0.059)],
        14,
    )
turn(f, "Object", milk, x, y, 2.103, [(0.049, 0.0), (0.03, 0.05), (0.005, 0.091)], 12)
handled_trays(f, 2.739, 0.261, 0.984, 6)
tong_trough(f, 3.113, 0.318, 0.984, 3)
receipt(f, 3.749, 0.416, 0.984)
pinpad(f, 3.569, 0.153, 0.984)
box(f, "Iron", black, 3.463, 0.529, 1.157, 0.046, 0.081, 0.353)
box(f, "Iron", black, 3.463, 0.528, 1.303, 0.395, 0.052, 0.237, 0.014, 0.153)
plaque(f, "order", 3.462, 0.471, 1.32, 0.322, 0.065)
water_station(f, 4.751, 0.296, 0.983, silver)
for j in range(3):
    cup_stack(f, 4.023 + j * 0.136, 0.298, 0.984, 6 + j, milk)
# Rear row of equipment with 1.42 m of staff circulation.
wall(f, 0.024, 5.97, cocoa, level, 0.993, 2.568, 0.732, "Oak")
box(f, "Iron", steel, 2.977, 2.924, 1.0, 5.973, 0.739, 0.04)
wall(f, 0.011, 5.961, 0xA36C3A, 1.84, top, 2.877, 0.385, "Oak")
plaque(f, "counter", 2.254, 2.736, 2.267, 3.113, 1.017, "Lit", 0x976337, 0.143, 0.031)
for x in [1.066, 1.97, 3.351]:
    box(f, "Iron", metal, x, 2.897, 1.112, 0.67, 0.583, 0.126, 0.014)
    box(f, "Lacquer", black, x, 3.113, 1.396, 0.66, 0.168, 0.505, 0.007)
    box(f, "Iron", silver, x, 2.891, 1.624, 0.685, 0.53, 0.182, 0.012)
    box(f, "Lacquer", black, x, 2.619, 1.62, 0.612, 0.044, 0.101)
    for s in [-1, 1]:
        turn(f, "Iron", steel, x + 0.116 * s, 2.811, 1.432, [(0.032, 0), (0.043, 0.099)], 11)
        turn(f, "Lacquer", milk, x + 0.116 * s, 2.797, 1.18, [(0.041, 0), (0.052, 0.118)], 13)
        for j in range(3):
            box(
                f,
                "Object",
                0xAF3F3F if j == 0 else 0xB3D599,
                x + 0.181 * s + j * 0.041,
                2.591,
                1.638,
                0.023,
                0.014,
                0.024,
            )
for j in range(5):
    cup_stack(f, 4.155 + j * 0.201, 2.813, 1.021, 4 + (j % 3), milk)
# No public merchandise blocks the elevator or office path.
for x in [3.231, 5.922, 7.034, 8.817]:
    for y in [2.438, 4.398, 6.826, 9.028, 11.244, 13.77]:
        light(O, x, y, top, 27 if x > 5 else 18, r=0.069)
for y in [2.29, 6.4, 10.81, 13.8]:
    box(O, "Iron", silver, 4.252, y, top - 0.025, 0.573, 0.553, 0.053, 0.003)
    for i in range(6):
        box(O, "Wall", 0x605857, 4.252, y - 0.14 + i * 0.057, top - 0.056, 0.378, 0.024, 0.017)
# Curved dropped track, continuing the line of the till.
for i in range(15):
    u = i / 14
    p = O.at(5.56 - 0.801 * sin(pi * u * 0.965), 3.823 + u * 5.51, 0.41 * cos(pi * u))
    box(p, "Oak", 0xA56F44, 0, 0.0, 2.944, 0.265, 0.463, 0.158)
    if i % 2 == 0:
        light(p, 0.0, 0.0, 2.861, 18, day, r=0.049)
plaque(O, "exit", 6.891, 15.315, 2.537, 0.69, 0.261, "Lit")
