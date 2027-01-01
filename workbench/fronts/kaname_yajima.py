"""矢島ビル. Separate street addresses on one long narrow lot.
Pig-yellow lamps on Kaname-dori, dark red tile up to the blue door on the reverse side.
"""

from math import pi, sin, cos
from model import O, add, box, turn, pane, sign, rod, bar, instance, ring, source, section, shade
from architecture import H, W, frame, seal, wall, blade, plaque, vent, shutter, light, day
from kaname_south import tube, casing, slab
from kaname_counters import (
    P,
    foundation,
    storey,
    strip,
    screen,
    barstool,
    galley,
    condiment_set,
    kettle,
    steel,
    steel2,
    grey,
    black,
    cream,
    cream2,
    red,
    white,
    wood,
    honey,
    charcoal,
    deck,
    amber,
    brass,
)

R, D = frame(1)
E, ew = frame(2)
views = {
    "front": ((-2.891, -15.56, 2.433), (1.502, 0.274, 5.926), 51),
    "detail": ((-1.038, -3.777, 1.726), (1.612, 0.306, 1.95), 59),
    "dining": ((2.261, 1.604, 1.574), (1.504, 5.216, 1.223), 72),
    "through": ((1.093, -1.076, 1.559), (1.467, 2.04, 1.498), 51),
    "rear": (R(3.111, -4.438, 1.668), R(1.533, 0.156, 1.764), 55),
    "stairs": ((1.413, 18.401, 1.734), (1.561, 15.116, 3.15), 62),
}
sepia, oxide, lemon, tile = 0x4D3D39, 0x735455, 0xFFCF1B, 0x984D38
foundation([3, 5], black, 0xB5ACA0, 2.872, 0x45413C, limit=13.958)
section("Black girders and cafe glazing")
for a, b in [(0.004, 0.189), (W - 0.213, W - 0.008)]:
    wall(O, a, b, 0x17181C, -0.15, 3.62, 0.016, 0.588, "Iron")
    wall(O, a, b, steel2, deck, 0.276, -0.018, 0.112, "Iron")
for j in range(3):
    lo = 3.517 + 3.221 * j
    hi = lo + 3.221 if j < 2 else H
    span = W - j * 0.078
    storey(O, span, lo, hi, black, 0.231, 0.241, 0.161, 0.46, 3, 0x878588, 0x282329)
    if j:
        wall(O, span, W, black, lo, hi, 0.019, 0.336)
    for u in [0.094, span - 0.094]:
        box(O, "Iron", 0x393436, u, 0.049, (lo + hi) / 2, 0.107, 0.212, hi - lo, 0.006)
        for z in (0.209, hi - lo - 0.193):
            rod(O, "Iron", grey, (u, -0.079, lo + z), (u, -0.046, lo + z), 0.012)
    box(O, "Iron", 0x211A1A, (span - 0.032) / 2, 0.032, hi - 0.123, span - 0.032, 0.432, 0.218, 0.008)
# Above the noodle shop, three dark fascia panels with separate destinations.
for j, name in enumerate(["wine", "wine", "side"]):
    x = 0.572 + 1.018 * j
    box(O, "Iron", 0x35282D, x, 0.018, 4.108, 1.007, 0.118, 1.133)
    if j != 0:
        sign(O, name, x, -0.046, 4.09, 0.902, 0.846 if j == 1 else 0.209)
sign(O, "yajima", 0.572, -0.046, 4.101, 0.74, 0.145)
section("Kaname entrance")
wall(O, 0.012, W - 0.01, black, 2.477, 3.527, 0.024, 0.549, "Iron")
screen(0.253, 2.046, 0.417, 2.491)
shutter(O, 0.146, 2.104, 0.116, 2.52, steel2, True)
wall(O, 2.086, 3.034, black, 0.027, 2.892, 0.093, 0.319, "Iron")
# Duct elbows above the poster and a shallow, fabric-faced canopy to the left.
for x, bend, skew in [(2.311, 1.22, 0.065), (2.786, pi / 2, 0)]:
    # Rolled, segmented elbows. The left outlet points further into the street.
    g = O.at(x, -0.117)
    profiles = [(0, 0.175, -0.154), (0, 0.175, 0)]
    for j in range(1, 5):
        t = bend * j / 4
        profiles += [(t - 0.04, 0.175, 0), (t - 0.023, 0.181, 0), (t, 0.181, 0), (t, 0.175, 0)]
    profiles += [(bend, 0.175, 0.10), (bend, 0.184, 0.10), (bend, 0.184, 0.118), (bend, 0.152, 0.118)]
    vertices = []
    for angle, radius, length in profiles:
        for j in range(18):
            u = j * pi / 9
            r = 0.246 + radius * sin(u)
            vertices.append(
                g(
                    radius * cos(u) + skew * (1 - cos(angle)),
                    -r * sin(angle) - length * cos(angle),
                    2.237 + r * cos(angle) - length * sin(angle),
                )
            )
    faces = []
    for start in range(0, len(vertices) - 18, 18):
        for j in range(18):
            k, m = start + j, start + (j + 1) % 18
            faces.append((k, m, m + 18, k + 18))
    add("Iron", 0x938D80, vertices, faces, smooth=True)
    add("Iron", charcoal, vertices[-18:], [tuple(range(18))])
    for q in range(-2, 3):
        d = 0.05 * q
        box(
            g,
            "Iron",
            steel2,
            skew * (1 - cos(bend)),
            -(0.246 + d) * sin(bend) - 0.122 * cos(bend),
            2.237 + (0.246 + d) * cos(bend) - 0.122 * sin(bend),
            0.295 - 7.6 * d * d,
            0.012,
            0.012,
        )
box(O, "Iron", charcoal, 1.089, -0.313, 2.582, 1.964, 0.701, 0.079, 0.009, 0.232)
# The orange/yellow vinyl drop valance is solid coloured in the street photos.
# Allow clearance above the steel cassette and finish it with a rolled seam.
box(O, "Object", lemon, 1.091, -0.359, 2.63, 1.993, 0.753, 0.022, 0.004, 0.231)
box(O, "Object", lemon, 1.091, -0.722, 2.441, 1.993, 0.026, 0.213, 0.004)
rod(O, "Object", 0xF7AC17, (0.096, -0.724, 2.337), (2.086, -0.724, 2.337), 0.011)
rod(O, "Iron", grey, (0.09, -0.696, 2.52), (2.091, -0.696, 2.52), 0.015)
for x in [0.206, 1.979]:
    bar(O, "Iron", black, (x, 0.042, 2.21), (x, -0.683, 2.439), 0.027)
for j in range(5):
    g = O.at(0.326 + 0.37 * j, -0.412)
    rod(g, "Iron", black, (0, 0, 2.295), (0, 0, 2.53), 0.013)
    turn(g, "Iron", brass, 0, 0, 2.234, [(0.032, 0), (0.032, 0.054), (0.017, 0.075)], 9)
    turn(g, "Glow", amber, 0, 0, 2.144, [(0.014, 0), (0.044, 0.026), (0.045, 0.063), (0.027, 0.091)], 10)
    if j in [1, 3]:
        source(g, 0, -0.014, 2.102, (0, 0.32, 0.947), 9, 0.339, (1.0, 0.657, 0.33), "Entry bulb")
plaque(O, "ramen", 1.608, -0.279, 2.967, 3.102, 0.507, "Lit", 0x2C2725, 0.297, 0.025)
blade(O, "board", 3.046, -0.588, 2.973, 0.565, 0.775, black)
for x in (0.315, 1.193, 2.024, 2.858):
    bar(O, "Iron", black, (x, 0.033, 3.444), (x, -0.568, 3.444), 0.043)
    rod(O, "Iron", black, (x, -0.542, 3.467), (x, -0.49, 3.373), 0.074, 10, 0.094)
    rod(O, "Glow", day, (x, -0.49, 3.376), (x, -0.48, 3.361), 0.08, 10)
    source(O, x, -0.474, 3.334, (x, -0.258, 2.939), 4, 0.26, (1, 0.918, 0.774), "Yellow fascia")
for x in [2.146, 2.946]:
    rod(O, "Iron", steel, (x, -0.042, deck), (x, -0.042, 2.037), 0.019)
    box(O, "Wall", 0x6B6762, x, -0.037, 0.103, 0.156, 0.18, 0.081, 0.01)
plaque(O, "poster", 2.541, -0.089, 1.222, 0.955, 1.341, "Print", grey, 0.054, 0.013)
sign(O, "open", 1.764, 0.472, 1.87, 0.287, 0.121)
sign(O, "choose", 0.694, 0.411, 1.412, 0.376, 0.498)
# A hinged narrow lightbox has physical lettering on the two lit surfaces.
box(O, "Iron", black, 0.218, -0.214, 0.091, 0.397, 0.514, 0.159, 0.014)
box(O, "Iron", black, 0.218, -0.214, 0.831, 0.364, 0.45, 1.398, 0.017)
sign(O, "board", 0.218, -0.444, 0.856, 0.321, 1.17, "Lit")
for i in [-1, 1]:
    g = O.at(0.218 + 0.185 * i, -0.214, pi / 2 * i)
    sign(g, "board", 0, -0.006, 0.856, 0.406, 1.174, "Lit")
    for j in range(9):
        rod(
            O,
            "Glow",
            amber,
            (0.218 + 0.171 * i, -0.438, 0.296 + j * 0.141),
            (0.218 + 0.171 * i, -0.459, 0.296 + j * 0.141),
            0.012,
        )
box(O, "Twill", 0x36302C, 1.161, 0.148, 0.056, 1.171, 0.449, 0.081, 0.005)
section("Ticket vending machine")
a = O.at(0.483, 1.141, 0.38, deck)
box(a, "Wall", 0xE4DFD3, 0, 0.119, 0.948, 0.627, 0.541, 1.869, 0.018)
box(a, "Iron", grey, 0, -0.154, 0.511, 0.542, 0.035, 0.776, 0.007)
plaque(a, "button", -0.139, -0.193, 1.71, 0.249, 0.099)
for j in range(5):
    for i in range(5):
        u = -0.214 + i * 0.106
        z = 1.549 - 0.088 * j
        box(a, "Iron", steel2, u, -0.171, z, 0.1, 0.035, 0.075, 0.005)
        box(
            a,
            "Glow",
            [0xEEE8D8, 0xFFCB72, 0xECE7D9, 0xC4DDD0, 0xF1B79A][(i + j) % 5],
            u,
            -0.192,
            z,
            0.089,
            0.012,
            0.062,
        )
        pane(a, "Object", grey, u, -0.2, z + 0.008, 0.063, 0.007)
box(a, "Iron", black, 0, -0.182, 1.042, 0.486, 0.038, 0.096, 0.004)
box(a, "Iron", steel, -0.089, -0.213, 1.042, 0.205, 0.035, 0.024)
# Banknote slot, coin drum, return lever and change cup below the keys.
box(a, "Iron", steel2, 0.117, -0.172, 1.718, 0.223, 0.043, 0.091, 0.005)
box(a, "Object", charcoal, 0.117, -0.198, 1.724, 0.177, 0.024, 0.016)
rod(a, "Iron", steel, (0.154, -0.181, 1.035), (0.154, -0.227, 1.035), 0.045, 12)
box(a, "Iron", black, 0.15, -0.227, 1.037, 0.009, 0.015, 0.057)
rod(a, "Object", 0xE54D32, (0.215, -0.207, 1.06), (0.218, -0.236, 1.06), 0.014, 9)
box(a, "Iron", steel2, 0.112, -0.194, 0.709, 0.209, 0.066, 0.121, 0.013)
box(a, "Object", charcoal, 0.112, -0.232, 0.718, 0.166, 0.018, 0.081, 0.008)
box(a, "Iron", steel, 0.112, -0.254, 0.674, 0.191, 0.068, 0.033, 0.005)
plate = O.at(0.789, 1.102, pi / 2)
sign(plate, "notice", 0, -0.057, 1.476, 0.37, 0.511)
section("Dining bar")
# From outside, the service aisle and kitchen are on the left.
# 14 seats have a 0.726 m minimum aisle along the right wall.
top = 0.961
wall(O, 0.068, 2.862, 0xCEC3AF, deck, 2.896, 12.848, 0.139)
box(O, "Oak", honey, 1.43, 7.01, 0.438, 0.359, 9.67, 0.864, 0.014)
box(O, "Oak", 0xD5A96F, 1.47, 7.033, top - 0.041, 0.607, 9.793, 0.082, 0.016)
box(O, "Oak", honey, 1.148, 7.065, 0.58, 0.087, 9.846, 1.132)
box(O, "Oak", 0xD6AD79, 1.202, 7.062, 1.139, 0.246, 9.862, 0.059, 0.009)
box(O, "Iron", steel2, 1.101, 7.033, 1.007, 0.112, 9.792, 0.15)
rod(O, "Iron", steel, (1.691, 2.286, 0.272), (1.691, 11.87, 0.272), 0.021)
for j in range(5):
    y = 2.345 + 2.284 * j
    rod(O, "Iron", grey, (1.493, y, 0.269), (1.705, y, 0.271), 0.018)
for j in range(14):
    y = 2.518 + 0.686 * j
    barstool(1.998, y, True, 0x1A1918)
    # Alternating prep and instruction stations. The central strip is kept clear.
    if j % 2 == 0:
        condiment_set(1.357, y - 0.086, top, pi / 2, (j // 2) % 3)
    else:
        g = O.at(1.359, y + 0.011, pi / 2, top)
        box(g, "Object", 0xFAD02E, 0, 0, 0.093, 0.241, 0.014, 0.187, 0.005)
        sign(g, "topping", 0, -0.009, 0.102, 0.231, 0.158)
        box(g, "Iron", steel, 0, 0, 0.012, 0.254, 0.132, 0.024, 0.004)
    if j in (1, 4, 7, 11):
        instance("Steel jug", O.at(1.181, y - 0.184, pi / 2, 1.169), lambda: kettle(O))
box(O, "Iron", steel2, 1.076, 7.108, 2.549, 0.374, 9.993, 0.599, 0.015)
for y in [2.351, 5.723, 9.059]:
    strip(1.001, y + 1.28, 2.252, 2.43, day)
    box(O, "Iron", grey, 1.153, y, 1.67, 0.075, 0.054, 1.093)
for j in range(7):
    y = 2.532 + 1.396 * j
    light(O, 2.447, y, 2.88, 21, day)
    box(O, "Iron", black, 2.447, y, 2.859, 0.203, 0.321, 0.031)
    if j % 2 == 0:
        box(O, "Wall", 0xEBE9D8, 3.062 - y * 0.025, y, 2.174, 0.126, 0.021, 0.131, 0.006)
section("Kitchen")
galley(O.at(0.132, 12.012), 2.475, 2.848)
# The first bay is a stainless wash station, the next a noodle boiler.
# Shallow drawers are behind the public sight line but visible over the raised pass.
for j in range(8):
    y = 2.497 + 0.988 * j
    box(O, "Iron", 0x757A74, 0.203, y, 0.501, 0.264, 0.98, 0.928, 0.005)
    box(O, "Iron", steel, 0.342, y, 0.857, 0.024, 0.957, 0.178, 0.005)
    rod(O, "Iron", grey, (0.364, y - 0.172, 0.854), (0.364, y + 0.172, 0.854), 0.013, 8)
    if j < 5:
        for s in [-1, 1]:
            box(O, "Iron", steel2, 0.343, y + 0.242 * s, 0.431, 0.017, 0.474, 0.615, 0.006)
            rod(O, "Iron", steel, (0.36, y + 0.068 * s, 0.557), (0.36, y + 0.068 * s, 0.705), 0.012, 7)
    else:
        for k in range(4):
            box(O, "Iron", grey, 0.342, y, 0.717 - 0.11 * k, 0.022, 0.813, 0.024)
for y in (2.999, 6.193):
    tube(
        O,
        "Iron",
        steel,
        [(0.159, y, 1.026), (0.159, y, 1.268), (0.255, y, 1.268), (0.27, y, 1.252), (0.27, y, 1.212)],
        0.014,
    )
    rod(O, "Iron", grey, (0.166, y - 0.076, 1.054), (0.166, y + 0.076, 1.054), 0.025)
    box(O, "Iron", charcoal, 0.25, y, 1.029, 0.166, 0.369, 0.012, 0.003)
# Chits attached to the underside of the pass and a small utensil rail.
rod(O, "Iron", steel, (0.289, 3.341, 1.86), (0.289, 4.615, 1.86), 0.012)
for j in range(4):
    y = 3.482 + j * 0.226
    tube(
        O,
        "Iron",
        grey,
        [
            (0.298, y, 1.814),
            (0.298, y, 1.873),
            (0.27, y, 1.886),
            (0.26, y, 1.846),
            (0.28, y, 1.536 - 0.044 * j),
        ],
        0.009,
    )
    turn(
        O,
        "Iron",
        steel,
        0.267,
        y,
        1.498 - 0.044 * j,
        [(0.021, 0), (0.061, 0.026), (0.069, 0.045), (0.062, 0.045), (0.035, 0.015)],
        10,
        False,
    )
for y in (3.445, 6.347, 9.721):
    rod(O, "Iron", steel2, (1.26, y - 0.457, 2.267), (1.26, y + 0.457, 2.267), 0.013)
    for j in range(2 + int(y > 6)):
        k = y - 0.243 + j * 0.106
        box(O, "Object", white, 1.259, k, 2.18, 0.007, 0.086, 0.163)
        box(O, "Iron", brass, 1.267, k, 2.25, 0.024, 0.035, 0.043, 0.003)
        for s in range(4):
            box(
                O,
                "Object",
                grey,
                1.2635,
                k - 0.006,
                2.203 - s * 0.021,
                0.004,
                0.043 + 0.016 * (s % 2),
                0.004,
            )
for j in range(3):
    g = O.at(0.217, 8.023 + 0.22 * j)
    turn(
        g,
        "Iron",
        steel,
        0,
        0,
        1.025,
        [(0.073, 0), (0.081, 0.144), (0.086, 0.175), (0.077, 0.175), (0.076, 0.14)],
        14,
        False,
    )
    turn(g, "Iron", steel2, 0, 0, 1.198, [(0.087, 0), (0.084, 0.01), (0.057, 0.017)], 14)
    bar(g, "Object", black, (0.004, -0.012, 1.217), (0.004, 0.035, 1.217), 0.019)
# Steel shelf depth is limited here. Behind the raised counter is a clear lane.
box(O, "Iron", steel, 0.202, 5.992, 0.996, 0.213, 8.007, 0.058, 0.006)
for j in range(4):
    u = 2.599 + j * 1.933
    rod(O, "Iron", grey, (0.196, u, 0.122), (0.196, u, 2.296), 0.023)
    box(O, "Iron", steel, 0.191, u, 1.926, 0.196, 1.513, 0.048, 0.004)
    for k in range(3):
        turn(
            O,
            "Object",
            [0xEEE6CE, 0xAC9771, 0x665344][k],
            0.209,
            u + 0.448 * k - 0.42,
            1.95,
            [(0.058, 0), (0.056, 0.115), (0.051, 0.128)],
            9,
        )
    if j < 3:
        for k in range(4 - j):
            turn(
                O,
                "Object",
                0xE3E3D1,
                0.245,
                u + 0.219,
                1.025 + 0.033 * k,
                [(0.055, 0), (0.093, 0.055), (0.106, 0.072), (0.097, 0.072), (0.045, 0.006)],
                12,
                False,
            )
section("Laura stair and oblique return")
wall(E, 0.029, ew - 0.025, 0x777166, 0.065, 3.882, 0.017, 0.096)
wall(R, 0.015, D - 0.015, 0x785F55, 3.066, 3.842, 0.031, 0.253, "Wall")
for a, b in [(0, 0.267), (2.722, D - 0.012)]:
    wall(R, a, b, 0xD2C4AC, deck, 3.082, 0.025, 0.148)
    seal(R, a, b, deck + 0.04, 3.065, 0.025, 0xA29181, 0.121, 0.103)
# Thin bronze threshold strips abut the steps. The flight turns slightly away from the street normal.
box(O, "Wall", 0x9C6957, 0.311, 17.217, 1.55, 0.53, 0.13, 3.023)
for i in range(3):
    lo = 3.832 + 3.106 * i
    hi = min(H, lo + 3.131)
    storey(R, D, lo, hi, 0xAC9A8E, 0.491, 0.53, 1.187, 0.512, 2, 0x7A8586)
    wall(E, 0.014, ew - 0.015, 0x93857B, lo, hi, 0.024, 0.137)
# The first floor does not cross this flight. Headroom to the soffit is
# >2.4 m over the treads at the upper landing.
slab(O, [(-0.029, 13.442), (2.744, 13.442), (2.694, 20.191), (-0.171, 17.912)], 6.03, 6.16, cream)
wall(O, 0.041, 2.753, 0xD4CCBE, deck, 6.081, 13.173, 0.091)
wall(O, 0.133, 2.703, cream, 3.419, 6.101, 14.016, 0.114)
box(O, "Wall", tile, 1.467, 14.667, 3.418, 1.694, 1.163, 0.186)
for i in range(17):
    z = deck + (i + 1) * (0.20229)
    y = 18.557 - i * 0.196
    box(O, "Wall", tile, 1.461, y, (z + 0.065) * 0.5, 1.625, 0.196, z - 0.065)
    for j in range(2):
        box(O, "Iron", 0xAF8669, 1.461, y + 0.079 - 0.017 * j, z + 0.001, 1.622, 0.008, 0.003)
    for u in [0.667, 1.087, 1.515, 1.92]:
        box(O, "Wall", 0x8B5045, u, y + 0.01, z + 0.001, 0.006, 0.155, 0.003)
for x in [0.591, 2.343]:
    box(O, "Wall", 0xB3A493, x, 16.457, 3.06, 0.127, 4.674, 5.976)
    rod(
        O,
        "Iron",
        steel,
        (1.462 + (x - 1.462) * 0.863, 18.553, 1.173),
        (1.462 + (x - 1.462) * 0.863, 15.244, 4.52),
        0.031,
        10,
    )
    for j in [0, 6, 12, 16]:
        k = 1.462 + (x - 1.462) * 0.863
        rod(
            O,
            "Iron",
            grey,
            (x, 18.491 - j * 0.196, 1.239 + j * 0.20229),
            (k, 18.491 - j * 0.196, 1.239 + j * 0.20229),
            0.017,
        )
for x in [1.003, 2.082]:
    box(O, "Iron", oxide, x, 14.234, 4.639, 0.053, 0.104, 2.199)
box(O, "Iron", 0x24466A, 1.558, 14.217, 4.56, 1.016, 0.063, 2.142, 0.013)
plaque(O.at(1.558, 14.31, pi), "wine", 0, 0, 4.803, 0.672, 0.579)
light(O, 1.46, 16.355, 6.024, 22, day)
# Board is on the landing to the left of the steps, within the property.
for x in [0.243, 1.283]:
    box(R, "Iron", sepia, x, 0.244, 1.114, 0.052, 0.074, 2.102, 0.007)
    box(R, "Iron", grey, x, 0.245, deck + 0.018, 0.197, 0.307, 0.041, 0.004)
    bar(R, "Iron", black, (x, 0.247, 2.115), (x, -0.134, 2.284), 0.028)
    rod(R, "Iron", black, (x, -0.12, 2.267), (x, -0.098, 2.196), 0.054, 10, 0.071)
    rod(R, "Glow", day, (x, -0.098, 2.196), (x, -0.096, 2.188), 0.056)
plaque(R, "back", 0.765, 0.207, 1.254, 0.986, 1.698, "Lit", sepia, 0.073, 0.019)
for i in range(5):
    box(O, "Wall", cream, 0.229, 17.073, 1.871 + 0.181 * i, 0.656, 0.133, 0.105)
box(O, "Iron", sepia, 0.238, 17.038, 1.079, 0.656, 0.17, 1.926, 0.007)
box(O, "Wall", grey, 0.143, 17.487, 3.098, 0.394, 1.107, 0.315)
rod(O, "Iron", steel2, (2.584, 19.807, 0.127), (2.584, 19.807, 3.167), 0.061, 12)
