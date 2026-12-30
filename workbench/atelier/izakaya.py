"""西口や. A fictional tenant on the west half of 14329a65.
The street plane, the two stools in the window and the staff passage align
with the existing local frame. Loaded by model.py with the shared tools.
"""

wood = 0x844632
sugi = 0xB57543
dark = 0x382321
oak = 0x623421
black = 0x1E1C1D
brass = 0xBD8750
steel = 0xAAA89E
cream = 0xFFEDCE
red = 0xAC2A1B
w = site["width"]
h = w * 0.5
door, span = site["door"]
left, right = door - span / 2, door + span / 2
section("01  Cedar posts and sill")
box(O, "Wall", 0x2A2628, 0, 2.1, -0.04, w, 4.46, 0.201)
for j in range(17):
    box(O, "Oak", [oak, 0x925236, 0x7A4B2B][j % 3], 0, 0.117 + j * 0.242, 0.065, w - 0.05, 0.239, 0.009)
box(O, "Iron", 0x5A5449, 0, -0.155, 0.04, w, 0.35, 0.13, 0.009)
for i in range(23):
    box(O, "Wall", 0x5F5550, (i - 11) * (w - 0.01) / 23, -0.158, 0.105, (w - 0.08) / 23, 0.342, 0.021, 0.004)
box(O, "Wall", 0xBD945F, 0, 4.224, 1.51, w, 0.1, 3.23)
box(O, "Oak", 0x4F3026, 0, 2.17, 2.813, w, 4.63, 0.161)
for side in (-1, 1):
    box(O, "Wall", 0xC6996F, side * (h - 0.05), 2.145, 1.45, 0.094, 4.365, 3.2)
    box(O, "Oak", dark, side * (h - 0.135), -0.055, 1.454, 0.256, 0.37, 2.82, 0.012)
    box(O, "Iron", black, side * (h - 0.135), -0.058, 0.233, 0.261, 0.39, 0.265, 0.01)
    for dy in [0.01, 0.18]:
        for z in [0.346, 2.604]:
            rod(O, "Fine", brass, (side * (h - dy), -0.237, z), (side * (h - dy), -0.253, z), 0.014)
for i in range(-3, 4):
    box(O, "Oak", dark, i * 1.016, 2.093, 2.641, 0.159, 4.15, 0.178, 0.01)
for l, r in [(-h + 0.244, left), (right, h - 0.244)]:
    mid = (l + r) * 0.5
    ww = r - l
    close = l < 0
    sill = 0.812 if close else 1.113
    box(O, "Oak", dark, mid, 0.038, (sill + 0.09) / 2, ww, 0.113, sill - 0.076)
    n = round(ww / 0.126)
    for j in range(n):
        u = l + (j + 0.5) * ww / n
        box(
            O,
            "Oak",
            [oak, wood, 0x6B3C27][j % 3],
            u,
            -0.046,
            sill * 0.5 + 0.054,
            ww / n - 0.004,
            0.062,
            sill - 0.15,
            0.005,
        )
        box(O, "Oak", dark, u, -0.094, 0.487, 0.033, 0.059, 0.418)
    box(O, "Wall", 0xECD6AF, mid, 0.034, 2.526, ww, 0.046, 0.294)
    for j in range(n // 2):
        box(O, "Oak", dark, l + j * ww / (n // 2), -0.051, 2.521, 0.035, 0.113, 0.279)
    for z in [0.244, 0.707, sill, 2.348, 2.698]:
        box(O, "Oak", dark, mid, -0.052, z, ww + 0.032, 0.181, 0.074, 0.01)
    if close:
        # Sanded lower half, clear upper transoms and fine timber lattice.
        box(O, "Wall", 0xC7AF86, mid, 0.048, 1.308, ww, 0.027, 0.961)
        pane(O, "Glass", 0xE4E5EF, mid, -0.033, 1.56, ww, 1.492)
        box(O, "Oak", oak, mid, -0.049, 1.804, ww, 0.129, 0.068, 0.006)
        for j in range(1, 19):
            x = l + j * ww / 19
            low = 0.843 if j <= 9 else 1.826
            box(O, "Oak", 0x5D3B2B, x, -0.082, (2.325 + low) / 2, 0.035, 0.043, 2.325 - low, 0.005)
        box(O, "Oak", dark, mid, -0.058, 1.565, 0.079, 0.14, 1.521, 0.005)
        sign(O, "flag0", -1.26, -0.071, 1.356, 0.421, 0.632)
    else:
        pane(O, "Glass", 0xD1D9EB, mid, 0.011, 1.715, ww, 1.222)
        for j in range(7):
            box(O, "Oak", oak, r - 0.107 * j, -0.052, 1.724, 0.035, 0.106, 1.22, 0.005)
        for j in range(33):
            box(
                O,
                "Rib",
                [0xBB8A57, 0xD6A969, 0xBD8143][j % 3],
                mid,
                0.079,
                1.792 + j * 0.016,
                ww - 0.127,
                0.017,
                0.014,
            )
        for k in (-1, 0, 1):
            box(O, "Cotton", 0x825A30, mid + k * 0.86, 0.065, 2.05, 0.024, 0.008, 0.54)
        rod(O, "Wall", 0x775241, (l + 0.04, 0.077, 1.781), (r - 0.04, 0.077, 1.781), 0.021)
        sign(O, "flag1", 1.353, -0.052, 1.455, 0.326, 0.489)
    box(O, "Oak", 0x875034, mid, -0.043, sill, ww + 0.035, 0.243, 0.054, 0.007)
    for end in (l, r):
        box(O, "Oak", dark, end, -0.042, 1.454, 0.101, 0.191, 2.702, 0.007)

section("02  Sliding joinery")
for direction, prefix in [(-1, "Left_"), (1, "Right_")]:
    x = door + span * direction * 0.25
    box(O, prefix + "Wall", 0x4C2D1F, x, -0.015, 0.471, span * 0.5 - 0.005, 0.064, 0.65)
    for j in range(4):
        box(O, prefix + "Wall", 0x795038, x + (j - 1.5) * 0.145, -0.054, 0.478, 0.14, 0.04, 0.485)
    pane(O, prefix + "Glass", 0xD6DBDC, x, -0.02, 1.531, 0.639, 1.53)
    for u in [x - 0.323, x + 0.323]:
        box(O, prefix + "Wall", dark, u, -0.05, 1.247, 0.048, 0.073, 2.218, 0.006)
    for z in [0.18, 0.754, 2.296]:
        box(O, prefix + "Wall", dark, x, -0.062, z, 0.693, 0.076, 0.068, 0.004)
    u = door + direction * 0.109
    path(
        O,
        prefix + "Wall",
        brass,
        [(u, -0.087, 0.859), (u, -0.157, 0.859), (u, -0.157, 1.431), (u, -0.087, 1.431)],
        0.016,
        9,
    )
    for j in range(-1, 2):
        box(O, prefix + "Wall", 0xE3D5BC, x + j * 0.105, -0.046, 1.09, 0.028, 0.023, 0.028)
    if direction > 0:
        sign(O, "open", x, -0.126, 1.465, 0.23, 0.107, prefix + "Print")
box(O, "Oak", dark, door, 0.017, 2.54, span, 0.216, 0.445, 0.008)
for j in range(3):
    box(O, "Iron", brass, door, -0.013 * j - 0.017, 0.12, span, 0.008, 0.013)

section("03  Fascia and the noren")
box(O, "Oak", dark, 0, -0.154, 3.297, w, 0.419, 1.104, 0.009)
for j in range(5):
    box(
        O,
        "Oak",
        [0x442720, 0x4F2B21, 0x502E20][j % 3],
        0,
        -0.366,
        2.933 + j * 0.2,
        w - 0.079,
        0.077,
        0.197,
        0.005,
    )
for z in (2.837, 3.813):
    box(O, "Iron", black, 0, -0.28, z, w, 0.65, 0.124, 0.009)
    box(O, "Iron", brass, 0, -0.609, z - 0.012, w - 0.065, 0.013, 0.015)
letters(O, "西口や", 0.478, -0.471, 3.387, 2.826, 0.554, 0xFFE3AF, 0.073)
sign(O, "front", -2.294, -0.423, 3.385, 1.961, 0.613, "Lit")
box(O, "Oak", dark, 2.936, -0.435, 3.386, 0.701, 0.065, 0.624, 0.022)
sign(O, "seal", 2.936, -0.474, 3.386, 0.61, 0.594, "Lit")
for j in range(17):
    u = (j - 8) * w / 17
    box(O, "Iron", 0x393330, u, -0.564, 2.792, w / 17 - 0.003, 1.08, 0.062, 0.006, 0.167)
    box(O, "Iron", 0x211C19, u - w / 34, -0.564, 2.815, 0.019, 1.09, 0.088, 0.004, 0.167)
box(O, "Oak", 0x3B241C, 0, -1.084, 2.623, w, 0.075, 0.195, 0.008)
box(O, "Iron", brass, 0, -1.125, 2.528, w, 0.019, 0.014)
for x in (-2.5, -0.74, 1.06, 2.74):
    rod(O, "Iron", black, (x, -0.436, 3.794), (x, -0.939, 3.866), 0.019)
    turn(O, "Iron", black, x, -0.937, 3.708, [(0.132, 0), (0.128, 0.038), (0.065, 0.122), (0.037, 0.164)])
    turn(O, "Glow", 0xFFDF99, x, -0.937, 3.701, [(0.102, 0), (0.107, 0.012)])
    source(O, x, -0.992, 3.661, (x, -0.397, 3.245), 7, 0.224)
rod(O, "Iron", brass, (door - 1.08, -0.611, 2.484), (door + 1.08, -0.611, 2.484), 0.018, 14)
for j in (-1, 0, 1):
    x = door + j * 0.608

    # The cotton is continuous from the top loops to the weighted hem.
    def point(u, v):
        return O(
            x + (u - 0.5) * 0.582 + (1 - v) * 0.019 * sin(5 * u + j),
            -0.606 + 0.024 * sin(tau * (2 * u + 0.08 * v) + j) + 0.009 * cos(31 * u) - 0.029 * (1 - v) ** 2,
            1.903 + v * 0.551 + 0.021 * (1 - v) * sin(6 * u + j),
        )

    grid("Noren_Print", 0xFFFFFF, 25, 6, point, "cloth" + str(j + 1), smooth=True)
    for i in range(3):
        u = x + (i - 1) * 0.199
        box(O, "Noren_Cotton", 0x1E3142, u, -0.611, 2.464, 0.069, 0.05, 0.081, 0.009)
    for i in range(12):
        rod(O, "Noren_Cotton", 0x242838, point(i / 12, 0), point((i + 1) / 12, 0), 0.004, 5)
for x in (door - 0.945, door + 0.945):
    rod(O, "Iron", black, (x, -0.615, 2.477), (x, -0.615, 2.774), 0.011)

section("04  Paper lanterns")


def lantern():
    # Dark waxed ends, translucent red centre, and a rib at each fold.
    def radius(y):
        return (
            0.204
            - 0.038 * (abs(y) / 0.252) ** 2
            - 0.018 * (abs(y) / 0.252) ** 6
            - 0.045 * max(0, abs(y) - 0.252) / 0.03
        )

    profile = []
    colour = []
    for j in range(-26, 27):
        y = 0.0105 * j
        a = abs(j) / 26
        r = radius(y)
        profile.append((r - 0.002 * (1 - j % 2), y))
        for i in range(24):
            shade = 1 - 0.08 * (1 - cos(i * tau / 24))
            colour.append(
                (int((209 - 88 * a**2) * shade) << 16)
                + (int((61 - 45 * a**2) * shade) << 8)
                + int(18 - 11 * a)
            )
    turn(O, "Glow", colour, 0, 0, 0, profile, 24)
    for side in (-1, 1):
        turn(O, "Iron", black, 0, 0, side * 0.278, [(0.113, -0.026), (0.114, 0.026)])
    for j in range(-12, 13):
        y = 0.021 * j
        ring(O, "Rib", 0xB03416, 0, 0, y, radius(y) - 0.001, 0.0021, 24)

    def lamp_label(u, v):
        y = 0.368 * (v - 0.5)
        r = radius(y) + 0.0027
        a = (u - 0.5) * 1.22
        return O(r * sin(a), -r * cos(a), y)

    grid("Lit", 0xFFFFFF, 12, 16, lamp_label, "lamp", smooth=True)
    rod(O, "Iron", black, (0, 0, 0.303), (0, 0, 0.655), 0.009)


for i, x in enumerate([-2.97, -1.96, 1.957, 2.978]):
    instance("Chochin", F(x, -0.759, 0.12 * cos(i * 4), 2.151 + sin(i) * 0.02), lantern)
    source(O, x, -0.619, 2.136, (x, -0.025, 1.704), 4, 0.35, (1, 0.266, 0.042))

section("05  Street furniture")
board = F(-2.447, -0.89, 0.139)
# Tilt the written face with the two front rails. A vertical panel set
# between the pairs of legs loses the end of each price from across the road.
slant = -atan2(0.253, 1.221)
centreY = -(1.225 - 0.663) * 0.253 / 1.221
box(board, "Oak", wood, 0, centreY, 0.663, 0.606, 0.048, 1.069, 0.008, slant)
sign(board, "stand", 0, centreY - 0.027 * cos(slant), 0.663 - 0.027 * sin(slant), 0.582, 0.977, pitch=slant)
for side in (-1, 1):
    for k in (-1, 1):
        bar(board, "Oak", oak, (side * 0.323, k * 0.253, 0.004), (side * 0.323, 0, 1.225), 0.056)
    rod(board, "Fine", brass, (side * 0.305, 0.018, 1.153), (side * 0.365, 0.018, 1.153), 0.027)
    path(
        board,
        "Fine",
        brass,
        [(side * 0.327, -0.164, 0.468), (side * 0.327, 0, 0.389), (side * 0.327, 0.164, 0.468)],
        0.004,
    )
shade(O, -2.447, -0.89, 0.006, 0.991, 0.659)
shade(O, 2.663, -0.745, 0.006, 1.158, 0.803)
for x in [2.354, 2.976]:
    for y in [-0.921, -0.563]:
        rod(O, "Iron", black, (x - 0.023, y, 0.044), (x + 0.023, y, 0.044), 0.043, 12)
box(O, "Iron", 0x403C36, 2.663, -0.745, 0.081, 0.83, 0.523, 0.035, 0.008)
for j in (0, 1):
    f = F(2.663, -0.745, 0.015 * j, 0.084 + 0.307 * j)
    box(f, "Lacquer", 0x832318, 0, 0, 0.135, 0.803, 0.503, 0.258, 0.012)
    for z in (0.042, 0.26):
        box(f, "Lacquer", red, 0, 0, z, 0.835, 0.535, 0.068, 0.005)
    for i in range(8):
        box(f, "Fine", red, (i - 3.5) * 0.115, -0.259, 0.144, 0.026, 0.021, 0.173)
    sign(f, "seal", 0.021, -0.276, 0.145, 0.135, 0.135, "Tag")
    for i in range(5):
        box(f, "Fine", red, (i - 2) * 0.161, 0, 0.292, 0.012, 0.514, 0.035)


# Service conduits and the drain spout stop at the grate.
for x in (-h + 0.094, h - 0.072):
    path(O, "Iron", 0x453935, [(x, -0.51, 3.744), (x, -0.501, 0.331), (x, -0.571, 0.164)], 0.045, 12)
    for z in (0.41, 1.9, 2.462):
        ring(O, "Fine", 0x968479, x, -0.506, z, 0.052, 0.007, 12)
box(O, "Iron", 0x645B55, -3.365, -0.094, 1.245, 0.197, 0.206, 0.328, 0.013)
rod(O, "Fine", 0x374442, (-3.365, -0.197, 1.298), (-3.365, -0.213, 1.298), 0.067, 16)
for k in range(2):
    path(
        O,
        "Fine",
        0x8E7961,
        [
            (-3.39 + 0.045 * k, -0.172, 1.195),
            (-3.39 + 0.045 * k, -0.172, 0.535),
            (-3.39 + 0.045 * k, -0.112, 0.425),
        ],
        0.012,
    )

section("06  Back bar · cellar")


def sake():
    part(O, "Sake", "Object", 0x304332, 0, 0, 0)
    turn(O, "Fine", 0xC8AC77, 0, 0, 0.312, [(0.019, 0), (0.02, 0.031), (0.018, 0.038)], 10)


def bottle(f, k, s=1):
    instance("Sake green", f, sake, s)
    grid(
        "Tag",
        0xFFFFFF,
        7,
        1,
        lambda u, v: f(
            0.0478 * s * sin((u - 0.5) * 2.391), -0.0478 * s * cos((u - 0.5) * 2.391), (0.042 + v * 0.147) * s
        ),
        "sake" + str(k % 8),
        smooth=True,
    )


for i in range(5):
    for j in range(2 if i != 2 else 1):
        bottle(
            F(2.332 + 0.164 * i, -0.884 + 0.188 * j, 0.26 * sin(i * 5 + j), 0.703),
            i + 2 * j,
            0.9 + 0.1 * cos(i * 3.5),
        )
for side in (-1, 1):
    x = side * 2.398
    box(O, "Oak", dark, x, 4.088, 1.531, 2.245, 0.122, 2.443)
    box(O, "Oak", 0x381B14, x, 3.901, 0.605, 2.257, 0.456, 1.054, 0.016)
    for j in range(4):
        u = x + (j - 1.5) * 0.557
        box(O, "Oak", 0x77402E, u, 3.655, 0.622, 0.544, 0.034, 0.912, 0.006)
        box(O, "Iron", steel, u, 3.623, 0.966, 0.173, 0.03, 0.023)
    for end in (-1, 1):
        box(O, "Oak", oak, x + 1.124 * end, 3.921, 1.864, 0.069, 0.481, 1.55, 0.007)
    for j, z in enumerate((1.131, 1.613, 2.105, 2.52)):
        box(O, "Oak", wood, x, 3.879, z, 2.284, 0.493, 0.051, 0.006)
        box(O, "Glow", 0xFFCA79, x, 3.686, z - 0.04, 2.19, 0.026, 0.024)
        if j == 3:
            continue
        rod(O, "Iron", brass, (x - 1.124, 3.639, z + 0.121), (x + 1.124, 3.639, z + 0.121), 0.009)
        for k in range(14):
            u = x + (k - 6.5) * 0.142
            if (k + j * 2 + side * 4) % 13 in (0, 1, 2):
                continue
            s = [0.93, 1, 0.86, 0.87, 0.75][(k // 3 + 2 * j) % 5]
            bottle(
                F(u, 3.78 + rng.uniform(-0.048, 0.063), rng.uniform(-0.37, 0.37), z + 0.026),
                k // 2 + 3 * j + side,
                s,
            )
    source(O, x, 3.411, 2.498, (x, 3.829, 1.648), 13, 1.89, (1, 0.599, 0.315), "Bottle wash", 0.21)

section("07  Stainless kitchen and pass")
box(O, "Iron", steel, 0, 4.049, 1.364, 2.499, 0.163, 2.429, 0.023)
box(O, "Iron", 0x8C8983, 0, 3.873, 2.411, 2.509, 0.751, 0.471, 0.026)
box(O, "Iron", 0x303234, 0, 3.472, 2.315, 2.411, 0.069, 0.207)
for j in range(31):
    u = (j - 15) * 0.076
    box(O, "Iron", steel, u, 3.43, 2.302, 0.063, 0.058, 0.172, 0.004)
box(O, "Iron", 0xC1BFB4, 0, 3.46, 2.141, 2.569, 0.182, 0.117, 0.01)
box(O, "Glow", 0xFFEBAB, 0, 3.512, 2.073, 2.34, 0.094, 0.029)
source(O, 0, 3.48, 2.025, (0, 3.879, 1.139), 14, 1.971, (1, 0.853, 0.57), "Grill", 0.25)
box(O, "Iron", 0x757575, 0, 3.825, 0.612, 2.534, 0.541, 1.07, 0.014)
box(O, "Iron", 0xB9B8AE, 0, 3.827, 1.141, 2.559, 0.581, 0.083, 0.012)
for j in range(3):
    x = (j - 1) * 0.832
    box(O, "Iron", 0x9D998E, x, 3.536, 0.61, 0.817, 0.045, 0.89, 0.008)
    box(O, "Iron", 0x534B47, x, 3.492, 0.898, 0.457, 0.06, 0.052, 0.008)
box(O, "Iron", 0x413633, -0.129, 3.776, 1.236, 1.348, 0.392, 0.113, 0.006)
box(O, "Wall", 0x201811, -0.129, 3.776, 1.3, 1.245, 0.382, 0.019)
for j in range(29):
    x = -0.724 + j * 0.043
    rod(O, "Fine", steel, (x, 3.578, 1.322), (x, 3.972, 1.322), 0.006)
for j in range(4):
    x = -0.65 + 0.332 * j
    rod(O, "Iron", black, (x, 3.572, 1.233), (x, 3.511, 1.233), 0.041, 12)
    box(O, "Fine", cream, x, 3.506, 1.252, 0.011, 0.008, 0.025)
# Stand-offs into the steel back wall and lower pressure pads behind the tickets.
for x in (-1.153, 0.178, 1.164):
    rod(O, "Iron", black, (x, 3.896, 1.948), (x, 4.013, 1.948), 0.015)
    rod(O, "Fine", steel, (x, 3.955, 1.948), (x, 3.99, 1.948), 0.043)
rod(O, "Iron", black, (-1.2, 3.904, 1.948), (1.2, 3.904, 1.948), 0.022)
for i in range(6):
    x = -0.695 + i * 0.176
    box(O, "Iron", brass, x, 3.894, 1.925, 0.028, 0.034, 0.058)
    box(O, "Iron", 0x75654B, x, 3.877, 1.919, 0.029, 0.021, 0.044, 0.003)
    box(O, "Object", 0xE8D7BE, x, 3.877, 1.845, 0.117, 0.006, 0.157)
    sign(O, "order" + str(i % 3), x, 3.871, 1.845, 0.113, 0.159, "Tag", -0.093 * sin(i * 3))
for k in range(4):
    x = 0.565 + 0.157 * k
    rod(O, "Fine", steel, (x, 3.9, 1.532), (x, 3.9, 1.958), 0.011)
    rod(O, "Iron", steel, (x, 3.9, 1.583), (x, 3.856, 1.531), 0.012)
    if k % 2 == 0:
        ellipse(O, "Object", 0xAEB1AD, x, 3.851, 1.503, 0.062, 0.021, 0.079)
    else:
        box(O, "Iron", 0xAAA79C, x, 3.85, 1.496, 0.097, 0.015, 0.112, 0.005)
        for l in (-1, 0, 1):
            box(O, "Fine", 0x564D47, x + l * 0.023, 3.842, 1.487, 0.009, 0.002, 0.071)
turn(
    O,
    "Iron",
    0x928C81,
    0.952,
    3.758,
    1.179,
    [(0.129, 0), (0.134, 0.16), (0.148, 0.171), (0.132, 0.184), (0.117, 0.179), (0.115, 0.027)],
)
for side in (-1, 1):
    rod(O, "Iron", black, (0.952 + side * 0.125, 3.757, 1.311), (0.952 + side * 0.209, 3.757, 1.32), 0.022)
turn(
    O,
    "Lacquer",
    black,
    -1.033,
    3.757,
    1.178,
    [(0.09, 0), (0.138, 0.065), (0.134, 0.189), (0.1, 0.238), (0.045, 0.25), (0.042, 0.276)],
)
for l, r in [(-3.246, -0.107), (0.767, 3.246)]:
    m = (l + r) * 0.5
    box(O, "Oak", dark, m, 2.489, 0.598, r - l - 0.112, 0.623, 1.023)
    box(O, "Oak", 0xE1A166, m, 2.493, 1.135, r - l, 0.798, 0.11, 0.024)
    box(O, "Oak", 0xB76F3E, m, 2.78, 1.23, r - l, 0.177, 0.103, 0.012)
    box(O, "Glow", 0xFFC168, m, 2.177, 1.071, r - l - 0.2, 0.091, 0.012)
    for j in range(int((r - l - 0.16) / 0.088)):
        box(O, "Oak", 0x87402C, l + 0.127 + 0.088 * j, 2.158, 0.595, 0.059, 0.06, 0.946)
    rod(O, "Iron", brass, (l + 0.087, 2.028, 0.321), (r - 0.087, 2.028, 0.321), 0.024, 12)
    for side in (l + 0.126, r - 0.126):
        rod(O, "Iron", brass, (side, 2.188, 0.321), (side, 2.025, 0.321), 0.018)

for x in (-0.421, 1.014):
    box(O, "Oak", dark, x, 2.726, 1.296, 0.384, 0.163, 0.03, 0.006)
    for y in (2.653, 2.799):
        box(O, "Oak", sugi, x, y, 1.314, 0.384, 0.012, 0.031, 0.003)
    for j in range(3):
        turn(
            O,
            "Object",
            0xFFE7C0,
            x + 0.111 * j - 0.111,
            2.717,
            1.312,
            [(0.031, 0), (0.044, 0.018), (0.043, 0.061), (0.038, 0.061), (0.028, 0.012)],
            12,
        )
        ring(O, "Fine", 0x455668, x + 0.111 * j - 0.111, 2.717, 1.354, 0.043, 0.002)
section("08  Lacquerware and settings")


def condiments():
    box(O, "Lacquer", 0x432221, 0, 0, 0.013, 0.33, 0.174, 0.025, 0.009)
    turn(
        O, "Lacquer", 0x3B1A12, -0.092, 0, 0.026, [(0.042, 0), (0.052, 0.014), (0.029, 0.098), (0.026, 0.109)]
    )
    turn(O, "Object", 0xC43720, -0.092, 0, 0.127, [(0.023, 0), (0.028, 0.022), (0.022, 0.035)])
    rod(O, "Fine", red, (-0.092, 0, 0.148), (-0.031, 0, 0.17), 0.008)
    turn(O, "Object", 0xDBC28C, 0.015, 0.018, 0.026, [(0.032, 0), (0.032, 0.089)])
    turn(O, "Fine", red, 0.015, 0.018, 0.113, [(0.034, 0), (0.032, 0.014)])
    turn(
        O,
        "Object",
        0x171A1B,
        0.097,
        -0.018,
        0.026,
        [(0.037, 0), (0.043, 0.101), (0.037, 0.101), (0.035, 0.062)],
        14,
    )
    # Edge around a lacquer tray. Rim, shaker holes and lip of spout
    # are made at their real size so they roll out of sight at range.
    for side in [-1, 1]:
        box(O, "Lacquer", 0x69271C, 0, side * 0.081, 0.028, 0.324, 0.011, 0.032, 0.003)
        box(O, "Lacquer", 0x69271C, side * 0.159, 0, 0.028, 0.011, 0.152, 0.032, 0.003)
    for j in range(5):
        a = j * tau / 5
        turn(
            O,
            "Fine",
            black,
            0.015 + 0.017 * cos(a),
            0.018 + 0.017 * sin(a),
            0.127,
            [(0.003, 0), (0.003, 0.001)],
            6,
        )
    ring(O, "Fine", 0x946C3E, 0.097, -0.018, 0.126, 0.04, 0.003)
    rod(O, "Fine", dark, (-0.031, 0, 0.17), (-0.030, 0, 0.1703), 0.005, 7)
    for j in range(12):
        a = j * 2.4
        r = 0.018 + 0.009 * cos(j * 1.78)
        rod(
            O,
            "Fine",
            0xE7C38A,
            (0.097 + sin(a) * r, -0.018 + cos(a) * r, 0.091),
            (0.097 + sin(a) * r * 1.661, -0.018 + cos(a) * r * 1.75, 0.257 + 0.009 * sin(j * 31)),
            0.0036,
            5,
        )


def stool():
    turn(
        O,
        "Iron",
        black,
        0,
        0,
        0,
        [
            (0.176, 0),
            (0.178, 0.021),
            (0.124, 0.049),
            (0.052, 0.061),
            (0.045, 0.536),
            (0.144, 0.595),
            (0.191, 0.636),
            (0.19, 0.658),
        ],
    )
    turn(
        O,
        "Lacquer",
        0xB32E20,
        0,
        0,
        0.644,
        [(0.181, 0), (0.213, 0.017), (0.21, 0.086), (0.194, 0.101), (0.081, 0.112)],
        24,
    )
    ring(O, "Fine", 0xE05F33, 0, 0, 0.715, 0.208, 0.004)
    ring(O, "Fine", steel, 0, 0, 0.169, 0.15, 0.012)
    for j in [-1, 1]:
        rod(O, "Fine", steel, (j * 0.03, 0, 0.169), (j * 0.151, 0, 0.169), 0.011)


for j, x in enumerate([-2.7, -1.703, -0.691, 1.24, 2.06, 2.878]):
    instance("Bar stool", F(x, 1.891 + 0.006 * sin(j), 0, 0.07), stool, (0.915, 0.915, 1))
    shade(O, x, 1.891, 0.071, 0.664, 0.544)
    if j in (0, 2, 4):
        instance("Condiments", F(x - 0.04, 2.466, 0.071 * sin(j), 1.191), condiments)
    if j in (1, 5):
        for k in range(3):
            part(O, "Sideplate", "Object", 0xF3E5D6, x, 2.46, 1.191 + k * 0.013, 0.61)
# Keep a 650 mm aisle even at the widest seat. Place the trestles
# beyond both knee envelopes. Serve from the open centre of the room.
assert (1.891 - 0.006 - 0.197) - (0.792 + 0.235) >= 0.65
for x in [-2.25, 2.261]:
    end = -1 if x < 0 else 1
    box(O, "Oak", 0xCE8750, x, 0.792, 0.817, 1.51, 0.47, 0.084, 0.019)
    for dx in [-0.69, 0.69]:
        box(O, "Iron", black, x + dx, 0.792, 0.424, 0.079, 0.376, 0.715, 0.008)
    for dx in [-0.413, 0.382]:
        assert 0.69 - 0.079 / 2 - abs(dx) >= 0.21
        instance("Bar stool", F(x + dx, 0.364, 0.13, 0.071), stool, (0.881, 0.881, 0.723))
    instance("Condiments", F(x + end * 0.661, 0.727, pi / 2, 0.859), condiments)
    menu = x + end * 0.609
    box(O, "Oak", 0x70412A, menu, 0.958, 1.037, 0.239, 0.038, 0.357, 0.008)
    sign(O, "wall", menu, 0.936, 1.037, 0.225, 0.326)

    # Two cheeks on the menu stand secure the laminate. Exposed end
    # grain and three little plugs at the front edge of each top.
    for side in (-1, 1):
        box(O, "Oak", 0x492215, menu, 0.958 + side * 0.031, 0.877, 0.252, 0.024, 0.036, 0.004)
        box(O, "Oak", 0x7C4821, x + 0.751 * side, 0.792, 0.818, 0.012, 0.46, 0.07, 0.003)
    for dx in (-0.635, 0, 0.635):
        rod(O, "Fine", 0x8A4C29, (x + dx, 0.554, 0.82), (x + dx, 0.561, 0.82), 0.009)
    box(O, "Oak", 0x6F3423, x, 0.565, 0.793, 1.477, 0.02, 0.014, 0.003)
    # Dry napkins stay on the opposite side from the used plate.
    g = F(x + end * 0.526, 0.753, pi / 2, 0.86)
    box(g, "Oak", 0x6C3026, 0, 0, 0.013, 0.172, 0.068, 0.026, 0.004)
    for side in (-1, 1):
        box(g, "Oak", dark, 0, side * 0.031, 0.052, 0.171, 0.009, 0.093, 0.002)
    for i in range(6):
        box(
            g,
            "Object",
            0xEFDAC1,
            0.006 * cos(i),
            -0.02 + 0.008 * i,
            0.091 + 0.009 * sin(i),
            0.149,
            0.006,
            0.135,
            0.003,
        )

section("09  One recently vacated seat · timed")
f = F(2.261 - 0.413, 0.782, -0.078, 0.86)
part(f, "Sideplate", "Clearing_Object", 0xE7DFD0, 0, 0, 0, 0.98)
for i in range(7):
    u = 0.029 * sin(i * 4) + 0.043
    ellipse(
        f,
        "Clearing_Object",
        [0xAF682E, 0x849038, 0x732611][i % 3],
        u,
        0.032 * cos(i),
        0.024,
        0.013,
        0.008,
        0.007,
        8,
    )
for j in range(2):
    rod(
        f,
        "Clearing_Object",
        0xCD995F,
        (-0.123, -0.096 - j * 0.014, 0.03),
        (0.088, -0.067 - j * 0.014, 0.031),
        0.0038,
        6,
    )
turn(f, "Clearing_Object", 0xE4A335, 0.212, 0.048, 0, [(0.034, 0.007), (0.036, 0.049)], 16)
turn(f, "Clearing_Object", 0xF1E7BF, 0.212, 0.048, 0.049, [(0.037, 0), (0.036, 0.007)])
turn(
    f,
    "Clearing_Case",
    0xD1DBD9,
    0.212,
    0.048,
    0,
    [(0.047, 0), (0.044, 0.023), (0.046, 0.166), (0.042, 0.168), (0.04, 0.036)],
    20,
)
path(
    f,
    "Clearing_Case",
    0xD6E7EB,
    [(0.253, 0.048, 0.134), (0.295, 0.048, 0.13), (0.301, 0.048, 0.045), (0.25, 0.048, 0.036)],
    0.008,
)
for j in range(4):
    ellipse(f, "Clearing_Object", 0xF9E5BC, -0.156 + j * 0.009, 0.06, 0.016, 0.019, 0.025, 0.01, 7)

# Used glass has a hollow handle and a coaster. Match the timed
# service group exactly, including the ring of condensed water.
turn(f, "Clearing_Object", 0x81583A, 0.212, 0.048, -0.001, [(0.059, 0), (0.059, 0.002)], 16)
ring(f, "Clearing_Case", 0xB6A07A, 0.212, 0.048, 0.002, 0.05, 0.0015)
ring(f, "Clearing_Case", 0xFFEDDA, 0.212, 0.048, 0.166, 0.043, 0.0025)
for j in range(8):
    a = 3.7 + j * 0.19
    ellipse(
        f,
        "Clearing_Object",
        0xF1CC84,
        0.212 + 0.036 * cos(a),
        0.048 + 0.036 * sin(a),
        0.057 + 0.002 * cos(j),
        0.002,
        0.002,
        0.003,
        6,
    )
box(f, "Clearing_Object", 0xEDE2C8, -0.175, -0.104, 0.003, 0.108, 0.034, 0.006, 0.002)
box(f, "Clearing_Object", 0x8B3428, -0.156, -0.104, 0.006, 0.01, 0.031, 0.002)
box(f, "Clearing_Object", 0x523C27, -0.091, -0.097, 0.013, 0.027, 0.052, 0.026, 0.004)

section("10  Wall menus and pendants")
for side in (-1, 1):
    # +X faces in on the left. Local +y is into the plaster.
    wall = F((h - 0.102) * side, 2.188, -pi / 2 * side)
    for z in (0.201, 0.782, 2.295):
        box(wall, "Oak", dark, 0, -0.013, z, 4.127, 0.107, 0.11, 0.009)
    for j in range(20):
        box(wall, "Oak", wood, (j - 9.5) * 0.203, 0.01, 0.479, 0.199, 0.07, 0.469)
    for j in range(11):
        u = (j - 5) * 0.291
        z = 1.89 + 0.028 * cos(j * 4.13)
        box(wall, "Wall", cream, u, -0.022, z, 0.205, 0.018, 0.71)
        sign(wall, "strip" + str((j + side * 3) % 16), u, -0.035, z, 0.202, 0.693)
        rod(wall, "Fine", brass, (u, -0.027, z + 0.326), (u, -0.047, z + 0.325), 0.012)
    for j in (0, 1):
        x = side * (0.753 + j * 1.821)
        z = 1.963 + 0.077 * j
        rod(O, "Iron", black, (x, 2.512, 2.757), (x, 2.512, z + 0.166), 0.008)
        turn(
            O,
            "Iron",
            0x372722,
            x,
            2.512,
            z,
            [(0.216, 0.047), (0.227, 0.068), (0.089, 0.171), (0.063, 0.177), (0.043, 0.243)],
            20,
            False,
        )
        ellipse(O, "Glow", 0xFFE2A5, x, 2.512, z + 0.044, 0.08, 0.08, 0.089, 16)
        source(O, x, 2.5, z - 0.046, (x, 2.342, 0.98), 8, 0.29, (1, 0.6, 0.258))
    source(O, side * 2.189, 0.978, 2.44, (side * 2.408, 0.855, 0.674), 19, 0.65)
    source(O, side * 2.011, 1.581, 2.27, (side * 3.537, 1.675, 1.84), 7, 0.813)
for j in range(16):
    if 5 < j < 10:
        continue
    u = (j - 7.5) * 0.416
    z = 2.333 + 0.037 * cos(j * 1.621)
    box(O, "Wall", cream, u, 3.214, z, 0.193, 0.021, 0.493)
    sign(O, "strip" + str(j), u, 3.197, z, 0.189, 0.481)
    rod(O, "Fine", black, (u, 3.205, z + 0.222), (u, 3.205, 2.731), 0.006)
source(O, 0, 1.276, 2.497, (0, 1.098, 0.1), 23, 1.142)
source(O, 0.239, -0.756, 2.574, (0.22, -0.126, 1.896), 11, 0.616)
publish(
    {
        "front": [(0, -6.46, 1.61), (0, 0, 1.89), 41],
        "seat": [(2.18, -1.205, 1.61), (2.092, 1.037, 1.26), 48],
        "bar": [(0.378, 0.48, 1.58), (0.098, 3.334, 1.624), 59],
        "lane": [(-5.234, -5.317, 1.56), (-0.216, 0, 1.749), 45],
    }
)
