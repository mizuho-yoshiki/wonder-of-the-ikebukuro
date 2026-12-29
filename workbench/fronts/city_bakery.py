"""Tables, stepped green-tile displays and the open bakery counter.
The side return and the equipment behind the cabinet are inferred.
"""

from math import cos, pi, sin
from architecture import wall, light, plaque, warm, steel
from model import O, box, ellipse, grid, instance, pane, rng, rod, section, sign, source, turn, ring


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
    turn(f, "Lacquer", 0x595343, 0, 0, 0.785, [(0.048, 0), (0.073, 0.104), (0.049, 0.12)], 10)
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
        turn(
            f, "Iron", black, 0, 0, 0, [(0.213, -0.131), (0.202, 0.024), (0.045, 0.067), (0.045, 0.707)], 12
        )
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


def tray(t):
    box(O, "Oak", toast, 0, 0, 0, 0.937, 0.588, 0.036, 0.011)
    box(O, "Wall", 0xD8BE92, 0, 0, 0.019, 0.891, 0.544, 0.004)
    for j in range(2):
        cnt = [4, 6, 3, 4][t]
        for i in range(cnt):
            if (i + 3 * j + t * 2) % 11 == 0:
                continue
            f = O.at(
                (i - (cnt - 1) * 0.5) * (0.784 / cnt), j * 0.228 - 0.084, rng.uniform(-0.246, 0.246), 0.023
            )
            # Small linked tray is the unit of repetition. No nested library objects.
            if t == 0:

                def dough(u, v):
                    a = (u - 0.5) * 2.878
                    r = 0.008 + 0.031 * sin(pi * u) ** 0.7 * (0.882 + 0.118 * cos(u * 9 * pi))
                    return f(
                        (0.059 + r * cos(v * 2 * pi)) * sin(a),
                        (0.059 + r * cos(v * 2 * pi)) * cos(a) - 0.046,
                        0.037 + r * sin(v * 2 * pi),
                    )

                grid("Object", 0xC98234 if i % 2 else 0xBE7129, 15, 6, dough, smooth=True)
            elif t == 1:
                turn(f, "Wall", 0x70482B, 0, 0, 0, [(0.038, 0), (0.05, 0.054)], 8)
                turn(f, "Object", 0xBD763D, 0, 0, 0.05, [(0.046, 0), (0.061, 0.024), (0.018, 0.058)], 8)
                for dx, dy in ((0.021, -0.014), (-0.02, 0.007)):
                    ellipse(f, "Fine", 0x472412, dx, dy, 0.095, 0.012, 0.01, 0.009, 5)
            elif t == 2:
                ellipse(f, "Object", 0xB46D38, 0, 0, 0.06, 0.116, 0.062, 0.057, 8)
                for k in (-1, 0, 1):
                    rod(
                        f,
                        "Fine",
                        0xE1B67C,
                        (k * 0.048 - 0.012, -0.027, 0.106 - 0.008 * abs(k)),
                        (k * 0.048 + 0.012, 0.025, 0.106 - 0.008 * abs(k)),
                        0.008,
                        5,
                    )
            else:
                for k, (h, c) in enumerate(
                    ((0.021, 0xF0C890), (0.044, 0x617732), (0.058, 0xAF4431), (0.069, 0xF0C890))
                ):
                    box(f, "Object", c, (k % 2) * 0.005, 0, h, 0.147, 0.093, 0.018)
    box(O, "Iron", black, 0.229, -0.253, 0.081, 0.177, 0.012, 0.126, 0.004, -0.25)
    sign(O, "tag" + str(t), 0.229, -0.262, 0.081, 0.167, 0.113, "Tag", -0.25)


def counter():
    section("05  Glazed green returns · bakery shelving and pendant menu")
    f = O.at(0, 9.074)
    wall(f, -0.218, 8.931, 0x152A22, 0.037, 0.877, 0, 1.035)
    for i in range(55):
        c = rng.choice([0x244132, 0x365643, 0x234936, 0x30533D, 0x325E4F])
        box(f, "Lacquer", c, -0.126 + 0.1656 * i, -0.018, 0.461, 0.159, 0.049, 0.711, 0.004)
    box(f, "Oak", oak, 4.335, 0.512, 0.898, 9.262, 1.138, 0.075, 0.012)
    box(f, "Glow", warm, 4.333, -0.048, 0.853, 8.941, 0.022, 0.018)
    for k in range(7):
        x = 1.692 + k * 1.026
        box(f, "Iron", brass, x, 0.317, 0.999, 0.02, 0.758, 0.037)
        instance("Tray " + str(k % 4), f.at(x, 0.321, 0, 0.961), lambda: tray(k % 4))
        if k not in (2, 6):
            t = (k + 2) % 4
            box(f, "Oak", toast, x, 0.743, 1.199, 0.99, 0.527, 0.045)
            for dx in (-0.374, 0.374):
                box(f, "Iron", black, x + dx, 0.695, 1.067, 0.037, 0.266, 0.254)
            instance("Tray " + str(t), f.at(x, 0.739, 0, 1.246), lambda: tray(t))
    pane(f, "Case", 0xCADFE1, 4.91, -0.073, 1.269, 7.852, 0.672)
    for i in range(5):
        box(f, "Iron", brass, 1.021 + i * 1.947, -0.072, 1.257, 0.024, 0.046, 0.705)
    box(f, "Iron", brass, 4.914, -0.074, 1.614, 7.889, 0.048, 0.035)
    for z in (1.253, 1.851, 2.438):
        box(f, "Oak", oak, 4.974, 3.218, z, 7.893, 0.441, 0.057)
        box(f, "Glow", warm, 4.974, 3.021, z - 0.024, 7.852, 0.037, 0.022)
        for i in range(26):
            if i in (8, 9, 18):
                continue
            x = 1.212 + i * 0.299
            box(
                f,
                "Wall",
                rng.choice([0xD1B47D, 0x794325, 0xB6A082]),
                x,
                3.179,
                z + 0.184,
                0.211,
                0.192,
                0.318,
            )
            pane(f, "Wall", milk, x, 3.082, z + 0.211, 0.136, 0.103)
    for j in range(3):
        plaque(f, "menu", 2.493 + 1.951 * j, 3.318, 3.264, 1.817, 1.109, "Lit", black)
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
    for i in range(3):
        box(O, "Cotton", 0x475232, -3.595 + i * 1.04, 11.491, 0.298, 0.999, 0.713, 0.528, 0.055)
        box(O, "Cotton", 0x475232, -3.595 + i * 1.04, 11.772, 0.821, 0.999, 0.117, 0.606, 0.026)
        instance("Two top", O.at(-3.595 + i * 1.04, 10.842, 0, 0.041), square)
        plaque(O, "tag" + str(i), -3.595 + i * 1.04, 11.891, 2.13, 0.593, 0.454, "Print", black)
