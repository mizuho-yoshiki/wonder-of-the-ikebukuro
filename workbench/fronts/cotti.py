"""COTTI COFFEE at the northeast corner of Block 18.
The east-facing service window is seen first on approach from Azalea.
"""

from math import sin, cos, pi, tau
from architecture import W, H, frame, room, wall, window, entry, plaque, light, day, warm, framed, alu, steel
from model import (
    O,
    box,
    bar,
    rod,
    part,
    ellipse,
    grid,
    turn,
    letters,
    sign,
    section,
    path,
    pane,
    add,
    faces6,
    instance,
)

grey = 0x797C7D
smoke = 0x505252
graphite = 0x373639
dark = 0x1E1F23
coal = 0x343439
silver = 0xBDBCB3
ice = 0xD6DDE0
cream = 0xF3EBDC
cherry = 0xB4212F
stone = 0x8A857E
oak = 0xAD7750
g, w = frame(1)


def roundel(f):
    # A red blade with two faces, set perpendicular to the fascia.
    pivot = f.at(0.427, -0.491, pi / 2)
    rod(pivot, "Iron", dark, (0, -0.059, 3.387), (0, 0.059, 3.387), 0.352, 24)
    for j in range(2):
        q = pivot.at(a=j * pi)
        angles = [i * tau / 24 for i in range(24)]
        rim = [q(0.331 * cos(a), -0.061, 3.387 + 0.331 * sin(a)) for a in angles]
        uv = [disk(0.5 + 0.5 * cos(a), 0.5 + 0.5 * sin(a)) for a in angles]
        add("Lit", 0xFFFFFF, rim, [tuple(range(24))], uv=uv)
    for z in (3.224, 3.531):
        box(f, "Iron", dark, 0.427, -0.166, z, 0.043, 0.441, 0.042)


def disk(u, v):
    from model import artuv

    return artuv("disk", u, v)


def shell():
    section("C1 • Continuous return, corrugated metal and edge-lit lettering")
    for k, (f, b) in enumerate(((O, W), (g, w))):
        start = 0.117 if not k else 0.0
        end = b if not k else b - 0.006
        wall(f, start, end, coal, 2.698, 3.952, -0.109, 0.331, "Iron")
        pitch = (end - start) / 97
        for i in range(97):
            box(f, "Iron", 0x26272D, start + (i + 0.5) * pitch, -0.122, 3.329, 0.026, 0.066, 1.236)
        for h in (2.733, 3.909):
            box(f, "Iron", dark, b / 2, -0.116, h, b, 0.144, 0.046)
        letters(f, "COTTI COFFEE", 3.098, -0.171, 3.382, 3.706, 0.313, 0xF5F1E6, 0.074)
        wall(f, start, end, coal, 5.984, H, 0.026, 0.164)
        for x in (1.058, 2.562, 4.391, 5.457):
            rod(f, "Iron", dark, (x, -0.156, 2.695), (x, -0.156, 2.583), 0.029)
            rod(f, "Glow", day, (x, -0.156, 2.58), (x, -0.156, 2.597), 0.022)
        box(f, "Iron", dark, b / 2, -0.155, 2.691, b, 0.04, 0.037)
        upper(f, b, k)
    roundel(g)
    roundel(O)
    for x in (0.129, W - 0.191):
        box(O, "Iron", coal, x, 0.125, 1.362, 0.247, 0.347, 2.847, 0.021)
    for x in (0.11, w - 0.073):
        box(g, "Iron", coal, x, 0.121, 1.346, 0.209, 0.355, 2.839, 0.018)
    # West party wall, shutter soffit and floor are kept inside the surveyed trapezoid.
    corners = [(0.015, 0.032), (6.281, 0.032), (6.439, 6.224), (0.314, 6.222)]
    add("Wall", 0xAAA29A, [O(x, y, z) for z in (-0.207, 0.047) for x, y in corners], faces6)
    # Stepped opening through the 1F ceiling, plenum and 2F floor.
    for edge in (
        [(0.086, 1.218), (6.313, 1.218), (6.439, 6.224), (0.314, 6.222)],
        [(4.909, 0.036), (6.278, 0.036), (6.312, 1.218), (4.909, 1.218)],
    ):
        for a, b, c in ((2.731, 2.844, 0xEAE7DD), (3.668, 3.848, 0xAB9587)):
            add("Wall", c, [O(x, y, z) for z in (a, b) for x, y in edge], faces6)
    wall(O, 4.908, 4.937, grey, 2.733, 3.848, 0.046, 1.176)
    wall(O, 0.233, 4.911, grey, 2.733, 3.848, 1.202, 0.029)
    wall(O, 0.413, 6.347, stone, 0.041, 2.781, 6.025, 0.184)
    q = O.at(0, 0, pi / 2 - 0.04627)
    wall(q, 0.081, 6.207, stone, 0.044, 2.736, -0.163, 0.148)
    # On the side, two framed windows and a blind panel below the staircase.
    window(O, 0.257, 5.972, 4, 0.111, 0.163, 2.697, steel, rail=2.411, slim=0.031)
    for x in (0.766, 2.3, 3.781):
        for z in (1.158, 1.205):
            pane(O, "Wall", 0xE1DBCF, x, 0.093, z, 1.362, 0.021)
    for x in (0.308, 1.7, 3.133, 4.542, 5.948):
        box(O, "Iron", alu, x, 0.184, 1.326, 0.059, 0.112, 2.654)
    # Main entrance faces the next intersection. Keep a continuous passage to the queue.
    entry(g, 1.775, 3.85, 0.164, 2.701, silver, True)
    for a, b in [(0.192, 1.776), (3.863, 6.16)]:
        window(g, a, b, 2, 0.176, 0.156, 2.712, silver, rail=2.36, slim=0.032)
    box(g, "Twill", coal, 2.828, 0.782, 0.057, 1.926, 1.174, 0.018, 0.004)
    for j in range(2):
        x = 4.376 + 0.849 * j
        plaque(g, "promo" + str(j + 1), x, 0.093, 1.035, 0.737, 0.926, "Print", alu, 0.03, 0.006)
        for t in (-1, 1):
            rod(g, "Iron", alu, (x + t * 0.311, 0.107, 1.412), (x + t * 0.311, 0.107, 2.417), 0.004, 6)
    for x, name in ((0.698, "promo1"), (4.339, "promo2")):
        q = g.at(x, -0.176, -0.139)
        for t in (-1, 1):
            for s in (-1, 1):
                bar(q, "Iron", coal, (t * 0.218, 0.181 * s, 0.02), (t * 0.218, 0, 0.981), 0.027)
        box(q, "Iron", dark, 0, -0.087, 0.528, 0.496, 0.043, 0.861, 0.011, -0.185)
        sign(q, name, 0, -0.111, 0.528, 0.455, 0.819, "Print", -0.185)
    for x in (1.536, 3.217, 4.818):
        for y in (1.472, 2.426, 4.048, 5.504):
            light(O, x, y, 2.731, 27, day, 0.058)
    # Recessed air return and four-sided supply grille.
    for a in (1.603, 4.482):
        f = O.at(a, 3.221, 0, 2.727)
        box(f, "Wall", cream, 0, 0, -0.046, 0.993, 0.989, 0.087, 0.013)
        box(f, "Iron", 0x6B6560, 0, 0, -0.092, 0.864, 0.856, 0.026, 0.026)
        box(f, "Wall", ice, 0, 0, -0.094, 0.682, 0.688, 0.045, 0.012)
        for i in range(13):
            box(f, "Iron", silver, 0, (i - 6) * 0.046, -0.117, 0.588, 0.006, 0.006)
    for i in range(8):
        y = 0.813 + i * 0.628
        box(O, "Wall", 0x8B827C, 3.282, y, 0.048, 5.956, 0.004, 0.002)


def upper(f, b, k):
    # White window frames. Café seats can be glimpsed through the low 2F panes.
    a = 0.37 if not k else 0.183
    end = b - 0.202 if not k else b - 1.621
    opening = end - a
    wall(f, 0.003, a, coal, 3.931, 6.012, 0.019, 0.179, "Iron")
    wall(f, end, b, coal, 3.932, 6.016, 0.016, 0.183, "Iron")
    window(f, a, end, 4, 0.057, 4.027, 5.991, alu, rail=5.778, slim=0.046)
    for x in (a + 0.071, end - 0.071):
        box(f, "Iron", steel, x, 0.063, 5.055, 0.026, 0.095, 1.979)
    sign(f, "channel", (a + end) * 0.5, -0.013, 6.482, 2.423, 0.339, "Lit")
    for j in range(1, 4):
        h = 3.984 + j * (H - 4.019) * 0.25
        hi = h + 1.922
        trans = h + 1.534
        back = f.at(0, -0.024)
        box(back, "Iron", 0xBEC1C4, (a + end) / 2, -0.013, h + 1.023, opening + 0.132, 0.129, 2.073, 0.008)
        for i in range(4):
            x = a + opening * (i + 0.5) / 4
            colour = [0x5F6265, 0x677077, 0x646564, 0x515867][(i + 2 * j + k) % 4]
            pane(back, "Lacquer", colour, x, -0.086, h + 1.028, opening / 4 - 0.051, 1.966)
            box(back, "Iron", alu, x, -0.091, trans, opening / 4, 0.045, 0.055)
            if (i + j * 7) % 3 == 2:
                pane(back, "Wall", 0x927F69, x, -0.091, h + 1.801, opening / 4 - 0.053, 0.326)
        if j == 2 and k:
            plaque(f, "upper", (a + end) * 0.5, -0.081, hi + 0.396, 3.521, 0.571, "Print", coal, 0.117)
    if k:
        plaque(f, "play", b - 0.944, -0.148, 9.119, 1.468, 10.354, "Print", dark, 0.214)


def stair():
    # Interior profile inferred from the diagonal in the east window. 21
    # continuous 181 mm rises. Both slabs are cut back over the flight, so
    # the visible handrail actually reaches a landing inside the shop.
    section("C4 • Street-side stair and open upper landing")
    for i in range(21):
        x = 5.49 - (i + 0.5) * 0.21
        z = 0.047 + (i + 1) * 0.181
        box(O, "Wall", 0x877869, x, 0.73, (z + 0.047) * 0.5, 0.211, 0.919, z - 0.047)
        box(O, "Oak", 0xB6967C, x + 0.006, 0.73, z - 0.024, 0.222, 0.923, 0.048)
        box(O, "Iron", steel, x + 0.101, 0.73, z - 0.003, 0.023, 0.915, 0.006)
        if i % 3 == 0:
            for d in (0.264, 1.18):
                box(O, "Iron", silver, x, d, z + 0.424, 0.034, 0.033, 0.867)
    # Edge stringer and handrails visible through the two side windows.
    for d in (0.264, 1.18):
        bar(O, "Iron", grey, (5.481, d, 0.092), (1.161, d, 3.812), 0.107, 0.037)
        rod(O, "Oak", 0xCAA781, (5.472, d, 1.017), (1.294, d, 4.619), 0.026)
        rod(O, "Iron", alu, (5.471, d, 0.565), (1.294, d, 4.165), 0.014)
        # Return to the guard on the upper floor, clear of the turn.
        box(O, "Iron", silver, 1.314, d, 4.189, 0.034, 0.036, 0.92)
        if d > 1:
            rod(O, "Iron", silver, (1.305, d, 4.61), (1.305, 1.244, 4.625), 0.017)
    box(O, "Wall", stone, 0.69, 0.736, 1.944, 0.78, 0.913, 3.808)
    # Opaque side of the stairwell towards the coffee bar.
    box(O, "Wall", 0x867A70, 1.953, 1.219, 1.943, 3.313, 0.04, 3.809)
    box(O, "Iron", grey, 2.477, 1.259, 1.184, 0.487, 0.042, 0.455, 0.004)
    for x in (1.305, 2.21, 3.115, 4.02, 4.891):
        box(O, "Iron", silver, x, 1.244, 4.315, 0.034, 0.036, 0.933)
    box(O, "Iron", silver, 3.098, 1.244, 4.778, 3.655, 0.041, 0.046)
    box(O, "Iron", silver, 3.098, 1.244, 4.257, 3.655, 0.031, 0.031)
    for i in range(16):
        box(O, "Iron", alu, 1.452 + i * 0.218, 1.244, 4.299, 0.011, 0.015, 0.899)
    box(O, "Iron", silver, 4.919, 0.724, 4.778, 0.043, 1.082, 0.043)
    for i in range(5):
        box(O, "Iron", alu, 4.916, 0.257 + i * 0.204, 4.321, 0.013, 0.018, 0.91)
    # Two original product cards hung straight from the transom.
    for x, name in ((0.999, "promo2"), (5.27, "promo1")):
        plaque(O, name, x, 0.059, 1.105, 0.739, 0.945, "Print", silver, 0.022, 0.003)
        for a in (-0.286, 0.286):
            rod(O, "Iron", alu, (x + a, 0.067, 1.483), (x + a, 0.067, 2.401), 0.003, 5)


def reading_room():
    # Seats and tables are modelled in three dimensions, with the counter
    # along the north window and a continuous route from the stair at east.
    section("C5 • Seats behind the upper windows")
    base = 3.848
    f = O.at(0, 0, 0, base)
    north = g.at(0, 0, 0, base)
    wall(O, 0.348, 6.319, 0x938D85, 3.846, 6.505, 6.004, 0.178)
    wall(O.at(0, 0, pi / 2 - 0.04627), 0.05, 6.218, 0x93877D, 3.804, 6.493, -0.211, 0.147)
    box(f, "Wall", cream, 3.242, 3.147, 2.641, 6.061, 5.963, 0.086)
    # Alternating seams and a small absorbed shadow under the banquette.
    for i in range(16):
        box(f, "Wall", 0x725F53, 3.304, 1.357 + i * 0.286, 0.002, 5.932, 0.004, 0.003)
    for x in (0.733, 2.389, 4.167, 5.636):
        for d in (1.272, 3.132, 5.325):
            light(f, x, d, 2.592, 19, warm, 0.043)
    # Narrow window counter and three black stools.
    box(north, "Wall", cream, 2.664, 0.511, 0.944, 3.852, 0.453, 0.062, 0.009)
    for x in (0.928, 2.59, 4.41):
        box(north, "Iron", dark, x, 0.553, 0.47, 0.053, 0.324, 0.929)
    for i in range(3):
        q = north.at(1.421 + 1.063 * i, 1.063 + 0.099 * sin(i * 4.81), -0.102 + 0.21 * i, 0)
        turn(q, "Lacquer", coal, 0, 0, 0.619, [(0.151, 0), (0.167, 0.022), (0.164, 0.053)], 14)
        for a in (-1, 1):
            for b in (-1, 1):
                bar(q, "Iron", dark, (a * 0.167, b * 0.164, 0.001), (a * 0.097, b * 0.099, 0.634), 0.022)
            box(q, "Iron", graphite, a * 0.146, 0, 0.197, 0.018, 0.299, 0.021)
        box(q, "Iron", graphite, 0, -0.147, 0.183, 0.312, 0.021, 0.023)
    cup(north, 3.194, 0.471, 0.976, cherry)
    # Padded back bench. Each small square table stands on its own pedestal.
    box(f, "Iron", graphite, 2.065, 5.687, 0.201, 3.321, 0.571, 0.395)
    for i in range(9):
        x = 0.603 + i * 0.366
        c = dark if i in (0, 3, 6) else 0xB8976B
        box(f, "Lacquer", c, x, 5.921, 0.694, 0.369, 0.133, 0.451, 0.022, 0.084)
        box(f, "Lacquer", coal, x, 5.644, 0.436, 0.371, 0.459, 0.096, 0.012)

    def seat(p):
        for i in (-1, 1):
            for j in (-1, 1):
                bar(p, "Oak", oak, (i * 0.194, j * 0.181, 0), (i * 0.132, j * 0.123, 0.448), 0.029)
        turn(p, "Oak", 0xBE8B62, 0, 0, 0.435, [(0.199, 0), (0.214, 0.023), (0.207, 0.049)], 14)
        line = []
        for i in range(9):
            a = 0.34 + 2.462 * i / 8
            u, v = 0.215 * cos(a), 0.208 * sin(a)
            rod(p, "Oak", oak, (u * 0.861, v * 0.863, 0.466), (u, v, 0.795), 0.012, 6)
            line.append((u, v, 0.798))
        path(p, "Oak", 0xCE9E67, line, 0.022)

    for i in range(3):
        x = 0.946 + i * 1.147
        box(f, "Iron", dark, x, 5.114, 0.022, 0.413, 0.413, 0.038)
        rod(f, "Iron", dark, (x, 5.114, 0.031), (x, 5.114, 0.709), 0.043)
        box(f, "Wall", cream, x, 5.114, 0.73, 0.675, 0.626, 0.056, 0.009)
        seat(f.at(x - 0.046, 4.489, -pi + 0.085 - 0.083 * i))
    for i in range(2):
        x = 2.017 + i * 1.713
        q = f.at(x, 2.776, 0.138 - 0.161 * i)
        turn(q, "Iron", dark, 0, 0, 0.004, [(0.243, 0), (0.221, 0.027), (0.044, 0.053), (0.038, 0.683)], 12)
        turn(q, "Oak", 0xC99258, 0, 0, 0.68, [(0.336, 0), (0.361, 0.027), (0.358, 0.05)], 20)
        for j in (0, 1):
            seat(q.at(0.027 * sin(i + 1), (0.573 + 0.03 * i) * (1 - 2 * j), pi * j + 0.057 * (i - j)))
    plaque(f, "promo0", 1.798, 5.985, 1.573, 0.535, 0.787, "Print", dark, 0.052, 0.007)
    plaque(f, "promo2", 4.88, 5.985, 1.485, 0.833, 1.17, "Print", dark, 0.064, 0.007)


def cup(f, x, y, z, shade):
    turn(f, "Object", shade, x, y, z, [(0.031, 0), (0.043, 0.099), (0.047, 0.101), (0.046, 0.105)], 12)
    turn(f, "Object", cream, x, y, z, [(0.048, 0.106), (0.045, 0.118), (0.04, 0.126)], 10)
    rod(f, "Object", cherry, (x, y - 0.039, z + 0.062), (x, y - 0.042, z + 0.062), 0.018, 10)


def counter():
    section("C2 • Ribbed coffee bar and order point")
    # Work in main window coordinates. Right end open to staff, left for pickup.
    f = g
    wall(f, 1.141, 4.704, coal, 0.051, 1.034, 3.589, 0.697, "Iron")
    box(f, "Iron", dark, 2.923, 3.921, 1.046, 3.627, 0.767, 0.071, 0.011)
    box(f, "Glow", cherry, 2.924, 3.568, 0.083, 3.536, 0.031, 0.024)
    for j in range(62):
        box(f, "Iron", 0x444346, 1.193 + j * 0.057, 3.594, 0.558, 0.027, 0.055, 0.884)
    for x in (1.799, 2.187, 2.557):
        plaque(f, "pickup", x, 3.531, 0.797, 0.331, 0.126, "Print", cream, 0.052, 0.004)
    # Behind the bar, integrated sink, raised rear lip, syrup rail and milk fridge.
    box(f, "Iron", silver, 2.685, 5.726, 0.512, 3.034, 0.604, 0.935, 0.016)
    box(f, "Iron", steel, 2.604, 5.417, 1.035, 2.861, 0.073, 0.196)
    box(f, "Iron", smoke, 1.54, 5.359, 0.758, 0.617, 0.051, 0.313, 0.022)
    path(
        f,
        "Iron",
        alu,
        [(1.581, 5.614, 0.968), (1.58, 5.613, 1.322), (1.431, 5.616, 1.39), (1.375, 5.4, 1.318)],
        0.017,
    )
    for i in range(4):
        x = 2.044 + i * 0.207
        turn(
            f,
            "Lacquer",
            [0x923D24, 0xAF6534, 0xBA8931, 0x533526][i],
            x,
            5.644,
            0.98,
            [(0.067, 0), (0.067, 0.267), (0.037, 0.317)],
            10,
        )
        rod(f, "Iron", alu, (x, 5.644, 1.287), (x, 5.644, 1.387), 0.016)
        box(f, "Object", dark, x, 5.594, 1.39, 0.036, 0.141, 0.022)
    for k in range(2):
        x = 3.216 + 0.587 * k
        box(f, "Iron", 0x414043, x, 5.596, 1.298, 0.539, 0.429, 0.624, 0.016)
        box(f, "Iron", alu, x, 5.377, 1.516, 0.416, 0.116, 0.083)
        box(f, "Lacquer", dark, x, 5.319, 1.541, 0.208, 0.015, 0.045)
        box(f, "Iron", grey, x, 5.365, 1.132, 0.51, 0.162, 0.029)
        for j in (-1, 1):
            rod(f, "Iron", steel, (x + j * 0.058, 5.322, 1.479), (x + j * 0.058, 5.322, 1.354), 0.013)
        turn(f, "Lacquer", 0x5D4432, x, 5.599, 1.608, [(0.074, 0), (0.119, 0.14), (0.119, 0.237)], 10)
        turn(f, "Iron", dark, x, 5.599, 1.841, [(0.124, 0), (0.124, 0.019)], 10)
    # Suspended displays with cable runs and brackets.
    for x, name in ((2.127, "menu"), (3.636, "promo2")):
        w = 1.851 if name == "menu" else 1.086
        box(f, "Iron", dark, x, 3.914, 2.326, w, 0.083, 0.619, 0.008, -0.121)
        sign(f, name, x, 3.869, 2.326, w - 0.024, 0.594, "Lit", -0.121)
        for j in (-1, 1):
            rod(f, "Iron", coal, (x + j * w * 0.32, 3.942, 2.54), (x + j * w * 0.32, 3.942, 2.759), 0.016)
    section("C3 • Pickup, stir sticks, red cups and checkout equipment")
    for j in range(3):
        x = 1.326 + 0.135 * j
        turn(f, "Object", cream, x, 3.901, 1.082, [(0.029, 0), (0.041, 0.181)], 10)
        for n in range(9):
            turn(f, "Object", cream, x, 3.901, 1.184 + n * 0.01, [(0.043, 0), (0.043, 0.004)], 10)
    for i in range(7):
        x = 1.279 + 0.095 * i
        cup(f, x, 4.113, 1.082, cherry if i % 3 else cream)
    box(f, "Oak", 0x956343, 1.908, 3.795, 1.141, 0.212, 0.184, 0.12, 0.008)
    for j in range(19):
        x = 1.843 + 0.013 * (j % 10)
        rod(
            f,
            "Oak",
            0xC89C6E,
            (x, 3.78 + j // 10 * 0.037, 1.196),
            (x + 0.022 * sin(3.3 * j), 3.772 + j // 10 * 0.061, 1.31 + 0.026 * cos(2.711 * j)),
            0.005,
            5,
        )
    # Till, card reader, cable duct, receipt roll and three tilted menu stands.
    box(f, "Iron", dark, 4.039, 3.935, 1.096, 0.384, 0.269, 0.028, 0.005)
    rod(f, "Iron", dark, (4.039, 3.931, 1.098), (4.039, 3.958, 1.354), 0.031)
    plaque(f, "display", 4.039, 3.889, 1.348, 0.323, 0.214, "Lit", dark, 0.073, 0.017)
    for x in (3.086, 3.376, 3.665):
        box(f, "Iron", steel, x, 3.629, 1.094, 0.222, 0.112, 0.021, 0.003)
        box(f, "Wall", cream, x, 3.649, 1.238, 0.215, 0.024, 0.295, 0.003, -0.133)
        sign(f, "promo" + str(int(x * 10) % 3), x, 3.633, 1.24, 0.205, 0.28, "Print", -0.133)
    box(f, "Object", dark, 4.149, 3.698, 1.121, 0.127, 0.181, 0.077, 0.009, -0.16)
    box(f, "Lacquer", 0x67817D, 4.149, 3.708, 1.154, 0.098, 0.119, 0.014, 0.003, -0.16)
    path(
        f,
        "Object",
        dark,
        [
            (4.163, 3.778, 1.115),
            (4.283, 3.812, 1.094),
            (4.25, 4.231, 1.092),
            (4.25, 4.299, 1.051),
            (4.25, 4.301, 0.777),
        ],
        0.007,
    )
    box(f, "Iron", graphite, 4.468, 4.092, 1.164, 0.287, 0.204, 0.164, 0.017)
    box(f, "Object", cream, 4.443, 4.049, 1.28, 0.09, 0.007, 0.083)
    # Recessed red display beside the machines. Tucked behind the work path.
    box(f, "Iron", dark, 4.892, 5.662, 1.163, 1.318, 0.603, 2.232, 0.009)
    box(f, "Lit", cherry, 4.892, 5.348, 1.483, 1.197, 0.023, 1.523)
    for j in range(4):
        z = 0.827 + j * 0.341
        box(f, "Iron", cherry, 4.895, 5.208, z, 1.228, 0.309, 0.028)
        box(f, "Glow", warm, 4.895, 5.073, z + 0.018, 1.147, 0.031, 0.018)
        for i in range(5):
            if i == j:
                continue
            cup(f, 4.434 + i * 0.206, 5.199, z + 0.014, cream if (i + j) % 3 else cherry)


shell()
counter()
stair()
reading_room()
views = {
    "east": ((3.096, -5.985, 1.666), (3.239, 1.078, 2.754), 63),
    "upper": ((1.131, 1.816, 5.376), (5.571, 3.118, 4.957), 71),
    "front": ((12.311, -6.143, 1.676), (4.227, 1.123, 3.616), 52),
    "detail": ((2.886, -3.517, 1.571), (3.329, 1.189, 1.487), 61),
    "order": ((5.241, 1.949, 1.667), (2.414, 3.074, 1.476), 53),
}
