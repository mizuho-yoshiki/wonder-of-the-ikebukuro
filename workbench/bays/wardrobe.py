"""Three distinct southern Esola bays. Keep the surveyed taper of the boutique;
do not let the low folding stand, wheels or sign struts encroach on the vestibule.
"""

from service import *

bays = [("salon", "mall", 0), ("hall", "mall", 7), ("clothing", "mall", 20)]
views = {
    "tonic": ((-0.773, -0.768, 1.307), (0.702, 1.17, 1.679), 31),
    "testers": ((-0.661, 0.157, 1.337), (-1.759, 1.397, 1.013), 39),
    "lobby": ((7.766, -3.582, 1.457), (6.97, 1.039, 1.422), 25),
    "pocket": ((6.137, -1.087, 1.446), (4.692, -0.026, 1.398), 38),
    "table": ((20.932, -0.278, 1.36), (19.437, 1.424, 0.983), 31),
    "shoe": ((14.232, -0.391, 1.468), (15.637, 0.863, 0.61), 32),
    "hanger": ((23.779, -0.592, 1.38), (24.017, 2.551, 1.557), 26),
}
lamps = [
    ((x, 0.71, 2.917), 105, 1.037)
    for x in [-1.71, 0.084, 1.713, 5.197, 8.567, 13.195, 15.871, 18.653, 20.85, 24.59, 27.12]
] + [((x, 2.505, 2.665), 81, 1.561) for x in [-1.089, 0.658, 6.797, 14.3, 19.2, 23.849]]
GILT, WENGE, COGNAC = 0xD69F52, 0x302023, 0x75452B


def extract(s, x, y, z, i, h=0.301):
    # An amber body behind the forward edge of the shelf. The label is
    # mounted on the front face of a narrow flat, not a separate poster.
    r = 0.089
    a = s.group("Extract %d" % i, (x, y, z), 0.111 * sin(x * 19))
    a.part("flask", [0x61351C, 0x522619, 0x3D251D, 0x31261D][i], 0, h * 0.5, 0, r, h, r, enamel)
    a.disc(0x271B19, 0, h + 0.009, 0, 0.042, 0.038, iron)
    a.disc(GILT, 0, h - 0.014, 0, 0.042, 0.007, steel, tier=F)
    a.disc([0xBE6238, 0xA36A2F, 0x536434, 0x7E2C48][i], 0, 0.111, 0, r + 0.001, 0.128, linen)
    a.box(0x321B14, 0, 0.109, 0.038, 0.064, 0.118, 0.016, linen)
    a.ticket((1314 + 88 * i, 520, 80, 142), 0, 0.109, 0.0466, 0.063, 0.115, kind=ink)


def velvet(p, x, y, z, n, shade):
    # Eight rolled gift sachets in a narrow walnut insert.
    m = p.group("Tasting box", (x, y, z), yaw=-0.146)
    m.box(WENGE, 0, 0.034, 0, 0.254, 0.068, 0.315, oak)
    m.edge(CHAR, 0, 0.069, 0, 0.23, 0.004, 0.288)
    for i in range(n):
        m.edge(
            shade,
            -0.082 + 0.054 * (i % 4),
            0.092,
            -0.068 + 0.141 * (i // 4),
            0.045,
            0.049,
            0.13,
            linen,
            yaw=0.04 * sin(i),
        )
        m.box(
            GILT,
            -0.082 + 0.054 * (i % 4),
            0.119,
            -0.091 + 0.141 * (i // 4),
            0.038,
            0.004,
            0.015,
            steel,
            tier=F,
        )


def display(s):
    b = s.group("Bottle frieze", (0.883, 2.4045, -0.937))
    for i in range(15):
        extract(b, (i - 7) * 0.105, 0, 0.025, [0, 0, 1, 2, 3][i // 3])
    for d in (-1, 1):
        b.box(GILT, d * 0.837, 0.157, 0, 0.023, 0.361, 0.288, steel)
        b.edge(WENGE, d * 0.671, -0.644, 0.013, 0.079, 1.185, 0.201, oak)
        b.box(BRASS, d * 0.671, -0.646, 0.136, 0.027, 1.174, 0.046, steel)
    b.box(WENGE, 0, 0.361, 0, 1.699, 0.071, 0.314, oak)
    b.box(0xFFBB66, 0, 0.321, 0.121, 1.587, 0.013, 0.022, bulb)
    for d in (-1, 1):
        q = s.group("Sampler plinth", (0.883 + d * 0.679, 0.809, -0.762))
        q.disc(GILT, 0, 0.122, 0, 0.161, 0.244, steel)
        q.part("jar", 0x5F281B, 0, 0.288, 0, 0.15, 0.092, 0.15, enamel)
        q.disc(GILT, 0, 0.345, 0, 0.137, 0.029, steel)
        q.edge(BRASS, 0, 0.039, 0.095, 0.124, 0.079, 0.01, steel)
        q.box(WENGE, 0, 0.04, 0.102, 0.113, 0.064, 0.006)
        q.ticket((1314 + 88 * (d + 1), 520, 80, 142), 0, 0.042, 0.106, 0.047, 0.056, kind=ink, tier=F)
    # Cabinet top 82 + 737 mm. Back half for boxes, a low tester
    # row in front with the samples facing towards the promenade.
    a = s.group("Consultation side table", (-1.793, 0.819, -1.593))
    a.edge(0x231713, 0, 0.052, 0.247, 0.787, 0.104, 0.264, oak)
    a.box(GILT, 0, 0.094, 0.378, 0.762, 0.013, 0.006, steel)
    for i in range(5):
        extract(a, (i - 2) * 0.15, 0.104, 0.267, (i + 1) % 4, 0.263 + 0.017 * (i % 2))
    a.edge(0x43281C, 0, 0.013, 0.587, 0.709, 0.026, 0.214, oak)
    for i in range(4):
        x = -0.236 + 0.154 * i
        a.part("jar", IVORY if i % 2 else 0xC18A49, x, 0.082, 0.601, 0.114, 0.112, 0.114, china)
        a.disc(BRASS, x, 0.147, 0.601, 0.104, 0.022, steel)
        a.box(0x2E1B11, x, 0.084, 0.656, 0.043, 0.028, 0.007, linen, tier=F)
    velvet(a, 0.204, 0, -0.29, 7, 0x481E2E)
    for i in range(3):
        x = -0.303 + i * 0.123
        a.edge([WENGE, 0x653D14, 0x483743][i], x, 0.147, -0.413, 0.116, 0.294, 0.23, linen)
        a.box(GILT, x, 0.217, -0.296, 0.087, 0.042, 0.005, steel, tier=F)
        a.ticket((1314 + i * 142, 672, 136, 186), x, 0.108, -0.296, 0.106, 0.146, kind=ink)
    for d in (-1, 1):
        a.edge(GILT, d * 0.383, 0.01, -0.589, 0.033, 0.02, 0.212, steel)


def foyer(s):
    # Project photograph: a small logotype above the changing menu
    # pockets on the left. The right return has a single luminous notice.
    for end in [-1, 1]:
        p = s.group("Entrance stile", (end * 2.24, 0, 0.122))
        p.box(0x18191C, 0, 1.432, 0.006, 0.668, 2.259, 0.011, iron)
        p.ticket((360, 0, 304, 100), 0, 2.148, 0.015, 0.541, 0.175, kind=ink)
        for y in [0.37, 2.54]:
            p.box(BRASS, 0, y, 0.016, 0.623, 0.014, 0.012, steel)
        if end < 0:
            for j in range(3):
                x = (j - 1) * 0.211
                for k in range([5, 4, 3][j]):
                    y = 1.82 - k * 0.277
                    p.edge(INOX, x, y, 0.026, 0.187, 0.233, 0.028, steel)
                    p.box(IVORY, x, y, 0.044, 0.179, 0.22, 0.011, linen)
                    p.ticket(
                        (1030 + 127 * ((j + k * 3 + 1) % 8), 204, 121, 92),
                        x,
                        y + 0.033,
                        0.05,
                        0.162,
                        0.12,
                        kind=ink,
                    )
                    for v in range(3):
                        p.box(
                            0x413321,
                            x - 0.013 * v,
                            y - 0.045 - v * 0.014,
                            0.05,
                            0.126 - 0.026 * v,
                            0.004,
                            0.004,
                            linen,
                            tier=F,
                        )
                    p.box(0x4C4A45, x, y - 0.091, 0.059, 0.181, 0.013, 0.019, steel)
        else:
            p.edge(0xF4C14A, 0, 1.259, 0.027, 0.589, 1.338, 0.036, bulb)
            p.ticket((650, 520, 170, 500), 0, 1.283, 0.047, 0.426, 1.217, kind=ink)
    # Metal comb plates, one on each side of the threshold, and the
    # stops for the two sliding leaves. Nothing in the 2.10m headroom.
    for i in range(3):
        x = (i - 1) * 1.226
        s.box(INOX, x, 0.078, -0.138, 1.221, 0.004, 0.046, steel)
        for k in [-1, 1]:
            s.disc(CHAR, x + k * 0.558, 0.081, -0.14, 0.016, 0.003, iron, tier=F)
    for x in [-1.722, 1.722]:
        s.box(CHAR, x, 2.529, -0.021, 0.146, 0.064, 0.083, iron)
    for a in [-1, 1]:
        for j in range(3):
            x = a * (0.402 + j * 0.563)
            s.disc(SILVER, x, 3.104, -0.305, 0.124, 0.016, steel)
            s.disc(0xFFE6BE, x, 3.094, -0.305, 0.097, 0.009, bulb)
    for x in [-1.689, 1.689]:
        for y in [0.42, 0.686]:
            s.box(INOX, x, y, 0.036, 0.086, 0.045, 0.033, steel)


def fold(s, x, z, n, swatch, contrast):
    v = s.group("Folded stock", (x, 0.937, z))
    for j in range(n):
        h = 0.054 * j
        a = v.group("Collar and cuffs", (0.005 * sin(j * 11), h, 0), yaw=0.039 * cos(n + 9 * j))
        shade = swatch if j >= n - 2 else contrast
        a.part("cushion", shade, 0, 0.025, 0, 0.351, 0.051, 0.288, linen)
        a.part("cushion", shade, 0.008, 0.043, 0.101, 0.333, 0.021, 0.086, linen)
        for d in (-1, 1):
            a.part("roll", shade, d * 0.145, 0.029, 0.048, 0.058, 0.027, 0.196, linen)
            a.box(contrast, d * 0.144, 0.032, 0.145, 0.054, 0.016, 0.006, linen, tier=F)
    m = v.group("Collar", (0.005 * sin((n - 1) * 11), 0.054 * n, 0), yaw=0.039 * cos(n + 9 * (n - 1)))
    m.part("loop", contrast, 0, 0.001, -0.064, 0.154, 0.013, 0.094, linen)
    m.box(MILK, 0, 0.004, -0.103, 0.071, 0.006, 0.04, linen, tier=F)
    for k in range(3):
        m.disc(BRASS, 0.004, 0.002, -0.007 + 0.055 * k, 0.013, 0.005, steel, tier=F)
    m.bar(IVORY, (0.077, 0.004, -0.031), (0.122, 0.004, 0.066), 0.002, linen, tier=F)
    m.box(0xE9E1C8, 0.122, 0.006, 0.09, 0.055, 0.006, 0.092, linen, yaw=0.087, tier=F)


def tag(s, x, y, z, side=1):
    a = s.group("Merchandise card", (x, y, z), yaw=side * 0.126)
    a.edge(BRASS, 0, 0.006, 0, 0.122, 0.012, 0.041, steel)
    a.box(MILK, 0, 0.038, 0, 0.11, 0.06, 0.004, linen, tilt=-0.155)
    for j in range(3):
        a.box(
            WENGE,
            0.001,
            0.051 - 0.009 * j,
            0.001 + 0.0015 * j,
            0.073 - 0.014 * j,
            0.004,
            0.002,
            linen,
            tilt=-0.155,
            tier=F,
        )


def boutique(s):
    third = 17.7906897 / 3
    for i, (a, b, n) in enumerate([(-0.898, 0.134, 4), (-0.457, 0.13, 3), (0.489, -0.103, 6)]):
        fold(s, a - 0.341, b - 1.257, n, [0xAB7447, 0x485963, 0xE7DCCD][i], [0xEEE0C9, 0x352E33, 0xAD8B68][i])
        tag(s, a - 0.341, 0.937, -0.895, -1 if i == 2 else 1)
    # A label faces out of the room. The drawer tray is hung under
    # the walnut top, reinforced by two steel struts behind the legs.
    under = s.group("Table case", (-0.341, 0.095, -1.257))
    under.box(COGNAC, 0, 0.676, -0.136, 1.436, 0.141, 0.396, oak)
    for d in (-1, 1):
        x = d * 0.353
        under.edge(0x88532F, x, 0.676, 0.076, 0.686, 0.113, 0.037, oak)
        under.edge(GILT, x, 0.681, 0.099, 0.168, 0.023, 0.041, steel)
        under.bar(CHAR, (d * 0.826, 0.599, 0.162), (d * 0.712, 0.392, 0.018), 0.017, iron)
    # Each rack has casters under the cross-bar and a pair of end stops.
    for x, z, span, h in [
        (-third - 0.68, -3.734, 3.985, 1.913),
        (-0.054, -3.075, 4.93, 1.992),
        (third + 1.08, -2.062, 3.303, 1.842),
    ]:
        for end in [-1, 1]:
            u = x + end * span * 0.5
            m = s.group("Caster stand", (u, 0, z))
            for d in [-1, 1]:
                m.disc(CHAR, 0, 0.114, d * 0.259, 0.038, 0.044, roll=pi / 2)
                m.disc(SILVER, end * 0.023, 0.114, d * 0.259, 0.014, 0.006, steel, roll=pi / 2, tier=F)
                m.bar(CHAR, (0, 0.158, d * 0.217), (0, 0.358, 0), 0.015, iron)
            m.disc(BRASS, 0, h + 0.012, 0, 0.063, 0.034, steel)
            m.disc(BRASS, 0, 1.121, 0, 0.051, 0.086, steel)
            m.edge(CHAR, 0, 1.126, 0.034, 0.034, 0.022, 0.026, iron)
    # Brackets for the shoe shelves and a hanging leather strap
    # either side of a wall-hung outfit.
    for x, d in [(-3.673, 4.24), (3.972, 2.55)]:
        a = s.group("Wall fitting", (x, 0, -d + 0.351))
        for e in [-1, 1]:
            a.box(COGNAC, e * 0.288, 0.428, -0.206, 0.052, 0.391, 0.064, oak)
            a.box(BRASS, e * 0.288, 0.517, -0.002, 0.038, 0.036, 0.443, steel)
            a.bar(GILT, (e * 0.288, 0.308, -0.186), (e * 0.288, 0.515, 0.134), 0.018, steel)
        a.box(WENGE, -0.413, 1.601, -0.162, 0.045, 0.041, 0.118, iron)
        a.part("loop", COGNAC, -0.413, 1.398, -0.109, 0.127, 0.013, 0.399, oak, tilt=pi * 0.5)
        a.edge(0x593427, -0.413, 1.146, -0.109, 0.153, 0.162, 0.079, oak)
        a.edge(BRASS, -0.413, 1.164, -0.061, 0.046, 0.026, 0.018, steel, tier=F)
    # Cover the plinths in the glazing with a rebated panel and a card.
    for i, x in enumerate([-4.931, -4.163, 6.186, 7.371, 8.032]):
        h = [0.291, 0.58, 0.307, 0.608, 0.226][i]
        z = -0.61 if i in (0, 4) else -0.772
        q = s.group("Display woodwork", (x, 0.095, z + 0.243))
        q.box(0x895630, 0, h * 0.52, 0.006, 0.539, h - 0.077, 0.012, oak)
        q.box(WENGE, 0, 0.02, 0.003, 0.551, 0.041, 0.011, oak)
        q.box(BRASS, 0, h - 0.011, 0.01, 0.587, 0.015, 0.016, steel, tier=F)
        tag(s, x + 0.19, h + 0.095, z + 0.178)
    for i in range(4):
        x = -1.558 + 1.046 * i
        a = s.group("Botanical study", (x, 2.434, -3.482))
        a.box(COGNAC, 0, 0, 0, 0.347, 0.443, 0.075, oak)
        a.box(IVORY, 0, 0, 0.04, 0.308, 0.402, 0.011)
        a.ticket((1314 + 142 * i, 672, 136, 186), 0, 0, 0.05, 0.23, 0.316, kind=ink)


def furnish(s, meta):
    {"salon": display, "hall": foyer, "clothing": boutique}[s.key](s)
