"""Ippei Building and the Ikebukuro Randoseru shop, Nishi-Ikebukuro 3-29-14.

The surveyed five-sided lot separates the front door (O), the short return
with a display window (R) and the alley (A). The square plan beyond that
corner follows the party walls (D). All dimensions in metres.
"""

from math import cos, sin, pi, atan2
from random import Random

from architecture import (
    H,
    W,
    frame,
    wall,
    light,
    window,
    entry,
    blade,
    drainage,
    plaque,
    vent,
    seal,
    staff,
    day,
)
from model import (
    O,
    add,
    box,
    bar,
    rod,
    turn,
    ellipse,
    grid,
    letters,
    pane,
    section,
    set_finish,
    sign,
    site,
    source,
)
from kaname_south import casing, curves, run, sandwich, slab, tube
from ribbon import Ribbon
from service_tools import receipt, pinpad


R, rw = frame(1)
A, aw = frame(2)
D = A.at(aw, 0, pi / 2)
views = {
    "front": ((15.21, -23.6, 1.89), (1.91, 2.91, 10.99), 51),
    "corner": ((11.76, -10.2, 1.77), (4.89, 0.58, 2.12), 38),
    "detail": ((3.72, -3.43, 1.634), (3.36, 1.12, 1.764), 65),
    "inside": (D(4.22, -1.72, 1.514), D(4.24, 5.66, 1.132), 65),
    "swatch": (D(4.628, 0.232, 1.407), D(4.47, 3.08, 1.176), 52),
    "case": (R(1.04, -1.81, 1.53), R(1.93, 0.39, 1.23), 60),
    "colour": (D(2.707, 4.74, 1.323), D(0.181, 3.12, 1.323), 50),
    "lane": (A(1.74, -8.44, 1.978), A(7.21, 0.57, 2.44), 56),
    "pub": (A(1.19, -3.43, 1.57), A(1.69, 0.72, 1.81), 44),
    "noren": (A(0.657, -1.014, 1.436), A(1.576, 1.502, 0.429), 57),
}
set_finish("Iron", roughness=0.294, metallic=0.64)
set_finish("Lacquer", roughness=0.302, metallic=0.14)
set_finish("Oak", roughness=0.368)
set_finish("Glass", roughness=0.079, metallic=0.022)
set_finish("Object", roughness=0.306, metallic=0.084)
irregular = Random(3_29_14)

pearl, white, cream, sand = 0xE3DCCF, 0xEEEDE5, 0xE7D8B8, 0xC2AD8B
brass, silver, smoke, onyx = 0xB99154, 0xC5C3BC, 0x444546, 0x231F20
mahogany, ochre, maple, beech = 0x5B2E1E, 0x9E5022, 0xAD6932, 0xD49C58
ink, trim, blue, gilt = 0x343444, 0x62413B, 0x133263, 0xD6AA63
navy, ruby, lemon = 0x1B2548, 0xB01F2A, 0xFBD831
floor = 0.063
soffit = 2.775
head = 3.708

# Perimeter and skewed transoms. The old leasing images show a different
# advertisement on 3F. Use the dark bronze rhythm from the 2026 parking view.
section("01 · Bronze curtain wall, shadow boxes and rear stairs")
outline = site["outline"]
slab(O, outline, head - 0.115, head, 0x4E3935)
slab(O, outline, H - 0.186, H, 0x827973)
for i in (2, 3):
    f, w = run(outline[i], outline[i + 1])
    wall(f, 0, w, 0x938D85, -0.20, H, 0.001, 0.124)

# The east face changes from a concrete stair core to a narrow curtain wall.
facades = ((A, 6.31, aw, 7), (O, 0, W, 5), (R, 0, 3.89, 4))
rise = (H - head) / 6
bronzes = (0x553433, 0x5B3E37, 0x563A37, 0x533732)
glazing = (0x373A44, 0x424551, 0x494A53, 0x353841, 0x4E4F58)
for f, a, b, bays in facades:
    span = (b - a) / bays
    wall(f, a, b, 0x2C2326, head, H - 0.012, 0.067, 0.112)
    for j in range(6):
        z = head + j * rise
        box(f, "Iron", 0x342728, (a + b) / 2, 0.013, z + 1.283, b - a, 0.104, 0.043)
        box(f, "Iron", 0x271F21, (a + b) / 2, 0.017, z + rise - 0.022, b - a, 0.069, 0.036)
        for i in range(bays):
            x = a + (i + 0.5) * span
            pane(f, "Lacquer", irregular.choice(bronzes), x, 0.018, z + 0.632, span - 0.027, 1.254)
            shade_tone = irregular.choice(glazing)
            pane(
                f,
                "Upper_Wall" if j in (0, 2, 4) else "Wall",
                shade_tone,
                x,
                0.014,
                z + (rise + 1.284) / 2,
                span - 0.035,
                rise - 1.308,
            )
            if j in (0, 2, 4) and not (j == 4 and i == 1):
                length = irregular.choice((0.248, 0.74, 1.27, 1.746))
                pane(f, "Wall", 0x76737A, x, 0.006, z + rise - 0.053 - length / 2, span - 0.082, length)
                for k in range(round(length / 0.141)):
                    pane(f, "Wall", 0x5D5960, x, 0.002, z + rise - 0.104 - k * 0.138, span - 0.084, 0.009)
            elif j == 1 and i % 2:
                pane(f, "Wall", 0x2C2A33, x, 0.002, z + 1.711, span - 0.069, 0.041)
            if j == 0 and i in (0, 1) and f is R:
                plaque(f, "koffice", x, -0.008, z + 1.716, span * 0.73, 0.317, "Print", white, 0.021, 0.01)
    for i in range(bays + 1):
        x = a + span * i
        box(f, "Iron", 0x342324, x, 0.006, (H + head) * 0.5, 0.074, 0.167, H - head)
        box(f, "Lacquer", 0x71524B, x, -0.083, (H + head) * 0.5, 0.031, 0.021, H - head)
    box(f, "Iron", 0x403135, (a + b) * 0.5, 0.005, H - 0.067, b - a, 0.182, 0.093)

wall(R, 3.89, rw, pearl, head, H, 0.003, 0.147)
for j in range(6):
    z = head + j * rise
    for f, a, b in ((R, 3.907, rw - 0.052), (A, 0.111, 2.523)):
        wall(f, a, b, 0x52504D, z + 0.695, z + rise - 0.10, -0.008, 0.066)
        wall(f, a, b, 0xBEBBB4, z, z + 0.708, -0.039, 0.121)
        box(f, "Iron", 0x9A9992, (a + b) / 2, -0.046, z + 0.71, b - a, 0.173, 0.054)
    # Inset open escape stairs, landing lip and narrow awning windows.
    wall(A, 0, 6.318, 0xC6C5BC, z, z + rise, 0.025, 0.178)
    wall(A, 2.523, 6.319, 0xCECDC5, z + 0.026, z + rise - 0.028, -0.006, 0.126)
    x = 4.549
    framed_z = z + 1.622
    casing(A, x, -0.035, framed_z, 0.721, 0.442, 0x8D918E, 0.035, 0.072)
    pane(A, "Wall", 0x545862, x, -0.042, framed_z, 0.67, 0.392)
    box(A, "Iron", 0x70787A, x, -0.146, framed_z + 0.072, 0.689, 0.295, 0.048, pitch=0.479)
    vent(A, x - 0.606, -0.041, framed_z, 0.225, 0.18, 4)
    for x in (0.487, 2.196):
        box(A, "Iron", 0x686863, x, -0.026, z + 0.883, 0.032, 0.052, 0.364)
    box(A, "Iron", 0x91908A, 1.307, -0.033, z + 1.032, 1.854, 0.049, 0.047)
drainage(A, 0.083, -0.069, H - 0.31, 0.044)

# Double skin lower apron. There is no straight storefront cutting through
# the sharp corner. Each tile post ends on the centre line of its own pier.
section("02 · Fixed apron, tile returns and aluminium head")
slab(O, outline, -0.21, 0.038, 0x706966)
slab(O, outline, soffit, head - 0.154, white)
slab(D, [(0, 0), (4.775, -3.574), (8.770, -1.413), (8.731, 8.87), (0, 8.87)], 0.038, floor, ochre)
# Narrow maple floorboards clipped at the two angles of the glass.
for i in range(51):
    x = 0.146 + 0.166 * i
    y0 = max(-0.749 * x, -3.58 + 0.534 * (x - 4.774)) + 0.963
    n = 3 if y0 > 0.01 else 4
    points = (
        [y0] + [y0 + (8.80 - y0) * (j + irregular.uniform(-0.26, 0.26)) / n for j in range(1, n)] + [8.80]
    )
    for a, b in zip(points, points[1:]):
        box(
            D,
            "Oak",
            irregular.choice((0xC78840, 0xCA8339, 0xCB873D, 0xD18B46)),
            x,
            (a + b) / 2,
            0.058,
            0.165,
            b - a - 0.001,
            0.012,
            grain={"along": "y", "scale": (0.74, 2.9)},
        )
for f, a, b in ((O, 0.041, W - 0.031), (R, 0.031, rw - 0.016), (A, 6.31, aw - 0.033)):
    w = b - a
    box(f, "Wall", 0x998D77, (a + b) / 2, 0.425, 0.053, w, 0.845, 0.024)
    count = round(w / 0.237)
    for i in range(count):
        for j in range(4):
            box(
                f,
                "Wall",
                irregular.choice((0xD6C29B, 0xD9C6A6, 0xD5C29F)),
                a + w * (i + 0.5) / count,
                0.108 + j * 0.211,
                0.061,
                w / count - 0.006,
                0.205,
                0.014,
            )
    box(f, "Iron", silver, (a + b) / 2, 0.013, 0.034, w, 0.022, 0.061)
band = Ribbon([0, 1])
for z, top, y, d, col, mat in (
    (soffit - 0.018, soffit + 0.119, -0.138, 0.651, silver, "Iron"),
    (soffit + 0.028, soffit + 0.093, -0.146, 0.033, 0xEEE5D4, "Glow"),
    (soffit + 0.119, head - 0.039, -0.096, 0.276, 0x777F92, "Lacquer"),
    (soffit + 0.119, soffit + 0.141, -0.109, 0.026, 0xE3DDCE, "Iron"),
    (head - 0.044, head, -0.131, 0.238, 0xB7BBC3, "Iron"),
):
    band.band(z, top, col, y, d, mat)
    wall(A, 6.306, aw + 0.044, col, z, top, y + 0.001, d, mat)
for f, a, b in ((A, 6.31, aw), (O, 0, W), (R, 0, rw)):
    for j in range(1, 3):
        box(f, "Iron", 0x434751, a + (b - a) * j / 3, -0.094, 3.28, 0.012, 0.012, 0.763)
letters(O, "KANDAYA", 2.887, -0.146, 3.278, 3.201, 0.385, 0xF6F5ED, 0.065, "Letter")
for x in (0.663, 3.926):
    sign(R, "identity", x, -0.102, 2.979, 1.012, 0.114, "Lit")
sign(A, "identity", 7.021, -0.106, 2.978, 1.21, 0.151, "Lit")
blade(R, "blade", rw - 0.281, -0.423, 4.936, 0.711, 2.224, 0x3F302E)
for i in (1.36, 2.43, 3.94, 4.51):
    light(O, i, 0.448, soffit, 14, day, 0.066)
for i in (1.12, 2.52, 3.67):
    light(R, i, 0.396, soffit, 11, day, 0.056)


def pier(f, a, b, d):
    box(
        f,
        "Wall",
        0xD0B488,
        (a + b) * 0.5,
        0.079 + d / 2,
        1.394,
        b - a,
        d,
        2.758,
        wear={"floor": 0.065, "fade": 0.347, "strength": 0.31},
    )
    seal(f, a, b, 0.083, soffit, 0.079, 0x8E724C, 0.287, 0.055)
    for j in range(2):
        x = (a, b)[j]
        g = f.at(x, 0.08, (-1 if j == 0 else 1) * pi / 2)
        seal(g, 0 if j else -d, d if j else 0, 0.082, soffit, -0.002, 0x987951, 0.286, 0.055)
    box(f, "Iron", 0x9E886B, (a + b) / 2, 0.069, 0.082, b - a, 0.025, 0.05)


pier(O, 0.033, 0.759, 0.971)
pier(O, 4.783, W - 0.053, 0.998)
pier(R, 0.045, 0.674, 1.063)
pier(A, aw - 0.724, aw - 0.029, 0.763)
# Mitred sliver on both corners.
slab(O, [(4.96, 0.124), (W - 0.029, 0.021), (W + 0.409, 1.123), (4.94, 1.227)], 0.069, soffit, 0xC9AE7F)
for i in range(50):
    box(O, "Wall", 0x8C734E, W - 0.056, 0.075, 0.093 + i * 0.0536, 0.053, 0.013, 0.005)
for f, x in ((O, 4.918), (R, 0.51), (O, 0.60)):
    bar(f, "Wall", sand, (x, 0.061, 2.414), (x, 0.011, 2.813), 0.161, 0.149)
# Both leaves of the real door close on one flush sill. The
# mat ends just short of the pull bars.
window(O, 0.739, 2.412, 1, 0.842, 0.123, 2.748, silver)
entry(O, 2.392, 4.446, 0.843, 2.755, silver, False)
window(O, 4.436, 4.874, 1, 0.839, 0.112, 2.741, silver)
box(O, "Twill", 0x6D1326, 3.368, 0.42, 0.075, 2.252, 0.801, 0.013, 0.004)
sign(O, "sample", 1.429, 0.831, 1.624, 0.729, 0.594)
# An original freestanding schoolbag cut-out, two triangular side feet and
# front strap fill the lower-left pane without imitating the shop mascot.
for x in (1.261, 1.656):
    bar(O, "Iron", silver, (x, 0.908, 0.071), (x, 0.904, 0.605), 0.017)
    bar(O, "Iron", silver, (x, 1.091, 0.079), (x, 0.904, 0.405), 0.015)
box(O, "Wall", 0xFAFAEC, 1.457, 0.896, 0.533, 0.635, 0.039, 0.716, 0.077)
box(O, "Wall", blue, 1.457, 0.871, 0.55, 0.557, 0.031, 0.617, 0.048)
box(O, "Wall", ruby, 1.457, 0.849, 0.622, 0.541, 0.02, 0.433, 0.063)
tube(
    O,
    "Wall",
    white,
    [(1.317, 0.886, 0.876), (1.362, 0.886, 0.987), (1.549, 0.886, 0.987), (1.586, 0.886, 0.876)],
    0.028,
)
box(O, "Iron", gilt, 1.457, 0.837, 0.388, 0.087, 0.051, 0.156, 0.011)
sandwich(O, "stand", 4.627, 0.434, 0.068, 0.396, 0.854, onyx, angle=-0.199)
# The shorter west side combines a display window and a vertical poster.
window(R, 0.656, 4.091, 3, 0.271, 0.085, 2.753, white, slim=0.041)
wall(R, 4.106, rw, 0x595659, 0.06, soffit, 0.385, 0.132)
plaque(R, "commuter", 4.288, 0.149, 1.596, 0.461, 1.672, "Lit", 0xADAAA3, 0.263)
plaque(R, "school", 3.524, 0.303, 1.409, 1.127, 2.61, "Lit", 0xF1E9D4, 0.104)
box(R, "Iron", 0x2E3E48, 3.524, 0.277, 1.681, 0.803, 0.013, 0.522, 0.006)
plaque(R, "range", 3.524, 0.264, 1.679, 0.758, 0.451, "Lit", 0x18304B, 0.013, 0.005)
box(R, "Wall", lemon, 2.294, 0.986, 1.463, 1.36, 0.04, 2.531)
box(R, "Wall", 0x478CB4, 1.193, 0.984, 1.389, 0.868, 0.041, 2.613)
sign(R, "cart", 2.284, 0.963, 2.258, 1.035, 0.261)
for x in (1.16, 2.05, 2.712):
    light(R, x, 0.705, soffit, 22, day, 0.05)
source(R, 1.71, 0.324, 2.6, (1.87, 1.08, 0.48), 36, 1.98, (1, 0.91, 0.766), "West display")

# A section through the leather satchel follows the front gusset, lid,
# padded back and foot. Curving the flap over the top rather than beveling
# a solid block also gives the bags seen end-on an independent silhouette.
dark = (0x15202C, 0x251D24, 0x20242E, 0x342428, 0x353C4F, 0x152D45, 0x213948, 0x44281D)
bright = (
    0xD35479,
    0xB450AA,
    0xBA1E3B,
    0xF2BDCA,
    0x965EE3,
    0xC690DD,
    0x6844C6,
    0x89BEE6,
    0x7ED3CD,
    0x2A6EC8,
    0xECA241,
    0x86CEE8,
    0x954630,
    0xB2A1CC,
    0xC48992,
    0xF1CE91,
)
profile = [
    (-0.085, 0.016),
    (-0.089, 0.264),
    (-0.079, 0.299),
    (-0.049, 0.326),
    (-0.009, 0.338),
    (0.053, 0.338),
    (0.081, 0.324),
    (0.089, 0.301),
    (0.089, 0.023),
    (0.068, 0.004),
    (-0.058, 0.004),
]
flap = [
    (-0.103, 0.041),
    (-0.104, 0.073),
    (-0.101, 0.242),
    (-0.098, 0.277),
    (-0.086, 0.305),
    (-0.055, 0.336),
    (-0.012, 0.349),
    (0.049, 0.349),
    (0.078, 0.34),
    (0.091, 0.32),
]


def shelf_bag(f, c, number, edge, stitch):
    """Small stock pieces keep the folded lid, gussets and individual handle.

    The tiny stitches are one face each. Reserve the rolled piping, rivets,
    shoulder fittings and separate padded straps for front-facing samples.
    """
    seam = [
        (-0.094, 0.021),
        (-0.094, 0.259),
        (-0.079, 0.309),
        (-0.041, 0.331),
        (0.051, 0.331),
        (0.087, 0.309),
        (0.087, 0.028),
        (0.062, 0.006),
        (-0.047, 0.006),
    ]
    pts, faces = [], []
    n = len(seam)
    for i, (x, r) in enumerate(((-0.127, 0.956), (-0.114, 1), (0.114, 1), (0.127, 0.956))):
        pts.extend(f(x, y * r, 0.166 + r * (z - 0.166)) for y, z in seam)
        if i:
            for k in range(n):
                a, b = (i - 1) * n + k, (i - 1) * n + (k + 1) % n
                faces.append((a, a + n, b + n, b))
    faces.extend([tuple(range(n)), tuple(reversed(range(3 * n, 4 * n)))])
    add("Object", c, pts, faces, smooth=True)
    grid(
        "Lacquer",
        c,
        1,
        8,
        lambda u, v: f((2 * u - 1) * (0.127 if v else 0.115), *flap[round(v * 8)]),
        smooth=True,
    )
    # A strip of thread follows each sloping side. The flat face of a
    # clasp measures 19 mm. No box-shaped rear faces inside the lid.
    pane(f, "Fine", stitch, 0, -0.106, 0.073, 0.207, 0.004)
    pane(f, "Fine", gilt, 0, -0.106, 0.043, 0.041, 0.024)
    if number % 3 == 0:
        pane(f, "Fine", gilt, 0, -0.104, 0.195, 0.041, 0.016)
    for side in (-1, 1):
        h = f.at(side * 0.128, 0, side * pi / 2)
        pane(h, "Object", edge, 0, 0, 0.122, 0.148, 0.025)
        pane(h, "Object", edge, -0.041 * side, 0, 0.166, 0.009, 0.261)
        pane(h, "Fine", silver, 0.025 * side, -0.001, 0.122, 0.024, 0.022)
        add(
            "Fine",
            stitch,
            [
                f(side * x, y, z)
                for x, y, z in (
                    (0.111, -0.107, 0.065),
                    (0.114, -0.107, 0.065),
                    (0.114, -0.103, 0.266),
                    (0.111, -0.103, 0.266),
                )
            ],
            [(0, 1, 2, 3)],
        )
        add(
            "Object",
            edge,
            [
                f(side * x, y, z)
                for y, z in ((0.085, 0.039), (0.142, 0.237), (0.085, 0.299))
                for x in (0.054, 0.093)
            ],
            [(0, 1, 3, 2), (2, 3, 5, 4)],
        )
    tube(
        f,
        "Object",
        c,
        [(-0.057, 0.027, 0.343), (-0.036, 0.027, 0.377), (0.036, 0.027, 0.377), (0.057, 0.027, 0.343)],
        0.009,
        4,
    )


def bag(f, c, number, hero=False):
    """Bottom of feet = datum. At the front the flap overlaps the seams."""
    shade_c = [0x29273A, 0x332437, 0x421C20][number % 3] if c in dark else 0x80405D
    stitch = (0xA7BCEB, 0xEAA674, 0xD97258)[number % 3] if c in dark else 0xFFE3C7
    if not hero:
        return shelf_bag(f, c, number, shade_c, stitch)
    pts, faces = [], []
    n = len(profile)
    for i, (x, s) in enumerate(((-0.128, 0.945), (-0.116, 1), (0.116, 1), (0.128, 0.945))):
        pts.extend(f(x, y * s, 0.171 + s * (z - 0.171)) for y, z in profile)
        if i:
            for k in range(n):
                a, b = (i - 1) * n + k, (i - 1) * n + (k + 1) % n
                faces.append((a, a + n, b + n, b))
    faces.extend([tuple(range(n)), tuple(reversed(range(3 * n, 4 * n)))])
    add("Object", c, pts, faces, smooth=True)

    def skin(u, v):
        i = round(v * (len(flap) - 1))
        y, z = flap[i]
        dx = 0.127 if i else 0.115
        return f(
            dx * (u * 2 - 1), y - 0.005 * (1 - abs(2 * u - 1)) * (1 - v), z + 0.002 * v * (1 - abs(u * 2 - 1))
        )

    grid("Lacquer", c, 2, len(flap) - 1, skin, smooth=True)
    box(f, "Object", shade_c, 0, -0.087, 0.038, 0.219, 0.027, 0.013, 0.003)
    box(f, "Object", c, 0, -0.067, 0.033, 0.045, 0.059, 0.044, 0.003)
    box(f, "Fine", gilt, 0, -0.103, 0.037, 0.052, 0.009, 0.027, 0.002)
    # Two narrow edge bindings and a turned lower lip.
    for side in (-1, 1):
        grid(
            "Object",
            shade_c,
            1,
            len(flap) - 1,
            lambda u, v, s=side: f(
                s * ((0.127 if v else 0.115) - u * 0.004),
                flap[round(v * 9)][0] + u * 0.017,
                flap[round(v * 9)][1],
            ),
            smooth=True,
        )
        box(f, "Object", shade_c, 0.119 * side, 0, 0.008, 0.014, 0.134, 0.015)
        bar(f, "Fine", stitch, (0.112 * side, -0.106, 0.061), (0.112 * side, -0.101, 0.256), 0.0023)
        # Gusset divider and accent band visible on both sides.
        box(f, "Object", shade_c, 0.1286 * side, -0.046, 0.158, 0.006, 0.009, 0.247)
        box(f, "Object", shade_c, 0.130 * side, 0.012, 0.111, 0.009, 0.128, 0.031)
        box(f, "Fine", gilt, 0.135 * side, 0.023, 0.113, 0.005, 0.026, 0.026)
        box(f, "Fine", silver, 0.134 * side, 0.025, 0.238, 0.005, 0.029, 0.031)
        # The padded straps bridge the shoulder fitting and foot rings.
        sections = curves([(0.077, 0.306), (0.147, 0.359), (0.191, 0.122), (0.087, 0.051)], 6)
        for k, (a, b) in enumerate(zip(sections, sections[1:])):
            p = (0.071 * side, *a)
            q = (0.071 * side, *b)
            box(
                f,
                "Lacquer",
                c,
                0.071 * side,
                (a[0] + b[0]) / 2,
                (a[1] + b[1]) / 2,
                0.049 if k < 4 else 0.028,
                0.014,
                ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5 + 0.003,
                0.003,
                atan2(a[0] - b[0], b[1] - a[1]),
            )
        box(f, "Fine", silver, 0.072 * side, 0.098, 0.056, 0.039, 0.012, 0.026, 0.002)
        tube(f, "Fine", c, [(0.1272 * side, y - 0.002, z) for y, z in flap], 0.0037, 5)
        tube(
            f,
            "Iron",
            brass,
            [
                (0.134 * side, 0.023, 0.247),
                (0.143 * side, 0.025, 0.237),
                (0.143 * side, 0.024, 0.20),
                (0.136 * side, 0.023, 0.202),
            ],
            0.003,
            5,
        )
        for i in range(17):
            z = 0.069 + i * 0.012
            y = -0.107 + (z - 0.069) * 0.016
            pane(f, "Fine", 0xFFF3E6, 0.111 * side, y, z, 0.002, 0.0053)
        for y in (-0.055, 0.051):
            rod(f, "Fine", silver, (0.101 * side, y, 0), (0.101 * side, y, 0.01), 0.008, 6)
    # The handle is clear of the curved lid, including its two anchors.
    tube(
        f,
        "Object",
        c,
        [(-0.055, 0.034, 0.345), (-0.039, 0.034, 0.378), (0.039, 0.034, 0.378), (0.055, 0.034, 0.345)],
        0.008,
        6,
    )
    tube(
        f,
        "Fine",
        stitch,
        [
            (-0.11, -0.106, 0.067),
            (-0.103, -0.108, 0.056),
            (0, -0.113, 0.055),
            (0.103, -0.108, 0.056),
            (0.11, -0.106, 0.067),
        ],
        0.0018,
        5,
    )
    for x in (-0.082, 0.082):
        rod(f, "Iron", silver, (x, -0.119, 0.071), (x, -0.104, 0.071), 0.007, 8)
    if number % 2:
        for k in range(5):
            a = 2 * pi * k / 5
            x, z = 0.071 + 0.011 * cos(a), 0.121 + 0.011 * sin(a)
            rod(f, "Fine", stitch, (x, -0.114, z), (x, -0.103, z), 0.006, 7)
    if number % 2 == 0:
        box(f, "Fine", stitch, 0, -0.108, 0.081, 0.193, 0.005, 0.004)
    box(f, "Fine", gilt, 0, -0.109, 0.203, 0.039, 0.006, 0.018, 0.003)
    box(f, "Fine", shade_c, 0, -0.113, 0.203, 0.024, 0.003, 0.006)


section("03 · Street windows, ledges and individual samples")
for i, (x, z, c) in enumerate(
    (
        (1.142, 0.336, blue),
        (1.142, 1.077, 0xD27836),
        (2.06, 0.67, ruby),
        (2.661, 0.356, 0x632C73),
        (2.662, 1.34, navy),
    )
):
    box(R, "Iron", silver, x, 0.689, z - 0.093, 0.035, 0.58, 0.033)
    box(R, "Wall", white, x, 0.685, z - 0.017, 0.49, 0.55, 0.034, 0.005)
    box(R, "Iron", silver, x, 0.85, z - 0.036, 0.067, 0.241, 0.04)
    bar(R, "Iron", silver, (x, 0.927, z - 0.213), (x, 0.548, z - 0.036), 0.027)
    bag(R.at(x, 0.661, (-1 if i % 2 else 1) * 0.42, z), c, i, True)
    plaque(R, "tag", x + 0.127, 0.384, z + 0.046, 0.141, 0.075, "Tag", trim, 0.022, 0.005)
# Alley window, carved stiles and four levels of real merchandise facing east.
window(A, 7.221, aw - 0.674, 5, 0.221, 0.396, soffit, 0xAFA694)
wall(A, 7.143, aw - 0.522, pearl, 0.057, 0.37, 0.135, 0.238)
box(A, "Iron", silver, 10.51, 0.148, 0.381, 6.708, 0.194, 0.038)
for i in range(5):
    x = 7.55 + 1.282 * i
    box(A, "Oak", maple, x, 0.731, 1.53, 0.072, 0.653, 2.239)
    for j in range(3):
        z = 0.471 + j * 0.674
        box(A, "Oak", ochre, x + 0.541, 0.724, z - 0.037, 1.00, 0.474, 0.071, 0.004)
        box(A, "Iron", silver, x + 0.541, 0.481, z - 0.021, 0.981, 0.011, 0.012)
        for k in (0, 1):
            if (i + j + k) % 7 == 1:
                continue
            c = (bright if i % 2 else dark)[(i + j * 2 + k) % 8]
            bag(A.at(x + 0.321 + k * 0.407, 0.672, 0.052 * (-1) ** i, z), c, i + j + k)
    box(A, "Glow", 0xFFE8C8, x + 0.543, 0.548, 2.632, 0.909, 0.054, 0.041)
    if i % 2 == 0:
        source(
            A, x + 0.544, 0.389, 2.533, (x + 0.543, 0.823, 0.495), 29, 0.76, (1, 0.856, 0.67), "Window pelmet"
        )
# Central wall break behind glass at the shop end.
pier(A, 6.23, 7.23, 0.742)
box(A, "Oak", maple, 10.555, 1.013, 1.41, 6.411, 0.075, 2.079)
plaque(A, "range", 10.553, 0.896, 2.373, 1.378, 0.684, "Print", pearl, 0.11)

section("04 · Oak display walls, long mirror and fitting passage")
# The double window rack has a back usable from the fitting floor.
wall(D, 8.491, 8.713, white, 0.064, soffit, -1.256, 9.762)
wall(D, 0.029, 8.728, white, 0.064, soffit, 8.398, 0.151)
wall(D, 0.063, 8.636, pearl, 2.445, 2.736, 8.226, 0.249)
wall(D, 0.042, 1.057, white, 0.063, soffit, 6.349, 2.089)
for x in (1.085, 8.353):
    box(D, "Oak", mahogany, x, 4.015, 0.131, 0.047, 7.543, 0.139)
staff(D, 6.983, 7.981, 8.339, 0x4A3023, 2.18, None)
plaque(D, "koffice", 7.49, 8.316, 1.761, 0.274, 0.076, "Tag", brass, 0.009, 0.002)


def display(f, n, cols, colours, offset=0, glazed=False, hero=False):
    # The shop alternates open wood cubbies and backlit translucent ledges.
    span = 0.928
    w = span * n
    box(
        f, "Wall" if glazed else "Oak", 0xC7CB99 if glazed else 0x693816, w / 2, 0.341, 1.288, w, 0.052, 2.424
    )
    box(f, "Oak", 0x81452C, w / 2, 0.152, 0.151, w, 0.414, 0.161, 0.007)
    for j in range(n + 1):
        box(f, "Oak", maple, span * j, 0.143, 1.303, 0.051, 0.427, 2.461, 0.006, grain={"along": "z"})
    for j in range(n):
        x = j * span
        if glazed:
            box(f, "Glow", 0xFFEAC7, x + 0.46, 0.308, 2.145, 0.792, 0.026, 0.037)
        for i in range(4):
            z = 0.234 + i * 0.513
            top = 0.018 if glazed else 0.036
            box(
                f,
                "Case" if glazed else "Oak",
                0xA8BABA if glazed else maple,
                x + 0.464,
                0.132,
                z - top / 2,
                0.891,
                0.431,
                top,
                0.003,
            )
            if glazed:
                box(f, "Iron", 0x939C96, x + 0.464, -0.084, z - 0.009, 0.892, 0.014, 0.019)
            for k in range(cols):
                u = x + 0.464 + (k - (cols - 1) * 0.5) * (0.334 if cols == 2 else 0.287)
                num = offset + i * cols + k + j
                shown = hero and i in (1, 2) and j == 0
                yaw = (0.17 if cols == 2 else 0.028) * (-1 if k else 1)
                bag(f.at(u, 0.083, yaw, z), colours[num % len(colours)], num, shown)
            if (j + i) % 2 == 0:
                plaque(f, "tag", x + 0.756, -0.092, z + 0.046, 0.135, 0.078, "Tag", mahogany, 0.017, 0.003)
        if (j + offset) % 3 == 0:
            plaque(f, "range", x + 0.463, -0.034, 2.383, 0.687, 0.318, "Print", 0x72442E, 0.031, 0.009)
        if j % 2 == 0:
            source(
                f,
                x + 0.471,
                -0.842,
                2.536,
                (x + 0.442, 0.16, 1.298),
                57,
                1.316,
                (1, 0.93, 0.814),
                "Display track",
            )


display(D.at(8.109, 8.322, -pi / 2), 5, 2, bright, 3, False, True)
display(D.at(8.109, 3.616, -pi / 2), 4, 2, bright, 7, False, True)
display(D.at(1.411, 0.150, pi / 2), 3, 2, dark, 0, False)
display(D.at(1.411, 3.893, pi / 2), 3, 2, bright, 10, True, True)
# Mirror between the two displays has its own deep red rear panel and trims.
m = D.at(1.411, 3.416, pi / 2)
box(m, "Oak", 0x683418, 0, 0.012, 1.29, 0.946, 0.177, 2.43, 0.006)
casing(m, 0, -0.092, 1.277, 0.902, 2.31, ochre, 0.056, 0.064)
pane(m, "Lacquer", 0x8D9293, 0, -0.113, 1.286, 0.807, 2.224)
pane(m, "Glass", 0xB5BCBF, 0, -0.143, 1.286, 0.802, 2.225)
plaque(m, "koffice", 0, -0.162, 2.052, 0.66, 0.156, "Print", pearl, 0.017, 0.008)
for x in (2.26, 3.208, 4.156):
    box(D, "Wall", 0xC7C6B9, x, 8.155, 1.251, 0.948, 0.303, 1.941)
    for j in range(3):
        z = 0.46 + j * 0.496
        box(D, "Iron", silver, x, 7.836, z - 0.016, 0.928, 0.403, 0.032)
        for k in (-1, 1):
            bag(D.at(x + 0.193 * k, 7.812, 0.036 * k, z), dark[(j * 2 + k + round(x)) % 8], j)

section("05 · Order desk, open sample trays and low trial benches")
# The swatch rack leaves fitting space to either side of the trial benches.
T = D.at(4.631, 2.964)
box(T, "Oak", mahogany, 0, 0.079, 0.106, 2.042, 0.658, 0.089, 0.008)
for x in (-0.963, 0.963):
    box(T, "Oak", maple, x, 0.076, 0.676, 0.043, 0.673, 1.126, 0.006)
box(T, "Oak", mahogany, 0, 0.397, 0.575, 1.892, 0.044, 0.905)
for z in (0.163, 0.537, 0.911, 1.241):
    box(T, "Oak", maple, 0, 0.081, z, 1.939, 0.659, 0.034, 0.006)
# A slight rake presents the top sample row. Loose covers and spine cards
# sit on the bottom rack, leaving the middle open to reach the far edge.
for j in range(22):
    x = (j - 10.5) * 0.080
    c = (bright + dark)[j]
    box(T, "Lacquer", c, x, -0.028, 0.978, 0.077, 0.389, 0.015, 0.003, 0.219)
    box(T, "Fine", 0xE6DABE, x, -0.173, 0.954, 0.064, 0.014, 0.007, 0.001, 0.214)
for j in range(10):
    x = -0.841 + j * 0.178
    box(T, "Lacquer", (bright + dark)[(3 * j + 4) % 22], x, 0.023, 0.256, 0.143, 0.355, 0.024, 0.006, 0.328)
    box(T, "Wall", 0xF5F0DB, x, -0.037, 0.256, 0.099, 0.091, 0.004, 0.001, 0.328)
for j in range(13):
    x = -0.793 + j * 0.128
    box(
        T,
        "Object",
        irregular.choice((0xBC6644, 0xBC774F, 0xA04D2B)),
        x,
        -0.071,
        0.576,
        0.117,
        0.31,
        0.024,
        0.003,
    )
    box(T, "Iron", brass, x + 0.039, -0.194, 0.59, 0.014, 0.014, 0.006)
# Desktop sign and sample suitcase.
box(T, "Oak", mahogany, -0.162, -0.106, 1.291, 0.847, 0.197, 0.066, 0.004)
plaque(T, "bespoke", -0.162, -0.173, 1.506, 0.803, 0.402, "Print", ink, 0.054, 0.013)
bag(T.at(0.637, 0.101, -0.48, 1.258), 0xC67B45, 6, True)
for x in (-1.327, 1.327):
    box(T, "Oak", 0x8D411C, x, 0.098, 0.261, 0.654, 0.642, 0.389, 0.008)
    box(T, "Oak", maple, x, 0.092, 0.461, 0.702, 0.684, 0.045, 0.018)
    for dx in (-0.328, 0.328):
        for dy in (-0.221, 0.405):
            box(T, "Object", 0xE6BF7F, x + dx, dy, 0.456, 0.072, 0.078, 0.071, 0.013)
# Smaller worktable faces the swatches, with seat space below its near edge.
box(T, "Oak", maple, 0, 1.402, 0.761, 1.819, 0.979, 0.064, 0.011)
for x in (-0.751, 0.751):
    box(T, "Oak", ochre, x, 1.422, 0.396, 0.076, 0.842, 0.668, 0.005)
box(T, "Oak", 0x8F491F, 0, 2.357, 0.279, 1.45, 0.492, 0.428, 0.011)
box(T, "Oak", 0xD48447, 0, 2.349, 0.503, 1.504, 0.571, 0.032, 0.008)
for j, c in enumerate((0xC13AEC, 0xFAB415, 0x168FD3, 0xF362B4)):
    x, y = -1.119 + 0.209 * cos(j * 1.57), 0.44 + 0.202 * sin(j * 1.57)
    z = 1.447 + 0.172 * (j % 2) + 0.046 * j
    rod(T, "Fine", silver, (-0.892, 0.295, 1.244), (x, y, z - 0.146), 0.003, 5)
    ellipse(T, "Lacquer", c, x, y, z, 0.164, 0.161, 0.188, 12)

section("06 · Service counter, sample board and ceiling tracks")
q = D.at(5.597, 6.606)
box(q, "Oak", ochre, 0, 0.039, 0.51, 2.453, 0.65, 0.889, 0.008)
box(q, "Oak", maple, 0, 0.037, 0.972, 2.53, 0.699, 0.057, 0.008)
for i in (-1, 0, 1):
    box(q, "Oak", 0xB77140, 0.808 * i, -0.293, 0.538, 0.796, 0.026, 0.799, 0.005)
box(q, "Iron", silver, 0.651, 0.098, 1.016, 0.287, 0.173, 0.029, 0.004)
bar(q, "Iron", smoke, (0.651, 0.116, 1.026), (0.651, 0.096, 1.326), 0.047, 0.031)
box(q, "Iron", onyx, 0.651, 0.085, 1.318, 0.498, 0.067, 0.321, 0.008, -0.12)
pane(q, "Wall", 0x1A2533, 0.651, 0.043, 1.318, 0.456, 0.272, -0.12)
receipt(q, -0.789, 0.178, 1.001, pi)
pinpad(q, 0.019, -0.195, 1.001)
# The tray has a proper rim and an unoccupied receiving area.
box(q, "Lacquer", 0x44332E, -0.45, -0.102, 1.01, 0.287, 0.178, 0.017, 0.006)
for side in (-1, 1):
    box(q, "Lacquer", 0x664232, -0.45 + side * 0.141, -0.102, 1.026, 0.011, 0.174, 0.022, 0.002)
    box(q, "Lacquer", 0x664232, -0.45, -0.102 + side * 0.082, 1.026, 0.281, 0.013, 0.023, 0.002)
plaque(D, "range", 5.746, 8.316, 1.763, 1.604, 0.769, "Print", mahogany, 0.095, 0.028)
for x in (2.449, 4.471, 6.867):
    for y in (0.856, 3.522, 6.599):
        box(D, "Iron", silver, x, y, soffit - 0.021, 0.674, 0.633, 0.043, 0.005)
        box(D, "Glow", 0xFFF0DC, x, y, soffit - 0.045, 0.608, 0.571, 0.013)
        for side in (-1, 1):
            box(D, "Iron", silver, x + 0.101 * side, y, soffit - 0.057, 0.014, 0.572, 0.013)
        source(D, x, y, soffit - 0.086, (x, y, 0.588), 67, 1.237, (1, 0.93, 0.82), "Sales floor")
for x in (1.994, 7.385):
    box(D, "Iron", silver, x, 3.59, soffit - 0.021, 0.039, 7.431, 0.042)
    for j in range(6):
        y = 0.391 + j * 1.209
        rod(D, "Iron", white, (x, y, 2.767), (x, y, 2.657), 0.026, 8)
        rod(D, "Lacquer", white, (x, y, 2.69), (x, y, 2.541), 0.056, 8)
        rod(D, "Glow", 0xFFE6B4, (x, y, 2.541), (x, y, 2.534), 0.049, 8)
for y in (2.169, 5.084):
    box(D, "Wall", 0xDAD8D1, 5.611, y, 2.735, 0.801, 0.832, 0.071, 0.021)
    for j in range(8):
        box(D, "Iron", smoke, 5.611, y + (j - 3.5) * 0.083, 2.695, 0.62, 0.029, 0.012)

section("07 · Shared alley lobby, glazed manual doors and recessed lift")
wall(A, 0.042, 6.332, 0xCECBC0, 2.544, head, -0.042, 0.436)
wall(A, 2.493, 2.891, 0xD8D4C7, 0.031, 2.576, -0.036, 3.59)
wall(A, 5.024, 6.331, pearl, 0.033, 2.575, -0.024, 3.59)
wall(A, 2.782, 5.188, 0x927354, 0.035, 2.711, 3.467, 0.112)
box(A, "Wall", 0x80766E, 3.971, 1.732, 0.084, 2.346, 3.453, 0.095, 0.005)
for x in (2.942, 4.974):
    g = A.at(x, 0.512, pi / 2)
    wall(g, 0, 3.088, 0xAB7150, 0.106, 2.577, -0.055, 0.107)
    seal(g, 0, 2.974, 0.157, 2.565, -0.059, 0x654937, 0.247, 0.083)
    seal(g, 0, 2.974, 0.157, 2.565, 0.056, 0x654937, 0.247, 0.083)
for x in (3.713, 4.309):
    box(A, "Iron", 0x807D76, x, 3.412, 1.201, 0.59, 0.088, 2.12, 0.005)
casing(A, 4.01, 3.346, 1.212, 1.315, 2.245, silver, 0.049, 0.093)
entry(A, 3.001, 4.911, 0.516, 2.512, silver, False)
plaque(A, "hall", 3.921, -0.058, 3.129, 1.87, 0.348, "Print", pearl, 0.022, 0.017)
for j, key in enumerate(("directory", "koffice", "first")):
    plaque(A, key, 5.687, -0.071, 1.927 - 0.372 * j, 1.095, 0.273, "Print", silver, 0.055, 0.018)
for y in (0.301, 1.445, 2.915):
    light(A, 3.95, y, 2.549, 29, day)
box(A, "Wall", 0xEDDAB8, 3.942, 2.001, 2.587, 2.222, 3.013, 0.083)
box(A, "Twill", 0x6B6557, 3.941, 0.253, 0.137, 1.451, 0.471, 0.014)

section("08 · Red and white curtain, paired eaves and covered basement landing")
# Street view reaches a level, tiled threshold. Preserve the left passage
# behind the curtain and stop in shadow before the unobserved lower floor.
wall(A, 0.022, 0.237, 0x352A23, 0.036, 2.747, 0.003, 3.848)
wall(A, 2.327, 2.509, 0x392922, 0.038, 2.737, 0.004, 3.81)
wall(A, 1.254, 2.414, 0x34241C, 0.039, 2.751, 2.44, 0.143)
wall(A, 0.211, 1.254, 0x1B1C21, 0.034, 2.737, 3.81, 0.105)
wall(A, 0.097, 2.469, 0x342D2B, 2.475, 2.584, -0.08, 3.961)
wall(A, 0.196, 2.34, 0x635149, 0.045, 0.211, 0.025, 3.817)
for i in range(12):
    for j in range(14):
        c = irregular.choice((0x955739, 0xC0784E, 0x834125, 0xDBAC71, 0x43302A))
        box(A, "Lacquer", c, 0.291 + 0.178 * i, 0.111 + 0.174 * j, 0.215, 0.171, 0.169, 0.011)
plaque(A, "pub", 1.271, 2.396, 2.102, 1.619, 0.474, "Print", 0x292022, 0.076, 0.01)
plaque(A, "crest", 1.748, 2.367, 1.467, 0.591, 0.538, "Print", 0x32251F, 0.103)
box(A, "Oak", maple, 1.307, -0.104, 3.052, 2.408, 0.283, 0.978, 0.009)
for i in range(8):
    pane(A, "Wall", mahogany, 1.307, -0.249, 2.617 + 0.121 * i, 2.396, 0.012)
for i, col in enumerate((0x744121, 0xD69753, 0x4B2617)):
    pts = [
        (1.309 + u, -0.408 + i * 0.027, 2.633 + i * 0.039 + 0.631 * (0.5 + 0.5 * cos(u * pi)) ** 1.9)
        for u in [(a - 10) * 0.099 for a in range(21)]
    ]
    tube(A, "Object", col, pts, 0.046, 7)
plaque(A, "crest", 1.308, -0.29, 2.951, 0.411, 0.394, "Lit", brass, 0.052, 0.02)
for x in (0.489, 2.135):
    rod(A, "Iron", smoke, (x, -0.169, 3.501), (x, -0.531, 3.681), 0.022)
    rod(A, "Iron", onyx, (x, -0.531, 3.681), (x, -0.488, 3.53), 0.077, 10)
    rod(A, "Glow", 0xFFE8AA, (x, -0.488, 3.53), (x, -0.485, 3.515), 0.069, 10)
    source(A, x, -0.648, 3.514, (x, -0.106, 2.74), 29, 0.391, (1, 0.69, 0.322), "Pub board")
rod(A, "Iron", brass, (0.224, 0.203, 2.401), (2.333, 0.203, 2.401), 0.021)
for i in range(2):
    grid(
        "Cotton",
        0xAD2C29 if i == 0 else 0xEFE2C7,
        42,
        4,
        lambda u, v, index=i: A(
            0.254 + 1.021 * index + u * 0.989,
            0.2 + 0.036 * cos(u * 31.41 + v * 0.534),
            1.178 + 1.199 * v + 0.021 * sin(u * 13.21) * (1 - v),
        ),
        smooth=True,
    )
# Small scattered maple leaves curve up the white panel in its folds.
for j in range(13):
    u = 0.069 + 0.87 * (j / 13) ** 0.856
    v = 0.04 + 0.346 * (j / 12) ** 3 + 0.021 * cos(j * 3.14)
    size = irregular.uniform(0.033, 0.059)

    def leaf(a, b):
        p = u + a * size
        q = v + b * size * 0.83
        return A(
            1.275 + p * 0.989,
            0.19 + 0.036 * cos(p * 31.41 + q * 0.534),
            1.178 + 1.199 * q + 0.021 * sin(p * 13.21) * (1 - q),
        )

    angle = irregular.uniform(-0.55, 0.55)
    leaf_profile = [
        (-0.48, -0.461),
        (-0.276, -0.024),
        (-0.81, 0.454),
        (-0.192, 0.236),
        (0, 1),
        (0.192, 0.236),
        (0.81, 0.454),
        (0.276, -0.024),
        (0.48, -0.461),
        (0, -0.277),
    ]
    add(
        "Fine",
        0x8D3526,
        [leaf(0, 0)]
        + [leaf(u * cos(angle) + v * sin(angle), v * cos(angle) - u * sin(angle)) for u, v in leaf_profile],
        [(0, (j + 1) % 10 + 1, j + 1) for j in range(10)],
    )
# The two straw sake casks reach the bottom of the curtain. A small
# freestanding umbrella rack and waiting stool leave the stair side clear.
for j in range(2):
    g = A.at(1.445, 1.091, 0.11 - 0.222 * j, 0.223 + 0.412 * j)
    turn(
        g,
        "Wall",
        0xC5A362,
        0,
        0,
        0,
        [(0.174, 0), (0.194, 0.021), (0.21, 0.157), (0.203, 0.351), (0.185, 0.397), (0.174, 0.413)],
        18,
    )
    for k, col in enumerate((0x9C3F2E, 0xE6C593, 0x934127)):
        for z in (0.048, 0.34):
            turn(g, "Fine", col, 0, 0, z + k * 0.011, [(0.208, 0), (0.209, 0.012)], 18)
    grid(
        "Print",
        white,
        12,
        3,
        lambda u, v: g(0.215 * sin(-0.899 + u * 1.796), -0.215 * cos(-0.899 + u * 1.796), 0.068 + v * 0.292),
        "barrel" + str(j),
    )
box(A, "Iron", pearl, 1.882, 0.852, 0.445, 0.349, 0.282, 0.408, 0.023)
for x in (1.785, 1.922):
    rod(A, "Iron", 0xC8B06B, (x, 0.852, 0.643), (x, 0.848, 1.021), 0.009)
    tube(
        A,
        "Object",
        ochre,
        [
            (x, 0.848, 0.984),
            (x, 0.84, 1.067),
            (x - 0.037, 0.84, 1.095),
            (x - 0.073, 0.843, 1.068),
            (x - 0.076, 0.843, 1.049),
        ],
        0.011,
    )
    turn(A, "Cotton", pearl, x, 0.852, 0.661, [(0.037, 0), (0.058, 0.29), (0.015, 0.311)], 7)
sandwich(A, "tavern", 2.051, 1.954, 0.223, 0.461, 0.873, mahogany, False, -0.213)
box(A, "Twill", 0x655547, 1.274, 0.365, 0.229, 1.223, 0.513, 0.017, 0.003)
for side in (-1, 1):
    x = 1.309 + 0.593 * side
    bar(A, "Iron", smoke, (x, -0.21, 2.695), (x, -0.513, 2.693), 0.021)
    rod(A, "Iron", onyx, (x, -0.49, 2.708), (x - 0.135 * side, -0.488, 2.774), 0.047)
    rod(A, "Glow", 0xFFE6AA, (x - 0.135 * side, -0.488, 2.774), (x - 0.146 * side, -0.488, 2.781), 0.043)
    rod(
        A,
        "Object",
        mahogany,
        (1.309 + 0.98 * side, -0.602, 2.701),
        (1.309 + 0.98 * side, -0.269, 2.701),
        0.067,
        9,
    )
    rod(A, "Iron", brass, (1.309 + 0.98 * side, -0.608, 2.701), (1.309 + 0.98 * side, -0.602, 2.701), 0.05, 9)
source(A, 1.296, 0.828, 2.413, (1.582, 1.237, 0.114), 64, 1.229, (1, 0.718, 0.389), "Basement entrance")
