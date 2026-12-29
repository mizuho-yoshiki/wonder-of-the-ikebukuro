"""Fujikyu West 1 has a second street, and a separate address at the point.
Use local frames on the three returns. No photograph is part of the model.
"""

from math import cos, pi, sin
from architecture import (
    H,
    alu,
    day,
    entry,
    frame,
    graphite,
    light,
    plaque,
    plinth,
    room,
    seal,
    shutter,
    steel,
    wall,
    window,
)
from model import O, box, instance, letters, pane, rng, rod, section, sign, turn

stone, slate, cream = 0xBAAB9E, 0x47423E, 0xF4F1E7
orange, scarlet, cherry = 0xF46910, 0xDF451D, 0x822F38


def casing(f, x, side):
    # An orange, an aluminium and a black demo handset. Each two rows high.
    box(f, "Wall", cream, x, 0.32, 0.524, 1.18, 0.64, 0.937, 0.012)
    pane(f, "Wall", orange, x, -0.005, 0.499, 1.126, 0.748)
    for row in (0, 1):
        y, z = 0.126 + row * 0.285, 1.004 + 0.244 * row
        if row:
            box(f, "Wall", 0xE4E1D8, x, y + 0.046, z - 0.128, 1.166, 0.304, 0.252)
        for j in range(4):
            u = x + (j - 1.5) * 0.271
            c = [0x222327, 0xE0E0DF, 0x616B78, 0xC5A87C][(j + side) % 4]
            box(f, "Iron", steel, u, y, z + 0.049, 0.041, 0.039, 0.106)
            box(f, "Wall", c, u, y - 0.016, z + 0.146, 0.087, 0.016, 0.162, 0.005, -0.23)
            box(f, "Lacquer", 0x172031, u, y - 0.026, z + 0.146, 0.079, 0.005, 0.153, 0, -0.23)
            pane(f, "Wall", 0xFBF5D7, u + 0.084, y - 0.034, z + 0.045, 0.067, 0.081, -0.29)
            rod(f, "Fine", graphite, (u + 0.013, y + 0.02, z + 0.025), (u + 0.013, y + 0.076, z), 0.003, 5)


def mobile():
    section("05  Annex · station south · service entrance and telephone showroom")
    wall(O, -0.042, 4.621, stone, -0.21, H, 0.07, 0.341)
    wall(O, -0.018, 4.608, 0xCFBDB0, 3.42, H, -0.079, 0.205)
    seal(O, 0, 4.61, 3.42, H, -0.08, 0x908170, 1.194, 3.11)
    wall(O, -0.016, 4.629, stone, 3.279, 7.34, -0.139, 0.095)
    seal(O, 0.002, 4.615, 3.301, 7.32, -0.14, 0x948476, 0.79, 0.81)
    wall(O, -0.008, 2.088, stone, -0.203, 3.301, -0.139, 0.317)
    wall(O, 3.256, 4.623, stone, -0.203, 3.301, -0.139, 0.317)
    wall(O, 2.034, 3.342, stone, 2.392, 3.302, -0.14, 0.311)
    for a, b in ((0, 2.075), (3.264, 4.617)):
        seal(O, a, b, 0.16, 3.3, -0.141, 0x978677, 0.76, 0.792)
        plinth(O, a, b, 0x6F655F, -0.157)
    wall(O, 2.058, 3.279, steel, 0, 2.393, 0.052, 0.10, "Iron")
    box(O, "Iron", 0xD1CBC5, 2.666, 0.007, 1.192, 1.012, 0.056, 2.268, 0.008)
    box(O, "Iron", slate, 3.05, -0.049, 1.024, 0.043, 0.118, 0.272, 0.009)
    box(O, "Iron", steel, 2.667, -0.047, 2.207, 0.147, 0.054, 0.149)
    wall(O, 2.057, 3.278, slate, -0.203, 0.035, -0.136, 0.28)
    stack = O.at(3.13, -0.111, pi / 2)
    box(stack, "Iron", slate, -0.59, 0.024, 6.441, 1.23, 0.268, 2.747, 0.027)
    for s in (-1, 1):
        g = stack.at(-0.59, 0.024 + 0.139 * s, 0 if s < 0 else pi)
        pane(g, "Wall", orange, 0, 0, 6.44, 1.192, 2.681)
        sign(g, "carrier", 0, -0.004, 6.439, 1.193, 0.563, "Lit")

    room(O, 4.616, 12.764, 8.796, 3.323, 0.066, 0.603, 0xDEDDDB, 0xDDDAD6, 0xACA49B, 0xF3F2EC)
    for x in [4.705, 12.663]:
        box(O, "Iron", steel, x, 0.132, 1.695, 0.178, 0.424, 3.464, 0.011)
    window(O, 4.794, 7.591, 2, 0.159, 0.092, 3.182, graphite)
    window(O, 9.722, 12.573, 2, 0.159, 0.092, 3.182, graphite)
    entry(O, 7.586, 9.728, 0.231, 3.179, graphite)
    box(O, "Twill", 0x61493F, 8.639, 0.932, 0.078, 2.17, 1.128, 0.017)
    plaque(O, "desk", 8.658, 0.086, 2.664, 2.106, 0.418, "Lit", graphite)
    plaque(O, "side", 8.659, 0.072, 3.155, 7.829, 0.261, "Print", steel)
    for x, k in ((5.452, "family"), (6.918, "try"), (11.921, "try")):
        plaque(O, k, x, 0.228, 1.282, 0.907, 1.304, "Print", 0x868080, 0.029)
        for u in (-0.371, 0.371):
            rod(O, "Iron", steel, (x + u, 0.249, 1.936), (x + u, 0.249, 3.32), 0.006, 6)

    # Tiered island wrapped around a single structural pier. The service
    # counter with numbered dividers is offset from the entry path.
    x, y = 8.771, 4.425
    turn(O, "Wall", cream, x, y, 0.067, [(0.392, 0), (0.392, 3.257)], 32)
    turn(
        O,
        "Wall",
        0xFBFBF2,
        x,
        y,
        0.067,
        [
            (1.132, 0),
            (1.157, 0.09),
            (1.157, 0.842),
            (1.146, 0.874),
            (0.785, 0.874),
            (0.785, 1.198),
            (0.557, 1.198),
            (0.557, 1.612),
        ],
        40,
    )
    for z, r, h in (
        (0.19, 1.161, 0.037),
        (0.846, 1.161, 0.021),
        (1.194, 0.789, 0.021),
        (3.131, 1.486, 0.152),
    ):
        turn(O, "Wall", orange, x, y, z, [(r, 0), (r, h)], 40)
    turn(O, "Glow", day, x, y, 3.124, [(1.476, 0), (1.476, 0.016)], 36)
    turn(O, "Wall", cream, x, y, 3.095, [(1.355, 0), (1.355, 0.112)], 36)
    for n in range(21):
        a = n * pi * 2 / 21
        f = O.at(x + sin(a) * 0.988, y - cos(a) * 0.988, a)
        box(f, "Iron", steel, 0, 0, 1.013, 0.056, 0.066, 0.153)
        box(f, "Wall", 0x16191E, 0, -0.021, 1.142, 0.094, 0.012, 0.175, 0.005, -0.25)
        box(f, "Lacquer", 0x3C4051, 0, -0.029, 1.142, 0.083, 0.005, 0.157, 0, -0.25)
        pane(f, "Wall", cream, 0.093, -0.029, 1.012, 0.068, 0.079, -0.25)
    for j, f in enumerate((O.at(4.761, 1.308, pi / 2), O.at(12.618, 6.546, -pi / 2))):
        for i in range(4):
            u = (i + 0.5) * 1.207
            instance("Telephone bench " + str(j), f.at(u, 0), lambda: casing(O.at(0, -0.586), 0, j))
        plaque(f, "gallery", 2.412, -0.067, 2.491, 4.77, 0.36, "Lit", cream)
        for i in range(6):
            plaque(
                f,
                "family" if i % 3 == j else "try",
                0.35 + i * 0.794,
                -0.067,
                1.89,
                0.432,
                0.595,
                "Print",
                cream,
            )
    wall(O, 4.981, 8.018, cream, 0.067, 2.953, 8.339, 0.296)
    plaque(O, "cases", 6.51, 8.265, 2.65, 2.84, 0.397, "Lit", cream)
    for j in range(5):
        box(O, "Wall", cream, 6.52, 8.284, 0.774 + 0.341 * j, 2.933, 0.246, 0.045)
        for i in range(11):
            u = 5.195 + 0.261 * i
            if rng.random() < 0.12:
                continue
            box(O, "Wall", 0xEEE8D9, u, 8.261, 0.932 + 0.341 * j, 0.19, 0.076, 0.263)
            pane(
                O,
                "Wall",
                rng.choice([graphite, steel, 0xDF8997, 0x99814A, orange]),
                u,
                8.22,
                0.947 + 0.341 * j,
                0.122,
                0.203,
            )
    wall(O, 8.745, 12.412, scarlet, 0.064, 2.709, 8.618, 0.086)
    letters(O, "au", 10.568, 8.518, 2.045, 0.82, 0.426, cream, 0.077)
    box(O, "Wall", cream, 10.579, 7.258, 0.476, 3.486, 0.763, 0.82, 0.031)
    for j in range(4):
        x = 9.242 + 0.875 * j
        box(O, "Wall", 0xF9F6ED, x, 7.23, 1.186, 0.077, 0.815, 0.651, 0.033)
        if j < 3:
            turn(
                O,
                "Wall",
                cream,
                x + 0.44,
                6.441,
                0.068,
                [(0.191, 0), (0.181, 0.364), (0.254, 0.42), (0.254, 0.506)],
                16,
            )
            box(O, "Lacquer", graphite, x + 0.442, 7.31, 1.155, 0.438, 0.065, 0.295, 0.012)
    for x in (5.884, 8.655, 11.454):
        for y in (1.212, 3.164, 5.542, 7.513):
            if x == 8.655 and y in (3.164, 5.542):
                continue
            light(O, x, y, 3.309, 43, day)
            box(O, "Glow", day, x + 0.242, y, 3.311, 0.281, 0.84, 0.018)
    for i in range(14):
        box(O, "Wall", 0x9D9B98, 4.715 + i * 0.61, 4.375, 3.321, 0.017, 8.694, 0.008)
    for i in range(12):
        box(O, "Wall", 0x9D9B98, 8.689, 0.501 + i * 0.671, 3.32, 8.029, 0.017, 0.008)


def west():
    section("06  C9 · inset stainless steel relief and two-storey stair light")
    f, w = frame(1)
    a, b = 1.452, 4.093
    for l, r in ((0, a), (b, w)):
        wall(f, l, r, stone, -0.21, 7.35, -0.068, 0.284)
        seal(f, l, r, 0.074, 7.318, -0.069, 0x81756A, 0.979, 0.809)
        plinth(f, l, r, 0x6C635D, -0.083)
    room(f, a, b, 3.768, 2.948, 0.025, 0.365, 0x918A81, 0xAB9E93, 0x625F56)
    entry(f, a + 0.103, b - 0.103, 0.642, 2.846, steel, False)
    box(f, "Twill", 0x334D69, 2.747, 1.32, 0.039, 1.711, 1.233, 0.022)
    sign(f, "annex", 2.764, 0.61, 1.54, 0.879, 0.177)
    wall(f, a, b, 0x46535A, 2.871, 6.478, 0.116, 0.191)
    for j in range(4):
        x = a + j * (b - a) / 3
        box(f, "Iron", alu, x, -0.046, 4.657, 0.049, 0.144, 3.62)
        if j != 3:
            pane(f, "Glass", 0x99BDC1, x + (b - a) / 6, 0.036, 4.68, (b - a) / 3, 3.446)
    for z in (2.927, 3.553, 5.971, 6.443):
        box(f, "Iron", alu, (a + b) / 2, -0.03, z, b - a, 0.166, 0.074)
    wall(f, a, b, stone, 6.463, 7.361, -0.066, 0.225)
    plaque(f, "annex", (a + b) / 2, -0.147, 2.927, b - a, 0.289, "Print", steel, 0.126)
    plaque(f, "annex_list", 5.016, -0.102, 1.75, 1.008, 1.38, "Print", alu)
    plaque(f, "carrier", 6.079, -0.128, 1.483, 0.567, 0.201, "Print", alu)
    wall(f, 7.381, 8.347, 0x70675E, 0.409, 1.287, -0.080, 0.085, "Iron")
    box(f, "Iron", 0x3E3933, 7.87, -0.102, 0.84, 0.557, 0.042, 0.524)
    for x in [7.732, 7.986]:
        rod(f, "Iron", 0x937D46, (x, -0.124, 0.879), (x, -0.214, 0.844), 0.078, 10)
    for x in (2.016, 3.477):
        light(f, x, 0.264, 2.941, 18, day)
    wall(f, 0, w, 0xB4A798, 7.316, H, -0.041, 0.344)
    seal(f, 0, w, 7.379, H, -0.042, 0x938578, 1.711, 3.084)
    wall(f, 6.071, 7.277, 0x59626A, 7.366, H - 0.049, -0.076, 0.093)
    for i in range(7):
        box(f, "Iron", steel, 6.667, -0.106, 7.391 + 3.067 * i, 1.244, 0.139, 0.089)
        pane(f, "Glass", 0x657E87, 6.673, -0.096, 8.956 + 3.067 * i, 1.129, 3.011)
    f, w = frame(2)
    wall(f, -0.024, w + 0.062, stone, -0.206, H, -0.066, 0.32)
    seal(f, 0, w, 0.162, H, -0.068, 0x86766B, 0.96, 0.829)
    plinth(f, 0, w, 0x716860, -0.089)


def north(rounded):
    section("07  North · garage behind left pier · lower blind and orange return")
    f, w = frame(3)
    # Wide wing on left in the northbound view. 8 + 3 paired windows.
    mid = 22.106
    for l, r in ((0, 0.854), (mid - 0.519, mid + 0.519)):
        wall(f, l, r, cherry, -0.21, H, -0.147, 0.399)
        for j in range(16):
            box(f, "Iron", slate, (l + r) / 2, -0.199, 4.493 + j * 1.514, 0.198, 0.298, 0.179, 0.004)
    cap = 30.586
    for n, (l, r, cnt) in enumerate(((0.844, mid - 0.51, 8), (mid + 0.515, cap, 3))):
        wall(f, l, r, 0xC5BFB6, 3.359, H)
        pitch = (r - l) / cnt
        rise = (H - 7.221) / 7
        for j in range(7):
            z = 7.221 + (j + 0.5) * rise
            for i in range(cnt):
                x = l + pitch * (i + 0.5)
                instance(
                    "North bead " + str(n), f.at(x, 0, 0, z), lambda: rounded(pitch - 0.267, rise * 0.624)
                )
                for s in (-1, 1):
                    pane(
                        f,
                        "Upper_Wall",
                        rng.choice([0x566574, 0x777977, 0x464F5A]),
                        x + pitch * 0.225 * s,
                        -0.005,
                        z,
                        pitch * 0.42,
                        1.655,
                    )
            box(f, "Iron", 0x8F8E88, (l + r) / 2, -0.039, z - rise / 2, r - l, 0.166, 0.083)
        wall(f, l, r, 0xAFAFA8, 3.35, 4.184, -0.109, 0.141, "Iron")
        wall(f, l, r, 0x98978F, 4.133, 6.797, -0.044, 0.114)
        for i in range(1, round((r - l) / 0.168)):
            pane(f, "Wall", 0xB4B6B2, l + 0.167 * i, -0.053, 5.498, 0.127, 2.611)
        for i in range(cnt * 2 + 1):
            box(f, "Iron", alu, l + pitch * i / 2, -0.109, 5.456, 0.043, 0.112, 2.626)
        wall(f, l, r, 0x91928E, 6.771, 7.21, -0.141, 0.198, "Iron")
    a, b = 0.846, 5.977
    room(f, a, b, 8.72, 3.239, 0.031, 0, 0x70706C, 0x928F89, 0x454542, 0x7F7B72)
    shutter(f.at(0, 8.36), a + 0.114, b - 0.105, 0.012, 3.145, 0x494949)
    for x in (a + 0.419, b - 0.407):
        box(f, "Wall", 0xEFE9CE, x, 4.351, 0.032, 0.084, 8.677, 0.002)
        for y in (0.41, 3.454):
            turn(f, "Wall", 0xD64827, x, y, 0.031, [(0.126, 0), (0.112, 0.047), (0.016, 0.59)], 12)
            turn(f, "Wall", cream, x, y, 0.031, [(0.081, 0.232), (0.068, 0.296)], 12)
        for y in (1.488, 4.982):
            light(f, x, y, 3.232, 32, day)
    wall(f, a, b, 0x827D72, 3.179, 3.361, -0.041, 0.244, "Iron")
    plaque(f, "parking", (a + b) / 2, -0.063, 3.492, 1.018, 0.178)
    for i, (l, r) in enumerate(((b, mid - 0.519), (mid + 0.519, cap))):
        plinth(f, l, r, 0x837B71, -0.026, 0.193)
        wall(f, l, r, 0x959993, 0, 3.411, 0.489, 0.099)
        wall(f, l, r, 0x9D9B97, 3.297, 3.411, 0.039, 0.681)
        wall(f, l, r, 0x807E7B, 0.003, 0.211, 0.047, 0.636)
        count = 8 if not i else 4
        window(f, l, r, count, 0.105, 0.19, 3.319, steel)
        for j in range(count):
            x = l + (j + 0.5) * (r - l) / count
            pane(f, "Wall", 0xB7BFB8, x, 0.119, 1.454, (r - l) / count - 0.045, 2.628)
            box(f, "Iron", alu, x, 0.055, 2.776, (r - l) / count - 0.022, 0.087, 0.051)
        if i:
            plaque(f, "glass", (l + r) / 2 - 0.7, 0.067, 1.327, r - l - 1.497, 2.264, "Print", steel)
            plaque(f, "annex_list", r - 0.689, 0.061, 1.454, 1.173, 2.183, "Print", graphite)
    wall(f, cap, w + 0.024, stone, -0.204, H, -0.079, 0.337)
    seal(f, cap, w, 0, H, -0.081, 0x83796C, 0.946, 1.016)
    plinth(f, cap, w, slate, -0.091)
    wall(f, w - 1.571, w - 0.911, 0x535D60, 7.218, H, -0.127, 0.122)
    for j in range(7):
        box(f, "Iron", alu, w - 1.238, -0.143, 7.335 + j * 3.084, 0.664, 0.157, 0.053)
    wall(f, 31.127, 32.647, 0xAFABA3, 0.041, 2.478, -0.098, 0.111, "Iron")
    box(f, "Iron", graphite, 31.328, -0.169, 1.1, 0.069, 0.142, 0.132)
    blade = f.at(cap + 0.356, -0.508, pi / 2)
    box(blade, "Iron", slate, 0, 0, 11.247, 0.994, 0.247, 5.296, 0.016)
    box(blade, "Iron", orange, 0, 0, 6.238, 0.956, 0.238, 3.24, 0.016)
    for s in (-1, 1):
        g = blade.at(0, 0.127 * s, 0 if s < 0 else pi)
        sign(g, "icbc", 0, 0, 11.248, 0.962, 5.22)
        sign(g, "carrier", 0, 0, 6.252, 0.923, 0.522, "Lit")


def returns(rounded):
    mobile()
    west()
    north(rounded)
