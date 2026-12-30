"""Fitted service and presentation for two coffee rooms, a baker and a cake shop.
Each assembly is made in the measured coordinates of its own shop."""

from grocer import tongs, packing, PALE, SPRUCE, PINE, KRAFT
from service import *

bays = [
    ("records", "street", 0),
    ("parlor", "upper", 10),
    ("bakery", "names", 20),
    ("patisserie", "letters", 30),
]
views = {
    "wax": ((2.283, -0.874, 1.053), (2.243, 0.091, 1.12), 31),
    "cupping": ((-0.328, 0.662, 1.531), (0.671, 1.959, 1.222), 33),
    "torch": ((10.42, 0.29, 1.408), (9.9, 1.523, 1.365), 40),
    "teas": ((9.67, 0.306, 1.593), (11.322, 0.824, 0.901), 34),
    "metal": ((20.097, 0.941, 1.557), (19.39, 1.987, 1.25), 37),
    "tray": ((21.135, 0.255, 1.24), (21.375, 0.826, 1.142), 21),
    "box": ((30.572, -0.249, 1.688), (31.603, 1.453, 1.615), 40),
    "gateau": ((32.252, 0.256, 1.218), (31.527, 1.353, 1.054), 44),
}
lamps = (
    [((x + 0.33, 0.705, 2.303), 152, 1.72) for _, _, x in bays]
    + [((x - 0.595, 2.351, 2.197), 123, 1.215) for _, _, x in bays]
    + [((x + 0.487, -1.285, 2.525), 106, 2.181) for _, _, x in bays]
)


def rails(s, x, z, w, height):
    for side in (-1, 1):
        s.bar(
            BRASS,
            (x + side * w * 0.435, height, z - 0.168),
            (x + side * w * 0.435, height, z + 0.008),
            0.027,
            steel,
        )
        s.disc(BRASS, x + side * w * 0.435, height, z - 0.165, 0.083, 0.011, steel, tilt=pi / 2)
    s.bar(BRASS, (x - w * 0.5, height, z), (x + w * 0.5, height, z), 0.031, steel)


def coffee(s):
    # Sealed samples face the window above the sill. Shallow drawers open into the shop.
    for i in range(4):
        x = 1.871 + 0.294 * i
        b = s.group("Bean samples", (x, 1.071, -0.094))
        b.box(0x231E1B, 0, 0, 0, 0.278, 0.196, 0.021, oak)
        b.edge(0x5C3522 if i % 3 else 0x613A24, 0, 0, 0.02, 0.262, 0.185, 0.026, oak)
        b.box(0x2C1A11, 0, 0, 0.034, 0.202, 0.15, 0.006, oak)
        for j in range(4):
            for k in range(3):
                x, z = (j - 1.5) * 0.044, (k - 1) * 0.043
                b.part(
                    "orb",
                    [0x7E411E, 0xAA5829, 0x693C22, 0x9B512D][(i + j + k) % 4],
                    x,
                    z,
                    0.038,
                    0.028,
                    0.038,
                    0.018,
                    oak,
                    roll=sin(20 * i + 22 * k + j) * 0.39,
                    tier=F,
                )
        for k in (-1, 1):
            b.box(0x88502B, k * 0.112, 0, 0.048, 0.022, 0.15, 0.029, oak)
            b.box(0x88502B, 0, k * 0.078, 0.048, 0.248, 0.021, 0.029, oak)
        b = s.group("Shallow drawer", (1.871 + 0.294 * i, 0.854, -0.6745), yaw=pi)
        b.edge(PINE, 0, 0, 0.012, 0.278, 0.239, 0.025, oak)
        for k in (-1, 1):
            b.box(BRASS, 0.063 * k, 0, 0.045, 0.018, 0.018, 0.047, steel)
        b.bar(BRASS, (-0.064, 0, 0.066), (0.064, 0, 0.066), 0.013, steel)
    # The coffee tray faces the maker; leave the customer side free.
    rails(s, 0.523, -1.569, 3.79, 0.284)
    b = s.group("Filter holder", (0.578, 1.042, -2.169), -0.153)
    b.edge(PINE, 0, 0.013, 0, 0.195, 0.026, 0.162, oak)
    for i in range(6):
        q = b.group("Folded filter", (0.0, 0.025, (i - 2.5) * 0.016), 0, -0.029 * (i - 2))
        q.box(0xF2DFC5, 0, 0.091, 0, 0.126, 0.163, 0.005, linen)
        for k in (-1, 1):
            q.box(0xDECBAB, k * 0.071, 0.102, 0, 0.025, 0.141, 0.003, linen, roll=-k * 0.199, tier=F)
    for k in (-1, 1):
        b.edge(0x83542E, 0, 0.073, k * 0.064, 0.172, 0.136, 0.021, oak)
    b = s.group("Hand scoop", (1.526, 1.042, -2.133), 0.081)
    b.edge(0xCCC3B1, 0, 0.008, 0, 0.214, 0.016, 0.252, china)
    b.part("bowl", BRASS, 0, 0.038, 0.065, 0.088, 0.042, 0.079, steel)
    b.edge(KRAFT, 0, 0.056, -0.051, 0.028, 0.019, 0.158, oak, tilt=0.064)
    # Side support and the two levelling knobs for the record player.
    for k in (-1, 1):
        b = s.group("Record sleeve stay", (2.324 + k * 0.579, 1.271, -0.396))
        b.bar(BRASS, (0, 0, -0.188), (0, 0.277, -0.143), 0.018, steel)
        b.bar(BRASS, (0, 0.271, -0.143), (0, 0, 0.143), 0.016, steel)


def parlor(s):
    for i, x in enumerate((-0.39, -0.09, 0.21)):
        b = s.group("Siphon socket", (x, 1.053, -1.52))
        b.disc(CHAR, 0, 0.097, 0, 0.108, 0.025, iron)
        b.disc(BRASS, 0, 0.112, 0, 0.093, 0.009, steel)
        for j in range(5):
            b.bar(
                STONE, (-0.029, 0.117, 0.014 * (j - 2)), (0.029, 0.117, 0.014 * (j - 2)), 0.004, steel, tier=F
            )
        # Each siphon has two brass collars and a bent support connected to
        # the existing stand. No unattended gas or spirit flame.
        for y, d in ((0.287, 0.151), (0.414, 0.175)):
            b.part("loop", BRASS, 0, y, 0, d, 0.019, d, steel)
            b.bar(BRASS, (-0.117, y, 0), (-0.067, y, 0), 0.014, steel)
        for k in (-1, 1):
            b.edge(0x724332, -0.119, 0.315 + k * 0.09, 0, 0.041, 0.029, 0.062, oak)
            b.box(BRASS, -0.121, 0.315 + k * 0.09, 0.033, 0.016, 0.014, 0.006, steel, tier=F)
        for j in range(4):
            b.box(
                0xEEEAD7, 0, 0.357 + j * 0.022, 0.092, 0.023 if j % 2 else 0.041, 0.004, 0.003, linen, tier=F
            )
    for i, z in enumerate((-0.795, -2.052)):
        # Small service objects stay clear of the leather bill folio and vase.
        g = s.group("Flower", (1.182, 1.259, z - 0.108))
        for a in range(7):
            t = a * tau / 7
            g.part(
                "orb",
                0xFDB031 if not i else 0xFFD75A,
                0.051 * cos(t),
                0.01 + 0.008 * (a % 2),
                0.051 * sin(t),
                0.059,
                0.026,
                0.038,
                linen,
                yaw=-t,
                tilt=0.265,
                tier=F,
            )
        b = s.group("Menu binding", (1.499, 0.848, z - 0.071), 0.19)
        b.edge(0x712635, 0, 0.009, 0, 0.271, 0.017, 0.207, linen)
        b.box(BRASS, -0.107, 0.02, 0, 0.008, 0.014, 0.195, steel)
        for k in (-1, 1):
            b.box(0x9E7046, 0, 0.016, 0.096 * k, 0.251, 0.003, 0.002, linen, tier=F)
        p = s.group("Condiment stand", (1.52, 0.848, z + 0.223), 0.185)
        p.disc(0x633A2C, 0, 0.013, 0, 0.159, 0.026, oak)
        p.part("jar", 0xF4F1D8, 0, 0.084, 0, 0.112, 0.122, 0.112, china)
        p.disc(SILVER, 0, 0.145, 0, 0.109, 0.017, steel)
        p.part("orb", BRASS, 0, 0.164, 0, 0.021, 0.023, 0.021, steel)
        p.bar(SILVER, (0.038, 0.143, -0.013), (0.094, 0.257, -0.01), 0.006, steel, tier=F)
        s.part("loop", BRASS, 1.428, 0.267, z, 0.231, 0.019, 0.231, steel, tier=F)
        for t in (0, 2 * pi / 3, 4 * pi / 3):
            s.bar(
                BRASS,
                (1.428, 0.273, z),
                (1.428 + 0.11 * cos(t), 0.268, z + 0.11 * sin(t)),
                0.012,
                steel,
                tier=F,
            )


def loaf_shop(s):
    # Door-side shelf of the open case. Leave 195 mm between the upper
    # tray and the rail above for taking a single tray, also on lite.
    p = s.group("Take a tray", (1.343, 1.098, -0.855))
    for i in range(6):
        t = p.group("Nested bamboo tray", (-0.209, 0.0175 * i, 0.009 * cos(i)), 0.019 * sin(i * 2))
        t.edge(0xB67134, 0, 0.006, 0, 0.421, 0.012, 0.306, oak)
        t.box(0xE5B673, 0, 0.011, 0, 0.387, 0.004, 0.268, oak, tier=F)
        for j in (-1, 1):
            t.box(0xC98747, 0, 0.016, 0.148 * j, 0.424, 0.022, 0.01, oak)
            t.box(0xA1622F, 0.206 * j, 0.016, 0, 0.01, 0.022, 0.292, oak)
    p.edge(SILVER, 0.229, 0.014, 0, 0.348, 0.024, 0.454, steel)
    p.edge(CHAR, 0.229, 0.026, 0, 0.331, 0.002, 0.432, iron)
    for i in range(4):
        tongs(p, 0.231, 0.021, 0.101 * (i - 1.5), 0.048 * sin(i * 2.219), 0.268)
    for j in (-1, 1):
        p.box(INOX, 0.229, 0.032, j * 0.224, 0.353, 0.035, 0.009, steel)
    # Stretch-wrap roller, old brass rod and stack of paper bags at till.
    packing(s, -0.813, 1.112, -2.087)
    t = s.group("Bag sealer", (-0.341, 1.111, -2.216))
    t.edge(VERM, 0, 0.023, 0, 0.179, 0.046, 0.186, enamel)
    for j in (-1, 1):
        t.edge(VERM, j * 0.041, 0.109, 0, 0.023, 0.17, 0.148, enamel)
        t.disc(CHAR, j * 0.057, 0.134, 0, 0.044, 0.013, iron, roll=pi / 2)
    t.disc(IVORY, 0, 0.137, 0.008, 0.16, 0.056, linen, roll=pi / 2)
    t.box(SILVER, 0, 0.171, 0.078, 0.088, 0.021, 0.011, steel)
    # A pair of paper sleeves support the baguettes in the end window.
    b = s.group("Tall basket", (-2.628, 1.736, -0.769), -0.146)
    b.part("cup", 0x91502B, 0, 0.153, 0, 0.319, 0.306, 0.319, oak)
    for j in range(7):
        b.part(
            "loop",
            0xD5A663 if j in (0, 5, 6) else 0xB1793B,
            0,
            0.043 * j + 0.035,
            0,
            0.269 + 0.009 * j,
            0.019,
            0.269 + 0.009 * j,
            oak,
        )
    for j in range(4):
        a = j * pi / 2 + 0.33
        roll = b.group("Baguette", (0.079 * cos(a), 0.119, 0.079 * sin(a)), -a, 0, -0.158 - j * 0.025)
        roll.part("cup", KRAFT if j % 2 else 0xDCB981, 0, 0.129, 0, 0.109, 0.261, 0.109, linen)
        roll.part("orb", 0xBD6428 + j % 2 * 0x0A0E03, 0, 0.355 + j * 0.013, 0, 0.092, 0.513, 0.089, enamel)
        for k in range(4):
            roll.part(
                "orb", 0xF0AB54, 0.042, 0.309 + k * 0.069, 0, 0.015, 0.029, 0.046, linen, tilt=-0.47, tier=F
            )
    # The angle and projection of the doors accord with the three oven
    # fronts. The arms finish before the handle instead of crossing the glass.
    for j in range(3):
        for u in (-2.351, -0.788):
            s.box(STONE, u, 1.224 + j * 0.483, -3.023, 0.069, 0.059, 0.061, iron)
        for k in (-1, 1):
            s.disc(CHAR, -0.229 + k * 0.073, 1.041 + j * 0.483, -2.953, 0.071, 0.014, plastic, tilt=pi / 2)
    # Two parting rails under the glazed cases and the oven below.
    for k in (-1, 1):
        for m in (-1, 1):
            s.edge(BRASS, 1.873 * k + m * 0.952, 0.687, -0.473, 0.017, 0.506, 0.019, steel, tier=F)


def gateau(s, meta):
    left, right = -0.44, meta["width"] / 2 - 0.14
    x = (right + left) / 2 + 0.361
    span = right - left - 0.874
    top = 1.506
    # Gift box corners and ribbon on a display pack,
    # separate from the left-hand till and the empty wrapping space.
    b = s.group("Mimosa window box", (x + span * 0.234, top, -1.307), 0.179)
    for j in range(2):
        p = b.group("Blank carton", (0, j * 0.116, 0))
        p.edge(0x576958 if not j else 0xEDCDC2, 0, 0.054, 0, 0.378, 0.108, 0.312, linen)
        p.edge(0xBCC8B8 if not j else 0xF4E3CA, 0, 0.101, 0, 0.387, 0.03, 0.32, linen)
        for k in (-1, 1):
            p.box(0xA0554B, 0, 0.057, k * 0.162, 0.023, 0.114, 0.005, linen)
        p.box(0xA0554B, 0, 0.116, 0, 0.023, 0.002, 0.324, linen)
        p.box(0xA0554B, 0, 0.117, -0.016, 0.385, 0.002, 0.026, linen)
        for k in (-1, 1):
            p.box(0xA0554B, 0.194 * k, 0.059, -0.016, 0.004, 0.117, 0.026, linen)
    for k in (-1, 1):
        b.part(
            "loop", 0xBD584C, 0.045 * k, 0.267, -0.014, 0.105, 0.018, 0.042, linen, roll=0.545 * k, tilt=1.06
        )
        b.box(0xAD5741, k * 0.061, 0.237, 0.034, 0.132, 0.005, 0.017, linen, yaw=-k * 0.684)
    b.part("orb", 0xAF5344, 0, 0.25, -0.016, 0.035, 0.025, 0.047, linen)
    # Folded lids and open carton. Floor remains visible from above.
    b = s.group("Pack one", (x - 0.688, top, -1.293), -0.071)
    b.box(0xF5E3CE, 0, 0.004, 0, 0.388, 0.006, 0.284, linen)
    for k in (-1, 1):
        b.box(0xFBF1DF, 0, 0.051, k * 0.143, 0.394, 0.1, 0.006, linen)
        b.box(0xEEE6D5, k * 0.193, 0.054, 0, 0.006, 0.105, 0.287, linen)
        b.box(0xECDCC7, k * 0.201, 0.151, 0, 0.004, 0.094, 0.26, linen, roll=-k * 0.16)
    b.edge(0xF4E8D0, 0, 0.235, -0.176, 0.397, 0.282, 0.005, linen, tilt=-0.226)
    b.box(0xAA7753, 0, 0.067, 0.147, 0.113, 0.023, 0.002, linen, tier=F)
    b.box(0xC29B6F, 0, 0.024, 0.147, 0.39, 0.006, 0.002, linen)
    tongs(s, x - 0.199, top + 0.002, -1.449, 0.046)
    # Brass hinge and shutter returns alongside the price tickets.
    for k in (-1, 1):
        for j in range(3):
            h = 0.63 + j * 0.267
            s.edge(BRASS, x + k * (span / 2 - 0.023), h - 0.027, -0.973, 0.051, 0.031, 0.048, steel)
            s.box(0x594935, x + k * (span / 2 - 0.023), h - 0.027, -0.947, 0.017, 0.003, 0.004, iron, tier=F)
    for j in range(3):
        s.box(BRASS, x, 0.609 + j * 0.267, -1.65, span - 0.059, 0.023, 0.03, steel)


def furnish(s, meta):
    if s.key == "patisserie":
        gateau(s, meta)
    else:
        dict(records=coffee, parlor=parlor, bakery=loaf_shop)[s.key](s)
