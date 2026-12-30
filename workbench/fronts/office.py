"""North side. Differences between open shopfronts, upper-floor offices,
a consultation room, a leased-out window and unmarked service doors matter.
"""

from math import atan2, cos, pi, sin
from architecture import (
    H,
    W,
    alu,
    day,
    warm,
    directory,
    drainage,
    entry,
    frame,
    framed,
    graphite,
    ivy,
    lift,
    light,
    meter,
    plaque,
    plinth,
    room,
    seal,
    shutter,
    staff,
    stair,
    steel,
    storeys,
    vent,
    wall,
    window,
)
from service_tools import pinpad, receipt
from model import path, O, add, bar, box, instance, key, letters, pane, rng, rod, section, sign, source, turn

lightstone = 0xD6CFC3
smoky = 0x3B3937
gilt = 0xB59869
black = 0x252426


def rounded(w, h):
    # Rolled corners of Fujikyu's aluminium window casings. One linked mesh
    # per module width. Leave the middle open to the recessed split lights.
    def rim(shrink, y):
        radius = 0.218 - shrink * 0.67
        a = w * 0.5 - radius - shrink
        b = h * 0.5 - radius - shrink
        return [
            (u * a + radius * cos((i + k / 4) * pi / 2), y, v * b + radius * sin((i + k / 4) * pi / 2))
            for i, (u, v) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1)))
            for k in range(5)
        ]

    loops = [rim(0.0, 0.006), rim(0.0, -0.095), rim(0.027, -0.121), rim(0.1, -0.121), rim(0.12, -0.011)]
    vs = sum(loops, [])
    ff = [
        (j * 20 + i, j * 20 + (i + 1) % 20, (j + 1) * 20 + (i + 1) % 20, (j + 1) * 20 + i)
        for j in range(4)
        for i in range(20)
    ]
    add("Iron", 0xB4B1A4, vs, ff)
    box(O, "Iron", 0x837E74, 0, -0.049, 0, 0.051, 0.083, h - 0.15)
    box(O, "Iron", 0x948C80, 0, -0.039, h * 0.28, w - 0.148, 0.061, 0.034)


def tower():
    section("01  Rounded openings · two wings on the same lot")
    dark = 0x793333
    divider = 13.366
    for x, width in ((divider, 1.238), (W - 0.717, 1.434)):
        wall(O, x - width / 2, x + width / 2, dark, -0.20, H, -0.174, 0.426, "Wall", 0.011)
        plinth(O, x - width / 2, x + width / 2, 0x746965, -0.197, 0.4)
        for j in range(10):
            pane(O, "Wall", 0x562531, x, -0.177, j * 2.88 + 0.473, width - 0.02, 0.016)
    for i, v in enumerate("藤久ビル西1号館"):
        letters(O, v, divider, -0.239, H - 1.371 - i * 1.125, 0.655, 0.608, 0xB69D86, 0.074, "Iron")
    plaque(O, "name", W - 0.731, -0.217, 9.153, 0.879, 6.548, "Print", 0x55353A, 0.069, 0.013)
    for wing, a, b, n in [(0, 4.59, divider - 0.614, 3), (1, divider + 0.614, W - 1.43, 8)]:
        pitch = (b - a) / n
        rise = (H - 7.221) / 7
        wall(O, a, b, 0xC8C6BD, 3.41, H, 0.0, 0.41)
        for i in range(7):
            z = 7.221 + rise * (i + 0.5)
            for j in range(n):
                x = a + (j + 0.5) * pitch
                w = pitch - 0.254
                h = rise * 0.625
                instance("Formed reveal " + str(wing), O.at(x, 0, 0, z), lambda: rounded(w, h))
                # Rounded outline stops at the same gasket, with individual blind heights.
                for side in (-1, 1):
                    shade = rng.choice([0x444850, 0x39434A, 0x4C5358, 0x5A666E])
                    pane(O, "Lacquer", shade, x + w * side * 0.245, -0.009, z, w * 0.448, h - 0.208)
                    if rng.random() < 0.38:
                        drop = rng.choice([0.45, 0.671, 1.237, 1.625])
                        pane(
                            O,
                            "Upper_Wall",
                            0xA7A599,
                            x + w * side * 0.245,
                            -0.011,
                            z + (h - drop) * 0.5 - 0.117,
                            w * 0.425,
                            drop,
                        )
                pane(O, "Wall", 0x968F88, x - pitch * 0.5, -0.003, z, 0.014, rise - 0.04)
            box(O, "Iron", 0x8D8B84, (a + b) * 0.5, -0.012, z - rise / 2, b - a, 0.202, 0.073)
        box(O, "Iron", alu, (a + b) * 0.5, -0.04, H - 0.088, b - a, 0.241, 0.161)
        # Vertical fluting and blinds across the lower spandrel.
        wall(O, a, b, 0xB8B7B0, 3.427, 4.126, -0.103, 0.14, "Iron")
        wall(O, a, b, 0x827E73, 4.109, 6.704, -0.036, 0.145, "Lacquer")
        for j in range(1 + round((b - a) / 0.12)):
            box(O, "Iron", 0xAAA79C, a + 0.12 * j, -0.059, 5.419, 0.081, 0.059, 2.433)
        for i in range(n + 1):
            box(O, "Iron", steel, a + pitch * i, -0.114, 5.231, 0.055, 0.076, 3.544)
        wall(O, a, b, 0xA5A296, 6.66, 7.127, -0.134, 0.271, "Iron")
    plaque(O, "securities", 28.319, -0.196, 5.402, 4.641, 1.685, "Print", steel, 0.084, 0.018)
    # A single PLATEAU outline contains two buildings. The truck opening
    # is on the opposite street, left of the red pier seen from the north.
    from annex import returns

    returns(rounded)
    section("03  Rolled blinds · glass lease frontage")
    wall(O, 13.972, 18.337, 0xB0A999, -0.2, 3.457, 0.328, 0.185)
    shutter(O, 14.013, 18.226, -0.005, 3.248, 0xD1CDC2)
    plinth(O, 18.268, 39.243, 0x85796F, -0.058, 0.234)
    wall(O, 18.268, 39.243, 0xB0ABA1, 0.03, 3.472, 0.836, 0.163)
    wall(O, 18.268, 39.243, 0xABA497, 0.113, 0.204, 0.006, 0.897)
    wall(O, 18.268, 39.243, 0xA6A198, 3.331, 3.477, 0.004, 0.982)
    window(O, 18.316, 39.186, 10, 0.047, 0.252, 3.362, steel, 2.856, 2.94)
    for i in range(10):
        x = 19.358 + i * 2.087
        pane(O, "Wall", rng.choice([0xBAC1BF, 0xB5BDBB, 0xABB5B4, 0xAFBCBA]), x, 0.046, 1.601, 2.018, 2.57)
        box(O, "Iron", alu, x, 0.029, 2.835, 2.041, 0.031, 0.034)
        if i in (3, 4):
            bar(O, "Wall", 0x89938F, (x - 0.91, 0.017, 1.33), (x + 0.91, 0.017, 2.715), 0.071, 0.014)
            bar(O, "Wall", 0x89938F, (x + 0.91, 0.017, 1.33), (x - 0.91, 0.017, 2.715), 0.071, 0.014)
    for x in (18.285, 39.246):
        box(O, "Iron", steel, x, 0.172, 1.659, 0.133, 0.541, 3.481)
        box(O, "Wall", 0x66635C, x, 0.39, 1.654, 0.091, 1.029, 3.366)
    section("04  Through lobby · tiled returns · two lift doors")
    room(
        O,
        39.225,
        W - 1.423,
        4.572,
        3.363,
        0.049,
        0.593,
        0xC3AFA0,
        0xBA9D71,
        0xDBD8CD,
        0xEBE5DB,
        rake=-0.271,
    )
    seal(O.at(39.33, 0, pi / 2), 0, 4.45, 0.148, 3.316, 0, 0x765B43, 0.128, 0.249)
    seal(O.at(W - 1.531, 0, -pi / 2 + atan2(0.271, 1)), -4.591, 0, 0.148, 3.316, 0, 0x765B43, 0.128, 0.249)
    entry(O, 39.565, W - 1.766, 0.557, 3.328, steel, False)
    for x in (39.416, W - 1.629):
        box(O, "Iron", alu, x, 0.171, 1.712, 0.241, 0.48, 3.491)
    for x in (40.041, 41.291):
        lift(O, x, 4.366, 0x938978, 0.983)
        for y in (1.252, 3.71):
            light(O, x, y, 3.348, 44)
    box(O, "Twill", 0x674E42, 41.175, 1.684, 0.062, 2.389, 1.876, 0.022)
    plaque(O, "title", 41.142, -0.113, 3.72, 2.254, 0.388, "Print", steel, 0.063)
    directory(O.at(39.362, 0.744, pi / 2), 0.836, -0.062, 1.437, 0.62, 1.215)
    plaque(O, "sign", 42.745, -0.092, 0.719, 0.522, 0.746, "Print", black, 0.081)
    for x in (42.541, 42.949):
        box(O, "Iron", graphite, x, -0.024, 0.218, 0.035, 0.068, 0.412)
    box(O, "Iron", graphite, 42.741, -0.034, 0.041, 0.554, 0.272, 0.051)
    return {
        "front": ((19.672, -36.181, 2.948), (21.551, 0, 10.024), 46),
        "detail": ((6.184, -6.521, 1.665), (8.813, 0, 1.874), 47),
        "island": ((8.242, 0.571, 1.635), (8.766, 4.452, 1.432), 63),
        "aisle": ((7.748, 1.617, 1.586), (5.674, 3.527, 1.545), 59),
        "north": ((-2.215, 35.519, 2.995), (10.409, 17, 6.467), 57),
    }


def stretch():
    section("01  Lumière · tiled tower and side sign")
    wall(O, 0, W, 0xBEBBB5, 4.097, H)
    for a, b in ((0, 1.832), (4.551, W)):
        wall(O, a, b, 0xAAA9A5 if a else 0xC5C5BF, 4.087, H, -0.103, 0.283)
        seal(O, a + 0.02, b - 0.02, 4.162, H, -0.103, 0x828386, 0.447, 0.326)
    for j in range(7):
        z = 4.139 + j * (H - 4.139) / 7
        framed(O, 3.194, -0.017, z + 1.556, 2.683, 3.137, 0x54616A, alu)
        box(O, "Iron", steel, 3.195, -0.092, z + 1.955, 2.661, 0.136, 0.071)
        box(O, "Iron", steel, 3.195, -0.088, z + 1.546, 0.057, 0.108, 3.098)
        framed(O, 5.968, -0.175, z + 1.784, 0.738, 1.237, 0x374452, alu)
        if j == 0:
            # The long, pale 2F coffee sign sits on the spandrel above the
            # passage. The pub sign belongs over the shared entrance below.
            plaque(O, "upper", 3.216, -0.263, z + 0.451, 5.824, 0.824, "Lit", 0x493638, 0.251)
            for x in (0.415, 6.008):
                box(O, "Iron", steel, x, -0.169, z + 0.943, 0.034, 0.203, 0.152)
        if j in (2, 3):
            pane(O, "Upper_Wall", 0xB69E7D, 3.799, -0.076, z + 2.271, 1.08, 1.134)
    section("02  Open passage for upper tenants · stone stair")
    room(O, 0, 2.959, 6.795, 2.661, 0.041, 0.588, 0x948B81, 0x776454, 0x5B4533, well=(1.721, 4.946))
    stair(O, 0.147, 1.57, 1.062, 5.207, 15, 2.637, 0x706D67)
    wall(O, 0.094, 1.656, 0x876F52, -0.19, 2.637, 5.207, 1.477)
    wall(O, 0, 2.989, 0x746756, 2.646, 4.125, -0.002, 0.251, "Iron")
    plaque(O, "darts", 1.471, -0.149, 3.378, 2.756, 1.374, "Lit", steel, 0.164)
    for x in (0.88, 1.66):
        rod(O, "Iron", black, (x, -0.076, 2.674), (x, -0.292, 2.601), 0.012)
        rod(O, "Iron", black, (x, -0.304, 2.56), (x, -0.241, 2.649), 0.054, 12)
    for u in (1.739, 4.373):
        plaque(
            O.at(2.854, u, -pi / 2),
            "run" if u < 2 else "move",
            -0.197,
            -0.062,
            1.36,
            0.997,
            1.62,
            "Lit",
            black,
            0.074,
        )
        light(O, 2.156, u + 0.4, 4.94, 64)
    wall(O, 0, 0.578, 0x68645D, -0.176, 2.707, -0.102, 0.69)
    directory(O, 0.291, -0.171, 1.419, 0.499, 1.35, "stack")
    for a in (0.854, 1.782, 2.541):
        light(O, a, 0.424, 2.649, 18, day, 0.064)
    for d in (0.878, 1.354):
        box(O, "Iron", alu, 1.523, d, 2.645, 2.689, 0.016, 0.022)
    for x in (0.719, 2.439):
        box(O, "Iron", steel, x, 0.87, 2.649, 0.018, 1.69, 0.017)
    box(O, "Iron", graphite, 1.505, 1.117, 2.637, 0.522, 0.193, 0.046)
    for i in (0, 1, 3, 4, 6):
        sign(O, "floor", 0.854, 1.056 + i * (5.207 - 1.062) / 15, 0.104 + i * 2.637 / 15, 1.224, 0.131)
    for d in (2.218, 3.216, 4.214, 5.212, 6.210):
        # Ceiling over the corridor stays low to the right of the stairwell.
        box(O, "Wall", 0xE1D7CD, 2.262, d, 2.706, 1.36, 0.993, 0.087)
        light(O, 2.236, d, 2.642, 12, warm, 0.052)
    for i in range(6):
        d = 1.298 + i * 0.733
        box(O, "Oak", 0x805336, 1.639, d, 1.327, 0.067, 0.725, 2.573)
        box(O, "Iron", 0xBAA687, 1.642, d + 0.366, 1.327, 0.067, 0.013, 2.573)
    staff(O, 1.765, 2.733, 6.571, 0x755341, tag=None)
    section("03  Black shop reveal · white trim · lightbox")
    room(O, 2.945, W, 6.119, 2.691, 0.044, 0.617, 0x625F55, 0x322E2B, 0x857966, 0x302E2E, rake=-0.042)
    wall(O, 2.933, W, 0x222326, 2.675, 4.123, -0.188, 0.534, "Wall", 0.008)
    letters(O, "Dr.stretch", 4.897, -0.269, 3.403, 3.467, 0.706, 0xFFFCF8, 0.129)
    # Projecting circular sign with crossed support.
    g = O.at(W - 0.307, -0.539, pi / 2)
    rod(g, "Wall", 0x252225, (0, -0.101, 4.069), (0, 0.101, 4.069), 0.363, 32)
    for a in (0, pi):
        letters(g.at(0, 0, a), "Dr.stretch", 0, -0.116, 4.068, 0.624, 0.124, day, 0.013)
    box(O, "Iron", black, W - 0.304, -0.304, 4.089, 0.052, 0.605, 0.064)
    for a, b in ((2.961, 3.208), (W - 0.496, W)):
        wall(O, a, b, 0x2E2929, -0.183, 2.699, -0.055, 0.854)
        box(O, "Glow", day, a + 0.023, -0.058, 1.319, 0.019, 0.017, 2.613)
    # A clear black reveal and narrow white strip surround the recessed pair of doors.
    wall(O, 3.136, W - 0.474, day, 2.599, 2.673, -0.091, 0.732, "Iron")
    box(O, "Glow", 0xEEDDC1, 4.758, -0.098, 2.645, 3.242, 0.022, 0.019)
    for x in (3.219, W - 0.503):
        box(O, "Iron", black, x, 0.325, 1.335, 0.062, 0.759, 2.568)
    window(O, 3.212, 4.242, 1, 0.69, 0.095, 2.596, black)
    entry(O, 4.264, 6.248, 0.69, 2.616, black, False)
    plaque(O, "move", W - 0.253, -0.087, 1.333, 0.465, 1.956, "Print", black, 0.042, 0.007)
    sign(O, "vertical", 6.089, 0.661, 1.484, 0.216, 1.423, "Lit")
    letters(O, "Dr.stretch", 4.149, 0.602, 2.048, 1.256, 0.199, 0xFAF6EF, 0.012)
    box(O, "Twill", black, 5.227, 0.343, 0.054, 2.002, 0.519, 0.021, 0.004)
    letters(
        lambda x, d, h: O(x, 0.341 + h, 0.065 - d),
        "Dr.stretch",
        5.205,
        0,
        0,
        1.524,
        0.281,
        0xF1F1E9,
        0.004,
        "Twill",
    )
    for i in range(3):
        box(O, "Iron", black, 4.136, 0.847 + i * 0.056, 0.049, 0.147, 0.016, 0.012)
    sign(O, "trial", 5.768, 0.641, 0.841, 0.531, 0.723)
    # Wheels and a stainless foot on the standing lightbox.
    stand = O.at(3.72, 0.25, -0.038, 0.044)
    box(stand, "Wall", black, 0, 0, 0.958, 0.777, 0.188, 1.591, 0.015)
    for x in (-0.306, 0.306):
        for d in (-0.141, 0.141):
            rod(stand, "Iron", graphite, (x - 0.018, d, 0.049), (x + 0.018, d, 0.049), 0.049, 12)
            box(stand, "Iron", alu, x, d, 0.089, 0.058, 0.037, 0.068, 0.004)
        box(stand, "Iron", steel, x, -0.099, 1.078, 0.012, 0.017, 0.963)
    box(stand, "Iron", 0x555757, 0, 0, 0.141, 0.851, 0.397, 0.059, 0.005)
    sign(stand, "run", 0, -0.098, 1.128, 0.566, 0.863, "Lit")
    letters(stand, "Dr.stretch", 0, -0.101, 0.421, 0.562, 0.088, day, 0.014)
    # The leaflet holder clips onto the display housing.
    box(stand, "Iron", steel, 0, -0.13, 0.711, 0.58, 0.084, 0.018, 0.004)
    for i in (-1, 0, 1):
        u = i * 0.177
        box(stand, "Wall", 0xDACCB2, u, -0.116, 0.808, 0.137, 0.033, 0.176, 0.003)
        sign(stand, "consult" if i != 0 else "trial", u, -0.135, 0.818, 0.129, 0.157)
    pane(stand, "Case", 0xD2E2DA, 0, -0.149, 0.756, 0.554, 0.091)
    for x in (-0.275, 0.275):
        box(stand, "Iron", alu, x, -0.127, 0.758, 0.011, 0.071, 0.096)
    path(
        stand,
        "Iron",
        0x17191C,
        [
            (-0.319, 0.09, 0.378),
            (-0.327, 0.171, 0.102),
            (-0.416, 0.205, 0.016),
            (-0.488, 0.193, 0.012),
            (-0.498, 0.192, 0.353),
        ],
        0.008,
    )
    for x in (3.815, 4.952, 6.019):
        light(O, x, 0.22, 2.591, 18, day, 0.045)
    section("04  Reception · stretch beds behind the entry")
    box(O, "Oak", 0xCEAC8D, 3.676, 2.09, 0.559, 0.95, 0.578, 1.02, 0.011)
    box(O, "Lacquer", 0xEEEDE6, 3.676, 2.09, 1.086, 1.124, 0.647, 0.089, 0.013)
    # The display has one housing, a hinge, desk foot and back connection.
    box(O, "Iron", alu, 3.715, 2.137, 1.232, 0.078, 0.071, 0.172, 0.008)
    rod(O, "Iron", graphite, (3.714, 2.141, 1.287), (3.714, 2.072, 1.354), 0.029)
    for x in (4.241, 5.956):
        for s in (-1, 1):
            bar(
                O,
                "Iron",
                steel,
                (x - 0.269, 4.455 + s * 0.612, 0.049),
                (x + 0.269, 4.455 + s * 0.612, 0.663),
                0.039,
            )
            bar(
                O,
                "Iron",
                steel,
                (x + 0.269, 4.455 + s * 0.612, 0.049),
                (x - 0.269, 4.455 + s * 0.612, 0.663),
                0.039,
            )
        box(O, "Lacquer", 0x837067, x, 4.455, 0.726, 0.809, 1.756, 0.141, 0.041)
        box(O, "Twill", 0xF8F4E5, x, 3.893, 0.862, 0.522, 0.342, 0.147, 0.036)
        light(O, x, 4.324, 2.683, 51, day)
    plaque(O, "move", 4.838, 5.911, 1.661, 0.792, 1.061, "Print", alu, 0.147)
    # Check-in tablet and the customer-side information holder.
    box(O, "Iron", alu, 3.703, 2.123, 1.142, 0.241, 0.19, 0.023, 0.004)
    letters(O, "Dr.stretch", 3.715, 2.023, 1.363, 0.26, 0.041, 0xD8DFE5, 0.006)
    box(O, "Object", 0x708C76, 3.714, 2.341, 1.141, 0.352, 0.106, 0.021, 0.004)
    for j in range(3):
        for i in range(11):
            box(O, "Object", 0xEFE7DE, 3.574 + i * 0.028, 2.31 + j * 0.029, 1.152, 0.023, 0.022, 0.005)
    pinpad(O, 3.688, 1.895, 1.1305, -0.078)
    path(O, "Iron", black, [(3.692, 1.977, 1.158), (3.617, 2.07, 1.167), (3.698, 2.128, 1.22)], 0.005)
    box(O, "Iron", graphite, 3.715, 2.053, 1.363, 0.371, 0.051, 0.246, 0.009, -0.081)
    for i in range(3):
        box(O, "Object", day, 3.349, 1.973, 1.1355 + 0.01 * i, 0.177, 0.239, 0.01, 0.004)
    box(O, "Iron", alu, 4.039, 1.918, 1.138, 0.161, 0.132, 0.014, 0.003)
    plaque(O, "consult", 4.039, 1.892, 1.255, 0.151, 0.216, "Print", graphite, 0.013, 0.002)
    box(O, "Oak", 0x765D47, 3.256, 2.67, 1.367, 0.398, 0.445, 2.644)
    # Rack, rolled towels and water on the wall beside the beds.
    rack = O.at(3.127, 4.531, pi / 2)
    box(rack, "Oak", 0x735A46, 0, 0.074, 0.947, 1.763, 0.181, 1.817)
    for i in range(6):
        box(rack, "Oak", 0x916C50, 0, -0.02, 0.165 + 0.33 * i, 1.749, 0.353, 0.044, 0.005)
    for i in range(5):
        for j in range(7 - (i % 3)):
            x = -0.684 + 0.199 * j
            if i < 3:
                rod(
                    rack,
                    "Wall",
                    rng.choice([0xE4DDCB, 0xDDD0B8, 0x3E4042]),
                    (x, -0.186, 0.269 + 0.33 * i),
                    (x, 0.056, 0.269 + 0.33 * i),
                    0.082,
                    12,
                )
                rod(
                    rack,
                    "Wall",
                    0xC3B89F,
                    (x, -0.19, 0.269 + 0.33 * i),
                    (x, -0.181, 0.269 + 0.33 * i),
                    0.017,
                    8,
                )
            else:
                turn(
                    rack,
                    "Lacquer",
                    0xEBEDED,
                    x,
                    -0.064,
                    0.187 + 0.33 * i,
                    [(0.041, 0), (0.041, 0.142), (0.021, 0.194), (0.018, 0.218)],
                    9,
                )
                rod(
                    rack,
                    "Object",
                    0x454446,
                    (x, -0.064, 0.404 + 0.33 * i),
                    (x, -0.064, 0.431 + 0.33 * i),
                    0.021,
                    9,
                )
    for i in (3.66, 5.73):
        box(O, "Iron", graphite, i, 3.497, 2.642, 0.043, 4.608, 0.062)
        for k in range(6):
            y = 1.384 + k * 0.79
            rod(O, "Iron", graphite, (i, y, 2.486), (i, y, 2.627), 0.047, 9)
            rod(O, "Glow", day, (i, y, 2.477), (i, y, 2.491), 0.039, 10)
    for x in (4.241, 5.956):
        # Fabric runner follows each bench, with a folded towel and the seam over the edge.
        box(O, "Twill", 0x36393D, x, 4.87, 0.806, 0.783, 0.314, 0.019, 0.008)
        box(O, "Twill", 0xDEE1DB, x, 4.901, 0.827, 0.416, 0.239, 0.023, 0.007)
        for j in range(3):
            box(O, "Twill", 0xABB6B9, x, 4.839 + j * 0.031, 0.839, 0.407, 0.012, 0.005)
        for e in (-1, 1):
            y = 4.455 + e * 0.612
            rod(O, "Iron", graphite, (x, y - 0.034, 0.356), (x, y + 0.034, 0.356), 0.039, 12)
            for k in (-1, 1):
                box(O, "Iron", black, x + k * 0.269, y, 0.059, 0.094, 0.089, 0.03, 0.005)
            box(O, "Iron", black, x, y, 0.651, 0.696, 0.081, 0.037, 0.006)
        rod(O, "Iron", graphite, (x, 3.836, 0.356), (x, 5.071, 0.356), 0.014)
        rod(O, "Twill", 0xE3D9BF, (x - 0.222, 5.17, 0.87), (x + 0.222, 5.17, 0.87), 0.074, 16)
        for e in (-1, 1):
            rod(O, "Twill", 0xAB9976, (x + e * 0.222, 5.17, 0.87), (x + e * 0.227, 5.17, 0.87), 0.035, 11)
    for j in range(9):
        x = 3.293 + j * 0.385
        box(O, "Oak", 0xAB8659, x, 5.973, 1.183, 0.057, 0.112, 2.273)
    light(O, 3.778, 1.993, 2.683, 62, day)
    light(O, 5.285, 1.629, 2.683, 57, day)
    return {
        "front": ((2.773, -6.292, 1.568), (3.578, 0, 2.309), 51),
        "consult": ((4.875, 1.085, 1.592), (3.857, 2.338, 1.213), 46),
        "detail": ((4.531, -2.614, 1.583), (2.244, 0.399, 1.605), 52),
    }


def post():
    section("01  Small office · buzzer and postboxes")
    storeys(O, W, 3.09, 2, 2, 0xBDAD96, 0x594C41, "panel", 0.34, 0.44, finish=12.35)
    wall(O, 0, W, 0xB2A691, 12.35, H)
    vent(O, W / 2, 0, (H + 12.35) / 2, W - 0.777, H - 13.419, 18)
    room(O, 0.009, W, 3.57, 2.783, 0.046, 0.353, 0x8C7D72, 0xB8A086)
    wall(O, 0, W, 0xACA090, 2.755, 3.131)
    for a, b in [(0, 1.233), (3.513, W)]:
        wall(O, a, b, 0xA79883, -0.2, 2.788, 0.01, 0.491)
        seal(O, a, b, 0.229, 2.795, 0.01, 0x796954, 0.352, 0.112)
        plinth(O, a, b)
    entry(O, 1.324, 3.426, 0.394, 2.731, 0x504435, False)
    for j in range(3):
        for i in range(2):
            x = 0.363 + 0.437 * i
            z = 0.83 + 0.245 * j
            framed(O, x, -0.049, z, 0.414, 0.229, 0xA6A297, 0x7E786E, 0.016, "Iron")
            box(O, "Iron", 0x3A3733, x, -0.067, z + 0.041, 0.283, 0.033, 0.032)
            box(O, "Wall", 0xE5DDD0, x - 0.025, -0.059, z - 0.03, 0.121, 0.015, 0.038)
            rod(O, "Iron", graphite, (x + 0.123, -0.062, z - 0.023), (x + 0.123, -0.091, z - 0.023), 0.016)
    plaque(O, "number", 0.58, -0.044, 1.655, 0.157, 0.157)
    directory(O, 4.034, -0.069, 1.594, 0.758, 0.63)
    plaque(O, "pad", 3.784, -0.096, 1.018, 0.111, 0.17, "Print", steel, 0.133)
    light(O, 2.381, 0.25, 2.731, 27)
    light(O, 2.234, 2.226, 2.767, 41)
    ivy(O, 1.771, 1.832, 0.056, 1.38)
    lift(O, 2.654, 3.348)
    for j in (1.6, 3.1):
        box(O, "Iron", 0x9A8B73, j, 0.047, 2.917, 0.103, 0.514, 0.073)
    box(O, "Iron", 0x665C52, 2.35, -0.161, 2.934, 3.28, 0.721, 0.079)
    drainage(O, W - 0.135)
    return {
        "front": ((3.631, -4.472, 1.675), (2.386, 0.023, 1.878), 52),
        "detail": ((2.362, -1.574, 1.585), (1.521, 0.253, 1.549), 58),
    }


if key == "post":
    views = post()
elif key == "azalea":
    views = tower()
elif key == "stretch":
    views = stretch()


def printing():
    section("01  Fujikyu 2 · white folded panels")
    corner, span = frame(1)
    side, length = frame(2)
    for f, w, n in ((O, W, 5), (corner, span, 2), (side, length, 5)):
        storeys(f, w, 3.828, 7, n, lightstone, 0x7F7A71, "ribbon", 0.097, 0.097)
        for j in range(7):
            z = 3.848 + j * (H - 3.828) / 7
            # Return bands line up even on the chamfer.
            wall(f, 0, w, 0xDDD8CE, z, z + 0.698, -0.156, 0.342, "Wall")
            box(f, "Iron", alu, w / 2, -0.147, z + 0.711, w, 0.106, 0.061)
            for i in range(1, n):
                pane(f, "Wall", 0x85817C, i * w / n, -0.159, z + 0.348, 0.012, 0.68)
        wall(f, 0, w, 0xC7C1B3, 3.381, 3.84, -0.133, 0.397, "Iron")
        for j in range(round(w / 0.091)):
            box(f, "Iron", alu, 0.051 + j * 0.091, -0.139, 3.616, 0.021, 0.016, 0.439)
    section("02  Copy room · lowered blinds on both wings")

    def blind(f, w):
        # Street eye-level is masked. There is a narrow view under the blinds.
        wall(f, 0, w, 0x645F50, 0.0, 3.563, 1.739, 0.119)
        wall(f, 0, w, 0x8B8276, -0.2, 0.119, 0.021, 1.773)
        wall(f, 0, w, 0xE8E6DD, 3.33, 3.49, 0.024, 1.758)
        for x in (0.019, w - 0.019):
            box(f, "Iron", alu, x, 0.065, 1.752, 0.059, 0.188, 3.429)
        window(f, 0.049, w - 0.049, max(2, round(w / 1.861)), 0.087, 0.191, 3.352, 0x948C7F, 0, 2.79)
        box(f, "Iron", 0x99988D, w * 0.5, 0.246, 2.694, w, 0.104, 0.105)
        pitch = w / round(w / 1.789)
        for j in range(round(w / 1.789)):
            x = pitch * (j + 0.5)
            bottom = 0.673 + 0.061 * sin(j * 1.49)
            box(f, "Cotton", 0xF6F4ED, x, 0.245, (2.677 + bottom) / 2, pitch - 0.02, 0.024, 2.677 - bottom)
            source(f, x, 0.151, 2.55, (x, 0.3, 1.3), 13, pitch * 0.79, (1, 0.967, 0.89), length=0.081)
            box(f, "Iron", alu, x, 0.245, bottom, pitch - 0.014, 0.045, 0.037)
            if j % 2 == 0:
                light(f, x, 0.683, 3.309, 48, day)
        for j in range(int(w / 1.321)):
            x = 0.851 + j * 1.321
            # End the row before the next frame turns at the splay.
            if x > w - 0.717 or x < 0.711:
                continue
            box(f, "Wall", 0xCAC7BC, x, 1.028, 0.591, 0.979, 0.711, 0.916, 0.017)
            for v in range(3):
                framed(f, x, 0.673, 0.29 + 0.207 * v, 0.892, 0.203, 0xB1AEA4, 0x858077, 0.018)
                box(f, "Iron", smoky, x, 0.651, 0.335 + 0.207 * v, 0.213, 0.042, 0.042)
            box(f, "Iron", 0x413E3B, x, 1.034, 1.056, 0.958, 0.712, 0.093)
            box(f, "Wall", 0xD0C9B9, x - 0.226, 1.04, 1.199, 0.474, 0.655, 0.178, 0.015)

    # Published shop photograph: the entrance is just to the right of the
    # splayed window. The roll blinds in the building photos shut after hours.
    front = 2.19
    section("03  Splayed entrance · print service")
    blind(O.at(front), 10.839 - front)
    blind(side.at(6.649), length - 6.649)
    # Fit a single floor to the chamfer, with a clear route from the doors.
    edges = [
        (-2.837, 3.777),
        (0.011, 0.013),
        (front + 0.003, 0.013),
        (front + 0.003, 1.86),
        (5.133, 1.86),
        (5.133, 6.896),
        (-0.958, 6.896),
        (-0.958, 4.081),
    ]
    # Triangulate from the open part of the floor. Keep the slab out of the pavement.
    for start, end, c in ((-0.18, 0.053, 0xB4AAA1), (3.339, 3.487, 0xE3E1D8)):
        for n in range(len(edges)):
            a, b = edges[n], edges[(n + 1) % len(edges)]
            add(
                "Wall",
                c,
                [(*pt, h) for h in (start, end) for pt in ((1.327, 3.397), a, b)],
                [(0, 2, 1), (3, 4, 5), (1, 2, 5, 4)],
            )
    wall(O, -0.973, 5.157, 0xF0EBDE, 0, 3.4, 6.75)
    wall(O.at(5.038, 1.829, pi / 2), 0, 5.02, 0xE5DFCE, 0, 3.4, -0.116)
    wall(O.at(front, 0, pi / 2), 0.032, 1.888, 0xACABA1, 0, 3.351, -0.144)
    wall(O.at(-0.939, 4.03, pi / 2), 0, 2.875, 0xE5DACC, 0, 3.38, 0)
    box(O, "Wall", 0x897F73, 1.03, 0.942, 0.064, 1.739, 1.183, 0.023)
    entry(O, 0.091, front - 0.068, 0.26, 3.345, alu, False)
    for x in (0.045, front - 0.037):
        box(O, "Iron", alu, x, 0.164, 1.686, 0.109, 0.33, 3.446)
    plaque(O, "brand", 1.106, 0.176, 3.071, 1.929, 0.471, "Lit", steel, 0.034, 0.006)
    # Seal the transition behind the end of the left blind. In a close
    # oblique shot even a small gap would expose the street beyond the desks.
    wall(O, -1.311, -0.921, 0xE1DDCE, 0.008, 3.409, 3.689, 0.572)
    wall(O, -0.964, 0.736, 0xE7DECD, 0.05, 3.351, 6.593, 0.189)
    framed(O, -0.129, 6.525, 1.113, 1.121, 2.124, 0x857970, alu, 0.058)
    box(O, "Iron", alu, 0.293, 6.446, 1.146, 0.054, 0.077, 0.237, 0.007)
    # Machine guide and paper collection bench.
    g = O.at(5.015, 2.249, pi / 2)
    box(g, "Oak", 0xAD876B, 0.887, 0.291, 0.901, 1.522, 0.553, 0.089, 0.012)
    for x in (0.229, 1.559):
        box(g, "Iron", alu, x, 0.291, 0.455, 0.05, 0.419, 0.805)
        box(g, "Iron", graphite, x, 0.291, 0.846, 0.079, 0.495, 0.026)
    for j in range(3):
        box(
            g,
            "Wall",
            0xF1EEDD,
            0.443 + j * 0.447,
            0.26,
            1.006 + j * 0.04,
            0.321,
            0.246,
            0.121 + j * 0.08,
            0.004,
        )
    for j in range(3):
        x = 0.443 + j * 0.447
        for e in (-1, 1):
            box(
                g,
                "Object",
                0x8EAFBC if j == 1 else 0x6881A7,
                x + e * 0.121,
                0.26,
                1.006 + j * 0.04,
                0.024,
                0.256,
                0.127 + j * 0.08,
            )
        for i in range(3 + j * 2):
            box(g, "Object", 0xB8B6AE, x, 0.135, 0.964 + i * 0.03, 0.291, 0.006, 0.002)
    plaque(O, "photo", 0.321, 6.552, 2.609, 0.449, 0.588, "Print", alu, 0.047)
    for p in (O, corner):
        u = front if p is O else span
        for x in (0.076, u - 0.076):
            box(p, "Iron", alu, x, 0.084, 1.769, 0.108, 0.161, 3.277, 0.005)
    window(corner, 0.075, span - 0.075, 2, 0.097, 0.194, 3.367, 0x9E998D, 0, 2.751)
    for f, x in [(corner, 1.202), (corner, span - 1.206), (side, length - 1.481)]:
        plaque(f, "brand", x, 0.151, 3.081, 2.097, 0.506, "Lit", steel, 0.03, 0.005)
    for j in range(2):
        x = span * (0.25 + 0.5 * j)
        plaque(corner, "fri" + str(j), x, 0.139, 2.489, 2.041, 0.368, "Print", 0xE2E1D8, 0.023, 0.006)
        box(corner, "Iron", alu, x, 0.642, 2.801, span / 2 - 0.048, 0.155, 0.101, 0.008)
        box(corner, "Shut_Iron", 0xE6E4D9, x, 0.617, 1.723, span / 2 - 0.053, 0.029, 2.096)
        box(corner, "Shut_Iron", alu, x, 0.617, 0.685, span / 2 - 0.053, 0.036, 0.032)
        source(corner, x, 1.016, 3.269, (x, 0.46, 1.339), 29, 1.417, (1, 0.982, 0.909), length=0.192)
    for j, c in enumerate(("open", "sale", "map", "photo")):
        x = 0.689 + j * 1.112
        plaque(corner, c, x, 0.337, 0.836, 0.671, 0.926, "Print", 0xEFE4CC, 0.041, 0.015)
        for i in (-1, 1):
            s = x + i * 0.28
            rod(corner, "Iron", alu, (s, 0.411, 0.083), (s, 0.391, 1.356), 0.022)
            box(corner, "Iron", alu, s, 0.387, 0.116, 0.046, 0.341, 0.057, 0.004)
            box(corner, "Iron", graphite, s, 0.205, 0.092, 0.055, 0.09, 0.058)
            box(corner, "Iron", alu, s, 0.339, 1.319, 0.051, 0.062, 0.093, 0.006)
        box(corner, "Iron", alu, x, 0.334, 0.371, 0.757, 0.103, 0.036)
    for j, t in enumerate(("sale", "open")):
        plaque(O, t, 6.28 + j * 1.791, 0.143, 1.64, 0.497, 0.705, "Print", alu, 0.017, 0.009)
        plaque(side, t, length - 1.100 - j * 0.757, 0.148, 1.488, 0.537, 0.817, "Print", alu, 0.031, 0.007)
    section("04  Self service · copier feeders and check-in workstations")
    # Cabinets have two paper drawers and a dark finisher above. The pulpit
    # and control panel face the actual work aisle, away from the glass.
    for j in range(2):
        # Allow for the service wall that returns diagonally immediately
        # behind the first pane. Keep the loading side off the door mat.
        f = corner.at(1.823 + j * 1.072, 1.115, pi)
        for i in (-1, 1):
            for a in (-1, 1):
                box(f, "Iron", steel, i * 0.268, a * 0.228, 0.111, 0.064, 0.067, 0.116, 0.004)
        box(f, "Wall", 0xD3D4CE, 0, 0, 0.528, 0.737, 0.638, 0.734, 0.018)
        box(f, "Iron", 0x2C2B2A, 0.179, -0.019, 0.728, 0.402, 0.667, 0.591, 0.01)
        for k in range(3):
            framed(f, 0.061, -0.353, 0.265 + 0.137 * k, 0.576, 0.123, 0x3A383A, graphite, 0.009)
            box(f, "Wall", 0xCFCFCC, 0.056, -0.34, 0.265 + 0.137 * k, 0.596, 0.058, 0.117, 0.003)
            for e in (-1, 1):
                box(f, "Iron", alu, 0.061 + 0.096 * e, -0.384, 0.281 + 0.137 * k, 0.022, 0.038, 0.021)
            box(f, "Iron", 0x969BA0, 0.061, -0.404, 0.281 + 0.137 * k, 0.231, 0.021, 0.024)
            box(f, "Object", 0x697679, 0.296, -0.372, 0.256 + 0.137 * k, 0.066, 0.009, 0.041)
            for e in (-1, 1):
                box(f, "Object", day, 0.296, -0.378, 0.256 + 0.137 * k + 0.007 * e, 0.047, 0.004, 0.007)
        for k in (-1, 1):
            box(f, "Iron", steel, 0.334 * k, 0.003, 0.956, 0.072, 0.629, 0.229, 0.011)
        for z in (0.837, 1.102):
            box(f, "Iron", 0xE5E5DC, 0.009, 0.008, z, 0.813, 0.674, 0.094, 0.011)
        box(f, "Wall", 0x26282A, 0.081, -0.008, 1.185, 0.672, 0.587, 0.104, 0.022)
        box(f, "Iron", 0xDEDDD7, -0.139, 0.016, 1.248, 0.382, 0.615, 0.202, 0.021)
        # Side guides with actual space for a short stack of originals.
        box(f, "Iron", graphite, 0.236, 0.012, 1.254, 0.337, 0.444, 0.036, 0.008)
        for e in (-1, 1):
            box(f, "Iron", alu, 0.246, 0.012 + e * 0.181, 1.28, 0.313, 0.027, 0.072, 0.003)
        if j == 0:
            for k in range(4):
                box(
                    f.at(0.232, 0.017, 0.009 * sin(k)),
                    "Object",
                    0xFAF6EC,
                    0,
                    0,
                    1.274 + k * 0.004,
                    0.302,
                    0.226,
                    0.004,
                )
        # Rear ventilation grille, thin locking cover, and hinge tabs.
        box(f, "Wall", 0xAAAFA6, 0, 0.321, 0.576, 0.633, 0.021, 0.611, 0.007)
        for k in range(9):
            box(f, "Iron", 0x626968, -0.117, 0.333, 0.641 + 0.015 * k, 0.23, 0.007, 0.007)
        for e in (-1, 1):
            box(f, "Iron", alu, 0.29 * e, 0.318, 1.132, 0.056, 0.067, 0.107, 0.006)
        box(f, "Iron", graphite, -0.161, -0.338, 1.052, 0.123, 0.161, 0.121, 0.008)
        box(f, "Iron", 0x252426, -0.168, -0.394, 1.065, 0.342, 0.167, 0.095, 0.019, -0.29)
        box(f, "Lacquer", 0x7EA6AA, -0.205, -0.38, 1.113, 0.217, 0.113, 0.008, 0.002, -0.29)
        for k in range(3):
            box(
                f,
                "Object",
                0x4AA186 if not k else alu,
                -0.042,
                -0.423 + k * 0.036,
                1.123 - 0.0105 * k,
                0.036,
                0.026,
                0.011,
                0.003,
                -0.29,
            )
        for i in range(4):
            box(f, "Iron", steel, -0.373, (i - 1.5) * 0.056, 0.716, 0.019, 0.021, 0.141)
    for x in (1.286, 2.673, 4.064):
        f = O.at(x, 6.397)
        box(f, "Oak", 0xB18E73, 0, -0.047, 0.826, 1.337, 0.593, 0.068, 0.009)
        for v in (-0.602, 0.602):
            box(f, "Iron", steel, v, -0.052, 0.439, 0.035, 0.499, 0.732)
            box(f, "Iron", graphite, v, -0.052, 0.064, 0.062, 0.493, 0.023, 0.005)
        box(f, "Iron", graphite, 0, 0.049, 1.067, 0.083, 0.081, 0.407)
        box(f, "Iron", steel, 0, 0.028, 1.297, 0.657, 0.077, 0.392, 0.012)
        plaque(f, "display", 0, -0.018, 1.296, 0.602, 0.337, "Lit", graphite, 0.011, 0.003)
        box(f, "Iron", 0x4C4E51, -0.032, -0.219, 0.878, 0.471, 0.158, 0.034, 0.008)
        for row in range(4):
            for j in range(13):
                box(
                    f,
                    "Iron",
                    0x41454A if row > 0 else 0x67696D,
                    -0.228 + 0.033 * j,
                    -0.274 + row * 0.035,
                    0.898,
                    0.026,
                    0.027,
                    0.009,
                    0.002,
                )
        box(f, "Object", 0x575454, 0.343, -0.196, 0.863, 0.199, 0.263, 0.006, 0.002)
        box(f, "Object", 0xEDEFE8, 0.313, -0.187, 0.884, 0.064, 0.104, 0.041, 0.012)
        box(f, "Iron", graphite, 0.313, -0.151, 0.904, 0.009, 0.027, 0.009)
        path(
            f,
            "Iron",
            graphite,
            [
                (0.312, -0.147, 0.891),
                (0.316, -0.11, 0.867),
                (0.261, 0.081, 0.866),
                (0, 0.137, 0.863),
                (0, 0.075, 0.932),
            ],
            0.006,
        )
        box(f, "Iron", graphite, -0.461, -0.014, 0.426, 0.176, 0.404, 0.423, 0.008)
        box(f, "Iron", 0x41454A, -0.461, -0.014, 0.219, 0.197, 0.447, 0.029)
        for v in (-1, 1):
            box(f, "Iron", steel, -0.461, -0.164 * v, 0.212, 0.271, 0.044, 0.026)
        # Red upholstered chairs and black curved backrests.
        seat = f.at(-0.027, -0.851, 0.095 * x)
        rod(seat, "Iron", steel, (0, 0, 0.146), (0, 0, 0.494), 0.036)
        for i in range(4):
            g = seat.at(0, 0, pi * 0.5 * i)
            box(g, "Iron", steel, 0, 0.12, 0.17, 0.048, 0.271, 0.052)
            box(g, "Iron", graphite, 0, 0.23, 0.104, 0.066, 0.081, 0.102, 0.01)
        box(seat, "Cotton", 0xB4392D, 0, 0, 0.504, 0.464, 0.437, 0.099, 0.039)
        box(seat, "Iron", graphite, 0, -0.202, 0.743, 0.447, 0.086, 0.422, 0.035)
        plaque(f, "poster", 0, 0.344, 1.99, 0.947, 0.364, "Print", steel, 0.018)
    # Suspended marker above the machine near the counter.
    plaque(O, "desk", 2.247, 5.19, 2.714, 1.477, 0.269, "Lit", alu, 0.071)
    for x in (1.671, 2.807):
        rod(O, "Iron", steel, (x, 5.216, 2.729), (x, 5.216, 3.362), 0.009)
    for y in (2.096, 3.784, 5.683):
        for x in (1.341, 3.742):
            box(O, "Glow", day, x, y, 3.302, 0.374, 1.312, 0.043)
            source(O, x, y, 3.261, (x, y, 1.064), 37, 1.102, (1, 0.987, 0.968))

    section("05  Glazed office entrance and return stair")
    room(O, 10.822, W, 5.603, 3.388, 0.044, 0.507, 0xCCC0AD, 0xC8B8A3, well=(3.498, 4.447))
    entry(O, 11.069, W - 0.194, 0.573, 3.326, steel, False)
    for x in (10.966, W - 0.124):
        box(O, "Iron", alu, x, 0.361, 1.691, 0.191, 0.927, 3.443, 0.004)
    stair(O, 11.028, 12.519, 2.394, 5.39, 11, 2.111)
    staff(O, 12.747, W - 0.16, 5.358, 0x86776E)
    letters(O, "藤久ビル西2号館", 12.357, -0.182, 3.572, 2.562, 0.282, 0x88765A, 0.041, "Iron")
    for y in (0.291, 1.989, 4.136):
        light(O, 12.421, y, 3.381 if y < 3.49 else 4.44, 41)
    # Recessed loading gate and independent narrow staff door.
    wall(side, 0, 6.703, 0xB1AA9F, -0.186, 3.435)
    staff(side, 0.233, 1.354, -0.079, 0xCCC7B4, 2.458)
    shutter(side, 1.525, 6.526, -0.073, 2.884, 0x868986)
    sign(side, "warning", 4.014, -0.104, 1.213, 3.726, 0.645)
    drainage(side, 0.124, -0.152, 3.37)
    wall(side, 1.41, 6.629, steel, 3, 3.374, -0.353, 0.442, "Iron")
    for x in (2.251, 4.739):
        light(side, x, -0.126, 2.994, 12)
    return {
        "front": ((5.774, -11.161, 1.867), (6.116, 0.17, 2.564), 42),
        "copy": ((1.448, 3.556, 1.566), (-0.43, 2.757, 1.068), 47),
        "pc": ((2.162, 4.146, 1.482), (2.712, 6.385, 1.117), 44),
        "detail": ((-5.297, -3.381, 1.676), (-0.516, 1.58, 2.241), 43),
    }


def bank():
    section("01  Side lane · mechanical and night doors")
    f, length = frame(1)
    for frame_, w, n in [(O, W, 7), (f, length, 6)]:
        storeys(frame_, w, 4.193, 7, n, 0xB1AE9F, 0x535353, "dark", 0.308, 0.308)
    wall(O, 0, 16.132, 0xB8B4A6, -0.2, 4.199, 0.018, 0.178)
    seal(O, 0.023, 16.117, 0.324, 4.196, 0.018, 0x827B6F, 0.707, 0.328)
    plinth(O, 0, 16.117, 0x746F69, -0.033, 0.334)
    for x in (0.361, 4.891, 12.618):
        drainage(O, x, -0.073, 4.252)
    for x in (1.86, 3.277):
        vent(O, x, -0.013, 1.599, 1.298, 1.966, 24)
    for x in (7.022, 10.673):
        vent(O, x, -0.009, 3.479, 2.927, 0.612, 9)
    shutter(O, 5.383, 9.66, -0.061, 2.635, 0x858883)
    staff(O, 10.001, 11.918, -0.047, 0x756D65, 2.603, "private", True)
    meter(O, 12.116, -0.026, 1.693, 1)
    staff(O, 13.703, 14.912, -0.044, 0x605D54, 2.496, tag="service")
    box(O, "Iron", steel, 14.292, -0.283, 2.781, 2.493, 0.757, 0.103, 0.006)
    plaque(O, "service2", 14.302, -0.085, 3.112, 1.507, 0.295, "Print", steel, 0.126)
    plaque(O, "pad", 15.14, -0.084, 1.287, 0.099, 0.149, "Print", alu, 0.111)
    light(O, 14.286, -0.154, 2.724, 23)
    section("02  Mitered stone corner · privacy stripes")

    def skin(g, w):
        wall(g, 0, w, 0xC5BCAE, 3.124, 4.235, -0.126, 0.361)
        wall(g, 0, w, 0x756D6B, 2.768, 3.149, -0.043, 0.139, "Iron")
        wall(g, 0, w, 0x746F65, -0.196, 0.432, -0.028, 0.289)
        wall(g, 0, w, 0x494746, 0.426, 2.815, 0.333, 0.108)
        window(g, 0.094, w - 0.105, round(w / 1.588), 0.097, 0.45, 2.771, 0x847D70, 2.095)
        seal(g, 0.014, w - 0.018, 3.17, 4.211, -0.126, 0x8E857B, 1.237, 0.376)
        for i in range(3):
            pane(g, "Wall", 0xE2DED6, w / 2, 0.081, 0.86 + i * 0.178, w - 0.177, 0.09)

    skin(O.at(16.117), W - 16.117)
    start = (length - 5.47) * 0.5
    skin(f, start)
    skin(f.at(start + 5.47), start)
    for x in (16.133, W - 0.138):
        box(O, "Wall", 0x9B9589, x, -0.018, 1.872, 0.286, 0.332, 4.135)
    section("03  Main street · stainless portal and private reception")
    g = f.at(start)
    room(g, 0, 5.493, 6.308, 3.157, 0.049, 0.509, 0xBBA78B, 0xC1AD9B, 0xD2BFAA)
    for x in (0.22, 5.259):
        box(g, "Iron", 0x625D51, x, 0.279, 1.648, 0.441, 0.691, 3.416, 0.006)
    wall(g, 0, 5.472, 0x777576, 3.147, 4.221, -0.109, 0.56, "Iron")
    plaque(g, "sbi", 2.738, -0.175, 3.683, 4.78, 0.909, "Lit", steel, 0.076, 0.028)
    entry(g, 1.586, 3.934, 0.621, 2.791, 0xA5A095, True)
    window(g, 0.478, 1.558, 1, 0.513, 0.111, 2.834, 0xB7A388, 1.014)
    window(g, 3.982, 5.023, 1, 0.513, 0.147, 2.833, 0xB7A388, 1.439)
    for x, k in [(1.073, "info"), (4.485, "atm")]:
        plaque(g, k, x, 0.421, 1.45, 0.898, 1.307, "Lit", alu, 0.091, 0.019)
        light(g, x, 0.229, 3.149, 27, day)
    plaque(g, "guide", 2.74, 0.538, 2.605, 2.057, 0.258, "Print", alu, 0.081, 0.008)
    for h in (1.074, 1.433):
        sign(g, "sash", 2.743, 0.585, h, 2.294, 0.201)
    wall(g, 0.417, 5.095, 0x8C877E, 2.812, 3.194, 0.415, 0.483, "Iron")
    box(g, "Twill", 0x533B31, 2.783, 1.189, 0.059, 2.308, 1.034, 0.02)
    # Seating and the lower half of the counter are only seen through the door.
    box(g, "Oak", 0x895737, 1.282, 3.376, 0.593, 2.021, 0.797, 1.081, 0.025)
    box(g, "Lacquer", 0xEFE5D3, 1.282, 3.372, 1.161, 2.148, 0.881, 0.069, 0.017)
    plaque(g, "banker", 1.71, 3.084, 1.265, 0.303, 0.13, "Lit", steel, 0.097, 0.009)
    for j in range(3):
        x = 4.522
        y = 2.51 + j * 1.082
        box(g, "Lacquer", 0x58676C, x, y, 0.363, 0.777, 0.811, 0.536, 0.074)
        box(g, "Lacquer", 0x58676C, x + 0.323, y, 0.708, 0.19, 0.789, 0.74, 0.058)
        box(g, "Wall", 0xC8BB9F, x - 0.109, y, 0.621, 0.56, 0.733, 0.102, 0.021)
    for i in range(3):
        box(g, "Glow", day, 2.716, 2.213 + i * 1.563, 3.126, 2.119, 0.223, 0.032)
        source(
            g, 2.614, 2.216 + i * 1.569, 3.051, (2.614, 2.2 + i * 1.569, 0.634), 87, 2.12, (1, 0.851, 0.668)
        )
    for x in (0.85, 2.341, 3.83):
        framed(g, x, 6.13, 1.446, 1.379, 2.647, 0x876F63, gilt)
    return {
        "front": (f(8.139, -11.51, 1.78), f(8.646, 0, 2.64), 46),
        "detail": ((12.631, -8.622, 1.633), (12.121, 0, 2.212), 51),
    }


if key == "print":
    views = printing()
elif key == "bank":
    views = bank()
