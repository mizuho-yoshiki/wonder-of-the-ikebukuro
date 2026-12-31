"""Equinia Ikebukuro. O follows the side lane. f turns onto Azalea-dori.

Proportions come from the front view, scaled between PLATEAU corners.
The shop fit-out, samples and the insides of the stairwells are estimates.
"""

from math import cos, pi, sin, tau
from model import (
    O,
    artuv,
    box,
    bar,
    ellipse,
    grid,
    instance,
    letters,
    pane,
    path,
    rod,
    section,
    shade,
    sign,
    source,
    turn,
)
from architecture import (
    W,
    H,
    alu,
    steel,
    warm,
    day,
    wall,
    plinth,
    seal,
    room,
    light,
    frame,
    plaque,
    window,
    entry,
    blade,
    storeys,
    vent,
    drainage,
    staff,
    meter,
    lift,
)
from fittings import cup_stack
from bank_fittings import cashpoint
from service_tools import receipt, pinpad
from city_bakery import espresso_set

f, width = frame(1)
black = 0x282629
iron = 0x414345
white = 0xEFE9DC
ink = 0x332822
bronze = 0x907353
stone = 0xA99686
walnut = 0x895337
honey = 0xB38559
steelblue = 0x44505B
lobby = 0xECE4D6
level = 0.054


def service():
    section("E01 • tile joints on the lane and see-through garage gate")
    storeys(O, W, 3.734, 7, 6, 0xD8D5C9, 0x93958E, "dark", 0.31, 0.31)
    # The cafe counter runs up the other side of this wall.
    wall(O, 0, W, 0xBEBCB0, 2.905, 3.736, 0.005, 0.085)
    for a, b in [(0, 4.912), (9.297, 17.643)]:
        wall(O, a, b, 0xCECCC2, -0.2, 2.909, 0.005, 0.11)
        plinth(O, a, b, 0x807A70, -0.021, 0.156)
        seal(O, a, b, 0.179, 3.706, 0.004, 0x938E83, 0.402, 0.217)
    for x in (0.274, 10.842, 16.581):
        drainage(O, x, -0.092, 3.745)
    for x in (1.41, 2.934):
        vent(O, x, -0.023, 1.567, 1.199, 2.033, 25)
    staff(O, 11.218, 12.428, -0.051, 0x68645F, 2.583, "private", True)
    meter(O, 10.036, -0.031, 1.658, 1)
    staff(O, 14.175, 15.449, -0.056, 0x6A6560, 2.42, "service")
    for x, w in [(11.817, 1.87), (14.899, 2.376)]:
        box(O, "Iron", steel, x, -0.326, 2.736, w, 0.864, 0.115, 0.01)
        light(O, x, -0.214, 2.678, 12)
    # Rolling slats with real gaps. They stop before the ramp recess.
    room(O, 4.889, 9.325, 5.863, 2.931, 0.03, 0.706, 0x73706E, 0x98948B, 0x494440, 0x99968A)
    for x in (5.101, 9.126):
        box(O, "Iron", alu, x, 0.21, 1.47, 0.126, 0.091, 2.92)
        box(O, "Wall", 0x8B877C, x, 0.539, 0.379, 0.296, 0.376, 0.725, 0.022)
    for j in range(29):
        box(O, "Iron", steel, 7.107, 0.191, 0.072 + j * 0.094, 4.008, 0.063, 0.026)
    for x in (5.561, 6.592, 7.622, 8.653):
        box(O, "Iron", steel, x, 0.209, 1.388, 0.018, 0.022, 2.698)
    box(O, "Iron", iron, 7.107, 0.185, 2.804, 4.141, 0.147, 0.219)
    for x in (6.048, 8.166):
        box(O, "Glow", day, x, 2.509, 2.912, 0.131, 1.428, 0.033)
    # Corner is light opaque backing behind narrow glass mullions, not another door.
    wall(O, 17.64, W, 0xE1DCC9, -0.2, 2.962, 0.177, 0.071)
    window(O, 17.678, W - 0.023, 5, 0.041, 0.119, 2.94, iron)
    for i, (name, h) in enumerate([("sbiBox", 1.324), ("ecc", 2.547)]):
        plaque(O, name, 19.264, -0.039, h, 2.923, 0.702, "Print", iron, 0.041, 0.039)
    for x in (17.681, W - 0.034):
        box(O, "Iron", iron, x, 0.018, 1.827, 0.099, 0.172, 3.871)


def tower():
    section("E02 • sunken silver reflective strips and white upper tower")
    wall(f, 0.009, width, iron, 2.912, 7.94, 0.123, 0.14)
    for lo, hi in [(2.925, 3.74), (3.769, 4.687), (4.719, 6.99), (7.012, 7.921)]:
        # Separate mullions and reflective thin back pans.
        window(f, 0.056, width - 0.049, 17, 0.018, lo, hi, iron, glass=0xA0BFC4, slim=0.049)
        for i in range(17):
            val = [0x737A78, 0xA5A192, 0x8D918D, 0x9A9C97][(i * 7 + int(hi)) % 4]
            pane(f, "Iron", val, 0.58 + i * 1.046, 0.102, (lo + hi) / 2, 0.997, hi - lo - 0.071)
    letters(f, "EQUINIA", 15.452, -0.085, 4.275, 3.413, 0.487, 0xC4C6BE, 0.039, "Iron")
    # Reflected sky varies with the direction of the camera. The opaque
    # panels above are faced with smaller ceramic tiles.
    course = (H - 7.945) / 6
    for j in range(6):
        z = 7.945 + j * course
        wall(f, 0.005, width, 0xCBCAC4, z, z + 0.738, -0.067, 0.217)
        wall(f, 0.005, width, 0xCFCCC5, z + 2.404, z + course, -0.067, 0.217)
        wall(f, 0, 0.871, 0xC9C8C1, z + 0.736, z + 2.41, -0.067, 0.217)
        wall(f, 12.011, width, 0xCDCBC7, z + 0.736, z + 2.41, -0.067, 0.217)
        wall(f, 0.87, 12.015, 0x706B60, z + 0.734, z + 2.41, 0.34, 0.036)
        window(f, 0.883, 11.975, 11, 0.216, z + 0.766, z + 2.399, steel, glass=0xA7BDC1)
        for x in (0.836, 12.044):
            box(f, "Wall", 0xB9B7AC, x, 0.109, z + 1.566, 0.076, 0.408, 1.641)
        for h in (z + 0.714, z + 2.425):
            box(f, "Iron", steel, 6.447, 0.078, h, 11.212, 0.439, 0.056)
        for h in (z + 0.031, z + 0.358, z + 0.662, z + 2.522, z + 2.93):
            pane(f, "Wall", 0x9B9A96, width / 2, -0.071, h, width, 0.011)
        for r, c, d in [(0.242, steel, -0.092), (0.194, iron, -0.117), (0.16, 0x53524F, -0.132)]:
            rod(f, "Iron", c, (13.047, d, z + 1.844), (13.047, d + 0.035, z + 1.844), r, 20)
        for v in (-0.088, -0.044, 0, 0.044, 0.088):
            box(f, "Iron", steel, 13.047, -0.144, z + 1.844, 0.272, 0.02, 0.014)
    for x in (14.275, 16.829):
        box(f, "Wall", 0x999A93, x, -0.075, (7.949 + H) / 2, 0.018, 0.022, H - 7.949)
    for x in (0.123, width - 0.153):
        box(f, "Iron", steel, x, -0.095, (7.949 + H) / 2, 0.136, 0.126, H - 7.949)
    box(f, "Wall", iron, width / 2, -0.016, H - 0.088, width, 0.353, 0.174)
    for u, h, title in [(2.237, 4.192, "sbiBox"), (5.12, 4.248, "taka")]:
        blade(f, title, u, -0.455, h, 0.77, 0.326, iron)


def stool():
    # Square metal footrest wraps the legs. Nothing trails into the aisle.
    for a in [-1, 1]:
        for b in [-1, 1]:
            bar(O, "Iron", iron, (a * 0.166, b * 0.166, 0.684), (a * 0.201, b * 0.201, 0.013), 0.025)
            box(O, "Object", black, a * 0.201, b * 0.201, 0.011, 0.031, 0.031, 0.022)
        for h, dist in [(0.263, 0.188), (0.633, 0.171)]:
            box(O, "Iron", steel, a * dist, 0, h, 0.019, dist * 2, 0.027)
            box(O, "Iron", steel, 0, a * dist, h, dist * 2, 0.019, 0.027)
    box(O, "Oak", honey, 0, 0, 0.715, 0.362, 0.397, 0.063, 0.018)
    shade(O, 0, 0, 0, 0.417, 0.441)


def pack(col):
    tone = [0xD4A445, 0x915C58, 0x569991][col]
    box(O, "Object", tone, 0, 0, 0.098, 0.122, 0.084, 0.196, 0.014)
    sign(O, "bag" + str(col), 0, -0.043, 0.107, 0.11, 0.143)
    for m in [-1, 1]:
        bar(O, "Object", tone, (-0.055, m * 0.029, 0.185), (0.055, m * 0.029, 0.185), 0.023)
    box(O, "Object", tone, 0, 0, 0.207, 0.124, 0.018, 0.033, 0.002)
    box(O, "Iron", 0xD4B774, 0, 0, 0.203, 0.136, 0.022, 0.009)


def wares(s):
    # In the left bay there is a short free standing shelf and fine canisters
    # behind it. The latter can be reached from the entrance aisle.
    box(s, "Oak", 0x61412C, 0, 0.235, 1.18, 1.626, 0.062, 2.36)
    box(s, "Oak", walnut, 0, 0.011, 0.236, 1.61, 0.41, 0.427, 0.013)
    for j in [-1, 1]:
        box(s, "Oak", 0x835038, j * 0.404, -0.21, 0.236, 0.794, 0.024, 0.412, 0.008)
        box(s, "Iron", steel, j * 0.088, -0.227, 0.37, 0.102, 0.015, 0.021)
        box(s, "Iron", iron, j * 0.796, -0.011, 1.377, 0.031, 0.413, 1.898)
    for i in range(5):
        z = 0.481 + 0.354 * i
        box(s, "Oak", honey, 0, -0.008, z - 0.015, 1.594, 0.425, 0.03, 0.004)
        for j in range(7):
            x = (j - 3) * 0.21
            if i in (2, 4):
                turn(
                    s,
                    "Iron",
                    [0xAF492B, 0x497970, steel, 0x977242][(i + j) % 4],
                    x,
                    -0.107,
                    z,
                    [(0.048, 0), (0.052, 0.035), (0.052, 0.169), (0.057, 0.181)],
                    12,
                )
                turn(s, "Lacquer", black, x, -0.107, z + 0.18, [(0.056, 0), (0.054, 0.023)], 12)
                box(s, "Object", white, x, -0.159, z + 0.115, 0.051, 0.015, 0.053)
            elif j != 1 or i != 1:
                index = (i + j // 3) % 3
                instance("Bags " + str(index), s.at(x, -0.112, (i - j % 4) * 0.019, z), lambda: pack(index))
            box(s, "Wall", white, x, -0.224, z - 0.018, 0.096, 0.014, 0.028)
        box(s, "Glow", warm, 0, -0.177, z + (0.330 if i == 4 else 0.318), 1.551, 0.028, 0.013)
    box(s, "Oak", honey, 0, -0.004, 2.261, 1.61, 0.433, 0.056, 0.006)


def pastry(i):
    if i:
        turn(O, "Object", 0xAC531F, 0, 0, 0, [(0.036, 0), (0.044, 0.039), (0.047, 0.045), (0.028, 0.063)], 12)
        for j in range(5):
            ellipse(
                O,
                "Object",
                0x533221,
                0.023 * cos(j * 1.27),
                0.023 * sin(j * 1.27),
                0.056,
                0.014,
                0.012,
                0.013,
                7,
            )
    else:
        for i in range(4):
            turn(O, "Object", [0x9E603A, 0xFBE8C1][i % 2], 0, 0, i * 0.012, [(0.051, 0), (0.052, 0.012)], 12)
        ellipse(O, "Object", 0xBD2F2A, 0.016, 0, 0.058, 0.044, 0.038, 0.045, 9)


def case(g):
    # The glass stops above the counter and before the register.
    box(g, "Iron", iron, 0, 0, 0.044, 1.17, 0.609, 0.088, 0.012)
    for j in range(3):
        z = 0.095 + 0.16 * j
        box(g, "Lacquer", black, 0, 0, z - 0.009, 1.106, 0.55, 0.018, 0.004)
        for k in range(2):
            x = (k - 0.5) * 0.526
            box(g, "Iron", steel, x, 0, z + 0.004, 0.492, 0.417, 0.008, 0.003)
            typ = (j + k) % 2
            for row in range(2):
                for i in range(3 if j != 1 or row else 2):
                    instance(
                        "Sweet " + str(typ),
                        g.at(x + (i - 1) * 0.137, (row - 0.5) * 0.177, (i + row) * 0.22, z + 0.008),
                        lambda: pastry(typ),
                    )
            box(g, "Iron", ink, x, -0.231, z + 0.024, 0.113, 0.032, 0.047, 0.002)
            # Marks are ingredient and price lines, not the menu next door.
            for u in range(3):
                pane(g, "Object", white, x, -0.248, z + 0.015 + 0.011 * u, 0.086 - 0.012 * u, 0.003)
        box(g, "Glow", warm, 0, -0.228, z + 0.137, 1.073, 0.032, 0.011)
    for u in [-1, 1]:
        box(g, "Case", 0xCEE1E3, u * 0.569, 0, 0.32, 0.007, 0.58, 0.528)
        for v in [-1, 1]:
            box(g, "Iron", iron, u * 0.562, v * 0.282, 0.328, 0.017, 0.028, 0.519)
    box(g, "Case", 0xD0E7DE, 0, 0, 0.587, 1.146, 0.58, 0.009)
    box(g, "Case", 0xCADED8, 0, -0.289, 0.326, 1.13, 0.009, 0.504)
    for z in (0.079, 0.571):
        box(g, "Iron", iron, 0, -0.289, z, 1.159, 0.019, 0.032)
    box(g, "Iron", black, 0, -0.208, 0.553, 1.105, 0.107, 0.018)


def finish_coffee():
    section("E04a • staff access, service station and pendant light pool")
    # Recessed work-room door and a continuous skirting. Nothing blocks the staff aisle.
    wall(f, 1.018, 2.069, ink, 0.054, 2.241, 7.759, 0.095, "Oak")
    wall(f, 1.064, 2.021, walnut, 0.063, 2.194, 7.752, 0.032, "Oak")
    plaque(f, "serviceStaff", 1.542, 7.715, 1.502, 0.395, 0.084, "Print", bronze, 0.039, 0.006)
    rod(f, "Iron", alu, (1.857, 7.672, 0.893), (1.857, 7.672, 1.219), 0.018)
    for z in (0.921, 1.194):
        rod(f, "Iron", alu, (1.857, 7.668, z), (1.857, 7.76, z), 0.014)
    for j in range(3):
        x = 2.403 + 0.851 * j
        box(f, "Oak", ink, x, 7.793, 1.949, 0.759, 0.153, 1.016, 0.013)
        sign(f, "hill" + str(j), x, 7.712, 1.949, 0.697, 0.921)
        light(f, x, 7.429, 2.92, 8, warm, 0.043)
    for y in (5.922, 7.189):
        rod(f, "Iron", black, (4.387, y, 2.221), (4.387, y, 2.923), 0.009)
        turn(
            f,
            "Iron",
            black,
            4.387,
            y,
            2.101,
            [(0.185, 0), (0.187, 0.072), (0.061, 0.216), (0.043, 0.231)],
            16,
        )
        turn(f, "Glow", 0xF7C681, 4.387, y, 2.085, [(0.155, 0), (0.172, 0.021)], 16)
        source(f, 4.387, y, 2.049, (4.387, y, 0.83), 9, 0.31)
    # Secondary hand-off counter with dispensers and the steel rinse basin.
    for j, x in enumerate((0.435, 0.713)):
        turn(
            f,
            "Iron",
            steel,
            x,
            2.796,
            1.001,
            [(0.096, 0), (0.089, 0.214), (0.043, 0.274), (0.042, 0.316)],
            12,
        )
        rod(f, "Iron", black, (x - 0.094, 2.796, 1.332), (x + 0.049, 2.796, 1.332), 0.018)
        rod(f, "Iron", black, (x, 2.796, 1.297), (x, 2.796, 1.339), 0.034)
    for i in range(3):
        cup_stack(f, 0.379 + i * 0.149, 3.263, 1.001, 4 + i, white)
    box(f, "Iron", iron, 0.628, 6.291, 1.006, 0.584, 0.717, 0.022, 0.009)
    box(f, "Iron", steel, 0.603, 6.312, 1.023, 0.426, 0.565, 0.02, 0.009)
    box(f, "Wall", 0x45464B, 0.603, 6.312, 1.034, 0.381, 0.521, 0.006)
    path(
        f,
        "Iron",
        alu,
        [
            (0.305, 6.362, 1.001),
            (0.305, 6.362, 1.372),
            (0.398, 6.362, 1.413),
            (0.558, 6.362, 1.413),
            (0.569, 6.362, 1.342),
        ],
        0.018,
    )
    box(f, "Iron", iron, 1.473, 3.586, 2.885, 1.719, 0.059, 0.074)
    for x in (0.647, 1.419, 2.276):
        rod(f, "Iron", black, (x, 3.586, 2.702), (x, 3.586, 2.897), 0.049)
        rod(f, "Glow", warm, (x, 3.586, 2.689), (x, 3.586, 2.703), 0.036)
    # Staff side remains free for the ticket printer and card reader.
    for i, col in enumerate((iron, 0xDDDBC7)):
        x = 1.973 + i * 0.197
        turn(f, "Lacquer", col, x, 6.779, 1.001, [(0.066, 0), (0.077, 0.137), (0.066, 0.174)], 12)
        turn(f, "Iron", steel, x, 6.779, 1.175, [(0.069, 0), (0.063, 0.037)], 12)
        path(
            f,
            "Iron",
            bronze,
            [(x, 6.721, 1.031), (x, 6.661, 1.058), (x, 6.661, 1.145), (x, 6.72, 1.158)],
            0.009,
        )


def coffee():
    section("E03 • Starbucks Coffee, left bay. Product display and roast counter")
    room(f, 0.133, 5.728, 7.933, 2.924, level, 0.527, 0xA58F78, 0xBBA38D, 0x80634A, 0x6E5341)
    wall(f, 0.146, 1.978, 0x342F2C, 0, 2.889, 0.164, 0.116)
    for x in (0.353, 0.935, 1.517):
        box(f, "Glow", warm, x, 0.117, 0.192, 0.472, 0.033, 0.014)
        box(f, "Iron", 0x936642, x, 0.127, 0.254, 0.473, 0.028, 0.086)
    window(f, 0.148, 1.906, 3, 0.037, 0.12, 2.914, iron, glass=0xC3D3CB)
    box(f, "Iron", iron, 1.927, 0.313, 1.478, 0.141, 0.699, 2.913)
    wall(f, 0.082, 5.786, steelblue, 2.923, 3.749, -0.127, 0.22, "Iron")
    letters(f, "STARBUCKS COFFEE", 2.968, -0.156, 3.338, 5.104, 0.376, 0xF5F1E5, 0.031)
    window(f, 2.001, 2.969, 1, 0.674, 0.103, 2.891, steel)
    entry(f, 2.981, 4.689, 0.696, 2.873, iron, film=True)
    window(f, 4.703, 5.647, 1, 0.674, 0.101, 2.891, steel)
    for d in [0.048, 0.179, 0.305, 0.445, 0.569]:
        box(f, "Iron", iron, 5.636, d, 1.446, 0.099, 0.07, 2.936)
    # Lit disk seen from the bus stop. Support from the soffit.
    for x in (5.051, 5.307):
        rod(f, "Iron", black, (x, 0.772, 2.151), (x, 0.772, 2.93), 0.009)
    rod(f, "Iron", black, (5.179, 0.719, 1.827), (5.179, 0.827, 1.827), 0.365, 28)
    grid(
        "Lit",
        0xFFFFFF,
        28,
        1,
        lambda u, t: f(
            5.179 + (0.355 - 0.354 * t) * cos(u * tau), 0.715, 1.827 + (0.355 - 0.354 * t) * sin(u * tau)
        ),
        uvfn=lambda u, t: artuv(
            "cafeMark", 0.5 + (0.499 - 0.498 * t) * cos(u * tau), 0.5 + (0.499 - 0.498 * t) * sin(u * tau)
        ),
    )
    # Tilted sandwich board, wholly to the right of the two door leaves.
    g = f.at(5.163, 0.227, -0.116, level)
    for s in [-1, 1]:
        for d in [-1, 1]:
            bar(g, "Iron", black, (s * 0.269, d * 0.185, 0.015), (s * 0.269, 0, 0.96), 0.028)
        box(g, "Iron", black, s * 0.269, 0, 0.281, 0.024, 0.261, 0.025)
    for d in [-1, 1]:
        box(g, "Iron", black, 0, d * 0.077, 0.575, 0.536, 0.039, 0.778, 0.009, d * 0.186)
        box(g, "Iron", black, 0, d * 0.152, 0.177, 0.548, 0.036, 0.037)
    sign(g, "ad", 0, -0.101, 0.575, 0.492, 0.729, "Lit", -0.186)
    box(f, "Twill", 0x5E4C3E, 3.846, 1.282, 0.064, 1.664, 1.08, 0.02)
    for x in (2.451, 3.836, 5.109):
        light(f, x, 0.354, 2.919, 11, day)
    wares(f.at(0.517, 1.365, pi / 2, level))
    finish_coffee()
    for j in range(11):
        wood = [0x865438, 0x855136, 0x986345, 0x89573D][j % 4]
        box(f, "Oak", wood, 5.612, 1.145 + 0.377 * j, 1.482, 0.045, 0.372, 2.838)
    # Counter seats on the right when entering. The work surface projects
    # past the legs, and the last chair has clearance at the turn.
    box(f, "Oak", honey, 5.328, 3.034, 1.089, 0.51, 3.738, 0.078, 0.014)
    for y in (1.237, 3.681, 4.781):
        box(f, "Iron", iron, 5.381, y, 0.555, 0.291, 0.061, 1.002)
    for j in range(5):
        instance(
            "Oak stools", f.at(4.769 + (j % 3) * 0.018, 1.533 + 0.749 * j, (-1) ** j * 0.07, level), stool
        )
    r = f.at(5.561, 3.181, -pi / 2)
    plaque(r, "blend", 0, -0.012, 1.909, 2.896, 1.321, "Print", walnut, 0.042, 0.019)
    for j in (1.806, 3.292, 4.447):
        box(f, "Iron", black, 5.557, j, 1.202, 0.068, 0.148, 0.101, 0.007)
        for k in [-1, 1]:
            box(f, "Object", white, 5.521, j + k * 0.037, 1.201, 0.012, 0.039, 0.061)
    section("E04 • coffee bar, bags, two-group head, cold case and serving aisle")
    # Along the left wall. Local u = towards the back, +d = barista side.
    p = f.at(2.177, 4.513, pi / 2)
    for i, x in enumerate((0.391, 2.177)):
        w = 0.673 if i == 0 else 0.768
        box(f, "Oak", walnut, x + (0.203 if not i else 0), 4.635, 0.496, w, 4.823, 0.882, 0.009)
        box(f, "Lacquer", 0xC6AF8D, x + (0.203 if not i else 0), 4.635, 0.968, w + 0.051, 4.864, 0.066, 0.009)
    # The gap between opposing worktops is 0.813 m. Front end opens for staff.
    espresso_set(f.at(0.593, 4.973, pi / 2), 1.001)
    case(p.at(-1.606, -0.026, 0, 1.001))
    pinpad(p, -0.692, -0.249, 1.001)
    receipt(p, -0.415, 0.174, 1.001, 0.07, black)
    box(p, "Iron", black, -0.72, 0.092, 1.117, 0.09, 0.119, 0.232, 0.009)
    box(p, "Lacquer", 0x303534, -0.72, 0.13, 1.289, 0.39, 0.075, 0.26, 0.019, -0.158)
    pane(p, "Wall", 0x566B66, -0.72, 0.088, 1.288, 0.354, 0.219, -0.158)
    for i in range(3):
        cup_stack(p, -0.169 + i * 0.121, 0.084, 1.001, [5, 8, 4][i], white)
    plaque(p, "pickup", 0.667, -0.403, 0.854, 0.531, 0.117, "Print", black, 0.039, 0.01)
    for j in range(3):
        plaque(
            f.at(0.314, 3.319 + j * 1.075, pi / 2),
            "cafeMenu",
            0,
            -0.051,
            2.241,
            1.009,
            0.651,
            "Lit",
            iron,
            0.094,
            0.014,
        )
    for x in (1.463, 3.684, 5.168):
        for y in (1.883, 3.665, 5.794, 7.081):
            light(f, x, y, 2.922, 19)
    for i in (0, 1):
        s = f.at(4.387, 5.922 + i * 1.267, 0, level)
        turn(s, "Iron", black, 0, 0, 0, [(0.181, 0), (0.181, 0.023), (0.038, 0.047), (0.038, 0.7)], 16)
        turn(s, "Oak", honey, 0, 0, 0.692, [(0.327, 0), (0.331, 0.038), (0.325, 0.05)], 24)
        for a in (-1, 1):
            instance("Oak stools", s.at(a * 0.539, 0, a * 0.127), stool, (1.0, 1.0, 0.65))


def bank():
    section("E05 • 24h cash lobby. Financial centre reception upstairs")
    room(
        f, 5.731, 9.555, 9.342, 2.922, level, 0.469, 0xB58D69, 0xF2E3C7, 0xCDB590, white, well=(3.987, 5.901)
    )
    plaque(f, "sbi", 7.655, -0.134, 3.345, 3.604, 0.73, "Lit", iron, 0.200, 0.047)
    for x in (5.798, 9.501):
        box(f, "Iron", iron, x, 0.282, 1.426, 0.156, 0.71, 2.991, 0.008)
    for x in (6.356, 8.913):
        window(f, x - 0.452, x + 0.452, 1, 0.586, 0.08, 2.824, steel)
        light(f, x, 0.171, 2.92, 13, day)
    entry(f, 6.82, 8.45, 0.609, 2.686, alu)
    for x in (7.229, 8.046):
        sign(f, "sash", x, 0.587, 1.242, 0.739, 0.144)
    sign(f, "guide", 7.225, 0.587, 0.921, 0.61, 0.223)
    for k, x, z, w, h in [
        ("sbiForm", 6.354, 1.812, 0.823, 0.964),
        ("seven", 6.355, 0.865, 0.821, 0.291),
        ("notice", 8.917, 1.313, 0.756, 1.11),
    ]:
        plaque(f, k, x, 0.511, z, w, h, "Print", alu, 0.089, 0.012)
    # Diagonal tiled inlay is visible between the safety stripes.
    for j in range(3):
        for k in range(3):
            box(
                f.at(7.039 + 0.625 * j, 1.061 + 0.626 * k, pi / 4),
                "Wall",
                0xA77E60,
                0,
                0,
                0.055,
                0.43,
                0.43,
                0.004,
            )
    # Two grey machines against the left wall, facing across the room.
    for y in (2.089, 3.537):
        instance("7Bank", f.at(6.369, y, pi / 2, level), lambda: cashpoint(0xC84623))
    for y in (1.48, 2.813, 4.156):
        box(f, "Wall", 0xA59E8A, 6.514, y, 0.652, 1.183, 0.048, 1.203, 0.009)
        box(f, "Case", 0xADCEC9, 6.674, y, 1.498, 0.825, 0.029, 0.494, 0.006)
    box(f, "Iron", iron, 6.272, 2.788, 2.344, 0.611, 3.072, 0.349)
    plaque(f.at(6.599, 2.806, pi / 2), "seven", 0, -0.062, 2.344, 1.19, 0.274, "Lit", steel, 0.094, 0.017)
    # The upper stair is behind a glazed separator, with space to turn at its foot.
    wall(f, 5.853, 7.503, 0x85543B, 0.048, 2.927, 4.479, 0.235, "Oak")
    plaque(f, "guide", 6.686, 4.416, 1.642, 1.138, 0.356, "Lit", iron, 0.061, 0.015)
    for j in range(12):
        y = 4.268 + 0.277 * j
        h = level + 0.168 * (j + 1)
        box(f, "Wall", 0xAD9B85, 8.419, y, h - 0.128, 1.864, 0.277, 0.256)
        box(f, "Iron", steel, 8.419, y - 0.109, h + 0.003, 1.838, 0.041, 0.006)
    for x in (7.575, 9.282):
        path(f, "Iron", bronze, [(x, 3.791, 0.983), (x, 4.133, 0.983), (x, 7.444, 2.999)], 0.026)
        for t in [-1, 1, 5, 9, 11]:
            d = 4.268 + 0.277 * t
            rod(
                f,
                "Iron",
                alu,
                (x, d, level + (t + 1) * 0.168),
                (x, d, 0.983 + max(0, d - 4.133) * 0.609),
                0.018,
            )
    # Turning landing and return flight to the first upper storey. Both flights
    # remain behind the glass. Keep the undercroft above the ATM head clear.
    # The two flights have different tread depths. Bridge the last 138.5 mm
    # on the up side, without projecting over the first step of the return.
    box(f, "Wall", 0x9F9180, 7.639, 8.422, 1.955, 3.593, 1.66, 0.23)
    box(f, "Wall", 0x9F9180, 8.419, 7.52275, 1.955, 1.864, 0.1385, 0.23)
    for x in (7.575, 9.282):
        rod(f, "Iron", bronze, (x, 7.444, 2.999), (x, 7.954, 2.999), 0.026)
        rod(f, "Iron", alu, (x, 7.932, 2.07), (x, 7.932, 2.999), 0.018)
    for j in range(10):
        y = 7.452 - 0.28 * j
        h = 2.070 + (j + 1) * 0.168
        box(f, "Wall", 0xAD9B85, 6.666, y, h - 0.104, 1.581, 0.28, 0.208)
        box(f, "Iron", steel, 6.666, y + 0.117, h + 0.003, 1.55, 0.042, 0.006)
    for x in (5.971, 7.352):
        path(f, "Iron", bronze, [(x, 8.001, 2.991), (x, 7.592, 2.991), (x, 4.792, 4.671)], 0.026)
        for t in (0, 4, 8, 9):
            y = 7.452 - 0.28 * t
            rod(f, "Iron", alu, (x, y, 2.07 + (t + 1) * 0.168), (x, y, 2.991 + (7.592 - y) * 0.6), 0.018)
    box(f, "Wall", lobby, 6.666, 4.391, 3.676, 1.581, 0.802, 0.147)
    for x in (6.709, 8.549):
        for y in (1.164, 2.742, 3.773):
            light(f, x, y, 2.921, 25, day)
    light(f, 8.349, 6.148, 5.898, 67, day)
    box(f, "Oak", 0x9A7051, 7.64, 3.313, 2.408, 3.635, 0.12, 0.079)
    for x in (6.21, 7.637, 9.041):
        rod(f, "Iron", iron, (x, 3.313, 2.439), (x, 3.313, 2.923), 0.013)
    box(f, "Glow", warm, 7.64, 3.31, 2.379, 3.49, 0.07, 0.04)


def lobby_doors():
    section("E08 • tile reveals, dark vestibule and mail")
    wall(f, 12.128, 13.122, 0xC4AC99, -0.2, 2.943, 0.031, 0.21)
    box(f, "Iron", iron, 13.102, 0, 1.418, 0.111, 0.281, 3.108)
    room(f, 13.136, 15.473, 7.944, 2.919, level, 0.282, 0x5E5752, lobby, 0x968C7F, white)
    entry(f, 13.326, 15.311, 1.739, 2.74, iron, film=True)
    for x in (13.251, 15.369):
        box(f, "Iron", iron, x, 1.724, 1.444, 0.13, 0.172, 2.868)
    for x in (13.727, 14.861):
        for y in (0.642, 2.433, 5.098, 7.198):
            light(f, x, y, 2.917, 17, day)
    # Letter slots face the inside of the glazed lobby.
    r = f.at(15.201, 4.208, -pi / 2)
    box(r, "Iron", iron, 0, 0.069, 1.353, 3.628, 0.207, 1.467)
    for j in range(5):
        for k in range(6):
            x, y = (j - 2) * 0.691, 0.774 + k * 0.224
            box(r, "Iron", black, x, -0.057, y, 0.684, 0.052, 0.217, 0.005)
            box(r, "Iron", steel, x, -0.089, y + 0.016, 0.576, 0.027, 0.058, 0.004)
            box(r, "Object", lobby, x + 0.143, -0.106, y + 0.014, 0.167, 0.013, 0.036)
            rod(r, "Iron", alu, (x - 0.29, -0.077, y - 0.054), (x - 0.29, -0.108, y - 0.054), 0.019)
    lift(f, 14.284, 7.772, 0x665950, 1.387)
    plaque(
        f.at(13.274, 3.829, pi / 2), "floors", 0, -0.119, 1.511, 1.042, 1.581, "Print", bronze, 0.191, 0.023
    )
    plaque(f, "equi", 14.356, -0.101, 3.314, 2.262, 0.394, "Lit", iron, 0.268, 0.029)
    wall(f, 15.451, width, lobby, -0.144, 2.933, 0.213, 0.229)
    window(f, 15.524, width - 0.063, 4, 0.041, 0.132, 2.919, iron)
    for j in (0, 1, 2):
        x = 15.836 + j * 0.581
        box(f, "Iron", iron, x, 0.129, 1.548, 0.48, 0.095, 2.641)
        for i, name in enumerate(
            (["equi", "seven", "sbiForm"], ["taka", "ecc", "equi"], ["cafeMark", "sbi", "ecc"])[j]
        ):
            plaque(f, name, x, -0.027, 0.913 + 0.473 * i, 0.361, 0.291, "Print", alu, 0.112, 0.012)
    for x in (5.748, 9.53, 13.097, 15.463, width - 0.062):
        box(f, "Iron", iron, x, -0.041, 1.942, 0.118, 0.201, 3.849)


def set_meal(k):
    tray = ink if k != 2 else black
    box(O, "Lacquer", tray, 0, 0, 0.009, 0.368, 0.268, 0.018, 0.006)
    for s in (-1, 1):
        box(O, "Lacquer", 0xA44728, 0, s * 0.129, 0.021, 0.368, 0.009, 0.009, 0.002)
    # Separate ceramic pedestal, rising wall and rolled rim.
    x = -0.071
    turn(
        O,
        "Object",
        [0x486270, 0x9D4734, 0xE9DCBC][k],
        x,
        0.009,
        0.018,
        [
            (0.046, 0),
            (0.044, 0.011),
            (0.081, 0.047),
            (0.086, 0.073),
            (0.088, 0.076),
            (0.081, 0.079),
            (0.073, 0.064),
            (0.043, 0.021),
        ],
        18,
        False,
    )
    if k != 1:
        for i in range(8):
            r = 0.065 - 0.0059 * i
            chain = [
                (
                    x + r * cos(j * tau / 14),
                    0.009 + r * sin(j * tau / 14),
                    0.09 + i * 0.00138 + 0.003 * sin(j * 0.727 + i),
                )
                for j in range(15)
            ]
            path(O, "Object", 0xAC8E61, chain, 0.0045, 5)
    else:
        ellipse(O, "Object", 0xE4D1A2, x, 0.009, 0.094, 0.147, 0.141, 0.046, 13)
    for i in range(6):
        h = i * 2.48
        ellipse(
            O,
            "Object",
            [0x658642, 0xCB7A3D, 0x956024][i % 3],
            x + 0.033 * cos(h),
            0.009 + 0.029 * sin(h),
            0.109 + 0.002 * i,
            0.04,
            0.026,
            0.017,
        )
    # Small side dish sits beside the bowl. No floating samples over a printed card.
    turn(
        O,
        "Lacquer",
        [0xCCA97F, 0x3A3734, 0x446870][k],
        0.099,
        -0.019,
        0.018,
        [(0.052, 0), (0.063, 0.016), (0.069, 0.032), (0.068, 0.039), (0.061, 0.033), (0.051, 0.022)],
        14,
    )
    for j in range(3):
        a = 0.447 * j - 0.186
        g = O.at(0.066 + 0.031 * j, -0.019, a, 0.065)
        ellipse(g, "Object", 0xC78840, 0, 0, 0, 0.032, 0.089, 0.029)
        box(g, "Object", 0xDA633A, 0, 0.046, 0.004, 0.017, 0.044, 0.012, 0.003)
    turn(O, "Object", ink, 0.128, 0.087, 0.018, [(0.029, 0), (0.037, 0.036), (0.034, 0.045)], 12)
    turn(O, "Object", 0x936241, 0.128, 0.087, 0.063, [(0.031, 0), (0.031, 0.002)], 12)


def showcase():
    section("E06 • Takadaya. Six shelves under separate lamps")
    # Keep the case, side glass and frame out of the 894 mm approach.
    f = frame(1)[0].at(0.088, 0)
    x = 11.619
    wall(f, 11.087, 12.155, 0xCDB28E, -0.19, 0.334, 0.012, 0.661)
    seal(f, 11.101, 12.118, 0.011, 0.331, 0.011, 0x977956, 0.209, 0.267)
    wall(f, 11.099, 12.142, lobby, 0.329, 2.909, 0.577, 0.102)
    for j in [-1, 1]:
        for k in (0, 1):
            box(f, "Iron", bronze, x + j * 0.504, 0.027 + 0.534 * k, 1.624, 0.031, 0.027, 2.599)
        box(f, "Case", 0xE2ECE4, x + j * 0.492, 0.296, 1.604, 0.009, 0.553, 2.511)
    box(f, "Case", 0xDFE8E3, x, 0.024, 1.626, 0.972, 0.009, 2.568)
    for j in range(6):
        h = 0.393 + 0.421 * j
        box(f, "Case", 0xD3E4E0, x, 0.277, h - 0.009, 0.963, 0.461, 0.018, 0.004)
        box(f, "Iron", bronze, x, 0.051, h - 0.012, 0.965, 0.022, 0.028)
        for s in [-1, 1]:
            box(f, "Iron", bronze, x + s * 0.39, 0.412, h - 0.031, 0.036, 0.37, 0.031)
        box(f, "Glow", warm, x, 0.167, h - 0.029, 0.739, 0.026, 0.023)
        source(f, x, 0.219, h + 0.347, (x, 0.311, h + 0.071), 3.1, 0.67, length=0.173)
        if j == 5:
            for k, c in enumerate([0x3F5238, 0x916037, 0x354030, 0x6D271C]):
                u = x + (k - 1.5) * 0.16
                z = h + 0.01
                box(f, "Oak", walnut, u, 0.309, h + 0.005, 0.137, 0.184, 0.01, 0.002)
                turn(
                    f,
                    "Lacquer",
                    c,
                    u,
                    0.309,
                    z,
                    [(0.057, 0), (0.056, 0.168), (0.022, 0.209), (0.021, 0.282)],
                    14,
                )
                turn(f, "Iron", bronze, u, 0.309, z + 0.28, [(0.022, 0), (0.022, 0.028)], 12)
                sign(f, "label", u, 0.251, z + 0.101, 0.059, 0.081)
            continue
        for i in (0, 1):
            k = (i + j) % 3
            xi = x - 0.224 + i * 0.439
            instance("Soba " + str(k), f.at(xi, 0.313, (i - j % 3) * 0.043, h), lambda: set_meal(k))
            box(f, "Iron", ink, xi, 0.098, h + 0.031, 0.171, 0.023, 0.068, 0.003, -0.297)
            sign(f, "tag" + str(k), xi, 0.085, h + 0.032, 0.152, 0.047, "Print", -0.297)
    for x in (11.329, 11.947):
        light(f, x, 0.282, 2.914, 15, warm, 0.061)
    plaque(f, "sobaMenu", 12.559, -0.076, 1.618, 0.627, 1.017, "Lit", iron, 0.132, 0.053)


def restaurant():
    section("E07 • two leaves of linen in front of a private descent")
    wall(f, 9.532, 13.071, steelblue, 2.912, 3.728, -0.119, 0.32, "Iron")
    plaque(f, "taka", 11.304, -0.173, 3.344, 3.34, 0.681, "Lit", iron, 0.057, 0.022)
    box(f, "Wall", 0x63503C, 10.4195, 0.667, -0.086, 1.687, 1.342, 0.322)
    box(f, "Twill", 0x462C1D, 10.497, 0.642, 0.083, 1.073, 0.562, 0.016, 0.003)
    sign(f, "soba", 10.497, 0.642, 0.093, 0.542, 0.107, "Print", -pi / 2)
    box(f, "Wall", black, 10.361, 2.249, 2.96, 1.571, 4.49, 0.169)
    wall(f, 11.134, 11.185, 0x705943, -0.21, 2.926, -0.024, 0.807)
    menu = f.at(9.787, 0.065, 0.144, 0.075)
    box(menu, "Oak", ink, 0, 0.015, 0.022, 0.413, 0.428, 0.043, 0.006)
    rod(menu, "Iron", black, (0, 0.022, 0.024), (0, 0.022, 0.774), 0.024)
    box(menu, "Oak", black, 0, -0.031, 0.807, 0.489, 0.059, 0.818, 0.007, -0.107)
    sign(menu, "sobaMenu", 0, -0.064, 0.807, 0.437, 0.749, "Lit", -0.107)
    # The illuminated left cheek stands just behind the noren. The clear
    # descent flares behind the glass showcase, then turns into a dark lobby.
    wall(f, 9.52, 10.076, 0x705843, -2.935, 2.883, 1.119, 6.19)
    wall(f, 9.535, 10.081, walnut, -0.142, 2.876, 0.951, 0.174, "Oak")
    plaque(f, "entrySeal", 9.813, 0.916, 1.293, 0.492, 2.422, "Lit", walnut, 0.044, 0.012)
    wall(f, 11.263, 11.395, 0x6A5143, -2.936, 2.887, 0.691, 6.62)
    box(f, "Wall", 0x5B432B, 11.21, 0.741, 1.399, 0.148, 0.095, 3.017)
    box(f, "Wall", 0x70533B, 9.59, 0.46, 1.396, 0.134, 1.037, 3.089)
    # Finish the soffit and the walls, including below pavement level.
    box(f, "Wall", 0x493931, 10.683, 5.715, 1.363, 1.294, 3.694, 0.119)
    wall(f, 10.052, 11.272, 0x34281F, 1.299, 2.893, 3.868, 0.12)
    for i in range(5):
        for x in (10.082, 11.257):
            box(f, "Oak", walnut, x, 1.644 + i * 1.063, -0.531, 0.014, 0.026, 3.917)
    for j in range(17):
        y = 1.338 + 0.275 * j
        z = 0.075 - (j + 1) * 0.168
        box(f, "Wall", 0x77624D, 10.67, y + 0.1375, z - 0.127, 1.19, 0.275, 0.254)
        box(f, "Iron", alu, 10.67, y + 0.035, z + 0.004, 1.187, 0.048, 0.008)
        box(f, "Wall", 0x3D3026, 10.67, y + 0.164, z + 0.001, 1.186, 0.196, 0.003)
        if j % 2:
            box(f, "Glow", warm, 11.25, y + 0.158, z + 0.236, 0.031, 0.12, 0.038)
    bottom = 0.075 - 17 * 0.168
    for x in [10.161, 11.173]:
        path(
            f,
            "Oak",
            0x56331E,
            [(x, 1.035, 1.006), (x, 1.338, 1.006), (x, 6.013, bottom + 0.931), (x, 6.263, bottom + 0.931)],
            0.031,
        )
        for t in (1.218, 1.967, 2.808, 3.409, 4.29, 5.17, 5.934):
            z = 1.006 - max(0, t - 1.338) * 0.168 / 0.275
            rod(f, "Iron", bronze, (x, t, z), (10.07 if x < 10.5 else 11.265, t, z - 0.046), 0.015)
    box(f, "Wall", 0x544033, 10.672, 6.68, bottom - 0.105, 1.208, 1.334, 0.21)
    wall(f, 10.023, 11.299, 0x493629, bottom, 1.387, 7.242, 0.084)
    staff(f.at(0, 0, 0, bottom), 10.113, 11.213, 7.161, 0x533521, 2.223, None)
    plaque(f, "soba", 10.664, 7.082, -0.308, 1.092, 0.244, "Lit", walnut, 0.169, 0.014)
    for x in (10.196, 11.132):
        for j in range(3):
            box(f, "Oak", walnut, x + 0.039 * (j - 1), 7.085, bottom + 1.085, 0.022, 0.051, 2.074)
    light(f, 10.644, 6.42, 1.302, 17, warm)
    rod(f, "Oak", ink, (9.597, 0.422, 2.682), (11.132, 0.422, 2.682), 0.024)
    for j in (0, 1):
        for k in range(3):
            x = 9.741 + 0.689 * j + 0.216 * k
            box(f, "Twill", white, x, 0.422, 2.656, 0.083, 0.073, 0.132, 0.013)

        def linen(u, t):
            x = 9.678 + j * 0.682 + u * 0.668 + (2 * j - 1) * 0.018 * (1 - t) ** 2
            a = 18 * u + 0.7 * j + 0.49 * t
            return f(
                x, 0.408 + 0.017 * cos(a) + 0.021 * (1 - t) * sin(8 * u), 1.589 + 1.012 * t + 0.01 * sin(a)
            )

        grid("Print", 0xFFFFFF, 17, 6, linen, "hemp" + str(j), smooth=True)
    box(f, "Iron", black, 10.356, 0.168, 2.838, 1.343, 0.054, 0.091)
    for x in (9.838, 10.346, 10.854):
        rod(f, "Iron", black, (x, 0.172, 2.844), (x, 0.224, 2.674), 0.044, 12)
        rod(f, "Glow", warm, (x, 0.223, 2.681), (x, 0.226, 2.661), 0.037, 12)
        source(f, x, 0.216, 2.637, (x, 0.427, 1.963), 5, 0.096)
    light(f, 10.418, 2.855, 2.877, 23, warm)


service()
tower()
coffee()
bank()
showcase()
restaurant()
lobby_doors()

# Match junctionAccess.sobaFlight in the actual angled frontage frame.
# The opening extends ~9 mm UNDER each side wall. The clear width between
# the walls is 1.187 m. There must be no ground slivers beside the nosings.
stairwell = [
    f(10.67 + u, 1.321 + d)[:2]
    for u, d in ((-0.6025, 5.987), (-0.6025, 0), (0.6025, 0), (0.6025, 5.987))
]
views = {
    "front": (f(5.378, -15.172, 1.61), f(8.819, 0.41, 2.71), 66),
    "detail": (f(4.137, -3.148, 1.661), f(3.356, 1.719, 1.573), 59),
    "samples": (f(11.643, -0.703, 1.499), f(11.602, 0.388, 1.389), 55),
    "basement": (f(10.721, -0.689, 1.158), f(10.512, 1.992, 0.813), 57),
    "bags": (f(3.559, 1.982, 1.422), f(0.491, 1.211, 1.223), 48),
    "steps": (f(9.097, -2.353, 1.579), f(11.483, 0.403, 1.362), 59),
    "side": ((8.911, -12.482, 1.77), (10.457, 0.132, 2.174), 63),
}
