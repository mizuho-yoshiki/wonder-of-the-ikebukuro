"""Katsuya: the two shopfronts look into the same working dining room.
Twenty-three places per operator. Allocation and unseen kitchen are estimates.
All measures in metres. Repeated fixtures are linked in the editing master.
"""

from math import cos, pi, sin
from architecture import alu, steel, graphite, framed, light, day, plaque, seal, vent, wall
from model import O, box, rod, bar, sign, pane, turn, ring, grid, instance, path, section, source

rice, amber, birch, wine = 0xFFF5DC, 0xA85B26, 0xE7B46F, 0x8C1B23
bronze, coal, cream = 0x59413A, 0x231D1A, 0xEEE4D2
floor = 0.052
top = 0.902


def stool():
    # Soft seat with a piped seam above a brushed foot and bolted swivel.
    turn(
        O,
        "Iron",
        0x777272,
        0,
        0,
        0,
        [
            (0.165, 0),
            (0.165, 0.009),
            (0.138, 0.019),
            (0.057, 0.027),
            (0.047, 0.082),
            (0.047, 0.396),
            (0.112, 0.438),
        ],
        16,
    )
    ring(O, "Iron", steel, 0, 0, 0.382, 0.05, 0.005, 12)
    turn(
        O,
        "Lacquer",
        0x6E5351,
        0,
        0,
        0.419,
        [(0.163, 0), (0.194, 0.019), (0.196, 0.066), (0.183, 0.085), (0.128, 0.091)],
        20,
    )
    ring(O, "Object", 0x9B766A, 0, 0, 0.485, 0.195, 0.0032, 20)


def pickles():
    # The rounded black relish jar has a pale combed glaze. The lid has a real
    # spoon hole at the side, where the handle protrudes over the rim.
    black = 0x292221
    turn(
        O,
        "Lacquer",
        black,
        0,
        0,
        0,
        [(0.048, 0), (0.055, 0.016), (0.062, 0.073), (0.055, 0.092), (0.055, 0.104)],
        15,
    )
    for j in range(10):
        a = j * pi / 5
        grid(
            "Object",
            0xE0D6BA,
            3,
            4,
            lambda u, v: O(
                (0.058 + 0.004 * sin(v * pi)) * sin(a + 0.21 * u),
                (0.058 + 0.004 * sin(v * pi)) * cos(a + 0.21 * u),
                0.034 + v * (0.052 + 0.005 * sin(5 * a)),
            ),
        )
    ring(O, "Lacquer", 0x392624, 0, 0, 0.098, 0.056, 0.005, 15)
    turn(
        O,
        "Lacquer",
        black,
        0,
        0,
        0,
        [
            (0.044, 0.099),
            (0.051, 0.104),
            (0.046, 0.115),
            (0.015, 0.118),
            (0.009, 0.127),
            (0.018, 0.129),
            (0.018, 0.136),
        ],
        13,
    )
    path(
        O,
        "Object",
        0xBF9B66,
        [(0.049, 0.006, 0.101), (0.068, 0.004, 0.119), (0.071, 0.008, 0.151)],
        0.0045,
        6,
    )


def spice():
    turn(O, "Lacquer", 0xD8B48A, 0, 0, 0, [(0.026, 0.0), (0.029, 0.024), (0.029, 0.069), (0.023, 0.078)], 11)
    turn(O, "Iron", 0xD4C3AF, 0, 0, 0.077, [(0.028, 0), (0.029, 0.016), (0.024, 0.024), (0.009, 0.027)], 10)
    ring(O, "Lacquer", 0xAF5334, 0, 0, 0.012, 0.029, 0.003, 10)


def sauce():
    turn(
        O,
        "Lacquer",
        0x382320,
        0,
        0,
        0,
        [(0.034, 0), (0.04, 0.018), (0.04, 0.111), (0.027, 0.127), (0.023, 0.146)],
        13,
    )
    turn(
        O,
        "Object",
        0xB2221B,
        0,
        0,
        0.143,
        [(0.027, 0), (0.027, 0.018), (0.016, 0.023), (0.009, 0.035), (0.007, 0.043)],
        10,
    )
    grid(
        "Print",
        0xFFFFFF,
        7,
        1,
        lambda u, v: O(0.0411 * sin(1.97 * (u - 0.5)), -0.0411 * cos(1.97 * (u - 0.5)), 0.042 + 0.044 * v),
        "label",
    )


def sticks():
    # Folded paper sleeves of different exposed lengths, retained in a
    # four-sided wooden dispenser. A small gap shows how they are refilled.
    box(O, "Oak", 0x724126, 0, 0, 0.009, 0.118, 0.101, 0.018, 0.004)
    for x in (-0.053, 0.053):
        box(O, "Oak", 0x8A522E, x, 0, 0.068, 0.012, 0.102, 0.127, 0.003)
    for y in (-0.045, 0.045):
        box(O, "Oak", 0x965D3E, 0, y, 0.066, 0.095, 0.012, 0.123, 0.002)
    for i in range(5):
        for j in range(7 - (i == 1)):
            h = 0.156 + 0.008 * ((i * 3 + j) % 4)
            f = O.at(-0.036 + i * 0.018, -0.029 + 0.0095 * j, 0.08 * sin(i + j))
            box(f, "Object", 0xE5D2AD if (i + j) % 4 == 0 else rice, 0, 0, 0.081 + h / 2, 0.016, 0.008, h)
            if (j == 0 or j == 6) and i % 2:
                box(f, "Object", 0xC9A479, 0, 0, 0.064 + h, 0.0165, 0.009, 0.006)


def jar():
    turn(O, "Case", 0x705035, 0, 0, 0, [(0.062, 0), (0.071, 0.022), (0.068, 0.196), (0.079, 0.215)], 16)
    for j in range(8):
        u = j * pi / 4
        rod(
            O,
            "Case",
            0x917656,
            (0.069 * cos(u), 0.069 * sin(u), 0.02),
            (0.068 * cos(u), 0.068 * sin(u), 0.193),
            0.004,
            5,
        )
    path(
        O,
        "Lacquer",
        0x392A25,
        [
            (0.068, 0, 0.172),
            (0.111, 0, 0.175),
            (0.127, 0, 0.155),
            (0.122, 0, 0.078),
            (0.109, 0, 0.065),
            (0.067, 0, 0.058),
        ],
        0.012,
        7,
    )
    turn(O, "Lacquer", 0x3D2C22, 0, 0, 0.213, [(0.078, 0), (0.079, 0.016), (0.042, 0.02)], 14)
    box(O, "Lacquer", 0x433328, -0.068, 0, 0.219, 0.056, 0.041, 0.014, 0.004)


def cardholder():
    box(O, "Case", 0xD4CDBC, 0, 0, 0.006, 0.132, 0.064, 0.012, 0.004)
    box(O, "Object", rice, 0, 0.003, 0.103, 0.127, 0.006, 0.191, 0, -0.065)
    for i in (-1, 1):
        sign(
            O.at(0, 0, pi if i < 0 else 0),
            "ticket",
            0,
            0.003 * i - 0.0055,
            0.104,
            0.122,
            0.188,
            "Tag",
            -0.065 * i,
        )


def set_tray(f, mode):
    # Neither pre-served meals nor personal belongings on empty seats.
    box(f, "Lacquer", 0x623926, 0, 0, 0.012, 0.438, 0.167, 0.023, 0.008)
    box(f, "Object", 0xBE854D, 0, 0, 0.024, 0.424, 0.15, 0.009, 0.001)
    instance("Pale striped relish pot", f.at(-0.139, 0.005, -0.27 + 0.21 * mode, 0.029), pickles)
    instance("Sesame and chilli", f.at(-0.033, -0.017, 0.22, 0.029), spice)
    instance("Katsu sauce", f.at(0.048, 0.009, 0.12 - 0.17 * mode, 0.029), sauce)
    instance("Paper chopstick sleeves", f.at(0.142, -0.003, 0.024 * mode, 0.029), sticks)


def counter(x, y, length, places, angle, both=False):
    f = O.at(x, y, angle)
    deep = 1.102 if both else 0.559
    box(f, "Oak", 0x976134, 0, 0, 0.431, length - 0.138, deep - 0.257, 0.746, 0.008)
    box(f, "Wall", 0x544336, 0, 0, 0.122, length - 0.083, deep - 0.199, 0.14, 0.004)
    box(f, "Oak", amber, 0, 0, top - 0.056, length, deep, 0.068, 0.009)
    box(f, "Oak", 0xCC8245, 0, 0, top - 0.014, length + 0.006, deep + 0.006, 0.028, 0.006)
    # Visible end grain on each cheek and full toe clearance along both sides.
    for side in (1, -1):
        box(f, "Oak", 0xB97939, side * (length / 2 - 0.038), 0, 0.442, 0.068, deep - 0.153, 0.773, 0.008)
    for side in (1, -1) if both else (1,):
        r = f.at(0, 0, 0 if side == 1 else pi)
        rod(
            r,
            "Iron",
            steel,
            (-length / 2 + 0.06, -deep / 2 + 0.045, 0.296),
            (length / 2 - 0.06, -deep / 2 + 0.045, 0.296),
            0.022,
        )
        for n in (-1, 0, 1):
            u = n * (length / 2 - 0.125)
            rod(r, "Iron", alu, (u, -deep / 2 + 0.044, 0.291), (u, -deep / 2 + 0.184, 0.234), 0.015)
        for i in range(places):
            instance(
                "Leather swivel stool",
                r.at(length * ((i + 0.5) / places - 0.5), -deep / 2 - 0.269, 0, floor),
                stool,
            )
    if not both:
        box(f, "Oak", birch, 0, deep / 2 - 0.022, 1.076, length, 0.041, 0.371, 0.006)
    t = f.at(0, 0 if both else 0.148, 0, top)
    for k in range(places // 2):
        x0 = (k - (places // 2 - 1) * 0.5) * length / (places // 2)
        g = t.at(x0, 0, pi if both and k % 2 else 0)
        set_tray(g, k)
        if places >= 5:
            instance("Table menu", g.at(-0.321, 0.005, 0.081 * (k - 1)), cardholder)
    if both:
        for i in (0, 1, 2, 3):
            instance(
                "Cold tea jug",
                t.at(-length / 2 + 0.158 + i * (length - 0.316) / 3, 0.002, (1.34, -1.163, 0.281, 0.792)[i]),
                jar,
            )


def checkstand():
    # The till faces the attendant. Customer indicator, payment terminal
    # and tray face the aisle rather than the glass.
    f = O.at(1.65, 3.891)
    box(f, "Wall", 0x5A3722, 0, 0, 0.157, 1.637, 0.532, 0.21)
    box(f, "Oak", birch, 0, 0, 0.564, 1.722, 0.59, 0.819, 0.009)
    box(f, "Oak", 0x9F5628, 0, 0, 0.999, 1.768, 0.631, 0.068, 0.011)
    for x in (-0.644, 0.117, 0.696):
        box(f, "Oak", amber, x, 0.304, 0.552, 0.018, 0.032, 0.796)
    box(f, "Iron", 0x796758, -0.193, 0.005, 1.091, 0.422, 0.392, 0.116, 0.008)
    box(f, "Lacquer", cream, -0.193, -0.029, 1.245, 0.358, 0.303, 0.212, 0.014)
    box(f, "Iron", 0x75655D, -0.166, -0.142, 1.397, 0.392, 0.054, 0.279, 0.016, -0.183)
    sign(f, "pos", -0.166, -0.172, 1.398, 0.349, 0.228, "Print", -0.183)
    rod(f, "Iron", steel, (-0.447, 0.162, 1.035), (-0.447, 0.162, 1.385), 0.018)
    back = f.at(-0.447, 0.162, pi)
    box(back, "Lacquer", 0x3D3635, 0, 0, 1.373, 0.244, 0.109, 0.110, 0.012)
    sign(back, "check", 0, -0.059, 1.373, 0.226, 0.084)
    box(f, "Lacquer", 0xB3A38C, 0.159, 0.015, 1.135, 0.19, 0.244, 0.202, 0.011)
    box(f, "Object", rice, 0.159, 0.025, 1.241, 0.108, 0.011, 0.097)
    box(f, "Lacquer", 0xA83228, 0.549, 0.086, 1.056, 0.331, 0.17, 0.042, 0.012)
    box(f, "Lacquer", 0x76342A, 0.549, 0.086, 1.071, 0.307, 0.145, 0.023, 0.005)
    box(f, "Lacquer", graphite, 0.272, 0.229, 1.123, 0.173, 0.117, 0.133, 0.008, 0.125)
    sign(f.at(0.272, 0.229, pi), "pos", 0, -0.061, 1.123, 0.151, 0.103, "Print", -0.125)
    plaque(f.at(0, 0, pi), "special", 0.252, -0.321, 0.835, 0.531, 0.13, "Print", 0x9A6234, 0.028)


def bowl():
    turn(
        O,
        "Lacquer",
        0x641F1A,
        0,
        0,
        0,
        [
            (0.045, 0),
            (0.045, 0.017),
            (0.067, 0.029),
            (0.093, 0.081),
            (0.092, 0.086),
            (0.086, 0.085),
            (0.06, 0.034),
            (0.04, 0.026),
        ],
        14,
    )
    ring(O, "Lacquer", 0xD88B3C, 0, 0, 0.081, 0.092, 0.003, 14)


def noren():
    # Folded short red panels, with an actual pass for hot food below them.
    a = O.at(4.399, 8.421, -pi / 2)
    rod(a, "Iron", steel, (-0.052, 0.016, 2.028), (4.91, 0.016, 2.028), 0.021)
    for i in range(12):
        x = i * 0.404
        shade = (0xA01E24, 0xB52925, 0x9F1924)[i % 3]
        for j in (0, 1):
            box(a, "Cotton", shade, x + 0.065 + 0.268 * j, 0.014, 2.009, 0.047, 0.05, 0.082, 0.003)

        def drape(u, v):
            return a(
                x + 0.015 + u * 0.379 - 0.015 * (1 - v) * sin(i**2),
                0.007 + (0.014 + 0.018 * (1 - v)) * sin(15 * u + 0.632 * i),
                1.658 + 0.328 * v + 0.024 * (1 - v) * sin(u * 6.4 + i),
            )

        grid("Cotton", shade, 9, 4, drape, smooth=True)
        # The reverse is visible from shallow angles through the serving hatch.
        grid("Cotton", 0x962421, 9, 4, lambda u, v: drape(1 - u, v), smooth=True)
    plaque(a, "brand", 2.397, -0.068, 2.368, 1.237, 0.463, "Print", bronze, 0.094)


def linekitchen():
    section("09 • Pass / red curtains, tea, trays, hoods and fry baskets")
    # Partition and sliding service hatch. Staff can leave via the opening
    # to the north without passing through the till or the counter.
    v = O.at(4.415, 9.715, -pi / 2)
    wall(v, 0, 7.26, rice, 2.073, 3.048, 0.003, 0.153)
    wall(v, 1.233, 7.255, rice, 0.04, 0.929, 0.026, 0.153)
    wall(v, 1.227, 1.344, cream, 0.063, 2.107, 0.003, 0.185)
    wall(v, 6.17, 7.249, cream, 0.063, 2.107, 0.003, 0.185)
    wall(v, -0.001, 0.136, rice, 0.063, 2.11, 0.004, 0.183)
    wall(v, 0.075, 1.259, 0xDAB985, 2.014, 2.132, -0.015, 0.238, "Oak")
    deckZ = 0.968
    box(v, "Iron", steel, 3.748, 0.06, 0.938, 4.938, 0.624, 0.063, 0.008)
    for x in (1.315, 6.175):
        box(v, "Iron", alu, x, 0.064, 1.49, 0.033, 0.206, 1.14)
    for y in (0.282, 0.323):
        for z in (1.005, 2.049):
            box(v, "Iron", steel, 3.74, y, z, 4.829, 0.036, 0.021)
    for j in range(2):
        x = 1.914 + j * 3.622
        pane(v, "Case", 0xD5E2DD, x, 0.32 - j * 0.04, 1.534, 1.155, 1.025)
        box(v, "Iron", alu, x + (0.573 if j == 0 else -0.573), 0.32 - j * 0.04, 1.534, 0.03, 0.04, 1.034)
    noren()
    for j in range(6):
        for i in range([3, 4, 3, 6, 5, 4][j]):
            instance(
                "Stacking donburi",
                v.at(
                    1.566 + j * 0.235 if j < 3 else 5.244 + (j - 3) * 0.259,
                    -0.079,
                    0,
                    deckZ + 0.003 + i * 0.031,
                ),
                bowl,
            )
    for j in range(8):
        box(
            v,
            "Lacquer",
            coal if j % 2 else wine,
            2.52,
            0.063,
            deckZ + 0.013 + j * 0.017,
            0.379,
            0.253,
            0.025,
            0.006,
        )
    # Back of the room. Hood up above eye level and a clear 0.97 m working
    # aisle between the serving ledge and the cooking line.
    wall(v, 0.093, 7.273, 0xB1B1A9, 0.037, 2.912, 1.978, 0.167, "Iron")
    seal(v, 0.161, 7.128, 0.88, 2.653, 1.975, 0x808781, 0.654, 0.622)
    for j in range(6):
        m = 0.663 + j * 1.158
        box(v, "Iron", 0x9C9B92, m, 1.672, 0.488, 1.147, 0.602, 0.796, 0.006)
        box(v, "Iron", 0xD2CDC0, m, 1.652, 0.887, 1.156, 0.676, 0.046, 0.005)
        for s in (-1, 1):
            box(v, "Iron", 0x777A76, m + s * 0.28, 1.354, 0.437, 0.547, 0.046, 0.521, 0.003)
            box(v, "Iron", 0xC7C3B3, m + s * 0.142, 1.313, 0.613, 0.183, 0.053, 0.033)
        box(v, "Iron", graphite, m, 1.338, 0.769, 1.069, 0.049, 0.074)
    # Separate twin fryer with drain shelf, orange basket handles and timer.
    for x in (2.932, 3.484, 4.063, 4.591):
        box(v, "Iron", 0x807E78, x, 1.668, 1.029, 0.541, 0.565, 0.248, 0.012)
        box(v, "Lacquer", 0x37261E, x, 1.668, 1.151, 0.427, 0.503, 0.017)
        box(v, "Iron", 0x504F4A, x, 1.906, 1.26, 0.521, 0.104, 0.273, 0.007)
        box(v, "Glow", 0xE99543, x, 1.848, 1.32, 0.073, 0.017, 0.032)
        for i in range(9):
            bar(
                v,
                "Iron",
                0xC6BDA9,
                (x - 0.161 + i * 0.04, 1.479, 1.197),
                (x - 0.161 + i * 0.04, 1.868, 1.218),
                0.007,
            )
        for j in (-1, 1):
            bar(v, "Iron", alu, (x + j * 0.162, 1.482, 1.198), (x + j * 0.035, 1.338, 1.251), 0.013)
        rod(v, "Object", 0xD64222, (x, 1.156, 1.319), (x, 1.393, 1.241), 0.024, 8)
    box(v, "Iron", 0x8E918D, 3.816, 1.51, 2.582, 3.493, 0.931, 0.584)
    for i in range(6):
        vent(v, 2.437 + i * 0.535, 1.026, 2.446, 0.484, 0.194, 6)
    for m in (1.895, 3.777, 5.822):
        light(v, m, 1.084, 2.292 if 2.22 < m < 5.3 else 2.794, 31, day)
    # Rice warmer and tea boiler separated from the hot oil zone.
    for i in range(2):
        x = 1.22 + i * 0.484
        turn(
            v,
            "Iron",
            0xDAD6C4,
            x,
            1.607,
            0.913,
            [(0.198, 0), (0.215, 0.033), (0.211, 0.295), (0.222, 0.32), (0.177, 0.372)],
            20,
        )
        ring(v, "Lacquer", coal, x, 1.607, 1.224, 0.211, 0.018, 18)
        box(v, "Iron", alu, x, 1.606, 1.299, 0.115, 0.045, 0.068, 0.008)
        box(v, "Lacquer", graphite, x, 1.393, 1.047, 0.171, 0.062, 0.112, 0.005)
    light(v, 2.01, 0.683, 2.79, 59, day)
    box(v, "Iron", alu, 6.048, 1.736, 1.438, 0.828, 0.521, 1.048, 0.019)
    box(v, "Lacquer", graphite, 6.054, 1.452, 1.259, 0.528, 0.091, 0.49)
    for j in (-1, 1):
        rod(v, "Iron", steel, (6.044 + j * 0.115, 1.357, 1.51), (6.044 + j * 0.115, 1.354, 1.372), 0.034)
    plaque(v, "ticket", 6.619, -0.066, 1.646, 0.348, 0.583, "Print", steel, 0.076)


def lamps():
    section("10 • Ceiling / white linear tubes, grills and detectors")
    # Bottom surface at 2.82 m. Multiple short runs, clear of the return grille.
    for j in range(5):
        y = 2.879 + 1.583 * j
        for k in range(4):
            if (j, k) in ((2, 1), (2, 2)):
                continue
            x = -1.743 + 1.672 * k
            box(O, "Iron", 0xCBC8B9, x, y, 2.79, 1.282, 0.175, 0.063, 0.004)
            for dy in (-0.038, 0.038):
                rod(O, "Glow", 0xFFF8E4, (x - 0.592, y + dy, 2.748), (x + 0.592, y + dy, 2.748), 0.024)
    for x, y in ((0.727, 5.998), (2.095, 5.998)):
        box(O, "Iron", cream, x, y, 2.743, 1.053, 0.931, 0.16, 0.016)
        box(O, "Lacquer", graphite, x, y, 2.648, 0.946, 0.799, 0.034)
        box(O, "Wall", cream, x, y, 2.616, 0.744, 0.622, 0.057, 0.012)
        for i in range(14):
            box(O, "Iron", 0x807867, x - 0.319 + i * 0.049, y, 2.588, 0.016, 0.564, 0.014)
    for x, y in ((1.321, 3.824), (3.125, 7.339), (-1.635, 7.639)):
        rod(O, "Iron", cream, (x, y, 2.714), (x, y, 2.828), 0.081)
    for x in (-1.415, 1.12, 3.621):
        for y in (3.839, 6.042, 8.754):
            source(O, x, y, 2.566, (x, y, 0.835), 28, 1.17, (1, 0.92, 0.811), "Linear / seating")


def dining():
    section("05 • Continuous room behind both entrances")
    # The tile floor is deliberately split at the basement stair.
    box(O, "Wall", 0xA5927D, 1.886, 6.051, -0.055, 9.349, 7.385, 0.216)
    box(O, "Wall", rice, 1.886, 6.043, 2.915, 9.341, 7.409, 0.19)
    for i in range(1, 13):
        box(O, "Wall", 0x84725B, 1.866, 2.356 + 0.591 * i, 0.055, 9.289, 0.006, 0.005)
    for i in range(1, 16):
        box(O, "Wall", 0x88745C, -2.78 + i * 0.591, 6.037, 0.054, 0.006, 7.329, 0.005)
    wall(O, -2.792, 6.561, cream, 0.043, 2.92, 9.604, 0.165)
    wall(O, 4.411, 6.532, cream, 0.037, 2.925, 2.311, 0.143)
    wall(O, 2.513, 4.889, cream, 2.548, 2.944, 1.618, 0.913)
    # Inside the side return and behind the two red vending cabinets.
    side = O.at(-2.672, 2.418, pi / 2)
    wall(side, 0, 1.89, cream, 0.074, 2.846, 0.003, 0.134)
    wall(side, 1.871, 4.337, cream, 2.412, 2.963, 0.003, 0.118)
    wall(side, 4.336, 4.641, cream, 0.054, 2.836, 0.003, 0.128)
    back = O.at(-1.816, 7.034, pi / 2)
    wall(back, 0, 2.58, cream, 0.045, 2.866, 0.012, 0.109)
    wall(O, -2.678, -1.826, cream, 0.041, 2.849, 6.934, 0.101)
    # Staff-only door behind the two narrow lanes and fixed menu frames.
    framed(O, -1.199, 9.572, 1.134, 0.942, 2.176, bronze, amber, inset=0.013)
    plaque(O, "private", -1.224, 9.541, 1.659, 0.297, 0.103, "Print", bronze, 0.035)
    box(O, "Iron", steel, -0.837, 9.557, 1.036, 0.061, 0.04, 0.208, 0.006)
    rod(O, "Iron", steel, (-0.837, 9.552, 1.016), (-0.837, 9.494, 1.016), 0.022)
    rod(O, "Iron", alu, (-0.837, 9.494, 1.016), (-0.971, 9.494, 1.016), 0.014)
    for x in (0.08, 1.794, 3.361):
        plaque(O, "take" if x < 1 else "ticket", x, 9.542, 1.868, 0.497, 0.743, "Print", 0x482B22, 0.081)
    for x in (-1.634, -0.54):
        plaque(O.at(x, 2.389, pi), "ticket", 0, -0.033, 1.792, 0.413, 0.622, "Print", bronze, 0.061)
    section("06 • Counter seating / three lines, 23 places")
    counter(1.161, 6.154, 4.124, 7, 0, True)
    counter(1.594, 9.277, 3.666, 6, 0)
    counter(-0.598, 2.743, 1.942, 3, pi)
    section("07 • Preparation and takeout at the till")
    checkstand()
    linekitchen()
    lamps()
