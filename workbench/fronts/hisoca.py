"""Pale rusticated stone, five arched reveals and a forecourt.
Room counts, paving joints and the reception beyond the doors are approximate.
"""

from math import pi, sin, cos, sqrt
from architecture import (
    H,
    W,
    day,
    alu,
    graphite,
    wall,
    room,
    light,
    plaque,
    drainage,
    framed,
    seal,
    window,
    entry,
    ivy,
    plinth,
)
from model import O, box, pane, bar, rod, path, turn, section, sign, faces6, add

stone = 0xC4AD95
sand = 0xCDBCA8
grit = 0xAB9074
brown = 0x776353
tan = 0xBDA28B
smoke = 0x5B5855
linen = 0xE3D8C0
bone = 0xD9CDB4
scale = (W - 1.644) / 5
xs = [0.822 + scale * (i + 0.5) for i in range(5)]


def block(a, b, y, z, h, t, c):
    box(O, "Wall", c, (a + b) * 0.5, y + t * 0.5, (z + h) * 0.5, b - a, t, h - z)


def stone_arch(x):
    # Each stone contains its own reveal, so the lintel can cast a shadow
    # at glancing angles. The fanlight head is made of trapezoidal pieces.
    spring = 5.084
    r = 0.977
    for i in range(16):
        angles = [j * pi / 16 for j in (i + 1, i)]
        ends = [(x + r * cos(a), spring + r * sin(a)) for a in angles]

        def span(role, c, y, depth, foot, head):
            corners = [foot[0], foot[1], head[1], head[0]]
            add(role, c, [O(a, y + b, h) for b in (depth, 0) for a, h in corners], faces6)

        span("Wall", sand, 0.058, 0.436, ends, [(u, 6.513) for u, _ in ends])
        span(
            "Iron",
            0x716A65,
            0.398,
            0.108,
            [(x + 0.927 * cos(a), spring + 0.927 * sin(a)) for a in angles],
            ends,
        )
    for j in [-1, 1]:
        box(O, "Iron", smoke, x + j * 0.948, 0.437, 4.7, 0.051, 0.151, 0.77)
        box(O, "Iron", alu, x + 0.436 * j, 0.463, 5.104, 0.052, 0.073, 1.616)
    box(O, "Iron", smoke, x, 0.435, 4.356, 1.867, 0.095, 0.053)
    box(O, "Iron", smoke, x, 0.44, 5.101, 0.056, 0.076, 1.498)
    box(O, "Lacquer", 0x544E4C, x, 0.51, 5.205, 1.951, 0.049, 1.771)
    # Subdivided sill with a folded diamond.
    for k in range(3):
        u = x + (k - 1) * 0.641
        cx = O(u, 0.198, 3.981)
        p = [O(u + i * 0.319, 0.295, 3.981 + j * 0.32) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        add("Iron", 0xAAA599, [cx] + p, [(0, j + 1, (j + 1) % 4 + 1) for j in range(4)])
    wall(O, x - 0.976, x + 0.976, 0x78736A, 3.531, 4.336, 0.385, 0.098, "Iron")
    for h in (3.625, 4.319):
        box(O, "Iron", alu, x, 0.313, h, 1.948, 0.26, 0.071)
    block(x - 1.003, x + 1.003, 0.053, 3.297, 3.587, 0.41, sand)


section("01   Rusticated arcade and lanterns")
wall(O, 0.01, W - 0.01, 0x9C8E7B, 3.298, 6.684, 0.559, 0.196)
for x in xs:
    stone_arch(x)
    for a, b in [(x - scale * 0.5, x - 0.975), (x + 0.975, x + scale * 0.5)]:
        block(a, b, 0.06, 3.296, 6.515, 0.54, sand)
        for h in (3.64, 4.254, 4.883, 5.497, 6.117):
            pane(O, "Wall", grit, (a + b) / 2, 0.054, h, b - a, 0.017)
wall(O, 0.016, W - 0.016, grit, 6.49, 6.77, 0.03, 0.571)
for a, b in [(0.046, 0.827), (W - 0.827, W - 0.046)]:
    block(a, b, 0.048, 0.036, 6.713, 0.534, stone)
for i in range(6):
    x = 0.822 + scale * i
    for j in range(14):
        block(
            x - 0.492,
            x + 0.492,
            -0.083 + 0.027 * (j % 2),
            j * 0.481 - 0.012,
            j * 0.481 + 0.453,
            0.298,
            [tan, 0xB2977B, stone, 0xAD967E][(i + j) % 4],
        )
    box(O, "Iron", smoke, x, -0.147, 5.526, 0.084, 0.312, 0.069)
    turn(
        O, "Iron", 0x373332, x, -0.284, 5.101, [(0.093, 0), (0.156, 0.619), (0.17, 0.656), (0.038, 0.693)], 8
    )
    turn(O, "Glow", 0xF3D796, x, -0.284, 5.136, [(0.115, 0), (0.157, 0.545)], 8)
    for a in range(0, 8, 2):
        rod(
            O,
            "Iron",
            smoke,
            (x + 0.118 * cos(a * pi / 4), -0.284 + 0.118 * sin(a * pi / 4), 5.131),
            (x + 0.161 * cos(a * pi / 4), -0.284 + 0.161 * sin(a * pi / 4), 5.699),
            0.013,
            5,
        )
section("02   Upper masonry and deep recessed sash")
wall(O, 0.04, W - 0.04, stone, 6.755, H, 0.256, 0.142)
storey = (H - 7.216) / 5
for j in range(5):
    base = 6.792 + j * storey
    box(O, "Wall", tan, W * 0.5, 0.159, base + 0.317, W - 0.116, 0.251, 0.63)
    for i, x in enumerate(xs):
        for dx in (-1, 1):
            box(O, "Wall", 0xBBA58C, x + dx * 1.716, 0.17, base + storey * 0.5, 0.969, 0.236, storey - 0.021)
        framed(
            O,
            x,
            0.138,
            base + 1.67,
            1.93,
            1.772,
            [0x656260, 0x545555, 0x7D746C][(i + 2 * j) % 3],
            brown,
            0.057,
            "Lacquer",
        )
        box(O, "Iron", alu, x, 0.081, base + 1.671, 0.043, 0.06, 1.746)
        box(O, "Wall", grit, x, 0.101, base + 0.714, 2.079, 0.463, 0.124)
        box(O, "Iron", brown, x, 0.064, base + 2.601, 2.018, 0.24, 0.042)
wall(O, 0.051, W - 0.051, grit, H - 0.443, H, 0.012, 0.36)
wall(O, 0.053, W - 0.053, smoke, H - 0.095, H, -0.085, 0.363, "Iron")
section("03   Paved court, covered approach, entrance and lounge")
room(O, 0.194, W - 0.351, 3.761, 3.31, 0.071, 0, 0xC5B9A5, tan, brown)
for a, b in [(0.09, 4.942), (14.848, W - 0.19)]:
    block(a, b, 0.052, 0.069, 3.306, 0.541, tan)
    seal(O, a, b, 0.145, 3.266, 0.052, grit, 0.74, 0.453)
    plinth(O, a, b, brown, 0.033)
    x = (a + b) / 2
    for i in range(2 if a < 1 else 3):
        u = a + 1.123 + 2.91 * i if a > 1 else a + 0.992 + 2.712 * i
        framed(O, u, 0.001, 1.652, 0.987, 1.842, 0x6A625A, smoke, 0.068, "Lacquer")
        box(O, "Iron", brown, u, -0.046, 1.136, 0.995, 0.034, 0.041)
for u in (4.937, 9.733, 13.887, 14.747):
    box(O, "Wall", sand, u, 1.295, 1.654, 0.269, 0.608, 3.193)
wall(O, 4.669, 15.229, brown, 2.584, 3.363, 1.393, 0.471)
window(O, 5.054, 6.014, 1, 1.527, 0.114, 2.632, brown)
entry(O, 6.02, 8.492, 1.53, 2.619, brown)
window(O, 8.511, 9.617, 1, 1.531, 0.099, 2.627, brown)
window(O, 9.885, 13.743, 3, 1.52, 0.131, 2.61, brown)
wall(O, 13.965, 14.84, sand, 0.067, 2.604, 1.559, 0.13)
wall(O, 4.628, 15.323, 0x9D8E7F, 2.887, 3.466, -0.137, 1.596, "Iron", 0.012)
box(O, "Iron", linen, 9.966, -0.142, 2.875, 10.7, 0.053, 0.064)
sign(O, "hid", 9.697, -0.151, 3.184, 2.199, 0.329, "Lit")
plaque(O, "hisoca", 10.424, 1.429, 2.318, 0.66, 0.173, "Print", smoke)
# Jointed paving follows the doors; do not extend furniture onto the street.
for i in range(9):
    box(O, "Wall", grit, 5.348 + i * 1.098, 0.748, 0.071, 0.011, 1.412, 0.006)
for j in range(3):
    box(O, "Wall", grit, 9.962, 0.271 + j * 0.488, 0.072, 9.889, 0.012, 0.006)
for u in (5.378, 7.241, 9.062, 11.129, 13.171, 14.484):
    light(O, u, 0.732, 2.887, 22)
for u in (5.858, 8.118, 11.72, 13.391):
    light(O, u, 2.371, 3.289, 65)
box(O, "Oak", 0x886443, 5.984, 2.704, 0.577, 2.179, 0.542, 0.995)
box(O, "Wall", bone, 5.985, 2.71, 1.104, 2.276, 0.608, 0.068, 0.009)
for i in range(7):
    box(O, "Oak", 0x664C37, 8.542 + i * 0.115, 3.623, 1.624, 0.055, 0.102, 2.794)
for u, s in [(5.421, 1.493), (9.425, 1.194), (10.09, 0.844), (14.39, 1.601)]:
    ivy(O, u, 0.975, 0.071, s)
plaque(O, "totem", 5.017, 0.063, 0.528, 0.384, 0.574, "Print", smoke)
box(O, "Iron", smoke, 5.023, 0.147, 0.171, 0.055, 0.072, 0.227)
box(O, "Iron", smoke, 5.023, 0.157, 0.087, 0.432, 0.312, 0.029)


def terrace_seat(x, y, ang):
    f = O.at(x, y, ang)
    box(f, "Oak", 0x918133, 0, 0, 0.501, 0.382, 0.372, 0.056, 0.015)
    for dx in [-0.166, 0.166]:
        for dy in [-0.152, 0.161]:
            rod(f, "Iron", smoke, (dx, dy, 0.482), (dx * 1.1, dy * 1.14, 0.072), 0.014)
        rod(f, "Iron", smoke, (dx, 0.161, 0.446), (dx, 0.194, 0.786), 0.015)
    box(f, "Oak", 0x8A7442, 0, 0.187, 0.794, 0.414, 0.038, 0.139, 0.018)


box(O, "Wall", 0xA89983, 12.115, 0.783, 0.833, 2.438, 0.684, 0.068, 0.011)
for x in (11.214, 13.027):
    box(O, "Wall", grit, x, 0.786, 0.441, 0.169, 0.526, 0.731)
for x in (11.382, 12.103, 12.828):
    terrace_seat(x, 0.218, pi - 0.141)
for u in (10.825, 12.467):
    box(O, "Oak", 0x855F45, u, 3.265, 0.291, 1.483, 0.611, 0.428)
    box(O, "Wall", 0xAA8B67, u, 3.52, 0.668, 1.484, 0.135, 0.387, 0.013)
    box(O, "Wall", 0xC7A477, u, 3.214, 0.534, 1.481, 0.545, 0.11, 0.023)
    turn(O, "Iron", smoke, u, 2.512, 0.086, [(0.168, 0), (0.17, 0.017), (0.035, 0.041), (0.035, 0.661)], 10)
    turn(O, "Oak", 0x976F47, u, 2.512, 0.743, [(0.322, 0), (0.322, 0.045)], 16)
views = {
    "front": ((8.367, -13.886, 1.612), (10.171, 0.464, 3.606), 51),
    "detail": ((5.36, -3.624, 1.588), (7.972, 0.817, 1.61), 53),
}
