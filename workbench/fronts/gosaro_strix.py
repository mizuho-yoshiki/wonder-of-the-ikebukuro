"""Corner hotel visible behind the stone gallery. Doors and signs follow
the dated exterior photographs, not a claim of current availability."""

from math import pi, sin, cos
from architecture import H, W, wall, window, frame, light, seal, room, vent, staff, plaque, blade, steel
from model import O, add, grid, sign, artuv, section, letters, box, rod, bar, turn, pane, set_finish, source

views = {
    "front": ((17.47, -21.75, 2.98), (0.37, 5.398, 17.031), 68),
    "detail": ((1.36, -8.076, 1.825), (-0.586, 1.308, 2.276), 64),
    "window": ((-5.397, -3.981, 1.681), (-4.417, 2.93, 2.13), 55),
}
brick = 0x77625C
porphyry = 0x91746C
iron = 0x453D39
rose = 0xAD8980
grout = 0x604C46
bronze = 0x786252
glint = 0xC4C6BF
ink = 0x363137
plinth = 0x56423A
honey = 0xFFDB98
set_finish("Lacquer", metallic=0.23, roughness=0.248)
set_finish("Iron", metallic=0.76, roughness=0.25)
arcade, a = frame(3)
lane, b = frame(4)
service, c = frame(2)
inner, d = frame(1)

section("01 • Arched portal with curved stainless header")
x0 = W / 2


def arch(f, x, z, r, y, top, bars=True):
    def arc(t, delta=0):
        a = t * pi
        return (x - (r + delta) * cos(a), y, z + (r + delta) * sin(a))

    for i in range(22):
        p, q = arc(i / 22), arc((i + 1) / 22)
        bar(f, "Iron", iron, p, q, 0.074, 0.116)
        add("Wall", porphyry, [f(*p), f(*q), f(q[0], y, top), f(p[0], y, top)], [(0, 1, 2, 3)])
        if i % 2 == 0:
            bar(f, "Iron", grout, p, arc(i / 22, 0.147), 0.014, 0.015)
    if bars:
        for i in range(-3, 4):
            dx = r * i / 4
            h = (r * r - dx * dx) ** 0.5
            box(f, "Iron", steel, x + dx, y + 0.117, z + 0.5 * h, 0.046, 0.068, h)


room(O, 0.063, W - 0.16, 7.69, 3.58, 0.047, 0.618, 0xDAAB7A, 0xC3A78D, 0x836650, 0xE8DECA, rake=-0.051)
for p, q in [(0, 0.51), (W - 0.51, W)]:
    wall(O, p, q, porphyry, -0.21, 6.303, 0.003, 0.336, "Lacquer")
    seal(O, p, q, 0.021, 6.288, -0.001, grout, 0.64, 0.606)
arch(O, x0, 4.671, x0 - 0.51, 0.003, 6.303)
wall(O, 0.498, W - 0.498, 0x34373F, 3.51, 6.296, 0.238, 0.156)
for x in [x0 - 0.863, x0 - 0.44, x0, x0 + 0.44, x0 + 0.863]:
    box(O, "Iron", glint, x, 0.126, 4.111, 0.051, 0.087, 1.162)
box(O, "Iron", steel, x0, 0.093, 4.659, 2.75, 0.14, 0.079)
turn(O, "Iron", iron, x0, 1.18, 0.048, [(1.097, 0), (1.106, 0.023)], 40)
# The cylinder is tangent to the inset. The glass and steel are individual strips.
for j in range(24):
    w = pi / 24
    a0 = -pi * 0.5 + j * w
    x = x0 + 1.086 * sin(a0)
    y = 1.167 - 1.086 * cos(a0)
    mid = a0 + w * 0.5
    f = O.at(x, y, mid)
    L = 2 * 1.086 * sin(w / 2)
    pane(f, "Glass", 0x9CA9A1, L * 0.5, 0, 1.215, L + 0.001, 2.297)
    for h, r, c0 in [
        (2.394, 0.078, ink),
        (2.661, 0.44, glint),
        (2.902, 0.055, iron),
        (3.204, 0.537, steel),
        (3.48, 0.086, glint),
    ]:
        box(f, "Iron", c0, L * 0.5, 0, h, L + 0.012, 0.058, r)
    if j in (0, 6, 12, 18, 23):
        box(f, "Iron", glint, 0, 0, 1.192, 0.022, 0.052, 2.349)
    if 4 <= j < 20:
        u0 = (j - 4) / 16
        grid(
            "Print",
            0xFFFFFF,
            1,
            1,
            lambda u, v: f(u * L, -0.035, 2.464 + 0.389 * v),
            uvfn=lambda u, v: artuv("hotelDoor", u0 + u / 16, v),
        )
for l, r in [(0.48, x0 - 1.086), (x0 + 1.086, W - 0.48)]:
    window(O, l, r, 1, 1.17, 0.082, 3.49, 0x724C38)
    wall(O, l, r, porphyry, 3.33, 3.625, 0.003, 1.235)
for y in [1.32, 4.649, 6.52]:
    turn(O, "Glow", honey, x0, y, 2.79, [(0.082, 0), (0.308, 0.284), (0.307, 0.362), (0.132, 0.474)], 8)
    turn(O, "Iron", bronze, x0, y, 2.79, [(0.278, 0.263), (0.317, 0.286), (0.309, 0.322)], 8)
    rod(O, "Iron", bronze, (x0, y, 3.21), (x0, y, 3.608), 0.015)
    source(O, x0, y, 2.844, (x0, y, 0.1), 39, 0.43, (1, 0.786, 0.481), "Hotel")
box(O, "Twill", 0x393030, x0, 2.926, 0.062, 1.752, 1.288, 0.023, 0.009)
for i in range(7):
    for j in range(4):
        box(O, "Lacquer", ink, 0.562 + j * 0.618, 3.236 + i * 0.618, 0.054, 0.116, 0.116, 0.009, 0)
box(O, "Oak", 0xA16C49, 0.592, 5.266, 0.514, 0.83, 3.695, 0.931, 0.016)
box(O, "Oak", 0xC4915F, 0.611, 5.268, 1.012, 1.063, 3.864, 0.095, 0.019)
for y in [4.091, 6.075]:
    box(O, "Lacquer", ink, 0.755, y, 1.229, 0.216, 0.421, 0.308, 0.008)
    box(O, "Iron", steel, 0.749, y, 1.077, 0.243, 0.367, 0.036)
section("02 • Chamfer with café window on the corner")
for x1, x2 in [(0, 0.372), (a - 0.37, a)]:
    wall(arcade, x1, x2, porphyry, -0.218, 6.296, 0.008, 0.289, "Lacquer")
wall(arcade, 0.362, a - 0.367, porphyry, -0.213, 0.663, 0.008, 0.198, "Lacquer")
wall(arcade, 0.366, a - 0.363, porphyry, 2.46, 6.302, 0.008, 0.219, "Lacquer")
wall(arcade, 0.378, a - 0.372, 0x75604E, 0.648, 2.46, 1.991, 0.192)
for x in [0.327, a - 0.351]:
    wall(arcade, x - 0.065, x + 0.062, brick, 0.633, 2.489, 0.017, 2.084)
box(arcade, "Oak", 0x5C4B3A, a * 0.5, 1.088, 0.746, a - 0.678, 2.05, 0.225)
box(arcade, "Wall", 0xDFD0C4, a * 0.5, 1.113, 2.495, a - 0.702, 2.085, 0.266)
window(arcade, 0.366, a - 0.367, 2, 0.123, 0.674, 2.487, 0x564638, glass=0x89969C)
pane(arcade, "Wall", 0x695E58, 0.991, 0.135, 1.548, 1.214, 1.762)
# Café display models under glass. Keep the food on a stepped tray.
for row in range(2):
    y = 0.455 + 0.519 * row
    shelf = 0.8585 + row * 0.257
    if row:
        box(arcade, "Oak", 0x704E3E, 2.72, 1.36, shelf - 0.127, 2.109, 1.126, 0.254, 0.01)
    for k in range(4):
        x = 1.965 + k * 0.479 + 0.025 * sin(k * 7 + row)
        turn(
            arcade,
            "Lacquer",
            0xF4EBD7,
            x,
            y,
            shelf,
            [(0.091, 0), (0.102, 0.004), (0.139, 0.017), (0.139, 0.021), (0.089, 0.008)],
            18,
        )
        if (row + k) % 3 == 0:
            turn(
                arcade,
                "Lacquer",
                0xF5EAD8,
                x,
                y,
                shelf + 0.008,
                [(0.036, 0), (0.053, 0.032), (0.062, 0.092), (0.057, 0.091), (0.048, 0.016)],
                16,
            )
            turn(arcade, "Lacquer", 0x452916, x, y, shelf + 0.008, [(0.058, 0.08), (0.0001, 0.081)], 16)
            for m in range(9):

                def cap(j):
                    t = pi * j / 9
                    return (x + 0.049 + 0.037 * sin(t), y - 0.008, shelf + 0.058 + 0.033 * cos(t))

                rod(arcade, "Lacquer", 0xF5EAD8, cap(m), cap(m + 1), 0.0062, 5)
        elif (row + k) % 3 == 1:
            for t in [-1, 1]:
                h = shelf + 0.008
                for colour, depth in [
                    (0xEDC483, 0.019),
                    (0xBF6244, 0.011),
                    (0x86A13B, 0.009),
                    (0xF4D58E, 0.023),
                ]:
                    box(
                        arcade,
                        "Wall",
                        colour,
                        x + t * 0.039,
                        y,
                        h + depth * 0.5,
                        0.071,
                        0.129,
                        depth,
                        0.002,
                    )
                    h += depth
        else:
            turn(
                arcade,
                "Wall",
                0xAD7746,
                x,
                y,
                shelf + 0.008,
                [(0.084, 0), (0.098, 0.013), (0.096, 0.052), (0.042, 0.087), (0.001, 0.089)],
                15,
            )
            for t in [-1, 0, 1]:
                turn(
                    arcade,
                    "Lacquer",
                    0x9F3827,
                    x + 0.026 * t,
                    y - 0.004,
                    shelf + 0.095,
                    [(0.013, -0.007), (0.016, 0.011), (0.001, 0.021)],
                    9,
                )
        box(arcade, "Wall", 0xEFE0CE, x, y - 0.166, shelf + 0.024, 0.113, 0.009, 0.049)
        box(arcade, "Wall", 0x573F31, x, y - 0.172, shelf + 0.024, 0.079, 0.004, 0.006)
        light(arcade, x, y, 2.334, 8, honey, 0.041)
for y in [1.45, 1.792, 2.107]:
    box(arcade, "Glass", 0xCED0C9, 2.703, 1.072, y, 2.162, 1.89, 0.018)
    box(arcade, "Iron", bronze, 2.703, 0.142, y, 2.162, 0.017, 0.031)
    for i in range(6):
        box(arcade, "Oak", 0x8B5C3E, 1.789 + i * 0.347, 1.621, y + 0.145, 0.309, 0.438, 0.277)
        box(arcade, "Wall", 0xCEB18B, 1.789 + i * 0.347, 1.395, y + 0.14, 0.205, 0.019, 0.048)
sign(arcade, "dining", 0.982, 0.098, 1.413, 1.044, 0.483)
letters(arcade, "Hotel Strix", a * 0.5, -0.019, 3.421, 2.207, 0.347, 0xF4DBBB, 0.069, "Iron")
letters(arcade, "tokyo", a * 0.5, -0.022, 3.011, 0.941, 0.256, 0xF4DBBB, 0.067, "Iron")
for x in [
    0.171,
    a - 0.168,
]:
    box(arcade, "Iron", iron, x, -0.09, 2.62, 0.236, 0.237, 0.516, 0.022)
    box(arcade, "Glow", honey, x, -0.224, 2.616, 0.163, 0.094, 0.274, 0.014)
    box(arcade, "Iron", ink, x, -0.144, 2.851, 0.282, 0.298, 0.061, 0.007)
for f, w in [(lane, b), (inner, d)]:
    wall(f, 0, w, brick, -0.194, 6.31, 0.011, 0.214, "Lacquer")
    seal(f, 0, w, 0.1, 6.26, 0.007, grout, 0.888, 0.58)
plaque(lane, "hotelRed", b * 0.501, -0.057, 2.209, 2.216, 0.545, "Print", steel, 0.094)
plaque(lane, "p", b * 0.501 - 1.344, -0.055, 2.209, 0.471, 0.545, "Print", steel, 0.094)

blade(arcade, "hotel", a - 0.448, -0.561, 19.051, 1.057, 21.577, 0x775654)
section("03 • Back of house on the alley")
wall(service, 0, c, brick, -0.201, 6.305, 0.117, 0.266)
seal(service, 0.226, c - 0.181, 0, 6.296, 0.113, grout, 0.819, 0.501)
staff(service, 3.08, 4.904, 0.096, 0x856B62, 2.615, None)
for i in [1.591, 6.36, 8.11, 9.873]:
    vent(service, i, 0.067, 2.65, 1.309, 0.684)
for x in [0.275, 5.173, c - 0.449]:
    rod(service, "Iron", 0x8F8079, (x, 0.074, 0.023), (x, 0.074, 12.59), 0.045)
    for z in [1.0, 3.623, 6.06, 8.4, 11.0]:
        box(service, "Iron", steel, x, 0.089, z, 0.145, 0.115, 0.064)
section("04 • Bay windows, lintels and terracotta courses")
for f, width, n in [(O, W, 1), (lane, b, 1), (arcade, a, 1), (service, c, 4), (inner, d, 3)]:
    for i in range(9):
        lo = 6.30 + (H - 6.30) * i / 9
        top = 6.30 + (H - 6.30) * (i + 1) / 9
        wall(f, 0.001, width, brick, lo, top, 0.001, 0.146)
        for j in range(6):
            box(f, "Wall", 0x59433A, width / 2, -0.006, lo + 0.194 + 0.488 * j, width, 0.019, 0.014)
        for j in range(n):
            u = width * (j + 0.5) / n
            z = lo + 1.316
            depth = 0.327 if f is O else 0.086
            w = 1.611 if f is O else 1.237
            box(f, "Wall", 0x493931, u, -depth * 0.48, z, w + 0.191, depth + 0.028, 1.719)
            box(f, "Wall", 0x6D544A, u, -depth * 0.5, z + 0.865, w + 0.345, depth + 0.175, 0.165)
            wall(
                f,
                u - w / 2,
                u + w / 2,
                [0x525157, 0x4D4441, 0x5C666B, 0x806657][(3 * i + j) % 4],
                z - 0.719,
                z + 0.719,
                -depth - 0.031,
                0.064,
                "Upper_Wall",
            )
            for shift in [-0.49, 0, 0.49]:
                box(f, "Iron", bronze, u + w * shift, -depth - 0.058, z, 0.064, 0.062, 1.49)
            box(f, "Wall", ink, u, -depth * 0.5, z - 0.909, w + 0.097, depth + 0.171, 0.156)
            if f is O:
                box(f, "Wall", grout, u, -0.163, z - 1.141, 0.796, 0.352, 0.322, 0.01)
    box(f, "Wall", grout, width * 0.5, -0.081, H - 0.136, width + 0.019, 0.418, 0.249)
    box(f, "Wall", rose, width * 0.5, -0.119, 6.359, width + 0.018, 0.397, 0.211)
section("05 • Crown and inset services")
for i in range(5, 9):
    f, width = frame(i)
    wall(f, 0, width, brick, H, H + 14.068, 0.006, 0.722)
    for z in [H + 0.239, H + 4.28, H + 7.607, H + 13.862]:
        box(f, "Wall", grout, width * 0.5, -0.014, z, width, 0.132, 0.158)
    vent(f, width * 0.5, 0.002, H + 11.621, width * 0.48, 0.895)
f = O
for q in [0, W]:
    box(f, "Wall", porphyry, q, 0.225, H + 0.811, 0.456, 0.754, 1.669)
    box(f, "Wall", grout, q, 0.227, H + 1.635, 0.585, 0.848, 0.233)
for signum in [-1, 1]:
    bar(
        f, "Wall", rose, (W / 2, 0.211, H + 4.738), (W / 2 + signum * 1.129, 0.211, H + 1.269), 0.224, 0.376
    )
    p = (W * 0.5, 0.33, H + 4.61)
    add("Wall", grout, [f(*p), f(W / 2 + signum * 1.071, 0.33, H), f(W / 2, 0.33, H)], [(0, 1, 2)])
