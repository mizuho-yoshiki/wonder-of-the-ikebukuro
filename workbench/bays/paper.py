"""A second-hand camera dealer and the used book shop in the passage."""

from service import *

bays = [("film", "south", 0), ("books", "names", 10)]
views = {
    "twin": ((0.574, 0.127, 1.49), (0.98, 0.744, 1.45), 44),
    "lenses": ((2.752, 0.13, 1.295), (2.259, 0.743, 1.02), 32),
    "print": ((-0.98, 0.442, 1.528), (-0.763, 1.231, 1.142), 38),
    "leaves": ((8.997, 0.232, 1.373), (8.262, 0.705, 1.118), 32),
    "folios": ((12.774, 0.116, 1.389), (11.969, 0.672, 1.221), 29),
    "wrap": ((10.121, 1.237, 1.465), (9.279, 1.957, 1.216), 32),
}
lamps = (
    [((x + 0.33, 0.705, 2.303), 152, 1.72) for _, _, x in bays]
    + [((x - 0.595, 2.351, 2.197), 123, 1.215) for _, _, x in bays]
    + [((x + 0.487, -1.285, 2.525), 106, 2.181) for _, _, x in bays]
)


SHALE, LEATHER, RING = 0x272931, 0x2D2121, 0x94958E


# Types 0 SLR, 1 TLR, 2 rangefinder, 3 lens, 4 body, 5 prime.
def barrel(s, x, y, z, r, length, t, short=False):
    def band(c, along, w, b, layer=H, m=iron):
        s.part(
            "post", c, x, y, z + length * along, r * 2 * b, length * w, r * 2 * b, m, tilt=pi / 2, tier=layer
        )

    band(t, 0.465, 0.93, 0.936, E, satin)
    band(RING, 0.101, 0.098, 1)
    band(BLACK, 0.361, 0.247, 1.051)
    band(0xAC6936, 0.561, 0.041, 0.975, F)
    band(LEATHER, 0.707, 0.209, 1.042)
    band(t, 0.915, 0.17, 1.018)
    band(RING, 1, 0.029, 0.89)
    band(0x11191B, 1.019, 0.023, 0.806)
    band(0x254545, 1.036, 0.018, 0.666, H, enamel)
    band(0x1C2830, 1.054, 0.024, 0.491, F, satin)
    s.part(
        "orb",
        0x92ABAE,
        x - r * 0.235,
        y + r * 0.259,
        z + length * 1.07,
        0.21 * r,
        0.109 * r,
        0.004,
        plastic,
        tier=F,
    )
    if not short:
        for j in range(9):
            a = j * tau / 9
            s.box(
                SILVER,
                x + cos(a) * r * 0.946,
                y + sin(a) * r * 0.946,
                z + length * 0.196,
                0.0016,
                0.0016,
                0.005,
                steel,
                tier=F,
            )


def lens(s, i, tint):
    if i in (3, 5):
        s.edge(SHALE, 0, 0.015, 0, 0.092, 0.03, 0.082, plastic)
        barrel(s, 0, 0.058, -0.045, 0.041, 0.11 if i == 3 else 0.08, tint)
        return
    twin = i == 1
    w, h, d = (0.109, 0.159, 0.093) if twin else ((0.138, 0.087, 0.049) if i == 2 else (0.154, 0.094, 0.065))
    s.edge(tint, 0, h * 0.5, 0, w, h, d, steel, tier=E)
    s.edge(BLACK, 0, h * 0.471, 0, w + 0.002, h * 0.717, d + 0.003, satin)
    s.edge(0x272123, 0, h * 0.467, d * 0.5, w * 0.737, h * 0.703, 0.012, linen)
    if twin:
        s.edge(tint, 0, h + 0.006, 0, w - 0.009, 0.012, d - 0.008, iron)
        s.bar(tint, (-0.053, 0.076, 0.002), (-0.067, 0.076, 0.002), 0.037, steel)
        for a in (0.045, 0.113):
            barrel(s, 0, a, d * 0.5 + 0.001, 0.028, 0.046, BLACK, True)
        s.edge(IVORY, 0, 0.15, d * 0.5 + 0.002, 0.064, 0.011, 0.002, china, tier=F)
        return
    if i != 2:
        s.edge(tint, 0, h + 0.006, -0.008, 0.068, 0.029, 0.057, steel)
        s.box(0x181A16, 0, h + 0.019, -0.014, 0.041, 0.008, 0.03, iron)
        s.edge(LEATHER, 0.062, 0.04, 0.026, 0.036, 0.075, 0.045, linen)
    else:
        s.box(0x315356, -0.041, 0.076, 0.025, 0.026, 0.016, 0.002, satin)
        s.box(IVORY, 0.035, 0.077, 0.026, 0.032, 0.016, 0.003, china, tier=F)
    for j in [-1, 1]:
        s.disc(tint, j * 0.052, h + 0.006, 0, 0.024, 0.012, steel)
        s.disc(SHALE, j * 0.052, h + 0.012, 0, 0.018, 0.003, iron, tier=F)
        s.bar(RING, (j * w * 0.47, h * 0.683, -0.004), (j * (w * 0.52 + 0.003), h * 0.683, -0.004), 0.008)
    if i == 4:
        s.disc(RING, 0, 0.044, d * 0.5 + 0.012, 0.064, 0.008, steel, tilt=pi / 2)
        s.disc(SHALE, 0, 0.044, d * 0.5 + 0.019, 0.057, 0.011, satin, tilt=pi / 2)
    else:
        barrel(
            s, -0.006, 0.043, d * 0.5 + 0.005, 0.028 if i == 2 else 0.037, 0.051 if i == 2 else 0.087, BLACK
        )


def paper_tab(s, x, y, z, i):
    c = s.group("Label holder", (x, y, z), tilt=-0.357)
    c.edge(RING, 0, 0.027, 0, 0.122, 0.056, 0.009, iron)
    c.ticket((12 + 284 * i, 240, 268, 136), 0, 0.027, 0.005, 0.114, 0.052, kind=ink, tier=F)
    s.box(SILVER, x, y + 0.002, z - 0.007, 0.113, 0.004, 0.037, steel)


def photo(s):
    # Sellable scale: two rows per shelf. The tier rises behind the price rail.
    for i in range(2):
        y = 0.903 + i * 0.444
        case = s.group("Felt display tray %d" % i, (1.599, y, -0.786))
        case.edge(0x57534A, 0, 0.008, 0, 2.477, 0.016, 0.589, linen, tier=E)
        case.edge(0x534C40, 0, 0.079, -0.153, 2.434, 0.126, 0.24, oak)
        case.box(0x726452, 0, 0.147, -0.153, 2.428, 0.01, 0.237, linen)
        case.box(BRASS, 0, 0.107, -0.031, 2.362, 0.008, 0.006, steel)
        # A missing kit and a separate rear body break up the stocked rows.
        line = ([0, 4, 3, 5, 1, 0, None, 3, 0], [1, 2, 2, 5, 1, 1, 4, 2, 0])[i]
        for k, key in enumerate(line):
            x = (k - 4) * 0.261
            if key is not None:
                lens(
                    case.group("Front %d" % k, (x, 0.016, 0.077), yaw=0.121 * ((k * 5) % 4 - 2)),
                    key,
                    INOX if (i + k) % 3 else SHALE,
                )
                paper_tab(case, x, 0.016, 0.237, key)
            elif i == 0:
                case.disc(BLACK, x, 0.027, 0.081, 0.077, 0.022, satin)
            back = (k * 3 + 1 + i) % 5
            lens(
                case.group("Raised %d" % k, (x + 0.03, 0.152, -0.174), yaw=-0.105 * ((k * 5) % 3 - 1)),
                back,
                INOX if k % 3 else RING,
            )
        for end in [-1, 1]:
            s.box(RING, 1.599 + 1.292 * end, y + 0.196, -1.088, 0.046, 0.447, 0.04, steel)
    # Inspection mat, blower and a sample camera in reach of the shopkeeper.
    mat = s.group("Service bench", (-0.701, 1.042, -1.265))
    mat.edge(0x364745, 0, 0.005, 0, 0.531, 0.01, 0.341, linen)
    lens(mat.group("Checked camera", (-0.073, 0.01, -0.041), yaw=0.41), 0, INOX)
    mat.part("orb", 0x403434, 0.168, 0.05, 0.065, 0.091, 0.081, 0.111, satin)
    mat.bar(VERM, (0.165, 0.051, 0.022), (0.115, 0.047, -0.082), 0.015)
    mat.disc(SHALE, 0.051, 0.016, 0.083, 0.063, 0.011, plastic)
    mat.edge(LEATHER, 0.546, 0.019, -0.039, 0.251, 0.037, 0.337, linen)
    mat.box(IVORY, 0.553, 0.041, -0.013, 0.213, 0.007, 0.281, linen)
    mat.bar(BLACK, (0.451, 0.05, 0.072), (0.531, 0.05, -0.042), 0.007)
    # Wrapped film cartons on a freestanding end fixture, clear of the door.
    rolls = s.group("Film lift", (-1.257, 1.042, -1.228))
    rolls.box(SHALE, 0, 0.199, -0.136, 0.507, 0.397, 0.021, iron)
    for k in range(4):
        y = 0.012 + 0.103 * k
        rolls.box(INOX, 0, y, -0.061, 0.514, 0.018, 0.141, steel)
        for i in range(7):
            style = (i // 2 + k) % 4
            x = -0.21 + 0.07 * i
            rolls.box(
                [0x13573D, 0xDEA228, 0x942520, 0x315069][style],
                x,
                y + 0.042,
                -0.034,
                0.064,
                0.066,
                0.069,
                plastic,
            )
            rolls.ticket(
                (12 + 162 * style, 408, 155, 144), x, y + 0.042, 0.001, 0.064, 0.064, kind=ink, tier=F
            )


COVERS = [0x46564B, 0xAC7C49, 0xAE543C, 0xC8B989, 0x2F3545, 0xE0D2C1, 0x6A4D47, 0xAFA288, 0x6E7976, 0x723939]
PAGES = [0xEBE3C7, 0xCDB88B, 0xEDDCBA, 0xE2D1A6]


def folio(s, x, y, z, k, section):
    c = s.group("Face-out monograph", (x, y, z))
    c.box(0x342724, 0, 0.006, -0.031, 0.182, 0.012, 0.184, oak)
    c.box(0x342724, 0, 0.109, -0.085, 0.107, 0.196, 0.032, oak)
    m = c.group("Cloth cover", (0, 0.011, 0.009), tilt=-0.185)
    m.box(PAGES[k % 4], 0, 0.155, -0.02, 0.216, 0.302, 0.033, linen)
    m.box(COVERS[k % 10], -0.11, 0.155, -0.02, 0.012, 0.312, 0.043, linen)
    m.box(COVERS[k % 10], 0, 0.155, 0.001, 0.233, 0.31, 0.01, linen, tier=E)
    for r in range(2):
        m.box(
            MILK, -0.019 - r * 0.016, 0.268 - r * 0.012, 0.007, 0.143 - 0.032 * r, 0.005, 0.002, linen, tier=F
        )
    if k % 3 == 0:
        m.box(VERM, 0, 0.134, 0.007, 0.148, 0.155, 0.002, satin)
        m.disc(0x31363C, 0, 0.139, 0.01, 0.103, 0.003, satin, tilt=pi / 2)
        m.disc(0xEFE5DD, 0, 0.139, 0.013, 0.031, 0.003, linen, tilt=pi / 2)
    elif k % 3 == 1:
        m.box(0x3C6256, 0, 0.139, 0.007, 0.164, 0.186, 0.002, linen)
        for j in range(6):
            m.box(0xC9AD76, j * 0.024 - 0.06, 0.136, 0.009, 0.014, 0.17 - j * 0.018, 0.002, linen, tier=F)
    else:
        m.box(0x2C475E, 0, 0.128, 0.007, 0.191, 0.133, 0.002, linen)
        m.disc(0xF0C77A, 0.036, 0.158, 0.011, 0.057, 0.002, satin, tilt=pi / 2)
        for j in range(6):
            m.box(
                0x202C31,
                j * 0.029 - 0.077,
                0.085,
                0.014,
                0.024,
                0.038 + 0.027 * (j * 3 % 4),
                0.002,
                linen,
                tier=F,
            )
    m.box(IVORY, 0, 0.038, 0.015, 0.237, 0.037, 0.002, linen, tier=F)
    m.ticket(((4 + section) * 120, 944, 120, 72), 0.032, 0.038, 0.0165, 0.081, 0.033, kind=ink, tier=F)
    c.box(BRASS, 0, 0.019, 0.028, 0.161, 0.022, 0.008, steel)


def pile(p, x, y, z, k, n):
    h = 0
    for j in range(n):
        u = (k + j) % 5
        q = p.group("Pages", (x, y + h, z), yaw=0.064 * sin(k + j * 1.81))
        t = 0.018 + 0.006 * u
        w = 0.237 + u * 0.012
        d = 0.151 + u * 0.009
        q.box(PAGES[(k + j) % 4], 0, t * 0.5, 0, w - 0.009, t - 0.006, d - 0.004, linen)
        for off in [0.002, t - 0.002]:
            q.box(COVERS[(k + j) % 10], 0, off, 0, w, 0.004, d, linen)
        q.box(COVERS[(k + j) % 10], -w * 0.5 + 0.003, t * 0.5, 0, 0.006, t, d, linen)
        if j % 3 == 2:
            q.box(0xB05853, w * 0.24, t * 0.48, d * 0.491, 0.013, 0.003, 0.034, linen, tier=F)
        h += t


def useful_books(s):
    from random import Random

    rng = Random(2601)

    def row(r, start, width, back=False):
        x = start
        i = rng.randint(1, 66)
        while True:
            w = rng.uniform(0.037, 0.067) if back else rng.uniform(0.018, 0.05)
            if x + w > start + width:
                break
            h = 0.178 + 0.147 * rng.random()
            d = rng.uniform(0.16, 0.247)
            z = 0.113 + rng.uniform(-0.018, 0.022)
            # Selectively compress the runs at the rear, retain paper edges in reach.
            tint = COVERS[(i + i // 3) % len(COVERS)]
            if back:
                r.box(tint, x + w / 2, h / 2, z - d / 2, w, h, d, linen, tier=H)
            else:
                r.box(PAGES[i % 4], x + w / 2, h / 2, z - d / 2, w - 0.003, h - 0.006, d - 0.006, linen)
                r.box(tint, x + w / 2, h / 2, z, w, h, 0.008, linen, tier=H)
                for dx in [-0.471, 0.471]:
                    r.box(tint, x + w / 2 + w * dx, h / 2, z - d / 2, 0.002, h, d, linen, tier=F)
            if not back or i % 3 == 0:
                c = 0xECE4CA if i % 10 in (0, 1, 2, 4, 6, 9) else 0x55362C
                r.box(c, x + w / 2, h * 0.655, z + 0.005, w * 0.393, 0.083, 0.003, linen, tier=F)
                r.box(BRASS, x + w / 2, h * 0.897, z + 0.005, w * 0.828, 0.006, 0.003, linen, tier=F)
                if i % 4 == 3:
                    r.box(IVORY, x + w / 2, 0.041, z + 0.005, w, 0.026, 0.003, linen, tier=F)
            x += w + 0.001
            i += 1

    for side in [-1, 1]:
        for j in range(3):
            bar = s.group("Books / row %d" % j, (side * 1.873, 0.5685 + 0.432 * j, -0.817))
            k = j + 4 * (side + 1)
            # Lower level holds tied sets. Eye-level shelves use two covers
            # per span. Change which end the piles lean against on each side.
            if k % 2:
                row(bar, -1.05, 0.765)
                folio(bar, -0.123, 0, 0.054, k, (2 * j) % 4)
                pile(bar, 0.216, 0, 0.007, k, 6)
                row(bar, 0.431, 0.619)
            else:
                pile(bar, -0.881, 0, 0.007, k, 6)
                folio(bar, -0.56, 0, 0.062, k + 2, (2 * j) % 4)
                row(bar, -0.399, 0.879)
                folio(bar, 0.637, 0, 0.068, k + 1, (2 * j + 1) % 4)
                row(bar, 0.795, 0.255)
            bar.box(BRASS, 0, 0.018, 0.213, 2.102, 0.027, 0.018, steel)
        shelf = s.group("Shelf ends", (side * 1.873, 0, -0.817))
        for dx in [-0.91, 0.91]:
            shelf.edge(BRASS, dx, 1.865, -0.169, 0.041, 0.041, 0.036, steel)
        pile(shelf, 0.239, 1.865, 0, 31 if side == -1 else 28, 4)
    for i in range(5):
        r = s.group("Rear rows", (0, 0.2845 + 0.451 * i, -3.241))
        for n in range(4):
            x = -2.782 + 1.395 * n
            r.box(CEDAR, x, 0.189, 0, 0.035, 0.409, 0.371, oak, tier=E)
            row(r, x + 0.031, 1.322, True)
    # A stack being priced. No seating or racks in the path from the desk.
    pile(s, -0.498, 1.111, -2.008, 7, 4)
    s.edge(0x372E22, -0.923, 1.129, -1.948, 0.221, 0.036, 0.186, oak)
    s.disc(BLACK, -0.92, 1.16, -1.931, 0.147, 0.03, satin)
    s.disc(CEDAR, -0.92, 1.179, -1.931, 0.067, 0.035, oak)
    s.box(IVORY, 0.794, 1.122, -1.92, 0.21, 0.022, 0.265, linen)
    s.bar(0x382522, (0.732, 1.139, -1.904), (0.814, 1.139, -1.799), 0.011)


def furnish(s, meta):
    (photo if s.key == "film" else useful_books)(s)
