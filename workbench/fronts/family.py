"""Tagreet Ikebukuro. Alley service rooms, 24-hour store and stair to restaurants.
The isolated high rooftop point on the map is not nine additional shop floors.
"""

from math import cos, pi, sin
from architecture import (
    H,
    W,
    alu,
    blade,
    cabinet,
    day,
    drainage,
    entry,
    frame,
    framed,
    graphite,
    light,
    meter,
    plaque,
    plinth,
    room,
    seal,
    staff,
    stair,
    steel,
    storeys,
    vent,
    wall,
    warm,
    window,
)
from model import O, add, bar, box, ellipse, grid, instance, pane, path, rng, rod, section, sign, source, turn

slate = 0x494549
white = 0xE4DED3
taupe = 0xAEA29B
green = 0x008544
blue = 0x0962A4
corner, C = frame(1)
side, S = frame(2)
section("01  Ceramic skin · a set back third floor above the service rooms")
# Return roof starts behind the lower front parapet on the west end.
storeys(O, 13.52, 3.35, 1, 5, white, 0x615C58, "panel", 1.62, 0.22, 7.14)
storeys(O.at(0, 1.791), 13.52, 7.14, 1, 4, 0xB7AFA5, 0x685F5B, "punch")
wall(O, 0, 13.52, 0x978E82, 7.011, 7.14, 0, 1.92)
wall(O.at(13.52, 0, -pi / 2), -1.85, 0.02, white, 7.14, H, -0.062, 0.181)
for j in range(56):
    box(O, "Iron", 0x595552, 0.12 + j * 0.242, 0.041, 7.421, 0.031, 0.052, 0.626)
box(O, "Iron", 0x5E5956, 6.758, 0.041, 7.732, 13.52, 0.062, 0.043)
storeys(O.at(13.52), W - 13.52, 3.35, 2, 5, white, 0x675F5D, "panel", 0.268, 0.56)
storeys(corner, C, 3.35, 2, 1, white, 0x736964, "panel", 0.25, 0.25)
storeys(side, S, 3.35, 2, 1, white, 0x736964, "panel", 0.274, 0.29)
for f, a, b, h in [(O, 0, 13.52, 7.14), (O, 13.52, W, H), (corner, 0, C, H), (side, 0, S, H)]:
    seal(f, a, b, 3.36, h, 0.015, 0xB4ADA2, 0.30, 0.31)
    wall(f, a, b, 0x756960, h - 0.133, h, -0.056, 0.259, "Iron")
    wall(f, a, b, 0xA49B93, 3.365, 3.423, -0.046, 0.211)
# Projecting corner frames, one opaque panel and the dark upstairs dining band.
for f, x, w in [(O, W - 1.924, 3.84), (side, 1.619, 3.216)]:
    for i in (0, 1):
        z = 5.287 + i * 3.313
        box(f, "Iron", 0x362F30, x, -0.154, z, w, 0.195, 3.16, 0.016)
        if i:
            sign(f, "dining", x, -0.255, z, w - 0.116, 3.041)
        else:
            pane(f, "Wall", 0xE9E3D8, x, -0.255, z, w - 0.112, 3.04)
for j in (0, 1):
    rod(
        corner, "Iron", steel, (0.416, -0.214, 4.426 + j * 0.14), (C - 0.419, -0.214, 4.426 + j * 0.14), 0.018
    )
    rod(
        corner,
        "Iron",
        steel,
        (0.416 + j * (C - 0.835), -0.214, 4.426),
        (0.416 + j * (C - 0.835), -0.09, 4.426),
        0.019,
    )
plaque(corner, "hall", C * 0.5, -0.197, 7.33, C - 0.078, 0.702, "Print", graphite, 0.194, 0.019)
blade(O, "blade", 14.68, -0.491, 5.874, 0.823, 2.859, steel)
# The adjoining upstairs bar is on the same lot, but has a different
# door. Split its lettering at the sash instead of covering the frame.
for j in range(2):
    pitch = (W - 13.52 - 0.268 - 0.56) / 5
    x = 13.788 + pitch * (1.5 + j)
    pane(O, "Wall", 0x393635, x, -0.042, 5.031, pitch * 0.864, 0.585)
    sign(O, "hall" if j == 0 else "washoku", x, -0.048, 5.031, pitch * 0.82, 0.394)
section("02  Cables · steel doors · protected service entries")
wall(O, 0, 12.78, white, -0.2, 3.35, 0.011, 0.134)
seal(O, 0.03, 12.78, 0.177, 3.33, 0.011, 0xAEA399, 0.135, 0.141)
plinth(O, 0.02, 12.78)
for x in (1.02, 4.38, 10.83):
    drainage(O, x, -0.059, 7.105)
for x in (1.28, 1.35, 1.414):
    path(
        O,
        "Iron",
        slate,
        [(x, -0.034, 0.1), (x, -0.034, 3.32), (x + 0.127, -0.038, 3.55), (x + 0.127, -0.031, 6.993)],
        0.016,
    )
vent(O, 2.844, 0.0, 1.43, 1.873, 2.327, 32)
staff(O, 4.811, 7.328, -0.018, 0x9C9991, 2.668, None, True)
plaque(O, "office", 5.491, -0.044, 1.669, 0.297, 0.09, "Print", 0x9F9C91, 0.025, 0.004)
for j in range(2):
    framed(O, 5.427 + j * 1.236, -0.108, 2.204, 0.404, 0.273, 0x414644, steel)
meter(O, 7.718, -0.024, 1.437, 3)
cabinet(O, 9.422, -0.296, 0.374)
framed(O, 9.631, -0.028, 1.49, 1.44, 1.169, 0x7D7B73, 0x645E58)
framed(O, 11.92, -0.019, 1.785, 1.242, 1.919, 0x667172, alu)
box(O, "Iron", 0x826F57, 11.92, -0.09, 1.5, 1.258, 0.089, 0.059)
wall(O, 9.0, 12.78, 0xCAC3BE, 2.777, 2.841, -0.36, 0.388)
section("03  Recessed entrance to upstairs tenancies")
# Open corner for the neighbouring lobby, not additional window displays.
room(corner, 0.015, C - 0.025, 3.831, 2.495, 0.081, 0.335, 0xC6A998, 0xCFC6BB)
# The landing turns behind the partition. Only model the visible lower flight.
stair(corner, 0.184, 1.28, 1.615, 2.69, 4, 0.612, 0xA89688)
wall(corner, 0.184, 1.643, 0xA89688, -0.09, 0.612, 2.69, 0.999)
wall(corner, 0.604, 1.469, 0x574335, 0.071, 2.495, 3.622, 0.18, "Oak")
plaque(corner, "tavern", 1.018, 3.586, 1.514, 0.381, 0.978, "Lit", 0x5F4739, 0.064)
staff(corner, 1.687, 2.898, 3.661, 0x62524B, 2.295, "private")
for x, y in ((0.932, 0.586), (2.211, 2.131)):
    light(corner, x, y, 2.495, 43, day)
wall(corner, 0.0, 0.548, white, -0.2, 2.55, 0.019, 0.612)
wall(corner, C - 0.988, C, white, -0.2, 2.55, -0.003, 0.664)
seal(corner, 0, 0.54, 0.12, 2.5, 0.019, 0x998B81, 0.118, 0.112)
plaque(corner, "mall", 0.276, -0.053, 1.415, 0.466, 0.154, "Print", 0x6F574F, 0.071, 0.004)
# A standing menu in its own reveal.
for s in (-1, 1):
    box(corner, "Oak", 0x73533F, 2.92 + 0.419 * s, -0.08, 0.918, 0.081, 0.165, 1.731, 0.004)
box(corner, "Oak", 0x9D704B, 2.92, -0.072, 0.956, 0.926, 0.176, 1.83, 0.005)
plaque(corner, "food", 2.92, -0.177, 0.822, 0.769, 1.059, "Lit", 0x382E2A, 0.028, 0.014)
plaque(corner, "lobby", 2.92, -0.175, 1.604, 0.691, 0.452, "Lit", 0x211F20, 0.015, 0.014)
box(corner, "Oak", 0x875539, 2.92, -0.066, 1.913, 1.091, 0.441, 0.064, 0.016, -0.11)
for i in range(7):
    box(corner, "Iron", 0x9C7950, 2.537 + 0.126 * i, -0.076, 1.949, 0.024, 0.44, 0.018, pitch=-0.11)
wall(side, 0, S, white, -0.2, 2.54, 0.012, 0.153)
seal(side, 0, S, 0.05, 2.49, 0.012, 0xB2A99E, 0.123, 0.122)
plinth(side, 0, S)
for i, k in enumerate(("food", "milk", "sweets")):
    plaque(side, k, 0.584 + 1.03 * i, -0.041, 1.493, 0.827, 1.167, "Print", steel, 0.05, 0.015)
section("04  White backlit fascia mitred around the chamfer")


def fascia(f, a, b):
    n = round((b - a) / 1.282)
    wall(f, a, b, 0xA69F9A, 2.475, 3.347, -0.252, 0.499, "Iron")
    for t, u, c in [(2.514, 2.601, blue), (2.611, 3.067, 0xFBFFF6), (3.081, 3.302, green)]:
        wall(f, a, b, c, t, u, -0.274, 0.033, "Lacquer")
        for j in range(1, n):
            pane(f, "Iron", steel, a + j * (b - a) / n, -0.275, (t + u) * 0.5, 0.01, u - t)
    for z in (2.485, 2.604, 3.075, 3.327):
        box(f, "Iron", 0x777671, (a + b) * 0.5, -0.274, z, b - a, 0.022, 0.019)


fascia(O, 12.78, W + 0.088)
fascia(corner, -0.091, C + 0.132)
fascia(side, -0.128, S)
for f, x, size in [(O, 21.497, 3.241), (corner, C * 0.5, 2.767)]:
    sign(f, "band", x, -0.28, 2.839, size, 0.441, "Lit")
    for j, col in enumerate([blue, green]):
        box(f, "Lacquer", col, x - size * 0.5 - 0.214, -0.279, 2.768 + 0.154 * j, 0.304, 0.017, 0.114)
sign(O, "name", 14.944, -0.279, 2.842, 1.264, 0.261, "Lit")
section("05  Entry tracks · privacy film · rails")
room(O, 12.78, 25.768, 5.347, 2.491, 0.047, 0.484, 0xD8D5C7, 0xEBEAE1)
for a, b in [(12.78, 13.157), (19.354, 19.834), (24.466, W)]:
    wall(O, a, b, white, -0.2, 2.491, -0.008, 0.245)
    seal(O, a, b, 0.16, 2.47, -0.008, 0x9D8F84, 0.103, 0.108)
    plinth(O, a, b)
wall(O, 25.126, 25.738, 0xC8B5A2, 0.048, 2.485, 0.254, 4.94)
window(O, 13.16, 19.322, 5, 0.127, 0.199, 2.477, 0x8D8984, 1.174, 2.161)
for a, b in [(19.859, 21.023), (23.361, 24.433)]:
    window(O, a, b, 1, 0.106, 0.121, 2.467, 0x827B71, 0.928, 2.256)
entry(O, 21.053, 23.329, 0.147, 2.473, 0x958E7E, True, False)
sign(O, "anytime", 23.917, 0.086, 1.736, 0.605, 0.234, "Lit")
for i in (0, 1):
    box(O, "Iron", alu, 22.209, 0.068 + i * 0.026, 0.068, 2.328, 0.009, 0.006)
box(O, "Twill", 0x546355, 22.151, 0.661, 0.055, 2.129, 0.893, 0.016)
for i, (x, name) in enumerate([(13.855, "milk"), (17.514, "sweets"), (20.456, "rice"), (25.295, "food")]):
    plaque(
        O,
        name,
        x,
        0.139 if i < 2 else (0.141 if i == 2 else -0.043),
        1.696 if i < 3 else 1.337,
        0.535 if i < 3 else 0.827,
        0.776 if i < 3 else 1.166,
        "Print",
        0xEDE5DE,
        0.024,
        0.009,
    )
for y in (1.064, 2.825, 4.321):
    for i in range(5):
        x = 14.287 + i * 2.317
        box(O, "Iron", 0xADA9A1, x, y, 2.466, 2.181, 0.181, 0.044)
        # Wiring trough and cool tube endcaps break up the uninterrupted bars.
        for side in (-1, 1):
            box(O, "Iron", 0x888581, x + side * 1.062, y, 2.437, 0.063, 0.152, 0.033)
        if y < 1.1 and i in (0, 3):
            framed(O.at(x, y + 0.791, -pi / 2), 0, 0, 2.378, 0.303, 0.157, 0x463D38, steel)
        for s in (-1, 1):
            box(O, "Glow", 0xFAFDF4, x, y + s * 0.046, 2.437, 2.134, 0.042, 0.019)
        if i in (0, 2, 4):
            source(O, x, y, 2.399, (x, y, 0.23), 112, 2.25, (1, 0.941, 0.865), length=0.277)
for x in (15.4, 21.751):
    box(O, "Wall", 0xEAEAE1, x, 1.94, 2.459, 0.838, 0.776, 0.044)
    for i in range(11):
        box(O, "Iron", 0x706F67, x, 1.695 + 0.049 * i, 2.435, 0.616, 0.021, 0.017)
for x in [15.238, 18.561, 21.511]:
    for j in (-1, 1):
        rod(O, "Iron", steel, (x + 0.351 * j, 0.227, 2.47), (x + 0.351 * j, 0.227, 2.044), 0.004)
    if x < 20:
        sign(O, "band", x, 0.229, 2.089, 0.709, 0.116, "Lit")
    else:
        sign(O, "exit", x, 0.228, 2.178, 0.29, 0.112, "Lit")


section("06  Chilled goods · clip-on shelf edge tickets")


def stockline(plan):
    # Entire tray duplicates use mesh instancing. Different facings, package
    # heights and missing units distinguish the restocking state of each row.
    for i, k in enumerate(plan):
        if k < 0:
            continue
        x = (i - 4) * 0.089 + rng.uniform(-0.003, 0.003)
        y = 0.018 + rng.uniform(-0.011, 0.007)
        h = (0.223, 0.177, 0.209, 0.163, 0.168, 0.137, 0.181, 0.161, 0.120, 0.178, 0.197, 0.181)[k]
        if k >= 9:
            box(O, "Object", 0xF7F5DE, x, y, h / 2, 0.071, 0.074, h, 0.003)
            sign(O, "item" + str(k), x, y - 0.039, h * 0.53, 0.071, h * 0.82, "Tag")
            for j in (-1, 1):
                box(O, "Object", 0xEEE4C8, x, y + j * 0.017, h + 0.018, 0.071, 0.05, 0.004, pitch=-j * 0.774)
            box(O, "Object", 0xE4E4D7, x, y, h + 0.041, 0.07, 0.008, 0.013)
        else:
            col = [0x99944A, 0x9B531F, 0xC9ECED, 0xE9E2D0, 0xEDE294, 0x462716, 0xE09A66, 0xF0ADA8, 0xE49C2F][
                k
            ]
            if k in (5, 8):
                profile = [(0.029, 0), (0.033, 0.008), (0.033, h - 0.009), (0.029, h)]
                rod(O, "Object", steel, (x, y, h - 0.006), (x, y, h + 0.003), 0.031, 9)
                tall = h - 0.019
            else:
                profile = [
                    (0.032, 0),
                    (0.036, 0.008),
                    (0.036, h - 0.056),
                    (0.033, h - 0.037),
                    (0.017, h - 0.022),
                    (0.013, h),
                ]
                cap = [blue, 0x236143, day, white, 0xF4A745, 0xB92724][k % 6] if k != 5 else alu
                rod(O, "Object", cap, (x, y, h - 0.014), (x, y, h + 0.002), 0.016, 8)
                tall = h - 0.058
            turn(O, "Object", col, x, y, 0, profile, 8)
            offset = rng.uniform(-0.143, 0.143)

            def label(u, t):
                a = (u - 0.5) * 2.68 + offset
                r = 0.034 if k in (5, 8) else 0.037
                return x + r * sin(a), y - r * cos(a), 0.014 + (tall - 0.014) * t

            grid("Tag", 0xFFFFFF, 4, 1, label, "item" + str(k), smooth=True)
        if i == 0 or plan[i - 1] != k:
            sign(O, "price" + str(k), x, -0.066, -0.021, 0.091, 0.041, "Tag")
            box(O, "Object", 0xFEF5E8, x, -0.063, -0.021, 0.093, 0.006, 0.046)


def rice(mixed=False):
    for j in range(7):
        x = (j - 3) * 0.117
        kind = (j + int(mixed)) % 4
        for i in range(1 if mixed else 2):
            if j in (2, 4) and i:
                continue
            c = [0x383D2E, 0x383128, 0x454137, 0xEEE9D5][kind]
            add(
                "Object",
                c,
                [
                    (x + u, y + 0.094 * i, z)
                    for y in (0.0, 0.057)
                    for u, z in ((-0.054, 0), (0.054, 0), (0.006, 0.113), (-0.007, 0.113))
                ],
                [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)],
            )
            box(O, "Object", 0xEDE5D1, x, 0.026 + i * 0.094, 0.058, 0.018, 0.073, 0.119)
            sign(O, "fill" + str(kind), x, -0.012 + i * 0.094, 0.051, 0.044, 0.043, "Tag")
        if j % 2:
            sign(O, "price" + str(kind), x, -0.058, -0.021, 0.096, 0.041, "Tag")


def meal():
    for i in range(4):
        x = -0.319 + 0.209 * i
        for h in (0.003, 0.058, 0.113)[: 2 + i % 2]:
            g = O.at(x, 0.0, rng.uniform(-0.044, 0.044), h)
            box(g, "Object", graphite, 0, 0, 0.022, 0.185, 0.097, 0.043)
            box(g, "Object", 0xE3D6B7, 0, 0, 0.045, 0.178, 0.093, 0.007)
            for j, c in enumerate((0x6D8429, 0xBB6336, 0xD0A77E)):
                box(g, "Object", c, 0.012 + 0.028 * j, 0.001, 0.049, 0.026, 0.069, 0.005)
            box(g, "Object", 0xFFECC1, -0.041, 0, 0.028, 0.044, 0.104, 0.053)
            sign(g, "price" + str(8 + i), -0.042, -0.056, 0.028, 0.039, 0.028, "Tag")
        sign(O, "price" + str(8 + i), x, -0.067, -0.021, 0.097, 0.043, "Tag")


stock = [
    (0, 0, 0, 1, 1, 1, 2, 2, 2),
    (3, 3, 3, 7, 7, 9, 9, 9, 9),
    (6, 6, 4, 4, 4, -1, 11, 11, 11),
    (10, 10, 10, 10, 9, 9, -1, 3, 3),
    (5, 5, 5, 5, 5, 8, 8, 8, 8),
    (7, 7, 7, 7, -1, 6, 6, 6, 6),
    (2, 2, 2, 0, 0, 0, 0, 1, 1),
    (5, 5, 5, 9, 9, 9, 4, 4, 4),
    (3, 3, 3, 3, 7, 7, 7, 7, 7),
    (0, 0, -1, 0, 1, 1, 1, 1, 1),
    (2, 2, 2, 2, 2, 4, 4, 4, 4),
]


def fridge(f, n):
    length = n * 0.878
    box(f, "Wall", 0xBBB5A8, length / 2, 0.37, 1.082, length + 0.067, 0.562, 2.061)
    box(f, "Iron", 0x797471, length / 2, 0.106, 1.088, length - 0.024, 0.087, 1.844)
    box(f, "Iron", 0xE3DED3, length / 2, 0.01, 0.166, length + 0.029, 0.217, 0.192, 0.007)
    box(f, "Wall", 0xE3DFD7, length / 2, 0.043, 2.071, length + 0.041, 0.31, 0.217, 0.006)
    for j in range(6):
        z = 0.365 + j * 0.286
        box(f, "Wall", 0xF3F0E7, length / 2, 0.059, z - 0.017, length, 0.238, 0.034, 0.004)
        box(f, "Iron", 0x928D82, length / 2, -0.052, z - 0.021, length, 0.017, 0.044)
        box(f, "Glow", 0xFFFBEC, length / 2, -0.052, z + 0.259, length, 0.017, 0.02)
        for i in range(n):
            where = f.at(0.442 + i * 0.876, 0, 0, z)
            if (i == 0 and j > 1) or (i == 1 and j == 5):
                instance("Fresh rice", where, lambda: rice(True))
            elif i == 1 or (i == 0 and j == 1):
                instance("Deli", where, meal)
            else:
                t = (
                    (8, 5, 8, 1, 3, 8),
                    (3, 3, 3, 4, 7, 4),
                    (1, 3, 1, 8, 1, 3),
                    (4, 7, 4, 4, 7, 4),
                    (6, 0, 9, 6, 9, 0),
                    (10, 10, 2, 5, 2, 5),
                )[i][j]
                instance("Chilled tray " + str(t), where, lambda: stockline(stock[t]))
            if (i, j) in [(0, 4), (1, 2), (3, 3), (4, 5), (5, 2)]:
                plaque(
                    f,
                    "clip" + str((i + j) % 6),
                    0.629 + i * 0.876,
                    -0.132,
                    z - 0.041,
                    0.207,
                    0.099,
                    "Tag",
                    steel,
                    0.013,
                    0.004,
                )
    for j in range(n + 1):
        x = j * 0.878
        box(f, "Iron", 0xC0C0B7, x, -0.096, 1.144, 0.027, 0.066, 1.799)
        if j < n:
            box(f, "Iron", slate, x + 0.067, -0.132, 1.033, 0.028, 0.071, 0.492, 0.007)
            sign(f, "aisle" + str(j), x + 0.441, -0.12, 2.073, 0.771, 0.181, "Lit")
    pane(f, "Case", 0xD7F9EE, length / 2, -0.097, 1.131, length, 1.729)


fridge(O.at(17.539, 4.57), 6)
for x, name in ((16.201, "milk"), (23.414, "rice"), (24.319, "sweets")):
    plaque(O, name, x, 5.154, 1.583, 0.753, 1.045, "Print", 0x8E8170, 0.083)
staff(O, 13.724, 14.877, 5.142, 0x969689)


def foodrow(flavour):
    for j in range(10):
        if flavour % 2 and j == 7:
            continue
        x = j * 0.114 + rng.uniform(-0.005, 0.005)
        k = (flavour + j // 4) % 6
        g = O.at(x, rng.uniform(0, 0.037), rng.uniform(-0.079, 0.079))
        colour = [0xCC391D, 0x264441, 0xD09C3B, 0xBB3624, 0x22877D, 0x5A392D][k]
        z = 0.137 if j < 6 else 0.159
        box(g, "Object", colour, 0, 0, z / 2, 0.101, 0.051, z)
        sign(g, "snack" + str(k), 0, -0.027, z * 0.52, 0.098, z * 0.932, "Tag")
        box(g, "Object", 0xFFE7AD, 0, -0.002, z, 0.109, 0.027, 0.009)
        if j % 4 == 1:
            sign(O, "price" + str((j + flavour) % 12), x, -0.056, -0.016, 0.089, 0.039, "Tag")


def gondola(f, kind):
    box(f, "Iron", 0x98958D, 1.244, 0.007, 0.79, 2.503, 0.061, 1.464)
    box(f, "Wall", 0xC7C1AB, 1.24, 0.011, 0.134, 2.532, 0.712, 0.177)
    for s in (-1, 1):
        g = f if s == -1 else f.at(2.489, 0, pi)
        for j in range(5):
            z = 0.257 + j * 0.251
            box(g, "Wall", 0xFFF5E5, 1.236, -0.18, z - 0.019, 2.542, 0.325, 0.039)
            box(g, "Iron", 0xAAA797, 1.236, -0.34, z - 0.015, 2.543, 0.018, 0.036)
            for i in range(2):
                k = (2 * kind + i + 3 * j) % 6
                instance(
                    "Savoury snacks " + str(k), g.at(0.118 + i * 1.197, -0.306, 0, z), lambda: foodrow(k)
                )
    for j in (0, 2.468):
        box(f, "Wall", 0xF4F2E4, j, 0.004, 0.776, 0.05, 0.695, 1.458)
    sign(f.at(0, 0, -pi / 2), ("sweets", "milk", "rice")[kind], 0, -0.031, 0.968, 0.611, 0.83)


# The shelves stop well short of both the glazing and the tills.
for j, x in enumerate((14.46, 16.85, 19.18)):
    gondola(O.at(x, 1.31, pi / 2), j)
end = O.at(19.673, 1.511, pi / 2)
for i in (0.417, 1.287):
    instance("Packed rice", end.at(i, 0, 0, 0.941), rice)
for i in (0.417, 1.287):
    instance("Packed rice", end.at(i, 0, 0, 1.153), rice)
for z in (0.922, 1.136):
    box(end, "Iron", 0xC2BDB4, 0.87, 0.047, z, 1.757, 0.344, 0.034)
box(end, "Iron", 0x878683, 0.87, 0.052, 0.473, 1.761, 0.283, 0.852)
box(end, "Wall", 0xC5C2B6, 0.87, 0.194, 1.077, 1.77, 0.054, 0.532)
for j, t in enumerate(("rice", "sweets")):
    plaque(end, t, 0.462 + j * 0.842, -0.116, 0.521, 0.439, 0.625, "Print", 0xC6BAA1, 0.04, 0.007)
for j in (0, 1):
    box(end, "Iron", alu, 0.881, -0.12, 0.909 + j * 0.217, 1.756, 0.028, 0.044)
    for i in range(5):
        sign(end, "price" + str(i + 3 * j), 0.151 + i * 0.336, -0.136, 0.902 + j * 0.217, 0.103, 0.047, "Tag")
    sign(end, "clip" + str(j + 2), 0.302 + 1.106 * j, -0.141, 0.878 + j * 0.217, 0.214, 0.091, "Tag")
# Nested baskets below a small return sign, leaving the entrance clear.
for j in range(6):
    box(O, "Lacquer", 0x136676, 20.428, 0.593, 0.231 + j * 0.057, 0.565, 0.396, 0.232, 0.013)
    box(O, "Lacquer", 0x248C87, 20.428, 0.593, 0.337 + j * 0.057, 0.582, 0.422, 0.032, 0.007)
box(O, "Wall", 0x174040, 20.428, 0.593, 0.641, 0.479, 0.325, 0.035)
for x in (20.217, 20.639):
    bar(O, "Iron", steel, (x, 0.439, 0.659), (x, 0.734, 0.659), 0.017)
plaque(O, "basket", 20.428, 0.362, 0.468, 0.373, 0.104, "Tag", 0x156672, 0.034, 0.004)
section("07  Cashier · espresso and hot snack counter")
g = O.at(22.939, 4.341, -pi / 2)
wall(g, 0.081, 3.453, 0xB7A188, 0.041, 1.011, 0.057, 0.847, "Oak", 0.009)
box(g, "Lacquer", 0xE3E0D9, 1.752, 0.444, 1.019, 3.466, 0.946, 0.073, 0.006)
for t, c in ((0.831, green), (0.768, blue)):
    box(g, "Wall", c, 1.765, 0.042, t, 3.358, 0.019, 0.039)
for x in (0.62, 1.699):
    box(g, "Iron", graphite, x, 0.514, 1.172, 0.119, 0.151, 0.296)
    box(g, "Object", graphite, x, 0.453, 1.382, 0.416, 0.112, 0.312, 0.008, -0.133)
    sign(g, "band", x, 0.386, 1.412, 0.351, 0.074, "Lit", -0.133)
    box(g, "Object", 0xE3DFD9, x + 0.239, 0.124, 1.143, 0.177, 0.194, 0.167, 0.014)
    sign(g, "pad", x + 0.239, 0.018, 1.152, 0.074, 0.11, "Tag")
    for v in (-0.261, 0.261):
        rod(g, "Iron", steel, (x + v, 0.361, 2.11), (x + v, 0.361, 2.49), 0.006)
    plaque(g, "register", x, 0.354, 2.066, 0.757, 0.156, "Lit", alu, 0.069)
# Glass warming cabinet with split wire shelves and a smaller drinks station.
for x in (2.311, 3.108):
    for y in (0.089, 0.581):
        box(g, "Iron", steel, x, y, 1.416, 0.029, 0.032, 0.706)
for z in (1.089, 1.314, 1.506, 1.714):
    box(g, "Iron", steel, 2.707, 0.336, z, 0.827, 0.552, 0.036)
    if z < 1.7:
        for i in range(6):
            ellipse(
                g,
                "Object",
                rng.choice([0xE5AA4F, 0xE28E24, 0xA9501A]),
                2.398 + 0.121 * i,
                0.201,
                z + 0.062,
                0.053,
                0.095,
                0.049,
                7,
            )
    else:
        box(g, "Glow", warm, 2.709, 0.124, z - 0.024, 0.773, 0.037, 0.018)
pane(g, "Case", 0xFAF8EC, 2.708, 0.087, 1.403, 0.78, 0.602)
sign(g, "hot", 2.69, 0.046, 1.698, 0.299, 0.107, "Lit")
for j in range(3):
    for x in (2.479, 2.924):
        sign(g, "price" + str(6 + j), x, 0.059, 1.077 + 0.206 * j, 0.113, 0.051, "Tag")
wall(g, 0.58, 2.617, 0x9B9688, 0.047, 1.047, 1.701, 0.482)
for x in (1.169, 1.992):
    framed(g, x, 1.691, 1.413, 0.694, 0.726, 0x393737, 0x625C55)
    sign(g, "cafe", x, 1.674, 1.636, 0.338, 0.14, "Lit")
    box(g, "Iron", steel, x, 1.623, 1.112, 0.591, 0.194, 0.038)
    box(g, "Iron", alu, x, 1.631, 1.492, 0.591, 0.182, 0.086)
    for j in (-1, 1):
        rod(g, "Iron", steel, (x + j * 0.142, 1.589, 1.422), (x + j * 0.142, 1.589, 1.464), 0.015, 8)
# Flexible vertical flag and weighted base at the door jamb.
g = O.at(19.664, -0.183, -0.241)
box(g, "Wall", 0xD8D6CD, 0, 0.02, 0.084, 0.323, 0.255, 0.141, 0.018)
rod(g, "Iron", steel, (0, 0, 0.13), (0, 0, 2.24), 0.013)
rod(g, "Iron", steel, (-0.497, 0, 2.223), (0.023, 0, 2.223), 0.008)
grid(
    "Print",
    0xFFFFFF,
    12,
    4,
    lambda u, v: g(-0.466 + 0.448 * u, 0.034 * sin(9 * u + v), 0.567 + v * 1.641 + 0.015 * cos(u * 7)),
    "flag",
    smooth=True,
)
for j in range(6):
    box(g, "Wall", 0xF8F6E9, -0.012, 0, 0.67 + 0.298 * j, 0.036, 0.029, 0.074)
views = {
    "front": ((14.219, -11.923, 1.852), (18.571, 0.1, 2.607), 53),
    "detail": ((21.487, -1.674, 1.596), (22.335, 2.519, 1.281), 47),
    "corner": ((32.445, -6.594, 1.725), (25.271, 0.521, 3.816), 60),
}
