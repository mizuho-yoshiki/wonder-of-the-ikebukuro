"""The Chinese restaurant, the small gyoza shop, the curry case and two bars.
Each return has its own frontage and transfer height, in metres.
"""

from service import *

bays = [
    ("gyoza", "food", 0),
    ("wok", "letters", 10),
    ("curry", "letters", 20),
    ("skewers", "letters", 30),
    ("charcoal", "street", 40),
]
views = {
    "pan": ((-0.088, 0.734, 1.506), (-1.177, 3.631, 1.152), 46),
    "case": ((-2.392, 0.708, 1.433), (-1.818, 2.111, 1.249), 44),
    "steam": ((9.85, 0.334, 1.542), (10.53, 2.237, 1.223), 34),
    "model": ((17.717, -0.921, 1.484), (17.351, 0.175, 1.128), 33),
    "spices": ((21.387, -0.881, 1.494), (22.299, 0.37, 1.27), 39),
    "back": ((29.189, 0.081, 1.507), (30.305, 2.89, 1.237), 36),
    "rail": ((40.13, 0.227, 1.478), (40.752, 1.871, 1.302), 42),
}
lamps = (
    [((x + 0.6, 1.022, 2.391), 129, 1.98) for _, _, x in bays]
    + [((x - 0.59, 2.412, 2.005), 81, 1.311) for _, _, x in bays]
    + [((16.971, -1.325, 2.474), 133, 1.706), ((22.714, -1.438, 2.472), 84, 1.895)]
)


def till(s, meta):
    """Ticket printer, customer amount display, staff keypad and cash box.
    Frontages with a return have less seating space. Keep the same
    set-out as the two jambs in neighbours and the seat centres in backstreet.
    """
    w = meta["width"]
    l = -w / 2 + 0.134 + dict(skewers=0.2, wok=0.265, curry=1.58)[s.key] + 1.4 + 0.075
    r = w / 2 - 0.215
    run = r - l - (1.37 if s.key == "curry" else 0)
    count = max(2, int((run - 0.41) / 0.6))
    for i in range(count):
        foot(s, l + 0.493 + (run - 0.493) * (i + 0.5) / count, -0.91, 0.257, 0.165)
    if s.key == "curry":
        foot(s, r - 1.003, -0.713, 0.257, 0.165)
    b = s.group("Point of sale", (l + 0.232, 1.096, -1.711))
    b.edge(0x272423, 0, 0.058, 0, 0.372, 0.116, 0.312, satin)
    b.box(0x4E4943, 0, 0.054, -0.157, 0.354, 0.096, 0.009, iron)
    b.bar(SILVER, (0, 0.059, -0.159), (0, 0.059, -0.167), 0.018, steel, tier=F)
    b.box(CHAR, 0, 0.134, -0.003, 0.342, 0.038, 0.275)
    b.edge(0x363536, -0.04, 0.193, -0.065, 0.227, 0.144, 0.137, iron, tilt=-0.124)
    for j in range(5):
        for k in range(3):
            b.box(
                INOX if j != 4 else VERM,
                -0.119 + j * 0.039,
                0.172 + k * 0.026,
                -0.139 - k * 0.003,
                0.032,
                0.018,
                0.009,
                plastic,
                tier=F,
            )
    b.box(CHAR, -0.001, 0.238, 0.083, 0.061, 0.208, 0.062, iron)
    a = b.group("Customer display", (0, 0.329, 0.089), 0, -0.128)
    a.edge(0x26272A, 0, 0, 0, 0.259, 0.138, 0.043, satin)
    a.box(0x142C29, 0, 0, 0.023, 0.227, 0.098, 0.007)
    for i in range(3):
        a.box(0x72A683, 0.03 * i + 0.016, 0.006, 0.027, 0.021, 0.003, 0.002, bulb, tier=F)
    b.edge(0x615E58, 0.119, 0.202, -0.032, 0.091, 0.102, 0.183, enamel)
    b.box(CHAR, 0.119, 0.253, -0.053, 0.076, 0.005, 0.021, tier=F)
    b.box(MILK, 0.119, 0.275, -0.053, 0.059, 0.044, 0.003, linen, tilt=0.117, tier=F)
    b.edge(0x50493A, 0, 0.012, 0.276, 0.192, 0.02, 0.116, oak)
    b.box(0x363E2F, 0, 0.022, 0.276, 0.181, 0.004, 0.103, linen)
    railfeet(s, [l + 0.48, l + run - 0.167], 0.254, -1.223, -1.38)


def spatula(s, px, y, pz, theta):
    p = s.group("Handled turner", (px, y, pz), theta, tier=F)
    p.edge(SILVER, 0, 0.007, 0.041, 0.105, 0.007, 0.114, steel)
    p.bar(INOX, (0, 0.009, -0.009), (0, 0.029, -0.107), 0.022, steel)
    p.bar(0x6D3923, (0, 0.029, -0.107), (0, 0.052, -0.222), 0.032, oak)
    for k in range(3):
        p.box(0x67635F, k * 0.018 - 0.018, 0.011, 0.042, 0.004, 0.002, 0.063, steel)


def steaming(s, x, y, z, count):
    # A thin square weave over the circular lid. Offset from the handle.
    a = s.group("Bamboo lid", (x, y + count * 0.118 + 0.039, z), tier=F)
    for j in range(-4, 5):
        v = j * 0.033
        length = 2 * (0.163**2 - v * v) ** 0.5
        a.box(0xC89956, 0, 0.002, v, length, 0.002, 0.013, oak)
    for j in range(count):
        for k in [-1, 1]:
            a.edge(
                0x874926,
                k * 0.131,
                j * 0.118 + 0.047 - count * 0.118,
                0.123,
                0.014,
                0.061,
                0.008,
                oak,
                yaw=0.814 * k,
            )
    for sg in [-1, 1]:
        a.box(0x693416, sg * 0.045, 0.006, 0, 0.016, 0.019, 0.016, oak)


def wrapping(s, x, y, z):
    p = s.group("Counter bundle", (x, y, z), -0.034)
    p.edge(0x642417, 0, 0.038, 0, 0.241, 0.076, 0.125, oak)
    p.box(0x241C16, 0, 0.075, 0, 0.226, 0.007, 0.097)
    for k in range(4):
        p.edge(
            0xEAE5CE,
            0.011 * sin(k * 2),
            0.11 + k * 0.003,
            (k - 1.5) * 0.021,
            0.17,
            0.085,
            0.009,
            linen,
            tilt=0.036 * k,
            tier=F,
        )
    p.box(0x853F22, 0, 0.089, 0.058, 0.24, 0.024, 0.011, oak)


def dumplings(s):
    for i in range(4):
        foot(s, -2.602 + i * 0.766, -1.388, 0.27, 0.173)
    railfeet(s, [-2.783, -1.367, -0.129], 0.261, -1.659, -1.842)
    # Chilled tray, two tracks, end caps and a clipped card. Staff
    # picks up the samples from the back. No meals at the vacant benches.
    tray = s.group("Gyoza case", (-1.75, 1.131, -2.115))
    for sg in [-1, 1]:
        u = 0.356 * sg
        tray.box(SILVER, u, 0.144, 0.173, 0.019, 0.214, 0.016, steel)
        tray.box(INOX, u, 0.254, -0.074, 0.029, 0.012, 0.188, steel, tier=F)
        tray.bar(CHAR, (u, 0.064, 0.146), (u, 0.064, 0.182), 0.014, steel, tier=F)
    tray.box(CHAR, 0, 0.046, 0.171, 0.735, 0.019, 0.016)
    tray.box(SILVER, 0, 0.262, 0.19, 0.768, 0.022, 0.011, steel)
    tray.box(STONE, -0.176, 0.044, 0.199, 0.329, 0.068, 0.022, oak)
    tray.ticket((4 * 256 + 12, 146, 232, 36), -0.176, 0.044, 0.211, 0.304, 0.045, kind=17)
    tray.box(INOX, 0.198, 0.06, 0.196, 0.14, 0.032, 0.023, steel)
    for i in range(9):
        tray.box(CHAR, 0.146 + 0.013 * i, 0.06, 0.209, 0.005, 0.016, 0.004, iron, tier=F)
    for x, n, z in [(-0.327, 3, -3.633), (0.126, 2, -3.644)]:
        steaming(s, x, 0.973, z, n)
    for j, x in enumerate((-1.921, -1.044)):
        dial(s, x, 0.973 + 0.127, -3.343 if not j else -3.339, 0.047)
        s.box(0x211F1D, x, 0.973 + 0.18, -3.344 + j * 0.004, 0.264, 0.023, 0.011, iron, tier=F)
    # Compact placemat for the owner's red tickets, not on every table.
    wrapping(s, 1.701, 0.812, -2.468)
    cloth(s, -0.207, 1.131, -2.242, 0.142)
    s.edge(0x9B2519, 1.712, 0.816, -0.938, 0.232, 0.008, 0.169, oak)
    for j in range(3):
        s.part("plate", MILK, 1.712, 0.835 + j * 0.014, -0.938, 0.133, 0.032, 0.133, china, tier=F)
    spatula(s, -2.688, 0.973, -3.568, -0.374)


def chinese(s):
    # Timber handles reach over the pan. A skimmer rests under the hood.
    steaming(s, 1.677, 0.897, -2.955, 3)
    dial(s, 0.883, 1.017, -2.718, 0.047, VERM)
    bowl = s.group("Blackened ladle", (-0.263, 1.173, -2.962))
    bowl.part("bowl", 0x71675F, 0, 0.043, 0, 0.155, 0.076, 0.155, iron)
    bowl.bar(SILVER, (0.037, 0.071, 0.021), (0.166, 0.29, 0.051), 0.017, steel)
    bowl.bar(0x613D25, (0.149, 0.26, 0.051), (0.237, 0.423, 0.064), 0.029, oak)
    bowl.part("loop", CHAR, 0.239, 0.417, 0.063, 0.05, 0.009, 0.05, iron, tilt=pi / 2, tier=F)
    # Green-rimmed pot for the staff at the side of the range.
    crock = s.group("Soy and vinegar", (-0.986, 0.897, -3.017))
    for i in (0, 1):
        x = 0.138 * i
        crock.part("flask", 0x502418 if not i else 0x482613, x, 0.102, 0, 0.111, 0.208, 0.111, enamel)
        crock.disc(VERM if not i else CHAR, x, 0.218, 0, 0.06, 0.034, plastic)
        crock.box(MILK, x, 0.117, 0.053, 0.069, 0.077, 0.005, linen, tier=F)
        crock.box(0x883018, x, 0.115, 0.057, 0.016, 0.049, 0.004, enamel, tier=F)
    spatula(s, 0.176, 0.897, -2.899, 0.048)
    # Lacquered serving rail and one stack of spoons, not a set meal.
    s.box(0x693122, 1.037, 1.125, -1.886, 0.994, 0.058, 0.063, oak)
    s.edge(0xC86E39, 1.037, 1.161, -1.853, 1.028, 0.024, 0.139, oak)
    spoons(s.group("Along the sill", (1.374, 1.174, -1.852), pi / 2 + 0.261), 0, 0, 0, MILK, 3)
    cloth(s, 0.754, 1.174, -1.834, 0.047)


def spice(s, meta):
    # Three sample plates and one tall glass behind the adjoining panes.
    u = -meta["width"] * 0.5 + 0.898
    b = s.group("Brass display", (u, 0, -0.414))
    for k in [-1, 1]:
        b.box(BRASS, 0.574 * k, 1.202, 0.226, 0.014, 1.401, 0.021, steel)
        for h in (0.646, 1.291, 1.836):
            b.bar(INOX, (k * 0.573, h, 0.222), (k * 0.573, h, 0.242), 0.019, steel, tier=F)
        s.box(CHAR, meta["width"] / 2 - 1.168 + 0.631 * k, 1.112, -0.023, 0.032, 0.061, 0.031, iron)
    for y in (0.568, 1.216):
        b.edge(0x7F633A, 0, y, 0.245, 1.163, 0.043, 0.013, steel)
        b.box(0xE6B575, 0, y, 0.253, 1.15, 0.009, 0.003, steel, tier=F)
        for x in [-0.279, 0.279]:
            for sg in (-1, 1):
                a = x + 0.202 * sg
                b.box(BRASS, a, y + 0.055, 0.212, 0.009, 0.101, 0.008, steel, tier=F)
                b.bar(INOX, (a, y + 0.094, 0.212), (a, y + 0.094, 0.218), 0.007, steel, tier=F)
    # Rice grains follow the mound's actual ellipsoid, fixed to the inclined plates.
    for id in range(3):
        p = b.group(
            "Paper sample " + str(id),
            ((1 if id == 1 else -1) * 0.279, 0.568 + (id // 2) * 0.648 + 0.156, -0.017),
            tilt=0.49 if id == 2 else 0.29,
            tier=F,
        )
        for j in range(18):
            a = j * 2.4
            r = 0.48 + 0.32 * ((j * 7) % 5) / 4
            x = -0.068 + 0.079 * r * cos(a)
            z = 0.12 * r * sin(a)
            p.edge(
                0xF5DFA4 if j % 4 == 0 else 0xFFF2D6,
                x,
                0.056 + 0.055 * (1 - r * r) ** 0.5,
                z,
                0.014,
                0.007,
                0.008,
                linen,
                yaw=a,
            )
    glass = b.group("Lassi", (0.279, 1.216, 0))
    glass.part("loop", 0xC19852, 0, 0.34, 0, 0.199, 0.009, 0.199, steel)
    for i in range(3):
        a = 0.717 + i * 1.884
        glass.part("orb", 0xFFEDC7, 0.048 * sin(a), 0.341, 0.048 * cos(a), 0.022, 0.009, 0.021, china, tier=F)
    # Shelf on the leg of the L. Keep the jar labels inside the glass.
    mid = meta["width"] * 0.5 - 1.168
    for i in range(6):
        x = mid - 0.507 + 0.195 * i + (0.065 if i >= 2 else 0)
        z = -0.102 + 0.014 * sin(i * 1.8)
        s.box(
            [0x68250D, 0xBD8424, 0x822918, 0x413024, 0x495E2F, 0x8C3016][i],
            x,
            1.29,
            z + 0.07,
            0.062,
            0.012,
            0.003,
            linen,
            tier=F,
        )
        for j in range(3):
            s.box(CHAR, x - 0.022 + 0.018 * j, 1.275, z + 0.07, 0.014, 0.004, 0.003, linen, tier=F)
    a = s.group("Cutlery pot", (1.105, 1.096, -1.723))
    a.part("cup", CHAR, 0, 0.081, 0, 0.101, 0.162, 0.101, china)
    for i in range(6):
        x = (i - 2.5) * 0.019
        z = 0.046 * sin(i * 4)
        a.bar(INOX, (0.5 * x, 0.032, 0.36 * z), (1.2 * x, 0.248, z), 0.01, steel, tier=F)
        a.part("plate", SILVER, x * 1.2, 0.264, z, 0.034, 0.012, 0.055, steel, tilt=1.395, tier=F)


def bristle(q, x, y, z):
    p = q.group("Glaze brush", (x, y, z))
    p.part("cup", 0x423228, 0, 0.079, 0, 0.14, 0.158, 0.14, china)
    p.bar(CEDAR, (0, 0.059, 0), (0.051, 0.361, 0.038), 0.018, oak)
    p.box(INOX, 0.029, 0.195, 0.017, 0.066, 0.046, 0.024, steel, roll=-0.173)
    for i in range(6):
        p.box(0x865637, -0.002 + i * 0.01, 0.148, 0.014, 0.009, 0.053, 0.018, linen, roll=-0.102, tier=F)
    p.part("loop", 0x856343, 0, 0.155, 0, 0.136, 0.012, 0.136, iron, tier=F)


def beef(s):
    # Right-handed service from the back. Metal sides catch drips from the skewers.
    p = s.group("Brazier", (0.539, 0.931, -2.961))
    for k in (-1, 1):
        p.box(0x85867F, 0.563 * k, 0.213, -0.013, 0.017, 0.42, 0.462, iron)
        p.box(0x2F2927, 0.563 * k, 0.418, -0.017, 0.025, 0.021, 0.471, iron)
    p.box(0x403732, 0, 0.327, -0.218, 1.126, 0.146, 0.013, iron)
    bristle(s, -0.217, 0.931, -2.936)
    wrapping(s, 1.358, 1.096, -1.811)
    # Charred texture along the pass and an empty tray to take finished dishes.
    s.edge(0x442417, 0.802, 1.108, -1.676, 0.376, 0.023, 0.25, oak)
    s.edge(0x723E24, 0.802, 1.118, -1.676, 0.347, 0.008, 0.218, oak)
    for i in range(3):
        s.part("plate", IVORY, 0.781, 1.143 + 0.019 * i, -1.669, 0.211, 0.045, 0.156, china)
    for i in range(3):
        s.bar(
            0xBD813A,
            (-1.999, 1.021 + 0.452 * i, -2.705),
            (-1.309, 1.021 + 0.452 * i, -2.705),
            0.013,
            steel,
            tier=F,
        )
        for x in [-1.999, -1.309]:
            s.bar(CHAR, (x, 0.971 + 0.452 * i, -2.751), (x, 1.021 + 0.452 * i, -2.705), 0.011)


def standing(s):
    a = s.group("Screen", (0.617, 1.14, -1.625))
    a.edge(0x383632, 0, 0.028, -0.004, 1.455, 0.056, 0.069, steel)
    for x in [-0.693, 0.693]:
        a.box(SILVER, x, 0.291, 0.01, 0.042, 0.496, 0.02, steel)
        for h in (0.061, 0.522):
            a.bar(CHAR, (x, h, 0.018), (x, h, 0.024), 0.018, steel, tier=F)
    for i in range(7):
        x = (i - 3) * 0.167
        a.edge(0xFDE8BC, x, 0.528, 0.033, 0.117, 0.041, 0.004, linen, tier=F)
        for k in range(4):
            a.box(
                0x603226,
                x - 0.033 + k * 0.022,
                0.53,
                0.036,
                0.01,
                0.022 if k % 3 else 0.014,
                0.003,
                linen,
                tier=F,
            )
    # Bare standing rail. Used skewer pot and stack of dishes off its service gap.
    b = s.group("Bamboo discard", (-0.732, 1.14, -1.971))
    b.part("cup", 0x4D3830, 0, 0.105, 0, 0.147, 0.21, 0.147, iron)
    b.part("loop", 0xA88254, 0, 0.201, 0, 0.144, 0.018, 0.144, steel)
    b.box(IVORY, 0, 0.126, 0.063, 0.075, 0.102, 0.015, linen, tier=F)
    for i in range(3):
        b.box(0x39231F, 0, 0.098 + i * 0.029, 0.072, 0.029, 0.013, 0.003, linen, tier=F)
    bristle(s, 1.137, 0.95, -3.698)
    glass_rack(s, -2.188, 0.95, -3.657, 7)
    # Bottle return tray. Empty slots to the side of the three bottles.
    for a in (-0.714, -1.552):
        s.box(0x513425, 2.492, 1.161, a - 0.047, 0.795, 0.042, 0.029, oak)
    for x in (2.094, 2.887):
        s.box(0x513425, x, 1.161, -1.174, 0.024, 0.042, 0.834, oak)


def furnish(s, meta):
    if s.key in ["wok", "skewers", "curry"]:
        till(s, meta)
    if s.key == "curry":
        spice(s, meta)
    else:
        dict(wok=chinese, skewers=beef, charcoal=standing, gyoza=dumplings)[s.key](s)
