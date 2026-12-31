"""Shinko Bldg by C8. A narrow shared entrance, not a room with two lobbies."""

from math import sin, cos, pi, tau
from architecture import (
    W,
    H,
    alu,
    steel,
    warm,
    day,
    graphite,
    wall,
    room,
    frame,
    light,
    plaque,
    framed,
    seal,
    staff,
)
from model import O, box, bar, path, pane, part, grid, turn, rod, ellipse, letters, sign, section, add, faces6

royal = 0x103DA8
ink = 0x252428
pearl = 0xECE7DC
ash = 0x959596
lime = 0xDFDCD2
grey = 0x828386


def skin():
    section("S1 • Tall projecting sign, cantilever and rolled corner")
    wall(O, 0, W, 0xA8ADB4, 2.737, H, 0.05, 0.31)
    # Left half: small windows in a vertical strip. Right: rounded metal cladding.
    for i in range(5):
        z = 3.519 + i * 2.499
        if i >= 1:
            framed(O, 0.58, 0.002, z + 0.436, 0.633, 0.578, 0x465364, alu, 0.045, "Lacquer")
            box(O, "Iron", alu, 0.58, -0.054, z + 0.237, 0.639, 0.046, 0.023)
        box(O, "Iron", 0x62676B, W / 2, 0.023, z - 0.124, W, 0.066, 0.018)
        for x in (0.958, 3.975):
            box(O, "Iron", 0x3A424F, x, -0.035, z + 0.869, 0.058, 0.214, 2.509)
    box(O, "Iron", graphite, 2.499, -0.039, 7.979, 2.959, 0.239, 8.986, 0.067)
    for x in (1.204, 3.815):
        for z in (5.256, 8.171, 10.967):
            box(O, "Iron", alu, x, -0.171, z, 0.064, 0.197, 0.061)
    plaque(O, "upper", 2.512, -0.353, 7.954, 2.706, 3.939, "Lit", alu, 0.194, 0.035)
    for z in (5.51, 10.521):
        box(O, "Iron", 0x45506A, 2.506, -0.167, z, 2.859, 0.047, 0.048)
    for j in range(4):
        x = 1.378 + j * 0.75
        path(O, "Iron", ash, [(x, -0.25, 10.21), (x, -0.535, 10.412), (x, -0.712, 10.372)], 0.016)
        box(O, "Iron", ink, x, -0.742, 10.365, 0.201, 0.148, 0.088, 0.013, 0.368)
    # First floor fascia and a recessed shutter track.
    box(O, "Iron", 0x4D4C49, 2.451, 0.162, 2.832, 3.751, 0.491, 0.341, 0.016)
    plaque(O, "type", 1.301, -0.248, 3.039, 0.932, 0.707, "Lit", pearl, 0.194, 0.007)
    box(O, "Wall", 0xFFFDF6, 2.716, -0.146, 3.039, 1.953, 0.207, 0.722, 0.004)
    letters(O, "買取", 2.239, -0.258, 3.148, 0.858, 0.353, ink, 0.029, "Object")
    letters(O, "大吉", 3.136, -0.258, 3.152, 0.941, 0.382, royal, 0.031, "Object")
    sign(O, "latin", 2.686, -0.253, 2.831, 1.721, 0.155)
    for z in (2.652, 3.423):
        box(O, "Iron", 0x797D7C, 2.27, -0.139, z, 2.962, 0.307, 0.039, 0.006)
    wall(O, 0, 0.866, 0x969794, -0.224, 3.445, 0, 0.393, "Iron", 0.021)
    seal(O, 0, 0.819, 0.155, 3.39, -0.004, 0x73746F, 0.524, 0.784)
    # The blue lettering bends around the column (and is legible from the approach).
    for r, h, z, c in [
        (0.453, 0.149, -0.162, graphite),
        (0.45, 3.45, 0, alu),
        (0.458, 0.056, 0.295, grey),
        (0.46, 0.054, 2.575, grey),
    ]:
        turn(O, "Iron", c, 4.151, 0.209, z, [(r, 0), (r, h)], 32)
    for a, z, h, r, name in [(1.449, 0.367, 2.151, 0.458, "wrap")]:
        grid(
            "Print",
            0xFFFFFF,
            18,
            1,
            lambda u, v: O(4.151 + r * sin((2 * u - 1) * a), 0.209 - r * cos((2 * u - 1) * a), z + v * h),
            name,
            smooth=True,
        )
    for x in (0.875, 3.687):
        box(O, "Iron", 0x808485, x, 0.156, 1.343, 0.06, 0.079, 2.656, 0.009)
    for z in (2.589, 2.61, 2.631):
        box(O, "Iron", 0x767375, 2.273, 0.166, z, 2.741, 0.069, 0.018, 0.003)
    # Pipe collar and bell board on the left of the stairs.
    rod(O, "Iron", grey, (0.196, -0.103, 0.04), (0.196, -0.103, 8.769), 0.065, 14)
    for z in (0.289, 1.114, 2.718, 4.626, 7.015):
        turn(O, "Iron", graphite, 0.196, -0.103, z, [(0.081, 0), (0.081, 0.055)], 12)
        box(O, "Iron", ash, 0.196, -0.036, z + 0.027, 0.112, 0.201, 0.048)
    plaque(O, "tenant", 0.58, -0.04, 1.724, 0.44, 0.126, "Print", alu, 0.056)
    for j in range(4):
        z = 1.238 - j * 0.167
        box(O, "Iron", 0x777168, 0.56, -0.036, z, 0.389, 0.079, 0.136, 0.006)
        box(O, "Object", ink, 0.49, -0.082, z, 0.158, 0.023, 0.049)
        rod(O, "Iron", alu, (0.676, -0.085, z), (0.676, -0.099, z), 0.021)
    # Seen beside the property line: the orange service panel, no invented display window.
    box(O, "Iron", 0xBD6432, 0.203, -0.443, 1.001, 0.389, 0.643, 1.983, 0.017)
    sign(O, "fruit", 0.204, -0.771, 1.011, 0.379, 1.936)
    sign(O.at(0.404, -0.448, pi / 2), "fruit", 0, 0, 1.009, 0.631, 1.937)
    for u in (0.076, 0.312):
        for v in (-0.213, -0.694):
            box(O, "Iron", ink, u, v, 0.028, 0.064, 0.064, 0.064)


def landing():
    section("S2 • Three splayed treads at the foot of the shared stair")
    room(O, 0.785, 2.137, 5.221, 2.657, 0.044, 0.371, grey, 0xD8D6CD, 0x564E43, well=(0.968, 5.676))
    wall(O, 2.051, 2.155, pearl, 0.044, 2.764, 0.53, 4.793)
    wall(O, 0.88, 0.919, ink, 0.971, 2.526, 0.41, 1.837)
    for j in range(3):
        y = 0.741 + 0.481 * j
        box(O, "Iron", 0x494646, 0.932, y, 1.896, 0.047, 0.459, 0.899, 0.004)
        box(O, "Iron", ash, 0.961, y, 2.051, 0.016, 0.296, 0.024)
        box(O, "Wall", lime, 0.959, y - 0.05, 1.991, 0.022, 0.124, 0.034)
        rod(O, "Iron", steel, (0.959, y + 0.139, 1.779), (0.981, y + 0.139, 1.779), 0.017)
    # The nosings fan towards the pavement and straighten before the rails.
    for j in range(17):
        z = 0.044 + 0.186 * (j + 1)
        if j < 3:
            a, b = [0.595, 0.795, 1.001][j], [0.795, 1.001, 1.21][j]
            l, r = [1.331, 1.131, 0.932][j], 0.902
            c, d = [0.094, 0.506, 0.873][j], [0.506, 0.873, 1.21][j]
            last = [1.131, 0.932, 0.902][j]
            coords = [(l, a), (2.031, c), (2.031, d), (last, b)]
            add("Wall", 0x777777, [O(x, y, h) for h in (z - 0.193, z) for x, y in coords], faces6)
            bar(O, "Iron", 0xB7B1A5, (l, a + 0.012, z), (2.027, c + 0.012, z), 0.024, 0.008)
            # Cut stone cheek supporting the diagonal first riser
            add(
                "Wall",
                0x9F9D90,
                [
                    O(x, y, h)
                    for h in (0.044, z)
                    for x, y in [(0.894, a), (l + 0.001, a), (last + 0.001, b), (0.894, b)]
                ],
                faces6,
            )
        else:
            y = 1.21 + 0.212 * (j - 3)
            box(O, "Wall", 0x68655F, 1.472, y + 0.106, z - 0.113, 1.132, 0.212, 0.226)
            box(O, "Iron", 0x38332E, 1.472, y - 0.002, z - 0.023, 1.104, 0.009, 0.021)
            box(O, "Wall", 0x7E7C75, 1.472, y + 0.13, z + 0.001, 1.112, 0.137, 0.003)
            box(O, "Iron", alu, 1.472, y + 0.018, z + 0.003, 1.12, 0.032, 0.006)
        if j == 16:
            box(O, "Wall", 0x817F7D, 1.472, 4.67, z - 0.112, 1.136, 0.99, 0.224)
    for x in (1.012, 1.919):
        path(
            O,
            "Iron",
            0xA49C89,
            [(x, 0.872, 1.389), (x, 1.218, 1.635), (x, 4.173, 4.196), (x, 4.68, 4.196)],
            0.025,
            9,
        )
        for j in (0, 3, 6, 9, 12):
            y = 1.297 + 0.212 * j
            z = 1.703 + 0.184 * j
            bar(O, "Iron", alu, (x, y, z - 0.004), (0.912 if x < 1.52 else 2.047, y, z - 0.061), 0.029)
    # Upper landing and the (estimated) 2F door. Leave room for the top
    # tread. The tenant can open the door inward without crossing a rail.
    top = 0.044 + 17 * 0.186
    staff(O.at(0, 0, 0, top), 0.959, 1.985, 5.081, 0x694E39, 2.091, None)
    plaque(O, "two", 1.475, 5.009, top + 1.618, 0.219, 0.139, "Print", ink, 0.058, 0.009)
    for x in (1.035, 1.924):
        box(O, "Iron", ash, x, 5.029, top + 0.955, 0.027, 0.036, 1.868)
    light(O, 1.51, 0.519, 2.657, 22, day)
    light(O, 1.51, 3.814, 5.676, 22)


def desk():
    section("S3 • Street door, narrow passage, blue wraparound seats")
    room(O, 2.086, W - 0.007, 5.863, 2.657, 0.044, 0.466, 0x959595, pearl, lid=pearl)
    # Return that ends just inside the rounded pillar.
    wall(O, 3.728, 4.529, pearl, 0.044, 2.658, 0.394, 1.515)
    wall(O, 2.155, 3.829, 0xE0DBCD, 2.15, 2.667, 1.628, 0.143)
    for x in (2.216, 2.625, 3.711):
        box(O, "Iron", alu, x, 1.689, 1.124, 0.06, 0.117, 2.141, 0.005)
    for h in (0.098, 2.152):
        box(O, "Iron", steel, 2.941, 1.686, h, 1.55, 0.126, 0.072, 0.009)
    for x, w in [(2.421, 0.349), (3.167, 1.031)]:
        box(O, "Glass", 0xACBDBF, x, 1.688, 1.117, w, 0.011, 2.067)
        box(O, "Iron", alu, x, 1.662, 0.194, w, 0.036, 0.107)
    # Hinge at the right, handle and striker at the left edge of the door.
    for z in (0.347, 1.789):
        rod(O, "Iron", steel, (3.682, 1.624, z), (3.682, 1.624, z + 0.117), 0.016, 9)
    for z in (0.785, 1.256):
        rod(O, "Iron", alu, (2.754, 1.567, z), (2.754, 1.691, z), 0.013)
    rod(O, "Iron", alu, (2.754, 1.567, 0.754), (2.754, 1.567, 1.287), 0.019)
    for x, w in [(2.422, 0.344), (3.17, 1.023)]:
        pane(O, "Wall", 0xCECEC2, x, 1.667, 1.339, w, 0.474)
    sign(O, "name", 3.167, 1.659, 1.342, 0.727, 0.374)
    box(O, "Twill", royal, 3.099, 2.07, 0.056, 1.229, 0.651, 0.021, 0.008)
    sign(O, "latin", 3.099, 2.07, 0.07, 0.941, 0.137, "Print", -pi / 2)
    box(O, "Iron", alu, 2.427, 1.626, 1.756, 0.18, 0.106, 0.234, 0.01)
    box(O, "Glow", 0xC9392B, 2.422, 1.564, 1.777, 0.132, 0.029, 0.068, 0.009)
    for x, y in [(3.265, 0.812), (2.759, 2.749), (3.701, 3.613), (2.938, 4.797)]:
        light(O, x, y, 2.657, 49 if y > 2 else 29, day)
    for j in range(5):
        box(O, "Wall", 0xC9C7BE, 2.949, 0.116 + j * 0.305, 0.046, 1.551, 0.015, 0.005)
    section("S4 • One interview booth, not a showroom")
    f = O.at(3.728, 4.266, 0, 0.046)
    for x in (-0.685, 0.685):
        box(f, "Oak", 0xBA8E56, x, 0, 0.35, 0.052, 0.708, 0.694, 0.005)
        box(f, "Wall", 0x5E4132, x, 0, 0.02, 0.049, 0.655, 0.04)
    box(f, "Oak", 0xE1BA80, 0, 0, 0.717, 1.481, 0.748, 0.053, 0.01)
    box(f, "Oak", 0xC59665, 0, 0.047, 0.469, 1.371, 0.049, 0.37, 0.004)
    # Two customer chairs. Tapered seat pan, wraparound curved back and contrasting seam.
    for j in (-1, 1):
        g = f.at(j * 0.337, -0.711, j * 0.072)
        turn(g, "Iron", ink, 0, 0, 0, [(0.171, 0), (0.164, 0.038), (0.036, 0.076), (0.035, 0.395)], 10)
        turn(
            g,
            "Twill",
            0x0879BE,
            0,
            0,
            0.34,
            [(0.191, 0.005), (0.281, 0.047), (0.291, 0.095), (0.261, 0.135)],
            20,
        )

        def p(t, r, h):
            a = (t - 0.5) * 3.275
            return g(r * sin(a), -r * cos(a), h + 0.095 * cos(a))

        for r in (0.285, 0.229):
            grid(
                "Twill",
                0x126DB3,
                18,
                1,
                lambda u, v: p(u if r > 0.25 else 1 - u, r, 0.358 + v * 0.382),
                smooth=True,
            )
        grid("Twill", 0x228ACC, 18, 1, lambda u, v: p(u, 0.283 - v * 0.056, 0.742))
        for t in [0, 1]:
            bar(
                g,
                "Twill",
                0x1375BC,
                (0.255 if t else -0.255, 0.017, 0.38),
                (0.255 if t else -0.255, 0.017, 0.732),
                0.058,
            )
    g = f.at(-0.019, 0.716, -0.075)
    for i in range(5):
        a = i * tau / 5
        bar(g, "Iron", ink, (0, 0, 0.112), (0.23 * cos(a), 0.23 * sin(a), 0.062), 0.025)
        rod(
            g,
            "Iron",
            ink,
            (0.22 * cos(a), 0.22 * sin(a), 0.036),
            (0.238 * cos(a), 0.238 * sin(a), 0.036),
            0.033,
        )
    rod(g, "Iron", graphite, (0, 0, 0.074), (0, 0, 0.419), 0.047)
    box(g, "Twill", 0x3C3942, 0, 0, 0.44, 0.451, 0.41, 0.088, 0.019)
    box(g, "Iron", ink, 0, 0.208, 0.591, 0.058, 0.039, 0.321, 0.011)
    box(g, "Twill", ink, 0, 0.181, 0.813, 0.453, 0.071, 0.434, 0.027, 0.094)
    # Leather pad, tethered pen, lot cards, bell and tiered inbox on tabletop.
    g = f.at(-0.462, 0.067, 0.118, 0.744)
    box(g, "Twill", ink, 0, 0, 0.014, 0.409, 0.291, 0.028, 0.008)
    box(g, "Wall", pearl, 0.031, 0.021, 0.031, 0.261, 0.18, 0.007)
    for k in range(5):
        box(g, "Wall", ash, 0.046, 0.059 - k * 0.021, 0.034, 0.157, 0.004, 0.003)
    turn(f, "Iron", 0x65615D, 0.086, -0.102, 0.744, [(0.046, 0), (0.038, 0.016), (0.009, 0.043)], 12)
    rod(f, "Iron", ink, (0.086, -0.102, 0.771), (0.109, -0.105, 0.926), 0.005)
    path(
        f,
        "Object",
        ink,
        [
            (0.109, -0.105, 0.926),
            (0.137, -0.114, 0.884),
            (0.163, -0.142, 0.751),
            (0.098, -0.162, 0.75),
            (0.091, -0.142, 0.754),
        ],
        0.0028,
    )
    for j in range(3):
        z = 0.744 + j * 0.05
        box(f, "Iron", graphite, 0.541, 0.043, z + 0.007, 0.336, 0.276, 0.014, 0.003)
        for x in (0.381, 0.701):
            box(f, "Iron", ink, x, 0.043, z + 0.028, 0.012, 0.276, 0.052)
        if j != 1:
            box(f, "Wall", pearl, 0.534, 0.033, z + 0.021, 0.247, 0.239, 0.011)
    for i in range(4):
        box(
            f,
            "Wall",
            lime if i % 2 else royal,
            -0.278 + 0.004 * i,
            -0.186,
            0.747 + 0.005 * i,
            0.115,
            0.064,
            0.006,
            0.001,
        )
    turn(
        f,
        "Iron",
        alu,
        0.341,
        0.131,
        0.744,
        [(0.051, 0), (0.051, 0.014), (0.054, 0.032), (0.037, 0.057), (0.007, 0.065), (0.008, 0.077)],
        12,
    )
    plaque(O, "gold", 3.644, 5.714, 1.749, 0.546, 0.707, "Print", alu, 0.072)
    g = O.at(4.494, 4.21, -pi / 2)
    for p, x in [("gold", -0.42), ("list", 0.31)]:
        plaque(g, p, x, -0.021, 1.634, 0.53, 0.726, "Print", alu, 0.041)
    # Privacy partition and access on the left of the two chairs.
    wall(O, 2.182, 2.224, pearl, 0.044, 2.366, 2.737, 1.15)
    for j in range(3):
        box(O, "Oak", 0xAE895C, 2.234, 2.838 + 0.406 * j, 1.189, 0.035, 0.053, 2.291)


def easel():
    section("S5 • Rate board, pavement feet and curb cones")
    f = O.at(3.925, -0.529, -0.192, 0.037)
    for j in [-1, 1]:
        x = j * 0.336
        for s in [-1, 1]:
            bar(f, "Iron", graphite, (x, s * 0.221, 0), (x, s * 0.008, 1.042), 0.024)
            rod(f, "Iron", graphite, (x - 0.027, s * 0.221, 0.006), (x + 0.028, s * 0.221, 0.006), 0.044, 9)
        bar(f, "Iron", steel, (x, -0.107, 0.49), (x, 0.107, 0.49), 0.022)
    box(f, "Iron", alu, 0, -0.119, 0.563, 0.67, 0.044, 0.918, 0.008, -0.204)
    sign(f, "list", 0, -0.148, 0.563, 0.646, 0.874, "Print", -0.204)
    for x in (-0.221, 0.221):
        box(f, "Iron", graphite, x, -0.071, 0.174, 0.033, 0.256, 0.058)
    f = O.at(4.41, -0.513, 0, 0.015)
    box(f, "Object", ink, 0, 0, 0.026, 0.328, 0.321, 0.045, 0.013)
    turn(f, "Object", 0xD14423, 0, 0, 0.047, [(0.149, 0), (0.037, 0.517), (0.021, 0.532)], 14)
    for j in (0, 1):
        h = 0.136 + j * 0.184
        r = 0.151 - 0.217 * h
        turn(f, "Object", pearl, 0, 0, 0.047, [(r, h), (r - 0.014, h + 0.071)], 14)


skin()
landing()
desk()
easel()
views = {
    "front": ((3.683, -5.846, 1.584), (2.316, 0.277, 2.745), 54),
    "detail": ((1.551, -2.239, 1.625), (2.539, 0.945, 1.342), 52),
    "counter": ((3.253, 2.04, 1.6), (3.625, 4.268, 0.887), 52),
}
