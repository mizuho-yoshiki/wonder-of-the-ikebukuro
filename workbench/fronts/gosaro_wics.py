"""WICS. The store has no glazed window in front of the product bins.
Only the top of the restaurant flight is visible. No underground connection.
"""

from math import sin, cos, pi
from architecture import (
    W,
    H,
    frame,
    wall,
    day,
    light,
    plaque,
    blade,
    alu,
    steel,
    entry,
    room,
    seal,
    window,
    lift,
    staff,
    shutter,
)
from model import (
    O,
    bar,
    box,
    add,
    faces6,
    instance,
    letters,
    pane,
    rng,
    rod,
    section,
    sign,
    site,
    source,
    turn,
    path,
)
from ribbon import Ribbon

views = {
    "front": ((32, -36, 5.45), (11, 1.4, 17.57), 62),
    "steps": ((2.431, -3.864, 1.65), (3.391, 0.29, 1.384), 54),
    "detail": ((18.2, -5.9, 1.64), (12.22, 0.89, 1.47), 48),
}
skin = 0xCDCFCF
stone = 0x414144
ivory = 0xEEEBDD
dark = 0x303237
deep = 0x133342

section("W01 • Glazed ribbons with a rounded eastern corner")
r = Ribbon([2, 0, 1], turn=(1, 0.96, 7))
base = 3.558
top = H - 1.34
pitch = (top - base) / 8
r.band(base, top, 0x616876, 0.135, 0.096)
r.band(top, H, skin, 0, 0.231)
r.band(H - 0.142, H, alu, -0.026, 0.255, "Iron")
letters(O, "WICS", 16.674, -0.062, H - 0.761, 2.926, 0.824, 0x64686A, 0.111, "Iron")
for i in range(8):
    z = base + pitch * i
    r.band(z, z + 1.817, skin, 0, 0.16)
    r.band(z + 1.827, z + pitch - 0.352, 0x5F7885, 0.058, 0.095, "Wall" if i in (1, 4, 6) else "Upper_Wall")
    r.band(z + pitch - 0.349, z + pitch, 0x383741, 0.027, 0.177, "Iron")
    for k in (1, 2, 3, 4):
        h = z + pitch - 0.073 * k
        r.band(h, h + 0.026, 0x786E67, 0.009, 0.044, "Iron")
    r.band(z + 1.796, z + 1.821, 0x8C8986, -0.013, 0.044, "Iron")
    for f, w in (r.path[1], r.path[-1]):
        n = round(w / 1.74)
        for j in range(n):
            x = w * j / n
            box(f, "Iron", 0x555456, x, 0.008, z + 0.918, 0.018, 0.03, 1.791)
            box(
                f,
                "Iron",
                0x51555B,
                x,
                0.041,
                z + 1.817 + (pitch - 2.163) * 0.5,
                0.042,
                0.047,
                pitch - 2.164,
            )
            if (i + j * 9) % 11 < 3:
                pane(
                    f,
                    "Wall",
                    0x829298,
                    x + 0.5 * w / n,
                    0.047,
                    z + 1.817 + (pitch - 2.163) * 0.5,
                    w / n - 0.03,
                    pitch - 2.188,
                )
for key, x, z, w, h in (
    ("brand", 11.796, 6.081, 2.271, 0.897),
    ("medicine", 16.903, 6.081, 1.14, 1.154),
    ("pharmacy", 5.636, 6.081, 5.99, 0.99),
    ("seminar", 15.28, 9.887, 7.66, 1.046),
    ("clinic", 13.32, 13.647, 7.493, 0.887),
):
    sign(O, key, x, 0.015, z, w, h, "Lit" if key not in ("seminar", "clinic") else "Print")
letters(O, "セイムス", 14.595, 0.007, 6.081, 2.935, 0.715, 0xC8DFC1, 0.044)
blade(O, "multi", 0.48, -0.747, 8.055, 1.167, 8.61, 0xA5A2A1)
# Signboard has its own raised skyline and open lower lattice.
for j in (3, 4):
    f, w = frame(j)
    z, t = [site["faces"][j]["tier"][key] for key in ("sill", "top")]
    wall(f, 0, w, skin, z, t, 0.051, 0.197)
    for h in (z, z + 2.57, t):
        box(f, "Iron", 0x908886, w / 2, 0.128, h, w, 0.28, 0.109)
    for k in range(round(w / 2)):
        x = w * (k + 0.5) / round(w / 2)
        box(f, "Iron", 0x888880, x, 0.393, (t + H) * 0.5, 0.095, 0.196, t - H)
        bar(f, "Iron", steel, (x, 0.392, t - 0.25), (x, 2.21, H), 0.092)
        box(f, "Iron", alu, x, -0.197, t + 0.04, 0.058, 0.739, 0.057)
        box(f, "Iron", dark, x, -0.53, t + 0.018, 0.293, 0.151, 0.126, 0.021, -0.64)
        pane(f, "Glow", day, x, -0.46, t - 0.041, 0.24, 0.083, -0.64)
    if j == 3:
        sign(f, "seims", w / 2, 0.028, z + 3.84, w - 0.14, 2.39, "Lit")
        sign(f, "academy", w / 2, 0.023, z + 1.282, w - 0.1, 2.405, "Lit")

section("W02 • Restaurant access and cut back medical entrance")
# Open-fronted basement sign. The public apron is outside this envelope.
wall(frame(2)[0], 0, frame(2)[1], skin, -0.24, base, 0.006, 0.149)
wall(O, 0, 1.349, skin, -0.24, base, 0.006, 0.174)
window(O, 0.183, 1.176, 2, -0.022, 0.201, 2.93, alu, 2.882, slim=0.059)
# The restaurant entrance faces Kanamecho-dori. The lightbox sits on
# the front landing, not over the flight. See the cut in junctionAccess.
# Depth, tread count and the finishes inside the doorway are estimates.
stairwell = (2.5025, 0.94, 4.7725, 3.56)
wall(O, 1.349, 1.516, stone, -0.24, 2.545, 0.35, 3.271)
wall(O, 4.754, 5.04, 0x4D4640, -1.827, 2.548, 0.527, 3.039)
wall(O, 1.441, 4.826, 0x292528, -1.829, 2.553, 3.536, 0.107)
box(O, "Wall", 0x615950, 3.183, 2.0, 2.564, 3.638, 3.172, 0.152)
# Cut back the left-hand service wall. Cap each side of the reveal.
wall(O, 1.42, 2.521, 0x443F3F, -1.83, 2.502, 0.953, 2.614)
wall(O, 1.611, 4.806, 0x635F5B, -0.224, 0.04, 0.051, 0.912)
for i in range(7):
    for j in range(2):
        box(O, "Wall", 0x807A70 if (i + j) % 3 else 0x7B7670,
            1.841 + 0.453 * i, 0.276 + 0.454 * j, 0.042, 0.446, 0.447, 0.016)
# The first ten treads have strips on the exposed edges. The handrail
# turns into the side walls and the last tread meets the rear wall.
for i in range(10):
    y, h = 0.962 + 0.258 * i, 0.05 - 0.154 * (i + 1)
    box(O, "Wall", 0x534C49 if i < 6 else 0x383333,
        3.636, y + 0.129, h - 0.089, 2.242, 0.259, 0.178)
    if i < 9:
        box(O, "Iron", 0xACA699 if i < 4 else 0x847C72,
            3.637, y + 0.222, h + 0.004, 2.222, 0.052, 0.009)
for x0, x1 in ((2.668, 2.52), (4.608, 4.755)):
    path(O, "Iron", alu, [(x0, 0.789, 0.909), (x0, 0.831, 0.91),
         (x0, 0.917, 0.91), (x0, 3.284, -0.503), (x1, 3.284, -0.503)], 0.026)
    rod(O, "Iron", steel, (x0, 0.789, 0.052), (x0, 0.789, 0.91), 0.023)
    turn(O, "Iron", alu, x0, 0.789, 0.046, [(0.071, 0), (0.064, 0.019)], 12)
    for y in (1.188, 1.987, 2.829):
        rail = 0.91 - (y - 0.917) * 0.597
        rod(O, "Iron", steel, (x0, y, rail - 0.051), (x1, y, rail - 0.051), 0.017)
        rod(O, "Iron", steel, (x0, y, rail - 0.053), (x0, y, rail), 0.016)
        box(O, "Iron", dark, x1, y, rail - 0.72, 0.032, 0.194, 0.089)
        box(O, "Glow", 0xC8975E, x1, y, rail - 0.729, 0.038, 0.166, 0.027)
for h in (0.38, 0.896, 1.41, 1.93):
    box(O, "Wall", 0x383330, 4.75, 2.179, h, 0.012, 2.71, 0.014)
box(O, "Iron", steel, 3.03, 3.516, 2.307, 1.682, 0.056, 0.082)
box(O, "Glow", 0xFFE5B8, 3.03, 3.474, 2.293, 1.581, 0.041, 0.032)
wall(O, 1.346, 1.662, stone, 0, base, 0.039, 0.872)
wall(O, 4.783, 5.16, stone, 0, base, 0.037, 0.803)
wall(O, 1.657, 4.788, dark, 2.483, base, 0.012, 0.454)
plaque(O, "teke", 3.221, 0.001, 2.926, 2.91, 0.678, "Lit", 0x61513B, 0.175, 0.036)
plaque(O, "beer", 2.148, 0.097, 1.598, 0.934, 1.516, "Lit", steel, 0.623)
plaque(O, "beer", 4.414, 0.204, 1.718, 0.649, 1.052, "Lit", dark, 0.271)
box(O, "Iron", 0x64483D, 3.245, 0.41, 0.712, 0.691, 0.233, 1.337, 0.024)
sign(O, "restaurant", 3.245, 0.288, 0.718, 0.632, 1.217, "Lit")
box(O, "Iron", dark, 3.245, 0.428, 0.083, 0.729, 0.503, 0.077, 0.009)
for x in (2.983, 3.509):
    rod(O, "Iron", alu, (x, 0.437, 0.121), (x, 0.437, 0.156), 0.014)
for x in (1.865, 4.609):
    light(O, x, 0.592, 2.479, 37)

section("W03 • Store, pharmacy shutter case, mirrors and overhead strips")
room(O, 5.107, 18.142, 8.093, 2.817, 0.047, 0.544, 0xC9C1AD, 0xDEDBCB, start=0.105)
for a, b in ((5.093, 6.324), (16.761, 18.179)):
    wall(O, a, b, skin, -0.199, base, 0.032, 0.437)
    plaque(O, "pillar", (a + b) / 2, 0.01, 1.496, b - a - 0.22, 2.451, "Lit", alu, 0.062)
wall(O, 5.091, 18.179, alu, 2.746, base, 0.073, 0.516)
for j in range(12):
    x = 5.651 + j * 1.081
    box(O, "Iron", skin, x, 0.044, 3.161, 1.07, 0.172, 0.717, 0.008)
    pane(O, "Lacquer", deep, x, -0.044, 3.173, 0.931, 0.567)
box(O, "Iron", alu, 11.53, 0.176, 2.752, 10.455, 0.354, 0.185)
for x in (6.39, 16.716):
    box(O, "Iron", 0x87867C, x, 0.203, 1.38, 0.076, 0.273, 2.726, 0.003)
for i in range(3):
    x = 6.561 + 0.35 * i
    for j in range(3):
        z = 0.262 + j * 0.403
        box(O, "Wall", 0xAC7950, x, 0.456, z, 0.337, 0.542, 0.387, 0.005)
        box(O, "Rib", 0xDBB272, x, 0.451, z, 0.069, 0.548, 0.389)
        pane(O, "Wall", 0x59412F, x + 0.053, 0.179, z - 0.094, 0.129, 0.07)
for i in range(5):
    y = 0.789 + i * 1.612
    for x in (7.494, 10.18, 12.866, 15.552):
        box(O, "Iron", alu, x, y, 2.764, 2.292, 0.256, 0.086, 0.01)
        for s in (-0.067, 0.067):
            box(O, "Glow", 0xFFFCE7, x, y + s, 2.709, 2.223, 0.064, 0.034, 0.012)
        if i in (0, 1, 3):
            source(O, x, y, 2.665, (x, y, 0), 72, 2.29, (0.995, 0.947, 0.83), "Undercanopy", 0.297)
    if i < 4:
        box(O, "Iron", 0xAAA499, 8.796, y + 0.799, 2.802, 0.483, 0.47, 0.027)
        for m in range(6):
            pane(O, "Wall", 0x74736E, 8.599 + m * 0.079, y + 0.797, 2.783, 0.03, 0.398, pi / 2)
# Uneven stock at varying heights; the bottoms never cross the wire lips.
palette = [
    0x387DAD,
    0x78BDA6,
    0xB2415F,
    0x524798,
    0xEE8166,
    0x46ACC7,
    0xC6AA74,
    0x724C32,
    0x96C645,
    0xBF729B,
]


def tub(i):
    turn(
        O,
        "Object",
        palette[i],
        0,
        0,
        0,
        [(0.043, 0), (0.047, 0.011), (0.047, 0.135), (0.042, 0.147), (0.024, 0.153)],
        9,
    )
    turn(O, "Object", ivory, 0, 0, 0.153, [(0.026, 0), (0.025, 0.027)], 8)
    if i == 5:
        box(O, "Object", deep, 0, 0, 0.191, 0.013, 0.011, 0.031)
        box(O, "Object", deep, 0, -0.011, 0.208, 0.014, 0.048, 0.011)
    pane(O, "Object", 0xEEEFEF, 0, -0.047, 0.073, 0.058, 0.085)
    pane(O, "Object", 0x8A9C90, 0, -0.049, 0.069, 0.043, 0.012)


def shelf(f, w, h, index, near=False):
    row_count = 5 if near else 6
    base = 0.224
    pitch = (h - base) / row_count
    box(f, "Iron", 0xACAC9D, 0, 0.324, (h + base) * 0.5, w, 0.037, h - base + 0.032)
    box(f, "Wall", 0x615E56, 0, 0.208, 0.124, w - 0.108, 0.281, 0.142, 0.01)
    for j in (-1, 1):
        x = j * (w * 0.5 - 0.025)
        box(f, "Iron", steel, x, 0.307, (0.201 + h) * 0.5, 0.044, 0.072, h - 0.113)
        if near:
            for y in (0.047, 0.287):
                rod(f, "Iron", dark, (x - 0.018, y, 0.115), (x + 0.018, y, 0.115), 0.053, 9)
                rod(f, "Iron", steel, (x, y, 0.142), (x, y, 0.234), 0.017, 7)
            for k in range(13):
                pane(f, "Rib", dark, x, 0.269, 0.274 + 0.073 * k, 0.012, 0.021)
    for k in range(row_count):
        z = base + k * pitch
        box(f, "Wall", ivory, 0, 0.168, z, w, 0.37, 0.027)
        box(f, "Iron", 0xCCC8B4, 0, -0.016, z - 0.013, w, 0.034, 0.057)
        if near:
            box(f, "Rib", steel, 0, 0.009, z + 0.067, w, 0.012, 0.013)
            for r in (-1, 1):
                box(f, "Rib", steel, r * (w / 2 - 0.013), 0.148, z + 0.069, 0.013, 0.291, 0.013)
        n = int(w / 0.135)
        for j in range(n):
            i = (j // 3 + 4 * k + index * 7) % 10
            x = (j - (n - 1) * 0.5) * (w - 0.039) / n
            if j and rng.random() < 0.043:
                continue
            y = rng.uniform(0.038, 0.089)
            h0 = min(pitch - 0.034, (0.176, 0.255, 0.145, 0.211)[i % 4])
            if near and i in (1, 5, 7):
                instance(
                    f"Wash {i}",
                    f.at(x, y + 0.051, rng.uniform(-0.078, 0.078), z + 0.014),
                    lambda: tub(i),
                    min(1, (pitch - 0.03) / 0.218),
                )
            else:
                box(
                    f,
                    "Object",
                    palette[i],
                    x,
                    y + 0.079,
                    z + 0.014 + 0.5 * h0,
                    (w - 0.064) / n - 0.006,
                    0.148,
                    h0,
                )
                sign(
                    f,
                    "pack" + str(i),
                    x,
                    y + 0.001,
                    z + 0.014 + h0 * 0.5,
                    (w - 0.064) / n - 0.011,
                    h0 - 0.008,
                    "Print",
                )
            if j % 3 == 1:
                sign(
                    f,
                    "yen" + str((i + 1) % 8),
                    x,
                    -0.036,
                    z - 0.015,
                    0.147,
                    0.066,
                    "Tag" if not near else "Print",
                )
    if near:
        k = index % 4
        x = w * (0.219 if index % 2 else -0.207)
        box(f, "Iron", steel, x, 0.064, h + 0.019, 0.017, 0.017, 0.436)
        box(f, "Wall", ivory, x, 0.035, h + 0.191, 0.418, 0.023, 0.259, 0.006)
        sign(f, "event" + str(k), x, 0.021, h + 0.191, 0.415, 0.256)


section("W04 • Separate gates to the aisles, mobile pavement racks and checkout")
for j, x in enumerate([8.846, 10.017, 12.213, 13.386, 14.559, 16.046]):
    y = [0.342, 0.417, 0.329, 0.281, 0.355, 0.436][j]
    shelf(
        O.at(x, y, [0, 0.022, 0.028, 0, -0.031, -0.137][j]),
        1.117,
        [1.429, 1.567, 1.46, 1.891, 1.766, 1.624][j],
        j,
        True,
    )
    box(O, "Cotton", 0x17765D, x, 0.687, 0.056, 1.16, 1.087, 0.016, 0.004)
for j, x in enumerate([7.898, 9.721, 12.412, 14.806, 16.287]):
    for side in (-1, 1):
        shelf(O.at(x + side * 0.353, 4.134, side * pi / 2), 2.49, 1.767, j + side * 2)
for j in range(7):
    shelf(O.at(6.513 + j * 1.713, 7.537), 1.584, 2.199, j + 2)
# Front and rear entries remain visible between the gondolas.
box(O, "Wall", ivory, 6.043, 4.22, 0.521, 0.821, 3.747, 0.931, 0.017)
box(O, "Lacquer", deep, 6.043, 4.22, 0.997, 0.864, 3.789, 0.054, 0.013)
for y in (3.156, 5.07):
    box(O, "Lacquer", dark, 6.146, y, 1.181, 0.221, 0.454, 0.348, 0.026)
    box(O, "Iron", alu, 6.086, y, 1.342, 0.276, 0.054, 0.147)
plaque(O.at(6.181, 4.328, pi / 2), "pay", 0, 0.001, 2.276, 1.599, 0.294, "Lit")
for j, x in enumerate((9.285, 12.073, 15.837)):
    for dx in (-0.632, 0.632):
        rod(O, "Rib", 0xE0D3B7, (x + dx, 0.483, 2.555), (x + dx, 0.483, 2.738), 0.006, 5)
    plaque(
        O,
        "event" + str(j + 1) if j < 2 else "tax",
        x,
        0.446,
        2.343,
        1.797,
        0.431,
        "Lit",
        ivory,
        0.045,
        0.006,
    )


# Additional clipped offer cards hang from price rails at eye level.
for j, x in enumerate((8.624, 10.226, 12.391, 13.184, 13.523, 14.497, 15.978)):
    g = O.at(x, 0.172, (-0.095, 0.077, 0.12)[j % 3])
    z = (0.895, 1.236, 0.565, 1.02, 1.566, 0.314, 0.935)[j]
    box(g, "Rib", steel, 0, 0.114, z + 0.103, 0.018, 0.242, 0.016)
    box(g, "Rib", dark, 0, 0.002, z + 0.097, 0.067, 0.017, 0.031)
    angle = (j % 3 - 1) * 0.139
    box(g, "Object", ivory, 0, 0.006, z, 0.314, 0.015, 0.202, 0.002, angle)
    sign(
        g, "yen" + str(j + 1) if j % 3 else "event" + str(j % 4), 0, -0.006, z, 0.311, 0.201, "Print", angle
    )
section("W05 • Side service lane, point banners and roll cages")
g, L = frame(1)
# Paving, ceiling and rear wall of the covered loading strip.
for z, h, c in ((-0.22, 0.05, 0x696867), (3.49, 3.595, 0x95908A)):
    add(
        "Wall",
        c,
        [g(x, y, t) for t in (z, h) for x, y in ((0.406, 0.063), (L, 0.063), (L, 2.689), (1.102, 2.689))],
        faces6,
    )
    wall(O, 18.17, W - 0.256, c, z + 0.002, h - 0.002, 0.016, 2.089)
for j in range(8):
    light(g, 1.51 + 2.498 * j, 0.775, 3.481, 31 if j % 2 else 0, day)
wall(g, 1.1, 10.14, dark, 0.044, 3.518, 2.515, 0.164)
seal(g, 3.511, 10.14, 0.141, 3.427, 2.514, 0x222327, 1.42, 0.734)
wall(g, 1.18, 4.062, 0xAE7F52, 0.047, 3.514, 2.31, 0.215, "Oak")
wall(g, 2.097, 3.612, 0x322E29, 0.056, 2.789, 2.218, 0.136)
staff(g, 2.154, 3.562, 2.167, 0xA49B85, 2.688)
for i in range(4):
    plaque(g, "wics", 5.597 + i * 0.931, 2.429, 1.782, 0.862, 1.343, "Print", steel, 0.094)
for x in (18.431, 19.163):
    box(O, "Wall", ivory, x, 0.467, 0.129, 0.54, 0.443, 0.157, 0.044)
    rod(O, "Iron", alu, (x, 0.45, 0.17), (x, 0.45, 2.528), 0.021, 9)
    a = O.at(x, 0.45, -0.205 if x < 19 else 0.167)
    rod(a, "Iron", ivory, (-0.033, 0, 2.51), (0.56, 0, 2.51), 0.018)
    box(a, "Cotton", ivory, 0.28, 0, 1.636, 0.506, 0.013, 1.668)
    sign(a, "treatment" if x < 19 else "duty", 0.28, -0.011, 1.636, 0.506, 1.666)
    for j in range(4):
        box(a, "Rib", ivory, 0.038, 0.002, 0.903 + j * 0.526, 0.111, 0.049, 0.049)
for j in range(6):
    box(O, "Object", 0x327350, 19.361, 1.298, 0.081 + j * 0.078, 0.707, 0.614, 0.073, 0.01)
    box(O, "Object", 0x97B4A1, 19.361, 1.298, 0.097 + j * 0.078, 0.717, 0.624, 0.026)


def trolley():
    box(O, "Iron", 0x95928B, 0, 0, 0.19, 0.791, 0.611, 0.111, 0.013)
    for s in (-1, 1):
        for t in (-1, 1):
            x, y = 0.363 * s, 0.278 * t
            rod(O, "Iron", dark, (x - 0.024, y, 0.066), (x + 0.024, y, 0.066), 0.057, 10)
            rod(O, "Iron", steel, (x, y, 0.113), (x, y, 0.201), 0.015)
            rod(O, "Iron", ivory, (x, y, 0.214), (x, y, 1.803), 0.017)
        rod(O, "Iron", ivory, (s * 0.363, -0.278, 1.797), (s * 0.363, 0.278, 1.797), 0.017)
        for m in range(4):
            rod(
                O,
                "Iron",
                alu,
                (s * 0.363, -0.183 + m * 0.127, 0.221),
                (s * 0.363, -0.183 + m * 0.127, 1.797),
                0.008,
                5,
            )
        for k in range(3):
            h = 0.414 + k * 0.53
            rod(O, "Iron", alu, (s * 0.363, -0.274, h), (s * 0.363, 0.276, h), 0.009, 5)
            if s > 0:
                rod(O, "Iron", ivory, (-0.363, 0.276, h), (0.363, 0.276, h), 0.011, 6)
    rod(O, "Iron", ivory, (-0.363, 0.278, 1.796), (0.363, 0.278, 1.796), 0.017)
    for m in range(6):
        rod(
            O, "Iron", alu, (-0.278 + m * 0.109, 0.278, 0.214), (-0.278 + m * 0.109, 0.278, 1.797), 0.008, 5
        )


for k in range(2):
    f = g.at(1.015 + 1.11 * k, 0.939, 0.056 * k, 0.05)
    instance("Roll cage", f, trolley)
    if k:
        for j in range(3):
            box(f, "Wall", 0xB6926B, 0, 0.025, 0.356 + j * 0.217, 0.645, 0.435, 0.213, 0.004)
for j in range(7):
    x = 0.844 + j * 1.373
    turn(
        g,
        "Iron",
        alu,
        x,
        0.361,
        0.049,
        [(0.121, 0), (0.121, 0.024), (0.029, 0.045), (0.027, 0.713), (0.044, 0.727), (0.044, 0.761)],
        12,
    )
    if j:
        path(
            g,
            "Iron",
            alu,
            [(x - 1.373 + 1.373 * i / 10, 0.361, 0.753 - 0.25 * sin(pi * i / 10)) for i in range(11)],
            0.008,
            5,
        )
section("W06 • Office entry and vehicle lift")
hall = g.at(L - 13.531, 0)
room(hall, 10.14, 13.414, 6.29, 3.463, 0.051, 0.59, 0x696A64, 0xB6AD91, start=2.43)
for a, b in ((10.14, 10.65), (12.923, 13.531)):
    wall(hall, a, b, stone, 0.047, 3.502, 2.299, 1.36)
    seal(hall, a, b, 0.046, 3.503, 2.299, 0x222028, 0.614, 0.484)
entry(hall, 10.65, 12.923, 3.073, 2.801, alu, False)
wall(hall, 10.634, 12.928, dark, 2.8, 3.512, 2.337, 0.991)
lift(hall, 11.808, 6.097, 0xA68B5E, 1.473)
plaque(hall, "wics", 10.395, 2.24, 1.569, 0.376, 0.542, "Print", steel, 0.059)
box(hall, "Lacquer", ivory, 11.769, 4.477, 0.061, 1.102, 3.308, 0.014)
for y in (2.767, 4.436, 5.307):
    light(hall, 11.774, y, 2.794 if y < 3 else 3.462, 54)
# Glazed lobby on the right, charcoal jambs and a shallow curved soffit.
for sign_side in (-1, 1):
    x = 11.786 + 0.979 * sign_side
    box(hall, "Iron", dark, x, 2.63, 2.77, 0.243, 0.834, 0.138)
    light(hall, x, 2.433, 2.695, 19, day, 0.051)
    box(hall, "Lacquer", 0xF2ECE3, x, 2.418, 1.698, 0.133, 0.011, 0.155)
    box(hall, "Wall", 0xAE3237, x, 2.407, 1.703, 0.11, 0.014, 0.109)
    box(hall, "Iron", steel, x, 2.358, 2.344, 0.066, 0.058, 0.039)
for k in range(12):
    a = 2.04 * k / 12 - 1.02
    b = a + 2.04 / 12
    bar(
        hall,
        "Iron",
        dark,
        (11.786 + a, 2.214, 2.77 - 0.147 * a * a),
        (11.786 + b, 2.214, 2.77 - 0.147 * b * b),
        0.043,
    )
# Vehicle bay: bright ceiling strips, flush metal lift and inset amber ring.
end = L - 3.395
x0 = (10.147 + end) * 0.5
room(g, 10.141, end, 6.116, 3.481, 0.051, 0.416, 0x818180, 0xDEDAC9, start=2.321)
wall(g, 10.143, 10.649, stone, 0.051, 3.523, 2.306, 3.52)
wall(g, end - 0.316, end, stone, 0.051, 3.523, 2.305, 3.42)
shutter(g, 10.651, end - 0.319, 5.904, 2.903, 0xA5A199)
wall(g, 10.651, end - 0.319, 0x676963, 2.91, 3.49, 5.893, 0.153)
plaque(g, "garage", x0, 2.367, 3.182, 1.219, 0.302, "Lit", alu, 0.17)
for j in (-1, 1):
    x = x0 + 1.745 * j
    box(g, "Iron", alu, x, 3.796, 3.449, 0.184, 2.711, 0.056)
    box(g, "Glow", ivory, x, 3.796, 3.411, 0.162, 2.65, 0.032)
    box(g, "Wall", 0xF2AD33, x0 + 2.329 * j, 3.372, 0.063, 0.101, 4.167, 0.011)
    box(g, "Iron", dark, x0 + 2.514 * j, 4.896, 0.096, 0.148, 1.628, 0.088)
    for k in range(3):
        box(g, "Wall", 0xF0A31B, x0 + 2.514 * j, 4.42 + 0.397 * k, 0.143, 0.153, 0.173, 0.012)
turn(g, "Iron", 0x858587, x0, 3.364, 0.055, [(2.148, 0), (2.148, 0.011), (0.001, 0.011)], 48)
for k in range(48):
    a = k * pi / 24
    b = (k + 1) * pi / 24
    add(
        "Wall",
        0xEAA538,
        [
            (g(x0 + r * cos(h), 3.364 + r * sin(h), 0.073))
            for h, r in ((a, 1.989), (a, 2.08), (b, 2.08), (b, 1.989))
        ],
        [(0, 1, 2, 3)],
    )
