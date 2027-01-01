"""池袋岸野ビル, stationery shop and phone showroom on a three-sided survey.

The corner door is square to the splay. The long window and the check-in
aisle meet that door obliquely without a second wall bisecting the shop.
"""

from math import cos, pi, sin, tau
from architecture import (
    H,
    W,
    blade,
    day,
    entry,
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
    ellipse,
    grid,
    letters,
    pane,
    path,
    rod,
    section,
    set_finish,
    shade,
    sign,
    source,
    turn,
)
from handset import handset
from service_tools import pinpad, receipt
from kaname_north import (
    BLACK,
    CHROME,
    MILK,
    downspot,
    metal_stand,
    polygon_floor,
    typeface,
)

typeface("kishino")
corner, width = frame(1)
east, length = frame(2)
split = 6.10
hem = 3.449
views = {
    "front": ((26.51, -19.41, 2.61), (9.67, 5.844, 12.728), 57),
    "detail": ((8.893, -9.055, 1.692), (8.056, 0.954, 2.716), 48),
    "orange": ((4.041, -4.637, 1.619), (3.131, 0.185, 1.693), 47),
    "paper": ((3.299, -1.461, 1.596), (2.713, 1.194, 1.168), 62),
    "ink": ((4.176, 0.281, 1.555), (3.356, 4.159, 1.415), 65),
    "chamfer": (corner(2.119, -3.082, 1.594), corner(2.016, 0.452, 1.711), 61),
    "shop": (corner(1.967, -1.163, 1.696), corner(1.655, 3.804, 1.413), 64),
    "display": ((11.882, -2.91, 1.691), (11.344, 1.541, 1.391), 49),
    "east": (east(9.394, -9.041, 1.794), east(10.637, 0.333, 2.85), 49),
    "islands": ((14.842, 3.372, 1.748), (10.822, 5.582, 1.385), 55),
}

set_finish("Iron", roughness=0.244, metallic=0.674)
set_finish("Lacquer", roughness=0.251, metallic=0.147)
set_finish("Glass", roughness=0.149, metallic=0.23)
red = 0xBC243C
oxblood = 0x7C292D
blue = 0x285989
orange = 0xE27C3B
mustard = 0xE8AA4B
paper = 0xF1E9D5
mint = 0x72A9A3
graphite = 0x323336
ink = 0x282522
soot = 0x423B32
bronze = 0x78574C
stone = 0x866350
milk = 0xE5DED1
nickel = 0xAAA99E
brass = 0xAC805D
charcoal = 0x48413A
wood = 0x9A7257
cream = 0xEFD5B2
plaster = 0xD5D1C2
warm = 0xFFDFB2


section("01 • Long dark ribbon windows, inset third level and splayed corner")
# Six visible rows over the retail level. The third row of the building
# sits behind the deep cream-coloured brow. Keep the same bay rhythm at
# the two changes of direction without stretching the centre windows.
levels = [
    (hem, 4.631, 6.96, 7.092),
    (7.092, 8.295, 10.364, 10.582),
    (10.582, 12.337, 14.241, 14.346),
    (14.346, 16.186, 17.969, 18.094),
    (18.094, 19.953, 21.706, 21.825),
    (21.825, 23.557, 25.192, H),
]
for fi, (f, w, n) in enumerate(((O, W, 15), (corner, width, 5), (east, length, 20))):
    step = w / n
    for j, (base, lo, hi, cap) in enumerate(levels):
        y = 0.23 if j == 1 else 0.025
        pigment = [0xDAD6C8, 0xD3CFC1, 0xD7D1C0][fi]
        if fi == 1:
            pigment = 0xCAC9BF
        # Broad pale spandrels and a weathered drip edge.
        box(
            f,
            "Wall",
            pigment,
            w / 2,
            0.167,
            (base + lo) / 2,
            w,
            0.334,
            lo - base,
            wear={"fade": 0.621, "floor": base, "strength": 0.101, "tint": 0x9D9484},
        )
        if j < 5:
            wall(f, 0, w, 0xB8B5A9, hi, cap, -0.013, 0.419)
        else:
            box(
                f,
                "Wall",
                0xD0CEC2,
                w / 2,
                0.199,
                (hi + cap) / 2,
                w,
                0.407,
                cap - hi,
                wear={"fade": 0.506, "floor": hi, "strength": 0.121, "tint": 0x88857F},
            )
        for h in (lo, hi):
            box(f, "Iron", 0x605D54, w / 2, -0.02, h, w + 0.039, 0.184, 0.046)
        wall(f, 0, w, 0x353536, lo, hi, y + 0.056, 0.236)
        for k in range(n):
            x = step * (k + 0.5)
            z = (lo + hi) / 2
            shade0 = [0x394148, 0x424446, 0x484C4F, 0x34393D, 0x425056, 0x4B5053][(k + j * 3 + fi) % 6]
            if j == 0:
                shade0 = [0x2E4147, 0x37484C, 0x404B50][(j + k + fi) % 3]
            pane(f, "Upper_Wall", shade0, x, y + 0.013, z, step - 0.026, hi - lo - 0.026)
            box(f, "Iron", 0x373738, x - step / 2, y, z, 0.048, 0.111, hi - lo + 0.008)
            if (j in (2, 4) and (k + fi) % 4 == 0) or (j == 3 and fi == 1):
                for i in range(5):
                    pane(
                        f,
                        "Wall",
                        [0x656661, 0x525659][i % 2],
                        x + (i - 2) * step * 0.168,
                        y + 0.004,
                        z,
                        step * 0.14,
                        hi - lo - 0.137,
                    )
            if j == 1 and k % 3 == 0:
                box(f, "Wall", 0xACA897, x, y - 0.001, hi - 0.317, step * 0.69, 0.011, 0.037)
        box(f, "Iron", graphite, w - 0.011, y, (lo + hi) / 2, 0.052, 0.118, hi - lo)
        if j < 2:
            box(f, "Iron", graphite, w / 2, y - 0.031, lo + 0.74, w, 0.093, 0.052)
        if j == 1:
            box(f, "Wall", 0xC2B3A4, w / 2, 0.065, hi - 0.035, w + 0.072, 0.589, 0.078)
            for x in (0.073, w - 0.074):
                box(f, "Wall", 0xB5B0A6, x, 0.204, (lo + hi) / 2, 0.154, 0.511, hi - lo)
        for i in range(1, max(2, round(w / 3))):
            x = w * i / max(2, round(w / 3))
            pane(f, "Wall", 0xC0BDAE, x, -0.003, (base + lo) / 2, 0.009, lo - base)
    box(f, "Iron", 0x958C7A, w / 2, 0.069, H - 0.028, w + 0.045, 0.278, 0.084)
# Blades are attached to the long, south-facing frontage above each shop.
blade(O, "docomoBlade", 13.506, -0.824, 8.647, 1.019, 5.492, 0xB9A693)
blade(O, "takeya", 0.371, -0.666, 5.263, 0.867, 4.259, 0x847250)
for x in (13.506, 0.371):
    for h in (6.991, 10.117) if x > 10 else (3.594, 6.803):
        box(O, "Iron", nickel, x, -0.169, h, 0.092, 0.413, 0.114)
        box(O, "Iron", nickel, x, -0.004, h, 0.286, 0.049, 0.295)


section("02 • Stationery dealer, aluminium storefront and orange canopy")
room(O, 0.017, split, 9.38, 3.11, 0.057, 0.551, 0xC2BAA9, 0xE5DDCE, 0xDBCBAF, 0xF2ECE2, left_rake=0.018)
wall(O, 0, 0.205, plaster, -0.199, hem, 0.003, 0.473)
wall(O, 5.891, split, plaster, -0.199, hem, 0.003, 0.409)
wall(O, 0.203, 5.902, 0xCFC9BD, 2.963, hem, 0.052, 0.189)
window(O, 0.203, 3.627, 2, 0.128, 0.081, 2.956, CHROME, glass=0xC7D2D0)
window(O, 5.002, 5.912, 1, 0.128, 0.081, 2.956, CHROME, glass=0xC3D1CE)
entry(O, 3.626, 4.999, 0.191, 2.973, CHROME, True)
box(O, "Iron", CHROME, 4.706, 0.033, 2.229, 2.383, 0.179, 0.191)
box(O, "Iron", CHROME, 3.626, 0.054, 1.521, 0.068, 0.192, 2.867)
sign(O, "pay", 0.496, 0.12, 1.754, 0.407, 0.249)
sign(O, "hours", 3.102, 0.119, 1.605, 0.391, 0.081)
sign(O, "stamp", 5.431, 0.118, 1.812, 0.694, 0.242)
# Two lines of individual letters hang on one clear acrylic carrier.
box(O, "Case", 0xCDDBD9, 4.732, 0.062, 2.644, 1.844, 0.014, 0.603)
for x in (3.841, 5.622):
    box(O, "Iron", nickel, x, 0.105, 2.951, 0.04, 0.119, 0.053)
    rod(O, "Iron", CHROME, (x, 0.033, 2.896), (x, 0.133, 2.896), 0.012, 7)
letters(O, "事務機の", 4.727, 0.039, 2.798, 1.537, 0.244, 0x2D64AD, 0.036, "Lacquer")
letters(O, "タケヤ", 4.743, 0.039, 2.489, 1.663, 0.277, 0xEB792B, 0.046, "Lacquer")
# Hood, wrapped fabric, printed valance, hinge covers and light track.
box(O, "Iron", 0xB86743, 3.011, -0.082, 3.323, 5.902, 0.261, 0.191)
box(O, "Cotton", 0xD87138, 3.013, -0.554, 3.156, 5.913, 1.238, 0.039, pitch=0.257)
box(O, "Iron", 0xCA6C3A, 3.041, -1.131, 3.013, 5.852, 0.052, 0.074)
box(
    O,
    "Cotton",
    0xEA783C,
    3.045,
    -1.129,
    2.864,
    5.891,
    0.034,
    0.29,
    wear={"fade": 0.256, "floor": 2.718, "tint": 0xA85331, "strength": 0.16},
)
box(O, "Cotton", 0xC05F32, 3.046, -1.143, 2.727, 5.902, 0.016, 0.023)
sign(O, "dealer", 3.024, -1.153, 2.866, 2.193, 0.254)
sign(O, "news", 5.102, -1.153, 2.866, 1.269, 0.226)
for x in [0.215, 1.563, 3.027, 4.296, 5.899]:
    bar(O, "Iron", CHROME, (x, 0.031, 3.091), (x, -1.142, 2.999), 0.037)
    if x != 3.027:
        box(O, "Lacquer", 0xBD6336, x, -1.148, 2.868, 0.015, 0.013, 0.294)
box(O, "Iron", soot, 2.993, -0.127, 2.953, 5.611, 0.061, 0.055)
for i in range(6):
    x = 0.425 + i * 1.046
    downspot(O, x, -0.221, 2.814, 0.065, shell=0xB39D78)
    source(O, x, -0.211, 2.713, (x, 0.804, 0.397), 12, 0.288, (1, 0.771, 0.494), "Stationery / track")
for x in (1.282, 4.331):
    for y in (1.061, 3.284, 5.338, 7.555):
        box(O, "Iron", CHROME, x, y, 3.05, 1.257, 0.318, 0.094)
        for i in (-1, 0, 1):
            rod(O, "Glow", day, (x - 0.579, y + i * 0.09, 2.964), (x + 0.579, y + i * 0.09, 2.964), 0.024, 7)
        source(O, x, y, 2.919, (x, y, 0.113), 47, 0.641, (1, 0.959, 0.873), "Stationery / fluorescent", 1.107)
for i in (0, 1):
    x = 2.734
    y = 1.453 + i * 4.112
    box(O, "Iron", 0xBBB8B2, x, y, 3.037, 0.61, 0.61, 0.129)
    for j in range(5):
        box(O, "Iron", 0x625F59, x, y + 0.073 * (j - 2), 2.961, 0.462, 0.029, 0.021)


section("03 • Stepped card decks, paper envelopes and ink rack")
colours = [0xBD5B53, 0xD19748, 0x96AE78, 0x5D9FAD, 0x4B6295, 0xCB989E]
covers = [0xF1CBBE, 0xF2D39A, 0xC7D7B8, 0x9FCFCD, 0x748FA3, 0xE4B9C2]
plastic = 0x413E3A


def booklet(f, x, y, z, n, h=0.207, w=0.141, paper_only=False):
    t = 0.173
    box(f, "Wall", 0xEAE3CC, x, y, z + h / 2, w - 0.011, 0.042, h - 0.012, pitch=-t)
    box(f, "Wall", colours[n], x, y + 0.021, z + h * 0.494, w, 0.008, h, pitch=-t)
    sign(f, ("card" if paper_only else "note") + str(n), x, y - 0.023, z + h * 0.519, w, h, "Print", -t)


def cardrack(f, x, y, z, w, rows, n, start=0):
    dx = w / n
    box(f, "Iron", plastic, x, y + 0.058, z + 0.064, w, 0.246, 0.131)
    for j in range(rows):
        h = z + 0.101 + j * 0.135
        v = y + j * 0.088
        box(f, "Iron", 0x695F51, x, v, h, w, 0.116, 0.019)
        box(f, "Iron", plastic, x, v + 0.044, h + 0.1, w, 0.018, 0.213)
        for k in range(n):
            u = x + (k - (n - 1) / 2) * dx
            c = (k + j * 2 + start) % 6
            booklet(f, u, v, h + 0.009, c, 0.183, dx - 0.007, True)
        rod(f, "Iron", CHROME, (x - w / 2, v - 0.062, h + 0.076), (x + w / 2, v - 0.062, h + 0.076), 0.007, 5)
        for s in [-1, 1]:
            box(f, "Iron", graphite, x + w * s / 2, v, h + 0.077, 0.013, 0.115, 0.17)
    for u in [x - w / 2, x + w / 2]:
        bar(
            f,
            "Iron",
            nickel,
            (u, y - 0.028, z + 0.236),
            (u, y + rows * 0.093, z + 0.236 + rows * 0.134),
            0.019,
        )


def bin_of_pens(f, x, y, z, colour):
    box(f, "Lacquer", colour, x, y, z + 0.071, 0.119, 0.112, 0.135)
    for j in range(7):
        dx = ((j % 4) - 1.5) * 0.026
        dy = (j // 4 - 0.5) * 0.059
        t = z + 0.232 + (j * 37 % 7) * 0.004
        p = (x + dx, y + dy, z + 0.109)
        q = (x + dx * 1.284, y + dy * 1.53, t)
        rod(f, "Wall", [MILK, 0x596062, 0x303343][j % 3], p, q, 0.009, 5)
        rod(f, "Lacquer", colours[j % 6], q, (q[0] + dx * 0.05, q[1] + dy * 0.1, t + 0.047), 0.011, 5)


def stationery(f, x, y, z, w, n, kind):
    for j in range(n):
        u = x + (w / n) * (j - 0.5 * (n - 1))
        k = (j + kind * 2) % 6
        if kind in (0, 3):
            # Ring binders and vertically stacked office files.
            box(f, "Wall", [covers, colours][kind == 3][k], u, y, z + 0.134, w / n - 0.006, 0.203, 0.268)
            pane(f, "Wall", MILK, u, y - 0.105, z + 0.168, w / n * 0.615, 0.137)
            pane(f, "Wall", colours[(k + 1) % 6], u, y - 0.109, z + 0.094, w / n * 0.603, 0.026)
        elif kind == 2:
            booklet(f, u, y, z, k, 0.238, w / n - 0.013)
        else:
            box(f, "Wall", covers[k], u, y, z + 0.091, w / n - 0.011, 0.212, 0.181)
            sign(f, "sticker" + str(k), u, y - 0.108, z + 0.091, w / n - 0.018, 0.172)


def stacked(f, x, y, z, n, c=0):
    for j in range(n):
        box(f, "Wall", paper, x, y, z + j * 0.029 + 0.013, 0.176, 0.231, 0.026)
        box(f, "Wall", colours[(c + j) % 6], x, y, z + j * 0.029 + 0.025, 0.181, 0.237, 0.006)
    sign(f, "note" + str((n + c - 1) % 6), x, y, z + n * 0.029 + 0.003, 0.181, 0.234, "Print", -pi / 2)


for i in range(3):
    x = 0.706 + 0.809 * i
    box(O, "Iron", 0x2F3238, x, 0.769, 0.345, 0.756, 0.875, 0.571)
    box(O, "Iron", graphite, x, 0.934, 0.783, 0.728, 0.451, 0.326)
    for j in range(7):
        box(O, "Iron", plastic, x + 0.103 * (j - 3), 0.327, 0.32, 0.063, 0.031, 0.401)
        for h in (0.201, 0.537):
            box(O, "Iron", 0x25252A, x, 0.303, h, 0.741, 0.041, 0.024)
    cardrack(O, x, 0.397, 0.581, 0.749, 3, 5, i)
    cardrack(O, x, 0.878, 0.943, 0.751, 3, 4, i + 3)
    for s in (-1, 1):
        bin_of_pens(O, x + s * 0.213, 0.302, 0.427, plastic)
    if i == 1:
        sign(O, "letters", x, 0.293, 0.571, 0.609, 0.114)
    shade(O, x, 0.812, 0.063, 0.736, 1.11)
box(O, "Wall", 0x653930, 1.627, 0.249, 0.338, 0.312, 0.057, 0.548, pitch=-0.152)
sign(O, "office", 1.627, 0.219, 0.344, 0.301, 0.532, "Print", -0.152)
for i in range(3):
    x = 0.718 + 0.784 * i
    box(O, "Lacquer", 0xC5BEA7, x, 1.527, 0.257, 0.77, 0.474, 0.391)
    box(O, "Wall", 0xDAD0BF, x, 1.689, 1.155, 0.77, 0.057, 1.471)
    for s in (-1, 1):
        box(O, "Iron", nickel, x + 0.379 * s, 1.509, 1.155, 0.015, 0.352, 1.508)
    for j in range(4):
        h = 0.461 + j * 0.383
        box(O, "Iron", nickel, x, 1.438, h, 0.776, 0.442, 0.027)
        stationery(O, x, 1.351, h + 0.013, 0.743, 7, j)
# A blue plush toy rests on the card shelf, separate from the printed packs.
box(O, "Iron", graphite, 0.746, 0.942, 1.532, 0.681, 0.431, 0.032)
for x in [0.441, 1.052]:
    box(O, "Iron", nickel, x, 1.131, 1.218, 0.021, 0.025, 0.648)
seal_toy = O.at(0.851, 0.901, -0.273, 1.561)
for x in [-0.127, 0.127]:
    ellipse(seal_toy, "Lacquer", 0x6F91BB, x, -0.054, 0.093, 0.082, 0.103, 0.051, 9)
    ellipse(seal_toy, "Lacquer", 0x759ABF, x, 0.013, 0.258, 0.095, 0.058, 0.061, 8)
ellipse(seal_toy, "Lacquer", 0x89B0D4, 0, 0, 0.181, 0.152, 0.142, 0.201, 11)
ellipse(seal_toy, "Lacquer", 0xA8C7DB, 0, -0.006, 0.371, 0.137, 0.111, 0.129, 11)
ellipse(seal_toy, "Wall", MILK, 0, -0.081, 0.347, 0.088, 0.082, 0.069, 9)
ellipse(seal_toy, "Wall", 0x394150, 0, -0.162, 0.376, 0.029, 0.015, 0.014, 7)
for x in (-0.058, 0.058):
    ellipse(seal_toy, "Wall", BLACK, x, -0.103, 0.401, 0.013, 0.009, 0.011, 7)
    ellipse(seal_toy, "Wall", MILK, x + 0.003, -0.111, 0.407, 0.004, 0.003, 0.004, 6)
# Freestanding cartridge rack, with a hollow bottom and individual hang tabs.
for side in (-1, 1):
    u = 3.269 + side * 0.248
    box(O, "Iron", graphite, u, 0.693, 0.122, 0.041, 0.718, 0.047)
    box(O, "Iron", graphite, u, 0.622, 0.948, 0.035, 0.033, 1.638)
    for t in (-1, 1):
        rod(
            O,
            "Iron",
            BLACK,
            (u - 0.021, 0.684 + t * 0.279, 0.09),
            (u + 0.021, 0.684 + t * 0.279, 0.09),
            0.034,
            6,
        )
for i in range(5):
    z = 0.301 + i * 0.273
    box(O, "Iron", graphite, 3.267, 0.619, z, 0.524, 0.281, 0.024)
    for j in range(4):
        q = (i + j) % 6
        x = 3.079 + 0.126 * j
        box(O, "Wall", graphite, x, 0.566, z + 0.098, 0.119, 0.171, 0.163)
        box(O, "Wall", colours[q], x, 0.483, z + 0.049, 0.12, 0.022, 0.062)
        box(O, "Wall", MILK, x, 0.478, z + 0.129, 0.099, 0.018, 0.043)
        box(O, "Wall", graphite, x, 0.562, z + 0.194, 0.051, 0.021, 0.049)
box(O, "Iron", graphite, 3.269, 0.623, 1.649, 0.513, 0.029, 0.208)
plaque(O, "canon", 3.261, 0.463, 1.753, 0.537, 0.119, "Print", graphite, 0.176)
plaque(O, "inkjet", 3.261, 0.468, 1.592, 0.446, 0.113, "Print", blue, 0.172)
# Cabinet of stamps to the right and a separate narrow stand of refill packs.
for side in (-1, 1):
    u = 5.456 + 0.312 * side
    box(O, "Iron", nickel, u, 0.644, 0.909, 0.029, 0.033, 1.584)
    box(O, "Iron", graphite, u, 0.62, 0.13, 0.041, 0.543, 0.034)
    for v in [0.421, 0.827]:
        rod(O, "Iron", charcoal, (u - 0.023, v, 0.091), (u + 0.023, v, 0.091), 0.035, 8)
for j in range(3):
    z = 0.414 + j * 0.473
    box(O, "Wall", 0x4A3C36, 5.454, 0.734, z, 0.619, 0.204, 0.453)
    sign(O, "stamps", 5.451, 0.626, z, 0.571, 0.436)
    for k in range(5):
        x = 5.216 + k * 0.119
        rod(O, "Lacquer", 0xE7DFC8, (x, 0.632, z - 0.124), (x, 0.609, z - 0.124), 0.016, 6)
    box(O, "Iron", CHROME, 5.456, 0.649, z - 0.232, 0.669, 0.196, 0.041)
box(O, "Lacquer", 0xDED8C7, 5.727, 0.253, 0.566, 0.286, 0.186, 1.015, 0.012)
sign(O, "office", 5.727, 0.157, 0.658, 0.219, 0.376)

section("04 • Ink, binders, hanging writing paper and room behind the till")


def stack_case(f, n, captions=True):
    for i in range(n):
        g = f.at(0.45 + i * 0.897)
        box(g, "Iron", 0x6D6B61, 0, 0.019, 0.157, 0.89, 0.478, 0.194)
        box(g, "Wall", 0xCDC9BC, 0, 0.167, 1.17, 0.879, 0.039, 1.973)
        for s in [-1, 1]:
            box(g, "Iron", CHROME, 0.429 * s, 0.046, 1.166, 0.037, 0.316, 2.104)
        for j in range(5):
            z = 0.284 + j * 0.354
            box(g, "Iron", 0xC7BFA9, 0, -0.017, z, 0.868, 0.389, 0.032)
            stationery(g, 0, -0.064, z + 0.015, 0.818, 6 + (j % 2), (j + i) % 4)
            box(g, "Wall", MILK, 0, -0.204, z, 0.779, 0.039, 0.024)
        if captions:
            plaque(
                g,
                ["caseA", "caseB", "caseC"][i % 3],
                0,
                -0.124,
                2.022,
                0.674,
                0.148,
                "Print",
                0xD1D5C5,
                0.291,
            )


stack_case(O.at(0.473, 2.032, pi / 2), 4)
stack_case(O.at(5.697, 6.161, -pi / 2), 5)
stack_case(O.at(2.473, 5.947, -pi / 2), 4, False)
stack_case(O.at(2.809, 2.337, pi / 2), 4, False)
for i in range(7):
    x = 1.36 + 0.476 * i
    stacked(O, x, 6.561, 0.982, 2 + (i % 2), i % 6)
# A lowered checkout. Keep the cash lane and the staff working space free.
box(O, "Oak", 0x775131, 2.962, 6.802, 0.489, 3.784, 0.697, 0.843)
box(O, "Oak", wood, 2.962, 6.805, 0.944, 3.856, 0.781, 0.074, 0.012)
receipt(O, 4.39, 7.004, 0.984, pi, pending=True)
pinpad(O, 4.59, 6.629, 0.981, -0.106)
plaque(O, "under", 4.357, 6.367, 0.768, 0.624, 0.227, "Print", brass, 0.096)
box(O, "Iron", 0x393430, 4.01, 6.912, 1.084, 0.261, 0.179, 0.209)
box(O, "Lacquer", graphite, 4.01, 6.879, 1.242, 0.381, 0.073, 0.241, 0.012, pitch=-0.071)
staff(O, 4.499, 5.574, 9.241, 0x82765F, 2.198)
stack_case(O.at(0.611, 8.931), 4)
plaque(O, "list", 2.53, 8.645, 2.337, 1.056, 0.205, "Print", blue, 0.397)
box(O, "Lacquer", 0xC9C4BC, 5.586, 7.728, 0.533, 0.614, 0.687, 0.948, 0.019)
box(O, "Lacquer", 0xC8C9C2, 5.589, 7.766, 1.039, 0.614, 0.616, 0.172, 0.027)
for h in [0.463, 0.682, 0.912]:
    box(O, "Wall", 0x4B4B4B, 5.585, 7.38, h, 0.512, 0.027, 0.033)


section("05 • East lane, polished brown stone and rear portal")


# The hedge, tree pits and two poles belong to the street model. Set the
# back entrance behind the end of that hedge. The front corner is glazing.
def ashlar(f, a, b, lo=-0.175, hi=hem):
    wall(f, a, b, bronze, lo, hi, 0.015, 0.277, "Lacquer")
    cols = max(1, round((b - a) / 0.833))
    rows = max(1, round((hi - lo) / 0.579))
    dx, dz = (b - a) / cols, (hi - lo) / rows
    for i in range(cols):
        for j in range(rows):
            c = [0x795649, 0x7B574B, 0x755044, 0x7D5948][(i * 3 + j * 7) % 4]
            box(
                f, "Lacquer", c, a + (i + 0.5) * dx, 0.008, lo + (j + 0.5) * dz, dx - 0.008, 0.043, dz - 0.007
            )
    if lo < 0.056:
        box(f, "Iron", charcoal, (a + b) / 2, 0.002, 0.107, b - a, 0.106, 0.214)


ashlar(east, 0, 0.474)
window(east, 0.477, 4.327, 3, 0.126, 0.241, 2.512, 0x3F3834, glass=0x798588)
ashlar(east, 0.464, 4.33, 2.484)
ashlar(east, 0.477, 4.328, hi=0.23)
ashlar(east, 4.327, 14.587)
ashlar(east, 16.139, 18.241)
ashlar(east, 14.581, 16.144, 2.653)
shutter(east, 14.548, 16.183, 0.032, 2.535, 0xA29C92)
box(east, "Iron", 0x766F67, 15.366, -0.062, 2.611, 1.638, 0.242, 0.153, 0.013)
box(east, "Iron", 0xA39480, 6.491, -0.046, 1.361, 2.247, 0.086, 1.472)
for s in (-1, 1):
    pane(east, "Wall", 0xD2CEC2, 6.493 + s * 0.537, -0.092, 1.371, 1.009, 1.341)
    pane(east, "Glass", 0x9CA7A5, 6.493 + s * 0.537, -0.103, 1.371, 1.011, 1.348)
    box(east, "Iron", CHROME, 6.493 + s * 0.053, -0.097, 1.361, 0.021, 0.027, 0.591)
for x in [8.625, 10.381]:
    vent(east, x, 0.01, 2.731, 1.066, 0.471)
for y in [1.523, 1.714]:
    box(east, "Iron", nickel, 11.726, -0.033, y, 0.093, 0.094, 0.13)
# Recessed common entrance and rear lobby, beyond the storefront.
g = east.at(18.241)
w = length - 18.241
ashlar(g, 0, 0.222)
ashlar(g, w - 0.279, w)
ashlar(g, 0.216, w - 0.26, 2.792)
room(g, 0.167, w - 0.224, 3.84, 2.792, 0.064, 0.437, 0x706257, 0x916E59, 0x71533F, 0xA1917F)
entry(g, 0.677, w - 0.675, 1.407, 2.733, 0x7A6B5E, True)
for a, b in [(0.252, 0.674), (w - 0.673, w - 0.317)]:
    window(g, a, b, 1, 1.414, 0.098, 2.729, 0x806F5C)
plaque(g, "station", w / 2, -0.043, 3.095, 1.363, 0.287, "Print", CHROME, 0.069)
staff(g, 0.673, w - 0.542, 3.71, 0x5B514A, 2.302, None)
for y in (0.74, 2.572):
    light(g, w / 2, y, 2.787, 24, day)
box(g, "Twill", 0x47413C, w / 2, 0.866, 0.071, 1.451, 0.689, 0.012)
plaque(g.at(0.268, 0.621, pi / 2), "notice", 0, -0.038, 1.551, 0.307, 0.419, "Print", nickel, 0.083)
box(g, "Iron", 0x827568, w - 0.377, 0.703, 1.104, 0.134, 0.307, 0.228)


section("06 • Display glass, corner entrance and suspended shop lettering")
wall(O, split, 7.098, 0xE3DBCD, -0.171, hem, 0.009, 0.631)
box(
    O,
    "Wall",
    0xADA294,
    6.591,
    0.073,
    0.147,
    1.021,
    0.18,
    0.302,
    wear={"fade": 0.28, "tint": 0x6C6159, "strength": 0.459},
)
box(O, "Iron", nickel, 6.998, 0.047, 1.728, 0.043, 0.177, 3.437)
wall(O, 7.09, W - 0.342, 0xBFC1B7, 3.069, hem, 0.004, 0.342)
wall(O, 7.087, W - 0.319, 0xA8A59E, -0.199, 0.245, -0.021, 0.261, "Iron")
window(O, 7.114, W - 0.336, 5, 0.128, 0.243, 3.087, nickel, glass=0xA9C1C4, slim=0.041)
box(O, "Iron", CHROME, 10.77, 0.043, 2.684, 7.479, 0.156, 0.197)
box(O, "Iron", 0xC0B19B, 10.77, 0.011, 3.123, 7.563, 0.191, 0.063)
for x in [7.206, 8.639, 10.144, 11.623, 13.187, 14.422]:
    box(O, "Iron", 0x978980, x, 0.035, 2.876, 0.014, 0.074, 0.169)
ashlar(O, W - 0.334, W)
# A handset dealer's glass side and the entrance are not on parallel planes.
ashlar(corner, 0, 0.286)
ashlar(corner, width - 0.276, width)
wall(corner, 0.286, width - 0.276, graphite, 2.473, hem, 0.019, 0.282, "Iron")
for l, r in [(0.293, 1.365), (2.744, 3.859)]:
    window(corner, l, r, 1, 0.213, 0.094, 2.502, nickel, glass=0xC0CAC6, slim=0.049)
entry(corner, 1.362, 2.75, 0.214, 2.486, CHROME, True)
box(corner, "Iron", CHROME, 2.052, 0.093, 2.493, 3.603, 0.278, 0.168)
box(corner, "Lacquer", 0xF7F6EF, 1.501, 0.032, 2.984, 2.397, 0.186, 0.812, 0.007)
box(corner, "Iron", ink, width / 2, 0.004, 3.394, width - 0.301, 0.311, 0.127)
plaque(corner, "shop", 3.285, -0.068, 2.987, 1.136, 0.804, "Print", 0xAD3135, 0.148, 0.011)
letters(corner, "docomo", 1.509, -0.091, 2.956, 1.932, 0.337, red, 0.071, "Lacquer")
letters(corner, "NTT", 0.991, -0.08, 3.166, 0.254, 0.073, red, 0.046, "Lacquer")
for j in range(4):
    u = 0.764 + j * 0.824
    downspot(corner, u, -0.392, 3.343, 0.068, shell=graphite)
    source(corner, u, -0.301, 3.219, (u, -0.003, 2.671), 6, 0.27, (1, 0.896, 0.716), "Door / spot")
box(corner, "Iron", 0xAAA69C, width / 2, 0.144, 0.016, width - 0.178, 0.388, 0.107, 0.011)
box(corner, "Twill", 0x4D4C4C, 2.057, 0.793, 0.082, 1.298, 0.816, 0.021, 0.008)
sign(corner, "carrierHours", 2.983, 0.207, 1.687, 0.263, 0.11)
sign(corner, "guide", 1.156, 0.206, 1.649, 0.324, 0.107)
sign(corner, "launch0", 3.588, 0.205, 0.819, 0.513, 0.776)
sign(corner, "entrance", 1.836, 0.174, 1.474, 0.159, 0.092)
for j, x in enumerate((0.717, 3.112)):
    metal_stand(corner, x, -0.176, "reservation" + str(j), 0.569, 0.822, 0.705, CHROME)
    # Banners seen just behind the notice boards are inside the glazing.
    u = x - 0.14 + j * 0.243
    rod(corner, "Iron", CHROME, (u - 0.211, 0.448, 0.099), (u - 0.211, 0.448, 2.041), 0.012, 6)
    rod(corner, "Iron", CHROME, (u - 0.224, 0.448, 2.007), (u + 0.194, 0.448, 2.007), 0.009, 5)
    turn(corner, "Wall", MILK, u - 0.196, 0.443, 0.079, [(0.126, 0), (0.127, 0.046), (0.048, 0.081)], 8)
    grid(
        "Print",
        0xFFFFFF,
        9,
        14,
        lambda s, t: corner(
            u + (s - 0.5) * 0.379,
            0.448 + (1 - t) * 0.024 * sin(s * 12 + 3 * t),
            0.378 + 1.631 * t + (1 - t) * 0.022 * cos(8 * s + 3 * t),
        ),
        "pole",
    )


section("07 • Corner shop, geometric floor tiles and window display")
floor_points = [(6.137, 0.139), (14.817, 0.139), (17.549, 3.111), (16.049, 11.526), (6.137, 11.526)]
polygon_floor(O, floor_points, 0xBFAE9D, MILK, 3.108, ground=0.064)
wall(O.at(6.089, 0.201, pi / 2), 0, 11.238, 0x6D5242, 0.063, 3.107, -0.158, 0.169, "Oak")
wall(O, 6.097, 16.078, 0x735444, 0.019, 3.136, 11.247, 0.261, "Oak")
for x in [6.152, 15.989]:
    box(O, "Oak", charcoal, x, 11.158, 1.59, 0.157, 0.311, 3.114)
for k in range(10):
    box(O, "Oak", 0x6A5141, 6.339 + k * 1.018, 11.237, 1.613, 0.024, 0.044, 2.978)
for j in range(18):
    for i in range(18):
        x = 6.482 + 0.62 * i
        y = 0.451 + 0.619 * j
        if x + 0.324 > 17.57 - 0.181 * (y + 0.313 - 3.069):
            continue
        if y < 3.117 and x + 0.313 > 14.75 + (y - 0.4) * 0.91:
            continue
        tile = "floor" + str((3 * i + j + 2 * (i % 2)) % 4)
        sign(O.at(x, y, pi * ((i + 3 * j) % 4) / 2), tile, 0, 0, 0.069, 0.619, 0.619, "Print", -pi / 2)
for x in [7.063, 9.281, 11.975, 14.546, 16.131]:
    for y in [1.124, 3.358, 5.456, 7.961, 10.237]:
        if x > 16 and y < 2:
            continue
        light(O, x, y, 3.108, 18, day, 0.073)
for x in (8.476, 11.041, 13.793):
    for y in (1.801, 4.715, 7.163):
        box(O, "Iron", CHROME, x, y, 3.069, 0.617, 0.61, 0.081)
        for v in (-0.206, 0, 0.206):
            box(O, "Glow", day, x, y + v, 3.022, 0.561, 0.158, 0.016)
        source(O, x, y, 2.958, (x, y, 0.439), 22, 0.643, (1, 0.933, 0.854), "Showroom / panel")
for x, y in [(10.49, 2.649), (9.468, 8.408), (14.826, 5.817)]:
    box(O, "Iron", 0xB6B1A6, x, y, 3.052, 0.687, 0.686, 0.12)
    box(O, "Wall", 0x6E6861, x, y, 2.982, 0.427, 0.427, 0.032)
    for j in range(8):
        box(O, "Wall", MILK, x, y + 0.053 * (j - 3.5), 2.965, 0.491, 0.033, 0.029)
# Linear campaign cabinets and screens looking directly onto Kaname-dori.
for k in range(3):
    x = 7.983 + k * 1.161
    body = [red, 0xD1CABD, 0x7B8787][k]
    box(O, "Lacquer", body, x, 0.834, 0.348, 1.093, 0.531, 0.567, 0.017)
    box(O, "Lacquer", paper, x, 0.785, 0.639, 1.111, 0.617, 0.043, 0.009)
    box(O, "Iron", 0x5E5B56, x, 0.661, 1.129, 0.761, 0.072, 1.211, 0.012, -0.148)
    sign(O, "launch" + str(k), x, 0.621, 1.138, 0.722, 1.171, "Lit", -0.148)
    sign(O, "carrier", x, 0.563, 0.371, 0.762, 0.21)
    for s in [-1, 1]:
        bar(O, "Iron", CHROME, (x + s * 0.312, 0.916, 0.641), (x + s * 0.312, 0.703, 1.127), 0.027)
plaque(O, "line", 12.894, 0.318, 0.611, 2.327, 0.357, "Print", CHROME, 0.083)
box(O, "Lacquer", MILK, 12.817, 0.742, 0.468, 2.67, 0.674, 0.804, 0.024)
box(O, "Lacquer", 0xE6DCCA, 12.818, 0.754, 0.894, 2.765, 0.828, 0.069, 0.009)
for side in [-1, 1]:
    box(O, "Iron", CHROME, 12.817 + 1.194 * side, 0.956, 1.321, 0.031, 0.052, 0.854)
box(O, "Glow", day, 12.815, 0.898, 1.758, 2.582, 0.128, 0.026)
box(O, "Iron", CHROME, 12.815, 0.904, 1.782, 2.611, 0.14, 0.042)
sign(O, "launch1", 14.047, 0.119, 1.397, 0.633, 0.998)
plaque(east, "launch0", 1.098, 0.215, 1.39, 0.706, 1.035, "Lit", graphite, 0.066)
plaque(east, "launch2", 1.918, 0.219, 1.39, 0.706, 1.035, "Lit", graphite, 0.066)
box(east, "Lacquer", charcoal, 1.465, 0.506, 0.478, 1.769, 0.483, 0.811)
box(east, "Iron", CHROME, 1.471, 0.509, 0.872, 1.786, 0.499, 0.047)


section("08 • Device islands, security tethers and accessories")


def oval(f, x, y, z, w, d, h, c, role="Lacquer"):
    """Rounded ends with a straight working edge. z is the underside."""
    lap = max(0.0, (w - d) / 2)
    points = []
    for q in range(2):
        for i in range(10):
            a = -pi / 2 + pi * q + pi * i / 9
            points.append((x + (1 - 2 * q) * lap + cos(a) * d / 2, y + sin(a) * d / 2))
    n = len(points)
    pts = [f(u, v, z + t) for t in (0, h) for u, v in points]
    ff = [tuple(range(n - 1, -1, -1)), tuple(range(n, n * 2))]
    for i in range(n):
        ff.append((i, (i + 1) % n, (i + 1) % n + n, i + n))
    uv = [(u * 1.112, v * 1.119 + t) for t in (0, h) for u, v in points]
    add(role, c, pts, ff, uv=uv if role in ("Oak", "Twill") else None)


def demonstrator(g, x, y, z, i, tablet=False):
    f = g.at(x, y, z=z)
    box(f, "Lacquer", 0xDEDDCF, 0, 0, 0.014, 0.174, 0.168, 0.026, 0.005)
    box(f, "Iron", nickel, 0, 0.009, 0.047, 0.051, 0.054, 0.067)
    bar(f, "Iron", CHROME, (0, 0.02, 0.043), (0, 0.058, 0.138), 0.039)
    if tablet:
        box(f, "Iron", graphite, 0, 0.026, 0.167, 0.174, 0.016, 0.233, 0.006, pitch=-0.437)
        sign(f, "display" + str(i % 3), 0, 0.016, 0.17, 0.155, 0.216, "Lit", -0.437)
    else:
        handset(f, 0, 0.017, 0.159, -0.476, i)
    # Curled tether returns into the security base. A separate tent stands
    # beside the handset, each with its own folded support.
    path(
        f,
        "Iron",
        MILK,
        [
            (0.024, 0.044, 0.129),
            (0.071, 0.063, 0.081),
            (0.082, 0.077, 0.058),
            (0.074, 0.061, 0.032),
            (0.032, 0.054, 0.026),
        ],
        0.0041,
        5,
    )
    box(f, "Case", 0xCADDD9, 0.143, -0.016, 0.057, 0.098, 0.008, 0.103, pitch=-0.201)
    box(f, "Iron", CHROME, 0.143, 0.012, 0.007, 0.096, 0.086, 0.012)
    sign(f, "tablet" if tablet else "smart", 0.143, -0.029, 0.079, 0.091, 0.025, "Print", -0.201)
    pane(f, "Wall", MILK, 0.143, -0.02, 0.052, 0.089, 0.079, -0.2)


for j in range(6):
    demonstrator(O, 11.746 + j * 0.392, 0.699, 0.931, j, j in (0, 5))
for k, x in enumerate((8.233, 10.316, 12.383)):
    g = O.at(x, 4.596, pi / 2)
    colour = [oxblood, 0xE4DBCA, 0x852C39][k]
    oval(g, 0, 0, 0.069, 2.615, 0.672, 0.087, 0x644330)
    oval(g, 0, 0, 0.153, 2.683, 0.739, 0.792, colour)
    oval(g, 0, 0, 0.944, 2.694, 0.751, 0.038, 0xDAAC7E, "Oak")
    oval(g, 0, 0, 0.979, 2.645, 0.712, 0.008, 0xD5C09E)
    box(g, "Iron", brass, 0, 0, 1.016, 2.23, 0.058, 0.052)
    for side in (-1, 1):
        h = g.at(0, 0, 0 if side == 1 else pi)
        for i in range(4):
            u = (i - 1.5) * 0.49
            demonstrator(h, u, -0.167, 0.986, i + k, tablet=(i == 2 and k != 0))
        for i in (-1, 0, 1):
            box(h, "Wall", 0x602F35 if k != 1 else 0xB4A795, i * 0.734, -0.368, 0.556, 0.011, 0.014, 0.768)
    shade(g, 0, 0, 0.067, 2.742, 0.791)

# Accessory wall. Gaps around the hang tabs leave the frame, hooks and
# recessed backing visible from the window.
backlit = O.at(6.456, 1.572, pi / 2)
for j in range(6):
    g = backlit.at(0.471 + j * 0.898)
    box(g, "Oak", wood, 0, 0, 0.268, 0.885, 0.379, 0.379)
    box(g, "Wall", 0xD9D0BE, 0, 0.122, 1.409, 0.887, 0.097, 1.937)
    for s in (-1, 1):
        box(g, "Iron", 0xDEDACA, s * 0.432, -0.041, 1.414, 0.035, 0.286, 1.947)
    for t in range(4):
        z = 0.447 + t * 0.479
        box(g, "Iron", MILK, 0, -0.029, z, 0.87, 0.276, 0.036)
        box(g, "Glow", 0xFFF2DC, 0, -0.154, z + 0.432, 0.786, 0.019, 0.013)
        if j == t + 1 and j % 2 == 1:
            box(g, "Oak", oxblood, 0, -0.009, z + 0.237, 0.795, 0.053, 0.422)
            plaque(g, "accessory", 0, -0.139, z + 0.223, 0.602, 0.117, "Print", CHROME, 0.127)
        else:
            for i in range(4):
                u = (i - 1.5) * 0.194
                n = (i + t + j) % 3
                box(g, "Lacquer", [0xD6D4BB, red, 0xD7D2C4][n], u, -0.019, z + 0.201, 0.162, 0.122, 0.256)
                sign(g, "wrap" + str(n), u, -0.083, z + 0.204, 0.146, 0.248)
                box(g, "Wall", MILK, u, -0.052, z + 0.351, 0.074, 0.027, 0.054)
                rod(g, "Iron", nickel, (u, 0.057, z + 0.344), (u, -0.114, z + 0.35), 0.009, 5)
        if t == 3:
            box(g, "Iron", CHROME, 0, -0.036, z + 0.477, 0.886, 0.291, 0.068)
    if j % 2 == 0:
        source(g, 0, -0.276, 2.069, (0, 0, 1.142), 7, 0.589, (1, 0.881, 0.687), "Cases / warm strip")


section("09 • Help desks, waiting seats and circular pendant lights")


def chair(f, x, y, angle, c):
    g = f.at(x, y, angle)
    for s in (-1, 1):
        for t in (-1, 1):
            rod(g, "Iron", charcoal, (s * 0.208, t * 0.208, 0.07), (s * 0.177, t * 0.177, 0.477), 0.013, 6)
    box(g, "Lacquer", c, 0, 0, 0.491, 0.454, 0.432, 0.062, 0.024)

    def curve(u, v):
        t = u - 0.5
        return g(
            t * (0.392 + v * 0.109), 0.187 + v * 0.061 - 0.339 * t * t, 0.465 + v * 0.351 - 0.048 * t * t
        )

    grid("Lacquer", c, 9, 4, curve)
    path(
        g,
        "Iron",
        c,
        [
            (-0.192, 0.108, 0.477),
            (-0.218, 0.159, 0.771),
            (0, 0.244, 0.827),
            (0.218, 0.159, 0.771),
            (0.192, 0.108, 0.477),
        ],
        0.008,
    )
    shade(g, 0, 0, 0.068, 0.527, 0.487)


def globe(f, x, y, c):
    g = f.at(x, y)
    rod(g, "Iron", c, (0, 0, 2.409), (0, 0, 3.132), 0.012, 6)
    pts = [(0.213 * sin(i * tau / 22), 0, 2.206 + 0.213 * cos(i * tau / 22)) for i in range(23)]
    path(g, "Iron", c, pts, 0.012, 5)
    rod(g, "Iron", brass, (0, 0, 2.207), (0, 0, 2.42), 0.007, 6)
    turn(
        g,
        "Lacquer",
        c,
        0,
        0,
        2.169,
        [(0.098, 0), (0.089, 0.064), (0.074, 0.095), (0.042, 0.119), (0.015, 0.133)],
        12,
    )
    turn(g, "Glow", 0xFFF1C9, 0, 0, 2.174, [(0.039, -0.055), (0.084, -0.027), (0.087, 0)], 12)
    source(g, 0, 0, 2.081, (0, 0, 0.844), 17, 0.286, (1, 0.809, 0.589), "Table / globe")


def terminal(f, x, y, z):
    g = f.at(x, y, z=z)
    box(g, "Iron", graphite, 0, 0.074, 0.014, 0.183, 0.157, 0.024, 0.004)
    box(g, "Iron", graphite, 0, 0.077, 0.106, 0.046, 0.049, 0.178)
    box(g, "Lacquer", graphite, 0, 0.042, 0.242, 0.412, 0.047, 0.246, 0.012, -0.132)
    sign(g, "launch2", 0, 0.012, 0.244, 0.375, 0.217, "Lit", -0.132)
    box(g, "Iron", BLACK, 0, -0.097, 0.021, 0.322, 0.118, 0.026)
    for j in range(4):
        box(g, "Iron", nickel, 0, -0.131 + 0.026 * j, 0.037, 0.294, 0.018, 0.009)
    path(
        g,
        "Iron",
        graphite,
        [(0, 0.071, 0.172), (0.063, 0.109, 0.136), (0.133, 0.137, 0.024), (0.206, 0.129, 0.005)],
        0.006,
        5,
    )


oval(O, 10.466, 9.119, 0.07, 6.83, 0.739, 0.724, 0x403732)
oval(O, 10.466, 9.119, 0.793, 7.024, 0.951, 0.051, cream, "Oak")
for i in range(4):
    x = 8.113 + i * 1.583
    c = [0xF2E3CF, 0xC67147, 0xDF9B65, 0xB33C3A][i]
    chair(O, x - 0.287, 8.215, pi + 0.067, c)
    chair(O, x + 0.296, 8.143, pi - 0.046, MILK if i % 2 else orange)
    chair(O, x, 9.952, 0, graphite)
    terminal(O.at(x + 0.24, 9.321, pi), 0, 0, 0.847)
    pinpad(O, x - 0.243, 8.941, 0.847)
    # Frosted divider and transaction slot.
    box(O, "Case", 0xC4D6D2, x, 9.078, 1.328, 1.049, 0.013, 0.523)
    for s in (-1, 1):
        q = x + 0.519 * s
        box(O, "Iron", CHROME, q, 9.078, 1.207, 0.024, 0.024, 0.746)
        box(O, "Iron", MILK, q, 9.074, 0.869, 0.061, 0.236, 0.042)
    box(O, "Iron", MILK, x, 9.077, 1.586, 1.072, 0.023, 0.025)
    box(O, "Wall", 0xDDCDBA, x - 0.759, 9.076, 1.059, 0.056, 0.723, 0.443, 0.015)
    globe(O, x, 8.748, [red, oxblood, orange, 0xB9A380][i])
box(O, "Oak", charcoal, 10.151, 10.935, 0.568, 5.962, 0.453, 1.015)
box(O, "Oak", wood, 10.151, 10.906, 1.076, 6.034, 0.534, 0.045)
for j in range(10):
    box(O, "Oak", 0x664D3C, 7.467 + j * 0.59, 10.697, 0.616, 0.57, 0.048, 0.827)
    box(O, "Iron", CHROME, 7.491 + j * 0.591, 10.656, 0.938, 0.116, 0.038, 0.018)
plaque(O, "carrier", 10.276, 11.066, 2.039, 2.079, 0.582, "Lit", brass, 0.226)
for j, x in enumerate([7.42, 13.601]):
    plaque(O, "launch" + str(j + 1), x, 11.108, 1.924, 0.816, 1.347, "Lit", graphite, 0.169)
staff(O, 14.39, 15.617, 11.189, 0x604537, 2.247, None)
plaque(O, "exit", 14.992, 11.126, 2.552, 0.38, 0.143)
# Reception on the lane side. A long open diagonal connects this to the
# door and to a public aisle between the displays and seated patrons.
g = O.at(14.792, 5.361, 0.303)
oval(g, 0, 0, 0.069, 1.892, 0.732, 0.847, 0x483D37)
oval(g, 0, 0, 0.913, 1.977, 0.777, 0.055, cream, "Oak")
terminal(g.at(0.273, 0.023, pi), 0, 0, 0.969)
receipt(g, -0.398, 0.183, 0.971, pi)
box(g, "Iron", CHROME, -0.412, -0.221, 1.123, 0.343, 0.065, 0.284, 0.011, -0.17)
sign(g, "arrive", -0.412, -0.258, 1.136, 0.299, 0.2, "Print", -0.17)
box(g, "Wall", MILK, -0.412, -0.379, 0.628, 0.467, 0.029, 0.276, 0.013)
sign(g, "guide", -0.412, -0.396, 0.632, 0.424, 0.142)
# Narrow booth seats beside the registration desk; no island in the entrance run.
for i, (x, y, c) in enumerate([(13.785, 6.537, 0xD68951), (15.319, 7.375, 0xA9293E)]):
    g = O.at(x, y, -0.118 if i == 0 else pi / 2)
    oval(g, 0, 0, 0.068, 1.261, 0.491, 0.09, 0x61412F)
    oval(g, 0, 0, 0.146, 1.31, 0.543, 0.313, c, "Twill")
    oval(g, 0, 0, 0.453, 1.311, 0.542, 0.011, 0xE8C6B4)
    oval(g, 0, 0, 0.461, 1.301, 0.528, 0.068, c, "Twill")
    shade(g, 0, 0, 0.067, 1.369, 0.567)
globe(O, 14.311, 6.718, red)
globe(O, 15.398, 7.518, cream)
