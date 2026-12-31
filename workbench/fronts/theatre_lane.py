"""South end of the narrow street east of the theatre.

The upper strip in the south-facing street photograph is heavily
foreshortened. The recessed entrance and fixtures are a study, not a
claim that a particular operator is still open.
"""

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
    vent,
    seal,
    window,
    lift,
    staff,
    plinth,
)
from model import O, box, pane, bar, rod, path, turn, section, sign

iron = 0x343436
bronze = 0x685751
patina = 0x998D7E
brass = 0xCBAD79
granite = 0x8D8278
charcoal = 0x292829
ash = 0x9B9290
stone = 0xA59A8B
bone = 0xE5DBCA
smoke = 0x394044

section("01  Party line, the service risers and recessed bands on the lane")
wall(O, 0, W, 0x79726F, 3.208, H, 0.159, 0.279)
for x, w in [(0.423, 0.821), (6.642, 0.57), (12.118, 0.465), (15.161, 0.649)]:
    wall(O, x - w / 2, x + w / 2, 0x867F7B, -0.189, H, 0.02, 0.251)
    seal(O, x - w / 2, x + w / 2, 0.13, H, 0.02, 0x625F5A, 0.521, 0.783)
    plinth(O, x - w / 2, x + w / 2, iron, 0.011)
for j in range(6):
    z = 3.322 + j * 3.136
    for a, b in [(0.862, 6.356), (6.933, 11.884), (12.36, 14.833)]:
        box(O, "Iron", iron, (a + b) / 2, 0.035, z + 0.029, b - a, 0.321, 0.105)
        box(O, "Iron", 0x837A72, (a + b) / 2, -0.092, z + 0.083, b - a, 0.097, 0.022)
        box(O, "Wall", 0x464342, (a + b) / 2, 0.12, z + 1.612, b - a, 0.122, 3.009)
        n = 2 if a < 12 else 1
        for k in range(n):
            x = a + (k + 0.5) * (b - a) / n
            framed(
                O, x, 0.009, z + 1.68, 1.512, 1.903, 0x48484B if j % 3 else smoke, charcoal, 0.058, "Lacquer"
            )
            box(O, "Iron", ash, x, -0.039, z + 1.381, 1.467, 0.041, 0.031)
            box(O, "Iron", iron, x, -0.077, z + 0.681, 1.57, 0.264, 0.047)
        # Narrow standing fins change density over the windows.
        for i in range(round((b - a) / 0.171)):
            x = a + 0.079 + i * 0.171
            if min(abs(x - (a + (k + 0.5) * (b - a) / n)) for k in range(n)) < 0.462 and j >= 1:
                continue
            box(O, "Iron", 0x584C47 if i % 3 else bronze, x, -0.048, z + 1.612, 0.046, 0.23, 3.042)
        for h in (0.166, 2.991):
            box(O, "Iron", 0x5D544E, (a + b) / 2, 0.004, z + h, b - a, 0.189, 0.036)
wall(O, 0.013, W - 0.013, iron, H - 0.361, H, -0.115, 0.508, "Iron")
box(O, "Iron", steel, W / 2, -0.134, H - 0.112, W - 0.054, 0.068, 0.04)
drainage(O, 0.139, -0.043, H - 0.375, 0.046)

section("02  Offset entrance, return screen and vestibule")
room(O, 1.789, 6.361, 5.194, 3.161, 0.055, 0.428, 0x71695E, 0x9A8A72, 0x7D7067, lid=0xA99980)
wall(O, 0.84, 2.297, stone, -0.21, 3.265, 0.018, 0.488)
seal(O, 0.84, 2.297, 0.134, 3.201, 0.018, 0x7C756A, 0.471, 0.303)
plinth(O, 0.84, 2.297, granite, 0.006)
wall(O, 5.869, 6.368, 0x726157, -0.202, 3.278, 0.038, 0.361)
wall(O, 0.816, 6.384, 0x383332, 2.746, 3.377, -0.089, 0.682, "Iron")
wall(O, 2.009, 6.131, 0x443B36, 2.653, 2.887, -0.817, 1.252, "Iron", 0.013)
for z, h, c in [(2.643, 0.025, bronze), (2.849, 0.023, brass)]:
    box(O, "Iron", c, 4.071, -0.821, z, 4.148, 0.033, h)
for j in range(9):
    box(O, "Iron", 0x685548, 4.071, -0.779 + 0.087 * j, 2.639, 4.064, 0.077, 0.034, 0.004)
for x in (2.839, 5.265):
    box(O, "Iron", iron, x, -0.318, 2.618, 0.13, 0.147, 0.061)
    box(O, "Glow", 0xFFDB8A, x, -0.318, 2.581, 0.098, 0.111, 0.017)
    light(O, x, 0.628, 3.125, 20)
plaque(O, "hall", 4.069, -0.844, 2.764, 1.168, 0.154, "Lit", bronze, 0.055, 0.008)
# The opening is off-centre, so a person under the canopy cannot
# see straight from the street into the back of the building.
wall(O, 2.334, 5.851, iron, 2.49, 3.164, 1.275, 0.248, "Iron")
for a, b in [(1.899, 2.71), (4.243, 6.257)]:
    window(O, a, b, 1 if a < 2 else 3, 1.375, 0.097, 2.467, bronze, 0.894, 1.022)
    n = 7 if a < 2 else 18
    for i in range(n):
        x = a + (b - a) * (i + 0.5) / n
        box(O, "Oak", 0x6D533F if i % 4 else 0x805E42, x, 1.496, 1.288, 0.061, 0.066, 2.349, 0.004)
for x in (2.707, 4.239):
    box(O, "Iron", iron, x, 1.38, 1.287, 0.068, 0.213, 2.449, 0.005)
for j, x in enumerate((3.098, 3.851)):
    yaw = 1 - 2 * j
    box(O, "Glass", 0x99ACAF, x, 1.343, 1.275, 0.744, 0.014, 2.33)
    for z, h in [(0.126, 0.113), (2.432, 0.067)]:
        box(O, "Iron", bronze, x, 1.342, z, 0.751, 0.085, h, 0.003)
    for v in (-0.367, 0.367):
        box(O, "Iron", bronze, x + v, 1.349, 1.301, 0.025, 0.069, 2.391)
    u = x + 0.243 * yaw
    for q in (0.872, 1.486):
        rod(O, "Iron", brass, (u, 1.249, q), (u, 1.323, q), 0.017)
    rod(O, "Iron", brass, (u, 1.246, 0.776), (u, 1.246, 1.599), 0.021, 12)
box(O, "Iron", steel, 3.473, 1.34, 0.065, 1.531, 0.228, 0.02)
box(O, "Cotton", 0x373436, 3.473, 0.779, 0.061, 1.361, 0.731, 0.012)
box(O, "Iron", bronze, 3.473, 0.087, 0.062, 1.997, 0.122, 0.014)
for i in range(17):
    box(O, "Iron", charcoal, 2.55 + 0.116 * i, 0.081, 0.071, 0.032, 0.085, 0.005)
# Etched panel and flush call box. The housing and switch are separate solids.
plaque(O, "brass", 1.678, -0.036, 1.817, 0.423, 0.56, "Print", bronze, 0.064)
box(O, "Iron", charcoal, 1.675, -0.018, 1.242, 0.196, 0.085, 0.318, 0.012)
box(O, "Lacquer", smoke, 1.674, -0.064, 1.323, 0.153, 0.012, 0.079, 0.004)
rod(O, "Iron", brass, (1.672, -0.061, 1.217), (1.672, -0.082, 1.217), 0.024, 12)
sign(O, "push", 1.67, -0.063, 1.14, 0.092, 0.04)
for y in (1.941, 3.043, 4.281):
    light(O, 3.466, y, 3.122, 46)
lift(O, 2.919, 4.904, 0x867462, 1.397)
box(O, "Oak", 0x5F4132, 5.304, 3.083, 0.55, 1.59, 0.63, 0.992)
box(O, "Wall", 0xC4AD96, 5.303, 3.076, 1.083, 1.657, 0.694, 0.076, 0.019)
# Small terminal, receipt slot and pen cup on the ledge.
box(O, "Iron", iron, 5.249, 3.132, 1.131, 0.231, 0.148, 0.019)
box(O, "Iron", charcoal, 5.248, 3.151, 1.204, 0.076, 0.064, 0.136)
box(O, "Iron", iron, 5.248, 3.163, 1.358, 0.384, 0.046, 0.224, 0.009, 0.063)
for x, c in [(5.746, 0x4F4335), (5.813, steel)]:
    turn(O, "Iron", c, x, 2.921, 1.121, [(0.029, 0), (0.027, 0.083)], 10)
    rod(O, "Iron", brass, (x, 2.921, 1.193), (x + 0.017, 2.913, 1.274), 0.005, 6)

section("03  Quiet service side • ventilation, door stays, sill and grating")
for a, b in [(6.927, 8.077), (9.594, 11.883), (12.336, W - 0.656)]:
    wall(O, a, b, 0x837C73, -0.192, 3.284, 0.023, 0.286)
    seal(O, a, b, 0.192, 3.273, 0.023, 0x71655E, 0.616, 0.384)
    plinth(O, a, b, iron, 0.005)
for x, w in [(7.485, 0.751), (10.728, 1.653), (13.563, 1.993)]:
    framed(O, x, 0.001, 1.832, w, 1.126, iron, graphite)
    vent(O, x, -0.007, 1.832, w - 0.087, 0.987, 15)
wall(O, 8.002, 9.656, granite, 2.195, 3.314, 0.01, 0.664)
for a, b in [(8.032, 8.248), (9.438, 9.62)]:
    wall(O, a, b, 0x71695E, -0.206, 2.218, 0.03, 0.573)
box(O, "Wall", granite, 8.843, 0.287, -0.078, 1.223, 0.524, 0.243)
staff(O, 8.245, 9.439, 0.446, 0x685D56, 2.202, "rear", True)
views = {
    "front": ((3.411, -4.861, 1.568), (3.972, 0.237, 1.82), 50),
    "detail": ((2.019, -1.946, 1.594), (3.25, 0.972, 1.431), 43),
}
