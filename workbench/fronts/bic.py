"""Ikebukuro West building, PLATEAU 2025 ef883f98 edge 0 only.

1-16-3, Nishi-Ikebukuro. See design/reviews/v1.6.13.md for the
post-remodel entrance, mobile displays and fittings. The skyline and
loading elevation facing the park are maintained in northRow.ts.
Dimensions behind the first fixtures are an interpretation.
"""

from math import pi, cos, sin
from model import (
    O,
    instance,
    add,
    bar,
    box,
    ellipse,
    letters,
    pane,
    path,
    rod,
    section,
    sign,
    source,
    turn,
)
from architecture import (
    W,
    H,
    alu,
    day,
    warm,
    light,
    plaque,
    shutter,
    window,
    entry,
    wall,
    room,
    staff,
)
from service_tools import receipt, pinpad

red = 0xC5222A
milk = 0xF2F0E7
smoke = 0x39383C
onyx = 0x25242B
pale = 0xCBC9BC
oak = 0xBD8D5A
green = 0x63832D
blue = 0x424D68


def upper_floor():
    section("01   Continuous mullions over three separate shopfronts")
    # Slim horizontal extrusions on both the red wing and the glazed grid.
    floor = (H - 8.02) / 5
    wall(O, 0, W, 0x777776, 8.008, H, 0.396, 0.116)
    wall(O, 0, 0.678, red, 3.608, H, -0.116, 0.337, "Iron")
    wall(O, 17.662, W, red, 7.97, H, -0.082, 0.284, "Iron")
    for u in (0.076, 0.547):
        for z in range(5, 27, 2):
            box(O, "Iron", smoke, u, -0.132, z, 0.053, 0.047, 0.073)
    for j in range(5):
        a = 8.02 + floor * j
        box(O, "Iron", alu, (W + 0.66) * 0.5, -0.083, a + 0.051, W - 0.66, 0.24, 0.142)
        box(O, "Iron", alu, (W + 0.66) * 0.5, -0.079, a + floor / 2, W - 0.66, 0.223, 0.117)
        for i in range(8):
            l = 0.678 + 2.123 * i
            x = l + 1.0615
            box(O, "Iron", 0x8C9497, l, 0.015, a + floor / 2, 0.053, 0.183, floor)
            if i in (2, 3, 4, 5) and j >= 2:
                continue
            # Glass floats in front of a band of louvres and occasional translucent blinds.
            c = [0x475663, 0x435265, 0x677783, 0x73828B, 0x4E5969][(7 * i + j * 2) % 5]
            wall(O, l, l + 2.123, c, a, a + floor, 0.368, 0.054)
            if (i + 2 * j) % 4 == 0:
                for n in range(9):
                    box(O, "Iron", 0x9FA4A6, x, 0.293, a + floor - 0.196 - n * 0.103, 2.017, 0.093, 0.061)
            elif (j + i) % 3 == 0:
                box(O, "Glow", 0xD6E1E7, x, 0.304, a + floor * 0.72, 1.78, 0.092, 0.038)
            box(O, "Iron", 0x7C8487, x, 0.126, a + floor / 2, 0.036, 0.105, floor)
            for z in (0.258, 0.734):
                box(O, "Iron", alu, x, 0.121, a + floor * z, 2.123, 0.094, 0.04)
            if i == 7 or (i + j * 3) % 5 == 0:
                box(O, "Iron", 0x879097, x + 0.538, 0.022, a + floor * 0.61, 0.873, 0.124, 0.696)
                pane(O, "Wall", 0x2B3E49, x + 0.538, -0.043, a + floor * 0.61, 0.771, 0.593)
            pane(O, "Glass", 0xADBDCB, x, 0.042, a + floor / 2, 2.103, floor - 0.047)
    for x in [4.95, 10.31, 17.65]:
        box(O, "Iron", alu, x, -0.092, H / 2 + 4.01, 0.104, 0.152, H - 8.02)
    box(O, "Iron", 0xC9C5BD, W / 2, -0.026, H - 0.064, W, 0.492, 0.128)
    # The upper ad changes. Use original watch art, not a reproduction of a campaign.
    plaque(O, "watch", 10.036, -0.262, 20.769, 9.51, 9.236, "Print", smoke, 0.297, 0.048)
    box(O, "Iron", alu, 10.036, -0.122, 15.209, 9.585, 0.306, 1.835)
    box(O, "Glow", 0xF3F0E8, 10.036, -0.279, 15.209, 9.503, 0.025, 1.764)
    letters(O, "BIC CAMERA", 10.036, -0.379, 15.214, 8.547, 1.155, red, 0.187)
    for x in [5.45 + i * 1.493 for i in range(7)]:
        bar(O, "Iron", smoke, (x, 0.028, H - 0.093), (x, -0.674, H + 0.091), 0.051)
        box(O, "Iron", 0x6A747D, x, -0.668, H + 0.129, 0.35, 0.158, 0.261, 0.008, pitch=0.913)
        box(O, "Glow", day, x, -0.604, H + 0.047, 0.29, 0.011, 0.198, 0, pitch=0.913)
    for x in [2.79, 5.84, 8.37, 11.79, 14.37, 17.11, 19.84]:
        p = 4.63 if x < 4 else 8.196 if x < 10 else 7.686
        bar(O, "Iron", 0x414142, (x, 0.072, p), (x, -0.591, p - 0.052), 0.047)
        box(O, "Iron", smoke, x, -0.584, p - 0.047, 0.237, 0.139, 0.166, 0.009, pitch=0.765)
    wall(O, 0, 4.01, 0xB3AFA6, 2.687, 5.381, 0.018, 0.364)
    for j in range(2):
        x = 0.692 + j * 1.642
        wall(O, x, x + 1.621, 0xC1BDB5, 2.719, 5.32, -0.038, 0.07)
    wall(O, 0.68, 4.01, 0x69707A, 5.364, 8.03, 0.348, 0.133)
    window(O, 0.69, 4.004, 3, 0.064, 5.394, 8.012, alu, 0, 6.672)
    # The department fronts are not equal thirds. Leave a plated service
    # recess on the station end. Older photos show a now-closed drugstore there.
    shutter(O, 0.296, 2.399, 0.426, 2.632, 0xB4B3AF)
    room(O, 0, 4.012, 2.464, 2.698, tiles=0.442, floor=0x9A9895)
    wall(O, 0.005, 0.302, alu, -0.151, 3.637, -0.041, 0.497, "Iron")
    wall(O, 2.362, 2.5, alu, -0.151, 2.769, -0.029, 0.482, "Iron")
    staff(O.at(0, 2.031), 2.529, 3.941, 0.121, 0x414347, 2.34)
    for j, h in enumerate([0.88, 1.01, 0.915]):
        box(O, "Twill", 0x2A3451, 2.754 + j * 0.435, 0.182, 2.445 - h * 0.5, 0.421, 0.014, h, 0.002)
    rod(O, "Iron", smoke, (2.443, 0.177, 2.46), (3.963, 0.177, 2.46), 0.019)
    light(O, 3.23, 1.182, 2.69, 12)
    wall(O, 3.945, 4.123, alu, -0.161, 8.02, -0.122, 0.239, "Iron")
    wall(O, 4.075, 10.345, 0xBFAE9F, 3.657, 8.022, 0.014, 0.193)
    for j in range(6):
        wall(O, 4.095 + j * 1.04, 5.123 + j * 1.04, 0xD2C6BA, 3.763, 7.945, -0.042, 0.085)
    for i in range(4):
        for z, x, l, h, d in [(5.56, 7.03, 0.867, 1.058, -0.079), (3.367, 5.46, 0.392, 0.436, -0.285)]:
            box(O, "Iron", 0x353238, x + (i - 1.5) * l / 3, d, z, l * 0.122, 0.067, h)
    wall(O, 4.022, 10.338, milk, 2.803, 3.867, -0.244, 0.373, "Glow")
    letters(O, "SUIT SELECT", 7.483, -0.278, 3.367, 3.04, 0.346, 0x383335, 0.06)
    wall(O, 10.321, W, red, 3.843, 8.054, -0.056, 0.257, "Iron")
    plaque(O, "band", 15.699, -0.188, 5.891, 9.244, 3.177, "Print", 0x8E8781, 0.177, 0.037)
    box(O, "Iron", 0xA3A19B, 15.713, -0.146, 4.095, 10.793, 0.652, 0.11)
    plaque(O, "house", 15.711, -0.325, 3.421, 10.331, 1.084, "Lit", alu, 0.466, 0.052)
    for x in (10.664, W - 0.318):
        box(O, "Iron", red, x, 0.022, 1.386, 0.655, 0.557, 3.021, 0.009)
        box(O, "Iron", 0x817965, x, -0.019, -0.024, 0.691, 0.582, 0.392)
    plaque(O, "signboard", 10.683, -0.284, 1.668, 0.581, 1.011, "Print", alu, 0.029)
    plaque(O, "floor", W - 0.318, -0.274, 2.524, 0.45, 0.384, "Print", alu, 0.021)


def outfit(f, tone, shirt=False):
    """Shoulders, a tapered body, real sleeves and either a tie or a hood."""
    # Circumferences in the pattern are 0.95–1.16 m. Hem at z=0.
    shell = []
    for z, w, d in [
        (0, 0.214, 0.128),
        (0.104, 0.202, 0.105),
        (0.344, 0.193, 0.118),
        (0.55, 0.214, 0.135),
        (0.622, 0.22, 0.102),
        (0.71, 0.086, 0.082),
    ]:
        shell.extend([f(w * cos(a * pi / 7), d * sin(a * pi / 7), z) for a in range(14)])
    faces = []
    for j in range(5):
        for i in range(14):
            k = j * 14
            n = (i + 1) % 14
            faces.append((k + i, k + n, k + 14 + n, k + 14 + i))
    add("Twill", tone, shell, faces, smooth=True)
    for a in (-1, 1):
        seam = (0.191 * a, 0, 0.589)
        elbow = (0.262 * a, -0.003, 0.32)
        wrist = (0.237 * a, -0.063, 0.067)
        rod(f, "Twill", tone, seam, elbow, 0.082, 9, 0.059)
        rod(f, "Twill", tone, elbow, wrist, 0.063, 9, 0.052)
        ellipse(f, "Twill", tone, *seam, 0.086, 0.076, 0.085)
        rod(f, "Cotton", tone if shirt else milk, wrist, (0.237 * a, -0.069, 0.041), 0.049)
        if shirt:
            for i in range(2):
                bar(
                    f,
                    "Cotton",
                    0xE3CFB3,
                    (0.24 * a, -0.032, 0.256 + i * 0.093),
                    (0.272 * a, -0.047, 0.271 + i * 0.092),
                    0.026,
                )
        else:
            for i in range(2):
                box(f, "Cotton", tone, a * 0.117, -0.122, 0.163 + i * 0.265, 0.115, 0.018, 0.023, 0.002)
            # Two broad lapels with a step in the fold.
            q = [(0.016, 0.272), (0.132, 0.557), (0.111, 0.561), (0.139, 0.602), (0.079, 0.692)]
            add(
                "Twill",
                tone,
                [f(a * x, -0.16 + 0.158 * (z - 0.5) ** 2, z) for x, z in q],
                [tuple(range(5)) if a > 0 else tuple(reversed(range(5)))],
            )
    if not shirt:
        add(
            "Cotton",
            milk,
            [f(x, -0.141, z) for x, z in ((0, 0.274), (0.098, 0.674), (-0.098, 0.674))],
            [(0, 1, 2)],
        )
        box(f, "Twill", 0x805143, 0, -0.154, 0.517, 0.043, 0.016, 0.285)
        box(f, "Twill", 0x865340, 0, -0.155, 0.653, 0.048, 0.021, 0.057, 0.004)
        for z in [0.141, 0.225]:
            rod(f, "Iron", 0x4C4741, (0, -0.113, z), (0, -0.138, z), 0.01)
    turn(f, "Cotton", tone, 0, 0, 0, [(0.083, 0.667), (0.111, 0.698), (0.095, 0.734), (0.066, 0.741)])
    turn(f, "Oak", 0xDCC3A4, 0, 0, 0, [(0.061, 0.703), (0.064, 0.799), (0.061, 0.819)])


def tailor():
    section("02   Tailor · windows, fitting rail, jacket shoulders")
    room(O, 4.01, 10.31, 6.277, 2.858, tiles=0.606, floor=0x776D64, skin=0xAAA19B)
    for a, b in [(4.127, 6.058), (8.331, 10.198)]:
        window(O, a, b, 1, 0.194, 0.09, 2.756, onyx)
        box(O, "Oak", 0x674B37, (a + b) * 0.5, 1.012, 0.135, b - a - 0.102, 1.115, 0.176, 0.009)
        light(O, (a + b) * 0.5, 0.793, 2.829, 24)
    entry(O, 6.077, 8.308, 0.348, 2.715, onyx, True, film=True)
    box(O, "Twill", 0x49443D, 7.174, 1.228, 0.058, 1.774, 1.194, 0.019)
    for i, (x, angle, tone) in enumerate(
        [
            (4.63, -0.185, 0x454E5F),
            (5.49, 0.214, 0xAF9071),
            (8.885, 0.15, 0x6F695F),
            (9.681, -0.361, 0x282D3D),
        ]
    ):
        y = 0.985 + 0.189 * (i % 2)
        f = O.at(x, y, angle)
        box(f, "Iron", 0x918B84, 0, 0, 0.24, 0.431, 0.412, 0.034, 0.006)
        rod(f, "Iron", pale, (0, 0, 0.239), (0, 0, 1.468), 0.024)
        for side in [-1, 1]:
            bar(f, "Twill", tone, (side * 0.092, 0, 1.189), (side * 0.127, -0.026, 0.414), 0.149, 0.138)
        outfit(f.at(z=1.018 + (i % 3) * 0.039), tone)
        box(f, "Iron", alu, -0.27, -0.247, 0.327, 0.019, 0.019, 0.204)
        plaque(f, "tag" + str(i % 2), -0.27, -0.273, 0.405, 0.142, 0.075, "Tag", alu, 0.026, 0.003)

    def rail_stock():
        rack = O
        for j in range(13):
            u = -0.836 + 0.138 * j
            c = [smoke, blue, 0x545558, 0x796661, 0x353D4B][j * 3 % 5]
            g = rack.at(u, 0, -1.196 + (j % 3 - 1) * 0.053)
            rod(g, "Iron", pale, (0, 0, 1.782), (0, 0, 1.606), 0.005)
            box(g, "Twill", c, 0, 0, 1.251, 0.444, 0.066, 0.687, 0.009)
            rod(g, "Twill", c, (-0.178, 0, 1.601), (0.179, 0, 1.601), 0.035)
            box(g, "Twill", c, -0.226, -0.016, 1.244, 0.069, 0.062, 0.581, 0.007)

    for x in [5.16, 9.253]:
        rack = O.at(x, 3.213, pi / 2)
        for d in [-0.946, 0.946]:
            rod(rack, "Iron", alu, (d, 0, 0.047), (d, 0, 1.785), 0.019)
            box(rack, "Iron", onyx, d, 0, 0.079, 0.079, 0.681, 0.063)
        rod(rack, "Iron", alu, (-0.97, 0, 1.773), (0.97, 0, 1.773), 0.021)
        instance("Formalwear rail", rack, rail_stock)
    for x in (4.481, 6.535, 7.917, 9.766):
        for y in (2.189, 3.915, 5.312):
            light(O, x, y, 2.841, 0, warm)
    for j in range(4):
        x = 4.982 + 1.444 * j
        box(O, "Oak", smoke, x, 5.901, 1.329, 1.334, 0.452, 2.566)
        for k in range(5):
            z = 0.281 + 0.391 * k
            box(O, "Oak", oak, x, 5.586, z, 1.296, 0.267, 0.047)
            for l in (-1, 0, 1):
                count = 2 + (j + k + l) % 3

                def stock():
                    for m in range(count):
                        box(
                            O,
                            "Twill",
                            [0xB6B5B1, 0x727B88, milk, 0x605654][(count + 2 * m) % 4],
                            0,
                            0.006 * (m % 2),
                            0.041 + 0.082 * m,
                            0.329,
                            0.192,
                            0.081,
                            0.006,
                        )

                instance("Folds %d" % count, O.at(x + 0.397 * l, 5.573, -0.033 * (j + l), z + 0.024), stock)
    plaque(O, "tailor", 7.24, 5.682, 2.364, 1.588, 0.317, "Lit", onyx, 0.127)
    source(O, 7.172, 2.531, 2.669, (7, 1.331, 0.45), 156, 4.6)


def handset(f, x, y, z, pitch, idx, hook=True):
    """Phone with a separate edge and display; both rotate about the cradle."""
    a = f.at(x, y, 0, z)
    box(a, "Iron", 0x736D6B, 0, 0, 0, 0.081, 0.011, 0.165, 0.003, pitch)
    box(a, "Lacquer", onyx, 0, -0.004 * cos(pitch), -0.004 * sin(pitch), 0.079, 0.007, 0.164, 0.003, pitch)
    sign(a, "display" + str(idx % 3), 0, -0.009 * cos(pitch), -0.009 * sin(pitch), 0.072, 0.15, "Lit", pitch)
    box(
        a,
        "Object",
        onyx,
        0,
        -0.013 * cos(pitch) - 0.072 * sin(pitch),
        0.072 * cos(pitch) - 0.013 * sin(pitch),
        0.022,
        0.006,
        0.004,
        0,
        pitch,
    )
    if hook:
        box(a, "Iron", smoke, 0, 0.022 * cos(pitch), 0.022 * sin(pitch), 0.039, 0.038, 0.061, 0.004, pitch)


def ticket(f, x, y, z, i, price="tag", w=0.078):
    # The edge is a 2 mm straight folded return, not a rounded display case.
    box(f, "Iron", milk, x, y + 0.009, z, w + 0.004, 0.014, w * 0.56 + 0.004)
    sign(f, price + str(i % 4), x, y, z, w, w * 0.56, "Tag")


def displaywall(f, w=1.557):
    """Perforated walnut, artificial turf and tensioned wire at the entrance."""
    box(f, "Iron", onyx, 0, 0.021, 1.284, w, 0.049, 2.454)
    box(f, "Oak", oak, 0, -0.014, 1.794, w - 0.039, 0.031, 1.422)
    for j in range(14):
        for k in range(5):
            if (j + k) % 4 == 1:
                continue
            box(
                f,
                "Leaf",
                [0x42702D, 0x2C551E, 0x5B802A, 0x5F7335][(j * 2 + k) % 4],
                -w * 0.5 + 0.057 + j * 0.108,
                -0.063 - 0.019 * (k % 2),
                1.308 + 0.242 * k,
                0.115,
                0.067,
                0.287,
                0,
                pitch=((j + 3 * k) % 5 - 2) * 0.142,
            )
    for u in (-0.498 * w, 0.498 * w):
        box(f, "Iron", pale, u, -0.046, 1.278, 0.035, 0.116, 2.472)
    # Each cube is open to the shopper; the arm, leads and clamp remain
    # separate at eye height. No landscape photo pasted over the fixture.
    box(f, "Oak", 0xA56236, 0, -0.362, 0.519, w, 0.669, 0.953, 0.008)
    for i in range(15):
        box(f, "Iron", alu, (i - 7) * 0.094, -0.726, 0.527, 0.006, 0.006, 0.732)
    for j in range(8):
        box(f, "Iron", alu, 0, -0.726, 0.212 + j * 0.092, w - 0.093, 0.006, 0.006)
    box(f, "Twill", green, 0, -0.372, 1.011, w, 0.717, 0.031)
    for l in [-1, 1]:
        box(f, "Oak", oak, -0.292 + l * 0.245, -0.32, 1.376, 0.028, 0.426, 0.7)
    for h in [1.04, 1.376]:
        box(f, "Oak", oak, -0.292, -0.329, h, 0.469, 0.411, 0.027)
    for i in range(3):
        box(f, "Object", [milk, red, pale][i], -0.453 + 0.142 * i, -0.407, 1.176, 0.114, 0.117, 0.24, 0.003)
        plaque(
            f, "display" + str(i), -0.453 + 0.142 * i, -0.472, 1.183, 0.088, 0.188, "Tag", milk, 0.008, 0.002
        )
    plaque(f, "arm", -0.296, -0.526, 1.457, 0.339, 0.106, "Tag", onyx, 0.069)
    # Clamp to the inner right edge of the tall box, with a second demo
    # holder attached to the mesh rail. The short cradles on the turf can be empty.
    for j, (x, y, z, side) in enumerate([(-0.045, -0.33, 1.726, -1), (0.523, -0.312, 1.039, 1)]):
        g = f.at(x, y, 0, z)
        box(g, "Lacquer", onyx, 0, 0, 0.014, 0.086, 0.074, 0.051, 0.008)
        pts = [(0, 0, 0.023), (0, 0, 0.218), (side * 0.111, -0.046, 0.353), (side * 0.126, -0.079, 0.448)]
        path(g, "Iron", onyx, pts, 0.016)
        for pt in pts[1:3]:
            rod(g, "Iron", 0x5E6165, (pt[0] - 0.024, *pt[1:]), (pt[0] + 0.024, *pt[1:]), 0.027)
        handset(g, side * 0.126, -0.11, 0.447, -0.084, j)
        ticket(g, side * 0.104, -0.119, 0.099, j)
        box(g, "Iron", pale, side * 0.104, -0.082, 0.099, 0.016, 0.059, 0.016)
        rod(g, "Iron", pale, (0, 0, 0.101), (side * 0.104, -0.065, 0.101), 0.005)
    for i in range(3):
        x = 0.106 + i * 0.192
        box(f, "Iron", 0xB99768, x, -0.572, 1.044, 0.118, 0.134, 0.031, 0.005)
        box(f, "Iron", 0xB99768, x, -0.547, 1.102, 0.099, 0.023, 0.122, 0.005, -0.288)
    handset(f, 0.102, -0.59, 1.143, -0.274, 2, False)
    for x in [-0.511, 0, 0.506]:
        plaque(
            f,
            "loop" if x != 0 else "arm",
            x if x != 0 else 0.074,
            -0.164,
            2.275,
            0.383,
            0.306 if x != 0 else 0.175,
            "Tag",
            milk,
            0.067,
        )


def pegs(f, n, tones, strap=False):
    """Hanging packages on separate stub hooks, with an exposed price rail."""
    w = n * 0.136 + 0.107
    box(f, "Iron", 0x777573, 0, 0, 1.047, w, 0.055, 2.0)
    box(
        f,
        "Oak" if strap else "Wall",
        0xBE9267 if strap else 0xD6D2BE,
        0,
        -0.043,
        1.038,
        w - 0.044,
        0.044,
        1.98,
    )
    for x in (-w * 0.5 + 0.03, w * 0.5 - 0.03):
        box(f, "Iron", alu, x, -0.13, 1.029, 0.048, 0.318, 1.964)
    box(f, "Iron", pale, 0, -0.083, 0.131, w, 0.629, 0.168, 0.005)
    k = 0
    for r in range(5):
        z = 0.248 + 0.346 * r
        box(f, "Iron", alu, 0, -0.089, z + 0.304, w, 0.057, 0.038)
        box(f, "Iron", 0x6E6B65, 0, -0.237, z - 0.012, w, 0.38, 0.036)
        for i in range(n):
            x = (i - 0.5 * (n - 1)) * 0.136
            if (i + r * 4) % 19 != 1:
                c = tones[(i + 2 * r + (i // 4)) % len(tones)]
                d = 0.174 + 0.042 * ((i + 3 * r) % 4)
                box(f, "Iron", alu, x, -0.232, z + 0.286, 0.009, 0.303, 0.009)
                if strap and r == 4:
                    path(
                        f,
                        "Twill",
                        c,
                        [
                            (x - 0.039, -d, z + 0.111),
                            (x - 0.034, -d, z + 0.248),
                            (x, -d, z + 0.294),
                            (x + 0.034, -d, z + 0.244),
                            (x + 0.041, -d, z + 0.111),
                            (x, -d, z + 0.046),
                            (x - 0.039, -d, z + 0.111),
                        ],
                        0.01,
                    )
                    box(f, "Iron", pale, x, -d, z + 0.046, 0.039, 0.031, 0.04)
                else:
                    high = 0.182 + 0.016 * (i % 4)
                    box(f, "Object", c, x, -(d + 0.105) * 0.5, z + 0.24 - high * 0.5, 0.11, d - 0.105, high)
                    box(f, "Object", milk, x, -d + 0.012, z + 0.251, 0.052, 0.013, 0.061)
                    box(f, "Wall", 0xE8E1D4, x, -d - 0.003, z + 0.218, 0.107, 0.007, 0.029)
                    if r % 2 == 0:
                        box(
                            f,
                            "Object",
                            0xCEB793 if c == milk else smoke,
                            x,
                            -d - 0.006,
                            z + 0.133,
                            0.058,
                            0.012,
                            0.104,
                        )
                    if (i + 3 * r) % 7 == 0:
                        s = f.at(x, -d - 0.011, 0, z + 0.135)
                        for v in [-1, 1]:
                            box(s, "Lacquer", pale, v * 0.015, 0, 0.006, 0.013, 0.018, 0.081, 0.002)
            ticket(f, x, -0.442, z - 0.014, k)
            k += 1
    plaque(f, "strap" if strap else "goods", 0, -0.291, 1.956 if strap else 1.991, w - 0.102, 0.179, "Lit", smoke, 0.241)
    if strap:
        plaque(f, "try", 0, -0.458, 0.933, w - 0.068, 0.1, "Tag", alu, 0.074)


def phones(f):
    """Live units rest on security stands with separate power leads."""
    top = 0.942
    for x in [-0.826, 0.826]:
        box(f, "Iron", smoke, x, 0, 0.114, 0.186, 0.612, 0.134)
    box(f, "Wall", milk, 0, 0, 0.514, 1.914, 0.567, 0.709, 0.011)
    box(f, "Iron", 0xA9A8A4, 0, 0, 0.871, 2.012, 0.752, 0.038)
    box(f, "Lacquer", milk, 0, 0, 0.916, 2.023, 0.777, 0.052, 0.007)
    for j in range(6):
        x = -0.823 + 0.329 * j
        box(f, "Iron", alu, x, 0.016, 0.956, 0.126, 0.186, 0.028, 0.004)
        rod(f, "Iron", alu, (x, 0.043, 0.959), (x, -0.009, 1.121), 0.018)
        handset(f, x, -0.044, 1.146, -0.397, j)
        path(
            f,
            "Cotton",
            milk,
            [
                (x, -0.08, 1.072),
                (x + 0.012, -0.09, 1.008),
                (x + 0.077, -0.041, 0.956),
                (x + 0.032, 0.089, 0.961),
            ],
            0.004,
        )
        box(f, "Iron", pale, x, -0.245, 0.965, 0.149, 0.045, 0.046)
        ticket(f, x, -0.277, 0.983, j % 2 + 2, w=0.122)
    plaque(f, "mobile", 0, -0.301, 0.639, 1.548, 0.254, "Print", red, 0.016)


def mobile():
    section("03   November entrance · straps, demos and service desk")
    room(O, 10.31, W, 9.268, 2.955, base=0.047, tiles=0.442, floor=0xDAD6CA, skin=0xCAC7C0, rake=-0.023)
    shutter(O, 10.971, W - 0.64, 0.093, 2.8, 0xB4B5B2, True)
    box(O, "Twill", 0x4C4543, 15.812, 1.089, 0.055, 2.287, 1.699, 0.014)
    for j in range(12):
        x = 11.191 + j * 0.806
        box(O, "Iron", alu, x, 4.384, 2.899, 0.135, 8.739, 0.081)
        for k in range(4):
            box(O, "Glow", 0xECFAFE, x, 0.964 + k * 2.148, 2.841, 0.106, 1.826, 0.033)
    for z in [2.161, 2.227]:
        box(O, "Iron", alu, 15.682, 8.872, z, 8.715, 0.223, 0.042)
    for x in [12.311, 15.488, 18.691]:
        source(O, x, 2.116, 2.786, (x, 1.901, 1.161), 96, 2.823, (0.927, 0.984, 1))
    # Keep the two sides wide open in front of the new entry. The mobile
    # stands occupy less than half the frontage. Leave the cross aisle clear.
    displaywall(O.at(16.817, 1.152))
    palette = (milk, 0xBF6D6C, 0xF8B981, 0x353341, 0x768693, 0xD1C3B6, 0x5B836E)
    pegs(O.at(12.389, 0.873), 14, palette, True)
    pegs(O.at(19.189, 0.948), 10, palette[::-1])
    # A pair of torso forms with slings shown above the central strap display.
    for j in range(2):
        g = O.at(11.822 + 0.763 * j, 0.634, 0.167 - 0.32 * j, 0.034)
        rod(g, "Iron", pale, (0, 0.176, 1.996), (0, 0, 2.296), 0.021)
        outfit(g.at(z=2.063), 0xAC3031 if j == 0 else 0xC79752, True)
        path(
            g,
            "Twill",
            0x373237,
            [
                (-0.108, -0.098, 2.748),
                (-0.157, -0.153, 2.641),
                (0.074, -0.183, 2.276),
                (0.19, -0.138, 2.455),
                (0.149, -0.129, 2.676),
            ],
            0.016,
        )
        box(g, "Lacquer", 0x243045, 0.058, -0.196, 2.235, 0.111, 0.033, 0.21, 0.008)
        sign(g, "display" + str(j), 0.058, -0.215, 2.249, 0.089, 0.169, "Lit")
    for i in range(3):
        x = 11.843 + i * 3.534
        for y in (3.177, 5.206):
            instance("Live mobile bench", O.at(x + 0.121, y), lambda: phones(O))
        # The fixing centres straddle the light rails and meet the ceiling.
        half = 0.46 if i < 2 else 0.63
        for anchor in [x - half, x + half]:
            rod(O, "Iron", alu, (anchor, 3.293, 2.555), (anchor, 3.293, 2.962), 0.008)
            box(O, "Iron", smoke, anchor, 3.293, 2.944, 0.054, 0.056, 0.023)
        plaque(O, ["energy", "fair", "mobile"][i], x, 3.254, 2.377, 1.562, 0.346, "Lit", smoke, 0.069)
    # Mirrors of low tables, with product pegboards along the outer walls.
    for side, x in [(1, 10.49), (-1, 20.662)]:
        for j in range(2):
            instance("Charger wall", O.at(x, 6.696 + 1.479 * j, side * pi / 2), lambda: pegs(O, 8, palette))
    x = 14.195
    box(O, "Wall", 0xA92C27, x, 7.036, 0.488, 4.622, 0.595, 0.882, 0.005)
    box(O, "Lacquer", milk, x, 7.031, 0.961, 4.783, 0.713, 0.064, 0.007)
    plaque(O, "desk", x, 6.707, 0.602, 2.561, 0.363, "Lit", smoke, 0.033)
    for i in range(2):
        u = x - 0.994 + 1.995 * i
        receipt(O, u, 7.072, 0.993)
        pinpad(O, u + 0.367, 6.814, 0.993)
        box(O, "Wall", onyx, u - 0.427, 7.139, 1.113, 0.277, 0.146, 0.231)
    for i in range(3):
        u = 12.171 + i * 1.473
        box(O, "Wall", 0xF1EDE5, u, 8.879, 1.293, 1.451, 0.456, 2.373)
        plaque(O, ["energy", "mobile", "goods"][i], u, 8.624, 1.649, 1.276, 0.459, "Lit", alu, 0.029)
    staff(O, 17.666, 19.112, 8.921, 0x8A8782, 2.41)


upper_floor()
tailor()
mobile()
views = {
    "front": ((12.695, -19.114, 1.769), (10.443, 0, 9.923), 62),
    "detail": ((17.15, -1.543, 1.697), (16.353, 1.731, 1.301), 58),
    "proofline": ((11.561, -1.188, 1.508), (12.55, 1.292, 1.606), 57),
    "proofglass": ((6.896, -3.414, 1.71), (5.566, 1.051, 1.153), 64),
}
