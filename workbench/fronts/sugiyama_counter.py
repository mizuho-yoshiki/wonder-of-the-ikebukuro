"""Coffee, fried chicken and steak rice on one Ikebukuro corner.

Local zero is the finished worktop. The café sells pastries, with a queue on
one side and space to work on the other. The pub and the counter restaurant
have clean settings and replenishable supplies rather than plated meals.
"""

from math import pi, sin, cos
from architecture import plaque, steel
from city_bakery import espresso_set
from service_tools import pinpad, receipt
from model import O, box, ellipse, pane, rod, turn, sign, instance, ring

cream, black, oak, milk, gold = 0xFFFAE9, 0x262120, 0x896144, 0xEAE9D8, 0xB28959


def slice(f, t):
    # Separate sponge, filling, top glaze and a paper base tab.
    box(f, "Object", cream, 0, 0, 0.002, 0.123, 0.121, 0.004)
    box(f, "Object", cream, 0, 0.059, 0.015, 0.123, 0.004, 0.026)
    if t < 2:
        for top, h, c in [
            (0.022, 0.018, 0x4E271F if t else 0xDDA359),
            (0.034, 0.012, 0xB88975 if t else cream),
            (0.064, 0.030, 0x482518 if t else 0xF9DD9B),
            (0.069, 0.005, 0x311911 if t else 0xC88330),
        ]:
            box(f, "Object", c, 0, 0, top - h * 0.5, 0.099, 0.111, h)
        for i in range(2):
            turn(
                f,
                "Object",
                0xCB651E if not t else 0x884B2D,
                -0.014 + i * 0.023,
                0.013 + i * 0.009,
                0.069,
                [(0.013, 0), (0.017, 0.012), (0.006, 0.027)],
                6,
            )
    elif t == 2:
        turn(
            f,
            "Object",
            0xB76C2E,
            0,
            0,
            0.004,
            [(0.043, 0), (0.051, 0.029), (0.053, 0.035), (0.046, 0.037)],
            10,
        )
        for i in range(5):
            a = 2 * pi * i / 5
            g = f.at(0.023 * cos(a), 0.023 * sin(a), a)
            box(g, "Object", 0xEDAE48, 0, 0, 0.046, 0.038, 0.023, 0.013, 0.005, -0.231)
        ellipse(f, "Object", 0xAB4632, 0, 0, 0.051, 0.012, 0.012, 0.015, 6)
    else:
        # Three connected lobes, the centre baked a little higher.
        for m in (-1, 0, 1):
            turn(
                f,
                "Object",
                0xE1A565 if m else 0xCF843C,
                0.029 * m,
                0,
                0.004,
                [(0.017, 0), (0.032, 0.011), (0.034, 0.033), (0.028, 0.051), (0.009, 0.063)],
                8,
            )


def cabinet(b):
    f = b.at(0.978, 0, 0, 1.13)
    # The employee side is open. Ledges, tray feet and price clips share
    # a reference so the product stays above the tray when the pitch changes.
    box(f, "Iron", steel, 0, 0, 0.024, 1.564, 0.56, 0.048, 0.01)
    for s in (-1, 1):
        for v in (-1, 1):
            box(f, "Iron", black, 0.761 * s, 0.256 * v, 0.294, 0.023, 0.029, 0.554)
        pane(f.at(0.754 * s, 0, s * pi / 2), "Case", 0xDCECEF, 0, 0, 0.304, 0.519, 0.514)
    pane(f, "Case", 0xD3E6EB, 0, -0.27, 0.301, 1.501, 0.503)
    for row in range(3):
        z = 0.048 + 0.166 * row
        if row > 0:
            box(f, "Iron", steel, 0, 0, z - 0.009, 1.528, 0.524, 0.018)
        for side in (-1, 1):
            t = (row + (1 if side > 0 else 0)) % 4
            x = 0.367 * side
            box(f, "Lacquer", 0x5D4032, x, 0.015, z + 0.007, 0.687, 0.423, 0.014, 0.006)
            for j in range(4):
                for k in range(2):
                    if (row * 4 + j + 2 * side + 3 * k) % 11 == 1:
                        continue
                    piece = f.at(
                        x + (j - 1.5) * 0.157, 0.021 + (k - 0.5) * 0.169, 0.058 * sin(j + row), z + 0.014
                    )
                    instance("Layer " + str(t), piece, lambda: slice(O, t))
            box(f, "Iron", black, x - 0.203, -0.229, z + 0.039, 0.163, 0.016, 0.076, 0.004)
            sign(f, "piece" + str(t), x - 0.203, -0.239, z + 0.039, 0.157, 0.071, "Print")
        box(f, "Glow", 0xFFECCB, 0, -0.211, z + 0.145, 1.473, 0.023, 0.009)
    box(f, "Lacquer", black, 0, 0, 0.553, 1.569, 0.57, 0.04, 0.009)
    box(f, "Iron", gold, 0, -0.289, 0.549, 1.529, 0.012, 0.015)
    for side in (-1, 1):
        box(f, "Oak", oak, 0.271 * side, 0.022, 0.587, 0.505, 0.318, 0.028, 0.009)
        for i in range(4):
            pack = f.at(0.271 * side + (i - 1.5) * 0.116, 0.038, 0.033 * (i - 1), 0.601)
            box(pack, "Object", 0xA66C4A if side < 0 else 0xD5AC6D, 0, 0, 0.071, 0.107, 0.056, 0.143, 0.008)
            box(pack, "Object", 0x95603E if side < 0 else 0xB08955, 0, 0.005, 0.151, 0.107, 0.017, 0.022)
            box(pack, "Object", cream, 0, -0.028, 0.085, 0.052, 0.008, 0.069)
            pane(pack, "Object", black, 0, -0.033, 0.094, 0.034, 0.011)


def counter(b):
    cabinet(b)
    pinpad(b, -0.312, -0.196, 1.13, 0.115)
    receipt(b, -1.153, 0.239, 1.13, pi)
    # Transparent menu cover on a wooden stand. The machine has its own
    # display to the right, at a lower height than the shelf of beans.
    plaque(b, "service", -1.638, -0.35, 1.025, 0.474, 0.145, "Print", black, 0.03, 0.004)
    box(b, "Object", 0x694633, -0.044, -0.193, 1.138, 0.215, 0.202, 0.016)
    for k in (-1, 1):
        box(b, "Object", oak, -0.044 + 0.1 * k, -0.193, 1.162, 0.014, 0.2, 0.032)
    for j in range(4):
        y = -0.239 + 0.028 * j
        box(b, "Object", cream, -0.044, y, 1.205, 0.182, 0.016, 0.112, 0.004, -0.072)
        sign(b, "house", -0.044, y - 0.013, 1.205, 0.168, 0.109, "Print", -0.072)
    # 810 mm aisle behind the counter including the portafilter handles.
    box(b, "Iron", steel, 0, 1.542, 0.55, 4.113, 0.593, 1.006)
    box(b, "Lacquer", milk, 0, 1.542, 1.074, 4.126, 0.595, 0.042, 0.006)
    espresso_set(b.at(0.09, 1.544), 1.095)
    for j in range(4):
        box(b, "Iron", 0x9E9E9E, (j - 1.5) * 1.019, 1.239, 0.569, 1.011, 0.017, 0.938)
        box(b, "Iron", steel, (j - 1.5) * 1.019, 1.22, 0.94, 0.594, 0.026, 0.039)
    for x in (-1.729, 1.662):
        box(b, "Iron", black, x, 1.577, 1.448, 0.44, 0.418, 0.707, 0.017)
        box(b, "Iron", steel, x, 1.35, 1.627, 0.408, 0.042, 0.193, 0.011)
        box(b, "Object", black, x, 1.319, 1.63, 0.364, 0.027, 0.133, 0.008)
        for j in range(5):
            box(
                b,
                "Object",
                0x8FB89E if j == 2 else milk,
                x + (j - 2) * 0.063,
                1.301,
                1.634,
                0.045,
                0.009,
                0.055,
            )
        pane(b, "Iron", steel, x, 1.365, 1.337, 0.27, 0.201)
    for u in (-1.782, -0.898, 0.902, 1.782):
        box(b, "Iron", black, u, 1.829, 2.317, 0.031, 0.035, 1.21)
    for j in range(3):
        h = 1.923 + j * 0.267
        box(b, "Oak", oak, 0, 1.661, h, 3.819, 0.343, 0.034)
        for u in (-1.782, -0.898, 0.902, 1.782):
            box(b, "Iron", black, u, 1.671, h - 0.029, 0.03, 0.342, 0.037)
        for k in range(12):
            if (k + 7 * j) % 13 == 0:
                continue
            p = b.at((k - 5.5) * 0.274, 1.652, 0.081 * sin(k + j), h + 0.017)
            col = (0x672E1E, 0xB8924D, 0x145553, 0xA49C94)[(k // 3 + j) % 4]
            box(p, "Object", col, 0, 0, 0.086, 0.136, 0.102, 0.172, 0.015)
            box(p, "Object", col, 0, 0.008, 0.178, 0.137, 0.023, 0.029)
            box(p, "Lacquer", gold, 0, 0.008, 0.192, 0.139, 0.026, 0.006)
            box(p, "Object", cream, 0, -0.052, 0.097, 0.085, 0.006, 0.092)
            pane(p, "Object", col, 0, -0.057, 0.112, 0.066, 0.024)


def menu_book(f, angle=0.29):
    # Bound menus and a stand with a real spine. Keep both wings on
    # the table, visible from front and back.
    for side in (-1, 1):
        g = f.at(a=side * angle)
        x = side * 0.073
        box(g, "Object", 0x4D372B, x, 0, 0.12, 0.144, 0.023, 0.24, 0.004)
        box(g, "Object", cream, x, 0, 0.12, 0.135, 0.025, 0.231)
        sign(g, "denMenu", x, -0.015, 0.123, 0.132, 0.22)
        sign(g.at(a=pi), "woodBook", -x, -0.015, 0.123, 0.132, 0.22)
    rod(f, "Iron", gold, (0, 0, 0), (0, 0, 0.241), 0.01, 8)


def steel_pot(g):
    turn(g, "Iron", steel, 0, 0, 0, [(0.05, 0), (0.067, 0.01), (0.068, 0.163), (0.054, 0.176)], 13)
    turn(g, "Lacquer", black, 0, 0, 0.175, [(0.057, 0), (0.048, 0.019), (0.017, 0.026), (0.012, 0.044)], 12)
    ring(g, "Iron", gold, 0, 0, 0.015, 0.064, 0.003, 12)
    sign(g, "sauce", 0, -0.07, 0.096, 0.071, 0.062)
    rod(g, "Iron", black, (-0.023, 0, 0.184), (-0.09, 0.005, 0.207), 0.009, 7)

    rod(g, "Iron", steel, (0.058, 0, 0.145), (0.102, 0, 0.138), 0.008, 6)
    rod(g, "Iron", steel, (0.097, 0, 0.135), (0.099, 0, 0.042), 0.008, 6)
    rod(g, "Iron", steel, (0.099, 0, 0.042), (0.062, 0, 0.043), 0.008, 6)
