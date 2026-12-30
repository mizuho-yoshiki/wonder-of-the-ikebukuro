from bench import *

bays = [("tea", "west", 0), ("sushi", "west", 5.34286674)]
views = {
    "front": ((3.2, -6.4, 1.63), (2.88, 0, 2.3), 20),
    "case": ((3.58, 1.21, 1.54), (2.2, 2.34, 1.27), 24),
    "register": ((1.17, 2.33, 1.62), (-0.71, 2.76, 1.03), 32),
}
lamps = [
    ((2.55, -1.5, 5), 624, 8),
    ((2.4, 1.48, 2.56), 272, 3),
    ((5.67, 4.24, 2.55), 249, 3),
    ((-0.88, 4.64, 2.56), 280, 3),
    ((2.81, 6.46, 2.58), 227, 3),
]


def endcap(s, left):
    # Caps and locking clips around both printed cards. The original
    # gondolas remain independently aligned to their surveyed half-bays.
    p = s.group("End stop, label channels and clips")
    x = 0.241 if left else -0.238
    p.box(0x9B9887, x, 1.3, -1.919, 0.237, 0.135, 0.009, satin)
    for dx in (-0.085, 0.085):
        p.box(0xADA499, x + dx, 1.278, -1.938, 0.024, 0.035, 0.032, iron, tier=F)
        p.box(0xC4C4BA, x + dx, 1.363, -1.912, 0.034, 0.013, 0.011, iron, tier=F)
    p.box(0xA68E76, 0, 1.852, -2.024, 0.356, 0.212, 0.014, iron)
    for sign in [-1, 1]:
        p.box(BLACK, 0.175 * sign, 1.852, -2.015, 0.008, 0.209, 0.007, satin)
        p.box(SILVER, sign * 0.441, 0.984, -1.958, 0.016, 1.569, 0.018, iron)
    p.box(0x54534D, 0, 1.738, -1.964, 0.9, 0.023, 0.009, iron)
    p.box(0x2B8353, 0, 0.181, -1.961, 0.876, 0.022, 0.017, satin)
    for j in range(6):
        top = 0.234 + 0.266 * j
        p.box(SILVER, 0, top + 0.002, -1.954, 0.886, 0.009, 0.012, steel)
        if left and j >= 3:
            for i in (0, 3, 6):
                u = (i - 3) * 0.124
                p.box(0x9F886E, u, top - 0.022, -1.954, 0.076, 0.041, 0.003, iron, tier=F)
                p.box(0xD7C6B2, u, top - 0.043, -1.952, 0.077, 0.004, 0.004, iron, tier=F)
        if (j + left) % 2 == 0:
            # Low return at the edge of the crisp packets. An open rail so
            # the tall bag can stand up, rather than a solid shop window.
            for a in [-0.418, 0, 0.418]:
                p.bar(SILVER, (a, top, -1.961), (a, top + 0.044, -1.961), 0.006, tier=F)
            p.bar(SILVER, (-0.423, top + 0.044, -1.961), (0.423, top + 0.044, -1.961), 0.006)
    for sign in [-1, 1]:
        p.edge(0x67645B, sign * 0.417, 0.138, -1.986, 0.067, 0.108, 0.071, satin)
        p.disc(BLACK, sign * 0.417, 0.0765, -1.986, 0.053, 0.016, iron, tier=F)


def coffee(p):
    p = p.group("Coffee pair, empty brewing chambers", (0, 0.977, -0.057))
    for a in [-2.141, -1.704]:
        # Doors slide towards the cabinet. Handles sit outside a hand-width gap.
        m = p.group("Mill and drip grate", (a, 0, 0))
        m.edge(0x3E3A39, 0, 0.175, 0.15, 0.236, 0.163, 0.015, steel)
        m.box(BLACK, 0, 0.228, 0.164, 0.132, 0.045, 0.016, satin)
        m.box(0xFFDEC5, 0, 0.251, 0.189, 0.149, 0.009, 0.043, bulb, tier=F)
        m.disc(BLACK, 0, 0.261, 0.274, 0.069, 0.014, satin)
        m.disc(0x594542, 0, 0.225, 0.274, 0.034, 0.007, iron, tier=F)
        for sign in [-1, 1]:
            u = sign * 0.124
            m.box(0x6F6B64, u, 0.161, 0.312, 0.015, 0.211, 0.023, iron)
            m.box(IVORY, u, 0.157, 0.325, 0.004, 0.177, 0.003, iron, tier=F)
            for y in [0.071, 0.257]:
                m.box(0x343338, u, y, 0.302, 0.04, 0.015, 0.041, iron, tier=F)
            m.part("post", 0x211F20, sign * 0.078, 0.642, 0.025, 0.15, 0.031, 0.15, satin)
            for k in range(3):
                m.disc(
                    0x7A604C if k != 1 else 0x634B3F,
                    sign * 0.078,
                    0.671 + 0.032 * k,
                    0.025,
                    0.155,
                    0.006,
                    satin,
                    tier=F,
                )
        m.box(0x74685B, 0, 0.017, 0.389, 0.274, 0.031, 0.01, steel)
        m.box(BLACK, 0, 0.018, 0.396, 0.097, 0.007, 0.006, satin, tier=F)
    for sign in [-1, 1]:
        p.box(BLACK, -1.338 + 0.123 * sign, 0.214, 0.113, 0.01, 0.423, 0.208, satin)
        for y in [0.032, 0.17, 0.308]:
            p.box(0x393435, -1.338 + 0.11 * sign, y, 0.218, 0.015, 0.055, 0.012, iron, tier=F)
    p.edge(0x363334, -1.338, 0.434, 0.114, 0.255, 0.016, 0.217, satin)
    # Two compartments for stirrers and wrapped straws between the lids and warmer.
    tray = p.group("Condiment rack", (-1.144, 0, 0.087))
    tray.box(BLACK, 0, 0.005, 0, 0.114, 0.01, 0.287)
    for u in [-0.053, 0.053]:
        tray.box(0x66584C, u, 0.06, 0, 0.009, 0.114, 0.287, oak)
    for z in [-0.139, 0, 0.139]:
        tray.box(0x715E51, 0, 0.055, z, 0.11, 0.101, 0.008, oak)
    for i in range(12):
        u = (i % 4 - 1.5) * 0.018
        for side in [1, -1]:
            h = (0.157 if side == 1 else 0.189) + ((5 * i) % 7) * 0.003
            tray.box(
                0xDACEA3 if side == 1 else IVORY,
                u,
                h / 2 + 0.01,
                side * 0.067 + 0.03 * (i // 4 - 1),
                0.012,
                h,
                0.005,
                satin,
                roll=(i % 3 - 1) * 0.04,
                tier=F,
            )


def carton(p):
    # Each pack has its own front; the numbers belong to the same printed
    # sheet used for the counter. Leave actual gaps in frequently used slots.
    for col in range(3):
        rack = p.group("Counter stock " + str(1 + col), (-0.21 + col * 1.034, 0, 0))
        for j in range(10):
            x = (j - 4.5) * 0.099
            rack.box(0x888A87, x - 0.049, 1.664, -1.363, 0.004, 1.103, 0.042, iron, tier=F)
            for row in range(7):
                k = j * 29 + row * 13 + col * 31
                if k % 22 == 5:
                    continue
                y = 1.121 + 0.157 * row
                deep = 0.048 - (k % 4) * 0.0035
                face = -1.385 + deep
                rack.box(0xE3DDCA, x, y + 0.0685, face - 0.5 * deep, 0.089, 0.137, deep, satin)
                # The centre rack is the sole order index. Side bays are
                # reserve stock, so show the wrappers without a repeated number.
                numbered = col == 1
                face_id = (j + col + row + 2) % 10 if not numbered else j
                rack.ticket(
                    (4 + round(24.4 * face_id), 736 + round(39.7 * (6 - row)), 24, 39 if numbered else 26),
                    x,
                    y + (0.0685 if numbered else 0.086),
                    face + 0.0015,
                    0.088,
                    0.136 if numbered else 0.096,
                    kind=ink,
                )
        rack.box(0xADA89F, 0.49, 1.664, -1.363, 0.004, 1.103, 0.042, iron)
        rack.box(0x393632, 0, 2.249, -1.378, 1.014, 0.017, 0.113)
    for a in (-1.872, -1.134):
        for y in [1.123, 1.366]:
            p.box(0x868686, a + 0.148, y, -1.226, 0.023, 0.021, 0.047, steel, tier=F)
        for j in range(3):
            p.disc(0x464447, a + 0.224, 1.152 + 0.036 * j, -1.23, 0.024, 0.012, satin, tilt=pi / 2, tier=F)


def sale(p, u, index):
    m = p.group("Point of sale " + str(index), (u, 0, 0))
    # Recessed coin chute and open-sided bagging space on the right.
    m.box(0x57565A, 0.126, 1.022, 0.368, 0.142, 0.089, 0.087, satin)
    m.edge(0xBEB6AB, 0.126, 1.068, 0.364, 0.131, 0.012, 0.085, steel)
    m.box(0x282221, 0.126, 1.075, 0.367, 0.11, 0.004, 0.057)
    for side in [-1, 1]:
        m.box(0xC0B7A8, 0.126 + side * 0.061, 1.082, 0.366, 0.009, 0.024, 0.084, iron)
    m.box(0xB79B7B, 0.126, 1.08, 0.405, 0.122, 0.017, 0.009, iron)
    m.box(0x333538, -0.067, 1.028, 0.354, 0.181, 0.012, 0.068, satin)
    m.box(0x649483, -0.069, 1.082, 0.354, 0.147, 0.005, 0.003, bulb, tier=F)
    m.box(0x252325, -0.162, 1.11, 0.338, 0.021, 0.058, 0.017, iron, tier=F)
    for k in range(5):
        m.box(0x969EA2, k * 0.056 - 0.123, 1.141, 0.331, 0.039, 0.013, 0.004, steel, tier=F)
    t = m.group("Customer tray", (0.47, 0.977, 0.302))
    t.edge(0x1D5C4F, 0, 0.006, 0, 0.252, 0.012, 0.155, satin)
    for sign in [1, -1]:
        t.edge(0x287661, 0.121 * sign, 0.016, 0, 0.01, 0.019, 0.145, satin)
        t.edge(0x287661, 0, 0.016, 0.073 * sign, 0.244, 0.019, 0.01, satin)
    for i in range(12):
        t.box(0x215044, 0.016 * i - 0.088, 0.013, 0, 0.005, 0.003, 0.12, satin, tier=F)
    # Tap reader on a separate stand, the screen clear of the scanner.
    t = m.group("Contactless reader", (0.501, 0.977, 0.01))
    t.edge(0x303435, 0, 0.008, 0, 0.122, 0.016, 0.136, satin)
    t.bar(0x515050, (0, 0.009, 0), (0, 0.121, 0.012), 0.048)
    head = t.group("Angled keypad", (0, 0.123, 0.012), tilt=-0.829)
    head.edge(BLACK, 0, 0, 0, 0.115, 0.195, 0.036, satin)
    head.box(0x8DB39F, 0, 0.049, 0.019, 0.088, 0.066, 0.003, bulb)
    for j in range(3):
        for k in range(4):
            head.box(
                (0xBB4942, 0xE8BC62, 0x38765C)[j] if k == 3 else IVORY,
                (j - 1) * 0.031,
                -k * 0.022,
                0.021,
                0.025,
                0.016,
                0.005,
                satin,
                tier=F,
            )
    m.box(0xBFBAB3, 0, 1.109, -0.171, 0.055, 0.175, 0.081, iron)
    for dz in [-0.334, 0.074]:
        m.edge(0x94918F, 0.054, 0.981, dz, 0.092, 0.008, 0.014, steel, tier=F)


def furnish(s, meta):
    half = meta["width"] * 0.5
    left = s.key == "tea"
    endcap(s.group("Aisle head", (half - 0.469 if left else 2.294 - half, 0, 0)), left)
    if left:
        counter = s.group("Cash desks, along the left wall", (half - 3.368, 0, -3.213), yaw=pi / 2)
        coffee(counter)
        carton(counter)
        sale(counter, 0.176, 1)
        sale(counter, 1.611, 2)
        for j in range(3):
            y = 1.094 + 0.146 * j
            counter.box(0xA49886, -0.69, y - 0.003, 0.204, 0.66, 0.018, 0.015, steel)
            counter.box(IVORY, -0.69, y - 0.005, 0.206, 0.448, 0.047, 0.005, satin)
    else:
        # The leading edge of the lunch chiller stops short of the entrance.
        fridge = s.group("Rice and lunch well", (4.768 - half, 0, -3.406), yaw=-pi / 2)
        for a in [-1, 1]:
            for top in [0.343, 0.607, 0.871, 1.135]:
                fridge.box(0xB7B4A5, a * 0.934, top + 0.008, 0.558, 1.835, 0.016, 0.013, iron)
            fridge.box(IVORY, a * 0.935, 2.038, 0.578, 0.53, 0.198, 0.006, satin)
            fridge.box(0x858988, a * 0.947, 0.208, 0.564, 1.811, 0.163, 0.021, iron)
            for j in range(5):
                fridge.box(0x3E4343, a * 0.947, 0.155 + 0.025 * j, 0.577, 1.761, 0.011, 0.007, satin, tier=F)
            fridge.box(BLACK, a * 1.62, 0.325, 0.563, 0.149, 0.053, 0.019, satin)
            fridge.box(0xBFBF83, a * 1.62, 0.325, 0.574, 0.127, 0.036, 0.005, bulb, tier=F)
    for i in range(3):
        door = s.group("Bottle bank", ((1 if left else -1) * (half - (0.779 + i * 1.547)), 0, -7.893))
        door.box(0x797678, 0, 0.162, 0.23, 1.447, 0.176, 0.013, iron)
        for y in [0.106, 0.13, 0.154, 0.178, 0.202, 0.226]:
            door.box(BLACK, 0, y, 0.24, 1.389, 0.01, 0.009, satin, tier=F)
        for sign in (-1, 1):
            door.box(0x42464A, sign * 0.363, 1.944, 0.242, 0.675, 0.032, 0.041, steel)
            door.box(0xB8BEC2, sign * 0.363, 0.309, 0.241, 0.674, 0.025, 0.034, iron)
            for y in (0.382, 1.883):
                door.edge(0xD3D4CB, 0.739 * sign, y, 0.264, 0.034, 0.073, 0.028, steel, tier=F)
