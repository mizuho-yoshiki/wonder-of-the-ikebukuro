"""Curry no Ie, Oura bldg. Nishi-Ikebukuro 1-19-3.
Axes point along the northern window, into the shop, and upwards.
The long, diagonal and short display bands share the collision perimeter.
The two sliding sashes are viewed from outside. No assumed visitable room.
"""

from math import pi, sin, cos, tan, tau
from architecture import H, W, frame, wall, window, light, day, framed, steel, alu, graphite, plaque
from model import O, site, box, bar, pane, sign, grid, turn, rod, ring, ellipse, section, path, add, instance
from alley_parts import hours

corner, L = frame(1)
west, U = frame(2)
brown = 0x423333
ash = 0xBEB6AB
black = 0x2F292B
cream = 0xF8EBD5
orange = 0xF4A127
wine = 0xA83921
ebony = 0x2F2522
walnut = 0x734331
paper = 0xF9F4E5
z0 = 0.061
section("01 • Tile returns above the clipped street corner")


def slab(z, h, c):
    coords = site["outline"]
    n = len(coords)
    pts = [O(x, y, t) for t in (z, z + h) for x, y in coords]
    faces = [(0, k + 1, k) for k in range(1, n - 1)] + [(n, n + k, n + k + 1) for k in range(1, n - 1)]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    add("Wall", c, pts, faces)


slab(-0.197, 0.258, 0x4C3730)
slab(2.647, 0.206, cream)
for f, w, n in ((O, W, 5), (corner, L, 2), (west, U, 2)):
    wall(f, 0, w, 0x914E37, 3.27, H, 0.012, 0.227)
    # Small square cladding tiles pick up soot and repairs at the window sills.
    for a, b in [(4.411, 5.458), (6.216, 7.408), (8.959, H - 0.173)]:
        for j in range(1, round((b - a) / 0.109)):
            pane(f, "Wall", 0x683524, w * 0.5, 0.006, a + 0.109 * j, w, 0.008)
        for j in range(1, round(w / 0.105)):
            pane(f, "Wall", 0x6C392C, 0.105 * j, 0.007, (a + b) / 2, 0.007, b - a)
    for a, b in [(3.364, 4.432), (5.466, 6.229)]:
        box(f, "Iron", ebony, w * 0.5, -0.033, (a + b) / 2, w, 0.136, b - a + 0.06)
        for i in range(n):
            x = w * (i + 0.5) / n
            if a > 5:
                framed(
                    f,
                    x,
                    -0.108,
                    (a + b) / 2,
                    w / n - 0.007,
                    b - a,
                    0x273E73 if f != O or i > 1 else 0x56708B,
                    alu,
                    0.033,
                )
                if f == corner:
                    sign(f, "mj" if not i else "mf", x, -0.132, (a + b) / 2, w / n - 0.107, b - a - 0.109)
                elif i == n - 1 and f == west:
                    sign(f, "mj", x, -0.132, (a + b) / 2, w / n - 0.082, b - a - 0.089)
            else:
                shade = 0x99584A if f == corner else (0x565550, 0x736F62, 0x615C55)[i % 3]
                framed(f, x, -0.113, (a + b) / 2, w / n - 0.008, b - a, shade, black, 0.032)
                if f != corner:
                    for j in range(5):
                        pane(
                            f,
                            "Wall",
                            0x4D4B45,
                            x - 0.5 * w / n + 0.07 + 0.035 * j * j,
                            -0.121,
                            b - 0.127,
                            0.011,
                            0.112 + 0.035 * j,
                        )
        for h in (a, b):
            box(f, "Iron", brown if a < 5 else steel, w / 2, -0.092, h, w, 0.14, 0.05)
    for i in range(3 if f == O else 1):
        x = (i + 0.5) * w / (3 if f == O else 1)
        framed(f, x, -0.015, 8.183, 1.499, 1.426, 0x514F50, ash, 0.057)
        box(f, "Iron", steel, x, -0.061, 8.19, 0.043, 0.064, 1.326)
        box(f, "Iron", steel, x, -0.043, 8.454, 1.444, 0.092, 0.04)
        box(f, "Iron", graphite, x, -0.074, 7.433, 1.587, 0.18, 0.055)
    wall(f, 0.003, w - 0.003, brown, H - 0.153, H, -0.055, 0.307, "Iron")
# A black return on the three cut plane ends. The hidden back is closed
# separately, behind the counter, with an inset for the drinks machine.
wall(O, 0.041, 8.642, 0xE8D6B9, z0, 2.682, 3.884, 0.115)
wall(O, 0, 1.094, cream, z0, 2.686, 0.773, 3.11)
box(O, "Wall", cream, 1.182, 1.973, 1.358, 0.11, 3.903, 2.607)
for f, w in ((O, W), (corner, L), (west, U)):
    box(f, "Wall", black, 0.025, 0.02, 1.218, 0.077, 0.189, 2.422)
    box(f, "Iron", black, w / 2, -0.035, 2.443, w, 0.29, 0.11)
    # Mitred returns at the outer edges. Top of casing clears both door heads.
    da = 0.286 * tan((corner.a if f == corner else west.a - corner.a) / 2) if f != O else 0
    db = 0.286 * tan((corner.a if f == O else west.a - corner.a) / 2) if f != west else 0
    mid = (w - da + db) / 2
    width = w + da + db
    box(f, "Iron", ebony, mid, -0.105, 2.934, width, 0.376, 0.948)
    if f != O:
        sign(f, "curry", mid, -0.298, 2.934, width - 0.064, 0.881, "Lit")
    else:
        sign(f, "strip", mid, -0.298, 2.934, width - 0.059, 0.851, "Lit")
    for h in (2.483, 3.385):
        box(f, "Iron", brown, mid, -0.148, h, width + 0.018, 0.349, 0.042, 0.003)
    for j in range(3 if f == O else 1):
        x = w * (j + 0.5) / (3 if f == O else 1)
        box(f, "Iron", alu, x, -0.144, 2.433, 1.923, 0.137, 0.057)
        rod(f, "Glow", day, (x - 0.883, -0.152, 2.393), (x + 0.883, -0.152, 2.393), 0.021, 9)
        for s in (-1, 1):
            box(f, "Iron", steel, x + s * 0.897, -0.152, 2.402, 0.037, 0.051, 0.048)
    for x in (0.125, w - 0.125):
        rod(f, "Iron", graphite, (x, -0.214, 2.421), (x, -0.192, 2.309), 0.041, 9)
        rod(f, "Glow", cream, (x, -0.192, 2.308), (x, -0.19, 2.302), 0.033, 9)
# Cable held by four clips above the slanted sign box. Water streaks
# and discoloured join strips are concentrated underneath the fixings.
for f, w in ((corner, L), (O, W)):
    for i in range(4 if f == corner else 8):
        x = (i + 0.491) * w / (4 if f == corner else 8)
        box(f, "Iron", 0x544846, x, -0.159, 3.486, 0.023, 0.058, 0.105)
        for j in range(4):
            h = 0.045 + ((7 * i + 13 * j) % 11) * 0.013
            pane(
                f,
                "Wall",
                0x77453B if f == corner else 0x494843,
                x + 0.017 * j - 0.023,
                -0.116,
                4.371 - h / 2,
                0.007 + 0.002 * j,
                h,
            )
    # One continuous run, no hidden caps or split normals at bends.
    grid(
        "Iron",
        ebony,
        6 if f == corner else 12,
        5,
        lambda u, v: f(
            w * u, -0.184 + 0.013 * sin(tau * v), 3.483 - 0.043 * sin(u * pi) + 0.013 * cos(tau * v)
        ),
        smooth=True,
    )
    for s in (-1, 1):
        x = 0.061 if s < 0 else w - 0.061
        box(f, "Iron", 0x695A4E, x, -0.169, 3.434, 0.043, 0.234, 0.017)
section("02 • Bronze sliding sashes, amber stripe, diagonal window and menus")


def band(f, a, b, y):
    x = (a + b) / 2
    pane(f, "Wall", orange, x, y, 1.116, b - a, 0.257)
    pane(f, "Wall", 0xAB5A12, x, y - 0.004, 1.089, b - a, 0.029)
    pane(f, "Wall", 0xFDC350, x, y - 0.005, 1.075, b - a, 0.005)


def fixed(f, a, b):
    window(f, a, b, 1, 0.099, 0.089, 2.402, black, 0, 0, 0xB9B5AB, 0.051)
    band(f, a + 0.038, b - 0.038, 0.078)
    box(f, "Iron", black, (a + b) / 2, 0.091, 2.14, b - a, 0.138, 0.066)


def slide(f, a, b):
    w = b - a
    for x in (a, b):
        box(f, "Iron", ebony, x, 0.1, 1.235, 0.069, 0.148, 2.399)
    for i, y in enumerate((0.114, 0.169)):
        u = a + w * 0.5 * i + 0.026
        v = u + 0.5 * w - 0.052
        x = (u + v) / 2
        for h in (0.127, 2.07):
            box(f, "Iron", black, x, y, h, v - u, 0.058, 0.092)
        for p in (u, v):
            box(f, "Iron", black, p, y, 1.129, 0.058, 0.058, 1.946)
        pane(f, "Glass", 0xBBBCAC, x, y, 1.092, v - u - 0.04, 1.947)
        band(f, u + 0.026, v - 0.026, y - 0.017)
        box(f, "Iron", steel, x, y, 0.071, v - u, 0.109, 0.017)
        box(f, "Iron", steel, x, 0.021, 0.039, v - u, 0.119, 0.047)
    box(f, "Iron", black, a + 0.5 * w, 0.078, 2.131, w, 0.185, 0.123)
    pane(f, "Glass", 0xB9B5AB, a + 0.5 * w, 0.121, 2.299, w - 0.067, 0.218)
    box(f, "Lacquer", ebony, a + 0.5 * w, -0.021, 2.154, 0.204, 0.03, 0.062, 0.007)
    box(f, "Glow", 0x92AFB2, a + 0.5 * w, -0.038, 2.156, 0.101, 0.005, 0.016)


fixed(O, 1.228, 2.53)
slide(O, 2.528, 4.577)
fixed(O, 4.577, W - 0.023)
fixed(corner, 0.037, L - 0.028)
slide(west, 0.059, 1.491)
wall(west, 1.505, U, 0xCD8526, 0.01, 2.366, 0.038, 0.126, "Lacquer")
pane(west, "Wall", 0xEEA432, 1.994, 0.026, 1.182, 0.93, 2.173)
band(west, 1.554, U - 0.052, 0.01)
for x in (1.516, U - 0.033):
    box(west, "Iron", ebony, x, 0.035, 1.235, 0.061, 0.098, 2.414)
for h in (0.148, 2.316):
    box(west, "Iron", ebony, 1.978, 0.033, h, 1, 0.101, 0.046)
for x, z, w, h, k in ((1.657, 1.498, 0.266, 0.411, "leaflet"), (2.083, 1.596, 0.423, 0.537, "side")):
    sign(west, k, x, -0.013, z, w, h if k != "side" else 0.2)
hours(corner, 0.385, 0.018, 1.386, 0.321, 0.157)
sign(corner, "take", 0.39, 0.041, 1.126, 0.602, 0.139)
sign(corner, "menu", 1.253, 0.043, 1.058, 1.027, 1.527)
sign(corner, "spice", 2.286, 0.045, 1.575, 0.549, 0.716)
# Two suction pads, cord, rolled edges and a small weighted foot stand
# in front of this one diagonal pane. Keep the shutter and sash clear.
for s in (-1, 1):
    x = 1.253 + s * 0.357
    rod(corner, "Iron", 0xAA997A, (x, 0.016, 2.033), (x, 0.096, 2.033), 0.035, 12)
    rod(corner, "Iron", graphite, (x, 0.013, 2.027), (x + s * 0.112, 0.034, 1.823), 0.004, 6)
    rod(corner, "Iron", 0xB1A481, (0.385, 0.003, 1.628), (0.385 + s * 0.14, 0.005, 1.46), 0.004, 6)
rod(corner, "Iron", graphite, (0.385, 0.003, 1.628), (0.385, 0.093, 1.628), 0.021, 12)
for z in (0.293, 1.823):
    rod(corner, "Lacquer", 0xE7B63F, (0.721, 0.041, z), (1.785, 0.041, z), 0.021, 9)
box(corner, "Wall", 0xDAD8CB, 1.253, 0.051, 0.186, 0.546, 0.068, 0.211, 0.006)
box(corner, "Iron", graphite, 1.253, 0.014, 0.136, 0.091, 0.009, 0.019)
box(corner, "Iron", black, 1.253, 0.039, 0.062, 0.65, 0.114, 0.045)
# Short removable threshold drain on the chamfer. Leave the kickstand
# on paving and the tails outside the door guide.
for u in range(3):
    x = 0.503 + u * 0.827
    box(corner, "Iron", graphite, x, -0.536, -0.014, 0.813, 0.142, 0.036)
    for y in (-0.601, -0.471):
        box(corner, "Iron", ash, x, y, -0.006, 0.815, 0.016, 0.031)
    for j in range(17):
        # Rounded ridge on the visible side of each 26 mm slat.
        grid(
            "Iron",
            0x938E84,
            3,
            1,
            lambda u, v: corner(
                x - 0.400 + j * 0.048 + 0.026 * u, -0.5955 + 0.119 * v, 0.0037 + (0.005 if 0 < u < 1 else 0)
            ),
            smooth=True,
        )

for k, x, z, w, h in (
    ("side", 5.094, 1.529, 0.544, 0.25),
    ("leaflet", 5.551, 1.52, 0.214, 0.316),
    ("take", 5.036, 1.238, 0.539, 0.123),
    ("hours", 6.099, 1.426, 0.464, 0.102),
    ("spice", 1.823, 1.602, 0.537, 0.717),
):
    sign(O, k, x, 0.051, z, w, h)
for x in (1.186, 4.651):
    box(O, "Iron", graphite, x, 0.045, 1.228, 0.083, 0.163, 2.388)
box(O, "Twill", 0x9B3022, 3.558, 0.542, z0 + 0.007, 1.42, 0.639, 0.014)
box(west, "Twill", 0x9B3022, 0.763, 0.565, z0 + 0.007, 1.155, 0.682, 0.014)
# Five centimetres of clearance between the column and the laminated menu rack.
box(O, "Wall", cream, 6.708, 0.696, 1.354, 0.392, 0.359, 2.593)
for h in (1.369, 1.633):
    box(O, "Iron", alu, 6.505, 0.689, h, 0.042, 0.329, 0.077)
    for j in range(3):
        sign(O.at(6.48, 0.687, -pi / 2), "leaflet", -0.088 + 0.084 * j, 0, h + 0.062, 0.067, 0.112)

section("03 • Pearl counter, raised walnut pass and yellow pedestal seats")


# Front and two short sides wrap the work aisle. Leave staff egress at
# the fridge end. Neither of the street entrances faces the cook line.
def counter(f, w, left=0, right=0):
    box(f, "Oak", brown, w / 2, 0.347, 0.473, w, 0.46, 0.824)
    box(f, "Iron", steel, w / 2, 0.102, 0.208, w, 0.039, 0.046)
    box(f, "Iron", 0xB18D60, w / 2, -0.013, 0.86, w, 0.058, 0.104, 0.006)
    box(f, "Lacquer", cream, w / 2, 0.277, 0.917, w, 0.602, 0.052, 0.01)
    box(f, "Wall", paper, w / 2, 0.445, 1.038, w, 0.064, 0.191)
    box(f, "Oak", walnut, (w + left - right) / 2, 0.544, 1.15, w - left - right, 0.32, 0.049, 0.003)
    rod(f, "Iron", alu, (0.053, 0.071, 0.392), (w - 0.053, 0.071, 0.392), 0.018, 10)
    for u in (0.089, w - 0.089):
        rod(f, "Iron", alu, (u, 0.074, 0.392), (u, 0.142, 0.392), 0.017, 9)


a = O.at(2.351, 1.578)
b = O.at(6.368, 2.156, pi / 2)
c = O.at(2.351, 2.398, -pi / 2)
counter(a, 4.017)
# Pearl top ends at 1.578 + .277 + .301; the raised strip ends
# at 1.578 + .544 + .16. Trim just that strip to meet without overlap.
counter(b, 1.714, left=0.126)
counter(c, 0.242, right=0.126)


def seat():
    turn(
        O,
        "Iron",
        alu,
        0,
        0,
        0,
        [(0.149, 0), (0.141, 0.014), (0.054, 0.046), (0.043, 0.064), (0.043, 0.528), (0.112, 0.594)],
        15,
    )
    turn(O, "Lacquer", ebony, 0, 0, 0.566, [(0.141, 0), (0.164, 0.022), (0.17, 0.052)], 17)
    turn(
        O,
        "Lacquer",
        0xE5A329,
        0,
        0,
        0.602,
        [(0.151, 0), (0.178, 0.014), (0.179, 0.049), (0.163, 0.071), (0.092, 0.079)],
        20,
    )
    ring(O, "Lacquer", 0xBB6F19, 0, 0, 0.651, 0.177, 0.003, 19)
    for s in (-1, 1):
        path(
            O,
            "Iron",
            alu,
            [
                (0.046 * s, 0.005, 0.563),
                (0.096 * s, -0.108, 0.563),
                (0.11 * s, -0.159, 0.614),
                (0.11 * s, -0.182, 0.767),
            ],
            0.013,
            7,
        )
    path(
        O,
        "Iron",
        ash,
        [
            (-0.167, -0.138, 0.768),
            (-0.119, -0.179, 0.767),
            (0, -0.206, 0.769),
            (0.119, -0.179, 0.767),
            (0.167, -0.138, 0.768),
        ],
        0.024,
        9,
    )


# The directory lists thirteen seats. Eight face the long straight pass,
# one turns the elbow and four face the return; none closes the service gap.
angles = (0.036, -0.077, 0.19, 0.027, -0.127, -0.169, 0.065, 0.11)
for j, t in enumerate(angles):
    instance("Swivel stool", a.at(0.189 + j * 0.507, -0.368, t, z0), seat)
instance("Swivel stool", O.at(6.628, 1.329, 0.834, z0), seat)
for j, t in enumerate((-0.139, 0.089, -0.041, 0.013)):
    instance("Swivel stool", b.at(-0.242 + j * 0.539, -0.368, t, z0), seat)

section("04 • Brown water jugs, fukujinzuke, tent menu and cutlery")


def jug():
    turn(
        O,
        "Lacquer",
        0x64412B,
        0,
        0,
        0,
        [(0.056, 0), (0.071, 0.009), (0.072, 0.177), (0.075, 0.192), (0.075, 0.199)],
        16,
    )
    ring(O, "Lacquer", brown, 0, 0, 0.199, 0.076, 0.004, 16)
    turn(
        O,
        "Lacquer",
        0x533121,
        0,
        0,
        0.201,
        [(0.076, 0), (0.075, 0.009), (0.054, 0.021), (0.043, 0.026), (0.036, 0.019)],
        16,
    )
    path(
        O,
        "Lacquer",
        0x805C40,
        [
            (0.068, 0, 0.046),
            (0.107, 0, 0.047),
            (0.119, 0, 0.061),
            (0.121, 0, 0.165),
            (0.112, 0, 0.182),
            (0.07, 0, 0.184),
        ],
        0.011,
    )
    bar(O, "Lacquer", 0x6C4230, (-0.045, 0, 0.169), (-0.095, 0, 0.198), 0.023, 0.032)


def tray(f, k):
    # A folded side menu with a visible back, not a sheet balancing on its edge.
    x, y = 0.029, 0.131
    for d in (-1, 1):
        box(f, "Lacquer", cream, x, y + 0.019 * d, 0.035, 0.148, 0.006, 0.078, 0.002, pitch=-d * 0.493)
    sign(f, "side", x, y - 0.024, 0.038, 0.143, 0.064, "Tag", 0.493)
    # Rectangular covered condiment jar, a serving spoon and a tissue box.
    box(f, "Lacquer", 0x9A4321, 0.229, 0.155, 0.036, 0.14, 0.119, 0.072, 0.008)
    box(f, "Iron", steel, 0.229, 0.155, 0.077, 0.151, 0.128, 0.011, 0.003)
    turn(f, "Iron", graphite, 0.229, 0.155, 0.082, [(0.008, 0), (0.013, 0.013), (0.011, 0.016)], 9)
    bar(f, "Iron", alu, (0.276, 0.165, 0.063), (0.353, 0.146, 0.109), 0.008)
    box(f, "Lacquer", brown, -0.181, 0.175, 0.038, 0.204, 0.117, 0.075, 0.004)
    box(f, "Cotton", paper, -0.18, 0.173, 0.081, 0.115, 0.032, 0.022, 0.006)
    for j in range(4):
        u = -0.254 + j * 0.049
        turn(
            f,
            "Lacquer",
            (0x4D2919, 0xD5B972, 0x392418, 0xDCC8AF)[(j + k) % 4],
            u,
            0.181,
            0.083,
            [(0.019, 0), (0.022, 0.094 - j * 0.007), (0.015, 0.105 - j * 0.007), (0.014, 0.139 - j * 0.007)],
            10,
        )
        turn(f, "Iron", alu, u, 0.181, 0.219 - j * 0.007, [(0.017, 0), (0.018, 0.013)], 9)


for f, x, deg in (
    (a, 0.352, 0.35),
    (a, 1.772, -0.47),
    (a, 3.426, -0.06),
    (b, 0.682, 1.67),
    (c, 0.118, -1.869),
):
    instance("Amber pitcher", f.at(x, 0.265, deg, 0.943), jug)
for j, (f, x) in enumerate(((a, 0.971), (a, 2.85), (b, 0.546))):
    tray(f.at(x, 0.386, 0, 1.175), j)
# Steel back panel, framed order book, and a small display below the pass.
framed(O, 5.908, 3.748, 1.557, 0.577, 0.485, 0x262428, black, 0.036, "Lacquer")
box(O, "Wall", brown, 5.908, 3.802, 1.557, 0.319, 0.106, 0.178)
for x, z in ((3.11, 1.537), (3.325, 1.56)):
    sign(O, "leaflet", x, 3.631, z, 0.196, 0.294)
for j, w in enumerate((0.213, 0.199, 0.202)):
    box(O, "Twill", 0x6897B6, 4.222, 2.106, 1.183 + j * 0.016, w, 0.104, 0.016, 0.004)
turn(O, "Object", cream, 4.524, 2.096, 1.175, [(0.049, 0), (0.05, 0.126), (0.018, 0.16), (0.018, 0.198)], 11)
box(O, "Lacquer", cream, 4.542, 2.098, 1.38, 0.079, 0.033, 0.023, 0.003)

section("05 • Open hot line with hood, pots, sink, pass and storeroom")
# Standing space between 2.28 m and 3.21 m behind the counter. Feet land on
# quarry tile, work equipment at the back stops short of the west window.
box(O, "Wall", 0x984135, 4.302, 2.78, z0 + 0.006, 2.708, 0.99, 0.012)
for x in (3.162, 3.718, 4.274, 4.83, 5.386):
    box(O, "Wall", 0x793127, x, 2.78, z0 + 0.014, 0.011, 0.99, 0.007)
box(O, "Iron", steel, 4.274, 3.735, 1.44, 2.976, 0.18, 1.089)
for j in range(4):
    x = 3.204 + j * 0.733
    box(O, "Iron", 0x898883, x, 3.542, 0.48, 0.724, 0.644, 0.842, 0.012)
    box(O, "Iron", alu, x, 3.511, 0.93, 0.749, 0.691, 0.058, 0.01)
    box(O, "Iron", graphite, x, 3.187, 0.828, 0.693, 0.044, 0.113, 0.007)
    for d in (-1, 1):
        rod(O, "Iron", black, (x + 0.188 * d, 3.16, 0.833), (x + 0.188 * d, 3.124, 0.833), 0.03, 11)
    if j == 0:
        box(O, "Lacquer", 0x403940, x, 3.454, 0.966, 0.55, 0.368, 0.019, 0.008)
        for y in (3.257, 3.664):
            box(O, "Iron", alu, x, y, 0.974, 0.533, 0.039, 0.029, 0.007)
        path(
            O,
            "Iron",
            alu,
            [
                (x + 0.17, 3.685, 0.969),
                (x + 0.17, 3.685, 1.274),
                (x + 0.17, 3.651, 1.309),
                (x + 0.17, 3.477, 1.309),
                (x + 0.17, 3.466, 1.235),
            ],
            0.017,
            9,
        )
        continue
    r = 0.135 if j == 2 else 0.205
    turn(O, "Iron", black, x, 3.439, 0.963, [(r + 0.047, 0), (r + 0.043, 0.041)], 14)
    turn(
        O,
        "Iron",
        0xADABA1 if j != 3 else graphite,
        x,
        3.439,
        1.004,
        [(r * 0.81, 0), (r, 0.043), (r, r * 1.39), (r + 0.01, r * 1.424)],
        16,
    )
    ring(O, "Iron", steel, x, 3.439, 1.004 + r * 1.424, r + 0.009, 0.009, 16)
    for s in (-1, 1):
        u = x + s * r
        path(
            O,
            "Iron",
            graphite,
            [
                (u, 3.382, 1.019 + r),
                (u + 0.061 * s, 3.382, 1.03 + r),
                (u + 0.061 * s, 3.488, 1.03 + r),
                (u, 3.488, 1.019 + r),
            ],
            0.013,
        )
    if j != 3:
        turn(O, "Iron", alu, x, 3.439, 1.007 + r * 1.424, [(r, 0), (0.062, 0.046), (0.043, 0.048)], 14)
        turn(O, "Lacquer", black, x, 3.439, 1.051 + r * 1.424, [(0.021, 0), (0.032, 0.031)], 10)
    else:
        turn(O, "Lacquer", 0x764019, x, 3.439, 1.008 + r * 1.424, [(r - 0.012, 0), (r - 0.012, 0.007)], 15)
        rod(O, "Iron", steel, (x, 3.417, 1.304), (x + 0.142, 3.319, 1.594), 0.009)
        ellipse(O, "Object", brown, x + 0.142, 3.319, 1.594, 0.015, 0.014, 0.04, 7)
box(O, "Iron", steel, 4.393, 3.296, 2.332, 3.074, 1.164, 0.628, 0.015)
box(O, "Iron", graphite, 4.391, 3.292, 2.011, 2.941, 1.08, 0.026)
for j in range(18):
    box(O, "Iron", 0x8B8784, 3.041 + j * 0.158, 3.261, 1.995, 0.116, 0.61, 0.013)
box(O, "Iron", alu, 4.389, 2.67, 2.044, 3.166, 0.118, 0.107, 0.008)
rod(O, "Glow", day, (3.119, 3.32, 1.979), (5.528, 3.32, 1.979), 0.025)
for x in (3.163, 5.496):
    light(O, x, 2.792, 1.986, 31, day)
# Small pantry under the clock, rice sacks and a beer-bottle crate.
box(O, "Iron", paper, 1.629, 3.549, 1.111, 0.734, 0.648, 2.099, 0.016)
for h in (1.412, 1.91):
    box(O, "Iron", alu, 1.628, 3.214, h, 0.707, 0.044, 0.054)
box(O, "Iron", ash, 2.358, 3.53, 0.526, 0.646, 0.646, 0.932)
for i in range(5):
    u = 2.14 + 0.091 * i
    turn(
        O,
        "Lacquer",
        (0x692C19, 0x324434, 0xA47442)[i % 3],
        u,
        3.43,
        1.001,
        [(0.039, 0), (0.041, 0.182), (0.02, 0.226), (0.016, 0.294)],
        11,
    )
    ring(O, "Iron", alu, u, 3.43, 1.29, 0.016, 0.004, 9)
    turn(O, "Object", cream, u, 3.43, 1.051, [(0.042, 0), (0.042, 0.089)], 10)
framed(O, 2.371, 3.813, 2.082, 0.427, 0.427, brown, walnut, 0.04, "Oak")
sign(O, "clock", 2.371, 3.777, 2.082, 0.349, 0.349)
for i in range(3):
    h = 1.461 + 0.121 * i
    rod(O, "Lacquer", 0x86492D, (2.369, 3.851, h), (2.369, 3.766, h), 0.041)
for u, v in ((1.454, 0.328), (1.808, 0.33), (1.43, 0.732)):
    turn(
        O,
        "Cotton",
        0xCBA171,
        u,
        v,
        z0,
        [(0.139, 0), (0.158, 0.11), (0.163, 0.45), (0.101, 0.579), (0.119, 0.64)],
        9,
    )
    ring(O, "Cotton", brown, u, v, 0.637, 0.105, 0.009, 10)
for i in range(3):
    y = 2.115 - 0.457 * i
    x = 1.406
    box(O, "Iron", 0xD99526, x, y, z0 + 0.116, 0.323, 0.36, 0.232, 0.005)
    for k in range(4):
        box(O, "Iron", 0xFFBD27, x - 0.135 + 0.09 * k, y - 0.18, z0 + 0.109, 0.025, 0.028, 0.221)
    for dx in (-0.069, 0.063):
        for dy in (-0.084, 0.05):
            turn(
                O,
                "Lacquer",
                0x493229,
                x + dx,
                y + dy,
                z0 + 0.184,
                [(0.041, 0), (0.041, 0.13), (0.019, 0.18), (0.016, 0.231)],
                8,
            )
for x in (2.257, 4.451, 5.978, 7.924):
    light(O, x, 1.453 if x < 7 else 2.043, 2.646, 47, day, 0.071)
for x in (2.122, 4.921):
    box(O, "Iron", ash, x, 0.746, 2.603, 1.277, 0.274, 0.079)
    for s in (-1, 1):
        rod(
            O,
            "Glow",
            day,
            (x - 0.573, 0.742 + s * 0.066, 2.532),
            (x + 0.573, 0.742 + s * 0.066, 2.532),
            0.022,
        )
box(O, "Iron", cream, 6.046, 0.59, 2.497, 0.641, 0.72, 0.261, 0.012)
for i in range(8):
    box(O, "Iron", graphite, 6.046, 0.392 + 0.049 * i, 2.365, 0.514, 0.022, 0.021)

section("06 • Coupon dispenser and the red drinks machine")
# Coin and bill slots face the queue, alongside the short west door.
machine = west.at(1.952, 0.647, pi)
box(machine, "Iron", cream, 0, 0.234, 1.016, 0.705, 0.475, 1.91, 0.016)
box(machine, "Iron", black, 0, -0.014, 1.116, 0.641, 0.035, 1.171, 0.007)
sign(machine, "vend", 0.021, -0.009, 1.817, 0.278, 0.109)
box(machine, "Lacquer", 0x2B3925, 0, -0.038, 1.547, 0.557, 0.023, 0.215)
for j in range(9):
    for i in range(6):
        x = (i - 2.5) * 0.094
        z = 0.868 + j * 0.067
        box(
            machine,
            "Object",
            (cream, 0xFFD972, 0xFDC155, 0xFFEBAD, cream)[(i + 3 * j) % 5],
            x,
            -0.041,
            z,
            0.087,
            0.026,
            0.06,
            0.003,
        )
        box(machine, "Lacquer", brown, x, -0.058, z + 0.004, 0.045, 0.011, 0.007)
        if i != 5 or j < 5:
            box(machine, "Glow", 0xF4AD32, x, -0.058, z - 0.015, 0.031, 0.004, 0.007)
for x, w in ((0.133, 0.191), (-0.17, 0.156)):
    box(machine, "Iron", steel, x, -0.054, 1.571, w, 0.055, 0.079)
    box(machine, "Iron", black, x, -0.088, 1.563, w - 0.027, 0.018, 0.023)
box(machine, "Iron", 0x9F9791, -0.083, -0.087, 0.666, 0.347, 0.171, 0.127, 0.007)
box(machine, "Lacquer", ebony, -0.083, -0.098, 0.696, 0.302, 0.162, 0.098)
# Recessed vending alcove, note changer, individual sample bottles, price rail.
box(O, "Iron", 0xAF3028, 0.599, 0.378, 0.994, 1.071, 0.683, 1.867, 0.016)
plaque(O, "original", 0.526, 0.025, 1.269, 0.861, 1.195, "Lit", wine, 0.027, 0.014)
for j in range(3):
    for i in range(7):
        x = 0.184 + i * 0.112
        z = 0.833 + j * 0.276
        turn(
            O,
            "Lacquer",
            (wine, 0x268461, 0xEFB957, 0x47668D, cream)[(j * 3 + i) % 5],
            x,
            0.005,
            z,
            [(0.039, 0), (0.04, 0.121), (0.022, 0.149), (0.021, 0.177)],
            8,
        )
        turn(O, "Object", paper, x, 0.005, z + 0.048, [(0.041, 0), (0.041, 0.057)], 8)
        box(O, "Lacquer", graphite, x, -0.003, z - 0.039, 0.066, 0.036, 0.023, 0.005)
    box(O, "Iron", cream, 0.519, 0.008, 0.813 + j * 0.276, 0.838, 0.106, 0.032)
box(O, "Iron", black, 1.008, 0.006, 1.065, 0.152, 0.109, 0.583, 0.008)
for z in (1.114, 1.201):
    box(O, "Iron", alu, 1.005, -0.059, z, 0.113, 0.048, 0.027)
rod(O, "Lacquer", wine, (1.012, -0.047, 0.912), (1.012, -0.086, 0.912), 0.037, 12)
box(O, "Iron", graphite, 0.547, 0.027, 0.378, 0.693, 0.071, 0.254, 0.009)
box(O, "Lacquer", 0x51302C, 0.547, -0.018, 0.368, 0.65, 0.027, 0.213)
for x in (0.319, 0.728):
    box(O, "Iron", black, x, 0.013, 0.133, 0.202, 0.045, 0.065)
# A lidded crate on the window pier; leave the entrance and menu unobstructed.
box(O, "Lacquer", 0xDADAD1, 5.212, -0.161, 0.172, 0.514, 0.365, 0.334, 0.016)
box(O, "Lacquer", ash, 5.212, -0.165, 0.34, 0.54, 0.394, 0.058, 0.009)
for x in (5.037, 5.395):
    box(O, "Iron", black, x, -0.361, 0.298, 0.058, 0.02, 0.067)
box(O, "Iron", graphite, 5.216, -0.377, 0.146, 0.439, 0.017, 0.016)
for x in (5.015, 5.407):
    bar(O, "Iron", steel, (x, -0.326, 0.289), (x, -0.376, 0.142), 0.019)
section("07 • Folding bicycle parked against the diagonal pane")


def bike(f):
    yel = 0xE2A91C

    def spoke(u, t, r, deep):
        return u + cos(t) * r, deep, 0.217 + sin(t) * r

    for u in (-0.451, 0.451):
        for radius, r, color, n in ((0.199, 0.018, black, 28), (0.172, 0.008, steel, 24)):
            grid(
                "Iron" if color == steel else "Lacquer",
                color,
                n,
                6,
                lambda a, b: f(*spoke(u, -tau * a, radius + r * cos(b * tau), r * sin(tau * b))),
                smooth=True,
            )
        rod(f, "Iron", alu, (u, -0.047, 0.217), (u, 0.047, 0.217), 0.023)
        for j in range(14):
            rod(f, "Iron", steel, (u, 0.019 * (-1) ** j, 0.217), spoke(u, j * tau / 14, 0.175, 0), 0.0027, 4)

    def tube(a, b, r=0.019, col=yel):
        rod(f, "Iron", col, a, b, r, 9)

    for s in (-1, 1):
        e = 0.039 * s
        tube((-0.448, e, 0.216), (-0.011, e, 0.24), 0.014)
        tube((-0.448, e, 0.216), (-0.18, e, 0.496), 0.013)
        tube((0.451, e, 0.217), (0.331, e, 0.494))
        tube((0.317, e, 0.491), (0.377, e, 0.478))
    tube((-0.005, 0, 0.219), (-0.174, 0, 0.54), 0.023)
    tube((-0.169, 0, 0.521), (-0.241, 0, 0.73), 0.014, alu)
    tube((-0.116, 0, 0.373), (0.319, 0, 0.54), 0.031)
    tube((0.349, 0, 0.463), (0.29, 0, 0.636), 0.025)
    tube((0.291, 0, 0.634), (0.264, 0, 0.934), 0.014, steel)
    tube((0.259, -0.217, 0.937), (0.259, 0.217, 0.937), 0.011, alu)
    for s in (-1, 1):
        tube((0.259, 0.131 * s, 0.937), (0.259, 0.232 * s, 0.937), 0.017, black)
        tube((0.255, 0.139 * s, 0.937), (0.306, 0.195 * s, 0.912), 0.008, black)
    path(
        f,
        "Iron",
        black,
        [(0.306, -0.192, 0.912), (0.482, -0.12, 0.653), (0.377, -0.039, 0.459), (0.418, -0.036, 0.319)],
        0.005,
        5,
    )
    box(f, "Lacquer", brown, 0.053, 0, 0.44, 0.046, 0.081, 0.072, 0.006)
    ellipse(f, "Lacquer", black, -0.226, 0, 0.734, 0.123, 0.083, 0.032, 11)
    rod(f, "Iron", steel, (-0.011, -0.072, 0.225), (-0.011, 0.059, 0.225), 0.081, 15)
    tube((-0.452, -0.046, 0.242), (-0.022, -0.06, 0.305), 0.006, black)
    tube((-0.452, -0.046, 0.202), (-0.014, -0.06, 0.146), 0.006, black)
    for s in (-1, 1):
        x = -0.01 + s * 0.054
        z = 0.224 + s * 0.107
        tube((-0.011, s * 0.063, 0.225), (x, s * 0.078, z), 0.012, graphite)
        box(f, "Lacquer", black, x, s * 0.126, z, 0.085, 0.112, 0.026)
    tube((-0.21, -0.024, 0.224), (-0.248, -0.166, 0.006), 0.011, graphite)


bike(corner.at(0.911, -0.239, 0.007))
views = {
    "front": ((10.547, -6.838, 1.648), (4.115, 0.329, 2.371), 52),
    "detail": ((4.377, -1.197, 1.578), (4.475, 1.979, 1.154), 54),
    "menu": (corner(1.45, -2.116, 1.663), corner(1.178, 0.479, 1.309), 62),
    "west": (west(0.416, -1.536, 1.68), west(1.257, 2.115, 1.139), 56),
}
