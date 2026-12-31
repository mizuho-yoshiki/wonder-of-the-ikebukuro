"""Nishiike Goto. The site key dates to a study of only the left stair."""

from math import pi, sin, cos, tau
from architecture import (
    W,
    H,
    alu,
    day,
    steel,
    light,
    wall,
    room,
    window,
    stair,
    storeys,
    seal,
    blade,
    plaque,
    drainage,
)
from model import O, box, part, pane, section, turn, sign, rod, path

brown = 0x5E3821
tin = 0x312F2C
wood = 0xAA7650
ash = 0xCAC2B2
brick = 0x864F42
section("01  Goto • sash, shades and roof rail")
storeys(O, W, 3.264, 3, 6, 0xC6B39D, tin, "ribbon", l=0.297, r=0.255, finish=H - 0.713)
for x in (0.13, W - 0.109):
    wall(O, x - 0.117, x + 0.117, tin, 0.094, H - 0.639, -0.092, 0.124, "Iron")
for j in range(12):
    x = 0.215 + (W - 0.43) * j / 11
    rod(O, "Iron", tin, (x, 0.113, H - 0.762), (x, 0.113, H), 0.017, 7)
rod(O, "Iron", tin, (0.163, 0.113, H), (W - 0.163, 0.113, H), 0.028, 8)
plaque(O, "salon", 3.564, -0.181, 6.91, 3.62, 0.792, "Print", ash, 0.215)
blade(O, "blade", W - 0.101, -0.388, 4.11, 0.478, 2.18, tin)
section("02  Lifted ceiling over the stair, tenant list and conductor")
room(O, 0.051, 1.94, 6.67, 2.818, 0.047, 0.368, 0xB9B29F, 0xC7BDAC, well=(2.051, 5.372))
wall(O, 0, 1.96, 0x969188, 2.667, 3.269, -0.002, 0.419)
wall(O, 0, 0.534, 0xB7B5AC, -0.2, 2.715, 0.018, 0.492)
plaque(O, "wall", 0.276, -0.046, 1.401, 0.409, 1.486, "Lit", tin, 0.079, 0.011)
wall(O, 1.791, 1.971, tin, -0.2, 2.789)
stair(O, 0.48, 1.781, 1.021, 5.319, 17, 2.992, 0x928B80)
wall(O, 0.48, 1.781, 0x928B80, 0, 2.992, 5.319, 1.266)
box(O, "Wall", 0x827868, 1.113, 6.56, 4.011, 1.022, 0.059, 2.045)
drainage(O, 0.075, -0.106, 3.419, 0.049)
light(O, 1.161, 0.713, 2.792, 22)
section("03  Brick spandrel, retracting scalloped awning, lobby")
room(O, 1.933, W, 5.821, 2.703, 0.047, 0.322, 0x897461, 0x60462E)
for a, b in [(1.918, 2.121), (W - 0.195, W)]:
    wall(O, a, b, brick, -0.2, 2.782, -0.027, 0.378)
    seal(O, a, b, 0.047, 2.749, -0.028, 0xDCC8AE, 0.216, 0.095)
wall(O, 1.936, W, tin, 2.588, 3.291, 0.008, 0.453)
plaque(O, "type", 4.267, -0.156, 3.262, 4.187, 1.154, "Print", brown, 0.196, 0.031)
for z in (2.722, 3.809):
    box(O, "Iron", tin, 4.284, -0.134, z, 4.314, 0.077, 0.044)
for x in (2.133, 6.366):
    path(O, "Iron", tin, [(x, -0.041, 2.455), (x, -0.777, 2.341), (x, -0.041, 2.634)], 0.023)
box(O, "Cotton", 0xE4D3B0, 4.251, -0.414, 2.496, 4.545, 0.835, 0.052, 0.007, 0.314)
box(O, "Cotton", 0xE4D3B0, 4.251, -0.813, 2.256, 4.545, 0.038, 0.182)
for i in range(23):
    x = 2.076 + i * 0.1977
    box(O, "Cotton", 0xE4D3B0, x, -0.811, 2.167, 0.185, 0.039, 0.071, 0.018)
sign(O, "canvas", 4.264, -0.836, 2.274, 1.297, 0.196)
for a, b in [(2.118, 3.602), (4.953, 6.394)]:
    window(O, a, b, 2, 0.181, 0.116, 2.528, tin)
    box(O, "Iron", 0x524A3D, (a + b) / 2, 0.131, 1.044, b - a, 0.085, 0.042)
box(O, "Iron", tin, 4.275, 0.183, 2.375, 1.399, 0.172, 0.297)
box(O, "Cotton", 0x951B15, 4.278, 0.279, 0.056, 1.182, 0.555, 0.017)
sign(O, "red", 4.278, 0.28, 0.066, 1.122, 0.536, pitch=-pi / 2)
section("04  Birch racks and divided cartons")


def bottle(f, x, y, z, i):
    c = [0x242E1D, 0x5B3724, 0x384A24, 0x774214, 0x252721][i % 5]
    r = 0.046 if i % 5 == 3 else 0.04
    h = [0.279, 0.31, 0.298, 0.257][i % 4]
    turn(f, "Lacquer", c, x, y, z, [(r, 0), (r, h - 0.113), (0.018, h - 0.076), (0.016, h)], 7)
    turn(
        f,
        "Object",
        [0xA03A28, 0xE2B874, 0xC1BFB1][i % 3],
        x,
        y,
        z + h - 0.039,
        [(0.019, 0), (0.019, 0.044)],
        7,
    )
    sign(f, "neck" + str(i % 4), x, y - r - 0.001, z + 0.097, 0.05, 0.073)


def rack(f, x, y, w, n, rows=4):
    rise = 0.386 * (rows - 4)
    for u in (-1, 1):
        box(f, "Oak", wood, x + u * (w - 0.026) * 0.5, y, 0.941 + rise / 2, 0.032, 0.349, 1.792 + rise)
    box(f, "Oak", brown, x, y + 0.172, 0.926 + rise / 2, w, 0.024, 1.758 + rise)
    for j in range(rows):
        t = 0.112 + 0.386 * j
        box(f, "Oak", wood, x, y, t, w, 0.326, 0.047)
        box(f, "Oak", brown, x, y - 0.166, t + 0.012, w, 0.019, 0.054)
        for i in range(n):
            u = x + (i - 0.5 * (n - 1)) * (w - 0.125) / n
            if (i + 2 * j) % 8:
                bottle(f, u, y - 0.08, t + 0.0235, i // 2 + 3 * j)
            else:
                box(
                    f, "Cotton", 0xD9B783 if j % 2 else 0x8C612C, u, y - 0.053, t + 0.178, 0.101, 0.124, 0.309
                )
            if i % 3 == 0:
                box(f, "Object", 0xFEF2CC, u, y - 0.183, t + 0.008, 0.079, 0.021, 0.044)
    plaque(f, "shelf", x, y - 0.173, 1.754 + rise, w - 0.061, 0.161, "Print", wood, 0.05)


for x in (2.857, 5.677):
    rack(O, x, 0.803, 1.377, 10)
rack(O, 4.307, 5.501, 2.39, 14, 5)
for u in (2.997, 5.829):
    box(O, "Oak", brown, u, 3.274, 0.56, 0.81, 2.38, 1.025)
    box(O, "Oak", wood, u, 3.274, 1.096, 0.882, 2.424, 0.05, 0.011)
    for j in range(4):
        for k in range(3):
            box(
                O,
                "Cotton",
                [0xDBC8A9, 0xA64F2E, 0xD1B976][k],
                u + (k - 1) * 0.226,
                2.361 + j * 0.527,
                1.315,
                0.201,
                0.302,
                0.388,
            )
    plaque(O, "cork", u, 2.05, 0.808, 0.617, 0.143)
# Freestanding facing crate on the left. The right half of the entrance stays clear.
for k in range(2):
    u = 2.475 + 0.524 * k
    box(O, "Oak", brown, u, -0.044, 0.317, 0.507, 0.316, 0.538)
    for z in (0.091, 0.514):
        box(O, "Oak", wood, u, -0.208, z, 0.514, 0.041, 0.078)
    for i in range(4):
        bottle(O, u - 0.174 + 0.116 * i, -0.116, 0.586, i + k)
    plaque(O, "sale", u, -0.227, 0.391, 0.381, 0.149, "Print", tin, 0.04)
for x in (2.374, 4.288, 6.09):
    for y in (0.338, 1.786, 4.32):
        light(O, x, y, 2.681, 36)
views = {
    "front": ((3.133, -7.012, 1.598), (3.367, 0.132, 2.288), 48),
    "detail": ((3.621, -2.316, 1.497), (4.247, 0.55, 1.167), 42),
}
