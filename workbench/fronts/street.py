"""Parking, side-street frontages and corner shop studies. None is walk-in."""

from math import cos, pi, sin
from random import Random
from service_tools import pinpad, receipt
from architecture import (
    H,
    W,
    alu,
    blade,
    blades,
    cabinet,
    day,
    drainage,
    entry,
    frame,
    framed,
    graphite,
    ivy,
    light,
    meter,
    plaque,
    plinth,
    room,
    seal,
    shutter,
    staff,
    steel,
    storeys,
    vent,
    wall,
    warm,
    window,
)
from model import (
    O,
    add,
    box,
    ellipse,
    instance,
    key,
    letters,
    pane,
    path,
    rng,
    rod,
    section,
    sign,
    site,
    turn,
)

navy = 0x25364B
char = 0x333039
granite = 0x847A70
terra = 0x904630
amber = 0xE3AE43
jade = 0x275547


def parking():
    section("01  Esola · dark folded canopy")
    right, R = frame(1)
    left, L = frame(2)
    for f, width in ((O, W), (left, L), (right, R)):
        wall(f, 0, width, 0x303035, 3.484, H, -0.023, 0.236, "Iron")
        wall(f, 0, width, 0x252426, 3.471, 3.536, -0.076, 0.31, "Iron")
        seal(f, 0.008, width - 0.008, 3.549, 5.462, -0.023, 0x141517, 1.09, 2.046)
        for j in range(6):
            box(f, "Iron", 0x55545A, width * 0.5, -0.045, H - 0.02 - j * 0.043, width, 0.056, 0.017)
        # Soffit follows the actual corner instead of a rectangular overhang.
        # Fill trapezoids from the measured left and right endpoints to the back.
    polygon = site["outline"]
    add("Iron", 0x3E3D40, [(x, y, 3.493) for x, y in polygon], [tuple(reversed(range(len(polygon))))])
    wall(O, -4.189, 15.437, 0x414145, -0.2, 3.584, 4.729, 0.284)
    wall(O, -0.21, W, 0x817E78, -0.2, 0.035, 0.017, 4.734)
    for x in (0.491, 4.714, 10.176, 12.716):
        box(O, "Wall", 0x747174, x, 3.687, 1.753, 0.485, 1.862, 3.531)
        box(O, "Iron", 0x363433, x, 2.779, 0.289, 0.521, 0.193, 0.498)
        for y in (1.145, 3.531):
            light(O, x, y, 3.491, 35, day, 0.058)
    for j in range(4):
        rod(O, "Iron", 0x5D5B57, (0.232, 0.811 + j * 0.061, 3.36), (12.683, 0.811 + j * 0.061, 3.36), 0.015)
    section("02  Mechanical lift gate and wicket")
    wall(O, 4.958, 9.934, 0xC3BEB6, -0.009, 3.476, 4.064, 0.798)
    seal(O, 4.976, 9.93, 0.11, 3.452, 4.064, 0x9D9A91, 0.354, 2.913)
    staff(O, 5.105, 5.911, 3.942, 0xC6BFB1, 2.245, "private")
    framed(O, 7.549, 4.013, 1.191, 2.769, 2.344, 0xB6B3AC, 0xA9A198, 0.105)
    box(O, "Iron", 0x716D64, 7.548, 3.987, 1.149, 2.63, 0.027, 0.02)
    plaque(O, "alarm", 7.558, 3.926, 2.993, 2.596, 0.291, "Print", alu, 0.143)
    plaque(O, "limit", 7.626, 3.943, 1.636, 0.839, 0.241, "Print", alu, 0.092)
    box(O, "Iron", char, 7.566, 3.938, 2.593, 0.634, 0.162, 0.199, 0.013)
    for i in (-1, 1):
        rod(
            O,
            "Glow" if i < 0 else "Lacquer",
            0x1EDF85 if i < 0 else 0x362624,
            (7.566 + i * 0.157, 3.818, 2.593),
            (7.566 + i * 0.157, 3.91, 2.593),
            0.071,
            14,
        )
    # Times' photograph has the illuminated lens on the left. A recessed
    # control cabinet and a separate alarm are to the right of the lift.
    for i in (-1, 1):
        x = 7.566 + i * 0.157
        rod(O, "Iron", 0x969895, (x, 3.837, 2.593), (x, 3.953, 2.593), 0.089, 14)
        box(O, "Iron", 0x393D3B, x, 3.842, 2.696, 0.211, 0.153, 0.025, 0.006)
    for x in (6.569, 8.515):
        box(O, "Lacquer", 0x398650, x, 4.012, 0.203, 0.035, 0.011, 0.235)
    box(O, "Iron", 0x525352, 9.272, 3.967, 1.283, 0.439, 0.152, 0.485, 0.015)
    box(O, "Iron", 0x1C1D1E, 9.274, 3.881, 1.28, 0.383, 0.052, 0.425)
    for i in (-1, 1):
        box(O, "Iron", 0xB0ADA9, 9.27 + i * 0.217, 3.89, 1.28, 0.027, 0.258, 0.453)
        box(O, "Iron", 0xB0ADA9, 9.27, 3.884, 1.278 + i * 0.225, 0.464, 0.242, 0.021)
    plaque(O, "pad", 9.291, 3.836, 1.281, 0.191, 0.289, "Lit", char, 0.017)
    box(O, "Lacquer", 0x295C8A, 9.128, 3.845, 1.178, 0.083, 0.033, 0.12, 0.011)
    box(O, "Iron", 0x111212, 9.128, 3.822, 1.208, 0.069, 0.017, 0.012)
    plaque(O, "notice", 9.273, 3.991, 1.783, 0.327, 0.264, "Print", alu, 0.076)
    box(O, "Object", 0x952519, 9.74, 3.997, 1.345, 0.21, 0.121, 0.277, 0.012)
    for x in (5.412, 5.578):
        for j in range(2):
            box(O, "Object", 0xE4AC43, x, 3.938, 1.587 + j * 0.073, 0.161, 0.026, 0.061)
    # Green alignment strips on the lift, yellow and white approach markings,
    # two different sets of fittings mounted on the side of the issuing box.
    for i in (-1, 1):
        box(O, "Wall", 0xD08C29, 7.543 + 1.254 * i, 2.451, 0.041, 0.071, 3.009, 0.01)
        box(O, "Iron", 0x666162, 7.543 + 1.394 * i, 2.103, 0.039, 0.013, 3.528, 0.007)
    for x in (5.225, 5.435):
        rod(O, "Iron", 0x615F5D, (x, 0.507, 0.23), (x, 0.507, 0.864), 0.012)
    box(O, "Lacquer", char, 5.333, 0.491, 0.743, 0.198, 0.061, 0.147, 0.016)
    box(O, "Iron", alu, 5.333, 0.455, 0.748, 0.161, 0.069, 0.034, 0.008)
    box(O, "Iron", 0x202022, 5.333, 0.414, 0.753, 0.129, 0.019, 0.012)
    for sign_side in (-1, 1):
        box(O, "Iron", graphite, 5.333 + sign_side * 0.145, 0.475, 0.647, 0.02, 0.077, 0.045)
    for j in range(5):
        box(O, "Iron", 0xB97A34, 5.55, 0.689, 1.183 + j * 0.042, 0.014, 0.285, 0.018)
    box(O, "Iron", 0x3F3A37, 5.331, 0.694, 1.54, 0.502, 0.68, 0.035, 0.009)
    # Reeded protective cladding on the approach to the lift.
    for j in range(137):
        x = 5.003 + 0.036 * j
        pane(O, "Wall", 0xB7B4AD, x, 4.057, 1.771, 0.006, 3.36)
    sign(O, "safety", 9.735, 4.045, 1.549, 0.216, 0.078)
    sign(O, "pay", 5.327, 0.387, 1.47, 0.196, 0.081)
    for j in range(8):
        h = 1.703 + j * 0.099
        box(O, "Iron", 0x919087, 9.979, 3.952, h, 0.072, 0.195, 0.042, 0.005)
    box(O, "Iron", 0xACABA4, 9.965, 3.821, 1.424, 0.043, 0.056, 2.767)
    for j in range(2):
        box(O, "Wall", 0xD3CDC4, 6.316 + j * 2.32, 3.958, 1.171, 0.041, 0.091, 2.26)
    box(O, "Iron", 0x615F58, 7.547, 3.92, 0.078, 2.636, 0.159, 0.095)
    rod(O, "Object", 0x9C2522, (9.74, 3.923, 1.346), (9.74, 4.074, 1.346), 0.058, 14)
    for x in (6.164, 8.923):
        box(O, "Wall", 0xEBD8AA, x, 2.109, 0.039, 0.093, 3.812, 0.007)
        box(O, "Iron", 0x464749, x, 3.697, 0.052, 0.151, 0.371, 0.029, 0.007)
    for i in range(31):
        box(O, "Iron", 0x4B4944, 4.97 + 0.164 * i, 0.423, 0.042, 0.141, 0.203, 0.014)
        box(O, "Iron", 0x7D7971, 4.97 + 0.164 * i, 0.44, 0.049, 0.023, 0.206, 0.016)
    for x in (1.366, 2.743, 11.218):
        shutter(O.at(0, 4.519), x - 0.668, x + 0.651, 0.042, 3.151, 0x555153)
    section("03  Street sign · guide posts and ticket machine")
    for i in (1.549, 3.022, 10.815, 12.162):
        g = O.at(i, 0.096)
        turn(
            g,
            "Iron",
            0xAAA8A1,
            0,
            0,
            0.036,
            [(0.069, 0), (0.068, 0.104), (0.043, 0.129), (0.043, 0.827), (0.034, 0.845)],
            12,
        )
        for h in (0.635, 0.723):
            rod(g, "Object", amber, (0, 0, h), (0, 0, h + 0.045), 0.044)
        if i in (1.549, 10.815):
            path(
                g,
                "Iron",
                0x9F9991,
                [(j * 1.298 / 16, 0, 0.591 - 0.156 * sin(pi * j / 16)) for j in range(17)],
                0.005,
            )
    box(O, "Iron", 0x494646, 5.334, 0.739, 0.683, 0.381, 0.463, 1.301, 0.019)
    box(O, "Wall", amber, 5.334, 0.694, 1.215, 0.436, 0.595, 0.631, 0.022)
    plaque(O, "pad", 5.328, 0.331, 1.274, 0.22, 0.279, "Lit", 0x56504B, 0.087, 0.011)
    for x in (5.08, 9.764):
        box(O, "Object", 0x333335, x, 0.897, 0.055, 0.335, 0.335, 0.044, 0.015)
        turn(O, "Object", 0xEAB51E, x, 0.897, 0.077, [(0.148, 0), (0.123, 0.03), (0.026, 0.616)], 12)
        turn(O, "Wall", day, x, 0.897, 0.077, [(0.085, 0.284), (0.069, 0.349)], 12)
    for x in (9.539, 9.691):
        box(O, "Iron", 0x484746, x, 0.145, 1.487, 0.076, 0.072, 2.944)
    plaque(O, "park", 9.618, 0.021, 2.449, 0.687, 1.091, "Lit", steel, 0.119, 0.021)
    plaque(O, "rule", 11.736, 0.578, 1.589, 0.928, 1.231, "Print", steel, 0.151, 0.031)
    for x in (11.276, 12.196):
        box(O, "Iron", steel, x, 0.646, 0.863, 0.043, 0.067, 1.691)
    box(O, "Iron", 0x7C7671, 9.615, 0.128, 0.728, 0.219, 0.173, 1.338)
    # Dated photograph looking along the access lane, toward Esola.
    s = right.at(1.492, 0.093)
    box(s, "Wall", 0xD4CFC1, 0.473, 0.463, 0.381, 2.495, 1.284, 0.813, 0.016)
    box(s, "Wall", 0x544533, 0.473, 0.472, 0.793, 2.289, 1.074, 0.059)
    for i in range(4):
        ivy(s, -0.214 + i * 0.482, 0.432, 0.808, 0.747 + 0.06 * i)
    rod(s, "Wall", 0x594332, (0.972, 0.471, 0.804), (0.863, 0.491, 2.627), 0.071, 11, 0.04)
    for i in range(9):
        a = i * 2.39
        z = 2.477 + 0.319 * sin(a * 2)
        x = 0.884 + 0.419 * sin(a)
        y = 0.464 + 0.338 * cos(a)
        rod(s, "Wall", 0x604B37, (0.933, 0.483, 1.866), (x, y, z), 0.025, 7, 0.012)
        for j in range(4):
            pos = s.at(x + 0.21 * cos(j * pi * 0.5), y + 0.167 * sin(j * pi * 0.5), a, z + 0.069 * sin(j + a))
            instance("Bough", pos, lambda: foliage(), rng.uniform(0.81, 1.16))
    box(s, "Iron", 0x766E61, -0.489, 0.196, 1.175, 0.087, 0.087, 0.765)
    # Slanted sign and golden name strip.
    add(
        "Lacquer",
        0xF3BC1A,
        [s(-1.313, 0.039, 1.441), s(0.244, 0.039, 1.441), s(0.444, 0.039, 2.032), s(-1.113, 0.039, 2.032)],
        [(0, 1, 2, 3)],
    )
    sign(s, "entrance", -0.433, 0.036, 1.739, 1.207, 0.46, "Lit")
    plaque(s, "title", -0.431, 0.036, 1.311, 1.374, 0.189, "Lit", char, 0.112)
    return {
        "front": ((3.126, -10.872, 1.723), (6.181, 0, 2.216), 49),
        "detail": ((13.967, -5.611, 1.587), (11.171, 0.121, 1.656), 45),
    }


def foliage():
    for i in range(30):
        a = 2.396 * i
        g = O.at(0.214 * sin(a), 0.215 * cos(a), -a, rng.uniform(-0.237, 0.214))
        add(
            "Leaf",
            rng.choice([0x356339, 0x638041, 0x516635, 0x416533]),
            [
                g(0, 0, 0),
                g(0.057, 0.128, 0.079),
                g(0, 0.221, 0.105),
                g(-0.051, 0.129, 0.077),
                g(0, 0.112, 0.113),
            ],
            [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)],
        )


def hotel():
    section("01  South boundary · upper rooms")
    storeys(O, W, 4.287, 5, 7, 0xC7B098, 0x564D45, "punch", 0.332, 0.404)
    section("02  Shaded entry · bench, luggage trolley, planting and vehicle door")
    room(O, 4.185, 11.402, 5.533, 3.377, 0.055, 0.633, 0xA58E74, 0xA18B70, 0x66482E)
    wall(O, 0, W, 0x93816D, 3.369, 4.361, -0.078, 0.361)
    for a, b in [(0, 4.294), (11.26, W)]:
        wall(O, a, b, 0xAA9680, -0.2, 3.369, 0.018, 0.309)
        seal(O, a, b, 0.125, 3.368, 0.018, 0x776251, 0.563, 0.329)
        plinth(O, a, b)
    for a, b in [(4.322, 6.347), (9.209, 11.246)]:
        window(O, a, b, 2, 1.167, 0.129, 3.334, 0x947453, 1.247, 2.458)
        blades(O, (a + b) / 2, 1.239, 1.867, b - a - 0.025, 2.981, 16, 0x674225)
    entry(O, 6.409, 9.123, 1.19, 3.322, 0x9C7956, True)
    for x in (4.554, 11.003):
        framed(O, x, 0.122, 1.713, 0.531, 3.419, 0x58504B, 0x957E66, 0.052)
        ivy(O, x + 0.71 * (1 if x < 6 else -1), 0.513, 0.074, 1.925)
    wall(O, 4.011, 11.589, char, 3.033, 3.478, -0.929, 1.524, "Iron", 0.018)
    letters(O, "H O T E L", 7.79, -0.991, 3.246, 2.534, 0.225, 0xFFD898, 0.035)
    for x in (5.982, 7.779, 9.606):
        light(O, x, -0.144, 3.033, 45)
        light(O, x, 2.46, 3.36, 64)
    plaque(O, "sign", 3.644, -0.067, 1.391, 1.003, 0.236, "Lit", char, 0.123)
    box(O, "Oak", 0x704831, 9.182, 4.126, 0.551, 3.006, 0.922, 1.046, 0.019)
    box(O, "Wall", 0xEDE4C6, 9.182, 4.126, 1.102, 3.096, 0.927, 0.077, 0.018)
    box(O, "Twill", 0x5E3C39, 7.722, 1.887, 0.069, 2.548, 1.334, 0.021, 0.008)
    box(O, "Object", char, 5.832, 2.482, 0.21, 1.124, 0.535, 0.147, 0.021)
    path(
        O,
        "Iron",
        0xAD864C,
        [
            (5.381, 2.532, 0.245),
            (5.381, 2.532, 1.577),
            (5.458, 2.532, 1.711),
            (6.221, 2.532, 1.711),
            (6.28, 2.532, 1.577),
            (6.28, 2.532, 0.245),
        ],
        0.024,
        9,
    )
    for x in (5.369, 6.261):
        rod(O, "Object", char, (x, 2.256, 0.128), (x, 2.341, 0.128), 0.084, 12)
    shutter(O, 0.394, 3.223, -0.1, 2.576, 0x5C5041)
    plaque(O, "car", 1.826, -0.155, 2.999, 0.902, 0.375, "Lit", char, 0.202)
    staff(O, 12.442, 14.49, -0.01, 0x726453, vents=True)
    return {
        "front": ((5.143, -11.23, 1.766), (7.313, 0, 2.496), 42),
        "detail": ((9.752, -4.045, 1.649), (7.928, 0.564, 1.732), 47),
    }


def bento():
    section("01  Take-out stall with closed adjoining frontage")
    side, L = frame(1)
    for f, w, n in ((O, W, 4), (side, L, 2)):
        storeys(f, w, 3.453, 5, n, 0xAE9479, 0x6A5844, "punch")
    wall(side, 0, L, 0xBCA995, -0.2, 3.483)
    drainage(side, 1.085)
    staff(side, 1.461, 2.937, -0.034, 0x8B7567)
    cabinet(side, 3.689, -0.315, 0.463)
    meter(side, 3.581, 0)
    wall(O, 0, 4.316, 0x93785D, -0.2, 3.481)
    wall(O, 9.882, W, 0xB2977C, -0.2, 3.481)
    shutter(O, 0.223, 3.996, -0.087, 2.619, 0x7C7364)
    seal(O, 0.134, 4.14, 2.794, 3.427, 0, 0x6D5845, 0.372, 0.247)
    plinth(O, 9.893, W)
    drainage(O, 10.95, -0.129)
    vent(O, 10.506, -0.006, 2.223, 0.541, 0.41)
    room(O, 4.278, 9.926, 3.913, 2.747, 0.062, 0.394, 0xAFA987, 0xEDE4C9)
    wall(O, 4.277, 9.94, jade, 2.683, 3.484, -0.071, 0.356)
    # Leave the projecting lightbox clear of the fabric. Set the sign above
    # the roller so it also reads from an adult's eye level on the opposite curb.
    plaque(O, "store", 7.032, -0.181, 3.141, 3.41, 0.564, "Lit", jade, 0.116)
    box(O, "Iron", steel, 6.941, -0.122, 2.727, 5.287, 0.168, 0.087, 0.013)
    box(O, "Cotton", 0x297451, 6.941, -0.446, 2.569, 5.213, 0.714, 0.031, 0.006, 0.369)
    box(O, "Cotton", 0x28674F, 6.941, -0.78, 2.348, 5.213, 0.027, 0.196)
    box(O, "Cotton", 0xF5E5AF, 6.941, -0.796, 2.29, 5.213, 0.008, 0.021)
    for x in (4.396, 9.486):
        rod(O, "Iron", alu, (x, -0.087, 2.724), (x, -0.771, 2.42), 0.016)
        rod(O, "Iron", steel, (x, -0.087, 2.114), (x, -0.765, 2.419), 0.014)
        box(O, "Iron", steel, x, -0.048, 2.126, 0.061, 0.087, 0.128, 0.004)
    blade(O, "flag", 9.755, -0.433, 2.913, 0.416, 1.715)
    shutter(O, 4.353, 9.821, -0.093, 2.78, 0x8B8C79, True)
    wall(O, 4.39, 8.228, 0xBA7949, 0.055, 0.937, 0.147, 0.749, "Oak")
    box(O, "Lacquer", 0xE7E6D8, 6.337, 0.408, 0.945, 3.909, 0.954, 0.068, 0.009)
    # The case and the service hatch are adjacent. A continuous pane would
    # prevent the staff from passing anything to customers.
    window(O, 4.413, 6.925, 2, 0.606, 0.982, 2.624, 0x877B65, rail=1.987)
    for x in (6.929, 8.209):
        box(O, "Iron", 0x88735D, x, 0.607, 1.799, 0.047, 0.104, 1.64, 0.004)
    for z in (1.795, 2.619):
        box(O, "Iron", 0x88735D, 7.57, 0.607, z, 1.294, 0.114, 0.051)
    pane(O, "Glass", 0xB4CACA, 7.57, 0.607, 2.207, 1.262, 0.814)
    # Guide tracks, a raised sash and its lift handle.
    for x in (6.969, 8.165):
        box(O, "Iron", steel, x, 0.575, 1.804, 0.021, 0.037, 1.64)
    box(O, "Iron", alu, 7.57, 0.573, 1.757, 1.211, 0.066, 0.037)
    for x in (7.466, 7.647):
        box(O, "Iron", steel, x, 0.616, 1.757, 0.021, 0.044, 0.026)
    rod(O, "Iron", steel, (7.466, 0.638, 1.757), (7.647, 0.638, 1.757), 0.011)
    box(O, "Iron", steel, 7.568, 0.078, 0.987, 1.174, 0.286, 0.018, 0.004)
    staff(O, 8.359, 9.74, 0.418, 0x7E5A33, 2.705, "service")
    for j in range(3):
        x = 5.067 + j * 1.244
        plaque(O, "p" + str(j), x, 0.067, 0.511, 0.511, 0.729, "Print", steel, 0.102, 0.007)
        light(O, x, 0.716, 2.724, 42)
        light(O, x, 2.578, 2.717, 62, day)
    section("02  Meals in compartmented trays · range hood")
    for x in (4.451, 6.906):
        for y in (0.139, 0.539):
            box(O, "Iron", steel, x, y, 1.248, 0.027, 0.027, 0.541)
        g = O.at(x, 0.333, pi / 2)
        pane(g, "Case", 0xC6DAD4, 0, 0, 1.245, 0.408, 0.507)
    for row, z in enumerate((1.019, 1.286)):
        box(O, "Iron", steel, 5.686, 0.334, z, 2.477, 0.411, 0.043)
        box(O, "Iron", 0xA59977, 5.686, 0.121, z, 2.466, 0.022, 0.043)
        for j in range(8):
            x = 4.669 + j * 0.289
            n = (j + row * 3) % 8
            plaque(O, "price" + str(n), x, 0.089, z + 0.006, 0.155, 0.066, "Tag", 0x927451, 0.012, 0.004)
            for slot in range(1 + (j + row) % 2):
                g = O.at(x, 0.239 + 0.171 * slot, rng.uniform(-0.04, 0.04), z + 0.022)
                box(g, "Object", 0x402F2A, 0, 0, 0.023, 0.242, 0.163, 0.046, 0.007)
                for side in (-1, 1):
                    box(g, "Object", 0xB64923, 0, side * 0.079, 0.045, 0.242, 0.006, 0.008)
                    box(g, "Object", 0x7D3824, side * 0.118, 0, 0.045, 0.006, 0.154, 0.008)
                box(g, "Object", 0x201E1D, 0.004, 0, 0.051, 0.006, 0.157, 0.019)
                box(g, "Object", 0x201E1D, 0.06, 0.028, 0.049, 0.112, 0.005, 0.014)
                box(g, "Object", day, -0.055, 0, 0.052, 0.114, 0.137, 0.031, 0.011)
                if n == 5:
                    box(g, "Object", 0x293023, -0.057, 0, 0.069, 0.108, 0.13, 0.005)
                else:
                    ellipse(g, "Object", 0xBF4436, -0.055, 0.004, 0.069, 0.013, 0.014, 0.011, 7)
                for k in (0, 1):
                    ellipse(
                        g,
                        "Object",
                        [0x477520, 0xD89C34][k],
                        0.031 + 0.045 * k,
                        0.053,
                        0.06,
                        0.023,
                        0.016,
                        0.021,
                        7,
                    )
                if n in (3, 6):
                    # Beef with slivered onions or ginger pork with pickles.
                    for k in range(6):
                        fillet = g.at(0.021 + k * 0.014, -0.015, rng.uniform(-0.16, 0.16))
                        box(
                            fillet,
                            "Object",
                            [0x925129, 0xB46138, 0xCE905B][(k + n) % 3],
                            0,
                            0,
                            0.058 + k % 3 * 0.004,
                            0.016,
                            0.081 + 0.012 * (k % 2),
                            0.019,
                            0.003,
                        )
                    for k in range(3):
                        rod(
                            g,
                            "Object",
                            0xFCD69E if n == 3 else 0xEE7178,
                            (0.025 + k * 0.024, -0.048, 0.076),
                            (0.035 + k * 0.024, 0.015, 0.073),
                            0.003,
                            5,
                        )
                elif n in (1, 5, 4):
                    box(g, "Object", 0xB3552C, 0.058, -0.021, 0.056, 0.086, 0.093, 0.026, 0.006)
                    box(
                        g,
                        "Object",
                        (0xE5A556 if n == 5 else 0xF08558),
                        0.058,
                        -0.017,
                        0.074,
                        0.065,
                        0.102,
                        0.011,
                    )
                    for k in range(4):
                        box(
                            g,
                            "Object",
                            (0xB85929 if n == 5 else 0xF7CA85),
                            0.058,
                            -0.058 + k * 0.026,
                            0.081,
                            0.059,
                            0.005,
                            0.004,
                        )
                else:
                    for k in range(4):
                        ellipse(
                            g,
                            "Object",
                            [0xBC6A2D, 0x774212, 0xD89841][n % 3],
                            0.034 + (k % 2) * 0.052,
                            -0.042 + k // 2 * 0.041,
                            0.064,
                            0.027,
                            0.022,
                            0.026,
                            8,
                        )
                if n == 2:
                    for k in (0, 1):
                        box(g, "Object", 0xF5E9BE, 0.036 + k * 0.05, -0.014, 0.09, 0.014, 0.073, 0.004, 0.002)
                if n in (0, 4, 7):
                    ellipse(g, "Object", 0xDF5438, 0.093, 0.011, 0.087, 0.012, 0.013, 0.012, 6)
                if n in (0, 2, 4, 6):
                    for k in range(7):
                        box(
                            g,
                            "Object",
                            0x392F28,
                            -0.055 + 0.036 * cos(k * 2.4),
                            0.04 * sin(k * 2.4),
                            0.068,
                            0.003,
                            0.005,
                            0.002,
                        )
    pane(O, "Case", 0xD2DFCE, 5.681, 0.108, 1.246, 2.43, 0.538)
    for j in range(3):
        x = 4.488 + j * 0.804
        box(O, "Iron", 0xB19772, x, 0.111, 1.251, 0.012, 0.025, 0.528)
    box(O, "Iron", steel, 5.683, 0.334, 0.99, 2.43, 0.41, 0.023)
    box(O, "Iron", steel, 5.697, 0.345, 1.537, 2.45, 0.493, 0.063)
    box(O, "Glow", warm, 5.698, 0.139, 1.497, 2.361, 0.035, 0.011)
    section("03  A clear pass · card terminal and wrapping supplies")
    # 580 mm for collection, 580 mm to take the next order.
    pinpad(O, 7.736, 0.093, 0.996, -0.057)
    receipt(O, 8.029, 0.415, 0.979, pi, pending=True)
    box(O, "Object", graphite, 7.735, 0.417, 1, 0.274, 0.184, 0.042, 0.009)
    rod(O, "Iron", graphite, (7.736, 0.434, 1.017), (7.736, 0.434, 1.22), 0.026)
    box(O, "Object", graphite, 7.736, 0.429, 1.233, 0.332, 0.052, 0.201, 0.007, 0.145)
    box(O, "Object", 0x213F48, 7.736, 0.461, 1.237, 0.302, 0.013, 0.168, 0, 0.145)
    # A small customer display, not a full-sized register facing the road.
    box(O, "Object", 0x313837, 7.736, 0.399, 1.236, 0.218, 0.029, 0.085, 0.005)
    box(O, "Glow", 0x5C938B, 7.736, 0.383, 1.236, 0.193, 0.004, 0.054)
    box(O, "Iron", alu, 8.016, 0.106, 1.078, 0.143, 0.124, 0.164, 0.005)
    for j in range(7):
        a = O.at(7.963 + 0.017 * j, 0.102 + 0.018 * sin(j), rng.uniform(-0.12, 0.12))
        box(a, "Object", 0xF7EDDC, 0, 0, 1.215, 0.013, 0.013, 0.124 + 0.021 * cos(j), 0, -0.052)
        box(a, "Object", jade, 0, -0.009, 1.233, 0.011, 0.003, 0.02)
    for j in range(6):
        a = O.at(7.276 + 0.004 * sin(j), 0.756, 0.021 * cos(j), 0.979 + j * 0.009)
        box(a, "Object", (0xB98954, 0xE8C589)[j % 2], 0, 0, 0.0045, 0.297, 0.208, 0.009)
    for x, tag in [(7.878, "order"), (7.256, "pickup")]:
        plaque(O, tag, x, 0.516, 2.019, 0.567, 0.167, "Lit", alu, 0.04, 0.009)
        for off in (-0.222, 0.222):
            rod(O, "Iron", 0x916D44, (x + off, 0.536, 2.098), (x + off, 0.536, 2.704), 0.006)
    for j in range(8):
        x = 5.095 + 0.422 * j
        plaque(O, "price" + str(j), x, 3.782, 1.726, 0.375, 0.173, "Print", 0x917455, 0.054, 0.013)
    box(O, "Iron", steel, 6.793, 3.281, 0.617, 4.089, 0.921, 1.113)
    box(O, "Iron", steel, 6.677, 3.256, 2.295, 2.92, 1.017, 0.436)
    box(O, "Iron", 0x9C958A, 6.681, 3.244, 2.633, 1.247, 0.843, 0.257)
    box(O, "Iron", 0x484846, 6.677, 3.202, 2.067, 2.783, 0.626, 0.027)
    for i in range(19):
        box(O, "Iron", steel, 5.405 + i * 0.142, 3.202, 2.053, 0.023, 0.615, 0.02)
    for u in (4.979, 7.597, 8.494):
        box(O, "Iron", 0xBABAB3, u, 2.813, 0.862, 0.329, 0.024, 0.269, 0.004)
        rod(O, "Iron", steel, (u - 0.117, 2.77, 0.927), (u + 0.117, 2.77, 0.927), 0.011)
        for h in (-0.109, 0.109):
            box(O, "Iron", steel, u + h, 2.788, 0.927, 0.017, 0.044, 0.028)
    for k in range(2):
        turn(
            O,
            "Iron",
            steel,
            5.473 + k * 0.851,
            3.115,
            1.173,
            [(0.167, 0), (0.195, 0.194), (0.198, 0.259), (0.189, 0.287), (0.033, 0.334), (0.033, 0.361)],
            16,
        )
    return {
        "front": ((4.745, -8.584, 1.583), (5.765, 0.1, 2.226), 43),
        "detail": ((7.457, -2.435, 1.608), (6.342, 0, 1.219), 49),
    }


if key == "parking":
    views = parking()
if key == "hotel":
    views = hotel()
if key == "passage":
    views = bento()


def media():
    """The dated view establishes a blue panel and a red awning, not a current lease."""
    corner, C = frame(1)
    side, S = frame(2)
    section("01  Corner returns · projecting upper sign")
    for f, w, n in [(O, W, 3), (corner, C, 1), (side, S, 3)]:
        storeys(f, w, 3.519, 4, n, 0x978578, 0x483B37, "panel")
        wall(f, 0, w, 0x393137, 2.624, 3.577, -0.037, 0.226)
        if f != O:
            wall(f, 0, w, 0x63524A, -0.2, 2.656, 0.019, 0.091)
    for f, w in [(O, W), (corner, C)]:
        box(f, "Iron", 0x4A3030, w * 0.5, -0.212, 7.405, w - 0.128, 0.178, 7.347, 0.016)
        box(f, "Wall", 0x263565, w * 0.5, -0.319, 7.41, w - 0.268, 0.063, 7.256)
        for i in range(3):
            box(f, "Iron", 0x6C5A42, w * 0.5, -0.36, 4.938 + i * 2.462, w - 0.241, 0.043, 0.038)
    for i, t in enumerate(("MUSIC", "DVD", "CD")):
        letters(O, t, W * 0.5, -0.392, 6.046 + 2.019 * i, 4.862 if i != 2 else 3.093, 1.237, 0xFFCE3C, 0.086)
    sign(corner, "store2", C / 2, -0.359, 7.832, 1.171, 4.955, "Lit")
    for x in (0.46, 2.929, 5.526):
        rod(O, "Iron", char, (x, -0.225, 11.067), (x, -0.812, 11.254), 0.02)
        box(O, "Iron", graphite, x, -0.822, 11.217, 0.445, 0.231, 0.113, 0.009, -0.74)
    section("02  Side stair shutter · service and dusk lamps")
    shutter(side, 0.234, 2.174, -0.099, 2.301, 0x847368)
    staff(side, 2.878, 4.206, -0.037, 0x6F5848, 2.288)
    drainage(side, 4.931)
    vent(side, 3.477, -0.006, 2.477, 1.042, 0.216, 6)
    framed(corner, C / 2, -0.041, 1.365, C - 0.217, 2.435, 0x342A2A, 0x6E5D4A)
    for i in range(3):
        for j in range(2):
            sign(
                corner,
                "disk" + str((15, 8, 18, 1, 16, 5)[2 * i + j]),
                0.694 + 0.848 * j,
                -0.046,
                0.616 + 0.746 * i,
                0.527,
                0.663,
                "Print",
            )
    section("03  Used records · shallow angled bins")
    room(O, 0, W, 4.389, 2.619, 0.051, 0.352, 0x6F6055, 0x75544B, 0x9B7B6A)
    window(O, 0.124, 2.141, 2, 0.162, 0.449, 2.607, 0x49474A, 0, 1.904)
    window(O, 4.185, W - 0.118, 2, 0.162, 0.445, 2.603, 0x49474A, 0, 1.904)
    entry(O, 2.198, 4.139, 0.224, 2.612, 0x544B49, False)
    for a, b in [(0.086, 2.175), (4.146, W - 0.069)]:
        wall(O, a, b, navy, 0.024, 0.433, 0.092, 0.319)
        for j in range(4):
            sign(
                O,
                "disk" + str((3, 8, 22, 2, 10, 20, 6, 19)[j + int(a)]),
                a + 0.278 + j * (b - a - 0.104) / 4,
                0.144,
                2.234,
                0.386,
                0.507,
            )
    for x in (0.102, 2.142, 4.155, W - 0.091):
        box(O, "Iron", char, x, 0.04, 1.299, 0.117, 0.213, 2.727, 0.006)
    shutter(O, 0.058, W - 0.031, -0.104, 2.78, 0x938881, True)
    box(O, "Cotton", 0xBA2A2B, W / 2, -0.391, 2.673, W + 0.043, 1.028, 0.091, 0.012, 0.313)
    box(O, "Cotton", 0x992123, W / 2, -0.871, 2.427, W + 0.051, 0.06, 0.324)
    plaque(O, "store", W * 0.5, -0.125, 3.14, 3.652, 0.726, "Lit", graphite, 0.139)
    sign(O, "trade", W * 0.5, -0.909, 2.427, 1.394, 0.301, "Print")
    blade(O, "flag", W - 0.14, -0.437, 3.722, 0.517, 1.972)

    # A shelf of used Japanese CD cases has a narrow spine, a hinge and
    # a clear lip. The taller DVD sleeves get their own dividers.
    front = Random(157).sample([i for i in range(40) if i != 20], 36)

    def setofrecords(flavour):
        mix = Random(219 + flavour)
        covers = front[flavour * 6 : (flavour + 1) * 6]
        for k, cover in enumerate(covers):
            x = 0.059 + k * 0.135
            first = mix.choice((0, 0, 0, 1, 2))
            dvd = flavour in (0, 4) or k == 3
            w, h = (0.13, 0.19) if dvd else (0.129, 0.127)
            for j in range(first, 8):
                y = 0.039 + j * 0.023
                z = 0.5 * h * 0.9928 + 0.001
                box(
                    O,
                    "Object",
                    mix.choice((0x24252C, 0xDED9C8, 0x6D5E5A, 0xBE8537, 0x364963)),
                    x,
                    y,
                    z,
                    w,
                    0.016,
                    h,
                    pitch=-0.12,
                )
                if j == first:
                    sign(O, "disk" + str(cover), x + 0.004, y - 0.009, z, w - 0.015, h - 0.006, "Tag", -0.12)
                    box(O, "Iron", 0xACAFB2, x - 0.059, y - 0.009, z, 0.008, 0.0025, h - 0.002, 0, -0.12)
                    if mix.random() < 0.64:
                        # Price sticker follows the cover, including its lean.
                        sign(
                            O,
                            "price" + str(mix.randrange(5)),
                            x + mix.choice((-0.026, 0.026)),
                            y - 0.011 + (h * 0.5 - 0.024) * 0.12,
                            h - 0.024,
                            0.05,
                            0.024,
                            "Tag",
                            -0.12,
                        )
                if j in (first, 7):
                    box(
                        O,
                        "Iron",
                        0xC0BFBC,
                        x,
                        y + 0.12 * (h * 0.5 - 0.003),
                        h * 0.993 - 0.002,
                        0.126,
                        0.016,
                        0.003,
                        0,
                        -0.12,
                    )

    for which, x in enumerate((0.613, 1.541, 4.574, 5.465)):
        box(O, "Oak", 0x7D4031, x, 0.878, 0.413, 0.861, 0.862, 0.72, 0.008)
        for j in range(3):
            z = 0.789 + j * 0.148
            y = 0.447 + j * 0.257
            box(O, "Oak", 0xB27945, x, y + 0.1275, (0.771 + z) * 0.5, 0.861, 0.255, z - 0.771)
            group = (which * 3 + j) % 6
            slot = O.at(x - 0.396, y, 0, z)
            if which > 1:
                # Reuse sets in a different order across the door.
                group = (group + 2) % 6
            instance("Record rack " + str(group), slot, lambda: setofrecords(group))
            for i in (-1, 1):
                box(O, "Oak", 0xAE744F, x + i * 0.423, y + 0.123, z + 0.055, 0.014, 0.248, 0.124, 0.002)
            for k in range(5):
                box(O, "Object", 0x7B4D30, x - 0.269 + k * 0.135, y + 0.124, z + 0.036, 0.003, 0.228, 0.074)
            plaque(
                O,
                "crate" + str((3 * which + j) % 8),
                x - 0.069,
                y - 0.031,
                z + 0.033,
                0.296,
                0.071,
                "Tag",
                steel,
                0.023,
                0.004,
            )
            box(O, "Oak", 0xBD8A59, x, y, z + 0.021, 0.853, 0.019, 0.052)
        # Kick plate and a face-out album on each low panel.
        box(O, "Iron", 0x3B312E, x, 0.437, 0.138, 0.857, 0.027, 0.12)
        for i in range(3):
            off = (i - 1) * 0.258
            box(O, "Oak", 0x41291B, x + off, 0.43, 0.497, 0.229, 0.045, 0.265, 0.003)
            sign(O, "disk" + str((i + which * 8 + 3) % 40), x + off, 0.406, 0.497, 0.213, 0.253, "Tag")
            box(O, "Iron", 0xB7A997, x + off, 0.418, 0.366, 0.234, 0.059, 0.018)
    # Shelf standards run into the rear partition.
    for x in (0.724, 1.962, 3.205, 4.45, 5.385):
        box(O, "Iron", 0x664539, x, 4.285, 1.315, 0.035, 0.066, 2.532)
        for j in range(4):
            box(O, "Iron", 0x4C3F37, x, 4.145, 0.734 + j * 0.489, 0.022, 0.313, 0.035)

    # The wall combines face-out jackets and closely spaced spines.
    inventory = Random(3157)
    back = iter(inventory.sample(range(40), 38))
    for i in range(4):
        z = 0.776 + i * 0.489
        box(O, "Oak", 0xAB7246, 3.047, 4.129, z, 4.741, 0.367, 0.063)
        for j in range(11):
            x = 0.926 + j * 0.414
            if (i, j) in ((0, 2), (1, 5), (1, 8), (2, 1), (3, 6), (3, 10)):
                for k in range(inventory.randrange(6, 10)):
                    h = inventory.uniform(0.234, 0.284)
                    box(
                        O,
                        "Object",
                        inventory.choice((0x353742, 0xDACBAB, 0x86534F, 0x596C85)),
                        x - 0.158 + k * 0.037,
                        4.11,
                        z + 0.0315 + h / 2,
                        0.034,
                        0.21,
                        h,
                    )
                continue
            cover = next(back)
            h = inventory.choice((0.318, 0.382, 0.408))
            x += inventory.uniform(-0.018, 0.018)
            centre = z + 0.0315 + h / 2
            box(O, "Object", navy, x, 4.118, centre, 0.311, 0.153, h)
            sign(O, "disk" + str(cover), x, 4.04, centre, 0.298, h - 0.012, "Tag")
    # This counter is perpendicular to the shopfront. Allow for the
    # turn from the door to the bins and a clear strip on the cashier side.
    end = O.at(4.318, 3.409, -pi / 2)
    wall(end, 0.08, 1.34, 0x815846, 0.051, 0.994, 0.04, 0.622, "Oak")
    box(end, "Wall", 0xC69664, 0.71, 0.315, 1.017, 1.398, 0.768, 0.066, 0.008)
    box(end, "Iron", graphite, 0.584, 0.358, 1.057, 0.243, 0.187, 0.014, 0.003)
    box(end, "Iron", graphite, 0.584, 0.385, 1.252, 0.073, 0.088, 0.383)
    box(end, "Object", graphite, 0.584, 0.334, 1.381, 0.481, 0.079, 0.275, 0.009)
    box(end, "Object", 0x84949C, 0.584, 0.293, 1.386, 0.243, 0.006, 0.086)
    receipt(end, 0.186, 0.365, 1.05, pi)
    pinpad(end, 0.286, 0.095, 1.05, 0.131)
    # The customer can use the front of the tray while a clerk turns over
    # a stack of cases at the back, without blocking the pin pad or monitor.
    box(end, "Iron", 0x5A5854, 1.084, 0.168, 1.056, 0.443, 0.295, 0.012, 0.003)
    for i in (-1, 1):
        box(end, "Iron", 0xB0AE9E, 1.084 + i * 0.215, 0.168, 1.073, 0.008, 0.293, 0.028, 0.002)
    for i in range(7):
        stk = end.at(1.141 + sin(i) * 0.007, 0.516, cos(i) * 0.136, 1.05 + i * 0.015)
        box(stk, "Object", (0xD4CEBD, 0x353733, 0x7B3939)[i % 3], 0, 0, 0.0075, 0.141, 0.132, 0.015, 0.001)
        box(stk, "Iron", 0xCBA563, -0.063, 0, 0.011, 0.012, 0.135, 0.007)
        if i == 6:
            sign(stk, "disk28", 0.006, 0, 0.016, 0.123, 0.122, "Tag", -pi / 2)
    plaque(end, "cash", 0.709, 0.033, 1.994, 1.294, 0.221, "Lit", 0x223346, 0.067, 0.012)
    for x in (0.17, 1.264):
        rod(end, "Iron", steel, (x, 0.05, 2.079), (x, 0.05, 2.62), 0.006)
    for y in (0.271, 2.816):
        for x in (1.228, 3.097, 4.947):
            light(O, x, y, 2.607, 45, day)
    return {
        "front": ((1.773, -6.5, 1.561), (3.036, 0.266, 2.26), 54),
        "detail": ((3.935, -1.939, 1.611), (1.965, 0.344, 1.231), 54),
    }


if key == "media":
    views = media()
