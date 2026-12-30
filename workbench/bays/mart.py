"""PARK MART. Fictional, small 7.39 m shop. An aisle behind the island
is kept as wide as a smaller refrigerator door at full swing."""

from bench import *

bays = [("mart", "sign", 0)]
views = {
    "entry": ((-0.69, -2.41, 1.59), (-0.53, 1.7, 1.11), 20),
    "till": ((-1.4, 0.601, 1.571), (-2.07, 2.21, 1.28), 30),
    "baskets": ((0.04, -1, 1.24), (1.257, 0.936, 0.921), 36),
}
lamps = [
    ((-0.82, 1.056, 2.667), 105, 2),
    ((2.35, 2.55, 2.575), 104, 2),
    ((-1.845, 2.943, 2.61), 109, 2),
    ((1, -3.7, 3.202), 545, 5),
]

PINE = 0x006A64
MINT = 0x49AF9A


def baskets(s):
    # A wheeled dolly and nine nested baskets, seen down into from eye height.
    p = s.group("Carrier rack", (0.869, 0.069, -0.398))
    for u in (-0.12, 0.12):
        for z in (-0.165, 0.165):
            p.disc(BLACK, u, 0.028, z, 0.056, 0.028, tilt=pi / 2)
            p.bar(SILVER, (u, 0.044, z), (u, 0.085, z), 0.018)
    p.edge(0x414349, 0, 0.083, 0, 0.335, 0.035, 0.439, satin)
    for sign in (-1, 1):
        p.bar(SILVER, (0.152 * sign, 0.083, -0.205), (0.152 * sign, 0.791, -0.205), 0.013)
    p.bar(SILVER, (-0.155, 0.79, -0.205), (0.155, 0.79, -0.205), 0.013)
    for i in range(9):
        y = 0.101 + 0.061 * i
        high = i == 8
        for sign in (-1, 1):
            if high:
                for j in range(10):
                    p.box(PINE, (j - 4.5) * 0.031, y + 0.093, sign * 0.192, 0.012, 0.181, 0.008, satin)
                for j in range(12):
                    p.box(PINE, sign * 0.145, y + 0.093, (j - 5.5) * 0.033, 0.008, 0.181, 0.016, satin)
                p.box(PINE, 0, y + 0.083, sign * 0.192, 0.301, 0.015, 0.01, satin)
                p.box(PINE, sign * 0.145, y + 0.083, 0, 0.009, 0.015, 0.391, satin)
            p.edge(MINT, 0, y + 0.183, sign * 0.192, 0.321, 0.029, 0.023, satin)
            p.edge(MINT, sign * 0.149, y + 0.183, 0, 0.023, 0.029, 0.381, satin)
            # Folded handles sit below the lip of the next basket.
            p.box(0x183D44, sign * 0.165, y + 0.159, 0, 0.009, 0.012, 0.35, satin, tier=F)
        if not high:
            p.box(PINE, 0, y + 0.092, 0, 0.279, 0.176, 0.369, satin)
        else:
            p.box(0x01504D, 0, y + 0.015, 0, 0.29, 0.023, 0.379, satin)
    p.box(IVORY, 0, 0.723, 0.197, 0.075, 0.048, 0.004, satin, tier=F)


def back(s):
    # No customer refrigerators in the staff aisle.
    p = s.group("Packing station", (-2.11, 0, -3.965))
    p.box(0x63675E, 0, 0.545, 0.046, 2.771, 0.95, 0.631, satin)
    p.box(0xAEA99E, 0, 1.048, 0.043, 2.793, 0.057, 0.693, steel)
    p.box(0xE3E1CE, 0, 1.797, -0.24, 2.77, 1.444, 0.056, tile)
    for i in range(4):
        u = -1.032 + 0.688 * i
        p.box(0xDBDBD1, u, 0.554, 0.374, 0.673, 0.91, 0.022, satin)
        p.box(0x5C5E59, u, 0.911, 0.391, 0.404, 0.044, 0.021, iron)
    for x in [-1.024, -0.364]:
        p.edge(0x24242A, x, 1.281, 0.064, 0.601, 0.408, 0.506, satin)
        p.box(0xC4C0B7, x, 1.28, 0.323, 0.558, 0.358, 0.021, steel)
        p.edge(0x18202B, x - 0.048, 1.28, 0.335, 0.429, 0.294, 0.01, enamel)
        p.box(0x626C66, x + 0.193, 1.375, 0.335, 0.097, 0.073, 0.008, satin)
        p.box(0x93AB94, x + 0.193, 1.375, 0.341, 0.076, 0.052, 0.007, bulb)
        p.bar(SILVER, (x + 0.125, 1.163, 0.399), (x + 0.125, 1.402, 0.399), 0.023, steel)
        for j in [-1, 1]:
            p.bar(
                SILVER,
                (x + 0.125, 1.28 + j * 0.112, 0.33),
                (x + 0.125, 1.28 + j * 0.112, 0.4),
                0.019,
                steel,
                tier=F,
            )
        for j in range(3):
            p.disc(BLACK, x + 0.194, 1.185 + 0.054 * j, 0.34, 0.043, 0.021, tilt=pi / 2, tier=F)
    for i in range(4):
        top = 1.103 + 0.304 * i
        p.box(0x727369, 0.712, top - 0.013, -0.005, 1.309, 0.026, 0.426, steel)
        p.box(0x7F847E, 0.71, top, 0.209, 1.32, 0.025, 0.018, steel)
        for j in range(4):
            u = 0.236 + 0.314 * j
            h = 0.216 if j % 3 == 1 else 0.184
            p.edge(
                (0x95734F, 0xCFA66F, 0xBEB59E)[(j + i) % 3], u, top + h * 0.5, -0.014, 0.286, h, 0.331, oak
            )
            p.box(0x906444, u, top + h + 0.001, -0.014, 0.04, 0.003, 0.33, oak, tier=F)
            p.box(0xEEE8D4, u - 0.045, top + 0.077, 0.155, 0.102, 0.06, 0.006, satin, tier=F)
            p.box(0x2C3636, u - 0.045, top + 0.084, 0.159, 0.077, 0.008, 0.003, iron, tier=F)
    for side in [-1, 1]:
        p.box(SILVER, 0.709 + 0.662 * side, 1.64, -0.006, 0.021, 1.125, 0.424, iron)
    p.box(BLACK, 0, 2.453, 0.008, 2.68, 0.057, 0.355)
    p.box(0xFFF7D8, 0, 2.412, 0.016, 2.57, 0.035, 0.185, bulb)


def front(s):
    checkout = s.group("Hot case and till")
    checkout.edge(0x51504B, -1.401, 1.241, -2.19, 0.053, 0.453, 0.04, iron)
    checkout.edge(0x333738, -1.404, 1.375, -2.229, 0.413, 0.264, 0.05, iron)
    checkout.box(0x6B937B, -1.402, 1.375, -2.257, 0.355, 0.206, 0.009, bulb)
    checkout.edge(BLACK, -1.398, 1.074, -1.874, 0.306, 0.068, 0.076, satin)
    checkout.box(0x99AC9B, -1.4, 1.087, -1.834, 0.223, 0.008, 0.006, satin)
    checkout.edge(0x18413C, -1.163, 1.023, -1.81, 0.252, 0.015, 0.118, satin)
    for sign in [-1, 1]:
        checkout.box(PINE, -1.163 + sign * 0.124, 1.034, -1.81, 0.011, 0.017, 0.119, satin)
        checkout.box(PINE, -1.163, 1.034, -1.81 + 0.054 * sign, 0.246, 0.017, 0.011, satin)
    coffee = checkout.group("Cup stand", (-3.024, 1.0155, -2.131))
    coffee.box(IVORY, 0, 0.256, 0.213, 0.155, 0.014, 0.066, bulb)
    coffee.disc(BLACK, 0, 0.249, 0.275, 0.061, 0.012, satin)
    for j in (-1, 1):
        coffee.box(0x6A625A, j * 0.121, 0.162, 0.312, 0.019, 0.215, 0.037, steel)
        coffee.box(0x978778, j * 0.078, 0.668, 0.023, 0.146, 0.013, 0.088, satin, tier=F)
    checkout.box(0x9B8673, -2.285, 1.056, -1.808, 0.679, 0.026, 0.022, steel)
    for k in range(3):
        y = 1.114 + k * 0.17
        for j in [-1, 1]:
            checkout.box(IVORY, -2.285 + j * 0.164, y - 0.014, -1.827, 0.092, 0.045, 0.004, satin, tier=F)
            checkout.bar(
                SILVER,
                (-2.604, y + 0.019, -2.059 + j * 0.144),
                (-1.967, y + 0.019, -2.059 + j * 0.144),
                0.007,
                tier=F,
            )
        for dx in [-0.19, 0.066, 0.198]:
            checkout.bar(
                0x898779, (-2.285 + dx, y + 0.018, -2.245), (-2.285 + dx, y + 0.018, -1.869), 0.007, tier=F
            )
    for a in (-1, 1):
        x = -2.285 + 0.168 * a
        checkout.box(0x8D8C84, x, 1.327, -2.29, 0.339, 0.499, 0.021, steel, tier=F)
        checkout.box(0x363C3A, x, 1.327, -2.304, 0.291, 0.458, 0.01, enamel, tier=F)
        checkout.bar(SILVER, (x + 0.12 * a, 1.212, -2.34), (x + 0.12 * a, 1.432, -2.34), 0.015, tier=F)
    checkout.box(SILVER, -1.774, 1.092, -2.068, 0.164, 0.153, 0.144, iron)
    for i in range(13):
        h = 0.199 + 0.014 * (i % 5)
        checkout.box(
            0xDBBD83,
            -1.83 + 0.038 * (i % 4),
            1.016 + h / 2,
            -2.117 + 0.032 * (i // 4),
            0.026,
            h,
            0.009,
            oak,
            roll=(i % 3 - 1) * 0.047,
            tier=F,
        )
    for u in [-1.878, -0.976]:
        checkout.box(0x77756B, u, 0.95, -1.717, 0.015, 0.103, 0.019, iron)
    checkout.box(IVORY, -1.427, 0.948, -1.721, 0.879, 0.089, 0.011, satin, tier=F)


def promos(s):
    p = s.group("Two tiers of hanging snacks", (1.442, 0, -0.932))
    p.box(0xC6BFB2, 0, 1.004, 0, 0.756, 1.128, 0.021, iron)
    for row in range(3):
        y = 1.486 - 0.342 * row
        p.box(SILVER, 0, y - 0.248, 0.105, 0.733, 0.012, 0.208, iron)
        p.box(PINE, 0, y - 0.249, 0.212, 0.729, 0.034, 0.017, satin)
        for k in range(4):
            u = (k - 1.5) * 0.171
            item = ([12, 12, 13, 13], [14, 15, 15, 14], [21, 22, 18, 18])[row][k]
            p.bar(SILVER, (u, y, 0.003), (u, y, 0.171), 0.009, iron)
            p.bar(SILVER, (u, y, 0.171), (u, y + 0.018, 0.171), 0.009, iron, tier=F)
            depth = 1 + (row * 2 + k) % 3
            for j in range(depth):
                z = 0.042 + 0.046 * j
                rgb = {
                    12: 0xCBA522,
                    13: 0x99472D,
                    14: 0xC5B181,
                    15: 0x24613F,
                    21: 0xEAC883,
                    22: 0xB4A371,
                    18: 0x654439,
                }[item]
                p.part("roll", rgb, u, y - 0.112, z, 0.143, 0.19, 0.042, satin)
                p.box(rgb, u, y - 0.014, z, 0.142, 0.046, 0.005, satin)
                p.box(BLACK, u, y, z + 0.005, 0.021, 0.01, 0.003, satin, tier=F)
                p.box(rgb, u, y - 0.211, z, 0.139, 0.024, 0.006, satin, tier=F)
                if j == depth - 1:
                    p.ticket((16 + (item % 12) * 168, 212, 164, 200), u, y - 0.111, z + 0.022, 0.139, 0.184)
            p.ticket((16 + (item % 12) * 168, 702, 164, 66), u, y - 0.249, 0.222, 0.077, 0.031, tier=F)
    for d in [-1, 1]:
        p.box(0x525959, d * 0.391, 1.007, -0.002, 0.027, 1.176, 0.028, iron)
        p.edge(BLACK, d * 0.341, 0.113, -0.211, 0.075, 0.089, 0.109, satin)
        p.edge(BLACK, d * 0.341, 0.113, -1.172, 0.075, 0.089, 0.109, satin)
    p.box(PINE, 0, 0.318, 0.023, 0.745, 0.205, 0.073, satin)
    p.box(IVORY, 0, 0.32, 0.065, 0.544, 0.058, 0.012, satin)
    for k in range(3):
        u = 1.429 * k
        s.box(0x64706F, u, 0.196, -3.598, 1.406, 0.252, 0.665, iron)
        for j in range(4):
            s.box(0x3D454A, u, 0.156 + j * 0.041, -3.259, 1.306, 0.019, 0.014, satin, tier=F)
        for j in [-1, 1]:
            v = u + 0.3445 * j + 0.289
            for h in [0.938, 1.439]:
                s.box(SILVER, v, h, -3.263, 0.031, 0.028, 0.068, steel, tier=F)
        s.box(0x878C8E, u, 2.191, -3.421, 1.394, 0.052, 0.354, iron)


def furnish(s, meta):
    baskets(s)
    back(s)
    front(s)
    promos(s)
