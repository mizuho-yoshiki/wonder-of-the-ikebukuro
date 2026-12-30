"""Street views through the two recessed lights of Kojitsu Sanso.

The low demonstration table, the shoebox stock and checkout face different
ways. x across the glass, y into the store, z relative to the survey plinth.
"""

from math import sin, cos, pi
from model import O, section, add, box, bar, rod, turn, pane, sign, ellipse, instance, path
from service_tools import receipt, pinpad

DARK = 0x2F3032
STEEL = 0x8D8984
CANVAS = 0xE5D8B7
FLOOR = 0.045


def sale():
    # A short run of removable banners below the light well. Mount them
    # to the side of the centre sign so that it still reads from the door.
    for i, (x, d, a, w, z) in enumerate(
        (
            (2.876, 5.805, 0.045, 1.712, 2.483),
            (2.386, 7.715, 0.123, 1.726, 2.464),
            (3.54, 9.344, 0.163, 1.3, 2.411),
            (7.8, 8.86, -0.138, 1.23, 2.552),
        )
    ):
        g = O.at(x, d, a, z)
        h = w * 0.217
        for side in (-1, 1):
            u = w * 0.41 * side
            rod(g, "Iron", STEEL, (u, 0, h / 2), (u, 0, 3.47 - z), 0.005, 5)
            box(g, "Iron", 0xD9D5CB, u, 0, 3.458 - z, 0.046, 0.041, 0.033)
            box(g, "Iron", CANVAS, 0, 0, h / 2 * side, w + 0.016, 0.016, 0.014)
        box(g, "Twill", 0xCB3436, 0, 0, 0, w, 0.007, h)
        sign(g, "sales", 0, -0.006, 0, w * 0.994, h * 0.98)
    # The vinyl lettering is on the inner face of the glazing, above the
    # boot table. Keep the shirt and the sightline through the automatic doors clear.
    for x in (1.661, 3.531):
        sign(O, "decal", x, 4.464, 1.816, 0.756, 0.205)


def cashier(g):
    h = 1.0805
    # Clerk against the wall. Left: reader, centre: drawer and swivel
    # monitor, neighbour: receipt printer. Leave room to bag the purchase.
    pinpad(g, -1.792, -1.015, h, -0.094)
    receipt(g, -0.848, -0.75, h, pi - 0.037, pending=True)
    box(g, "Iron", DARK, -1.273, -0.803, h + 0.041, 0.42, 0.347, 0.082, 0.01)
    box(g, "Twill", 0x585C61, -1.273, -0.626, h + 0.042, 0.375, 0.011, 0.041)
    box(g, "Iron", DARK, -1.271, -0.812, h + 0.188, 0.061, 0.082, 0.241)
    q = g.at(-1.273, -0.795, pi - 0.117, h + 0.368)
    box(q, "Iron", DARK, 0, 0, 0, 0.426, 0.041, 0.263, 0.008, -0.179)
    box(q, "Lacquer", 0x436377, 0, -0.023, 0.004, 0.391, 0.009, 0.227, 0, -0.179)
    for k in range(3):
        box(g, "Iron", 0x515558, -1.269, -0.843, 1.403 + 0.021 * k, 0.174, 0.009, 0.007)
    # Customer-facing total display on a separate arm.
    box(g, "Iron", DARK, -1.269, -0.963, 1.345, 0.054, 0.204, 0.047)
    box(g, "Iron", DARK, -1.269, -1.026, 1.385, 0.216, 0.037, 0.088, 0.007)
    sign(g, "ready", -1.269, -1.048, 1.385, 0.196, 0.073)
    for x in (-1.738, -0.896):
        end = x + 0.124 if x < -1.3 else x - 0.116
        path(
            g,
            "Twill",
            DARK,
            [
                (x, -0.944 if x < -1.3 else -0.771, h + 0.028),
                (x, -0.866, h + 0.008),
                (end, -0.824, h + 0.007),
                (end, -0.683, h + 0.01),
                (end, -0.682, h - 0.005),
            ],
            0.004,
        )
        turn(g, "Iron", STEEL, end, -0.682, h - 0.001, [(0.025, 0), (0.025, 0.004)], 8)


def plinth(boot, bootcol):
    section("W06a · window stock and boot try-on table")
    t = O.at(3.086, 5.414, 0, FLOOR)
    oak = 0xD8B476
    for u in (-0.938, 0.938):
        for d in (-0.355, 0.355):
            box(t, "Iron", DARK, u, d, 0.026, 0.071, 0.071, 0.052)
            box(t, "Oak", oak, u, d, 0.352, 0.066, 0.067, 0.626, 0.004)
    box(t, "Oak", 0xB18B5D, 0, 0, 0.079, 1.943, 0.765, 0.049)
    box(t, "Oak", oak, 0, 0, 0.678, 2.037, 0.884, 0.053, 0.006)
    # Shelved narrow end out. A two-piece lid and a size sticker make the
    # green, kraft and ochre stacks distinct from loose display pairs.
    for i, count in enumerate([3, 3, 2, 3, 2, 3, 3]):
        for j in range(count):
            x = 0.25 * (i - 3) + (0.011 if i == 3 and j == 2 else 0)
            y = -0.142 - (0.02 if i in [4, 6] and j == 1 else 0)
            c = (0x166F62, 0x987448, 0x387661, 0xCBA567, 0x896139)[(i // 2 + (j == 2)) % 5]
            l = t.at(x, y, 0.026 if j + 1 == count and i in [2, 4] else 0, 0.1035 + 0.174 * j)
            box(l, "Twill", c, 0, 0, 0.079, 0.228, 0.416, 0.158, 0.002)
            box(l, "Twill", c, 0, 0, 0.155, 0.237, 0.427, 0.038)
            box(l, "Twill", 0x483827, 0, -0.209, 0.134, 0.216, 0.003, 0.004)
            sign(l, "bootid", 0.012, -0.211, 0.075, 0.149, 0.067)
            pane(l, "Wall", 0xE5C956, -0.086, -0.21, 0.077, 0.019, 0.051)
    # Back step sits on two mitred cheeks rather than on the footwear.
    for x in (-0.729, 0.737):
        box(t, "Oak", oak, x, 0.215, 0.803, 0.029, 0.308, 0.2)
    box(t, "Oak", 0xC99757, 0, 0.215, 0.92, 1.936, 0.391, 0.036, 0.004)
    rows = [
        (
            (-0.849, 0.07, 0.948, 0),
            (-0.666, 0.06, 0.926, 0),
            (-0.354, -0.18, 1.03, 2),
            (-0.153, -0.18, 1.015, 2),
            (0.179, -0.09, 0.882, 1),
            (0.377, -0.075, 0.89, 1),
            (0.748, -0.542, 0.93, 0),
        ),
        (
            (-0.79, 0.283, 0.92, 2),
            (-0.494, -0.13, 1.022, 1),
            (-0.291, -0.09, 1.0, 1),
            (0.095, 0.132, 0.88, 0),
            (0.283, 0.142, 0.88, 0),
            (0.676, -0.254, 0.955, 2),
        ),
    ]
    for level, row in enumerate(rows):
        y, z = (0.202, 0.938) if level else (-0.215, 0.7045)
        for k, (x, a, s, i) in enumerate(row):
            c = bootcol[i]
            instance("Trek %x" % c, t.at(x, y + 0.017 * sin(8 * k), a, z), lambda: boot(c), s)
            if k in ((0, 2, 4, 6) if not level else (0, 1, 3, 5)):
                u = x + (0.083 if abs(x) < 0.68 else 0)
                d = 0.013 if level else -0.445
                box(t, "Twill", 0xF9F0D5, u, d, z - 0.022, 0.149, 0.012, 0.056)
                sign(t, "bootprice", u, d - 0.007, z - 0.022, 0.142, 0.053)


def outfitted(boot):
    section("W06b · shell, drawcords, staff and brimmed hat")
    # A chalk-white shop dummy wears a waterproof shell. The staggered
    # stance loads the right boot. A mounting pin meets its heel.
    b = O.at(8.062, 5.249, -0.167, FLOOR)
    box(b, "Iron", DARK, 0, 0, 0.051, 0.734, 0.627, 0.102, 0.012)
    box(b, "Oak", 0xCFAB7A, 0, 0, 0.115, 0.768, 0.664, 0.032, 0.004)
    g = b.at(0, 0, 0, 0.131)
    skin = 0xDAD4C3
    blue = 0x14649A
    trim = 0x143F63
    moss = 0x939065
    for side in (-1, 1):
        x = side * 0.137
        y = side * 0.073
        instance("Trek ba6e38", g.at(x, y, 0.109 * side), lambda: boot(0xBA6E38), 0.944)
        a = (x, y + 0.052, 0.186)
        knee = (x * 1.068, y * 0.75 - 0.017, 0.519)
        thigh = (x * 0.58, 0.048, 0.912)
        rod(g, "Twill", moss, a, knee, 0.072, 9, 0.081)
        rod(g, "Twill", moss, knee, thigh, 0.081, 9, 0.104)
        ellipse(g, "Twill", moss, *knee, 0.083, 0.083, 0.11, 8)
        turn(g, "Twill", 0x606747, x, y + 0.052, 0.171, [(0.075, 0), (0.078, 0.019), (0.073, 0.047)], 8)
        box(g, "Twill", 0x777A50, x * 0.78, -0.053, 0.722, 0.127, 0.021, 0.147, 0.009)
        box(g, "Twill", 0x88875F, x * 0.78, -0.068, 0.762, 0.137, 0.014, 0.041)
    # Cross sections follow the waist, shoulder slope and standing collar.
    profiles = [
        (0.179, 0.136, 0.846),
        (0.191, 0.149, 0.879),
        (0.168, 0.127, 1.051),
        (0.202, 0.147, 1.243),
        (0.231, 0.127, 1.342),
        (0.19, 0.111, 1.399),
        (0.104, 0.091, 1.438),
        (0.101, 0.091, 1.485),
    ]
    v = [
        g(rx * sin(i * pi / 6), 0.023 - ry * cos(i * pi / 6), h) for rx, ry, h in profiles for i in range(12)
    ]
    add(
        "Twill",
        blue,
        v,
        [
            (12 * j + i, 12 * j + (i + 1) % 12, 12 * (j + 1) + (i + 1) % 12, 12 * (j + 1) + i)
            for j in range(7)
            for i in range(12)
        ]
        + [tuple(range(11, -1, -1)), tuple(range(84, 96))],
        smooth=True,
    )
    path(g, "Twill", 0xC2DDE3, [(0, 0.02 - d, z) for _, d, z in profiles], 0.005)
    ellipse(g, "Twill", trim, 0, 0.129, 1.38, 0.159, 0.104, 0.105)
    box(g, "Twill", 0xF8F3CE, 0.083, -0.109, 1.276, 0.063, 0.021, 0.023)
    for side in (-1, 1):
        shoulder = (0.189 * side, 0.03, 1.328)
        elbow = (side * 0.274, -0.017 if side < 0 else 0.065, 1.103)
        hand = (side * 0.283, -0.187 if side < 0 else -0.025, 1.047 if side < 0 else 0.882)
        ellipse(g, "Twill", blue, *shoulder, 0.086, 0.096, 0.096, 8)
        rod(g, "Twill", blue, shoulder, elbow, 0.087, 9, 0.066)
        ellipse(g, "Twill", blue, *elbow, 0.066, 0.071, 0.069, 8)
        rod(g, "Twill", blue, elbow, hand, 0.068, 9, 0.049)
        ellipse(g, "Twill", trim, *hand, 0.049, 0.052, 0.058, 8)
        ellipse(g, "Twill", skin, hand[0], hand[1] - 0.029, hand[2] - 0.048, 0.035, 0.051, 0.057, 8)
        path(
            g,
            "Twill",
            trim,
            [(side * 0.088, -0.093, 0.911), (side * 0.129, -0.055, 1.025), (side * 0.117, -0.089, 1.171)],
            0.007,
        )
    turn(g, "Twill", skin, 0, 0.029, 1.4, [(0.061, 0), (0.054, 0.089), (0.082, 0.157)], 9)
    ellipse(g, "Twill", skin, 0, 0.012, 1.599, 0.088, 0.103, 0.135, 12)
    turn(
        g,
        "Twill",
        CANVAS,
        0,
        0.012,
        1.648,
        [(0.168, 0), (0.172, 0.009), (0.108, 0.022), (0.101, 0.091), (0.074, 0.114)],
        14,
    )
    turn(g, "Twill", 0x6B624C, 0, 0.012, 1.681, [(0.112, 0), (0.105, 0.032)], 14)
    rod(g, "Iron", DARK, (-0.347, -0.224, 0), (-0.283, -0.221, 1.108), 0.009)
    rod(g, "Twill", 0xCE7140, (-0.339, -0.224, 0.14), (-0.317, -0.221, 0.51), 0.011)
    turn(g, "Twill", DARK, -0.283, -0.221, 0.952, [(0.019, 0), (0.023, 0.107), (0.027, 0.163)], 8)
    turn(g, "Twill", DARK, -0.343, -0.224, 0.032, [(0.034, 0), (0.015, 0.013)], 8)
    path(g, "Twill", CANVAS, [(0.134, -0.073, 1.276), (0.164, -0.158, 1.212), (0.164, -0.159, 1.172)], 0.002)
    box(g, "Twill", 0xEFE4D3, 0.164, -0.161, 1.119, 0.069, 0.005, 0.109)
    pane(g, "Twill", 0xB14B3E, 0.164, -0.166, 1.138, 0.057, 0.029)
