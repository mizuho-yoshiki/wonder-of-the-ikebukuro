"""Four different noodle shops, furnished on their surveyed axes."""

from service import *

bays = [("ramen", "sign", 0), ("noodles", "street", 10), ("soba", "names", 20), ("tsukemen", "upper", 30)]
views = {
    "kit": ((-1.88, -2.013, 1.446), (-0.844, -0.892, 1.177), 38),
    "soup": ((0.523, 0.41, 1.694), (-0.767, 2.798, 1.311), 42),
    "orders": ((9.183, 0.317, 1.617), (10.424, 2.374, 1.451), 42),
    "standing": ((18.854, 0.316, 1.584), (20.667, 2.047, 1.341), 38),
    "soba": ((18.021, -2.075, 1.476), (17.364, -1.018, 1.232), 34),
    "turn": ((27.478, 0.303, 1.471), (28.088, 0.588, 1.067), 24),
    "pickup": ((28.416, 0.353, 1.453), (30.94, 1.921, 1.42), 37),
}
lamps = (
    [((x, 1.028, 2.574), 168, 1.8) for _, _, x in bays]
    + [((x + 0.238, 2.62, 1.888), 66, 1.472) for _, _, x in bays]
    + [((x - 1.848, -1.261, 2.615), 122, 1.72) for _, _, x in bays]
)


def prep(s, x, z, base, span):
    # Stainless pans on a narrow rail, empty space at the customer's side.
    p = s.group("Prep bins", (x, base, z))
    p.box(CHAR, 0, 0.007, 0, span, 0.014, 0.226)
    for j in range(3):
        u = (j - 1) * span / 3
        p.edge(SILVER, u, 0.06, 0, span / 3 - 0.009, 0.118, 0.215, steel)
        p.edge(0xE1DFD8, u, 0.116, 0, span / 3 - 0.004, 0.012, 0.221, steel)
        p.edge(0x757571, u, 0.121, 0, span / 3 - 0.021, 0.015, 0.189, steel, tier=F)
        p.box(CHAR, u, 0.133, 0, 0.068, 0.018, 0.019, iron, tier=F)
    p.box(0xDBD1BE, 0, 0.063, 0.11, span * 0.168, 0.035, 0.003, linen, tier=F)


def cliprail(s, x, y, z, w, tags, back=True):
    # Ticket slips curl into the kitchen. The lower plane stays out
    # of the sweep of the ladles and men's line of sight at the back row.
    b = s.group("Check rail", (x, y, z), pi if back else 0)
    b.box(CHAR, 0, 0, 0, w, 0.052, 0.033)
    b.box(INOX, 0, 0.017, 0.017, w, 0.032, 0.012, steel)
    for dx in (-w * 0.439, w * 0.439):
        b.bar(CHAR, (dx, 0, 0), (dx, 0, -0.044), 0.03)
    for i in range(tags):
        p = b.group(
            "Clipped order", ((i - (tags - 1) / 2) * 0.113, 0.009, 0.016), 0, -0.096, 0.051 * sin(7 * i), F
        )
        h = 0.129 + 0.019 * (i % 3)
        p.box(0xE5DABB if i != 1 else 0xC6D7CA, 0, -0.5 * h, 0, 0.082, h, 0.002, linen)
        p.box(VERM, 0, -0.028, 0.001, 0.061, 0.01, 0.002)
        for j in range(3):
            p.box(CHAR, -0.008, -0.051 - j * 0.016, 0.001, 0.047 if i + j != 3 else 0.028, 0.005, 0.002)
        p.box(0xC79647, 0, -0.012, 0.006, 0.023, 0.019, 0.011, iron)


def kashi(s):
    # The front of the machine faces the street. Maintain access to the
    # bill opening, partition between ticket and change and the bowl path.
    m = s.group("Meal ticket machine", (-0.856, 0, 0.328))
    for i in (-1, 1):
        m.box(0x76716B, 0.37 * i, 1.491, 0.432, 0.006, 0.835, 0.39, iron, tier=F)
        m.box(0xDDD8C9, 0.374 * i, 1.495, 0.432, 0.006, 0.82, 0.379, enamel)
        for y in (1.16, 1.795):
            m.bar(0x746B5E, (i * 0.366, y, 0.579), (i * 0.381, y, 0.579), 0.018, steel, tier=F)
        # Bolted floor returns hold the body off the ground.
        for z in (0.237, 0.608):
            post(m, CHAR, i * 0.304, 0.035, z, 0.067, 0.07, iron)
            m.box(0x999B9C, i * 0.304, 0.048, z, 0.078, 0.01, 0.082, steel, tier=F)
    m.box(0xBDB8AA, 0, 1.943, 0.703, 0.781, 0.042, 0.093, steel)
    m.box(0xFFDAA0, 0, 1.919, 0.722, 0.734, 0.012, 0.036, bulb, tier=F)
    for v in range(5):
        for u in range(4):
            x = u * 0.159 - 0.238
            y = 1.798 - v * 0.148
            m.box(INOX, x, y + 0.054, 0.719, 0.147, 0.009, 0.017, steel, tier=F)
            m.box(0x534737, x - 0.073, y, 0.719, 0.007, 0.106, 0.017, steel, tier=F)
            m.box(0x473F37, x, y - 0.074, 0.7, 0.122, 0.014, 0.005, tier=F)
    m.box(0xA8A396, 0, 0.78, 0.671, 0.632, 0.019, 0.019, steel)
    m.edge(0xE1DFCE, 0.155, 0.864, 0.735, 0.26, 0.023, 0.011, steel, tier=F)
    # Metal labels backed by the recessed throat, no ticket left behind.
    for u, w in ((-0.112, 0.179), (0.156, 0.108)):
        m.box(CHAR, u, 0.448, 0.849, w, 0.043, 0.004)
        for j in range(3):
            m.box(0xDFD1BA, u - 0.029 + 0.03 * j, 0.446, 0.852, 0.02, 0.011, 0.003, linen, tier=F)
    for x in (-0.315, 0.315):
        m.bar(SILVER, (x, 0.739, 0.615), (x, 0.739, 0.677), 0.021, steel)
    cliprail(s, -0.366, 1.189, -2.052, 0.719, 3)
    for i in range(5):
        foot(s, -1.464 + i * 0.645, -0.96, 0.279, 0.162)
    # An uncluttered side shelf is used for fresh napkins and water.
    glass_rack(s, -1.995, 1.107, -0.536, 3)
    box = s.group("Napkins", (-2.014, 1.108, -0.897), -0.062)
    box.edge(0x4C3727, 0, 0.069, 0, 0.224, 0.138, 0.121, oak)
    box.box(CHAR, 0, 0.139, 0, 0.134, 0.003, 0.029)
    for i in (-1, 1):
        box.edge(MILK, 0.013 * i, 0.164, 0.011 * i, 0.091, 0.059, 0.009, linen, tilt=i * 0.262)
    hot_baskets(s, 0.376, 0.957, -3.792)
    spoons(s, 1.068, 0.957, -3.677, 0xEEE6CB)
    # A red lacquered apron with a brass kick rail and divided panels.
    railfeet(s, [-1.553, -0.123, 1.202], 0.227, -1.182, -1.328)
    for i in range(6):
        s.box(0x982617, -1.861 + i * 0.559, 0.622, -1.322, 0.545, 0.728, 0.014, oak)
    s.box(0x402721, -0.393, 0.123, -1.311, 3.641, 0.093, 0.044, iron)


def lantern(s):
    # Narrow interior seen only through the sliding panel.
    hot_baskets(s, 0.848, 0.949, -3.715)
    pass_edge(s, -1.782, 2.752, 1.221, -2.17)
    cloth(s, 2.563, 1.226, -2.173, -0.167)
    spoons(s, -0.914, 1.226, -2.166, 0x78241D)
    for i in range(5):
        foot(s, -1.263 + i * 0.874, -1.112, 0.246, 0.156)
    cliprail(s, 1.112, 1.142, -2.234, 0.801, 2)
    # Ceramic soup jugs, heat pads and racks under the plate shelves.
    for u in (1.599, 2.676):
        for y in (1.418, 1.851):
            s.bar(CHAR, (u, y, -3.811), (u, y - 0.161, -4.025), 0.02, iron)
            s.box(STONE, u, y - 0.072, -4.019, 0.032, 0.205, 0.023, iron)
    railfeet(s, [-1.451, 0.529, 2.455], 0.214, -1.356, -1.501)
    prep(s, -1.836, -3.702, 0.948, 0.599)
    w = s.group("Garlic and pickles", (0.324, 1.041, -1.864))
    for i in (-1, 1):
        w.part("jar", VERM if i < 0 else 0x2D2825, 0.073 * i, 0.063, 0, 0.117, 0.126, 0.117, china)
        w.disc(CHAR, 0.073 * i, 0.131, 0, 0.114, 0.019, china)
        post(w, 0xAF7043, 0.073 * i, 0.151, 0, 0.028, 0.027, oak, tier=F)
        w.bar(0xC79A68, (i * 0.125, 0.117, 0), (i * 0.176, 0.222, 0.026), 0.009, oak, tier=F)


def standing(s):
    bay = s.group("Side payment", (-2.641, 0, 0.975))
    ticket(bay, 0.937, 0.04, 0.332)
    for x in (-0.177, 0.177):
        bay.bar(CHAR, (x, 1.092, -0.001), (x, 1.092, 0.043), 0.106, iron)
        bay.bar(0xC23520 if x > 0 else INOX, (x, 1.092, 0.04), (x, 1.092, 0.053), 0.089, steel)
        bay.box(
            CHAR if x < 0 else MILK,
            x,
            1.091,
            0.055,
            0.009 if x < 0 else 0.045,
            0.064 if x < 0 else 0.011,
            0.004,
        )
    bay.box(0x22352D, 0, 1.09, 0.021, 0.204, 0.083, 0.018)
    for i in range(3):
        bay.box(0xBBAE77, -0.036 + i * 0.045, 1.086, 0.031, 0.013, 0.039, 0.004, bulb, tier=F)
    fan(bay, 0, 0.311, 0.004, 0.393, 0.017)
    for k in (-1, 1):
        bay.box(STONE, 0.241 * k, 0.662, 0.077, 0.019, 0.149, 0.117, steel)
        bay.box(0x9A9686, k * 0.311, 0.991, 0.002, 0.022, 1.891, 0.013, steel)
        for y in (0.203, 1.91):
            bay.bar(SILVER, (k * 0.309, y, 0), (k * 0.309, y, 0.012), 0.018, steel, tier=F)
    hot_baskets(s, 1.86, 0.941, -2.721)
    # Cold condiments and slice trays along the back wall beneath the
    # bowls. Keep the soup collection lane clear in front of the boiler.
    s.box(SILVER, 0.039, 0.853, -2.873, 2.19, 0.107, 0.351, steel)
    for x in (-0.947, 0.944):
        s.box(0x5E5851, x, 0.428, -2.867, 0.055, 0.754, 0.249, iron)
        s.box(SILVER, x, 0.118, -2.866, 0.083, 0.073, 0.29, steel)
    prep(s, -0.272, -2.865, 0.907, 0.938)
    cloth(s, 0.862, 0.907, -2.842, -0.102)
    glass_rack(s, 0.501, 0.907, -2.883, 5)
    # A reserve of wrapped chopsticks on the only standing counter.
    q = s.group("Wrapped chopsticks", (-0.29, 1.105, -1.427), 0.031)
    q.edge(0x874C31, 0, 0.026, 0, 0.319, 0.052, 0.102, oak)
    for j in range(7):
        z = (j % 4 - 1.5) * 0.021
        y = 0.057 + j // 4 * 0.012
        q.edge(0xC29560, 0.011 * cos(j * 17), y, z, 0.249, 0.011, 0.017, oak, tier=F)
        q.box(MILK, -0.047, y, z, 0.135, 0.012, 0.018, linen, tier=F)
        q.box(VERM, -0.069, y + 0.006, z, 0.007, 0.002, 0.014, linen, tier=F)
    spoons(s, 1.131, 1.105, -1.383, CHAR, 3)


def fish(s):
    m = s.group("Angled machine", (-1.847, -0.004, -0.699), -0.701)
    for u in (-0.274, 0.274):
        m.box(INOX, u, 1.428, 0.274, 0.016, 0.922, 0.05, steel)
    for j in range(4):
        m.edge(0xF1E0BB, 0, 1.804 - j * 0.183, 0.307, 0.502, 0.01, 0.027, enamel, tier=F)
    ticket(m, 0.837, 0.282, 0.356)
    m.bar(CHAR, (-0.187, 0.698, 0.237), (-0.187, 0.698, 0.292), 0.102, iron)
    m.bar(SILVER, (-0.187, 0.698, 0.29), (-0.187, 0.698, 0.304), 0.081, steel)
    m.box(CHAR, -0.187, 0.695, 0.305, 0.009, 0.06, 0.006)
    dial(m, 0.184, 0.692, 0.239, 0.059, VERM)
    m.box(CHAR, 0, 0.707, 0.243, 0.178, 0.071, 0.014)
    m.box(0x89AF72, 0, 0.705, 0.253, 0.129, 0.023, 0.012, bulb)
    m.edge(STONE, 0, 0.463, 0.38, 0.412, 0.047, 0.018, steel)
    fan(m, 0, 0.279, 0.245, 0.338, 0.014, 6)
    for x in (-0.184, 0.184):
        m.box(CHAR, x, 0.508, 0.348, 0.017, 0.097, 0.072, iron)
    # Glasses between the condiments and the water jug, clear centre for serving paired bowls.
    glass_rack(s, 2.43, 1.053, -1.694, 3)
    for i in range(6):
        foot(s, -1.147 + i * 0.789, -0.771, 0.287, 0.146)
    hot_baskets(s, -0.064, 0.933, -3.041)
    # The kitchen side has a row of hooks with mesh skimmers.
    h = s.group("Mesh skimmers", (-0.189, 1.943, -3.213))
    h.bar(INOX, (-0.539, 0, 0), (0.653, 0, 0), 0.019, steel)
    for i in (-1, 1):
        h.bar(INOX, (i * 0.489, 0, 0), (i * 0.489, 0.176, 0), 0.012, steel)
    for j in range(3):
        x = -0.312 + j * 0.232
        t = h.group("Strainer", (x, 0, 0.012), 0, -0.014, 0.068 * cos(j * 4))
        t.bar(CHAR, (0, 0.004, 0), (0, -0.142, 0), 0.029, oak)
        t.bar(SILVER, (0, -0.138, 0), (0, -0.271, 0), 0.014, steel)
        t.part("loop", SILVER, 0, -0.349, 0, 0.177, 0.012, 0.177, steel, tilt=pi / 2)
        for k in range(-3, 4):
            w = (0.083**2 - (0.021 * k) ** 2) ** 0.5
            t.bar(0x999585, (-w, -0.349 + 0.021 * k, 0), (w, -0.349 + 0.021 * k, 0), 0.004, steel, tier=F)
    railfeet(s, [-1.382, 0.882, 3.075], 0.227, -1.047, -1.214)
    # Order stubs retained on the kitchen side of the counter.
    cliprail(s, 0.245, 0.931, -1.818, 0.884, 4)


def furnish(s, meta):
    dict(ramen=kashi, noodles=lantern, soba=standing, tsukemen=fish)[s.key](s)
