"""Yoro no Taki Ikebukuro building, east frontage. Street edge at y=0.
The tables face an open terrace, NOT a line of glass across the sidewalk.
x increases northward. The street-facing lot ends before Tobu Annex.
"""

from math import pi
from architecture import (
    W,
    H,
    wall,
    seal,
    room,
    light,
    plaque,
    framed,
    vent,
    window,
    entry,
    lift,
    staff,
    alu,
    steel,
    graphite,
    warm,
    day,
)
from alley_parts import lantern, a_board, table_set
from model import O, box, rod, bar, turn, section, sign, pane, instance

joint = 0x817877
tile = 0xDED6C9
clay = 0x976648
ink = 0x292324
iron = 0x343436
wine = 0x6C3124
nat = 0xB57440
paper = 0xF0DAB3
terrace = 0.047
ceiling = 3.274
roomRight = 7.642
f = O.at(z=terrace)
section("01 • white tile returns, glazed dining level, tinted office strips")
# At this distance the upper floors are shallow, but the opening behind
# the second floor glazing reads through to the ceiling battens.
wall(O, 0, W, 0x49464B, 3.301, H, 0.397, 0.214)
for a, b in [(0, 0.429), (W - 0.497, W)]:
    wall(O, a, b, tile, -0.19, H, -0.008, 0.547)
    seal(O, a, b, 0.139, H, -0.008, 0x9D9187, 0.155, 0.137)
    wall(O, a, b, 0x8B8178, -0.14, 0.217, -0.038, 0.449, "Wall", 0.006)
wall(O, 0.411, W - 0.46, steel, ceiling, 4.633, -0.062, 0.484, "Iron")
for i, (name, a, b) in enumerate(
    [("kan", 0.448, 3.493), ("yoro", 3.512, 6.814), ("ikken", 6.817, 10.174), ("fish", 10.192, W - 0.526)]
):
    sign(O, name, (a + b) / 2, -0.066, 3.879, b - a, 1.053, "Lit")
for height in (3.291, 4.465):
    box(O, "Iron", alu, W * 0.5, -0.103, height, W - 0.885, 0.118, 0.086)
# The glass band has four red marks on translucent blind stripes.
sill = 4.558
for j in range(7):
    z = sill + j * (H - sill) / 7
    step = (H - sill) / 7
    hi = z + step - (0.356 if j else 0.164)
    wall(O, 0.402, W - 0.456, 0xB9B3A9, hi, z + step, 0.013, 0.461)
    box(O, "Iron", alu, W / 2, 0.014, hi, W - 0.856, 0.103, 0.082)
    for k in range(4):
        x = 0.43 + (W - 0.93) * (k + 0.5) / 4
        span = (W - 0.93) * 0.25
        framed(
            O,
            x,
            0.204,
            (hi + z) / 2,
            span - 0.01,
            hi - z - 0.032,
            (0x465153, 0x3A4444, 0x445053, 0x4C565B)[(j + k // 2) % 4],
            0xABA79F,
            0.054,
            "Lacquer",
        )
        if j == 0:
            for t in range(4):
                pane(O, "Wall", 0x81837D, x, 0.158, z + 0.443 + 0.149 * t, span - 0.113, 0.078)
            rod(O, "Iron", 0xAD2526, (x, 0.139, z + 1.384), (x, 0.162, z + 1.384), 0.246, 24)
            sign(O, "seal", x, 0.136, z + 1.384, 0.338, 0.338)
            for t in (-1, 1):
                box(O, "Oak", 0x8C653F, x + t * 0.58, 0.112, z + 2.271, 0.051, 0.047, 1.354)
            box(O, "Glow", warm, x, 0.217, z + 2.822, 1.323, 0.108, 0.069)
        elif k == 0 and j > 2:
            vent(O, x, 0.171, z + 0.977, span - 0.282, 1.516, 6)
        else:
            box(O, "Iron", steel, x, 0.113, z + 1.398, 0.039, 0.069, hi - z - 0.189)
            box(O, "Iron", 0xB9AD9A, x, 0.137, z + 2.157, span - 0.126, 0.062, 0.051)
        pane(O, "Glass", 0xA9B4B6, x, 0.046, (z + hi) / 2, span - 0.065, hi - z - 0.088)
wall(O, 0.003, W - 0.009, steel, H - 0.18, H, -0.097, 0.704, "Iron")
section("02 • open porch, the two glazed entrances sit at different depths")
room(O, 0.396, W - 0.445, 11.32, ceiling, terrace, 0.634, 0x998E80, 0xDFD1BE, 0x66432D, 0xA8A29B)
# Hand-lettered wall on the left of the terrace, kitchen side.
g = O.at(0.51, 0.104, pi / 2)
plaque(g, "motto", 2.036, -0.013, 1.654, 3.855, 2.281, "Print", 0xD7C6AE, 0.015, 0.003)
for t in (0.577, 2.155, 3.806):
    box(O, "Iron", 0x9D9A91, 0.486, t, 2.98, 0.041, 0.039, 0.618)
# Recessed entrance shared by B1, second floor, third floor and upper offices.
wall(O, roomRight, 9.319, ink, terrace, ceiling, 3.641, 5.817)
wall(O, roomRight, 7.753, wine, terrace, ceiling, 3.632, 7.625, "Oak")
wall(O, 7.745, W - 0.524, 0x66432D, terrace, ceiling, 9.38, 0.122)
plaque(O, "tower", 8.478, 3.487, 1.593, 1.553, 1.976, "Lit", graphite, 0.152, 0.053)
plaque(O.at(9.342, 4.783, pi / 2), "grill", 0, -0.044, 1.448, 1.126, 1.629, "Lit", ink, 0.069, 0.031)
for x in (9.378, 12.817):
    box(O, "Iron", alu, x, 3.678, 1.656, 0.118, 0.221, 3.28)
entry(O, 9.483, 11.718, 3.747, ceiling, steel, False, True)
window(O, 11.766, 12.789, 1, 3.761, 0.164, ceiling, steel)
plaque(O, "daily", 12.267, 3.591, 1.476, 0.881, 1.331, "Lit", steel, 0.145)
lift(O, 10.684, 9.317, 0xBBBBB0, 1.503)
staff(f, 11.924, 12.849, 9.323, 0x79644E, 2.25, None)
for x in (9.779, 11.83):
    for y in (1.083, 3.167, 5.448, 7.921):
        light(O, x, y, ceiling, 32 if x < 10 else 0, day, 0.095)
# The left dining room: pass below the dark awning to reach the timber doors.
window(O, 0.621, 3.065, 2, 4.472, 0.154, 3.214, wine)
entry(O, 3.104, 5.086, 4.513, 3.205, wine, False)
window(O, 5.139, 7.511, 2, 4.458, 0.153, 3.218, wine)
for x in (0.568, 3.094, 5.112, 7.554):
    box(O, "Oak", wine, x, 4.465, 1.657, 0.093, 0.198, 3.184, 0.005)
box(O, "Iron", iron, 4.063, 4.294, 3.157, 7.154, 0.066, 0.063)
# Split hem, individual ties, a shallower illuminated fascia in front of it.
for i in range(8):
    x = 0.565 + (i + 0.5) * 0.873
    box(O, "Twill", 0x11182C, x, 4.316, 2.544, 0.867, 0.039, 1.268, 0.008)
    for dx in (-0.326, 0.326):
        box(O, "Twill", 0x171A23, x + dx, 4.292, 3.103, 0.077, 0.084, 0.161)
    if i:
        bar(O, "Twill", 0x393237, (x - 0.436, 4.261, 1.909), (x - 0.436, 4.261, 2.316), 0.008)
plaque(O, "noren", 4.036, 4.122, 2.738, 6.743, 0.809, "Lit", 0x141522, 0.168, 0.021)
sign(O, "cloth", 4.057, 4.283, 2.123, 6.753, 0.372)
for x in (0.889, 2.316, 3.498, 5.138, 6.83):
    for y in (0.537, 2.158, 3.686):
        rod(O, "Iron", iron, (x, y, 3.109), (x, y, ceiling), 0.018)
        rod(O, "Iron", iron, (x, y, 3.176), (x, y + 0.047, 2.973), 0.067, 10)
        rod(O, "Glow", day, (x, y + 0.046, 2.977), (x, y + 0.054, 2.956), 0.053, 10)
    light(O, x, 1.224, ceiling, 32, day)
    light(O, x, 3.126, ceiling, 30, day)

section("03 • two rows of red stools with menus at the ends of the tables")


def stool():
    box(O, "Lacquer", 0xB72521, 0, 0, 0.416, 0.342, 0.328, 0.083, 0.023)
    box(O, "Oak", ink, 0, 0, 0.357, 0.327, 0.312, 0.055, 0.009)
    for side in (-1, 1):
        x = side * 0.131
        for v in (-0.129, 0.129):
            box(O, "Oak", ink, x, v, 0.171, 0.046, 0.045, 0.342)
        box(O, "Iron", ink, x, 0, 0.131, 0.034, 0.26, 0.033)
        box(O, "Oak", ink, 0, x, 0.144, 0.264, 0.028, 0.032)


def meal_set(g, serve_from_back=False):
    # A double pedestal leaves the chairs free. Only condiments and a folded menu
    # are set out on unused tables.
    box(g, "Oak", nat, 0, 0, 0.729, 1.234, 0.694, 0.045, 0.011)
    for side in (-1, 1):
        x = side * 0.316
        box(g, "Iron", ink, x, 0, 0.029, 0.147, 0.581, 0.052, 0.011)
        box(g, "Iron", iron, x, 0, 0.368, 0.064, 0.065, 0.692)
        box(g, "Iron", iron, x, 0, 0.689, 0.143, 0.496, 0.045)
        # Omit the two back stools at the delivery end. This table faces
        # the pass and the staff aisle can turn into the middle of the room.
        for s in ((-1,) if serve_from_back else (-1, 1)):
            instance("Yoro stool", g.at(x, 0.536 * s, -0.031 * s + side * 0.053), stool)
    instance("Yoro service", g.at(-0.432, -0.012, 0, 0.7515), lambda: table_set(O, True))


for i, (x, y) in enumerate(
    (
        (1.263, 1.519),
        (1.297, 3.371),
        (5.574, 1.435),
        (5.637, 3.42),
        (1.396, 5.712),
        (1.432, 7.53),
        (5.978, 5.686),
        (5.947, 7.584),
    )
):
    meal_set(f.at(x, y, 0.009 * (i % 3 - 1)), serve_from_back=i == 7)
# Gap in the retractable belt on the right. A narrow aisle also runs
# straight through the middle between tables.
for x in (0.95, 3.528, 6.526):
    turn(
        f,
        "Iron",
        steel,
        x,
        0.331,
        0,
        [
            (0.163, 0),
            (0.162, 0.011),
            (0.103, 0.029),
            (0.036, 0.067),
            (0.029, 0.813),
            (0.045, 0.827),
            (0.044, 0.921),
        ],
        14,
    )
    rod(f, "Iron", iron, (x, 0.331, 0.823), (x, 0.331, 0.911), 0.048, 12)
box(f, "Twill", 0xBC2422, 3.738, 0.331, 0.86, 5.586, 0.015, 0.077)
a_board(f.at(7.997, 0.515, -0.282), 0.867, 1.304, "identity", iron)
a_board(f.at(9.393, 0.565, -0.074), 1.731, 1.053, "prices", iron)
a_board(f.at(8.663, 2.329, 0.244), 0.693, 1.291, "slate", steel)
a_board(f.at(12.291, 1.624, -0.567), 0.796, 1.434, "daily", ink)
section("04 • inner service counter, battens and hanging red and white paper shades")
for t in (5.381, 6.36, 7.32, 8.253):
    box(O, "Oak", wine, 4.028, t, 3.186, 6.939, 0.097, 0.179)
for side in (0, 1):
    x = 2.391 + side * 3.07
    for j in range(6):
        y = 5.053 + j * 0.667
        tint = 0xFF572D if (j + side) % 2 else warm
        instance(
            f"Yoro lantern {tint}",
            O.at(x, y),
            lambda c=tint: lantern(O, 0, 0, 2.577, 0.149, 0.403, ceiling, None, c),
        )
        if j % 3 == 1:
            light(O, x + 0.41, y, ceiling, 39, warm)
wall(O, 0.589, 6.58, 0x723822, 0.053, 1.193, 9.083, 0.31, "Oak")
wall(O, 0.589, 7.487, 0x3F281F, 2.026, ceiling, 9.161, 0.229, "Oak")
box(O, "Oak", clay, 3.581, 9.107, 1.209, 6.096, 0.608, 0.064, 0.011)
plaque(O, "paper", 4.057, 9.067, 2.239, 2.608, 0.357, "Lit", ink, 0.094)
for i in range(17):
    x = 0.916 + 0.345 * i
    if i % 6 == 1 or 6 <= i <= 10:
        continue
    h = [0.231, 0.327, 0.277, 0.294][i % 4]
    c = [0x614530, 0x33482D, 0x28201D][i % 3]
    turn(O, "Lacquer", c, x, 9.173, 1.242, [(0.047, 0), (0.051, h * 0.6), (0.023, h * 0.701), (0.017, h)], 9)
    rod(O, "Object", paper, (x, 9.173, 1.276), (x, 9.173, 1.346), 0.053, 9)
section("04 • Clear access at the right end, work lane and crockery behind the pass")
# Inferred fit-out, beyond the view in the reference. Keep the 1 m work lane
# empty, including cabinet pulls and serving lamps, up to a standing head.
wall(O, 0.58, 7.505, 0xD3C5AE, 0.88, 2.526, 11.208, 0.042)
for x in (1.137, 2.255, 3.373, 4.491, 5.609, 6.727):
    box(O, "Iron", 0x7E8280, x, 10.918, 0.456, 1.106, 0.537, 0.806)
    for dx in (-0.27, 0.27):
        box(O, "Iron", 0xABAFA9, x + dx, 10.641, 0.471, 0.531, 0.046, 0.728, 0.006)
        box(O, "Iron", graphite, x + dx, 10.604, 0.732, 0.247, 0.036, 0.022)
    box(O, "Iron", 0xBDC1B9, x, 10.898, 0.885, 1.117, 0.611, 0.052, 0.006)
for x in (1.637, 4.021, 6.448):
    light(O, x, 9.986, ceiling, 37, day)
# Extraction hood, baffles, steel backsplash and covered saucepans
box(O, "Iron", 0x898B80, 2.476, 11.169, 1.594, 3.522, 0.046, 1.349)
box(O, "Iron", graphite, 2.476, 10.862, 2.222, 3.716, 0.717, 0.183, 0.012)
box(O, "Iron", steel, 2.476, 10.984, 2.752, 3.439, 0.466, 1.053)
box(O, "Glow", 0xFFE6B4, 2.476, 10.534, 2.121, 3.328, 0.038, 0.019)
for k in range(16):
    box(O, "Iron", 0xB7B6AD, 0.812 + 0.221 * k, 10.859, 2.13, 0.087, 0.432, 0.029)
for x, r, h in ((1.503, 0.189, 0.254), (2.112, 0.213, 0.336), (2.817, 0.174, 0.175)):
    turn(O, "Iron", graphite, x, 10.84, 0.911, [(r + 0.025, 0), (r + 0.025, 0.039)], 14)
    turn(
        O,
        "Iron",
        0xC2C1BA,
        x,
        10.84,
        0.95,
        [(r - 0.017, 0), (r, 0.023), (r, h), (r + 0.009, h + 0.01), (r * 0.4, h + 0.033)],
        16,
    )
    rod(O, "Object", ink, (x, 10.84, 0.98 + h), (x, 10.84, 1.021 + h), 0.038)
    for s in (-1, 1):
        box(O, "Object", iron, x + (r + 0.042) * s, 10.84, 0.927 + h, 0.094, 0.038, 0.026)
# Wall rails, stacks of clean dishes at the cold end and on the sill.
for x in (4.526, 5.904, 7.179):
    box(O, "Iron", steel, x, 11.125, 1.614, 0.037, 0.153, 1.353)
for z in (1.485, 1.945):
    box(O, "Iron", alu, 5.856, 11.008, z - 0.019, 2.779, 0.403, 0.038)


def stack():
    for j in range(5):
        turn(
            O,
            "Object",
            0xFFF3DB,
            0,
            0,
            j * 0.012,
            [(0.052, 0), (0.103, 0.024), (0.103, 0.028), (0.069, 0.015)],
            12,
        )


for z, ns in [(1.945, [0, 1, 2, 4, 7]), (1.485, [1, 2, 3, 5, 6, 7, 8]), (0.911, [0, 1, 4, 8])]:
    for i in ns:
        instance("Yoro plates", O.at(4.727 + 0.269 * i, 10.937 if z > 1 else 10.784, 0, z), stack)
instance("Yoro plates", O.at(5.341, 9.038, 0, 1.241), stack)

views = {
    "counter": ((4.67, 4.733, 1.61), (4.715, 9.17, 1.7), 62),
    "front": ((6.746, -10.116, 1.648), (6.99, 0.059, 2.607), 57),
    "detail": ((6.647, -2.871, 1.64), (3.812, 4.391, 1.526), 57),
}
