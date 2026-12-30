"""Two different alleys. The grill's curtain, freezer, crates and sign stand
reconstruct a dated frontage. The yakitori room is a tenancy study only.
"""

from math import cos, pi, sin
from service_tools import pinpad, receipt, tong_trough
from fittings import condiments, sake, stool
from architecture import (
    W,
    alu,
    blade,
    blades,
    cabinet,
    drainage,
    entry,
    framed,
    graphite,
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
    artuv,
    bar,
    box,
    ellipse,
    grid,
    instance,
    key,
    letters,
    pane,
    path,
    ring,
    rng,
    rod,
    section,
    sign,
    source,
    turn,
)

coal = 0x362720
char = 0x211F1E
cedar = 0x814423
cream = 0xE5D4B2
patina = 0x634737
red = 0xAB241D


def drape(f, name, a, b, z, h, n, fold=False):
    rod(f, "Oak", 0xC8A172, (a - 0.043, 0.0, z + h + 0.047), (b + 0.043, 0, z + h + 0.047), 0.016, 10)
    width = (b - a) / n
    for k in range(n):
        x = a + k * width

        def cloth(u, v):
            curl = (1 - v) ** 2
            roll = 0.198 * curl * (1 - u) if fold and k == n - 1 else 0.013 * curl * sin(9 * u + k)
            return f(
                x + 0.006 + u * (width - 0.015) + 0.024 * curl * sin(5 * u + k),
                -0.016 + 0.026 * cos(9 * u + k + v) + 0.006 * sin(41 * u) - 0.033 * curl,
                z + h * v + roll,
            )

        grid("Print", 0xFFFFFF, 22, 5, cloth, uvfn=lambda u, v: artuv(name, (k + u) / n, v), smooth=True)
        for p in (0.16, 0.5, 0.84):
            box(
                f,
                "Cotton",
                0x514033 if fold else coal,
                x + width * p,
                -0.005,
                z + h + 0.03,
                0.063,
                0.051,
                0.086,
                0.007,
            )
        path(O, "Cotton", 0x4B3224, [cloth(i / 16, 0) for i in range(17)], 0.004, 5)


def singlelamp(paper=True):
    def radius(z):
        return 0.221 - 0.082 * (abs(z) / 0.35) ** 3

    turn(
        O,
        "Letter",
        0xFFE5BF if paper else 0xFF4621,
        0,
        0,
        0,
        [(radius(j * 0.0125) - 0.003 * (j % 2), j * 0.0125) for j in range(-28, 29)],
        20,
    )
    for j in (-1, 1):
        turn(O, "Iron", 0x302424, 0, 0, 0.35 * j, [(0.134, -0.023), (0.134, 0.021)], 14)
        ring(O, "Rib", red if paper else char, 0, 0, 0.316 * j, 0.164, 0.009, 24)
    for j in range(-10, 11):
        z = j * 0.029
        ring(O, "Rib", 0xD39665 if paper else 0x75291D, 0, 0, z, radius(z) - 0.001, 0.0028, 18)

    def printed(u, v):
        z = 0.57 * (v - 0.5)
        t = 1.079 * (u - 0.5)
        return (radius(z) + 0.005) * sin(t), -(radius(z) + 0.005) * cos(t), z

    grid("Lit", 0xFFFFFF, 10, 16, printed, "lantern" if paper else "banner", smooth=True)


def lantern(f, x, y, z, h=2.717, s=1):
    instance("Paper lantern", f.at(x, y, 0.09, z), lambda: singlelamp(key == "grill"), s)
    rod(f, "Iron", char, (x, y, z + 0.35 * s), (x, y, h), 0.012)
    rod(f, "Iron", char, (x, y - 0.064, h), (x, 0.34, h), 0.02)
    source(f, x, y + 0.3, z, (x, 0.855, z - 0.706), 24, 0.245, (1, 0.492, 0.153))


def bottle(f, j, s=1):
    sake(f, "sake" + str(j % 6), s)


def barrel():
    turn(
        O,
        "Iron",
        0x818992,
        0,
        0,
        0,
        [
            (0.104, 0.003),
            (0.113, 0.016),
            (0.113, 0.051),
            (0.107, 0.057),
            (0.111, 0.162),
            (0.107, 0.202),
            (0.107, 0.32),
            (0.112, 0.333),
            (0.104, 0.36),
            (0.091, 0.36),
            (0.091, 0.334),
            (0.027, 0.322),
            (0.021, 0.359),
        ],
        28,
    )
    # Folded rims, tap well, and the darker strip under each rolled rib.
    for z in (0.059, 0.139, 0.264, 0.325):
        turn(O, "Iron", 0x474C52, 0, 0, z, [(0.111, -0.016), (0.114, -0.011), (0.112, 0.003)], 24)
        ring(O, "Iron", 0xB6BFBD, 0, 0, z + 0.004, 0.111, 0.007)
    for z in (0.012, 0.35):
        ring(O, "Iron", 0x69717A, 0, 0, z, 0.102, 0.006)
    turn(
        O, "Iron", 0x373F43, 0, 0, 0.32, [(0.081, 0.002), (0.081, 0.014), (0.025, 0.019), (0.024, 0.035)], 20
    )
    ring(O, "Iron", 0xC1C6CC, 0, 0, 0.352, 0.024, 0.004)
    for a in (0, pi):
        box(O.at(0, 0, a), "Iron", 0x1D2026, 0, -0.108, 0.342, 0.076, 0.013, 0.021, 0.004)
    grid(
        "Tag",
        0xFFFFFF,
        8,
        1,
        lambda u, v: O(0.113 * sin((u - 0.5) * 1.258), -0.113 * cos((u - 0.5) * 1.258), 0.182 + 0.052 * v),
        "draftbeer",
        smooth=True,
    )


def crate(f, x, y, z, c):
    box(f, "Object", c, x, y, z + 0.037, 0.453, 0.312, 0.069, 0.008)
    for i in (-1, 1):
        box(f, "Object", c, x + 0.216 * i, y, z + 0.17, 0.022, 0.312, 0.276, 0.004)
        for v in range(9):
            box(f, "Object", c, x - 0.211 + 0.052 * v, y + 0.146 * i, z + 0.159, 0.014, 0.018, 0.214)
        for v in (0.123, 0.181, 0.242, 0.28):
            box(f, "Object", c, x, y + 0.146 * i, z + v, 0.444, 0.02, 0.013)
        box(f, "Object", c, x, y + i * 0.147, z + 0.29, 0.46, 0.031, 0.042, 0.005)
    sign(f, "crate", x, y - 0.165, z + 0.155, 0.153, 0.061, "Tag")


def menu(f, a, b, y, z):
    width = (b - a) / 12
    for i in range(12):
        g = f.at(a + width * (i + 0.5), y, rng.uniform(-0.062, 0.062))
        h = 0.523 + rng.uniform(-0.019, 0.019)
        box(g, "Oak", 0x915937, 0, 0, z, width - 0.01, 0.058, h, 0.005)
        sign(g, "slip" + str(i), 0, -0.033, z, width - 0.043, h - 0.051)
        rod(g, "Iron", 0x48342B, (0, -0.028, z + h / 2 - 0.014), (0, -0.039, z + h / 2 - 0.014), 0.008)


def lamp(f, x, y, z):
    rod(f, "Iron", char, (x, y, z), (x, y + 0.021, z + 0.149), 0.009)
    turn(f, "Iron", char, x, y, z, [(0.037, -0.029), (0.035, 0.048)], 9)
    ellipse(f, "Glow", 0xFFC482, x, y, z - 0.074, 0.047, 0.047, 0.064)
    source(f, x, y - 0.085, z - 0.132, (x, y + 0.409, z - 0.833), 17, 0.219, (1, 0.605, 0.26))


def roomgrill():
    section("01  Two adjacent service fronts · duct and sign structure")
    storeys(O, W, 3.527, 3, 4, 0x84796E, 0x524944, "panel")
    wall(O, 0, 2.252, 0xC3AE92, -0.2, 3.536, 0.002, 0.133)
    wall(O, 6.582, W, 0x464950, -0.2, 3.536, 0.001, 0.163)
    plinth(O, 6.582, W, 0x272A2D)
    shutter(O, 0.066, 1.982, -0.11, 2.311, 0xB2A895)
    staff(O, 7.256, W - 0.3, -0.017, 0x363C42, 2.514, "private")
    drainage(O, 2.142, -0.072)
    meter(O, 6.847, -0.039, 1.379, 1)
    for j in range(3):
        cabinet(O, 2.953 + j * 0.978, -0.262, 3.931)
    for j in range(2):
        path(
            O,
            "Iron",
            char,
            [
                (2.135, -0.06, 4.606 + j * 0.03),
                (2.575, -0.146, 4.544 + j * 0.03),
                (5.5, -0.232, 4.394 + j * 0.03),
                (6.92, -0.147, 4.452 + j * 0.03),
                (6.985, -0.115, 2.569 + j * 0.039),
            ],
            0.012,
        )
    # Very little clear sidewalk here. All loose stock sits inside the recess.
    room(O, 2.252, 6.582, 6.636, 2.955, 0.145, 0.417, 0x604B3F, 0x8D5D3B, 0xBCA278, 0x4C3C34)
    wall(O, 2.235, 6.628, 0x3E342D, 2.891, 3.546, -0.075, 0.4)
    wall(O, 2.245, 6.611, 0x46362A, 2.765, 3.164, -0.484, 0.731, "Iron")
    for x in (2.338, 6.516):
        box(O, "Oak", 0x714427, x, 0.069, 1.46, 0.181, 0.289, 3.102, 0.007)
        box(O, "Iron", 0x383133, x, -0.084, 2.069, 0.207, 0.038, 0.134)
        bar(O, "Iron", char, (x, -0.024, 2.36), (x, -0.44, 2.79), 0.041)
    for x in (2.913, 3.817, 4.666, 5.477, 6.218):
        lamp(O, x, -0.341, 2.735)
    menu(O, 2.586, 6.262, -0.017, 2.473)
    for x in (2.501, 2.645, 4.441, 6.379):
        box(O, "Iron", char, x, 0.821, 1.318, 0.066, 0.086, 2.436)
    window(O, 2.55, 5.164, 3, 0.829, 0.306, 2.286, 0x625044, 0, 1.606)
    wall(O, 2.386, 5.167, 0x6C4331, 0.043, 0.307, 0.76, 0.116, "Oak")
    entry(O, 5.19, 6.425, 0.941, 2.746, char, False)
    wall(O, 2.323, 6.51, cedar, 2.279, 2.994, 0.839, 0.119, "Oak")
    # The sliced paper graphics follow each separately folded panel.
    drape(O.at(0, 0.039), "store", 2.511, 6.331, 1.486, 0.659, 6, True)
    sign(O, "draft", 3.987, 0.784, 1.28, 0.198, 0.287)
    sign(O, "garden", 4.652, 0.776, 1.249, 0.18, 0.249)
    for i in range(3):
        x = 5.185 + i * 0.417
        grid(
            "Case",
            0xB8A993,
            6,
            9,
            lambda u, v: O(
                x + 0.43 * u,
                0.704 + 0.052 * sin(11 * u + v) + 0.029 * v,
                0.18 + 1.806 * v + 0.033 * cos(9 * u),
            ),
            smooth=True,
        )
    lantern(O, 6.542, -0.279, 1.812, 2.729, 1.14)
    section("02  Curbside sign · freezer, kegs and labelled crates")
    for x in (2.996, 4.345):
        size = 1.086 if x < 3 else 1.398
        box(O, "Wall", 0xE0DFD2, x, 0.493, 0.674, size, 0.584, 0.928, 0.011)
        box(O, "Wall", 0xF7F1DD, x, 0.493, 1.166, size + 0.022, 0.602, 0.078, 0.009)
        box(O, "Iron", steel, x, 0.185, 1.082, 0.147, 0.061, 0.063, 0.006)
        # Cabinet trim, compressor vents and a door latch.
        box(O, "Iron", 0x78756C, x, 0.199, 1.122, size, 0.019, 0.015)
        box(O, "Iron", 0x7C766D, x, 0.198, 0.274, size, 0.021, 0.097)
        for i in range(9):
            box(O, "Iron", 0x716A64, x + size * 0.292, 0.195, 0.354 + i * 0.018, 0.314, 0.016, 0.009)
        for j in (-1, 1):
            box(O, "Iron", alu, x + j * size * 0.42, 0.156, 1.135, 0.061, 0.087, 0.129, 0.004)
        box(O, "Iron", 0x3D4845, x - size * 0.23, 0.183, 0.453, 0.172, 0.04, 0.084, 0.006)
        box(O, "Object", 0x951D18, x - size * 0.23, 0.159, 0.459, 0.079, 0.013, 0.027)
        box(O, "Object", 0x89B721, x - size * 0.19, 0.159, 0.45, 0.024, 0.013, 0.022)

        for side in (-1, 1):
            box(O, "Iron", graphite, x + side * (size / 2 - 0.131), 0.42, 0.181, 0.069, 0.132, 0.076)
    plaque(O, "freezer", 4.711, 0.172, 0.938, 0.281, 0.121, "Print", graphite, 0.025, 0.003)
    box(O, "Iron", 0x417E9C, 4.087, 0.559, 1.257, 0.49, 0.426, 0.111, 0.012)
    box(O, "Lacquer", 0x6DBEAA, 4.087, 0.557, 1.307, 0.519, 0.463, 0.029, 0.009)
    # Frontage reference 81b_02. Two lidded pale boxes on the left,
    # dark nested tubs next to them, then the returned beer kegs and film.
    # This is a single low platform flush with the raised sill (145 mm).
    box(O, "Oak", 0x574834, 3.572, -0.096, 0.116, 2.245, 0.193, 0.058, 0.004)
    for x in (2.522, 3.134, 3.824, 4.627):
        box(O, "Iron", char, x, -0.096, 0.044, 0.088, 0.162, 0.089, 0.006)
    box(O, "Object", 0x2A2C26, 2.783, -0.008, 0.301, 0.605, 0.327, 0.312, 0.009)
    for i in range(7):
        box(O, "Object", 0x414433, 2.511 + 0.091 * i, -0.173, 0.294, 0.011, 0.012, 0.267)
    for i, x in enumerate((2.637, 2.929)):
        box(O, "Wall", 0xD2CFBD, x, -0.013, 0.609, 0.268, 0.314, 0.304, 0.021)
        box(O, "Wall", 0xF1EAD8, x, -0.013, 0.763 + i * 0.005, 0.283, 0.334, 0.033, 0.006)
        box(O, "Object", 0x999074, x, -0.182, 0.742, 0.088, 0.026, 0.052, 0.005)
        box(O, "Object", 0xFBF2DA, x, -0.034, 0.785 + i * 0.005, 0.181, 0.216, 0.016, 0.004)
    x = 3.278
    box(O, "Object", 0x383D34, x, 0, 0.387, 0.302, 0.313, 0.484, 0.021)
    for j in range(7):
        # The moulded lip and corner ribs stand proud of each nested rim.
        t = O.at(x, -0.001, 0.017 * cos(j * 3.73), 0.623 + 0.06 * j)
        box(t, "Object", 0x414735, 0, 0, 0.024, 0.324, 0.328, 0.067, 0.014)
        box(t, "Object", 0x54563C, 0, 0, 0.051, 0.342, 0.35, 0.019, 0.005)
        box(t, "Object", 0x212928, 0, -0.169, 0.024, 0.167, 0.012, 0.021, 0.005)
    box(O, "Object", 0x465E57, x, -0.158, 0.516, 0.094, 0.006, 0.054)
    for i in range(3):
        box(O, "Object", 0xAFB799, x, -0.162, 0.499 + i * 0.015, 0.066 - i * 0.009, 0.002, 0.006)
    crate(O, 3.707, -0.009, 0.143, red)
    # A keg rests across an inverted tray on the returns crate.
    box(O, "Iron", 0x684B42, 3.707, -0.009, 0.463, 0.429, 0.304, 0.018, 0.003)
    instance("Steel keg", O.at(3.707, -0.012, -0.174, 0.47), barrel)
    instance("Steel keg", O.at(4.072, -0.029, 0.313, 0.143), barrel)
    crate(O, 4.45, -0.012, 0.143, 0x613B30)
    for j in range(3):
        x = 4.34 + j * 0.104
        y = 0.039 * sin(3 + j * 2.3)
        z = 0.431 + j * 0.024
        c = [0xE1D6CC, 0xEDE6D6, 0xD1CABF][j]
        ellipse(O, "Object", c, x, y, z - 0.105, 0.083, 0.088, 0.129, 9)
        turn(
            O,
            "Object",
            c,
            x,
            y,
            z,
            [(0.096, -0.066), (0.087, 0.022), (0.034, 0.089), (0.014, 0.1), (0.039, 0.126)],
            9,
        )
        ring(O, "Object", 0xADA394, x, y, z + 0.1, 0.019, 0.005, 8)
    for j in (0, 1):
        crate(O, 6.284, 0.331, 0.143 + 0.309 * j, 0x98AC42)
    for t in range(4):
        a = O.at(5.244 + t * 0.293, 0.603)
        rod(a, "Iron", steel, (0, 0, 1.8), (0, 0, 2.327), 0.006)
    # Suspended vinyl carries a pale reflected stripe at each folded edge.
    for k in range(3):
        start = 5.185 + k * 0.417
        for j in (0, 0.427):
            path(
                O,
                "Iron",
                0x8B7966,
                [
                    (
                        start + j,
                        0.704 + 0.052 * sin(11 * j / 0.43 + t * 0.111) + 0.029 * t * 0.111,
                        0.18 + 0.2 * t + 0.033 * cos(9 * j / 0.43),
                    )
                    for t in range(10)
                ],
                0.005,
                6,
            )
    s = O.at(6.917, -0.216, -0.264)
    for x in (-0.255, 0.255):
        for d in (-0.102, 0.102):
            rod(s, "Iron", graphite, (x - 0.017, d, 0.033), (x + 0.017, d, 0.033), 0.033, 9)
            box(s, "Iron", steel, x, d, 0.055, 0.053, 0.02, 0.042)
    box(s, "Iron", char, 0, 0, 0.155, 0.419, 0.17, 0.044)
    box(s, "Iron", char, 0, 0, 0.102, 0.607, 0.273, 0.079, 0.005)
    box(s, "Iron", red, 0, 0, 0.799, 0.548, 0.196, 1.265, 0.008)
    sign(s, "board", 0, -0.102, 0.803, 0.432, 1.09, "Lit")
    for side in (-1, 1):
        for i in range(9):
            ellipse(s, "Glow", warm, 0.246 * side, -0.107, 0.25 + i * 0.136, 0.019, 0.019, 0.019, 7)
    section("03  Grill tables · exhaust hoods · worktop")
    for j in range(3):
        y = 1.852 + j * 1.617
        x = 3.637
        box(O, "Oak", 0xC78B5A, x, y, 0.878, 1.577, 0.722, 0.074, 0.006)
        for i in (-1, 1):
            box(O, "Iron", graphite, x + i * 0.694, y, 0.489, 0.046, 0.604, 0.69)
            g = O.at(x + 0.24 * i, y + 0.589 * i)
            stool(g, 0, 0, 0.144, "diner", 0x6D675C, 0x8A261C)
        box(O, "Iron", steel, x, y, 1.002, 0.687, 0.43, 0.169, 0.015)
        for i in range(14):
            box(O, "Iron", char, x - 0.274 + 0.042 * i, y, 1.093, 0.019, 0.328, 0.019)
        turn(
            O,
            "Iron",
            0x776F60,
            x,
            y,
            1.719,
            [(0.229, 0), (0.245, 0.039), (0.113, 0.259), (0.109, 1.164), (0.132, 1.248)],
            14,
        )
        for k in range(5):
            ring(O, "Iron", steel, x, y, 2.084 + 0.151 * k, 0.11, 0.014, 12)
        light(O, x + 0.747, y, 2.955, 56)
    box(O, "Iron", steel, 5.979, 4.426, 0.619, 0.818, 3.68, 0.949)
    for j in range(3):
        box(O, "Oak", cedar, 5.983, 3.246 + j * 1.201, 1.134, 0.91, 1.196, 0.078)
    # Dry table setting for an empty room: sauce, chopsticks and tongs.
    for j in range(3):
        y = 1.852 + j * 1.617
        condiments(O.at(3.053, y, pi / 2, 0.915), char)
        tong_trough(O.at(4.205, y), 0, 0, 0.915, 1)
    receipt(O, 6.17, 3.169, 1.173, pi)
    pinpad(O, 5.678, 3.245, 1.173, -pi / 2)
    for j in range(6):
        bottle(O.at(5.879, 3.553 + j * 0.216, -pi / 3, 1.173), j)
    menu(O, 2.875, 5.636, 6.471, 2.205)
    light(O, 5.84, 2.121, 2.953, 67)
    return {
        "front": ((4.203, -6.78, 1.592), (4.28, 0, 1.919), 43),
        "returns": ((3.724, -1.586, 1.371), (3.713, 0.016, 0.607), 39),
        "detail": ((5.719, -2.247, 1.559), (4.461, 0.214, 1.478), 46),
    }


def supper():
    section("01  Narrow lane · washroom stack and roller cabinet")
    storeys(O, W, 3.37, 3, 3, 0x9A907D, 0x473F35, "punch")
    wall(O, 0, 1.381, 0x9E8B71, -0.2, 3.38)
    wall(O, 5.692, W, 0x857867, -0.2, 3.38)
    plinth(O, 5.692, W)
    seal(O, 0.052, 1.256, 0.235, 3.34, 0, 0x665748, 0.361, 0.184)
    meter(O, 0.266, -0.051, 1.423)
    cabinet(O, 0.529, -0.315, 0.457)
    drainage(O, 1.109, -0.095)
    staff(O, 6.087, 7.282, -0.045, 0x686156, 2.196, "private", True)
    vent(O, 6.632, -0.02, 2.582, 1.294, 0.338)
    for j in range(2):
        path(
            O,
            "Iron",
            0x968777,
            [
                (5.915 + j * 0.078, -0.063, 0.041),
                (5.915 + j * 0.078, -0.063, 3.256),
                (6.311 + j * 0.078, -0.111, 3.64),
                (6.311 + j * 0.078, -0.12, 4.12),
            ],
            0.038,
        )
    section("02  Counter · exposed grill and sake")
    room(O, 1.381, 5.692, 3.768, 2.755, 0.092, 0.32, 0x7B6148, 0xB78D62, 0xA7805D, 0x633B26)
    for x in (1.547, 2.84, 4.01, 5.556):
        box(O, "Oak", 0x603219, x, 0.083, 1.417, 0.173, 0.237, 2.914, 0.006)
    for a, b in ((1.632, 2.766), (4.085, 5.494)):
        wall(O, a, b, 0x4A2918, 0.015, 2.76, 0.161, 0.083, "Oak")
        framed(O, (a + b) * 0.5, 0.098, 1.401, b - a, 1.175, 0xB38143, char)
        blades(O, (a + b) * 0.5, 0.034, 1.401, b - a - 0.031, 1.223, 10, cedar)
        blades(O, (a + b) * 0.5, 0.064, 0.449, b - a - 0.034, 0.704, 6, patina)
    plaque(O, "garden", 4.601, -0.052, 1.155, 0.623, 0.863, "Lit", coal, 0.067)
    entry(O, 2.952, 3.935, 0.394, 2.536, 0x572916, False)
    # High vertical frosted screen, counter visible only through narrow upper lights.
    for i in (0, 1):
        pane(O, "Wall", 0x926346, 3.205 + 0.461 * i, 0.403, 0.498, 0.434, 0.696)
    wall(O, 2.886, 4.017, coal, 2.36, 2.855, 0.22, 0.054)
    drape(O.at(0, -0.055), "store", 2.801, 4.053, 1.703, 0.501, 3)
    shutter(O, 1.478, 5.579, -0.178, 2.78, 0x797267, True)
    wall(O, 1.383, 5.694, coal, 2.728, 3.384, -0.237, 0.489, "Oak")
    letters(O, "串焼き  炭火", 3.516, -0.27, 3.023, 2.829, 0.434, 0xFFC572, 0.038)
    box(O, "Iron", 0x4E3430, 3.539, -0.277, 3.421, 4.511, 0.971, 0.077, pitch=0.129)
    lantern(O, 1.595, -0.393, 1.873, 2.738, 0.825)
    # Mount on the pier beside the moving shutter. Clear the pavement
    # by 2.17 m while staying below the sloping edge of the awning.
    blade(O, "catch", 5.655, -0.49, 2.735, 0.36, 1.13, 0x703B25)
    plaque(O, "pop", 6.666, -0.124, 1.428, 0.297, 0.421, "Print", 0x755E48, 0.084)
    # One open end for staff (0.86 m between the wall and the oak).
    # The stool legs and foot rail are on the guest side. Behind the
    # counter a full 0.79 m separates its edge from the hot line.
    box(O, "Oak", 0xD19457, 3.91, 2.052, 0.991, 3.184, 0.488, 0.085, 0.009)
    box(O, "Oak", cedar, 3.91, 2.121, 0.520, 3.143, 0.302, 0.86)
    box(O, "Oak", patina, 3.91, 1.954, 0.862, 3.143, 0.038, 0.133, 0.005)
    rod(O, "Iron", 0xB78753, (2.414, 1.831, 0.302), (5.398, 1.831, 0.302), 0.024)
    for x in [2.442, 3.494, 4.51, 5.387]:
        rod(O, "Iron", 0xB78753, (x, 1.83, 0.302), (x, 1.992, 0.302), 0.021)
    for x, y in [(2.58, 1.301), (3.32, 1.332), (4.014, 1.334), (4.662, 1.316), (5.243, 1.367)]:
        turn(O, "Iron", char, x, y, 0.092, [(0.157, 0), (0.157, 0.019), (0.069, 0.04), (0.055, 0.564)], 12)
        turn(O, "Oak", cedar, x, y, 0.656, [(0.163, 0), (0.184, 0.051), (0.17, 0.076)], 14)
        ring(O, "Fine", 0xC69365, x, y, 0.697, 0.179, 0.005)
    for x in (2.289, 4.651):
        box(O, "Oak", cedar, x, 3.552, 1.547, 1.18, 0.238, 0.065)
        box(O, "Iron", 0xAF8146, x, 3.44, 1.609, 1.179, 0.014, 0.076)
        for k in (-1, 1):
            rod(O, "Iron", char, (x + k * 0.494, 3.484, 1.521), (x + k * 0.494, 3.69, 1.333), 0.014)
        for j in range(6):
            sake(
                O.at(x - 0.44 + j * 0.172, 3.536 + 0.012 * cos(j * 28), 0.139 * sin(3 * j), 1.58),
                "sake" + str(j),
                [0.82, 1.0, 0.925, 0.95, 0.788, 0.921][j],
                [0x304332, 0x604328, 0x292F32][j % 3],
            )
    # Braced stove on a steel cabinet. The cladding is unbroken at the
    # bottom, with a separate removable ash pan and real bent pull.
    box(O, "Iron", 0x5D5B57, 3.543, 3.399, 0.548, 1.084, 0.507, 0.897, 0.012)
    box(O, "Iron", 0xB4ADA3, 3.543, 3.39, 1.029, 1.141, 0.571, 0.068, 0.009)
    for i in range(2):
        x = 3.282 + 0.534 * i
        box(O, "Iron", 0x918F88, x, 3.133, 0.567, 0.509, 0.031, 0.813, 0.004)
        rod(O, "Iron", char, (x - 0.112, 3.112, 0.876), (x + 0.112, 3.112, 0.876), 0.015)
    box(O, "Iron", 0x97938A, 3.536, 3.397, 1.197, 0.846, 0.525, 0.269)
    box(O, "Iron", 0x544E48, 3.534, 3.133, 1.171, 0.758, 0.017, 0.124, 0.01)
    box(O, "Iron", 0x938D82, 3.534, 3.119, 1.17, 0.74, 0.017, 0.112, 0.01)
    path(
        O,
        "Iron",
        char,
        [(3.437, 3.12, 1.151), (3.437, 3.089, 1.151), (3.649, 3.089, 1.151), (3.649, 3.12, 1.151)],
        0.009,
    )
    for j in range(11):
        box(O, "Iron", char, 3.161 + j * 0.074, 3.117, 1.218, 0.041, 0.029, 0.012)
        box(O, "Iron", 0x463834, 3.17 + j * 0.074, 3.137, 1.293, 0.031, 0.017, 0.036)
    for side in (-1, 1):
        x = 3.536 + side * 0.419
        box(O, "Iron", alu, x, 3.39, 1.365, 0.014, 0.506, 0.195)
        rod(O, "Iron", steel, (x - side * 0.012, 3.211, 1.393), (x - side * 0.012, 3.561, 1.393), 0.012)
    for y in [3.211, 3.561]:
        rod(O, "Iron", steel, (3.132, y, 1.419), (3.941, y, 1.419), 0.014)
    for j in range(5):
        for i in range(4):
            turn(
                O,
                "Object",
                0x332D2C,
                3.227 + j * 0.151,
                3.217 + i * 0.108,
                1.331,
                [(0.045, 0), (0.056, 0.043), (0.038, 0.067)],
                7,
            )
        box(O, "Iron", alu, 3.222 + j * 0.151, 3.385, 1.437, 0.012, 0.406, 0.011)
    # No unattended drinks. Two prep caddies and a clean stack by the
    # empty service end, with the centre clear for handing dishes out.
    for j, x in enumerate((2.937, 4.367, 5.217)):
        condiments(O.at(x, 2.164, 0.065 * j - 0.037, 1.034), char)
    for i in range(4):
        turn(
            O,
            "Object",
            0xE8DAB7,
            2.531,
            2.157,
            1.034 + i * 0.012,
            [(0.052, 0), (0.096, 0.023), (0.095, 0.033), (0.086, 0.032), (0.054, 0.008)],
            12,
        )
    for x in (2.549, 3.831, 4.962):
        for i in range(2):
            rod(
                O,
                "Fine",
                0xEACF94,
                (x - 0.109, 1.917 + i * 0.012, 1.039),
                (x + 0.103, 1.917 + i * 0.012, 1.039),
                0.004,
                6,
            )
        box(O, "Object", cream, x - 0.048, 1.923, 1.04, 0.153, 0.028, 0.014, 0.002)
        box(O, "Object", red, x + 0.005, 1.923, 1.048, 0.008, 0.027, 0.003)
    turn(
        O,
        "Iron",
        0x817566,
        3.535,
        3.375,
        2.045,
        [(0.346, 0), (0.351, 0.067), (0.136, 0.302), (0.133, 0.721)],
        14,
    )
    ring(O, "Iron", 0x585554, 3.535, 3.375, 2.08, 0.35, 0.015)
    turn(O, "Glow", 0xFFD197, 3.535, 3.375, 2.035, [(0.235, 0), (0.236, 0.013)], 14)
    menu(O, 1.611, 5.471, 3.641, 2.337)
    for x in (2.034, 3.539, 5.023):
        light(O, x, 2.125, 2.745, 48)
    return {
        "front": ((4.587, -5.963, 1.586), (3.759, 0.154, 1.884), 46),
        "detail": ((2.371, -1.972, 1.565), (3.824, 0.117, 1.488), 54),
    }


views = roomgrill() if key == "grill" else supper()
