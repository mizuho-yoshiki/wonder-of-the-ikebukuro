"""Window seats and visitor information, in the surveyed café shell.

The 2020 interior photographs show differently spaced, movable seats. Keep
the circulation gap at the left end of this shorter, playable seating bay.
"""

from math import pi, sin, cos
from random import Random
from __main__ import (
    O,
    F,
    add,
    box,
    bar,
    rod,
    shade,
    turn,
    path,
    pane,
    sign,
    section,
    ellipse,
    instance,
    grid,
    polar,
    milk,
    ash,
    ink,
    brass,
)

cameras = {
    "service": [(-1.75, 0.60, 1.82), (1.43, 2.35, 1.62), 55],
    "measure": [(-3.49, 0.54, 1.73), (-2.79, 1.82, 1.59), 51],
    "drinks": [(1.48, 0.71, 1.74), (2.22, 1.73, 1.61), 60],
    "kitchen": [(0.99, 0.67, 1.82), (-0.15, 2.07, 1.57), 56],
    "seating": [(3.76, 0.47, 1.78), (6.12, 0.51, 1.31), 61],
}
steel = 0xABA89D
oak = 0xD8A370
warm = 0xC6894F


def booklet(f, x, y, z, i, s=1, tourist=False):
    # Keep the foot of the sloping block resting on the shelf. A small lip
    # and a rear kickstand put the printed jacket in front of the acrylic.
    w, h = (0.123 if tourist else 0.14) * s, 0.202 * s
    d, angle = (0.011 + 0.003 * (i % 5)) * s, -0.172
    k = h * cos(angle) / 2 + abs(sin(angle)) * d / 2
    name = ("guide" if tourist else "program") + str(i % 6)
    face = f.at(x, y, 0, z)
    box(face, "Object", 0xEADDC4, 0, 0, k, w, d, h, 0.001, angle)
    sign(face, name, 0, -(d / 2 + 0.001) * cos(angle), k - (d / 2 + 0.001) * sin(angle), w, h, "Tag", angle)
    box(face, "Fine", 0x543F35, -w * 0.487, 0, k, 0.004, d + 0.002, h, 0, angle)
    box(face, "Case", 0xCEE4EA, 0, -h * 0.091 - d / 2, 0.013, w + 0.009, 0.004, 0.026)
    box(face, "Fine", steel, 0, -h * 0.091 - d / 2, 0.002, w + 0.009, 0.005, 0.004)
    bar(face, "Case", 0xCEE4EA, (0, h * 0.087, 0.61 * h), (0, h * 0.29, 0.003), 0.048, 0.004)


def piping(f, width, depth, z, r=0.028):
    # Continuous dark cord set a little proud of the velvet.
    w, t = width / 2, depth / 2
    pts = []
    for j, (x, y) in enumerate([(w - r, t - r), (-w + r, t - r), (-w + r, -t + r), (w - r, -t + r)]):
        for k in range(3):
            a = pi / 2 * (j + k / 2)
            pts.append((x + r * cos(a), y + r * sin(a), z))
    path(f, "Fine", 0x233E55, pts + [pts[0]], 0.0036, 5)


def window_chair():
    # Light oak ladder back, removable plaid seat, cross rails and felt feet.
    for side in (-1, 1):
        x = side * 0.183
        for end in (-1, 1):
            y = end * 0.174
            box(O, "Fine", 0x453934, x, y, 0.214, 0.031, 0.031, 0.008, 0.002)
            box(O, "Oak", oak, x, y, 0.414, 0.034, 0.033, 0.392, 0.003)
        box(O, "Oak", warm, x, 0, 0.552, 0.023, 0.33, 0.054, 0.003)
        box(O, "Oak", warm, x, 0, 0.322, 0.021, 0.329, 0.026, 0.003)
        bar(O, "Oak", oak, (x, -0.174, 0.604), (x, -0.217, 0.998), 0.033, 0.031)
        for z in (0.334, 0.566, 0.922):
            y = -0.174 - max(0, z - 0.604) * 0.109
            rod(O, "Fine", brass, (x - side * 0.015, y, z), (x + side * 0.018, y, z), 0.0046)
    for y in (-0.174, 0.174):
        box(O, "Oak", warm, 0, y, 0.553, 0.34, 0.026, 0.056, 0.003)
    box(O, "Oak", oak, 0, -0.212, 0.94, 0.347, 0.019, 0.095, 0.007, 0.109)
    box(O, "Oak", warm, 0, -0.194, 0.774, 0.341, 0.019, 0.038, 0.004, 0.109)
    box(O, "Oak", warm, 0, 0, 0.576, 0.387, 0.368, 0.02, 0.003)
    box(O, "Twill", 0xC6E7FF, 0, 0.029, 0.616, 0.414, 0.358, 0.068, 0.021, grain={"scale": (1.37, 1.37)})
    piping(O.at(0, 0.029), 0.413, 0.356, 0.615, 0.021)
    for k in (-1, 1):
        box(O, "Fine", 0x987856, k * 0.153, 0.183, 0.555, 0.011, 0.004, 0.041)


def table():
    box(O, "Iron", ink, 0, 0, 0.554, 0.054, 0.054, 0.634, 0.006)
    box(O, "Iron", ink, 0, 0, 0.878, 0.312, 0.296, 0.022, 0.004)
    for j in range(4):
        q = O.at(a=pi / 4 + j * pi / 2)
        bar(q, "Iron", ink, (0, 0, 0.259), (0.29, 0, 0.231), 0.047, 0.03)
        rod(q, "Iron", 0x2B2A27, (0.267, 0, 0.210), (0.267, 0, 0.237), 0.018)
    box(O, "Oak", 0x955E39, 0, 0, 0.91, 0.584, 0.548, 0.043, 0.009)
    box(
        O,
        "Oak",
        0xDE9F58,
        0,
        0,
        0.929,
        0.596,
        0.561,
        0.026,
        0.008,
        grain={"along": "y", "scale": (1.38, 2.05)},
    )
    for x in (-0.274, 0.274):
        for y in (-0.25, 0.25):
            rod(O, "Iron", 0xAC783F, (x, y, 0.94), (x, y, 0.9425), 0.003, 6)


def seating(salon):
    section("05b  Window · checked bench and ladder backs")
    # No stiff upholstered backs against the pamphlets. Three places in the
    # bay, retaining ~30 cm between tops, with an open end towards the bar.
    f = salon.at(-0.066, 1.885)
    box(f, "Oak", 0x865838, 0, 0, 0.249, 2.52, 0.35, 0.078, 0.004)
    box(f, "Oak", 0xEABF89, 0, 0, 0.431, 2.635, 0.429, 0.292, 0.006)
    box(f, "Oak", warm, 0, 0, 0.568, 2.65, 0.443, 0.03, 0.004)
    for x in (-0.439, 0.439):
        box(f, "Fine", 0x76573B, x, -0.214, 0.42, 0.003, 0.004, 0.266)
    for x in (-0.661, 0.661):
        box(f, "Twill", 0xEAFAFF, x, 0, 0.616, 1.321, 0.452, 0.066, 0.017, grain={"scale": (1.37, 1.37)})
        piping(f.at(x, 0), 1.318, 0.453, 0.617, 0.017)
    shade(f, 0, 0, 0.211, 2.87, 0.618)
    for i, (x, y, a) in enumerate([(-0.962, 0.676, -0.121), (-0.058, 0.721, 0.055), (0.825, 0.685, -0.045)]):
        tx = -0.065 + (i - 1) * 0.898
        t = salon.at(tx, 1.213, [-0.029, 0, 0.021][i])
        seat = salon.at(x, y, a)
        instance("Plaid window chair", seat, window_chair)
        instance("Cast iron café table", t, table)
        shade(t, 0, 0, 0.211, 0.813, 0.728)
        shade(seat, 0, 0, 0.211, 0.54, 0.467)
    # Lower display dividers and front edges, like the staggered information
    # stand rather than the old row of identical, unsupported rectangles.
    for k in range(2):
        y = 2.899 + k * 0.158
        z = 0.903 + k * 0.186
        box(salon, "Case", 0xDCF0EF, 0, y - 0.046, z + 0.026, 1.621, 0.005, 0.058)
        for j in range(11):
            box(salon, "Case", 0xCCE2E6, (j - 5) * 0.157, y + 0.006, z + 0.044, 0.005, 0.099, 0.086)


def tourism(old):
    # The shelves face the reading room. Steel uprights straddle the wood
    # top; front edges stay inside the end wall furniture reservation.
    section("05c  Window · park guides and reading lamp")
    f = old.at(0, 0.062, pi)
    box(f, "Oak", oak, 0, 0, 1.027, 2.427, 0.341, 0.042, 0.005)
    for x in (-1.14, 0.016, 1.14):
        for y in (-0.126, 0.126):
            box(f, "Iron", ink, x, y, 0.612, 0.023, 0.023, 0.804, 0.003)
        box(f, "Iron", ink, x, 0, 0.271, 0.021, 0.271, 0.021)
    for h in (0.27, 0.326):
        box(f, "Iron", ink, 0, 0.122, h, 2.293, 0.021, 0.021)
    for x in (0.058, 1.112):
        box(f, "Iron", ink, x, 0.102, 1.38, 0.021, 0.018, 0.668, 0.002)
    for i in range(2):
        z = 1.14 + i * 0.284
        box(f, "Oak", warm, 0.585, 0.015, z, 1.063, 0.176, 0.019, 0.003)
        for j in range(6):
            booklet(f, 0.166 + j * 0.166, 0.021, z + 0.01, j + i * 5, 0.977, True)
    for j in range(4):
        x = -0.853 + j * 0.241
        g = f.at(x, -0.012, 0.05 * sin(3 * j), 1.048)
        if j in (0, 3):
            booklet(g, 0, 0.03, 0, j + 1, 1.17)
        else:
            for k in range(4 + j):
                box(g, "Object", milk, 0, 0, 0.005 + 0.01 * k, 0.144, 0.209, 0.0092)
            sign(g, "map", 0, 0, 0.001 + 0.01 * (4 + j), 0.144, 0.209, "Tag", -pi / 2)
    rod(f, "Iron", ink, (-1.078, 0.066, 1.048), (-1.078, 0.066, 1.069), 0.083, 16)
    path(f, "Iron", ink, [(-1.078, 0.066, 1.066), (-1.113, 0.067, 1.352), (-0.921, 0.042, 1.547)], 0.009, 8)
    for x, z in ((-1.113, 1.352), (-0.921, 1.547)):
        rod(f, "Iron", brass, (x, 0.042, z), (x, 0.09, z), 0.018, 12)
    rod(f, "Iron", steel, (-0.921, 0.042, 1.547), (-0.867, -0.024, 1.468), 0.026, 16, 0.07)
    rod(f, "Glow", milk, (-0.867, -0.024, 1.468), (-0.865, -0.026, 1.464), 0.059, 16)


def return_wall():
    # A closed return with recessed toe board and vertical wood battens.
    # The old isolated row of slats crossed the plane of the right bookcase.
    f = F(4.473, 2.665, -0.132)
    box(f, "Oak", 0x9E673B, 0, 0, 1.546, 1.055, 0.097, 2.672)
    for i in range(11):
        box(f, "Oak", ash, -0.473 + i * 0.0946, -0.055, 1.603, 0.089, 0.035, 2.557, 0.002)
    box(f, "Oak", warm, 0, -0.079, 0.277, 1.058, 0.024, 0.134)
    # Mitred filler at the change of angle before the tall bookcase.
    box(f, "Oak", warm, 0.585, -0.065, 1.546, 0.136, 0.213, 2.672, 0.003)
    # Fold-down brochure rack alongside the post.
    for k in range(2):
        z = 1.065 + 0.337 * k
        box(f, "Oak", warm, -0.017, -0.151, z, 0.883, 0.203, 0.027, 0.003)
        for j in range(5):
            booklet(f, -0.361 + j * 0.172, -0.148, z + 0.014, j + 2 * k, 1.148, True)
        box(f, "Case", 0xE2F1EE, -0.015, -0.248, z + 0.063, 0.871, 0.007, 0.108)
    for j in (-1, 1):
        box(f, "Iron", ink, -0.017 + j * 0.448, -0.172, 1.314, 0.017, 0.177, 0.523, 0.002)


def information(salon):
    # The white Tokyo information terminal sits in a recess to the right
    # of the display, with a card and a cut arrangement beside it.
    section("05d  Local information, terminal and cut flowers")
    desk = salon.at(1.207, 2.985, 0, 0.8975)
    p = desk.at(-0.124, -0.072)
    box(p, "Object", 0xCDC9B9, 0, 0.013, 0.059, 0.337, 0.194, 0.118, 0.007)
    box(p, "Object", 0xEAE8DA, 0, 0.009, 0.161, 0.359, 0.051, 0.298, 0.007, -0.78)
    sign(p, "tour", 0, -0.010, 0.18, 0.331, 0.274, "Lit", -0.78)
    for x in (-0.168, 0.168):
        for j in (-1, 1):
            rod(
                p,
                "Fine",
                steel,
                (x, 0.009 + 0.097 * j, 0.161 + 0.098 * j),
                (x, -0.011 + 0.097 * j, 0.181 + 0.098 * j),
                0.0035,
                6,
            )
    q = desk.at(0.132, -0.162, -0.075)
    box(q, "Case", 0xD7E0E2, 0, 0, 0.006, 0.119, 0.08, 0.012, 0.002)
    box(q, "Object", 0x12397A, 0, 0.005, 0.089, 0.111, 0.008, 0.156, 0, -0.226)
    sign(q, "infoDesk", 0, 0, 0.09, 0.109, 0.154, "Tag", -0.226)
    # Distinct upright stems and folded petals. Keep even the longest
    # stem below the shelf and out of the adjacent screen.
    vase = desk.at(0.189, 0.081)
    turn(
        vase,
        "Object",
        0x695240,
        0,
        0,
        0,
        [
            (0.078, 0),
            (0.091, 0.069),
            (0.08, 0.172),
            (0.061, 0.191),
            (0.065, 0.21),
            (0.059, 0.222),
            (0.054, 0.222),
            (0.05, 0.18),
        ],
        16,
        False,
    )
    turn(vase, "Object", 0x332723, 0, 0, 0, [(0.057, 0.178), (0.057, 0.18)], 14)
    rng = Random(73)
    colors = [0xCC4C21, 0xB51612, 0xE66537, 0xA01D29, 0xC99236]
    for i in range(20):
        f = vase.at(a=i * 2.4)
        w = rng.uniform(0.044, 0.114)
        h = rng.uniform(0.362, 0.649)
        dx = w * 0.34
        y = -0.036 if i % 3 else -0.017
        path(f, "Fine", 0x455127, [(0.009, 0, 0.179), (dx, y, h * 0.76), (w, 0.012, h)], 0.0028, 5)
        for j in (-1, 1):
            tip = 0.12 + j * 0.027
            z = h * 0.72 - 0.043
            add(
                "Leaf",
                0x3B672F if i % 2 else 0x627630,
                [
                    f(dx, y, z),
                    f(0.076, y + 0.015 * j, z + 0.068),
                    f(0.048, 0.054 * j, z + 0.027),
                    f(0.11, 0.039 * j, z + 0.045),
                    f(tip, 0.073 * j, z + 0.063),
                ],
                [(0, 1, 2), (1, 3, 2), (2, 3, 4)],
            )
        color = colors[i % len(colors)]
        for k in range(5):
            petal = f.at(w, 0.012, 1.25664 * k, h)
            add(
                "Object",
                color if k % 3 else colors[(i + 1) % 5],
                [
                    petal(),
                    petal(0.019, -0.014, 0.009),
                    petal(0.021, 0.014, 0.012),
                    petal(0.028, -0.009, 0.028),
                    petal(0.029, 0.006, 0.026),
                ],
                [(0, 1, 2), (1, 3, 4, 2)],
            )
        rod(f, "Fine", 0xEFB237, (w, 0.012, h), (w, 0.012, h + 0.016), 0.005, 5, 0.009)
