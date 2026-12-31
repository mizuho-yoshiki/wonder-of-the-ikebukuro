"""Fujikyu West 1: preserve the shutter and unoccupied glazing in the survey.
The public surface steps in from the old metal mullions to the corridor tile.
"""

from math import pi, atan2
from model import O, box, bar, path, pane, rod, turn, grid, sign, section, letters, source
from architecture import (
    W,
    wall,
    seal,
    shutter,
    window,
    room,
    light,
    plinth,
    framed,
    directory,
    plaque,
    steel,
    alu,
    day,
    warm,
    graphite,
)

smoke = 0x4B4A44
chrome = 0xCFD0CA
silver = 0xA6AAA8


def closed():
    section("03  Locked shutter • recessed slats and retained mullions")
    wall(O, 13.972, 18.337, 0xB0A999, -0.2, 3.457, 0.381, 0.185)
    shutter(O, 14.013, 18.226, 0.086, 3.248, 0xD1CDC2)
    for x in (14.154, 18.109):
        box(O, "Iron", steel, x, 0.011, 1.674, 0.139, 0.173, 3.433, 0.008)
        for j in range(6):
            rod(O, "Iron", smoke, (x, -0.078, 0.265 + j * 0.512), (x, -0.089, 0.265 + j * 0.512), 0.015)
    box(O, "Iron", smoke, 16.119, 0.026, 0.09, 4.086, 0.093, 0.152)
    box(O, "Iron", alu, 16.119, 0.008, 0.123, 4.086, 0.104, 0.077, 0.005)
    box(O, "Iron", smoke, 16.119, 0.049, 3.361, 4.108, 0.286, 0.243)
    box(O, "Iron", alu, 16.119, 0.097, 3.363, 4.219, 0.427, 0.167, 0.006)
    for x in (14.937, 17.267):
        box(O, "Iron", steel, x, 0.036, 1.072, 0.307, 0.062, 0.134, 0.008)
        box(O, "Iron", graphite, x, 0.001, 1.078, 0.236, 0.061, 0.071, 0.007)
        rod(O, "Iron", alu, (x - 0.114, -0.041, 1.049), (x + 0.114, -0.041, 1.049), 0.015)
    framed(O, 16.119, 0.054, 0.873, 0.142, 0.166, smoke, steel, 0.024)
    rod(O, "Iron", chrome, (16.119, 0.018, 0.868), (16.119, -0.02, 0.868), 0.023)
    box(O, "Object", graphite, 16.119, -0.023, 0.865, 0.007, 0.009, 0.023)
    section("04  Leased-out windows • cavity and braced bays")
    plinth(O, 18.286, 39.244, 0x737776, -0.074, 0.24)
    for j in range(16):
        x = 18.288 + (j + 0.5) * 1.308
        box(O, "Wall", 0xA6A49D, x, 0.079, 0.222, 1.3, 0.384, 0.075, 0.004)
    wall(O, 18.268, 39.243, 0x7C796D, 0.033, 3.474, 1.883, 0.208)
    wall(O, 18.268, 39.243, 0xB2B3A9, 0.154, 0.219, 0.097, 1.845)
    wall(O, 18.268, 39.243, 0x888B89, 3.337, 3.492, 0.101, 1.816)
    window(O, 18.316, 39.186, 10, 0.068, 0.263, 3.361, chrome)
    for i in range(10):
        x = 19.3595 + i * 2.087
        # A milky film sits behind the glass. Not every window is blocked.
        middle = i in (3, 4)
        if not middle:
            low = [0.267, 0.267, 0.265, 0.283, 0.281, 0.288, 0.295, 0.284, 0.247, 0.281][i]
            h = [2.162, 2.193, 2.177, 0, 0, 2.193, 2.159, 2.199, 2.187, 2.205][i]
            pane(O, "Wall", [0xBAC4BD, 0xB0BEBC, 0xB4C2BF][i % 3], x, 0.149, low + h / 2, 2.051, h)
            for k in (2.572, 2.614):
                pane(O, "Wall", 0xDFE8DF, x, 0.089, k, 2.041, 0.018)
        else:
            for s in (-1, 1):
                y = 0.606 + s * 0.103
                bar(O, "Iron", 0xA2A9A3, (x - 0.995 * s, y, 0.243), (x + 0.995 * s, y, 3.277), 0.128, 0.121)
                for t in (0, 1):
                    box(
                        O,
                        "Iron",
                        smoke,
                        x + (0.925 if t else -0.925) * s,
                        y,
                        3.238 if t else 0.284,
                        0.226,
                        0.196,
                        0.131,
                    )
            wall(O, x - 1.015, x + 1.015, 0x566469, 0.219, 3.331, 1.332, 0.064)
        box(O, "Iron", alu, x, 0.062, 2.82, 2.086, 0.128, 0.056, 0.005)
        # Vary the track and bottom edge of each shade but retain the module.
        b = 0.486 if middle else 0.315
        lo = 3.004 + (i % 3) * 0.07 if middle else 2.104 + (i % 4) * 0.09
        a = 3.267
        box(O, "Iron", silver, x, b, a + 0.037, 2.048, 0.126, 0.081)
        box(
            O,
            "Twill",
            [0x91887D, 0x888374, 0xABAA9E, 0xA0A096][i % 4],
            x,
            b,
            (lo + a) * 0.5,
            2.032,
            0.013,
            a - lo,
        )
        box(O, "Iron", alu, x, b, lo, 2.042, 0.036, 0.026)
        for t in (-1, 1):
            box(O, "Iron", 0x747775, x + t * 1.019, 0.157, 1.828, 0.018, 0.143, 3.078)
        if i in (3, 5, 9):
            for u in (0.911, 0.937):
                rod(O, "Iron", smoke, (x + u, 0.221, 1.871), (x + u, 0.221, 3.32), 0.004, 5)
            turn(O, "Iron", chrome, x + 0.924, 0.221, 1.789, [(0.019, 0), (0.019, 0.09)], 7)
    for x in (18.285, 39.246):
        box(O, "Iron", steel, x, 0.177, 1.659, 0.133, 0.547, 3.487)
        box(O, "Iron", 0x696963, x, 0.726, 1.668, 0.091, 1.762, 3.354)


def vestibule():
    section("05  Glass entrance • fluted return and tiled passage")
    # Left wall follows the window return. Right wall recedes along the
    # chamfer of the actual block and clears the narrowest part by 10 cm.
    room(
        O, 39.225, W - 1.423, 7.403, 3.363, 0.048, 0.563, 0xC1BCAE, 0xB39B7D, 0x504C46, 0xE4DFD3, rake=-0.271
    )
    tile = O.at(W - 1.533, 0, -pi / 2 + atan2(0.271, 1))
    seal(tile, -7.531, 0, 0.147, 3.319, 0, 0x715D46, 0.119, 0.197)
    for j in range(12):
        y = 0.116 + 0.568 * j
        box(O, "Iron", 0x615B53, 39.344, y, 1.736, 0.033, 0.56, 3.256)
        box(O, "Iron", silver, 39.362, y, 1.742, 0.031, 0.547, 3.232)
    for j in range(19):
        box(O, "Iron", 0xBAB8AD, 39.396, 0.032 + 0.059 * j, 1.713, 0.069, 0.033, 3.296)
    for j in range(7):
        z = 0.056 + j * 0.00014
        box(O, "Iron", steel, 40.693, 0.391 + 0.021 * j, z, 2.047, 0.009, 0.015)
    # Fixed sidelights, open centre, with safety bands and guide rails.
    for x, w in [(39.833, 0.819), (42.231, 1.002)]:
        pane(O, "Glass", 0xAEC6CC, x, 0.713, 1.265, w, 2.399)
        for h in (0.089, 2.44):
            box(O, "Iron", steel, x, 0.724, h, w, 0.068, 0.057, 0.005)
        for s in (-1, 1):
            box(O, "Iron", chrome, x + s * w / 2, 0.716, 1.269, 0.027, 0.066, 2.443)
        for z in (1.103, 1.129):
            pane(O, "Wall", 0xD6D6CF, x, 0.698, z, w, 0.011)
        for u in (-0.379, 0.379):
            rod(O, "Iron", chrome, (x + u, 0.664, 0.071), (x + u, 0.664, 0.761), 0.014, 7)
        bar(O, "Iron", chrome, (x - 0.389, 0.664, 0.761), (x + 0.389, 0.664, 0.761), 0.031)
    for x in (40.149, 41.828):
        for z in (0.87, 1.369):
            rod(O, "Iron", alu, (x, 0.644, z), (x, 0.724, z), 0.011)
        rod(O, "Iron", alu, (x, 0.64, 0.837), (x, 0.64, 1.398), 0.017)
    box(O, "Iron", 0x817967, 41.107, 0.709, 2.518, 3.409, 0.129, 0.164, 0.009)
    pane(O, "Glass", 0xA6BEBF, 41.086, 0.732, 2.981, 3.404, 0.782)
    letters(O, "藤久ビル西1号館", 41.06, 0.631, 2.517, 1.118, 0.105, 0xFEFBEF, 0.031, "Iron")
    # Glazed doors and an unlit return at the back, not a second shop.
    for j in range(2):
        x = 39.816 + 0.887 * j
        box(O, "Iron", 0x847E73, x, 7.172, 1.309, 0.899, 0.126, 2.483)
        pane(O, "Lacquer", 0x363635, x, 7.1, 1.413, 0.797, 2.056)
        box(O, "Iron", chrome, x + (0.338 if not j else -0.338), 7.004, 1.071, 0.039, 0.167, 0.346)
    directory(tile, -2.317, -0.079, 1.65, 0.863, 1.262)
    for i in range(5):
        y = 0.622 + i * 1.416
        x = 41.117 - 0.147 * y
        box(O, "Iron", 0x7C8076, x, y, 3.351, 3.631 - 0.271 * y, 0.013, 0.033)
        if i < 4:
            box(O, "Iron", 0x8D857D, 39.62, y + 0.649, 3.311, 0.157, 1.258, 0.105)
            box(O, "Glow", day, 39.62, y + 0.649, 3.252, 0.086, 1.243, 0.028, 0.008)
    for x in (40.227, 41.141, 42.015):
        light(O, x, 0.294, 3.362, 23, day)
    for y in (1.816, 4.156, 6.155):
        light(O, 40.888 - 0.055 * y, y, 3.362, 33, warm)
    # Inner mat from just beyond the sill, with two flush metal edges.
    box(O, "Twill", 0x67626C, 40.993, 1.663, 0.057, 1.526, 2.107, 0.016)
    for x in (40.223, 41.762):
        box(O, "Iron", chrome, x, 1.668, 0.059, 0.019, 2.112, 0.016)
    # Two eye-level notices on the glass and a narrow stand at the right pier.
    for x, label in [(39.792, "entry_black"), (42.102, "entry_green")]:
        sign(O, label, x, 0.696, 0.839, 0.276, 0.398)
    f = O.at(42.911, -0.133, -0.162)
    plaque(f, "sign", 0, 0, 0.748, 0.45, 0.732, "Print", graphite, 0.058)
    for x in (-0.214, 0.214):
        box(f, "Iron", alu, x, 0.041, 0.564, 0.027, 0.062, 1.087)
        box(f, "Iron", graphite, x, 0.039, 0.034, 0.077, 0.372, 0.072, 0.008)


def print_lobby(side):
    from architecture import entry, staff, stair, drainage, lift

    section("05  Fujikyu West 2 • glazed office entrance and return stair")
    # In the entrance photograph the stairs rise on the left and descend
    # on the right. A single floor slab used to cover the second opening.
    # Build two landings and a shared upper hall over the lower hall.
    stone = 0xC9B8A2
    for a, b in ((10.822, 10.918), (13.736, 13.832)):
        wall(O, a, b, 0xCCC1AE, -2.265, 4.698, 0.015, 7.214)
    wall(O, 10.918, 13.736, 0xCBBCAB, -2.261, 4.688, 7.117, 0.112)
    wall(O, 10.822, 13.832, 0xEEE7D9, 3.388, 3.462, 0.042, 3.424)
    wall(O, 10.822, 13.832, 0xEEE7D9, 4.69, 4.791, 3.466, 3.768)
    wall(O, 10.822, 13.832, stone, 3.388, 4.697, 3.416, 0.053)
    wall(O, 10.822, 13.832, stone, -0.203, 0.044, 0, 2.394)
    wall(O, 10.904, 12.437, 0x655A50, -2.245, 0.043, 2.394, 4.735)
    for i in range(1, 6):
        x = 10.898 + i * 0.455
        box(O, "Wall", 0xA4917F, x, 1.201, 0.044, 0.007, 2.372, 0.003)
    for i in range(1, 5):
        box(O, "Wall", 0xA4917F, 12.331, i * 0.496, 0.044, 2.816, 0.007, 0.003)
    # Stainless lining extends through the door reveal. Handles have lugs on the inner surface.
    entry(O, 11.069, 13.638, 0.728, 3.318, steel, False)
    for x, s in ((10.966, 1), (13.708, -1)):
        box(O, "Iron", alu, x, 0.371, 1.691, 0.191, 1.028, 3.443, 0.008)
        box(O, "Iron", 0xB9B9B2, x + s * 0.098, 0.347, 1.694, 0.017, 0.966, 3.354)
        box(O, "Iron", 0x6F756F, x + s * 0.108, 0.281, 1.677, 0.015, 0.014, 3.311)
        pane(O, "Iron", 0x6A6862, x, -0.146, 1.142, 0.176, 0.009)
        rod(O, "Iron", smoke, (x, -0.148, 1.098), (x, -0.165, 1.098), 0.013)
    for x in (12.098, 12.616):
        sign(O, "door", x, 0.711, 1.506, 0.121, 0.119)
    for j in range(28):
        x = 11.088 + j * 0.092
        box(O, "Iron", 0x807868, x, 0.301, 3.337, 0.022, 0.891, 0.073)
    for x in (11.693, 13.043):
        light(O, x, 0.323, 3.295, 24, day)
    for i in (1, -1):
        g = O.at(10.934 if i == 1 else 13.723, 0.72, i * pi / 2)
        seal(g, 0 if i == 1 else -4.552, 4.552 if i == 1 else 0, 0.147, 3.329, 0, 0xA39682, 0.744, 0.434)
    # The wood-clad lift and bank of six letterboxes are visible on the
    # upper landing in the office listing. Their setback is estimated.
    stair(O, 10.946, 12.349, 2.394, 5.39, 11, 2.111, 0xBCAD98)
    wall(O, 12.35, 12.435, 0xD1BCA7, -2.244, 4.689, 3.483, 1.905)
    wall(O, 12.35, 12.435, 0xD1BCA7, -2.244, 3.389, 2.394, 1.106)
    wall(O, 10.918, 13.737, stone, 1.929, 2.111, 5.39, 1.734)
    # Guard the edge above the basement void without crossing the upward
    # flight. The lift and mailboxes remain reachable behind the balusters.
    for x in (12.427, 13.054, 13.682):
        rod(O, "Iron", steel, (x, 5.444, 2.108), (x, 5.444, 3.226), 0.022, 10)
        rod(O, "Iron", alu, (x, 5.444, 2.111), (x, 5.444, 2.166), 0.043, 10)
    for z, r in ((2.197, 0.014), (3.224, 0.026)):
        rod(O, "Iron", steel, (12.411, 5.444, z), (13.742, 5.444, z), r, 12)
    for i in range(1, 12):
        if i != 6:
            x = 12.427 + i * 0.1046
            rod(O, "Iron", alu, (x, 5.444, 2.191), (x, 5.444, 3.213), 0.009, 8)
    # The landing can be crossed sideways behind the final handrail posts.
    upper = O.at(0, 0, 0, 2.067)
    lift(upper, 11.991, 6.954, 0xBA9978, 1.039)
    staff(O.at(0, 0, 0, 2.111), 12.711, 13.547, 7.066, 0x6F563F, 2.122, None)
    box(upper, "Iron", steel, 11.991, 6.869, 2.39, 0.937, 0.065, 0.104)
    for i in range(8):
        box(
            upper,
            "Glow" if i == 1 else "Object",
            warm if i == 1 else smoke,
            11.711 + 0.081 * i,
            6.825,
            2.399,
            0.033,
            0.015,
            0.023,
        )
    box(upper, "Twill", 0x655B57, 11.941, 6.233, 0.053, 1.345, 0.889, 0.014)
    g = upper.at(13.726, 6.158, -pi / 2)
    box(g, "Iron", 0x3D3630, 0, -0.055, 1.212, 1.317, 0.109, 0.729)
    for j in range(2):
        for i in range(3):
            x = (i - 1) * 0.428
            z = 1.041 + j * 0.34
            box(g, "Oak", 0x986C4B, x, -0.117, z, 0.408, 0.033, 0.319, 0.007)
            box(g, "Iron", smoke, x, -0.137, z + 0.079, 0.327, 0.037, 0.043)
            box(g, "Wall", 0xDFDFD6, x, -0.139, z + 0.014, 0.185, 0.014, 0.043)
            rod(g, "Iron", alu, (x - 0.135, -0.131, z - 0.049), (x - 0.135, -0.159, z - 0.049), 0.021)
    # Intercom on the entry-level wall.
    g = O.at(13.726, 2.781, -pi / 2)
    plaque(g, "pad", 1.712, -0.064, 1.344, 0.159, 0.202, "Print", steel, 0.067)
    # A red runner and a timber sign frame at the right edge still leave
    # a clear path to the lower level. No guessed tenant name or prices.
    box(O, "Twill", 0x382F2B, 11.667, 1.819, 0.052, 1.209, 0.846, 0.016)
    box(O, "Twill", 0xA92123, 13.053, 1.791, 0.053, 1.149, 1.156, 0.017)
    sign(O, "goDown", 13.009, 1.736, 0.065, 0.642, 0.311, "Print", -pi / 2)
    board = O.at(13.489, 1.762, -0.153, 0.063)
    for x in (-0.173, 0.173):
        box(board, "Oak", 0x854023, x, 0, 0.536, 0.032, 0.063, 1.069)
        box(board, "Oak", 0x75412B, x, 0.033, 0.021, 0.055, 0.361, 0.039)
    plaque(board, "down", 0, -0.06, 0.747, 0.301, 0.487, "Print", 0x974729, 0.071, 0.017)
    plaque(board, "downB", 0, -0.06, 0.347, 0.301, 0.217, "Print", 0x974729, 0.071, 0.017)
    plaque(O.at(13.712, 1.412, -pi / 2), "downB", 0, -0.046, 1.461, 0.624, 0.394, "Lit", steel, 0.096, 0.019)
    # Full flight, 12 treads to a basement landing under the elevator hall.
    for j in range(12):
        z = 0.044 - 0.176 * (j + 1)
        y = 2.394 + 0.25 * j
        box(O, "Wall", 0x857466, 13.084, y + 0.125, z - 0.131, 1.301, 0.25, 0.262)
        box(O, "Iron", steel, 13.084, y + 0.038, z + 0.005, 1.279, 0.043, 0.009)
    for x in (12.519, 13.643):
        path(O, "Iron", steel, [(x, 2.447, 0.879), (x, 5.394, -1.189), (x, 5.696, -1.189)], 0.022, 10)
        for j in (0, 4, 8, 11):
            y = 2.493 + 0.25 * j
            z = 0.911 - (y - 2.403) * 0.702
            bar(O, "Iron", alu, (x, y, z), (12.419 if x < 13 else 13.752, y, z - 0.038), 0.023)
    wall(O, 12.399, 13.738, 0x625349, -2.298, -2.068, 5.394, 1.743)
    wall(O, 12.35, 12.436, stone, -2.211, 1.93, 5.385, 1.756)
    staff(O.at(0, 0, 0, -2.068), 12.561, 13.596, 7.046, 0x73563D, 2.132, None)
    light(O, 13.045, 6.369, 1.926, 21, warm)
    light(O, 13.026, 6.309, 4.684, 31, day)
    letters(O, "藤久ビル西2号館", 12.357, -0.182, 3.572, 2.562, 0.282, 0x88765A, 0.041, "Iron")
    for x, y in ((12.353, 1.983), (11.745, 4.942), (13.036, 4.174)):
        h = 3.378 if y < 3.46 else 4.686
        box(O, "Iron", alu, x, y, h - 0.018, 0.536, 0.536, 0.036)
        box(O, "Glow", day, x, y, h - 0.044, 0.472, 0.472, 0.016)
        source(O, x, y, h - 0.069, (x, y, 0.693), 48, 0.435, (1, 0.969, 0.934))
    section("06  Recessed service doors and ribbed vehicle entrance")
    wall(side, 0, 6.703, 0xB1AA9F, -0.186, 3.435, 0.544, 0.144)
    for x in (0.067, 1.43, 6.567):
        box(side, "Iron", 0xB8B0A4, x, 0.184, 1.529, 0.112, 0.733, 3.308, 0.012)
    box(side, "Wall", 0x9F968C, 3.304, 0.212, -0.038, 6.653, 0.719, 0.163)
    box(side, "Wall", 0xE1D8C7, 3.307, 0.248, 2.764, 6.657, 0.852, 0.119)
    staff(side, 0.163, 1.354, 0.443, 0xCCC7B4, 2.371)
    shutter(side, 1.525, 6.526, 0.299, 2.753, 0x908F8A)
    sign(side, "warning", 4.014, 0.255, 1.211, 4.853, 0.438)
    sign(side, "vehicles", 4.014, 0.251, 1.756, 2.037, 0.231)
    drainage(side, 0.134, -0.194, 3.368)
    wall(side, 0.061, 6.638, steel, 2.742, 3.395, -0.198, 0.512, "Iron")
    for j in range(94):
        x = 0.067 + j * 0.0699
        box(side, "Iron", 0x827D73, x, -0.193, 3.089, 0.027, 0.092, 0.614)
    for x in (0.732, 2.734, 3.838, 5.318):
        light(side, x, 0.033, 2.704, 17, day)
    # A tile band and two transverse grate sections across the driveway.
    for i in range(33):
        box(
            side,
            "Wall",
            [0x976C4E, 0x865B44, 0x9F775A][i % 3],
            1.487 + i * 0.153,
            -0.102,
            0.027,
            0.148,
            0.581,
            0.043,
        )
    for j in range(2):
        x = 2.673 + 2.369 * j
        box(side, "Iron", 0x54514A, x, -0.452, 0.019, 2.344, 0.127, 0.032)
        for i in range(51):
            box(side, "Iron", 0xA7A28E, x - 1.136 + 0.0451 * i, -0.453, 0.037, 0.017, 0.121, 0.008)
