"""West Exit Center Building. C8 and the tactile bands are a street layer.
The north frontage is not a continuous window. Keep the doors, service
equipment and secondary bay visibly separate from the recessed sign shops.
"""

from math import pi, cos, sin
from architecture import (
    W,
    H,
    frame,
    wall,
    room,
    entry,
    staff,
    window,
    shutter,
    blade,
    plaque,
    light,
    seal,
    day,
    warm,
    alu,
    steel,
    graphite,
    vent,
    blades,
)
from model import (
    O,
    box,
    add,
    bar,
    ellipse,
    grid,
    instance,
    letters,
    pane,
    path,
    rod,
    section,
    sign,
    turn,
    site,
    rng,
)

views = {
    "front": ((7.03, -26.1, 3.65), (10.863, 0, 13.615), 77),
    "detail": ((17.991, -5.081, 1.832), (14.967, 1.254, 1.243), 49),
    "entry": ((3.17, -5.127, 1.633), (2.12, 0.212, 1.827), 53),
    "shoe": ((11.394, -1.188, 1.607), (12.353, 1.217, 1.212), 60),
}
ivory, skin, tile = 0xE5E3DC, 0xC2BEAC, 0x9A8F81
ink, blue, red = 0x242425, 0x172B49, 0x762937
denim = 0x1D6282
stone = 0x464446
oak = 0xA7754F

section("C01 • White recessed grid and roof lettering")
width = W - 3.298
start = 1.611
base = 6.714
D = (H - base - 0.994) / 6
# Each cell has a deep reveal and a sill, with advertising only on the
# two karaoke levels. One continuous backplane closes the dark reveals.
wall(O, 0, W, stone, 6.254, H, 0.227, 0.14)
for u, v in ((0, 1.627), (W - 1.614, W)):
    wall(O, u, v, stone, 3.452, 6.265, 0.018, 0.34)
wall(O, 0, start, stone, 3.456, H, 0.008, 0.41)
wall(O, start + width, W, stone, 3.448, H, 0.009, 0.399)
wall(O, start, start + width, ivory, H - 1.281, H, -0.021, 0.354)
wall(O, start, start + width, ivory, base - 0.434, base, -0.017, 0.39)
for j in range(6):
    z = base + D * j
    h = z + D
    n = width / 10
    wall(O, start, start + width, ivory, z, z + 0.498, 0.021, 0.342)
    wall(O, start, start + width, ivory, h - 0.535, h, 0.02, 0.349)
    wall(O, start, start + width, tile, z, z + 0.061, 0.012, 0.163)
    for i in range(10):
        x = start + n * (i + 0.5)
        k = (z + h) / 2
        for s in (-1, 1):
            box(O, "Wall", 0xD7D5CF, x + s * (n * 0.5 - 0.102), 0.182, k, 0.196, 0.351, D - 0.016)
            box(O, "Wall", 0x7E7975, x, 0.163, k + s * (D * 0.5 - 0.502), n - 0.368, 0.296, 0.071)
            box(O, "Iron", 0x77716D, x + s * (n * 0.5 - 0.224), 0.129, k, 0.041, 0.111, D - 1.078)
        if j in (0, 1):
            txt = (
                [
                    "ball",
                    "tileカ",
                    "tileラ",
                    "tileオ",
                    "tileケ",
                    "tileま",
                    "tileね",
                    "tileき",
                    "tileね",
                    "tileこ",
                ]
                if j == 0
                else [None, "ball", "tileカ", "tileラ", "tileオ", "tileケ", "ball", None, "tile受", "tile3"]
            )
            if txt[i]:
                sign(O, txt[i], x, 0.121, k, n - 0.515, D - 1.311, "Lit")
            else:
                pane(O, "Glow", 0xF1E1B8, x, 0.121, k, n - 0.52, D - 1.314)
        else:
            pane(
                O,
                "Upper_Wall",
                rng.choice((0x464545, 0x4A4747, 0x484646, 0x645F55)),
                x,
                0.164,
                k,
                n - 0.437,
                D - 1.073,
            )
            if (i + 3 * j) % 11 in (0, 2):
                for b in range(9):
                    box(O, "Iron", 0x8C8378, x, 0.136, k - 0.876 + b * 0.214, n - 0.472, 0.044, 0.069)
        box(O, "Wall", tile, x - 0.5 * n, -0.004, k, 0.014, 0.027, D)
        box(O, "Iron", alu, x, 0.071, z + 0.466, n - 0.38, 0.214, 0.027)
for k in (4, 5):
    f, w = frame(k)
    lo, hi = (site["faces"][k]["tier"][s] for s in ("sill", "top"))
    wall(f, 0, w, 0x9B302C, lo, hi, 0.021, 0.262)
    sign(f, "roof" if k == 4 else "side", w / 2, 0.011, (lo + hi) / 2, w - 0.066, hi - lo - 0.068, "Lit")
    for i in range(round(w / 1.71)):
        x = (i + 0.5) * w / round(w / 1.71)
        box(f, "Iron", alu, x, 0.465, (hi + H) / 2, 0.147, 0.278, hi - H)
        bar(f, "Iron", steel, (x, 0.483, hi - 0.107), (x, 2.841, H), 0.097)
        bar(f, "Iron", steel, (x, 0.43, lo + 1.593), (x + 0.638, 0.361, H), 0.077)
        for s, z in ((1, hi), (-1, lo)):
            bar(f, "Iron", graphite, (x, 0.127, z), (x, -0.673, z + 0.396 * s), 0.061)
            box(f, "Iron", ink, x, -0.689, z + 0.367 * s, 0.286, 0.136, 0.184, 0.017, -0.75 * s)
            box(f, "Glow", warm, x, -0.621, z + 0.328 * s, 0.268, 0.022, 0.133, 0.01, -0.75 * s)
for tag, x, z, w, h, col in (
    ("club", 0.736, 24.611, 1.321, 9.61, 0x8D582F),
    ("bath", 0.736, 15.767, 1.326, 7.88, 0x986333),
    ("reception", 0.736, 11.144, 1.322, 1.117, ink),
    ("hotpot", W - 0.811, 23.55, 1.535, 11.421, 0x973430),
    ("shabu", W - 0.811, 14.394, 1.53, 6.586, 0xA34334),
):
    plaque(O, tag, x, -0.11, z, w, h, "Lit", col, 0.17)
for f, w in [frame(1), frame(2)]:
    wall(f, 0, w, 0x5D5653, 3.43, H, 0.028, 0.271)
    for j in range(7):
        z = 3.47 + j * 3.66
        box(f, "Iron", 0x7C746E, w * 0.5, 0.024, z, w, 0.077, 0.046)
        for t in range(4):
            x = w * 0.243 + t * 0.926
            pane(f, "Upper_Wall", 0x395359, x, 0.018, z + 1.78, 0.838, 2.827)
            box(f, "Iron", 0x71685D, x, 0.001, z + 1.976, 0.851, 0.072, 0.089)
    for x in (0.831, w - 0.819):
        wall(f, x - 0.299, x + 0.299, 0x7F7569, 3.364, H, 0.004, 0.36)
    x = w - 0.497 if f.a < 0 else 0.548
    for i, label in enumerate(["lunch", "hotpot", "voice", "books"]):
        blade(f, label, x, -0.803, 5.907 + 4.91 * i, 1.263, 4.702, alu)
p, L = frame(3)
wall(p, 0, L, 0x827B70, -0.221, H, 0.026, 0.27)
seal(p, 0, L, 0.06, H, 0.024, 0x514B46, 1.322, 1.796)
for n in range(4):
    x = 0.927 + n * 2.411
    wall(p, x - 0.274, x + 0.274, skin, 0.05, H, 0.009, 0.321)
    for h in (1.876, 7.276, 12.676):
        vent(p, x + 0.821, 0.008, h, 0.91, 1.287, 13)
staff(p, 1.717, 3.614, 0.016, steel, vents=True)

section("C02 • Second-floor dining room")
room(O, 1.651, W - 1.644, 4.576, 6.253, 3.665, 0.631, 0x685746, skin, start=0.089)
wall(O, 0, W, 0x797575, 3.351, 3.664, 0.07, 0.386)
for j in range(4):
    n = width * 0.25
    x = start + (j + 0.5) * n
    for s in (-1, 1):
        wall(O, x + n * 0.5 * s - 0.207, x + n * 0.5 * s + 0.207, ivory, 3.615, 6.372, 0.049, 0.467)
    if j == 3:
        plaque(O, "ootoya", x, 0.028, 4.948, n - 0.552, 2.388, "Lit", alu, 0.161)
        continue
    window(O, x - n / 2 + 0.204, x + n / 2 - 0.204, 3, 0.25, 3.75, 6.241, 0x826856, frost=4.276, rail=4.465)
    for i in (-1, 1):
        xx = x + i * 0.998
        light(O, xx, 1.662, 6.233, 44)
        rod(O, "Iron", 0x78644D, (xx, 1.248, 5.712), (xx, 1.248, 6.235), 0.01)
        ellipse(O, "Glow", 0xFFD18E, xx, 1.248, 5.608, 0.146, 0.146, 0.142, 14)
        box(O, "Oak", 0x6D4931, xx, 1.559, 4.073, 0.289, 0.632, 0.819)
        box(O, "Oak", oak, xx, 1.559, 4.485, 0.897, 0.915, 0.07, 0.019)
        for s in (-1, 1):
            box(O, "Cotton", red, xx + s * 0.69, 1.559, 4.034, 0.414, 0.757, 0.659, 0.052)
            box(O, "Cotton", red, xx + s * 0.902, 1.559, 4.313, 0.103, 0.763, 0.976, 0.019)
        plaque(O, "ootoya", xx, 4.415, 5.323, 0.806, 0.449, "Print", oak, 0.076)

section("C03 • Entrance to the underground restaurant")
# The narrow yellow return and closed bay are distinct from the covered
# subway stairs. Nothing is sold across the pedestrian path to C8.
S = 5.31
box(O, "Wall", 0xD7B799, 2.645, 1.024, 0.006, 5.181, 1.973, 0.174)
wall(O, 0.039, S, 0xE8C492, 0.05, 2.696, 4.512, 0.178)
box(O, "Wall", 0xF9EFCD, 2.652, 2.431, 2.748, 5.281, 4.647, 0.105)
for x in (1.298, 4.547):
    box(O, "Oak", 0xAD7C4D, x, 2.416, 1.267, 0.211, 4.424, 2.936)

wall(O, 0, 1.429, ink, -0.218, 3.489, 0.028, 0.644)
wall(O, 4.446, S, ink, -0.218, 3.485, 0.034, 0.892)
plaque(O, "shabu", 0.718, 0.008, 1.246, 1.221, 2.298, "Lit", ink, 0.125, 0.014)
# The front step is inside the parcel. Two offset panels and a brass
# waist rail continue behind the hanging cloth, with a view down to B1.
entry(O, 1.454, 4.427, 0.657, 2.249, 0x77543A, False)
box(O, "Iron", 0xBA9167, 2.941, 0.589, 1.012, 2.962, 0.065, 0.084, 0.005)
for i in range(8):
    x = 1.644 + i * 0.371
    for j in range(2):
        box(
            O,
            "Wall",
            0xE7C6A4 if (i + j) % 3 else 0xD7B091,
            x,
            0.189 + j * 0.271,
            0.096,
            0.366,
            0.263,
            0.036,
            0.003,
        )
    box(O, "Wall", 0xBC906E, x, 0.057, 0.001, 0.365, 0.029, 0.193)
# Separate silk panels with a narrow weighted seam and a bowed hem.
rod(O, "Iron", 0x48392E, (1.402, 0.344, 2.302), (4.477, 0.344, 2.302), 0.021)
for i in range(6):
    x = 1.469 + i * 0.493

    def fold(u, t):
        phase = u * 2 * pi + 0.971 * i
        return O(
            x + 0.475 * u + 0.062 * (1 - t) * (i - 2) * 0.21,
            0.337 + (sin(phase) + 0.44 * cos(phase * 2)) * (0.016 + 0.013 * t),
            1.816 + 0.479 * t + (0.014 * sin(phase) + 0.033 * u * (i % 2 - 0.5)) * (1 - t),
        )

    grid("Cotton", 0xF9F5D9, 14, 3, fold)
    path(O, "Cotton", 0xD7BC96, [fold(j / 14, 0.025) for j in range(15)], 0.004)
for i in (0, 1):
    sign(O, "rim" + str(i), 2.698 + i * 0.492, 0.293, 1.941, 0.367, 0.133)

for x in (1.698, 2.929, 4.131):
    light(O, x, 0.284, 2.274, 41, warm, 0.058)
    light(O, x, 1.347, 2.687, 39, warm, 0.068)
# Narrow handbills and the two folding price lists face passers-by.
for x, z, key, w, h in [
    (3.339, 1.586, "red-menu", 0.321, 0.393),
    (3.732, 1.579, "green-menu", 0.373, 0.422),
    (4.037, 1.214, "white-menu", 0.288, 0.212),
    (1.849, 1.265, "red-menu", 0.301, 0.362),
    (3.563, 0.733, "white-menu", 0.581, 0.386),
    (3.951, 0.729, "green-menu", 0.171, 0.385),
    (3.228, 0.318, "eat", 0.411, 0.106),
]:
    # Handbills fixed to the door glass between, not in front of, the pulls.
    sign(O, key, x, 0.640, z, w, h)

# The first tread drops from the landing, without a step up or a slab of
# pavement across the opening. Keep the cut behind the entrance threshold.
stairwell = (3.007, 1.994, 4.375, 4.37)
rise, going, sill = 0.157, 0.293, 0.093
for x in (2.953, 4.429):
    box(O, "Oak", 0x774735, x, 3.216, -0.326, 0.127, 2.567, 2.661)
    box(O, "Oak", 0xAA7C56, x, 3.222, 1.013, 0.157, 2.573, 0.054, 0.008)
box(O, "Oak", 0x7A4A31, 3.691, 4.464, -0.882, 1.568, 0.209, 1.821)
for j in range(8):
    y = 2.011 + j * going
    z = sill - (j + 1) * rise
    box(O, "Wall", 0xDCC1A2 if j < 6 else 0xB09473, 3.691, y + going / 2, z - 0.119, 1.36, going, 0.238)
    box(O, "Iron", 0x684736, 3.691, y + 0.029, z + 0.002, 1.34, 0.038, 0.006)
    for k in (-1, 1):
        box(O, "Iron", 0xBA9167, 3.691, y + 0.031 + k * 0.012, z + 0.005, 1.326, 0.004, 0.002)
    if j % 2 == 1:
        box(O, "Iron", ink, 4.36, y + 0.147, z + 0.31, 0.034, 0.142, 0.069, 0.006)
        box(O, "Glow", 0xFFF0CF, 4.339, y + 0.147, z + 0.307, 0.01, 0.105, 0.025)
for x in (3.077, 4.305):
    path(O, "Iron", 0x9D713F, [(x, 1.561, 1.063), (x, 2.011, 1.063), (x, 4.355, 1.063 - 8 * rise)], 0.031, 10)
    for j in (-2, -1, 2, 5, 7):
        y = 1.612 if j == -2 else 1.935 if j == -1 else 2.011 + (j + 0.5) * going
        h = sill - max(j + 1, 0) * rise
        rod(O, "Iron", alu, (x, y, h), (x, y, 1.063 - max(0, y - 2.011) * rise / going), 0.019)
        rod(O, "Iron", steel, (x, y, h), (x, y, h + 0.019), 0.044)
# Menu book, sign-in pad, ceramic planter and a small shelf at the left
# of the stairs. Staff can reach the shelf from the landing.
box(O, "Oak", 0x725034, 2.203, 1.893, 0.569, 1.243, 0.339, 0.957, 0.015)
box(O, "Oak", 0xBA8959, 2.198, 1.854, 1.082, 1.321, 0.435, 0.078, 0.013)
for x in (1.64, 2.197, 2.759):
    box(O, "Oak", 0xA76C43, x, 1.723, 0.569, 0.043, 0.046, 0.92)
for j in range(2):
    x = 1.861 + 0.194 * j
    a = -0.279 if j == 0 else 0.197
    g = O.at(x, 1.883, a, 1.121)
    box(g, "Oak", ink, 0, 0.003, 0.151, 0.178, 0.019, 0.302, 0.006, -0.146)
    sign(g, "red-menu" if j == 0 else "green-menu", 0, -0.009, 0.151, 0.164, 0.27, "Print", -0.146)
    box(g, "Oak", ink, 0, 0.023, 0.016, 0.173, 0.114, 0.024)
box(O, "Oak", 0x503629, 2.362, 1.843, 1.132, 0.238, 0.283, 0.022, 0.006)
box(O, "Wall", ivory, 2.354, 1.845, 1.145, 0.212, 0.267, 0.005)
for j in range(10):
    box(O, "Iron", alu, 2.355, 1.736 + 0.024 * j, 1.148, 0.196, 0.0015, 0.0016)
rod(O, "Lacquer", ink, (2.463, 1.764, 1.153), (2.454, 1.907, 1.153), 0.006)
# Wall behind the rail on the landing and a sprig in a ceramic pot.
wall(O, 1.34, 3.022, 0xB28B68, 0.078, 2.672, 2.081, 0.135, "Oak")
blades(O, 2.151, 2.066, 0.545, 1.451, 0.846, 19, 0x886747)
plaque(O, "shabu-title", 2.228, 2.045, 1.682, 1.143, 0.846, "Lit", ink, 0.052, 0.022)
plaque(O, "down", 3.697, 4.405, 1.244, 1.318, 0.624, "Lit", ink, 0.088, 0.01)
turn(O, "Wall", 0xDECF9A, 2.676, 1.882, 1.121, [(0.062, 0), (0.086, 0.121), (0.067, 0.157), (0.052, 0.19)])
for i in range(12):
    a = i * 2.4
    rod(
        O,
        "Cotton",
        0x557832,
        (2.676, 1.882, 1.301),
        (2.676 + 0.159 * cos(a), 1.882 + 0.097 * sin(a), 1.439 + 0.063 * sin(2 * a)),
        0.026,
        6,
        tip=0.005,
    )

wall(O, 0, S, ink, 2.258, 3.508, 0.029, 0.331)
for j in range(33):
    box(O, "Iron", 0x413B36, 0.051 + 0.162 * j, -0.023, 2.891, 0.057, 0.131, 1.223, 0.005)
letters(O, "しゃぶ葉", 3.212, -0.172, 2.916, 3.452, 0.739, 0xE4F6F2, 0.072)
ellipse(O, "Glow", 0xE8FFEE, 0.887, -0.139, 2.901, 0.49, 0.11, 0.433, 16)
for j in range(3):
    ellipse(
        O, "Lacquer", 0x21936A, 0.716 + j * 0.163, -0.136, 3.325 + 0.071 * (j % 2), 0.081, 0.067, 0.151, 9
    )
letters(O, "葉", 0.875, -0.262, 2.912, 0.399, 0.438, 0x347654, 0.035, "Wall")
wall(O, S, 5.647, 0xD29A43, -0.211, 3.432, 0.033, 0.362)
wall(O, 5.647, 10.33, 0xCCC0AD, -0.221, 3.432, 0.042, 0.244)
shutter(O, 5.774, 10.23, 0.009, 2.713, 0xC4BCB1)
for j in range(3):
    box(O, "Iron", skin, 7.934, 0.007, 2.968 + 0.113 * j, 4.622, 0.059, 0.061)


section("C04 • Recessed shoe store, open display and leather uppers")


# Each last is a loft through heel, instep and toe. The soles and the opening
# are separate. Colour and tilt change by pair; no texture planes for the shoes.
def shoe(col, rake=0):
    # Local pitch around the heel-to-toe direction for a pair displayed on
    # a sloping ledge. Rotate the actual sole, laces and heel together.
    def sole(x, y, z):
        return O(x, y * cos(rake) - z * sin(rake), y * sin(rake) + z * cos(rake))

    rows = [
        (-0.154, 0.009, 0.048),
        (-0.143, 0.036, 0.059),
        (-0.113, 0.052, 0.065),
        (-0.072, 0.055, 0.074),
        (-0.021, 0.046, 0.098),
        (0.033, 0.038, 0.119),
        (0.097, 0.039, 0.093),
        (0.131, 0.034, 0.101),
        (0.144, 0.016, 0.084),
    ]
    vv = []
    for y, r, z in rows:
        for j in range(9):
            a = (0.185 + j * 0.07875) * pi
            x = r * cos(a) / 0.84
            h = 0.024 + (z - 0.024) * sin(j * pi / 8) ** 0.6
            vv.append(sole(x, y, h))
    face = [(i + 9, i + 10, i + 1, i) for i in range(len(vv) - 9) if i % 9 != 8]
    face.extend([tuple(range(9)), tuple(range(len(vv) - 1, len(vv) - 10, -1))])
    add("Object", col, vv, face, smooth=True)
    p = [(r + 0.002, y) for y, r, _ in rows] + [(-r - 0.002, y) for y, r, _ in rows[::-1]]
    n = len(p)
    add(
        "Object",
        ink,
        [sole(x, y, h if h > 0.01 or y > -0.07 else 0) for h in (0.008, 0.026) for x, y in p],
        [(j, (j + 1) % n, (j + 1) % n + n, j + n) for j in range(n)]
        + [tuple(range(n, n * 2)), tuple(range(n - 1, -1, -1))],
    )
    box(sole, "Object", 0x37251E, 0, 0.089, 0.006, 0.061, 0.077, 0.012)
    # Padded collar and recessed dark lining, with the back seam proud.
    rim = [
        (0.025 * cos(i * pi / 6), 0.084 + 0.047 * sin(i * pi / 6), 0.106 - 0.003 * sin(i * pi / 6))
        for i in range(12)
    ]
    add("Object", 0x241D19, [sole(*a) for a in rim], [tuple(range(12))])
    add(
        "Object",
        col,
        [
            sole(
                0.025 * w * cos(i * pi / 6), 0.084 + 0.047 * w * sin(i * pi / 6), h - 0.003 * sin(i * pi / 6)
            )
            for w, h in [(1, 0.107), (1.19, 0.102)]
            for i in range(12)
        ],
        [(12 + j, 12 + (j + 1) % 12, (j + 1) % 12, j) for j in range(12)],
        smooth=True,
    )
    box(sole, "Object", 0x574436, 0, 0.142, 0.059, 0.012, 0.006, 0.059)
    lace = 0xC6A47F if col == 0xA4845E else (0x413332 if col == 0x513127 else 0x43403A)
    if col != 0xA4845E:
        for i in range(3):
            box(sole, "Rib", lace, 0, -0.023 + i * 0.018, 0.101 + i * 0.007, 0.046, 0.005, 0.005)
    else:
        box(sole, "Rib", 0x855C3B, 0, -0.009, 0.105, 0.067, 0.018, 0.007, 0, 0.36)
        box(sole, "Rib", 0xC7AD67, 0.027, -0.009, 0.103, 0.014, 0.02, 0.01, 0, 0.36)


def pairs(f, x, y, z, col, j, rake=0):
    theta = (0.118 if j % 3 else -0.04) if not rake else 0.0
    for side in (-1, 1):
        g = f.at(x + 0.068 * side, y, (0 if rake else 0.046) * side + theta, z)
        instance(
            ("Tilted " if rake else "Last ") + "%x" % col, g, lambda: shoe(col, rake), 1 if j % 4 else 0.916
        )


room(O, 10.292, 13.682, 6.832, 2.573, 0.047, 0.537, 0xC5B39D, 0xBE9665, start=0.067)
wall(O, 10.291, 11.253, red, -0.226, 2.397, 0.024, 0.63, "Lacquer", 0.009)
wall(O, 13.486, 13.692, skin, -0.232, 3.441, 0.029, 0.637)
wall(O, 10.292, 13.682, skin, 2.346, 3.467, 0.026, 0.495)
for i in range(4):
    box(O, "Iron", 0x948C7A, 11.997, 0.022, 2.376 + i * 0.107, 3.374, 0.176, 0.04, 0.005)
letters(O, "REGAL SHOES", 11.992, -0.032, 3.118, 2.866, 0.337, 0xF5F1E8, 0.089, "Iron")
letters(O, "REGAL", 10.749, 0.011, 1.434, 0.558, 0.092, 0xF5EEE3, 0.016, "Iron")
entry(O, 11.267, 12.811, 0.727, 2.622, 0x75624A, False)


# Display bags on the overhead rail are smaller than the shipping boxes.
def handbag(f, x, y, z, c):
    box(f, "Lacquer", c, x, y, z + 0.108, 0.274, 0.162, 0.207, 0.024)
    box(f, "Cotton", 0x81553F, x, y, z + 0.205, 0.268, 0.158, 0.021, 0.009)
    for side in (-1, 1):
        path(
            f,
            "Oak",
            0x563A27,
            [
                (x + 0.084 * cos(t * pi / 8), y + side * 0.063, z + 0.219 + 0.097 * sin(t * pi / 8))
                for t in range(9)
            ],
            0.009,
        )
    for side in (-1, 1):
        box(f, "Oak", 0x5F4639, x + side * 0.084, y - 0.083, z + 0.151, 0.014, 0.009, 0.12, 0.002)
    box(f, "Iron", 0xB9965A, x, y - 0.085, z + 0.176, 0.041, 0.008, 0.02, 0.002)


window(O, 12.834, 13.505, 1, 0.096, 0.637, 2.363, 0x746B5B)
box(O, "Wall", skin, 13.169, 0.479, 0.342, 0.689, 0.884, 0.599, 0.015)
# The verticals span the shelves. The small shelf-edge cards have clips.
for x in (12.909, 13.438):
    box(O, "Iron", alu, x, 0.608, 1.495, 0.027, 0.046, 1.736)
for i, h in enumerate((0.651, 1.071, 1.493, 1.905)):
    box(O, "Iron", 0x9C9482, 13.171, 0.412, h, 0.582, 0.493, 0.032, 0.005)
    if i == 3:
        handbag(O, 13.109, 0.401, h + 0.016, 0x936750)
    else:
        pairs(O, 13.053, 0.408, h + 0.016, [0x513127, 0x27262A, 0xA4845E][i], i)
    plaque(O, "yen", 13.35, 0.214, h + 0.059, 0.146, 0.076, "Print", 0x725136, 0.009, 0.003)
    box(O, "Iron", alu, 13.349, 0.236, h + 0.031, 0.073, 0.035, 0.038)
    light(O, 13.198, 0.326, h + 0.397 if i < 3 else 2.341, 4, day, 0.048)
# Ordinary street shoes are displayed in inclined pairs on oak to the left.
# The wall opposite has square ivory dividers, softer colours and leather bags.
cols = (0x27262A, 0x513127, 0x27262A, 0x27262A, 0xA4845E)
for side in range(2):
    f = O.at(10.722 if not side else 13.209, 3.827, pi / 2 if not side else -pi / 2)
    oak_side = side == 0
    colour = 0xC08A50 if oak_side else 0xDED6C2
    box(f, "Oak", colour, 0, 0.273, 1.253, 4.912, 0.061, 2.416)
    box(f, "Oak", 0x786043 if oak_side else 0x97876C, 0, 0.037, 0.117, 4.794, 0.312, 0.14)
    box(f, "Oak", colour, 0, 0.012, 0.203, 4.91, 0.406, 0.038, 0.004)
    if not oak_side:
        for i in range(7):
            box(f, "Oak", colour, -2.406 + i * 0.802, 0.048, 1.178, 0.033, 0.399, 1.924, 0.002)
    # Stop short of eye level for the shallow spotlights. Fixed stops
    # at each toe keep shoes on their sloped shelves.
    for h in range(5):
        z = 0.392 + 0.369 * h
        rake = 0.254 if (oak_side and h < 4) else 0
        box(f, "Oak", colour, 0, 0.046, z, 4.846, 0.402, 0.035, 0.006, rake)
        front = 0.046 - 0.201 * cos(rake)
        bottom = z - 0.201 * sin(rake)
        box(f, "Glow", 0xFFF2D6, 0, front + 0.037, bottom - 0.021, 4.688, 0.018, 0.013)
        box(f, "Iron", 0xB9965A if oak_side else 0xAD9984, 0, front, bottom, 4.855, 0.014, 0.049)
        if rake:
            box(f, "Oak", 0x875733, 0, front + 0.018, bottom + 0.034, 4.834, 0.015, 0.041)
        for i in range(12):
            x = -2.205 + i * 0.401
            if h == 4 and ((i + side) % 4 == 1):
                handbag(f, x, 0.039, z + 0.017, [0x896038, 0x3F4256, 0xD7845B, 0x31292A][(i // 4 + side) % 4])
            elif h == 4 and (i + side) % 3:
                box(f, "Lacquer", red, x, 0.016, z + 0.083, 0.303, 0.228, 0.132, 0.009)
                box(f, "Lacquer", 0xA33738, x, 0.016, z + 0.145, 0.313, 0.237, 0.028, 0.005)
                sign(f, "regal", x, -0.104, z + 0.091, 0.16, 0.053)
            elif (i * 5 + h * 7 + side) % 13 != 2:
                col = (
                    cols[(i + 3 * h + side) % 5] if oak_side else (0xA4845E, 0x27262A, 0x513127)[(h + i) % 3]
                )
                pairs(f, x, 0.046, z + 0.0175 / cos(rake), col, i + h, rake)
                sign(f, "sole", x, front - 0.008, bottom, 0.152, 0.033, "Tag")
    for i in range(4):
        light(f, -1.815 + 1.211 * i, -0.398, 2.569, 22, warm, 0.062)

# A low mirror on the back of the red jamb faces the fitting stool.
box(O, "Oak", oak, 10.768, 0.857, 0.541, 0.672, 0.043, 0.842, 0.011)
box(O, "Lacquer", 0xB7BDB5, 10.768, 0.881, 0.536, 0.622, 0.016, 0.782, 0.005)
box(O, "Lacquer", 0x702737, 11.899, 6.684, 2.248, 1.769, 0.054, 0.361, 0.011)
sign(O, "regal", 11.899, 6.645, 2.248, 0.972, 0.26, "Lit")
box(O, "Oak", 0x7C5037, 12.361, 5.531, 0.237, 0.456, 0.998, 0.38, 0.019)
box(O, "Cotton", 0x6B3635, 12.361, 5.533, 0.472, 0.473, 1.027, 0.102, 0.033)
for side in (-1, 1):
    box(O, "Twill", 0xC89069, 12.361 + side * 0.234, 5.531, 0.468, 0.005, 0.988, 0.006)
# Rear accessories and fitting kit.
box(O, "Oak", 0x83512D, 11.965, 6.581, 1.929, 2.754, 0.191, 0.042)
for j in range(12):
    x = 10.837 + j * 0.176
    rod(O, "Iron", alu, (x, 6.568, 1.922), (x, 6.431, 1.922), 0.013)
    box(O, "Lacquer", cols[j % 5], x, 6.452, 1.28, 0.049, 0.037, 1.323, 0.006)
    box(O, "Iron", 0xB99A66, x, 6.44, 1.933, 0.062, 0.051, 0.081, 0.006)
for y in (0.371, 1.557, 4.991):
    light(O, 11.886, y, 2.563, 29)

section("C05 • Separate smoking room and the blue purchase counter")
room(O, 13.678, 15.797, 3.591, 2.863, 0.049, 0.452, 0x898379, 0x98948F, start=0.047)
wall(O, 13.684, 15.807, 0x185F39, 2.373, 3.457, 0.035, 0.37)
plaque(O, "heat", 14.727, 0.01, 3.155, 2.001, 0.443, "Lit", alu, 0.041)
plaque(O, "smoke", 14.727, 0.009, 2.643, 2.001, 0.467, "Lit", alu, 0.041)
entry(O, 13.823, 15.198, 0.168, 2.48, alu, False)
wall(O, 15.199, 15.81, ivory, -0.196, 2.47, 0.036, 0.249)
plaque(O, "room", 15.486, 0.018, 1.343, 0.511, 1.955, "Print", alu, 0.041)
plaque(O, "only", 14.52, 0.078, 1.689, 0.827, 0.247)
window(O, 13.817, 15.178, 1, 0.251, 0.127, 2.352, steel, 0.919)
light(O, 14.587, 1.464, 2.861, 31, day)
vent(O, 14.754, 3.431, 2.332, 1.284, 0.427, 9)
box(O, "Iron", steel, 14.711, 2.934, 0.916, 1.733, 0.329, 0.037, 0.006)
for i in range(3):
    rod(O, "Iron", alu, (14.128 + i * 0.558, 2.927, 0.064), (14.128 + i * 0.558, 2.927, 0.971), 0.112, 15)
K = 15.801
room(O, K, W, 4.137, 2.643, 0.048, 0.427, 0x82745D, 0x897867, start=0.073, rake=-0.29)
wall(O, K, 16.484, blue, -0.222, 2.586, 0.021, 0.927)
wall(O, K, W, blue, 2.344, 3.462, 0.008, 0.531)
box(O, "Twill", blue, 18.084, -0.106, 3.483, 4.509, 0.322, 0.061, 0.013, 0.211)
letters(O, "こやし屋", 17.758, -0.057, 2.901, 2.172, 0.531, 0xD5E0E4, 0.069)
# Recessed cobalt valance, folded crown and hexagonal monogram.
for j in range(28):
    x = 15.932 + j * 0.156
    half = 0.078
    path(
        O,
        "Twill",
        0x2E4669,
        [(x - half, -0.262, 3.48), (x, -0.267, 3.423), (x + half, -0.262, 3.48)],
        0.027,
    )
    box(O, "Twill", 0x152744, x, -0.245, 3.489, 0.15, 0.042, 0.091)
rod(O, "Wall", ivory, (16.21, -0.027, 2.873), (16.21, -0.131, 2.873), 0.324, 6)
rod(O, "Lacquer", blue, (16.21, -0.131, 2.873), (16.21, -0.155, 2.873), 0.27, 6)
for x, h in [(16.116, 0.204), (16.21, 0.32), (16.304, 0.246)]:
    box(O, "Wall", ivory, x, -0.164, 2.849, 0.061, 0.022, h)
sign(O, "purchase", 19.98, -0.014, 2.714, 2.144, 0.311, "Lit")
for i, c in enumerate((red, 0xE1AC33, 0x5B9441, 0x1D7F9F)):
    box(O, "Lacquer", c, 21.271 + i * 0.119, -0.041, 2.723, 0.091, 0.127, 0.356)
sign(O, "badge", 16.144, 0.009, 1.248, 0.531, 2.198, "Lit")
box(O, "Cotton", blue, 17.287, 0.504, 0.056, 1.627, 1.049, 0.019)
entry(O, 16.493, 18.051, 0.825, 2.621, 0x47382D)
for j in range(6):
    x = 16.627 + 0.259 * j
    box(O, "Twill", blue, x, 0.214, 1.998, 0.254, 0.017, 0.659, 0.003)
    sign(O, "fold" + str(j), x, 0.203, 1.998, 0.252, 0.661)
rod(O, "Iron", alu, (16.418, 0.213, 2.349), (18.091, 0.213, 2.349), 0.018)
wall(O, 18.068, W, 0x6E4F3D, -0.17, 2.373, 0.1, 0.601, "Oak")
plaque(O, "screen", 19.064, 0.063, 1.723, 1.921, 0.889, "Lit", ink, 0.058)
blades(O, 19.077, 0.062, 0.661, 1.965, 1.169, 23, 0xC1B39C)
plaque(O, "list", 20.992, 0.039, 2.153, 1.653, 0.239, "Lit", blue, 0.077)
for j in range(3):
    for i in range(3):
        x, z = 20.446 + 0.537 * j, 0.477 + 0.556 * i
        rod(O, "Lacquer", blue, (x, 0.045, z), (x, 0.118, z), 0.213, 6)
        if i == 2:
            ellipse(O, "Iron", 0xD8B458, x, 0.03, z, 0.079, 0.027, 0.079)
        else:
            box(O, "Wall", ivory, x, 0.035, z, 0.158, 0.031, 0.136, 0.012)
            if j % 2 == 0:
                bar(O, "Iron", alu, (x - 0.063, 0.026, z + 0.05), (x + 0.061, 0.026, z + 0.05), 0.042)
for x in (16.76, 17.716, 19.16):
    light(O, x, 1.454, 2.641, 34, day)
box(O, "Oak", oak, 17.654, 2.765, 0.531, 2.38, 0.566, 0.964, 0.017)
box(O, "Wall", ivory, 17.647, 2.765, 1.024, 2.549, 0.611, 0.047, 0.017)
plaque(O, "screen", 17.674, 3.993, 1.752, 1.707, 0.729, "Lit", ink, 0.107)
for x in (17.12, 18.087):
    rod(O, "Iron", steel, (x, 2.044, 0.054), (x, 2.044, 0.672), 0.039)
    rod(O, "Iron", alu, (x, 2.044, 0.048), (x, 2.044, 0.074), 0.204, 18)
    rod(O, "Lacquer", 0x543B2F, (x, 2.044, 0.633), (x, 2.044, 0.684), 0.203, 20)
    rod(O, "Cotton", 0x92664A, (x, 2.044, 0.67), (x, 2.044, 0.737), 0.209, 22)
    for a in (-0.131, 0.131):
        rod(O, "Iron", steel, (x + a, 1.892, 0.66), (x + a, 1.841, 1.04), 0.016)
    box(O, "Cotton", 0x80533E, x, 1.847, 0.971, 0.373, 0.064, 0.169, 0.026, 0.135)
    box(O, "Cotton", 0x234645, x, 2.697, 1.058, 0.518, 0.36, 0.021, 0.005)
# Closed scales, hand lens, ticket tray and a hooded task light.
box(O, "Iron", alu, 17.604, 2.803, 1.097, 0.342, 0.361, 0.099, 0.018)
box(O, "Lacquer", ink, 17.606, 2.617, 1.096, 0.219, 0.019, 0.039, 0.004)
rod(O, "Iron", steel, (17.604, 2.86, 1.145), (17.604, 2.86, 1.166), 0.106, 18)
for j in range(3):
    box(O, "Lacquer", ivory, 17.673 + 0.024 * j, 2.603, 1.097, 0.016, 0.009, 0.015)
g = O.at(17.196, 2.667, -0.281, 1.069)
rod(g, "Iron", ink, (0, 0, 0), (0, 0, 0.042), 0.033, 15)
rod(g, "Iron", alu, (0, 0, 0.042), (0, 0, 0.049), 0.031, 15)
rod(g, "Glass", 0xBCD9D8, (0, 0, 0.049), (0, 0, 0.054), 0.026, 15)
box(g, "Iron", steel, -0.036, 0, 0.028, 0.045, 0.017, 0.01)
for i in range(3):
    box(O, "Lacquer", 0x794832, 16.706, 2.815, 1.064 + i * 0.024, 0.215, 0.287, 0.024, 0.007)
rod(O, "Iron", ink, (18.461, 2.962, 1.044), (18.461, 2.962, 1.081), 0.116, 16)
path(O, "Iron", steel, [(18.461, 2.962, 1.064), (18.461, 2.962, 1.428), (18.181, 2.74, 1.478)], 0.019, 9)
box(O, "Iron", ink, 18.146, 2.739, 1.467, 0.289, 0.128, 0.049, 0.012)
box(O, "Glow", 0xFFF4D8, 18.146, 2.739, 1.44, 0.253, 0.107, 0.009)
# The opening photograph shows a narrow freestanding easel at the left
# jamb under the noren. Keep the right-hand metre clear to the threshold.
for x in (16.548, 16.966):
    box(O, "Iron", alu, x, 0.224, 0.601, 0.022, 0.034, 1.082)
    bar(O, "Iron", steel, (x, 0.232, 1.02), (x, 0.518, 0.073), 0.022)
    box(O, "Iron", ink, x, 0.358, 0.082, 0.034, 0.361, 0.035)
    rod(O, "Iron", steel, (x, 0.207, 0.55), (x, 0.411, 0.55), 0.006)
box(O, "Iron", blue, 16.757, 0.22, 0.625, 0.421, 0.027, 1.014, 0.006)
sign(O, "board", 16.757, 0.203, 0.647, 0.387, 0.869, "Print")
# Returns meet the entrance of the upper tenants, not an invented second shop.
for j in (1, 2):
    g, w = frame(j)
    wall(g, 0, w, stone, 2.682, 3.543, 0.02, 0.248)
    wall(g, 0.031, 0.621, stone, -0.218, 2.779, 0.02, 0.278)
    wall(g, w - 0.616, w, stone, -0.247, 2.812, 0.019, 0.292)
    if j == 2:
        room(
            g,
            0.607,
            w - 0.566,
            2.436,
            2.738,
            0.049,
            0.435,
            0x776B63,
            0x897D74,
            start=0.113,
            left_rake=0.507,
            rake=-0.147,
        )
        entry(g, 1.34, 3.477, 0.607, 2.73, 0x89745B, False)
        wall(g, 0.547, 1.337, stone, -0.211, 2.733, 0.026, 0.611)
        wall(g, 3.476, w - 0.557, 0x817B72, -0.211, 2.751, 0.028, 0.621)
        plaque(g, "lobby", 2.43, -0.053, 3.076, 3.431, 0.471, "Lit", alu, 0.102)
        plaque(g, "tenants", 4.003, 0.012, 1.616, 0.801, 1.076, "Print", steel, 0.065)
        for x in (2.055, 3.063):
            light(g, x, 1.477, 2.736, 37, day)
    else:
        shutter(g, 0.62, w - 0.613, 0.029, 2.662, 0x826C5E)
        plaque(g, "club", w - 0.299, 0.018, 1.615, 0.499, 1.646, "Lit", alu, 0.077)
