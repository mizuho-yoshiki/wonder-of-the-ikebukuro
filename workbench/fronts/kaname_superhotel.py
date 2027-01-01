"""The 2024 annex and C1b share a bay. x is along the footway towards
the station, y runs in from the pavement. See kaname-west.md.
"""

from math import pi
from architecture import H, W, frame, wall, light, blade, seal, plaque, window, entry, day
from model import (
    site,
    O,
    artuv,
    grid,
    box,
    bar,
    rod,
    turn,
    pane,
    letters,
    sign,
    section,
    path,
    rng,
    shade,
    source,
)

views = {
    "front": ((24.4, -35, 5.63), (6.02, 1.1, 16.25), 58),
    "header": ((6.05, -5.28, 1.54), (6.06, 0.61, 1.73), 83),
    "detail": ((2.28, -1.25, 1.55), (2.92, 3.31, 1.28), 66),
    "glass": ((7.85, -1.26, 1.56), (8.42, 3.25, 1.45), 74),
    "steps": ((1.7, 1.13, 1.54), (1.58, 4.86, -0.13), 69),
}
stairwell = (0.129, 2.78, 5.892, 9.523, 3.419, 7.704)
pale = 0xE1DCD2
coal = 0x2B2929
trim = 0x595050
champagne = 0xA19074
white = 0xF4F0DE
ink = 0x24232A
gold = 0xFFA637


def brand(f, x, y, z, w, r):
    for i, s in enumerate(["SUPER", "HOTEL"]):
        letters(
            f, s, x + (-0.249 if not i else 0.249) * w, y, z, w * 0.499, r, white if not i else gold, 0.036
        )


section("H01 | Ribbed porcelain wings and central slot")
# A narrow open stack runs up the centre. Ends of the outdoor galleries
# project into the opening. Their dark depth is conspicuous from the fork.
a, b = W * 0.414, W * 0.586
wall(O, 0, W, trim, 3.894, H, 1.54, 0.13)
for l, r in [(0, a), (b, W)]:
    wall(O, l, r, pale, 3.955, H, 0, 0.137)
    x = r - 0.053 if l == 0 else l + 0.054
    box(O, "Wall", 0xBDB9B2, x, 0.822, (3.96 + H) / 2, 0.107, 1.446, H - 3.96)
    seal(O, l, r, 4, H, 0.0, 0xC6BEB2, 0.832, 5.77)
    for k in range(9):
        z = 6.46 + 2.872 * k
        x = r - 0.805 if l == 0 else l + 0.805
        box(O, "Iron", 0xC6B6A6, x, -0.095, z, 0.151, 0.206, 0.153, 0.013)
        box(O, "Wall", 0x78736E, x, -0.204, z, 0.091, 0.015, 0.054)
wall(O, a, b, pale, H - 1.86, H, 0, 0.221)
pitch = (H - 1.881 - 4.02) / 11
for i in range(11):
    z = 4.017 + pitch * i
    wall(O, a, b, 0x8F8D89, z, z + 0.201, 0.022, 1.56)
    wall(O, a, b, 0x514E50, z + 0.005, z + 0.604, -0.019, 0.122, "Iron")
    wall(O, a, b, 0x4F555A, z + 0.60, z + 1.191, 0.07, 0.062, "Lacquer")
    wall(O, a, b, 0x65605E, z + 1.17, z + 1.203, 0.025, 0.13, "Iron")
    for j in [-0.43, 0, 0.43]:
        box(O, "Iron", trim, W / 2 + (b - a) * j, 0.054, z + 0.88, 0.034, 0.077, 0.599)
    wall(O, a + 0.36, b - 0.36, 0x242634, z + 0.24, z + pitch - 0.13, 1.46, 0.078, "Iron")
    wall(
        O,
        a + 0.46,
        b - 0.46,
        0x695239 if i in [1, 3, 4, 9] else 0x333136,
        z + 0.29,
        z + pitch - 0.19,
        1.418,
        0.042,
        "Lacquer",
    )
    box(O, "Glow", day, W * 0.50, 0.768, z + pitch - 0.064, 0.497, 0.156, 0.066)
wall(O, 0, W, 0xAAA39B, H - 0.066, H, -0.03, 0.20, "Iron")
brand(O, W * 0.5, -0.091, H - 0.967, 8.74, 1.02)


def projecting_sign(label, trim):
    board = next(b for b in site["boards"] if b["label"] == label)
    blade(O, label, board["x"], board["y"], board["z"], board["width"], board["height"], trim)


projecting_sign("blade", 0x222225)

section("H02 | Side balconies, outer cheeks and recessed service band")
east, length = frame(1)
# Stacked railings, visible between Sato row and hotel.
wall(east, 0, length, pale, 3.604, H, 1.017, 0.14)
wall(east, 0, 1.082, pale, 3.92, H, 0.004, 1.117)
wall(east, length - 4.287, length, pale, 3.75, H, 0, 1.131)
seal(east, length - 4.284, length, 3.86, H, 0, 0xBFB9B4, 1.46, 5.84)
for i in range(11):
    z = 4.017 + pitch * i
    wall(east, 1.076, length - 4.28, 0x928D87, z, z + 0.174, 0.018, 1.013)
    wall(east, 1.068, length - 4.277, 0x5B5754, z + 0.148, z + 0.886, -0.045, 0.105, "Iron")
    wall(east, 1.05, length - 4.27, 0x474846, z + 0.862, z + 0.967, -0.058, 0.14, "Iron")
    wall(east, 1.079, length - 4.28, 0x575855, z + 1.196, z + 1.249, -0.028, 0.073, "Iron")
    step = (length - 5.372) / 5
    for j in range(6):
        u = 1.086 + j * step
        box(east, "Iron", 0x454749, u, 0.052, z + 0.695, 0.053, 0.071, 1.113)
        if j == 5:
            continue
        if j and i % 2 == 1:
            box(east, "Wall", 0x908885, u, 0.657, z + 1.44, 0.07, 0.687, 2.66)
        t = step * 0.5 + u
        wall(east, t - 0.607, t + 0.611, 0x292D34, z + 0.268, z + 2.485, 0.903, 0.127, "Iron")
        for k in [-1, 1]:
            wall(
                east,
                t - 0.257 + k * 0.289,
                t + 0.257 + k * 0.289,
                rng.choice([0x384451, 0x5A6664, 0x6C7373, 0x8A8273]),
                z + 0.349,
                z + 2.38,
                0.891,
                0.023,
                "Lacquer",
            )
wall(east, 1.077, length - 4.284, pale, H - 1.879, H, 0, 1.13)
brand(east, 6.52, -0.082, H - 0.948, 7.428, 0.92)
wall(east, 0, length, coal, -0.19, 3.996, 0, 0.198)
seal(east, 0.034, length, 0, 3.92, 0, 0x4A4340, 0.84, 0.78)
for x in [4.231, 10.772, 13.872]:
    for j in range(20):
        box(east, "Iron", trim, x, -0.016, 0.603 + j * 0.082, 1.256, 0.081, 0.065)
for x in [7.316, 15.736]:
    wall(east, x - 0.59, x + 0.59, 0x57524A, 0.012, 2.365, -0.048, 0.071, "Iron", 0.009)
    wall(east, x - 0.554, x + 0.554, 0x403D39, 0.024, 2.315, -0.066, 0.048, "Iron")
    rod(east, "Iron", 0xBCBAB6, (x + 0.403, -0.107, 0.914), (x + 0.403, -0.11, 1.12), 0.015)
    plaque(east, "private", x, -0.079, 1.64, 0.321, 0.087)

section("H03 | Two separate recessed thresholds")
# A stone floor and a continuous bronze reveal. Between pavement and
# recessed entrance a single narrow mullion holds the lighting header.
wall(O, 0, W, 0x413833, 3.14, 4.019, -0.079, 0.382, "Wall", 0.009)
seal(O, 0.009, W - 0.052, 3.146, 4.006, -0.079, 0x221F20, 1.196, 1)
# The bronze drip projects below the recessed ceiling. Keep the return
# short so the two undersides can never share a depth value in the GLB.
wall(O, 0, W, 0xAB9474, 2.988, 3.141, -0.151, 0.214, "Iron", 0.012)
# Thin champagne strip in a folded channel with a return to the west.
wall(O, 0.048, W - 0.065, 0xFFDA86, 3.072, 3.115, -0.163, 0.02, "Glow")
west = O.at(0, 2.066, -pi / 2)
wall(west, 0, 2.14, 0x433D3A, 3.1, 4.019, -0.055, 0.117, "Wall", 0.006)
seal(west, 0.0, 2.137, 3.117, 4.007, -0.055, 0x282629, 0.971, 1)
wall(west, 0.005, 2.212, 0xA79375, 3.038, 3.146, -0.084, 0.145, "Iron", 0.009)
wall(west, 0.017, 2.205, 0xFFDA86, 3.072, 3.115, -0.095, 0.022, "Glow")
# Dark metal pilaster beside the hedge, with a stone kick and shadow gap.
wall(west, 1.472, 2.064, 0x2E2B2C, -0.17, 3.048, -0.052, 0.071, "Iron", 0.008)
wall(west, 1.451, 2.074, 0x494543, -0.17, 0.74, -0.068, 0.093, "Wall", 0.006)
wall(west, 1.458, 2.068, 0x191919, 0.738, 0.756, -0.057, 0.061, "Iron")
brand(O, W * 0.738, -0.138, 3.575, 4.39, 0.512)
# From the west the white entrance sign sits just beyond Veloce's roundel.
projecting_sign("subway", 0x666668)
for l, r in [(0, 0.148), (5.927, 6.231), (W - 0.411, W)]:
    wall(O, l, r, 0x272322, -0.196, 3.155, 0.004, 2.418, "Iron", 0.009)
    wall(O, l - 0.012, r + 0.013, 0x3A3431, -0.19, 0.164, -0.009, 0.295, "Wall", 0.005)
wall(O, 0.136, 5.93, 0x746F68, -0.172, 0.028, 0.006, 2.798)
wall(O, 6.217, W - 0.394, 0x897B6A, -0.172, 0.028, 0.006, 2.32)
for l, r, d, col in [(0.15, 5.933, 2.807, 0x4E4C48), (6.205, W - 0.413, 2.328, 0x635446)]:
    for k in range(1, round((r - l) / 0.539)):
        box(O, "Wall", col, l + k * (r - l) / round((r - l) / 0.539), d / 2, 0.029, 0.008, d, 0.003)
    for k in range(1, round(d / 0.55)):
        box(O, "Wall", col, (l + r) / 2, k * d / round(d / 0.55), 0.0292, r - l, 0.007, 0.003)
    wall(O, l, r, col, 3.012, 3.278, 0.008, d + 0.033, "Iron")
    for k in range(1, 5):
        box(O, "Iron", 0x382F27, l + k * (r - l) / 5, d / 2, 3.009, 0.022, d, 0.014)
    for x in (l + 0.593, r - 0.652):
        light(O, x, 1.107, 3.012, 52, day if l < 1 else 0xFFD296, 0.075)

section("H04 | Metro entrance. Recessed monitor, tactile approach and double handrails")
# The station's upper landing steps down away from the road. The landing
# and cheeks overlap all four sides of the shader cut by several cm.
plaque(O, "station", 3.031, 0.252, 2.493, 5.639, 0.475, "Lit", 0x535457, 0.261, 0.042)
for x in [1.25, 4.83]:
    box(O, "Iron", 0x777470, x, 0.357, 2.852, 0.048, 0.065, 0.337)
for i in range(3):
    box(O, "Iron", 0xC5CFD0, 1.069 + i * 1.92, 1.439, 2.979, 1.906, 1.798, 0.056)
    box(O, "Glow", 0xE4F2FF, 1.069 + i * 1.92, 1.439, 2.94, 1.848, 1.739, 0.032)


# Left wall, stair partition and elevator surrounds are white glazed brick.
def tiles(f, l, r, z, top, y):
    wall(f, l, r, 0xDADACD, z, top, y, 0.134, "Wall")
    # Glazed brick continues down the stairs. Filter the grout as part
    # of the existing texture so it doesn't flicker behind the handrail.
    dx, dz = 4 * 0.242, 8 * 0.121
    x = l
    while x < r - 0.0001:
        a = z
        w = min(dx, r - x)
        while a < top - 0.0001:
            h = min(dz, top - a)
            grid(
                "Print",
                0xDADACD,
                1,
                1,
                lambda u, v: f(x + w * u, y - 0.005, a + h * v),
                uvfn=lambda u, v: artuv(
                    "metro", (15.5 + 128 * u * w / dx) / 159, (15.5 + 128 * v * h / dz) / 159
                ),
            )
            a += dz
        x += dx


tiles(O.at(0.162, 0, pi / 2), 0.044, 9.55, -2.683, 3.022, 0.0)
tiles(O.at(3.393, 7.717, -pi / 2), 0.004, 4.914, -2.706, 3.02, 0)
tiles(O, 3.387, 4.286, -0.182, 3.014, 2.8)
tiles(O, 5.589, 5.944, -0.18, 3.014, 2.8)
tiles(O, 4.28, 5.604, 2.317, 3.024, 2.8)
wall(O, 4.274, 5.603, 0x59544B, -0.18, 2.345, 2.796, 0.119, "Iron", 0.008)
for i in [-1, 1]:
    x = 4.931 + i * 0.301
    wall(O, x - 0.293, x + 0.293, 0xB5AD91, 0.036, 2.271, 2.772, 0.083, "Iron")
    wall(O, x - 0.122, x + 0.122, 0x5A5752, 0.568, 1.943, 2.75, 0.024, "Iron")
    wall(O, x - 0.104, x + 0.104, 0x354045, 0.59, 1.919, 2.729, 0.038, "Lacquer")
    sign(O, "lower", x, 2.723, 1.551, 0.202, 0.097, "Lit")
    pane(O, "Lacquer", day, x - 0.016, 2.724, 1.951, 0.164, 0.013)
box(O, "Iron", 0x98978F, 4.93, 2.655, 0.029, 1.228, 0.286, 0.034)
for j in range(2):
    box(O, "Iron", 0x514F48, 4.93, 2.584 + 0.058 * j, 0.045, 1.192, 0.012, 0.009)
plaque(O, "pad", 5.722, 2.739, 1.093, 0.145, 0.284, "Print", 0xADA694)
plaque(O, "led", 5.72, 2.731, 1.745, 0.162, 0.067, "Lit", 0x494549)
plaque(O, "down", 3.894, 2.751, 1.621, 0.513, 0.125, "Print", 0xAEACA1)
plaque(O, "notice", 3.868, 2.767, 1.163, 0.354, 0.446, "Print", 0xAEACA1)
plaque(O.at(0.168, 0, pi / 2), "routes", 1.601, 0.0, 1.675, 0.989, 1.51, "Print", 0xAAA9A1)
wall(O, 0.139, 3.439, 0xC0BDB0, 3.008, 3.131, 2.742, 5.53)
for j in range(3):
    light(O, 1.57, 3.481 + j * 1.927, 3.005, 41, 0xFAFAE9)


# Ribbed surface groups on actual 300 mm tiles, leave the clear floor
# for the elevator. A bronze studded strip belongs to the hotel.
def tactile(x, y, along="dot", bronze=False):
    tip = 0xC79863 if bronze else 0xE7BA47
    h = 0.031
    if not bronze:
        box(O, "Wall", 0xD8A947, x, y, h, 0.297, 0.297, 0.005)
    if along == "dot":
        for i in range(5):
            for j in range(5):
                turn(
                    O,
                    "Iron" if bronze else "Wall",
                    tip,
                    x + (i - 2) * 0.058,
                    y + (j - 2) * 0.058,
                    h + 0.002,
                    [(0.014, 0), (0.01, 0.0065)],
                    7,
                )
    else:
        f = O.at(x, y, 0 if along == "z" else pi / 2)
        for i in range(4):
            box(
                f,
                "Iron" if bronze else "Wall",
                tip,
                (i - 1.5) * 0.07,
                0,
                h + 0.006,
                0.026,
                0.267,
                0.009,
                0.004,
            )


for i in range(6):
    tactile(1.575, 0.158 + i * 0.3, "dot" if i == 0 or i == 4 else "z")
for i in range(1, 12):
    tactile(1.575 + 0.30 * i, 1.358, "x" if i < 11 else "dot")
for i in range(3):
    tactile(4.875, 1.658 + i * 0.30, "z")
for i in range(10):
    tactile(0.375 + i * 0.3, 2.065)
for i in range(8):
    tactile(7.422, 0.151 + 0.3 * i, "dot" if i in (0, 7) else "z", True)
for x in [7.122, 7.722]:
    for y in [0.151, 2.251]:
        tactile(x, y, "dot", True)
for j in range(16):
    y = 2.789 + 0.301 * j
    z = 0.027 - 0.161 * (j + 1)
    box(O, "Wall", 0x858480 if j % 2 else 0x8D8C88, 1.782, y + 0.151, z - 0.119, 3.287, 0.304, 0.237)
    box(O, "Iron", 0x4B4A47, 1.782, y + 0.269, z, 0.016 + 3.19, 0.063, 0.008)
    box(O, "Wall", 0xC3BCA5, 1.782, y + 0.233, z, 3.209, 0.016, 0.01)
# The upper flight turns back alongside the lift core. Only the
# public view from the landing above is modelled, not an underground map.
# Carry the tile around the turn, past the end of the divider. The
# underground photo shows a charcoal cove, steel rail and small downlights.
wall(O, 0.134, 5.892, 0xB4AFA5, -2.778, -2.549, 7.594, 1.968)
tiles(O, 0.156, 5.933, -2.74, 0.463, 9.517)
tiles(O.at(5.886, 9.534, -pi / 2), 0, 2.036, -2.75, 0.426, 0)
wall(O, 0.161, 5.91, 0x272726, -2.554, -2.425, 9.475, 0.043, "Lacquer")
box(O, "Wall", 0xCECCC4, 3.031, 8.546, 1.765, 5.753, 2.068, 2.654)
for x in [0.896, 2.492, 4.412]:
    light(O, x, 8.415, 0.421, 0, 0xFFEED7, 0.079)
    source(O, x, 8.415, 0.386, (x, 8.436, -2.48), 34, 0.55, (1, 0.925, 0.828), "Landing")
for y in [8.084, 8.567, 9.051]:
    box(O, "Wall", 0x837F74, 3.021, y, -2.548, 5.738, 0.009, 0.003)
for i in range(11):
    box(O, "Wall", 0x847F78, 0.632 + 0.483 * i, 8.552, -2.548, 0.008, 1.913, 0.003)
for h in [0.693, 0.937]:
    z = h - 2.553
    path(
        O,
        "Iron",
        0x887E6F,
        [
            (0.259, 7.969, z),
            (0.259, 9.223, z),
            (0.305, 9.342, z),
            (0.435, 9.389, z),
            (5.566, 9.389, z),
            (5.715, 9.33, z),
            (5.753, 9.201, z),
            (5.753, 7.65, z),
        ],
        0.021,
        10,
    )
    for i in range(6):
        x = 0.563 + 0.974 * i
        rod(O, "Iron", 0x746D61, (x, 9.389, z), (x, 9.527, z - 0.052), 0.014)
    for x, dx in [(0.259, -0.113), (5.753, 0.158)]:
        rod(O, "Iron", 0x746D61, (x, 8.608, z), (x + dx, 8.608, z - 0.054), 0.014)
# The lit wayfinding beam hangs under the street-level ceiling.
plaque(O, "tube", 1.782, 7.434, 0.921, 2.934, 0.394, "Lit")
for x in [0.259, 3.298]:
    for h in [0.693, 0.937]:
        path(
            O,
            "Iron",
            0x867F74,
            [
                (x + 0.004, 2.293, h - 0.036),
                (x, 2.319, h),
                (x, 2.813, h),
                (x, 7.626, h - 2.553),
                *(
                    [(x, 7.969, h - 2.553)]
                    if x < 1
                    else [
                        (x, 7.72, h - 2.553),
                        (x + 0.069, 7.776, h - 2.553),
                        (x + 0.17, 7.732, h - 2.553),
                        (x + 0.17, 7.563, h - 2.622),
                    ]
                ),
            ],
            0.021,
            10,
        )
        for t in range(6):
            y = 2.676 + t * 0.987
            z = h - max(0, y - 2.814) * 0.53 - 0.026
            rod(O, "Iron", 0x958C83, (x, y, z), (0.151 if x < 1 else 3.407, y, z - 0.061), 0.014)
source(O, 1.728, 2.91, 2.833, (1.99, 2.56, 0.02), 74, 2.11, (0.79, 0.884, 1), "C1b")

section("H05 | Hotel airlock, split-veneer lighting and front desk lifts")
room_start = 2.323
wall(O, 8.846, 11.741, 0x69503C, -0.181, 3.019, 2.346, 0.148, "Oak")
# Diagonal veneer meeting at the logo and three metal inlay lines
for a, b in [
    ((8.892, 0.0), (11.71, 2.831)),
    ((8.891, 3.01), (11.707, 0.222)),
    ((8.879, 1.23), (11.697, 1.23)),
]:
    bar(O, "Iron", 0x493321, (a[0], 2.336, a[1]), (b[0], 2.336, b[1]), 0.018, 0.014)
letters(O, "SUPERHOTEL", 10.308, 2.308, 1.591, 1.672, 0.202, white, 0.034)
plaque(O, "bath", 9.259, 2.297, 2.339, 0.548, 0.541, "Lit", coal, 0.05, 0.018)
box(O, "Glow", 0xFFCC71, 10.263, 2.313, 0.065, 2.791, 0.072, 0.045)
wall(O, 5.954, 10.904, 0xB3A58B, -0.182, 0.037, room_start, 12.4)
wall(O, 6.021, 10.955, 0xA7946B, 3.011, 3.109, room_start, 12.38, "Iron")
for f in [O.at(6.206, 0, pi / 2), O.at(8.884, 12.216, -pi / 2)]:
    end = 12.32 if f.x < 7 else 9.91
    start = room_start if f.x < 7 else 0.0
    wall(f, start, end, 0x96613A, 0.024, 3.056, 0.017, 0.17, "Oak")
    for i in range(18):
        x = start + (end - start) * (i + 0.5) / 18
        w = (end - start) / 18
        box(
            f,
            "Oak",
            rng.choice([0xAA7442, 0xC08855, 0xBF8650, 0xAC7647]),
            x,
            0.004,
            1.54,
            w - 0.011,
            0.027,
            2.984,
            0.002,
        )
    wall(f, start, end, 0x514331, 0.026, 0.101, -0.029, 0.086, "Iron")
    wall(f, start, end, 0xFFB75C, 2.945, 2.975, -0.032, 0.059, "Glow")
for j in range(5):
    y = 2.43 + j * 2.17
    for x in (6.822, 8.351):
        light(O, x, y, 3.01, 38, 0xFFD995)
    box(O, "Iron", 0x554D45, 7.54, y + 0.16, 3.002, 2.719, 0.035, 0.027)
    box(O, "Wall", 0x877C65, 7.516, y + 0.123, 0.038, 2.473, 0.01, 0.004)
for x in [6.224, 7.519, 8.827]:
    box(O, "Iron", champagne, x, 2.295, 1.505, 0.033, 0.101, 2.989, 0.004)
for i in range(2):
    x = 6.873 + 1.297 * i
    pane(O, "Glass", 0xD0C9A8, x, 2.304, 1.523, 1.283, 2.972)
    box(O, "Iron", 0x957652, x, 2.285, 0.071, 1.273, 0.068, 0.081)
    for j in range(4):
        pane(O, "Iron", champagne, x - 0.451 + j * 0.299, 2.293, 1.206, 0.074, 0.041)
    sign(O, "entrance", x, 2.283, 1.365, 0.608, 0.105, "Print")
box(O, "Iron", champagne, 7.522, 2.245, 2.974, 2.648, 0.133, 0.109)
box(O, "Lacquer", ink, 7.528, 2.182, 2.896, 0.269, 0.171, 0.079, 0.013)
entry(O, 6.335, 8.745, 4.846, 3.01, champagne)
for x in [6.31, 8.792]:
    box(O, "Iron", champagne, x, 4.866, 1.51, 0.151, 0.255, 2.98)
sign(O, "lift", 7.522, 4.689, 2.526, 1.593, 0.268, "Lit")
# Lifts at the end of the passage, with the second car offset to the right.
wall(O, 6.142, 10.964, 0x645648, 0.021, 3.02, 14.499, 0.129, "Iron")
for x in (7.378, 9.63):
    wall(O, x - 0.761, x + 0.761, 0x332D26, 0.045, 2.47, 14.415, 0.114, "Iron")
    for s in [-1, 1]:
        box(O, "Iron", champagne, x + s * 0.32, 14.371, 1.18, 0.639, 0.143, 2.26)
    plaque(O, "led", x, 14.366, 2.677, 0.242, 0.093, "Lit")
wall(O.at(6.197, 0, pi / 2), 12.213, 14.524, coal, 0.023, 3.041, 0, 0.125)
wall(O, 8.853, 11.008, 0x73593B, 0.023, 3.021, 12.066, 0.248, "Oak")
wall(O.at(10.929, 14.622, -pi / 2), 0, 2.55, 0x73593B, 0.023, 3.016, 0, 0.122, "Oak")
for y in [2.74, 5.603, 10.216]:
    source(O, 7.437, y, 2.93, (7.628, y + 0.49, 0.269), 107, 1.96, (1, 0.613, 0.244), "Lobby")
shade(O, 7.496, 3.571, 0.04, 2.416, 1.917)
