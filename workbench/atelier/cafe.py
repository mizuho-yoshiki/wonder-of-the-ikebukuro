"""GLOBAL RING CAFÉ, towards the fountain. Loaded by model.py."""

if counter_edition:
    import cafe_contact

front, back = site["radius"], site["back"]
a0, span, N = site["start"] + site["terraceYaw"], site["span"], site["count"]
da = span / N
roof = site["cafeRoof"]
beam = 0x2B2B2D
steel = 0x817D76
ink = 0x1A1C21
birch = 0xD7AB71 if counter_edition else 0xC8894D
ash = 0xE7C797 if counter_edition else 0xE4AD71
honey = 0xBD8F5A if counter_edition else 0xB47642
smoke = 0x474548
black = 0x292728
milk = 0xFFF0D7
frost = 0xD6E4E6
brass = 0xCE8C4C


def polar(a, r=front):
    return F(r * sin(a), r * cos(a) - front, -a)


def ring_strip(role, c, r0, r1, a, b, z0, z1):
    p = [polar(t, r)(0, 0, z) for z in (z0, z1) for t, r in [(a, r0), (b, r0), (b, r1), (a, r1)]]
    uv = [(u * 0.74 + sin(a * 12), v * 0.97 + 0.7 * z) for u, v, z in p] if role == "Oak" else None
    if role == "Floor_Wall":
        # Only the visible face. The continuous structural base below seals
        # the underside. Keep the thin leading edge by the entrance.
        add(role, c, p[4:], [(0, 1, 2, 3)], 0)
        if r0 == front:
            add("Wall", c, p[:2] + p[4:6], [(0, 1, 3, 2)])
        return
    add(role, c, p, faces6, 0, uv)


def tile(f, role, c, x, y, z, w, t, h):
    box(f, role, c, x, y, z, w, t, h, 0.006)


def truss(f, size, count):
    # The upper V grid creases towards the square, without intermediate posts.
    lo = 2.637
    hi = roof - 0.343
    half = (hi + lo) / 2
    for z, y, depth in [(lo, 0, 0.102), (half, -0.16, 0.062), (hi, 0, 0.094)]:
        box(f, "Iron", beam, 0, y, z, size + 0.008, 0.089, depth, 0.004)
    for s in (-1, 1):
        pane(
            f,
            "Glass",
            0xC8D9E3,
            0,
            -0.08,
            (half + (lo if s < 0 else hi)) / 2,
            size + 0.008,
            hypot(0.16, hi - half),
            -s * math.atan2(0.16, hi - half),
        )
        for i in range(count):
            x = size * ((i + 0.5) / count - 0.5)
            for u in (-1, 1):
                p = (x, -0.214, half)
                q = (x + u * size * 0.5 / count, -0.048, half + s * (hi - half))
                bar(f, "Iron", 0x292B31, p, q, 0.051, 0.06)
                rod(f, "Rib", 0x6E6962, (x, -0.248, half), (x, -0.261, half), 0.016, 8)
    box(f, "Iron", black, 0, 0, hi + 0.054, size + 0.022, 0.196, 0.146, 0.004)


section("01  Segmented joists, arch and glass")
for i in range(16):
    f = polar(a0 + span * (i + 0.5) / 16)
    truss(f, 2 * front * tan(span / 32), 1)
for i in range(N):
    a = a0 + i * da
    f = polar(a + da * 0.5)
    width = 2 * front * tan(da / 2)
    # The automatic panels slide along a chord in front of the two
    # adjacent window bays. Recess the fixed frames clear of their sweep.
    pocket = counter_edition and i in (0, 3)
    outside = front if counter_edition and i < 4 else 18.926
    ring_strip("Wall", 0x514A40, outside, 25.115, a, a + da, 0.004, 0.205)
    ring_strip("Iron", beam, 18.621, 25.339, a, a + da, roof - 0.216, roof)
    for r, z, size, h, c in [
        (18.74, 2.584, 0.629, 0.107, black),
        (18.938, roof - 0.122, 0.622, 0.231, beam),
        (25.35, 2.59, 0.919, 0.107, beam),
        (25.176, roof - 0.105, 0.349, 0.222, beam),
    ]:
        box(f, "Iron", c, 0, r - front, z, 2 * (r + size / 2) * tan(da * 0.5) + 0.006, size, h, 0.005)
    box(f, "Glow", 0xFFE3B9, 0, -0.341, 2.521, width, 0.047, 0.015)
    box(f, "Rib", steel, 0, -0.389, roof - 0.048, width + 0.006, 0.019, 0.022)
    for j in range(7):
        ring_strip(
            "Oak",
            [ash, 0xE8B880, 0xD3995D][(i + j) % 3],
            18.96,
            25.097,
            a + da * j / 7,
            a + da * (j + 1) / 7,
            4.562,
            4.64,
        )
    if counter_edition and i in (1, 2):
        # Continue the deck into a grooved metal sill, following the same
        # two arcs as the door bays and the walk height in district.ts.
        # Lift the leading edge 1 mm above the paving. The bottom return
        # covers the gap at the sloping ends of the curved deck.
        def threshold(t, at=0):
            return [
                polar(theta, 18.5 + u)(0, 0, 0.067 + 0.288 * u + at)
                for theta, u in ((a, t[0]), (a + da, t[0]), (a + da, t[1]), (a, t[1]))
            ]

        lo = [p[:2] + (0.022,) for p in threshold((0, 0.5))]
        add("Iron", 0x827B70, lo + threshold((0, 0.5)), [faces6[k] for k in (1, 2, 3 if i == 2 else 5, 4)])
        for j in range(6):
            u = 0.024 + 0.071 * j
            add("Rib", steel, threshold((u, u + 0.013)) + threshold((u, u + 0.013), 0.003), faces6[1:])
    elif i in [1, 2]:
        box(f, "Iron", 0xA29785, 0, -0.298, 0.132, width + 0.004, 0.59, 0.048, 0.006, 0.259)
        for j in range(6):
            box(f, "Rib", 0x756F67, 0, -0.52 + j * 0.087, 0.1 + j * 0.023, width, 0.013, 0.008, 0, 0.259)
    else:
        # Keep the inner edges beneath the triangular timber braces.
        frame = f.at(y=0.068) if pocket else f
        pane(frame, "Glass", frost, 0, -0.009, 1.372, width + 0.006, 2.327)
        box(frame, "Iron", beam, 0, -0.015, 0.24, width, 0.121, 0.113, 0.007)
        box(frame, "Iron", beam, 0, -0.025, 1.12, width, 0.043, 0.039, 0.004)
        box(frame, "Fine", steel, 0, -0.055, 1.145, width, 0.01, 0.006)
        for s in (-1, 1):
            box(frame, "Iron", beam, s * width * 0.5, 0.002, 1.359, 0.037, 0.112, 2.413)
            box(frame, "Rib", smoke, s * (width * 0.5 - 0.024), 0.001, 1.36, 0.01, 0.024, 2.251)
    if counter_edition:
        # A pale, quiet floor inside. Same datum and curved edge as the original.
        for j in range(10):
            r = front + j * 0.605
            for k in range(2):
                t = a + da * k / 2
                ring_strip(
                    "Floor_Wall",
                    [0xE2D7C7, 0xE1D4C2, 0xE4DAC9][(i + j + k) % 3],
                    r,
                    r + 0.603,
                    t,
                    t + da / 2 - 0.00009,
                    0.202,
                    0.21,
                )
    else:
        # Each strip stops at the arc. The timber direction follows the window.
        for j in range(19):
            r = front + j * 0.3185
            ring_strip(
                "Oak",
                [0xD5A875, 0xDEAE82, 0xD8AD7D, 0xE2B483][(i + j) % 4],
                r,
                r + 0.317,
                a,
                a + da,
                0.202,
                0.21,
            )
    if i not in (1, 2):
        u = (-1 if i % 2 else 1) * width * 0.419
        bar(f, "Oak", ash, (u, 0.191, 0.21), (-u, 0.188, 2.608), 0.132, 0.179)
        bar(f, "Oak", honey, (-u, 0.189, 2.598), (u, 0.201, 4.501), 0.127, 0.17)
        for z, at in [(0.337, u * 0.893), (2.473, -u * 0.89), (2.723, -u * 0.882), (4.36, u * 0.829)]:
            rod(f, "Fine", 0x5B4335, (at, 0.092, z), (at, 0.289, z), 0.014, 9)
    box(f, "Oak", birch, 0, 1.208, 4.398, 0.122, 2.806, 0.237, 0.012)
    box(f, "Iron", black, 0, 0.398, 4.272, 0.172, 0.513, 0.055, 0.005)
    for x in [-0.08, 0.08]:
        rod(f, "Iron", beam, (x, 0.355, 4.269), (x, 0.476, 4.12), 0.063, 12)
        rod(f, "Glow", 0xFFE6BD, (x, 0.476, 4.12), (x, 0.48, 4.113), 0.049, 12)
    if i % 2 == 0:
        source(f, 0, 0.459, 4.071, (0, 1.434, 0.219), 46, 0.418, (1, 0.717, 0.439))

section("02  Sliding entrance, light box, information signs")
entry = polar(a0 + 2 * da, site["entry"]["radius"])
if counter_edition:
    # Track above the sliding panels, with a separate outer fascia. The
    # fascia spans the operator only; the track spans the whole travel.
    box(entry, "Iron", black, 0, -0.009, 2.476, 4.665, 0.107, 0.112, 0.005)
    box(entry, "Iron", black, 0, -0.065, 2.414, 2.518, 0.033, 0.237, 0.004)
else:
    box(entry, "Iron", black, 0, 0.026, 2.414, 2.518, 0.217, 0.237, 0.01)
box(entry, "Iron", steel, 0, -0.094, 2.391, 2.397, 0.042, 0.059)
box(entry, "Iron", ink, 0, -0.136, 2.412, 0.243, 0.076, 0.073, 0.012)
for k, pre in [(-1, "Left_"), (1, "Right_")]:
    x = k * site["entry"]["span"] / 4
    bottom, top = (0.184, 2.407) if counter_edition else (0.149, 2.539)
    middle = (bottom + top) / 2
    pane(entry, pre + "Glass", frost, x, 0, middle, 1.133, top - bottom - 0.114)
    for u in [-0.564, 0.564]:
        box(entry, pre + "Iron", beam, x + u, 0, middle, 0.047, 0.064, top - bottom, 0.004)
    for z, size in [(0.23 if counter_edition else 0.197, 0.091), (1.149, 0.035), (top - 0.043, 0.078)]:
        box(entry, pre + "Iron", beam, x, 0, z, 1.158, 0.071, size, 0.004)
    for j in range(6):
        box(entry, pre + "Iron", 0xE4DDD0, x + (j - 2.5) * 0.17, 0, 1.601, 0.034, 0.013, 0.031)
    sign(entry, "auto", x - k * 0.367, -0.015, 1.4, 0.21, 0.083, pre + "Print")
for u in (-1, 1):
    depth = 0.089 if counter_edition else 0.155
    box(entry, "Iron", black, 1.18 * u, 0.095, 1.371, 0.097, depth, 2.33, 0.005)
    if counter_edition:
        # Shallow flush guides on a straight chord across both sill panels.
        d = u * 0.023
        box(entry, "Rib", steel, 0, d, 0.149 + 0.288 * d, 2.301, 0.012, 0.032)
    else:
        box(entry, "Rib", steel, 0, u * 0.036, 0.202, 2.301, 0.012, 0.012)

mark = polar(-0.146 + site["terraceYaw"], 18.661)
for x in (-1.01, -0.235, 0.645, 1.217):
    box(mark, "Iron", beam, x, 0.14, 2.826, 0.023, 0.039, 0.434)
box(mark, "Iron", beam, 0, 0.09, 2.957, 2.976, 0.055, 0.024)
# Metal returns on the open rail. Only the opal front carries the lettering light.
line, pad_x, pad_z = json.loads((output / "diffuser.json").read_text())
letters(mark, line, 0.185, 0.017, 2.983, 2.473, 0.239, 0x735C45, 0.079, "Iron")
grid(
    "Letter",
    0xFFE4B5,
    1,
    1,
    lambda u, v: mark(0.185 + (u - 0.5) * 2.473 * pad_x, -0.025, 2.983 + (v - 0.5) * 0.239 * pad_z),
    uvfn=lambda u, v: (u, v),
)
rod(mark, "Glow", 0xFFF5D0, (-1.337, -0.022, 2.979), (-1.337, 0.089, 2.979), 0.203, 32)
for j in range(2):
    for i in range(24):

        def loop(t):
            return (
                -1.337 + 0.097 * cos(t * tau / 24),
                -0.034,
                2.979 + 0.039 * (j * 2 - 1) + 0.086 * sin(t * tau / 24),
            )

        rod(mark, "Iron", 0xB08554, loop(i), loop(i + 1), 0.009, 5)

section("03  Ends · takeout and gabled louvre")
if counter_edition:
    import cafe_service
takeout = site["takeout"]


def fit_window(f, part_name, role, colour, z, height, bevel=0):
    item = takeout[part_name]
    box(f, role, colour, item["x"], item["depth"], z, item["width"], item["thickness"], height, bevel)


for side in (-1, 1):
    f = polar(a0 + (span if side > 0 else 0), takeout["radius"]).at(a=side * pi / 2)
    truss(f, 3.151, 3)
    box(f, "Iron", beam, 1.505 * side, -0.193, 2.59, 6.413, 0.557, 0.11)
    box(f, "Iron", beam, 1.505 * side, -0.086, 4.737, 6.586, 0.42, 0.226)
    box(f, "Iron", beam, 0, 0, 0.236, 3.14, 0.12, 0.119)
    box(f, "Iron", beam, 0, 0, 1.061, 3.14, 0.086, 0.052)
    for j in range(4):
        box(f, "Iron", beam, (j - 1.5) * 1.041, 0, 1.394, 0.066, 0.114, 2.426, 0.005)
    for k in [-1, 0, 1]:
        if k or side > 0:
            pane(f, "Glass", frost, k * 1.041, 0, 1.363, 1.031, 2.327)
        else:
            pane(f, "Glass", frost, 0, 0, 0.626, 1.029, 0.879)
            if counter_edition:
                box(f, "Iron", steel, -0.482, 0.074, 1.097, 2.108, 0.55, 0.079, 0.006)
            else:
                fit_window(f, "counter", "Oak", honey, 1.097, 0.079, 0.012)
            box(f, "Iron", ink, 0, 0.084, 2.29, 1.136, 0.163, 0.343)
            sign(f, "pass", 0, -0.022, 2.276, 1.068, 0.274, "Lit")
            fit_window(f, "back", "Wall", 0x302D29, 1.576, 2.658)
            if counter_edition:
                cafe_service.hatch(f)
            for j in range(0 if counter_edition else 3):
                fit_window(f, "shelves", "Oak", honey, 1.158 + j * 0.39, 0.032)
            for j in range(0 if counter_edition else 5):
                part(f, "Demitasse", "Object", milk, -0.48 + j * 0.218, 0.722, 1.571)
    rod(f, "Iron", beam, (-0.89 * side, -0.19, 2.972), (-0.89 * side, -0.321, 2.972), 0.298, 32)
    if counter_edition:
        cafe_service.info_disc(f, -0.89 * side)
    else:
        sign(f, "access", -0.89 * side, -0.329, 2.972, 0.409, 0.409, "Lit")
    box(f, "Iron", beam, -0.89 * side, -0.241, 2.671, 0.061, 0.061, 0.22)
    box(f, "Iron", 0x403F42, 3.062 * side, 0.043, 2.357, 3.059, 0.117, 4.586)
    if side > 0:
        for j in range(16):
            box(f, "Rib", ink, 3.069, -0.043, 2.711 + j * 0.053, min(1.661, 1.92 - j * 0.114), 0.078, 0.039)
    for j in range(6):
        for i in range(8):
            x = (1.847 + j * 0.493) * side
            z = 0.393 + i * 0.552
            box(f, "Iron", [smoke, 0x46484B, 0x434346][(i + j) % 3], x, -0.023, z, 0.486, 0.047, 0.547, 0.006)
    source(f, 0, 0.83, 3.743, (0, 0.868, 0.41), 48, 0.72)

section("04  Street service · diamond panels")


def rear(u, r=25.12):
    return polar(a0 + span * (1 - u), r).at(a=pi)


# Develop the cylindrical surface by arc length. Clip the shingles at the jambs.
total = back * span
openings = [(0.16, 1.766), (0.316, 1.612), (0.644, 0.91), (0.76, 1.861), (0.91, 0.91)]


def clip(points, axis, sign, value):
    result = []
    for a, b in zip(points[-1:] + points, points):
        lo = sign * (a[axis] - value) >= 0
        hi = sign * (b[axis] - value) >= 0
        if lo != hi:
            t = (value - a[axis]) / (b[axis] - a[axis])
            result.append(tuple(a[k] + (b[k] - a[k]) * t for k in [0, 1]))
        if hi:
            result.append(b)
    return result


def panel_field(start, end, z1, z2):
    for j in range(15):
        for i in range(31):
            x = i * 0.673 - 0.3365 * (j % 2)
            z = 0.153 + j * 0.328
            if x + 0.34 < start or x - 0.34 > end or z + 0.33 < z1 or z - 0.33 > z2:
                continue
            p = [(x - 0.33, z), (x, z - 0.322), (x + 0.33, z), (x, z + 0.322)]
            for axis, s, v in [(0, 1, start), (0, -1, end), (1, 1, z1), (1, -1, z2)]:
                if not p:
                    break
                p = clip(p, axis, s, v)
            if len(p) > 2:
                add(
                    "Iron",
                    [0x424449, smoke, 0x46454A, 0x393C42][(i + j * 5 + i * j) % 4],
                    [rear(u / total, 25.133)(0, 0, v) for u, v in p],
                    [tuple(range(len(p)))],
                )
    for j in range(math.ceil((end - start) / 0.411)):
        a = start + j * 0.411
        b = min(a + 0.411, end)
        box(
            rear((a + b) * 0.5 / total, 25.064),
            "Wall",
            ink,
            0,
            0,
            (z1 + z2) * 0.5,
            b - a + 0.002,
            0.081,
            z2 - z1,
        )


last = 0
for u, width in openings:
    panel_field(last, u * total - width / 2, 0.078, 2.254)
    last = u * total + width / 2
    f = rear(u)
    for k in (-1, 1):
        box(f, "Iron", ink, k * width / 2, -0.021, 1.144, 0.062, 0.214, 2.251)
    box(f, "Iron", ink, 0, -0.059, 2.227, width + 0.097, 0.121, 0.081)
    if u == 0.16:
        box(f, "Oak", 0xAD7344, 0, 0.563, 1.128, width, 0.087, 2.251)
        box(f, "Wall", 0x897053, -0.85, 0.228, 1.111, 0.08, 0.651, 2.199)
        source(f, -0.462, 0.239, 2.136, (-0.456, 0.476, 0.636), 8, 0.341)
        box(f, "Iron", steel, 0.399, 0.061, 1.112, 0.939, 0.124, 2.199, 0.012)
        sign(f, "accessibility", 0.379, -0.008, 1.503, 0.331, 0.161)
    else:
        n = 2 if width > 1 else 1
        for j in range(n):
            x = (j - (n - 1) * 0.5) * width / n
            box(
                f,
                "Iron",
                0xA29E95 if n == 2 else 0x242529,
                x,
                0.023,
                1.138,
                width / n - 0.017,
                0.092,
                2.228,
                0.007,
            )
            rod(f, "Iron", 0x474342, (x - 0.326, -0.044, 1.024), (x - 0.326, -0.044, 1.352), 0.018)
        sign(f, "accessibility" if u == 0.76 else "service", 0.192, -0.032, 1.571, 0.318, 0.151)
        if counter_edition and u == 0.91:
            # Inner face of the *same* rear service door seen past the till.
            # Keep the full door opening and the passage to the hatch clear.
            cafe_service.back_entry(f, width)
panel_field(last, total, 0.078, 2.254)
panel_field(0, total, 2.254, 4.664)
for u in [0.155, 0.31, 0.64, 0.78]:
    f = rear(u)
    w = (0.04 if u < 0.5 else 0.06) * total
    box(f, "Iron", ink, 0, -0.027, 3.769, w, 0.098, 0.913, 0.013)
    for j in range(12):
        box(f, "Rib", beam, 0, -0.083, 3.389 + j * 0.068, w - 0.05, 0.073, 0.039, 0, -0.341)
for u in [0.12, 0.36, 0.83]:
    f = rear(u)
    rod(f, "Iron", ink, (0, -0.022, 2.394), (0, -0.137, 2.394), 0.135, 14)
    ellipse(f, "Glow", milk, 0, -0.136, 2.394, 0.102, 0.062, 0.102)
    source(f, 0, -0.262, 2.358, (0, -0.066, 1.191), 5, 0.274)


section("05  Public book wall · reading room")
if counter_edition:
    import cafe_room


def program(f, x, y, z, i, s=1):
    if counter_edition:
        return cafe_room.booklet(f, x, y, z, i, s)
    w = 0.14 * s
    h = 0.204 * s
    box(f, "Object", 0xFFF5DD, x, y, z + h * 0.5, w, 0.025, h, 0, -0.139)
    sign(f, "program" + str(i % 6), x, y - 0.016, z + h * 0.5, w, h, "Tag", -0.139)


def ivy():
    turn(
        O,
        "Lacquer",
        0x4A5445,
        0,
        0,
        0,
        [(0.066, 0), (0.104, 0.147), (0.117, 0.149), (0.117, 0.18), (0.087, 0.182)],
    )
    for j in range(5):
        a = (j - 2) * 0.694
        q = O.at(a=a)
        total = 0.229 + 0.249 * cos(j * 4) + 0.287

        def pos(t):
            y = -0.046 - 0.309 * sin(t * pi * 0.686)
            z = 0.138 + 0.119 * sin(pi * t) - total * (t**1.92)
            return q(0.031 * cos(7 * t + j), y, z)

        for k in range(8):
            p = pos(k / 8)
            end = pos((k + 1) / 8)
            rod(O, "Fine", 0x395B2A, p, end, 0.003, 5)
            s = 0.069 - 0.023 * k / 8
            for side in (-1, 1):
                r = F(p[0], p[1], a + side * (1.137 + 0.45 * cos(k * 3)), p[2])
                add(
                    "Leaf",
                    [0x476535, 0x749735, 0x496533, 0x669541, 0x364F2C][(j + k + side) % 5],
                    [
                        r(),
                        r(0.44 * s, -0.48 * s, 0.26 * s),
                        r(0, -0.58 * s, 0.34 * s),
                        r(0, -1.396 * s, -0.032),
                        r(-0.42 * s, -0.43 * s, 0.133 * s),
                    ],
                    [(0, 1, 2), (2, 1, 3), (3, 4, 2), (4, 0, 2)],
                )


for i in range(-8, 9):
    f = polar(i * 0.0445, 21.943)
    width = 2 * 21.943 * tan(0.0445 / 2)
    box(f, "Oak", 0xA5693C, 0, 0.333, 3.711, width + 0.033, 0.084, 1.725)
    for h in (2.912, 3.441, 3.975, 4.526):
        box(f, "Oak", ash, 0, 0, h, width + 0.001, 0.628, 0.045, 0.004)
        box(f, "Glow", 0xFFD092, 0, -0.214, h - 0.026, width - 0.066, 0.016, 0.009)
    box(f, "Oak", ash, -width * 0.5, 0, 3.708, 0.052, 0.623, 1.655, 0.006)
    if i % 3 != 0:
        x = 0.23 * cos(i * 13)
        z = 3.692 if i % 2 else 4.243
        # Dark circular mouths at the front of the upper timber cubbies.
        # Set the collars back slightly from the arris of the shelf.
        lip = -0.239 if counter_edition else 0.035
        rim = 0x38322C if counter_edition else 0xA6784F
        rod(f, "Iron", 0x624634, (x, lip + 0.012, z), (x, 0.328, z), 0.197, 16)
        rod(f, "Iron", rim, (x, lip + 0.006, z), (x, lip + 0.023, z), 0.186, 16)
        rod(f, "Wall", black, (x, lip, z), (x, lip + 0.009, z), 0.165, 16)
        for j in range(-3, 4):
            u = 0.159 * sqrt(1 - (j / 4) ** 2)
            box(f, "Rib", 0x3F372D, x, lip - 0.007, z + 0.04 * j, 2*u, 0.015, 0.009)
    if i % 3 == 0 or i in (-5, 7):
        instance(
            "Trailing pothos",
            f.at(0.16 if i % 2 else -0.119, -0.184, i * 0.038, 3.465 if i % 3 == 0 else 3.997),
            ivy,
            0.9 + 0.16 * cos(i * 3),
        )
    special = counter_edition and i in (-3, -2, -1, 1, 2)
    if special:
        cafe_service.curios(f, i)
        if i in (-1, -2):
            # Festival programmes flank the owl and the clock, clear of the
            # shelf lip, its lighting strip and the two standing ornaments.
            x = -0.225 if i == -1 else 0.199
            program(f.at(x, -0.115, -0.08 if i == -1 else 0.12), 0, 0, 2.935, i + 5, 1.522)
    if i % 2 and not special:
        program(f, 0.131, -0.163, 2.936, i + 8, 1.57)
    if i % 4 in (0, 2) and not special:
        for j in range(4):
            u = -0.284 + j * 0.07
            if i % 4 == 2:
                program(f, -0.071 + j * 0.115, -0.113, 2.935, j + i, 0.75)
            else:
                box(
                    f,
                    "Object",
                    [0x345F59, 0x513126, 0xD9813D, 0xB99871][j],
                    u,
                    -0.076,
                    3.066 if counter_edition else 3.07,
                    0.066,
                    0.263,
                    0.263,
                )
    if i % 4 == 1:
        source(f, 0, -0.851, 3.799, (0, 0.025, 3.543), 14, 1.55, (1, 0.722, 0.424))
salon = polar(site["salonAngle"])
box(salon, "Oak", honey, 0, 3.341, 1.554, 3.113, 0.152, 2.693)
box(salon, "Oak", ash, 0, 3.041, 0.541, 3.125, 0.611, 0.662, 0.008)
for j in range(4):
    box(salon, "Oak", ash, (j - 1.5) * 0.768, 2.721, 0.536, 0.76, 0.038, 0.53, 0.006)
    box(salon, "Iron", brass, (j - 1.5) * 0.768, 2.687, 0.729, 0.151, 0.026, 0.021, 0.005)
for x in (-1.547, -0.876, 0.876, 1.547):
    box(salon, "Oak", ash, x, 3.036, 1.887, 0.044, 0.566, 2.069, 0.005)
for h in [0.874, 2.537, 2.876]:
    box(salon, "Oak", ash, 0, 3.034, h, 3.12, 0.615, 0.047, 0.005)
box(salon, "Iron", black, 0, 3.15, 1.835, 1.591, 0.132, 0.922, 0.011)
sign(salon, "screen", 0, 3.074, 1.835, 1.514, 0.855, "Lit")
for k in range(2):
    box(salon, "Oak", ash, 0, 2.941 + 0.158 * k, 0.877 + 0.186 * k, 1.711, 0.158, 0.051, 0.005)
    for i in range(10):
        if counter_edition:
            cafe_room.booklet(
                salon,
                (i - 4.5) * 0.157,
                2.899 + 0.158 * k,
                0.903 + 0.186 * k,
                k * 3 + i,
                0.92 + (i * 5 + k) % 4 * 0.067,
                True,
            )
        else:
            program(salon, (i - 4.5) * 0.157, 2.899 + 0.158 * k, 0.903 + 0.186 * k, k + i * 5, 0.98)
for side in [-1, 1]:
    x = 1.19 * side
    if counter_edition and side == 1:
        cafe_room.information(salon)
    for j in range(4):
        if counter_edition and side == 1 and j < 2:
            continue
        z = 0.876 + j * 0.412
        box(salon, "Oak", ash, x, 3.041, z, 0.623, 0.522, 0.031)
        if j + side == 2:
            instance("Trailing pothos", salon.at(x, 2.921, 0, z + 0.017), ivy, 0.818)
        elif (j + side) % 3 == 0:
            for k in range(2):
                program(salon, x + (k - 0.5) * 0.261, 2.855, z + 0.019, j + side + k, 1.549)
        else:
            u = x - 0.273
            for k in range(20):
                size = rng.uniform(0.015, 0.058)
                if u + size > x + 0.286:
                    break
                height = rng.uniform(0.218, 0.346)
                col = rng.choice([0xA5BBBC, 0xA26547, 0x314254, 0xEFE2C7, 0xC75734, 0x54817E])
                box(
                    salon,
                    "Object",
                    col,
                    u + size / 2,
                    3.067,
                    z + 0.017 + height * 0.5,
                    size - 0.002,
                    0.268,
                    height,
                )
                box(salon, "Fine", milk, u + size / 2, 2.931, z + 0.101, size * 0.817, 0.005, 0.018)
                box(salon, "Fine", black, u + size / 2, 2.931, z + height - 0.054, 0.004, 0.005, 0.069)
                u += size
source(salon, 0, 1.951, 2.942, (0, 2.963, 1.835), 31, 1.819)
if counter_edition:
    cafe_room.seating(salon)
else:
    for i in range(-1, 2):
        x = i * 0.941
        # Cushion heights correspond to the occupants' fixed seat and table anchors.
        for u, y, length in [(x, 1.969, 0.933), (x + 0.04 * sin(i + 1), 0.626, 0.422)]:
            box(salon, "Oak", honey, u, y, 0.287, length - 0.096, 0.354, 0.156, 0.007)
            box(salon, "Oak", ash, u, y, 0.452, length, 0.466, 0.237, 0.009)
            box(salon, "Twill", 0xEEEEFF, u, y, 0.595, length - 0.005, 0.472, 0.109, 0.028)
            for j in (-1, 1):
                rod(
                    salon,
                    "Rib",
                    0x43475A,
                    (u - length * 0.476, y + j * 0.237, 0.567),
                    (u + length * 0.476, y + j * 0.237, 0.567),
                    0.005,
                    6,
                )
            if y > 1:
                box(
                    salon, "Twill", 0xE4E5F5, u, y + 0.146, 0.775, length - 0.006, 0.091, 0.378, 0.024, -0.163
                )
        shade(salon, x, 1.28, 0.211, 1.1, 1.34)
        box(salon, "Iron", ink, x, 1.273, 0.564, 0.055, 0.055, 0.657, 0.005)
        for k in (-1, 1):
            box(salon.at(x, 1.273, k * pi / 4), "Iron", beam, 0, 0, 0.238, 0.581, 0.052, 0.042, 0.006)
        box(salon, "Oak", honey, x, 1.273, 0.905, 0.649, 0.579, 0.054, 0.008)
        for j in (-1, 0, 1):
            box(
                salon, "Oak", ash if j == 0 else birch, x, 1.273 + j * 0.191, 0.933, 0.64, 0.188, 0.011, 0.003
            )

end = polar(0.375, 20.52).at(a=pi / 2)
if counter_edition:
    cafe_room.tourism(end)
else:
    box(end, "Oak", honey, 0, 0, 0.738, 2.841, 0.187, 1.045)
    box(end, "Oak", ash, 0, 0, 1.24, 2.95, 0.314, 0.075, 0.008)
    for x in [-0.46, 0.46]:
        box(end, "Iron", ink, x, 0.041, 2.59, 0.023, 0.029, 0.609)
    box(end, "Iron", ink, 0, 0.041, 2.242, 1.21, 0.074, 0.244)
    sign(end, "info", 0, -0.004, 2.242, 1.104, 0.209, "Lit")
    sign(end.at(a=pi), "info", 0, -0.081, 2.242, 1.104, 0.209, "Lit")

if counter_edition:
    cafe_room.return_wall()
else:
    for j in range(9):
        box(O, "Oak", ash, 4.029 + 0.119 * j, 2.188, 1.553, 0.101, 0.167, 2.676, 0.005)

end = F(-5.915, 2.33, 0.324)
box(end, "Oak", birch, 0, 0.211, 1.517, 1.458, 0.088, 2.627)
box(end, "Oak", ash, 0, 0, 0.523, 1.448, 0.483, 0.627, 0.007)
for k in [-1, 1]:
    box(end, "Oak", ash, 0.701 * k, 0, 1.819, 0.052, 0.469, 2.043, 0.007)
for i in range(3):
    box(end, "Oak", ash, 0, 0, 0.891 + 0.461 * i, 1.419, 0.443, 0.041, 0.007)
    for j in range(6):
        program(end, (j - 2.5) * 0.201, -0.118, 0.914 + 0.461 * i, j + i * 3, 1.21)
sign(end, "menu0", 0, 0.151, 2.461, 1.279, 0.357, "Lit")

section("06  Bar · ash tambour, pass and storage")
for side in (-1, 1):
    box(O, "Oak", honey, side * 3.696, 2.357, 1.552, 0.126, 0.286, 2.688)
    if side < 0:
        box(O, "Oak", birch, -3.912, 3.635, 2.703, 0.225, 2.612, 0.402)
        box(O, "Oak", ash, -3.912, 4.352, 1.343, 0.219, 1.204, 2.289)
    else:
        box(O, "Oak", birch, 3.906, 3.636, 1.56, 0.22, 2.621, 2.709)
box(O, "Wall", 0x383032, 0, 4.835, 2.132, 7.83, 0.127, 3.835)
box(O, "Oak", 0x634232, -0.045, 1.966, 0.649, 6.937, 0.893, 0.884)
for i in range(0 if counter_edition else 67):
    x = -3.464 + i * 0.103
    box(
        O, "Oak", [0xBC724B, 0xB06232, 0xA56840, 0xAD6C38][i % 4], x, 1.503, 0.651, 0.099, 0.042, 0.855, 0.005
    )
    for j in range(3):
        box(O, "Rib", 0x76482E, x - 0.034 + j * 0.033, 1.478, 0.654, 0.004, 0.01, 0.854)
box(O, "Glow", 0xFFB560, -0.05, 1.466, 1.064, 6.945, 0.053, 0.026)
box(
    O,
    "Stone_Lacquer" if counter_edition else "Lacquer",
    0x322E2C if counter_edition else 0x423739,
    -0.05,
    1.907,
    1.122,
    7.071,
    0.994,
    0.064,
    0.012,
)
box(O, "Iron", brass, -0.05, 1.405, 1.101, 7.064, 0.016, 0.011)
if counter_edition:
    cafe_service.wet_bench(steel)
else:
    box(O, "Oak", 0x674732, 0, 4.363, 0.652, 7.313, 0.816, 0.903)
    box(O, "Iron", steel, 0, 4.358, 1.114, 7.424, 0.857, 0.052, 0.01)
for j in range(12):
    u = (j - 5.5) * 0.606
    box(O, "Oak", honey, u, 3.944, 0.657, 0.597, 0.062, 0.836, 0.009)
    box(O, "Iron", black, u, 3.884, 0.953, 0.196, 0.027, 0.027)
    if counter_edition:
        for d in (-0.079, 0.079):
            box(O, "Iron", black, u + d, 3.905, 0.953, 0.017, 0.029, 0.017)
for j in range(3):
    x = -0.09 + (j - 1) * 2.236
    # The chalk panels abut the cubbies, rather than masking the objects
    # above them from the customer aisle. Keep their lower edges over the bar.
    f = polar(x / 21.754, 21.754) if counter_edition else F(x, 2.068)
    box(f, "Iron", ink, 0, 0, 2.587, 2.227, 0.119, 0.599, 0.014)
    sign(f, "menu" + str(j), 0, -0.065, 2.586, 2.151, 0.566, "Lit")
    box(f, "Glow", 0xFFCC79, 0, 0, 2.279, 2.204, 0.055, 0.024)
    source(O, x, 1.926, 2.221, (x, 1.795, 1.168), 13, 1.949, (1, 0.814, 0.552), "Counter", 0.244)
    source(O, x, 3.952, 2.47, (x, 4.125, 1.369), 23, 1.791, (1, 0.811, 0.559), "Back workbench", 0.324)
for j in range(4):
    u = -3.448 + j * 2.234
    if counter_edition:
        box(O, "Iron", ink, u, 1.665, 2.501, 0.033, 0.034, 0.57)
        rod(O, "Iron", ink, (u, 1.665, 2.792), (u, 1.547, 2.792), 0.017)
        turn(O, "Iron", ink, u, 1.545, 2.639, [(0.067, 0), (0.067, 0.181)])
        rod(O, "Glow", milk, (u, 1.545, 2.63), (u, 1.545, 2.64), 0.058, 12)
        depth = 2.824 - 0.023 * u * u
        bar(O, "Iron", ink, (u, 1.65, 2.779), (u, depth, 2.779), 0.035)
    else:
        box(O, "Iron", ink, u, 1.665, 2.753, 0.044, 0.056, 0.577)
        box(O, "Iron", ink, u, 1.98, 3.011, 0.046, 0.736, 0.059)
        turn(O, "Iron", ink, u, 1.647, 2.639, [(0.067, 0), (0.067, 0.181)])
        rod(O, "Glow", milk, (u, 1.647, 2.629), (u, 1.647, 2.637), 0.058, 12)
if counter_edition:
    # Preserve the outer stud at x = -3.448. The opposite end lands on
    # the case upright at x = 3.366 instead of stopping at the spotlight.
    box(O, "Iron", ink, -0.048, 1.662, 2.221, 6.869, 0.05, 0.039)
else:
    box(O, "Iron", ink, -0.092, 1.662, 2.221, 6.781, 0.05, 0.039)

section("07  Espresso station and pastry case")


def cup():
    part(O, "Demitasse", "Object", 0xFFF6E3, 0, 0, 0)
    path(
        O,
        "Object",
        milk,
        [(0.034, 0, 0.058), (0.059, 0, 0.062), (0.068, 0, 0.043), (0.062, 0, 0.021), (0.033, 0, 0.017)],
        0.005,
    )
    ring(O, "Fine", 0xCEA784, 0, 0, 0.065, 0.044, 0.0019)


def brewer(f):
    box(f, "Iron", beam, 0, 0, 0.075, 0.734, 0.541, 0.124, 0.018)
    box(f, "Lacquer", 0x27423F, 0, 0.131, 0.254, 0.712, 0.236, 0.394, 0.032)
    box(f, "Iron", steel, 0, -0.053, 0.361, 0.745, 0.327, 0.15, 0.025)
    box(f, "Iron", 0xC5B699, 0, -0.224, 0.331, 0.695, 0.026, 0.027)
    for i in range(18):
        x = (i - 8.5) * 0.037
        box(f, "Rib", steel, x, -0.144, 0.143, 0.018, 0.234, 0.013, 0.002)
    for x in (-0.163, 0.163):
        turn(f, "Iron", steel, x, -0.141, 0.253, [(0.042, 0), (0.057, 0.022), (0.057, 0.051)])
        rod(f, "Iron", steel, (x, -0.141, 0.265), (x + 0.045, -0.244, 0.265), 0.009)
        rod(f, "Object", black, (x + 0.041, -0.242, 0.266), (x + 0.1, -0.35, 0.266), 0.018)
        for k in range(3):
            box(f, "Fine", 0x394542, x + (k - 1) * 0.039, -0.224, 0.387, 0.031, 0.016, 0.031, 0.003)
        instance("Espresso cup", f.at(x, -0.14, 0.15, 0.149), cup, 0.88)
    if counter_edition:
        # The espresso cups sit on a warming tray level with the safety rail.
        box(f, "Spun_Iron", steel, 0, 0.121, 0.444, 0.691, 0.204, 0.020, 0.003)
    for i in range(5):
        instance("Espresso cup", f.at((i - 2) * 0.127, 0.134, pi * 0.5 + 0.25 * i, 0.454), cup)
    for side in (-1, 1):
        x = side * 0.306
        rod(f, "Iron", black, (x, -0.24, 0.378), (x, -0.205, 0.378), 0.039, 12)
        path(
            f,
            "Iron",
            steel,
            [(x, -0.175, 0.329), (x, -0.279, 0.246), (x + side * 0.059, -0.278, 0.15)],
            0.007,
        )
    box(f, "Iron", brass, 0, 0.25, 0.293, 0.672, 0.017, 0.065, 0.006)
    for y in (0.218, 0.023):
        rod(f, "Fine", steel, (-0.341, y, 0.503), (0.341, y, 0.503), 0.006)
        for x in (-0.341, 0.341):
            rod(f, "Fine", steel, (x, y, 0.45), (x, y, 0.504), 0.006)


def grinder(f):
    turn(
        f,
        "Iron",
        beam,
        0,
        0.012,
        0,
        [(0.117, 0), (0.124, 0.031), (0.089, 0.055), (0.088, 0.293), (0.117, 0.339), (0.098, 0.377)],
    )
    turn(f, "Case", frost, 0, 0.012, 0.369, [(0.044, 0), (0.122, 0.11), (0.129, 0.241)], 18)
    turn(
        f,
        "Object",
        0x553323,
        0,
        0.012,
        0.37,
        [(0.041, 0), (0.115, 0.105), (0.118, 0.187), (0.065, 0.201)],
        16,
    )
    turn(f, "Iron", ink, 0, 0.012, 0.605, [(0.133, 0), (0.118, 0.019)])
    box(f, "Iron", steel, 0, -0.097, 0.232, 0.102, 0.073, 0.135, 0.009)
    turn(f, "Iron", steel, 0, -0.123, 0.067, [(0.029, 0), (0.041, 0.114)])


def paperstack():
    turn(O, "Object", 0xF4E3BE, 0, 0, 0, [(0.029, 0), (0.044, 0.106)])
    for j in range(9):
        turn(
            O,
            "Fine",
            0xF2E6D3 if j != 6 else honey,
            0,
            0,
            0.097 + 0.012 * j,
            [(0.044, 0), (0.046, 0.004), (0.044, 0.011)],
            12,
        )


if counter_edition:
    cafe_service.fit_out(brewer, grinder, cup)
else:
    brewer(F(-0.724, 4.208, 0, 1.14))
    brewer(F(-1.494, 1.932, pi, 1.154))
    grinder(F(0.068, 4.204, 0, 1.14))
    grinder(F(-2.142, 1.81, pi, 1.154))
    for j in range(3):
        instance("Paper cup stack", F(-0.934 + j * 0.112, 1.776, 0, 1.154), paperstack, (1, 1, 1 - j * 0.118))
        box(O, "Iron", steel, 0.514 + j * 0.384, 4.131, 1.365, 0.306, 0.458, 0.449, 0.012)
        box(O, "Iron", ink, 0.514 + j * 0.384, 3.887, 1.379, 0.269, 0.039, 0.361, 0.009)
        box(O, "Glow", 0xF4C391, 0.514 + j * 0.384, 3.864, 1.453, 0.105, 0.01, 0.039)
        for k in range(4):
            x = -3.371 + j * 0.386
            part(O, "Sideplate", "Object", 0xDBDDD7, x, 4.371, 1.142 + k * 0.014, 0.817)
            instance("Espresso cup", F(x + (k % 2) * 0.126, 4.101, 0, 1.14 + 0.056 * (k // 2)), cup, 0.946)
    part(O, "Kettle", "Iron", 0xBFB094, -1.471, 4.23, 1.144, 1.344)
    for j in range(2):
        z = 1.765 + 0.424 * j
        box(O, "Oak", honey, 0, 4.487, z, 7.459, 0.517, 0.043, 0.007)
        box(O, "Glow", 0xFFD18C, 0, 4.257, z - 0.031, 7.407, 0.022, 0.012)
        for i in range(23):
            x = (i - 11) * 0.312
            if (i + j * 4) % 7 == 0 or (not j and abs(x) < 1.111):
                continue
            if i % 6 < 2:
                turn(
                    O,
                    "Lacquer",
                    [0x315149, 0xB98F64, 0x785751][(i + j) % 3],
                    x,
                    4.403,
                    z + 0.022,
                    [(0.101, 0), (0.107, 0.023), (0.105, 0.277), (0.099, 0.284)],
                    14,
                )
                turn(O, "Iron", steel, x, 4.403, z + 0.304, [(0.111, 0), (0.109, 0.014)])
                sign(O, "bean" + str(i % 3), x, 4.297, z + 0.143, 0.111, 0.057, "Tag")
            elif i % 6 == 3:
                for k in (-1, 0, 1):
                    instance("Espresso cup", F(x + 0.093 * k, 4.381, 1.57, z + 0.022), cup, 0.9)
            elif i % 6 == 4:
                part(O, "Kettle", "Iron", steel, x, 4.406, z + 0.023, 1.123)
            else:
                for k in range(2):
                    u = x + (k - 0.5) * 0.131
                    part(O, "Pouch", "Object", honey if k else 0x46635D, u, 4.352, z + 0.022, 0.942)
                    sign(O, "bean" + str(i % 3), u, 4.309, z + 0.143, 0.107, 0.058, "Tag")
    f = F(-0.136, 1.816, 0.043, 1.154)
    box(f, "Iron", black, 0, 0, 0.014, 0.319, 0.208, 0.027, 0.008)
    box(f, "Iron", ink, 0, 0, 0.087, 0.086, 0.067, 0.156, 0.009)
    box(f, "Iron", black, 0, -0.026, 0.211, 0.419, 0.052, 0.269, 0.014, -0.141)
    sign(f, "till", 0, -0.055, 0.211, 0.386, 0.239, "Lit", -0.141)
    box(O, "Oak", honey, 0.327, 1.716, 1.173, 0.32, 0.244, 0.032, 0.008)
    box(O, "Lacquer", 0x935439, 0.327, 1.716, 1.187, 0.287, 0.211, 0.012, 0.005)
    box(O, "Oak", birch, 0.951, 1.734, 1.221, 0.31, 0.181, 0.129, 0.007)
    for j in range(21):
        x = 0.951 + (j - 10) * 0.012
        bar(
            O,
            "Fine",
            milk,
            (x, 1.72, 1.261),
            (x + (j - 10) * 0.004, 1.72 + 0.034 * sin(j), 1.391 + 0.02 * sin(j * 7)),
            0.011,
            0.037,
        )
    for i in range(3):
        x = -3.301 + 0.313 * i
        box(O, "Oak", honey, x, 1.864, 1.299, 0.28, 0.304, 0.277, 0.012)
        turn(O, "Case", frost, x, 1.864, 1.441, [(0.064, 0), (0.117, 0.107), (0.117, 0.346)], 20)
        turn(
            O,
            "Object",
            [0x593423, 0x493127, 0x825134][i],
            x,
            1.864,
            1.442,
            [(0.061, 0), (0.109, 0.112), (0.11, 0.209 + 0.031 * sin(i * 4))],
            18,
        )
        turn(O, "Iron", brass, x, 1.864, 1.779, [(0.123, 0), (0.126, 0.016)])
        sign(O, "bean" + str(i), x, 1.706, 1.356, 0.22, 0.108, "Print")
        rod(O, "Iron", brass, (x, 1.694, 1.258), (x, 1.891, 1.258), 0.022)
        rod(O, "Fine", ink, (x - 0.054, 1.672, 1.268), (x + 0.054, 1.672, 1.268), 0.012)

    # Set shelving above the cold case. Light runs in the front trim, away from customers' eyes.
    f = F(2.413, 1.876, 0, 1.154)
    for j in range(3):
        z = j * 0.302 + 0.039
        box(f, "Iron", 0x42413F, 0, 0, z, 1.921, 0.675, 0.055, 0.007)
        if j > 0:
            box(f, "Glow", milk, 0, -0.278, z - 0.031, 1.839, 0.019, 0.011)
        if j == 2:
            break
        for i in range(4):
            u = (i - 1.5) * 0.457
            for k in range(2):
                y = k * 0.217 - 0.075
                for a in range(2):
                    x = u + (a - 0.5) * 0.173
                    g = f.at(x, y, rng.uniform(-0.189, 0.189), z + 0.03)
                    if i == 0:
                        turn(g, "Object", 0xD9B38A, 0, 0, 0, [(0.069, 0), (0.071, 0.058), (0.066, 0.063)], 12)
                        turn(g, "Fine", 0x8E3B21, 0, 0, 0.063, [(0.061, 0), (0.06, 0.005)])
                        for t in range(6):
                            ellipse(
                                g,
                                "Fine",
                                0xDE533A,
                                0.033 * sin(t * 1.1),
                                0.032 * cos(t * 1.1),
                                0.079,
                                0.017,
                                0.019,
                                0.019,
                                6,
                            )
                    elif i == 1:
                        box(g, "Object", 0x573427, 0, 0, 0.044, 0.116, 0.141, 0.084, 0.008)
                        box(g, "Fine", 0xD4A878, 0, 0, 0.041, 0.115, 0.1415, 0.014)
                        ellipse(g, "Fine", milk, 0, 0, 0.086, 0.024, 0.025, 0.019, 8)
                    elif i == 2:
                        part(g, "Batard", "Object", 0xD28A43, 0, 0, 0, 0.877)
                        for l in range(3):
                            bar(
                                g,
                                "Fine",
                                0xEFBD73,
                                (-0.033 + 0.025 * l, -0.019, 0.046),
                                (-0.021 + 0.025 * l, 0.021, 0.05),
                                0.008,
                            )
                    else:
                        part(
                            g, "Juice", "Object", [0xB08044, 0x9BA884, 0xC9976E][(k + j) % 3], 0, 0, 0, 0.929
                        )
                        sign(g, "bean6", 0, -0.041, 0.084, 0.065, 0.039, "Tag")
            sign(f, "bean" + str(3 + i), u, -0.202, z + 0.073, 0.158, 0.076, "Tag", -0.257)
    pane(f, "Case", frost, 0, -0.335, 0.334, 1.91, 0.62)
    for k in (-1, 1):
        g = f.at(k * 0.942, 0, k * pi * 0.5)
        pane(g, "Case", frost, 0, 0, 0.334, 0.644, 0.637)
        for i in (-1, 1):
            box(g, "Iron", beam, i * 0.309, 0, 0.331, 0.038, 0.035, 0.63)
        box(g, "Iron", beam, 0, 0, 0.942, 0.037, 0.036, 0.59)
    box(f, "Oak", honey, 0, 0, 1.214, 1.976, 0.464, 0.039, 0.007)
    box(f, "Glow", 0xFFE3A1, 0, -0.176, 1.186, 1.906, 0.031, 0.023)
    for i in range(10):
        u = (i - 4.5) * 0.167
        part(f, "Pouch", "Object", [0x446356, 0xC5874A, 0xAB7861][(i // 2) % 3], u, 0, 1.235)
        sign(f, "bean" + str(i % 3), u, -0.041, 1.349, 0.089, 0.051, "Tag")
    for x in (-3.009, -2.132, -1.49, -0.124, 0.904, 2.41):
        shade(O, x, 1.769, 1.155, 0.719, 0.473)

section("08  Scribed terrace deck")
# Trim both plank ends to the arc, without reusing an oversized rectangle.
for j in range(33):
    points = []
    uv = []
    for z in [0.004, 0.066]:
        for side, dx in [(-1, -0.089), (1, -0.089), (1, 0.089), (-1, 0.089)]:
            r = 13.01 + j * 0.184 + dx
            if counter_edition:
                # The paving has a continuous substrate under square slabs.
                r = min(front - 0.012, 13.01 + j * 0.184 + (-0.092 if dx < 0 else 0.092))
            lim = 4.09 + (r - 13) * 0.565 if side == 1 else 3.93 + (r - 13) * 0.254
            if counter_edition and side < 0:
                # At the door's left jamb the old plank outline ended before
                # the approach. Carry the paving to the playable edge.
                lim = max(lim, min(5.91, 0.334 * r, 3.93 + (r - 13) * 0.431))
            u = side * min(lim, sqrt(front**2 - r**2))
            points.append((u, r - front, z))
            uv.append((u * 0.594 + j * 0.13, r * 2.06 + z))
    if counter_edition:
        # The plaza paving continues under the umbrellas in the terrace photos.
        # Preserve the deck height and extents used by the player and chairs.
        # Omit the hidden undersides and the coincident inter-strip faces.
        faces = [faces6[i] for i in (1, 3, 5)]
        if j == 0:
            faces.append(faces6[2])
        if j == 32:
            faces.append(faces6[4])
        add("Paving_Wall", 0xE4E2DE, points, faces)
    else:
        add("Oak", [0x978674, 0xAE9980, 0xA9927C, 0x967F6A][(j * 9 + j // 3) % 4], points, faces6, 0.003, uv)


def table():
    box(O, "Iron", ink, 0, 0, 0.091, 0.418, 0.416, 0.045, 0.008)
    box(O, "Iron", beam, 0, 0, 0.455, 0.076, 0.076, 0.688, 0.005)
    box(O, "Iron", beam, 0, 0, 0.783, 0.687, 0.687, 0.03, 0.006)
    if counter_edition:
        box(O, "Iron", 0x403B36, 0, 0, 0.817, 0.697, 0.697, 0.04, 0.007)
    for k in range(0 if counter_edition else 5):
        box(O, "Oak", [0xBC8D60, 0xBE8953][k % 2], 0, (k - 2) * 0.139, 0.819, 0.697, 0.137, 0.047, 0.004)
    turn(O, "Iron", black, 0, 0, 0.836 if counter_edition else 0.841, [(0.055, 0), (0.049, 0.013)])


def chair():
    for side in (-1, 1):
        x = side * 0.205
        path(
            O,
            "Iron",
            ink,
            [(x, -0.216, 0.066), (x, -0.169, 0.497), (x, 0.178, 0.501), (x, 0.218, 0.904)],
            0.017,
        )
        rod(O, "Iron", ink, (x, 0.175, 0.492), (x, 0.224, 0.069), 0.018)
        for z in (0.086, 0.519):
            rod(O, "Iron", ink, (x, -0.172, z), (x, 0.174, z), 0.012)
        for y in (-0.213, 0.216):
            turn(O, "Iron", ink, x, y, 0.065, [(0.021, 0), (0.02, 0.017)], 8)
    if counter_edition:
        for j in range(8):
            box(O, "Oak", 0xD1A56D, 0, (j - 3.5) * 0.046, 0.531, 0.426, 0.039, 0.024, 0.003)
        for j in range(4):
            box(
                O, "Oak", 0xC99F6B, 0, 0.203 + j * 0.009, 0.712 + j * 0.046, 0.406, 0.019, 0.04, 0.004, -0.096
            )
    else:
        for j in range(5):
            box(O, "Oak", 0x96694B, 0, (j - 2) * 0.075, 0.532, 0.429, 0.071, 0.031, 0.005)
        for j in range(3):
            box(
                O,
                "Oak",
                0x916B4B,
                0,
                0.202 + j * 0.011,
                0.718 + j * 0.067,
                0.413,
                0.023,
                0.049,
                0.005,
                -0.102,
            )
    rod(O, "Iron", ink, (-0.199, 0.215, 0.882), (0.199, 0.215, 0.882), 0.012)


def parasol():
    offset, height = site["bulb"]["offset"], site["bulb"]["height"]
    half = site["shadeWidth"]
    rod(O, "Iron", 0x423F37, (0, 0, 0.079), (0, 0, 2.443), 0.031, 14)
    for j in range(4):
        f = F(a=j * pi / 2)

        def canopy(u, v):
            r = half * (0.141 + 0.859 * v)
            return f((u - 0.5) * 2 * r, -r, 2.412 - v * 0.186 - 0.032 * sin(pi * v) * sin(u * pi * 2) ** 2)

        grid("Cotton", 0xFFF9E9, 10, 6, canopy, smooth=True)
        grid(
            "Cotton",
            milk,
            14,
            1,
            lambda u, v: f(
                (u - 0.5) * 2 * half,
                -half + 0.007 * cos(u * pi * 6) * v,
                2.229 - 0.136 * v + 0.008 * sin(u * pi * 2),
            ),
        )
        sign(f, "valance", 0, -half - 0.011, 2.163, 1.147, 0.108)
        rod(f, "Rib", 0xACA490, (-half, -half, 2.097), (half, -half, 2.097), 0.007)
        for px in (-1, 0):
            x = px * 0.732
            rod(f, "Iron", 0x655A47, (0, 0, 1.927), (x, -0.732, 2.277), 0.012)
            rod(f, "Iron", 0x797063, (0, 0, 2.352), (px * 1.242, -1.242, 2.197), 0.012)
        rod(f, "Iron", ink, (-offset, -offset, height + 0.011), (-offset, -offset, 2.278), 0.024)
        ellipse(f, "Glow", 0xFFE7AA, -offset, -offset, height, 0.052, 0.052, 0.061)
    box(O, "Cotton", milk, 0, 0, 2.414, 0.644, 0.644, 0.071, 0.019)
    turn(O, "Iron", black, 0, 0, 2.452, [(0.044, 0), (0.032, 0.037)])


for index, x in enumerate(site["parasols"]):
    for y in [site["parasolX"] - front, -2] if x else [site["parasolX"] - front]:
        instance("Bistro top", F(x, y), table)
        shade(O, x, y, 0.0675, 1.087, 0.886)
        for k in (-1, 1):
            u = x + k * 0.683
            instance("Folding chair", F(u, y, -k * pi / 2 + 0.087 * sin(u * 23)), chair)
            shade(O, u, y, 0.0674, 0.615, 0.555)
    y = site["parasolX"] - front
    instance("Square parasol", F(x, y), parasol)
    source(O, x, y, 2.081, (x, y, 0.091), 19, 1.29, (1, 0.82, 0.58))

section("09  Low planters and service counter")
y = site["counterX"] - front
for x, w in site["counters"]:
    box(O, "Oak", 0x936E50, x, y, 0.987, w, 0.342, 0.112, 0.01)
    for side in (-1, 1):
        u = x + (w * 0.5 - 0.112) * side
        for k in (-1, 1):
            rod(O, "Iron", beam, (u, y + 0.19 * k, 0.069), (u, y - 0.112 * k, 0.939), 0.019)
        rod(O, "Iron", beam, (u, y - 0.145, 0.297), (u, y + 0.145, 0.297), 0.018)
for x in site["crates"]:
    box(O, "Wall", 0x382C23, x, y, 0.327, 0.873, 0.583, 0.341)
    for j in range(4):
        box(
            O, "Oak", 0x927357 if j % 2 == 0 else 0x9A7E63, x, y, 0.191 + 0.11 * j, 0.925, 0.608, 0.104, 0.008
        )
    for k in (-1, 1):
        for side in (-1, 1):
            u = x + 0.382 * k
            v = y + side * 0.272
            rod(O, "Iron", ink, (u - 0.023, v, 0.115), (u + 0.023, v, 0.115), 0.05, 12)
            box(O, "Iron", steel, u, v, 0.164, 0.029, 0.029, 0.065)
            for j in range(4):
                rod(
                    O,
                    "Fine",
                    steel,
                    (u, v, 0.193 + j * 0.11),
                    (u, y + side * 0.314, 0.193 + j * 0.11),
                    0.008,
                    6,
                )
    # Larger sprays remain in the park's live seasonal foliage.
    for k in range(7):
        u = x + (k - 3) * 0.11
        rod(O, "Object", 0x72623B, (u, y, 0.568), (u + 0.032 * sin(k), y + 0.105 * sin(7 * k), 0.987), 0.009)
    shade(O, x, y, 0.0675, 1.16, 0.71)

section("10  Menu and the soft-serve beacon")
stand = polar(-0.044 + site["terraceYaw"], 18.17)
if counter_edition:
    box(stand, "Iron", 0x737677, 0, -0.077, 0.788, 0.697, 0.092, 0.965, 0.008)
    for side in (-1, 1):
        x = 0.333 * side
        box(stand, "Iron", 0xD9D9D4, x, -0.123, 0.788, 0.031, 0.042, 0.974, 0.002)
        box(stand, "Iron", 0xD9D9D4, 0, -0.124, 0.788 + side * 0.471, 0.64, 0.039, 0.032, 0.002)
        bar(stand, "Iron", steel, (x, -0.201, 0.202), (x, 0.184, 0.202), 0.018)
        for z in (0.32, 1.251):
            rod(stand, "Fine", steel, (x, -0.14, z), (x, -0.146, z), 0.006, 8)
else:
    box(stand, "Oak", honey, 0, -0.077, 0.788, 0.711, 0.092, 0.961, 0.013)
sign(stand, "board", 0, -0.13, 0.788, 0.621, 0.921, "Print")
for k in (-1, 1):
    for side in (-1, 1):
        bar(
            stand,
            "Iron",
            0xBABAB6 if counter_edition else beam,
            (side * 0.339, 0.21 * k, 0.063),
            (side * 0.339, -0.046, 1.275),
            0.039,
        )
    rod(stand, "Iron", brass, (k * 0.315, -0.05, 1.201), (k * 0.393, -0.05, 1.201), 0.022)
shade(stand, 0, 0, 0.068, 0.914, 0.587)
cone = polar(-0.27 + site["terraceYaw"], 18.1)
box(cone, "Iron", beam, 0, 0, 0.051, 0.334, 0.334, 0.102, 0.021)
turn(cone, "Iron", ink, 0, 0, 0.105, [(0.158, 0), (0.088, 0.033), (0.061, 0.207)])
turn(cone, "Object", 0xE1A34A, 0, 0, 0.296, [(0.056, 0), (0.152, 0.391), (0.173, 0.41), (0.168, 0.44)], 24)
for j in range(11):
    ring(cone, "Fine", 0xBD762E, 0, 0, 0.367 + 0.032 * j, 0.077 + 0.008 * j, 0.004)
for i in range(49):
    t = i / 48
    u = (1 - t) * 0.126
    ellipse(
        cone,
        "Glow",
        milk,
        u * cos(t * 25),
        u * sin(t * 25),
        0.786 + 0.36 * t,
        0.058 * (1 - 0.5 * t),
        0.058 * (1 - 0.5 * t),
        0.063,
        8,
    )
turn(cone, "Glow", milk, 0, 0, 0.717, [(0.15, 0), (0.116, 0.159), (0.017, 0.438)], 20)
publish(
    {
        **(cafe_room.cameras if counter_edition else {}),
        "letters": [mark(1.19, -2.58, 1.68), mark(0.18, 0, 2.75), 39],
        "front": [(-5.096, -13.71, 1.61), (0, 0.25, 2.238), 41],
        "room": [(3.891, 0.56, 1.82), (6.37, 1.172, 1.618), 71],
        "bar": [(-0.51, 0.676, 1.82), (0.226, 2.219, 1.724), 73],
        "rear": [(0.75, 16.02, 1.61), (0, 5.341, 2.051), 55],
        "corner": [(9.925, -6.854, 1.61), (1.432, 1.23, 2.299), 49],
    }
)
