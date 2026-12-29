"""Fit the customer and staff sides of GLOBAL RING CAFÉ from the same datums."""

from math import pi, sin, cos, sqrt, tau
from random import Random
from __main__ import (
    F,
    O,
    section,
    box,
    sign,
    shade,
    pane,
    path,
    ellipse,
    ring,
    turn,
    bar,
    rod,
    grid,
    add,
    artuv,
    part,
    kit,
    instance,
    set_finish,
    milk,
    ink,
    ash,
    beam,
    honey,
    frost,
    brass,
    steel,
)

set_finish("Spun_Iron", roughness=0.231, metallic=0.87)
set_finish("Bottle_Lacquer", roughness=0.173, metallic=0.021)
set_finish("Stone_Lacquer", roughness=0.39, metallic=0.117)

top = 1.154
back = 1.14
chrome = 0xA1A6AC
copper = 0x9A4B2D
navy = 0x193C6D
pitcher = 0x676B72
ebony = 0x222225
tea = 0x385742


def fit_out(brewer, grinder, cup):
    section("07a  Nibble dispensers")
    front_panels()
    bulk_station()
    checkout()
    tap_and_caddy()
    chilled()
    kitchen(brewer, grinder, cup)


def front_panels():
    # Alternating horizontal and vertical veneers below a dark, lit return.
    for j in range(8):
        x = -0.048 + (j - 3.5) * 0.866
        box(
            O,
            "Oak",
            [0xB36836, 0xA96034, 0xC37941, 0xAB6739][j % 4],
            x,
            1.498,
            0.646,
            0.861,
            0.042,
            0.831,
            0.004,
            grain={"along": "z" if j in [1, 3, 4, 6] else "x"},
        )
        if j in [1, 3, 4, 6]:
            for i in range(15):
                u = x + (i - 7) * 0.054
                box(O, "Oak", 0x98532B, u, 1.472, 0.646, 0.023, 0.022, 0.821, 0.002)
    box(O, "Iron", ebony, -0.048, 1.487, 0.22, 6.938, 0.052, 0.028, 0.002)


def curved_label(f, name, x, y, z, radius, width, height, angle=0, round_face=False):
    # Project the ink onto a cylinder. The edges must stay down when one
    # looks along the shelf, including the circular paper on the dispensers.
    span = width / radius

    def point(u, v):
        a = angle + (u - 0.5) * span
        return f(x + radius * sin(a), y - radius * cos(a), z + (v - 0.5) * height)

    if not round_face:
        grid("Tag", 0xFFFFFF, 10, 1, point, name, smooth=True)
        return
    verts, uvs, faces = [], [], []
    # A strip mesh prevents the centre of a wide badge being swallowed by glass.
    for j in range(17):
        a = pi * (j / 16 - 0.5)
        u = 0.5 + 0.5 * sin(a)
        for v in (0.5 - 0.5 * cos(a) * 0.998, 0.5 + 0.5 * cos(a) * 0.998):
            if j in [0, 16]:
                v = 0.499 if not len(verts) % 2 else 0.501
            verts.append(point(u, v))
            uvs.append(artuv(name, u, v))
        k = j * 2
        if j:
            faces.append((k - 2, k, k + 1, k - 1))
    add("Tag", 0xFFFFFF, verts, faces, 0, uvs, True)


def cup_stack(f, x, y, z, count, scale=1, color=0xBA824F):
    # Tapered nested rims with a recessed interior and unbleached paper edge.
    s = scale
    h = 0.097 + 0.009 * (count - 1)
    turn(
        f,
        "Object",
        color,
        x,
        y,
        z,
        [
            (r * s, v * s)
            for r, v in (
                (0.029, 0),
                (0.031, 0.005),
                (0.043, 0.092),
                (0.043, h),
                (0.04, h),
                (0.029, h - 0.085),
            )
        ],
        16,
        False,
    )
    turn(f, "Object", 0x835532, x, y, z, [(s * 0.03, s * (h - 0.09)), (s * 0.03, s * (h - 0.085))], 16)
    # The lower rims are nested. Keep the two visible bevels aligned to
    # the sixteen sides of the stack, with a complete roll at the top.
    for k in range(count - 1):
        turn(
            f,
            "Fine",
            0xDAAB79,
            x,
            y,
            z + (0.095 + k * 0.009) * s,
            [(0.0429 * s, -0.0025 * s), (0.0455 * s, 0), (0.0429 * s, 0.0025 * s)],
            16,
            False,
        )
    ring(f, "Fine", 0xDAAB79, x, y, z + (h - 0.002) * s, 0.043 * s, 0.0025 * s, 16)


def snack(f, kind, x, y, z, angle, s, c):
    # Banana discs, reddish fruit, curved cashews and russet almonds are
    # purposefully different both in silhouette and in the way they settle.
    if kind == 0:
        vs = []
        for j in range(5):
            a = (j - 2) * 0.78
            for k in range(4):
                t = k * pi / 2
                rr = 0.012 + 0.0065 * cos(t)
                u, v = rr * sin(a), rr * cos(a) - 0.007
                vs.append(
                    f(
                        x + s * (u * cos(angle) - v * sin(angle)),
                        y + s * (v * cos(angle) + u * sin(angle)),
                        z + 0.006 * s * sin(t),
                    )
                )
        fs = [
            (4 * i + j, 4 * i + (j + 1) % 4, 4 * i + 4 + (j + 1) % 4, 4 * i + 4 + j)
            for i in range(4)
            for j in range(4)
        ]
        add("Fine", c, vs, fs + [(0, 1, 2, 3), (19, 18, 17, 16)], smooth=True)
        return
    height, ru, rv = {1: (0.009, 0.011, 0.008), 2: (0.005, 0.017, 0.015), 3: (0.012, 0.008, 0.007)}[kind]
    vs = []
    # Almonds and berries settle on their sides. Do not point all kernels
    # upwards along the dispenser's axis, especially in a grazing view.
    roll = (0, 0.88, 0.31, 1.45)[kind] * sin(8.72 * angle + 71 * x + 36 * y)
    ca, sa = cos(roll), sin(roll)
    for zz, rr in ((-1, 0.43), (0, 1), (1, 0.79 if kind == 2 else 0.37)):
        for j in range(5):
            a = angle + tau * j / 5
            vs.append(
                f(
                    x + (ru * rr * cos(a) * ca + height * zz * sa) * s,
                    y + rv * s * rr * sin(a),
                    z + (height * zz * ca - ru * rr * cos(a) * sa) * s + 0.003 * sin(a - angle),
                )
            )
    fs = [
        (5 * i + j, 5 * i + (j + 1) % 5, 5 * i + 5 + (j + 1) % 5, 5 * i + 5 + j)
        for i in range(2)
        for j in range(5)
    ]
    add("Fine", c, vs, fs + [(4, 3, 2, 1, 0), (10, 11, 12, 13, 14)], smooth=kind != 2)


def fill(f, k, h):
    r = Random(910 + k)
    colors = [
        (0xEEC381, 0xDB9E57, 0xF3CF95),
        (0x833934, 0xA34E25, 0xF1B431, 0x522338, 0xB18A42, 0xC74135),
        (0xF4CB6D, 0xDBA54E, 0xEDDD94),
        (0x914524, 0x662F1B, 0xAD5F31),
    ][k]
    # No invisible handfuls in the core. A mottled substrate behind real
    # pieces on the exposed cylinder/top keeps a full bin inexpensive.
    z = 0.427
    # The core never defines the silhouette. Keep the full count of
    # individual kernels on the outside and reduce only hidden facets.
    n = 20
    rows = max(2, round(h / 0.018))
    v = [
        f(0.074 * sin(j * tau / n), -0.074 * cos(j * tau / n), z + h * i / rows)
        for i in range(rows + 1)
        for j in range(n)
    ]
    faces = [
        (i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)
        for i in range(rows)
        for j in range(n)
    ]
    faces.append(tuple(rows * n + j for j in range(n)))
    add("Object", [r.choice(colors) for _ in v], v, faces)

    # Share a thin course of pieces, never the full bin. Vary the offsets
    # and tilt the visible surface with loose pieces above the last course.
    def course():
        count = (17, 23, 17, 25)[k]
        for j in range(count):
            a = (j + r.uniform(-0.3, 0.3)) * tau / count
            radius = r.uniform(0.074, 0.081)
            snack(
                O,
                k,
                radius * sin(a),
                -radius * cos(a),
                r.uniform(-0.004, 0.004),
                a + r.uniform(-0.58, 0.58),
                r.uniform(0.77, 1.07),
                r.choice(colors),
            )

    for i in range(rows):
        size = r.uniform(0.98, 1.019)
        instance(
            "Loose layer " + str(k),
            f.at(a=r.uniform(0, tau), z=z + (i + 0.46) * h / rows),
            course,
            (size, size, r.uniform(0.92, 1.26)),
        )
    for i in range(33):
        a = i * 2.4
        radius = 0.078 * sqrt(i / 33)
        snack(
            f,
            k,
            radius * sin(a),
            -radius * cos(a),
            z + h + r.uniform(0, 0.012) + 0.017 * (1 - i / 33),
            a,
            r.uniform(0.71, 1.07),
            r.choice(colors),
        )


def bulk_station():
    # Customer-facing crank, height for a large cup, clear landing to its left.
    f = F(-2.61, 1.706, 0, top)
    for x in (-0.464, 0.464):
        box(f, "Iron", ebony, x, 0.134, 0.244, 0.023, 0.043, 0.488, 0.003)
        box(f, "Iron", ebony, x, 0.038, 0.022, 0.026, 0.342, 0.044, 0.003)
    box(f, "Oak", 0xC78E53, 0, 0.132, 0.114, 0.93, 0.076, 0.162, 0.006)
    box(f, "Spun_Iron", chrome, 0, 0, 0.416, 0.992, 0.272, 0.022, 0.004)
    box(f, "Spun_Iron", pitcher, 0, 0.115, 0.366, 0.963, 0.025, 0.088, 0.002)
    for i, x in enumerate((-0.366, -0.122, 0.122, 0.366)):
        p = f.at(x)
        turn(
            p,
            "Spun_Iron",
            chrome,
            0,
            0,
            0,
            [
                (0.041, 0.192),
                (0.047, 0.204),
                (0.047, 0.239),
                (0.059, 0.245),
                (0.064, 0.279),
                (0.103, 0.323),
                (0.113, 0.401),
                (0.112, 0.417),
            ],
            22,
            False,
        )
        turn(p, "Object", ebony, 0, 0, 0, [(0.032, 0.196), (0.032, 0.213)])
        for h, r in ((0.199, 0.044), (0.247, 0.057), (0.298, 0.083), (0.423, 0.109)):
            ring(p, "Spun_Iron", chrome, 0, 0, h, r, 0.003, 18)
        turn(p, "Case", frost, 0, 0, 0, [(0.101, 0.426), (0.102, 0.847)], 28, False)
        turn(p, "Iron", ebony, 0, 0, 0, [(0.106, 0.846), (0.104, 0.862), (0.093, 0.865)], 24)
        ring(p, "Fine", chrome, 0, 0, 0.85, 0.106, 0.0025, 24)
        fill(p, i, (0.098, 0.176, 0.238, 0.365)[i])
        curved_label(p, "nut" + str(i), 0, 0, 0.612, 0.104, 0.138, 0.147, round_face=True)
        rod(p, "Spun_Iron", pitcher, (0, -0.04, 0.265), (0, -0.112, 0.265), 0.014, 10)
        rod(p, "Spun_Iron", chrome, (0, -0.102, 0.265), (0, -0.134, 0.265), 0.019, 10, 0.012)
        for k in range(4):
            a = i * 0.418 + 0.47 + k * pi * 0.5
            rod(
                p,
                "Spun_Iron",
                chrome,
                (0, -0.116, 0.265),
                (0.051 * cos(a), -0.116, 0.265 + 0.051 * sin(a)),
                0.0058,
                7,
                0.009,
            )
        box(p, "Spun_Iron", pitcher, 0, -0.067, 0.006, 0.207, 0.214, 0.01, 0.003)
        for j in range(8):
            box(p, "Rib", 0x524639, 0, -0.111 + j * 0.018, 0.012, 0.15, 0.005, 0.002)
    box(f, "Iron", ebony, -0.682, 0.072, 0.396, 0.026, 0.032, 0.792, 0.003)
    box(f, "Iron", ebony, -0.682, 0.081, 0.004, 0.127, 0.116, 0.008, 0.002)
    box(f, "Iron", ebony, -0.682, 0.048, 0.624, 0.338, 0.032, 0.462, 0.006)
    sign(f, "how", -0.682, 0.031, 0.624, 0.318, 0.443)
    box(f, "Oak", 0xC78E53, -0.68, -0.076, 0.014, 0.314, 0.171, 0.028, 0.005)
    for j in range(2):
        cup_stack(f, -0.748 + 0.143 * j, -0.078, 0.029, 14 - 3 * j, 1.13 - 0.19 * j)
    for i in range(3):
        shade(f, -0.737 + i * 0.46, 0.01, 0.001, 0.56, 0.48)


def money_tray(f, width=0.279, depth=0.189, dark=0x66402D):
    box(f, "Lacquer", dark, 0, 0, 0.01, width, depth, 0.018, 0.008)
    for j in (-1, 1):
        box(f, "Oak", 0xBA8754, 0, j * (depth / 2 - 0.006), 0.018, width - 0.006, 0.012, 0.021, 0.004)
        box(f, "Oak", 0xAC7447, j * (width / 2 - 0.006), 0, 0.018, 0.012, depth - 0.014, 0.021, 0.004)
    shade(f, 0, 0, 0.001, width * 1.15, depth * 1.28)


def checkout():
    section("07b  Weighing, till and payment")
    f = F(-1.843, 1.688, 0, top)
    # Scale towards the nut station. The staff screen faces the till lane.
    box(f, "Object", 0xCEC9BB, 0, 0, 0.038, 0.258, 0.298, 0.076, 0.011)
    box(f, "Spun_Iron", chrome, 0, 0, 0.081, 0.269, 0.237, 0.018, 0.005)
    sign(f, "tare", 0, -0.15, 0.039, 0.123, 0.047, "Lit")
    for j in range(3):
        box(
            f,
            "Fine",
            [0xA44935, 0x888679, 0x3B5A5B][j],
            0.079 + 0.015 * j,
            -0.151,
            0.039,
            0.013,
            0.005,
            0.022,
        )
    shade(f, 0, 0, 0.001, 0.337, 0.352)
    f = F(-1.195, 2.011, 0.035, top)
    box(f, "Lacquer", ebony, 0, 0, 0.05, 0.406, 0.404, 0.095, 0.011)
    box(f, "Rib", 0x535051, 0.014, 0.203, 0.057, 0.127, 0.012, 0.011)
    box(f, "Iron", ink, 0, 0, 0.193, 0.083, 0.087, 0.225, 0.009)
    box(f, "Object", ebony, 0, 0.032, 0.307, 0.369, 0.047, 0.247, 0.011, 0.33)
    sign(f.at(a=pi), "till", 0, -0.057, 0.315, 0.345, 0.22, "Lit", -0.33)
    # Separate, smaller welcome screen on a post; no permanent customer bill.
    box(f, "Iron", ebony, 0, -0.12, 0.163, 0.043, 0.047, 0.153, 0.003)
    box(f, "Object", ink, 0, -0.145, 0.231, 0.243, 0.039, 0.166, 0.009, -0.16)
    sign(f, "pos", 0, -0.165, 0.234, 0.223, 0.147, "Lit", -0.16)
    for x in (-0.155, 0.155):
        for j in range(4):
            box(f, "Rib", 0x4D4B48, x, -0.003, 0.224 + j * 0.012, 0.036, 0.004, 0.004)
    # Thermal printer and tear-off lip on the staff side.
    p = f.at(-0.326, 0)
    box(p, "Object", 0x3B3936, 0, 0, 0.096, 0.173, 0.227, 0.191, 0.016)
    box(p, "Iron", ebony, 0, 0.061, 0.193, 0.132, 0.017, 0.006)
    box(p, "Fine", milk, 0, 0.063, 0.216, 0.079, 0.002, 0.043, 0, -0.176)
    # Payment terminal aimed towards customers. The cable stays behind.
    p = F(-1.439, 1.616, -0.17, top)
    box(p, "Object", ink, 0, 0, 0.043, 0.114, 0.152, 0.085, 0.009)
    box(p, "Object", 0x363B38, 0, 0, 0.087, 0.141, 0.036, 0.203, 0.009, -1.08)
    sign(p, "pay", 0, -0.012, 0.106, 0.116, 0.162, "Lit", -1.08)
    path(
        p,
        "Rib",
        ink,
        [(0, 0.072, 0.076), (0.016, 0.185, 0.025), (0.102, 0.23, 0.019), (0.163, 0.335, 0.043)],
        0.005,
    )
    p = F(-1.109, 1.613, -0.044, top)
    money_tray(p)
    p = F(-0.82, 1.641, 0.072, top)
    box(p, "Case", frost, 0, 0, 0.006, 0.15, 0.093, 0.012)
    box(p, "Object", milk, 0, 0, 0.111, 0.147, 0.013, 0.201, 0.002, -0.125)
    sign(p, "qr", 0, -0.008, 0.112, 0.143, 0.197, "Print", -0.125)
    box(p, "Case", frost, 0, -0.01, 0.112, 0.148, 0.001, 0.205, 0, -0.125)
    box(p, "Fine", brass, 0, -0.024, 0.015, 0.148, 0.024, 0.014, 0.002)
    shade(f, 0, 0, 0.001, 0.712, 0.538)


def tap_and_caddy():
    section("07c  Twin tap and condiment box")
    # Weight-bearing socket at the back of the drip tray. Two spouts over
    # the grid, handles reachable from the working side of the counter.
    f = F(-0.292, 1.976, 0.03, top)
    box(f, "Spun_Iron", chrome, 0, 0.001, 0.009, 0.393, 0.421, 0.018, 0.006)
    box(f, "Iron", 0x504744, 0, 0.062, 0.019, 0.362, 0.255, 0.008, 0.003)
    for j in range(14):
        box(f, "Rib", chrome, 0, -0.05 + 0.017 * j, 0.026, 0.349, 0.006, 0.006)
    turn(
        f,
        "Spun_Iron",
        copper,
        0,
        -0.128,
        0.018,
        [
            (0.085, 0),
            (0.087, 0.014),
            (0.064, 0.025),
            (0.039, 0.066),
            (0.033, 0.089),
            (0.033, 0.282),
            (0.041, 0.292),
            (0.041, 0.328),
            (0.053, 0.355),
            (0.039, 0.385),
            (0.033, 0.404),
        ],
        22,
    )
    for z, rad in ((0.057, 0.061), (0.105, 0.039), (0.293, 0.038), (0.416, 0.035)):
        ring(f, "Fine", brass, 0, -0.128, z, rad, 0.004, 20)
    rod(f, "Spun_Iron", copper, (-0.165, -0.128, 0.382), (0.165, -0.128, 0.382), 0.031, 18)
    for s in (-1, 1):
        x = 0.128 * s
        for k in (0.159, 0.088):
            rod(f, "Fine", brass, (k * s, -0.128, 0.382), ((k + 0.009) * s, -0.128, 0.382), 0.036, 14)
        rod(f, "Spun_Iron", brass, (x, -0.129, 0.382), (x, -0.005, 0.382), 0.0137, 10)
        rod(f, "Spun_Iron", chrome, (x, -0.014, 0.38), (x, 0.021, 0.322), 0.01, 10)
        rod(f, "Fine", ebony, (x, 0.021, 0.322), (x, 0.024, 0.319), 0.007)
        rod(f, "Spun_Iron", brass, (x, -0.02, 0.381), (x, 0.018, 0.498), 0.007)
        rod(f, "Lacquer", milk if s > 0 else ebony, (x, 0.012, 0.481), (x, 0.042, 0.567), 0.011, 12, 0.019)
        ellipse(f, "Spun_Iron", brass, s * 0.172, -0.128, 0.382, 0.016, 0.016, 0.016)
    rod(f, "Spun_Iron", brass, (0, -0.131, 0.379), (0, -0.179, 0.379), 0.054, 20)
    rod(f, "Object", navy, (0, -0.178, 0.379), (0, -0.182, 0.379), 0.046, 20)
    # Turned medallion, recessed enamel and three interlocking raised rings.
    for j in range(3):
        pts = [
            (0.029 * cos(k * tau / 18), -0.184, 0.371 + j * 0.008 + 0.014 * sin(k * tau / 18))
            for k in range(19)
        ]
        path(f, "Fine", brass, pts, 0.0018, 5)
    for j in range(4):
        x, z = 0.039 * cos(j * pi / 2), 0.379 + 0.039 * sin(j * pi / 2)
        rod(f, "Spun_Iron", brass, (x, -0.182, z), (x, -0.184, z), 0.0026, 6)
    shade(f, 0, 0, 0.001, 0.561, 0.481)
    shade(f, 0, -0.128, 0.0185, 0.221, 0.196)

    # The plinth and individual bent sticks sit inside an open, divided
    # caddy. Nothing on the clear stretch of black stone at x=.51…1.41.
    f = F(0.232, 1.699, -0.025, top)
    box(f, "Oak", ash, 0, 0, 0.01, 0.44, 0.25, 0.02, 0.004)
    for j in (-1, 1):
        box(f, "Oak", ash, 0.212 * j, 0, 0.086, 0.016, 0.249, 0.144, 0.003)
        box(f, "Oak", 0xE0B175, 0, 0.118 * j, 0.074, 0.409, 0.014, 0.119, 0.002)
    for x in (-0.056, 0.066):
        box(f, "Oak", honey, x, 0, 0.08, 0.012, 0.219, 0.12)
    box(f, "Oak", honey, 0.029, 0, 0.08, 0.352, 0.012, 0.12)
    r = Random(231)
    for i in range(31):
        x = -0.187 + i % 6 * 0.022
        y = -0.084 + i // 6 * 0.033
        bar(
            f,
            "Fine",
            r.choice((0xF8F4E7, 0xF0DBB5, 0xDFDBCC)),
            (x, y, 0.022),
            (x + (x + 0.132) * 0.413, y + 0.158 * y, 0.263 + r.uniform(-0.013, 0.011)),
            0.011,
            0.01,
        )
    for i in range(4):
        for j in range(11):
            p = f.at(
                (i // 2) * 0.131 + 0.012 * r.random(), 0.061 * (2 * (i % 2) - 1), r.uniform(-0.064, 0.064)
            )
            h = 0.167 + r.uniform(-0.006, 0.012)
            x = (j - 5) * 0.0087
            bar(
                p,
                "Fine",
                ((0xF1EADE, 0xD4AD7D), (0xE8DEC5, 0xEBE8D2))[i // 2][i % 2],
                (x, 0, 0.0205),
                (x * 1.196, 0, h),
                0.006,
                0.074,
            )
    shade(f, 0, 0, 0.001, 0.51, 0.342)


glass_colors = (0x5C301B, 0x955121, 0x27513A, 0x497745, 0x235780, 0x4F2816, 0xA76D28, 0x7E872E)


def bottle(g, k, rear=False):
    # Thick base, a rounded shoulder, neck, collar and crown with the
    # label wrapped tightly enough to see the glass at either side.
    color = glass_colors[k]
    body, shoulder, neck = [
        (0.101, 0.142, 0.194),
        (0.104, 0.159, 0.207),
        (0.114, 0.164, 0.216),
        (0.082, 0.138, 0.187),
        (0.144, 0.185, 0.252),
        (0.106, 0.145, 0.187),
        (0.152, 0.189, 0.245),
        (0.135, 0.163, 0.24),
    ][k]
    turn(
        g,
        "Bottle_Lacquer",
        color,
        0,
        0,
        0,
        [
            (0.028, 0),
            (0.031, 0.004),
            (0.032, 0.009),
            (0.032, body),
            (0.030, body + 0.012),
            (0.016, shoulder - 0.009),
            (0.0135, shoulder),
            (0.0115, neck - 0.012),
            (0.014, neck - 0.009),
            (0.014, neck),
        ],
        12,
        False,  # Heel on the cabinet tray, mouth completely inside the cap.
    )
    if not rear:
        curved_label(g, "drink" + str(k), 0, 0, 0.055, 0.03285, 0.098, 0.069 if k != 3 else 0.057)
    turn(
        g,
        "Spun_Iron",
        brass if k in (1, 2, 6) else 0xEBDDC0,
        0,
        0,
        neck - 0.003,
        [(0.015, 0), (0.0155, 0.004), (0.014, 0.009)],
        12,
    )
    if k in (0, 2, 4, 5):
        turn(
            g,
            "Object",
            [0xABD0E1, milk, 0xF8F2DE, milk, 0xCEE9F9, milk][k],
            0,
            0,
            neck - 0.042,
            [(0.0145, 0), (0.012, 0.024)],
            12,
            False,
        )
    shade(g, 0, 0, 0.0008, 0.089, 0.09)


def cold_case(f):
    box(f, "Iron", ebony, 0, 0, 0.025, 1.189, 0.515, 0.05, 0.006)
    box(f, "Spun_Iron", pitcher, 0, 0, 0.053, 1.149, 0.481, 0.011, 0.002)
    for y in (-0.242, 0.247):
        # Two staff-side tracks lie flush with the cold plate. The tallest
        # bottle is 258 mm, with 267 mm clear even over the rear sill.
        for z in (0.058, 0.34):
            if y > 0:
                box(
                    f,
                    "Iron",
                    ink,
                    0,
                    0.231,
                    0.052 if z < 0.1 else z,
                    1.186,
                    0.057,
                    0.016 if z < 0.1 else 0.026,
                    0.001,
                )
            else:
                box(f, "Iron", ink, 0, y, z, 1.186, 0.024, 0.026, 0.001)
        for x in (-0.58, 0.58):
            box(f, "Iron", ink, x, y, 0.198, 0.023, 0.023, 0.301, 0.002)
    pane(f, "Case", frost, 0, -0.249, 0.196, 1.143, 0.271)
    # Rear sliding panels overlap only in projection. Staff can reach
    # either half without opening the customer-facing glass.
    for s in (-1, 1):
        pane(f.at(0.585 * s, 0, s * pi / 2), "Case", frost, 0, 0, 0.196, 0.472, 0.278)
        y = 0.22 + 0.007 * s
        pane(f, "Case", frost, s * 0.277, y, 0.196, 0.583, 0.274)
        box(f, "Spun_Iron", pitcher, s * 0.56, y, 0.199, 0.016, 0.022, 0.271)
        box(f, "Spun_Iron", chrome, s * 0.56, y + 0.022, 0.2, 0.014, 0.032, 0.086)
    box(f, "Iron", ebony, 0, 0, 0.358, 1.191, 0.525, 0.031, 0.004)
    box(f, "Glow", 0xFFFFE1, 0, -0.192, 0.338, 1.135, 0.034, 0.01)
    box(f, "Iron", 0xBDAB8F, 0, -0.257, 0.023, 1.147, 0.005, 0.011)
    # Rear air intake sits under the removable grate. No upright baffle
    # across the two stocking openings. Keep the handles on the outer edges.
    for j in range(6):
        box(f, "Rib", ebony, 0, 0.101 + j * 0.016, 0.0589, 1.12, 0.006, 0.001)
    # Distinct batches are stocked from behind, not an even wallpaper.
    for row in range(3):
        for j in range(14):
            if (j, row) in [(2, 2), (3, 1), (3, 2), (7, 2), (9, 2), (10, 2), (13, 2), (8, 2), (9, 1)]:
                continue
            k = [0, 0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4][j]
            g = f.at(
                (j - 6.5) * 0.078,
                -0.167 + row * 0.085 + 0.004 * cos(j * 11),
                0.102 * sin(7 * j + row),
                0.0585,
            )
            if row:
                # Fewer labels on second and last rows, but keep full
                # necks, shoulders and caps visible from the pickup side.
                if row == 2 and k == 4:
                    k = 2
            bottle(g, k, row == 2)


def folded_carton(g):
    # Folded kraft takeaway carrier, open rim and real twisted handles.
    bottom, top = 0.071, 0.089
    for j in range(4):
        side = (-1, 1, 1, -1)
        depth = (-1, -1, 1, 1)
        n = (j + 1) % 4
        pts = [
            g(side[l] * w, depth[l] * w * 0.57, z)
            for l, w, z in [(j, bottom, 0), (n, bottom, 0), (n, top, 0.229), (j, top, 0.229)]
        ]
        add("Object", 0xB38452 if j % 2 else 0xD3A36A, pts, [(0, 1, 2, 3)])
    for s in (-1, 1):
        pts = [
            (0.041 * cos(j * pi / 8), s * (0.05 + 0.012 * sin(j * pi / 8)), 0.196 + 0.113 * sin(j * pi / 8))
            for j in range(9)
        ]
        path(g, "Rib", 0x82542C, pts, 0.0032, 5)
    sign(g, "pos", 0, -0.0465, 0.117, 0.102, 0.065, "Tag", 0.078)


def nesting_step(profile):
    """Vertical distance to first contact for equal, concentric dishes.

    At a given radius the upper dish must clear the inside of the lower
    one. With straight segments the limiting gap is at a profile vertex.
    The radial facets on both dishes have identical angular alignment.
    """
    rim = profile.index(max(profile))
    outside, inside = profile[: rim + 1], profile[rim:][::-1]

    def contacts(points, segments):
        for r, height in points:
            for (a, lo), (b, hi) in zip(segments, segments[1:]):
                if a <= r <= b and b > a:
                    yield height - (lo + (hi - lo) * (r - a) / (b - a))

    gap = max(max(contacts(inside, outside)), -min(contacts(outside, inside)))
    assert 0 < gap < profile[rim][1]
    return gap


def chilled():
    section("07d  Cold cabinet, open plate rack and pickup ledge")
    f = F(2.046, 1.839, 0, top)
    cold_case(f)
    # Open shelf with two unequal stacks of cobalt plates on the left.
    for x in (-0.577, 0.577):
        for y in (-0.203, 0.213):
            box(f, "Iron", ink, x, y, 0.512, 0.019, 0.02, 0.283, 0.002)
    box(f, "Iron", ink, 0, 0, 0.665, 1.192, 0.476, 0.028, 0.004)
    box(f, "Glow", milk, 0, -0.159, 0.648, 1.116, 0.021, 0.008)
    plate = [(0.075, 0), (0.116, 0.014), (0.123, 0.026), (0.123, 0.031), (0.114, 0.031), (0.079, 0.012)]
    pitch = nesting_step(plate)
    for x, n in [(-0.4, 9), (-0.111, 7)]:
        assert 0.3735 + (n - 1) * pitch + 0.031 < 0.644  # underside of the LED strip
        for i in range(n):
            z = 0.3735 + i * pitch
            # Only the last plate exposes its full inner bowl.
            profile = plate if i == n - 1 else plate[:-1]
            turn(
                f,
                "Object",
                0x204792,
                x,
                -0.019,
                z,
                profile,
                16,
                i == n - 1,
            )
            turn(f, "Fine", 0x5379AD, x, -0.019, z, [(0.1234, 0.028), (0.1234, 0.031)], 16, False)
        shade(f, x, -0.019, 0.374, 0.314, 0.294)
    # Open ash caddy with a recess for the folded napkins and a slotted spoon rail.
    box(f, "Oak", ash, 0.295, 0.004, 0.392, 0.453, 0.281, 0.037, 0.005)
    for j in (-1, 1):
        box(f, "Oak", 0xE2BB88, 0.295, 0.004 + j * 0.133, 0.44, 0.443, 0.016, 0.107, 0.003)
        box(f, "Oak", 0xE2BB88, 0.295 + j * 0.218, 0.004, 0.44, 0.016, 0.261, 0.107, 0.003)
    for j in range(14):
        x = 0.106 + j * 0.011
        bar(
            f,
            "Object",
            milk if j % 2 else 0xDDCDB5,
            (x, 0, 0.41),
            (x + (x - 0.17) * 0.266, 0, 0.551 + 0.008 * sin(2 * j)),
            0.008,
            0.164,
        )
    box(f, "Oak", 0xB67D4D, 0.275, 0.004, 0.45, 0.011, 0.251, 0.08)
    for y in (-0.026, 0.034):
        box(f, "Oak", 0xB67D4D, 0.391, y, 0.453, 0.221, 0.012, 0.091)
    for j in range(5):
        box(f, "Oak", ash, 0.288 + 0.052 * j, 0.004, 0.45, 0.007, 0.05, 0.08)
    # Each spoon bears against a divider, with its handle inside the slot.
    # Rims stay apart at oblique angles as well as in the straight view.
    for j, (dx, dy, h) in enumerate(
        [(-0.016, -0.034, 0.577), (0.011, 0.032, 0.586), (0.021, -0.033, 0.579), (0.006, -0.037, 0.591)]
    ):
        x = 0.314 + 0.052 * j
        rod(f, "Spun_Iron", chrome, (x, 0.004, 0.411), (x + dx * 0.90, 0.004 + dy * 0.90, h - 0.011), 0.005)
        ellipse(f, "Spun_Iron", chrome, x + dx, 0.004 + dy, h, 0.014, 0.006, 0.025, 9)
    for j in range(3):
        p = f.at(-0.465 + 0.122 * j, -0.04, -0.11 + 0.193 * j, 0.679)
        bottle(p, j + 6 if j < 2 else 5)
        neck = [0.245, 0.24, 0.187][j]
        rod(p, "Fine", chrome, (0, 0, neck), (0, 0, neck + 0.036), 0.006, 7)
        path(
            p,
            "Fine",
            milk,
            [(-0.012, 0, neck + 0.034), (0.031, 0, neck + 0.034), (0.043, 0, neck + 0.027)],
            0.006,
            7,
        )
    bowl = [(0.068, 0), (0.102, 0.029), (0.104, 0.043), (0.096, 0.043), (0.089, 0.026), (0.064, 0.009)]
    pitch = nesting_step(bowl)
    for i in range(7):
        turn(f, "Object", 0xFFFCE6, -0.017, -0.016, 0.679 + i * pitch, bowl)
    folded_carton(f.at(0.221, -0.071, -0.163, 0.679))
    p = f.at(0.417, 0.026, 0.073, 0.679)
    box(p, "Fine", pitcher, 0, 0, 0.009, 0.264, 0.165, 0.018)
    for side in (-1, 1):
        path(
            p,
            "Fine",
            chrome,
            [
                (-0.128, side * 0.076, 0.014),
                (-0.128, side * 0.076, 0.137),
                (0.127, side * 0.076, 0.137),
                (0.127, side * 0.076, 0.014),
            ],
            0.004,
        )
        for h in (0.059, 0.10):
            rod(p, "Fine", pitcher, (-0.128, side * 0.076, h), (0.127, side * 0.076, h), 0.003)

    # Angled fan of greaseproof sheets in an actual wire basket.
    for j in range(6):
        # The base stays tightly folded in the wire basket. Crimped tops
        # splay above it, without passing through the rails or the sign.
        p = f.at(0.398 + j * 0.009, -0.021 + j * 0.019, 0.061, 0.697)
        w = (0.082, 0.087, 0.093, 0.082, 0.097, 0.084)[j]
        h = (0.198, 0.247, 0.228, 0.283, 0.254, 0.320)[j]
        shift = (0.038, -0.021, 0.036, -0.032, 0.031, 0.002)[j]
        fold = (j - 2.5) * 0.012
        add(
            "Object",
            0xFFF8EE if j % 2 else 0xE3E2E8,
            [
                p(-w, 0, 0),
                p(w, 0, 0),
                p(w, 0, 0.142),
                p(-w, 0, 0.142),
                p(shift + w, fold, h - 0.031),
                p(shift + 0.034, fold + 0.009, h + 0.01),
                p(shift - 0.045, fold - 0.007, h - 0.01),
                p(shift - w, fold, h - 0.045),
                p(shift, fold - 0.011, h - 0.064),
            ],
            [(0, 1, 2, 3), (3, 2, 8), (8, 2, 4), (8, 4, 5), (8, 5, 6), (8, 6, 7), (8, 7, 3)],
        )
    for x in (-1.32, 1.32):
        # Bolt into the long rail below the menu. No parallel floating rail.
        box(f, "Iron", ink, x, -0.177, 0.532, 0.027, 0.024, 1.058, 0.002)
        box(f, "Spun_Iron", pitcher, x, -0.177, 0.004, 0.068, 0.056, 0.008, 0.002)
        for d in (-1, 1):
            rod(f, "Fine", chrome, (x + d * 0.024, -0.177, 0.007), (x + d * 0.024, -0.177, 0.01), 0.004, 6)
    x = 1.008
    box(f, "Iron", ebony, x, -0.177, 0.967, 0.609, 0.027, 0.167, 0.002)
    sign(f, "pickup", x, -0.192, 0.967, 0.583, 0.153)
    # Keep a tray's worth of clear worktop under the suspended sign.
    money_tray(f.at(1.007, 0.041, -0.033), 0.441, 0.291, 0x6A3F28)
    shade(f, 0, 0, 0.001, 1.422, 0.713)


def kitchen(brewer, grinder, cup):
    section("07e  Back counter · extraction and wash")
    brewer(F(-0.426, 4.26, 0, back))
    grinder(F(-1.013, 4.231, 0, back))
    # Back worktop ends at y=3.93. Keep a straight lane through to the
    # staff door at the left rather than adding a freestanding display.
    for x in (-0.72, -0.131):
        for y in (4.046, 4.45):
            rod(O, "Iron", ink, (x, y, back), (x, y, back + 0.015), 0.026)
    # Black glazed splashback, with slightly uneven individual tiles.
    box(O, "Iron", 0x100F11, 0, 4.747, 1.928, 7.18, 0.048, 1.575)
    for j in range(10):
        for i in range(23):
            x = (i - 11) * 0.312
            # A small recessed grout joint; don't export the hidden tile backs.
            z = 1.221 + 0.157 * j
            c = [0x302B29, 0x292623, 0x231F1E, 0x282223][(i * 7 + j * j) % 4]
            pane(O, "Lacquer", c, x, 4.722, z, 0.309, 0.153)
            pane(O, "Lacquer", 0x433F3C, x, 4.721, z + 0.075, 0.305, 0.002)
    for j in (0, 1):
        z = 1.939 + 0.468 * j
        box(O, "Oak", 0x805038, 0, 4.487, z, 7.247, 0.475, 0.041, 0.004)
        box(O, "Glow", 0xFFCE92, 0, 4.261, z - 0.029, 7.15, 0.012, 0.016)
        for x in (-3.46, -1.94, -0.819, 0.867, 2.348, 3.46):
            box(O, "Iron", ebony, x, 4.671, z - 0.117, 0.031, 0.049, 0.205)
            bar(O, "Iron", ebony, (x, 4.66, z - 0.22), (x, 4.378, z - 0.019), 0.018)
        # Barista-facing handles and lids. Leave space above the oven.
        for i in range(18):
            u = (i - 8.5) * 0.39
            g = F(u, 4.417 + 0.022 * sin(3.2 * i + j), 0.095 * cos(13.6 * i - 2 * j), z + 0.021)
            if (i + j * 5) % 7 == 0 or (j == 0 and i in (7, 12, 15)):
                continue
            if (i + 3 * j) % 7 in (1, 4):
                for k in (-1, 1):
                    part(g, "Pouch", "Object", tea if k > 0 else 0xA27756, 0.074 * k, -0.017, 0)
                    sign(
                        g,
                        "bean" + str((j + i + (k + 1) // 2) % 3),
                        0.074 * k,
                        -0.06,
                        0.139,
                        0.1,
                        0.054,
                        "Tag",
                    )
            elif (i + j * 3) % 7 in (2, 6):
                # Concentrate the clean cups over the grinder, leave
                # two empty bays above the wet end of the worktop.
                count = {2: 2, 3: 1, 6: 3, 9: 3, 10: 2, 13: 2}.get(i, 0)
                for k in range(count):
                    instance(
                        "Espresso cup",
                        g.at(
                            (k - (count - 1) / 2) * 0.116, 0.028 * cos(5 * k + i), pi / 2 + 0.31 * sin(k + i)
                        ),
                        cup,
                        0.938,
                    )
            elif (i + j * 3) % 7 in (0, 3):
                for k in range(2):
                    p = g.at((k - 0.5) * 0.161)
                    turn(
                        p,
                        "Lacquer",
                        [0xA45730, 0x89745A, 0x426365][(k + i) % 3],
                        0,
                        0,
                        0,
                        [(0.068, 0), (0.072, 0.011), (0.072, 0.209), (0.065, 0.226)],
                    )
                    turn(p, "Spun_Iron", chrome, 0, 0, 0.227, [(0.074, 0), (0.073, 0.014)])
                    curved_label(p, "bean" + str((k + i + j) % 3), 0, 0, 0.117, 0.073, 0.111, 0.059)
            elif i % 2:
                part(g, "Kettle", "Spun_Iron", chrome, 0, 0, 0, 1.15)
            else:
                for k in range(3):
                    cup_stack(g, (k - 1) * 0.117, 0.013, 0, 10 + k, 1.016)
    # Inverted stemware under the shelf above the spare dishes and
    # tamping area. Each pair of rails supports the foot of a glass.
    for x in (-3.191, -3.064, -2.937, -2.810, -2.683, -2.556):
        for side in (-1, 1):
            u = x + side * 0.021
            box(O, "Spun_Iron", chrome, u, 4.44, 1.891, 0.012, 0.264, 0.009)
            box(O, "Iron", pitcher, u, 4.568, 1.905, 0.012, 0.012, 0.028)
        if x == -2.810:
            continue
        y = 4.384 + 0.02 * sin(x * 19)
        turn(
            O,
            "Case",
            frost,
            x,
            y,
            1.8955,
            [
                (0.033, -0.176),
                (0.042, -0.139),
                (0.044, -0.113),
                (0.038, -0.091),
                (0.016, -0.073),
                (0.004, -0.069),
                (0.004, -0.006),
                (0.033, 0),
                (0.033, 0.004),
            ],
            12,
            False,
        )
        turn(O, "Fine", 0xA8BEC1, x, y, 1.7195, [(0.033, 0), (0.034, 0.003)], 12, False)
    # Automatic coffee machine with two hoppers on top, touchscreen,
    # suspended nozzle, recessed porcelain cup and slotted drip surface.
    f = F(-1.545, 4.283, 0, back)
    box(f, "Iron", ebony, 0, 0.084, 0.268, 0.476, 0.355, 0.532, 0.021)
    box(f, "Lacquer", 0x202521, 0, 0.016, 0.41, 0.484, 0.487, 0.252, 0.018)
    box(f, "Spun_Iron", chrome, 0, -0.148, 0.038, 0.473, 0.308, 0.073, 0.011)
    for j in range(13):
        box(f, "Fine", 0x282923, (j - 6) * 0.031, -0.2, 0.076, 0.011, 0.16, 0.006)
    for k in (-1, 1):
        x = 0.107 * k
        turn(f, "Case", frost, x, 0.04, 0.532, [(0.076, 0), (0.099, 0.06), (0.099, 0.168)], 14, False)
        turn(f, "Object", 0x54352B, x, 0.04, 0.532, [(0.075, 0), (0.096, 0.061), (0.096, 0.102 + 0.022 * k)])
        turn(f, "Iron", ink, x, 0.04, 0.694, [(0.103, 0), (0.102, 0.011)])
        rod(f, "Spun_Iron", chrome, (0.021 * k, -0.193, 0.28), (0.021 * k, -0.193, 0.209), 0.0085)
    box(f, "Iron", ebony, 0, -0.182, 0.271, 0.127, 0.1, 0.043, 0.008)
    box(f, "Iron", 0x586259, 0, -0.229, 0.426, 0.19, 0.009, 0.201, 0.004)
    sign(f, "machine", 0, -0.234, 0.426, 0.163, 0.193, "Lit")
    instance("Espresso cup", f.at(0, -0.197, -0.091, 0.079), cup, 1.212)
    for k in range(4):
        cup_stack(O, -2.274 + k * 0.13, 4.086, back, 8 + (3 * k) % 7, 0.99)
    part(O, "Kettle", "Spun_Iron", chrome, 0.201, 4.216, back, 1.29)
    for j in range(2):
        p = F(0.506 + j * 0.202, 4.247, 0.2 + j, back)
        turn(
            p,
            "Spun_Iron",
            chrome,
            0,
            0,
            0,
            [(0.052, 0), (0.067, 0.013), (0.069, 0.07), (0.054, 0.136), (0.05, 0.136), (0.061, 0.043)],
            14,
        )
        path(
            p,
            "Spun_Iron",
            chrome,
            [(0.053, 0, 0.117), (0.102, 0, 0.113), (0.104, 0, 0.057), (0.064, 0, 0.039)],
            0.007,
        )
    oven(F(1.37, 4.294, 0, back))
    washer(F(sink_x, sink_y, 0, back))
    # The back plates are from our 16-sided kitchen set. Read one meridian
    # from the editable mesh, so a revised common profile also seats correctly.
    side = [(abs(y), z) for x, y, z in kit("Sideplate")[0] if abs(x) < 1e-6 and y < 0]
    pitch = nesting_step(side) * 0.921
    for j in range(3):
        x = -3.309 + j * 0.322
        for k in range(6 - j):
            part(O, "Sideplate", "Object", milk if j == 1 else navy, x, 4.399, back + k * pitch, 0.921)
        for k in (-1, 1):
            instance("Espresso cup", F(x + 0.064 * k, 4.119, pi * 0.5 + 0.205 * k, back), cup)
    for x in (-3.1, -2.3, -1.4, -0.423, 0.461, 1.318):
        shade(O, x, 4.245, back + 0.001, 0.816, 0.561)


def oven(f):
    for x in (-0.298, 0.298):
        for y in (-0.223, 0.223):
            box(f, "Iron", ink, x, y, 0.03, 0.071, 0.069, 0.06, 0.005)
    box(f, "Spun_Iron", chrome, 0, 0, 0.268, 0.769, 0.596, 0.445, 0.018)
    box(f, "Iron", ink, -0.058, -0.31, 0.262, 0.596, 0.043, 0.354, 0.011)
    box(f, "Lacquer", 0x242427, -0.058, -0.333, 0.242, 0.524, 0.013, 0.242, 0.005)
    for j in range(9):
        box(f, "Rib", 0x393838, -0.058, -0.342, 0.161 + 0.02 * j, 0.491, 0.002, 0.0039)
    for x in (-0.32, 0.201):
        rod(f, "Spun_Iron", chrome, (x, -0.328, 0.413), (x, -0.382, 0.413), 0.016)
    rod(f, "Spun_Iron", chrome, (-0.335, -0.382, 0.413), (0.215, -0.382, 0.413), 0.017, 12)
    sign(f, "oven", 0.306, -0.3, 0.404, 0.117, 0.039, "Lit")
    for z in (0.229, 0.306):
        rod(f, "Iron", ink, (0.303, -0.293, z), (0.303, -0.332, z), 0.033, 14)
        rod(f, "Fine", chrome, (0.303, -0.332, z), (0.303, -0.336, z), 0.024, 14)
    for j in range(4):
        box(f, "Rib", 0x534E4B, 0.299, -0.302, 0.106 + j * 0.018, 0.094, 0.012, 0.008)
    for i in range(2):
        box(f, "Spun_Iron", pitcher, -0.017, 0, 0.5035 + i * 0.026, 0.54, 0.381, 0.026, 0.006)


# Stainless drainer and inset bowl share one datum with the counter cutout.
sink_x, sink_y = 2.877, 4.31


def surround(f, role, color, outer, inner, z0, z1, bevel=0):
    """A single rectangular ring. No hidden top face across a plumbing cutout."""

    def corners(bounds, z):
        left, right, front, rear = bounds
        return [f(left, front, z), f(right, front, z), f(right, rear, z), f(left, rear, z)]

    v = corners(outer, z0) + corners(outer, z1) + corners(inner, z1) + corners(inner, z0)
    faces = []
    for i in range(4):
        j = (i + 1) % 4
        for k in (0, 4, 8, 12):
            m = (k + 4) % 16
            faces.append((k + i, k + j, m + j, m + i))
    add(role, color, v, faces, bevel)


def wet_bench(steel):
    # The tall carcass stops at the sink cabinet. Leave a real void behind
    # its doors, including below the worktop, for the bowl and waste.
    box(O, "Oak", 0x674732, -0.6135, 4.363, 0.652, 6.086, 0.816, 0.903)
    box(O, "Wall", 0x443733, 3.043, 4.363, 0.519, 1.227, 0.816, 0.637)
    box(O, "Wall", 0x64442E, 3.625, 4.363, 0.97, 0.063, 0.816, 0.266)
    opening = (sink_x - 0.208, sink_x + 0.424, sink_y - 0.224, sink_y + 0.224)
    surround(O, "Back_Iron", steel, (-3.712, 3.712, 3.9295, 4.7865), opening, back - 0.052, back, 0.006)


def washer(f):
    # The inset presswork rolls down from the flat rim to the strainer.
    # Chamfer the corners in plan and form the rolled edge in section.
    surround(
        f,
        "Spun_Iron",
        pitcher,
        (-0.4825, 0.4825, -0.3075, 0.3075),
        (-0.199, 0.415, -0.215, 0.215),
        0,
        0.044,
        0.004,
    )
    vv, ff, cols = [], [], []
    for w, d, r, h, c in (
        (0.315, 0.224, 0.009, 0.040, pitcher),
        (0.311, 0.221, 0.011, 0.047, chrome),
        (0.298, 0.208, 0.019, 0.047, chrome),
        (0.291, 0.201, 0.023, 0.039, 0x7D838B),
        (0.273, 0.183, 0.036, -0.153, 0x3D4248),
        (0.253, 0.166, 0.043, -0.173, 0x71757B),
        (0.035, 0.035, 0.028, -0.185, 0x51545A),
    ):
        k = len(vv)
        for i, (x, y) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for j in range(3):
                a = pi * (i + j / 2) / 2
                vv.append(f(0.108 + (w - r) * x + r * cos(a), (d - r) * y + r * sin(a), h))
                cols.append(c)
        if k:
            for i in range(12):
                j = (i + 1) % 12
                ff.append((k + i - 12, k + j - 12, k + j, k + i))
    add("Spun_Iron", cols, vv, ff)
    turn(
        f,
        "Spun_Iron",
        chrome,
        0.108,
        0,
        -0.187,
        [(0.037, 0), (0.037, 0.004), (0.026, 0.004), (0.024, 0)],
        12,
        False,
    )
    rod(f, "Iron", ink, (0.108, 0, -0.194), (0.108, 0, -0.186), 0.026, 12)
    for j in range(10):
        box(f, "Fine", chrome, -0.347, 0.186 - j * 0.041, 0.048, 0.213, 0.011, 0.009)
    rod(f, "Spun_Iron", chrome, (0.138, 0.255, 0.04), (0.138, 0.255, 0.316), 0.019, 14)
    path(
        f,
        "Spun_Iron",
        chrome,
        [(0.138, 0.134 + 0.121 * cos(i * pi / 10), 0.306 + 0.121 * sin(i * pi / 10)) for i in range(11)],
        0.014,
        10,
    )
    rod(f, "Spun_Iron", chrome, (0.138, 0.013, 0.309), (0.138, 0.013, 0.258), 0.019, 12)
    rod(f, "Spun_Iron", chrome, (0.138, 0.262, 0.109), (0.263, 0.184, 0.144), 0.009)
    for k in range(7):
        box(f, "Spun_Iron", chrome, -0.344, -0.151 + k * 0.048, 0.098, 0.201, 0.008, 0.109)
    turn(f, "Object", tea, -0.314, 0.243, 0.045, [(0.046, 0), (0.044, 0.131), (0.019, 0.156), (0.019, 0.188)])
    rod(f, "Object", milk, (-0.36, 0.243, 0.232), (-0.303, 0.243, 0.232), 0.008)


def hatch(f):
    # Outside the public opening: retractable sashes, two runners and
    # closed wood below the pass. In use the centre of the ledge stays free.
    box(f, "Iron", 0x393433, -0.492, 0.194, 0.266, 1.982, 0.237, 0.112)
    box(f, "Iron", 0x393433, 0, 1.225, 0.239, 1.796, 0.164, 0.058)
    # Behind the glass, quartered veneer panels alternate grain direction.
    # Recess the kick plate and the narrow brass toe strip under the frame.
    for x in (-0.984, 0):
        box(f, "Oak", 0x694325, x, 0.132, 0.702, 0.946, 0.032, 0.751)
        box(f, "Iron", 0xBE9F64, x, 0.094, 0.352, 0.936, 0.018, 0.042)
        for ix in range(2):
            for iz in range(2):
                u = x + (ix - 0.5) * 0.471
                z = 0.718 + (iz - 0.5) * 0.34
                cross = (ix + iz) % 2 == 0
                box(
                    f,
                    "Oak",
                    0xA55530 if cross else 0x974527,
                    u,
                    0.107,
                    z,
                    0.469,
                    0.017,
                    0.338,
                    0.001,
                    grain={"along": "x" if cross else "z"},
                )
                for j in range(12):
                    v = (j - 5.5) / 12
                    box(
                        f,
                        "Oak",
                        0x71321C if cross else 0x713716,
                        u if cross else u + v * 0.471,
                        0.098,
                        z + v * 0.34 if cross else z,
                        0.468 if cross else 0.006,
                        0.003,
                        0.005 if cross else 0.337,
                    )
    for z in (1.148, 2.078):
        for y in (-0.046, 0.028):
            box(f, "Iron", ink, 0, y, z, 3.04, 0.021, 0.023)
    for s in (-1, 1):
        p = f.at(0.8 * s, -0.041)
        pane(p, "Glass", frost, 0, 0, 1.614, 0.604, 0.908)
        for x in (-0.301, 0.301):
            box(p, "Iron", ink, x, 0, 1.612, 0.031, 0.044, 0.94, 0.002)
        box(p, "Iron", pitcher, -0.271 * s, -0.025, 1.41, 0.018, 0.023, 0.137, 0.002)
    box(f, "Spun_Iron", chrome, -0.482, -0.205, 1.114, 2.105, 0.014, 0.045, 0.003)
    box(f, "Iron", ink, -0.479, -0.184, 1.069, 2.11, 0.029, 0.038)
    # Cone stand, stacked paper cups and wipeable counter card.
    p = f.at(0.284, -0.055, -0.065, 1.137)
    box(p, "Case", frost, 0, 0, 0.005, 0.17, 0.141, 0.01)
    box(p, "Object", milk, 0, 0, 0.134, 0.162, 0.011, 0.251, 0.002, -0.12)
    sign(p, "smallCone", 0, -0.007, 0.135, 0.157, 0.241, "Print", -0.12)
    shade(p, 0, 0, 0.001, 0.222, 0.169)
    for i in (-1, 1):
        cup_stack(f, 0.102 * i + 0.201, 0.214, 1.137, 6 + 2 * i, 0.922)
    p = f.at(-0.333, 0.148, 0.094, 1.137)
    box(p, "Spun_Iron", chrome, 0, 0, 0.012, 0.197, 0.134, 0.024, 0.004)
    for i in (-1, 1):
        rod(p, "Spun_Iron", pitcher, (i * 0.091, 0.051, 0.024), (i * 0.091, 0.051, 0.148), 0.004)
    rod(p, "Spun_Iron", pitcher, (-0.091, 0.051, 0.144), (0.091, 0.051, 0.144), 0.005)
    for i in (-1, 1):
        x = 0.042 * i
        ring(p, "Spun_Iron", chrome, x, 0, 0.139, 0.035, 0.003, 12)
        rod(p, "Spun_Iron", chrome, (x, 0.035, 0.139), (x, 0.051, 0.144), 0.004)
        turn(
            p,
            "Object",
            0xBF8049,
            x,
            0,
            0.074,
            [(0.007, 0), (0.031, 0.061), (0.041, 0.108), (0.039, 0.11), (0.026, 0.061)],
            12,
            False,
        )
        turn(
            p,
            "Object",
            0xBF8049,
            x,
            0,
            0.18,
            [(0.039, 0), (0.039, 0.027), (0.032, 0.028), (0.032, 0)],
            12,
            False,
        )
        for j in range(5):
            ring(p, "Fine", 0xC09254, x, 0, 0.181 + j * 0.0065, 0.04, 0.002, 12)
        turn(p, "Object", 0x8B5128, x, 0, 0.205, [(0.032, 0), (0.036, 0.003)], 12)
    # Stainless machine against the backboard; draw lever faces the barista.
    # Shorten the deep return against one jamb. The clear width along
    # the middle of the hatch is 79 cm (from y=.349 to y=1.141).
    box(f, "Oak", honey, -0.574, 0.901, 0.692, 0.523, 0.451, 0.954, 0.005)
    box(f, "Spun_Iron", pitcher, -0.574, 0.895, 1.156, 0.536, 0.484, 0.036, 0.004)
    box(f, "Oak", ash, 0.611, 1.064, 1.741, 0.544, 0.151, 1.017)
    box(f, "Oak", honey, 0.609, 0.979, 1.788, 0.53, 0.041, 0.069)
    for i in range(5):
        box(f, "Oak", 0x92653E, 0.403 + i * 0.102, 0.972, 1.542, 0.094, 0.027, 0.348)
    box(f, "Iron", pitcher, 0, 1.065, 1.808, 0.637, 0.104, 0.043)
    box(f, "Glow", milk, 0, 1.028, 1.783, 0.586, 0.021, 0.013)
    # A shallow task shelf and back bar. It projects only 13 cm, in the
    # recess behind the poles, no prop at head height in the standing space.
    for j in range(9):
        for i in range(5):
            pane(
                f,
                "Lacquer",
                0x291F1C if (i + j) % 3 else 0x392925,
                (i - 2) * 0.142,
                1.138,
                1.062 + j * 0.116,
                0.14,
                0.114,
            )
    box(f, "Spun_Iron", pitcher, 0, 1.08, 1.334, 0.674, 0.117, 0.023, 0.003)
    for k in (-1, 1):
        bar(f, "Spun_Iron", chrome, (k * 0.253, 1.135, 1.23), (k * 0.253, 1.03, 1.329), 0.014)
        box(f, "Iron", ebony, k * 0.275, 1.104, 1.91, 0.014, 0.055, 0.196)
    for j in range(3):
        cup_stack(f, -0.204 + j * 0.115, 1.075, 1.346, 6 + j * 3, 0.824, 0xEBDBBB)
    for j in range(2):
        x = 0.154 + 0.103 * j
        turn(
            f,
            "Bottle_Lacquer",
            0x693B21 if j else 0x98333A,
            x,
            1.076,
            1.346,
            [(0.033, 0), (0.038, 0.018), (0.038, 0.128), (0.026, 0.151), (0.021, 0.174)],
            12,
        )
        turn(f, "Lacquer", 0xEEE4CC, x, 1.076, 1.515, [(0.021, 0), (0.024, 0.019), (0.006, 0.062)], 12)
        ring(f, "Object", milk, x, 1.076, 1.425, 0.036, 0.008, 12)
    q = f.at(-0.553, 0.926, 0, 1.174)
    box(q, "Iron", pitcher, 0, 0, 0.329, 0.372, 0.324, 0.654, 0.015)
    box(q, "Object", ebony, 0, -0.171, 0.353, 0.297, 0.058, 0.183, 0.007)
    for k in (-1, 1):
        rod(q, "Iron", pitcher, (k * 0.078, -0.197, 0.31), (k * 0.078, -0.235, 0.212), 0.019)
        rod(q, "Lacquer", milk, (k * 0.078, -0.199, 0.353), (k * 0.078, -0.237, 0.49), 0.009, 9, 0.014)
    box(q, "Spun_Iron", chrome, 0, -0.182, 0.018, 0.353, 0.205, 0.036, 0.004)
    for j in range(8):
        box(q, "Rib", ebony, 0, -0.262 + 0.014 * j, 0.037, 0.327, 0.006, 0.003)
    for k in (-1, 1):
        box(q, "Fine", 0x84AE7A, 0.076 * k, -0.165, 0.57, 0.044, 0.004, 0.026)


def back_entry(f, width):
    # The public photos don't show this side of the service door. Finish
    # the existing opening with a lining, kick plate and a lever, leaving
    # the floor clear. Positive y points into the staff area.
    box(f, "Wall", 0xAEA99A, 0, 0.079, 1.216, width - 0.071, 0.02, 1.992)
    box(f, "Iron", 0x868282, 0, 0.094, 0.344, width - 0.092, 0.009, 0.203)
    for k in (-1, 1):
        box(f, "Iron", 0x6B6254, k * width / 2, 0.105, 1.226, 0.06, 0.064, 2.036)
        box(f, "Wall", 0xC7BFAD, k * (width / 2 + 0.653), 0.135, 1.403, 1.25, 0.042, 2.386)
        box(f, "Iron", 0x878075, k * (width / 2 + 0.653), 0.158, 0.301, 1.25, 0.013, 0.182)
    box(f, "Wall", 0xCCC2AF, 0, 0.092, 2.416, width + 0.06, 0.04, 0.36)
    box(f, "Iron", steel, 0, 0.141, 2.231, width + 0.064, 0.028, 0.048)
    box(f, "Iron", beam, -0.326, 0.098, 1.13, 0.072, 0.018, 0.207)
    box(f, "Iron", steel, -0.326, 0.137, 1.161, 0.032, 0.06, 0.028)
    box(f, "Spun_Iron", pitcher, -0.258, 0.179, 1.161, 0.168, 0.025, 0.028)
    box(f, "Iron", beam, 0, 0.194, 2.438, 0.625, 0.168, 0.062)
    box(f, "Glow", milk, 0, 0.211, 2.401, 0.546, 0.123, 0.012)


def curios(f, i):
    # Display cubbies above the bar: a glazed owl, a clock, loose plates,
    # and a few pieces on stands. Keep some empty spaces, as in the photos.
    if i == -1:
        q = f.at(0.158, -0.129, 0, 2.935)
        turn(
            q,
            "Object",
            0xD0CEB8,
            0,
            0,
            0,
            [(0.059, 0), (0.095, 0.051), (0.104, 0.105), (0.082, 0.172), (0.061, 0.195)],
            14,
        )
        ellipse(q, "Lacquer", milk, 0, -0.008, 0.188, 0.092, 0.091, 0.092, 12)
        for s in (-1, 1):
            ellipse(q, "Object", 0xAC9F83, 0.091 * s, 0, 0.10, 0.028, 0.066, 0.073, 8)
            ellipse(q, "Object", 0xECDCB1, s * 0.034, -0.089, 0.2, 0.031, 0.019, 0.029, 9)
            ellipse(q, "Lacquer", ink, s * 0.034, -0.103, 0.2, 0.012, 0.012, 0.015, 8)
        rod(q, "Fine", 0xC69858, (0, -0.096, 0.182), (0, -0.112, 0.151), 0.011, 7, 0.003)
    if i == -2:
        q = f.at(-0.135, -0.117, 0, 2.935)
        for x in (-0.069, 0.069):
            rod(q, "Iron", ink, (x, 0, 0), (x * 0.7, 0, 0.061), 0.009)
        rod(q, "Iron", pitcher, (0, 0.036, 0.142), (0, -0.046, 0.142), 0.12, 22)
        rod(q, "Object", milk, (0, -0.046, 0.142), (0, -0.05, 0.142), 0.105, 22)
        for j in range(12):
            v, u = sin(j * pi / 6), cos(j * pi / 6)
            rod(
                q,
                "Fine",
                ink,
                (0.084 * v, -0.051, 0.142 + 0.084 * u),
                (0.095 * v, -0.051, 0.142 + 0.095 * u),
                0.003,
            )
        for x, z in ((0.048, 0.111), (-0.023, 0.221)):
            rod(q, "Iron", ink, (0, -0.054, 0.142), (x, -0.054, z), 0.005)
    if i == 1:
        for rank in range(3):
            for j in range(3 - rank):
                rod(
                    f,
                    "Object",
                    0x9BB3BC,
                    (-0.142 + 0.085 * j + 0.043 * rank, 0.121, 2.976 + 0.073 * rank),
                    (-0.142 + 0.085 * j + 0.043 * rank, -0.125, 2.976 + 0.073 * rank),
                    0.042,
                    9,
                )
    if i in (-3, 2):
        for j in range(3):
            g = f.at(-0.231 + 0.217 * j, -0.081, 0.041 * j, 2.936)
            turn(
                g,
                "Object",
                [0x735337, 0x835632, 0x516969][j],
                0,
                0,
                0,
                [(0.072, 0), (0.069, 0.192), (0.059, 0.209)],
                12,
            )
            turn(g, "Iron", ink, 0, 0, 0.208, [(0.066, 0), (0.062, 0.015)], 12)
            curved_label(g, "bean" + str(j), 0, 0, 0.113, 0.073, 0.125, 0.067)


def info_disc(f, x):
    # Circular illuminated face on the projecting sign, over its black shell.
    radius = 0.288
    verts = [f(x, -0.324, 2.972)]
    uv = [artuv("access", 0.5, 0.5)]
    for j in range(32):
        u, v = cos(j * tau / 32), sin(j * tau / 32)
        verts.append(f(x + radius * u, -0.324, 2.972 + radius * v))
        uv.append(artuv("access", 0.5 + 0.499 * u, 0.5 + 0.499 * v))
    add("Lit", 0xFFFFFF, verts, [(0, 1 + j, 1 + (j + 1) % 32) for j in range(32)], 0, uv)
