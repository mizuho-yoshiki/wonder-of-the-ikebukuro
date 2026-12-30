"""Thrown stoneware, dispensing counter and two flower shops.
Keep display depths within the measured sills. Positive z points to the street.
"""

from service import *
from random import Random

bays = [
    ("pottery", "letters", 0),
    ("pharmacy", "letters", 10),
    ("bouquet", "upper", 20),
    ("flowers", "food", 30),
]
views = {
    "teabowl": ((1.258, -0.315, 1.483), (1.977, 0.439, 0.987), 44),
    "glaze": ((0.984, 1.615, 1.421), (1.675, 2.894, 1.51), 34),
    "pills": ((11.377, -0.566, 1.451), (12.168, 0.399, 1.238), 42),
    "consult": ((9.532, 0.476, 1.581), (10.709, 1.599, 1.319), 37),
    "stems": ((18.64, -0.283, 1.553), (18.257, 0.633, 1.08), 38),
    "paper": ((19.732, 0.108, 1.492), (19.344, 1.661, 1.17), 36),
    "pails": ((29.591, -1.479, 1.506), (31.633, -0.598, 0.742), 39),
    "vase": ((30.376, 0.304, 1.568), (31.731, 1.321, 1.134), 36),
}
lamps = (
    [((x + 0.33, 0.705, 2.303), 152, 1.72) for _, _, x in bays]
    + [((x - 0.595, 2.351, 2.197), 123, 1.215) for _, _, x in bays]
    + [((x + 0.487, -1.285, 2.525), 106, 2.181) for _, _, x in bays]
)

SHINO, ORIBE, HAGI, WHITE, FAWN, BIZEN = 0xE1D4B4, 0x4C7860, 0xA9674C, 0xE6E0D9, 0xA89568, 0x6F4638
TILES = [
    ORIBE,
    0xB1C2B3,
    HAGI,
    0x3F4255,
    0x59737B,
    FAWN,
    SHINO,
    0x745137,
    0x2C4148,
    0xD9AF80,
    0xBAC1AF,
    0xA78773,
]


def unit(s, x, z, base, w, depth, ys, rgb, trim):
    # Stiles behind the items. y values denote the *top* surface of each shelf.
    high = max(ys) + 0.04
    for sign in (-1, 1):
        s.box(
            trim,
            x + sign * (w * 0.5 - 0.024),
            base + (high - base) / 2,
            z - depth * 0.5 + 0.024,
            0.048,
            high - base,
            0.048,
            iron,
        )
    s.box(rgb, x, base + (ys[0] - base) / 2, z, w - 0.028, ys[0] - base, depth - 0.04, oak)
    for level in ys:
        s.edge(rgb, x, level - 0.014, z, w, 0.028, depth, oak)
        if level > ys[0]:
            for sign in (-1, 1):
                s.box(
                    trim,
                    x + sign * (w * 0.5 - 0.024),
                    level - 0.042,
                    z - 0.021,
                    0.032,
                    0.029,
                    depth - 0.055,
                    iron,
                    tier=F,
                )


def fired(s, x, y, z, i, d, n=1):
    # Each vessel has a raw-clay foot and a turned edge. Same profile, different firing.
    r = s.group("Kiln series " + str(i), (x, y, z), 0.214 * i)
    profile = "plate" if i % 4 == 0 else "cup" if i % 3 == 0 else "bowl"
    h = d * {"plate": 0.177, "bowl": 0.409, "cup": 0.961}[profile]
    glaze = TILES[i % len(TILES)]
    r.disc(0xBF966D, 0, 0.0055, 0, d * (0.62 if profile == "cup" else 0.434), 0.011, tile, tier=F)
    for k in range(n):
        v = 0.01 + h * k * 0.33
        r.part(profile, glaze, 0, v + h / 2, 0, d, h, d, china)
        r.part("loop", BIZEN if i % 2 else WHITE, 0, v + h - 0.001, 0, d, 0.004, d, china, tier=F)
    if profile == "cup" and i % 2:
        r.part(
            "loop",
            glaze,
            d * 0.48,
            0.011 + h * 0.55,
            0,
            d * 0.441,
            d * 0.087,
            h * 0.611,
            china,
            tilt=pi * 0.5,
            tier=F,
        )
    r.shadow(0, 0.0009, 0, d * 0.821, d * 0.595, tier=F)


def stoneware(s):
    # Narrow stepped timber stand by the glass, and clear table behind it for wrapping.
    unit(s, 1.816, -0.446, 0.0685, 1.852, 0.433, [0.571, 0.913], 0x885037, CHAR)
    for i, x in enumerate([1.063, 1.415, 1.74, 2.045, 2.348, 2.541]):
        fired(s, x, 0.571, -0.412, i + 4, [0.282, 0.22, 0.143, 0.221, 0.23, 0.106][i], 1 + i % 2)
    q = s.group("Paulownia gift box", (1.206, 0.913, -0.484), -0.156)
    q.box(0xCA9E5E, 0, 0.061, 0, 0.44, 0.122, 0.271, oak)
    q.edge(0xD4B17B, 0, 0.131, 0, 0.449, 0.018, 0.282, oak)
    for x in (-0.129, 0.129):
        q.box(0x4E3840, x, 0.071, 0, 0.014, 0.142, 0.286, linen, tier=F)
        fired(q, x, 0.142, 0.014, 1 if x < 0 else 13, 0.161)
    for i, x in enumerate([1.647, 1.979, 2.287, 2.573]):
        fired(s, x, 0.913, -0.427, [8, 7, 9, 14][i], [0.286, 0.201, 0.106, 0.199][i], 3 if i == 0 else 1)
        p = s.group("Hand written amount", (x - 0.064, 0.913, -0.267), -0.15, tilt=-0.262, tier=F)
        p.box(SHINO, 0, 0.022, 0, 0.085, 0.045, 0.005, linen)
        for j in range(4):
            p.box(BIZEN, -0.021 + 0.014 * j, 0.023, 0.004, 0.005, 0.011 + j % 3 * 0.003, 0.002)
    # Tools on the working side, raw clay samples and glaze tiles reachable from the potter's aisle.
    unit(s, 0.061, -3.061, 0.0685, 5.253, 0.438, [0.793, 1.181, 1.565, 1.968], 0x93644A, 0x51413A)
    for row, y in enumerate([0.793, 1.181, 1.565, 1.968]):
        for i in range(10):
            if row in (1, 2) and 6 <= i <= 9:
                continue
            x = -2.313 + i * 0.518
            if (i + row) % 3 == 1:
                s.part("jar", TILES[(i + 3 * row) % 12], x, y + 0.126, -3.051, 0.205, 0.252, 0.205, china)
                s.disc(CHAR, x, y + 0.252, -3.051, 0.143, 0.003, 0, tier=F)
            else:
                fired(s, x, y, -3.032, i + 5 * row, 0.202 + (i % 3) * 0.025, 1 if (i + row) % 2 else 2)
    for j in range(2):
        panel = s.group("Glaze trials", (1.574, 1.181 + j * 0.384, -3.106), tilt=-0.198)
        panel.box(0x523D2F, 0, 0.17, 0, 1.792, 0.34, 0.032, oak)
        for k in range(12):
            x = (k - 5.5) * 0.144
            panel.edge(TILES[(k + 5 * j) % 12], x, 0.192, 0.023, 0.112, 0.21, 0.016, china)
            panel.box(HAGI, x, 0.106, 0.033, 0.097, 0.036, 0.005, tile, tier=F)
            panel.box(WHITE, x, 0.048, 0.02, 0.079, 0.033, 0.006, tier=F)
    p = s.group("Fitting and wrapping", (2.266, 1.093, -1.613), 0.064)
    for i in range(4):
        p.box(0xD6BC86, 0, 0.006 + 0.009 * i, 0, 0.554, 0.012, 0.397, linen, 0.031 * i)
    p.part("cup", 0x664029, -0.454, 0.062, 0.094, 0.119, 0.124, 0.119, china)
    for i in range(6):
        a = i * tau / 6
        p.bar(
            0xDDA766,
            (-0.454, 0.025, 0.094),
            (-0.454 + 0.082 * cos(a), 0.186 + i * 0.018, 0.094 + 0.07 * sin(a)),
            0.012,
            oak,
            tier=F,
        )
    fired(s, 0.573, 1.093, -1.554, 10, 0.221)
    fired(s, 0.903, 1.093, -1.611, 7, 0.184, 2)


def otc_row(s, x, y, z, count, k, detailed):
    rack = s.group("Self care " + str(k), (x, y, z))
    hues = [0x247F8D, 0xE78867, 0xA5BA55, 0x184D84]
    for j in range(count):
        n = (j // 3 + k) % 4
        h = 0.175 + 0.021 * n
        w = 0.122 if detailed else 0.166
        u = (j - (count - 1) * 0.5) * (w + 0.009)
        v = 0.014 if j % 4 == 2 else 0
        rack.box(0xE8EBE0 if n != 1 else 0xF8E2CF, u, h * 0.5, v, w, h, 0.081)
        if detailed:
            rack.ticket(
                (712 + n * 75, 384, 75, 119), u, h * 0.5, v + 0.0415, w - 0.002, h - 0.005, kind=ink, tier=F
            )
            if j % 3 == 0:
                rack.box(IVORY, u, -0.013, 0.173, 0.105, 0.041, 0.009, tier=F)
                rack.box(0x548982, u, -0.008, 0.179, 0.071, 0.012, 0.002, tier=F)
        else:
            rack.box(hues[n], u, h * 0.67, v + 0.042, w - 0.015, 0.033, 0.003, tier=F)


def meds(s):
    unit(s, 2.259, -0.46, 0.0685, 1.521, 0.34, [0.505, 0.851, 1.182], 0xC1C9C9, 0x6D7675)
    for j, y in enumerate([0.505, 0.851, 1.182]):
        otc_row(s, 2.222, y, -0.46, 10 if j != 1 else 9, j, True)
        s.box(0x448979, 2.259, y - 0.01, -0.282, 1.521, 0.023, 0.013, iron)
    # Keep the one-customer-wide approach and the aisle along the entire desk open.
    unit(s, 0.193, -3.061, 0.0685, 5.417, 0.438, [0.915, 1.232, 1.549, 1.866, 2.183], 0xDADCD5, 0x939C9D)
    for j, y in enumerate([0.915, 1.232, 1.549, 1.866]):
        otc_row(s, -1.156, y, -3.019, 14, j, False)
        for k in range(5):
            x = 0.458 + 0.517 * k
            s.edge(0x949D98, x, y + 0.133, -3.037, 0.494, 0.266, 0.333, iron)
            s.box(0xD3DBCF, x, y + 0.129, -2.867, 0.485, 0.251, 0.022)
            s.edge(0x6A7774, x, y + 0.138, -2.848, 0.207, 0.066, 0.021, steel, tier=F)
            s.box(WHITE, x, y + 0.138, -2.836, 0.172, 0.043, 0.005, tier=F)
    for k, x in enumerate((0.34, 1.722)):
        t = s.group("Customer side handoff " + str(k + 1), (x, 1.093, -1.551))
        c = [0xA8CEBF, 0xCCDCE3][k]
        t.edge(c, 0, 0.01, 0, 0.388, 0.02, 0.246, plastic)
        for sign in (-1, 1):
            t.box(c, 0.184 * sign, 0.024, 0, 0.019, 0.027, 0.247, plastic)
            t.box(c, 0, 0.024, 0.112 * sign, 0.365, 0.027, 0.022, plastic)
        if not k:
            t.box(0xEAE7D7, 0.008, 0.022, 0.005, 0.219, 0.005, 0.147, linen, 0.098, tier=F)
            t.bar(0x2A4853, (-0.124, 0.028, -0.067), (-0.129, 0.028, 0.081), 0.011, plastic, tier=F)
    # Modesty panels between consultations, mounted on broad feet. Recess the lamp cable in a return.
    for x in (0.912, 2.568):
        s.edge(0xC1D2D4, x, 1.387, -1.693, 0.033, 0.588, 0.555, plastic)
        s.box(SILVER, x, 1.108, -1.693, 0.102, 0.031, 0.557, iron)
        s.box(0x4E9F97, x, 1.667, -1.693, 0.038, 0.031, 0.548)
    pc = s.group("Dispensary terminal", (2.179, 1.093, -1.758), -0.324)
    pc.edge(0x4A5157, 0, 0.014, 0, 0.273, 0.028, 0.161)
    pc.box(0x62625F, 0, 0.148, 0, 0.07, 0.265, 0.062)
    pc.edge(0x28373D, 0, 0.266, 0, 0.409, 0.283, 0.043, plastic, tilt=-0.062)
    pc.box(0x6B989E, 0, 0.266, -0.023, 0.376, 0.254, 0.004, enamel, tilt=-0.062, tier=F)
    # Small waiting bench across the entrance in the fixed left window, clear of the sliding leaves.
    seat = s.group("Indigo waiting bench", (-2.678, 0.0685, -1.06), pi * 0.5)
    for u in (-0.465, 0.465):
        for v in (-0.152, 0.152):
            post(seat, 0x615A56, u, 0.191, v, 0.03, 0.382, steel)
            seat.disc(CHAR, u, 0.013, v, 0.049, 0.026)
        seat.bar(0x484843, (u, 0.33, -0.155), (u, 0.716, -0.274), 0.029)
    seat.box(0x5A6669, 0, 0.354, 0, 1.132, 0.036, 0.405, iron)
    for u in (-0.301, 0.301):
        seat.part("cushion", 0x557385, u, 0.418, 0, 0.594, 0.096, 0.467, linen)
        seat.part("cushion", 0x688293, u, 0.685, -0.208, 0.594, 0.361, 0.089, linen, tilt=-0.139)


# A compact folded leaf and two whorls. Silhouettes survive a very oblique walk
# past the plinths, without an alpha-tested quad for every stem.
def pressed():
    if "vein" in models:
        return
    m = bpy.data.meshes.new("vein")
    verts = [
        (0, 0, -0.5),
        (0.47, 0.128, -0.14),
        (0.298, 0.17, 0.211),
        (0, 0.264, 0.5),
        (-0.32, 0.141, 0.207),
        (-0.46, 0.116, -0.142),
        (0, -0.5, -0.09),
        (0, -0.426, -0.097),
    ]
    ring = list(range(6))
    m.from_pydata(verts, [], [(k, (k + 1) % 6, 6) for k in ring] + [((k + 1) % 6, k, 7) for k in ring])
    m.update()
    models["vein"] = m
    for name, petals, tall in [("corolla", 7, 0.073), ("rose", 5, 0.277)]:
        m = bpy.data.meshes.new(name)
        n = petals * 2
        verts = []
        for i in range(n):
            a = i * tau / n
            r = 0.301 if i % 2 else 0.497
            verts.append((r * cos(a), r * sin(a), 0.497 if i % 2 == 0 else 0.133))
        for i in range(n):
            a = i * tau / n
            verts.append((0.233 * cos(a), 0.233 * sin(a), -0.241))
        verts.extend([(0, 0, tall), (0, 0, -0.497)])
        faces = []
        for i in range(n):
            j = (i + 1) % n
            faces.extend([(i, j, n * 2), (j, i, n + i, n + j), (n + j, n + i, n * 2 + 1)])
        m.from_pydata(verts, [], faces)
        m.update()
        m.polygons.foreach_set("use_smooth", [True] * len(m.polygons))
        models[name] = m


SUN = (0xD78634, 0xFFD080, 0xF5BE41)
MAUVE = (0xE26E8C, 0xEAAFAE, 0xC95776)
CHALK = (0xCACEC1, 0xF4EDD8, 0xECE6C1)
BLUES = (0x8C84BA, 0x665792, 0xC9C5CF)
VELVET = (0xB92542, 0xAF3744, 0xDA635E)
VERDANT = (0x326745, 0x648849, 0x8EA243, 0x344624)


def bunch(s, x, y, z, tone, n, h=0.6, spread=0.187, wrap=False, terra=False):
    # Every stem anchors inside the pail. Rotating the whole group never
    # changes the plane at which the vessel bears on the table.
    seed = int(529 * x + 117 * y + 191 * z)
    rng = Random(seed)
    b = s.group("Cut bunch " + str(seed), (x, y, z), rng.uniform(-0.3, 0.3))
    p = 0.261 if not terra else 0.195
    d = 0.316 if n > 5 else 0.24
    material = tile if terra else steel
    col = 0xB75E42 if terra else rng.choice((0x5D6662, 0x4B5340, 0x999C8E, 0x5E6467))
    b.part("cup", col, 0, p / 2, 0, d, p, d, material)
    b.disc(0x453623 if terra else 0x1E2921, 0, p - 0.023, 0, d * 0.867, 0.008)
    b.shadow(0, 0.001, 0, d, d * 0.74, tier=F)
    if not terra:
        b.part("loop", SILVER, 0, p - 0.004, 0, d, 0.008, d, steel, tier=F)
    if wrap:
        b.part("cup", 0xC59D70, 0, p + 0.039, 0, 0.231, 0.272, 0.231, linen)
        b.part("loop", 0xB24C51, 0, p + 0.036, 0, 0.211, 0.023, 0.211, linen, tier=F)
    for j in range(n):
        angle = 2.39996 * j
        px = rng.uniform(0.58, 1) * spread if j else 0
        high = h * rng.uniform(0.843, 1.056) if j else h * 1.132
        f = b.group("Stem", (0, p - 0.04, 0), angle)
        span = high - p + 0.04
        f.bar(VERDANT[j % 4], (0, 0, 0), (0, span, px), 0.009, 0)
        for k, q in enumerate((0.394, 0.697)):
            a = 0.401 if k == 1 else 0.219
            v = span * q
            leaf = f.group("Spray", (0, v, px * q), -0.756 if k else 0.916, tilt=0.991 - a)
            length = rng.uniform(0.105, 0.211)
            leaf.part(
                "vein",
                VERDANT[(j + k) % 4],
                0,
                length * 0.47,
                0,
                0.043 + length * 0.191,
                length,
                0.064,
                0,
                tier=F if k else H,
            )
        if tone is None:
            f.part("vein", VERDANT[j % 4], 0, span, px, 0.083, 0.226, 0.069, 0, tilt=0.247)
            continue
        head = f.group("Flower", (0, span, px), tilt=rng.uniform(0.183, 0.891))
        w = rng.uniform(0.087, 0.139)
        head.part(
            "rose" if tone in (VELVET, MAUVE) else "corolla",
            tone[j % 3],
            0,
            0,
            0,
            w,
            0.076 if tone in (VELVET, MAUVE) else 0.054,
            w,
            linen,
            yaw=angle,
        )
        head.part("post", 0x9C5026 if tone is SUN else 0xF7CF73, 0, 0.021, 0, 0.029, 0.021, 0.029, 0, tier=F)


def scissors(s, x, y, z):
    t = s.group("Shears and spool", (x, y, z), -0.419, tier=F)
    for k in (-1, 1):
        t.part("loop", 0x812234, k * 0.027, 0.009, 0, 0.063, 0.016, 0.076)
        t.bar(STONE, (k * 0.026, 0.008, -0.033), (-k * 0.019, 0.009, -0.156), 0.015, iron)
    t.disc(BRASS, 0, 0.015, -0.104, 0.026, 0.008, steel)
    t.disc(0x7C4D33, -0.166, 0.044, 0, 0.118, 0.088, linen)
    t.part("loop", 0xEBD7AA, -0.166, 0.086, 0, 0.116, 0.013, 0.116, linen)
    t.disc(0x503327, -0.166, 0.088, 0, 0.046, 0.005)


def garden(s):
    pressed()
    # 747 mm between the front pedestals and the edge of the wrapping
    # desk. Work past the planters on either side without ducking.
    desk = s.group("Wrapping counter top", (0, 0, -0.37))
    for x in (-1.854, 1.722, 2.538):
        t = s.group("Plinth", (x, 0.065, -0.493))
        t.box(0x48634E, 0, 0.243, 0, 0.684, 0.486, 0.542, oak)
        t.edge(0xA38153, 0, 0.49, 0, 0.714, 0.046, 0.559, oak)
    for x, tone in [(-1.854, CHALK), (1.722, MAUVE), (2.538, VELVET)]:
        bunch(s, x, 0.578, -0.48, tone, 8, 0.646 if tone is CHALK else 0.735, 0.207, True)
    bunch(s, 2.642, 0.7195, -1.34, BLUES, 5, 0.689, 0.203)
    bunch(s, 3.294, 0.7195, -1.598, CHALK, 4, 0.729, 0.184)
    bunch(s, 2.014, 0.7195, -1.657, None, 6, 0.84, 0.194, terra=True)
    # The rail above is tied to the shop soffit, not to the leaves.
    for i, x in enumerate([1.812, 2.531, 3.238]):
        y = 1.711 + (i % 2) * 0.154
        bunch(s, x, y, -1.017, None, 4, 0.543, 0.211, terra=True)
        for k in range(3):
            a = k * tau / 3
            s.bar(
                0x55483B,
                (x, y, -1.017),
                (x + 0.135 * cos(a), y + 0.223, -1.017 + 0.135 * sin(a)),
                0.011,
                linen,
            )
            s.bar(
                0xBA9968,
                (x + 0.135 * cos(a), y + 0.223, -1.017 + 0.135 * sin(a)),
                (x, 2.621, -1.017),
                0.009,
                linen,
            )
        post(s, 0x645344, x, 2.761, -1.017, 0.021, 0.313)
    for j in range(6):
        desk.box(
            0xCFA568 if j % 3 else SHINO,
            -0.92,
            1.056 + 0.006 * j,
            -1.502,
            0.877,
            0.007,
            0.486,
            linen,
            yaw=-0.074 + 0.022 * j,
        )
    scissors(desk, -0.216, 1.053, -1.49)
    bunch(desk, -1.518, 1.053, -1.49, MAUVE, 4, h=0.565, spread=0.144)
    r = desk.group("Wrapping rolls", (0.311, 1.053, -1.71))
    r.part("cup", 0x554934, 0, 0.129, 0, 0.235, 0.258, 0.235, oak)
    for j, c in enumerate((0xE3C19E, WHITE, 0xBFE1DE, 0xF8D2D1)):
        a = pi * 0.5 * j
        length = 0.463 + j * 0.039
        r.disc(c, 0.052 * cos(a), 0.058 + length / 2, 0.052 * sin(a), 0.07, length, linen)
        r.disc(0x705236, 0.052 * cos(a), 0.059 + length, 0.052 * sin(a), 0.039, 0.003, oak, tier=F)


def street_stand(s):
    pressed()
    for i, x in enumerate([-2.352, -1.65, 0.807, 1.538, 2.266, 2.995]):
        y = 0.454 if 1.1 < x < 2.6 else 0.237
        bunch(
            s,
            x,
            y,
            0.463,
            (None, BLUES, VELVET, CHALK, SUN, MAUVE)[i],
            7 + i % 3,
            [0.91, 0.702, 0.773, 0.64, 0.864, 0.738][i],
            0.208,
            i in (1, 3),
            i == 0,
        )
        if x > 0:
            # Back the existing price cards. The stem is screwed to the plinth in front of the bucket.
            s.box(0x644936, x, y + 0.19, 0.713, 0.233, 0.123, 0.016, oak)
            s.box(0xAF854F, x, y + 0.066, 0.71, 0.023, 0.135, 0.018, oak)
    for k, x in enumerate([-3.48, -2.157, -1.485, 0.79, 2.162, 2.793]):
        # Avoid the employee's path and keep a clean end for payment.
        if x < -3.2 or -0.1 < x < 1:
            continue
        bunch(s, x, 0.989, -0.77, [None, CHALK, BLUES, MAUVE, None, VELVET][k], 5, 0.681, 0.173)
    # Two ends of the sales desk are left clear enough for a wrap.
    scissors(s, 1.792, 0.989, -0.651)
    r = s.group("Twine / tags", (-2.922, 0.989, -0.696))
    r.edge(0x966742, 0, 0.038, 0, 0.467, 0.076, 0.359, oak)
    for j, c in enumerate([0x9C7661, 0xB22B46, 0xE4C4A8]):
        x = (j - 1) * 0.137
        r.disc(c, x, 0.134, 0, 0.118, 0.116, linen)
        r.disc(0x563823, x, 0.193, 0, 0.033, 0.002, oak, tier=F)
    for row, y in enumerate([0.3935, 1.1315, 1.8695]):
        for j in range(3):
            cx = -1.81 + j * 1.8
            for k in range(3):
                x = cx + (k - 1) * 0.535
                tint = (0x956346, 0x52705E, 0xBC835A, 0x735440, 0xCED2C2)[(j + k + row * 2) % 5]
                if (2 * j + k + row) % 4 == 0:
                    bunch(s, x, y, -3.147, None, 4, 0.489, 0.162, terra=True)
                else:
                    for z in range(1 + ((j + row + k) % 3)):
                        s.part("cup", tint, x, y + 0.13 + 0.071 * z, -3.148, 0.287, 0.26, 0.287, tile)
    # A high shelf above the pots needs a physical fixing on each side.
    for x in (-3.518, 3.497):
        s.box(0x513725, x, 1.32, -3.363, 0.05, 2.554, 0.114, oak)
    for x in (-2.71, -0.91, 0.89, 2.69):
        for y in [0.36, 1.098, 1.836]:
            s.bar(STONE, (x, y - 0.241, -3.336), (x, y - 0.033, -2.93), 0.023, iron, tier=F)


def furnish(s, meta):
    {"bouquet": garden, "flowers": street_stand, "pottery": stoneware, "pharmacy": meds}[s.key](s)
