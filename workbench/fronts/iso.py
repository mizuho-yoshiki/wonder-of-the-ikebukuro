"""ISO building. Facets 6,5,4 follow the bent corner. Distant study:
reopening name on the documented old cafe bay, no walkable interior."""

from math import pi
from architecture import (
    H,
    W,
    day,
    alu,
    steel,
    graphite,
    wall,
    room,
    light,
    plaque,
    drainage,
    framed,
    seal,
    window,
    entry,
    frame,
    plinth,
    lift,
    staff,
    vent,
    blade,
)
from model import O, box, pane, bar, rod, path, turn, section, sign, ellipse

gray = 0xB2ABA3
anodized = 0xABA49D
smoke = 0x474445
cream = 0xE2D3BA
red = 0x9A221E
coffee = 0x493632
navy = 0x262D43
birch = 0xB68A62
base = 3.849
section("01  Alternating glass and light metal spandrels around the chamfer")
for face, n in ((0, 10), (1, 3), (2, 5)):
    f, w = frame(face)
    wall(f, 0.001, w - 0.001, smoke, base, H, 0.21, 0.218)
    story = (H - base - 0.286) / 7
    for j in range(7):
        bottom = base + j * story
        box(f, "Wall", 0xC1B8AD if j % 3 else 0xB6B0A9, w / 2, 0.134, bottom + 0.555, w - 0.022, 0.226, 1.11)
        box(f, "Iron", anodized, w / 2, 0.058, bottom + 1.158, w - 0.006, 0.146, 0.088)
        box(f, "Iron", anodized, w / 2, 0.074, bottom + story - 0.071, w - 0.03, 0.183, 0.113)
        for k in range(n):
            x = (k + 0.5) * w / n
            glass = (
                0x675B52
                if j == 0 and k in (1, 2, 4, 6, 7)
                else [0x49494C, 0x48494E, 0x3B3E41][(j + k // 3) % 3]
            )
            box(
                f,
                "Lacquer",
                glass,
                x,
                0.139,
                bottom + (story + 1.065) * 0.5,
                w / n - 0.037,
                0.098,
                story - 1.244,
            )
        if j < 2:
            box(f, "Iron", anodized, w / 2, 0.077, bottom + 2.731, w - 0.03, 0.061, 0.041)
    for i in range(n + 1):
        box(f, "Iron", anodized, i * w / n, 0.006, (H + base) * 0.5, 0.051, 0.094, H - base)
    box(f, "Iron", alu, w / 2, 0.042, H - 0.146, w, 0.232, 0.29)
    box(f, "Iron", smoke, w / 2, 0.018, H - 0.047, w, 0.274, 0.029)
plaque(O, "eat", 7.273, 0.022, 5.811, 1.388, 0.698, "Lit", navy, 0.074)
plaque(O, "sign", 7.274, 0.027, 6.381, 1.398, 0.363, "Print", navy, 0.085)
plaque(O, "vertical", 8.951, 0.015, 5.946, 0.561, 1.695, "Lit", navy, 0.097)
plaque(O, "bass", 13.71, -0.09, 4.472, 2.122, 0.461, "Lit", smoke, 0.234)

section("02  Café • divided door, fabric canopies and supported sign band")
room(O, 0.038, 9.639, 4.933, 2.743, 0.059, 0.508, 0x8D6045, 0xAA866B, coffee, lid=0xCAAF8A)
wall(O, 0.019, 9.748, cream, 2.611, 3.855, -0.101, 0.469, "Wall", 0.012)
wall(O, 0.032, 9.731, 0x3D302C, 2.649, 2.788, -0.358, 0.432, "Iron")
wall(O, 0.006, 9.741, graphite, 3.806, 3.89, -0.281, 0.636, "Iron")
for x in (0.899, 8.867):
    plaque(O, "pomodoro", x, -0.132, 3.289, 0.779, 0.779, "Print", cream, 0.043, 0.003)
sign(O, "title", 4.842, -0.132, 3.315, 6.433, 0.646, "Lit")
for x in (0.716, 2.668, 4.821, 6.957, 8.977):
    for z, dy in ((2.877, 0.124), (3.751, -0.152)):
        bar(O, "Iron", smoke, (x, -0.118, z), (x, -0.429, z), 0.032)
        box(O, "Iron", smoke, x, -0.44, z + 0.017, 0.165, 0.157, 0.073, 0.008, dy)
        box(O, "Glow", day, x, -0.448, z - 0.022, 0.133, 0.116, 0.014, 0, dy)
for a, b in ((0.017, 1.147), (4.597, 5.459), (9.02, 9.759)):
    wall(
        O,
        a,
        b,
        cream if a < 1 or a > 8 else 0x966143,
        -0.164,
        2.674,
        0.051,
        0.432,
        "Wall" if a < 1 or a > 8 else "Oak",
    )
    plinth(O, a, b, anodized, 0.031)
for a, b in ((1.167, 4.609), (5.44, 9.057)):
    x = (a + b) / 2
    box(O, "Iron", coffee, x, -0.019, 2.548, b - a, 0.211, 0.194)
    box(O, "Wall", red, x, -0.328, 2.486, b - a, 0.557, 0.029, 0.005, 0.185)
    box(O, "Wall", 0x862521, x, -0.603, 2.358, b - a, 0.022, 0.175)
    box(O, "Iron", 0xEDC389, x, -0.607, 2.269, b - a, 0.034, 0.019)
    sign(O, "shade", x, -0.618, 2.366, 1.23, 0.13)
    for dx in (a + 0.076, b - 0.076):
        bar(O, "Iron", anodized, (dx, 0.026, 2.112), (dx, -0.59, 2.431), 0.027)
# Counter and front door on the left. Cake case is refrigerated and
# accessible from the back, away from the customers' circulation strip.
window(O, 1.127, 3.127, 3, 0.128, 0.486, 2.489, cream, 0, 1.167)
wall(O, 1.121, 3.121, cream, -0.191, 0.517, 0.068, 0.141)
entry(O, 3.155, 4.59, 0.164, 2.492, cream, False)
plaque(O, "sweet", 5.037, -0.019, 1.559, 0.532, 0.759, "Lit", coffee, 0.075)
window(O, 5.449, 9.013, 2, 0.145, 0.119, 2.468, coffee, 0.79, 1.978)
wall(O, 5.438, 9.018, 0x5A3D2F, -0.161, 0.824, 0.038, 0.118, "Oak")
for i in range(5):
    box(O, "Oak", coffee, 5.506 + 0.862 * i, 0.025, 0.475, 0.038, 0.06, 0.667)
plaque(O, "pasta", 8.546, -0.036, 1.536, 0.724, 1.443, "Print", coffee, 0.074)
box(O, "Iron", steel, 2.078, 0.59, 0.302, 1.735, 0.741, 0.491)
for z in (0.531, 0.841, 1.113):
    box(O, "Iron", anodized, 2.077, 0.59, z, 1.778, 0.704, 0.031)
    if z > 0.54:
        box(O, "Glow", day, 2.078, 0.286, z - 0.031, 1.699, 0.031, 0.02)
for x in (1.217, 2.931):
    box(O, "Iron", alu, x, 0.264, 0.811, 0.034, 0.047, 0.562)
box(O, "Glass", 0xB8CDCE, 2.076, 0.239, 0.812, 1.701, 0.012, 0.551)
for i in range(2):
    z = 0.547 + 0.31 * i
    for k in range(4):
        x = 1.438 + 0.414 * k
        turn(O, "Iron", alu, x, 0.535, z, [(0.156, 0), (0.169, 0.016)], 11)
        turn(
            O,
            "Wall",
            [0xF1D29D, 0xE7BE90, 0x94633C][(i + k) % 3],
            x,
            0.534,
            z + 0.015,
            [(0.129, 0), (0.129, 0.114), (0.118, 0.122)],
            12,
        )
        turn(O, "Wall", 0xFFF0D8, x, 0.534, z + 0.058, [(0.132, 0), (0.131, 0.017)], 12)
        for m in (-1, 0, 1):
            ellipse(O, "Wall", red, x + 0.061 * m, 0.52 - 0.028 * (m == 0), z + 0.156, 0.026, 0.031, 0.034, 7)
        box(O, "Iron", cream, x, 0.307, z + 0.048, 0.128, 0.024, 0.088)
plaque(O, "cake", 2.081, 0.076, 0.359, 0.612, 0.146, "Print", cream, 0.053)
section("03  Pick-up shelf, lamps and used, mismatched chairs")
wall(O, 0.141, 2.772, coffee, 0.053, 1.013, 2.164, 0.564, "Oak")
box(O, "Wall", 0xD2B99D, 1.477, 2.449, 1.038, 2.709, 0.632, 0.058, 0.012)
for k in range(3):
    box(O, "Oak", birch, 1.451, 4.704, 1.135 + k * 0.38, 2.464, 0.241, 0.046)
    for i in range(13 - k):
        turn(O, "Wall", 0xDDCEA8, 0.34 + i * 0.176, 4.711, 1.164 + k * 0.38, [(0.043, 0), (0.052, 0.127)], 7)
box(O, "Iron", smoke, 0.927, 2.505, 1.266, 0.788, 0.449, 0.406, 0.012)
box(O, "Iron", alu, 0.927, 2.506, 1.492, 0.805, 0.452, 0.062)
for i in range(3):
    rod(O, "Iron", steel, (0.699 + 0.23 * i, 2.286, 1.362), (0.699 + 0.23 * i, 2.169, 1.362), 0.023)
box(O, "Iron", smoke, 2.323, 2.471, 1.159, 0.12, 0.126, 0.185)
box(O, "Iron", graphite, 2.314, 2.499, 1.379, 0.398, 0.062, 0.276, 0.016, 0.19)
plaque(O, "pick", 2.073, 2.139, 0.822, 0.609, 0.186, "Lit", coffee)
box(O, "Oak", 0x734C32, 7.27, 0.627, 0.919, 3.391, 0.534, 0.074, 0.016)
for x in (5.684, 7.3, 8.873):
    box(O, "Oak", coffee, x, 0.638, 0.472, 0.112, 0.446, 0.839)


def chair(x, y, a, dz=0):
    f = O.at(x, y, a)
    z = 0.476 + dz
    box(f, "Wall", 0x9A5B39, 0, 0, z, 0.415, 0.394, 0.069, 0.02)
    for dx in (-0.177, 0.177):
        for dy in (-0.163, 0.163):
            bar(f, "Oak", coffee, (dx * 1.093, dy * 1.097, 0.062), (dx, dy, z), 0.034)
        bar(f, "Oak", coffee, (dx, 0.16, z), (dx, 0.224, z + 0.356), 0.038)
    box(f, "Oak", 0x986042, 0, 0.207, z + 0.329, 0.463, 0.051, 0.192, 0.022, -0.183)


for i, a in enumerate([0.121, -0.015, -0.072, 0.084]):
    chair(5.971 + 0.811 * i, 1.182, a, 0.174)
for x in (6.255, 8.142):
    turn(O, "Iron", smoke, x, 3.464, 0.071, [(0.196, 0), (0.198, 0.034), (0.047, 0.051), (0.047, 0.666)], 9)
    box(O, "Oak", birch, x, 3.466, 0.769, 0.896, 0.624, 0.062, 0.012)
    chair(x, 2.853, pi + 0.132)
    chair(x + 0.019, 4.057, -0.065)
for x in (1.683, 4.112, 6.418, 8.419):
    for y in (0.707, 2.985):
        light(O, x, y, 2.721, 53)
section("04  Building lobby, corner and the south return")
room(O, 9.721, 15.85, 3.729, 2.896, 0.058, 0.568, 0x8E8478, 0xB6ACA0, 0x786F63)
wall(O, 9.712, W - 0.017, gray, 2.807, base, 0.04, 0.412)
for a, b in [(9.725, 11.811), (14.717, W - 0.033)]:
    wall(O, a, b, gray, -0.18, 2.822, 0.029, 0.465)
    seal(O, a, b, 0.166, 2.807, 0.029, anodized, 0.442, 0.384)
    plinth(O, a, b, smoke, 0.009)
entry(O, 11.825, 14.719, 0.738, 2.832, anodized)
lift(O, 13.061, 3.521, 0x85817D)
for x in (12.056, 14.135):
    light(O, x, 1.747, 2.876, 34)
plaque(O, "iso", 13.287, -0.025, 3.306, 1.463, 0.317, "Print", smoke, 0.092)
for x, z, k in [
    (10.397, 1.842, "eat"),
    (10.397, 1.343, "bass"),
    (11.214, 1.842, "sign"),
    (11.214, 1.343, "pasta"),
]:
    plaque(O, k, x, -0.115, z, 0.705, 0.399, "Print", smoke, 0.157)
s, w = frame(1)
wall(s, 0.008, w - 0.031, gray, -0.277, base, 0.083, 0.207)
seal(s, 0.039, w - 0.029, 0.147, base, 0.083, 0x8A827E, 0.653, 0.364)
plinth(s, 0.012, w - 0.022, smoke, 0.047)
plaque(s, "bass", w * 0.5, -0.022, 2.735, 2.827, 0.536, "Lit", smoke, 0.119)
plaque(s, "eat", w * 0.5, -0.029, 1.727, 1.631, 0.661, "Lit", navy, 0.117)
r, v = frame(2)
wall(r, 0.012, v - 0.045, gray, -0.162, base, 0.027, 0.355)
plinth(r, 0.006, v - 0.041, smoke, 0.016)
seal(r, 0.051, v - 0.051, 0.237, base, 0.027, 0x9A908A, 0.781, 0.486)
for x in (1.346, 3.414, 5.474):
    framed(r, x, 0.012, 1.774, 1.761, 2.461, 0x504B45, anodized, 0.065, "Lacquer")
    box(r, "Iron", anodized, x - 0.032, -0.03, 1.772, 0.063, 0.119, 2.499)
    box(r, "Iron", alu, x, -0.053, 2.613, 1.779, 0.138, 0.033)
staff(r, 6.672, 7.875, -0.079, smoke, 2.225, None, True)
vent(r, 7.271, -0.034, 2.784, 1.146, 0.765)
drainage(r, 0.135, -0.161)
views = {
    "front": ((5.121, -11.116, 1.615), (6.971, 0.204, 2.442), 49),
    "detail": ((3.617, -2.242, 1.623), (2.174, 0.111, 1.147), 46),
}
