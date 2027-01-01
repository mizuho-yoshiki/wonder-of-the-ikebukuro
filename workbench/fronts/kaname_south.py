"""Shop-specific joinery at the split in Rikkyo-dori, in metres."""

from math import atan2, hypot, sin, cos, pi
from model import O, add, bar, box, rod, sign
from architecture import steel, graphite


def run(p, q):
    dx, dy = q[0] - p[0], q[1] - p[1]
    return O.at(p[0], p[1], atan2(dy, dx)), hypot(dx, dy)


def slab(f, points, z1, z2, c, role="Wall"):
    """Counterclockwise floor polygon. The survey has several skew returns."""
    assert z1 < z2
    n = len(points)
    assert sum(p[0] * q[1] - p[1] * q[0] for p, q in zip(points, points[1:] + points[:1])) > 0
    add(
        role,
        c,
        [f(x, y, z) for z in (z1, z2) for x, y in points],
        [tuple(reversed(range(n))), tuple(range(n, 2 * n))]
        + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)],
    )


def casing(f, x, y, z, w, h, trim=steel, b=0.035, d=0.07, role="Iron"):
    for side in (-1, 1):
        box(f, role, trim, x + (w - b) * 0.5 * side, y, z, b, d, h, 0.002)
        box(f, role, trim, x, y, z + (h - b) * 0.5 * side, w - 2 * b, d, b, 0.002)


def sandwich(f, name, x, y, floor, w=0.48, h=0.79, c=graphite, lit=False, angle=0):
    """A-frame with two easel rails, a hinged rear leg and spreader links."""
    g = f.at(x, y, angle, floor)
    for d in (-1, 1):
        u = d * (w / 2 - 0.012)
        for side in (-1, 1):
            bar(g, "Iron", c, (u, 0.176 * side, 0.014), (u, 0, h), 0.023, 0.021)
            box(g, "Iron", 0x262528, u, 0.176 * side, 0.013, 0.03, 0.038, 0.026, 0.002)
        bar(g, "Iron", steel, (u, -0.104, 0.39 * h), (u, 0.104, 0.39 * h), 0.011)
        rod(g, "Iron", steel, (u - 0.018, 0, h), (u + 0.018, 0, h), 0.018, 8)
    a = -atan2(0.176, h - 0.014)
    box(g, "Iron", c, 0, -0.078, h * 0.581, w - 0.01, 0.025, 0.79 * h, 0.005, a)
    sign(g, name, 0, -0.096, h * 0.581, w - 0.037, 0.755 * h, "Lit" if lit else "Print", a)


def cylinder_arc(f, centre, angle1, angle2, r, t, z, h, color, role="Iron", n=12):
    """Sector with both end caps. Angles go left to right as seen from outside."""
    assert r > t > 0 and h > z and angle2 > angle1
    x, y = centre
    v, faces = [], [(0, 1, 2, 3)]
    for j in range(n + 1):
        a = angle1 + (angle2 - angle1) * j / n
        v.extend(f(x + d * sin(a), y - d * cos(a), s) for d, s in ((r, z), (r, h), (r - t, h), (r - t, z)))
        if j:
            for k in range(4):
                p = (j - 1) * 4 + k
                q = (j - 1) * 4 + (k + 1) % 4
                faces.append((p, p + 4, q + 4, q))
    faces.append(tuple(reversed(range(n * 4, n * 4 + 4))))
    add(role, color, v, faces)


def curves(points, steps=6):
    """Sample cubic sections including the start and the end just once."""
    assert (len(points) - 1) % 3 == 0
    out = [points[0]]
    for k in range(0, len(points) - 1, 3):
        for i in range(1, steps + 1):
            v = i / steps
            u = 1 - v
            out.append(
                tuple(
                    u**3 * a + 3 * u * u * v * b + 3 * u * v * v * c + v**3 * d
                    for a, b, c, d in zip(*points[k : k + 4])
                )
            )
    return out


def tube(f, role, c, points, r, n=6):
    """Closed swept rod, used for connected piping and wheel stays."""
    from mathutils import Vector

    assert len(points) >= 2
    pts = [Vector(f(*p)) for p in points]
    vertices, faces = [], [tuple(reversed(range(n)))]
    for i, p in enumerate(pts):
        tangent = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if i == 0:
            right = tangent.orthogonal().normalized()
        up = tangent.cross(right).normalized()
        right = up.cross(tangent)
        vertices.extend(p + (right * cos(k * 2 * pi / n) + up * sin(k * 2 * pi / n)) * r for k in range(n))
        if i:
            for k in range(n):
                a, b = (i - 1) * n + k, (i - 1) * n + (k + 1) % n
                faces.append((a, b, b + n, a + n))
    faces.append(tuple(range(len(vertices) - n, len(vertices))))
    add(role, c, vertices, faces, smooth=True)


def pavers(f, x0, x1, y0, y1, z, pitch, grout):
    """A reveal and a flat slip joint at every small ceramic or quarry tile."""
    from model import pane

    w, d = x1 - x0, y1 - y0
    for j in range(1, round(w / pitch)):
        pane(f, "Rib", grout, x0 + w * j / round(w / pitch), (y0 + y1) * 0.5, z + 0.002, 0.005, d, -pi / 2)
    for j in range(1, round(d / pitch)):
        pane(f, "Rib", grout, (x0 + x1) * 0.5, y0 + d * j / round(d / pitch), z + 0.003, w, 0.005, -pi / 2)


def vendor(f, variant=0):
    """Local centre line, datum at foot on the floor, front glass at y=0.

    Three rows of cans and short bottles, bobbin selector keys, coin slot,
    card reader, cash return and a full-width lift flap over the collection bin.
    """
    from math import sin, cos
    from model import grid, turn, pane, shade

    shell = (0xF2F1EA, 0xF7F6ED, 0xE9E8DB, 0x254883)[variant]
    white, slate, trim = 0xF7F5ED, 0x252734, 0xB3B4AD
    for s in (-1, 1):
        box(f, "Iron", 0x645B52, s * 0.293, 0.276, 0.044, 0.116, 0.51, 0.088, 0.008)
    shade(f, 0, 0.248, 0.003, 0.969, 0.689)
    box(f, "Iron", shell, 0, 0.38, 0.933, 0.838, 0.451, 1.732, 0.026)
    box(f, "Iron", shell, 0, 0.067, 0.494, 0.839, 0.166, 0.856, 0.013)
    box(f, "Iron", shell, 0, 0.075, 1.77, 0.841, 0.211, 0.083, 0.009)
    for s in (-1, 1):
        box(f, "Iron", shell, s * 0.395, 0.071, 1.321, 0.051, 0.196, 0.834, 0.006)
    box(f, "Iron", 0x303239, 0, 0.112, 1.315, 0.751, 0.089, 0.823)
    box(f, "Glow", 0xDFEDD9, 0, 0.063, 1.323, 0.733, 0.013, 0.774)
    for j in range(3):
        z = 0.966 + j * 0.253
        box(f, "Iron", white, 0, 0.041, z, 0.754, 0.153, 0.064, 0.004)
        box(
            f,
            "Lacquer",
            0x2B77BD if j or variant != 1 else 0x9A3B32,
            0,
            -0.036,
            z - 0.008,
            0.73,
            0.009,
            0.018,
        )
        sign(f, "refresh", 0.268, -0.047, z + 0.017, 0.119, 0.028, "Tag")
        for i in range(8):
            x = (i - 3.5) * 0.089
            k = (i * 3 + j * 5 + ((i + variant) % 3) + variant) % 5
            c = (0x643321, 0xAE352E, 0x7A8C31, 0x4587AA, 0xBE762B)[k]
            bottle = k in (2, 3) or i == 5
            g = f.at(x, 0.032, 0, z + 0.031)
            if bottle:
                h = 0.16 if i % 2 else 0.173
                turn(
                    g,
                    "Object",
                    0xB9D2D7 if k == 3 else 0xBCA670,
                    0,
                    0,
                    0,
                    [(0.027, 0), (0.029, h - 0.054), (0.013, h - 0.032), (0.012, h - 0.017)],
                    7,
                )
                rod(g, "Fine", c, (0, 0, h - 0.018), (0, 0, h), 0.013, 7)
            else:
                h = (0.109, 0.132, 0.118, 0.143)[(i + variant + j) % 4]
                rod(g, "Object", trim, (0, 0, 0), (0, 0, h), 0.031, 8)
                rod(g, "Fine", c, (0, 0, 0.005), (0, 0, h - 0.005), 0.0314, 8)
            # A narrow printed band follows the exposed part of each cylinder.
            z1 = 0.019 if bottle else 0.014
            r = 0.031 if bottle else 0.033
            grid(
                "Tag",
                0xFFFFFF,
                3,
                1,
                lambda u, v: g(r * sin((u - 0.5) * 2.4), -r * cos((u - 0.5) * 2.4), z1 + 0.072 * v),
                "can" + str(k),
            )
            box(f, "Iron", 0x4D5B65, x, -0.045, z - 0.007, 0.059, 0.016, 0.024)
            box(f, "Glow", 0xDFE996 if (j + i) % 6 else 0xFF8752, x, -0.057, z - 0.006, 0.043, 0.009, 0.014)
            rod(f, "Fine", white, (x, -0.054, z - 0.008), (x, -0.066, z - 0.008), 0.005, 5)
    pane(f, "Case", 0xC7DADB, 0, -0.005, 1.331, 0.74, 0.801)
    box(f, "Lacquer", 0x363B41, 0.249, -0.041, 0.68, 0.234, 0.071, 0.397, 0.016)
    black = 0x181C20
    box(f, "Lacquer", black, 0.238, -0.083, 0.801, 0.179, 0.016, 0.089, 0.006)
    box(f, "Glow", 0x76DDCE, 0.202, -0.096, 0.803, 0.087, 0.009, 0.031)
    rod(f, "Iron", trim, (0.289, -0.09, 0.704), (0.289, -0.102, 0.704), 0.035, 9)
    box(f, "Fine", black, 0.289, -0.106, 0.704, 0.047, 0.007, 0.008)
    box(f, "Lacquer", 0xCA5734, 0.184, -0.109, 0.698, 0.081, 0.036, 0.027, 0.004)
    box(f, "Iron", black, 0.249, -0.086, 0.579, 0.169, 0.029, 0.091, 0.01)
    box(f, "Iron", trim, 0.249, -0.109, 0.596, 0.119, 0.019, 0.017)
    for side in (-1, 1):
        box(f, "Iron", trim, 0.286 + side * 0.036, -0.095, 0.499, 0.027, 0.016, 0.014)
    box(f, "Iron", slate, -0.043, -0.03, 0.361, 0.641, 0.043, 0.203, 0.012)
    box(f, "Iron", 0x777872, -0.043, -0.069, 0.37, 0.603, 0.025, 0.156, 0.007, 0.058)
    box(f, "Iron", slate, -0.043, -0.091, 0.312, 0.539, 0.02, 0.041)
    box(f, "Iron", trim, -0.031, -0.095, 0.469, 0.636, 0.033, 0.026, 0.005)
    rod(f, "Iron", trim, (-0.367, -0.018, 0.716), (-0.367, -0.026, 0.716), 0.019, 9)
    for i in range(7):
        box(f, "Rib", 0x6C6861, -0.031, -0.022, 0.102 + i * 0.014, 0.624, 0.011, 0.006)
    if variant == 3:
        for j in range(5):
            box(f, "Lacquer", 0xB9E2FF, -0.112, -0.026, 0.747 - j * 0.025, 0.416 - 0.032 * j, 0.006, 0.012)
        sign(f, "refresh", -0.126, -0.03, 0.515, 0.355, 0.081)
    elif variant == 1:
        sign(f, "vendor", -0.121, -0.023, 0.661, 0.447, 0.127)
    else:
        box(f, "Lacquer", 0xC72D26, -0.125, -0.023, 0.685, 0.41, 0.021, 0.083)
        sign(f, "vendor", -0.125, -0.029, 0.558, 0.364, 0.093)
