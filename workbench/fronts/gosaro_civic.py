"""Tokyo Metropolitan Toshima Joint Government Building (1-17-1).

The two entrance bays and the east bow use the *different* axes of the
PLATEAU footprint. The LOD2 crest was measured on tile 412. The visible
shell is modelled here, including the curved metal facing and the holes
in the second skin. Nothing from a source photograph is projected onto it.
"""

from math import pi, sin, cos, hypot, atan2, tan
from model import O, F, add, box, pane, section, sign, rod, bar, site, set_finish
from architecture import H, W, frame, wall, plaque, light, window, steel

views = {
    "front": ((5.4, -39, 3.15), (14.8, 4.72, 18.62), 57),
    "detail": ((-9.9, 3.54, 1.863), (-1.05, 4.614, 1.98), 64),
    "chairs": ((7.04, -3.774, 1.631), (8.301, 1.412, 1.037), 48),
    "proof": ((50.2, -24, 3.12), (20, 9.18, 17.2), 53),
}
set_finish("Lacquer", roughness=0.25, metallic=0.327)
set_finish("Iron", roughness=0.395, metallic=0.704)
travertine = 0xBC9979
brown = 0xA98165
fawn = 0xCCA989
edge = 0x88664D
dark = 0x312C2B
glass = 0x275062
metal = 0xAEAFAF
stile = 0x58534E
sides = (0xC6A487, 0xBC9878, 0xC9A58B, 0xC3A181, 0xC5A285)
P = site["outline"]


def small_joints(f, a, b, lo, hi, y=-0.01, n=4, rows=8):
    for i in range(1, n):
        pane(f, "Wall", 0x846A53, a + (b - a) * i / n, y, (lo + hi) / 2, 0.014, hi - lo)
    for j in range(1, rows):
        pane(f, "Wall", edge, (a + b) * 0.5, y - 0.001, lo + (hi - lo) * j / rows, b - a, 0.024)


def punch(f, a, b, lo, hi, n, rows, y=0):
    # Exterior screen, 24 cm bores. The reveals have a separate value on
    # the lower half. Use a deep continuous backing wall to occlude the sky.
    w, h = (b - a) / n, (hi - lo) / rows
    wall(f, a, b, 0x362E28, lo, hi, y + 0.193, 0.161)
    # Start at the lower left. The radial vectors meet the four square
    # corners exactly; no costly booleans, no alpha holes or stray shadows.
    rays = [(cos(-pi * 0.75 + i * pi / 4), sin(-pi * 0.75 + i * pi / 4)) for i in range(8)]
    strip = [(i, (i + 1) % 8, (i + 1) % 8 + 8, i + 8) for i in range(8)]
    for i in range(n):
        for j in range(rows):
            x = a + (i + 0.5) * w
            z = lo + (j + 0.5) * h
            out = [
                f(x + 0.5 * w * c / max(abs(c), abs(s)), y, z + 0.5 * h * s / max(abs(c), abs(s)))
                for c, s in rays
            ]
            lip = [f(x + 0.128 * c, y, z + 0.128 * s) for c, s in rays]
            deep = [f(x + 0.111 * c, y + 0.196, z + 0.111 * s) for c, s in rays]
            add("Wall", sides[(i // 4 + j // 5) % len(sides)], out + lip, strip)
            add("Wall", 0x644B3A, lip + deep, strip)
    small_joints(f, a, b, lo, hi, y - 0.004, max(1, n // 4), max(1, rows // 5))


def dark_pane(f, a, b, y, lo, hi, colour, n=5):
    wall(f, a, b, colour, lo, hi, y + 0.086, 0.11, "Lacquer")
    pane(f, "Glass", 0xD2E5E9, (a + b) / 2, y + 0.02, (lo + hi) / 2, b - a, hi - lo)
    for j in range(n + 1):
        box(f, "Iron", 0x373C42, (a + b) / 2, y, lo + (hi - lo) * j / n, b - a, 0.167, 0.093)


section("01  South towers · slabs and hoods")
# The ribbed entrance and glazing sit far behind the square piers.
for side in (0, 1):
    span = 6.607
    x = 0 if side == 0 else W - span
    xc = x + span / 2
    wall(O, x, x + span, sides[side + 2], -0.208, 38.24, 0.108, 0.764, "Wall", 0.022)
    small_joints(O, x, x + span, 0.292, 37.95, 0.103, 4, 14)
    box(O, "Wall", brown, xc, 0.145, 0.068, span, 0.141, 0.269, 0.012, wear={"fade": 0.44})
    inner = x + span if not side else x
    wall(O, inner - 0.184, inner + 0.184, 0xA88164, -0.21, 38.36, 0.109, 7.601)
    Hs = frame(1 + side)[1]
    f = frame(1 + side)[0]
    # The surfaces of the pierced screens are recessed, including their
    # solid backing. Carry both returns into that backing, otherwise a
    # thin slot to the internal ground is visible under the west hood.
    a, b = (-0.48, Hs) if side == 0 else (0, Hs + 0.48)
    wall(f, a, b, travertine, -0.21, 37.91, 0.024, 0.337, "Wall", 0.016)
    small_joints(f, 0, Hs, 0.01, 37.82, 0.018, 5, 14)
    # LOD2 tile 412. Crest rises between the front and rear edges.
    a, b = (0.023, 7.947) if not side else (8.498, W - 0.021)
    curve = [
        (-1.807, 40.377),
        (0.081, 40.76),
        (1.895, 41.009),
        (3.593, 40.983),
        (5.411, 40.691),
        (7.115, 40.036),
        (8.814, 38.773),
        (9.57, 37.95),
    ]
    # Thin projecting caps are clearly silhouetted from the park.
    if side:
        b += 0.618
    else:
        a -= 0.618
    for (y, z), (u, v) in zip(curve, curve[1:]):
        q = (y + u) * 0.5
        box(
            O,
            "Iron",
            0x787475,
            (a + b) * 0.5,
            q,
            (z + v) * 0.5,
            b - a,
            hypot(y - u, z - v) + 0.023,
            0.216,
            0,
            atan2(v - z, u - y),
        )
        # The infill sits *behind* the cap. Preserve the shadow slot
        # visible from the ground between the thin roof and each pier.
        if y < 1.7:
            continue
        wall(
            O,
            x + 0.052,
            x + span - 0.052,
            sides[(side + 3) % 5],
            37.72,
            min(z, v) - 0.023,
            y,
            u - y + 0.012,
        )
    box(O, "Iron", 0x4C4541, (a + b) / 2, -1.818, 40.35, b - a + 0.034, 0.062, 0.291)
    for s in [-0.188, 0.188]:
        box(O, "Iron", 0x5B504B, xc + s, -0.434, 39.196, 0.116, 1.08, 2.616)
    for k in range(4):
        box(O, "Iron", metal, xc, -0.993, 38.778 + 0.44 * k, 0.409, 0.055, 0.061)
    wall(O, x + 0.052, x + span - 0.052, 0x514540, 37.994, 40.85, 1.883, 0.71)
    # A thin projecting rib below each cap. The shadow falls down the
    # shaft, not across the glazed slot between the towers.
    box(O, "Wall", 0xAA8768, xc, -0.468, 35.948, 0.612, 1.302, 8.535, 0.019)
    wall(O, xc - 0.154, xc + 0.154, 0x524339, 39.03, 40.712, -0.529, 0.709)
    for z in [39.347, 39.8, 40.255]:
        box(O, "Iron", 0x795C48, xc, -0.961, z, 0.412, 0.445, 0.08)

dark_pane(O, 6.546, W - 6.546, 2.478, 3.097, 31.71, 0x18222B, 29)
# Three courses of darker aggregate run along the plinth. Split the
# stones at the glazing and model the two drum lights under the lintel.
for l, r in [(0.03, 6.59), (W - 6.59, W - 0.03)]:
    for j in range(5):
        for k in range(3):
            w = (r - l) / 5
            tone = (0x866B53, 0x8B6C54, 0x896F55, 0x80705C)[(2 * j + k) % 4]
            wall(
                O,
                l + j * w + 0.006,
                l + (j + 1) * w - 0.006,
                tone,
                0.114 + k * 0.945,
                1.041 + k * 0.945,
                0.066,
                0.062,
            )
    box(O, "Iron", 0x5D5750, (l + r) / 2, 0.087, 3.006, r - l, 0.336, 0.122)
    for t in [0.29, 0.76]:
        light(O, l + (r - l) * t, 0.033, 2.941, 9)
wall(O, 1.67, 2.572, 0x555755, 1.193, 1.705, 0.007, 0.073, "Iron", 0.01)
sign(O, "notice", 2.121, -0.009, 1.45, 0.786, 0.228)
plaque(O, "notice2", 3.057, -0.012, 1.473, 0.371, 0.496, "Print", metal, 0.067)
# The recess between the south pylons is an artwork, not an entry with
# door pulls across the face. Deepen the reveals to the black splashback.
section("01b · stainless chairs, fluted recess, catch basin")
mid = W / 2
wall(O, 6.546, W - 6.546, 0x262527, -0.18, 3.131, 3.974, 0.283)
for side in (-1, 1):
    sx = mid + side * 1.506
    for i in range(3):
        for j in range(4):
            box(
                O,
                "Wall",
                (0x97795F, 0x9E8169, 0xAE8D70)[(i * 3 + j) % 3],
                sx,
                0.58 + 1.13 * i,
                0.504 + 0.988 * j,
                0.13,
                1.117,
                0.975,
            )
    for i in range(3):
        box(O, "Wall", 0x846956, mid + side * 1.495, 0.618 + 1.13 * i, 0.117, 0.171, 1.118, 0.157)
    box(O, "Wall", 0x66523D, mid + side * 1.462, 3.713, 1.49, 0.214, 0.645, 2.886)
box(O, "Wall", 0x6B5345, mid, 1.71, -0.09, 3.32, 3.457, 0.278)
for i in range(4):
    for j in range(4):
        box(
            O,
            "Wall",
            (0xA88871, 0xB1937E, 0xA38169, 0xAC8B70)[(5 * i + 3 * j) % 4],
            mid + (i - 1.5) * 0.741,
            0.38 + 0.754 * j,
            0.042,
            0.735,
            0.748,
            0.067,
        )
for j in range(3):
    for i in range(4):
        box(O, "Iron", 0x676461, mid + (j - 1) * 0.997, 0.175 + i * 1.047, 2.925, 0.991, 1.042, 0.194)
        if i in (0, 2) and j != 1:
            light(O, mid + (j - 1) * 0.997, 0.296 + i * 1.02, 2.827, 17)
# The polished steel reflects very different tones under the soffit and
# towards the plaza. Each layer has its own return and a curved silhouette.
for j, (u, v, a) in enumerate([(-0.847, 0.629, -0.169), (0.638, 2.041, -0.823)]):
    g = O.at(mid + u, v, a, 0.0755)
    for i in range(9):
        t = i / 8
        f = g.at(0, 0.025, -1.66 * (1 - t) if j == 0 else 1.55 * (1 - t))
        box(f, "Iron", 0x807E79 if i < 3 else 0xB0AEAA, 0, 0, 0.032 + i * 0.064, 0.594, 0.431, 0.064, 0.003)
    box(g, "Iron", 0xC3C2C1, 0, 0.003, 0.613, 0.607, 0.559, 0.074, 0.006)
    for i in range(18):
        t = i / 17
        theta = (-0.817 if not j else 1.198) * sin(pi * t * 1.91)
        # Each plate rests on the one below it. Twist about the back,
        # leaving the front of the chair free and the seat continuous.
        f = g.at(0.04 * sin(2 * pi * t), 0.208 + 0.05 * sin(pi * t), theta)
        box(
            f,
            "Iron",
            (0xA8A7A4, 0xB5B4B2, 0xC1C1BD)[(i // 3 + j) % 3],
            0,
            0,
            0.682 + i * 0.064,
            0.596,
            0.116,
            0.064,
            0.003,
        )
# Narrow, recessed water channel with four short streams, metal lip and
# individual ripple highlights. The dark panel behind it reflects the jets.
dark_pane(O, mid - 1.36, mid + 1.36, 3.763, 0.05, 2.829, 0x252828, 2)
box(O, "Iron", 0x353332, mid, 3.456, 0.096, 2.958, 0.931, 0.173)
box(O, "Lacquer", 0x38464B, mid, 3.419, 0.191, 2.795, 0.743, 0.027)
box(O, "Iron", metal, mid, 3.014, 0.191, 2.959, 0.063, 0.057, 0.005)
for s in [-1, 1]:
    box(O, "Iron", metal, mid + 1.436 * s, 3.429, 0.19, 0.068, 0.818, 0.062, 0.005)
    for j in range(4):
        box(O, "Iron", 0xB5B6B4, mid + 1.252 * s, 3.389, 0.257 + j * 0.134, 0.36, 0.694, 0.134, 0.002)
for i in range(4):
    x = mid - 0.813 + 0.542 * i
    y = 3.382 + 0.019 * cos(i * 1.23)
    h = 0.298 + 0.126 * (i % 3 == 1) + 0.037 * sin(11 * i)
    rod(O, "Iron", 0x959088, (x, y, 0.198), (x, y, 0.229), 0.043, 12)
    rod(O, "Glass", 0xDDEAF0, (x, y, 0.23), (x, y, h), 0.028, 8, tip=0.016)
    for j in range(4):
        a = pi * j / 2 + i * 0.38
        p = (x + 0.026 * cos(a), y + 0.025 * sin(a), h - 0.019)
        rod(O, "Lacquer", 0xA6B5B8, (x, y, 0.226), p, 0.006, 6)
        rod(O, "Glass", 0xD1DFEA, p, (x + 0.053 * cos(a), y + 0.047 * sin(a), 0.209), 0.009, 5, tip=0.016)
    v = []
    for j in range(16):
        a = j * pi / 8
        for r in (0.109, 0.116):
            v.append(O(x + r * cos(a), y + r * sin(a), 0.206))
    add("Iron", 0x829095, v, [(j, j + 1, (j + 3) % 32, (j + 2) % 32) for j in range(0, 32, 2)])
for x in [6.71, W - 6.71]:
    box(O, "Iron", 0x65533E, x, 2.245, 17.401, 0.128, 0.422, 28.782)
wall(O, 6.33, W - 6.33, 0x403935, 31.724, 36.54, 6.394, 2.46)
box(O, "Iron", metal, mid, 1.091, 34.165, 3.367, 2.007, 0.272)
window(O, 6.61, W - 6.61, 3, 0.199, 34.31, 35.51, metal, 0, 0, 0xA8BBC4)
# Plain south fascia. The lettered office entrance is on the west face.
box(O, "Iron", stile, W / 2, -0.231, 2.926, 3.309, 0.092, 0.154)
for u in (6.832, 9.661):
    rod(O, "Iron", metal, (u, -0.203, 2.987), (u, 0.258, 3.445), 0.024, 8)
    rod(O, "Iron", stile, (u, 0.249, 3.454), (u, 0.39, 3.454), 0.068, 9)
# Openwork maintenance flights sit on BOTH flanks of the towers.
for k in (1, 2):
    f, length = frame(k)
    offset = 1.32 if k == 1 else length - 1.32
    for j in range(6):
        z = 6.742 + j * 4.186
        box(f, "Iron", 0x867970, offset, -1.204, z, 1.831, 2.513, 0.187)
        for y in (-2.342, -1.184, -0.032):
            for s in (-0.858, 0.858):
                rod(f, "Iron", metal, (offset + s, y, z), (offset + s, y, z + 1.074), 0.022, 6)
        for s in [-0.858, 0.858]:
            for h in (0.513, 1.071):
                rod(f, "Iron", metal, (offset + s, -2.344, z + h), (offset + s, 0.037, z + h), 0.019, 6)
        rod(
            f,
            "Iron",
            metal,
            (offset - 0.858, -2.337, z + 1.07),
            (offset + 0.858, -2.337, z + 1.07),
            0.022,
            6,
        )


section("02  Park elevation · pierced screen and silver bow")
west, ww = frame(10)
east, ew = frame(11)
punch(west, 0, ww, 4.13, H, 8, 43, 0.021)
punch(east, ew - 1.372, ew, 4.13, H, 2, 43, 0.018)
# Infill near the tower. Use the same datum as the long perforated wall.
wall(west, 0, ww, travertine, -0.2, 4.13, 0.053, 0.369)
wall(east, ew - 1.372, ew, travertine, -0.2, 4.13, 0.046, 0.207)
facade, L = frame(3)
end = P[8]
length = (end[0] - facade.x) * facade.c + (end[1] - facade.y) * facade.s
outer = F(*P[3], atan2(end[1] - P[3][1], end[0] - P[3][0]))
# The bow climbs from the horizontal shadow joint. Round holes continue
# over the spandrels and around the break in the outer screen.
left, right = 4.419, 14.73
for a, b, n in [(0, left, 6), (right, length, 5)]:
    punch(outer, a, b, 4.152, H, n, 43, 0.026)
punch(outer, left, right, 4.152, 10.214, 14, 8, 0.026)
punch(outer, left, right, 28.452, H, 14, 10, 0.026)
for a, b in [(left, left + 0.221), (right - 0.221, right)]:
    wall(outer, a, b, edge, 10.216, 28.452, 0.047, 1.55)
for z in [10.144, 28.511]:
    box(outer, "Wall", edge, (left + right) * 0.5, 0.852, z, right - left, 1.779, 0.158)
wall(outer, left, right, 0x283943, 10.178, 28.524, 1.554, 0.307)
for k in range(17):
    z = 10.523 + k * 1.048
    box(outer, "Iron", 0x404650, (left + right) * 0.5, 0.982, z, right - left, 0.907, 0.137)
# Lay curved, clipped courses of brushed aluminium around a narrow blue
# ribbon. The two covers have an 8 cm deep reveal next to the glass.
span = 18.24


def bow(t):
    return 0.271 - 3.973 * (1 - (t * 2 - 1) ** 2) ** 0.744


for n in range(64):
    a = n / 64
    b = (n + 1) / 64
    ya, yb = bow(a), bow(b)
    za, zb = 10.21 + a * span, 10.21 + b * span
    length1 = hypot(yb - ya, zb - za)
    tilt = atan2(ya - yb, zb - za)
    midY, midZ = (ya + yb) * 0.5, (za + zb) * 0.5
    for x in [7.655, 11.398]:
        box(
            outer,
            "Iron",
            0xA1A6B0 if n % 4 else 0x959BA6,
            x,
            midY,
            midZ,
            2.779,
            0.22,
            length1 + 0.027,
            0,
            tilt,
        )
        pane(outer, "Wall", 0x686F7A, x, ya - 0.118 * cos(tilt), za - 0.118 * sin(tilt), 2.778, 0.024, tilt)
    box(outer, "Lacquer", 0x206083, 9.525, midY + 0.044, midZ, 0.995, 0.101, length1 + 0.019, 0, tilt)
    if n % 4 == 0:
        box(outer, "Iron", 0x403F3E, 9.524, ya - 0.074, za, 0.998, 0.131, 0.047, 0, tilt)
# Two projecting stone fins and a perforated wall at the foot of the
# aluminium bow. Leave the holes open against a deep backing, as in
# the low-angle view from the park.
f, l = frame(5)
for j in (4, 6):
    g, d = frame(j)
    wall(g, 0, d, brown, -0.201, 10.214, 0.036, 0.175)
    small_joints(g, 0, d, 0.05, 10.149, 0.032, 3, 4)
wall(f, 0, l, 0x564C44, -0.2, 3.277, 0.316, 0.439)
wall(f, 0, 0.299, brown, -0.2, 10.21, 0.168, 0.362)
wall(f, l - 0.304, l, brown, -0.2, 10.21, 0.168, 0.362)
punch(f, 0.284, l - 0.279, 3.241, 10.215, 12, 13, 0.518)
for axis in [1.617, l - 1.619]:
    wall(f, axis - 0.337, axis + 0.337, 0xAC855E, -0.19, 10.563, 0.024, 0.706, "Wall", 0.011)
    small_joints(f, axis - 0.335, axis + 0.335, 0.039, 10.523, 0.022, 1, 7)
    box(f, "Wall", 0x735E4B, axis, 0.394, 10.56, 0.676, 0.736, 0.064, 0.008)
# The projection has its own shadow closure below the bow. The remaining
# top cannot expose the sky even at an oblique eye level.
box(f, "Wall", 0x796452, l / 2, 2.319, 10.159, l, 3.676, 0.112)
for j in range(14):
    box(f, "Iron", 0x45382B, l / 2, 0.269, 0.587 + 0.165 * j, l - 0.418, 0.128, 0.048)
for u in [0.617, 3.242, 5.81]:
    box(f, "Iron", 0x5B514C, u, 0.247, 1.668, 0.077, 0.122, 3.211)
box(f, "Iron", 0x504942, l / 2, 0.19, 3.142, l - 0.4, 0.245, 0.206)

for i in (0, 1):
    g, d = frame(3 if i == 0 else 7)
    wall(g, 0, d, travertine, 3.09, 4.158, 0.023, 0.286)
    wall(g, 0, d, 0x474039, -0.2, 3.123, 0.294, 0.29)
    small_joints(g, 0, d, 3.17, 4.144, 0.021, 6, 1)
    for at in (0.299, d - 0.44):
        wall(g, at - 0.271, at + 0.271, brown, -0.207, 3.242, 0.019, 1.281, "Wall", 0.009)
    dark_pane(g, 0.626, d - 0.712, 0.128, 0.043, 3.096, 0x344043, 2)
# East-facing bank of azure windows. The north and west returns have
# fewer openings. Use actual sills and mullions rather than a tiled pane.
section("03  Turquoise side glazing · theatre avenue")
for j in [8, 11]:
    g, d = frame(j)
    if j == 8:
        lft, rgt = 1.118, d - 1.832
    else:
        lft, rgt = 2.067, d - 1.374
    for a, b in [(0, lft), (rgt, d if j == 8 else d - 1.372)]:
        if b - a < 0.061:
            continue
        wall(g, a, b, travertine, -0.211, H, 0.04, 0.56)
        small_joints(g, a, b, 0.05, H, 0.029, 2, 13)
    n = 3
    w = (rgt - lft) / n
    for k in range(n):
        x0 = lft + k * w
        x1 = x0 + w
        a = x0 + 0.296
        b = x1 - 0.256
        tint = [0x21718A, 0x265273, 0x376C7D][k] if j == 8 else 0x3D5455
        wall(g, a - 0.153, b + 0.112, 0x534F4B, -0.22, 1.169, 0.162, 0.361, "Iron")
        dark_pane(g, a, b, 0.262, 1.09, 4.147, tint, 2)
        dark_pane(g, a, b, 0.238, 4.177, 24.857, tint, 14)
        wall(g, a, b, 0x9D806A, 24.857, H, 0.289, 0.336)
        small_joints(g, a, b, 24.861, H, 0.281, 1, 5)
        for x in (x0, x1) if k == 0 else (x1,):
            wall(g, x - 0.322, x + 0.322, sides[(k + 1) % 5], -0.221, H, 0.013, 0.702, "Wall", 0.01)
            small_joints(g, x - 0.322, x + 0.322, 0.137, H, 0.005, 1, 13)
    # Brushed stainless rain lip, warm lamps at the foot of the building.
    box(g, "Iron", metal, (rgt + lft) / 2, -0.231, 4.106, rgt - lft + 0.789, 1.033, 0.169, 0.008)
    for k in range(n):
        light(g, lft + (k + 0.5) * w, -0.498, 4.007, 4)
rear, d = frame(9)
wall(rear, 0, d, 0x977F6B, -0.211, H, 0.028, 0.323)
small_joints(rear, 0, d, 0.052, H, 0.02, 28, 11)
for level in range(1, 9):
    for j in range(10):
        pane(rear, "Lacquer", 0x394649, 3.7 + j * 3.566, 0.006, level * 3.71 + 1.82, 2.46, 1.92)
# Slightly recessed west emergency door and equipment access grilles.
wall(rear, 5.409, 8.813, 0x6E7170, 0.001, 2.871, -0.068, 0.143, "Iron")
for k in range(17):
    box(rear, "Iron", 0x3F3A37, 7.012, -0.082, 0.731 + k * 0.081, 2.714, 0.029, 0.036)


section("04  West visitor vestibule and grille")
# Small projecting wing 851c4869. Lettered canopy, steel tension bars,
# exposed folding grilles and circular glazing with local paper notices.
foyer, _ = frame(1)
x = 5.34
box(foyer, "Iron", 0xAFAEA4, x, -1.843, 2.938, 7.115, 3.83, 0.296, 0.017)
box(foyer, "Iron", 0x4B4946, x, -1.81, 2.788, 7.003, 3.718, 0.047)
for off in [-2.958, -1.599, 0, 1.599, 2.958]:
    box(foyer, "Iron", 0x262626, x + off, -1.848, 2.757, 0.017, 3.685, 0.017)
for side in [-1, 1]:
    xc = x + 3.233 * side
    rod(foyer, "Iron", metal, (xc, -3.273, 3.04), (xc, 0.03, 5.732), 0.048, 10)
    rod(foyer, "Iron", metal, (xc, -0.067, 5.732), (xc, 0.156, 5.732), 0.141, 14)
    for z in (3.221, 5.521):
        t = (z - 3.04) / 2.692
        rod(
            foyer,
            "Iron",
            stile,
            (xc, -3.273 + 3.303 * t, z),
            (xc, -3.273 + 3.303 * (t + 0.046), z + 0.122),
            0.066,
            12,
        )
    light(foyer, x + side * 2.285, -2.763, 2.755, 21)
# Recessed rounded inner doors under a shallow elliptical hood.
rad = 2.006
for j in range(20):
    t = ((j + 0.5) / 20 - 0.5) * pi
    g = foyer.at(x + rad * sin(t), -0.666 - rad * cos(t), t)
    w = 2 * rad * tan(pi / 40)
    pane(g, "Glass", 0xA6B8C1, 0, 0.004, 1.416, w, 2.695)
    if j % 3 == 1:
        box(g, "Iron", metal, -w * 0.49, 0.016, 1.408, 0.031, 0.068, 2.746)
    for z in [0.094, 2.686]:
        box(g, "Iron", metal, 0, 0.005, z, w + 0.019, 0.09, 0.113)
    if j in (7, 13):
        box(g, "Iron", stile, 0, 0.005, 1.394, 0.041, 0.105, 2.675)
    if j in (4, 6, 8, 9, 10, 12, 14, 15):
        sign(g, "notice" + str(j % 4), 0, 0.001, 0.791, 0.259, 0.356)
    if j in (6, 10, 13):
        sign(g, "inward" if j == 10 else "notice1", 0, 0.001, 1.876, 0.255, 0.298)
    if j in (8, 11):
        box(g, "Iron", metal, 0, -0.108, 1.243, 0.026, 0.032, 0.491, 0.005)
for i in (-1, 1):
    wall(foyer, x + i * 1.887 - 0.531, x + i * 1.887 + 0.531, 0x525353, 0.003, 2.683, -0.837, 0.942)
    light(foyer, x + i * 0.724, -1.27, 2.735, 31)
# Set a darker pair of inner doors and an unmanned notice display a
# little behind the curved glass. No cut-through into the office block.
wall(foyer, x - 1.774, x + 1.774, 0x232E32, 0, 2.764, -0.177, 0.148)
for k in range(12):
    box(foyer, "Iron", 0x414944, x - 1.56 + k * 0.284, -0.221, 1.434, 0.023, 0.077, 2.63)
window(foyer, x - 1.562, x + 1.562, 4, -0.361, 0.036, 2.655, stile, 0, 0, 0x485F5F)
for d in [-1, 1]:
    box(foyer, "Iron", metal, x + d * 0.063, -0.435, 1.174, 0.028, 0.127, 0.941, 0.005)
    box(foyer, "Iron", 0x4C4E4E, x + d * 1.511, -0.484, 1.72, 0.127, 0.067, 1.043, 0.016)
    box(foyer, "Iron", 0x585651, x + d * 1.923, -0.245, 2.185, 1.27, 0.145, 0.63)
plaque(foyer, "desk", x + 1.155, -0.514, 1.898, 0.559, 0.787, "Print", stile, 0.073)
for j in range(2):
    box(foyer, "Glow", 0xFCE5C1, x + (-0.535 + j * 1.07), -0.956, 2.743, 0.852, 0.084, 0.038)
for k in range(6):
    box(foyer, "Iron", 0x302E2C, x - 2.75 + k * 1.104, -1.734, 2.757, 0.014, 3.427, 0.012)
for k in range(4):
    box(foyer, "Iron", 0x302E2C, x, -0.264 - k * 0.982, 2.75, 7.012, 0.013, 0.013)
box(foyer, "Wall", 0x8A7462, x, -1.626, -0.066, 7.071, 3.364, 0.177)
for k in range(5):
    box(foyer, "Iron", 0x67635F, x, -0.363 - k * 0.673, 0.024, 7.061, 0.014, 0.004)
box(foyer, "Wall", 0x4E4540, x, -2.987, 0.034, 2.414, 0.744, 0.021, 0.004)
for k in range(14):
    box(foyer, "Wall", 0x5A514B, x, -2.687 - k * 0.046, 0.046, 2.394, 0.016, 0.003)

for k in range(7):
    box(foyer, "Iron", 0x686562, x - 2.426 + k * 0.81, -1.715, 0.025, 0.008, 3.236, 0.004)
plaque(foyer, "revenue", x, -3.77, 2.936, 1.376, 0.233, "Print", metal, 0.055)
wall(foyer, 1.897, 2.258, 0x797A74, -0.196, 2.762, -3.225, 0.278, "Iron", 0.022)
plaque(foyer, "address", 2.074, -3.242, 1.485, 0.221, 2.035, "Print", 0x787778, 0.045)
# Rolled grille at the south jamb.
for i in range(8):
    a = 8.142 + i * 0.081
    box(foyer, "Iron", metal, a, -3.075, 1.398, 0.037, 0.354, 2.721, 0.003)
    for j in range(5):
        bar(
            foyer,
            "Iron",
            0x858582,
            (a, -3.261, 0.14 + j * 0.507),
            (a + 0.079, -3.261, 0.616 + j * 0.507),
            0.015,
        )
for z in (0.117, 1.307, 2.636):
    box(foyer, "Iron", stile, 8.453, -3.269, z, 0.632, 0.043, 0.068)
# Extend the exposed folding gate and its guide to the wall behind it.
for i in range(4):
    box(foyer, "Iron", stile, 8.453, -2.93 + i * 0.036, 1.41, 0.447, 0.024, 2.735)
# Folded metal return lining at the sides, bronze rails at ankle height.
for i in (-1, 1):
    a = x + i * 2.144
    box(foyer, "Iron", 0x474948, a, -0.819, 0.16, 0.615, 0.096, 0.189)
    for j in range(4):
        box(foyer, "Iron", 0x434440, a - 0.243 + 0.165 * j, -0.831, 1.391, 0.017, 0.073, 2.413)

# Leave a continuous 1.64 m to the inner door. Offset a single easel to
# one side and a wheeled umbrella stand to the other, inside the glass.
desk = foyer.at(x - 1.075, -1.313, 0.246)
plaque(desk, "notice2", 0, -0.026, 1.125, 0.457, 0.662, "Print", 0x706A65, 0.032, 0.012)
for j in [-1, 1]:
    box(desk, "Iron", steel, 0.183 * j, 0.002, 0.443, 0.025, 0.028, 0.779)
    box(desk, "Iron", steel, 0.183 * j, 0.012, 0.042, 0.056, 0.277, 0.039)
    box(desk, "Iron", metal, 0.183 * j, -0.036, 1.478, 0.057, 0.031, 0.027)
box(desk, "Iron", steel, 0, 0.009, 0.492, 0.391, 0.023, 0.026)
g = foyer.at(x + 1.096, -1.49, -0.168)
for i in [-1, 1]:
    for j in [-1, 1]:
        rod(
            g,
            "Iron",
            dark,
            (i * 0.192 - 0.014, j * 0.097, 0.06),
            (i * 0.192 + 0.014, j * 0.097, 0.06),
            0.037,
            10,
        )
        box(g, "Iron", metal, i * 0.192, j * 0.097, 0.335, 0.024, 0.024, 0.541)
    box(g, "Iron", steel, 0, i * 0.097, 0.592, 0.406, 0.025, 0.027)
box(g, "Iron", 0x514F4C, 0, 0, 0.113, 0.452, 0.249, 0.032, 0.007)
for i in range(7):
    box(g, "Iron", metal, (i - 3) * 0.064, 0, 0.592, 0.013, 0.193, 0.023)
for j in (0, 2, 5):
    # Hook and folded sleeve are separate; shafts stop in the drip tray.
    a = (j - 2.5) * 0.064
    rod(g, "Iron", stile, (a, 0, 0.122), (a, 0, 0.862), 0.008)
    rod(g, "Twill", [0x3F4D54, 0x364043, 0x7A725E][j % 3], (a, 0, 0.219), (a, 0, 0.759), 0.014, 8, tip=0.031)
    for i in range(7):

        def p(m):
            return (a, 0.041 * (1 - cos(m * pi / 7)), 0.862 + 0.041 * sin(m * pi / 7))

        rod(g, "Iron", dark, p(i), p(i + 1), 0.011, 6)
# Twin tracks and safety strips follow the actual curvature of the door.
for j in range(20):
    t = ((j + 0.5) / 20 - 0.5) * pi
    g = foyer.at(x + rad * sin(t), -0.666 - rad * cos(t), t)
    for y in [-0.062, 0.059]:
        box(g, "Iron", stile, 0, y, 0.042, 0.316, 0.029, 0.021)
    for h in (1.282, 1.297):
        box(g, "Iron", 0xD6D4B9, 0, 0.001, h, 0.279, 0.003, 0.008)
    if j in (5, 14):
        plaque(g, "notice2", 0, -0.009, 1.481, 0.234, 0.307, "Print", stile, 0.011, 0.005)
    if j in (8, 11):
        for h in (1.066, 1.443):
            rod(g, "Iron", metal, (0, -0.108, h), (0, 0.018, h), 0.029, 10)
    if j in (9, 10):
        sign(g, "inward", 0, 0.001, 1.529, 0.229, 0.152)
# Door drive, rail cover, rubber seals and a second semicircular header.
for j in range(20):
    t = ((j + 0.5) / 20 - 0.5) * pi
    g = foyer.at(x + rad * sin(t), -0.666 - rad * cos(t), t)
    box(g, "Iron", 0x858584, 0, 0, 2.645, 0.357, 0.31, 0.198, 0.003)
    box(g, "Iron", 0x312E2E, 0, -0.037, 2.537, 0.32, 0.065, 0.024)
    if j % 3 == 0:
        box(g, "Iron", steel, 0, -0.162, 2.62, 0.039, 0.017, 0.093)
box(foyer, "Iron", 0x303335, x, -2.832, 2.581, 0.315, 0.076, 0.067, 0.018)
box(foyer, "Lacquer", 0x18302F, x, -2.881, 2.585, 0.114, 0.042, 0.037, 0.007)

section("05  East wing · equipment and covered recess")
# Narrow footprint da811957, seen obliquely from the park. Vertical fins
# screen the plant, not a shopfront. No intrusion onto the public walk.
r, _ = frame(2)
box(r, "Wall", brown, 4.848, -1.332, 1.592, 9.176, 2.736, 3.106, 0.01)
box(r, "Iron", 0x665A52, 4.8, -1.413, 3.141, 9.244, 2.971, 0.127)
for k in range(2):
    a = 1.153 + k * 3.773
    wall(r, a, a + 3.414, dark, 0.331, 2.919, -2.738, 0.078)
    for j in range(31):
        box(r, "Iron", 0x786F66, a + 0.077 + j * 0.108, -2.752, 1.626, 0.057, 0.094, 2.52)
# Recess at the south end, steel risers, textured skirting and a small light.
endcap = O.at(16.77, 0.241)
plaque(endcap, "address", 0.224, -0.025, 1.52, 0.182, 1.961, "Print", 0x51514B, 0.411)
wall(endcap, 0.409, 2.051, 0x474A47, 0.11, 2.775, 0.041, 0.39)
box(endcap, "Iron", 0x94928C, 1.231, 0.067, 1.543, 0.087, 0.197, 2.31)
for k in range(0, 16, 3):
    box(endcap, "Iron", 0x6E7176, 1.213, -0.003, 0.37 + k * 0.136, 1.552, 0.1, 0.101)
window(endcap, 0.435, 2.026, 2, -0.052, 0.19, 2.789, stile)
light(endcap, 1.286, -0.166, 2.806, 21)
# Projection 8d1c0565 on the narrow eastern service pavement.
g, _ = frame(8)
wall(g, 11.16, 14.474, 0x787372, -0.196, 2.885, -1.497, 1.792, "Iron", 0.019)
for k in range(13):
    box(g, "Iron", 0x46454B, 12.709, -1.517, 0.544 + k * 0.093, 2.468, 0.067, 0.047)
wall(g, 11.021, 14.59, 0xB3AFA8, 2.826, 2.923, -1.61, 2.012, "Iron")
