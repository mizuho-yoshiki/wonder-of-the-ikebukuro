"""Matsumoto Kiyoshi · folded front after the 2024 refit. See survey.json.
The upper billboards, campaign art, prices and sales floor are interpretations.
Loaded by model.py. Cart and stair offsets stay tied to drugPlan.ts.
"""

ink = 0x24252A
steel = 0x939898
silver = 0xC7C9C8
yellow = 0xFFDE13
white = 0xFFFBEC
warm = 0xF9F2D9
red = 0xBD1726
slate = 0x424A54
faces = [(F(x, y, theta), w) for x, y, theta, w in site["faces"]]
carts = site["carts"]
fl = 0.061
head = 2.927
st = site["stair"]
front, back, wi = site["aisles"]
s0 = st["front"]
s1 = s0 + st["width"]
foot = st["foot"]
exit_x = foot - st["steps"] * st["tread"]
left = exit_x - 0.40
outline = [f(w * 0.5, 0, fl) for f, w in faces] + [faces[-1][0](-faces[-1][1] * 0.5, 0, fl)]
outline.extend((x, y, fl) for x, y in site["rear"])
section("01  Three open bays · upper shell")


def end_limits(j, y):
    f, w = faces[j]
    l = tan((f.a - faces[j + 1][0].a) / 2) if j < 2 else 0
    r = tan((faces[j - 1][0].a - f.a) / 2) if j else 0
    return -w / 2 + y * l, w / 2 - y * r


def folded(j, role, c, z, depth, size, t):
    f, _ = faces[j]
    y1 = depth - t / 2
    y2 = depth + t / 2
    a, b = end_limits(j, y1)
    u, v = end_limits(j, y2)
    p = [f(x, y, h) for h in (z - size / 2, z + size / 2) for x, y in [(a, y1), (b, y1), (v, y2), (u, y2)]]
    add(role, c, p, faces6)


for j, (f, w) in enumerate(faces):
    # Miter the shell at both corners instead of letting orthogonal boxes intersect.
    folded(j, "Wall", 0x292D32, 7.217, 0.328, 8.281, 0.398)
    folded(j, "Iron", 0x2B3038, 3.616, -0.026, 0.955, 0.616)
    belt = site["belt"]
    folded(j, "Iron", yellow, belt["height"], belt["depth"], belt["thickness"], belt["width"])
    folded(j, "Glow", 0xFFED4D, 3.121, -0.284, 0.046, 0.373)
    folded(j, "Iron", slate, 11.372, 0.265, 0.109, 0.575)
    folded(j, "Iron", ink, 3.027, 0.147, 0.168, 0.634)
    folded(j, "Rib", silver, 2.963, -0.038, 0.084, 0.077)
    folded(j, "Glow", white, 2.932, -0.063, 0.028, 0.03)
    folded(j, "Iron", steel, 0.038, 0.018, 0.048, 0.038)
    l, r = end_limits(j, 0.094)
    bays = 8 if j == 0 else 5
    for k in range(bays):
        x = l + (k + 0.5) * (r - l) / bays
        for i in range(8):
            z = 4.138 + (i + 0.5) * 0.9
            box(
                f,
                "Wall",
                [slate, 0x434B55, 0x424952, 0x414954][(k * 3 + i * 7) % 4],
                x,
                0.111,
                z,
                (r - l) / bays - 0.007,
                0.068,
                0.89,
            )
    if j < 2:
        # Five panels on the long frontage, four around the corner.
        l, r = end_limits(j, -0.06)
        l += 0.051 if not j else 0.211
        r -= 1.671 if not j else 0.035
        m = (l + r) / 2
        count = 4 if j else 5
        box(f, "Iron", ink, m, 0.026, 5.628, r - l + 0.085, 0.252, 2.012, 0.007)
        grid(
            "Lit",
            0xFFFFFF,
            1,
            1,
            lambda u, v: f(l + (r - l) * u, -0.108, 4.696 + 1.865 * v),
            uvfn=lambda u, v: artuv("wall", ((0 if j else 4) + count * u) / 9, v),
        )
        pane(f, "Glass", 0xBECADD, m, -0.13, 5.633, r - l, 1.891)
        for i in range(count + 1):
            box(f, "Iron", 0x171D23, l + i * (r - l) / count, -0.136, 5.624, 0.058, 0.067, 2.008, 0.004)
        for z in (4.652, 6.59):
            box(f, "Iron", ink, m, -0.131, z, r - l + 0.055, 0.099, 0.079, 0.004)
        l, r = end_limits(j, -0.191)
        x = (l + r) * 0.5
        box(f, "Iron", 0x21252B, x, 0.003, 4.214, r - l - 0.329, 0.284, 0.269)
        box(f, "Iron", silver, x, -0.178, 4.196, r - l - 0.401, 0.147, 0.186, 0.014)
        box(f, "Rib", white, x, -0.254, 4.13, r - l - 0.421, 0.044, 0.035)
        for k in range(4):
            box(f, "Rib", 0xA1A7AB, x, -0.254, 4.187 + k * 0.026, r - l - 0.478, 0.015, 0.006)
        for side in (l + 0.241, r - 0.241):
            bar(f, "Iron", 0x505458, (side, -0.242, 4.064), (side, 0.101, 4.298), 0.053)
    if j == 0:
        letters(f, "マツモトキヨシ", 0.985, -0.405, 3.663, 2.315, 0.366, white, 0.031)
        letters(f, "matsukiyo", 2.944, -0.388, 3.627, 1.289, 0.207, white, 0.015)
        letters(f, "matsukiyo", -2.345, -0.016, 8.481, 2.617, 0.402, white, 0.052)
        box(f, "Iron", ink, 0.184, -0.013, 8.991, 1.69, 0.227, 1.712, 0.038)
        sign(f, "mark", 0.184, -0.135, 8.991, 1.565, 1.583, "Lit")
        box(f, "Iron", 0x363D46, 2.191, 0.045, 9.657, 1.136, 0.11, 2.063, 0.008)
        box(f, "Iron", slate, 2.191, -0.01, 9.657, 1.069, 0.033, 1.991, 0.006)
        box(f, "Iron", ink, 2.191, -0.019, 10.701, 1.214, 0.113, 0.069)
        add(
            "Object",
            0xC8B7A9,
            [f(2.12, -0.038, 9.847), f(2.253, -0.038, 9.847), f(2.19, -0.038, 9.717)],
            [(0, 1, 2)],
        )
    if j == 2:
        letters(f, "matsukiyo", 0, -0.009, 8.382, 2.588, 0.398, white, 0.041)
        folded(j, "Wall", yellow, 1.526, 0.191, 2.923, 0.439)
        folded(j, "Iron", ink, 0.147, 0.126, 0.182, 0.387)
        for i in range(6):
            box(f, "Iron", 0xC19F12, (i - 2.5) * w / 7, -0.032, 1.512, 0.009, 0.013, 2.721)
        for k in (-1, 0, 1):
            x = k * 0.889
            box(f, "Iron", 0x494B50, x, -0.052, 1.604, 0.762, 0.044, 1.146, 0.011)
            sign(f, "poster" + str(k + 2), x, -0.079, 1.604, 0.716, 1.061)
            box(f, "Rib", steel, x, -0.087, 2.157, 0.788, 0.058, 0.039)
    if j < 2:
        source(f, 0, -1.433, 4.34, (0, 0, 3.411), 31, w - 0.25, (1, 0.95, 0.807), "Fascia", 0.221)
# The big upper sign turns at the same hinge as the shop below.
for j in (0, 1):
    f, w = faces[j]
    l, r = end_limits(j, 0.71)
    l += 0.028 if not j else 0.11
    r -= 0.089
    x = (l + r) * 0.5
    for k in range(4):
        u = l + (r - l) * (0.068 + 0.288 * k)
        box(f, "Iron", steel, u, 0.901, 12.805, 0.106, 0.133, 3.201)
        bar(f, "Iron", steel, (u, 0.975, 14.431), (u, 2.16, 11.415), 0.079)
        box(f, "Iron", steel, u, 0.212, 11.891, 0.054, 1.238, 0.052)
        box(f, "Iron", 0x32353A, u, -0.37, 11.938, 0.291, 0.154, 0.148, 0.013)
        box(f, "Glow", warm, u, -0.371, 12.023, 0.24, 0.113, 0.02)
    box(f, "Iron", 0x8C2E27, x, 0.687, 13.331, r - l, 0.171, 2.533, 0.016)
    grid(
        "Lit",
        0xFFFFFF,
        1,
        1,
        lambda u, v: f(l + 0.064 + u * (r - l - 0.128), 0.586, 12.133 + v * 2.407),
        uvfn=lambda u, v: artuv("billboard", 0.274 * u if j else 0.274 + 0.726 * u, v),
    )

section("02  One room and the upper landing")


def slab(z, points, inner=None):
    if inner:
        from mathutils.geometry import tessellate_polygon

        loop = [[Vector((x, y, z)) for x, y, _ in p] for p in [points, inner]]
        tris = tessellate_polygon(loop)
        add("Wall", 0xE5DFD5, loop[0] + loop[1], [tuple(t) for t in tris])
    else:
        add("Lacquer", 0xD6D3CA, points, [tuple(reversed(range(len(points))))])


slab(fl, outline)
slab(head, outline, [(left, s0 - 0.08, 0), (foot, s0 - 0.08, 0), (foot, s1, 0), (left, s1, 0)])
for j in range(3, len(outline)):
    x, y, _ = outline[j]
    u, v, _ = outline[(j + 1) % len(outline)]
    f = F((x + u) / 2, (y + v) / 2, atan2(v - y, u - x))
    box(f, "Wall", 0xC1B8A7, 0, 0, 1.498, hypot(u - x, v - y), 0.075, 2.887)
box(O, "Wall", yellow, (left + 4.17) / 2, s1 + 0.076, 1.494, 4.17 - left, 0.142, 2.879)
box(O, "Wall", white, 4.17, 4.412, 1.494, 0.117, 4.944, 2.866)
box(O, "Iron", 0x424243, 4.111, 5.452, 0.135, 0.036, 2.78, 0.149)
box(O, "Wall", 0xB99C34, left - 0.028, (s0 + s1) / 2, 1.492, 0.056, s1 - s0 + 0.121, 2.885)
landing = fl + st["steps"] * st["rise"]
top = landing + 2.61
for i in range(st["steps"]):
    x = foot - st["tread"] * (i + 0.5)
    h = (i + 1) * st["rise"]
    box(O, "Wall", 0x635E5C, x, (s0 + s1) / 2, fl + (h - 0.026) * 0.5, st["tread"], s1 - s0, h - 0.026)
    box(
        O,
        "Iron",
        0xB6B09D,
        x + 0.005,
        (s0 + s1) / 2,
        fl + h - 0.013,
        st["tread"] + 0.011,
        s1 - s0,
        0.026,
        0.004,
    )
    box(O, "Rib", 0x292B2E, x + 0.107, (s0 + s1) / 2, fl + h + 0.002, 0.046, s1 - s0, 0.004)
for k in (-1, 1):
    y = (s0 + s1) / 2 + k * (st["width"] / 2 - 0.052)
    rod(
        O,
        "Iron",
        ink,
        (foot - 0.058, y, 1.081),
        (exit_x - 0.063, y, 1.081 + st["rise"] * st["steps"]),
        0.029,
        12,
    )
    for i in range(0, 16, 2):
        x = foot - st["tread"] * i - 0.059
        z = fl + st["rise"] * (i + 1)
        rod(O, "Iron", ink, (x, y, z), (x, y, z + 0.839), 0.017)
    box(
        O,
        "Wall",
        yellow,
        (foot + exit_x - 1.4) / 2,
        y + 0.124 * k,
        (top + head) / 2,
        foot - exit_x + 1.4,
        0.113,
        top - head,
    )
box(O, "Wall", 0xD6D3CA, exit_x - 0.7, (s0 + s1) / 2, landing - 0.081, 1.403, s1 - s0 + 0.18, 0.162)
box(
    O,
    "Wall",
    white,
    (foot + exit_x - 1.4) / 2,
    (s0 + s1) / 2,
    top,
    foot - exit_x + 1.4,
    s1 - s0 + 0.18,
    0.075,
)
box(O, "Glow", white, exit_x + 0.447, (s0 + s1) / 2, top - 0.051, 1.733, 0.16, 0.046)

section("03  Open entrance and lighting")
for x, w in [(-2.492, 1.031), (-0.299, 1.481), (2.099, 1.344)]:
    box(O, "Cotton", 0x343339, x, 0.361, 0.067, w, 0.67, 0.011)
    for k in range(19):
        box(O, "Rib", 0x565354, x, 0.061 + 0.033 * k, 0.074, w - 0.031, 0.016, 0.003)
for i in range(6):
    x = 3.551 - i * 1.723
    for j in range(3):
        y = 1.037 + j * 1.897 + (0.899 if i > 4 else 0)
        if left - 0.13 < x < foot + 0.13 and y + 0.88 > s0 - 0.08:
            continue
        box(O, "Iron", steel, x, y, 2.886, 0.216, 1.746, 0.079, 0.008)
        for side in (-1, 1):
            box(O, "Glow", 0xFFFFF1, x + side * 0.056, y, 2.83, 0.086, 1.696, 0.034, 0.004)
        source(O, x, y, 2.783, (x, y, 0), 49, 0.261, (0.964, 0.951, 0.893), "Fluorescents", 1.631)
for i in range(5):
    u = -3.426 + 1.673 * i
    for y in (1.153, 3.71):
        box(O, "Iron", 0xE2E0DA, u, y, 2.908, 0.506, 0.512, 0.038)
        if i % 2 == 0:
            for j in range(8):
                box(O, "Rib", steel, u, y + (j - 3.5) * 0.052, 2.887, 0.482, 0.023, 0.011)
        else:
            turn(O, "Fine", silver, u, y, 2.864, [(0.043, 0), (0.053, 0.029)], 10)
for i in (0, 1):
    f, w = faces[i]
    for side in (-1, 1):
        x = side * (w / 2 - (0.198 if i == 0 else 0.122))
        box(
            f,
            "Iron",
            0x56575C if i == 0 or side > 0 else yellow,
            x,
            0.253,
            1.492,
            0.396 if not i else 0.246,
            0.55,
            2.904,
            0.009,
        )
        if not i:
            box(f, "Iron", steel, x, 0.241, 0.194, 0.409, 0.581, 0.263, 0.009)
            sign(f, "poster" + str(4 + side), x, -0.038, 1.491, 0.311, 0.477)
    # Cloth sags between the hooks. Keep the bottom above shoppers.
    size = 3.165 if i else 4.144
    offset = -0.038 if i else 0.275

    def banner(u, v):
        return f(
            offset + (u - 0.5) * size,
            -0.074 + 0.042 * sin(23 * u) * (0.12 + (1 - v) ** 2) + 0.067 * (1 - v),
            2.142 + v * 0.762 - 0.047 * sin(u * pi) - 0.019 * cos(6 * u * pi) * (1 - v),
        )

    grid("Print", 0xFFFFFF, 36, 7, banner, "sale" + str(i), smooth=True)
    rod(
        f,
        "Iron",
        steel,
        (offset - size * 0.52, -0.067, 2.918),
        (offset + size * 0.52, -0.067, 2.918),
        0.017,
        8,
    )
    for k in range(7):
        u, v, z = banner(k / 6, 1)
        rod(O, "Rib", warm, (u, v, z - 0.034), (u, v, 2.941), 0.009, 6)
for j, (x, y) in enumerate([(-2.747, 1.378), (-2.302, 1.491)]):
    f = F(x, y, 0.218 if not j else -0.463)
    rod(f, "Iron", yellow, (0, -0.009, 2.445), (0, 0.014, 2.445), 0.177, 22)
    rod(f, "Iron", ink, (0, 0, 2.613), (0, 0, 2.924), 0.006)
    sign(f, "mark", 0, -0.014, 2.445, 0.236, 0.229, "Lit")


section("04  Product families")


# One batch per profile regardless of the number of bottles. In the shop master
# the linked objects keep their individual position, rotation and height.
def serum():
    turn(
        O,
        "Object",
        0xEEE5DB,
        0,
        0,
        0,
        [(0.033, 0), (0.037, 0.005), (0.037, 0.135), (0.033, 0.143), (0.019, 0.153)],
        10,
    )
    turn(O, "Object", 0xD6B482, 0, 0, 0.149, [(0.021, 0), (0.02, 0.009)], 10)
    turn(O, "Object", 0xECE1D6, 0, 0, 0.158, [(0.021, 0), (0.02, 0.035)], 10)


def pump():
    turn(
        O,
        "Object",
        0xF2F4ED,
        0,
        0,
        0,
        [(0.032, 0), (0.039, 0.005), (0.04, 0.123), (0.037, 0.136), (0.016, 0.147)],
        10,
    )
    turn(O, "Object", 0x4E7384, 0, 0, 0.145, [(0.019, 0), (0.018, 0.015), (0.008, 0.017), (0.008, 0.034)], 8)
    box(O, "Object", 0x437185, 0, 0.012, 0.181, 0.018, 0.061, 0.013, 0.002)


def canister():
    turn(O, "Object", 0xFFF6E6, 0, 0, 0, [(0.039, 0), (0.041, 0.015), (0.041, 0.098), (0.038, 0.102)], 10)
    turn(O, "Object", 0xAC645C, 0, 0, 0.098, [(0.043, 0), (0.043, 0.022), (0.04, 0.027)], 10)


def pack(k, x, y, z, pitch, height, f, profile, depth):
    w = min(0.118, pitch * 0.962)
    scale = min(1.22, (height - 0.014) / 0.201)
    g = f.at(x, y, rng.uniform(-0.072, 0.072), z)
    # Vary the reach of successive rows without moving stock over the shelf lip.
    if profile in (1, 2, 3):
        kind = [None, serum, pump, canister][profile]
        size = 0.193 if profile != 3 else 0.127
        radius = [0, 0.037, 0.04, 0.041][profile]
        gap = max(0.007, pitch - radius * 2)
        s = min(1.16, (pitch - gap) / (radius * 2))
        instance("Product " + kind.__name__, g, kind, (s, s, scale))

        def label(u, v):
            a = (u - 0.5) * 2.443
            return g(
                (radius + 0.0015) * s * sin(a),
                -(radius + 0.0015) * s * cos(a),
                scale * (0.008 + v * size * 0.654),
            )

        grid("Print", 0xFFFFFF, 6, 1, label, "sku" + str(k), smooth=True)
    elif profile == 4:
        p = min(0.79, w / 0.136, (height - 0.047) / 0.197)
        part(g, "Pouch", "Object", 0xEFD7A3, 0, 0, 0, p)
        sign(g, "sku" + str(k), 0, -0.039 * p, 0.099 * p, 0.099 * p, 0.152 * p, "Print")
    else:
        h = min(height - 0.028, w * (2.43 if k % 2 else 2.17))
        box(g, "Object", [white, 0xB6D4D3, 0xF5DDCD, 0xF4CE92][k % 4], 0, 0.003, h / 2, w, 0.078, h)
        sign(g, "sku" + str(k), 0, -0.0375, h / 2, w * 0.982, h * 0.981)
        box(g, "Fine", 0xE1E4E9, 0, 0.003, h + 0.001, w * 0.94, 0.069, 0.005)
    # Simplified second and third rows are still present if the front rank has sold.
    for j in range(1, depth):
        if k % 5 == 1 and j == depth - 1:
            continue
        h = min(height - 0.034, [0.176, 0.18, 0.182, 0.129, 0.149][profile])
        box(
            f,
            "Object",
            [0xE7F3F6, 0xFFF7DC, 0xE2CBB8, 0x8CBBD2, 0xE6E3D9][k % 5],
            x,
            y + j * 0.099,
            z + h * 0.5,
            w * 0.908,
            0.082,
            h,
        )


def ticket(f, u, d, z, k, width):
    box(f, "Object", 0xF2E3BE, u, d, z, width, 0.007, 0.049)
    sign(f, "price" + str(k), u, d - 0.005, z, width, 0.048, "Tag")


def placard(f, x, d, z, w, k):
    h = w * 0.612
    box(f, "Object", white, x, d, z, w, 0.009, h, 0, -0.077)
    sign(f, "pop" + str(k % 8), x, d - 0.007, z, w * 0.981, h * 0.976, "Print", -0.077)
    box(f, "Fine", 0xB7BCB5, x, d, z + h / 2, 0.043, 0.036, 0.037)


def rack(f, w, h, k, street=False, depth=0.376):
    levels = 6 if h > 1.78 else 5 if h > 1.47 else 4
    start = 0.217 if street else 0.142
    spacing = (h - start) / levels
    # A recessed plinth, perforated uprights and castors; no false back partition.
    box(f, "Wall", 0x696864, 0, depth * 0.54, 0.133, w - 0.063, depth - 0.057, 0.126, 0.009)
    box(f, "Iron", 0xACAEA8, 0, depth - 0.026, (h + start) / 2, w, 0.049, h - start + 0.185, 0.005)
    for side in (-1, 1):
        x = side * (w * 0.5 - 0.018)
        box(f, "Iron", steel, x, depth - 0.024, (h + 0.135) * 0.5, 0.035, 0.063, h - 0.055, 0.004)
        if street:
            for i in range(17):
                box(f, "Fine", 0x424247, x, depth - 0.059, 0.317 + i * 0.078, 0.012, 0.009, 0.033)
            for t in [0.113, depth - 0.071]:
                rod(f, "Iron", ink, (x - 0.014, t, 0.117), (x + 0.014, t, 0.117), 0.055, 10)
            box(f, "Iron", 0x979592, x, 0.077, h * 0.5 + 0.112, 0.038, 0.041, h - 0.133, 0.004)
    for row in range(levels):
        z = start + row * spacing
        box(f, "Wall", white, 0, depth * 0.5, z, w, depth, 0.026, 0.005)
        box(f, "Iron", silver, 0, 0.015, z - 0.014, w, 0.028, 0.052, 0.003)
        box(f, "Rib", 0xF1D680 if row % 2 else 0xFFFFFF, 0, 0.001, z + 0.014, w, 0.017, 0.009)
        if street or row % 2:
            box(f, "Glow", 0xFFFCE9, 0, 0.064, z - 0.023, w - 0.042, 0.028, 0.012)
        if street:
            for side in (-1, 1):
                rod(
                    f,
                    "Rib",
                    steel,
                    (side * (w / 2 - 0.015), 0.059, z + 0.057),
                    (side * (w / 2 - 0.015), depth - 0.032, z + 0.057),
                    0.005,
                )
        family = [0, 1, 2, 3, 4, 5][k % 6]
        if row >= 3:
            family = [4, 0, 5, 1, 0, 2][k % 6]
        profile = (
            [[0, 1, 1], [0, 2, 2], [3, 3, 0], [0, 0, 1], [0, 3, 0], [4, 4, 0]][family][row % 3]
            if street
            else 0
        )
        count = round((w - 0.078) / ([0.105, 0.088, 0.098, 0.097, 0.116][profile] if street else 0.139))
        pitch = (w - 0.078) / count
        n = max(2, round(w / 0.204))
        for i in range(count):
            group = i * n // count
            sku = family * 6 + (row * 2 + group) % 6
            u = (i + 0.5 - count * 0.5) * pitch
            if (k * 5 + row * 7 + i * 9) % 43 != 0:
                if street:
                    pack(
                        sku,
                        u,
                        0.094 + rng.uniform(-0.012, 0.006),
                        z + 0.015,
                        pitch,
                        spacing - 0.023,
                        f,
                        profile,
                        3 if depth > 0.34 else 2,
                    )
                else:
                    wide = pitch * 0.942
                    tall = (spacing - 0.055) * (0.89 + 0.092 * cos(sku * 6.98))
                    box(f, "Object", 0xF0E4CF, u, 0.103, z + 0.015 + tall * 0.5, wide, 0.147, tall)
                    sign(f, "sku" + str(sku), u, 0.028, z + 0.015 + tall * 0.5, wide * 0.987, tall * 0.99)
            if i == 0 or (i - 1) * n // count != group:
                ticket(
                    f,
                    (group + 0.5 - n * 0.5) * (w - 0.028) / n,
                    -0.006,
                    z - 0.011,
                    sku,
                    min(0.168, (w - 0.031) / n - 0.01),
                )
        if street and row in (1, 3):
            placard(
                f,
                w * (0.26 if (k + row // 2) % 2 else -0.232),
                -0.024,
                z - 0.086,
                w * 0.257,
                [3, 5, 7, 2, 3, 7][family],
            )
    box(f, "Iron", steel, 0, depth / 2, h, w + 0.015, depth + 0.01, 0.034, 0.004)
    box(f, "Glow", white, 0, 0.08, h - 0.023, w - 0.066, 0.071, 0.017)
    if street:
        if k in [0, 2, 5]:
            for j in [-1, 1]:
                sign(f, "poster" + str((k + j) % 8), w * 0.189 * j, 0.188, h + 0.154, 0.191, 0.28)
                box(f, "Iron", steel, w * 0.189 * j, 0.204, h + 0.148, 0.205, 0.018, 0.298)
        else:
            placard(f, 0, 0.124, h + 0.167, 0.454, ([3, 5, 7, 2, 3, 7][k % 6]))
            box(f, "Iron", steel, 0, 0.151, h + 0.128, 0.027, 0.023, 0.264)
        # Narrow side price rail on the end of just two display carts.
        if k in (1, 3):
            for side in (-1, 1):
                g = f.at(side * (w / 2 - 0.006), 0.203, side * pi / 2)
                box(g, "Wall", slate, 0, 0, h * 0.565, 0.275, 0.016, 0.962)
                for j in [0, 1]:
                    sign(g, "poster" + str(k + j), 0, -0.015, h * 0.565 + (j - 0.5) * 0.455, 0.264, 0.416)
    shade(f, 0, depth / 2, fl + 0.003, w + 0.273, depth + 0.132)


section("05  Street carts and the folded return")
for k, (x, w, h) in enumerate(carts):
    rack(F(x, 0.048), w, h, k, True, 0.435)
f = faces[1][0]
for i, x in enumerate([-1.043, 1.039]):
    rack(f.at(x, 0.064), 0.892, [1.741, 1.836][i], i + 4, True, 0.419)
rack(f.at(0, 0.148), 1.107, 1.289, 3, False)
# No door, no glass, no checkout across the centre aisle.
for side in (-1, 1):
    f = F(side * 4.034, 1.284)
    box(f, "Wall", white, 0, 0, 1.379, 0.177, 1.49, 2.647)
    for i in range(2):
        sign(
            f.at(-side * 0.096, (i - 0.5) * 0.699, -side * pi / 2),
            "poster" + str(3 + i + side),
            0,
            0,
            1.432,
            0.587,
            0.863,
        )

section("06  Endcaps, row gondolas and cross aisle")
for k, (x, _, _) in enumerate(carts):
    wall = k == 3
    if wall:
        x = 3.708
    h = [1.861, 1.742, 1.497, 2.073][k]
    rack(F(x, front), wi, h, k)
    start = front + 0.404
    for side in (-1, 1):
        if wall and side == 1:
            continue
        rack(
            F(x + side * wi / 2, (back + start) / 2, side * pi / 2),
            back - start,
            h,
            k + 3 + side,
            False,
            0.369,
        )
    if k != 2:
        sign(O, "pop" + str([3, 7, 2, 2][k]), x, front + 0.116, 2.363, 0.567, 0.357, "Lit")
        for edge in [-0.227, 0.227]:
            box(O, "Iron", steel, x + edge, front + 0.124, 2.736, 0.009, 0.427, 0.009)
# Floor locator signs in the rear, on the far side of the free passage.
for j, x in enumerate([-2.25, 0.391, 3.326]):
    f = F(x, 4.422 - j * 0.181, [0.096, -0.119, -0.32][j])
    z = 2.34 + (j % 2) * 0.173
    for u in (-0.159, 0.159):
        rod(f, "Iron", steel, (u, 0, 2.922), (u, 0, z + 0.179), 0.006)
    sign(f, "pop" + str([4, 2, 0][j]), 0, 0, z, 0.59, 0.378, "Lit")
sign(O.at(4.098, 5.076, -pi / 2), "poster5", 0, 0, 1.74, 0.736, 0.981)
sign(O, "pop6", 0.207, s0 - 0.158, 2.489, 0.824, 0.449, "Lit")
for x in (-0.043, 0.455):
    box(O, "Iron", ink, x, s0 - 0.146, 2.803, 0.016, 0.012, 0.273)
for k in range(3):
    rack(F(-4.891 + k * 1.087, 6.791), 1.079, 2.002, k + 3, False)
box(O, "Lacquer", yellow, -3.799, 6.931, 2.525, 3.346, 0.091, 0.982)
sign(O, "pop4", -3.735, 6.881, 2.462, 0.71, 0.441, "Lit")
for k in range(2):
    rack(F(-5.34, 3.099 + k * 1.479, -0.31), 1.201, 1.777, k + 1)
source(O, 0, 5.628, 2.857, (0, 6.131, 1.44), 47, 1.512, (0.997, 0.979, 0.933))
publish(
    {
        "front": [(-8.72, -18.11, 1.61), (-2.63, 0, 6.08), 48],
        "entrance": [(-1.74, -5.421, 1.61), (-1.203, 0.876, 1.637), 44],
        "stock": [(-2.393, -1.122, 1.61), (-1.283, 0.52, 1.313), 57],
        "angle": [(-9.24, -5.788, 1.61), (-4.344, 0.452, 1.74), 48],
    }
)
