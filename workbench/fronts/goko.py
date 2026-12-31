"""West exit, Goko Building. A low roof shared by two different streets.

O points along the avenue, K towards the north end of Komachi Street.
The tapered corner showroom and the adjacent stair use separate frames.
Survey coordinates fix the outside walls, not the inferred shop furniture.
"""

from math import cos, pi, sin

from annex import demo
from architecture import (
    H,
    W,
    alu,
    blade,
    day,
    directory,
    entry,
    frame,
    framed,
    graphite,
    lift,
    light,
    plaque,
    plinth,
    room,
    seal,
    shutter,
    steel,
    wall,
    window,
)
from bank_fittings import screen, workseat
from model import (
    O,
    add,
    artuv,
    bar,
    box,
    faces6,
    grid,
    instance,
    letters,
    pane,
    path,
    rng,
    rod,
    section,
    shade,
    sign,
    site,
    turn,
)
from service_tools import pinpad, receipt

K, side_length = frame(1)
bay = side_length / 3
phone_depth = 3.763
assert abs(bay - 7.571) < 0.005 and abs(W - 17.923) < 0.005
warm_white, ivory, metal = 0xF7F4EC, 0xE4DBCD, 0xB5B3AF
sky, magenta, orange, red = 0x0086C8, 0xBD1452, 0xEA5813, 0xD70C22
stone, basalt, mud = 0x866761, 0x48474E, 0x75605B
char, wood, glass = 0x26252C, 0xC79C69, 0xB1CDD3
floor = 0.047
ceiling = 2.735
fascia = 3.92


def runner(x, y, width, depth, c):
    # A ribbed rubber-backed mat; the drained lip remains below the track.
    box(O, "Cotton", c, x, y, 0.054, width, depth, 0.014, 0.005)
    for i in range(1, int(depth / 0.032)):
        box(O, "Object", 0x373539, x, y - depth / 2 + i * 0.032, 0.061, width - 0.057, 0.004, 0.002)


def led(f, x, y, length):
    box(f, "Iron", metal, x, y, ceiling - 0.012, length, 0.163, 0.029)
    for i in (-1, 1):
        box(f, "Glow", 0xFFFBED, x, y + i * 0.035, ceiling - 0.034, length - 0.03, 0.051, 0.018)


def consultation(x, y, colour, num):
    """Counter with two open knee spaces. Customer faces into the showroom."""
    f = O.at(x, y, 0, floor)
    for s in (-1, 1):
        box(f, "Wall", ivory, s * 0.691, 0, 0.348, 0.052, 0.769, 0.696, 0.005)
        box(f, "Iron", steel, s * 0.691, 0, 0.024, 0.066, 0.774, 0.048)
        box(f, "Iron", alu, 0, s * 0.339, 0.654, 1.362, 0.038, 0.071)
    box(f, "Oak", wood, 0, 0, 0.72, 1.49, 0.838, 0.049, 0.015)
    box(f, "Wall", colour, 0, -0.415, 0.716, 1.474, 0.012, 0.019)
    box(f, "Wall", ivory, 0.054, 0, 0.486, 1.212, 0.048, 0.328)
    for u, d, a in [(0.082, 0.698, -0.061), (-0.087, -0.702, pi + 0.09)]:
        instance("Swivel chair", f.at(u, d, a), lambda: workseat(O, 0, 0, 0, 0))
    # One terminal faces the staff member, the plan sheet faces the customer.
    g = f.at(0, 0, 0, 0.745)
    screen(g.at(0.296, 0.064, pi - 0.09))
    box(g, "Wall", warm_white, -0.111, -0.224, 0.004, 0.315, 0.212, 0.008)
    sign(g, "desk", -0.111, -0.224, 0.009, 0.313, 0.205, "Print", pi / 2)
    rod(g, "Object", char, (-0.32, -0.269, 0.006), (-0.372, -0.136, 0.006), 0.006)
    receipt(g, -0.505, 0.158, 0, pi)
    pinpad(g, 0.497, -0.214, 0, -0.11)
    box(g, "Iron", steel, -0.59, -0.289, 0.004, 0.166, 0.089, 0.008)
    box(g, "Wall", colour, -0.59, -0.26, 0.107, 0.159, 0.016, 0.208, 0.006)
    sign(g, num, -0.59, -0.27, 0.108, 0.141, 0.187)
    box(g, "Wall", warm_white, 0.693, 0, 0.181, 0.033, 0.689, 0.362, 0.009)


def samples(f, n, colour, base):
    """Mounted phones, individual alarm cable, price and room for hands."""
    w = n * 0.287 + 0.116
    box(f, "Wall", graphite, 0, 0, 0.078, w - 0.151, 0.458, 0.156)
    box(f, "Wall", ivory, 0, 0, 0.51, w - 0.062, 0.543, 0.821, 0.019)
    for i in (-1, 1):
        box(f, "Wall", warm_white, i * (w * 0.25 - 0.017), -0.28, 0.515, w * 0.5 - 0.04, 0.024, 0.787, 0.004)
        box(f, "Iron", metal, i * 0.069, -0.309, 0.775, 0.074, 0.026, 0.019, 0.003)
    box(f, "Wall", colour, 0, -0.296, 0.822, w - 0.081, 0.019, 0.032)
    box(f, "Oak", wood, 0, 0, 0.931, w, 0.642, 0.049, 0.016)
    box(f, "Wall", warm_white, 0, 0, 0.961, w - 0.017, 0.621, 0.011, 0.004)
    for i in range(n):
        x = (i - (n - 1) / 2) * 0.287
        demo(
            f.at(x - 0.041, 0.025 + 0.021 * (i % 2), 0.042 * (i % 3 - 1), 0.967),
            base + i,
            i == 1,
            linked=True,
        )
    # Back rail, lock and identification tab.
    box(f, "Iron", steel, 0, 0.258, 1.008, w - 0.06, 0.027, 0.087)
    plaque(f, "sample", 0, 0.234, 1.01, 0.12, 0.053, "Print", metal, 0.011, 0.003)
    shade(f, 0, 0, 0, w - 0.094, 0.546)


def arrivals(f, colour, key):
    # A self-service touchscreen and upright literature rack share a plinth.
    box(f, "Iron", graphite, 0, 0, 0.017, 0.451, 0.374, 0.034, 0.008)
    box(f, "Wall", colour, -0.047, 0.058, 0.553, 0.215, 0.189, 1.057, 0.017)
    box(f, "Iron", alu, 0, 0.026, 1.074, 0.442, 0.327, 0.041, 0.007)
    box(f, "Object", char, -0.089, 0.007, 1.225, 0.219, 0.028, 0.297, 0.007, -0.49)
    sign(f, "call", -0.089, -0.008, 1.233, 0.202, 0.264, "Lit", -0.49)
    for j in range(2):
        y = -0.048 + j * 0.079
        box(f, "Iron", metal, 0.128, y, 1.114 + j * 0.032, 0.147, 0.065, 0.042 + j * 0.064)
        box(f, "Wall", ivory, 0.128, y, 1.227 + j * 0.064, 0.141, 0.036, 0.19)
        sign(f, key, 0.128, y - 0.02, 1.229 + j * 0.064, 0.137, 0.188)
        box(f, "Iron", steel, 0.128, y - 0.027, 1.157 + j * 0.064, 0.146, 0.011, 0.051)
    shade(f, 0, 0, 0, 0.47, 0.412)


def cases(f, n, base):
    w = 0.135 * n + 0.11
    box(f, "Wall", 0xE2DACC, 0, 0.163, 1.252, w, 0.073, 1.693)
    box(f, "Oak", wood, 0, 0.04, 0.285, w, 0.338, 0.57, 0.01)
    plaque(f, "accessory", 0, -0.029, 2.124, w - 0.04, 0.161, "Lit", char, 0.19)
    box(f, "Glow", warm_white, 0, 0.025, 2.017, w - 0.072, 0.058, 0.026)
    for row in range(5):
        top = 1.91 - row * 0.264
        box(f, "Iron", metal, 0, 0.123, top, w - 0.033, 0.016, 0.029)
        for i in range(n):
            x = (i - (n - 1) / 2) * 0.135
            instance(
                "Display pegs",
                f.at(x, 0, 0, top),
                lambda: rod(O, "Iron", alu, (0, 0.12, 0), (0, -0.028, 0), 0.0057, 6),
            )
            if (row, i) in [(1, 2), (3, 0), (4, 4)]:
                continue
            for j in range(1 + (i + base + row * 2) % 3):
                y = 0.092 - j * 0.042
                instance(
                    "Accessory carton",
                    f.at(x, y, 0, top - 0.086),
                    lambda: box(O, "Wall", warm_white, 0, 0, 0, 0.107, 0.036, 0.195),
                )
                sign(f, "case" + str((i // 2 + row + base) % 3), x, y - 0.019, top - 0.086, 0.107, 0.194)
            box(f, "Iron", steel, x, -0.035, top, 0.038, 0.013, 0.019)


def sandwich_board(f, key):
    # A folded frame, rubber shoes, hinge and leg ties in the recessed entrance.
    width = 0.592
    for s in (-1, 1):
        j = s * (width * 0.5 - 0.012)
        for k in (-1, 1):
            bar(f, "Iron", graphite, (j, 0.018 * k, 1.115), (j, 0.214 * k, 0.029), 0.032)
            box(f, "Object", char, j, k * 0.213, 0.023, 0.053, 0.06, 0.046, 0.004)
        box(f, "Iron", steel, j, 0, 0.268, 0.023, 0.362, 0.022)
    rod(f, "Iron", metal, (-0.306, 0, 1.118), (0.306, 0, 1.118), 0.015)
    pitch = -0.1786
    box(f, "Wall", graphite, 0, -0.083, 0.749, width, 0.042, 0.785, 0.006, pitch)
    sign(f, key, 0, -0.106, 0.753, 0.543, 0.738, "Print", pitch)
    shade(f, 0, 0, 0, 0.589, 0.502)


def uq():
    section("01  UQ and au · recessed shopfront and blue awning")
    room(O, 0.04, 5.88, 5.28, ceiling, floor, 0.596, 0xCBBEAB, warm_white, 0xFFFAEB)
    for a, b in ((0, 0.81), (5.654, 5.88)):
        wall(O, a, b, ivory, -0.2, ceiling, -0.01, 0.746)
        plinth(O, a, b)
    plaque(O, "flag", 0.419, -0.045, 1.312, 0.557, 2.182, "Print", ivory, 0.036)
    # The moving panels run in front of the fixed windows. Keep
    # their swept path clear of the A-board feet and window frames.
    window(O, 0.80, 2.371, 1, 0.772, 0.116, ceiling, metal, glass=glass)
    entry(O, 2.407, 4.031, 0.61, ceiling, metal, film=True)
    window(O, 4.065, 5.658, 1, 0.772, 0.116, ceiling, metal, glass=glass)
    sign(O, "time", 3.22, 0.607, 2.534, 1.08, 0.188)
    # The cloth hood emerges below the sign box. All of the A-board sits
    # behind the surveyed building line, clear of the tactile strip.
    wall(O, 0, 5.88, ivory, ceiling, fascia, 0.012, 0.247)
    box(O, "Iron", alu, 2.971, -0.069, 3.342, 5.851, 0.239, 1.117, 0.008)
    wall(O, 0.087, 4.16, 0xF4F5EF, 2.825, 3.861, -0.208, 0.072, "Wall", 0.021)
    letters(O, "UQ", 0.972, -0.228, 3.351, 1.214, 0.591, sky, 0.045, "Glow")
    letters(O, "mobile", 2.753, -0.228, 3.318, 2.176, 0.439, magenta, 0.045, "Glow")
    plaque(O, "au", 4.996, -0.217, 3.34, 1.648, 1.017, "Lit", orange, 0.085, 0.011)
    box(O, "Cotton", 0x1C2D46, 3.189, -0.234, 2.685, 5.139, 0.524, 0.043, 0.014, 0.265)
    box(O, "Cotton", 0x16273C, 3.189, -0.479, 2.53, 5.139, 0.035, 0.19, 0.005)
    for x in (0.743, 3.173, 5.628):
        bar(O, "Iron", graphite, (x, -0.486, 2.598), (x, 0.13, 2.729), 0.04)
    for x in (1.65, 4.86):
        led(O, x, 0.274, 1.25)
    runner(3.216, 0.228, 1.645, 0.405, 0x585150)
    sandwich_board(O.at(4.938, 0.264, -0.042, floor), "promo2")
    for i in range(2):
        plaque(
            O, "promo" + str(i), 1.215 + i * 0.684, 0.781, 1.697, 0.635, 0.899, "Print", metal, 0.015, 0.007
        )
    plaque(O, "promo0", 5.196, 0.783, 1.814, 0.69, 0.942, "Print", ivory, 0.019, 0.009)

    section("02  UQ · phone benches, appointments and two consultation desks")
    for y in (1.535, 3.853):
        for x in (1.481, 4.284):
            led(O, x, y, 1.802)
            light(O, x, y + 0.388, ceiling, 44, day)
    # A customer stands on the aisle side, away from the glazing.
    # Turn the booking screens towards each entrance, not the mullions.
    samples(O.at(1.25, 1.262, pi + 0.063, floor), 4, sky, 0)
    samples(O.at(5.117, 2.222, -pi / 2, floor), 3, magenta, 1)
    arrivals(O.at(4.488, 1.128, -pi / 2 + 0.102, floor), sky, "promo1")
    cases(O.at(0.342, 2.854, pi / 2, floor), 7, 0)
    for i, x in enumerate((1.708, 3.403)):
        consultation(x, 3.889, (sky, magenta)[i], ("number", "number2")[i])
    # A service door at the back of the 1.55 m aisle.
    framed(O, 5.104, 5.121, 1.151, 1.03, 2.209, 0xD6CDBE, metal)
    sign(O, "private", 5.11, 5.11, 1.569, 0.362, 0.114)
    box(O, "Iron", steel, 4.767, 5.067, 1.037, 0.154, 0.083, 0.035, 0.006)
    plaque(O, "uq", 2.611, 5.104, 1.765, 1.484, 0.438, "Lit", ivory, 0.118)
    plaque(O.at(5.736, 3.905, -pi / 2), "promo2", 0, -0.024, 1.46, 0.714, 1.033)


def ymobile():
    section("03  Y mobile · return along Komachi Street and chamfered showroom")
    # This taper is determined by the two surveyed rays from the acute corner.
    # The shuttered doorway on the other street starts beyond this room.
    rake = K.c / K.s
    room(O, 10.59, W - 0.028, phone_depth, ceiling, floor, 0.502, 0xD2D1CC, 0xF0EFEC, 0xF5F3EA, rake=rake)
    for a, b, c in ((10.59, 11.938, 0xD4D3D1), (11.938, 13.058, red), (16.204, W, 0xC0BEBD)):
        wall(O, a, b, c, -0.202, ceiling, -0.019, 0.137)
        plinth(O, a, b, 0x888684)
    for a, b in ((10.611, 11.938), (16.204, W)):
        seal(O, a, b, 0.193, ceiling, -0.021, 0x999595, 0.887, 1.26)
    # The offset pillar takes the sign. The door track runs inside it.
    wall(O, 12.932, 13.054, red, floor, ceiling, 0.088, 0.684)
    wall(O, 16.21, 16.34, 0xBBBAB5, floor, ceiling, 0.093, 0.678)
    window(O, 13.048, 13.874, 1, 0.771, 0.184, ceiling, metal, glass=glass)
    entry(O, 13.904, 15.398, 0.609, ceiling, metal, film=True)
    window(O, 15.437, 16.21, 1, 0.771, 0.182, ceiling, metal, glass=glass)
    runner(14.65, 0.226, 1.45, 0.403, 0x625A57)
    for x, h, key in ((11.319, 1.531, "promo5"), (12.506, 1.483, "promo3"), (16.812, 1.541, "promo4")):
        plaque(O, key, x, -0.084, h, 0.774, 1.156, "Print", warm_white, 0.077)
    plaque(O, "ym", 12.493, -0.053, 2.409, 0.927, 0.249, "Lit", red, 0.047)
    plaque(O, "promo4", 13.441, 0.778, 1.477, 0.654, 0.931, "Print", metal, 0.021, 0.009)
    plaque(O, "promo3", 15.821, 0.778, 1.569, 0.599, 0.823, "Print", metal, 0.021, 0.009)
    sign(O, "time", 14.651, 0.604, 2.524, 0.944, 0.167)
    sandwich_board(O.at(15.825, 0.271, 0.057, floor), "promo5")
    box(O, "Iron", metal, 14.652, 0.339, ceiling - 0.006, 1.146, 0.157, 0.047, 0.007)
    box(O, "Glow", warm_white, 14.652, 0.339, ceiling - 0.033, 1.078, 0.079, 0.016)
    wall(O, 10.59, W, ivory, ceiling, fascia, 0, 0.186)
    wall(O, 10.603, 11.958, 0xD9D8D4, ceiling, fascia, -0.128, 0.164, "Iron")
    # The fascia is mitred, not two projecting slabs through one another.
    # Intersection of the two offsets at the surveyed acute corner.
    mitre = (-0.232 + 0.219 * K.c) / K.s
    end = K(mitre, -0.219)[:2]
    foot = K(0.051, 0.053)[:2]
    front = [(11.945, -0.232), end, foot, (11.945, 0.045)]
    flank = [end, K(4.789, -0.219)[:2], K(4.789, 0.053)[:2], foot]
    for outline in (front, flank):
        add("Lacquer", red, [O(x, y, z) for z in (ceiling, fascia) for x, y in outline], faces6)
    letters(O, "Y!", 13.716, -0.26, 3.335, 1.123, 0.607, warm_white, 0.062, "Glow")
    letters(O, "mobile", 15.768, -0.26, 3.289, 2.84, 0.481, warm_white, 0.062, "Glow")
    for x in (12.763, 14.498, 16.237):
        box(O, "Iron", 0xA10813, x, -0.234, 3.324, 0.009, 0.009, 1.15)
    # Return finish and metal jambs, with the print and corners continuous.
    letters(K, "Y!", 0.898, -0.247, 3.335, 0.942, 0.577, warm_white, 0.06, "Glow")
    letters(K, "mobile", 2.714, -0.247, 3.282, 2.568, 0.439, warm_white, 0.06, "Glow")
    wall(K, -0.016, 4.873, 0xCAC9C6, -0.19, ceiling, -0.022, 0.254)
    plinth(K, 0, 4.87, 0x797778)
    for i in range(3):
        x = 1.093 + i * 1.17
        wall(K, x - 0.591, x + 0.591, metal, 0.232, 2.547, -0.041, 0.064, "Iron")
        plaque(K, "promo" + str((4, 3, 5)[i]), x, -0.065, 1.402, 1.072, 1.581, "Print", metal, 0.025, 0.022)
        pane(K, "Glass", glass, x, -0.103, 1.393, 1.097, 1.664)
        for s in (-1, 1):
            box(K, "Iron", metal, x + s * 0.557, -0.092, 1.396, 0.044, 0.1, 1.719, 0.004)
            box(K, "Iron", metal, x, -0.093, 1.396 + s * 0.836, 1.116, 0.101, 0.047)
    seal(K, 4.04, 4.843, 0.17, 2.654, -0.024, 0x94928F, 0.84, 0.876)
    section("04  Y mobile · one desk, sign-in tablet and sloping right wall")
    for x in (11.922, 14.052):
        for y in (1.167, 2.676):
            led(O, x, y, 1.651)
            light(O, x, y + 0.26, ceiling, 38, day)
    samples(O.at(11.311, 1.264, pi / 2, floor), 4, red, 2)
    cases(O.at(10.897, 2.873, pi / 2, floor), 6, 1)
    arrivals(O.at(13.428, 1.163, pi / 2 - 0.076, floor), red, "promo4")
    consultation(13.17, 2.608, red, "number")
    plaque(O, "ym", 13.465, 3.578, 1.942, 1.912, 0.512, "Lit", red, 0.107)
    plaque(O, "promo3", 12.116, 3.611, 1.572, 0.571, 0.847, "Print", ivory, 0.076)
    framed(O, 14.831, 3.607, 1.147, 0.917, 2.203, 0xF4F1E8, alu)
    sign(O, "private", 14.83, 3.598, 1.594, 0.301, 0.095)
    box(O, "Iron", metal, 14.554, 3.553, 1.028, 0.165, 0.086, 0.035, 0.006)
    # Keep the entrance centreline clear. Shorter display beside the
    # angled wall, accessible from the main aisle on its left.
    samples(O.at(15.601, 1.494, -pi / 2, floor), 3, red, 1)


def shared_hall():
    # The street record and the older corridor photo agree on which side
    # has the stairs. Model the first turn; do not fill it with a box.
    cream = 0xDEDAD1
    wall(O, 8.07, 10.43, 0xBAAD91, -0.18, floor, 0, 5.278)
    wall(O, 8.07, 10.43, warm_white, 2.531, 2.68, 0, 5.278)
    wall(O, 8.07, 10.43, cream, floor, 2.535, 5.183, 0.095)
    wall(O, 10.334, 10.43, cream, floor, 2.535, 0, 5.19)
    wall(O, 10.316, 10.34, 0x554940, floor, 0.165, 0, 5.19)
    for a, b in [(0, 1.809), (3.273, 5.193)]:
        wall(O, 8.07, 8.166, cream, floor, 2.535, a, b - a)
        wall(O, 8.157, 8.181, 0x554940, floor, 0.165, a, b - a)
    for x in (8.344, 9.278, 10.146):
        box(O, "Wall", 0x816B58, x, 2.59, floor + 0.001, 0.079, 5.179, 0.003)
    for y in (1.064, 2.726, 4.491):
        box(O, "Iron", alu, 9.16, y, 2.526, 0.642, 0.515, 0.035)
        box(O, "Glow", warm_white, 9.16, y, 2.5, 0.593, 0.467, 0.019)
        light(O, 9.16, y, 2.524, 18, day)
    # Letters and keyholes sit on metal letterboxes just inside the door.
    # Recess the boxes, leaving room to swing either glass leaf inwards.
    f = O.at(8.026, 1.103, pi / 2)
    box(f, "Iron", graphite, 0, -0.081, 1.363, 0.799, 0.17, 0.632)
    for j in range(4):
        z = 1.138 + 0.152 * j
        for x in (-0.197, 0.197):
            box(f, "Iron", steel, x, -0.17, z, 0.382, 0.026, 0.143, 0.004)
            box(f, "Iron", char, x, -0.187, z + 0.032, 0.309, 0.012, 0.022)
            box(f, "Wall", ivory, x - 0.022, -0.188, z - 0.032, 0.133, 0.011, 0.035)
            rod(f, "Iron", graphite, (x + 0.126, -0.178, z - 0.032), (x + 0.126, -0.199, z - 0.032), 0.015)
    # The return starts behind the lift jamb. Only the first steps of
    # the second run are visible from the street.
    wall(O, 5.895, 5.983, cream, -0.14, 3.78, 1.686, 1.594)
    wall(O, 5.895, 8.153, cream, 3.568, 3.712, 1.688, 1.592)
    wall(O, 6.984, 8.084, cream, floor, 3.568, 3.273, 0.09)
    # Raise the ceiling over the second run all the way to the 2F
    # landing. No flat slab through the return, even out of sight.
    wall(O, 5.895, 5.983, cream, -0.14, 6.39, 3.28, 5.312)
    wall(O, 6.984, 7.064, cream, floor, 6.39, 3.349, 4.077)
    wall(O, 5.895, 7.064, cream, 3.567, 6.39, 3.241, 0.040)
    wall(O, 5.895, 7.064, cream, 6.29, 6.39, 3.28, 5.312)
    wall(O, 5.895, 7.06, cream, 3.91, 6.39, 8.509, 0.083)
    wall(O, 5.904, 8.076, cream, 2.533, 3.568, 1.712, 0.099)
    wall(O, 8.068, 8.165, cream, 2.526, 3.58, 1.8, 1.48)
    stair = O.at(8.166, 1.804, pi / 2)
    for i in range(5):
        start = i * 0.238
        high = floor + (i + 1) * 0.174
        wall(stair, -0.013, 1.49, 0x6D6355, -0.104, high, start, 0.24)
        box(stair, "Iron", steel, 0.722, start + 0.019, high + 0.001, 1.451, 0.038, 0.006)
        # Solid parapet on the near side steps up with the treads.
        wall(stair, -0.119, 0.007, cream, -0.146, high + 0.906, start, 0.239)
        wall(stair, -0.136, 0.016, 0x524239, high + 0.906, high + 0.94, start, 0.24, "Oak")
    wall(O, 5.96, 6.986, 0x796F62, -0.149, 0.917, 1.696, 1.591)
    wall(O, 5.895, 6.984, cream, floor, 3.561, 1.693, 0.119)
    riser = (3.914 - 0.917) / 17
    for i in range(17):
        level = 0.917 + riser * (i + 1)
        wall(O, 5.966, 7.005, 0x6D6355, level - 0.363, level, 3.28 + i * 0.244, 0.245)
    wall(O, 5.966, 7.064, 0x796F62, 3.641, 3.914, 7.428, 1.081)
    rod(O, "Oak", wood, (6.046, 3.247, 1.888), (6.046, 7.411, 4.897), 0.024, 10)
    for i in (0, 6, 12, 16):
        z = 1.918 + i * riser
        rod(O, "Iron", steel, (5.973, 3.29 + i * 0.244, z), (6.046, 3.29 + i * 0.244, z), 0.012)
    rod(stair, "Oak", wood, (1.368, 0.011, 1.038), (1.368, 1.25, 1.889), 0.024, 10)
    for d in (0.148, 1.162):
        z = 1.038 + (d - 0.011) * 0.687
        rod(stair, "Iron", steel, (1.365, d, z), (1.486, d, z), 0.012)
    # The gold lift opens from the left, before the utility door at the
    # end of the hall. Both the call plate and its indicator have backing.
    g = O.at(8.17, 4.304, pi / 2)
    lift(g, 0, 0, 0xA28066, 1.161)
    box(g, "Iron", graphite, 0, -0.011, 2.39, 0.182, 0.042, 0.098)
    framed(O, 9.375, 5.133, 1.166, 1.061, 2.235, 0x998973, steel)
    framed(O, 9.375, 5.099, 1.56, 0.467, 0.722, 0xC4C6B8, metal, 0.022, "Lacquer")
    box(O, "Iron", steel, 9.724, 5.085, 1.072, 0.16, 0.137, 0.034, 0.009)
    plaque(O, "floor", 9.27, 5.131, 2.391, 0.755, 0.175, "Print", steel, 0.058)
    directory(O.at(10.335, 2.211, -pi / 2), 0, -0.061, 1.327, 0.816, 1.261, "guide")
    runner(9.074, 0.971, 1.47, 0.698, 0x484038)


def foyer():
    section("05  Two independent portals · club shutter and five-storey directory")
    # The street record shows the basement shutter down. No inferred
    # underground passage, steps through the pavement, or public store interior.
    for a, b in ((5.88, 6.168), (7.757, 8.282), (9.845, 10.59)):
        wall(O, a, b, stone, -0.206, 2.716, -0.042, 0.284)
        seal(O, a, b, 0.157, 2.71, -0.044, 0x55423C, 0.865, 0.501)
        plinth(O, a, b, 0x674E46, -0.057)
    shutter(O, 6.144, 7.782, 0.167, 2.402, 0xB1B1B1)
    wall(O, 6.134, 7.787, 0x938885, -0.212, 0.047, 0.012, 0.212)
    wall(O, 5.88, 8.06, basalt, 2.397, fascia, -0.056, 0.309)
    wall(O, 5.91, 8.021, mud, 2.727, 3.808, -0.073, 0.079, "Iron")
    letters(O, "BLACK BOOM", 6.963, -0.098, 3.22, 1.79, 0.212, 0xE8DAC8, 0.057)
    plaque(O, "down", 6.973, -0.086, 2.541, 0.664, 0.216, "Print", steel, 0.044, 0.011)
    for i in range(3):
        pane(O, "Iron", 0x9E9186, 6.97, -0.076, 2.865 + i * 0.397, 2.061, 0.013)
    shared_hall()
    # A modest safety appliance in the alcove on the right.
    turn(O, "Iron", 0xB5251D, 10.147, 3.733, floor, [(0.073, 0), (0.087, 0.341), (0.047, 0.408)], 12)
    box(O, "Iron", char, 10.139, 3.73, 0.479, 0.168, 0.041, 0.054)
    path(
        O,
        "Object",
        graphite,
        [(10.128, 3.715, 0.482), (10.027, 3.726, 0.453), (10.034, 3.706, 0.165)],
        0.009,
    )
    plaque(O.at(10.306, 3.764, -pi / 2), "brace", 0, -0.015, 0.822, 0.233, 0.106)
    entry(O, 8.278, 9.85, 0.346, 2.423, metal, False)
    wall(O, 8.064, 10.59, stone, 2.407, fascia, -0.045, 0.471)
    wall(O, 8.207, 9.918, 0x302A28, 2.407, 2.771, -0.064, 0.072, "Iron")
    letters(O, "五光ビル", 9.069, -0.083, 2.578, 1.006, 0.212, 0xDDC79F, 0.043)
    seal(O, 8.077, 10.58, 2.784, 3.918, -0.046, 0x52453F, 1.36, 0.409)
    directory(O, 10.21, -0.105, 1.644, 0.578, 1.434, "guide")
    rod(O, "Iron", basalt, (10.32, -0.028, 0.629), (10.32, -0.128, 0.599), 0.052, 12)
    rod(O, "Iron", char, (10.32, -0.127, 0.6), (10.32, -0.134, 0.598), 0.039, 12)
    wall(O, 8.04, 8.087, basalt, 0.038, fascia, -0.047, 0.082, "Iron")


def side_entry():
    section("06  Komachi Street · cloth, lacquer, frosted ceiling and short stair")
    # A glimpse of the restaurant from the lane. The rest of the climb
    # is behind the first turn, outside the accessible area.
    wall(K, 4.788, 5.734, basalt, -0.22, fascia, -0.037, 0.423)
    wall(K, 7.283, bay, basalt, -0.214, fascia, -0.035, 0.347)
    plinth(K, 4.849, 5.735, char, -0.057)
    plinth(K, 7.284, bay, char, -0.052)
    wall(K, 4.766, bay, char, 2.63, fascia, -0.071, 0.176)
    box(K, "Iron", basalt, 6.158, -0.162, 2.709, 2.732, 0.426, 0.137, 0.009)
    # A tapered landing turns towards a recessed entrance. Its left
    # return follows the back of the telephone shop at 3.763 m. Extending
    # a rectangular stair to the same depth would cut through that shop.
    near, far, return_x, back = 5.691, 7.493, 11.526, 3.781
    first_end = (back - near * K.s) / K.c
    last_end = (W + far * K.c - return_x) / K.s
    assert first_end > 1.87 and last_end > 2.78
    # Leave the end of this flight inside the first surveyed bay.
    # The front shop has an 80 mm solid rear wall. The return may
    # key into that wall, but must stop short of the inner finish.
    assert side_length / 3 - far > 0.070
    assert back - phone_depth > 0.016
    assert K(near, first_end + 0.117)[1] > phone_depth - 0.080 + 0.025

    def slab(start, low, high, colour):
        ring = [
            K(near, start)[:2],
            K(far, start)[:2],
            K(far, last_end)[:2],
            (return_x, back),
            K(near, first_end)[:2],
        ]
        sides = [(j, (j + 1) % 5, 5 + (j + 1) % 5, 5 + j) for j in range(5)]
        add(
            "Wall",
            colour,
            [(x, y, z) for z in (low, high) for x, y in ring],
            [(4, 3, 2, 1, 0), (5, 6, 7, 8, 9), *sides],
        )

    slab(0, -0.156, floor, 0x69645F)
    slab(0, 3.457, 3.552, 0x554F4B)
    wall(K, near, 5.787, 0x554F4B, floor, 3.467, 0, first_end + 0.117)
    wall(K, 7.401, far, 0x413836, floor, 3.467, 0, last_end + 0.069)
    wall(O, return_x - 0.072, 13.31, 0xEBDFCB, floor, 3.471, 3.771, 0.047)
    wall(O, return_x - 0.071, return_x, 0x332F30, floor, 3.471, back, 1.086)
    for j in range(5):
        t = 0.505 + 0.258 * j
        h = floor + (j + 1) * 0.163
        if j == 4:
            slab(t, floor, h, 0x504741)
        else:
            wall(K, 5.764, 7.421, 0x504741, floor, h, t, 0.26)
        box(K, "Iron", 0xAC9C80, 6.586, t + 0.027, h + 0.003, 1.603, 0.049, 0.008)
    # Opaque door beyond the bend. Keep a landing at least 0.9 m
    # deep between the final nosing and the jamb.
    jamb = O.at(return_x + 0.054, 4.282, pi / 2, h)
    framed(jamb, 0, 0, 1.082, 0.914, 2.164, 0x3B2D25, wood)
    framed(jamb, -0.076, -0.046, 1.384, 0.44, 0.894, 0xA29174, 0x675443, 0.022, "Lacquer")
    rod(jamb, "Iron", metal, (0.303, -0.093, 0.851), (0.303, -0.093, 1.302), 0.016)
    for z in (0.91, 1.242):
        rod(jamb, "Iron", metal, (0.303, -0.094, z), (0.303, 0.019, z), 0.012)
    plaque(K.at(7.401, 1.054, -pi / 2), "noren", 0, -0.073, 1.528, 0.531, 0.207, "Lit", stone, 0.078)
    rod(K, "Oak", wood, (7.183, 0.316, 0.825), (7.183, 1.759, 1.693), 0.027, 10)
    for y in (0.466, 1.348):
        z = 0.825 + (y - 0.316) * 0.601
        rod(K, "Iron", metal, (7.183, y, z), (7.433, y, z), 0.013)
    light(K, 6.541, 0.821, 3.454, 43)
    light(K, 6.523, -0.199, 2.643, 38)
    # Three separate linen drops. No flat white slab over the doorway.
    rod(K, "Oak", 0x885638, (5.684, 0.12, 2.427), (7.301, 0.12, 2.427), 0.023, 10)
    for j in range(3):
        l = 5.778 + j * 0.488
        width = 0.478
        low = 1.743 + 0.014 * j

        def position(u, v):
            return K(
                l + u * width, 0.095 + 0.022 * sin(17 * u + j) * (1 - v) - 0.016 * v, low + v * (2.426 - low)
            )

        grid("Cotton", 0xF0E9DC, 16, 2, position)
        grid(
            "Print",
            0xFFFFFF,
            16,
            2,
            lambda u, v: tuple(c - d * 0.002 for c, d in zip(position(u, v), (-K.s, K.c, 0))),
            uvfn=lambda u, v: artuv("noren", (j + u) / 3, v),
        )
        for u in (0.046, 0.356):
            box(K, "Cotton", ivory, l + u + 0.04, 0.111, 2.406, 0.079, 0.057, 0.089, 0.013)
    plaque(K, "noren", 5.268, -0.116, 1.622, 0.708, 0.328, "Lit", 0x664831, 0.092)
    letters(K, "柳寿司", 6.147, -0.096, 3.284, 1.621, 0.477, ivory, 0.058)
    hanging_signs(1, K)


def lights_and_slats(f, a, b, sill, ht, level, panels):
    w = (b - a) / panels
    top = sill + ht
    for j in range(panels):
        x = a + w * (j + 0.5)
        col = rng.choice([0x515866, 0x545D66, 0x464D57, 0x525C68, 0x636D7B])
        pane(f, "Lacquer", col, x, 0.028, sill + ht / 2, w, ht)
        if (j + level) % 4 != 2:
            body = rng.choice([0x889195, 0xA7A4A1, 0xA8AAAB, 0x908F87, 0x7C8488])
            fall = ht * rng.choice([0.31, 0.48, 0.91]) if level != 1 else ht * 0.86
            pane(f, "Wall", body, x, 0.021, top - fall / 2, w - 0.031, fall)
            for p in range(1, round(fall / 0.134)):
                pane(f, "Wall", 0x737877, x, 0.017, top - 0.134 * p, w - 0.047, 0.012)
        if level not in (1, 3) or j % 3 == 0:
            pane(f, "Glow" if level != 3 else "Wall", 0xC2B599, x, 0.012, top - 0.167, w * 0.726, 0.033)
    # Keep the measured number and width of lights on both streets.
    # Only the rails, sill and glass scale along x, never the uprights.
    middle = (a + b) / 2
    for k in range(panels + 1):
        instance(
            "Window · vertical",
            f.at(a + w * k, -0.043, 0, sill + ht / 2),
            lambda: box(O, "Iron", metal, 0, 0, 0, 0.053, 0.187, ht + 0.032),
        )
    for z in (sill, top):
        instance(
            "Window · rail",
            f.at(middle, -0.037, 0, z),
            lambda: box(O, "Iron", steel, 0, 0, 0, 1, 0.179, 0.056),
            (b - a + 0.041, 1, 1),
        )
    instance(
        "Window · sill",
        f.at(middle, -0.021, 0, sill - 0.052),
        lambda: box(O, "Wall", 0x615F60, 0, 0, 0, 1, 0.239, 0.079),
        (b - a + 0.095, 1, 1),
    )
    instance(
        "Window · glass",
        f.at(middle, -0.023, 0, sill + ht / 2),
        lambda: pane(O, "Glass", 0xA7B7BD, 0, 0, 0, 1, ht - 0.027),
        (b - a - 0.04, 1, 1),
    )


def avenue():
    section("07  Avenue · recessed ribbons and lettering applied to individual lights")
    wall(O, 0, W, 0xB8B4AD, 3.865, H, 0.141, 0.163)
    columns = [(0.062, 1.68), (9.564, 10.589), (15.45, 16.28)]
    for a, b in columns:
        wall(O, a, b, basalt, 3.854, H, -0.119, 0.387)
        seal(O, a, b, 3.923, H, -0.121, 0x464549, 0.715, 1.684)
    for i in range(5):
        h = 3.914 + i * 3.244
        sill = h + 0.686
        mid = sill + 0.853
        wall(O, 0.002, W, 0xC6C0B8, h, sill, -0.019, 0.209)
        wall(O, 0.002, W, 0xC6C0B8, sill + 1.706, h + 3.244, -0.019, 0.213)
        for a, b, n in ((1.718, 5.841, 4), (8.074, 9.517, 2), (10.624, 15.426, 5), (16.305, W - 0.085, 2)):
            lights_and_slats(O, a, b, sill, 1.706, i, n)
        if i == 0:
            plaque(O, "spa", 3.787, -0.163, mid, 4.049, 1.605, "Print", 0x648483, 0.075)
            plaque(O, "noren", 13.023, -0.177, mid + 0.379, 4.768, 0.898, "Lit", steel, 0.113)
            for j in range(3):
                box(O, "Iron", metal, 13.021, -0.185, sill + 0.144 + j * 0.222, 4.788, 0.074, 0.061)
        elif i == 1:
            plaque(O, "dental", 3.762, -0.161, mid, 4.03, 1.584, "Lit", metal, 0.098)
        elif i == 2:
            for j, (x, width) in enumerate(((3.78, 4.062), (13.019, 4.735))):
                plaque(O, "boxing" + str(j), x, -0.149, mid - 0.284, width, 1.042, "Lit", metal, 0.094)
        elif i == 3:
            plaque(O, "ad", 12.541, -0.149, mid, 3.756, 1.313, "Print", steel, 0.087)
            plaque(O, "recruit", 14.949, -0.15, mid, 0.889, 1.313, "Print", steel, 0.089)
            plaque(O, "ad2", 3.776, -0.148, mid - 0.36, 4.039, 0.725, "Print", alu, 0.091)
        else:
            for j in range(4):
                sign(O, "rail" + str(j), 2.233 + j * 1.031, -0.031, mid, 0.972, 1.437, "Lit")
                sign(O, "rail" + str(j), 12.064 + j * 0.96, -0.031, mid, 0.89, 1.441, "Lit")
            sign(O, "train", 11.104, -0.031, mid, 0.896, 1.441, "Lit")
    wall(O, 0, W, basalt, H - 0.781, H, -0.123, 0.416)
    wall(O, 0, W + 0.026, 0x635F62, H - 0.107, H, -0.151, 0.458, "Iron")
    wall(O, 0, 0.34, 0xDDDAD5, 3.923, H, -0.143, 0.261, "Iron")
    # Paired ceramic chequer trims on the projecting central shaft.
    wall(O, 5.88, 8.06, 0x373234, 3.918, H + 2.46, -0.19, 0.583)
    wall(O, 5.88, 8.06, 0x453E3F, H - 0.034, H + 2.459, 0.372, 1.878)
    for i in range(9):
        sign(O, "tile", 6.97, -0.193, 4.979 + 2.115 * i, 2.172, 2.115)
    for x in (6.04, 6.238, 7.704, 7.903):
        box(O, "Iron", steel, x, -0.198, 13.491, 0.026, 0.029, 19.136)
    wall(O, 5.849, 8.094, 0x87817A, H + 2.38, H + 2.46, -0.218, 2.501, "Iron")
    hanging_signs(0, O)


def hanging_signs(face, f):
    # Keep brackets and both printed sides at the same offsets as the
    # corner seen across the bus lane. The fifth-floor panel is unlit.
    for board in site["boards"]:
        if board["face"] == face:
            label = board["label"]
            blade(
                f, label, board["x"], board["y"], board["z"],
                board["width"], board["height"], metal, label != "japan",
            )


def condenser():
    x = 0
    for s in (-1, 1):
        bar(O, "Iron", graphite, (x + 0.36 * s, -0.501, 4.098), (x + 0.36 * s, 0.024, 4.098), 0.052)
        bar(O, "Iron", metal, (x + 0.36 * s, -0.426, 4.097), (x + 0.36 * s, 0.03, 3.801), 0.034)
    box(O, "Iron", 0xCAC2B3, x, -0.257, 4.396, 0.998, 0.398, 0.546, 0.009)
    box(O, "Iron", 0x605D54, x - 0.115, -0.457, 4.401, 0.648, 0.019, 0.463)
    for m in range(11):
        box(O, "Iron", metal, x - 0.114, -0.475, 4.205 + m * 0.039, 0.661, 0.028, 0.018)
    path(
        O,
        "Wall",
        ivory,
        [
            (x + 0.478, -0.177, 4.212),
            (x + 0.639, -0.177, 4.212),
            (x + 0.644, -0.139, 4.783),
            (x + 0.644, -0.004, 4.828),
        ],
        0.026,
    )


def alley():
    section("08  Komachi Street · return sill shared with the two neighbouring shops")
    # Leave the two independent doors under this sill free. The underside
    # overlaps the back of the existing fascias by less than 10 cm.
    wall(K, 0, side_length, 0xAEABA4, 3.755, H, 0.131, 0.195)
    wall(K, 0, side_length, 0x736C63, 3.755, 4.03, -0.053, 0.253)
    for j in range(5):
        h = 3.914 + j * 3.244
        sill = h + 0.686
        wall(K, 0, side_length, 0xB6B2AC, h + 0.011, sill, -0.011, 0.179)
        wall(K, 0, side_length, 0xB6B2AC, sill + 1.706, h + 3.258, -0.011, 0.178)
        for x in (0.334, 6.046, 11.738, 17.486):
            lights_and_slats(K, x, x + 4.794, sill, 1.706, j, 5)
        if j == 0:
            plaque(K, "noren", 2.706, -0.17, sill + 1.074, 4.615, 0.755, "Lit", metal, 0.102)
        if j == 4:
            for k in range(4):
                sign(K, "rail" + str(k), 1.772 + k * 0.959, -0.031, sill + 0.853, 0.87, 1.447, "Lit")
        wall(K, 0, side_length, 0x86817D, h + 2.289, h + 2.401, -0.146, 0.331)
    for x in (0.096, 5.591, 11.301, 16.996, 22.54):
        wall(K, x - 0.169, x + 0.169, 0x99958F, 3.934, H, -0.091, 0.279)
    wall(K, 0, side_length, 0x5B5857, H - 0.823, H, -0.103, 0.412)
    wall(K, 0, side_length, 0x797573, H - 0.067, H, -0.135, 0.416)
    # A short run of external condensers above the side sign with louvres,
    # drain, brackets and a bent insulated line into the services riser.
    for i in range(3):
        x = 1.05 + 1.199 * i
        instance("Slatted street condenser", K.at(x), condenser)
    for x in (5.802, 16.836):
        rod(K, "Iron", 0x787571, (x, -0.161, 4.111), (x, -0.161, H - 0.02), 0.051, 10)
        for h in range(5, 20, 2):
            rod(K, "Iron", 0x797773, (x, 0, h), (x, -0.211, h), 0.056)


uq()
ymobile()
foyer()
side_entry()
avenue()
alley()
views = {
    "front": ((9.44, -19.303, 1.683), (8.83, 0, 9.214), 62),
    "detail": ((3.587, -2.356, 1.591), (2.928, 1.538, 1.47), 55),
    "corner": ((17.628, -2.966, 1.761), (13.099, 0, 1.813), 58),
    "hall": ((9.636, -0.554, 1.628), (8.533, 3.135, 1.376), 45),
    "side": (K(2.185, -4.931, 1.617), K(4.506, -0.221, 2.76), 58),
    "sushi": (K(5.848, -1.69, 1.455), K(6.709, 1.213, 1.264), 49),
    "foyer": ((9.335, -2.585, 1.649), (9.031, 0, 1.636), 60),
}
