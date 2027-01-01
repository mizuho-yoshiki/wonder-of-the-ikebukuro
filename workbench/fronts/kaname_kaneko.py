"""金子園 on Kaname-dori. Long strip windows above a small open tea shop.

The shop and the shared lift lobby close separately. The rolling shutter
runs in front of the first display, inside the awning and round post.
"""

from math import sin, cos, pi, tau
from architecture import H, W, day, light, lift, plaque, seal, shutter, staff, wall, window, blade
from model import (
    O,
    add,
    bar,
    box,
    grid,
    letters,
    pane,
    path,
    ring,
    rod,
    section,
    set_finish,
    shade,
    sign,
    source,
    turn,
)
from kaname_north import BLACK, CHROME, MILK, bowl, metal_stand, typeface
from service_tools import receipt, pinpad

views = {
    "front": ((-6.269, -23.671, 3.532), (4.147, 1.017, 13.547), 62),
    "detail": ((1.426, -6.121, 1.723), (4.027, 0, 2.081), 44),
    "approach": ((10.341, -4.217, 1.662), (4.476, 0.342, 1.524), 43),
    "stair": ((2.574, -1.978, 1.651), (2.013, 1.767, 1.416), 59),
    "shop": ((5.67, -1.017, 1.623), (5.261, 2.963, 1.375), 57),
    "caddy": ((5.531, 1.269, 1.594), (4.484, 2.987, 1.22), 51),
    "canopy": ((1.112, -2.815, 1.71), (4.162, 0.091, 3.13), 53),
    "shelf": ((5.067, 2.179, 1.525), (7.263, 3.569, 1.192), 47),
}
typeface("kaneko")
set_finish("Lacquer", metallic=0.085, roughness=0.318)
set_finish("Iron", metallic=0.68, roughness=0.268)
jade, dark, gold = 0x35786C, 0x124C3D, 0xE7B46D
leaf = 0xE7AA66
brass = 0xB88751
mat = 0x913B47
pearl = 0xDEE0C9
grout = 0x7F8576
granite = 0x745247
chestnut = 0x884329
rosewood = 0x552819
cedar = 0xB3774D
almond = 0xEEE4CF
charcoal = 0x43362B
post_x = 3.013


section("01 • Mint tile panels, bronze ribbon windows")
# Eight levels above the shop, the first is behind the clinic board.
wall(O, 0, W, 0xD3D8BE, 2.747, H, 0.033, 0.272)
for u in (0.241, W - 0.241):
    box(O, "Lacquer", 0xBAC4AC, u, 0.071, (H + 2.746) / 2, 0.478, 0.361, H - 2.746)
    seal(O, u - 0.239, u + 0.239, 2.748, H, -0.11, grout, 0.167, 0.095)
    box(O, "Iron", CHROME, u + 0.205, 0.009, (H + 2.75) / 2, 0.042, 0.319, H - 2.75)
base = 6.861
wall(O, 0.472, W - 0.472, 0x38352D, 3.661, base, -0.013, 0.159)
for u in (0.573, W - 0.574):
    box(O, "Iron", CHROME, u, -0.119, 5.018, 0.087, 0.292, 2.81)
plaque(O, "clinic", W / 2, -0.155, 4.989, 6.455, 1.815, "Print", CHROME, 0.181, 0.041)
plaque(O, "clinic2", W - 1.331, -0.168, 4.316, 1.106, 0.319, "Print", jade, 0.069)
for h in (4.0, 6.023):
    wall(O, 0.452, W - 0.452, 0x65534C, h - 0.105, h + 0.127, -0.191, 0.279, "Iron")
for j in range(11):
    box(O, "Iron", 0x675348, 0.547 + j * 0.691, -0.19, 6.014, 0.027, 0.033, 0.19)
box(O, "Lacquer", 0x9B7E68, W / 2, -0.183, 6.017, W - 0.984, 0.152, 0.384)
# Individual blinds, aluminum rails and light/dark panes overlaid on tile joints.
step = (H - base) / 7
for i in range(7):
    z = base + i * step
    sill = z + 0.091
    top = sill + 1.638
    x1, x2 = 0.476, W - 0.476
    width = x2 - x1
    wall(O, x1, x2, 0x3F3932, z, top + 0.111, -0.031, 0.123, "Iron")
    for j in range(6):
        x = x1 + width * (j + 0.5) / 6
        colour = [0x484741, 0x55514A, 0x695C51, 0x544B42, 0x746154, 0x373C40][(j * 5 + i * 3) % 6]
        if i in (0, 2, 5) and j in (2, 3, 4):
            colour = [0x75583C, 0x806249, 0x6B543F][j - 2]
        pane(O, "Upper_Wall", colour, x, -0.047, (sill + top) / 2, width / 6 - 0.044, top - sill)
        box(O, "Iron", 0x625544, x - width / 12, -0.079, (sill + top) / 2, 0.046, 0.106, top - sill)
        if (7 * i + j * 13) % 3 == 0:
            for k in range(5):
                pane(O, "Wall", 0x83776A, x, -0.053, top - 0.049 - k * 0.064, width / 6 - 0.05, 0.029)
    for h in (sill, top):
        box(O, "Iron", 0x6E6559, W / 2, -0.086, h, width, 0.167, 0.073)
    wall(O, x1, x2, [0xD0D6BE, 0xD5D8BF][i % 2], top + 0.071, z + step, -0.078, 0.166)
    seal(O, x1, x2, top + 0.075, z + step, -0.082, 0x9FA08F, 0.225, 0.112)
    box(O, "Lacquer", pearl, W / 2, -0.091, top + 0.111, width, 0.179, 0.064)
box(O, "Iron", CHROME, W / 2, -0.003, H - 0.058, W, 0.363, 0.143)
blade(O, "teaBlade", 0.406, -0.713, 6.451, 0.967, 5.331, 0xA6AB94)
for z in (4.371, 8.701):
    wall(O, 0.306, 0.509, dark, z - 0.064, z + 0.078, -0.385, 0.424, "Iron")


section("02 • Swept green fascia with pairs of gold tea leaves")


def arch(x):
    return 0.36 * (1 - (x * 2 / W - 1) ** 2)


def outside(x):
    return -0.412 - 0.57 * arch(x)


def face(x, t):
    return O(x, outside(x), 2.909 + (0.71 + arch(x)) * t)


def ribbon(z, h, shift, thickness, c):
    # Continuous edges follow both the rise and the bow.
    def course(x):
        return z + arch(x) if z > 3.11 else z

    for s in range(24):
        x1, x2 = W * s / 24, W * (s + 1) / 24
        points = [
            O(x, outside(x) + shift + y, course(x) + a)
            for a in (0, h)
            for x, y in [(x1, 0), (x2, 0), (x2, thickness), (x1, thickness)]
        ]
        add(
            "Lacquer",
            c,
            points,
            [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (3, 7, 6, 2), (1, 2, 6, 5), (2, 3, 7, 4)],
        )


grid("Lacquer", jade, 36, 2, lambda u, v: face(W * u, v))
ribbon(3.599, 0.138, -0.032, 0.846, gold)
ribbon(2.867, 0.063, -0.026, 0.885, dark)
ribbon(2.914, 0.047, -0.022, 0.086, 0x286E52)
for x in (0, W):
    box(O, "Lacquer", dark, x, 0.011, 3.257, 0.034, 0.841, 0.746)
for x in (1.056, 2.117, 2.959, 5.035, 5.877, 6.939):
    box(O, "Iron", 0x466359, x, outside(x), 3.234 + arch(x) / 2, 0.009, 0.013, 0.622 + arch(x))


def leafpair(x, dx):
    # Almond-shaped inset. The two inner edges retain a shadow under the brass.
    for s in (-1, 1):

        def tip(u, v):
            x1 = x + s * (0.041 + u * dx)
            offset = (v - 0.5) * sin(pi * u) * dx * 0.573
            X = x1 - s * offset * 0.632
            z = 3.152 + arch(x) * 0.257 + u * dx * 0.743 + offset
            return X, z

        def panel(u, v):
            X, z = tip(0.003 + u * 0.994, v)
            return O(X, outside(X) - 0.018, z)

        grid("Lacquer", leaf, 11, 1, panel)
        for edge in (0, 1):
            pts = []
            for i in range(12):
                X, z = tip(i / 11, edge)
                pts.append((X, outside(X) - 0.023, z))
            path(O, "Iron", [0x456154, 0x2E4339][edge], pts, 0.013, 4)


for x, w in [(0.561, 0.414), (1.601, 0.404), (2.551, 0.291), (5.441, 0.291), (6.391, 0.404), (7.431, 0.414)]:
    leafpair(x, w)
# Raised metal characters backed by deep green sides.
letters(O, "金子園", W / 2, -0.661, 3.213, 1.717, 0.402, 0x154E36, 0.133, "Lacquer")
letters(O, "金子園", W / 2, -0.747, 3.219, 1.698, 0.391, 0xEFD596, 0.054, "Lacquer")
box(O, "Iron", brass, W / 2, -0.638, 3.579, 1.063, 0.357, 0.108, 0.012)
box(O, "Lacquer", gold, W / 2, -0.769, 3.746, 1.027, 0.181, 0.228)
# The earthenware emblem is a real turned jar, with a painted character
# fitted to the curved front instead of a rectangular sign.
jar = [
    (0.213, 0),
    (0.267, 0.047),
    (0.317, 0.237),
    (0.299, 0.459),
    (0.261, 0.572),
    (0.172, 0.63),
    (0.17, 0.668),
    (0.198, 0.679),
]
turn(O, "Lacquer", 0x773B30, W / 2, -0.667, 3.721, jar, 24)
turn(O, "Lacquer", 0x5B352D, W / 2, -0.667, 4.398, [(0.207, 0), (0.21, 0.035), (0.14, 0.054)], 24)


def emblem(u, v):
    r = 0.319 - (abs(v - 0.42) ** 2) * 0.15
    return O(W / 2 + r * sin((u - 0.5) * 1.51), -0.667 - r * cos((u - 0.5) * 1.51), 3.794 + 0.484 * v)


grid("Print", 0xFFFFFF, 16, 12, emblem, "tea")
for x in (0.43, W / 2, W - 0.431):
    bar(O, "Iron", 0x41856B, (x, -0.307, 2.95), (x, -0.886, 2.66), 0.024)
# A narrow yellow canvas valance, seam lines, bronze rail and worn folds.
box(O, "Iron", CHROME, W / 2, -0.901, 2.739, W - 0.082, 0.071, 0.061)
box(O, "Cotton", 0xEBC37B, W / 2, -0.381, 2.771, W - 0.114, 1.019, 0.047, pitch=0.08)


def valance(u, v, seam=0):
    x = 0.079 + (W - 0.158) * u
    y = -0.891 + 0.009 * cos(128 * u) - seam
    z = 2.488 + v * 0.246 + (1 - v) * 0.009 * sin(57 * u)
    return O(x, y, z)


grid("Cotton", 0xDEAF4A, 80, 2, valance)
grid("Cotton", 0xC39539, 80, 1, lambda u, v: valance(u, 0.038 * (v - 1)))
for u in (0.255, 0.501, 0.749):
    grid("Cotton", 0xD5A23D, 1, 2, lambda t, v: valance(u + t * 0.002, v, 0.002))
for x in (0.989, W - 0.947):
    sign(O, "awn", x, -0.909, 2.602, 0.698, 0.209)


section("03 • Lift lobby, directory, first stair and colonnade")
# The end of the upward flight is behind the first turn of the stair. Leave
# the opening in the soffit clear of the last treads and sloping handrail.
wall(O, 0, 0.921, 0xD7D9B7, -0.191, 2.764, 0.007, 0.831)
wall(O, 0, 0.921, granite, -0.195, 0.231, -0.018, 0.865, "Lacquer")
wall(O, 0, 0.139, pearl, 0.231, 2.76, -0.021, 0.847)
seal(O, 0, 0.13, 0.231, 2.76, -0.023, grout, 0.178, 0.121)
plaque(O, "doctor", 0.513, -0.068, 1.668, 0.756, 1.271, "Print", CHROME, 0.068)
# Delivery connection at the base of the tiled pier, caps on retaining chains.
rod(O, "Iron", 0x74645B, (0.318, -0.139, -0.011), (0.318, -0.139, 0.511), 0.053, 9)
rod(O, "Iron", 0x786A5E, (0.236, -0.139, 0.529), (0.406, -0.139, 0.529), 0.065, 9)
for side in [-1, 1]:
    u = 0.318 + side * 0.105
    rod(O, "Iron", 0x453C37, (u, -0.135, 0.529), (u, -0.225, 0.529), 0.053, 10)
    rod(O, "Iron", CHROME, (u, -0.193, 0.529), (u, -0.222, 0.529), 0.065, 10)
    path(
        O,
        "Iron",
        CHROME,
        [(u, -0.223, 0.529), (u + side * 0.069, -0.156, 0.369), (u + side * 0.096, -0.083, 0.443)],
        0.006,
        4,
    )
    rod(O, "Iron", brass, (u, -0.22, 0.529), (u, -0.243, 0.529), 0.021, 6)
box(O, "Iron", CHROME, 0.318, -0.137, 0.026, 0.162, 0.159, 0.048)
metal_stand(O, 1.013, -0.116, "doctor", 0.414, 0.599, 0.562, CHROME)
plaque(O, "guide", 1.036, -0.139, 1.099, 0.413, 0.196, "Print", 0x29334C, 0.149)
box(O, "Iron", 0x475775, 1.036, 0.031, 0.783, 0.417, 0.216, 0.858, 0.015)
plaque(O.at(0.917, 0.172, pi / 2), "building", 0.517, -0.08, 1.743, 0.674, 0.147, "Print", brass, 0.08)

box(O, "Lacquer", granite, 1.924, 3.812, -0.062, 2.154, 7.603, 0.242)
for i in range(12):
    box(O, "Wall", 0xAD9286, 1.949, 0.621 * (i + 1), 0.059, 2.079, 0.008, 0.005)
for x in (1.52, 2.119, 2.716):
    box(O, "Wall", 0xB1A192, x, 3.732, 0.061, 0.006, 7.44, 0.005)
for c, d, y, w in [(0.921, 1.888, 0.627, 1.254), (1.888, 2.987, 3.808, 7.616)]:
    box(O, "Wall", almond, (c + d) / 2, y, 2.717, d - c, w, 0.12)
box(O, "Wall", almond, 1.394, 4.302, 4.177, 0.967, 6.105, 0.158)
wall(O, 0.845, 0.963, almond, 0.064, 4.206, 0.811, 6.803)
wall(O, 0.916, 2.981, almond, 0.063, 4.268, 7.381, 0.228)
wall(O, 1.849, 1.921, almond, 2.647, 4.19, 1.175, 6.453)
wall(O, 1.856, 1.975, almond, 0.051, 2.756, 3.909, 0.72)
wall(O, 0.971, 1.883, almond, 0.042, 2.285, 4.289, 0.246)
wall(O, 2.864, 3.018, almond, 0.047, 2.762, 3.473, 4.072)
# Turn to the lift at the far right. Keep a full clear landing.
lift(O.at(2.89, 5.904, -pi / 2), 0, -0.052, 0x888785, 1.221)
staff(O, 1.276, 2.419, 7.319, 0x77776C, 2.238)
box(O, "Twill", 0x575D61, 1.861, 6.451, 0.067, 1.092, 0.882, 0.014)
mail = O.at(1.047, 6.182, pi / 2)
box(mail, "Iron", 0x605C55, 0, 0, 1.357, 1.673, 0.193, 1.065)
for i in range(4):
    for j in range(3):
        u, z = (i - 1.5) * 0.399, 1.019 + j * 0.332
        box(mail, "Iron", 0x99918A, u, -0.103, z, 0.391, 0.058, 0.319)
        box(mail, "Iron", charcoal, u, -0.139, z + 0.044, 0.229, 0.021, 0.024)
        box(mail, "Iron", brass, u + 0.141, -0.149, z, 0.053, 0.027, 0.059)
        pane(mail, "Wall", MILK, u, -0.146, z - 0.05, 0.152, 0.044)
window(O.at(3.007, 0, pi / 2), 0.272, 3.496, 4, 0.011, 0.081, 2.661, 0x75604D)
for y in [0.459, 1.86, 3.184, 4.493, 5.74, 6.84]:
    box(O, "Glow", day, 2.389, y, 2.645, 0.786, 0.673, 0.021)
    for j in (-1, 1):
        box(O, "Iron", CHROME, 2.391 + j * 0.401, y, 2.637, 0.023, 0.689, 0.037)
    source(O, 2.379, y, 2.58, (2.379, y, 0.052), 14, 0.527, (1, 0.9, 0.736), "Lift corridor")
box(O, "Twill", mat, 2.407, 2.091, 0.073, 0.81, 3.093, 0.023)
box(O, "Twill", mat, 2.402, 0.391, 0.074, 1.03, 0.401, 0.024)
plaque(O, "lobby", 2.417, 4.531, 2.481, 0.722, 0.137, "Print", brass, 0.079)
box(O, "Iron", CHROME, 2.377, 4.562, 2.628, 0.735, 0.043, 0.169)
for i in range(11):
    h, y = 0.227 + 0.167 * i, 0.694 + 0.255 * i
    box(O, "Wall", 0xC7BEAF, 1.403, y, h / 2, 0.874, 0.268, h)
    box(O, "Wall", 0xA99E8B, 1.403, y, h - 0.018, 0.879, 0.271, 0.039)
    box(O, "Iron", CHROME, 1.403, y - 0.103, h, 0.88, 0.037, 0.008)
    if i in [0, 5, 10]:
        rod(O, "Iron", CHROME, (1.815, y, h), (1.815, y, h + 0.883), 0.028)
for t in [0.311, 0.874]:
    path(
        O,
        "Iron",
        CHROME,
        [
            (1.815, 0.391, 0.226 + t),
            (1.815, 0.689, 0.226 + t),
            (1.815, 3.307, 1.956 + t),
            (1.567, 3.504, 1.956 + t),
        ],
        0.027 if t > 0.6 else 0.019,
    )
box(O, "Wall", 0xCBC5BD, 1.413, 3.809, 1.01, 0.891, 0.903, 1.994)
plaque(O, "way", 1.406, 4.246, 2.962, 0.334, 0.213, "Print", brass, 0.084)
for y in (0.54, 3.821):
    light(O, 1.375, y, 2.663 if y < 1 else 4.067, 11, day, 0.066)
turn(
    O, "Iron", CHROME, post_x, 0.064, 0.051, [(0.131, 0), (0.136, 0.044), (0.118, 0.071), (0.121, 2.673)], 22
)
for i, (c, u) in enumerate([(0xB53128, 0), (0xEABA5F, 0), (0x426AAA, 1), (0xF2CBD1, 0), (0x3D866B, 0)]):
    z = 1.236 + i * 0.132
    box(O, "Wall", c, post_x, -0.057, z, 0.115, 0.025, 0.098)
    sign(O, "seal" if i % 2 else "ticket" + str(i), post_x, -0.071, z, 0.081, 0.081)


section("04 • Floor, soffit, track lighting and roller")
# Open at the line of the shop. Keep every rack inside the shutter guides.
shutter(O, 3.023, W - 0.114, 0.064, 2.706, 0xB9B7A9, True)
wall(O, W - 0.143, W, pearl, -0.189, 2.761, 0.018, 8.905)
wall(O, 3.004, 3.144, almond, 0.045, 2.782, 3.487, 5.601)
wall(O, 3.049, W, almond, 0.05, 2.798, 8.781, 0.145)
wall(O, W - 0.187, W, granite, -0.164, 0.223, 0.004, 0.63, "Lacquer")
box(O, "Lacquer", 0x7C594D, 5.498, 4.387, -0.064, 5.015, 8.797, 0.242)
for i in range(8):
    for j in range(14):
        u, v = 3.292 + i * 0.604, 0.322 + j * 0.613
        box(O, "Lacquer", [0x654236, 0x694639, 0x724838][(i + j) % 3], u, v, 0.057, 0.581, 0.59, 0.012)
        for s in [-1, 1]:
            pane(O, "Wall", 0xB19478, u, v + 0.241 * s, 0.065, 0.486, 0.009, -pi / 2)
            pane(O, "Wall", 0xAF8F77, u + 0.241 * s, v, 0.066, 0.009, 0.486, -pi / 2)
box(O, "Twill", mat, 5.36, 0.699, 0.076, 1.602, 0.992, 0.021, 0.009)
box(O, "Wall", 0xDFD2BE, 5.456, 4.427, 2.789, 4.946, 8.852, 0.132)
for y in (0.543, 2.809, 4.501, 6.418, 8.044):
    for x in (3.94, 6.212):
        if x < 4 and y == 2.809:
            continue
        box(O, "Iron", CHROME, x, y, 2.71, 0.612, 0.612, 0.033)
        box(O, "Glow", day, x, y, 2.683, 0.561, 0.554, 0.022)
        source(O, x, y, 2.606, (x, y, 0.46), 34, 0.554, (1, 0.894, 0.743), "Tea / square")
for x in (3.302, 7.108):
    box(O, "Iron", 0x4F4033, x, 4.361, 2.681, 0.047, 8.233, 0.092)
    for i in range(7):
        y = 0.614 + 1.173 * i
        f = O.at(x, y, -pi / 2 if x < 5 else pi / 2)
        rod(f, "Iron", CHROME, (0, 0, 2.646), (0, 0, 2.581), 0.016)
        rod(f, "Iron", 0xEBE5D8, (0, 0, 2.583), (0, 0.063, 2.452), 0.044, 9, 0.062)
        rod(f, "Glow", 0xFFE0A4, (0, 0.062, 2.452), (0, 0.071, 2.446), 0.053, 9)
        if x > 5:
            source(O, x, y, 2.399, (7.646, y, 1.208), 13, 0.185, (1, 0.811, 0.536), "Tea / cases")
box(O, "Oak", rosewood, 5.391, 4.011, 2.656, 4.847, 0.341, 0.154)
for i in range(7):
    light(O, 3.482 + 0.631 * i, 4.003, 2.578, 8, 0xFFCE91, 0.053)
staff(O, 3.227, 4.181, 8.743, 0x7A543B, 2.225)
plaque(O, "exit", 3.698, 8.642, 2.381, 0.317, 0.151)
for i, x in enumerate((6.411, 6.994, 7.532)):
    f = O.at(x, 0.209, 0.018 * i)
    box(f, "Iron", brass, 0, 0, 2.451, 0.511, 0.036, 0.034)
    for s in [-1, 1]:
        rod(f, "Iron", brass, (s * 0.175, 0, 2.441), (s * 0.175, 0, 2.736), 0.009, 5)
    # Narrow hanging cloth fronts to the right of the opening.
    grid(
        "Print",
        0xFFFFFF,
        8,
        9,
        lambda u, v: f(
            (u - 0.5) * 0.498, -0.012 + 0.012 * sin(16 * u), 1.612 + 0.837 * v + 0.009 * sin(13 * u)
        ),
        "flag" + str(i),
    )


section("05 • Folded foil packs, labelled tins and washi gift boxes")
wrappers = (
    0x1B5431,
    0x77A149,
    0xBDC569,
    0x396138,
    0xAE7741,
    0x8A4A30,
    0x46753E,
    0x597B3A,
    0x2C3A39,
    0x193A34,
    0x29393F,
    0x87A550,
)


def packet(f, x, y, z, no, w=0.116, h=0.228, tilt=0.093):
    """Heat-sealed paper pouch. Pinched top, folded sides and a standing foot."""
    c = wrappers[no]
    g = f.at(x, y, z=z)
    pts = []
    cross = [(-0.5, -0.31), (-0.39, -0.5), (0.39, -0.5), (0.5, -0.31), (0.48, 0.48), (-0.48, 0.48)]
    for size, d, t in [(0.873, 0.054, 0), (0.983, 0.062, 0.32), (1, 0.032, 0.842), (0.991, 0.009, 0.96)]:
        for u, v in cross:
            pts.append(g(u * w * size, d * v + t * tilt * h, h * t))
    ff = [
        (i * 6 + k, i * 6 + (k + 1) % 6, (i + 1) * 6 + (k + 1) % 6, (i + 1) * 6 + k)
        for i in range(3)
        for k in range(6)
    ]
    add("Lacquer", c, pts, ff + [(18, 19, 20, 21, 22, 23), (0, 5, 4, 3, 2, 1)])
    box(g, "Wall", 0xE0C68A, 0, h * tilt * 0.96, h * 0.966, w * 1.027, 0.011, h * 0.063)
    coords = [(0.021, -0.03), (0.32, -0.033), (0.842, -0.018), (0.94, -0.008)]

    def print_area(u, v):
        t, d = coords[round(3 * v)]
        return g((u - 0.5) * w * 0.782, d + t * tilt * h, t * h)

    grid("Print", 0xFFFFFF, 1, 3, print_area, "bag" + str(no))


def can(f, x, y, z, n, h=0.181, r=0.05):
    turn(f, "Lacquer", wrappers[n], x, y, z, [(r, 0), (r, h)], 10)
    for t in (0, h - 0.028):
        turn(f, "Iron", brass, x, y, z + t, [(r + 0.002, 0), (r + 0.002, 0.007 if t == 0 else 0.028)], 10)

    def band(u, v):
        theta = (u - 0.5) * 1.696
        return f(x + sin(theta) * (r + 0.003), y - cos(theta) * (r + 0.003), z + 0.018 + v * (h - 0.052))

    grid("Print", 0xFFFFFF, 5, 1, band, "bag" + str(n))


def gift(f, x, y, z, n, w=0.321, d=0.231, h=0.07):
    c = (0xE6D9AC, 0x3D665B, 0x814A41)[n]
    box(f, "Wall", c, x, y, z + h * 0.5, w, d, h)
    box(f, "Lacquer", c, x, y, z + h * 0.806, w + 0.006, d + 0.009, h * 0.414)
    sign(f, "pack" + str(n), x, y, z + h + 0.003, w * 0.907, d * 0.758, "Print", -pi / 2)
    for s in (-1, 1):
        box(f, "Iron", 0xD8BE89, x + s * 0.387 * w, y, z + h * 0.53, 0.01, d + 0.015, h + 0.009)


def price(f, x, y, z, n):
    box(f, "Iron", 0xC8A562, x, y, z, 0.145, 0.027, 0.082, pitch=-0.318)
    sign(f, "ticket" + str(n), x, y - 0.017, z + 0.005, 0.138, 0.077, "Print", -0.318)


def kyusu(f, x, y, z, c, side=1):
    """Low Tokoname-style pot with a hollow mouth and side grip."""
    turn(
        f,
        "Lacquer",
        c,
        x,
        y,
        z,
        [(0.042, 0), (0.043, 0.009), (0.077, 0.025), (0.079, 0.064), (0.062, 0.093), (0.045, 0.102)],
        14,
    )
    ring(f, "Lacquer", rosewood, x, y, z + 0.099, 0.043, 0.003, 14)
    turn(
        f,
        "Lacquer",
        c,
        x,
        y,
        z + 0.101,
        [(0.048, 0), (0.045, 0.009), (0.017, 0.014), (0.008, 0.019), (0.013, 0.025), (0.009, 0.032)],
        11,
    )
    rod(
        f,
        "Lacquer",
        c,
        (x + 0.061 * side, y, z + 0.047),
        (x + 0.159 * side, y + 0.021, z + 0.074),
        0.019,
        10,
        0.024,
    )
    rod(
        f,
        "Lacquer",
        0x483226,
        (x + 0.159 * side, y + 0.021, z + 0.074),
        (x + 0.163 * side, y + 0.022, z + 0.076),
        0.017,
        9,
    )
    p = (x - 0.046 * side, y - 0.046, z + 0.052)
    q = (x - 0.088 * side, y - 0.115, z + 0.112)
    rod(f, "Lacquer", c, p, q, 0.034, 9, 0.015)
    rod(f, "Lacquer", 0x412B19, q, (q[0], q[1] - 0.002, q[2] + 0.001), 0.011, 9)


def cabinets(f, count, width, offset):
    dx = width / count
    for j in range(count):
        g = f.at((j + 0.5) * dx)
        c = chestnut if j % 2 else 0x80482F
        box(g, "Oak", rosewood, 0, 0, 0.162, dx - 0.03, 0.663, 0.197)
        box(g, "Oak", c, 0, -0.063, 0.457, dx - 0.014, 0.753, 0.602)
        for side in (-1, 1):
            u = side * (dx / 2 - 0.029)
            box(g, "Oak", rosewood, u, 0.136, 1.466, 0.041, 0.388, 1.456)
            box(g, "Oak", rosewood, u, -0.444, 0.481, 0.023, 0.021, 0.514)
            box(g, "Iron", brass, side * 0.065, -0.476, 0.63, 0.019, 0.079, 0.089)
        box(g, "Oak", rosewood, 0, -0.445, 0.475, 0.007, 0.026, 0.542)
        box(g, "Wall", 0xD6C6AA, 0, 0.269, 1.546, dx - 0.072, 0.032, 1.582)
        box(g, "Oak", rosewood, 0, 0.076, 2.246, dx, 0.543, 0.156)
        box(g, "Glow", 0xFFDBA2, 0, -0.121, 2.156, dx - 0.09, 0.059, 0.016)
        for i in range(5):
            z = 0.748 + i * 0.293
            inset = -0.496 + 0.119 * i
            box(g, "Oak", 0xA35F38, 0, (inset + 0.285) * 0.5, z, dx, 0.285 - inset, 0.038)
            box(g, "Iron", brass, 0, inset, z - 0.009, dx, 0.016, 0.021)
            n0 = (offset + j * 2 + i // 2) % 12
            if i == 4:
                if j % 2:
                    kyusu(g, 0, 0.126, z + 0.019, 0x995741)
                    for u in (-0.273, 0.259):
                        bowl(g, u, 0.117, z + 0.019, 0xF4E8DA, 0.041, 0.072, trim=0x426574, n=10)
                else:
                    for t in range(5):
                        can(g, -0.32 + t * 0.156, 0.129, z + 0.019, (n0 + t) % 12, 0.196, 0.054)
            elif i == 1 and j % 3 != 1:
                for s in [-1, 1]:
                    for k in range(3):
                        gift(
                            g,
                            s * dx * 0.216,
                            inset + 0.148,
                            z + 0.019 + 0.066 * k,
                            (j + offset + (s > 0)) % 3,
                            0.317,
                            0.237,
                            0.061,
                        )
            else:
                n = int((dx - 0.093) / 0.139)
                for k in range(n):
                    u = (k - (n - 1) / 2) * 0.139
                    no = (n0 + (k >= n // 2)) % 12
                    h = 0.187 + ((i + j + k) % 3) * 0.016
                    if (j + 3 * i) % 7 == 0:
                        can(g, u, inset + 0.066, z + 0.021, no, h)
                    else:
                        packet(g, u, inset + 0.071, z + 0.019, no, 0.125, h)
                    if i < 3:
                        box(g, "Wall", wrappers[no], u, inset + 0.205, z + 0.092, 0.118, 0.157, 0.139)
            for s in [-1, 1]:
                price(g, s * dx * 0.19, inset - 0.018, z + 0.002, (n0 + (s > 0)) % 12)


cabinets(O.at(7.514, 7.884, -pi / 2), 7, 6.23, 0)
cabinets(O.at(4.211, 8.429), 4, 3.601, 6)
plaque(O, "name", 5.952, 8.16, 2.26, 1.162, 0.279, "Print", rosewood, 0.101)
plaque(O.at(7.632, 5.363, -pi / 2), "favour", 0, -0.397, 2.256, 1.493, 0.22, "Print", rosewood, 0.271)


section("06 • Counter, till, heated urn and tasting bench")
for x, y, w, d in [(4.014, 2.725, 1.69, 0.698), (4.486, 4.719, 0.686, 3.292)]:
    box(O, "Oak", rosewood, x, y, 0.184, w - 0.054, d - 0.061, 0.224)
    box(O, "Oak", chestnut, x, y, 0.574, w, d, 0.738)
    box(O, "Oak", rosewood, x, y, 0.933, w + 0.052, d + 0.067, 0.081, 0.013)
    box(O, "Oak", cedar, x, y, 0.982, w + 0.029, d + 0.033, 0.026)
    for s in [-1, 1]:
        box(O, "Oak", 0x653223, x + s * (w / 2 - 0.02), y, 0.536, 0.045, d + 0.019, 0.735)
    shade(O, x, y, 0.059, w + 0.053, d + 0.067)
for j in range(6):
    box(O, "Oak", 0x663C24, 4.837, 3.196 + j * 0.608, 0.55, 0.022, 0.056, 0.732)
# Till screen on a swivel; cable drops behind the keyboard into the counter.
receipt(O, 3.418, 2.886, 0.994, 3.13, pending=True)
pinpad(O, 4.281, 2.504, 0.995, 0.167)
box(O, "Wall", 0xC6BFB0, 3.842, 2.821, 1.048, 0.427, 0.357, 0.102, 0.009)
box(O, "Wall", charcoal, 3.842, 2.815, 1.163, 0.057, 0.091, 0.197)
box(O, "Wall", charcoal, 3.842, 2.761, 1.278, 0.338, 0.079, 0.213, 0.012, pitch=-0.155)
pane(O.at(3.842, 2.761, pi), "Wall", 0x608584, 0, -0.044, 1.28, 0.291, 0.168, 0.155)
path(
    O,
    "Iron",
    BLACK,
    [(3.916, 2.728, 1.211), (3.972, 2.731, 1.125), (4.102, 2.786, 1.103), (4.102, 2.768, 0.993)],
    0.009,
)
plaque(O, "register", 3.804, 2.331, 0.787, 0.366, 0.111, "Print", brass, 0.057)
# A small urn with insulated lid, spout, foot and gauge.
turn(
    O,
    "Lacquer",
    MILK,
    4.652,
    2.991,
    0.994,
    [(0.099, 0), (0.13, 0.037), (0.131, 0.218), (0.114, 0.26), (0.079, 0.276)],
    18,
)
for h in (1.072, 1.224):
    ring(O, "Iron", CHROME, 4.652, 2.991, h, 0.131, 0.007)
turn(O, "Iron", CHROME, 4.652, 2.991, 1.255, [(0.116, 0), (0.114, 0.019), (0.043, 0.036), (0.034, 0.059)], 13)
path(O, "Lacquer", charcoal, [(4.68, 2.869, 1.147), (4.685, 2.799, 1.164), (4.685, 2.789, 1.121)], 0.017)
box(O, "Iron", 0x8EA19B, 4.759, 2.922, 1.147, 0.032, 0.025, 0.124)
bowl(O, 4.674, 2.794, 0.994, 0xF1EDD7, 0.042, 0.061, trim=0x59748A)
for j in range(4):
    can(O, 4.328, 3.415 + 0.129 * j, 0.995, j)
kyusu(O, 4.565, 3.596, 0.995, 0xB25C3D)
for y in (4.122, 4.274, 4.416):
    bowl(O, 4.62, y, 0.995, 0xF3E6DA, 0.046, 0.077, 0x878547, 0x697868, 11)
box(O, "Oak", rosewood, 4.991, 5.452, 0.728, 0.389, 1.68, 0.047, 0.008)
box(O, "Cotton", 0xBD3B41, 5.015, 5.45, 0.764, 0.434, 1.716, 0.033)
for j in range(2):
    y = 5.061 + 0.756 * j
    for s in (-1, 1):
        for t in (-1, 1):
            box(O, "Oak", rosewood, 5.309 + 0.146 * s, y + 0.139 * t, 0.253, 0.033, 0.033, 0.379)
    box(O, "Twill", 0x365A35, 5.292, y, 0.475, 0.379, 0.373, 0.115, 0.027)
    bar(O, "Oak", rosewood, (4.836, y, 0.427), (5.116, y, 0.723), 0.031)
    box(O, "Oak", rosewood, 5.051, y, 0.794, 0.243, 0.346, 0.024, 0.007)
    bowl(O, 5.001, y - 0.032, 0.806, 0xD3D0BC, 0.051, 0.067, trim=0x425A5C)
# Vermilion paper parasol, stained wooden ribs and a black-lacquer shaft.
x, y = 4.642, 2.66
rod(O, "Iron", charcoal, (x, y, 0.992), (x, y, 2.5), 0.019, 9)
for i in range(24):
    a = i * tau / 24
    p = (x + 0.788 * cos(a), y + 0.788 * sin(a), 2.164)
    n = (x + 0.788 * cos(a + tau / 24), y + 0.788 * sin(a + tau / 24), 2.164)
    top = (x, y, 2.506)
    add("Wall", [0x8F231F, 0xA83428, 0x9B3028][i % 3], [O(*p), O(*n), O(*top)], [(0, 1, 2)])
    bar(O, "Oak", 0x57311C, p, top, 0.011)
    if i % 3 == 0:
        rod(O, "Oak", 0x805138, (x, y, 1.984), ((x + p[0]) * 0.5, (y + p[1]) * 0.5, 2.329), 0.007, 5)
turn(O, "Lacquer", charcoal, x, y, 1.958, [(0.029, 0), (0.034, 0.02), (0.03, 0.071)], 9)


section("07 • Street display, woven hampers and hanging noren")


def woven(f, x, y, z, w, d, h):
    for s in (-1, 1):
        box(f, "Wall", 0xBD8354, x, y + s * d / 2, z + h / 2, w, 0.017, h)
        box(f, "Wall", 0xBA885A, x + s * w / 2, y, z + h / 2, 0.013, d, h)
        for k in range(14):
            box(
                f,
                "Oak",
                0xD79D5F,
                x + ((k + 0.5) / 14 - 0.5) * w,
                y + s * (d / 2 + 0.006),
                z + h / 2,
                0.012,
                0.012,
                h,
            )
        box(f, "Oak", 0xD0A169, x + s * w / 2, y, z + h, 0.026, d + 0.04, 0.018)
        box(f, "Oak", 0xCC9450, x, y + s * d / 2, z + h, w + 0.037, 0.028, 0.024)
    box(f, "Oak", 0xB27A3E, x, y, z, w, d, 0.01)
    for k in range(6):
        box(f, "Oak", 0xDBAB6B, x, y - d / 2 - 0.014, z + 0.021 + k * (h - 0.022) / 6, w, 0.009, 0.008)


# Green cloth diagonally folded over each corner of a two-step front table.
box(O, "Oak", chestnut, 3.632, 1.084, 0.539, 0.881, 0.461, 0.955)
for x in (3.221, 4.023):
    box(O, "Oak", rosewood, x, 0.561, 0.379, 0.058, 0.057, 0.636)
box(O, "Oak", cedar, 3.619, 0.574, 0.629, 0.853, 0.069, 0.127)
for j in range(2):
    y = 0.693 + j * 0.401
    h = 0.736 + 0.331 * j
    box(O, "Oak", cedar, 3.622, y, h - 0.027, 0.892, 0.453, 0.054)
    box(O, "Cotton", 0xABC789, 3.627, y, h + 0.011, 0.929, 0.468, 0.021)
    g = O.at(3.622, y - 0.224, z=h)
    grid(
        "Cotton",
        0xB8C88D,
        22,
        4,
        lambda u, v: g(
            0.93 * (u - 0.5), -0.023 + 0.012 * sin(52 * u), 0.02 * v - (1 - v) * (0.189 + 0.046 * cos(21 * u))
        ),
    )
    grid(
        "Cotton",
        0xE29B9B,
        14,
        4,
        lambda u, v: g(
            0.703 * (u - 0.5),
            -0.044 + 0.005 * sin(17 * u),
            0.019 * v - (1 - v) * (0.229 - 0.419 * abs(u - 0.5)),
        ),
    )
    woven(O, 3.62, y, h + 0.024, 0.811, 0.305, 0.099)
    for k in range(6):
        n = (3 + j * 4 + k // 3) % 12
        packet(O, 3.298 + k * 0.129, y + 0.044, h + 0.033, n, 0.12, 0.22, 0.133)
        packet(O, 3.294 + k * 0.129, y - 0.062, h + 0.033, n, 0.121, 0.179, 0.185)
    for i in range(2):
        price(O, 3.408 + 0.422 * i, y - 0.287, h - 0.028, 3 + j * 4 + i)
woven(O, 3.656, 0.376, 0.071, 0.719, 0.293, 0.231)
for i in range(6):
    no = 5 + i // 2
    packet(O, 3.377 + 0.113 * i, 0.353, 0.092, no, 0.11, 0.297, 0.138)
    packet(O, 3.377 + 0.113 * i, 0.462, 0.098, no, 0.11, 0.319, 0.159)
price(O, 3.62, 0.185, 0.219, 5)

# Low stand with a series of sloped deck trays, seasonal boxes at the side.
for x in (6.743, 7.421):
    box(O, "Oak", rosewood, x, 0.916, 0.229, 0.657, 1.015, 0.321)
    box(O, "Oak", cedar, x, 0.868, 0.469, 0.661, 1.08, 0.293)
    for i in range(3):
        h = 0.641 + i * 0.256
        y = 0.488 + i * 0.344
        box(O, "Oak", chestnut, x, y, h - 0.051, 0.661, 0.357, 0.123)
        if i:
            box(O, "Oak", rosewood, x, y, (h + 0.502) / 2, 0.642, 0.331, h - 0.721)
        box(O, "Oak", rosewood, x, y - 0.173, h + 0.047, 0.664, 0.031, 0.103)
        box(O, "Oak", cedar, x, y + 0.149, h + 0.132, 0.648, 0.027, 0.254)
        if x < 7:
            # Filled gift trays leave a small lip on each side.
            for j in range(2):
                for k in range(2):
                    gift(O, x + 0.304 * (j - 0.5), y, h + 0.011 + 0.076 * k, (i + j) % 3, 0.281, 0.211, 0.072)
        else:
            for j in range(5):
                n = 8 + (i + j // 3) % 4
                packet(O, x + (j - 2) * 0.129, y + 0.049, h + 0.011, n, 0.114, 0.225, 0.19)
                can(O, x + (j - 2) * 0.129, y - 0.076, h + 0.011, n, 0.147, 0.043)
        price(O, x, y - 0.204, h + 0.041, 8 + i)
shade(O, 7.048, 0.904, 0.062, 1.412, 1.193)
shade(O, 3.633, 0.788, 0.061, 0.978, 1.194)
