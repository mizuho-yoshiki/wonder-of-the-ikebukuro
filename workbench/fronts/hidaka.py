"""Hidaka building • separate lobby and restaurant. The showcase and
timber lobby screen are the view from the pavement. No invented dining hall."""

from math import pi, cos, sin
from architecture import (
    H,
    W,
    steel,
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
    blades,
    lift,
    plinth,
    vent,
    blade,
)
from model import O, box, pane, bar, rod, path, turn, section, sign

skin = 0xC7BFB1
joint = 0xAB9E8E
cream = 0xDFD7C5
smoke = 0x555451
pitch = 0x252627
lacquer = 0x462D23
cedar = 0x663A25
aged = 0x8F8D85
section("01   Ribbed cream tile, partly drawn vertical blinds and service connections")
wall(O, 0.025, W - 0.034, skin, 3.257, H, 0.186, 0.321)
story = (H - 3.528) / 4
for j in range(4):
    z = 3.302 + j * story
    for a, b in ((0.021, 1.082), (2.826, story)):
        wall(O, 0.035, W - 0.041, skin, z + a, z + b, 0.022, 0.25)
        seal(O, 0.035, W - 0.041, z + a, z + b, 0.022, joint, 1.991, 0.256)
    for i in range(5):
        x = (i + 0.5) * 2.286 + 0.121
        framed(
            O, x, 0.06, z + 1.948, 2.164, 1.697, 0x525455 if (i + j) % 3 else 0x747572, alu, 0.054, "Lacquer"
        )
        if (i + 2 * j) % 5 != 2:
            for k in range(15 - (i * j) % 6):
                box(
                    O,
                    "Iron",
                    0xA09D91 if (i * j + j) % 2 else 0xAFAEA4,
                    x - 1.01 + k * 0.141,
                    0.082,
                    z + 1.912,
                    0.124,
                    0.024,
                    1.575,
                )
        box(O, "Iron", alu, x, 0.011, z + 1.951, 0.047, 0.091, 1.699)
        box(O, "Iron", alu, x, -0.021, z + 1.064, 2.242, 0.216, 0.056)
    box(O, "Iron", aged, W * 0.5, 0.068, z + story - 0.015, W - 0.068, 0.246, 0.027)
for x in (0.126, 2.371, 4.681, 6.956, 9.225, W - 0.138):
    box(O, "Wall", 0xD0CABC, x, -0.017, (H + 3.28) * 0.5, 0.117, 0.196, H - 3.28)
wall(O, 0.017, W - 0.057, alu, H - 0.228, H, -0.175, 0.654, "Iron")
drainage(O, 0.209, -0.181, H - 0.298, 0.042)
drainage(O, W - 0.234, -0.128, H - 0.328, 0.046)
path(
    O,
    "Iron",
    aged,
    [(0.211, -0.192, 5.67), (0.541, -0.192, 4.098), (0.72, -0.192, 3.954), (7.474, -0.192, 3.951)],
    0.044,
)
for x in (0.992, 3.177, 5.204, 6.91):
    box(O, "Iron", steel, x, -0.086, 3.965, 0.038, 0.282, 0.153)
for x, z in [(7.731, 3.726), (1.937, 10.512)]:
    box(O, "Iron", alu, x, -0.254, z + 0.336, 1.032, 0.499, 0.663, 0.018)
    box(O, "Iron", smoke, x, -0.51, z + 0.338, 0.637, 0.013, 0.588)
    rod(O, "Iron", graphite, (x, -0.529, z + 0.341), (x, -0.49, z + 0.341), 0.259, 17)
    for k in range(-5, 6):
        box(O, "Iron", alu, x, -0.541, z + 0.336 + k * 0.05, 0.609, 0.026, 0.011)
    for dx in [-0.376, 0.376]:
        box(O, "Iron", aged, x + dx, -0.16, z - 0.049, 0.067, 0.749, 0.096)
        bar(O, "Iron", aged, (x + dx, 0.05, z - 0.423), (x + dx, -0.428, z - 0.093), 0.051)
section("02   Separate street door, folded steel screen and tiled lobby")
room(O, 0.072, 4.003, 4.325, 2.657, 0.066, 0.378, 0xAF7C64, 0xC9B9A4, 0x918370)
wall(O, 0.026, 4.063, skin, 2.58, 3.349, -0.096, 0.609)
seal(O, 0.026, 4.063, 2.609, 3.349, -0.096, joint, 1.094, 0.494)
for a, b in ((0.029, 0.365), (2.34, 2.504), (3.817, 4.139)):
    wall(O, a, b, skin, -0.186, 2.596, 0.059, 0.321)
    plinth(O, a, b, 0x855E57, 0.044, 0.222)
entry(O, 0.367, 2.346, 1.683, 2.597, smoke, False)
lift(O, 1.631, 4.139, aged, 1.435)
window(O, 2.486, 3.838, 2, 0.579, 0.111, 2.591, smoke, 0.971)
for i in range(9):
    x = 2.424 + 0.174 * i
    box(O, "Iron", pitch, x, 0.082, 1.363, 0.059, 0.205, 2.582)
    for k in (1.532, 2.438):
        bar(O, "Iron", pitch, (x, 0.056, k), (x + 0.169, 0.074, k - 0.165), 0.026)
        bar(O, "Iron", pitch, (x, 0.053, k - 0.165), (x + 0.169, 0.073, k), 0.026)
for z in (0.126, 1.22, 2.544):
    box(O, "Iron", pitch, 3.103, 0.082, z, 1.429, 0.116, 0.078)
plaque(O, "lobby", 1.308, 1.517, 2.425, 1.105, 0.173, "Print", smoke)
for y in (0.606, 2.859):
    light(O, 1.35, y, 2.634, 34)
section("03   Covered window, stand-off lettering and a narrow, dark entrance")
room(O, 4.126, 11.435, 3.326, 2.721, 0.079, 0.45, 0x655144, 0x483227, lacquer)
wall(O, 4.046, W - 0.031, pitch, 2.655, 3.363, -0.112, 0.519, "Iron")
for a, b in ((4.022, 4.278), (8.781, 9.017), (10.885, W - 0.055)):
    wall(O, a, b, 0x363131, -0.176, 2.695, -0.068, 0.746)
    plinth(O, a, b, pitch, -0.086, 0.202)
wall(O, 4.253, 8.797, pitch, -0.167, 2.214, 0.054, 0.303)
window(O, 4.254, 8.783, 6, 0.144, 2.21, 2.664, pitch)
for i in range(39):
    box(O, "Oak", 0x773A29, 4.291 + i * 0.114, 0.01, 1.188, 0.071, 0.079, 1.968)
box(O, "Iron", pitch, 6.152, -0.04, 1.192, 3.318, 0.083, 1.893)
sign(O, "red", 6.151, -0.086, 1.199, 3.238, 1.817, "Lit")
plaque(O, "hallmark", 8.329, -0.132, 1.218, 0.716, 1.912, "Lit", pitch, 0.157)
plaque(O, "under", 9.008, -0.123, 3.023, 0.935, 0.312, "Lit", pitch, 0.034, 0.007)
plaque(O, "name", 10.325, -0.13, 3.035, 1.589, 0.409, "Lit", pitch, 0.053, 0.009)
plaque(O, "banner", 11.265, -0.111, 1.536, 0.537, 1.852, "Print", smoke, 0.069, 0.012)
blade(O, "hallmark", 11.378, -0.607, 5.012, 0.824, 2.48, pitch)
box(O, "Iron", pitch, 11.388, -0.218, 5.046, 0.105, 0.467, 2.156)
entry(O, 9.005, 10.921, 0.965, 2.726, 0x554237, False)
blades(O, 9.739, 2.461, 1.704, 1.409, 1.367, 11, cedar)
box(O, "Oak", lacquer, 9.746, 2.503, 0.548, 1.498, 0.146, 0.973)
for j in range(5):
    box(O, "Iron", 0xA67442, 9.165 + j * 0.294, 2.528, 1.679, 0.011, 0.018, 1.269)
    box(O, "Glow", 0xFBB965, 9.175 + j * 0.294, 2.55, 1.679, 0.01, 0.01, 1.269)
for x in (9.591, 10.526):
    light(O, x, 0.365, 2.681, 27)
    light(O, x, 1.881, 2.701, 58)
plaque(O.at(9.002, 0.397, pi / 2), "menu", 0, -0.027, 1.463, 0.584, 1.082, "Lit", pitch, 0.062, 0.016)
box(O, "Wall", pitch, 9.951, 0.457, 0.095, 1.236, 0.748, 0.029)
views = {
    "front": ((5.512, -9.354, 1.652), (5.912, 0.048, 2.418), 54),
    "detail": ((6.741, -2.995, 1.666), (9.877, 0.261, 1.673), 55),
}
