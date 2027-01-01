"""佐藤ビル. Adjacent Indian and ramen counters, east stair, west service lane."""

from math import cos, pi, sin, tau
from architecture import (
    H,
    W,
    blade,
    day,
    frame,
    light,
    plaque,
    room,
    shutter,
    staff,
    vent,
    wall,
    window,
)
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
from kaname_north import (
    BLACK,
    CHROME,
    MILK,
    bottle,
    bowl,
    caddy,
    downspot,
    lip,
    metal_stand,
    typeface,
)

typeface("sato")
lane, alley = frame(1)
split = 4.18
stair = 11.948
hem = 3.927
views = {
    "front": ((-4.062, -17.13, 3.27), (5.47, 0.244, 6.413), 47),
    "detail": ((4.172, -7.414, 1.664), (6.001, 0.242, 2.033), 47),
    "india": ((1.998, -3.777, 1.632), (2.172, 0.011, 1.903), 62),
    "curry": ((3.371, -0.938, 1.676), (1.993, 2.556, 1.404), 60),
    "ramen": ((9.686, -4.602, 1.663), (8.501, 0.133, 1.951), 55),
    "counter": ((8.271, 0.774, 1.572), (7.318, 3.536, 1.459), 63),
    "boards": ((5.008, -2.124, 1.659), (7.913, 0.071, 1.543), 55),
    "lane": ((-3.46, -1.851, 1.619), (0.567, 1.533, 2.027), 61),
}
set_finish("Lacquer", roughness=0.237, metallic=0.159)
set_finish("Iron", roughness=0.253, metallic=0.691)
ink = 0x231F22
red = 0xC7272F
wine = 0x8E2938
rose = 0xAF303D
clay = 0xBB623B
honey = 0xEEBB57
gold = 0xC7934B
brass = 0x9F7644
mustard = 0xDE933E
mahogany = 0x742F22
soot = 0x453C38
oak = 0x915536
paper = 0xF6EFCF
ivory = 0xD8D4C6
nickel = 0x999692
frost = 0xCCCFCA
bulb = 0xFFD696
slate = 0x434246


section("01 • Sato upper floors, dressing blinds and signs")
wall(O, 0, W, 0xDAD5C7, hem, H, 0.042, 0.198)
wall(lane, 0, alley, 0xB9B8AB, 3.27, H, 0.016, 0.171)
for f, w in ((O, W), (lane, alley)):
    for h in (hem, 6.83, 9.861, H - 0.141):
        box(f, "Wall", 0xABA89E, 0.5 * w, 0.028, h, w, 0.078, 0.021)
    box(f, "Iron", nickel, 0.5 * w, 0.013, H - 0.067, w + 0.043, 0.237, 0.11)
for i in range(3):
    for j, (a, b) in enumerate([(0.856, 3.979), (4.858, 7.928), (8.879, 11.994)]):
        lo = 4.092 + i * 3.011
        hi = lo + 1.721
        x = (a + b) / 2
        w = b - a
        z = (lo + hi) / 2
        wall(O, a, b, 0x3A3735, lo, hi, -0.026, 0.171, "Iron")
        for u in (a + 0.021, x, b - 0.021):
            box(O, "Iron", 0x4D443D, u, -0.071, z, 0.064, 0.147, hi - lo)
        for k in (-1, 1):
            cx = x + k * w / 4
            tone = [0x39393D, 0x454546, 0x605F5E, 0x565554][(j + 2 * i + (k > 0)) % 4]
            pane(O, "Upper_Wall", tone, cx, -0.033, z, 0.5 * w - 0.063, hi - lo - 0.089)
            if (i + j + k) % 3 != 1 or i == 0:
                for t in range(14):
                    pane(O, "Wall", 0x73736E, cx, -0.041, hi - 0.091 - t * 0.108, w / 2 - 0.067, 0.014)
        for h in (lo, hi):
            box(O, "Iron", 0x4C443D, x, -0.086, h, w + 0.049, 0.148, 0.06)
        box(O, "Wall", 0x9A9387, x, -0.039, lo - 0.055, w + 0.104, 0.209, 0.064)
for u in (0.243, 4.45, 8.334, 12.514):
    box(O, "Wall", 0xE2DCCC, u, 0.017, 8.291, 0.361, 0.064, 8.71)
wall(O, 0.428, W - 0.442, 0x9A462A, 5.901, 6.772, -0.146, 0.219)
sign(O, "seitai", 2.808, -0.154, 6.339, 4.725, 0.864)
sign(O, "karada", 8.853, -0.154, 6.339, 7.353, 0.864)
blade(O, "stretch", 12.45, -0.587, 4.365, 0.753, 3.269, clay)
plaque(O, "stretch", 12.484, -0.118, 3.981, 0.837, 2.604, "Print", 0xAE5830, 0.179)
sign(O, "clinicTimes", 2.827, -0.153, 4.981, 1.798, 1.223)
sign(O, "coupon", 6.432, -0.156, 4.902, 1.434, 0.967)
sign(O, "stretch", 10.637, -0.173, 4.882, 0.387, 1.195)
for x in (1.552, 3.12, 5.144, 6.996, 9.113, 11.032):
    downspot(O, x, -0.583, 6.824, 0.057, shell=0x4C4136)
# End wall and drain head. The small lane is seen obliquely from the west.
for x in (0.26, 4.87):
    rod(lane, "Iron", 0x868579, (x, -0.037, 3.281), (x, -0.037, H - 0.041), 0.049)
    for i in range(5):
        box(lane, "Iron", nickel, x, -0.022, 3.864 + i * 2.055, 0.146, 0.147, 0.048)
for j in range(3):
    z = 4.793 + j * 3.014
    for x in (0.934, 1.787):
        wall(lane, x - 0.309, x + 0.309, 0x464646, z - 0.613, z + 0.559, -0.019, 0.087)
        pane(lane, "Upper_Wall", 0x52575B, x, -0.028, z - 0.027, 0.529, 1.097)
        box(lane, "Iron", nickel, x, -0.042, z - 0.618, 0.662, 0.18, 0.052)
    vent(lane, 3.926, -0.018, z, 0.517, 0.332, 6)
    box(lane, "Iron", 0x9B9488, 3.926, -0.14, z + 0.207, 0.633, 0.286, 0.133)


section("02 • Western service alley, gas lines and timber enclosure")
wall(lane, 0, alley, 0xA79F91, -0.182, 3.342, 0.009, 0.108)
wall(lane, 0, alley, 0x6E6256, -0.182, 0.248, -0.032, 0.126)
shutter(lane, 0.156, 1.79, -0.044, 2.377, 0x978F82)
for i in range(2):
    rod(lane, "Iron", 0xB9B2A5, (0.157 + i * 1.748, -0.108, 0.089), (0.157 + i * 1.748, -0.108, 3.465), 0.039)
wall(lane, 2.383, 4.427, 0x312C2A, 0.123, 2.151, -0.063, 0.134)
for k in range(17):
    x = 2.394 + 0.124 * k
    box(lane, "Oak", [0x5F4941, 0x584239, 0x71584C][k % 3], x, -0.157, 1.158, 0.078, 0.147, 2.101)
for h in (0.155, 1.093, 2.198):
    box(lane, "Iron", 0x463936, 3.382, -0.094, h, 2.117, 0.092, 0.063)
for i in range(2):
    g = lane.at(4.654 + i * 0.378)
    path(
        g,
        "Iron",
        CHROME,
        [
            (0, -0.097, 0.047),
            (0, -0.098, 0.941),
            (0.077, -0.096, 1.094),
            (0.076, -0.085, 1.952),
            (0.058, -0.066, 2.919),
        ],
        0.018,
    )
    box(g, "Iron", 0x9E9789, 0, -0.128, 0.882, 0.261, 0.183, 0.375, 0.016)
    box(g, "Iron", ink, 0, -0.222, 0.951, 0.177, 0.046, 0.061)
    sign(g, "utility", 0, -0.222, 0.808, 0.158, 0.062)
    vent(g, 0, -0.111, 1.633, 0.244, 0.264, 6)
for c, d in [(0.36, 0.042), (0.291, -0.012)]:
    path(
        lane,
        "Iron",
        0x514944,
        [
            (0.219, -0.091, 3.277 + d),
            (1.92, -0.123, 3.309 + d),
            (2.061, -0.149, 2.195 + d),
            (2.728, -0.196, 2.234 + d),
            (3.994, -0.212, 2.422 + d),
            (4.963, -0.151, 2.868 + d),
        ],
        0.012,
    )
for y in (0.766, 3.429):
    vent(lane, y, -0.083, 2.703, 0.76, 0.337, 7)
    box(lane, "Iron", 0xA09A8D, y, -0.188, 2.801, 0.889, 0.461, 0.132, pitch=0.19)
for h in (0.212, 2.734):
    bar(lane, "Iron", nickel, (1.836, -0.105, h), (2.359, -0.109, h + 0.026), 0.033)

section("03 • Great India, glazed service counter and chasing bulb frame")
room(O, 0.015, split, 5.275, 2.623, 0.053, 0.329, 0x605854, 0xDA7D45, 0xBC6A43, 0xE7D7BF)
wall(O, 0, 0.766, 0xB86037, -0.176, 2.662, 0.006, 0.233)
wall(O, 4.01, split, 0xBE733C, -0.173, 2.663, 0.002, 0.321)
wall(O, 0, split, 0x814226, 2.546, hem, 0.006, 0.253)
left, right = 0.819, 4.013
window(O, left, 2.229, 1, 0.167, 0.112, 2.469, CHROME)
window(O, 3.178, right, 1, 0.168, 0.112, 2.466, CHROME)
# Sliding single-leaf glass door. Its pull is visible behind the threshold.
window(O, 2.213, 3.187, 1, 0.117, 0.077, 2.251, CHROME, slim=0.04)
pane(O, "Glass", 0xA9B5B5, 2.7, 0.159, 2.343, 0.971, 0.199)
box(O, "Iron", CHROME, 2.512, 0.165, 2.48, 3.356, 0.196, 0.126)
for h in (0.084, 0.113):
    box(O, "Iron", CHROME, 2.373, 0.039, h, 3.467, 0.127, 0.018)
path(
    O,
    "Iron",
    BLACK,
    [(3.071, 0.092, 0.811), (3.071, 0.012, 0.848), (3.071, 0.013, 1.317), (3.071, 0.094, 1.324)],
    0.017,
)
sign(O, "takeaway", 1.55, 0.159, 0.641, 1.282, 0.989)
sign(O, "best", 3.597, 0.159, 0.641, 0.761, 0.821)
sign(O, "indiaClock", 2.691, 0.107, 1.244, 0.381, 0.108)
sign(O, "orders", 3.651, 0.153, 1.236, 0.246, 0.076)
plaque(O, "curry0", 0.498, -0.253, 1.116, 0.921, 1.921, "Lit", wine, 0.254, 0.029)
wall(O, 0.012, 0.984, 0x702522, -0.114, 0.139, -0.222, 0.287, "Iron")
for k in range(5):
    box(O, "Iron", 0xBCC2B9, 0.031, -0.25, 0.523 + k * 0.344, 0.023, 0.038, 0.053)
blade(O, "indiaBlade", 0.259, -0.471, 3.142, 0.592, 1.772, 0x9B755A)
board = (split + 0.065) / 2
wall(O, 0.053, split, 0x4D3025, 2.642, 3.928, -0.118, 0.218, "Iron")
sign(O, "india", board, -0.124, 3.284, 3.909, 1.052, "Lit")
lip(O, board, -0.181, 3.282, 4.091, 1.29, 0xB36439, depth=0.098, t=0.103)
for bottom in [2.688, 3.871]:
    for j in range(34):
        x = 0.151 + j * 0.119
        rod(O, "Iron", soot, (x, -0.177, bottom), (x, -0.211, bottom), 0.032, 6)
        rod(O, "Glass", 0xD7C49F, (x, -0.21, bottom), (x, -0.245, bottom), 0.026, 6)
        if j % 4 != 1:
            rod(O, "Glow", 0xFFDCA6, (x, -0.212, bottom), (x, -0.239, bottom), 0.017, 6)
for x in (0.125, 4.102):
    for j in range(9):
        z = 2.817 + j * 0.117
        rod(O, "Iron", soot, (x, -0.156, z), (x, -0.201, z), 0.034, 6)
        rod(O, "Glow", bulb, (x, -0.203, z), (x, -0.237, z), 0.019, 6)
box(O, "Iron", soot, 2.204, -0.117, 2.586, 3.922, 0.258, 0.095)
box(O, "Cotton", 0x578DA2, 2.362, -0.321, 2.515, 3.709, 0.697, 0.042, pitch=0.191)
box(O, "Iron", CHROME, 2.362, -0.661, 2.462, 3.733, 0.052, 0.057)
for x in (0.976, 3.964):
    bar(O, "Iron", CHROME, (x, 0.041, 2.539), (x, -0.652, 2.427), 0.044)

section("04 • Inside Great India, burnt orange wall and bowed counter edge")
# In the photo taken from the rear, the cook is on the right. From the
# street the cooking line is on the left, in front of the service alley.
for x in (1.184, 2.656, 3.682):
    for y in (0.791, 2.711, 4.404):
        box(O, "Iron", nickel, x, y, 2.568, 0.193, 1.194, 0.074)
        for t in (-0.032, 0.032):
            rod(O, "Glow", day, (x + t, y - 0.531, 2.51), (x + t, y + 0.531, 2.51), 0.021, 7)
        source(O, x, y, 2.473, (x, y, 0.49), 21, 0.213, (1, 0.915, 0.819), "India / fluorescent", 1.097)
rightwall = O.at(4.074, 4.983, -pi / 2)
for i in range(5):
    x = 0.591 + i * 0.796
    if i in (0, 2):
        plaque(rightwall, "curry" + str(i // 2), x, -0.062, 1.652, 0.504, 0.893, "Print", mahogany, 0.091)
    else:
        sign(rightwall, "flatMenu", x, -0.043, 1.705, 0.516, 0.372)
box(rightwall, "Oak", mahogany, 2.38, -0.046, 1.023, 4.721, 0.049, 0.068)
plaque(O, "take2", 2.701, 5.137, 1.943, 1.338, 0.378, "Print", mahogany, 0.074)
sign(O, "offer", 2.067, 5.176, 1.299, 0.583, 0.173)
staff(O, 0.816, 1.776, 5.127, 0x895C47, 2.127)
# Polished end-grain counter with a sloped asymmetric edge.
box(O, "Oak", 0xB87836, 2.064, 2.82, 0.519, 0.616, 4.292, 0.921)
box(O, "Oak", 0xD9A14B, 2.103, 2.827, 1.009, 0.868, 4.374, 0.091, 0.027)
box(O, "Lacquer", 0xE9AE50, 2.103, 2.827, 1.067, 0.879, 4.351, 0.028, 0.013)
for i in range(12):
    a = 0.642 + i * 0.36
    b = a + 0.36
    rod(
        O,
        "Lacquer",
        0xD58B3C,
        (2.509 + 0.008 * cos(i), a, 1.034),
        (2.509 + 0.008 * cos(i + 1), b, 1.034),
        0.056,
        9,
    )
for x in [1.947, 2.262]:
    rod(O, "Iron", brass, (x, 0.644, 0.171), (x, 4.938, 0.171), 0.013)
for i in range(8):
    y = 0.931 + i * 0.545
    x = 2.911 + 0.009 * sin(i)
    g = O.at(x, y, pi * 0.5 + 0.087 * sin(i))
    turn(
        g,
        "Iron",
        BLACK,
        0,
        0,
        0.053,
        [(0.149, 0), (0.172, 0.019), (0.059, 0.048), (0.045, 0.598), (0.121, 0.617)],
        12,
    )
    ring(g, "Iron", 0x292929, 0, 0, 0.306, 0.159, 0.013, 12)
    rod(g, "Iron", BLACK, (-0.159, 0, 0.306), (0.159, 0, 0.306), 0.009, 6)
    rod(g, "Iron", BLACK, (0, -0.159, 0.306), (0, 0.159, 0.306), 0.009, 6)
    for s in (-1, 1):
        path(
            g,
            "Iron",
            BLACK,
            [(0, 0, 0.636), (0.204 * s, 0, 0.617), (0.204 * s, -0.058, 0.833), (0.208 * s, -0.166, 0.833)],
            0.021,
            6,
        )
    turn(
        g, "Lacquer", 0x6E2233, 0, 0, 0.666, [(0.153, 0), (0.188, 0.018), (0.188, 0.064), (0.152, 0.084)], 14
    )
    shade(O, x, y, 0.061, 0.394, 0.391)
    if i % 2 == 0:
        menu = O.at(2.316, y, pi / 2 + 0.057 * cos(i))
        box(menu, "Lacquer", mahogany, 0, 0, 1.094, 0.309, 0.226, 0.026, 0.004)
        sign(menu, "flatMenu", 0, 0, 1.11, 0.286, 0.211, "Print", -pi / 2)
    else:
        sign(O.at(2.256, y, pi / 2), "offer", 0, 0, 1.084, 0.291, 0.114, "Print", -pi / 2)


def cutlery(g, x, y, z, colour=CHROME):
    turn(g, "Iron", colour, x, y, z, [(0.041, 0), (0.047, 0.104), (0.05, 0.122)], 10)
    for i in range(9):
        dx = ((i % 3) - 1) * 0.019
        dy = ((i // 3) - 1) * 0.019
        rod(
            g,
            "Lacquer",
            [0xEAD3A7, 0xEFE8DA, 0xD6BC90][i % 3],
            (x + dx, y + dy, z + 0.083),
            (x + dx * 1.37, y + dy * 1.41, z + 0.209 + (i % 4) * 0.011),
            0.0065,
            5,
        )


def condiments(f, x, y, z, steel=False):
    g = f.at(x, y)
    box(g, "Iron" if steel else "Lacquer", nickel if steel else 0x403321, 0, 0, z + 0.016, 0.232, 0.1, 0.032)
    for i, c in enumerate((0x894024, 0xD9D5AA, 0x844B31)):
        x1 = (i - 1) * 0.072
        turn(g, "Lacquer", c, x1, 0, z + 0.032, [(0.029, 0), (0.029, 0.082), (0.025, 0.103)], 7)
        turn(g, "Iron", 0x453030 if not steel else CHROME, x1, 0, z + 0.132, [(0.026, 0), (0.026, 0.029)], 7)


def kettle(f, x, y, z, colour, h=0.264):
    g = f.at(x, y, z=z)
    turn(g, "Iron", colour, 0, 0, 0, [(0.084, 0), (0.086, 0.024), (0.081, h - 0.042), (0.079, h - 0.03)], 12)
    turn(
        g,
        "Lacquer",
        0x422F28,
        0,
        0,
        h - 0.039,
        [(0.081, 0), (0.088, 0.019), (0.078, 0.031), (0.036, 0.043)],
        12,
    )
    rod(g, "Iron", colour, (-0.047, 0, h - 0.094), (-0.122, 0, h - 0.011), 0.024, 7, 0.014)
    path(
        g,
        "Iron",
        colour,
        [(0.067, 0, 0.046), (0.113, 0, 0.058), (0.122, 0, h - 0.041), (0.074, 0, h - 0.032)],
        0.014,
    )


def pans(g, start, z=0.933, iron=0x53483D):
    x = start
    turn(g, "Iron", BLACK, x, 0, z, [(0.135, 0), (0.14, 0.043)], 12)
    turn(
        g,
        "Iron",
        iron,
        x,
        0,
        z + 0.042,
        [(0.092, 0), (0.121, 0.031), (0.148, 0.112), (0.147, 0.127), (0.14, 0.127), (0.136, 0.104)],
        14,
    )
    rod(g, "Lacquer", 0xB86735, (x, 0, z + 0.146), (x, 0, z + 0.153), 0.128, 12)
    rod(g, "Iron", nickel, (x, -0.109, z + 0.138), (x - 0.025, -0.209, z + 0.173), 0.014)
    rod(g, "Oak", 0x59351F, (x - 0.019, -0.168, z + 0.167), (x - 0.028, -0.269, z + 0.203), 0.019)
    rod(g, "Iron", CHROME, (x, -0.158, z - 0.084), (x, -0.331, z - 0.084), 0.027, 7)


for i in range(4):
    y = 1.011 + i * 1.052
    f = O.at(1.927, y, pi / 2)
    cutlery(f, -0.194, 0, 1.082)
    condiments(f, -0.031, 0, 1.082)
    caddy(f, 0.187, 0.02, 1.082, 0xCDB386)
    box(f, "Wall", 0x483527, 0.376, 0.06, 1.134, 0.166, 0.114, 0.106)
    for t in (-1, 1):
        rod(f, "Iron", CHROME, (0.371 + t * 0.021, 0.066, 1.177), (0.371 + t * 0.026, 0.057, 1.273), 0.007, 5)
    if i in (1, 2):
        kettle(f, -0.356, -0.005, 1.082, 0xBEB7A2)
    else:
        for j in range(4):
            turn(
                f,
                "Iron",
                CHROME,
                -0.348,
                0,
                1.086 + j * 0.027,
                [(0.074, 0), (0.089, 0.024), (0.082, 0.03)],
                10,
            )
# Lined cooker wall and stainless extraction plenum.
wall(O.at(0.109, 4.947, pi / 2), -4.501, 0.113, CHROME, 0.622, 2.363, -0.014, 0.021, "Iron")
for i in range(6):
    y = 0.754 + i * 0.751
    box(O, "Iron", 0x938E83, 0.426, y, 0.467, 0.564, 0.733, 0.776)
    box(O, "Iron", CHROME, 0.426, y, 0.897, 0.624, 0.754, 0.083)
    if i < 4:
        pans(O.at(0.427, y, pi / 2), 0, 0.937)
    else:
        for j in range(3):
            box(O, "Iron", CHROME, 0.404, y + 0.176 * (j - 1), 1.038, 0.351, 0.166, 0.143, 0.013)
    if i < 4:
        box(O, "Iron", CHROME, 0.469, y, 2.083, 0.719, 0.768, 0.421)
        box(O, "Iron", nickel, 0.475, y, 2.351, 0.413, 0.468, 0.429)
        box(O, "Glow", day, 0.537, y, 1.863, 0.073, 0.561, 0.016)
    else:
        for k in range(2):
            h = 1.509 + k * 0.417
            box(O, "Iron", nickel, 0.333, y, h, 0.402, 0.728, 0.036)
            for j in range(2):
                box(O, "Iron", CHROME, 0.338, y + (j - 0.5) * 0.332, h + 0.095, 0.238, 0.279, 0.149)
                box(O, "Iron", nickel, 0.338, y + (j - 0.5) * 0.332, h + 0.17, 0.242, 0.283, 0.021)
# Protect spices at the service end with a small return pane.
pane(O, "Case", 0xCCDCDD, 1.84, 0.734, 1.212, 0.287, 0.256)
bottle(O, 2.264, 0.841, 1.081, MILK, 0xD9AA62, 0x4D5855, 0.031, 0.171, 8)


section("05 • Ramen fascia, gilt hexagon and shop door")
room(O, split, stair, 5.272, 2.721, 0.053, 0.493, 0x55514D, 0xE3D8BC, 0xA79D88, 0xE3DBCE)
wall(O, split, stair, 0x4A3831, 2.53, hem, 0.003, 0.239)
centre = (split + stair) / 2
length = stair - split
wall(O, split, stair, ink, 2.511, hem, -0.131, 0.264, "Iron")
lip(O, centre, -0.226, 3.221, length, 1.41, ink, depth=0.128, t=0.082)
# Keep the red ground continuous around the crest.
box(O, "Lacquer", 0xD42E38, centre, -0.124, 3.221, length - 0.129, 0.042, 1.288)
sign(O, "ramenGround", centre, -0.157, 3.221, 1.239, 1.262, "Lit")
sign(O, "split", 5.901, -0.168, 3.221, 3.281, 1.262, "Lit")
sign(O, "ramen", 10.226, -0.168, 3.221, 3.279, 1.262, "Lit")
badge = []
for i in range(6):
    a = tau * i / 6
    badge.append((centre + 0.584 * sin(a), -0.249, 3.222 + 0.586 * cos(a)))
add("Iron", 0x251E1A, [O(*p) for p in badge], [(5, 4, 3, 2, 1, 0)])
for i in range(6):
    u, v = badge[i - 1], badge[i]
    bar(O, "Iron", 0xE4AE56, u, v, 0.038, 0.122)
    rod(O, "Iron", 0xF8C675, (u[0], u[1] - 0.071, u[2]), (v[0], v[1] - 0.071, v[2]), 0.018, 6)
    a, b = [(centre + (p[0] - centre) * 0.914, p[1] - 0.008, 3.222 + (p[2] - 3.222) * 0.914) for p in (u, v)]
    rod(O, "Iron", 0xAE7842, a, b, 0.011, 5)
letters(O, "池袋", centre, -0.297, 3.389, 0.669, 0.301, 0xF4C878, 0.112, "Iron")
letters(O, "商店", centre, -0.297, 3.045, 0.669, 0.301, 0xF4C878, 0.112, "Iron")
for j in range(9):
    x = 4.549 + j * 0.878
    downspot(O, x, -0.578, 3.911, 0.079)
    box(O, "Iron", BLACK, x, -0.238, 3.871, 0.087, 0.029, 0.079)
    if j % 2 == 0:
        source(O, x, -0.507, 3.848, (x, -0.239, 3.197), 6, 0.482, (1, 0.779, 0.525), "Ramen / sign")


def panelled(a, b, n):
    x = (a + b) / 2
    wall(O, a, b, ink, -0.18, 0.842, 0.015, 0.189, "Iron")
    for i in range(n):
        w = (b - a) / n
        box(
            O,
            "Oak",
            [0x7D452E, 0x914E34, 0x874630, 0x904729][i % 4],
            a + w * (i + 0.5),
            0.017,
            0.493,
            w - 0.006,
            0.077,
            0.671,
        )
    window(O, a, b, 2, 0.074, 0.847, 2.448, 0x39302B, glass=0xA0B4B2)
    box(O, "Iron", BLACK, x, 0.039, 2.481, b - a, 0.214, 0.127)


panelled(4.359, 7.655, 26)
panelled(9.466, 11.53, 16)
for a, b in [(split, 4.358), (7.651, 8.456), (11.53, stair)]:
    wall(O, a, b, ink, -0.202, 2.57, -0.003, 0.257, "Iron")
# Narrow, single sliding front door with a pair of rollers and exposed pull.
window(O, 8.452, 9.464, 1, 0.115, 0.083, 2.369, 0x2D2724, glass=0xA0B6B2)
box(O, "Iron", ink, 8.952, 0.066, 2.466, 1.042, 0.211, 0.167)
box(O, "Iron", CHROME, 8.96, 0.073, 0.082, 1.071, 0.217, 0.021)
path(
    O,
    "Iron",
    BLACK,
    [(8.541, 0.072, 0.787), (8.54, -0.022, 0.844), (8.54, -0.022, 1.213), (8.541, 0.072, 1.291)],
    0.018,
)
sign(O, "handle", 8.651, 0.107, 1.017, 0.118, 0.062)
plaque(O, "hour", 8.048, -0.079, 1.167, 0.634, 1.723, "Print", 0x382E26, 0.086)
plaque(O, "food0", 9.943, 0.036, 1.721, 0.553, 0.834, "Print", 0x3A2821, 0.061)
sign(O, "food1", 10.967, 0.065, 1.427, 0.691, 0.979)
sign(O, "rice", 8.968, 0.103, 1.756, 0.327, 0.257)
box(O, "Twill", 0x423739, 8.967, 0.507, 0.067, 0.958, 0.681, 0.018)
for x in (5.145, 6.83):
    sign(O, "spice", x, 0.071, 1.067, 0.23, 0.121)
# Two burgundy valances on separate winders.
for l, r in [(4.253, 7.887), (8.004, 11.844)]:
    x, w = (l + r) / 2, r - l
    box(O, "Iron", 0xAD9984, x, -0.071, 2.569, w, 0.167, 0.093, 0.013)
    box(O, "Cotton", 0x942F44, x, -0.454, 2.505, w, 0.916, 0.035, pitch=0.132)
    box(O, "Iron", CHROME, x, -0.894, 2.469, w, 0.053, 0.052)
    grid(
        "Cotton",
        0x98364B,
        40,
        4,
        lambda u, v: O(
            l + w * u, -0.889 + 0.016 * sin(u * 37 + v * 2), 2.289 + v * 0.162 + 0.013 * sin(21 * u)
        ),
    )
    for u in (l + 0.043, r - 0.047):
        bar(O, "Iron", BLACK, (u, -0.891, 2.433), (u, 0.054, 2.356), 0.029)
    for j in range(5):
        u = l + w * j / 4
        box(O, "Lacquer", 0x983141, u, -0.898, 2.366, 0.009, 0.007, 0.159)


def pendant(x, y, z, cage=True):
    g = O.at(x, y, z=z)
    turn(g, "Iron", ink, 0, 0, 0, [(0.029, -0.072), (0.024, -0.012), (0.016, 0)], 8)
    turn(g, "Glow", bulb, 0, 0, 0, [(0.012, -0.167), (0.039, -0.143), (0.041, -0.107), (0.02, -0.059)], 8)
    if cage:
        for i in range(5):
            a = tau * i / 5
            pts = [
                (r * sin(a), r * cos(a), h)
                for r, h in [(0.019, -0.043), (0.073, -0.143), (0.049, -0.209), (0.031, -0.215)]
            ]
            path(g, "Iron", gold, pts, 0.0029, 4)
        ring(g, "Iron", brass, 0, 0, -0.143, 0.073, 0.0036, 10)
        ring(g, "Iron", brass, 0, 0, -0.214, 0.037, 0.0037, 9)


for r, y in enumerate([-0.797, -0.251]):
    n = 15 - r * 2
    step = 7.363 / (n - 1)
    for i in range(n):
        x = 4.351 + step * i
        pendant(x, y, 2.295 + 0.013 * r, r == 0)
        if i < n - 1:
            path(
                O,
                "Iron",
                0x4A3C32,
                [(x + j * step / 4, y, 2.299 - 0.084 * sin(pi * j / 4)) for j in range(5)],
                0.005,
                4,
            )
        rod(O, "Iron", ink, (x, y, 2.298), (x, y, 2.527), 0.011, 5)
        if r == 0 and i % 4 == 1:
            source(O, x, y, 2.186, (x, 0.174, 0.947), 12, 0.347, (1, 0.741, 0.421), "Ramen / lamp string")


section("06 • Ribbed lantern, menu easels and three waiting stools")
# Paper lantern envelope. A single wrap follows the turned radius, bands
# stand clear of the print. Cap and bottom have separate crimp plates.
lamp = O.at(11.53, -0.223)


def radius(t):
    return 0.144 + 0.099 * min(1.0, abs(sin(pi * t)) ** 0.5 * 1.79)


def print_skin(u, v):
    theta = (u - 0.5) * 2.935
    return lamp(radius(v) * sin(theta), -radius(v) * cos(theta), 0.344 + 1.451 * v)


grid("Lit", 0xFFFFFF, 20, 20, print_skin, "lantern")
for side in (-1, 1):
    grid(
        "Lacquer",
        0xF4E3C4,
        10,
        18,
        lambda u, v: lamp(
            radius(v) * sin(side * (1.465 + u * 1.677)),
            -radius(v) * cos(side * (1.465 + u * 1.677)),
            0.344 + 1.451 * v,
        ),
    )
for i in range(1, 24):
    v = i / 24
    ring(lamp, "Lacquer", 0xE3C8A7, 0, 0, 0.344 + 1.451 * v, radius(v) + 0.001, 0.0053, 18)
for h in [0.29, 1.778]:
    turn(lamp, "Iron", BLACK, 0, 0, h, [(0.148, 0), (0.146, 0.067)], 12)
path(lamp, "Iron", BLACK, [(0, 0, 1.794), (0, 0, 2.089), (0, 0.304, 2.089)], 0.025)
rod(lamp, "Iron", nickel, (-0.123, 0, 1.842), (0, 0, 1.914), 0.009)
rod(lamp, "Iron", nickel, (0.123, 0, 1.842), (0, 0, 1.914), 0.009)


def easel(x, name):
    g = O.at(x, -0.213)
    for side in (-1, 1):
        for s in (-1, 1):
            bar(g, "Iron", ink, (side * 0.248, 0.195 * s, 0.014), (side * 0.248, 0.021 * s, 1.053), 0.03)
            box(g, "Iron", BLACK, side * 0.248, 0.186 * s, 0.027, 0.046, 0.043, 0.047)
        rod(g, "Iron", nickel, (side * 0.248, -0.139, 0.339), (side * 0.248, 0.127, 0.345), 0.007)
        rod(g, "Iron", CHROME, (side * 0.247, 0, 0.939), (side * 0.281, 0, 0.939), 0.026, 8)
    box(g, "Iron", ink, 0, -0.097, 0.606, 0.534, 0.051, 0.858, 0.006, -0.167)
    sign(g, name, 0, -0.127, 0.612, 0.493, 0.811, "Print", -0.167)
    box(g, "Iron", BLACK, 0, 0, 1.032, 0.559, 0.073, 0.042)
    box(g, "Iron", BLACK, 0, -0.181, 0.054, 0.517, 0.037, 0.031)
    shade(O, x, -0.215, 0.007, 0.551, 0.461)


easel(7.236, "food0")
easel(10.287, "food1")
metal_stand(O, 4.506, -0.193, "curry1", 0.443, 0.836, 0.633, nickel, "Lit")
plaque(O, "bowls", 9.857, -0.123, 0.881, 0.447, 0.878, "Print", 0x6C4536, 0.127)
for i in range(3):
    x, y = 5.226 + i * 0.527, -0.189
    turn(O, "Lacquer", 0x543837, x, y, 0.421, [(0.159, 0), (0.169, 0.016), (0.151, 0.039)], 13)
    turn(O, "Iron", CHROME, x, y, 0.399, [(0.169, 0), (0.176, 0.014), (0.172, 0.03)], 13)
    for j in range(3):
        t = tau * j / 3
        path(
            O,
            "Iron",
            CHROME,
            [
                (x + sin(t) * 0.13, y + cos(t) * 0.13, 0.413),
                (x + sin(t) * 0.169, y + cos(t) * 0.169, 0.345),
                (x + sin(t) * 0.182, y + cos(t) * 0.182, 0.013),
            ],
            0.011,
            5,
        )
        turn(O, "Wall", BLACK, x + sin(t) * 0.182, y + cos(t) * 0.182, 0.009, [(0.02, 0), (0.02, 0.031)], 6)


section("07 • Three window tables, order station and ice water")
for x in (4.957, 6.73, 8.777, 10.973):
    for y in (0.71, 2.173):
        light(O, x, y, 2.704, 16, day, 0.068)
for x in (6.177, 9.824):
    box(O, "Iron", MILK, x, 1.487, 2.657, 0.765, 0.659, 0.119)
    box(O, "Iron", 0x615747, x, 1.487, 2.596, 0.587, 0.457, 0.034)
    for i in range(8):
        box(O, "Wall", 0xA49F8E, x, 1.289 + i * 0.055, 2.573, 0.597, 0.026, 0.021)
for x in (4.286, 11.835):
    box(O, "Oak", oak, x, 2.386, 0.567, 0.054, 4.519, 1.021)
    box(O, "Oak", 0x61412D, x, 2.386, 1.069, 0.108, 4.501, 0.059)
sign(O.at(4.35, 0.279, pi / 2), "revival", 1.448, -0.048, 1.734, 1.311, 1.154)
sign(O.at(11.769, 0.311, -pi / 2), "toppings", -1.719, -0.039, 1.767, 1.123, 0.627)


def booth(x, y):
    g = O.at(x, y)
    box(g, "Iron", BLACK, 0, 0, 0.382, 0.11, 0.824, 0.644)
    box(g, "Lacquer", 0x7D382B, 0, 0, 0.765, 0.636, 1.081, 0.068, 0.013)
    box(g, "Oak", 0x70442C, 0, 0, 0.711, 0.493, 0.978, 0.089)
    for s in [-1, 1]:
        box(g, "Oak", 0x683320, s * 0.526, 0, 0.244, 0.351, 1.094, 0.366)
        box(g, "Lacquer", 0xB32B2D, s * 0.526, 0, 0.428, 0.394, 1.116, 0.094, 0.028)
        box(g, "Oak", 0x7C4833, s * 0.706, 0, 0.571, 0.051, 1.157, 0.949)
        for j in range(9):
            box(g, "Oak", oak, s * 0.679, (j - 4) * 0.122, 0.796, 0.014, 0.114, 0.413)
    condiments(g, -0.132, -0.401, 0.801, True)
    cutlery(g, 0.109, -0.396, 0.802)
    caddy(g, 0.213, -0.248, 0.801, 0xE9C567)
    kettle(g, 0.184, 0.362, 0.802, 0x733D2E)
    sign(g.at(0.021, 0.023, pi / 2), "toppings", 0, 0, 0.805, 0.289, 0.168, "Print", -pi / 2)
    # A real empty ceramic bowl for spoons and a clean folded cloth.
    bowl(g, -0.157, 0.351, 0.801, 0xF2E7D6, 0.082, 0.042, n=10)
    for j in range(3):
        rod(g, "Wall", 0xDADCCC, (-0.137, 0.362, 0.809), (-0.203 + j * 0.018, 0.28, 0.928), 0.006, 5)
    box(g, "Cotton", 0xF4EBD4, 0.009, 0.461, 0.814, 0.119, 0.078, 0.032, 0.005)


for x in (5.108, 6.748, 10.331):
    booth(x, 0.808)
# Vending unit against the central pier. Customer faces south.
box(O, "Iron", 0xB4A99B, 8.028, 0.479, 0.901, 0.578, 0.476, 1.683, 0.022)
vend = O.at(8.028, 0.726, pi)
box(vend, "Iron", BLACK, 0, -0.021, 1.276, 0.493, 0.061, 0.689)
for i in range(5):
    for j in range(5):
        u = (j - 2) * 0.09
        z = 1.069 + i * 0.107
        box(
            vend,
            "Lacquer",
            [0xE6D2A6, 0xD6964D, 0x953E2B][(i + j // 2) % 3],
            u,
            -0.063,
            z,
            0.079,
            0.026,
            0.076,
        )
        box(vend, "Glow", 0xFFDA84, u, -0.079, z - 0.018, 0.039, 0.006, 0.007)
for x in (-0.103, 0.106):
    box(vend, "Iron", BLACK, x, -0.043, 0.772, 0.151, 0.066, 0.047)
sign(vend, "ticketing", 0, -0.018, 1.667, 0.483, 0.088)
box(vend, "Iron", CHROME, 0, -0.093, 0.559, 0.313, 0.17, 0.059)
box(vend, "Iron", BLACK, 0, -0.042, 0.638, 0.289, 0.062, 0.081)
# Water dispenser beside the window seat. Reach across the short side.
machine = O.at(11.482, 0.997, pi)
box(machine, "Oak", oak, 0, 0, 0.489, 0.581, 0.603, 0.833)
box(machine, "Iron", CHROME, 0, 0, 0.933, 0.608, 0.619, 0.064, 0.007)
box(machine, "Iron", nickel, 0, 0.143, 1.38, 0.462, 0.211, 0.817, 0.013)
box(machine, "Iron", ink, 0, -0.041, 1.627, 0.468, 0.379, 0.322, 0.015)
sign(machine, "water", 0, -0.234, 1.643, 0.351, 0.121)
box(machine, "Iron", CHROME, 0, -0.068, 1.019, 0.431, 0.306, 0.084)
for s in (-1, 1):
    u = s * 0.113
    rod(machine, "Iron", CHROME, (u, -0.147, 1.398), (u, -0.137, 1.521), 0.027, 7)
    turn(machine, "Case", 0xADB6AB, u, -0.145, 1.063, [(0.041, 0), (0.038, 0.132)], 9)
    box(machine, "Lacquer", 0x445D64, u, -0.241, 1.522, 0.13, 0.047, 0.049)


section("08 • Red stools, pine counter edge, condiments and half curtain")
start, stop = 4.378, 10.967
w = stop - start
x = (start + stop) / 2
box(O, "Wall", 0x26333A, x, 3.352, 0.469, w, 0.606, 0.799)
box(O, "Oak", oak, x, 3.269, 0.875, w + 0.047, 0.723, 0.078, 0.012)
box(O, "Lacquer", 0xBB7C40, x, 3.259, 0.924, w + 0.032, 0.719, 0.028)
box(O, "Oak", 0x754629, x, 3.382, 1.138, w, 0.124, 0.409)
box(O, "Iron", CHROME, x, 3.456, 1.371, w, 0.277, 0.061)
box(O, "Oak", oak, x, 3.117, 0.652, w, 0.327, 0.037)
for j in range(11):
    u = 4.698 + 0.591 * j
    y = 2.579
    turn(
        O,
        "Iron",
        BLACK,
        u,
        y,
        0.053,
        [(0.124, 0), (0.121, 0.021), (0.045, 0.061), (0.044, 0.491), (0.145, 0.529)],
        12,
    )
    turn(O, "Lacquer", 0xC52226, u, y, 0.575, [(0.154, 0), (0.17, 0.016), (0.171, 0.079), (0.149, 0.096)], 14)
    shade(O, u, y, 0.06, 0.322, 0.33)
    if j % 2 == 0:
        condiments(O, u, 3.228, 0.94, True)
        cutlery(O, u + 0.191, 3.217, 0.941)
        for k in range(3):
            t = u - 0.297 - k * 0.109
            if t < 4.422:
                continue
            turn(
                O,
                "Lacquer",
                [0xAB7251, 0xD3633D, 0xD4C591][k],
                t,
                3.439,
                1.4,
                [(0.045, 0), (0.047, 0.112), (0.043, 0.132)],
                8,
            )
            turn(O, "Lacquer", 0x8D1F24, t, 3.439, 1.526, [(0.051, 0), (0.051, 0.023)], 9)
        sign(O, "spice", u, 3.314, 1.219, 0.242, 0.094)
    else:
        kettle(O, u - 0.042, 3.199, 0.938, 0x665B4D)
        caddy(O, u + 0.157, 3.202, 0.938, MILK)
        sign(O, "last", u - 0.187, 3.314, 1.239, 0.181, 0.082)
    box(O, "Oak", 0x7F4D2C, u + 0.295, 3.144, 0.735, 0.018, 0.351, 0.173)
    if j in (2, 5, 8):
        box(O, "Iron", CHROME, u + 0.292, 3.144, 0.951, 0.049, 0.406, 0.033)
        box(O, "Case", 0xC7D8D4, u + 0.292, 3.144, 1.171, 0.011, 0.424, 0.417)
for i in range(10):
    u = 4.722 + i * 0.654
    box(O, "Cotton", [0xA62539, 0x9A293C][i % 2], u, 3.179, 2.137, 0.635, 0.037, 0.292, pitch=0.039)
    for side in [-1, 1]:
        box(O, "Cotton", rose, u + side * 0.214, 3.168, 2.299, 0.05, 0.049, 0.091)
    pendant(u + 0.037, 3.059, 2.109, False)
    rod(O, "Iron", ink, (u + 0.037, 3.059, 2.101), (u + 0.037, 3.059, 2.399), 0.009)
rod(O, "Iron", 0x5D493F, (4.317, 3.179, 2.329), (11.039, 3.179, 2.329), 0.016)
box(O, "Oak", 0x5C3A2A, x, 3.291, 2.464, w + 0.097, 0.532, 0.303)
plaque(O, "toppings", 8.806, 3.009, 2.461, 0.941, 0.487, "Print", soot, 0.123, 0.025)
plaque(O, "rice", 6.209, 3.008, 2.459, 0.624, 0.404, "Print", soot, 0.117, 0.023)
plaque(O, "bar", 10.143, 3.014, 2.45, 1.351, 0.227, "Print", soot, 0.149)

for x in (5.443, 7.531, 9.847):
    source(O, x, 2.623, 2.12, (x, 3.318, 0.98), 15, 1.1, (1, 0.827, 0.644), "Ramen / counter")

section("09 • Noodle boiler, vent hoods and order pass")
for j in range(8):
    x = 4.81 + j * 0.853
    box(O, "Iron", nickel, x, 4.869, 0.482, 0.823, 0.556, 0.802)
    box(O, "Iron", CHROME, x, 4.864, 0.905, 0.846, 0.583, 0.063)
    for d in (-1, 1):
        box(O, "Iron", 0x696862, x + 0.182 * d, 4.578, 0.688, 0.089, 0.046, 0.027)
    if j < 5:
        box(O, "Iron", nickel, x, 4.895, 1.422, 0.845, 0.091, 0.969)
        box(O, "Iron", CHROME, x, 4.82, 2.141, 0.858, 0.771, 0.573)
        box(O, "Iron", 0x6D6A62, x, 4.753, 2.496, 0.497, 0.453, 0.475)
        for k in range(4):
            box(O, "Iron", 0x827368, x, 4.408, 2.037 + k * 0.052, 0.613, 0.051, 0.019)
        box(O, "Glow", day, x, 4.571, 1.848, 0.649, 0.073, 0.016)
        if j < 3:
            turn(
                O,
                "Iron",
                CHROME,
                x,
                4.747,
                0.946,
                [(0.191, 0), (0.213, 0.021), (0.213, 0.341), (0.226, 0.347), (0.223, 0.372)],
                12,
            )
            turn(O, "Lacquer", 0xC69055, x, 4.747, 1.321, [(0.207, 0), (0.207, 0.004)], 12)
            for s in (-1, 1):
                box(O, "Iron", BLACK, x + 0.233 * s, 4.744, 1.232, 0.096, 0.147, 0.042)
        else:
            for k in [-1, 1]:
                t = x + 0.196 * k
                turn(O, "Iron", 0x787169, t, 4.758, 0.923, [(0.102, 0), (0.119, 0.069)], 11)
                ring(O, "Iron", CHROME, t, 4.758, 0.997, 0.121, 0.015, 10)
                rod(O, "Oak", oak, (t, 4.642, 0.992), (t + 0.054, 4.567, 1.343), 0.023, 7)
    elif j < 7:
        for t in (-1, 1):
            for i in range(4):
                bowl(O, x + t * 0.189, 4.748, 0.939 + 0.044 * i, 0xE8D7BD, 0.136, 0.083, n=9)
    else:
        box(O, "Iron", nickel, x, 4.812, 1.433, 0.699, 0.513, 0.958)
        box(O, "Iron", 0x313437, x, 4.536, 1.582, 0.526, 0.054, 0.336)
    if j % 2:
        source(O, x, 4.118, 2.459, (x, 4.776, 1.124), 20, 0.614, (1, 0.957, 0.864), "Ramen / kitchen")
        light(O, x, 4.118, 2.711, 0, day)
for j in range(3):
    x = 5.631 + 2.03 * j
    kettle(O, x, 3.468, 1.4, 0x75624D, 0.34)
    bowl(O, x + 0.315, 3.447, 1.402, 0xF2EFE3, 0.127, 0.073, n=11)


section("10 • Narrow eastern entrance to the second floor")
room(O, stair, W - 0.019, 5.247, 2.538, 0.047, 0.349, 0xA59886, 0xE5DFCF, well=(1.232, 4.058))
shutter(O, stair + 0.031, W - 0.039, 0.072, 2.48, 0xB0AFA7, True)
wall(O, stair, W, clay, 2.567, hem, 0.006, 0.228)
plaque(O, "karada", 12.472, -0.193, 2.782, 0.888, 0.193, "Print", clay, 0.208)
light(O, 12.448, 0.765, 2.528, 22, day)
sign(O.at(12.848, 0.785, -pi / 2), "coupon", 0, -0.032, 1.621, 0.551, 0.403)
for i in range(13):
    h = 0.226 + i * 0.174
    y = 0.742 + i * 0.253
    box(O, "Wall", 0xC0BAB0, 12.456, y, h * 0.5, 0.837, 0.268, h)
    box(O, "Iron", 0x907D6C, 12.457, y - 0.105, h, 0.839, 0.031, 0.008)
box(O, "Wall", 0xB6B3AB, 12.443, 4.506, 1.149, 0.819, 1.243, 2.288)
for x in (12.113, 12.778):
    rod(O, "Iron", CHROME, (x, 0.695, 1.039), (x, 3.796, 3.126), 0.021)
    for j in (0, 5, 11):
        y = 0.758 + j * 0.253
        rod(O, "Iron", CHROME, (x, y, 0.218 + j * 0.174), (x, y, 1.083 + j * 0.174), 0.014, 6)
box(O, "Twill", 0x82422B, 12.449, 0.361, 0.051, 0.817, 0.434, 0.016)
