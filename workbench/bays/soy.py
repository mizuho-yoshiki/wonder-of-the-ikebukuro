"""Esola, the two different takeaway counters seen from the park.
The inclined panes and opening hours are managed by Three. The case, fittings
and working depth behind the sill use the same in-store axes, in metres.
"""

from service import *

bays = [("soya", "mall", 0), ("meet", "mall", 12)]
views = {
    "case": ((-3.633, 0.567, 1.509), (-2.916, 1.945, 1.314), 33),
    "prep": ((-2.742, 1.436, 1.635), (-1.377, 3.175, 1.362), 40),
    "turn": ((12.104, -0.829, 1.617), (12.979, 0.746, 1.268), 39),
    "stock": ((12.22, 1.131, 1.467), (13.198, 2.722, 1.468), 39),
}
lamps = [((x, 1.381, 2.491), 117, 1.514) for x in [-4.455, -2.452, -0.21, 2.812, 4.8, 10.768, 12.977]] + [
    ((x, 2.652, 1.791), 30, 1.015) for x in [-3.877, -1.827, 0.211, 2.426, 4.476]
]
WALNUT, CRUMB, BISCUIT = 0x5D3224, 0x38271B, 0xE6C08A


def plateau(q, i):
    # Low lips leave room to withdraw the tray towards staff.
    q.edge(0x80502B, 0, 0.01, 0, 0.533, 0.02, 0.345, oak)
    q.box(0xFFF1CC, 0, 0.021, 0, 0.512, 0.003, 0.321, linen)
    for e in (-1, 1):
        q.box(0x764224, e * 0.261, 0.023, 0, 0.011, 0.024, 0.339, oak)
    q.box(WALNUT, 0, 0.039, -0.168, 0.402, 0.062, 0.01, oak)
    q.edge(BRASS, 0, 0.039, -0.178, 0.158, 0.021, 0.012, steel)
    for j in range([6, 4, 5, 3][i]):
        x = 0.161 * (j % 3 - 1) + 0.008 * cos(j * 3 + i)
        z = -0.071 + 0.142 * (j // 3) + 0.007 * sin(j * 4 + i)
        m = q.group("Sample %d" % j, (x, 0.022, z), yaw=cos(j * 4 + i) * 0.15)
        if i == 0:
            # Pan-browned filled pie and sesame.
            m.part("orb", BISCUIT, 0, 0.036, 0, 0.126, 0.076, 0.119)
            m.disc(0xC68139, 0, 0.065, 0, 0.075, 0.011)
            for k in range(4):
                m.part(
                    "orb",
                    CRUMB,
                    0.025 * cos(k * 4),
                    0.074,
                    0.02 * sin(k * 2),
                    0.009,
                    0.003,
                    0.004,
                    0,
                    yaw=k * 0.96,
                    tier=F,
                )
        elif i == 1:
            # Cross-cut egg rolls with a scallion dotted centre.
            for k in (-1, 1):
                b = m.group("Cut half", (0.03 * k, 0.029, 0), yaw=0.174 * k, tilt=pi / 2)
                b.disc(0xE0A452, 0, 0, 0, 0.054, 0.097)
                b.disc(BISCUIT, 0, 0.049, 0, 0.046, 0.003)
                b.part("loop", 0x835934, 0, 0.051, 0, 0.029, 0.005, 0.031)
                b.disc(0x7B9944, 0, 0.052, -0.003, 0.016, 0.004)
        elif i == 2:
            m.part("cup", IVORY, 0, 0.039, 0, 0.092, 0.078, 0.092)
            m.disc(0xDEC790, 0, 0.072, 0, 0.08, 0.009)
            for k in range(5):
                m.part(
                    "orb",
                    [0x954324, 0xFAAF44, 0xF0E1B3][(j + k) % 3],
                    0.025 * cos(k * 4),
                    0.083,
                    0.019 * sin(k * 4),
                    0.018,
                    0.016,
                    0.017,
                    tier=F,
                )
        else:
            # Flaky twists, different lengths.
            for k in (-1, 1):
                m.part(
                    "cushion",
                    0xC88137 if k > 0 else 0xE19848,
                    k * 0.022,
                    0.022,
                    0,
                    0.042,
                    0.041,
                    0.125 - 0.005 * j,
                    roll=0.15 * k,
                )
                for b in [-2, -1, 0, 1, 2]:
                    m.part(
                        "orb",
                        0xDF9E43,
                        k * 0.022,
                        0.038,
                        b * 0.019,
                        0.042,
                        0.019,
                        0.015,
                        yaw=-0.59 * k,
                        tier=F,
                    )
    card = q.group("Price clip", (0.079, 0.021, 0.14), tilt=-0.21)
    card.box(BRASS, 0, 0.006, 0, 0.143, 0.012, 0.018, steel)
    card.box(IVORY, 0, 0.04, 0, 0.126, 0.074, 0.005)
    card.ticket(
        (835 + 92 * (i % 2), 925 + 48 * (i // 2), 89, 45), 0, 0.04, 0.003, 0.108, 0.067, kind=ink, tier=F
    )


def showcase(s):
    p = s.group("Wood sloping display", (-2.894, 1.1355, -1.913))
    p.edge(WALNUT, 0, 0.022, 0, 2.504, 0.044, 0.64, oak, tier=E)
    p.edge(WALNUT, 0, 0.435, -0.102, 2.507, 0.042, 0.43, oak, tier=E)
    p.box(0x3B1B13, 0, 0.047, 0.299, 2.485, 0.035, 0.036, oak, tier=E)
    p.box(0x61311C, 0, 0.238, -0.299, 2.468, 0.39, 0.025, oak)
    for k in range(5):
        x = (k - 2) * 0.62
        p.edge(
            0x783F27,
            x,
            0.2325,
            0.193,
            0.041 if k in (0, 4) else 0.027,
            0.455,
            0.043,
            oak,
            tilt=-0.477,
            tier=E,
        )
        p.box(WALNUT, x, 0.221, -0.275, 0.031, 0.391, 0.042, oak)
        if k in (0, 4):
            for z in (0.082, -0.181):
                p.box(WALNUT, x, 0.224, z, 0.038, 0.389, 0.046, oak)
            p.box(WALNUT, x, 0.378, -0.04, 0.039, 0.079, 0.385, oak)
        else:
            p.box(0x2F2117, x, 0.206, -0.314, 0.009, 0.342, 0.018, iron, tier=F)
            for a in (-1, 1):
                p.edge(BRASS, x + a * 0.086, 0.218, -0.32, 0.014, 0.127, 0.019, steel, tier=F)
    # Clipped breakfast strips just inside the two outer panes, like the
    # photographs on the real case. The middle two panes and tray labels stay clear.
    for j, x in enumerate((-0.93, 0.93)):
        panel = p.group("Breakfast strip", (x, 0.2325, 0.193), tilt=-0.477)
        panel.box(WALNUT, 0, 0.098, -0.018, 0.498, 0.204, 0.01, oak)
        panel.ticket((4, 604 + 128 * j, 390, 122), 0, 0.098, -0.012, 0.466, 0.146, kind=ink)
        for sx in (-0.171, 0.171):
            panel.box(BRASS, sx, 0.203, -0.013, 0.032, 0.054, 0.024, steel)
            panel.box(0x4B3018, sx, 0.179, 0, 0.019, 0.017, 0.005, iron, tier=F)
    p.box(MILK, 0, 0.402, 0.042, 2.401, 0.023, 0.026, bulb)
    for i in range(4):
        x = 0.62 * (i - 1.5)
        p.box(0xAC7B47, x, 0.018, -0.285, 0.558, 0.012, 0.027, oak)
        plateau(p.group("Low tray %d" % i, (x, 0.044, -0.038)), i)


def urn(s, x, h, r, coat):
    g = s.group("Double-walled urn", (x, 1.0185, -3.218))
    g.edge(CHAR, 0, 0.037, 0, r * 2.18, 0.074, r * 2.215, iron)
    g.disc(coat, 0, 0.074 + h / 2, 0, 2 * r, h, steel)
    for y in [0.097, h + 0.057]:
        g.disc(0x1E2021, 0, y, 0, 2.016 * r, 0.038, iron)
    g.disc(CHAR, 0, h + 0.081, 0, r * 1.772, 0.035)
    g.edge(CHAR, 0, h + 0.111, 0, 0.09, 0.036, 0.035)
    g.bar(CHAR, (0, 0.201, r - 0.014), (0, 0.201, r + 0.06), 0.041)
    g.bar(SILVER, (0, 0.168, r + 0.052), (0, 0.20, r + 0.052), 0.024)
    g.edge(VERM, 0, 0.23, r + 0.044, 0.026, 0.052, 0.019, tilt=0.182)
    g.edge(IVORY, 0, 0.345, r - 0.001, 0.085, 0.083, 0.013)
    g.ticket((836, 592, 173, 172), 0, 0.345, r + 0.007, 0.069, 0.069, kind=ink, tier=F)
    for e in (-1, 1):
        g.edge(CHAR, e * (r + 0.018), h - 0.012, 0, 0.052, 0.052, 0.144)
    # Droplet catcher stays within the steel prep bench.
    g.edge(CHAR, 0, 0.016, r + 0.06, 0.164, 0.031, 0.097)
    for j in range(-4, 5):
        g.box(INOX, j * 0.016, 0.033, r + 0.061, 0.007, 0.004, 0.084, steel, tier=F)


def pulper(s, x):
    m = s.group("Counter blender", (x, 1.0185, -3.19))
    m.edge(0x1D2124, 0, 0.093, 0, 0.221, 0.186, 0.235)
    m.edge(0x3A3939, 0, 0.091, 0.113, 0.18, 0.086, 0.038, tilt=-0.23)
    for i in [-1, 1]:
        m.box(VERM if i > 0 else MILK, 0.052 * i, 0.096, 0.134, 0.032, 0.027, 0.014, tilt=-0.23, tier=F)
    m.disc(CHAR, 0, 0.206, 0, 0.166, 0.04, iron)
    m.part("cup", 0x998C74, 0, 0.367, 0, 0.19, 0.282, 0.183, satin)
    m.part("loop", STONE, 0.102, 0.358, 0, 0.095, 0.018, 0.192, iron, tilt=pi / 2)
    m.disc(CHAR, 0, 0.52, 0, 0.198, 0.03)
    m.disc(INOX, 0, 0.544, 0, 0.088, 0.018, steel)


def paper_cups(s, x, y, z, count, tint=MILK):
    m = s.group("Paper cup dispenser", (x, y, z))
    m.disc(CHAR, 0, 0.015, 0, 0.12, 0.03)
    m.part("cup", tint, 0, 0.084, 0, 0.096, 0.112, 0.096, linen)
    # The stack shows only the rolled rim and the seated bottom cup.
    m.disc(tint, 0, 0.139 + count * 0.008, 0, 0.09, 0.016 * count, linen)
    for i in range(count):
        m.disc(IVORY, 0, 0.14 + i * 0.016, 0, 0.099, 0.005, china, tier=F)
    m.part("cup", tint, 0, 0.156 + count * 0.016, 0, 0.098, 0.038, 0.098, linen)
    for k in (-1, 1):
        m.bar(CHAR, (0.053 * k, 0.024, 0), (0.053 * k, 0.194, 0), 0.007, iron)


def syrup(s, x, y, z, i):
    m = s.group("Syrup pump", (x, y, z), yaw=0.22 * cos(x * 7))
    m.part("cup", [0xD69E57, 0x593530, 0x9E8563][i], 0, 0.129, 0, 0.115, 0.258, 0.115, satin)
    m.disc(MILK, 0, 0.124, 0, 0.11, 0.104, linen)
    m.disc(CHAR, 0, 0.26, 0, 0.119, 0.026)
    m.disc(SILVER, 0, 0.296, 0, 0.016, 0.062, steel)
    m.edge(IVORY, 0, 0.331, 0.038, 0.052, 0.024, 0.121)
    m.disc(MILK, 0, 0.312, 0.09, 0.015, 0.028)


def sealing(s, x, y, z, tint):
    m = s.group("Takeout sealer", (x, y, z))
    m.edge(CHAR, 0, 0.036, 0, 0.317, 0.072, 0.413, iron)
    m.edge(tint, 0, 0.289, -0.087, 0.301, 0.468, 0.209, iron)
    m.edge(tint, 0, 0.422, 0.065, 0.301, 0.209, 0.232, iron)
    m.edge(CHAR, 0, 0.461, 0.177, 0.203, 0.089, 0.02)
    m.box(0x82BDAC, -0.023, 0.461, 0.188, 0.102, 0.043, 0.005, bulb)
    m.disc(VERM, 0.069, 0.461, 0.191, 0.035, 0.008, tilt=pi / 2)
    m.disc(INOX, 0, 0.314, 0.086, 0.147, 0.061, steel)
    m.part("loop", SILVER, 0, 0.108, 0.112, 0.133, 0.017, 0.133, steel)
    for e in (-1, 1):
        m.bar(CHAR, (e * 0.068, 0.106, -0.024), (e * 0.068, 0.106, 0.113), 0.014)
        m.edge(SILVER, e * 0.102, 0.583, 0, 0.015, 0.141, 0.371, steel)
    for dz in [-0.092, 0.098]:
        m.bar(CHAR, (-0.127, 0.651, dz), (0.127, 0.651, dz), 0.033)
        m.disc(0xA48C67 if dz < 0 else 0xE8DCA8, 0, 0.651, dz, 0.161, 0.172, linen, roll=pi / 2)
        m.box(0xD2B892, 0, 0.565, dz, 0.152, 0.159, 0.003, linen, tilt=0.364 if dz < 0 else -0.364)


def soy(s):
    showcase(s)
    for j, x in enumerate([-4.074, -3.483, -2.872]):
        urn(s, x, 0.497 + 0.055 * (j % 2), 0.153, [0x948879, 0xAFB8C2, 0x46423C][j])
    for x in [-2.39, -2.04, 3.047]:
        pulper(s, x)
    sealing(s, -1.483, 1.0185, -3.19, 0x342E29)
    for i, x in enumerate([-0.864, -0.708, -0.552]):
        syrup(s, x, 1.0185, -3.117, i)
    for i, x in enumerate([-5.231, -5.037, -4.86, 0.147, 0.314, 3.314, 3.484, 3.656]):
        paper_cups(s, x, 1.0185, -3.14, 7 + ((i * 7) % 9), IVORY if i not in [4, 7] else BISCUIT)
    # Low food-prep table at the right end; the centre front is a clear handover.
    m = s.group("Work cold rail", (1.586, 1.0185, -3.222))
    m.edge(INOX, 0, 0.083, 0, 1.544, 0.166, 0.423, steel)
    for j in range(6):
        u = (j - 2.5) * 0.244
        m.edge(CHAR, u, 0.167, 0, 0.231, 0.01, 0.374, iron)
        m.edge([MILK, 0x9E4C27, 0xCAB180, 0xE6CA8B, 0x716333, IVORY][j], u, 0.171, 0.001, 0.208, 0.007, 0.324)
        m.bar(SILVER, (u, 0.182, 0.088), (u - 0.071, 0.265, -0.086), 0.014, steel)
    for x, title in [(3.013, 0), (4.004, 1)]:
        g = s.group("Takeout tray", (x, 1.1355, -1.991), yaw=-0.07 if title else 0.026)
        for k in range(4 + 2 * title):
            g.edge(0x844629, 0, 0.012 + k * 0.0125, 0, 0.456, 0.023, 0.288, oak)
            g.box(0x2E1E13, 0, 0.022 + k * 0.0125, 0.144, 0.446, 0.003, 0.004, oak, tier=F)
        g.box(0xAE7642, 0, 0.061 + 0.025 * title, 0, 0.424, 0.003, 0.265, oak)
    for i, x in enumerate([-4.964, -1.74, 3.096]):
        # These tables have no menu tent. Keep the seats free of staged drinks.
        m = s.group("Paper caddy", (x - 0.104, 0.832, -0.296), 0.088 * cos(i * 6))
        m.edge(0x765434, 0, 0.038, 0, 0.151, 0.076, 0.067, oak)
        for k in range(4):
            m.box(IVORY, 0, 0.093 + k * 0.001, -0.012 + 0.01 * k, 0.132, 0.044, 0.007, linen, tier=F)
    for j in range(6):
        # Handles under rear counter. Break at the price unit.
        x = -4.7 + j * 1.858
        for k in (-1, 1):
            u = x + 0.418 * k
            s.box(0x888480, u, 0.527, -2.968, 0.815, 0.811, 0.016, steel)
            s.edge(CHAR, u, 0.854, -2.938, 0.32, 0.032, 0.041, iron)


def sweets(s):
    # The three different dishes are tucked behind a small splash screen.
    g = s.group("Cold dessert samples", (0.921, 1.088, -0.642))
    g.edge(0x2D1A13, 0, 0.024, 0, 0.88, 0.048, 0.325, oak)
    for k in [-1, 1]:
        g.edge(BRASS, 0.454 * k, 0.143, 0.185, 0.016, 0.286, 0.028, steel)
    g.edge(BRASS, 0, 0.279, 0.19, 0.935, 0.016, 0.019, steel)
    for i in range(3):
        m = g.group("Cold bowl %d" % i, ((i - 1) * 0.288, 0.048, 0.006))
        m.part("bowl", [0x341F1B, 0xF8E6CF, 0x562A22][i], 0, 0.048, 0, 0.237, 0.096, 0.237, china)
        m.disc([0x251617, 0xE3CBB2, 0xC68544][i], 0, 0.082, 0, 0.202, 0.008)
        for k in range(13):
            a = k * 2.402
            r = 0.022 * k**0.5
            m.part(
                "orb",
                [0x995A3C, 0xF3A348, 0xF0DCA9, 0x753E2A, 0x302325][(k + 2 * i) % 5],
                r * cos(a),
                0.091 + 0.003 * (k % 4),
                r * sin(a),
                0.036,
                0.031,
                0.038,
            )
        m.bar(0x7B3731, (0.061, 0.095, -0.035), (0.097, 0.155, -0.108), 0.015, china)
    # Red dishes, saucers, cups and nested steel trays in the dark alcove.
    for i in range(2):
        for j in range(4 - i):
            x = 1.219 + 0.277 * j
            y = 1.1135 + 0.397 * i
            for n in range(3 + ((i + j * 4) % 3)):
                s.part(
                    "bowl" if i == 0 else "plate",
                    0x813425 if j % 2 else 0xFAE1B8,
                    x,
                    y + (0.042 if not i else 0.017) + n * (0.032 if not i else 0.021),
                    -2.806,
                    0.204,
                    0.084 if not i else 0.034,
                    0.204,
                    china,
                )
    for j in range(3):
        paper_cups(s, 1.312 + j * 0.234, 1.9075, -2.731, 5 - j)
    sealing(s, 0.565, 1.054, -2.782, 0x922C24)
    for i, x in enumerate([-0.582, -0.397, -0.217]):
        syrup(s, x, 1.054, -2.687, i)
    for x in [-1.984, -1.488, -0.963]:
        m = s.group("Tap by tea urn", (x, 1.054, -2.742))
        m.disc(CHAR, 0, 0.298, 0.2, 0.036, 0.068, iron, tilt=pi / 2)
        m.bar(STONE, (0, 0.299, 0.232), (0, 0.263, 0.232), 0.021, iron)
        m.disc(VERM, 0, 0.337, 0.221, 0.028, 0.056)
        m.edge(CHAR, 0, 0.013, 0.266, 0.186, 0.026, 0.134)
        for k in range(-3, 4):
            m.box(INOX, k * 0.024, 0.029, 0.269, 0.011, 0.008, 0.125, steel, tier=F)
    # At the corner the full width of the return is for pickup.
    g = s.group("Tender", (0.101, 1.088, -0.601), yaw=0.12)
    g.part("plate", 0x592F20, 0, 0.018, 0, 0.28, 0.036, 0.192, oak)
    for x in [-1.83, -1.24]:
        for dx in [-0.129, 0.129]:
            s.bar(WALNUT, (x + dx, 1.093, -0.933), (x + dx, 1.457, -0.774), 0.017, oak, tier=F)


def furnish(s, meta):
    (soy if s.key == "soya" else sweets)(s)
