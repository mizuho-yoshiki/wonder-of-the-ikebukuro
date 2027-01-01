"""A street datum is the left edge of a measured façade, in metres.
Use the shop workbench for printing, contact shadows, PBR and mesh output.
"""

from math import cos, pi, sin
from model import F, add, bar, box, faces6, pane, path, rng, rod, sign, site, source, turn

W = site["faces"][0]["width"]
H = site["height"]
steel = 0xA69F94
alu = 0xC4C3BD
graphite = 0x343339
smoke = 0x38383A
warm = 0xFFDFAD
day = 0xFFF6DD
grout = 0x999185


def frame(i):
    d = site["faces"][i]
    return F(*d["at"], d["angle"]), d["width"]


def wall(f, a, b, c=0xCAC7BB, z=0, h=3.55, y=0, d=0.15, role="Wall", r=0):
    """Solid between bounds a,b. h is top height, y is outside surface."""
    box(f, role, c, (a + b) * 0.5, y + d * 0.5, (h + z) * 0.5, b - a, d, h - z, r)


def plinth(f, a, b, c=0x69625C, y=-0.026, z=0.17):
    wall(f, a, b, c, -0.20, z, y, 0.125, "Wall", 0.005)
    wall(f, a, b, 0x3C3A37, z, z + 0.019, y + 0.016, 0.032)


def seal(f, a, b, z=0, t=3.55, y=0.01, c=0x877F77, gridX=0.62, gridZ=0.36):
    """Thin panel joints laid on the actual return, leave the skirting free."""
    for i in range(1, round((b - a) / gridX)):
        x = a + (b - a) * i / round((b - a) / gridX)
        pane(f, "Wall", c, x, y - 0.002, (z + t) * 0.5, 0.009, t - z)
    for i in range(1, round((t - z) / gridZ)):
        h = z + (t - z) * i / round((t - z) / gridZ)
        pane(f, "Wall", c, (a + b) * 0.5, y - 0.003, h, b - a, 0.007)


def room(
    f,
    a,
    b,
    depth,
    top=2.85,
    base=0.047,
    tiles=0.57,
    floor=0xBAB2A0,
    skin=0xD2CBBF,
    far=None,
    lid=0xF0EBE2,
    start=0,
    *,
    rake=0,
    left_rake=0,
    well=None
):
    # 'rake' follows the actual party wall. 'well' lifts the soffit behind
    # a stairhead so neither the handrail nor the climb ends in a slab.
    d = depth - start
    low = -0.20 if base < 0.3 else base - 0.15

    def left(y):
        return a + (y - start) * left_rake

    def right(y):
        return b + (y - start) * rake

    def slab(y, t, z, h, c, side=0):
        def corners(v):
            l, r = left(v), right(v)
            if side < 0:
                r = l - side
            if side > 0:
                l = r - side
            return l, r

        l, r = corners(y)
        u, v = corners(t)
        assert min(r - l, v - u) > 0
        add("Wall", c, [f(X, Y, Z) for Z in (z, h) for X, Y in [(l, y), (r, y), (v, t), (u, t)]], faces6)

    slab(start, depth, low, base, floor)
    if well:
        y, peak = well
        slab(start, y, top, top + 0.12, lid)
        slab(y, depth, peak, peak + 0.12, lid)
        slab(y - 0.06, y, top, peak, skin)
    else:
        peak = top
        slab(start, depth, top, top + 0.12, lid)
    slab(depth - 0.08, depth, base, peak, far or skin)
    for side in (-1, 1):
        slab(start, depth, base, top, skin, 0.096 * side)
        if well:
            slab(y, depth, top, peak, skin, 0.096 * side)
        slab(start, depth, base, base + 0.10, 0x4E4C49, 0.108 * side)
    if tiles:
        for i in range(1, round((b - a) / tiles)):
            x = a + i * tiles
            end = depth if rake >= 0 else min(depth, start + (b - x - 0.005) / -rake)
            if left_rake > 0:
                end = min(end, start + (x - a - 0.005) / left_rake)
            if end > start:
                box(f, "Wall", grout, x, (end + start) / 2, base + 0.0007, 0.005, end - start, 0.001)
        for i in range(1, round(d / tiles)):
            y = start + i * tiles
            box(
                f,
                "Wall",
                grout,
                (right(y) + left(y)) / 2,
                y,
                base + 0.001,
                right(y) - left(y),
                0.004,
                0.001,
            )
    slab(depth - 0.112, depth - 0.079, base, base + 0.112, 0x5B5650)


def light(f, x, y, z=2.85, watts=36, c=warm, r=0.068):
    turn(f, "Iron", 0x79756C, x, y, z, [(r, -0.012), (r * 1.17, 0)], 12)
    rod(f, "Glow", c, (x, y, z - 0.017), (x, y, z - 0.010), r * 0.86, 12)
    if watts:
        source(
            f, x, y, z - 0.035, (x, y, 0.47), watts, 0.5, (1, 0.89, 0.76) if c == day else (1, 0.72, 0.44)
        )


def plaque(f, name, x, y, z, w, h, m="Print", c=0x433E3D, d=0.045, border=0.016):
    # y is print surface, bracket extends back from it.
    box(f, "Iron", c, x, y + d / 2 + 0.003, z, w + 2 * border, d, h + 2 * border, 0.004)
    sign(f, name, x, y, z, w, h, m)


def blade(f, name, x, y, z, w, h, trim=0x38373A, lit=True):
    g = f.at(x, y, pi / 2)
    box(g, "Iron", trim, 0, 0, z, w, 0.19, h, 0.009)
    for sides in (0, pi):
        sign(g.at(0, 0, sides), name, 0, -0.098, z, w - 0.05, h - 0.056, "Lit" if lit else "Print")
    for j in (-1, 1):
        box(f, "Iron", 0x464548, x, (y + w / 2) / 2, z + j * h * 0.32, 0.072, abs(y + w / 2) + 0.16, 0.062)


def window(f, a, b, n, y=0.14, lo=0.105, hi=2.80, c=0x665D51, frost=0, rail=0, glass=0xAECCCB, slim=0.044):
    w = b - a
    x = (a + b) / 2
    z = (lo + hi) / 2
    if lo > 0.047:
        wall(f, a, b, c, -0.20 if lo < 0.6 else lo - 0.16, lo, y - 0.068, 0.13, "Iron")
    for i in range(n + 1):
        box(f, "Iron", c, a + w * i / n, y, z, slim, 0.11, hi - lo, 0.003)
    for t in (lo, hi):
        box(f, "Iron", c, x, y, t, w, 0.12, 0.057, 0.003)
    pane(f, "Glass", glass, x, y, z, w - 0.018, hi - lo - 0.018)
    if frost:
        pane(f, "Wall", 0xB1B6AF, x, y + 0.009, (lo + frost) / 2, w - 0.028, frost - lo)
        for h in (frost - 0.039, frost + 0.04, frost + 0.066):
            pane(f, "Wall", 0xE2E5DC, x, y - 0.006, h, w - 0.02, 0.012)
    if rail:
        box(f, "Iron", c, x, y - 0.024, rail, w, 0.105, 0.045)


def entry(f, a, b, y=0.20, h=2.85, c=0x756E66, auto=True, lit=False, *, film=False):
    # Two tracks and a visible line of safety markings at hand height.
    x = (a + b) * 0.5
    w = b - a
    t = 2.275
    box(f, "Iron", c, x, y - 0.043, 0.053, w, 0.21, 0.024, 0.002)
    for i in (-1, 1):
        box(f, "Iron", 0x534D47, x, y - 0.041 + i * 0.034, 0.067, w, 0.010, 0.01)
        u = x + 0.25 * w * i
        pane(f, "Glass", 0xACC6C8, u, y - 0.014, 1.175, w / 2, 2.165)
        for j in (-1, 1):
            box(f, "Iron", c, u + j * (w / 4 - 0.018), y - 0.014, 1.175, 0.036, 0.084, 2.19, 0.003)
        box(f, "Iron", c, u, y - 0.014, 0.119, w / 2, 0.083, 0.091, 0.004)
        box(f, "Iron", c, u, y - 0.014, 2.245, w / 2, 0.083, 0.068)
        if auto:
            if film:
                # A fine continuous safety stripe sits on the same
                # glass as the adhesive automatic-door label.
                for j in (-1, 1):
                    length = w / 4 - 0.115
                    cx = u + j * (length / 2 + 0.076)
                    pane(f, "Wall", 0xE6E6DB, cx, y - 0.016, 1.240, length, 0.014)
                    pane(f, "Wall", 0xE6E6DB, cx, y - 0.016, 1.221, length, 0.006)
                sign(f, "handle", u, y - 0.016, 1.237, 0.152, 0.076)
            else:
                sign(f, "handle", u, y - 0.021, 1.237, 0.17, 0.086)
                for j in (-3, -2, 2, 3):
                    pane(f, "Wall", 0xEAE8E2, u + j * w * 0.054, y - 0.019, 1.237, 0.023, 0.023)
        else:
            k = x + i * 0.12
            rod(f, "Iron", alu, (k, y - 0.105, 0.73), (k, y - 0.105, 1.46), 0.017, 12)
            for v in (0.795, 1.387):
                rod(f, "Iron", steel, (k, y - 0.107, v), (k, y - 0.01, v), 0.012)
    wall(f, a, b, c, t, t + 0.125, y - 0.101, 0.20, "Iron", 0.007)
    if auto:
        box(f, "Iron", graphite, x, y - 0.124, t + 0.053, 0.25, 0.066, 0.071, 0.009)
        box(f, "Lacquer", 0xA9E4B3, x + 0.056, y - 0.158, t + 0.054, 0.014, 0.004, 0.009)
        sign(f, "auto", x, y - 0.106, t + 0.031, 0.26, 0.058)
    if h > t + 0.135:
        pane(f, "Glass", 0x90B7B1, x, y, (h + t + 0.125) / 2, w, h - t - 0.125)
        for u in (a, b):
            box(f, "Iron", c, u, y, (h + t) / 2, 0.058, 0.13, h - t)
        box(f, "Iron", c, x, y, h, w, 0.094, 0.05)
    if lit:
        sign(f, "exit", x, y + 0.067, t - 0.103, 0.315, 0.12, "Hall_Lit")


def framed(f, x, y, z, w, h, c, trim=steel, b=0.037, role="Wall", *, inset=0):
    # Inset the panel's cut edges inside the trim on exposed lintels.
    assert 0 <= inset < b
    box(f, role, c, x, y + 0.029, z, w - 2 * inset, 0.054, h - 2 * inset)
    for j in (-1, 1):
        box(f, "Iron", trim, x + j * (w - b) * 0.5, y, z, b, 0.084, h, 0.003)
        box(f, "Iron", trim, x, y - 0.002, z + j * (h - b) * 0.5, w, 0.085, b)


def shutter(f, a, b, y=0.065, h=2.78, c=0xA49D92, moves=False):
    # The whole blind contracts into its own hood. Keep fixed guides on the jambs.
    x = (a + b) * 0.5
    w = b - a
    for p in (a + 0.042, b - 0.042):
        box(f, "Iron", 0x686862, p, y + 0.018, h * 0.5, 0.083, 0.143, h, 0.004)
    if not moves:
        wall(f, a, b, 0x474743, -0.2, h, y + 0.08, 0.045)
    role = f"Shut_{moves}_Iron" if isinstance(moves,str) and moves else ("Shut_Iron" if moves else "Iron")
    wall(f, a + 0.065, b - 0.065, c, 0.035, h, y, 0.042, role)
    count = round(h / 0.064)
    for j in range(1, count):
        z = h * j / count
        # Concave seam and rolled lip.
        pane(f, role, 0x5A5854, x, y - 0.002, z, w - 0.144, 0.008)
        box(f, role, c, x, y - 0.004, z - 0.008, w - 0.14, 0.017, 0.008)
    box(f, role, 0x626463, x, y - 0.006, 0.06, w - 0.12, 0.058, 0.049, 0.005)
    box(f, "Iron", 0x817D73, x, y + 0.024, h + 0.081, w, 0.23, 0.162, 0.008)
    if not moves:
        for p in (x - 0.25 * w, x + 0.25 * w):
            box(f, role, 0x393A38, p, y - 0.016, 0.56, 0.12, 0.032, 0.037, 0.006)
        box(f, "Iron", 0x555551, x, y - 0.014, 0.56, 0.038, 0.029, 0.071, 0.007)


def vent(f, x, y, z, w, h, n=8):
    box(f, "Iron", graphite, x, y - 0.016, z, w, 0.038, h)
    for j in range(n):
        box(
            f,
            "Iron",
            0x888884,
            x,
            y - 0.043,
            z + ((j + 0.5) / n - 0.5) * h,
            w - 0.026,
            0.042,
            0.55 * h / n,
            pitch=-0.35,
        )


def staff(f, a, b, y=0.1, c=0x938F86, z=2.25, tag="service", vents=False):
    x = (a + b) * 0.5
    wall(f, a, b, 0x454749, -0.2, z, y + 0.008, 0.1)
    leaves = 2 if b - a > 1.4 else 1
    for i in range(leaves):
        w = (b - a) / leaves
        p = a + w * (i + 0.5)
        framed(f, p, y, z / 2, w - 0.021, z - 0.045, c, 0x666562, 0.036)
        k = p + w / 2 - 0.13 if i == 0 else p - w / 2 + 0.13
        box(f, "Iron", steel, k, y - 0.013, 1, 0.045, 0.02, 0.198, 0.003)
        rod(f, "Iron", graphite, (k, y - 0.054, 0.95), (k, y - 0.006, 0.95), 0.017)
        rod(
            f,
            "Iron",
            alu,
            (k - 0.01, y - 0.052, 0.95),
            (k - 0.125 * (1 if i == 0 else -1), y - 0.052, 0.95),
            0.012,
        )
        if vents:
            vent(f, p, y, 0.36, w * 0.62, 0.32)
    if tag:
        sign(f, tag, x if leaves == 1 else (a + x) / 2, y - 0.007, 1.63, 0.31, 0.085)
    wall(f, a, b, steel, z - 0.022, z + 0.026, y - 0.051, 0.132, "Iron")


def drainage(f, x, y=-0.085, h=None, rad=0.048):
    top = h or H - 0.35
    rod(f, "Iron", 0xB4B3A9, (x, y, 0.09), (x, y, top), rad, 10)
    for i in range(int(top / 2.6) + 1):
        z = 0.28 + i * 2.6
        if z > top:
            break
        rod(f, "Iron", 0x72726C, (x, y, z), (x, y, z + 0.053), rad * 1.23, 10)
        box(f, "Iron", graphite, x, y + 0.073, z + 0.026, 0.044, 0.154, 0.031)
    rod(f, "Wall", 0x6C6961, (x, y, 0.012), (x, y, 0.235), rad * 1.42, 12)


def meter(f, x, y, z=1.25, num=2):
    for i in range(num):
        u = x + i * 0.244
        box(f, "Iron", 0xA7A59B, u, y - 0.088, z, 0.202, 0.177, 0.306, 0.009)
        box(f, "Lacquer", 0x444B49, u, y - 0.182, z + 0.038, 0.138, 0.022, 0.107, 0.007)
        box(f, "Wall", 0xC9CBB8, u, y - 0.196, z + 0.044, 0.086, 0.01, 0.033)
        for j in (-1, 1):
            path(
                f,
                "Iron",
                0x52524F,
                [
                    (u + j * 0.048, y - 0.085, z - 0.14),
                    (u + j * 0.048, y - 0.085, z - 0.27),
                    (u + j * 0.057, y - 0.042, z - 0.35),
                    (u + j * 0.057, y - 0.042, 0.02),
                ],
                0.009,
            )


def cabinet(f, x, y, z):
    box(f, "Wall", 0xD3D3C9, x, y + 0.155, z, 0.81, 0.31, 0.58, 0.015)
    box(f, "Iron", 0x969387, x + 0.267, y - 0.005, z, 0.008, 0.01, 0.52)
    rod(f, "Iron", 0x434544, (x - 0.069, y - 0.01, z), (x - 0.069, y, z), 0.229, 24)
    for j in range(1, 7):
        path(
            f,
            "Iron",
            0xA5A69E,
            [
                (x - 0.069 + 0.035 * j * cos(i * pi / 10), y - 0.019, z + 0.035 * j * sin(i * pi / 10))
                for i in range(21)
            ],
            0.005,
            4,
        )
    for i in (-1, 1):
        bar(
            f,
            "Iron",
            0x858581,
            (x - 0.269, y - 0.023, z + 0.13 * i),
            (x + 0.131, y - 0.023, z - 0.13 * i),
            0.008,
        )
        box(f, "Iron", 0x6E6C66, x + 0.274 * i, y + 0.158, z - 0.327, 0.048, 0.37, 0.074)
    box(f, "Lacquer", 0x577390, x + 0.335, y - 0.011, z + 0.166, 0.072, 0.017, 0.047)


def storeys(f, w, base, n, bays, c, trim, style="panel", l=0.18, r=0.18, finish=None, trans=0, offset=0):
    """Customise both the reveal and rhythm to the view of each elevation."""
    finish = finish or H
    rise = (finish - base) / n
    pitch = (w - l - r) / bays
    wall(f, 0, w, c, base, finish, 0.015 + offset, 0.18)
    for i in range(n):
        t = base + i * rise
        cap = t + rise
        if style in ("ribbon", "prism", "dark"):
            left, low, high = 0.014, 0.19 if style == "prism" else 0.25, 0.948
        elif style == "punch":
            left, low, high = 0.195, 0.29, 0.85
        else:
            left, low, high = 0.064, 0.25, 0.92
        if i == 0 and trans:
            low = trans
        if style != "punch":
            wall(f, 0.008, w - 0.008, trim, t, t + 0.076, -0.062 + offset, 0.145, "Iron")
            if style == "prism":
                wall(f, l, w - r, 0x36424A, t + 0.074, t + rise * low, -0.004 + offset, 0.04, "Lacquer")
        z0 = t + rise * low
        z1 = t + rise * high
        if style in ("dark", "ribbon"):
            wall(f, l, w - r, trim, z0 - 0.109, z0 - 0.047, -0.105 + offset, 0.146, "Iron")
            wall(f, l, w - r, trim, z1 + 0.057, z1 + 0.14, -0.085 + offset, 0.136, "Iron")
        for j in range(bays):
            a = l + (j + left) * pitch
            b = l + (j + 1 - left) * pitch
            x = (a + b) / 2
            k = rng.random()
            shade = rng.choice(
                [0x36424B, 0x3C4249, 0x383B45, 0x38404C]
                if style in ("dark", "punch")
                else [0x475662, 0x576374, 0x505B68, 0x3D4956, 0x465363]
            )
            wall(f, a, b, shade, z0, z1, -0.016 + offset, 0.035, "Lacquer")
            if k > 0.62:
                # Partially drawn blinds and inhabited offices are distinct at dusk.
                h = (z1 - z0) * rng.choice([0.32, 0.54, 0.88, 0.95])
                pane(
                    f,
                    "Upper_Wall",
                    rng.choice([0x988D7E, 0x727372, 0x92908A, 0xAFAF9D]),
                    x,
                    -0.019 + offset,
                    z1 - h / 2,
                    b - a - 0.024,
                    h,
                )
                if not site["distant"]:
                    for m in range(1, round(h / 0.144)):
                        pane(f, "Wall", 0x676459, x, -0.022 + offset, z1 - 0.144 * m, b - a - 0.041, 0.01)
            if k < 0.16 and style != "punch":
                pane(f, "Upper_Wall", 0xCCBA94, x, -0.019 + offset, z1 - 0.18, 0.68 * (b - a), 0.049)
            depths = 0.165 if style == "dark" else 0.12
            for side in (a, b):
                box(
                    f,
                    "Iron",
                    trim,
                    side,
                    offset - depths * 0.39,
                    (z1 + z0) / 2,
                    0.042,
                    depths,
                    z1 - z0 + 0.071,
                )
            for z in (z0, z1):
                box(f, "Iron", trim, x, offset - 0.053, z, b - a + 0.023, 0.13, 0.074)
            if style == "panel" or (style == "ribbon" and pitch > 2.65):
                box(f, "Iron", trim, x, offset - 0.058, (z0 + z1) / 2, 0.055, 0.088, z1 - z0)
            if style in ("prism", "panel", "punch"):
                box(f, "Iron", trim, x, offset - 0.037, z1 - 0.38, b - a, 0.07, 0.042)
            if style == "punch" and i % 2 == 0:
                box(f, "Wall", c, x, offset - 0.06, z0 - 0.127, b - a + 0.22, 0.18, 0.136)
    wall(f, 0, w, trim, finish - 0.09, finish + 0.01, offset - 0.072, 0.22, "Iron")


def stair(f, a, b, y=0.14, depth=4.65, count=13, h=2.54, c=0xB9B3A6):
    tread = (depth - y) / count
    for i in range(count):
        t = y + i * tread
        riser = h * (i + 1) / count
        wall(f, a, b, c, -0.19, riser, t, tread)
        box(f, "Iron", 0x746B61, (a + b) / 2, t + 0.024, riser + 0.004, b - a, 0.049, 0.015)
    for x in (a + 0.064, b - 0.064):
        rod(f, "Iron", steel, (x, y, 0.86), (x, depth, h + 0.86), 0.021, 12)
        for p in (0.02, 0.5, 0.98):
            rod(
                f,
                "Iron",
                steel,
                (x, y + p * (depth - y), p * h + 0.021),
                (x, y + p * (depth - y), p * h + 0.86),
                0.014,
            )
    box(f, "Cotton", 0xE9BD42, (a + b) / 2, y - 0.075, 0.06, b - a, 0.133, 0.02)


def directory(f, x, y, z, w=0.73, h=1.24, label="floors"):
    plaque(f, label, x, y, z, w, h, "Print", steel, 0.064, 0.022)
    for i in (-1, 1):
        for j in (-1, 1):
            u = x + i * (w * 0.5 + 0.012)
            t = z + j * (h * 0.5 + 0.012)
            rod(f, "Iron", alu, (u, y - 0.011, t), (u, y + 0.01, t), 0.007)


def lift(f, x, y, c=0x83746A, w=1.29):
    wall(f, x - w * 0.5 - 0.054, x + w * 0.5 + 0.054, 0x383336, 0.045, 2.283, y, 0.081, "Iron")
    for i in (-1, 1):
        wall(
            f,
            x + (w * 0.5 if i > 0 else 0) - w * 0.5 + 0.006,
            x + w * 0.5 * (1 if i > 0 else 0) - 0.006,
            c,
            0.053,
            2.226,
            y - 0.019,
            0.04,
            "Iron",
        )
        box(f, "Iron", alu, x + i * (w / 2 + 0.03), y - 0.064, 1.165, 0.066, 0.16, 2.275)
    plaque(f, "pad", x - w * 0.5 - 0.212, y - 0.052, 1.136, 0.086, 0.135, "Print", alu, 0.06)
    box(f, "Iron", 0x2E3135, x, y - 0.044, 2.39, 0.186, 0.043, 0.103)
    box(f, "Glow", 0xFF7844, x + 0.031, y - 0.072, 2.39, 0.013, 0.016, 0.057)


def blades(f, x, y, z, w, h, n, c=0x775239):
    for i in range(n):
        box(f, "Oak", c, x + (i - (n - 1) * 0.5) * w / n, y, z, w / n * 0.57, 0.078, h, 0.003)


def ivy(f, x, y, z=0.045, scale=1):
    g = f.at(x, y, 0, z)
    turn(
        g,
        "Wall",
        0x61564C,
        0,
        0,
        0,
        [(0.133 * scale, 0), (0.177 * scale, 0.287 * scale), (0.161 * scale, 0.301 * scale)],
        13,
    )
    turn(g, "Wall", 0x4F3E2E, 0, 0, 0.29 * scale, [(0.145 * scale, 0), (0.139 * scale, 0.015 * scale)], 12)
    for i in range(33):
        a = i * 2.39
        k = rng.uniform(0.1, 0.32)
        end = rng.uniform(0.45, 0.86)
        u = g.at(0, 0, a)
        rod(u, "Leaf", 0x687335, (0, 0, 0.29 * scale), (k * scale, 0, end * scale), 0.003 * scale, 5)
        col = rng.choice([0x4F742B, 0x426931, 0x719539, 0x537A2C])
        add(
            "Leaf",
            col,
            [
                u(X * scale, Y * scale, Z * scale)
                for X, Y, Z in [
                    (k * 0.55, 0, end - 0.11),
                    (k, -0.055, end),
                    (k, 0, end - 0.021),
                    (k + 0.09, 0, end + 0.066),
                    (k, 0.054, end),
                ]
            ],
            [(0, 1, 2), (1, 3, 2), (2, 3, 4), (0, 2, 4)],
        )
