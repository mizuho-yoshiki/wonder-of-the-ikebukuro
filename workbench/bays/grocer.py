"""An open stand along the awning, the sake shop and the rice ball counter.
The shutters, door sweep and lamps stay in the matching host shop.
"""

from service import *
from random import Random

bays = [("produce", "names", 0), ("bottles", "names", 10), ("rice", "food", 20)]
views = {
    "crates": ((-1.369, -1.972, 1.62), (0.728, 0.639, 0.802), 33),
    "spring": ((0.201, -0.453, 1.48), (1.554, 0.724, 1.004), 39),
    "labels": ((11.003, -0.781, 1.382), (11.997, 0.481, 0.714), 38),
    "tray": ((8.412, -0.2, 1.44), (7.935, 0.754, 1.318), 36),
    "musubi": ((20.699, -0.769, 1.492), (19.173, 0.557, 1.235), 38),
    "wrapping": ((20.414, 0.254, 1.615), (20.134, 2.671, 1.172), 36),
}
lamps = (
    [((x + 0.33, 0.705, 2.303), 152, 1.72) for _, _, x in bays]
    + [((x - 0.595, 2.351, 2.197), 123, 1.215) for _, _, x in bays]
    + [((x + 0.487, -1.285, 2.525), 106, 2.181) for _, _, x in bays]
)

TEAL, PINE, PALE, SPRUCE, KRAFT = 0x12665A, 0xB78855, 0xD7AB75, 0x41652D, 0xB27B42


def pallet(b, w, h, d):
    # Moulded HDPE carrier, side runners, inset handle with a real opening.
    b.box(0x1C5144, 0, h * 0.45, 0, w - 0.022, h * 0.59, d - 0.031)
    for t in (-1, 1):
        z = t * (d - 0.014) / 2
        b.box(TEAL, 0, h * 0.076, z, w, h * 0.152, 0.014, plastic)
        b.box(TEAL, 0, h - 0.017, z, w, 0.034, 0.014, plastic)
        for k in (-1, 1):
            b.box(TEAL, k * (w / 4 + 0.042), h - 0.049, z, w / 2 - 0.084, 0.046, 0.015, plastic)
        for i in range(7):
            b.box(TEAL, w * (i - 3) * 0.161, h * 0.438, z, 0.019, h * 0.62, 0.026, plastic, tier=F)
        b.box(TEAL, (w / 2 - 0.012) * t, h / 2, 0, 0.024, h, d, plastic)
    b.box(0x185446, 0, h - 0.01, 0, w - 0.024, 0.02, d - 0.032, plastic)


def crate(b, w, d, n):
    # The low front shows a second row. Corner risers transfer the load
    # to the slatted bottom. Each strip stops at the side return.
    b.box(0x72422A, 0, -0.012, 0, w, 0.024, d, oak)
    b.box(0xA37A4E, 0, 0.001, 0, w - 0.029, 0.003, d - 0.034, linen)
    for j in (-1, 1):
        b.box(PINE, (w / 2 - 0.01) * j, 0.065, 0, 0.02, 0.13, d, oak)
        for k in range(1 if j == 1 else 2):
            b.box(
                PALE if k == 1 or n % 2 else PINE,
                0,
                0.034 + 0.069 * k,
                j * (d / 2 - 0.009),
                w - 0.04,
                0.065,
                0.018,
                oak,
            )
        for k in (-1, 1):
            u, z = (w / 2 - 0.034) * k, (d / 2 - 0.031) * j
            b.box(PALE, u, 0.072, z, 0.026, 0.144, 0.027, oak)
            b.box(0x665744, u, 0.043, j * (d / 2 + 0.001), 0.009, 0.007, 0.004, steel, tier=F)
    x = (-1 if n % 3 else 1) * w * 0.247
    b.box(0x60564C, x, 0.021, d / 2 + 0.007, 0.129, 0.081, 0.012, plastic)
    b.ticket(((n % 4) * 120, 944, 120, 72), x, 0.022, d / 2 + 0.014, 0.12, 0.072, kind=ink, tier=H)


def shapes():
    if "orchard" in models:
        return
    for title, turn in [
        (
            "orchard",
            [
                (0.169, -0.5),
                (0.322, -0.392),
                (0.459, -0.122),
                (0.49, 0.182),
                (0.414, 0.391),
                (0.234, 0.49),
                (0.089, 0.414),
            ],
        ),
        (
            "aubergine",
            [(0.166, -0.5), (0.371, -0.411), (0.497, -0.253), (0.467, 0.046), (0.321, 0.303), (0.178, 0.491)],
        ),
        ("onionblade", [(0.477, -0.5), (0.5, -0.282), (0.388, 0.032), (0.21, 0.347), (0.029, 0.495)]),
    ]:
        m = bpy.data.meshes.new(title)
        lathe(m, turn, 7 if title == "onionblade" else 10)
        if title == "onionblade":
            # Long flexible leaf with the midrib bent away from the base.
            for v in m.vertices:
                v.co.x *= 0.59
            for v in m.vertices:
                v.co.x += 0.324 * (v.co.z + 0.5) ** 2
        m.update()
        models[title] = m


def fruit(b, count, cols, w, d, n):
    rng = Random(31 + n)
    tones = [
        (0xAA2821, 0xD84A26, 0xA52A23),
        (0xD5BC4E, 0xC5C348, 0xBDA93D),
        (0xDA7A19, 0xF99817, 0xF4A01D),
        (0xB77440, 0xA66937, 0xDD9A43),
        (0x6D9240, 0x87A35B, 0x9AAB5B),
        (0x572335, 0x432435, 0x5D3448),
    ][n % 6]
    for i in range(count):
        if i in (5 + n % 3, 14 - n % 2) and n % 3 != 1:
            continue
        r, c = divmod(i, cols)
        x = (c + 0.5 - cols / 2) * (w - 0.087) / cols + rng.uniform(-0.008, 0.008)
        z = (r + 0.5 - count / cols / 2) * (d - 0.058) / (count / cols) + rng.uniform(-0.007, 0.007)
        h = (w - 0.141) / cols * rng.uniform(0.856, 1.036)
        if n % 6 in (4, 5):
            h *= 0.939
        y = h * (0.47 if n % 6 == 2 else 0.5)
        if n % 6 == 5:
            g = b.group("Aubergine", (x, 0.053, z), yaw=rng.uniform(-0.29, 0.29))
            g.part("aubergine", rng.choice(tones), 0, 0, 0, 0.095, 0.144, 0.099, enamel, tilt=pi / 2)
            g.part("cup", 0x545533, 0, 0, 0.059, 0.049, 0.024, 0.049, 0, tilt=-pi / 2, tier=F)
            continue
        form = "orchard" if n % 6 in (0, 1) else "orb"
        b.part(form, rng.choice(tones), x, y + 0.003, z, h, 2 * y, h * 0.993, enamel, yaw=i * 2.174)
        if n % 6 in (0, 1, 4):
            b.box(0x51311C, x, 2 * y + 0.002, z, 0.007, 0.026, 0.006, oak, roll=0.25, tier=F)
            if i % 3 == 1:
                b.part(
                    "orb", SPRUCE, x - 0.012, 2 * y + 0.01, z, 0.038, 0.007, 0.017, linen, roll=-0.2, tier=F
                )


def market(s):
    shapes()
    # Aisle from the sliding door to the back has 1.04 m clear. There is
    # a step down in the display beside the paper bags, not four identical rows.
    for r, step in enumerate((0.331, 0.533, 0.72)):
        for j in range(4):
            if j == 3 and r > 0:
                continue
            x, z = j * 0.807 - 0.552, -0.27 - r * 0.461
            p = s.group("Carrier %d-%d" % (r, j), (x, 0.068, z))
            pallet(p, 0.709, 0.239, 0.396)
            if r:
                p.box(0x775033, 0, 0.239 + 0.5 * (step - 0.331), 0, 0.685, step - 0.331, 0.391, oak)
            # Neighbouring boxes sit closely; never rotate through each other.
            q = s.group("Open box %d-%d" % (r, j), (x, step, z), 0.018 * cos(j * 4 + r))
            n = (r * 2 + j) % 6
            crate(q, 0.776, 0.399, n)
            cols = 4 if n in (4, 5) else 6
            fruit(q, cols * (2 if cols == 4 else 3), cols, 0.776, 0.399, n)
    # The back of the table is a real packing surface, not floating fruit.
    s.box(0x584338, 0.575, 0.486, -1.773, 3.136, 0.836, 0.578, oak, tier=E)
    s.edge(PINE, 0.572, 0.921, -1.765, 3.182, 0.039, 0.575, oak)
    a = s.group("Counter scales", (-0.639, 0.941, -1.777), 0.06)
    a.edge(MILK, 0, 0.063, 0, 0.352, 0.126, 0.338, enamel)
    a.edge(CHAR, 0, 0.059, 0.17, 0.265, 0.066, 0.022, plastic)
    a.box(0x7FDEA5, 0, 0.064, 0.182, 0.141, 0.016, 0.003, bulb, tier=F)
    post(a, CHAR, 0, 0.14, 0, 0.139, 0.041)
    a.edge(SILVER, 0, 0.16, 0, 0.371, 0.025, 0.304, steel)
    packing(s, 0.281, 0.941, -1.869)
    # Worn board, folded cartons and projecting fruit labels across
    # the back of the stall. Keep low objects away from the clerk.
    s.box(0x5A4027, 0.179, 1.827, -3.001, 4.396, 0.565, 0.074, oak, tier=E)
    for i in range(4):
        x = -1.366 + i * 1.017
        q = s.group("Handbill", (x, 1.821, -2.953), 0.009 * (i - 1.5), 0, 0.035 * sin(2 * i))
        q.box(PALE, 0, 0, 0, 0.774, 0.404, 0.016, linen)
        q.ticket((1456 + 146 * i, 944, 136, 72), 0, 0, 0.009, 0.754, 0.399, kind=ink)
        q.box(CHAR, -0.002, 0.21, 0.003, 0.115, 0.044, 0.025, steel, tier=F)
    for k in range(4):
        u = -1.713 + 1.078 * k
        s.box(PINE, u, 2.31, -2.886, 1.054, 0.058, 0.313, oak)
        for j in range(2 if k != 2 else 1):
            c = s.group("Empty carton", (u + 0.477 * j - 0.224, 2.339, -2.891), 0.041 * cos(k + j))
            c.box(0xBC8654, 0, 0.139, 0, 0.455, 0.278, 0.288, linen)
            c.box(0x7F592D, 0, 0.123, 0.144, 0.421, 0.031, 0.004, linen)
            c.box(0xFFE6BE, -0.131, 0.18, 0.147, 0.088, 0.058, 0.004, linen)
            for a in (-0.18, 0.151):
                c.box(0xD7C6A3, a, 0.139, 0.149, 0.011, 0.278, 0.002, linen, tier=F)
        for a in (-0.437, 0.437):
            s.bar(CHAR, (u + a, 2.098, -3.024), (u + a, 2.287, -2.778), 0.027, iron)
    # Separate leek tubs beside the stepped wooden boxes.
    for k in (0, 1):
        x = 1.821 + 0.401 * k
        tub = s.group("Leek tub", (x, 0.068, -0.764 - 0.21 * k), -0.128)
        tub.part("cup", 0x333336 if k else PINE, 0, 0.181, 0, 0.392, 0.362, 0.392, plastic if k else oak)
        for y in (0.057, 0.293):
            tub.part("loop", 0x665039, 0, y, 0, 0.339 + 0.13 * y, 0.029, 0.339 + 0.13 * y, iron)
        for j in range(6 if not k else 4):
            a = j * 2.4
            u, v = cos(a) * 0.107, sin(a) * 0.092
            h = 0.559 + (j % 3) * 0.099 + (0.186 if not k else 0)
            t = tub.group("Bunch", (u, 0.034, v), a, 0.083 * cos(a), -0.137 * sin(a))
            post(t, 0xDDD7AC, 0, h * 0.45, 0, 0.042, h * 0.88, linen)
            post(t, 0x96A35C, 0, 0.851 * h, 0, 0.043, h * 0.117, linen)
            for d in (-1, 0, 1):
                leaf = t.group(
                    "Top foliage", (0, h * 0.833, 0), yaw=0.493 * d, tilt=0.128 * cos(j + d), roll=0.202 * d
                )
                length = h * (0.58 + 0.119 * sin(j * 2 + d))
                leaf.part(
                    "onionblade",
                    (0x668932, 0x3A702F, 0x40744D)[d + 1],
                    0,
                    length * 0.5,
                    0,
                    0.037,
                    length,
                    0.03,
                    linen,
                )
            for a in (-1, 1):
                sprig = t.group(
                    "Outer", (0, 0.8 * h, 0), yaw=pi * 0.35, tilt=0.119 * a, roll=0.344 * a, tier=F
                )
                sprig.part("onionblade", 0x87A041, 0, 0.164, 0, 0.028, 0.338, 0.019, linen)
            post(t, 0x335689, 0, h * 0.613, 0, 0.049, 0.031, plastic, tier=F)
        for j in (-1, 1):
            tub.part("loop", INOX, j * 0.181, 0.284, 0, 0.089, 0.012, 0.093, steel, roll=pi / 2, tier=F)


def packing(s, x, y, z):
    bags = s.group("Folded kraft stock", (x, y, z), -0.118)
    for j in range(4):
        bags.edge(
            (0xBE935C, 0xDFB984)[j % 2], 0, 0.007 + j * 0.014, 0, 0.325, 0.014, 0.238, linen, yaw=0.014 * j
        )
    bags.box(0xEFE0BF, 0.047, 0.057, 0, 0.038, 0.002, 0.249, linen)


def tongs(s, x, y, z, angle, span=0.24):
    b = s.group("Tongs", (x, y, z), angle, tier=F)
    for k in (-1, 1):
        b.bar(SILVER, (-span * 0.5, 0.015, 0.009 * k), (span * 0.34, 0.015, 0.035 * k), 0.013, steel)
        b.part(
            "plate", INOX, span * 0.371, 0.015, 0.034 * k, span * 0.231, 0.016, 0.036, steel, tilt=0.407 * k
        )
    b.part("loop", SILVER, -0.5 * span, 0.015, 0, 0.028, 0.013, 0.028, steel)


def counter(s):
    # Stepped runners for the individually removable cypress trays.
    for i in range(4):
        x = -1.703 + 0.614 * i
        b = s.group("Battens", (x, 0, -0.147))
        b.box(0x854729, 0, 1.137, -0.409, 0.498, 0.072, 0.045, oak)
        b.box(PALE, 0, 1.453, -0.422, 0.562, 0.016, 0.096, oak)
        # Push-through riser and pull loops face the staff only.
        for k in (-1, 1):
            b.box(PINE, k * 0.197, 1.012, 0, 0.018, 0.015, 0.23, oak)
            b.edge(BRASS, k * 0.113, 1.137, -0.439, 0.012, 0.02, 0.028, steel, tier=F)
            b.edge(PINE, k * 0.286, 1.227, 0.162, 0.013, 0.442, 0.013, oak, tier=F)
        b.box(BRASS, 0, 1.135, -0.453, 0.234, 0.018, 0.011, steel, tier=F)
    # Wrapping return, with an empty centre for folding and handing over.
    s.box(0x775338, -1.618, 0.527, -0.984, 0.825, 0.916, 0.65, oak)
    s.edge(PALE, -1.618, 1.009, -0.979, 0.858, 0.047, 0.67, oak)
    packing(s, -1.817, 1.033, -0.922)
    board = s.group("Preparation board", (-1.399, 1.033, -0.917), 0.031)
    board.edge(0xEAD4AB, 0, 0.014, 0, 0.371, 0.028, 0.291, oak)
    tongs(board, 0.017, 0.03, -0.031, 0.104)
    board.edge(0x40351F, 0, 0.027, 0.133, 0.153, 0.005, 0.011, linen)
    for i in range(3):
        x = 1.182 + i * 0.262
        b = s.group("Sheet nori tin", (x, 1.036, -2.621))
        post(b, 0x232D1A, 0, 0.136, 0, 0.199, 0.27, enamel)
        for y in (0.008, 0.267):
            b.disc(BRASS, 0, y, 0, 0.204, 0.01, steel)
        b.disc(0x835132, 0, 0.287, 0, 0.207, 0.028, oak)
        b.box(MILK, 0, 0.141, 0.099, 0.053, 0.172, 0.006, linen)
        for n in range(i + 3):
            b.box(CHAR, 0, 0.183 - n * 0.022, 0.104, 0.018, 0.014, 0.005, linen, tier=F)
    for i in range(2):
        b = s.group("Cooker latch", (-1.524 + 0.57 * i, 1.036, -2.701))
        b.part("loop", STONE, 0, 0.344, 0, 0.482, 0.017, 0.482, steel)
        b.box(IVORY, 0, 0.331, 0.236, 0.107, 0.064, 0.022, enamel)
        b.box(CHAR, 0, 0.335, 0.251, 0.077, 0.023, 0.012, iron, tier=F)
        b.box(VERM, 0.059, 0.226, 0.246, 0.011, 0.009, 0.008, bulb, tier=F)


def cellar(s):
    # Bottle guards. Cork rings touch the bases inside the partitions.
    for side in (-1, 1):
        x = 1.869 + side * 0.534
        b = s.group("Five-bottle box", (x, 0.439, -0.398))
        for j in (-1, 1):
            for k in (0, 1):
                b.box(0x92602C, j * 0.426, -0.119 + 0.147 * k, 0, 0.009, 0.071, 0.292, oak)
            b.box(0x64361B, j * 0.362, 0.052, 0.17, 0.076, 0.251, 0.007, oak)
            for y in (-0.037, 0.14):
                b.box(0xAD9A71, j * 0.352, y, 0.175, 0.015, 0.013, 0.007, iron, tier=F)
        for i in range(4):
            b.box(0xB28044, 0.151 * (i - 1.5), 0.075, -0.003, 0.012, 0.158, 0.213, oak)
        for i in range(5):
            b.part("loop", 0xC3A578, 0.151 * (i - 2), 0.002, 0, 0.129, 0.012, 0.129, linen, tier=F)
        for j in (-1, 1):
            b.box(0xB49B65, j * 0.126, 0.087, 0.174, 0.007, 0.074, 0.006, steel, tier=F)
    for j in (-1, 1):
        b = s.group("Chalice mat", (-2.046 + 0.174 * j, 1.209, -0.736), j * 0.186)
        b.edge(0x744026, 0, 0.002, 0, 0.191, 0.004, 0.182, oak)
        b.part("loop", 0xB4894C, 0, 0.004, 0, 0.159, 0.004, 0.159, steel, tier=F)
        # Bar rail anchored by the existing two wall brackets.
        b = s.group("Polished rail bracket", (-2.046 + 0.746 * j, 0.282, -1.114))
        b.disc(BRASS, 0, 0, 0, 0.061, 0.015, steel, tilt=pi / 2)
        b.disc(BRASS, 0, 0, 0.143, 0.071, 0.014, steel, tilt=pi / 2)
    # Two reusable vertical gift cartons  behind the
    # tasting glasses, at the end of the window counter.
    for j in range(2):
        b = s.group("One-bottle carton", (-2.873 + 0.162 * j, 1.21, -0.943), 0.048)
        b.edge((0x775134, 0x303F4A)[j], 0, 0.187, 0, 0.153, 0.374, 0.146, linen)
        b.box(MILK, 0, 0.192, 0.074, 0.034, 0.237, 0.004, linen)
        for i in range(3):
            b.box(0x46311D, 0, 0.264 - i * 0.036, 0.077, 0.022, 0.017, 0.004, linen, tier=F)
        b.box(BRASS, 0, 0.341, 0, 0.156, 0.013, 0.149, linen)


def furnish(s, meta):
    dict(produce=market, bottles=cellar, rice=counter)[s.key](s)
