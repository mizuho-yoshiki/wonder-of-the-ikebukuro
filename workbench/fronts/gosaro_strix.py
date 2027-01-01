"""Corner hotel visible behind the stone gallery. Doors and signs follow
the dated exterior photographs, not a claim of current availability."""

from math import pi, sin, cos
from architecture import H, W, wall, window, frame, light, seal, room, vent, staff, plaque, blade, steel
from model import (
    O,
    shade,
    add,
    grid,
    sign,
    artuv,
    section,
    letters,
    box,
    rod,
    bar,
    turn,
    pane,
    set_finish,
    source,
)

from architecture import shutter
from model import path
from kaname_north import bottle, bowl, caddy, metal_stand, polygon_floor, typeface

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

western, ew = frame(5)
lobby = western.at(8.7)
views = {
    "entrance": (lobby(2.055, -1.894, 1.612), lobby(1.792, 1.291, 1.481), 58),
    "reception": (lobby(1.733, 1.341, 1.584), lobby(1.837, 5.685, 1.583), 66),
    "front": ((-21.8, -26.69, 4.09), (-1.9, 6.914, 17.031), 63),
    "detail": ((1.36, -8.076, 1.825), (-0.586, 1.308, 2.276), 58),
    "window": (arcade(3.12, -2.61, 1.57), arcade(2.21, 0.615, 1.325), 47),
    "west": (western(13.81, -7.57, 1.625), western(10.45, 0.18, 2.664), 58),
    "tables": ((1.822, 1.282, 1.637), (-1.141, 4.731, 1.42), 57),
    "garage": (western(4.31, -3.93, 1.63), western(4.07, 0.171, 1.54), 54),
}
typeface("strix")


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


room(lobby, 0.063, W - 0.16, 7.69, 3.58, 0.047, 0.618, 0xDAAB7A, 0xC3A78D, 0x836650, 0xE8DECA, rake=0.025)
for p, q in [(0, 0.51), (W - 0.51, W)]:
    wall(lobby, p, q, porphyry, -0.21, 6.303, 0.003, 0.336, "Lacquer")
    seal(lobby, p, q, 0.021, 6.288, -0.001, grout, 0.64, 0.606)
arch(lobby, x0, 4.671, x0 - 0.51, 0.003, 6.303)
wall(lobby, 0.498, W - 0.498, 0x34373F, 3.51, 6.296, 0.238, 0.156)
for x in [x0 - 0.863, x0 - 0.44, x0, x0 + 0.44, x0 + 0.863]:
    box(lobby, "Iron", glint, x, 0.126, 4.111, 0.051, 0.087, 1.162)
box(lobby, "Iron", steel, x0, 0.093, 4.659, 2.75, 0.14, 0.079)
turn(lobby, "Iron", iron, x0, 1.18, 0.048, [(1.097, 0), (1.106, 0.023)], 40)
# The cylinder is tangent to the inset. The glass and steel are individual strips.
for j in range(24):
    w = pi / 24
    a0 = -pi * 0.5 + j * w
    x = x0 + 1.086 * sin(a0)
    y = 1.167 - 1.086 * cos(a0)
    mid = a0 + w * 0.5
    f = lobby.at(x, y, mid)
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
    # One guide track and a pair of automatic-door decals on the curved
    # panels; a light frost strip just above each threshold.
    for height in [0.094, 2.314]:
        box(f, "Iron", glint, L / 2, 0, height, L + 0.002, 0.031, 0.036)
    if j in [9, 14]:
        sign(f, "handle", L * 0.5, -0.004, 1.145, L * 0.867, 0.053)
        sign(f, "caution", L * 0.5, -0.004, 1.294, L * 0.952, 0.127)
    if j in [4, 5, 6, 7, 16, 17, 18, 19]:
        pane(f, "Wall", 0xC9D2CB, L * 0.5, -0.004, 0.853, L * 0.768, 0.022)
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
    window(lobby, l, r, 1, 1.17, 0.082, 3.49, 0x724C38)
    wall(lobby, l, r, porphyry, 3.33, 3.625, 0.003, 1.235)
for y in [1.32, 4.649, 6.52]:
    turn(lobby, "Glow", honey, x0, y, 2.79, [(0.082, 0), (0.308, 0.284), (0.307, 0.362), (0.132, 0.474)], 8)
    turn(lobby, "Iron", bronze, x0, y, 2.79, [(0.278, 0.263), (0.317, 0.286), (0.309, 0.322)], 8)
    rod(lobby, "Iron", bronze, (x0, y, 3.21), (x0, y, 3.608), 0.015)
    source(lobby, x0, y, 2.844, (x0, y, 0.1), 39, 0.43, (1, 0.786, 0.481), "Hotel")
box(lobby, "Twill", 0x393030, x0, 2.926, 0.062, 1.752, 1.288, 0.023, 0.009)
for i in range(7):
    for j in range(4):
        box(lobby, "Lacquer", ink, 0.562 + j * 0.618, 3.884 + i * 0.614, 0.054, 0.116, 0.116, 0.009, 0)


# The lobby photograph looks *out* through the doors. From the street
# the reception desk is on the right. Keep a usable passage behind it.
def reception():
    f = lobby.at(2.036, 5.392, -pi / 2)
    # The desk faces -X; local +Y is the staff side.
    box(f, "Oak", 0x654933, 0, 0.314, 0.108, 3.367, 0.511, 0.119, 0.009)
    box(f, "Oak", 0x986447, 0, 0.283, 0.57, 3.412, 0.486, 0.827, 0.013)
    box(f, "Oak", 0xB07A4C, 0, 0.253, 1.007, 3.531, 0.661, 0.084, 0.016)
    for i in range(8):
        box(f, "Iron", bronze, -1.688 + i * 0.481, 0.034, 0.578, 0.011, 0.016, 0.772)
    box(f, "Iron", glint, 0, 0.03, 0.892, 3.403, 0.019, 0.017)
    box(f, "Iron", bronze, 0, -0.083, 1.003, 3.453, 0.017, 0.038, 0.004)
    # Desk set out of use. Turn the monitor towards staff and leave the
    # guest side clear except for the blotter, bell and card stand.
    box(f, "Lacquer", ink, -0.858, 0.131, 1.056, 0.681, 0.331, 0.014, 0.006)
    g = f.at(0.876, 0.081, pi - 0.121, 1.049)
    box(g, "Iron", iron, 0, 0, 0.011, 0.283, 0.179, 0.022, 0.006)
    box(g, "Iron", bronze, 0, 0.028, 0.136, 0.067, 0.049, 0.251, 0.004)
    box(g, "Lacquer", ink, 0, -0.009, 0.288, 0.468, 0.069, 0.313, 0.013, -0.081)
    pane(g, "Lacquer", 0x28292F, 0, -0.049, 0.291, 0.439, 0.283, -0.081)
    box(g, "Iron", glint, 0, 0.026, 0.342, 0.091, 0.009, 0.021)
    box(g, "Lacquer", ink, 0, -0.251, 0.013, 0.361, 0.124, 0.025, 0.005)
    for i in range(5):
        box(g, "Iron", iron, 0, -0.207 - 0.022 * i, 0.029, 0.322, 0.017, 0.01)
    for x in [-1.422, 0.303]:
        box(f, "Iron", bronze, x, 0.143, 1.066, 0.218, 0.193, 0.033, 0.007)
        box(f, "Wall", 0xE0D8CB, x, 0.15, 1.187, 0.174, 0.051, 0.234, 0.004, -0.14)
        sign(f, "stationery", x, 0.121, 1.191, 0.162, 0.219, "Print", -0.14)
    turn(f, "Lacquer", ink, -0.244, 0.101, 1.049, [(0.063, 0), (0.064, 0.019), (0.042, 0.034)], 16)
    turn(
        f,
        "Iron",
        0xBC9657,
        -0.244,
        0.101,
        1.081,
        [
            (0.061, 0),
            (0.06, 0.009),
            (0.043, 0.047),
            (0.032, 0.054),
            (0.009, 0.056),
            (0.009, 0.072),
            (0.017, 0.075),
        ],
        18,
    )
    for k in range(13):
        # Backboard against the wall, with a dark inset and brass trim.
        y = 3.811 + k * 0.274
        box(lobby, "Oak", 0xAE8354, 3.452 + 0.025 * y, y, 1.485, 0.028, 0.268, 2.731)
    for y in [3.984, 5.621, 6.847]:
        box(lobby, "Iron", bronze, 3.436 + 0.025 * y, y, 1.477, 0.029, 0.015, 2.727)
    for side in [-1, 1]:
        box(lobby, "Wall", 0xD1B395, x0 + side * 0.922, 4.872, 3.413, 0.331, 5.083, 0.253)
        for i in range(5):
            light(lobby, x0 + 0.931 * side, 3.116 + i * 0.889, 3.279, 18, honey, 0.046)


def lounge(y, n):
    f = lobby.at(0.557, y, pi * 0.5)
    width = 0.587 * n
    box(f, "Lacquer", ink, 0, 0.001, 0.138, width + 0.109, 0.578, 0.178, 0.017)
    box(f, "Twill", 0x69605A, 0, 0.026, 0.292, width + 0.184, 0.692, 0.193, 0.041)
    for j in range(n):
        u = 0.587 * (j - (n - 1) * 0.5)
        box(f, "Twill", 0x726863, u, -0.06, 0.452, 0.581, 0.532, 0.166, 0.072)
        box(f, "Twill", 0x736C68, u, 0.242, 0.67, 0.582, 0.173, 0.572, 0.073, -0.176)
    for s in [-1, 1]:
        box(f, "Twill", 0x665D5D, s * (width * 0.5 + 0.056), 0.02, 0.506, 0.111, 0.619, 0.418, 0.044)
    shade(f, 0, 0, 0.047, width + 0.179, 0.718)


reception()
lounge(4.283, 2)
lounge(6.612, 1)
for x in (0.322, 0.747):
    for y in (5.313, 5.961):
        box(lobby, "Iron", iron, x, y, 0.254, 0.039, 0.033, 0.411)
box(lobby, "Oak", 0x705748, 0.535, 5.636, 0.474, 0.496, 0.733, 0.052, 0.013)
box(lobby, "Glass", 0xC8D9CE, 0.535, 5.636, 0.514, 0.526, 0.774, 0.024, 0.007)
plaque(lobby, "exit", x0, 7.546, 2.639, 0.472, 0.17, "Print", bronze, 0.075)
box(lobby, "Iron", bronze, x0, 7.555, 1.26, 1.781, 0.123, 2.429)
for s in [-1, 1]:
    box(lobby, "Oak", 0x715649, x0 + 0.424 * s, 7.474, 1.248, 0.829, 0.053, 2.326, 0.004)
    box(lobby, "Iron", glint, x0 + 0.082 * s, 7.407, 1.107, 0.023, 0.093, 0.443, 0.005)


# Outside fill lights for the comparison cameras only.
source(western, 9, -5, 5, (9, 0, 1.75), 243, 6, (0.85, 0.9, 0.96), "Sky / lane")
source(western, 10.6, -1.65, 2.31, (10.6, 0.45, 1.21), 22, 1.4, (0.92, 0.946, 1.0), "Sky / entrance")
# Temporary closure sheet behind the locked door. Curled iron arms hold
# the paper. Leave the old desk and mat visible beyond the notice.
section("01b • Temporary notice on a scroll stand")
holder = lobby.at(x0 + 0.173, 0.382)
box(holder, "Wall", 0xEDE8DF, 0, 0, 1.227, 0.396, 0.009, 0.487)
sign(holder, "closed", 0, -0.008, 1.227, 0.391, 0.482)
for s in [-1, 1]:
    rod(holder, "Iron", ink, (s * 0.132, 0.033, 0.079), (s * 0.121, 0.034, 1.004), 0.011, 7)
    for t in [-1, 1]:
        path(
            holder,
            "Iron",
            ink,
            [(s * 0.132, 0.033, 0.237), (s * 0.154, t * 0.122, 0.083), (s * 0.161, t * 0.157, 0.078)],
            0.012,
        )
    path(
        holder,
        "Iron",
        ink,
        [
            (s * 0.12, 0.035, 1.243),
            (s * 0.12, 0.034, 0.98),
            (s * 0.104, -0.024, 0.978),
            (s * 0.102, -0.021, 1.007),
        ],
        0.008,
    )
    path(
        holder,
        "Iron",
        ink,
        [
            (0, -0.018, 0.994),
            (s * 0.055, -0.018, 1.013),
            (s * 0.099, -0.018, 0.992),
            (s * 0.182, -0.018, 1.026),
        ],
        0.007,
    )
    for i in range(5):
        box(holder, "Iron", bronze, s * 0.129, 0.034, 0.52 + i * 0.021, 0.029, 0.031, 0.013)
box(holder, "Iron", ink, 0, 0.034, 0.594, 0.266, 0.028, 0.039)


def course(f, start, stop, bottom=-0.19, top=6.307, colour=porphyry):
    """Polished rose granite. Staggered square panels and caulk seams."""
    wall(f, start, stop, colour, bottom, top, 0.003, 0.235, "Lacquer")
    for i in range(12):
        h = -0.023 + 0.59 * i
        left = max(h, bottom)
        right = min(h + 0.59, top)
        if bottom < h < top:
            pane(f, "Wall", grout, 0.5 * (start + stop), -0.002, h, stop - start, 0.009)
        if right < left + 0.024:
            continue
        x = 0.128 + 0.341 * (i % 2) + int(start / 0.616) * 0.616
        while x < stop - 0.045:
            if x > start + 0.045:
                pane(f, "Wall", grout, x, -0.001, 0.5 * (left + right), 0.007, right - left)
            x += 0.616
    if bottom < 0.05:
        wall(f, start, stop, grout, bottom, 0.055, -0.009, 0.149, "Lacquer")


def small_arch(f, cx, half, bottom=4.105):
    """Recessed keyhole window in the double-height base."""
    z = 5.212
    course(f, cx - half, cx + half, 2.934, bottom)
    arch(f, cx, z, half, 0.021, 6.307, False)
    wall(f, cx - half, cx + half, 0x41484B, bottom, z + half, 0.169, 0.105)
    for j in range(5):
        x = cx + (j - 2) * half * 0.383
        box(
            f,
            "Wall",
            [0x9A9996, 0xACA8A2][j % 2],
            x,
            0.153,
            (bottom + z + half) / 2,
            half * 0.38,
            0.023,
            z + half - bottom,
        )
    for j in (-1, 0, 1):
        height = z - bottom + (0 if j else half)
        box(f, "Iron", bronze, cx + j * half, 0.055, bottom + height / 2, 0.038, 0.109, height)
    box(f, "Iron", glint, cx, 0.042, bottom, 2 * half + 0.03, 0.124, 0.047)
    pane(f, "Glass", 0xAAB6BD, cx, 0.104, bottom + 0.5 * (z + half - bottom), half * 2, z + half - bottom)


def sconce(f, x, z=2.532):
    box(f, "Iron", ink, x, -0.075, z, 0.255, 0.171, 0.277, 0.011)
    box(f, "Glow", honey, x, -0.164, z, 0.209, 0.118, 0.205, 0.008)
    for s in (-1, 1):
        box(f, "Iron", iron, x + s * 0.111, -0.203, z, 0.019, 0.055, 0.211)
        box(f, "Iron", iron, x, -0.131, z + s * 0.119, 0.261, 0.229, 0.029, 0.005)
    rod(f, "Iron", ink, (x, -0.012, z + 0.192), (x, -0.149, z + 0.228), 0.027, 8)
    rod(f, "Iron", iron, (x, -0.093, z + 0.193), (x, -0.203, z + 0.303), 0.073, 10, 0.094)


def picture(f, start, stop):
    course(f, start, stop, top=0.598)
    course(f, start, stop, 2.342, 2.934)
    window(f, start, stop, 1, 0.108, 0.614, 2.334, steel, glass=0x9EAFB8, slim=0.029)
    box(f, "Iron", bronze, (start + stop) / 2, 0.016, 0.604, stop - start + 0.021, 0.17, 0.047)
    box(f, "Iron", iron, (start + stop) / 2, -0.001, 2.355, stop - start + 0.208, 0.204, 0.086, 0.006)


section("02 • West lane, P sign and garage")
left_jamb, right_jamb = 0.62, 6.762
course(western, 0, left_jamb, top=2.934)
course(western, right_jamb, 8.7, top=2.934)
room(
    western,
    left_jamb - 0.02,
    right_jamb + 0.02,
    4.47,
    2.757,
    0.012,
    0.813,
    0x706B69,
    0x675A54,
    0x413734,
    0x807670,
)
course(western, left_jamb, right_jamb, 2.756, 2.934)
for u in (0.718, 6.69):
    box(western, "Iron", steel, u, 0.553, 1.32, 0.117, 1.098, 2.627)
    box(western, "Iron", ink, u, 0.222, 1.32, 0.127, 0.274, 2.642)
    for i in range(3):
        box(western, "Lacquer", 0xD6B867, u, 0.081, 0.57 + 0.181 * i, 0.129, 0.018, 0.066)
for u in [1.613, 3.714, 5.79]:
    light(western, u, 0.929, 2.756, 9, 0xEBE0C1, 0.071)
    for z in [2.38, 2.546]:
        box(western, "Iron", steel, u, 0.085, z, 2.11, 0.117, 0.16)
    box(western, "Iron", iron, u, 0.036, 2.659, 2.11, 0.141, 0.117)
    plaque(western, "bay", u, 0.012, 2.474, 1.435, 0.178, "Print", iron, 0.033)
for u in [1.661, 3.287, 4.09, 5.712]:
    box(western, "Wall", 0xE3D9B0, u, 2.055, 0.02, 0.066, 3.976, 0.009)
shutter(western.at(0, 3.738), 0.701, 6.647, 0.048, 2.588, 0x4A494A)
box(western, "Iron", iron, 3.712, 3.679, 1.334, 0.138, 0.207, 2.657)
for u in (1.994, 5.305):
    box(western, "Wall", ink, u, 3.592, 0.135, 0.293, 0.524, 0.228, 0.026)
    box(western, "Iron", steel, u, 3.546, 0.259, 0.279, 0.46, 0.037)
box(western, "Iron", iron, 5.998, 0.774, 0.719, 0.157, 0.127, 1.421)
plaque(western, "garage", 5.997, 0.681, 1.583, 0.897, 0.318, "Print", glint, 0.105)
for u in [0.398, 6.992, 12.437]:
    sconce(western, u)
plaque(western, "stationery", 7.362, -0.053, 1.563, 0.35, 0.519, "Print", steel, 0.091)
for start, stop in [(0, 1.91), (3.11, 5.652), (6.854, 8.7)]:
    course(western, start, stop, 2.934)
for u in (2.51, 6.254):
    small_arch(western, u, 0.6)
course(western, 8.7 + W, 15.735, top=2.934)
picture(western, 15.735, ew - 0.286)
course(western, ew - 0.286, ew, top=2.934)
plaque(western, "hotelRed", 14.191, -0.073, 2.203, 2.102, 0.436, "Print", steel, 0.117)
plaque(western, "turn", 15.489, -0.074, 2.203, 0.439, 0.436, "Print", steel, 0.094)
plaque(western, "p", 12.875, -0.074, 2.203, 0.464, 0.436, "Print", steel, 0.094)
for i in range(3):
    plaque(western, "stationery", 12.891, -0.069, 0.678 + i * 0.52, 0.417, 0.507, "Print", steel, 0.091)
plaque(western, "latte", 16.35, 0.139, 1.459, 0.729, 1.354, "Print", ink, 0.066)
course(western, 8.7 + W, 13.353, 2.934)
course(western, 14.505, 15.721, 2.934)
course(western, 16.873, ew, 2.934)
for u in (13.929, 16.297):
    small_arch(western, u, 0.576)
vent(western, 16.315, -0.014, 2.777, 0.591, 0.317, 6)


section("03 • Jade Garden window and stepped secondary entrance")
for l, r in [(0, 0.443), (a - 0.441, a)]:
    course(arcade, l, r, top=2.934)
picture(arcade, 0.443, a - 0.441)
sign(arcade, "jade", 1.087, 0.101, 1.466, 1.232, 1.636)
sign(arcade, "jadeBand", 2.687, 0.101, 0.847, 1.865, 0.348)
for i in range(21):
    box(arcade, "Iron", glint, 0.502 + i * 0.158, -0.041, 2.311, 0.021, 0.124, 0.029)
for u in [0.181, a - 0.185]:
    sconce(arcade, u, 2.503)
course(arcade, 0, 2.367, 2.934)
course(arcade, 3.409, a, 2.934)
small_arch(arcade, 2.888, 0.521, 4.061)
letters(arcade, "Hotel Strix", a / 2, -0.041, 3.546, 2.263, 0.302, 0xE4DBCF, 0.061, "Iron")
letters(arcade, "tokyo", a / 2, -0.043, 3.114, 1.011, 0.291, 0xDFD8C7, 0.059, "Iron")

course(lane, 0, 0.381, top=2.934)
picture(lane, 0.381, 1.952)
course(lane, 1.952, b, top=2.934)
course(lane, 0, b, 2.934)
plaque(lane, "latte", 1.672, 0.168, 1.119, 0.414, 0.784, "Print", bronze, 0.054)
plaque(lane, "jadeDoor", 2.877, -0.058, 1.973, 1.206, 0.239, "Print", iron, 0.068)
half = x0 - 0.461
for l, r in [(0, 0.461), (W - 0.461, W)]:
    course(O, l, r)
arch(O, x0, 4.027, half, 0.023, 6.309, False)
wall(O, 0.461, W - 0.461, 0x3E4144, 3.02, 5.521, 0.274, 0.155)
pane(O, "Glass", 0xC6CDD0, x0, 0.234, 4.241, 2 * half, 2.424)
for i in range(7):
    bar(
        O,
        "Iron",
        steel,
        (x0, 0.131, 4.026),
        (x0 + half * cos(i * pi / 6), 0.131, 4.026 + half * sin(i * pi / 6)),
        0.056,
        0.132,
    )
for s in (-1, 1):
    box(O, "Iron", glint, x0 + s * half, 0.138, 3.536, 0.059, 0.239, 1.084)
    box(O, "Iron", steel, x0 + s * 0.697, 0.138, 4.022, 1.376, 0.212, 0.062)
    pane(O, "Glass", 0xB1BCBE, x0 + s * 0.71, 0.128, 1.461, 1.297, 2.24)
    for j in (-1, 1):
        box(O, "Iron", glint, x0 + s * (0.698 + j * 0.648), 0.109, 1.482, 0.072, 0.119, 2.294)
    for z in (0.351, 2.578):
        box(O, "Iron", steel, x0 + s * 0.688, 0.101, z, 1.324, 0.129, 0.087)
    for z in (2.811, 3.625):
        vent(O, x0 + s * 0.688, 0.063, z, 1.308, 0.381, 7)
    for j in range(10):
        t = -1 + j * 0.2
        g = O.at(x0 + s * 0.688 + 0.644 * t, 0.012 - 0.131 * (1 - t * t))
        box(g, "Iron", glint, 0.063, 0.034, 3.123, 0.135, 0.077, 0.234)
    path(
        O,
        "Iron",
        glint,
        [
            (x0 + s * 0.262, 0.091, 0.842),
            (x0 + s * 0.281, -0.037, 0.848),
            (x0 + s * 0.281, -0.037, 1.484),
            (x0 + s * 0.262, 0.091, 1.493),
        ],
        0.019,
        8,
    )
    sign(O, "handle", x0 + s * 0.403, 0.119, 1.158, 0.127, 0.055)
    sconce(O, x0 + s * (x0 - 0.214), 2.52)
    plaque(O, "stationery", x0 + s * (x0 - 0.214), -0.069, 1.687, 0.33, 0.467, "Print", iron, 0.075)
box(O, "Iron", steel, x0, 0.134, 3.297, 0.102, 0.211, 1.507)
for i in range(2):
    y = -0.411 + i * 0.263
    box(O, "Lacquer", plinth, x0, y + 0.421, -0.041 + 0.077 * i, 2.812, 0.842, 0.412 + 0.154 * i, 0.014)
    box(O, "Iron", glint, x0, y + 0.037, 0.162 + 0.155 * i, 2.761, 0.026, 0.015)
metal_stand(lane, 3.471, -0.142, "latte", 0.427, 0.821, 0.833, steel)
course(inner, 0, d)

section("04 • Jade Garden, front room")
floor_points = [
    (-5.769, 4.499),
    (-3.595, 1.039),
    (0.033, 0.139),
    (W - 0.123, 0.139),
    (4.012, 9.086),
    (-5.718, 9.086),
]
polygon_floor(O, floor_points, 0xC3A986, 0xE9DDC7, 3.046, 0.068)
wall(O, -5.789, 4.144, 0xE7CFA9, 0.043, 3.067, 8.878, 0.201)
for f, w in [(O.at(-5.61, 8.85), 9.57), (inner.at(0.63, 0.243), 8.166), (western.at(13.094, 0.249), 2.49)]:
    wall(f, 0, w, 0x74452D, 0.067, 1.132, -0.013, 0.082, "Oak")
    box(f, "Oak", 0x4D3022, w * 0.5, 0, 1.151, w, 0.081, 0.064)
    box(f, "Oak", 0x9A5F38, w * 0.5, 0.017, 2.705, w, 0.139, 0.239)
    box(f, "Lacquer", bronze, w * 0.5, -0.054, 2.548, w, 0.076, 0.061)
    box(f, "Wall", 0xE8D3AF, w * 0.5, 0.008, 1.871, w, 0.02, 1.38)
box(O, "Lacquer", 0xB49C7C, x0, 0.701, 0.193, 2.872, 0.661, 0.252, 0.01)
box(O, "Lacquer", 0x856956, x0, 0.971, 0.117, 2.872, 0.264, 0.123, 0.012)
box(O, "Twill", 0x483831, x0, 1.559, 0.081, 1.672, 0.901, 0.024, 0.012)
for x in (-3.481, -0.691, 2.597):
    for y in (2.014, 4.097, 7.291):
        light(O, x, y, 3.046, 19, honey, 0.057)

tablewood = 0x905635
bentwood = 0x4B3023


def chair(f, high=False):
    h = 0.784 if high else 0.482
    z = 0.068 + h
    for s in (-1, 1):
        for side in (-1, 1):
            bar(
                f,
                "Oak",
                bentwood,
                (s * 0.192, side * 0.194, 0.068),
                (s * 0.167, side * 0.168, z - 0.073),
                0.037,
            )
        bar(f, "Oak", bentwood, (s * 0.159, 0.173, z - 0.065), (s * 0.178, 0.249, z + 0.35), 0.029)
        bar(f, "Oak", bentwood, (s * 0.182, 0.188, 0.252), (s * 0.182, -0.188, 0.252), 0.024)
    bar(f, "Iron", bronze, (-0.182, -0.18, 0.267), (0.182, -0.18, 0.267), 0.022)
    box(f, "Oak", bentwood, 0, 0, z - 0.074, 0.421, 0.419, 0.068, 0.012)
    box(f, "Twill", 0xB47855, 0, 0, z - 0.014, 0.428, 0.416, 0.076, 0.026)
    box(f, "Twill", 0xAF8252, 0, 0.222, z + 0.193, 0.371, 0.062, 0.341, 0.027, -0.145)
    for j in range(5):
        pane(f, "Wall", [0xAB6A43, 0xCA995C][j % 2], (j - 2) * 0.057, 0.188, z + 0.191, 0.018, 0.319, -0.144)
    path(
        f,
        "Iron",
        bentwood,
        [
            (-0.197, 0.187, z),
            (-0.21, 0.245, z + 0.314),
            (-0.186, 0.251, z + 0.357),
            (-0.14, 0.253, z + 0.372),
            (0.132, 0.253, z + 0.372),
            (0.182, 0.251, z + 0.357),
            (0.21, 0.245, z + 0.314),
            (0.197, 0.187, z),
        ],
        0.016,
        6,
    )
    shade(f, 0, 0, 0.067, 0.444, 0.44)


def cafe_table(f, x, y, free=True, a=0):
    g = f.at(x, y, a)
    turn(
        g,
        "Iron",
        ink,
        0,
        0,
        0.071,
        [(0.245, 0), (0.256, 0.019), (0.09, 0.041), (0.049, 0.089), (0.049, 0.699)],
        14,
    )
    turn(g, "Oak", tablewood, 0, 0, 0.726, [(0.342, 0), (0.362, 0.036), (0.362, 0.067), (0.353, 0.076)], 24)
    turn(g, "Lacquer", 0xAE7045, 0, 0, 0.8, [(0.346, 0), (0.348, 0.006)], 24)
    caddy(g, 0.017, 0.14, 0.806)
    bowl(g, 0.172, 0.096, 0.806, glint, 0.055, 0.023, n=11)
    chair(g.at(0.511, -0.061, -pi * 0.585))
    if free:
        chair(g.at(-0.515, 0.011, pi * 0.469))


cafe_table(O, -1.708, 2.195, True, -0.354)
cafe_table(O, -4.101, 5.017, False)
cafe_table(O, 2.867, 5.714, False, pi * 0.348)
cafe_table(O, 2.822, 7.204, True, -0.131)
# Sage banquette on the hotel side.
box(O, "Oak", bentwood, -5.201, 5.828, 0.264, 0.731, 2.559, 0.381, 0.022)
for j in range(4):
    y = 4.875 + 0.632 * j
    box(O, "Twill", 0x788760, -5.187, y, 0.485, 0.741, 0.622, 0.173, 0.051)
    box(O.at(-5.457, y, pi / 2), "Twill", 0x697C5B, 0, 0.043, 0.851, 0.613, 0.197, 0.749, 0.053, -0.152)
for y in (6.283, 7.932):
    box(O, "Oak", bentwood, -5.144, y, 0.824, 0.766, 0.084, 0.809, 0.017)
for i in range(3):
    box(O, "Oak", tablewood, -4.411, 6.347 + i * 0.041, 0.534, 0.408, 0.032, 0.703)


box(O, "Oak", bentwood, -4.411, 6.291, 0.845, 0.531, 0.441, 0.051)

section("04b • Counter, bottle ledges and curved soffit")
# Keep a passage around the right end and between the counter and back bar.
box(O, "Oak", bentwood, -0.967, 6.127, 0.587, 4.975, 0.786, 1.062)
for i in range(17):
    x = -3.231 + i * 0.282
    box(O, "Oak", [0x784229, 0x653721][i % 2], x, 5.716, 0.678, 0.273, 0.047, 0.797)
for z in (0.232, 1.066):
    box(O, "Iron", bronze, -0.968, 5.672, z, 5.027, 0.08, 0.063)
box(O, "Oak", tablewood, -0.961, 5.973, 1.139, 5.151, 0.962, 0.094, 0.018)
box(O, "Lacquer", 0xBA844C, -0.969, 5.966, 1.193, 5.114, 0.941, 0.017)
for i in range(6):
    x = -3.132 + 0.786 * i
    chair(O.at(x, 5.129 - 0.033 * (i % 3), pi + 0.041 * ((i % 3) - 1)), True)
    if i % 2:
        caddy(O, x - 0.351, 6.029, 1.202)
for i in range(3):
    x = -2.641 + 1.653 * i
    box(O, "Oak", tablewood, x, 8.236, 0.542, 1.624, 0.836, 0.937)
    box(O, "Lacquer", 0xCEA970, x, 8.229, 1.034, 1.63, 0.898, 0.061)
    for s in (-1, 1):
        box(O, "Oak", bentwood, x + s * 0.796, 8.552, 1.84, 0.043, 0.494, 1.598)
    box(O, "Iron", glint, x, 8.683, 1.861, 1.571, 0.027, 1.528)
    for j in range(3):
        z = 1.412 + j * 0.389
        box(O, "Glass", 0xAEAC94, x, 8.465, z, 1.584, 0.351, 0.019)
        rod(O, "Iron", bronze, (x - 0.795, 8.289, z + 0.033), (x + 0.795, 8.289, z + 0.033), 0.014)
        box(O, "Glow", honey, x, 8.344, z + 0.339, 1.507, 0.024, 0.014)
        for k in range(8):
            c0 = (k * 13 + i * 7 + j) % 5
            bottle(
                O,
                x - 0.637 + k * 0.169,
                8.454,
                z + 0.01,
                [0x553119, 0x2A3326, 0x462520, 0x777852, 0x303038][c0],
                [0xC4A17C, 0xE1DDC5, 0xD5B869][(c0 + j) % 3],
                [0xD5B859, 0x833720, 0x292A2B][k % 3],
                0.049,
                0.228 + c0 * 0.023,
                7,
            )
    box(O, "Oak", bentwood, x, 8.496, 2.642, 1.659, 0.546, 0.179)
# Brass rail and an annular varnished canopy.
for k in range(24):
    angle = k * pi / 12
    g = O.at(-0.976 + 2.792 * sin(angle), 5.878 - 1.056 * cos(angle))
    q = (-0.976 + 2.792 * sin(angle + pi / 12), 5.878 - 1.056 * cos(angle + pi / 12))
    u, v, _ = g()
    for z, h, c0 in [(2.386, 0.061, bronze), (2.549, 0.268, bentwood), (2.723, 0.079, tablewood)]:
        bar(O, "Lacquer", c0, (u, v, z), (q[0], q[1], z), h, 0.163)
    if k % 3 == 0:
        rod(g, "Iron", bronze, (0, 0, 2.69), (0, 0, 3.06), 0.024)
        light(g, 0, 0, 2.35, 8, honey, 0.074)

section("05 • Suspended blade, temporary protective cover and ties")
# Photograph from 2026 shows the old lettering partially under a tied tarpaulin.
blade(lane, "hotel", 2.942, -0.825, 17.279, 1.135, 22.882, 0x724D4B, False)
g = lane.at(2.942, -0.825, pi / 2)
for side in (0, pi):
    h = g.at(0, 0, side)
    if side == 0:
        box(h, "Iron", iron, 0, -0.004, 5.361, 1.136, 0.188, 0.958)
    sign(h, "p", 0, -0.102, 5.364, 1.103, 0.917)
    for z0, height, col in [(21.463, 5.267, 0xB56737), (26.016, 0.902, 0x255988)]:

        def tarp(u, v):
            fold = 0.042 * cos(35 * u + 3 * v) + 0.031 * sin(29 * v + 8 * u)
            hem = 0.124 * sin(4 * u + 2 * v) + 0.054 * cos(28 * u + 13 * v)
            return h((u - 0.5) * 1.281, -0.257 - 0.034 * sin(15 * v) + fold, z0 + height * v + hem)

        grid("Twill", col, 16, 24, tarp, uvfn=lambda u, v: (u, v))
        for x in (-0.612, 0.612):
            if side == 0:
                box(h, "Lacquer", col, x, 0, z0 + height * 0.5, 0.081, 0.401, height)
    for i in range(6):
        path(
            h,
            "Twill",
            0x79412B,
            [
                (-0.677, -0.182, 21.729 + i * 0.815),
                (-0.051, -0.335, 21.681 + i * 0.939),
                (0.68, -0.184, 21.753 + i * 0.895),
            ],
            0.021,
        )

section("06 • Back of house on the alley")
wall(service, 0, c, brick, -0.201, 6.305, 0.117, 0.266)
seal(service, 0.226, c - 0.181, 0, 6.296, 0.113, grout, 0.819, 0.501)
staff(service, 3.08, 4.904, 0.096, 0x856B62, 2.615, None)
for i in [1.591, 6.36, 8.11, 9.873]:
    vent(service, i, 0.067, 2.65, 1.309, 0.684)
for x in [0.275, 5.173, c - 0.449]:
    rod(service, "Iron", 0x8F8079, (x, 0.074, 0.023), (x, 0.074, 12.59), 0.045)
    for z in [1.0, 3.623, 6.06, 8.4, 11.0]:
        box(service, "Iron", steel, x, 0.089, z, 0.145, 0.115, 0.064)
section("07 • Bay windows, lintels and terracotta courses")
for f, width, n in [
    (O, W, 1),
    (lane, b, 1),
    (arcade, a, 1),
    (western, ew, 5),
    (service, c, 4),
    (inner, d, 3),
]:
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
section("08 • Crown and inset services")
for i in range(6, 10):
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
    bar(f, "Wall", rose, (W / 2, 0.211, H + 4.738), (W / 2 + signum * 1.129, 0.211, H + 1.269), 0.224, 0.376)
    p = (W * 0.5, 0.33, H + 4.61)
    add("Wall", grout, [f(*p), f(W / 2 + signum * 1.071, 0.33, H), f(W / 2, 0.33, H)], [(0, 1, 2)])
