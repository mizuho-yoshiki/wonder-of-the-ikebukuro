"""The corner by exit 12, the confectioner and the ramen shop.

The catalogue keys predate the photographic survey. They identify parcels,
not the current shop type. Local coordinates follow the actual PLATEAU edge.
"""

from math import pi, sin, cos, tau
from architecture import (
    W,
    H,
    alu,
    steel,
    graphite,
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
    shutter,
    blade,
    storeys,
    ivy,
    blades,
    vent,
    drainage,
    staff,
    framed,
)
from model import (
    O,
    key,
    box,
    bar,
    ellipse,
    part,
    pane,
    grid,
    path,
    turn,
    letters,
    rod,
    add,
    sign,
    section,
    faces6,
)

milk = 0xEFE4C9
dark = 0x23222A
brass = 0xAA8950
oak = 0x876045
navy = 0x212237
ink = 0x332D2A


def board(f, x, y, z, face, w, h, colour):
    slope = 0.12
    hinge = z + h + 0.056
    # A pair of trestles standing on the pavement, rather than a floating poster.
    for j in [-1, 1]:
        for s in [-1, 1]:
            u = x + j * (w / 2 + 0.011)
            bar(f, "Iron", colour, (u, y, hinge), (u, y + s * hinge * slope, 0.039), 0.024)
            box(f, "Object", ink, u, y + s * hinge * slope, 0.03, 0.046, 0.048, 0.028, 0.005)
    for d in [-1, 1]:
        box(f, "Iron", colour, x, y + d * 0.012, hinge, w + 0.033, 0.037, 0.035, 0.005)
    box(f, "Iron", colour, x, y - (z + 0.056 + h * 0.5) * slope, z + h * 0.5, w, 0.037, h, 0.006, -slope)
    sign(
        f,
        face,
        x,
        y - (z + 0.056 + h * 0.5) * slope - 0.02,
        z + h * 0.5,
        w - 0.029,
        h - 0.031,
        "Print",
        -slope,
    )


def buyer():
    section("Q1 • Hirose, angled corner and fixed panes")
    tint = 0xCDCDD1
    for j in range(3):
        f, w = frame(j)
        for i in range(8):
            bottom = 3.571 + i * (H - 3.562) / 8
            height = (H - 3.562) / 8
            wall(f, 0, w, tint, bottom, bottom + height, 0.053, 0.218)
            if w > 2:
                x = w * 0.5
                bw = w - (1.235 if j == 0 else 0.54)
                mid = bottom + 0.451 + height * 0.29
                box(f, "Iron", 0x555965, x, 0.024, mid, bw + 0.092, 0.08, height * 0.62)
                pane(f, "Lacquer", 0x697988 if i == 0 else 0x66717F, x, -0.02, mid, bw, height * 0.569)
                for k in range(1, 3 if j == 0 else 2):
                    box(
                        f,
                        "Iron",
                        0xA6A7AD,
                        (w - bw) * 0.5 + k * bw / (3 if j == 0 else 2),
                        -0.034,
                        mid,
                        0.029,
                        0.037,
                        height * 0.589,
                    )
            for k in range(1, round(w / 1.34)):
                box(
                    f,
                    "Iron",
                    0x787776,
                    k * w / round(w / 1.34),
                    0.05,
                    bottom + height - 0.37,
                    0.013,
                    0.009,
                    0.694,
                )
            box(f, "Iron", 0x797679, w / 2, 0.05, bottom + height - 0.013, w, 0.009, 0.014)
        if j == 0:
            continue
        wall(f, 0, w, navy, -0.207, 3.577, -0.019, 0.158)
        plinth(f, 0, w, 0x252431, -0.04, 0.083)
        if j == 1:
            plaque(f, "buy", 0.624, -0.088, 1.61, 1.087, 1.06, "Lit", milk, 0.067)
        else:
            plaque(f, "buy", 1.057, -0.081, 1.596, 1.112, 1.07, "Lit", milk, 0.063)
            wall(f, 2.117, w, 0x55565C, -0.207, 3.55, -0.031, 0.148)
            # Right hand building portal is a separate entrance.
            entry(f, 2.238, w - 0.119, -0.091, 2.628, alu, False, film=True)
            box(f, "Iron", 0xBDBAB9, 3.071, -0.443, 2.698, 2.083, 0.939, 0.152, 0.047)
            light(f, 3.023, -0.388, 2.62, 21)
            blade(f, "side", 0.095, -0.327, 5.209, 0.583, 1.761)
    section("Q2 • Navy enamel, relief mark, wide automatic doors")
    wall(O, 0, 2.434, navy, -0.213, 3.574, -0.024, 0.28)
    wall(O, 7.143, W, navy, -0.213, 3.574, -0.024, 0.28)
    wall(O, 2.426, 7.148, navy, 2.694, 3.574, -0.024, 0.412)
    for a, b in ((0, 2.436), (7.141, W)):
        plinth(O, a, b, 0x171728, -0.035, 0.081)
    # The depth is limited by the acute angle of the parcel at the west end.
    room(
        O,
        0.529,
        W - 0.448,
        4.817,
        2.746,
        0.054,
        0,
        0xAF8962,
        0x363642,
        0x424450,
        0x40414A,
        0.121,
        rake=-0.671,
        left_rake=0.701,
    )
    for a, b, n in ((2.442, 3.598, 2), (5.952, 7.144, 2)):
        window(O, a, b, n, 0.29, 0.092, 2.645, alu, slim=0.036)
        for x in (a + 0.142, b - 0.161):
            box(O, "Iron", 0xA79073, x, 0.321, 1.339, 0.027, 0.041, 2.463)
    entry(O, 3.625, 5.94, 0.273, 2.662, alu)
    for z in (0.08, 2.664):
        box(O, "Iron", alu, 4.79, 0.178, z, 4.704, 0.22, 0.056)
    for x in (3.614, 5.948):
        box(O, "Iron", 0xCECCBE, x, 0.195, 1.393, 0.079, 0.171, 2.617)
    for j in (-1, 1):
        box(O, "Iron", 0xB69C73, 4.781 + 0.171 * j, 0.122, 1.129, 0.027, 0.031, 0.59, 0.008)
    # Short pins hold the brushed pull strips to each leaf.
    for s in (-1, 1):
        u = 4.781 + 0.171 * s
        for h in (0.901, 1.354):
            rod(O, "Iron", brass, (u, 0.131, h), (u, 0.267, h), 0.011)
    # Two half-height umbrella slots with a small toe recess by the entrance.
    g = O.at(2.755, 0.628, 0.046, 0.054)
    box(g, "Iron", ink, 0, 0, 0.036, 0.371, 0.221, 0.069, 0.009)
    for a in (-1, 1):
        for b in (-1, 1):
            rod(g, "Iron", ink, (0.166 * a, 0.09 * b, 0.053), (0.166 * a, 0.09 * b, 0.467), 0.009)
        box(g, "Iron", brass, 0, 0.09 * a, 0.469, 0.347, 0.017, 0.022)
    for j in range(4):
        box(g, "Iron", ink, (j - 1.5) * 0.111, 0, 0.467, 0.017, 0.187, 0.021)
    # Paper trays anchor the pad and tethered pen to the work surface.
    box(O, "Oak", oak, 4.36, 2.997, 1.123, 0.412, 0.298, 0.016, 0.006)
    turn(O, "Iron", brass, 4.689, 2.937, 1.115, [(0.048, 0), (0.041, 0.014), (0.017, 0.048)], 12)
    rod(O, "Iron", dark, (4.689, 2.937, 1.15), (4.727, 2.957, 1.297), 0.007)
    # Small jar and individually angled leaves at the end of the desk.
    t = O.at(5.391, 3.112, 0, 1.115)
    turn(t, "Iron", 0x43586B, 0, 0, 0, [(0.058, 0), (0.071, 0.089), (0.049, 0.129)], 12)
    for j in range(8):
        a = j * 2.39
        u = 0.087 * cos(a)
        v = 0.087 * sin(a)
        top = 0.226 + 0.069 * cos(a * 1.928)
        rod(t, "Object", 0x2F563B, (0, 0, 0.077), (u, v, top), 0.004, 5)
        ellipse(t, "Object", [0x5C8641, 0x7B975D, 0x2E612B][j % 3], u, v, top, 0.071, 0.046, 0.041, 7)
    plaque(O, "window", 1.265, -0.101, 1.62, 1.944, 1.48, "Lit", 0x151721, 0.073)
    sign(O, "goods", 7.945, -0.027, 1.529, 1.149, 2.221)
    sign(O, "mark", 2.999, -0.029, 3.121, 0.724, 0.637, "Lit")
    letters(O, "ブランディア", 5.201, -0.061, 3.112, 3.562, 0.522, 0xF2EEDB, 0.073, "Letter")
    plaque(O, "hours", 6.533, 0.191, 1.526, 0.419, 0.105, "Print", navy, 0.054)
    box(O, "Cotton", 0x383339, 4.813, 0.944, 0.068, 2.607, 1.058, 0.026, 0.011)
    section("Q3 • Entry desk, display cabinet and two blue armchairs")
    # Earth-coloured countertop and a recessed toe kick, with room to work behind it.
    box(O, "Oak", 0x645042, 4.706, 3.081, 0.564, 1.752, 0.574, 1.003, 0.016)
    box(O, "Wall", 0xD9C9AD, 4.702, 2.766, 0.602, 1.627, 0.069, 0.819, 0.013)
    box(O, "Oak", 0xCEA669, 4.705, 3.041, 1.073, 1.839, 0.664, 0.083, 0.017)
    sign(O, "inside", 4.462, 4.721, 1.689, 1.044, 0.32, "Lit")
    box(O, "Iron", dark, 4.863, 3.184, 1.139, 0.318, 0.172, 0.048, 0.011)
    box(O, "Iron", dark, 4.863, 3.185, 1.231, 0.047, 0.05, 0.169)
    box(O, "Iron", dark, 4.863, 3.171, 1.365, 0.463, 0.044, 0.287, 0.014, 0.092)
    for j in range(3):
        z = 1.141 + j * 0.019
        box(
            O,
            "Object",
            [0xE4D9C8, 0x6E7A8E, 0xDDC4A4][j],
            4.392 - 0.012 * j,
            2.994,
            z,
            0.324,
            0.246,
            0.019,
            0.006,
        )
    for j in (0, 1):
        g = O.at(6.587 - j * 0.541, 1.161 + j * 0.964, -pi * 0.57)
        for dx in [-0.247, 0.247]:
            for dy in [-0.184, 0.184]:
                rod(g, "Oak", oak, (dx, dy, 0.055), (0.917 * dx, 0.93 * dy, 0.364), 0.022)
        box(g, "Twill", 0x2A4161, 0, 0, 0.444, 0.602, 0.531, 0.163, 0.065)
        box(g, "Cotton", 0x233654, 0, 0.201, 0.684, 0.677, 0.153, 0.572, 0.066, -0.104)
        for s in [-1, 1]:
            box(g, "Twill", 0x304667, s * 0.307, -0.054, 0.58, 0.093, 0.447, 0.27, 0.043)
    g = O.at(2.317, 1.632, 0.96)
    box(g, "Oak", oak, 0.012, 0, 0.346, 1.442, 0.392, 0.582, 0.015)
    for z in [0.637, 0.992, 1.403]:
        box(g, "Iron", brass, 0.009, 0, z, 1.461, 0.404, 0.031, 0.007)
    for x in (-0.684, 0.688):
        box(g, "Iron", brass, x, -0.136, 1.021, 0.031, 0.042, 0.738)
    pane(g, "Case", 0xD3D7E2, 0.003, -0.15, 1.018, 1.389, 0.771)
    for i in range(5):
        box(
            g,
            "Object",
            [0xA9674D, ink, 0x78533F, 0x664445, ink][i],
            -0.49 + 0.251 * i,
            0,
            0.729,
            0.218,
            0.154,
            0.15,
            0.019,
        )
        turn(g, "Iron", brass, -0.49 + 0.251 * i, 0.012, 1.012, [(0.058, 0), (0.056, 0.037)], 8)
    # A glazed shoulder bag case. Handles and metal fittings extend past the fronts.
    for i in range(5):
        u = -0.49 + 0.251 * i
        path(
            g,
            "Iron",
            brass,
            [(u - 0.048, 0, 0.793), (u - 0.039, 0, 0.868), (u + 0.037, 0, 0.868), (u + 0.056, 0, 0.795)],
            0.007,
            5,
        )
        box(g, "Iron", brass, u, -0.08, 0.749, 0.043, 0.011, 0.023, 0.002)
        if i != 1:
            # Watch cushion, buckle and an elliptical strap. The stem sits on the riser.
            turn(g, "Twill", navy, u, 0.012, 1.048, [(0.054, 0), (0.057, 0.038), (0.041, 0.073)], 10)
            rod(g, "Iron", brass, (u, -0.033, 1.088), (u, -0.055, 1.088), 0.034, 12)
            rod(g, "Wall", milk, (u, -0.056, 1.088), (u, -0.059, 1.088), 0.028, 12)
            box(g, "Object", dark, u, -0.061, 1.088, 0.029, 0.005, 0.003)
    box(g, "Case", 0xA7C6C4, 0, 0.142, 1.012, 1.351, 0.016, 0.717)
    for x in (-0.681, 0.684):
        box(g, "Case", 0xA7C6C4, x, 0, 1.012, 0.012, 0.318, 0.707)
    for z in (0.957, 1.371):
        box(g, "Glow", warm, 0, -0.111, z, 1.335, 0.016, 0.017)
    for u, y in [(3.51, 1.035), (5.938, 1.146), (3.29, 2.873), (5.732, 2.891), (4.588, 3.891)]:
        light(O, u, y, 2.742, 44, warm)
    for x in (4.042, 4.681, 5.314):
        rod(O, "Iron", brass, (x, 3.113, 2.724), (x, 3.114, 2.117), 0.009)
        turn(O, "Iron", brass, x, 3.113, 1.965, [(0.117, 0), (0.091, 0.051), (0.028, 0.15)], 16)
        ellipse(O, "Glow", warm, x, 3.112, 1.952, 0.051, 0.051, 0.044)
    ivy(O, 3.101, 1.014, 0.054, 0.805)


def sweets():
    section("N1 • Miharado, narrow ceramic piers, shutters in their pocket")
    stone = 0xD4CCBF
    storeys(O, W, 3.93, 4, 3, 0xBDB5AA, 0x4F4840, "ribbon")
    room(
        O,
        0.071,
        W - 0.041,
        7.774,
        2.823,
        0.052,
        0.537,
        0x928473,
        0x67564C,
        0x483A33,
        0xD7CDBA,
        0.082,
        left_rake=0.057,
        rake=0.024,
    )
    for a, b in [(0, 0.456), (W - 0.509, W)]:
        wall(O, a, b, stone, -0.21, 3.932)
        seal(O, a, b, 0.1, 3.908, -0.006, 0xAEAA9E, 0.069, 0.279)
        plinth(O, a, b, 0x645F5C, -0.013, 0.169)
    wall(O, 0.452, W - 0.505, stone, 2.669, 3.935)
    seal(O, 0.451, W - 0.504, 2.683, 3.897, -0.006, 0xBDB2A6, 0.069, 0.279)
    box(O, "Iron", ink, W * 0.501, -0.106, 2.818, W - 0.603, 0.279, 0.134, 0.016)
    for j in range(3):
        u = 1.442 + 1.398 * j
        letters(O, "三原堂"[j], u, -0.052, 3.391, 0.641, 0.531, 0x382F31, 0.093)
    # Recessed showcase to the right of a sheltered two-panel entrance.
    wall(O, 0.454, 0.553, ink, 0.019, 2.709, 0.032, 1.172)
    wall(O, 0.605, 1.903, 0x695845, -0.21, 2.695, 1.161, 0.14, "Oak")
    wall(O, 0.444, W - 0.494, 0x4C443F, 2.598, 2.74, 0.052, 1.22, "Iron")
    entry(O, 1.908, 3.638, 1.162, 2.644, 0x494444)
    window(O, 3.671, W - 0.53, 1, 0.601, 0.503, 2.632, 0x534C44, slim=0.055)
    wall(O, 3.671, W - 0.527, 0x69635F, -0.16, 0.504, 0.452, 0.187, "Iron")
    window(O.at(3.662, 1.169, -pi / 2), 0, 0.569, 1, 0, 0.497, 2.617, ink)
    plaque(O, "sweets", 1.103, 1.095, 1.477, 0.824, 1.291, "Print", dark, 0.062)
    shutter(O, 0.369, W - 0.399, 0.022, 2.735, 0x847E77, True)
    box(O, "Cotton", 0x7E736D, 2.781, 0.652, 0.067, 1.432, 0.992, 0.019, 0.011)
    ivy(O, 1.499, 0.658, 0.05, 0.854)
    board(O, 0.855, 0.319, 0.094, "sweets", 0.508, 0.772, ink)
    section("N2 • Four cloth panels and a dark wooden rail")
    rod(O, "Oak", 0x664A32, (1.439, 0.242, 2.671), (4.182, 0.241, 2.671), 0.034, 12)
    for x in (1.562, 4.097):
        rod(O, "Iron", oak, (x, 0.237, 2.677), (x, 0.237, 2.789), 0.014)
    for i in range(4):
        x = 1.672 + 0.575 * i
        grid(
            "Cotton",
            0xEFE0C0,
            7,
            3,
            lambda u, v: O(
                x + 0.562 * u,
                0.241 + 0.013 * cos(9 * u + i) + 0.006 * sin(6 * v + i),
                2.012 + 0.629 * v + 0.006 * sin(5 * u + i),
            ),
        )
        for j in [0, 1, 2]:
            box(O, "Cotton", milk, x + 0.073 + 0.203 * j, 0.218, 2.651, 0.084, 0.03, 0.095, 0.011)
    sign(O, "seal", 2.809, 0.211, 2.324, 0.53, 0.441)
    # Track lights point into the display and leave the centre aisle unobstructed.
    for x in (1.089, 2.765, 4.548):
        for y in (0.711, 2.374, 4.372, 6.074):
            light(O, x, y, 2.597 if y < 1 else 2.815, 22)
    section("N3 • Low glazed display, trays, boxed and loose sweets")
    for j, (x, w, y) in enumerate(((4.423, 1.397, 0.784), (2.985, 3.544, 5.489))):
        h = 0.472 if not j else 0.279
        box(O, "Oak", 0x463326, x, y + 0.147, h * 0.5 + 0.027, w, 0.604, h - 0.042, 0.007)
        for dx in [-1, 1]:
            for k in [-1, 1]:
                box(
                    O,
                    "Iron",
                    brass,
                    x + dx * (w * 0.5 - 0.024),
                    y + 0.144 + k * 0.263,
                    h + 0.474,
                    0.033,
                    0.033,
                    0.982,
                )
        for row in range(3):
            z = h + 0.032 + row * 0.307
            box(O, "Iron", brass, x, y + 0.139, z, w, 0.588, 0.029, 0.004)
            box(O, "Glow", 0xFFE0A2, x, y - 0.114, z + 0.279, w - 0.032, 0.037, 0.017)
            n = 3 if not j else 8
            for m in range(n):
                q = x + (m - (n - 1) / 2) * ((w - 0.083) / n)
                tint = [0xAA543F, 0x997157, 0xC5A052, 0xA0A06F, 0x95614E][(m + row * 2 + j) % 5]
                if row == 0:
                    for k in range(1 + (m * 3 + j) % 3):
                        z0 = z + 0.05 + 0.066 * k
                        box(O, "Wall", tint, q, y + 0.201, z0, 0.354, 0.291, 0.066, 0.009)
                        box(O, "Cotton", 0xD4CAAE, q + 0.082, y + 0.201, z0, 0.073, 0.295, 0.068)
                        if k == 0:
                            sign(O, "box", q - 0.046, y + 0.052, z0, 0.19, 0.042)
                else:
                    turn(
                        O,
                        "Lacquer",
                        0x4F3329,
                        q,
                        y + 0.184,
                        z + 0.016,
                        [(0.123, 0), (0.161, 0.017), (0.162, 0.026)],
                        12,
                    )
                    for k in range(3 + (m % 2)):
                        if (m * 7 + k * 2 + row) % 13 == 0:
                            continue
                        tx = q + 0.057 * (2 * (k % 2) - 1)
                        ty = y + 0.184 + 0.051 * (2 * (k // 2) - 1)
                        colour = tint if row == 1 else [0x99AB73, 0xEDAFAD, 0xEFDBA2, 0xF1DABC][(k + m) % 4]
                        ellipse(O, "Object", colour, tx, ty, z + 0.077, 0.046, 0.043, 0.037, 8)
                        if row == 2:
                            ellipse(O, "Object", 0xE7B154, tx, ty, z + 0.113, 0.011, 0.012, 0.006, 6)
                box(O, "Object", milk, q, y - 0.048, z + 0.057, 0.144, 0.028, 0.067, 0.003, -0.241)
                sign(O, "flavour" + str((m + row) % 5), q, y - 0.064, z + 0.061, 0.137, 0.054, "Tag", -0.241)
        pane(O, "Case", 0xD5CFBB, x, y - 0.134, h + 0.49, w - 0.042, 0.913)
        box(O, "Oak", 0x775B49, x, y + 0.144, h + 0.973, w, 0.652, 0.062, 0.008)
    section("N4 • Stock behind the till and gift wrapping")
    for j in (0, 1, 2):
        z = 0.853 + j * 0.363
        box(O, "Oak", oak, 3.136, 7.438, z, 3.699, 0.432, 0.037)
        for k in range(9):
            x = 1.539 + k * 0.4
            for m in range(1 + (j + 2 * k) % 3):
                box(
                    O,
                    "Object",
                    [0x85332A, 0xE7CDAA, 0x98846D][k % 3],
                    x,
                    7.43,
                    z + 0.064 + m * 0.09,
                    0.352,
                    0.352,
                    0.088,
                    0.005,
                )
                box(O, "Cotton", milk, x - 0.084, 7.427, z + 0.064 + m * 0.09, 0.059, 0.358, 0.088)
    box(O, "Iron", dark, 3.282, 5.613, 1.328, 0.379, 0.209, 0.095, 0.014)
    box(O, "Iron", ink, 3.291, 5.61, 1.502, 0.286, 0.053, 0.251, 0.016, -0.224)
    box(O, "Iron", brass, 4.562, 0.918, 1.523, 0.263, 0.226, 0.088, 0.008)
    plaque(O, "sweets", 4.551, 0.82, 1.816, 0.391, 0.55, "Print", oak, 0.036)


def gem(f, x, y, z, tone):
    # Festival lanterns under the sockets. Pleats, end caps and a suspension link.
    rod(f, "Iron", ink, (x, y, z + 0.126), (x, y, 2.718), 0.009, 6)
    turn(f, "Iron", ink, x, y, z - 0.156, [(0.052, 0), (0.053, 0.312)], 10)
    turn(
        f,
        "Glow",
        tone,
        x,
        y,
        z - 0.136,
        [(0.051, 0), (0.116, 0.065), (0.121, 0.163), (0.107, 0.219), (0.054, 0.272)],
        12,
    )
    for h, r in ((-0.062, 0.118), (0, 0.122), (0.06, 0.117)):
        turn(f, "Object", 0xDCB988, x, y, z + h, [(r, 0), (r, 0.006)], 12)
    sign(f, "light", x, y - 0.125, z, 0.13, 0.082)


def noodles():
    section("L1 • The seventh Miyake building, around the real return")
    g, width = frame(1)
    # Narrow front faces the cross street. The other frontage turns south down the alley.
    for i, (f, w) in enumerate([(O, W), (g, width)]):
        storeys(f, w, 3.501, 4, 3 if i else 5, 0xADA18F, 0x53483B, "punch")
        plaque(
            f,
            "bar",
            1.86 if not i else w - 0.912,
            -0.075,
            4.766,
            3.421 if not i else 1.745,
            0.638,
            "Print",
            milk,
            0.094,
        )
        if i == 0:
            continue
        wall(f, 0.041, 1.978, 0x5A432E, 0.07, 2.221, -0.004, 0.065, "Oak")
        for j in range(17):
            box(f, "Oak", 0x462E1D, 0.088 + j * 0.111, -0.018, 1.164, 0.049, 0.067, 2.214)
        for j in range(3):
            plaque(
                f,
                "meal" + str(j),
                0.496 + j * 0.531,
                -0.105,
                1.472,
                0.488,
                0.737,
                "Lit",
                0x281D1B,
                0.078,
                0.008,
            )
    door_a, door_b = 2.072, 4.34
    # The 4.1 m return has a fitted side window. The
    # adjoining stair portal is shut off by a full partition.
    wall(g, 0.024, door_a, ink, -0.187, 2.653, 0.191, 0.163, "Oak")
    wall(g, door_b, width, ink, -0.187, 2.653, 0.023, 0.297, "Oak")
    for j in range(2):
        plaque(g, "meal" + str(j + 1), 4.717 + j * 0.615, -0.061, 1.278, 0.54, 0.887, "Print", ink, 0.068)
    entry(g, door_a, door_b, 0.109, 2.537, 0x3B3328, False)
    plaque(g, "logo", 3.272, 0.01, 1.417, 0.716, 0.333, "Print", ink, 0.068, 0.011)
    wall(g, door_a, door_b, 0x675641, 2.517, 2.729, 0.147, 0.105, "Oak")
    section("L2 • Projecting light boxes, sockets, red lanterns and clipped posters")
    for i, (f, w) in enumerate([(O, 4.172), (g, width)]):
        wall(f, 0, w, ink, 2.586, 3.484, -0.264, 0.631, "Iron")
        plaque(
            f,
            "soup" if i else "meal2",
            w / 2 if i else 0.548,
            -0.293,
            3.016,
            w - 0.105 if i else 0.924,
            0.709,
            "Lit",
            ink,
            0.095,
        )
        if not i:
            for j in range(3):
                plaque(
                    f,
                    "meal" + str(j),
                    1.534 + j * 1.041,
                    -0.291,
                    3.016,
                    1.027,
                    0.709,
                    "Lit",
                    ink,
                    0.058,
                    0.008,
                )
        else:
            plaque(f, "day", 3.078, -0.105, 3.866, 3.99, 0.598, "Lit", dark, 0.142)
        n = int(w / 0.209)
        for side in [2.627, 3.431]:
            for m in range(n):
                x = (m + 0.532) * w / n
                rod(f, "Iron", ink, (x, -0.287, side), (x, -0.335, side), 0.036, 7)
                ellipse(f, "Glow", warm, x, -0.346, side, 0.024, 0.026, 0.024, 7)
        for j in range(7 if i else 4):
            x = 0.511 + 0.761 * j
            gem(f, x, -0.164, 2.362, 0xF8D89E if j % 3 == 0 else 0xEDE0BE)
    wall(O, 0.015, 4.137, 0x271E18, -0.176, 0.921, -0.019, 0.243, "Oak")
    window(O, 0.089, 4.117, 5, 0.093, 0.927, 2.636, ink, 0.986, 1.31)
    for i in range(32):
        box(O, "Oak", 0x553627, 0.073 + i * 0.127, -0.058, 0.442, 0.068, 0.093, 0.86)
    for j in range(4):
        plaque(O, "meal" + str(j % 3), 0.673 + 0.872 * j, -0.062, 1.529, 0.739, 0.824, "Lit", ink, 0.092)
    # The waist wall turns the corner, with no door through the glass return.
    floor = [(-0.489, 5.833), (0.0, 0), (4.142, 0), (4.142, 5.791)]
    for z, h, c in [(-0.208, 0.048, 0x9A805C), (2.647, 2.77, 0x393125)]:
        add("Wall", c, [O(u, v, w) for w in (z, h) for u, v in floor], faces6)
    wall(O, 0, 4.184, 0x60554F, 0.048, 2.702, 5.693, 0.107)
    wall(O, 4.091, 4.214, 0x5B524C, 0.048, 2.711, 0.113, 5.59)
    for x in (0.657, 2.181, 3.43):
        for y in (1.28, 3.669):
            light(O, x, y, 2.641, 36)
    section("L3 • Counter seats clear of the entrance and a preparation pass")
    box(O, "Oak", ink, 2.782, 2.971, 0.518, 0.566, 4.233, 0.931, 0.017)
    box(O, "Oak", 0xA67142, 2.762, 2.967, 0.995, 0.747, 4.328, 0.071, 0.021)
    for j in range(6):
        y = 1.109 + 0.731 * j
        turn(
            O,
            "Iron",
            graphite,
            1.967,
            y,
            0.054,
            [(0.171, 0), (0.164, 0.051), (0.055, 0.059), (0.047, 0.569), (0.146, 0.611)],
            10,
        )
        turn(O, "Twill", 0x392721, 1.965, y, 0.661, [(0.156, 0), (0.165, 0.062)], 12)
        if j % 2 == 0:
            for n in range(3):
                u = 2.803 + 0.087 * n
                turn(
                    O,
                    "Object",
                    [ink, 0xB32915, brass][n],
                    u,
                    y,
                    1.031,
                    [(0.036, 0), (0.035, 0.108), (0.023, 0.125)],
                    8,
                )
                turn(O, "Lacquer", milk, u, y, 1.154, [(0.026, 0), (0.013, 0.026)], 8)
            sign(O.at(3.091, y + 0.259, -pi / 2), "meal" + str(j // 2), 0, -0.001, 1.189, 0.177, 0.277)
            box(O, "Iron", ink, 3.119, y + 0.259, 1.191, 0.043, 0.184, 0.305)
    wall(O, 1.464, 4.089, 0x969082, 1.966, 2.653, 5.182, 0.521, "Iron")
    for i in range(3):
        plaque(O, "meal" + str(i), 1.936 + i * 0.739, 5.127, 2.282, 0.568, 0.553, "Lit", ink, 0.083)
    board(g, 1.202, -0.259, 0.167, "meal0", 0.556, 0.877, ink)
    section("L4 • Alley side, slatted stairwell and second entrance")
    # This side of the parcel is much narrower than the original taproom.
    room(O, 4.167, 7.528, 4.697, 2.814, 0.055, 0.34, 0x66574A, 0x8C7B69, start=0.122, well=(2.32, 4.619))
    wall(O, 4.159, W, 0xB6A98F, 2.613, 3.506, -0.042, 0.298)
    for a, b in [(4.137, 4.478), (5.759, 6.173), (7.18, 7.573), (9.637, W)]:
        wall(O, a, b, 0x302923, -0.167, 2.716, 0.016, 0.203, "Oak")
        blades(O, (a + b) / 2, -0.008, 1.377, b - a - 0.056, 2.566, max(4, int((b - a) / 0.06)))
    entry(O, 4.487, 5.744, 0.152, 2.655, ink, False, film=True)
    plaque(O, "bar", 5.163, -0.128, 2.983, 1.949, 0.547, "Lit", 0x382D25, 0.163)
    window(O, 6.166, 7.19, 2, 0.211, 0.067, 2.653, ink, 2.596)
    wall(O, 7.371, 7.478, 0x392E2A, 0.053, 2.866, 0.146, 4.46)
    light(O, 5.227, 0.686, 2.812, 36)
    light(O, 5.44, 3.469, 4.611, 29)
    light(O, 8.584, 3.169, 2.798, 24)
    # The next entrance is a descent to 酒蕎麦てっぺん B1F. Its lit
    # timber screen is much narrower than the adjacent double entrance.
    # Location of the door relative to the stairs is an inference. Keep
    # the outside 0.95 m and all the pedestrian pavement level.
    wall(O, 7.485, 7.983, 0x39302B, -0.152, 2.805, 0.043, 1.061, "Oak")
    wall(O, 9.232, 9.757, 0x39302B, -0.151, 2.805, 0.043, 1.079, "Oak")
    for x in (7.764, 9.468):
        blades(O, x, 0.017, 1.367, 0.409, 2.579, 7)
    wall(O, 7.556, 9.651, 0x3A342E, 2.272, 2.851, 0.288, 0.612, "Oak")
    wall(O, 7.911, 9.322, 0x463E38, -0.23, 0.055, 0.053, 1.064)
    for i in range(5):
        box(O, "Wall", 0x645A52, 8.606, 0.224 + 0.164 * i, 0.057, 1.233, 0.004, 0.003)
    plaque(O, "hall", 8.609, -0.153, 2.954, 1.932, 0.525, "Lit", 0x34261D, 0.218)
    # Single dark leaf, three columns of small panes, a low panel,
    # and a spring arm rather than paired automatic-door labels.
    for x in (8.076, 9.136):
        wall(O, x - 0.087, x + 0.087, 0x2C2220, 0.059, 2.291, 0.313, 0.138, "Oak")
    pane(O, "Glass", 0xCABDA7, 8.606, 0.389, 1.226, 0.896, 2.034)
    for i in range(4):
        box(O, "Oak", 0x4C3325, 8.149 + i * 0.305, 0.363, 1.237, 0.037, 0.084, 2.042)
    box(O, "Oak", 0x402920, 8.606, 0.369, 0.211, 0.919, 0.113, 0.262)
    for i in range(7):
        box(O, "Oak", 0x513527, 8.606, 0.357, 0.364 + i * 0.311, 0.919, 0.072, 0.037)
    box(O, "Iron", brass, 8.114, 0.286, 1.082, 0.043, 0.136, 0.221)
    box(O, "Iron", steel, 8.291, 0.284, 2.245, 0.22, 0.108, 0.076)
    bar(O, "Iron", graphite, (8.297, 0.272, 2.26), (8.622, 0.196, 2.319), 0.023)
    # A matched pair of yellow paper lanterns with wire ribs and hangers.
    box(O, "Iron", ink, 8.607, -0.038, 2.568, 1.807, 0.112, 0.083)
    for x in (7.993, 9.221):
        rod(O, "Iron", ink, (x, -0.126, 2.558), (x, -0.126, 2.407), 0.015)
        bar(O, "Iron", ink, (x, -0.197, 2.55), (x, 0.372, 2.552), 0.042)
        turn(
            O,
            "Glow",
            0xFFC43C,
            x,
            -0.126,
            1.814,
            [(0.106, 0), (0.151, 0.046), (0.156, 0.498), (0.14, 0.55), (0.092, 0.581)],
            14,
        )
        for i in range(13):
            z = 1.872 + 0.036 * i
            turn(O, "Oak", 0xCD8525, x, -0.126, z, [(0.157, 0), (0.157, 0.004)], 14, caps=False)
        for z in (1.783, 2.386):
            turn(O, "Iron", ink, x, -0.126, z, [(0.103, 0), (0.101, 0.041)], 12)
        sign(O, "favourite", x, -0.286, 2.098, 0.081, 0.366, "Lit")
    drainage(O, 10.249, -0.088, 3.959)
    for x in (7.999, 9.213):
        wall(O, x - 0.072, x + 0.072, 0x735140, -2.728, 2.825, 1.015, 4.498)
        for j in range(27):
            box(O, "Wall", 0x48372E, x, 3.27, -2.474 + 0.188 * j, 0.151, 4.368, 0.008)
    wall(O, 7.972, 9.241, 0x583E31, 2.813, 2.922, 0.927, 4.514)
    wall(O, 7.977, 9.238, 0x3C2B24, -2.713, 2.82, 5.419, 0.137)
    wall(O, 7.975, 9.249, 0x624336, -2.458, 0.055, 0.995, 0.115)
    for k in range(14):
        y = 1.11 + 0.225 * (k + 0.5)
        z = 0.055 - 0.178 * (k + 1)
        box(O, "Oak", 0x855839, 8.606, y, z - 0.144, 1.182, 0.227, 0.288)
        box(O, "Iron", brass, 8.606, y - 0.081, z + 0.004, 1.145, 0.043, 0.008)
    for i, x in enumerate((8.163, 9.053)):
        path(
            O,
            "Oak",
            0xCF9E61,
            [(x, 0.976, 0.951), (x, 1.113, 0.939), (x, 4.149, -1.465), (x, 4.482, -1.465)],
            0.027,
        )
        for j in range(4):
            y = 1.152 + j * 0.983
            z = 0.908 - j * 0.778
            rod(O, "Iron", brass, (x, y, z), (x + (0.112 if i else -0.112), y, z), 0.017)
    wall(O, 7.969, 9.22, 0x755043, -2.685, -2.437, 4.257, 1.251, "Oak")
    framed(O, 8.606, 5.374, -1.394, 0.946, 2.101, 0x261D19, brass)
    plaque(O, "hall", 8.606, 5.26, -0.165, 0.961, 0.231, "Lit", ink, 0.119, 0.016)
    for j in range(4):
        box(O, "Glow", warm, 8.111, 1.394 + 0.851 * j, 0.35 - 0.675 * j, 0.058, 0.173, 0.043)
    # Separate route upstairs at こばりさん. Keep the landing inside
    # the open well and provide a visible turn rather than a blank wall.
    left, right = 4.518, 5.914
    center = (left + right) * 0.5
    w = right - left
    box(O, "Twill", 0x482B20, center, 0.831, 0.062, w - 0.236, 0.829, 0.014)
    sign(O, "bar", center, 0.833, 0.071, w - 0.416, 0.241, "Print", -pi / 2)
    for k in range(7):
        y = 1.563 + 0.271 * k
        z = 0.055 + 0.16 * (k + 1)
        box(O, "Oak", 0x714429, center, y, z - 0.129, w, 0.271, 0.258)
        box(O, "Iron", brass, center, y - 0.108, z + 0.003, w - 0.033, 0.044, 0.006)
    for x in (left + 0.084, right - 0.084):
        path(O, "Oak", oak, [(x, 1.073, 0.956), (x, 1.456, 0.956), (x, 3.338, 2.059)], 0.024)
        for j in range(0, 7, 3):
            y = 1.563 + 0.271 * j
            rod(O, "Iron", brass, (x, y, 0.212 + 0.16 * j), (x, y, 1.023 + 0.159 * j), 0.012)
    for x in (left - 0.046, right + 0.046):
        wall(O, x - 0.045, x + 0.045, 0x483930, 0.055, 2.718, 1.333, 2.093, "Oak")
    framed(O, center, 4.53, 2.229, 1.073, 2.113, 0x362219, brass, 0.037, "Oak")
    plaque(O, "bar", center, 4.412, 2.263, 0.947, 0.235, "Lit", brass, 0.154, 0.017)
    box(O, "Wall", 0x795537, center, 3.991, 1.055, w, 1.236, 0.24)
    for x in (left + 0.2, right - 0.2):
        rod(O, "Iron", ink, (x, 1.371, 2.591), (x, 1.371, 2.84), 0.018)
        box(O, "Glow", warm, x, 1.369, 2.479, 0.087, 0.092, 0.333)
    for h in (0.537, 1.176, 1.719, 2.206):
        box(O, "Oak", ink, (4.487 + 5.744) / 2, 0.171, h, 1.26, 0.043, 0.049)
    box(O, "Iron", 0x98968E, 6.672, 0.011, 0.491, 0.954, 0.568, 0.858, 0.017)
    vent(O, 6.675, -0.271, 0.485, 0.832, 0.676, 13)
    for x in (6.334, 7.024):
        box(O, "Iron", steel, x, 0.012, 0.063, 0.064, 0.573, 0.113)
    board(O, 4.191, -0.183, 0.042, "meal2", 0.357, 0.596, ink)
    blade(O, "slim", 4.228, -0.324, 3.083, 0.49, 1.359)


if key == "quick":
    buyer()
    aim = 4.88
elif key == "noodle":
    sweets()
    aim = 2.866
else:
    noodles()
    aim = 3.247
views = {
    "front": ((W * 0.37, -max(7.611, W * 1.20), 1.671), (W * 0.509, 0.1, 2.621), 51),
    "detail": ((aim - 0.945, -3.491, 1.604), (aim, 0.46, 1.592), 42),
}
if key == "lanes":
    views["stairs"] = ((8.832, -2.514, 1.719), (8.589, 0.631, 1.346), 54)
    views["bar"] = ((5.018, -2.777, 1.716), (5.093, 1.073, 1.619), 61)
    views["detail"] = ((-7.643, 4.331, 1.462), (-0.22, 3.128, 1.893), 52)
