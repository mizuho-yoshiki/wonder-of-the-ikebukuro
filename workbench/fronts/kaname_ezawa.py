"""A narrow curry shop with two public entrances, Nishi-Ikebukuro 5-1-10.

Looking south from Azalea-dori the adjoining staircase occupies the right
recess. Rikkyo-dori meets the long shop obliquely at its other end.
"""

from math import pi, sin
from random import Random

from architecture import H, W, frame, wall, seal, vent, blade, plaque, light, day
from model import (
    O,
    bar,
    box,
    grid,
    ellipse,
    pane,
    rod,
    section,
    set_finish,
    shade,
    sign,
    site,
    source,
    turn,
    ring,
)
from kaname_south import casing, run, sandwich, slab, tube
from fittings import stool, cup_stack, condiments


T, tw = frame(2)
S, sw = frame(3)
E, ew = frame(4)
P = site["outline"]
views = {
    "front": ((-3.183, -12.534, 1.624), (1.821, 0.632, 5.311), 58),
    "detail": ((2.941, -4.11, 1.574), (1.412, 0.348, 1.757), 53),
    "rikkyo": (S(2.654, -5.294, 1.75), S(2.863, 0.31, 1.88), 58),
    "hall": (S(3.588, 0.573, 1.865), (2.142, 6.291, 1.641), 57),
    "through": ((1.167, -1.757, 1.661), (1.542, 6.772, 1.314), 38),
    "meal": ((0.573, 1.988, 1.751), (1.408, 2.717, 1.221), 51),
    "kiosk": ((2.031, 9.908, 1.789), (3.878, 9.296, 1.657), 61),
}
set_finish("Iron", roughness=0.309, metallic=0.611)
set_finish("Oak", roughness=0.452)
set_finish("Glass", roughness=0.104, metallic=0.052)
set_finish("Lacquer", roughness=0.307, metallic=0.184)
set_finish("Upper_Wall", roughness=0.203, metallic=0.182)

coal, akari, char, brass, stone = 0x22201E, 0xFFF3C2, 0x302D2B, 0xAC8A5C, 0xB9B1A5
white, cream, blue, silver, steel = 0xF9F4EA, 0xE9DDC9, 0x6792A6, 0xB9B8B1, 0x8D8B85
dark, brick, berry, veneer, oak = 0x351E14, 0x97533C, 0x923D25, 0x523728, 0x9B6A45
ivy, green, red, yellow = 0x006541, 0x005438, 0x9C1B16, 0xDBB939
base, deck, ceiling, head = 0.066, 0.431, 2.909, 3.642
rng = Random(50110)
section("01 · Four storeys, brick stair core and pale stone reveal")
# The upper floors step with the survey. The flanking wall facing Futamata
# has its own punched windows, visible above both sloping police roofs.
slab(O, P, H - 0.162, H, 0x81766B)
slab(O, P, ceiling + 0.045, head - 0.058, stone)
slab(O, P, -0.192, base, 0x8C8375)
for i in (1, 2, 3, 4):
    f, w = frame(i)
    wall(f, 0, w, brick if i in (2, 3) else 0xB1A496, head - 0.099, H, 0.013, 0.188)
wall(O, 0, W, stone, head - 0.092, H, 0.013, 0.167)
WALL, length = run(P[4], P[5])
wall(WALL, 0, length, 0x967F71, -0.138, H, 0.011, 0.151)
seal(WALL, 0, length, 0.03, H - 0.071, 0.01, 0x7A6A62, 1.756, 1.267)
wall(E, 0.008, ew - 0.021, 0xA18670, -0.15, head, 0.014, 0.137)
seal(E, 0.005, ew - 0.098, 0.029, H - 0.047, 0.011, 0x78665B, 2.374, 1.429)


# Alternate joint rows on the ochre ceramic tiles. Fine joints dissolve
# well before one-pixel aliasing on the diagonal sightline.
def tile(f, a, b, lo, hi, y, c=0x6C422F, sx=0.152, sz=0.104):
    cols = round((b - a) / sx)
    rows = round((hi - lo) / sz)
    for i in range(1, cols):
        pane(f, "Rib", c, a + (b - a) * i / cols, y - 0.003, (hi + lo) / 2, 0.007, hi - lo)
    for j in range(1, rows):
        pane(f, "Rib", c, (a + b) / 2, y - 0.004, lo + (hi - lo) * j / rows, b - a, 0.007)


def upper(f, a, b, z, h, n, depth=-0.052, bays=None):
    mid = (z + h) / 2
    span = (b - a) / n
    wall(f, a, b, coal, z, h, depth, 0.116)
    for i in range(n):
        x = a + span * (i + 0.5)
        col = rng.choice((0x3E4140, 0x586059, 0x464C4C, 0x454541, 0x575853))
        pane(f, "Upper_Wall", col, x, depth - 0.003, mid, span - 0.026, h - z - 0.031)
        if bays and i in bays:
            length = rng.choice((0.272, 0.911, h - z - 0.13))
            pane(f, "Wall", 0xA89E88, x, depth - 0.006, h - 0.031 - length / 2, span - 0.061, length)
            for j in range(int(length / 0.079)):
                pane(f, "Rib", 0x6C6053, x, depth - 0.009, h - 0.061 - j * 0.079, span - 0.066, 0.008)
        if i:
            box(f, "Iron", 0x3A3734, x - span / 2, depth - 0.019, mid, 0.036, 0.073, h - z)
    casing(f, (a + b) / 2, depth - 0.021, mid, b - a, h - z, 0x393633, 0.052, 0.086)
    box(f, "Iron", 0x69584E, (a + b) / 2, depth - 0.04, z + 0.017, b - a + 0.077, 0.124, 0.049)


tile(T, 0.007, tw - 0.012, head - 0.092, H, 0.01)
tile(S, 0.012, sw - 0.02, head - 0.095, H, 0.009)
rise = (H - head) / 3
for j in range(3):
    z = head + j * rise
    upper(O, 0.185, W - 0.062, z + 0.364, z + 1.986, 2, bays=(j % 2,))
    upper(T, 0.019, tw - 0.199, z + 0.364, z + 1.986, 2, bays=(0,))
    # Brown apron turns at the outside corner to meet the service side.
    for f, a, b in ((E, 0.162, 2.561), (E, ew - 2.72, ew - 0.194), (S, 0.177, sw - 0.35)):
        if f is S:
            upper(f, a, b, z + 0.101, z + 1.89, 5, bays=(0, 1, 3, 4))
        elif f is E and a < 1:
            upper(f, a, b, z + 0.172, z + 1.866, 2, bays=(0,))
        else:
            upper(f, a, b, z + 0.328, z + 2.012, 2, bays=(0, 1))
    for f, w in ((O, W), (T, tw), (S, sw), (E, ew)):
        box(f, "Iron", 0x65554A, w / 2, -0.004, z + rise - 0.068, w, 0.044, 0.071)
    # The bay over the Koban-facing corner projects just a little beyond the sill.
    for f, a, b in ((O, 0.003, W - 0.029), (E, ew - 2.438, ew - 0.011)):
        wall(f, a, b, brick, z - 0.071, z + 0.33, -0.061, 0.168)
        tile(f, a, b, z - 0.069, z + 0.312, -0.062)
        box(f, "Iron", 0x746963, (a + b) / 2, -0.069, z + 0.33, b - a, 0.213, 0.061)
    for f, x in ((E, ew - 2.212), (S, 0.532)):
        box(f, "Iron", 0x3A3A32, x, -0.08, z + 1.702, 0.371, 0.039, 0.043)
for f, w in ((O, W), (T, tw), (E, ew), (S, sw), (WALL, length)):
    box(f, "Iron", 0x867669, w / 2, 0.019, H - 0.053, w + 0.035, 0.262, 0.097)
# The weathered white columns stop in front of the corner stone.
for f, u in ((O, 0.071), (O, W - 0.063), (S, 0.117), (S, sw - 0.115)):
    width = 0.144 if f is O else 0.223
    box(
        f,
        "Wall",
        0xCFC3AF,
        u,
        0.106,
        1.806,
        width,
        0.314,
        3.702,
        0.005,
        wear={"floor": 0.052, "fade": 0.422, "strength": 0.31},
    )
    box(f, "Iron", 0x53473F, u, -0.067, 0.921, width + 0.011, 0.036, 0.046, 0.003)

section("02 · Tile staircase and landing of Ezawa Building")
wall(T, 0.017, tw - 0.017, brick, 2.628, head, 0.002, 0.424)
tile(T, 0.021, tw - 0.021, 2.645, head, -0.001)
for x in (0.107, tw - 0.11):
    wall(T, x - 0.105, x + 0.105, brick, 0.063, 2.768, 0.006, 3.938)
    tile(T, x - 0.103, x + 0.103, 0.082, 2.627, 0.005)
    g = T.at(x + (0.107 if x < 0.2 else -0.107), 0.006, pi / 2)
    tile(g, 0, 3.824, 0.103, 2.787, 0.001)
    g = T.at(x + (0.234 if x < 0.2 else -0.234), 0)
    tube(g, "Iron", steel, [(0, 0.053, 1.023), (0, 0.212, 1.035), (0, 3.328, 3.333)], 0.023, 8)
    for j in (0, 5, 10):
        y = 0.14 + 0.257 * j
        bar(
            g,
            "Iron",
            char,
            (0, y, 0.993 + 0.189 * j),
            (-0.13 if x < 0.2 else 0.13, y, 0.932 + 0.189 * j),
            0.024,
        )
for j in range(12):
    y, z = 0.039 + 0.259 * j, base + 0.192 * (j + 1)
    wall(T, 0.197, tw - 0.197, 0x80442F, base - 0.045, z, y, 0.263)
    tile(T, 0.202, tw - 0.201, z - 0.19, z, y - 0.004, 0xB58F79, 0.171, 0.118)
    box(T, "Iron", 0xC8B096, tw / 2, y + 0.018, z - 0.002, tw - 0.398, 0.062, 0.025)
    box(T, "Wall", 0x5B3223, tw / 2, y - 0.008, z - 0.027, tw - 0.402, 0.008, 0.018)
    for k in range(9):
        box(T, "Rib", 0xA8816D, 0.381 + 0.169 * k, y + 0.159, z, 0.011, 0.218, 0.004)
wall(T, 0.166, tw - 0.174, 0x503729, 0.071, 3.327, 3.289, 0.241)
# Name reads above the doorway in raised silver letters on the existing tile.
plaque(T, "ezawa", tw / 2, -0.01, 2.981, 1.316, 0.26, "Print", 0x874937, 0.019, 0.007)
light(T, tw / 2, 0.287, 2.625, 13, 0xFFE3AB)
light(T, tw / 2, 1.351, ceiling, 11, day)

section("03 · Dark door frames, paired fixed lights and curry signs")


# The restaurant opens onto both streets. The rear entrance
# follows the skewed frontage.
def front(f, a, b, y, lo, top, split):
    glassLo = lo + 0.039
    casing(f, (a + b) / 2, y, (lo + top) * 0.5, b - a, top - lo, coal, 0.056, 0.154)
    left, right = split
    for x in (left, right):
        box(f, "Iron", coal, x, y, (top + lo) / 2, 0.05, 0.192, top - lo, 0.004)
    for u, v in ((a, left), (left, right), (right, b)):
        x, w = (u + v) * 0.5, v - u
        t = y - 0.039 if u == left else y + 0.012
        if f is O and u != left:
            wall(f, u + 0.02, v - 0.021, green, lo + 0.079, 0.886, t, 0.093, "Lacquer")
            box(f, "Iron", coal, x, t - 0.028, 0.899, w, 0.081, 0.055)
            box(f, "Iron", coal, x, t, 0.132, w, 0.134, 0.088)
            pane(f, "Glass", 0xC5D0C3, x, t + 0.007, (top + 0.912) * 0.5, w - 0.028, top - 0.932)
        else:
            pane(f, "Glass", 0xC1CCC2, x, t, (top + glassLo) * 0.5, w - 0.036, top - glassLo)
        if u == left:
            casing(f, x, t, (top + lo) / 2, w, top - lo, 0x1D1C1B, 0.042, 0.105)
            box(f, "Iron", 0x282320, x, t, 0.162, w, 0.139, 0.093)
    # The small manual pull is separate from the sliding track.
    u = left + 0.092 if f is O else right - 0.092
    tube(
        f,
        "Iron",
        steel,
        [(u, y - 0.092, 0.806), (u, y - 0.168, 0.806), (u, y - 0.168, 1.235), (u, y - 0.092, 1.235)],
        0.013,
        9,
    )
    for z in (0.823, 1.215):
        rod(f, "Iron", silver, (u, y - 0.103, z), (u, y + 0.037, z), 0.021, 8)
    box(f, "Iron", 0xA99F94, (a + b) / 2, y - 0.119, lo + 0.007, b - a, 0.255, 0.012)
    sign(f, "door", (left + right) / 2, y - 0.044, 1.235, 0.555, 0.269)
    sign(f, "opend", (left + right) / 2 + 0.107, y - 0.047, 1.539, 0.164, 0.087)
    box(f, "Iron", coal, (a + b) / 2, y - 0.046, top + 0.063, b - a, 0.186, 0.128, 0.004)


def spot(f, x, z, y=-0.361):
    bar(f, "Iron", 0x2E2C29, (x, 0.006, z - 0.208), (x, y, z + 0.096), 0.024)
    rod(f, "Iron", coal, (x, y, z + 0.096), (x, y + 0.079, z - 0.053), 0.049, 10, 0.071)
    rod(f, "Glow", akari, (x, y + 0.079, z - 0.053), (x, y + 0.085, z - 0.062), 0.062, 10)
    source(f, x, y + 0.016, z - 0.109, (x, 0.039, z - 0.667), 21, 0.509, (1, 0.781, 0.435), "Menu light")


front(O, 0.123, W - 0.119, 0.165, base, 2.298, (0.779, 1.62))
wall(O, 0.116, W - 0.117, 0xAD9882, 2.373, head - 0.011, 0.012, 0.279)
box(O, "Iron", coal, W / 2, -0.047, 2.828, W - 0.267, 0.112, 0.896, 0.004)
plaque(O, "hinoya", W / 2, -0.113, 2.827, W - 0.31, 0.841, "Lit", 0x263129, 0.05, 0.018)
sign(O, "copy", 1.933, 0.166, 0.518, 0.577, 0.709)
plaque(O, "win", 0.458, 0.157, 2.043, 0.48, 0.148, "Print", ivy, 0.011, 0.005)
plaque(O, "award", 0.436, 0.164, 1.532, 0.511, 0.688, "Print", char, 0.012, 0.005)
plaque(O, "menu", 1.947, 0.171, 1.579, 0.514, 0.683, "Print", char, 0.012, 0.005)
# Hand-sized paper announcements flank the glass door emblem. They leave
# a narrow, clear line of sight between the two menus and the tables.
for x, z, w, h, label in (
    (1.067, 1.829, 0.226, 0.289, "poster"),
    (1.368, 1.858, 0.211, 0.228, "award"),
    (1.273, 0.912, 0.191, 0.266, "menu"),
    (1.811, 1.178, 0.143, 0.176, "award"),
):
    sign(O, label, x, 0.118, z, w, h, "Tag")
for j in range(3):
    pane(O, "Wall", 0xD3D0C8, 1.21, 0.119, 1.019 + 0.019 * j, 0.63, 0.011)
sign(O, "open", 0.694, 0.119, 0.633, 0.093, 0.312)
# Direct lighting strips below the rolled roof tiles.
box(O, "Oak", 0x64442E, W / 2, -0.115, 3.353, W - 0.071, 0.503, 0.164, 0.004)
for k in range(15):
    x = 0.109 + k * 0.154
    rod(O, "Iron", 0x4D453D, (x, 0.101, 3.503), (x, -0.379, 3.416), 0.057, 10)
    rod(O, "Iron", 0x766F64, (x, -0.379, 3.416), (x, -0.392, 3.416), 0.038, 9)
for x in (0.673, 1.719):
    box(O, "Iron", steel, x, -0.232, 3.243, 0.963, 0.088, 0.059, 0.005)
    box(O, "Glow", 0xFFF0D9, x, -0.249, 3.21, 0.902, 0.048, 0.027, 0.003)
for x in (0.243, 2.137):
    spot(O, x, 3.519, -0.636)
blade(O, "hinoyaBlade", 0.085, -0.441, 2.861, 0.742, 0.821, 0xD6D6CF)
light(O, 0.657, -0.036, 2.342, 13, day, 0.043)
# The easel and the small, water-weighted banner are set on the margins,
# keeping the yellow doormat and the central way through completely clear.
box(O, "Twill", yellow, 1.196, -0.208, 0.014, 0.839, 0.514, 0.025, 0.004)
sandwich(O, "board", 2.014, -0.288, 0.001, 0.383, 0.821, 0x682E21, False, -0.086)


def flag(f, x, y, angle):
    g = f.at(x, y, angle)
    box(g, "Object", 0x46443F, 0, 0, 0.056, 0.298, 0.291, 0.112, 0.022)
    turn(g, "Object", 0x45443C, 0, 0, 0.09, [(0.127, 0), (0.128, 0.05), (0.046, 0.076), (0.04, 0.092)], 10)
    rod(g, "Iron", silver, (0, 0, 0.173), (0, 0, 1.778), 0.012, 7)
    rod(g, "Iron", silver, (-0.008, 0, 1.755), (0.348, 0, 1.755), 0.01, 7)
    grid(
        "Print",
        white,
        6,
        15,
        lambda u, v: g(0.023 + 0.293 * u, 0.034 * sin(v * 12 + u * 4), 0.379 + v * 1.357),
        "flag",
        smooth=True,
    )
    for j in range(4):
        box(g, "Cotton", 0xCCCCC0, 0.017, 0, 0.443 + 0.415 * j, 0.056, 0.039, 0.043)


flag(O, 0.029, -0.284, -0.231)
wall(S, 0.015, sw - 0.059, stone, 2.562, head, 0.012, 0.208)
wall(S, 0.005, 1.742, 0x2F2119, base, 2.703, 0.177, 0.158)
wall(S, 4.245, sw - 0.061, 0xC3B9A5, 0.023, 2.608, 0.011, 0.296)
front(S, 1.744, 4.259, 0.316, base, 2.418, (1.898, 3.111))
for j in range(4):
    box(S, "Iron", coal, 3, 0.149, 2.537 + 0.041 * j, 2.499, 0.199, 0.033, 0.002, 0.273)
plaque(S, "hinoya", 2.054, -0.08, 3.126, 3.492, 0.876, "Lit", 0x37443C, 0.058, 0.023)
for x in (0.433, 1.541, 2.63, 3.794):
    spot(S, x, 3.736, -0.504)
for x in (2.149, 3.716):
    light(S, x, 0.086, 2.511, 12, day, 0.044)
# The outside Japanese timber grille is separate from the wall of the
# restaurant. Its slats throw a second set of shadows from the canopy.
for z in (0.144, 1.16, 2.546):
    box(S, "Oak", dark, 0.944, 0.027, z, 1.691, 0.103, 0.074, 0.005)
for j in range(25):
    x = 0.128 + j * 0.069
    box(S, "Oak", 0x4A2B1B, x, -0.036, 1.324, 0.036, 0.107, 2.602, 0.003, grain={"along": "z"})
for x in (0.077, 1.833):
    box(S, "Oak", dark, x, -0.038, 1.324, 0.074, 0.146, 2.618, 0.004)
plaque(S, "bell", 1.402, -0.121, 1.471, 0.589, 1.189, "Print", ivy, 0.011, 0.002)
for x in (1.124, 1.677):
    for z in (0.916, 2.014):
        rod(S, "Iron", silver, (x, -0.123, z), (x, -0.138, z), 0.015, 7)
box(S, "Iron", 0x888680, 4.821, -0.172, 2.82, 0.389, 0.431, 0.298, 0.017)
tube(
    S,
    "Iron",
    0xB5AE9F,
    [
        (4.81, -0.193, 2.897),
        (4.566, -0.157, 3.015),
        (4.329, -0.124, 3.02),
        (4.285, -0.111, 2.629),
        (3.967, -0.095, 2.57),
        (1.911, -0.094, 2.556),
    ],
    0.039,
    9,
)
for x in (2.336, 3.507, 4.308):
    box(S, "Iron", silver, x, -0.124, 2.569, 0.026, 0.089, 0.101)
plaque(S, "poster", 4.887, -0.063, 1.682, 0.654, 0.889, "Lit", 0x766E63, 0.064, 0.022)
# The weighted sign has inset menu, a black surround and a row of orange
# lamps on both sides. Fix the four wheels underneath the lower plinth.
g = S.at(4.883, -0.402, -0.044)
for x in (-0.257, 0.257):
    for d in (-0.138, 0.138):
        rod(g, "Object", coal, (x - 0.022, d, 0.048), (x + 0.022, d, 0.048), 0.048, 8)
box(g, "Iron", coal, 0, 0, 0.111, 0.696, 0.419, 0.062, 0.006)
box(g, "Iron", char, 0, 0.026, 0.666, 0.619, 0.223, 1.078, 0.012)
plaque(g, "poster", 0, -0.104, 0.664, 0.525, 0.967, "Lit", coal, 0.053, 0.025)
for d in (-1, 1):
    for j in range(10):
        z = 0.201 + j * 0.102
        rod(g, "Letter", 0xE88328, (d * 0.29, -0.117, z), (d * 0.29, -0.089, z), 0.02, 8)
tube(
    g, "Iron", coal, [(-0.261, 0, 1.207), (-0.199, 0, 1.241), (0.185, 0, 1.241), (0.266, 0, 1.207)], 0.016, 8
)
flag(S, 5.394, -0.266, 0.143)
box(S, "Twill", 0x786250, 2.766, -0.091, 0.013, 1.653, 0.427, 0.026, 0.004)
for i in range(4):
    box(S, "Iron", steel, 2.726, -0.235 + i * 0.094, 0.028, 1.479, 0.012, 0.005)

section("04 · Raised dining floor between the street thresholds")
# The two entrances are visible through one another. Give each vestibule
# its own floor rather than running a flat sill through the dining space.
wall(O, 0.093, 0.187, cream, base, ceiling, 0.263, 11.658)
wall(O, 0.13, 0.215, 0x342821, base, 1.449, 0.387, 11.413)
wall(O, 2.193, 2.375, cream, base, ceiling, 0.297, 4.576)
wall(O, 2.169, 2.25, 0x372920, base, 1.516, 0.389, 4.378)
wall(O, 2.176, 4.35, cream, base, ceiling, 4.621, 0.214)
wall(O, 2.234, 4.341, 0x382514, base, 1.38, 4.772, 0.092)
wall(O, 4.244, 4.428, cream, base, ceiling, 4.713, 10.423)
wall(O, 4.193, 4.297, 0x39261B, base, 1.366, 4.816, 10.337)
for f, x, y, length in ((O, 0.187, 5.906, 11.235), (O, 2.151, 2.572, 4.513), (O, 4.179, 9.061, 8.453)):
    box(f, "Oak", 0x553826, x, y, 1.379, 0.115, length, 0.039)


# Rear door step: first full step is approximately 80 cm behind the glazing.
# Locate the opposite side in the survey frame and clip to the west wall.
def to_x(g, u, v, x):
    return g(u + (x - g(u, v)[0]) / g.c, v)[:2]


for j in range(3):
    y = 0.931 + j * 0.276
    z = base + (deck - base) * (j + 1) / 3
    box(O, "Wall", 0x5B554C, 1.176, y + 0.139, (base + z) / 2, 2.056, 0.284, z - base)
    box(O, "Iron", steel, 1.176, y + 0.017, z, 2.052, 0.029, 0.012)
    d = 0.746 + j * 0.27
    poly = [
        to_x(S, 0, d, 4.29),
        to_x(S, 0, d, 0.172),
        to_x(S, 0, d + 0.274, 0.172),
        to_x(S, 0, d + 0.274, 4.29),
    ]
    slab(O, poly, base - 0.001, z, 0x584F42)
    f, w = run(*poly[:2])
    box(f, "Iron", steel, w / 2, 0.026, z, w - 0.009, 0.042, 0.011)
slab(
    O,
    [
        (0.149, 1.738),
        (2.257, 1.738),
        (2.257, 4.726),
        (4.291, 4.726),
        to_x(S, 0, 1.548, 4.291),
        to_x(S, 0, 1.548, 0.149),
    ],
    base - 0.03,
    deck,
    0x625B4F,
)
for j in range(13):
    y = 1.839 + j * 0.664
    w = 1.958 if y < 4.83 else 3.941
    box(O, "Rib", 0x47443F, 0.231 + w / 2, y, deck + 0.001, w, 0.007, 0.003)
    for x in (0.876, 1.551, 2.18, 2.855, 3.53):
        if x > 2.172 and y < 4.82:
            continue
        box(O, "Rib", 0x47443F, x, y + 0.327, deck + 0.001, 0.006, 0.654, 0.003)
for f, x, y in ((O, 1.153, 0.553), (S, 2.569, 0.523)):
    box(f, "Twill", 0xBD9E31, x, y, base + 0.012, 0.862, 0.394, 0.019, 0.004)
# Powder-blue ceiling, track lights, square return and recessed downlights.
slab(O, P, ceiling, ceiling + 0.052, blue)
for y in (2.735, 6.659, 9.786):
    x = 1.036 if y < 4 else 2.107
    box(O, "Wall", 0xDDD7C6, x, y, ceiling - 0.039, 0.768, 0.879, 0.08, 0.023)
    for j in range(8):
        box(O, "Iron", 0x6C685E, x, y - 0.268 + j * 0.076, ceiling - 0.087, 0.506, 0.023, 0.016)
    casing(O.at(x, y), 0, 0, ceiling - 0.049, 0.756, 0.043, white, 0.019, 0.81)
for x, start, end in ((1.615, 0.338, 4.652), (1.839, 4.688, 11.117)):
    box(O, "Iron", 0x393330, x, (start + end) * 0.5, ceiling - 0.026, 0.041, end - start, 0.061)
    for j in range(round((end - start) / 0.944)):
        y = start + 0.39 + j * 0.921
        bar(O, "Iron", coal, (x, y, ceiling - 0.045), (x, y, ceiling - 0.122), 0.024)
        rod(O, "Iron", coal, (x, y, ceiling - 0.124), (x - 0.073, y, ceiling - 0.231), 0.042, 9)
        rod(O, "Glow", akari, (x - 0.073, y, ceiling - 0.231), (x - 0.081, y, ceiling - 0.246), 0.039, 9)
        source(
            O,
            x - 0.123,
            y,
            ceiling - 0.256,
            (x - 0.634, y, 0.893),
            21,
            0.553,
            (1, 0.851, 0.639),
            "Kitchen track",
        )
for x, u, n in ((0.413, 0.811, 4), (3.781, 5.347, 7)):
    for j in range(n):
        light(O, x, u + 0.91 * j, ceiling - 0.007, 22, day, 0.042)
for x, y in ((1.207, 1.519), (1.171, 3.657), (2.401, 5.621), (2.77, 8.541), (1.521, 10.577), (2.472, 12.686)):
    source(O, x, y, 2.671, (x, y, 0.961), 49, 1.617, (1, 0.886, 0.732), "Dining floor")
light(S, 3.277, 0.631, ceiling, 17, day)
light(S, 3.674, 1.612, ceiling, 16, day)

section("05 · Counter, condiments, water service and table settings")


def chair(f):
    for x in (-0.163, 0.163):
        bar(f, "Oak", char, (x, -0.157, 0), (x, -0.142, 0.389), 0.034)
        bar(f, "Oak", char, (x, 0.182, 0), (x, 0.221, 0.795), 0.033)
        bar(f, "Oak", char, (x, -0.141, 0.142), (x, 0.189, 0.142), 0.027)
    box(f, "Oak", 0x362821, 0, 0, 0.383, 0.379, 0.389, 0.049, 0.009)
    box(f, "Object", 0x3B3129, 0, 0, 0.425, 0.381, 0.358, 0.058, 0.021)
    for j in range(3):
        box(f, "Oak", 0x302823, 0, 0.201 + j * 0.005, 0.568 + j * 0.087, 0.347, 0.025, 0.059, 0.005)
    for x in (-0.09, 0, 0.09):
        box(f, "Oak", char, x, 0.206, 0.615, 0.021, 0.031, 0.154)
    shade(f, 0, 0, 0.002, 0.427, 0.424)


def jug(g):
    # Long, open handle and the independent rim catch the street-side light.
    body = [
        (0.061, 0.003),
        (0.079, 0.009),
        (0.083, 0.054),
        (0.087, 0.212),
        (0.089, 0.236),
        (0.083, 0.249),
        (0.072, 0.247),
        (0.077, 0.038),
        (0.054, 0.037),
    ]
    turn(g, "Case", 0xCEE5DD, 0, 0, 0, body, 12)
    turn(g, "Case", 0xBCDAD9, 0, 0, 0.034, [(0.069, 0), (0.077, 0.132)], 12)
    turn(
        g,
        "Object",
        0xD5D0BE,
        0,
        0,
        0,
        [(0.086, 0.223), (0.089, 0.235), (0.08, 0.248), (0.032, 0.26), (0.03, 0.277)],
        12,
    )
    loop = [
        (-0.082, 0, 0.066),
        (-0.122, 0, 0.069),
        (-0.151, 0, 0.111),
        (-0.151, 0, 0.185),
        (-0.119, 0, 0.217),
        (-0.08, 0, 0.218),
    ]
    tube(g, "Object", 0xC8C4B6, loop, 0.009, 7)
    for z in (0.05, 0.082, 0.114, 0.146, 0.178):
        box(g, "Fine", white, 0, -0.086, z, 0.022, 0.004, 0.003)
    ring(g, "Lacquer", 0xD5D1C8, 0, 0, 0.012, 0.072, 0.006, 12)


def tray(g, order):
    box(g, "Object", 0x2D2521, 0, 0, 0.009, 0.333, 0.163, 0.018, 0.006)
    for d in (-1, 1):
        box(g, "Object", 0x3B3129, 0.163 * d, 0, 0.027, 0.011, 0.161, 0.048, 0.002)
        box(g, "Object", 0x3B3129, 0, 0.079 * d, 0.027, 0.329, 0.01, 0.048, 0.002)
    for x in (-0.094, 0.01):
        cup_stack(g, x, 0.001, 0.019, 3 + order % 2, 0xDBDAD1, 0.022)
    box(g, "Case", 0xDAE2D6, 0.112, 0.009, 0.08, 0.081, 0.099, 0.136, 0.006)
    for j in range(6):
        box(g, "Fine", red, 0.112, 0.015, 0.028 + j * 0.017, 0.069, 0.081, 0.006)
    box(g, "Iron", silver, 0.112, 0, 0.154, 0.089, 0.114, 0.014, 0.002)


def plate(g):
    turn(
        g,
        "Object",
        white,
        0,
        0,
        0,
        [(0.081, 0.003), (0.134, 0.026), (0.136, 0.037), (0.118, 0.039), (0.103, 0.026)],
        16,
    )
    ellipse(g, "Object", 0xF0DDAE, -0.036, 0.009, 0.039, 0.073, 0.087, 0.031, 11)
    ellipse(g, "Lacquer", 0x75361A, 0.028, -0.018, 0.036, 0.084, 0.092, 0.013, 11)
    for j in range(6):
        x, y = -0.067 + 0.026 * j, -0.008 + 0.005 * j
        box(g, "Object", 0xBC6C20, x, y, 0.075, 0.022, 0.103 - 0.005 * abs(j - 2), 0.024, 0.004)
        box(g, "Object", 0xE49835, x, y, 0.084, 0.018, 0.097 - 0.006 * abs(j - 2), 0.011, 0.003)
        for i in range(3):
            x1, y1 = x + rng.uniform(-0.009, 0.009), y + rng.uniform(-0.038, 0.038)
            ellipse(g, "Fine", 0xCC7124, x1, y1, 0.094, 0.004, 0.005, 0.003, 6)
    # Spoon lies flat next to the plate.
    rod(g, "Fine", silver, (0.141, -0.097, 0.005), (0.139, 0.036, 0.008), 0.004, 6)
    ellipse(g, "Iron", silver, 0.139, 0.053, 0.009, 0.014, 0.026, 0.005, 8)


# First two tables share a fixed bench under the northern stair core.
box(O, "Oak", 0x49372C, 2.007, 3.344, deck + 0.194, 0.394, 2.523, 0.388, 0.019)
box(O, "Object", 0x4E3B30, 1.979, 3.344, deck + 0.416, 0.415, 2.542, 0.098, 0.029)
box(O, "Object", 0x47362C, 2.127, 3.344, deck + 0.642, 0.096, 2.529, 0.432, 0.026)
for j, y in enumerate((2.724, 3.964)):
    f = O.at(1.488, y, 0, deck)
    box(f, "Iron", char, 0, 0, 0.378, 0.103, 0.107, 0.698, 0.007)
    box(f, "Iron", char, 0, 0, 0.023, 0.415, 0.729, 0.044, 0.009)
    box(f, "Oak", 0x966846, 0, 0, 0.738, 0.628, 1.197, 0.058, 0.022, grain={"along": "y"})
    for dy in (-0.278, 0.278):
        chair(f.at(-0.369, dy, pi / 2))
    tray(f.at(0.117, 0.421, 0, 0.767), j)
    jug(f.at(0.019, -0.481, -pi / 4, 0.767))
    if j == 0:
        plate(f.at(-0.061, 0.017, -0.15, 0.767))
    for z in (1.067, 1.734):
        plaque(
            O.at(2.1, y, -pi / 2),
            "poster" if z > 1.4 else "menu",
            0,
            -0.024,
            z + 0.148,
            0.309,
            0.422,
            "Print",
            oak,
            0.022,
            0.004,
        )
# The single seats along the long side have round leather cushions, a low
# brass ring and a line of condiments above the wall-mounted shelf.
counter_h = deck + 0.756
for y1, y2 in ((5.277, 8.968), (9.869, 10.791)):
    y, w = (y1 + y2) * 0.5, y2 - y1
    box(O, "Oak", 0x6A452C, 3.913, y, counter_h - 0.029, 0.571, w, 0.057, 0.011, grain={"along": "y"})
    box(O, "Oak", dark, 4.067, y, counter_h + 0.158, 0.222, w, 0.047, 0.005)
    for d in (y1 + 0.096, y2 - 0.096):
        box(O, "Oak", 0x402C20, 3.965, d, (deck + counter_h) * 0.5, 0.363, 0.042, 0.712)
    for j in range(round(w / 0.672)):
        v = y1 + w * (j + 0.5) / round(w / 0.672)
        stool(O, 3.354, v, deck, "diner", 0x24211E, 0x804A2F, foot=0x725B39, shadow=0.367)
        if j % 2 == 0:
            condiments(O.at(4.048, v, -pi / 2, counter_h + 0.181), coal, sticks=5)
        else:
            jug(O.at(3.981, v, -pi / 2, counter_h))
            cup_stack(O, 3.977, v - 0.18, counter_h, 4, 0xA9A9A1)
for j in range(3):
    plaque(
        O.at(4.191, 6.997 + j * 0.398, -pi / 2),
        "bell" if j == 0 else "poster",
        0,
        -0.014,
        1.851,
        0.352,
        0.535,
        "Print",
        0xD9CBAB,
        0.02,
        0.005,
    )
# A small trolley and the staff-side exchange surface break the silhouette.
box(O, "Oak", dark, 3.842, 5.015, 0.867, 1.074, 0.443, 0.838, 0.012)
box(O, "Oak", veneer, 3.841, 5.014, 1.295, 1.134, 0.478, 0.059, 0.009)
tray(O.at(3.621, 4.981, 0, 1.325), 1)
jug(O.at(3.969, 4.991, 0, 1.325))

section("06 · Ticket terminal, open kitchen and serving hatch")
# The screen faces the aisle at the end of the eating counter. It does not
# intrude into the clear path from the southern stepped landing.
Q = O.at(3.721, 9.411, -pi / 2, deck)
box(Q, "Wall", 0x45443E, 0, 0.19, 0.794, 0.704, 0.387, 1.583, 0.011)
box(Q, "Iron", 0xD3CCB9, 0, 0.138, 0.654, 0.687, 0.363, 0.793, 0.02)
casing(Q, 0, -0.049, 1.187, 0.737, 0.534, 0x882629, 0.047, 0.124, "Lacquer")
plaque(Q, "screen", 0, -0.122, 1.185, 0.641, 0.424, "Lit", coal, 0.054, 0.015)
plaque(Q, "menu", 0, 0.141, 1.832, 0.64, 0.767, "Lit", char, 0.103, 0.032)
for x in (-0.314, 0.314):
    box(Q, "Glow", 0xE8EFE6, x, 0.109, 1.82, 0.019, 0.021, 0.705)
plaque(Q, "cash", 0, -0.06, 0.812, 0.645, 0.186, "Tag", 0xBFBDAB, 0.061, 0.005)
for x in (-0.179, 0.113):
    box(Q, "Iron", 0x30312C, x, -0.064, 0.496, 0.212, 0.084, 0.136, 0.011)
    box(Q, "Iron", 0xB7AD96, x, -0.083, 0.432, 0.221, 0.117, 0.021, 0.005)
    box(Q, "Iron", coal, x, -0.094, 0.552, 0.172, 0.044, 0.013)
box(Q, "Lacquer", 0x2C352F, 0.157, -0.119, 0.827, 0.222, 0.138, 0.092, 0.009)
box(Q, "Letter", 0x69B485, 0.153, -0.192, 0.845, 0.157, 0.013, 0.019)
box(Q, "Iron", 0x959684, -0.191, -0.091, 0.832, 0.167, 0.083, 0.088, 0.007)
rod(Q, "Iron", char, (-0.186, -0.133, 0.826), (-0.186, -0.111, 0.826), 0.039, 10)
# Stainless steel service surface and undercounter cupboards.
box(O, "Iron", 0x817E72, 0.471, 8.033, 0.856, 0.517, 5.447, 0.848, 0.007)
box(O, "Iron", 0xB1ABA0, 0.514, 8.031, 1.284, 0.604, 5.457, 0.043, 0.007)
for j in range(8):
    y = 5.699 + 0.662 * j
    box(O, "Iron", 0xA7A599, 0.733, y, 0.884, 0.051, 0.634, 0.717, 0.009)
    box(O, "Iron", 0x514D44, 0.766, y, 1.112, 0.041, 0.234, 0.034, 0.004)
box(O, "Iron", steel, 0.265, 8.09, 1.601, 0.113, 5.506, 0.666)
box(O, "Iron", 0x686660, 0.731, 7.982, 2.628, 1.115, 5.502, 0.427, 0.009)
box(O, "Wall", 0xBA9A72, 0.774, 7.99, 2.867, 1.236, 5.521, 0.087)
for j in range(7):
    y = 5.647 + 0.765 * j
    box(O, "Iron", 0x787A74, 1.287, y, 2.633, 0.066, 0.742, 0.373, 0.004)
    box(O, "Iron", 0x3A3832, 1.331, y, 2.455, 0.038, 0.742, 0.032)
    for i in range(7):
        box(O, "Rib", 0x4E5453, 0.887, y - 0.243 + i * 0.087, 2.402, 0.573, 0.021, 0.016)
    if j % 2 == 0:
        box(O, "Glow", 0xF3FCF6, 0.673, y, 2.385, 0.229, 0.547, 0.023)
        source(O, 0.803, y, 2.338, (0.442, y, 1.23), 13, 0.542, (0.841, 0.924, 1), "Kitchen hood")
wall(O, 0.196, 1.501, 0x584632, 0.431, 2.806, 5.271, 0.12)
vent(O, 0.736, 5.247, 1.967, 0.658, 0.46, 8)
wall(O, 0.165, 0.996, 0x645746, 0.431, 2.696, 10.635, 0.157)
# The narrow central work counter faces the pots. A sightline remains
# across the open interval beneath the upper cupboard.
box(O, "Oak", veneer, 1.613, 7.621, 0.886, 0.371, 4.498, 0.879, 0.009)
box(O, "Iron", silver, 1.619, 7.62, 1.335, 0.419, 4.505, 0.041, 0.005)
box(O, "Oak", oak, 1.747, 7.604, 1.394, 0.293, 4.592, 0.083, 0.008)
box(O, "Iron", 0x70685E, 1.487, 7.615, 1.768, 0.204, 4.432, 0.054, 0.005)
for y in (5.512, 6.757, 8.075, 9.136, 9.747):
    box(O, "Iron", 0x79746C, 1.471, y, 1.843, 0.034, 0.039, 0.971)
    cup_stack(O, 1.489, y + 0.078, 1.795, 4, 0xDED9CB, 0.016)
    box(O, "Iron", 0x343332, 1.837, y, 1.37, 0.072, 0.032, 0.121, 0.003)
for y in (6.383, 7.737, 9.863):
    # Warmers, lid handles and open, nested plates ready for the next order.
    g = O.at(0.537, y, 0, 1.309)
    turn(g, "Iron", 0x777971, 0, 0, 0, [(0.132, 0), (0.149, 0.079), (0.157, 0.249), (0.164, 0.264)], 13)
    for x in (-0.19, 0.19):
        box(g, "Object", char, x, 0, 0.212, 0.104, 0.055, 0.046, 0.006)
    turn(g, "Iron", 0xBEBCB3, 0, 0, 0.257, [(0.168, 0), (0.165, 0.023), (0.082, 0.066), (0.057, 0.068)], 13)
    turn(g, "Object", coal, 0, 0, 0.319, [(0.031, 0), (0.045, 0.037)], 10)
    for j in range(6):
        turn(
            g,
            "Object",
            white,
            0,
            0.412,
            j * 0.014,
            [(0.089, 0), (0.113, 0.026), (0.107, 0.031), (0.086, 0.011)],
            12,
        )
for j in range(4):
    g = O.at(1.683, 5.824 + j * 1.276, pi / 2, 1.437)
    if j % 2:
        condiments(g, coal, sticks=6)
    else:
        for i in range(4):
            turn(
                g, "Iron", 0xA6A49C, -0.141 + i * 0.089, 0, 0, [(0.032, 0), (0.037, 0.102), (0.036, 0.112)], 9
            )
# A red extinguisher and its strap are tucked against the rear door jamb.
turn(
    S,
    "Lacquer",
    red,
    4.297,
    0.446,
    base,
    [(0.061, 0.002), (0.081, 0.026), (0.081, 0.346), (0.061, 0.381), (0.029, 0.399)],
    10,
)
box(S, "Iron", char, 4.297, 0.451, 0.493, 0.153, 0.051, 0.031, 0.003)
tube(S, "Iron", char, [(4.266, 0.442, 0.483), (4.193, 0.394, 0.401), (4.211, 0.414, 0.209)], 0.012)
