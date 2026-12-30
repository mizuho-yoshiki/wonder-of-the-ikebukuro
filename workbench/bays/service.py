"""Hand-scale fittings. Local heights start at the counter or hot plate.
Only use on a measured part of the corresponding shop, in front of its pick-up lane.
"""

from bench import *

CEDAR, CHAR, VERM, STONE, MILK, INOX = 0xB37B42, 0x322A26, 0x9B241D, 0x534C4A, 0xEEE6D0, 0xC5C7C1


def post(s, color, x, y, z, diameter, h, kind=iron, **kw):
    s.part("post", color, x, y, z, diameter, h, diameter, kind, **kw)


def foot(s, x, z, h=0.286, r=0.175):
    ring = s.group("Foot ring", (x, h, z), tier=F)
    ring.part("loop", SILVER, 0, 0, 0, 2 * r, 0.023, 2 * r, steel)
    for a in (pi / 2, pi * 7 / 6, pi * 11 / 6):
        ring.bar(SILVER, (0, 0.029, 0), (0.95 * r * cos(a), 0, 0.95 * r * sin(a)), 0.017, steel)
    post(ring, STONE, 0, 0.022, 0, 0.092, 0.039)


def pass_edge(q, left, right, y, z):
    width = right - left
    # Smooth folded cap for sliding hot bowls over the timber pass.
    ledge = q.group("Delivery rail", ((left + right) * 0.5, y, z))
    ledge.edge(0x624025, 0, 0.001, 0, width, 0.004, 0.196, oak)
    ledge.box(0xA87036, 0, -0.019, 0.096, width, 0.041, 0.009, oak)
    for k in (-1, 1):
        ledge.box(0xC39364, 0, 0.003, k * 0.089, width, 0.002, 0.008, oak, tier=F)
    for x in (-width * 0.5 + 0.03, width * 0.5 - 0.03):
        ledge.edge(0xA48956, x, -0.015, 0.102, 0.042, 0.039, 0.006, iron, tier=F)


def cloth(s, x, y, z, r):
    b = s.group("Folded towel", (x, y, z), r, tier=F)
    for i in range(3):
        b.part("cushion", 0xDDD8C7, 0, 0.005 + i * 0.009, 0.005 * i, 0.169 - 0.001 * i, 0.011, 0.11, linen)
        b.box(0x4F7180, -0.058, 0.005 + i * 0.009, 0.056 + 0.005 * i, 0.009, 0.01, 0.003, linen)
    b.box(0x587782, -0.058, 0.029, 0, 0.009, 0.002, 0.12, linen)


def spoons(s, x, y, z, coat=VERM, count=4):
    # A Chinese soup spoon bends up from the deep end. Keep the handles
    # over the rim instead of burying them in a stack of unstirred bowls.
    p = s.group("Nested renge", (x, y, z), -0.261, tier=F)
    p.part("plate", 0x312D28, 0, 0.016, 0, 0.157, 0.032, 0.122, china)
    for j in range(count):
        h = 0.026 + j * 0.011
        t = p.group("Spoon %d" % j, (0.008 * cos(j * 3), h, 0), -0.088 + 0.076 * j)
        t.part("bowl", coat, 0, 0, 0, 0.055, 0.021, 0.091, china)
        t.edge(coat, 0.005, 0.044, -0.08, 0.027, 0.013, 0.141, china, tilt=0.589)
        t.edge(coat, 0.005, 0.084, -0.14, 0.033, 0.009, 0.033, china, tilt=0.223)


def ticket(p, cy, z, w=0.32):
    # The black cavity remains visible through the stainless folded return.
    p.box(0x211E1B, 0, cy, z, w, 0.074, 0.016)
    for j in (-1, 1):
        p.box(SILVER, j * (w / 2 - 0.01), cy, z + 0.027, 0.017, 0.082, 0.057, steel)
    p.edge(STONE, 0, cy + 0.041, z + 0.023, w, 0.018, 0.053, iron)
    p.edge(INOX, 0, cy - 0.041, z + 0.043, w, 0.011, 0.09, steel)
    p.box(0x82C687, 0, cy + 0.043, z + 0.051, w * 0.72, 0.005, 0.006, bulb, tier=F)
    for i in range(4):
        p.box(0x62665D, 0.022 * i - 0.033, cy - 0.034, z + 0.053, 0.004, 0.003, 0.047, steel, tier=F)


def fan(s, x, y, z, w, d, n=7):
    # Sheet metal cuts to the warm side of the door edge.
    p = s.group("Cooling louvers", (x, y, z), tier=F)
    p.box(STONE, 0, 0, 0, w, 0.019 * n, 0.006)
    for i in range(n):
        p.box(INOX, 0, (i - (n - 1) * 0.5) * 0.019, 0.009, w - 0.01, 0.011, d, steel, tilt=0.338)


def dial(p, x, y, z, size=0.041, c=CHAR):
    p.bar(SILVER, (x, y, z - 0.002), (x, y, z + 0.018), size * 1.3, steel)
    p.bar(c, (x, y, z + 0.014), (x, y, z + 0.039), size, iron, tier=F)
    p.box(MILK, x + 0.003, y + size * 0.29, z + 0.039, 0.004, size * 0.31, 0.003, linen, roll=-0.376, tier=F)


def railfeet(s, xs, y, z, z1):
    s.bar(BRASS, (xs[0] - 0.041, y, z), (xs[-1] + 0.041, y, z), 0.041, steel)
    for x in xs:
        s.bar(CHAR, (x, y, z1), (x, y, z), 0.024, iron)
        s.bar(BRASS, (x, y, z1 - 0.014), (x, y, z1 + 0.013), 0.084, steel, tier=F)


def hot_baskets(s, x, y, z):
    boiler = s.group("Boiler", (x, y, z))
    boiler.box(SILVER, 0, 0.058, 0.232, 0.753, 0.071, 0.023, steel)
    for u in (-0.247, 0, 0.247):
        dial(boiler, u, 0.063, 0.244, 0.043)
        # Two steel hoops retain the mesh cylinder. Fastener sits
        # just below each grip. The handle itself belongs to the surveyed pot.
        for h in [0.23, 0.281]:
            boiler.part("loop", INOX, u, h, 0, 0.203, 0.012, 0.203, steel, tier=F)
        boiler.bar(0x877252, (u, 0.32, 0.117), (u, 0.352, 0.133), 0.03, steel, tier=F)
    boiler.box(0xE6AA61, 0.107, 0.077, 0.247, 0.019, 0.012, 0.006, bulb)


def glass_rack(s, x, y, z, n):
    tray = s.group("Saucer and tumbler rack", (x, y, z))
    tray.edge(0x665041, 0, 0.012, 0, n * 0.086 + 0.035, 0.024, 0.16, oak)
    for i in range(n):
        u = (i - (n - 1) / 2) * 0.086
        for j in range(1 + i % 3):
            tray.part(
                "cup", 0xB7CBCB, u, 0.077 + 0.022 * j, -0.009 * (i % 2), 0.075, 0.107, 0.075, china, tier=F
            )
    for v in (-0.069, 0.069):
        tray.box(0x493129, 0, 0.032, v, n * 0.086 + 0.035, 0.021, 0.011, oak)
