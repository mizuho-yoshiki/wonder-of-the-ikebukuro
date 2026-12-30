"""Ikebukuro 2-3-1, stone gallery. Office and consultation rooms borrow daylight
from the glazed south face. Roof sign and upper parapet follow survey tile 405.
"""

from math import pi, cos, sin, tau
from architecture import H, W, frame, wall, room, light, plaque, seal, window, entry, day, steel, vent
from model import O, box, rod, turn, section, sign, letters, set_finish, source

views = {
    "front": ((11.9, -24.9, 2.84), (4.13, 4.59, 17.89), 63),
    "side": ((4.832, -1.229, 1.684), (1.185, 1.285, 1.233), 56),
    "inside": ((4.217, 1.017, 1.658), (3.506, 5.769, 1.714), 64),
    "detail": ((2.72, -4.62, 1.57), (4.13, 1.47, 1.561), 69),
}
set_finish("Lacquer", roughness=0.18, metallic=0.16)
set_finish("Iron", roughness=0.318, metallic=0.598)
slate = 0x4C4B4A
smoke = 0x3D454D
black = 0x15171A
ink = 0x34363B
cream = 0xD0C6B5
tile = 0xABA199
badge = 0xBE9635
azure = 0x083E88
gold = 0xF1CB36
warm = 0xFFE0A6
side, run = frame(1)
west, return_width = frame(2)
section("01 • Polished slabs, specimen stone and gilt header")
room(O, 0.041, 8.184, 8.95, 3.206, 0.048, 0.692, 0x504F4D, 0xDAD6C7, 0xD2C9B6, 0xDDDBD1)
for a, b in [(0, 0.461), (5.336, W)]:
    wall(O, a, b, tile, -0.202, 3.728, -0.015, 0.196)
    seal(O, a, b, 0, 3.698, -0.016, 0x635F5B, 0.637, 0.615)
wall(O, 0.46, 5.339, tile, 2.847, 3.733, 0.019, 0.21)
seal(O, 0.46, 5.339, 2.863, 3.708, 0.018, 0x747067, 0.664, 0.478)
wall(O, 0.467, 5.329, 0x605B53, -0.204, 0.046, 0.021, 0.355)
wall(O, 0.475, 5.323, 0xCCC5B6, 0.048, 0.066, 0.021, 0.382, "Lacquer")
window(O, 0.475, 3.116, 1, 0.379, 0.072, 2.839, 0xB3A395, glass=0xC4C9BD)
entry(O, 3.12, 5.317, 0.371, 2.84, 0xBAAD95, True, False)
box(O, "Iron", 0xDBD6CE, 4.218, 0.141, 2.725, 2.217, 0.383, 0.229, 0.007)
letters(O, "須藤石材株式会社", 4.22, -0.059, 2.721, 1.811, 0.134, badge, 0.033, "Iron")
for a, b in [(0.463, 3.115), (3.11, 5.32), (5.341, W)]:
    box(O, "Iron", 0x393739, (a + b) * 0.5, 0.055, 0.007, b - a, 0.142, 0.073, 0.004)
plaque(O, "omoi", 6.808, -0.042, 1.42, 2.866, 2.568, "Print", black, 0.18, 0.027)
# Spotlights recessed in the alcove and lined up behind the glass.
wall(O, 0.668, 3.1, 0x454A42, 0.056, 3.2, 1.658, 0.125)
wall(O, 0.483, 3.07, 0xE8DBBE, 2.849, 2.994, 0.376, 1.336)
wall(O, 2.984, 3.09, 0x355241, 0.066, 2.845, 0.421, 1.314)
for x in [1.01, 1.72, 2.54]:
    light(O, x, 0.79, 2.835, 27)
box(O, "Lacquer", 0x524A40, 1.731, 1.067, 0.128, 2.421, 1.126, 0.156, 0.009)
for j in range(5):
    x = 0.726 + j * 0.464
    box(O, "Iron", steel, x, 0.533, 0.239, 0.126, 0.088, 0.066, 0.006)
    rod(O, "Glow", day, (x, 0.523, 0.253), (x, 0.586, 0.343), 0.037, 10)
    rod(O, "Iron", 0x746B5A, (x, 0.521, 0.233), (x, 0.567, 0.302), 0.044, 10)


# Contrasting polished granite. In the left-hand window of the office
# a low dark specimen sits next to the taller, paler stone. The little
# vessels are actually on the shelf, in front of the riser.
def grit(x, y, z, w, h, c, seed):
    # Only the cut faces have visible aggregate. Independent of the random
    # stream used by the building. No photographic texture on a flat card.
    from random import Random

    r = Random(seed)
    for i in range(round(w * h * 665)):
        size = r.uniform(0.003, 0.011)
        u = x + r.uniform(-w * 0.48, w * 0.48)
        v = z + r.uniform(-h * 0.48, h * 0.48)
        box(O, "Lacquer", r.choice(c), u, y - 0.0009, v, size, 0.0024, size * r.uniform(0.46, 1.133))


def polish(x, tone, rise):
    smooth = 0x3A3D43 if tone == 0x25292A else 0x98908A
    fleck = [0x41413E, 0x515150, 0x202025] if tone == 0x25292A else [0x9B968F, 0xB3AAA3, 0xC3C1BB]
    levels = [
        # width, depth, centre, height, edge radius
        (0.965, 0.934, 1.114, 0.141, 0.014),
        (0.984, 0.921, 1.106, 0.039, 0.014),
        (0.891, 0.809, 1.136, 0.123, 0.009),
        (0.76, 0.507, 1.269, 0.109, 0.006),
        (0.611, 0.446, 1.276, 0.087, 0.021),
        (0.397, 0.371, 1.287, rise, 0.011),
    ]
    bottom = 0.206
    for index, (w, d, y, h, b) in enumerate(levels):
        box(O, "Lacquer", tone if index != 1 else smooth, x, y, bottom + 0.5 * h, w, d, h, b)
        if index == 5:
            grit(x, y - 0.5 * d, bottom + 0.5 * h, w - 0.023, h - 0.021, fleck, int(x * 101))
        bottom += h
    # The top, chamfered lip, recessed well and separate incense rail.
    box(O, "Lacquer", smooth, x, 1.287, bottom + 0.012, 0.396, 0.369, 0.024, 0.011)
    for dx in [-0.298, 0.298]:
        turn(
            O,
            "Lacquer",
            tone,
            x + dx,
            0.887,
            0.509,
            [
                (0.073, 0),
                (0.077, 0.026),
                (0.059, 0.038),
                (0.063, 0.171),
                (0.079, 0.184),
                (0.079, 0.201),
                (0.051, 0.201),
                (0.051, 0.137),
            ],
            14,
            False,
        )
        turn(
            O,
            "Iron",
            0x757571,
            x + dx,
            0.887,
            0.646,
            [(0.053, 0), (0.053, 0.044), (0.059, 0.057), (0.048, 0.057)],
            14,
        )
    box(O, "Lacquer", tone, x, 0.873, 0.544, 0.321, 0.198, 0.07, 0.012)
    turn(
        O, "Iron", 0x7F827E, x, 0.873, 0.58, [(0.059, 0), (0.081, 0.009), (0.079, 0.019), (0.047, 0.019)], 18
    )
    for k in [-1, 1]:
        box(O, "Iron", 0x979189, x + 0.111 * k, 0.833, 0.602, 0.027, 0.04, 0.048, 0.004)
    rod(O, "Iron", steel, (x - 0.144, 0.832, 0.625), (x + 0.144, 0.832, 0.625), 0.007, 10)


polish(1.374, 0x25292A, 0.571)
polish(2.412, 0xB0ACA5, 0.816)
for j in range(10):
    x = 0.754 + 0.092 * sin(1.7 * j)
    y = 0.988 + 0.114 * cos(1.7 * j)
    r = 0.016 + j * 0.001
    z = 0.46 + 0.021 * j
    rod(O, "Wall", 0x3D6631, (0.754, 0.989, 0.363), (x, y, z), 0.004)
    for n in range(5):
        a = n * tau / 5 + j * 0.47
        box(
            O.at(x, y, a),
            "Cotton",
            0xF2D577 if j % 3 == 0 else 0xFDF4DC,
            r * 0.77,
            0,
            z + 0.031,
            r * 1.087,
            r * 0.68,
            r * 0.55,
            0.006,
            pitch=0.31,
        )
    turn(
        O,
        "Cotton",
        [0xFFCD59, 0xFFF1E5, 0xFBF0BC][j % 3],
        x,
        y,
        z,
        [(r * 0.3, 0), (r, 0.03), (r * 0.57, 0.06)],
        9,
    )
turn(O, "Iron", badge, 0.754, 0.989, 0.206, [(0.083, 0), (0.076, 0.031), (0.057, 0.192), (0.069, 0.208)], 14)
plaque(O, "ad", 1.772, 1.583, 2.062, 1.372, 0.741, "Lit", ink, 0.084, 0.026)
box(O, "Twill", 0x332D29, 4.189, 1.031, 0.064, 1.817, 0.873, 0.019, 0.006)

section("02 • Timber grille, woven pendants and sample wall")
# Recessed slatted false ceiling with cut-out lights.
for j in range(25):
    box(O, "Oak", 0x372B22, 0.319 + j * 0.314, 3.39, 3.129, 0.114, 4.862, 0.143, 0.005)
for x in [1.432, 3.891, 6.173]:
    for y in [1.911, 5.887, 8.125]:
        light(O, x, y, 3.018 if y < 5.821 else 3.157, 18, day)


# Display stands behind the sample stone. Photos are represented by original landscape prints.
def racks(f, x, y, count):
    w = count * 0.299 + 0.083
    box(f, "Oak", 0x372D25, x, y - 0.071, 0.166, w - 0.105, 0.246, 0.232, 0.007)
    box(f, "Oak", 0x483A30, x, y, 1.3, w, 0.131, 2.366, 0.015)
    box(f, "Oak", 0x392B21, x, y - 0.12, 2.574, w + 0.03, 0.377, 0.214)
    box(f, "Glow", warm, x, y - 0.28, 2.458, w - 0.042, 0.047, 0.021)
    for dx in [-1, 1]:
        box(f, "Oak", 0x48392E, x + dx * (w / 2 - 0.018), y - 0.118, 1.341, 0.036, 0.368, 2.279, 0.004)
    for h in [0.364, 0.784, 1.204, 1.624]:
        box(f, "Oak", 0x352C25, x, y - 0.174, h, w, 0.277, 0.043, 0.005)
        box(f, "Iron", steel, x, y - 0.304, h + 0.042, w, 0.018, 0.051, 0.002)
    for j in range(3):
        for i in range(count):
            t = x + 0.299 * (i - 0.5 * (count - 1))
            box(
                f,
                "Cotton",
                [0xD6CFC5, 0xBCBCB1, 0xDFDFE5][(i + j) % 3],
                t,
                y - 0.189,
                0.539 + j * 0.42,
                0.226,
                0.088,
                0.307,
                0.003,
            )
            sign(f, "fly" + str((i + 3 * j) % 4), t, y - 0.237, 0.539 + j * 0.42, 0.223, 0.307)
            for dz in [-0.126, -0.117, -0.108]:
                box(f, "Cotton", 0xDED7C8, t + 0.109, y - 0.178, 0.539 + j * 0.42 + dz, 0.011, 0.087, 0.004)
    n = count // 2
    for i in range(n):
        px = x + 0.584 * (i - 0.5 * (n - 1))
        for k in range(2):
            plaque(
                f,
                "park" + str((i + 2 * k) % 3),
                px,
                y - 0.155,
                1.855 + k * 0.36,
                0.545,
                0.318,
                "Print",
                0x8E8371,
                0.091,
            )


racks(O, 2.456, 8.587, 10)
racks(O.at(0.222, 6.15, pi / 2), 0, 0, 6)
# The black grid beside the waiting table looks into the little meeting
# room, above a plastered half wall. It is not a product rack.
wall(O, 5.04, 5.168, 0xB3B3A8, 0.03, 0.924, 2.121, 4.157)
wall(O, 5.04, 5.168, 0xB3B3A8, 2.501, 3.2, 2.121, 4.157)
g = O.at(5.104, 2.121, pi * 0.5)
for u in [0, 3.84]:
    wall(g, u, u + 0.317, 0xB3B3A8, 0.924, 2.501, -0.064, 0.128)
window(g, 0.317, 3.84, 4, -0.005, 0.924, 2.501, ink, glass=0x677975)
for z in (1.443, 1.968):
    box(g, "Iron", ink, 2.078, -0.005, z, 3.52, 0.112, 0.047, 0.004)


def chair(f):
    box(f, "Lacquer", ink, 0, 0, 0.499, 0.472, 0.48, 0.087, 0.02)
    box(f, "Lacquer", black, 0, 0.236, 0.709, 0.465, 0.061, 0.431, 0.024)
    for x in [-0.192, 0.192]:
        for y in [-0.208, 0.208]:
            rod(f, "Iron", steel, (x, y, 0.048), (x, y, 0.469), 0.015)
        rod(f, "Iron", steel, (x, -0.219, 0.06), (x, 0.219, 0.06), 0.015)


for y in (3.109, 4.837):
    chair(O.at(3.21, y, pi if y < 4 else 0.086))
turn(
    O,
    "Iron",
    0x80765B,
    3.161,
    3.967,
    0.049,
    [(0.282, 0), (0.272, 0.03), (0.059, 0.082), (0.035, 0.144), (0.031, 0.704)],
    20,
)
turn(O, "Oak", 0x503D2C, 3.161, 3.967, 0.749, [(0.493, 0), (0.498, 0.01), (0.498, 0.031), (0.486, 0.047)], 32)
turn(O, "Lacquer", cream, 3.161, 3.967, 0.796, [(0.044, 0), (0.069, 0.119), (0.037, 0.173)], 12)
for j in range(6):
    h = 0.982 + j * 0.022
    p = (3.161 + 0.161 * sin(j * 2.391), 3.967 + 0.162 * cos(j * 2.391), h)
    rod(O, "Wall", 0x546034, (3.16, 3.967, 0.934), p, 0.005)
    turn(O, "Cotton", 0xE9CE5F, *p, [(0.025, 0), (0.047, 0.022), (0.04, 0.051)], 9)
# Irregular openwork skins around the round light sources.
for x, y, z, r in [(3.269, 3.759, 2.052, 0.304), (2.39, 5.609, 2.279, 0.222)]:
    rod(O, "Iron", ink, (x, y, z), (x, y, 3.204), 0.007)
    turn(
        O,
        "Glow",
        warm,
        x,
        y,
        z,
        [(0.076 * cos((t - 3) * pi / 6), 0.076 * sin((t - 3) * pi / 6)) for t in range(7)],
        13,
    )
    for j in range(24):
        a = tau * j / 24
        b = 0.68 + 0.879 * sin(j * 0.92)

        def point(i):
            t = tau * i / 22
            u = r * sin(t) * cos(b)
            v = r * cos(t)
            return (x + cos(a) * u - sin(a) * v, y + sin(a) * u + cos(a) * v, z + r * sin(t) * sin(b))

        for i in range(22):
            rod(O, "Cotton", 0xF8E3C3, point(i), point(i + 1), 0.0039, 4)
    source(O, x, y, z, (x, y, 0.72), 16, 0.32, (1, 0.805, 0.561), "Paper")
section("03 • Consultation room")
for x in (5.937, 7.488):
    for y in (3.061, 3.854, 4.618):
        chair(O.at(x, y, -pi * 0.5 if x > 6 else pi * 0.5))
for j, y in enumerate([3.282, 4.401]):
    box(O, "Oak", 0xC09259, 6.718, y, 0.76, 1.007, 1.119, 0.053, 0.012)
    box(O, "Lacquer", ink, 6.718, y, 0.791, 0.632, 0.778, 0.009, 0.003)
    for x in [6.314, 7.139]:
        for d in [-0.431, 0.431]:
            box(O, "Iron", ink, x, y + d, 0.391, 0.059, 0.056, 0.681)
    # Movable acrylic screen in a chrome foot, binder samples and a pen.
    box(O, "Glass", 0xCDDAD4, 6.718, y, 1.139, 0.009, 0.894, 0.66)
    for v in (y - 0.377, y + 0.377):
        box(O, "Iron", steel, 6.718, v, 0.802, 0.147, 0.06, 0.016, 0.004)
        for clip in [-1, 1]:
            box(O, "Iron", steel, 6.718 + 0.011 * clip, v, 0.828, 0.012, 0.034, 0.061, 0.003)
    if j == 0:
        box(O, "Cotton", 0xBDADA0, 6.543, y - 0.055, 0.809, 0.237, 0.339, 0.021, 0.004)
        # A sample stone inset into its own white holder.
        for i in range(3):
            box(
                O,
                "Lacquer",
                [0x272A2E, 0x6C6260, 0xA49C96][i],
                6.541,
                y - 0.158 + 0.101 * i,
                0.833,
                0.174,
                0.089,
                0.027,
                0.004,
            )
        rod(O, "Iron", badge, (6.953, y - 0.122, 0.801), (6.961, y + 0.044, 0.801), 0.006)
    else:
        turn(O, "Lacquer", cream, 6.327, y + 0.374, 0.787, [(0.037, 0), (0.048, 0.083), (0.052, 0.091)], 14)
        for n in range(15):
            a = n * 2.399
            v = (6.327 + 0.076 * cos(a), y + 0.374 + 0.076 * sin(a), 0.927 + 0.0035 * n)
            rod(O, "Wall", 0x5A7432, (6.327, y + 0.374, 0.871), v, 0.003)
            box(
                O.at(*v[:2], a),
                "Cotton",
                0x447335 if n % 2 else 0x799543,
                0,
                0,
                v[2],
                0.056,
                0.025,
                0.011,
                0.004,
            )
    rod(O, "Iron", ink, (6.716, y, 2.107), (6.716, y, 3.206), 0.006)
    for i in range(3):
        turn(O, "Glow", warm, 6.716, y, 2.057 + 0.07 * i, [(0.153 + 0.051 * i, 0), (0.059, 0.106)], 15)
wall(O, 5.179, 8.06, 0x5B6870, 0.048, 3.167, 5.818, 0.118)
window(O, 5.193, 8.052, 4, 5.773, 0.073, 2.752, 0x71685A, 2.342)


section("04 • Granite pilasters and dark spandrels")


# Lobby transom, central piers and the narrow showcase column on the right.
def curtain(f, a, b, z, top, n):
    for j in range(n):
        l = a + (b - a) * j / n
        r = l + (b - a) / n
        c = [0x47515C, 0x404B56, 0x374853, 0x535760][j % 4]
        wall(f, l, r, c, z, top, 0.169, 0.098, "Upper_Wall")
        box(f, "Iron", steel, l, 0.095, (z + top) * 0.5, 0.056, 0.172, top - z)
    for h in (z, top - 0.06):
        box(f, "Iron", steel, (a + b) * 0.5, 0.071, h + 0.03, b - a, 0.174, 0.059)


for a, b in [(0, 0.382), (5.247, 5.813), (W - 0.244, W)]:
    wall(O, a, b, tile, 3.719, H, -0.014, 0.389)
    seal(O, a, b, 3.729, H, -0.017, 0x71665B, 0.4, 0.996)
for a, b in [(0.377, 5.261), (5.803, W - 0.233)]:
    curtain(O, a, b, 3.717, 6.273, 3 if a < 2 else 1)
    wall(O, a, b, tile, 6.273, 7.927, 0.001, 0.296)
    seal(O, a, b, 6.274, 7.878, -0.002, 0x84807A, 0.664, 0.618)
    for j in range(6):
        h = 7.927 + 3.034 * j
        curtain(O, a, b, h, h + 2.118, 3 if a < 1 else 1)
        wall(O, a, b, 0x242B35, h + 2.118, h + 3.035, 0.078, 0.263)
        box(O, "Iron", steel, (a + b) * 0.5, 0.045, h + 2.188, b - a, 0.085, 0.042)
for i in [0, 1]:
    y = 26.131 + (H - 26.131) * i * 0.5
    step = (H - 26.131) * 0.5
    curtain(O, 0.316, 5.316, y, y + step * 0.45, 3)
    wall(O, 0.301, 5.379, tile, y + step * 0.445, y + step, -0.002, 0.39)
    seal(O, 0.313, 5.372, y + step * 0.451, y + step, -0.004, 0x807C79, 0.648, 0.754)
    curtain(O, 5.794, W - 0.239, y, y + step, 1)
for z in [3.8, 7.93, 26.17, 29.31]:
    box(O, "Iron", 0x9F8F83, W * 0.5, -0.015, z, W, 0.116, 0.094)
plaque(O, "consult", 5.524, -0.166, 15.10, 0.766, 12.92, "Print", 0xB6AEA3, 0.148)
plaque(O, "stoneType", 5.524, -0.166, 23.197, 0.769, 3.18, "Print", 0xC6BEB3, 0.149)
for z in (4.658, 8.723, 11.722):
    plaque(O, "ad", 6.917, -0.173, z, 2.106, 1.238, "Print", steel, 0.231)
# Stone return along the side street, contrasting ventilation grills.
wall(side, 0.015, run, tile, -0.201, 3.715, -0.002, 0.29)
seal(side, 0.217, run, 0, 3.714, -0.005, 0x6D6966, 0.62, 0.559)
for j in range(3):
    vent(side, 3.762 + 1.004 * j, -0.004, 2.361, 0.887, 0.671)
wall(west, 0, return_width, 0x786D6B, -0.18, H, 0.005, 0.192)
for j in range(9):
    z = 3.726 + (H - 3.726) * j / 9
    h = (H - 3.726) / 9
    curtain(side, 0.019, 2.1, z, z + h, 1)
    wall(side, 2.096, run, tile, z, z + h, 0.004, 0.219)
    for x in (3.429, 5.838, 8.085):
        wall(side, x - 0.611, x + 0.611, 0x524F51, z + 0.665, z + 2.36, -0.009, 0.053, "Upper_Wall")
        for d in [-0.617, 0, 0.617]:
            box(side, "Iron", steel, x + d, -0.026, z + 1.507, 0.052, 0.081, 1.741)
        box(side, "Iron", steel, x, -0.039, z + 0.653, 1.316, 0.129, 0.055)
    for i in range(10):
        box(side, "Wall", 0x716961, 2.13 + i * 0.831, -0.001, z + h * 0.5, 0.017, 0.017, h)
    box(side, "Wall", 0x726761, (run + 2.08) * 0.5, -0.004, z + 0.069, run - 2.08, 0.023, 0.025)
wall(side, 0.067, 2.078, 0x414D55, 2.71, 3.728, -0.019, 0.045)
for z in (4.658, 8.723, 11.722):
    plaque(side, "ad", 1.104, -0.144, z, 2.014, 1.238, "Print", steel, 0.209)

section("05 • Blue corner crest and roof plant")
# PLATEAU's two vertical sign faces are narrower than the parapet.
for k in (3, 4):
    f, w = frame(k)
    for i, (lo, hi, c) in enumerate(
        [(H, H + 1.12, 0xCBD3D7), (H + 1.12, H + 9.47, azure), (H + 9.47, H + 10.65, gold)]
    ):
        wall(f, 0, w, c, lo, hi, 0.001, 0.947, "Lacquer")
        box(f, "Iron", 0xA6A6A6, w * 0.5, -0.009, lo + 0.018, w, 0.057, 0.046)
    wall(f, 0, w, 0x193469, H + 4.703, H + 4.787, -0.011, 0.061)
    at = w - 1.577 if k == 3 else 1.517
    wall(f, at - 1.02, at + 1.02, 0x103578, H + 1.104, H + 9.482, -0.063, 0.131)
    for i, char in enumerate("須藤石材"):
        letters(f, char, at, -0.156, H + 8.391 - 1.994 * i, 1.573, 1.578, 0xEFEBDC, 0.235)
    for x in [at - 0.297, at + 0.297]:
        box(f, "Iron", ink, x, 0.496, H + 0.587, 0.071, 0.76, 0.039)
