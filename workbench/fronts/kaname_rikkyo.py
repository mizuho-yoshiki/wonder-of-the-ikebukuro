"""South frontage at the split, Nishi-Ikebukuro 3-29-12 and the Izumi shop.

The measured outline runs behind more than one entrance. Keep two street
frames, the short return between them, and separate soffits and thresholds.
The public bookshop arcade and the yakitori stair share only a party wall.
"""

from math import cos, sin, pi, tau
from random import Random
from architecture import W, H, wall, frame, shutter, seal, light, plaque, blade, entry, staff, ivy, day, lift
from model import (
    O,
    site,
    add,
    grid,
    box,
    pane,
    bar,
    rod,
    turn,
    ellipse,
    letters,
    section,
    shade,
    sign,
    set_finish,
    source,
)
from kaname_south import run, casing, slab, pavers, tube, vendor
from fittings import stool, condiments

D, dw = frame(1)
J, jw = frame(2)
P = site["outline"]
stairwell = tuple(D(x, y)[:2] for x, y in ((1.202, 1.449), (2.453, 1.449), (2.453, 5.819), (1.202, 5.819)))
views = {
    "front": ((3.34, -26.41, 1.77), (9.574, 0.289, 8.136), 62),
    "detail": (D(2.954, -6.721, 1.673), D(3.416, 0.322, 1.862), 57),
    "life": ((2.726, -6.306, 1.664), (4.491, 0.36, 1.717), 57),
    "desk": ((4.607, 1.925, 1.717), (5.13, 5.133, 1.014), 63),
    "vegas": ((8.833, -2.86, 1.827), (9.734, 0.409, 1.438), 56),
    "aitori": (D(0.869, -2.347, 1.777), D(1.475, 0.49, 1.413), 57),
    "stair": (D(1.612, 0.328, 1.528), D(1.935, 3.914, -0.825), 55),
    "arcade": (D(4.816, -2.631, 1.672), D(4.167, 1.244, 1.444), 61),
    "bindery": (D(4.662, 2.458, 1.692), D(4.409, 5.953, 1.235), 58),
    "books": (D(4.826, 5.311, 1.558), D(4.972, 7.84, 1.364), 52),
    "tako": (D(6.475, -2.907, 1.611), D(7.508, 0.212, 1.573), 61),
    "counter": (D(7.482, -0.823, 1.572), D(7.752, 0.485, 1.221), 49),
    "izumi": (D(8.923, -1.337, 1.616), D(9.206, 2.016, 1.168), 49),
    "griddle": (D(7.422, 0.212, 1.604), D(7.816, 0.542, 1.141), 56),
    "wings": (D(8.631, -10.592, 2.237), D(2.843, 0.615, 6.016), 58),
}
set_finish("Wall", roughness=0.758)
set_finish("Iron", roughness=0.277, metallic=0.628)
set_finish("Upper_Wall", roughness=0.267, metallic=0.241)
set_finish("Glass", roughness=0.097, metallic=0.035)
set_finish("Case", roughness=0.111, metallic=0.106)
set_finish("Oak", roughness=0.39)
set_finish("Lacquer", roughness=0.316, metallic=0.128)
white, porcelain, fog, chrome, steel, ash = 0xF9FAF6, 0xE9E9E3, 0xCBD0CE, 0xB8BABB, 0x8B8882, 0xB5A999
smoke, slate, coal, night, bronze, ivory = 0x545556, 0x484648, 0x29282A, 0x1B1B1F, 0x745336, 0xF1EAD9
honey, plum, toast, gold, lightwood = 0xCE9860, 0x2D223E, 0x86572F, 0xB2965F, 0xDCBA89
red, wine, blue, green, cream = 0xB32617, 0x822429, 0x2986AC, 0x527942, 0xFFF1BC
base, top, fore, soffit = 0.066, 16.756, 8.541, 2.816
book_edge = 6.206
rng = Random(32912)


def radius_panel(f, x, y, z, w, h, r, c, d=0.046, role="Iron"):
    """Shallow rounded frame profile, keeping the corner radius in metres."""
    ring = []
    for k, (i, j) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for t in range(5):
            a = (k + t * 0.25) * pi / 2
            ring.append((x + i * (w / 2 - r) + r * cos(a), z + j * (h / 2 - r) + r * sin(a)))
    n = len(ring)
    front = [f(u, y, v) for u, v in ring]
    back = [f(u, y + d, v) for u, v in ring]
    faces = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    for k in range(n):
        j = (k + 1) % n
        faces.append((k, k + n, j + n, j))
    add(role, c, front + back, faces)


def cove(f, x, y, z, w, d=0.09):
    box(f, "Iron", steel, x, y, z, w, d, 0.031, 0.004)
    box(f, "Glow", day, x, y, z - 0.018, w - 0.026, d - 0.019, 0.014)


def jamb(f, x1, x2, z, h, depth, c, grid=0.62):
    wall(f, x1, x2, c, z, h, 0.006, depth)
    if grid:
        seal(f, x1 + 0.002, x2 - 0.002, z, h, 0.005, 0xB7B6B1, grid, grid * 0.72)


def spot(f, x, z, d=0.426, watts=7):
    rod(f, "Iron", smoke, (x, 0.026, z - 0.11), (x, -d, z), 0.013, 8)
    rod(f, "Iron", coal, (x, -d, z + 0.036), (x, -d + 0.056, z - 0.079), 0.051, 10)
    rod(f, "Glow", cream, (x, -d + 0.056, z - 0.078), (x, -d + 0.062, z - 0.09), 0.044, 10)
    source(f, x, -d + 0.094, z - 0.085, (x, 0.047, z - 0.47), watts, 0.24, (1, 0.748, 0.45), "Wall washer")


section("01 · Survey returns, rear envelope and separate roof lines")
slab(O, P, 2.989, 3.128, 0xB3ADA3)
slab(O, P, top - 0.16, top, 0x8E8B82)
for i in range(1, 13):
    f, w = run(P[i], P[(i + 1) % len(P)])
    # The crease of the footprint passes behind the two street rooms.
    # The two flights are kept clear between the party walls.
    # Izumi's ground vestibule crosses the short survey gap into Campus.
    if i == 1:
        wall(f, 3.336, w - 0.002, 0xB4AFA8, -0.14, 2.989, 0.013, 0.146)
    z = 2.977 if i in (1, 8, 9, 10) else -0.14
    wall(f, 0.001, w - 0.002, 0xB4AFA8 if i != 12 else porcelain, z, top, 0.013, 0.146)
    if w > 1.4:
        seal(f, 0.012, w - 0.012, max(z, 0.01), top - 0.057, 0.012, 0x958C81, 1.471, 1.223)
        box(f, "Iron", steel, w / 2, 0.046, top - 0.063, w, 0.129, 0.114)
wall(J, 0.002, jw - 0.004, 0xA19587, -0.118, top, -0.002, 0.123)
# Upper volume of the bookshop is taller than the neighboring white roof.
# The higher strip is set in from the folded rear boundary.
wall(D, 0.042, book_edge - 0.024, 0xA5A097, top - 0.041, H - 0.057, 3.487, 6.544)
for x in (0.135, book_edge - 0.12):
    box(D, "Iron", steel, x, 6.707, H - 0.045, 0.191, 6.674, 0.084)
box(D, "Iron", chrome, book_edge / 2, 9.939, H - 0.059, book_edge - 0.024, 0.237, 0.088)
for x in (1.218, 3.278, 5.106):
    box(D, "Iron", ash, x, 6.694, H - 0.044, 0.039, 6.459, 0.036)
# A narrow grey return houses a different stair and amusement-bar door.
wall(O, fore, W - 0.052, 0xA89E94, 2.563, top, 0.016, 0.207)
seal(O, fore + 0.006, W - 0.077, 2.584, top, 0.015, 0x786F66, 0.869, 1.184)
wall(O, fore + 0.037, W - 0.052, 0x968879, 2.473, 3.089, 0.085, 0.678)
for k in range(4):
    z = 5.144 + 3.068 * k
    x = 9.569 if k < 2 else 9.657
    radius_panel(O, x, -0.022, z, 0.974, 1.614, 0.193, 0xBDB4AA, 0.082)
    radius_panel(O, x, -0.036, z, 0.907, 1.559, 0.163, 0x726F6A)
    radius_panel(O, x, -0.046, z, 0.838, 1.482, 0.141, 0x4B4E52 if k != 2 else 0x384347, 0.011, "Upper_Wall")
    box(O, "Iron", steel, x, -0.078, z + 0.798, 1.014, 0.13, 0.034, 0.004)
for x in (fore + 0.109, W - 0.245):
    rod(O, "Iron", 0x998D86, (x, -0.053, 3.031), (x, -0.053, top - 0.057), 0.033)
    for k in range(6):
        box(O, "Iron", smoke, x, -0.026, 3.23 + 2.519 * k, 0.117, 0.147, 0.04)

section("02 · Musashiya, two pairs of windows and the freestanding roof board")
# White edge piers and low horizontal cladding joints stop at the slab edges.
wall(O, 0.004, fore, white, soffit, top, 0.019, 0.315)
seal(O, 0.022, fore - 0.012, soffit + 0.039, top, 0.016, 0xCECEC8, 1.782, 1.108)
wall(O, 0.028, 0.378, porcelain, 0.034, top - 0.016, 0.007, 0.288)
wall(O, fore - 0.241, fore, white, 0.117, top - 0.021, 0.004, 0.23)
# The two lower storeys share a recessed rectangle. Preserve the returns.
wall(O, 0.782, fore - 0.264, porcelain, 3.584, 9.811, -0.016, 0.052)
for x in (0.821, fore - 0.305):
    box(O, "Iron", 0xD4D0C9, x, -0.047, 6.715, 0.074, 0.111, 6.274)
for z in (3.638, 6.734, 9.735):
    box(O, "Iron", 0xDADBD8, 4.529, -0.054, z, 7.433, 0.087, 0.035)
for k in range(4):
    z = 5.334 + k * 3.099
    for j, (a, b) in enumerate(((1.134, 4.492), (4.809, 8.074))):
        x, w = (a + b) / 2, b - a
        radius_panel(O, x, -0.077, z, w + 0.044, 1.836, 0.184, 0xCCCBC4, 0.119)
        radius_panel(O, x, -0.088, z, w - 0.026, 1.756, 0.146, white, 0.033)
        radius_panel(
            O, x, -0.093, z, w - 0.134, 1.66, 0.117, 0x434C52 if j else 0x62686A, 0.026, "Upper_Wall"
        )
        for side in (-1, 1):
            box(O, "Iron", porcelain, x + side * w * 0.221, -0.119, z, 0.074, 0.097, 1.741, 0.004)
        if k == 0 or k == 2 or (k == 1 and j == 0):
            pane(O, "Wall", 0xA8AEAB, x, -0.096, z - 0.33, w * 0.424, 0.889)
            pane(O, "Wall", 0xC2C6C1, x, -0.099, z + 0.117, w * 0.421, 0.016)
        if (j + k) % 3 == 0:
            for m in range(16):
                pane(O, "Wall", 0x929496, x - w * 0.345, -0.098, z + 0.724 - 0.093 * m, w * 0.212, 0.043)
        else:
            for dx in (-0.335, 0.069):
                g = O.at(x + w * dx, -0.097, 0, z + 0.553)
                add(
                    "Upper_Wall",
                    0xBFC0B3,
                    [
                        g(u, 0, v)
                        for u, v in [(-0.139, -0.129), (-0.056, -0.129), (0.094, 0.118), (0.017, 0.118)]
                    ],
                    [(0, 1, 2, 3)],
                )
        box(O, "Iron", 0xE7E5DF, x, -0.107, z - 0.927, w + 0.069, 0.158, 0.044, 0.006)
box(O, "Iron", chrome, fore / 2, -0.026, top - 0.071, fore + 0.023, 0.268, 0.124, 0.01)
# Five up-lights, triangular braces, steel catwalk and lit lettering.
for i in range(5):
    x = 0.838 + 1.697 * i
    box(O, "Iron", steel, x, 0.272, 18.134, 0.09, 0.081, 2.682)
    bar(O, "Iron", steel, (x, 0.314, 19.218), (x, 2.371, top), 0.053, 0.066)
    bar(O, "Iron", steel, (x, -0.392, top + 0.106), (x, 0.455, top + 0.106), 0.039)
    box(O, "Iron", smoke, x, -0.43, top + 0.229, 0.201, 0.131, 0.18, 0.011, 0.19)
    box(O, "Glow", 0xFFEFD8, x, -0.367, top + 0.303, 0.166, 0.042, 0.089, 0.005, 0.19)
    source(O, x, -0.364, top + 0.431, (x, 0.066, 18.236), 7, 0.453, (0.909, 0.935, 1), "Clinic roof")
plaque(O, "life", 4.297, 0.049, 18.432, 8.202, 2.235, "Lit", 0xD3D1C9, 0.179, 0.031)
for y in (-0.138, -0.336):
    box(O, "Iron", steel, 4.294, y, top + 0.106, 8.158, 0.037, 0.042)


section("03 · Recessed clinic entrance and public waiting room")
# From the gate side the left reveal widens into the splayed wall. In
# particular this is not another full-height shop window next to KANDAYA.
slab(O, [(0.066, 0.011), (8.635, 0.011), (8.634, 9.368), (4.365, 9.368)], -0.127, base, 0xC3BFB4)
slab(O, [(0.066, 0.024), (8.635, 0.024), (8.634, 9.368), (4.365, 9.368)], soffit, 3.061, porcelain)
jamb(O, 0.108, 1.431, -0.098, soffit + 0.128, 1.413, white, 0.843)
jamb(O, 7.837, fore, -0.089, soffit + 0.197, 1.53, white, 0.812)
plaque(O, "lifeHall", 0.716, -0.018, 1.414, 0.724, 0.401, "Print", 0xC4C4C0, 0.016, 0.012)
shutter(O, 1.369, 7.89, 0.067, soffit, 0xBBB9B0, True)
wall(O, 1.367, 1.479, porcelain, 0.083, soffit, 0.17, 1.547)
wall(O, 7.778, 7.871, porcelain, 0.088, soffit, 0.196, 1.491)
pavers(O, 1.413, 7.814, 0.082, 1.383, base, 0.449, 0xA59D93)
for x in (1.454, 7.793):
    box(O, "Iron", chrome, x, 0.909, 0.129, 0.063, 1.449, 0.127)
    box(O, "Iron", steel, x, 1.512, 1.44, 0.084, 0.166, 2.746)
# A broad band of matte privacy film continues across the two moving leaves.
for a, b in ((1.47, 3.289), (3.289, 4.163), (4.163, 5.098), (5.098, 6.064), (6.064, 7.792)):
    x, w = (a + b) * 0.5, b - a
    y = 1.429 if a in (4.163, 5.098) else 1.483
    pane(O, "Glass", 0xCFD6D3, x, y, 1.436, w - 0.003, 2.678)
    pane(O, "Wall", 0xE3E4DD, x, y + 0.009, 0.978, w - 0.023, 1.752)
    for z in (1.862, 1.898):
        pane(O, "Wall", 0xEDEEEB, x, y - 0.012, z, w - 0.013, 0.011)
    box(O, "Iron", chrome, a, y - 0.009, 1.423, 0.031, 0.088, 2.692, 0.003)
    box(O, "Iron", steel, x, y, 0.116, w, 0.091, 0.075, 0.003)
    box(O, "Iron", chrome, x, y, 2.747, w, 0.085, 0.077, 0.003)
    if a in (4.163, 5.098):
        px = 5.098 + (-0.119 if a == 4.163 else 0.119)
        tube(
            O,
            "Iron",
            chrome,
            [(px, y, 0.657), (px, y - 0.097, 0.657), (px, y - 0.097, 1.497), (px, y, 1.497)],
            0.014,
            8,
        )
box(O, "Iron", chrome, 4.627, 1.427, 0.073, 6.405, 0.211, 0.022, 0.003)
for x in (4.183, 5.1, 6.049):
    box(O, "Iron", steel, x, 1.44, 2.187, 0.056, 0.085, 0.028)
box(O, "Wall", porcelain, 4.604, 1.541, 2.818, 6.622, 0.38, 0.086)
light(O, 3.265, 0.925, soffit, 12, day)
light(O, 6.024, 0.925, soffit, 13, day)
source(
    O,
    4.617,
    0.254,
    2.547,
    (4.69, 1.435, 1.108),
    78,
    4.931,
    (0.942, 0.981, 1),
    "Daylight on frosted glass",
    1.163,
)
# Small street-side notice is legible below the film and inside the hood.
for x in (6.273, 6.632):
    box(O, "Iron", steel, x, 0.991, 0.103, 0.037, 0.441, 0.074, 0.009)
    box(O, "Iron", chrome, x, 0.986, 0.535, 0.023, 0.029, 0.871, 0.003)
    for dy in (-0.156, 0.156):
        rod(O, "Object", slate, (x - 0.015, 0.99 + dy, 0.091), (x + 0.015, 0.99 + dy, 0.091), 0.025, 7)
plaque(O, "notice", 6.452, 0.961, 0.741, 0.343, 0.491, "Print", chrome, 0.041, 0.014)

# Model the reception side only. Oak boards run parallel to the long
# counter, under the two rows of low upholstered benches.
wall(O, 8.143, 8.387, ivory, base, soffit, 1.452, 8.103)
wall(O, 4.107, 8.172, ivory, base, soffit, 9.112, 0.177)
for i in range(28):
    y = 1.542 + i * 0.262
    a = 1.489 if y < 2.832 else y * 0.471 + 0.147
    box(
        O,
        "Oak",
        rng.choice((0xBA8954, 0xC79559, 0xCE9C64)),
        (8.15 + a) * 0.5,
        y + 0.131,
        base + 0.011,
        8.149 - a,
        0.26,
        0.021,
    )
for y in (3.055, 3.836):
    for x in (4.263, 5.693, 7.121):
        g = O.at(x, y, 0, base + 0.021)
        for dx in (-0.564, 0.564):
            for dy in (-0.153, 0.142):
                box(g, "Iron", chrome, dx, dy, 0.162, 0.041, 0.049, 0.311, 0.008)
        box(g, "Object", 0x3E2D25, 0, 0, 0.338, 1.39, 0.462, 0.13, 0.042)
        box(g, "Object", 0x392A25, 0, -0.207, 0.589, 1.388, 0.101, 0.461, 0.032, 0.086)
        shade(g, 0, 0, 0.005, 1.571, 0.746)
box(O, "Twill", 0x8A8781, 5.74, 4.693, base + 0.029, 3.536, 0.687, 0.015, 0.002)
# Beam, desk slab, a separate bag shelf and a neutral check-in tablet.
wall(O, 3.583, 7.11, lightwood, base + 0.021, soffit, 6.658, 0.109, "Oak")
box(O, "Iron", chrome, 5.321, 6.621, 1.686, 3.468, 0.025, 0.024)
sign(O, "lifeDesk", 5.343, 6.604, 1.849, 1.54, 0.235)
wall(O, 3.261, 3.638, ivory, base + 0.01, soffit, 5.324, 1.555)
wall(O, 6.951, 7.269, ivory, base + 0.01, soffit, 5.278, 1.512)
wall(O, 3.413, 7.083, 0xEDE2CA, 0.098, 1.095, 5.109, 0.385)
box(O, "Iron", 0xAE9B80, 5.263, 5.079, 0.144, 3.612, 0.056, 0.105)
box(O, "Lacquer", white, 5.249, 5.27, 1.141, 3.824, 0.481, 0.094, 0.013)
box(O, "Oak", 0xEED3A8, 5.262, 4.993, 0.563, 1.335, 0.237, 0.034, 0.011)
for x in (4.821, 5.727):
    bar(O, "Iron", chrome, (x, 5.117, 0.434), (x, 4.925, 0.539), 0.017)
for x in (3.986, 4.706, 6.421):
    box(O, "Object", 0xE2E6E7, x, 5.221, 1.202, 0.251, 0.185, 0.02, 0.003)
g = O.at(5.373, 5.284, 0, 1.188)
box(g, "Object", coal, 0, 0, 0.029, 0.336, 0.184, 0.054, 0.017)
box(g, "Object", night, 0, -0.046, 0.16, 0.34, 0.036, 0.191, 0.012, -0.19)
box(g, "Glow", 0x7E94A7, 0, -0.069, 0.159, 0.29, 0.012, 0.15, 0.001, -0.19)
for x in (5.958, 6.216, 6.473):
    sign(O, "notice", x, 5.104, 0.92, 0.169, 0.22, "Tag")
staff(O, 7.294, 8.108, 8.874, porcelain, 2.127, None)
for j in range(3):
    y = 2.209 + j * 2.203
    for x in (3.748, 6.688):
        cove(O, x, y, soffit - 0.055, 0.551, 0.427)
        source(O, x, y, soffit - 0.094, (x, y, 0.973), 32, 0.863, (1, 0.891, 0.742), "Lobby")
    if j < 2:
        x = 5.232
        box(O, "Wall", 0xE4DFD5, x, y + 0.387, soffit - 0.028, 0.643, 0.697, 0.055, 0.019)
        for m in range(7):
            box(O, "Iron", 0x9B958B, x, y + 0.198 + 0.062 * m, soffit - 0.063, 0.373, 0.016, 0.021)

section("04 · Secondary glazed door and separate basement bar vestibule")
wall(O, fore, W - 0.027, 0xA9A399, -0.156, base, 0.038, 1.487)
wall(O, fore, W - 0.034, 0xD6D0C3, 2.449, 2.617, 0.032, 1.388)
for x in (fore + 0.028, 9.639, W - 0.184):
    wall(O, x - 0.066, x + 0.067, porcelain if x < 9 else coal, 0.009, 2.617, 0.022, 1.51)
pavers(O, 8.648, 9.571, 0.04, 1.129, base, 0.307, steel)
for x, w in ((9.087, 0.963), (10.318, 1.254)):
    c = chrome if x < 10 else night
    casing(O, x, 1.143, 1.238, w, 2.368, c, 0.056, 0.091)
    wall(O, x - w * 0.5, x + w * 0.5, 0xB7B5A7 if x < 10 else coal, base, 2.475, 1.177, 0.158)
    if x > 10:
        for i in range(2):
            for j in range(3):
                box(
                    O,
                    "Lacquer",
                    0x972426 if (i + j) % 2 else 0x221B1D,
                    x + (i - 0.5) * 0.577,
                    1.137,
                    0.516 + 0.664 * j,
                    0.572,
                    0.029,
                    0.659,
                )
    pane(O, "Glass", 0xACC2C7, x, 1.106, 1.235, w - 0.089, 2.274)
    box(O, "Iron", c, x, 1.144, 2.083, w, 0.145, 0.072)
    tube(
        O,
        "Iron",
        c,
        [
            (x + 0.289, 1.11, 0.811),
            (x + 0.289, 1.024, 0.811),
            (x + 0.289, 1.024, 1.389),
            (x + 0.289, 1.11, 1.389),
        ],
        0.013,
        8,
    )
    sign(O, "notice", x - 0.189, 1.099, 1.553, 0.193, 0.246, "Tag")
    light(O, x, 0.611, 2.446, 19, day)
    source(O, x, 0.263, 1.861, (x, 1.134, 1.396), 9, 0.546, (1, 0.947, 0.86), "Door lamp")
plaque(O, "musashi", 9.041, 0.012, 2.712, 0.859, 0.218, "Print", steel, 0.081)
plaque(O, "vegas", 10.34, -0.046, 2.786, 1.293, 0.624, "Lit", 0x302229, 0.157)
plaque(O.at(10.884, 0.437, -pi / 2), "vegasBar", 0, -0.017, 1.325, 0.567, 0.916, "Lit", slate, 0.038)


section("05 · Yakitori entrance, lit threshold and actual descending flight")
# The four-corner cutout is in D, not an axis-aligned rectangle in O.
landing, well, left, right = 1.449, 5.819, 1.202, 2.453
wall(D, 0.016, 1.219, 0xD1C7B4, -0.152, 2.726, 0.009, 0.207)
wall(D, 0.023, 1.138, 0x927857, -0.15, base, 0.116, 5.707)
wall(D, left - 0.018, right + 0.007, 0xA9957E, -0.175, base, 0.005, landing - 0.005)
wall(D, 1.081, left + 0.015, 0xCCBA9F, -2.416, 2.714, 0.036, well)
wall(D, right - 0.017, 2.591, 0xDACDB6, -2.43, 2.784, 0.033, well)
wall(D, 0.017, 2.603, 0xD4CAB7, 2.558, 2.894, 0.007, 0.364)
wall(D, left - 0.047, right + 0.037, 0xC1AC89, 2.532, 2.81, 0.118, 2.631)
# A sloping soffit leaves at least two metres over each tread.
cross = [(2.701, 1.591), (5.873, -0.097), (5.873, 2.818), (2.701, 2.818)]
add(
    "Wall",
    0xAB977B,
    [D(x, y, z) for x in (left - 0.043, right + 0.055) for y, z in cross],
    [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)],
)
# Light plaster recess, shutter tracks, cream sign and a small fire inlet.
plaque(D, "ai", 0.603, -0.024, 1.462, 0.582, 0.586, "Lit", gold, 0.031, 0.024)
box(D, "Iron", slate, 0.601, -0.003, 0.658, 0.431, 0.042, 0.233, 0.008)
for x in (0.495, 0.712):
    rod(D, "Iron", 0x96825A, (x, 0.019, 0.655), (x, -0.064, 0.655), 0.071, 11)
    rod(D, "Iron", steel, (x, -0.059, 0.655), (x, -0.071, 0.655), 0.048, 8)
    bar(D, "Iron", steel, (x - 0.029, -0.08, 0.655), (x + 0.027, -0.08, 0.655), 0.009)
    tube(
        D,
        "Fine",
        0x827357,
        [(x - 0.048, -0.031, 0.639), (x - 0.033, -0.074, 0.569), (x, -0.036, 0.575)],
        0.006,
        5,
    )
shutter(D, 1.206, 2.453, 0.068, 2.52, 0xB5AB97, "Aitori")
plaque(D, "aitori", 1.835, -0.051, 3.107, 1.391, 0.621, "Lit", bronze, 0.074, 0.013)
blade(D, "aiWhite", 2.52, -0.311, 2.714, 0.453, 0.536, 0xBAA78B)
for x in (1.406, 2.251):
    spot(D, x, 3.518, 0.393, 7)
spot(D, 0.436, 2.746, 0.216, 9)
light(D, 1.694, 0.716, 2.527, 17, 0xFFE1A6, 0.051)
light(D, 2.169, 0.716, 2.527, 12, 0xFFE1A6, 0.051)
# Four cloth panels with slightly unequal hem heights, behind the blind.
rod(D, "Iron", bronze, (left, 0.269, 2.472), (right, 0.269, 2.472), 0.012, 9)
for j in range(4):
    g = D.at(1.283 + j * 0.272, 0.271)

    def pleat(u, v):
        ripple = 0.024 * sin(2 * tau * u + j * 2.444 + 1.22 * v) + 0.009 * sin(3.4 * u)
        return g(0.263 * u, ripple, 0.564 * v + 1.908 + 0.017 * (1 - v) * sin(6.316 * u + j))

    grid("Cotton", plum if j % 2 else 0x302845, 11, 7, pleat, smooth=True)
    if j == 3:
        grid(
            "Print",
            white,
            7,
            5,
            lambda u, v: tuple(
                a - b for a, b in zip(pleat(0.61 + 0.326 * u, 0.077 + 0.416 * v), (-0.002, 0.016, 0))
            ),
            "purple",
        )
g = D.at(2.173, 0.876, -0.334, base)
box(g, "Iron", night, 0, 0.049, 0.041, 0.394, 0.416, 0.082, 0.016)
box(g, "Lacquer", coal, 0, 0.053, 0.353, 0.343, 0.298, 0.554, 0.014)
sign(g, "aiBox", 0, -0.106, 0.337, 0.306, 0.312, "Lit")
for x in (-0.145, 0.145):
    box(g, "Iron", slate, x, 0.046, 0.611, 0.029, 0.214, 0.178, 0.006)
box(g, "Lacquer", coal, 0, 0.035, 0.773, 0.401, 0.079, 0.409, 0.011, -0.637)
sign(g, "yakitori", 0, -0.005, 0.802, 0.374, 0.386, "Lit", -0.637)
plaque(D.at(2.427, 0.425, -pi / 2), "notice", 0, -0.011, 1.471, 0.193, 0.247, "Tag", bronze, 0.016, 0.004)
# Shadowed stair with individual noses and wall-mounted bronze handrail.
bottom = base
for i in range(14):
    y = landing + 0.261 * i
    bottom = base - 0.166 * (i + 1)
    wall(D, left + 0.006, right - 0.004, 0x513A2E, -2.548, bottom, y, 0.266)
    box(D, "Cotton", 0x6C5144, 1.829, y + 0.132, bottom + 0.006, 1.203, 0.25, 0.013)
    for k in (1, 2):
        box(D, "Iron", 0x96785D, 1.829, y + 0.261 - 0.035 * k, bottom + 0.012, 1.221, 0.016, 0.017)
box(D, "Iron", steel, 1.829, landing - 0.021, base + 0.003, 1.216, 0.049, 0.015)
wall(D, left + 0.009, right - 0.009, 0x695547, -2.526, bottom, landing + 14 * 0.261, 0.786)
wall(D, left - 0.05, right + 0.062, 0x2A201F, bottom - 0.028, 0.37, well - 0.051, 0.104)
plaque(D, "ai", 1.814, well - 0.116, bottom + 1.333, 0.512, 0.516, "Lit", bronze, 0.075, 0.014)
for i in (1, 6, 11):
    y = landing + i * 0.261
    z = base + 0.749 - 0.166 * i
    rod(D, "Iron", steel, (1.204, y, z), (1.295, y, z - 0.032), 0.014, 6)
    v = y + 0.697
    h = 2.528 if v < 2.701 else 1.591 - 0.533 * (v - 2.701) - 0.042
    light(D, 1.891, v, h, 14, 0xFFE1A5, 0.048)
tube(
    D,
    "Iron",
    0x947554,
    [
        (1.215, landing - 0.066, 0.793),
        (1.292, landing - 0.066, 0.793),
        (1.292, landing, 0.793),
        (1.292, landing + 14 * 0.261, bottom + 0.729),
        (1.292, 5.383, bottom + 0.729),
        (1.201, 5.383, bottom + 0.729),
    ],
    0.018,
    8,
)
source(D, 1.835, -0.065, 2.347, (1.835, 0.193, 1.982), 3, 0.951, (1, 0.749, 0.541), "Curtain")
source(D, 1.976, 2.69, 0.861, (1.922, 3.783, -1.092), 21, 1.043, (1, 0.718, 0.457), "Stair")


section("06 · Ohchiya Building, white ceramic spandrels and recessed galleries")
# The frontage has four repeated openings above the ground floor. The last
# bay of each opening has a small recessed gallery and a stainless rail.
soff = 2.686
pitch = 3.173
ledge = 4.119
tile = 0xE0DACE
grout = 0x91897F
wall(D, 0.01, book_edge, 0x817D70, soff, top + 0.142, 0.628, 0.144)
wall(D, 0.021, book_edge - 0.018, tile, top - 0.064, top + 0.154, 0.653, 2.84)


def mosaic(f, a, b, z, t, y, body=False):
    """Long, vertical white tiles with alternating half-height end joints."""
    if body:
        wall(f, a, b, tile, z, t, y, 0.656)
    dx = 0.058 if t < 7.5 else 0.093
    dz = 0.114 if t < 7.5 else 0.201
    n = round((b - a) / dx)
    for i in range(n):
        x = a + (b - a) * i / n
        pane(f, "Rib", grout, x, y - 0.002, (z + t) * 0.5, 0.004, t - z)
        u = z + dz * (0.5 if i % 2 else 1)
        while u < t:
            pane(f, "Rib", grout, x + (b - a) / n * 0.5, y - 0.003, u, (b - a) / n, 0.004)
            u += dz


mosaic(D, 0.016, book_edge, soff, ledge, 0.002, True)
for k in range(4):
    z = ledge + k * pitch
    t = z + 1.629
    a, b = 0.862, 5.364
    for u, v in ((0.016, a), (b, book_edge)):
        mosaic(D, u, v, z, t, 0.002, True)
    mosaic(D, 0.016, book_edge, t, z + pitch if k != 3 else top + 0.091, 0.002, True)
    wall(D, a, b, chrome, z - 0.028, z + 0.016, -0.007, 0.684, "Iron")
    box(D, "Iron", 0x837E72, (a + b) * 0.5, 0.238, t - 0.017, b - a, 0.474, 0.04)
    wall(
        D,
        a,
        4.344,
        0xB6C3C1 if k == 0 else (0x585E63 if k % 2 else 0x727576),
        z,
        t,
        0.133,
        0.062,
        "Upper_Wall",
    )
    for x in (a + 0.013, 1.657, 1.996, 3.247, 3.539, 4.323):
        box(D, "Iron", chrome, x, 0.115, (z + t) * 0.5, 0.055, 0.126, t - z)
    for h in (z + 0.039, t - 0.054):
        box(D, "Iron", chrome, 2.577, 0.072, h, 3.418, 0.105, 0.05)
    if k == 0:
        plaque(D, "sato", 2.618, 0.076, z + 1.144, 1.167, 0.581, "Print", porcelain, 0.065, 0.008)
        for x in (1.273, 3.945):
            pane(D, "Wall", 0xDFE0D4, x, 0.119, z + 0.413, 0.624, 0.718)
    if k == 2:
        for m in range(17):
            pane(D, "Wall", 0x8F9492, 2.606, 0.12, z + 0.199 + 0.081 * m, 1.171, 0.046)
    wall(D, 4.337, 4.437, tile, z, t, 0.006, 0.677)
    wall(D, 4.449, b, 0x464340, z, t, 0.586, 0.091)
    box(D, "Iron", steel, 4.878, 0.579, z + 0.68, 0.053, 0.087, 1.359)
    box(D, "Iron", chrome, 4.899, 0.067, z + 0.622, 0.946, 0.053, 0.046, 0.006)
    for x in (4.48, 4.834, 5.226):
        rod(D, "Iron", chrome, (x, 0.069, z), (x, 0.069, z + 0.614), 0.016, 7)
box(D, "Iron", chrome, book_edge / 2, 0.129, top + 0.128, book_edge + 0.021, 0.313, 0.089)
plaque(D, "dental", 3.137, -0.144, 6.796, 3.644, 0.896, "Print", steel, 0.158, 0.028)
blade(D, "dentBlade", 0.139, -0.573, 7.255, 0.854, 3.976, 0xA9A79F)
blade(D, "bookblade", 6.054, -0.556, 3.192, 0.679, 0.946, slate)
plaque(D, "ohchiya", 4.787, -0.037, 3.219, 1.469, 0.272, "Print", 0xE1DDD4, 0.046, 0.008)
for x in (0.044, 6.123):
    box(D, "Iron", 0xA9A395, x, 0.063, 10.878, 0.063, 0.083, 11.586)


section("07 · Public passage, glazed bulletin case and blue bookshop lightbox")
# This passage opens at the pavement. A separate pair of doors behind the
# machines frames the little exhibition of new books and the inner corridor.
wall(D, 2.56, book_edge, 0x957B66, -0.124, base, 0.006, 10.105)
wall(D, 2.55, book_edge, 0xE3E0D9, soff - 0.057, 3.039, 0.055, 10.114)
wall(D, 2.567, 2.721, tile, 0.011, soff, 0.052, 10.119)
wall(D, 6.034, book_edge, tile, 0.016, soff, 0.011, 10.111)
mosaic(D, 6.036, book_edge, base, soff, 0.011)
mosaic(D.at(6.033, 4.663, -pi / 2), 0.015, 4.646, base, soff - 0.048, 0.001)
mosaic(D.at(2.722, 0.673, pi / 2), 0.033, 4.195, base, soff - 0.041, 0.002)
# Off-white masonry reveals become a very small service door on the left.
wall(D, 2.555, 3.088, 0xDFDACD, base, soff, 0.088, 0.733)
wall(D, 2.591, 3.037, porcelain, 0.084, 2.009, 0.069, 0.033)
box(D, "Iron", steel, 3.044, 0.084, 1.077, 0.033, 0.064, 1.912)
box(D, "Iron", steel, 2.811, 0.073, 2.021, 0.477, 0.048, 0.027)
rod(D, "Iron", steel, (2.983, 0.034, 1.032), (2.983, 0.086, 1.032), 0.026, 8)
sign(D, "notice", 2.797, 0.056, 1.676, 0.151, 0.192, "Tag")
# Tile colours vary individually. In the distant view these merge into a
# single warm floor between the doorway and the cases.
n, m = 35, 44
for i in range(n):
    for j in range(m):
        u = 2.561 + (i + 0.5) * 3.472 / n
        v = 0.009 + (j + 0.5) * 4.559 / m
        c = rng.choice((0xC7926F, 0xCA9B74, 0xD9AA84, 0xE9C499, 0xCCA684, 0xDDB386))
        if (i + j * 3) % 31 == 0:
            c = 0xE5C9A8
        pane(D, "Rib", c, u, v, base + 0.003, 3.472 / n - 0.004, 4.559 / m - 0.004, -pi / 2)
box(D, "Iron", chrome, 4.328, 0.037, base + 0.002, 3.509, 0.064, 0.014)
for i in range(18):
    box(D, "Rib", 0x9D968D, 2.662 + i * 0.138, 2.31, soff - 0.057, 0.008, 4.498, 0.006)
box(D, "Iron", chrome, 4.332, 0.047, soff - 0.018, 3.554, 0.096, 0.073)
for x in (3.536, 5.027):
    for j in range(3):
        y = 0.646 + 1.481 * j
        light(D, x, y, soff - 0.061, 21 if j == 1 else 15, day, 0.164 if j == 1 else 0.057)
for x in (3.674, 4.448, 5.431):
    for side in (-1, 1):
        box(D, "Iron", steel, x + side * 0.156, 0.983, soff - 0.061, 0.018, 0.31, 0.012)
        box(D, "Iron", steel, x, 0.983 + side * 0.156, soff - 0.061, 0.332, 0.018, 0.012)
casing(D, 4.45, 0.798, 1.391, 3.142, 2.539, chrome, 0.026, 0.062)
# The lightbox is triangular in plan. One face points diagonally into the
# entrance, the narrow red face is visible even straight across the road.
g, length = run(D(5.694, 0.563), D(5.961, 0.052))
plaque(g, "bunko", length / 2, -0.009, 1.433, length, 1.806, "Lit", chrome, 0.116, 0.013)
plaque(D, "bunkoThin", 6.074, 0.034, 1.433, 0.189, 1.806, "Lit", steel, 0.162, 0.012)
slab(D, [(5.694, 0.559), (5.963, 0.052), (6.174, 0.052), (6.113, 0.589)], 0.534, 2.33, 0x88B9C2)
g = D.at(6.025, 2.773, -pi / 2)
plaque(g, "event", 0, -0.046, 1.391, 1.143, 1.438, "Print", steel, 0.057, 0.027)
for x in (-0.781, 0.793):
    plaque(g, "notice", x, -0.021, 1.629, 0.317, 0.411, "Print", chrome, 0.023, 0.008)
    plaque(
        g, "title" + ("6" if x < 0 else "4"), x, -0.023, 1.061, 0.309, 0.441, "Print", chrome, 0.023, 0.006
    )
for j in range(3):
    f = D.at(3.338, 1.368 + 0.904 * j, pi / 2, base + 0.005)
    vendor(f, j)
# Two low white pots of ivy part in the middle of the passage.
for x, y, s in ((3.707, 1.179, 0.863), (5.306, 1.347, 0.846)):
    ivy(D, x, y, base + 0.007, s)
    turn(
        D,
        "Wall",
        0xF1F0E4,
        x,
        y,
        base + 0.007,
        [(0.162, 0.003), (0.169, 0.044), (0.173, 0.251), (0.163, 0.269)],
        11,
    )
    shade(D, x, y, base + 0.012, 0.549, 0.563)


section("08 · Bunko Box, glass display of recent releases and magazine passage")
# The four illuminated layers have pitched books, real page blocks, a
# cover, wire stops and a glass sheet in front of the door line.
wall(D, 2.739, 4.129, 0xDEDCD3, 0.066, 0.391, 4.551, 0.461)
wall(D, 2.747, 4.168, 0xE2E0D7, 0.156, 2.595, 5.017, 0.163)
for x in (2.771, 4.11):
    box(D, "Iron", steel, x, 4.759, 1.016, 0.038, 0.404, 1.717)
    box(D, "Iron", chrome, x, 4.565, 1.369, 0.031, 0.079, 2.539)
pane(D, "Case", 0xCCD4CE, 3.438, 4.548, 1.288, 1.347, 2.424)
plaque(D, "jacket", 3.422, 4.536, 1.548, 1.331, 0.178, "Lit", chrome, 0.023, 0.014)
for j in range(4):
    z = 0.493 + j * 0.227
    box(D, "Iron", steel, 3.436, 4.76, z - 0.081, 1.334, 0.259, 0.014, 0.002)
    box(D, "Iron", chrome, 3.436, 4.641, z - 0.066, 1.328, 0.015, 0.036)
    for i in range(10):
        x = 2.857 + i * 0.128
        g = D.at(x, 4.704, z=z)
        box(g, "Object", 0xEBDAB9, 0, 0.014, 0, 0.114, 0.032, 0.17, 0, -0.445)
        sign(g, "title" + str((i * 3 + 2 * j + i // 5) % 8), 0, -0.004, 0.009, 0.114, 0.171, "Tag", -0.445)
    cove(D, 3.441, 4.628, z + 0.122, 1.273, 0.042)
for x in (4.207, 5.469):
    box(D, "Iron", chrome, x, 4.524, 1.341, 0.049, 0.147, 2.557)
box(D, "Iron", steel, 4.83, 4.548, 2.298, 1.349, 0.184, 0.076)
wall(D, 5.479, 6.048, tile, base, soff, 4.529, 0.224)
plaque(D, "event", 5.735, 4.493, 1.419, 0.431, 0.548, "Print", chrome, 0.059, 0.012)
# Both doors are propped back against their stops.
for side in (-1, 1):
    g = D.at(4.838 + 0.616 * side, 4.516, -1.391 * side)
    x = -0.287 * side
    pane(g, "Glass", 0xC6D3C9, x, 0, 1.182, 0.573, 2.184)
    for z in (0.118, 2.251):
        box(g, "Iron", chrome, x, 0, z, 0.568, 0.074, 0.058)
    for dy in (-0.067, 0.067):
        tube(
            g,
            "Iron",
            chrome,
            [(x * 1.64, 0, 0.71), (x * 1.64, dy, 0.71), (x * 1.64, dy, 1.441), (x * 1.64, 0, 1.441)],
            0.012,
            7,
        )
    sign(g, "notice", x, -0.005, 1.641, 0.151, 0.191, "Tag")
for j in range(14):
    for i in range(5):
        x = 4.07 + i * 0.402
        y = 4.773 + j * 0.388
        box(D, "Lacquer", 0xCC8D6D if (i + j) % 2 else 0xDDCBA6, x, y, base + 0.009, 0.399, 0.385, 0.017)
wall(D, 3.76, 3.963, tile, base, soff, 5.024, 5.13)
wall(D, 3.791, 6.074, 0xCBBA9F, base, soff, 10.132, 0.155)
lift(D.at(3.988, 5.976, pi / 2), 0, -0.019, 0x908A7F, 1.123)
for j in range(4):
    light(D, 4.937, 5.314 + 1.439 * j, soff - 0.059, 24, day, 0.096)


def bookcase(f, w=1.011, spines=False):
    """End boards, bottom piles, face-out cards and the thin yellow band."""
    wall(f, -w * 0.5, w * 0.5, ivory, 0, 1.852, 0.103, 0.091)
    for s in (-1, 1):
        box(f, "Wall", 0xC8BB9F, (w * 0.5 - 0.014) * s, -0.035, 0.934, 0.026, 0.344, 1.864)
    for j, z in enumerate((0.16, 0.429, 0.694, 0.965, 1.223, 1.504, 1.823)):
        box(f, "Wall", 0xE7DEC8, 0, -0.024, z, w - 0.018, 0.335, 0.026)
        if j == 6:
            continue
        if j == 0:
            for i in range(4):
                g = f.at(-0.382 + i * 0.246, -0.068, rng.uniform(-0.081, 0.081), z + 0.014)
                for k in range(3):
                    box(
                        g,
                        "Object",
                        rng.choice([white, 0xDDCFB4, 0xDED5C1]),
                        0,
                        0,
                        k * 0.025 + 0.012,
                        0.197,
                        0.261,
                        0.024,
                    )
                sign(g, "title" + str(2 * i), 0, 0, 0.078, 0.196, 0.263, "Tag", -pi / 2)
        elif j == 5 or spines:
            n = 21
            for i in range(n):
                x = (w - 0.084) * ((i + 0.5) / n - 0.5)
                h = 0.212 + 0.015 * ((i + j) % 3)
                c = (wine, blue, 0xD67840, 0xBBB794, 0xA55862, 0xE7DABF)[(i // 3 + j) % 6]
                box(f, "Object", c, x, -0.024, z + 0.016 + h * 0.5, (w - 0.092) / n - 0.002, 0.192, h)
                pane(f, "Fine", 0xE3C343 if j == 5 else white, x, -0.122, z + 0.049, (w - 0.144) / n, 0.062)
        else:
            for i in range(6):
                x = w * (i - 2.5) / 6.5
                s = "title" + str((j * 5 + i) % 8)
                box(f, "Object", 0xDBCCAD, x, -0.086, z + 0.133, 0.137, 0.043, 0.211, 0, -0.154)
                sign(f, s, x, -0.11, z + 0.137, 0.137, 0.211, "Print", -0.154)
            box(f, "Iron", chrome, 0, -0.147, z + 0.065, w - 0.032, 0.009, 0.018)


for j in range(3):
    bookcase(D.at(5.816, 5.484 + j * 1.127, -pi / 2, base + 0.018), 1.092)
bookcase(D.at(4.049, 7.342, pi / 2, base + 0.018), 1.144, True)
plaque(D, "bunkoTop", 5.018, 8.316, 2.298, 1.919, 0.411, "Lit", steel, 0.139, 0.029)
entry(D.at(z=0.014), 4.343, 5.611, 8.439, 2.423, chrome, False)
wall(D, 3.971, 4.341, porcelain, base, soff, 8.318, 0.161)
wall(D, 5.659, 6.056, porcelain, base, soff, 8.321, 0.154)
box(D, "Twill", 0x247543, 4.991, 8.023, base + 0.025, 1.037, 0.438, 0.021)
bookcase(D.at(4.506, 9.873, 0, base + 0.014), 1.022, True)
bookcase(D.at(5.545, 9.873, 0, base + 0.014), 1.022)
source(D, 4.221, 4.233, 2.232, (3.413, 4.726, 0.863), 18, 0.649, (1, 0.878, 0.73), "Display case")


section("09 · Izumi Building, take-out counter and separate stair")
# The takoyaki shop changed the red fabric awning to a flat dark rain lip.
# The lamps sit in front of the food window, not inside its transom.
A, B = book_edge + 0.043, 8.377
center = (A + B) / 2
wall(D, book_edge, 8.381, 0xAA9F92, 3.279, top, 0.011, 0.316)
# The upper concrete bands above Izumi run between the stair and its
# service wing (Campus, 0-1.34 m). The side flight starts at ground level.
wall(D, 8.325, 9.834, 0x58514B, 2.869, 16.046, 0.427, 0.358)
for i in range(4):
    z = 2.768 + 3.052 * i
    wall(D, 8.359, 9.833, 0x625651, z, z + 0.586, 0.139, 0.43)
    wall(D, 8.678, 9.833, 0xD9D0C0, z + 0.586, z + 3.052, 0.15, 0.427)
    for x in (8.893, 9.363):
        pane(D, "Rib", 0xADA297, x, 0.146, z + 1.816, 0.019, 2.43)
    wall(D, 8.389, 8.678, 0x403B39, z + 0.586, z + 3.052, 0.478, 0.094)
    for h in (0.781, 1.826):
        box(D, "Iron", steel, 8.536, 0.39, z + h, 0.292, 0.061, 0.052)
wall(D, 8.331, 9.832, 0x847B71, 14.976, 16.05, 0.142, 0.421)
for i in range(26):
    box(D, "Iron", 0xBBBCB4, 8.361 + 0.0572 * i, 0.139, 15.493, 0.032, 0.111, 1.005)
# Tenant strip on both sides of the Izumi blade. Adjacent lampholders are
# above the return rather than pierced into the stucco shop sign.
blade(D, "izumiHigh", 8.496, -0.511, 7.249, 0.731, 5.963, 0x655F56, False)
blade(D, "izumiRed", 8.496, -0.511, 3.881, 0.731, 0.735, 0x655F56, False)
for i in range(18):
    x = book_edge + 0.082 + 0.113 * i
    box(D, "Rib", 0x91887F, x, 0.015, (top + 3.392) * 0.5, 0.029, 0.043, top - 3.407)
for j in range(4):
    z = 4.834 + 3.045 * j
    x = 7.309
    casing(D, x, -0.024, z, 1.432, 1.758, slate, 0.047, 0.084)
    if j < 2:
        plaque(D, "rudolph" if j == 0 else "aloha", x, -0.06, z, 1.345, 1.659, "Print", steel, 0.043, 0.014)
        box(D, "Iron", 0x5A5047, x, -0.074, z, 0.036, 0.055, 1.683)
    else:
        pane(D, "Upper_Wall", 0x58717F if j == 3 else 0x3F4B4E, x, -0.026, z, 1.356, 1.684)
        box(D, "Iron", smoke, x, -0.04, z, 0.031, 0.05, 1.689)
        if j == 2:
            for k in range(3):
                pane(D, "Rib", 0x848781, x, -0.029, z - 0.451 + 0.243 * k, 1.309, 0.012)
    box(D, "Iron", steel, 7.291, -0.041, z - 1.051, 1.871, 0.137, 0.071, 0.007)
# Upper Izumi sign stack, blue strip and black take-out blade.
blade(D, "hachiBlade", 8.496, -0.511, 2.85, 0.733, 0.738, coal)
blade(D, "izumi", 8.496, -0.511, 3.373, 0.733, 0.248, slate, False)
# The dark stone return leads to a recessed milk glass portal. Three
# risers turn right beyond the hall and join the stair in Campus.
wall(D, book_edge + 0.011, 8.391, 0xB4A383, -0.138, base, 0.008, 6.173)
wall(D, book_edge + 0.011, 8.43, 0x644D36, 2.407, 3.515, 0.061, 6.021)
wall(D, 8.31, 8.437, 0x292825, 0.057, 2.804, 0.033, 5.944)
wall(D, 8.39, 9.832, 0x826E5C, 2.375, 2.866, 0.154, 3.205)
wall(D, 8.401, 9.832, 0xC9BDAA, -0.142, base, 0.16, 3.199)
wall(D, 8.411, 9.831, 0xBDB5AB, 0.055, 0.131, 0.706, 2.65)
wall(D, 8.376, 8.449, 0x443F3E, 0.049, 2.656, 0.094, 3.207)
wall(D, 9.704, 9.832, 0xE2DBD4, 0.059, 2.648, 0.161, 1.144)
wall(D, 9.093, 9.831, 0xE5DFD4, 0.078, 2.651, 2.102, 1.257)
wall(D, 8.43, 9.174, 0x797574, 0.106, 2.615, 3.315, 0.196)
wall(D, 8.435, 9.715, 0xDCD9D4, 2.323, 2.466, 0.691, 2.677)
wall(D, 8.446, 9.721, 0xADA9A2, 2.187, 2.536, 0.67, 0.136, "Iron")
for x in (8.486, 9.655):
    box(D, "Iron", chrome, x, 0.691, 1.146, 0.062, 0.152, 2.172, 0.004)
for z in (0.229, 0.673, 1.348, 1.868):
    box(D, "Iron", chrome, 8.444, 2.069, z, 0.019, 2.51, 0.014)
box(D, "Iron", chrome, 9.078, 0.716, 0.129, 1.251, 0.074, 0.029, 0.003)
pavers(D, 8.436, 9.705, 0.164, 0.706, base, 0.126, steel)
shade(D, 9.045, 2.026, 0.134, 1.164, 2.032)
shutter(D, 8.416, 9.138, 3.204, 2.107, 0xAEA998)
panel = D.at(9.691, 0.413, -pi / 2)
plaque(panel, "ace", 0, -0.033, 1.617, 0.342, 0.157, "Print", chrome, 0.042, 0.013)
plaque(panel, "ace", 0, -0.073, 1.222, 0.307, 0.129, "Lit", slate, 0.085, 0.011)
plaque(D, "izumiLobby", 9.442, 2.074, 1.611, 0.61, 0.94, "Print", steel, 0.037, 0.009)
for i in range(3):
    x = 9.156 + 0.227 * i
    z = 0.131 + 0.178 * (i + 1)
    wall(D, x, x + 0.227, 0xBEAF9D, 0.099, z, 1.32, 0.792)
    box(D, "Wall", 0x3D3029, x + 0.114, 1.706, z - 0.052, 0.226, 0.815, 0.083)
    box(D, "Wall", 0xD4C3AF, x + 0.114, 1.718, z - 0.026, 0.226, 0.761, 0.053)
    box(D, "Iron", 0x65564D, x + 0.022, 1.714, z, 0.047, 0.774, 0.018)
    rod(D, "Iron", chrome, (x + 0.021, 1.345, z), (x + 0.021, 1.345, z + 0.825), 0.011, 7)
rod(D, "Lacquer", honey, (9.109, 1.345, 1.086), (9.837, 1.345, 1.656), 0.025, 9)
light(D, 8.779, 1.126, 2.321, 15, day, 0.048)
light(D, 8.759, 2.428, 2.321, 12, day, 0.047)
# The wooden fascia is flanked by vertical service pipes and three downlights.
wall(D, A - 0.037, A + 0.092, 0x968D7B, 0.057, 2.441, 0.033, 5.981)
wall(D, A, 6.597, ash, 0.081, 2.448, 0.064, 0.191)
wall(D, 7.252, 7.376, 0x998A74, 0.079, 2.438, 0.053, 0.167)
wall(D, 8.087, B, 0xAC9270, 0.048, 2.495, 0.073, 0.232)
wall(D, 7.357, 8.107, 0xA69F92, 0.054, 1.054, 0.042, 0.197)
wall(D, 7.362, 8.12, 0xA98666, 1.987, 2.526, 0.084, 0.193)
wall(D, 6.518, 7.262, 0x705033, 2.148, 2.517, 0.078, 0.284)
for i in range(15):
    for x, w in ((6.419, 0.341), (8.229, 0.291)):
        z = 0.163 + i * 0.154
        box(
            D,
            "Oak",
            rng.choice((0x9E6033, 0xA06539, 0x97562C, 0xA66A40)),
            x,
            0.049,
            z,
            w,
            0.041,
            0.151,
            0.003,
        )
for x in (6.236, 6.292):
    rod(D, "Iron", steel, (x, 0.004, 0.083), (x, 0.004, 3.662), 0.021, 7)
    for z in (0.619, 1.785, 2.337):
        box(D, "Iron", ash, x, 0.016, z, 0.056, 0.096, 0.033)
box(D, "Wall", 0xB5ADA1, center, -0.034, 2.812, B - A + 0.016, 0.215, 0.909, 0.009)
for j, s in enumerate(("TAKOYAKI", "TEPPANYAKI")):
    letters(D, s, center, -0.158, 3.026 - j * 0.216, 1.193 + j * 0.244, 0.143, 0xA62319, 0.037, "Iron")
sign(D, "hachiThin", center, -0.151, 2.623, 1.368, 0.137)
for x in (6.574, 7.312, 8.072):
    spot(D, x, 3.382, 0.638, 14)
box(D, "Iron", 0x26201D, center, -0.201, 2.397, B - A + 0.058, 0.506, 0.121, 0.008)
box(D, "Oak", 0x8C613B, center, -0.217, 2.336, B - A + 0.027, 0.451, 0.025)
for i in range(7):
    x = A + 0.146 + 0.305 * i
    rod(D, "Iron", bronze, (x, -0.376, 2.284), (x, -0.376, 2.339), 0.022, 7)
    turn(
        D,
        "Glow",
        0xFFCC6C,
        x,
        -0.376,
        2.283,
        [(0.007, -0.071), (0.027, -0.053), (0.029, -0.028), (0.012, -0.006)],
        9,
    )
    if i % 2 == 0:
        source(D, x, -0.354, 2.18, (x, -0.05, 0.813), 5.7, 0.32, (1, 0.586, 0.219), "Takeout bulbs")
# Solid stile and rail entrance with wired glass and round pull.
casing(D, 6.924, 0.208, 1.135, 0.713, 2.141, 0x96603A, 0.061, 0.121, "Oak")
pane(D, "Glass", 0xA4B7B0, 6.924, 0.225, 1.113, 0.621, 1.946)
for i in range(-8, 9):
    dz = 0.168 * i
    lo = max(-0.281, -0.925 - dz)
    hi = min(0.281, 0.925 - dz)
    if hi <= lo:
        continue
    for s in (-1, 1):
        bar(
            D,
            "Fine",
            0x5F594C,
            (6.924 + s * lo, 0.22, 1.111 + dz + lo),
            (6.924 + s * hi, 0.22, 1.111 + dz + hi),
            0.0017,
        )
box(D, "Oak", 0x955F39, 6.923, 0.213, 0.123, 0.605, 0.101, 0.087)
rod(D, "Iron", steel, (7.164, 0.073, 1.034), (7.164, 0.191, 1.034), 0.021, 9)
rod(D, "Iron", porcelain, (7.164, 0.048, 1.034), (7.164, 0.076, 1.034), 0.084, 14)
letters(D, "PULL", 7.164, 0.043, 1.034, 0.089, 0.016, smoke, 0.005, "Iron")
sign(D, "notice", 6.926, 0.213, 1.083, 0.191, 0.231, "Tag")
plaque(D, "hachi", 7.309, 0.008, 1.557, 0.134, 0.149, "Lit", honey, 0.056, 0.009)
# The casement has a short sliding leaf on the inside track.
casing(D, 7.732, 0.095, 1.544, 0.76, 0.974, 0xB2763F, 0.032, 0.089, "Oak")
for x, y in ((7.548, 0.131), (7.913, 0.148)):
    casing(D, x, y, 1.542, 0.373, 0.902, 0xBE8D54, 0.021, 0.024, "Iron")
    pane(D, "Glass", 0xB4BDAF, x, y + 0.002, 1.542, 0.337, 0.861)
    box(D, "Iron", steel, x - 0.13, y - 0.024, 1.428, 0.018, 0.017, 0.089, 0.003)
plaque(D, "tako", 7.734, 0.039, 2.173, 0.728, 0.292, "Print", 0x91613A, 0.067, 0.009)
plaque(D, "osaka", 8.223, 0.011, 1.208, 0.214, 0.573, "Print", 0xA98056, 0.03, 0.004)
box(D, "Oak", 0xBA854D, 7.766, -0.117, 0.928, 0.979, 0.342, 0.047, 0.008)
for x in (7.43, 8.093):
    bar(D, "Iron", coal, (x, 0.047, 0.693), (x, -0.213, 0.895), 0.024, 0.016)
    bar(D, "Iron", coal, (x, 0.043, 0.897), (x, -0.247, 0.897), 0.026, 0.016)
letters(D, "TAKE OUT", 7.735, 0.016, 1.002, 0.576, 0.074, 0xBB2D1C, 0.019, "Iron")
for x in (7.458, 7.761, 8.055):
    for z in (0.314, 0.602):
        rod(D, "Iron", chrome, (x, -0.017, z), (x, 0.049, z), 0.109, 13)
        rod(D, "Iron", night, (x, -0.026, z), (x, -0.014, z), 0.083, 13)
        grid(
            "Iron",
            0xB4B7B4,
            9,
            5,
            lambda u, v: D(
                x + 0.103 * cos(pi * u) * cos(pi * 0.5 * v),
                -0.026 - 0.104 * sin(pi * 0.5 * v),
                z + 0.103 * sin(pi * u) * cos(pi * 0.5 * v),
            ),
            smooth=True,
        )
for i in range(3):
    sign(D, "griddle", 7.521 + i * 0.262, -0.109, 0.953, 0.178, 0.232, "Tag", -pi / 2)
plaque(D, "griddle", 6.433, -0.023, 1.129, 0.252, 0.513, "Print", bronze, 0.057, 0.013)
for x in (6.434, 8.229):
    tube(D, "Iron", coal, [(x, 0.028, 1.793), (x, -0.124, 1.793), (x, -0.124, 1.728)], 0.009, 6)
    turn(D, "Iron", coal, x, -0.124, 1.729, [(0.073, -0.032), (0.025, 0.003)], 10)
    rod(D, "Glow", cream, (x, -0.124, 1.679), (x, -0.124, 1.698), 0.038, 8)
    source(D, x, -0.153, 1.67, (x, 0.022, 1.045), 3.2, 0.142, (1, 0.646, 0.307), "Menu bulbs")


section("10 · Warm counter, moulded iron griddle and leaded shades")
wall(D, A + 0.028, A + 0.114, 0x765034, 0.086, 2.42, 0.151, 5.941, "Oak")
wall(D, 8.267, 8.359, 0x6D5038, 0.071, 2.413, 0.171, 5.794, "Oak")
wall(D, A + 0.137, 8.343, 0x593E2F, base, 2.409, 5.74, 0.188)
box(D, "Iron", slate, 7.753, 0.483, 0.529, 0.961, 0.484, 0.923, 0.009)
box(D, "Iron", steel, 7.756, 0.534, 1.027, 0.988, 0.586, 0.083, 0.016)
box(D, "Iron", 0x322923, 7.71, 0.512, 1.083, 0.593, 0.397, 0.037, 0.004)
for j in range(3):
    for i in range(6):
        x, y = 7.49 + 0.087 * i, 0.411 + 0.097 * j
        rod(D, "Iron", night, (x, y, 1.101), (x, y, 1.106), 0.035, 8)
        if (i + 2 * j) % 5:
            ellipse(
                D, "Object", rng.choice((0xD29347, 0xA86729, 0xC5833B)), x, y, 1.112, 0.031, 0.032, 0.029, 7
            )
            box(D, "Fine", 0x506120, x - 0.013, y - 0.006, 1.141, 0.009, 0.014, 0.003)
for x in (7.421, 7.512, 7.603):
    rod(D, "Iron", steel, (x, 0.721, 1.084), (x + 0.118, 0.684, 1.308), 0.003, 5)
    rod(D, "Object", toast, (x + 0.118, 0.684, 1.308), (x + 0.164, 0.671, 1.416), 0.012, 7)
for j in range(2):
    y = 0.385 + 0.141 * j
    turn(
        D,
        "Object",
        0xD99A4B if j else 0x77361C,
        8.123,
        y,
        1.069,
        [(0.041, 0), (0.041, 0.14), (0.027, 0.173), (0.014, 0.219)],
        8,
    )
    rod(D, "Object", red, (8.123, y, 1.231), (8.123, y, 1.251), 0.025, 6)
box(D, "Oak", 0xA4764B, 7.581, 3.079, 1.027, 0.332, 4.438, 0.072, 0.012)
box(D, "Oak", 0x5D3E26, 7.602, 3.079, 0.544, 0.218, 4.364, 0.916)
box(D, "Iron", steel, 7.581, 3.079, 2.257, 0.459, 4.44, 0.228, 0.018)
for j in range(4):
    y = 1.418 + j * 0.987
    slim = (
        (0, [(0.121, 0), (0.123, 0.019), (0.027, 0.042), (0.027, 0.552)], 9),
        (0.549, [(0.141, 0), (0.151, 0.027), (0.153, 0.083), (0.146, 0.097)], 11),
    )
    stool(D, 7.147, y, base + 0.003, slim, smoke, 0x522F23, foot=steel)
    if j in (0, 2):
        condiments(D.at(7.583, y, pi / 2, 1.063), coal, sticks=4)
    # The shop's small amber lamps are octagonal in section. Alternate
    # bands and mullions are separate pieces rather than a flat decal.
    g = D.at(7.518, y, 0.131 * j, 1.87)
    rod(g, "Iron", bronze, (0, 0, 0.139), (0, 0, 0.419), 0.012, 7)
    for i in range(8):

        def at(index, d, z):
            return g(d * cos(index * tau / 8), d * sin(index * tau / 8), z)

        for lo, hi, r1, r2 in ((0, 0.074, 0.139, 0.103), (0.074, 0.148, 0.103, 0.066)):
            add(
                "Glow",
                0xE58B35 if i % 2 else 0xF6C077,
                [at(i, r1, lo), at(i + 1, r1, lo), at(i + 1, r2, hi), at(i, r2, hi)],
                [(0, 1, 2, 3)],
            )
        bar(g.at(a=i * tau / 8), "Iron", bronze, (0.141, 0, 0), (0.067, 0, 0.15), 0.006)
    for d, z in ((0.14, 0.002), (0.105, 0.076), (0.066, 0.149)):
        turn(g, "Iron", bronze, 0, 0, z, [(d, 0), (d, 0.008)], 8, False)
    source(D, 7.518, y, 1.861, (7.504, y, 1.066), 6, 0.29, (1, 0.558, 0.233), "Pendant")
for z in (1.867, 2.139):
    box(D, "Iron", steel, 8.209, 2.558, z, 0.134, 2.832, 0.046)
    for j in range(13):
        turn(
            D,
            "Object",
            rng.choice((ivory, bronze, 0x693416)),
            8.213,
            1.213 + j * 0.213,
            z + 0.026,
            [(0.043, 0), (0.046, 0.114), (0.022, 0.139), (0.02, 0.211)],
            7,
        )
for y in (2.043, 3.688, 5.188):
    plaque(D.at(6.37, y, pi / 2), "griddle", 0, -0.003, 1.447, 0.419, 0.557, "Print", bronze, 0.042)
cove(D, 7.743, 0.511, 2.078, 0.645, 0.12)
source(D, 7.75, 0.641, 2.022, (7.792, 0.623, 1.071), 31, 0.519, (1, 0.733, 0.496), "Griddle")
