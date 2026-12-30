"""Sumitomo Fudosan. The segmented southwest curve follows all the survey breaks."""

from architecture import (
    H,
    W,
    alu,
    blade,
    day,
    entry,
    frame,
    graphite,
    lift,
    light,
    plaque,
    room,
    seal,
    wall,
    window,
)
from model import O, box, letters, pane, section, sign, turn, set_finish
from ribbon import Ribbon
from bank_fittings import atm_row, consultation, slip_rack, screen, vestibule, office_lobby

views = {
    "cash": ((2.649, -1.567, 1.62), (2.648, 2.344, 1.337), 48),
    "lobby": ((15.88, -3.287, 1.62), (14.88, 0.322, 1.689), 55),
    "front": ((-21, -27, 5.9), (3.8, 5.4, 16.97), 66),
    "detail": ((-9, -8, 1.81), (-1.4, 2.47, 2.72), 57),
}
base = 6.04
silver = 0xB4B6B4
stone = 0x79716A
green = 0x006042
ivory = 0xCDCAC0
set_finish("Lacquer", roughness=0.32, metallic=0.34)
section("S01 • Folded aluminium / nine continuous window bands")
sweep = Ribbon([1, 3, 4, 5, 6, 2, 7, 8, 9, 10, 0])
sweep.band(base - 0.15, base, 0x565551, 0.044, 2.88)
sweep.band(base, base + 0.21, 0xA7A6A4, 0, 0.39, "Iron")
step = (H - base - 0.21) / 9
for i in range(9):
    z = base + 0.21 + i * step
    crown = z + step
    sweep.band(z, z + 0.97, silver, 0, 0.174, "Lacquer")
    sweep.band(z + 0.97, z + 1, 0x494746, 0.021, 0.137)
    sweep.band(z + 1, z + 1.915, 0x525F6A, 0.083, 0.12, "Wall" if i in (0, 3, 4, 8) else "Upper_Wall")
    sweep.band(z + 1.915, z + 1.976, 0x6C716E, 0.018, 0.16, "Iron")
    sweep.band(z + 1.976, crown, silver, 0, 0.174, "Lacquer")
    sweep.band(crown - 0.033, crown, 0x6D7074, -0.007, 0.011)
    for f, w in sweep.path:
        n = max(1, round(w / 1.59))
        for j in range(n):
            x = w * j / n
            box(f, "Iron", 0x777C7E, x, 0.02, z + 0.487, 0.014, 0.051, 0.959)
            box(f, "Iron", 0x9C9F9E, x, 0.068, z + 1.46, 0.042, 0.089, 0.941)
            box(
                f,
                "Iron",
                0x777C7E,
                x,
                0.02,
                (z + 1.98 + crown - 0.037) * 0.5,
                0.014,
                0.051,
                crown - z - 2.017,
            )
            if (i * 11 + j * 7) % 17 in (3, 4, 9, 14):
                pane(f, "Wall", 0x7F8A8D, x + 0.5 * w / n, 0.076, z + 1.454, w / n - 0.051, 0.847)
letters(O, "住友不動産", 5.46, -0.066, H - 1.03, 4.03, 0.58, 0x4C535C, 0.15, "Iron")
box(O, "Iron", 0xB48F59, 2.773, -0.046, H - 1.036, 0.84, 0.162, 0.817, 0.023)
box(O, "Iron", 0x796239, 2.773, -0.134, H - 1.036, 0.44, 0.023, 0.41)

section("S02 • Polished corner columns and glazed rotunda")
# Angled mullions are offset along the measured corner, rather than
# approximating the corner with a single swinging plane.
sweep.band(-0.24, 0.05, 0x8D8980, 0.027, 2.9)
corner = Ribbon([3, 4, 5, 6, 2, 7, 8, 9, 10])
corner.band(2.91, 3.05, 0x928F85, 0.85, 0.163, "Iron")
corner.band(0.055, 0.145, stone, 0.824, 0.18)
corner.band(2.729, 5.89, 0x5D655F, 2.64, 0.112)
for indices in [[3, 4], [7, 8, 9, 10]]:
    liner = Ribbon(indices)
    # Mitre the free ends of the curved wainscot into the jambs rather
    # than clipping the clear path through the second pair of doors.
    if indices[0] == 3:
        liner.seams[-1] = (liner.seams[-1][0], -0.091)
    else:
        liner.seams[0] = (0.128, liner.seams[0][1])
    liner.band(0.05, 2.745, 0x8B8D81, 2.4, 0.219)
vestibule(frame(6)[0])
for k, ((f, w), (u, v)) in enumerate(zip(corner.path, corner.seams)):
    left, right = u * 0.916, w + v * 0.916
    x = (left + right) * 0.5
    box(f, "Iron", 0x8F948C, left, 0.916, 3.014, 0.048, 0.13, 5.734, 0.003)
    pane(f, "Glass", 0x89A5A4, x, 0.916, 4.47, right - left, 2.841)
    if 2 <= k <= 4:
        pane(f, "Glass", 0xB9CFCC, x, 0.916, 1.53, right - left, 2.79)
        box(f, "Iron", 0x858984, x, 0.889, 2.48, right - left, 0.111, 0.116)
        if k == 3:
            sign(f, "handle", x + 0.164, 0.893, 1.34, 0.176, 0.087)
        for h in (1.16, 1.19, 1.268):
            pane(f, "Wall", 0xE6E6DF, x, 0.906, h, right - left - 0.029, 0.017)
    else:
        pane(f, "Glass", 0x96B5AF, x, 0.916, 1.53, right - left, 2.79)
        if k not in (1, 6):
            pane(f, "Wall", 0xA5ABA2, x, 0.931, 0.879, right - left - 0.03, 1.458)
    if k in (1, 6, 8):
        L = 1.116 if k == 8 else 0.763
        turn(
            f,
            "Iron",
            stone,
            x,
            0.481,
            0.041,
            [(L * 0.51, 0), (L * 0.51, 0.148), (L * 0.482, 0.153), (L * 0.482, 5.82), (L * 0.50, 5.86)],
            28,
        )
        for z in (0.24, 2.02, 3.97):
            turn(f, "Iron", 0x514E4D, x, 0.481, z, [(L * 0.485, 0), (L * 0.485, 0.018)], 28, False)
    if k in (0, 3, 5, 7):
        light(f, x, 1.77, 5.87, 82, day, 0.158)
        if k != 3:
            box(f, "Glow", 0xF9EED5, x, 2.207, 3.409, 0.09, 0.2, 2.55)
    if k in (0, 8):
        plaque(f, "smbc", x, -0.101, 2.08, 0.824, 1.48, "Lit", 0x8B8E83, 0.32 if k == 8 else 1.027)
plaque(frame(2)[0], "head", 0.56, 0.778, 2.798, 1.19, 0.223, "Lit", alu, 0.127)
# High ceiling, same stone wainscot as the upper part of the rotunda.
section("S03 • Branch and office vestibules")
for f, w in (frame(0), frame(1)):
    wall(f, 0, w, 0x908E86, 3.13, 4.957, 0.014, 0.98)
    seal(f, 0, w, 3.15, 4.944, 0.013, 0x595958, 1.4, 0.94)
    wall(f, 0, w, 0x393937, 4.96, 5.891, 0.21, 0.23, "Upper_Wall")
    for i in range(round(w / 1.38)):
        x = i * w / round(w / 1.38)
        box(f, "Iron", alu, x, 0.105, 5.43, 0.045, 0.211, 0.91)
    blade(f, "blade", w * 0.59, -0.798, 6.34, 1.236, 4.92, 0x777770)
    for x in (0, w - 0.183):
        wall(f, x, x + 0.183, stone, 0.049, 3.17, 0.089, 0.947)
    a, b = (0.179, 3.76) if f.a == 0 else (w - 3.77, w - 0.178)
    room(f, a, b, 4.62, 3.14, 0.053, 0.442, 0x938A81, ivory, start=0.10)
    window(f, a + 0.079, b - 0.079, 2, 0.277, 0.128, 3.095, 0x777977, 1.266)
    atm_row(f, a)
    plaque(f, "smbc" if f.a == 0 else "bankCard", a + 1.27, 0.202, 1.565, 0.826, 1.374, "Lit", alu, 0.082)
    plaque(f, "bank", a + 1.766, 0.149, 2.8, 2.55, 0.329, "Lit", alu, 0.127)
# The branch windows face Gekijo-dori. Across the return a recessed
# office door has its own lintel, mailboxes and directory.
g, w = frame(1)
room(g, 0.131, w - 3.77, 4.55, 3.137, start=0.07, skin=0xBAB7B0)
window(g, 0.194, w - 3.87, 9, 0.215, 0.152, 3.084, 0x888478, 1.761)
for j in range(8):
    x = 0.987 + j * 1.456
    light(g, x, 1.75, 3.134, 36, day)
    box(g, "Oak", 0x795447, x, 2.88, 0.503, 1.44, 0.55, 0.911, 0.007)
    box(g, "Wall", ivory, x, 2.87, 0.975, 1.448, 0.59, 0.048, 0.009)
    if j % 2 == 0:
        slip_rack(g.at(x - 0.365, 2.771, 0.011, 0.999))
        screen(g.at(x + 0.125, 2.865, 0.12, 0.999))
    if j in (1, 2, 5, 6):
        for h in range(17):
            box(g, "Iron", 0xB8BBB0, x, 0.455, 2.892 - h * 0.049, 1.447, 0.054, 0.009, pitch=-0.49)
        for u in (-0.523, 0.523):
            box(g, "Lacquer", ivory, x + u, 0.439, 2.562, 0.011, 0.008, 1.121)
        box(g, "Iron", alu, x, 0.453, 2.982, 1.452, 0.088, 0.331)
    if j % 2:
        plaque(g, "bankCard" + ("2" if j % 3 else ""), x, 0.18, 1.51, 0.672, 0.94, "Print", alu, 0.026)
    if j in (0, 4, 7):
        wall(g, x - 0.373, x + 0.373, stone, 0.047, 3.142, 0.023, 0.62)
wall(O, 3.76, 4.31, ivory, 0.05, 3.15, 0.012, 1.099)
room(O, 4.31, 12.08, 5.21, 3.14, 0.054, 0.674, 0x8B8B81, 0xB9B7AD, start=0.049)
window(O, 4.372, 12.01, 6, 0.258, 0.189, 3.102, 0x90928C, 0.92)
for j in range(5):
    x = 4.939 + 1.605 * j
    light(O, x, 1.22, 3.135, 51, day, 0.091)
    if j in (1, 2):
        plaque(O, "bankCard" + ("2" if j == 1 else ""), x, 0.193, 1.451, 0.976, 1.381, "Print", alu)
    elif j in (0, 4):
        wall(O, x - 0.313, x + 0.313, stone, 0.051, 3.18, 0.022, 0.493)
    else:
        plaque(O, "desk", x, 0.132, 2.378, 1.4, 0.305, "Lit", alu, 0.134)
# Aligned to the clear bays. Customer and staff have separate stools, with
# enough room behind the chairs and beside the end of the row to pass.
for j, x in enumerate((5.596, 7.425, 9.254)):
    consultation(O, x, -1 if j == 1 else 1)
    if j != 2:
        box(O, "Oak", 0x986C4D, x + 0.897, 2.918, 0.687, 0.055, 1.917, 1.266, 0.006)
        box(O, "Lacquer", 0x97A89F, x + 0.897, 2.918, 1.452, 0.026, 1.915, 0.264, 0.008)
for i in range(3):
    plaque(
        O, "bankCard2" if i else "bankCard", 5.71 + 1.885 * i, 5.094, 1.893, 0.659, 0.934, "Print", alu, 0.036
    )
wall(O, 12.08, 13.12, ivory, 0.05, 3.19, 0.01, 1.094)
room(O, 13.12, 16.64, 5.456, 3.14, 0.054, 0.536, 0x88857B, ivory, start=0.04)
wall(O, 16.64, W - 0.162, ivory, 0.05, 3.158, 0.017, 1.293)
wall(O, 13.135, 16.629, 0xADA89C, 2.544, 3.174, 0.811, 0.238)
for x in (13.562, 16.197):
    light(O, x, 0.424, 3.136, 43, day)
    light(O, x, 2.066, 3.136, 38, day)
    window(O, x - 0.415, x + 0.415, 1, 0.841, 0.132, 2.568, alu)
entry(O, 13.977, 15.783, 0.847, 2.533, alu)
letters(O, "住友不動産池袋西口ビル", 14.88, 0.789, 2.899, 2.71, 0.197, 0xECE7DA, 0.045, "Iron")
sign(O, "suffix", 14.88, 0.801, 2.708, 1.99, 0.094)
office_lobby(O, 17.114)
lift(O, 14.914, 5.253)
box(O, "Cotton", 0x434743, 14.868, 1.575, 0.064, 1.848, 1.146, 0.019)
for j in range(6):
    for k in range(3):
        box(O, "Iron", 0x979793, 13.303, 2.954 + 0.322 * k, 0.764 + 0.179 * j, 0.145, 0.313, 0.171, 0.003)
        box(O, "Wall", 0x262628, 13.38, 2.954 + 0.322 * k, 0.789 + 0.179 * j, 0.018, 0.256, 0.017)
