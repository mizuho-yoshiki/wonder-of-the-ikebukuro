"""1-20-2 • Natori Building. A narrow standing counter around a clipped
corner, a ticket machine beside the door, two banks of sliding windows.
The canopy follows all three survey edges instead of cutting off the corner."""

from math import cos, sin, pi, tau
from architecture import (
    H,
    W,
    frame,
    wall,
    plinth,
    seal,
    shutter,
    framed,
    light,
    day,
    steel,
    alu,
    graphite,
    plaque,
    blade,
    window,
    drainage,
)
from model import O, site, box, bar, pane, sign, grid, turn, rod, ring, ellipse, section, path, add
from alley_parts import soot, iron, brass, paper, cream

bend, L = frame(1)
door, D = frame(2)
skin = 0xE3DACC
tile = 0xB7ACA3
grout = 0x948984
red = 0xBD2027
bisque = 0xE5D4B8
section("01 • Clipped corner, exposed piers and grey-brown upper walls")


def slab(coords, z, depth, color):
    n = len(coords)
    pts = [O(x, y, t) for t in (z - depth, z) for x, y in coords]
    faces = [(0, k + 1, k) for k in range(1, n - 1)] + [(n, n + k, n + k + 1) for k in range(1, n - 1)]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    add("Wall", color, pts, faces)


outline = site["outline"]
slab(outline, 0.112, 0.362, 0xAC2C30)
slab(outline, 2.721, 0.169, skin)
for f, w, i in [(O, W, 0), (bend, L, 1), (door, D, 2)]:
    wall(f, 0.003, w - 0.004, tile, 2.596, H, 0.059, 0.281)
    seal(f, 0.017, w - 0.018, 3.132, H - 0.182, 0.059, grout, 0.272, 0.206)
    for h in (3.456, 6.337):
        if i == 1:
            wall(f, 0.072, w - 0.042, soot, h + 0.132, h + 2.389, -0.044, 0.137, "Iron")
            for j in range(18):
                box(f, "Iron", 0x4D4948, 0.116 + (w - 0.208) * j / 17, -0.128, h + 1.262, 0.043, 0.106, 2.28)
        else:
            for j in range(i // 2 + 1):
                x = (j + 0.5) * w / (1 + i // 2)
                fw = 1.306 if i == 2 else 1.784
                framed(f, x, -0.03, h + 1.197, fw, 1.685, 0x504C4D, steel, 0.062, "Lacquer")
                box(f, "Iron", steel, x, -0.079, h + 1.49, fw, 0.057, 0.05)
                box(f, "Iron", steel, x - 0.098, -0.089, h + 0.891, 0.041, 0.054, 1.081)
                if i == 2 and j == 1:
                    box(f, "Iron", alu, x, -0.114, h + 2.15, fw, 0.208, 0.063)
    wall(f, 0, w, 0x71685E, H - 0.095, H, -0.115, 0.348, "Iron")
    for x in (0.059, w - 0.061):
        box(f, "Wall", 0xDDD4C8, x, 0.022, 1.347, 0.12, 0.197, 2.732)
wall(O, -0.03, 0, tile, 0.002, 2.631, 0.013, 5.434)
# The north party wall splays slightly towards the back.
for i in range(2):
    box(O, "Wall", skin, i * -0.139 - 0.04, 1.413 + i * 2.801, 1.329, 0.1, 2.857, 2.629)
wall(O, -0.102, 4.123, skin, 0.003, 2.698, 5.491, 0.134)
drainage(O, 0.208, -0.093, H - 0.226, 0.042)

section("02 • Three stitched canvas faces on one continuous awning frame")
# Adjacent wings intersect at the bisector of each change of direction.
from math import tan

setbacks = (0.277 * tan(0.840603 / 2), 0.277 * tan((1.581779 - 0.840603) / 2))


def wing(f, a, b, bottom, top, key, cuts):
    w = b - a
    mid = (a + b) * 0.5
    box(f, "Iron", red, mid, -0.096, (bottom + top) * 0.5, w, 0.327, top - bottom)
    sign(f, key, mid, -0.278, (bottom + top) * 0.5, w, top - bottom, "Lit")
    for i in range(1, cuts):
        x = a + i * w / cuts
        box(f, "Cotton", 0x9F1F23, x, -0.282, (bottom + top) * 0.5, 0.009, 0.009, top - bottom - 0.012)
        box(
            f, "Cotton", 0xEA5C4D, x + 0.018, -0.282, (bottom + top) * 0.5, 0.006, 0.009, top - bottom - 0.012
        )
    for x in (a + 0.028, b - 0.028):
        box(f, "Iron", 0xA51C1E, x, -0.14, (bottom + top) * 0.5, 0.031, 0.273, top - bottom)
    for h in (bottom + 0.012, top - 0.012):
        box(f, "Iron", 0x982426, mid, -0.13, h, w, 0.3, 0.024)
    for x in (a + 0.276, mid, b - 0.257):
        light(f, x, -0.109, bottom, 17, day, 0.041)


wing(O, 0.097, W + setbacks[0], 2.357, 4.305, "left", 3)
wing(bend, -setbacks[0], L + setbacks[1], 2.356, 6.962, "edge", 3)
wing(door, -setbacks[1], 2.603, 2.355, 4.327, "right", 3)
blade(O, "lightbox", 0.408, -0.534, 5.605, 0.535, 2.208, steel)
blade(door, "lamp", 2.448, -0.655, 5.934, 1.012, 0.847, steel)
for f, x, z, d in ((O, 0.408, 5.614, 0.541), (door, 2.448, 5.945, 0.571)):
    for k in (-1, 1):
        box(f, "Iron", steel, x, -0.15, z + 0.273 * k, 0.079, 0.487, 0.048)
# A small transom supports the screens clear of the threshold.
for f, a, b in ((O, 0.021, W), (bend, 0, L), (door, 0, 2.613)):
    wall(f, a, b, skin, 2.254, 2.553, 0.016, 0.22)
for f, w, n in ((O, W, 3), (bend, L, 2)):
    wall(f, 0.062, 0.316, skin, -0.044, 2.44, 0.027, 0.237)
    wall(f, w - 0.304, w - 0.052, skin, -0.044, 2.413, 0.023, 0.221)
    plinth(f, 0.088, w - 0.099, 0x6C665D, 0.004, 0.145)
    window(f, 0.3, w - 0.297, n, 0.104, 0.145, 2.273, alu, 0.782, 1.125, 0xBCD4D2, 0.033)
    box(f, "Iron", steel, w * 0.5, 0.103, 0.166, w - 0.534, 0.179, 0.059)
    for i in (-1, 1):
        box(f, "Iron", steel, w * 0.5 + 0.041 * i, 0.048, 1.209, 0.017, 0.027, 0.177)
wall(door, 0.029, 0.623, skin, -0.191, 2.403, 0.048, 0.298)
wall(door, 2.286, 2.621, skin, -0.19, 2.414, 0.042, 0.217)
wall(door, 2.592, D - 0.054, skin, -0.119, 2.591, 0.343, 0.118)
shutter(door, 2.642, D - 0.044, 0.125, 2.501, 0xB3A793, moves=False)
wall(door, 2.226, D - 0.018, 0x73655A, 0.1, 2.441, 0.374, 0.913)
box(door, "Wall", 0x8D8882, 1.441, -0.012, 0.014, 1.742, 0.385, 0.191)
box(door, "Iron", steel, 1.455, 0.071, 0.128, 1.725, 0.246, 0.028)

wall(door, 0.629, 2.322, 0xBEA698, 2.184, 2.304, 0.092, 0.141, "Iron")
for u in (0.651, 2.281):
    box(door, "Iron", alu, u, 0.103, 1.191, 0.057, 0.151, 2.099)
    plaque(door, "pad", u, -0.001, 1.3, 0.058, 0.124, "Print", steel, 0.05, 0.004)
section("03 • Fabric, rolled edges and wire hems")
for f, a, b in ((door, 0.57, 2.367), (bend, 0.277, L - 0.243)):
    rod(f, "Iron", steel, (a - 0.06, -0.165, 2.292), (b + 0.06, -0.165, 2.292), 0.016, 10)
    for x in (a - 0.047, b + 0.047):
        bar(f, "Iron", steel, (x, 0.063, 2.313), (x, -0.164, 2.295), 0.024)
    for i in range(5):
        x = a + i * (b - a) / 5
        w = (b - a) / 5 - 0.009
        h = 0.372 + (0.169 if i == 4 and f is door else 0.029 * cos(i * 1.4))
        for dx in (0.032, w - 0.036):
            box(f, "Cotton", paper, x + dx, -0.166, 2.263, 0.041, 0.032, 0.106, 0.006)

        def fold(u, v):
            return f(
                x + u * w,
                -0.175 - 0.024 * sin(u * tau + i * 0.68) - 0.015 * (1 - v),
                2.223 - h * (1 - v) + 0.012 * sin(8 * u) * (1 - v),
            )

        grid("Twill", 0xF4EFE2, 11, 3, fold)
        if f is door and i == 4:
            grid(
                "Print",
                0xFFFFFF,
                7,
                2,
                lambda u, v: f(
                    x + w * (0.285 + 0.424 * u),
                    -0.199 - 0.024 * sin((0.285 + 0.424 * u) * tau + i * 0.68) - 0.015 * (0.9 - 0.652 * v),
                    2.224 - h * (0.9 - 0.652 * v),
                ),
                "cloth",
            )
section("04 • Ticket dispenser, separate buttons, note acceptor and coin return")
# Separate cabinet sides leave a deep bay under the ticket unit. A
# compact change machine and three columns of stacked beakers fit inside it.
box(door, "Oak", 0x573A29, 1.02, 0.732, 0.168, 0.717, 0.563, 0.105, 0.009)
box(door, "Oak", 0x48332D, 1.02, 1.033, 0.539, 0.716, 0.053, 0.653)
for x in (0.678, 1.364):
    box(door, "Oak", 0x624637, x, 0.747, 0.541, 0.034, 0.529, 0.659)
box(door, "Iron", cream, 0.853, 0.717, 0.533, 0.285, 0.446, 0.614, 0.009)
sign(door, "change", 0.853, 0.489, 0.516, 0.263, 0.479)
box(door, "Iron", graphite, 0.851, 0.483, 0.682, 0.18, 0.023, 0.039, 0.004)
box(door, "Iron", soot, 0.854, 0.473, 0.679, 0.139, 0.012, 0.013)
box(door, "Iron", graphite, 0.852, 0.471, 0.334, 0.195, 0.089, 0.04, 0.004)
box(door, "Iron", alu, 0.852, 0.428, 0.347, 0.198, 0.01, 0.036)
turn(door, "Glow", 0x87F345, 0.744, 0.482, 0.797, [(0.009, 0), (0.009, 0.011)], 6)
for j, (x, y, n) in enumerate(((1.07, 0.573, 7), (1.245, 0.628, 5), (1.148, 0.819, 8))):
    for i in range(n):
        turn(
            door,
            "Lacquer",
            0x553827 if i != n - 1 else 0x73533B,
            x,
            y,
            0.221 + 0.042 * i,
            [(0.044, 0), (0.054, 0.083), (0.051, 0.086)],
            9,
        )
box(door, "Iron", alu, 1.017, 0.781, 0.894, 0.736, 0.613, 0.055, 0.009)
# Tea towel, red tray and folded paper at the end of the counter.
box(door, "Lacquer", red, 1.331, 0.636, 0.936, 0.103, 0.296, 0.032, 0.008)
for i in range(3):
    box(door, "Cotton", paper, 1.331, 0.635, 0.957 + i * 0.012, 0.101, 0.269, 0.012, 0.004)
for i in range(4):
    box(door, "Cotton", 0xA2B84D, 1.293 + 0.023 * i, 0.633, 0.989, 0.007, 0.268, 0.004)
for i in range(10):
    box(door, "Cotton", 0xA8BC6D, 1.331, 0.515 + 0.026 * i, 0.991, 0.096, 0.007, 0.003)
for i in range(2):
    x, y = 1.339, 0.869 + 0.116 * i
    box(door, "Iron", steel, x, y, 1.012, 0.098, 0.093, 0.181, 0.004)
    for j in range(7):
        p = door.at(x + 0.009 * (j - 3), y, 0, 0.029 * (j - 3))
        box(p, "Cotton", cream, 0, 0, 1.173, 0.004, 0.113, 0.186 + 0.01 * sin(j))
box(door, "Wall", 0xAA9D9B, 0.987, 0.797, 1.298, 0.529, 0.456, 0.772, 0.019)
box(door, "Iron", steel, 1.02, 0.53, 1.294, 0.553, 0.085, 0.679, 0.008)
sign(door, "choices", 1.038, 0.48, 1.419, 0.39, 0.368)
# Two oversize selectors above the four narrower modifier rows.
for j in range(5):
    for i in range(2 if not j else 4):
        x = 1.038 + (i - 0.5) * 0.191 if not j else 1.038 + (i - 1.5) * 0.0955
        lit = j < 3 or (j == 3 and i < 2)
        box(
            door,
            "Glow" if lit else "Iron",
            0xEBD6A8 if lit else 0x827D77,
            x,
            0.469,
            1.49 - j * 0.06,
            0.158 if not j else 0.074,
            0.024,
            0.013,
            0.002,
        )
box(door, "Iron", iron, 1.01, 0.479, 1.153, 0.312, 0.047, 0.099, 0.007)
box(door, "Iron", alu, 1.042, 0.452, 1.15, 0.198, 0.03, 0.015)
rod(door, "Iron", soot, (0.879, 0.446, 1.161), (0.879, 0.49, 1.161), 0.018)
box(door, "Iron", iron, 1.156, 0.467, 1.016, 0.117, 0.052, 0.069, 0.007)
plaque(door, "fare", 1.061, 0.508, 1.646, 0.214, 0.049, "Lit", soot, 0.09, 0.003)
sign(O, "arrow", 1.871, 0.256, 1.054, 0.321, 0.044)
section("05 • Standing rail and wash-up. Leave an aisle behind the counter")
# The strip is continuous from the outer sill to the far side of the
# counter. Keep the dispenser out of the customer aisle (d = 2.78–3.59).
box(O, "Cotton", red, 2.464, 2.832, 0.116, 1.769, 4.181, 0.008)
box(door, "Cotton", red, 1.775, 0.473, 0.117, 0.876, 0.922, 0.009)
box(door, "Cotton", soot, 1.839, 0.502, 0.129, 0.742, 0.812, 0.012)
wall(O, 1.794, 1.936, 0x663C2B, 0.112, 1.029, 0.411, 3.676, "Oak")
box(O, "Wall", bisque, 1.872, 2.229, 1.056, 0.519, 3.936, 0.056, 0.007)
# An inclined return for standing at the front window.
wall(O, 2.006, 2.793, 0x664430, 0.119, 1.029, 0.563, 0.103, "Oak")
box(O, "Wall", bisque, 2.541, 0.596, 1.056, 0.815, 0.479, 0.056, 0.007)
for f, x, y in ((O, 1.861, 0.91), (O, 1.877, 2.086), (O, 1.849, 3.617), (O, 2.536, 0.469)):
    # Steel utensil pots sit directly on the worktop.
    turn(f, "Iron", steel, x, y, 1.084, [(0.079, 0), (0.078, 0.174)], 10)
    for j in range(13):
        rod(
            f,
            "Object",
            paper,
            (x - 0.041 + 0.007 * j, y, 1.221),
            (x - 0.064 + j * 0.011, y + 0.015 * sin(j), 1.338 + j % 4 * 0.011),
            0.004,
            5,
        )
    for i in range(2):
        turn(
            f,
            "Lacquer",
            0x572E23 if i == 0 else 0xBC2024,
            x + 0.028,
            y + 0.14 + i * 0.106,
            1.084,
            [(0.041, 0), (0.044, 0.096), (0.026, 0.145)],
            10,
        )
# Clearances measured from the exported triangles between galley,
# standing tables, service opening and the red walk beside the machine.
box(O, "Iron", graphite, 0.428, 1.735, 2.343, 0.762, 1.143, 0.379, 0.014)
box(O, "Iron", steel, 0.418, 1.735, 2.144, 0.752, 1.168, 0.052, 0.007)
for j in range(12):
    box(O, "Iron", alu, 0.43, 1.312 + 0.079 * j, 2.11, 0.535, 0.023, 0.023)
box(O, "Iron", steel, 0.477, 2.603, 0.586, 0.568, 2.188, 0.948, 0.007)
box(O, "Iron", 0xB0AFA6, 0.471, 2.605, 1.074, 0.596, 2.194, 0.057, 0.007)
box(O, "Iron", iron, 0.421, 3.128, 1.11, 0.378, 0.654, 0.022)
path(
    O,
    "Iron",
    steel,
    [(0.262, 2.751, 1.103), (0.259, 2.751, 1.391), (0.412, 3.023, 1.394), (0.411, 3.028, 1.339)],
    0.018,
)
for i in range(2):
    turn(O, "Iron", soot, 0.452, 1.862 + i * 0.413, 1.104, [(0.166, 0), (0.157, 0.04)], 14)
    turn(O, "Iron", alu, 0.452, 1.862 + i * 0.413, 1.146, [(0.127, 0), (0.153, 0.161), (0.132, 0.185)], 14)
for j in range(3):
    z = 1.556 + 0.267 * j
    box(O, "Iron", alu, 0.19, 3.108, z, 0.332, 1.541, 0.022)
    for i in range(5):
        turn(
            O,
            "Wall",
            paper,
            0.201,
            2.495 + 0.303 * i,
            z + 0.012,
            [(0.061, 0), (0.114, 0.083), (0.119, 0.094), (0.112, 0.109)],
            10,
        )
wall(O, -0.082, 3.689, 0x837567, 0.117, 2.556, 5.314, 0.137)
wall(O, 3.436, 3.689, 0x553932, 0.109, 2.518, 3.741, 1.582, "Oak")
wall(O, 3.412, 3.461, alu, 1.381, 1.435, 3.749, 1.541, "Iron")
for k, x in enumerate((0.451, 1.101)):
    box(O, "Wall", alu, x, 4.944, 1.041, 0.598, 0.63, 1.845, 0.026)
    framed(O, x, 4.609, 1.038, 0.528, 1.457, 0x617073, 0xDEDCD3, 0.025, "Lacquer")
    box(O, "Iron", soot, x - 0.213, 4.577, 1.087, 0.022, 0.037, 0.384)
for x in (0.451, 1.101):
    box(O, "Iron", graphite, x, 4.593, 1.847, 0.561, 0.069, 0.119)
    for j in range(3):
        box(O, "Iron", steel, x, 4.555, 1.82 + 0.027 * j, 0.511, 0.013, 0.007)
    box(O, "Glow", day, x + 0.158, 4.559, 1.764, 0.074, 0.019, 0.024)
box(O, "Iron", alu, 1.055, 4.936, 2.144, 0.819, 0.327, 0.16, 0.012)
for j in range(4):
    box(O, "Iron", graphite, 1.054, 4.768, 2.092 + j * 0.028, 0.676, 0.032, 0.01)
for f, x, z in ((O, 0.736, 2.041), (O, 2.166, 2.329), (door, 1.53, 1.33)):
    box(f, "Iron", alu, x, z, 2.512, 0.144, 2.089 if f is O else 1.124, 0.06)
    box(f, "Glow", 0xF5FBE9, x, z, 2.477, 0.106, 2.042 if f is O else 1.085, 0.031)
    light(f, x, z, 2.412, 43, day, 0.04)

section("06 • Hooded bin, menu lantern, umbrella rack and two hooked handles")


def rack(f):
    for z in (0.068, 0.523):
        box(f, "Iron", soot, 0, 0, z, 0.402, 0.208, 0.035, 0.012)
    for dx in (-0.184, 0.184):
        for dy in (-0.087, 0.087):
            box(f, "Iron", steel, dx, dy, 0.302, 0.019, 0.019, 0.449)
    for j in range(3):
        x = -0.127 + 0.118 * j
        turn(f, "Wall", 0xB1B2A9, x, 0.02, 0.073, [(0.007, 0), (0.037, 0.434), (0.031, 0.646)], 7)
        rod(f, "Iron", graphite, (x, 0.02, 0.714), (x, 0.02, 0.895), 0.009)
        pts = [(x + 0.044 - 0.044 * cos(i * pi / 7), 0.02, 0.892 + 0.044 * sin(i * pi / 7)) for i in range(8)]
        path(f, "Iron", soot if j != 1 else cream, pts, 0.013)
        rod(f, "Iron", soot, pts[-1], (x + 0.088, 0.02, 0.857), 0.013)


rack(door.at(0.261, -0.162, 0, 0.008))
plaque(door, "open", 0.583, 0.004, 1.078, 0.109, 0.259, "Print", graphite, 0.036, 0.003)
box(O, "Iron", graphite, W - 0.273, -0.181, 0.001, 0.322, 0.273, 0.032)
box(O, "Lacquer", red, W - 0.273, -0.181, 0.264, 0.339, 0.293, 0.511, 0.02)
box(O, "Lacquer", 0xB42927, W - 0.273, -0.181, 0.549, 0.351, 0.307, 0.124, 0.022, -0.178)
box(O, "Iron", soot, W - 0.273, -0.342, 0.542, 0.242, 0.022, 0.077, 0.011)
# Footed, illuminated menu on the chamfer, left of the umbrellas as seen
# from the street. It must not intrude into the 0.78 m clear opening.
stand = bend.at(1.439, -0.197, 0, 0)
for x in (-0.167, 0.167):
    for y in (-0.083, 0.083):
        rod(stand, "Iron", graphite, (x - 0.014, y, 0.021), (x + 0.014, y, 0.021), 0.032, 10)
        rod(stand, "Iron", steel, (x, y, 0.029), (x, y, 0.064), 0.012)
box(stand, "Iron", 0xCBCBC0, 0, 0, 0.087, 0.469, 0.263, 0.078, 0.013)
box(stand, "Iron", alu, 0, -0.003, 0.553, 0.104, 0.081, 0.855, 0.009)
box(stand, "Iron", steel, 0, -0.007, 0.793, 0.396, 0.153, 0.697, 0.014)
sign(stand, "stand", 0, -0.087, 0.794, 0.363, 0.631, "Lit")
for s in (-1, 1):
    box(stand, "Iron", alu, s * 0.192, -0.084, 0.791, 0.015, 0.021, 0.672, 0.004)
turn(stand, "Iron", graphite, 0, 0.001, 1.142, [(0.071, 0), (0.073, 0.027)], 12)
turn(stand, "Lacquer", 0xF8AE22, 0, 0.001, 1.169, [(0.064, 0), (0.057, 0.091), (0.043, 0.102)], 12)
views = {
    "front": ((9.419, -6.116, 1.61), (3.281, 0.79, 2.979), 55),
    "detail": (door(1.329, -1.941, 1.588), door(1.559, 1.149, 1.366), 52),
    "ticket": (door(1.782, -0.607, 1.317), door(1.046, 0.74, 1.115), 49),
    "west": ((1.06, -2.877, 1.61), (1.56, 1.629, 1.199), 57),
}
