"""Tables, stepped green-tile displays and the open bakery counter.
The side return and the equipment behind the cabinet are inferred.
"""

from math import cos, pi, sin
from architecture import wall, light, plaque, warm, steel
from service_tools import receipt, pinpad, tong_trough, handled_trays
from model import O, path, box, ellipse, grid, instance, pane, rng, rod, section, sign, source, turn, ring


teak = 0x4C2B1B
oak, toast, black, milk, brass = 0x71422B, 0xA36B43, 0x282322, 0xE1DACE, 0xB99659


def chair():
    # Bent plywood seat wrapped around a dark steel frame. Facing -Y.
    box(O, "Oak", oak, 0, 0, 0.476, 0.424, 0.425, 0.047, 0.017)
    for s in (-1, 1):
        for j in (-1, 1):
            rod(O, "Iron", black, (s * 0.214, j * 0.226, 0.017), (s * 0.176, j * 0.176, 0.451), 0.017, 6)
        rod(O, "Iron", black, (s * 0.178, 0.192, 0.449), (s * 0.18, 0.247, 0.796), 0.019, 6)
    box(O, "Oak", 0x513122, 0, 0.236, 0.762, 0.432, 0.041, 0.144, 0.018, -0.08)
    box(O, "Iron", black, 0, 0.207, 0.646, 0.399, 0.027, 0.034)


def square():
    box(O, "Oak", oak, 0, 0, 0.748, 0.72, 0.657, 0.059, 0.014)
    box(O, "Iron", black, 0, 0, 0.017, 0.397, 0.463, 0.033, 0.012)
    box(O, "Iron", black, 0, 0, 0.381, 0.078, 0.078, 0.708, 0.008)


def posy(f):
    turn(f, "Lacquer", 0x595343, 0, 0, 0.7775, [(0.048, 0), (0.073, 0.104), (0.049, 0.12)], 10)
    for i in range(8):
        a = i * pi / 4
        x, y = cos(a) * 0.088, sin(a) * 0.088
        z = 0.972 + 0.179 * sin(i * 5.73) ** 2
        rod(f, "Fine", 0x406327, (0, 0, 0.887), (x, y, z), 0.003, 4)
        for j in (0, 1):
            t = 0.7 if j else 0.35
            ellipse(f, "Leaf", 0x697941, x * t, y * t, 0.901 + t * (z - 0.901), 0.034, 0.014, 0.013, 6)
        ellipse(f, "Object", 0xE6C38C if i % 2 else milk, x, y, z, 0.023, 0.023, 0.024, 6)


def chair_at(x, y, a):
    instance("Saddle seat", O.at(x, y, a, 0.041), chair)


def furnishings():
    section("04  Bakery · tables parallel to the street, open to the court")
    # The three terrace groups have independent footprints in the navigation layer.
    for i, x in enumerate((1.42, 4.106, 6.781)):
        f = O.at(x, 2.718)
        turn(f, "Iron", black, 0, 0, 0, [(0.213, -0.131), (0.202, 0.024), (0.045, 0.067), (0.045, 0.707)], 12)
        turn(f, "Oak", 0x574137, 0, 0, 0.703, [(0.342, 0), (0.342, 0.043), (0.333, 0.054)], 22)
        for s in (-1, 1):
            instance(
                "Saddle seat",
                O.at(x + s * 0.689, 2.736 + s * 0.101, -s * pi * 0.5 + 0.112 * (i - 1), -0.008),
                chair,
            )
    box(O, "Cotton", 0x272526, 4.081, 5.455, 0.302, 9.916, 0.69, 0.528, 0.032)
    box(O, "Cotton", black, 4.081, 5.128, 0.775, 9.863, 0.144, 0.722, 0.038, 0.087)
    for j in range(6):
        x = -0.341 + j * 1.599
        instance("Two top", O.at(x, 6.315, 0, 0.044), square)
        chair_at(x + 0.046 * sin(j), 6.983, 0.14 * sin(j * 1.6))
        if j in (1, 4):
            instance("Table flowers", O.at(x - 0.14, 6.255, 0.613 * j, 0.044), lambda: posy(O))
    for j in range(3):
        y = 7.194 + j * 1.388
        instance("Two top", O.at(-1.91, y, pi / 2, 0.044), square)
        for x in (-2.541, -1.27):
            chair_at(x, y, pi * 0.5 if x < -2 else -pi * 0.5)
    # Corner entrance from the central commercial passage.
    wall(O, 10.331, 10.973, 0x143865, 0.037, 5.81, 8.705, 0.626)
    sign(O, "spine", 10.652, 8.694, 2.548, 0.587, 4.834, "Lit")
    for x in (1.172, 4.433, 7.909):
        rod(O, "Iron", black, (x, 6.327, 2.855), (x, 6.327, 6.168), 0.012, 8)
        ring(O, "Iron", black, x, 6.327, 2.535, 0.277, 0.018, 16)
        ellipse(O, "Glow", warm, x, 6.327, 2.511, 0.238, 0.238, 0.191, 12)
        turn(
            O,
            "Iron",
            0x362D21,
            x,
            6.327,
            2.557,
            [(0.286, 0), (0.273, 0.066), (0.078, 0.217), (0.063, 0.374)],
            20,
        )
        source(O, x, 6.327, 2.267, (x, 6.333, 0.751), 41, 0.52, (1, 0.785, 0.556))
    for x in (-1.756, 2.012, 5.657, 8.632):
        for dx in (-0.276, 0.276):
            for dy in (-0.276, 0.276):
                rod(O, "Iron", black, (x + dx, 8.439 + dy, 3.473), (x + dx, 8.439 + dy, 4.215), 0.011, 6)
                rod(O, "Iron", black, (x + dx, 8.439 + dy, 4.215), (x, 8.439, 4.541), 0.012, 6)
            for z in (3.49, 4.215):
                rod(O, "Iron", black, (x + dx, 8.163, z), (x + dx, 8.715, z), 0.011, 6)
                rod(O, "Iron", black, (x - 0.276, 8.439 + dx, z), (x + 0.276, 8.439 + dx, z), 0.011, 6)
        rod(O, "Iron", black, (x, 8.439, 3.867), (x, 8.439, 6.154), 0.009)
        ellipse(O, "Glow", warm, x, 8.439, 3.762, 0.117, 0.117, 0.162, 10)


def laminated(f, i, j):
    # A bent laminated roll. The darker folds share the same elliptical
    # skin so that highlights turn around, rather than along, the pastry.
    def point(u, v):
        a = (u - 0.5) * 2.872
        w = sin(pi * u) ** 0.69
        shoulder = 0.009 + 0.034 * w
        radius = shoulder * (0.927 + 0.073 * cos((u + 0.011 * cos(2 * pi * v)) * 11 * pi))
        h = 0.039 + radius * sin(2 * pi * v) * 0.911
        return f(
            (0.061 + radius * cos(2 * pi * v)) * sin(a),
            (0.061 + radius * cos(2 * pi * v)) * cos(a) - 0.038,
            max(0, h - 0.006 - 0.007 * abs(u - 0.5)),
        )

    for k in range(11):
        tone = (0xBA6321, 0xD98532, 0xC97422, 0xA94917)[(k + i + 2 * j) % 4]
        grid("Object", tone, 2, 7, lambda u, v: point((k + u) / 11, 1 - v), smooth=True)
    for k in range(4):
        a = 0.22 + 0.157 * k
        u, v, w = point(a, 0.226 + 0.055 * sin(i + k * 2))
        box(O, "Fine", 0xEEE2BD, u, v, w, 0.006, 0.005, 0.005)
    for r in (0, 1):
        q = point(r, 0)
        rod(O, "Object", 0xAC511E, q, point(r, 0.5), 0.007, 6)


def baked_cookie(f, i, j):
    layers = 2 if (i * 3 + j) % 4 == 2 else 1
    for m in range(layers):
        g = f.at(0.004 * m, 0.005 * m, 0.361 * m, 0.023 * m)
        turn(
            g,
            "Object",
            0xB96D36 if (i + j) % 3 else 0x9E5831,
            0,
            0,
            0,
            [(0.047, 0), (0.058, 0.006), (0.053, 0.019), (0.037, 0.024)],
            10,
        )
        for l in range(5):
            a = 2.4 * l + 0.4 * i
            r = 0.017 + 0.006 * l
            box(g, "Fine", 0x532718, r * cos(a), r * sin(a), 0.022, 0.015, 0.011, 0.008)


def deli(f, j):
    # A pale paper sleeve surrounds the back part of the layered sandwich.
    for k, (h, c) in enumerate(
        ((0.011, 0xE4B473), (0.027, 0x596329), (0.035, 0xBE5232), (0.047, 0xF1DB7C), (0.066, 0xE1A55C))
    ):
        box(f, "Object", c, 0.003 * (k % 2), 0, h, 0.143 - 0.003 * k, 0.091, 0.022 if k in (0, 4) else 0.011)
    for k in (-1, 0, 1):
        box(f, "Fine", 0x985329, k * 0.036, 0, 0.077, 0.006, 0.078, 0.003)
    box(f, "Wall", 0xEADBBD, 0, 0.043, 0.038, 0.151, 0.011, 0.076)
    box(f, "Wall", 0xECE1BA, 0, 0.026, 0.079, 0.151, 0.041, 0.005)


def tartlet(f, i, j):
    turn(f, "Object", 0xEBAD57, 0, 0, 0, [(0.045, 0), (0.063, 0.036), (0.058, 0.043)], 10)
    turn(f, "Object", 0xF5E2AE, 0, 0, 0.041, [(0.054, 0), (0.039, 0.007)], 10)
    for k in range(5):
        a = k * 1.256 + 0.6
        turn(
            f,
            "Object",
            0xBF3025 if (i + j) % 3 != 2 else 0x723349,
            0.031 * sin(a),
            0.031 * cos(a),
            0.047,
            [(0.013, 0), (0.019, 0.014), (0.007, 0.034)],
            6,
        )


def tray(t):
    box(O, "Oak", toast, 0, 0, 0, 0.937, 0.588, 0.036, 0.011)
    box(O, "Wall", 0xE7D6BA, 0, 0, 0.019, 0.891, 0.544, 0.004)
    for side in (-1, 1):
        box(O, "Iron", brass, 0.46 * side, 0, 0.021, 0.017, 0.559, 0.024)
    for j in range(2):
        cnt = [4, 6, 3, 4, 5][t]
        for i in range(cnt):
            if (i + 3 * j + t * 2) % 11 == 0:
                continue
            f = O.at(
                (i - (cnt - 1) * 0.5) * (0.809 / cnt), j * 0.213 - 0.081, rng.uniform(-0.187, 0.187), 0.021
            )
            if t == 0:
                laminated(f, i, j)
            elif t == 1:
                baked_cookie(f, i, j)
            elif t == 2:
                ellipse(f, "Object", 0xAF6230, 0, 0, 0.058, 0.119, 0.069, 0.063, 10)
                for k in (-1, 0, 1):
                    rod(
                        f,
                        "Fine",
                        0xE1B67C,
                        (k * 0.048 - 0.012, -0.027, 0.114 - 0.009 * abs(k)),
                        (k * 0.048 + 0.012, 0.025, 0.114 - 0.009 * abs(k)),
                        0.009,
                        5,
                    )
            elif t == 3:
                deli(f, j)
            else:
                tartlet(f, i, j)
    box(O, "Iron", black, 0.229, -0.239, 0.08, 0.177, 0.012, 0.122, 0.004, -0.25)
    sign(O, "tag" + str(t), 0.229, -0.247, 0.081, 0.167, 0.113, "Tag", -0.25)


def coffee_station(f):
    # Commercial two-group espresso machine, grinder, cup stacks & knock box.
    # Behind the green tile return the staff aisle is continuous at 1.55 m.
    p = f.at(5.196, 2.974)
    box(p, "Oak", teak, 0, 0.026, 0.488, 2.461, 0.676, 0.897, 0.014)
    box(p, "Iron", steel, 0, 0.018, 0.946, 2.479, 0.722, 0.036, 0.007)
    espresso_set(p, 0.964)


def espresso_set(frame, worktop):
    """Two-group head, grinder and knock box. 964 mm is the original bench datum."""
    p = frame.at(z=worktop - 0.964)
    for i in [-1, 1]:
        for j in [-1, 1]:
            box(p, "Iron", black, i * 0.349, j * 0.176, 0.991, 0.071, 0.078, 0.055)
    box(p, "Iron", steel, 0, 0, 1.057, 0.846, 0.551, 0.082, 0.015)
    box(p, "Wall", 0x2D3231, 0, 0.161, 1.248, 0.832, 0.217, 0.399, 0.014)
    box(p, "Lacquer", milk, 0, 0, 1.429, 0.868, 0.553, 0.165, 0.022)
    box(p, "Iron", brass, 0, -0.008, 1.523, 0.856, 0.516, 0.042, 0.009)
    for i in [-1, 1]:
        x = i * 0.176
        rod(p, "Iron", steel, (x, -0.121, 1.304), (x, -0.121, 1.378), 0.074, 14)
        rod(p, "Iron", black, (x, -0.151, 1.315), (x + 0.092 * i, -0.327, 1.308), 0.019)
        for s in [-1, 1]:
            rod(p, "Iron", steel, (x + s * 0.023, -0.136, 1.27), (x + s * 0.023, -0.136, 1.318), 0.009)
        box(p, "Lacquer", black, x, -0.28, 1.423, 0.244, 0.021, 0.073, 0.006)
        for j in range(5):
            box(
                p,
                "Object",
                0xCABFA3 if j else 0x7BB79E,
                x + (j - 2) * 0.043,
                -0.293,
                1.424,
                0.024,
                0.007,
                0.024,
            )
        for j in range(3):
            a = i * (0.118 + 0.112 * j)
            turn(p, "Object", milk, a, 0.026, 1.544, [(0.049, 0), (0.044, 0.064), (0.024, 0.071)], 9)
        path(
            p,
            "Iron",
            steel,
            [(i * 0.375, -0.183, 1.365), (i * 0.434, -0.251, 1.314), (i * 0.449, -0.236, 1.103)],
            0.009,
        )
    for i in range(16):
        box(p, "Iron", black, (i - 7.5) * 0.041, -0.104, 1.098, 0.017, 0.253, 0.004)
    box(p, "Lacquer", black, -0.667, 0.012, 0.986, 0.238, 0.396, 0.043, 0.008)
    turn(p, "Iron", steel, -0.667, 0.112, 1.001, [(0.098, 0), (0.095, 0.308), (0.114, 0.339)], 16)
    turn(p, "Object", teak, -0.667, 0.112, 1.341, [(0.054, 0), (0.11, 0.119), (0.119, 0.21)], 12)
    turn(p, "Case", 0xCFE1DF, -0.667, 0.112, 1.341, [(0.061, 0), (0.119, 0.119), (0.124, 0.281)], 12)
    rod(p, "Iron", black, (-0.667, 0.112, 1.612), (-0.667, 0.112, 1.638), 0.128, 14)
    box(p, "Iron", black, -0.667, -0.04, 1.241, 0.086, 0.167, 0.056)
    box(p, "Iron", steel, 0.668, -0.026, 0.988, 0.252, 0.23, 0.048, 0.008)
    box(p, "Object", black, 0.668, -0.026, 1.013, 0.227, 0.211, 0.005)
    rod(p, "Iron", brass, (0.668, -0.143, 1.018), (0.668, 0.087, 1.018), 0.017)
    for j in range(2):
        for k in range(4 + 3 * j):
            turn(
                p,
                "Object",
                milk,
                0.962,
                0.006 + j * 0.144,
                0.964 + 0.033 * k,
                [(0.034, 0), (0.049, 0.115), (0.051, 0.12)],
                9,
            )


def counter():
    section("05  Glazed green returns · bakery shelving and pendant menu")
    f = O.at(0, 9.074)
    wall(f, -0.218, 8.931, 0x152A22, 0.037, 0.877, 0, 1.035)
    for i in range(55):
        c = rng.choice([0x244132, 0x365643, 0x234936, 0x30533D, 0x325E4F])
        box(f, "Lacquer", c, -0.126 + 0.1656 * i, -0.018, 0.461, 0.159, 0.049, 0.711, 0.004)
    box(f, "Oak", oak, 4.335, 0.512, 0.898, 9.262, 1.138, 0.075, 0.012)
    box(f, "Glow", warm, 4.333, -0.048, 0.853, 8.941, 0.022, 0.018)
    # Support the risers in the gaps between trays. The trays can slide
    # toward the staff without striking an upright or piercing the bread.
    for k, t in enumerate([1, 2, 0, 0, 1, 3, 4]):
        x = 1.692 + k * 1.026
        instance("Tray " + str(t), f.at(x, 0.321, 0, 1.002 if k == 6 else 0.9535), lambda: tray(t))
        if k not in (2, 6):
            upper = [4, 1, 0, 2, 3, 0, 1][k]
            box(f, "Oak", toast, x, 0.743, 1.199, 0.994, 0.539, 0.045, 0.005)
            for dx in (-0.485, 0.485):
                box(f, "Iron", black, x + dx, 0.78, 1.057, 0.023, 0.411, 0.243)
            instance("Tray " + str(upper), f.at(x, 0.739, 0, 1.2395), lambda: tray(upper))
            box(f, "Iron", brass, x, 0.47, 1.215, 0.973, 0.014, 0.048)
        box(f, "Iron", brass, x, -0.019, 0.951, 0.999, 0.015, 0.031)
    # Refrigerated end case has its own caps, reach-through lids and vents.
    for a in [7.318, 8.397]:
        box(f, "Iron", black, a, 0.406, 1.253, 0.031, 0.869, 0.637)
    for z in [0.969, 1.54]:
        box(f, "Iron", steel, 7.854, 0.447, z, 1.071, 0.963, 0.031)
    box(f, "Iron", black, 7.854, 0.375, 0.948, 1.065, 1.011, 0.026)
    for i in range(16):
        box(f, "Iron", black, 7.854, -0.045, 0.283 + i * 0.028, 0.952, 0.015, 0.017)
    box(f, "Case", 0xDDE6E8, 7.854, 0.402, 1.482, 1.027, 0.848, 0.021)
    box(f, "Glow", 0xFFE3B9, 7.853, 0.069, 1.524, 1.006, 0.037, 0.012)
    for i in range(4):
        x = 7.521 + 0.217 * i
        box(f, "Wall", milk, x, 0.713, 1.018, 0.168, 0.144, 0.066, 0.004)
        turn(
            f,
            "Object",
            0x703719 if i % 3 else 0x893043,
            x,
            0.713,
            1.05,
            [(0.062, 0), (0.074, 0.049), (0.073, 0.091)],
            10,
        )
        ring(f, "Wall", milk, x, 0.713, 1.141, 0.061, 0.008, 9)
        ellipse(f, "Object", 0xAC241F, x, 0.713, 1.168, 0.023, 0.028, 0.024, 6)
    for a in (7.318, 8.397):
        pane(f.at(a, 0.406, pi / 2), "Case", 0xCDD7D7, 0, 0.0, 1.25, 0.847, 0.533)
    for i in range(2):
        box(f, "Iron", brass, 7.596 + i * 0.517, 0.921, 1.229, 0.17, 0.038, 0.019)
        pane(f, "Case", 0xC6D1CC, 7.598 + i * 0.517, 0.909 + i * 0.022, 1.249, 0.521, 0.501)
    pane(f, "Case", 0xCADFE1, 4.91, -0.073, 1.269, 7.852, 0.672)
    for i in range(5):
        box(f, "Iron", brass, 1.021 + i * 1.947, -0.072, 1.257, 0.024, 0.046, 0.705)
    box(f, "Iron", brass, 4.914, -0.074, 1.614, 7.889, 0.048, 0.035)
    for z in (1.253, 1.851, 2.438):
        box(f, "Oak", oak, 4.974, 3.218, z, 7.893, 0.441, 0.057)
        box(f, "Glow", warm, 4.974, 3.021, z - 0.024, 7.852, 0.037, 0.022)
        for i in range(26):
            if i in (8, 9, 18) or (z < 1.91 and 9 <= i <= 17):
                continue
            x = 1.212 + i * 0.299
            box(
                f,
                "Wall",
                rng.choice([0xD1B47D, 0x794325, 0xB6A082]),
                x,
                3.179,
                z + 0.1875,
                0.211,
                0.192,
                0.318,
            )
            pane(f, "Wall", milk, x, 3.082, z + 0.211, 0.136, 0.103)
            box(f, "Iron", brass, x, 3.019, z, 0.082, 0.011, 0.026)
            box(f, "Oak", oak, x, 3.179, z + 0.358, 0.197, 0.044, 0.037, 0.004)
    wall(f, 0.741, 9.027, teak, 0.042, 3.846, 3.359, 0.09, "Oak")
    for j in range(3):
        plaque(f, "menu", 2.493 + 1.951 * j, 3.318, 3.264, 1.817, 1.109, "Lit", black)
    coffee_station(f)
    pinpad(f, 0.462, 0.147, 0.9355, 0.045)
    receipt(f, 0.059, 0.534, 0.9355, -0.116, milk, True)
    tong_trough(f, 0.785, 0.834, 0.9355, 2)
    handled_trays(f, 0.116, 0.896, 0.9355, 5, 0.331, 0.207, black)
    for x in (0.409,):
        box(f, "Iron", steel, x, 0.473, 1.061, 0.061, 0.093, 0.291)
        box(f, "Wall", black, x, 0.455, 1.269, 0.473, 0.111, 0.302, 0.012, 0.192)
    wall(f, -0.274, 10.869, teak, 3.814, 5.847, 0, 3.407, "Oak")
    for x in range(11):
        light(f, x, 0.19, 3.793, 32, warm)
    sign(f, "bread", 4.386, -0.011, 4.477, 3.347, 0.524, "Lit")


def bakery(left, y):
    # Split so the wall stops short of the setback common corridor.
    box(O, "Wall", 0xD3BE9F, (11.624 + left) / 2, y + 3.818, -0.099, 11.624 - left, 7.655, 0.281)
    box(O, "Wall", 0xEFE5D5, (11.624 + left) / 2, y + 3.818, 6.182, 11.624 - left, 7.655, 0.115)
    box(O, "Oak", teak, 11.504, 11.673, 2.792, 0.197, 4.459, 5.621)
    wall(O, left, 11.611, oak, 0.017, 6.21, 12.465, 0.139, "Oak")
    box(O, "Wall", 0xDEDECB, left + 0.04, 8.642, 3.058, 0.082, 7.54, 6.215)
    for j in range(24):
        box(O, "Wall", 0x938677, left + j * 0.641, y + 3.817, 0.0425, 0.006, 7.616, 0.002)
    for j in range(11):
        box(O, "Wall", 0x938677, (11.624 + left) / 2, 5.273 + j * 0.717, 0.042, 11.624 - left, 0.005, 0.002)
    furnishings()
    counter()
    wall(O, -4.127, -0.294, 0x592D19, 0.171, 4.967, 11.913, 0.181, "Oak")
    box(O, "Oak", oak, -2.213, 11.749, 3.347, 3.806, 0.421, 0.119, 0.005)
    for i in range(3):
        box(O, "Cotton", 0x475232, -3.595 + i * 1.04, 11.491, 0.298, 0.999, 0.713, 0.528, 0.055)
        box(O, "Cotton", 0x475232, -3.595 + i * 1.04, 11.772, 0.821, 0.999, 0.117, 0.606, 0.026)
        instance("Two top", O.at(-3.595 + i * 1.04, 10.842, 0, 0.041), square)
        # Prints over the olive banquette use three views, not price cards.
        plaque(O, "print" + str(i), -3.595 + i * 1.04, 11.867, 2.13, 0.557, 0.414, "Print", black, 0.057)
        light(O, -3.595 + i * 1.04, 11.704, 3.29, 11, warm, 0.063)
    for j in (0, 1):
        box(O, "Iron", black, -4.024 + 2.931 * j, 11.847, 1.814, 0.148, 0.094, 0.537, 0.015)
        box(O, "Glow", 0xF8CC8B, -4.024 + 2.931 * j, 11.783, 1.81, 0.117, 0.056, 0.497, 0.013)
