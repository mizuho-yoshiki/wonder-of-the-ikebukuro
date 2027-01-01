"""IT tower TOKYO, 2026.

The ground floor follows two different lines. The concrete perimeter carries
the podium, with a sheltered public apron in front of the set-back glass.
The office floors above have a much smaller footprint than the department
store they replaced. All coordinates are local metres on the dated survey.
"""

import json
from random import Random
from math import atan2, cos, hypot, pi, sin
from architecture import H, W, frame, wall, plaque, seal, warm, vent
from model import (
    O,
    box,
    add,
    artuv,
    grid,
    outlines,
    output,
    bar,
    ellipse,
    instance,
    letters,
    pane,
    path,
    rng,
    rod,
    section,
    sign,
    source,
    turn,
    site,
    ring,
    set_finish,
)
from ribbon import Ribbon
from kaname_tower import well, casing, channel, transom, light, west_offices, west_entry, west_skin

ivory, silver, soot, coal = 0xCDCBC4, 0xA8A59E, 0x282628, 0x18191C
teak, cedar, clay = 0x4C2B1B, 0x855537, 0xB7936F
pearl, milk, green, brass = 0xECE5D7, 0xFFFFE8, 0x15543D, 0xBA8D53
front = 4.864
left = -front * 7.885298 / 9.125885
north, nw = frame(1)
corner = (front - 0.68 * north.c) / north.s
right = north(corner, 0.68)[0]
door = 14.416
ground = 0.039
soffit = 6.224
set_finish("Iron", roughness=0.283, metallic=0.68)


def high():
    section("01  Office shaft · 48m spans, inset service core and screen")
    ring = Ribbon([5, 6, 7, 8, 9, 10], True)
    top = site["faces"][5]["tier"]["top"]
    ring.band(H - 0.025, top - 0.224, 0x303D52, 0.113, 0.233)
    ring.band(H - 0.076, H + 0.222, 0x494948, -0.115, 0.362, "Iron")
    ring.band(top - 0.241, top, 0x918E87, -0.052, 0.321, "Iron")
    # North piers correspond to the structural rhythm in the published office plan.
    # Occupied rooms have a consistent light over the whole pane and its blind.
    # Keep this sequence independent of the shop props and their layout.
    occupancy = Random(10314)
    rise = (top - 8.926 - H) / 19
    for k in range(5, 11):
        f, w = frame(k)
        if k == 6:
            n = 7
            for i in range(n + 1):
                u = 0.671 + (w - 1.342) * i / n
                wall(f, u - 0.663, u + 0.663, 0xE1E3E3, H + 0.044, top - 0.266, -0.302, 0.469)
                wall(f, u - 0.472, u + 0.472, 0x666964, H + 0.038, H + 1.201, -0.313, 0.128, "Iron")
            wall(f, 0, w, ivory, top - 6.356, top - 0.218, 0.055, 0.14)
        if k == 7:
            west_offices(f, w, top, rise)
        elif k in (5, 6, 10):
            nx = 12 if k == 5 else (28 if k == 6 else 4)
            # Model only the silhouette, mullions and metal cover strips
            # at this height. Blind colours are per window, no per-room light.
            for j in range(19):
                h = H + j * rise
                for i in range(nx):
                    x = (i + 0.5) * w / nx
                    col = rng.choice([0x395578, 0x395B7C, 0x48698B, 0x395573, 0x426283, 0x54718A])
                    if i % 4 == 0:
                        working = occupancy.random() < (0.275 if j in (2, 7, 13, 16) else 0.679)
                    role = "Upper_Wall" if working else "Wall"
                    pane(f, role, col, x, 0.076, h + 0.498 * rise, w / nx - 0.039, rise - 0.086)
                    if rng.random() < 0.33:
                        t = rng.uniform(0.221, 1.566)
                        pane(
                            f,
                            role,
                            0x7A8290,
                            x,
                            0.065,
                            h + rise - 0.103 - t * 0.5,
                            w / nx - 0.091,
                            t,
                        )
                transom(f, 0x5C6774, w / 2, 0.061, h + 0.067, w, 0.161, 0.154)
                pane(f, "Wall", 0x31455B, w / 2, 0.011, h + 0.454, w, 0.583)
            for i in range(nx + 1):
                channel(f, 0x2C3543, i * w / nx, 0.012, H + rise * 9.5, 0.052, 0.195, rise * 19.012)
            if k in (5, 10):
                wall(f, 0, w, 0xCCCAC3, top - 8.918, top - 0.198, -0.044, 0.294)
                seal(f, 0.01, w - 0.01, top - 8.891, top - 0.249, -0.05, 0x969896, 1.81, 2.09)
                if k == 5:
                    sign(f, "office", w - 4.402, -0.081, top - 6.257, 6.524, 1.822)
                    pane(f, "Wall", ivory, w - 3.18, -0.084, top - 4.942, 2.484, 0.858)
                    letters(f, "TOKYO", w - 2.396, -0.122, top - 4.946, 2.185, 0.417, 0x282B32, 0.056, "Wall")
        else:
            wall(f, 0, w, 0xB3B2AE, H + 0.136, top - 0.219, -0.058, 0.33)
            n = max(1, round(w / 3.92))
            for i in range(1, n):
                pane(f, "Wall", 0x77787A, i * w / n, -0.069, H + (top - H) / 2, 0.037, top - H - 0.524)
            for j in range(1, 20):
                pane(f, "Wall", 0x83827E, w / 2, -0.073, H + rise * j, w - 0.085, 0.032)
            if k == 8:
                for x in (2.611, w - 7.478, w - 3.465):
                    wall(f, x - 1.166, x + 1.166, 0x7D7E7C, H + 0.227, top - 0.332, -0.192, 0.227, "Iron")
                    for j in range(19):
                        pane(f, "Upper_Wall", 0x4B5A68, x, -0.201, H + rise * (0.538 + j), 1.888, 2.971)
    vertices = [frame(i)[0](0, 0, top - 0.043) for i in range(5, 11)]
    add("Wall", 0x84878A, vertices, [(0, 1, 2, 5), (2, 3, 4, 5)])


def cladding():
    section("02  Podium · champagne panels and two depths of ribbons")
    seams = Ribbon([0, 1, 4, 3, 2], True)
    seams.band(soffit - 0.032, soffit + 0.311, 0x32343B, -0.152, 0.403, "Iron")
    seams.band(soffit + 0.123, soffit + 0.148, milk, -0.155, 0.041, "Glow")
    seams.band(soffit + 0.277, H - 0.465, 0x7B7A75, 0.115, 0.26)
    seams.band(H - 0.593, H - 0.305, 0x27272D, -0.11, 0.301, "Iron")
    seams.band(H - 0.334, H, 0xABA9A4, -0.178, 0.387, "Iron")
    for i, n in enumerate([6, 7, 2, 10, 4]):
        f, w = frame(i)
        if i == 4:
            west_skin(f, w, soffit)
            continue
        stride = w / n
        for j in range(n):
            x = (j + 0.5) * stride
            z0 = soffit + 0.301 if i != 1 else 8.774
            dz = H - z0 - 0.555
            if i == 1 and j == 6:
                # The black frame carries on above the glass at the office end.
                wall(f, j * stride, w, 0x272D33, 6.451, H-.489, -.054, .217, "Iron")
                for k in range(5):
                    pane(f,"Upper_Wall",0x355163, w - stride*(k+.5)/5,-.057,10.849,stride/5-.066,8.764)
                continue
            if i == 1:
                pane(f, "Upper_Wall", 0x415567, x, 0.046, 7.587, stride - 0.091, 2.367)
                box(f, "Iron", 0x23252B, x, 0.001, 7.587, 0.076, 0.165, 2.367)
                wall(f, j * stride, j * stride + 0.653, ivory, soffit + 0.292, 8.796, -0.057, 0.256)
            if i in (0, 1):
                # Five slots facing the junction, paired slots on Azalea-dori.
                parts = [(-0.491, -0.41), (-0.286, 0.286), (0.41, 0.491)] if i == 1 else [(-0.416, 0.416)]
                for u, v in parts:
                    a, b = x + stride * u, x + stride * v
                    wall(f, a, b, rng.choice([0xCFD0D1, 0xCFCDCC, 0xCECECE]), z0, H - 0.49, -0.076, 0.241)
                    if b - a > 2.4:
                        pane(f, "Wall", 0x85807B, (a + b) / 2, -0.081, z0 + dz / 2, 0.012, dz - 0.038)
                    for h in range(1, 10):
                        pane(f, "Wall", 0x878887, (a + b) / 2, -0.086, z0 + dz * h / 10, b - a - 0.022, 0.019)
                    for x1 in [a + 0.012, b - 0.012]:
                        channel(f, 0x827E78, x1, -0.086, z0 + dz / 2, 0.024, 0.038, dz - 0.017)
                for ax in [-0.349, 0.349] if i else [0.5]:
                    u = x + ax * stride
                    if i == 0 and j + 1 == n:
                        continue
                    for r in range(6):
                        pane(
                            f,
                            "Upper_Wall" if (j * 11 + r * 7) % 13 < 5 else "Wall",
                            0x41566E,
                            u,
                            0.089,
                            z0 + dz * (r + 0.5) / 6,
                            0.117 * stride if i else 0.151 * stride,
                            dz / 6 - 0.045,
                        )
                        transom(f, 0x2D3036, u, 0.035, z0 + dz * r / 6, stride * 0.142, 0.109, 0.061)
            else:
                wall(
                    f,
                    x - stride * 0.5 + 0.016,
                    x + stride * 0.5 - 0.016,
                    0xC7C5BE,
                    z0,
                    H - 0.491,
                    0.016,
                    0.205,
                )
                seal(
                    f,
                    x - stride * 0.5 + 0.016,
                    x + stride * 0.5 - 0.016,
                    z0,
                    H - 0.491,
                    0.014,
                    0x888785,
                    2.29,
                    2.753,
                )
                if i == 3 and j in (0, 1, 2, 3, 4, 5, 6):
                    wall(
                        f,
                        x - stride * 0.375,
                        x + stride * 0.375,
                        0x818388,
                        9.176,
                        H - 0.507,
                        -0.051,
                        0.22,
                        "Iron",
                    )
                    for r in range(56):
                        pane(f, "Iron", 0x363A42, x, -0.062, 9.381 + 0.412 * r, stride * 0.716, 0.224)
        if i == 0:
            for x in (0.173, w - 0.173):
                box(f, "Iron", 0x4E5054, x, -0.096, (soffit + H) * 0.5, 0.957, 0.243, H - soffit - 0.368)
    # Protect the exposed grass/set-back below the office corner.
    f, w = frame(5)
    for j in range(9):
        x = 1.021 + j * 2.131
        turn(f, "Wall", 0x716B5E, x, -0.584, H + 0.022, [(0.311, 0), (0.394, 0.461)], 10)
        ellipse(
            f,
            "Leaf",
            rng.choice([0x455632, 0x435333, 0x4A603C]),
            x,
            -0.593,
            H + 0.814,
            0.721,
            0.493,
            0.443,
            8,
        )


def storefront(f, a, b, y, n, h=soffit):
    mid = (a + b) / 2
    width = b - a
    for i in range(n + 1):
        x = a + width * i / n
        # The two end caps used to be bevelled *inside* the canopy and
        # plinth. Extrude the same 6 mm corner cuts along the exposed post.
        corners = [
            (-.033, -.089), (.033, -.089), (.039, -.083), (.039, .083),
            (.033, .089), (-.033, .089), (-.039, .083), (-.039, -.083),
        ]
        add(
            "Iron", coal,
            [f(x + u, y + d, z) for z in (-.1425, h + .0395) for u, d in corners],
            [(j, (j + 1) % 8, (j + 1) % 8 + 8, j + 8) for j in range(8)],
        )
    for z, t in ((0.043, 0.114), (3.294, 0.079), (4.755, 0.062), (h - 0.043, 0.095)):
        box(f, "Iron", soot, mid, y - 0.032, z, width, 0.158, t)
    pane(f, "Glass", 0xAACBCD, mid, y, 0.501 * h, width - 0.055, h - 0.096)
    wall(f, a, b, 0x35393D, -0.25, 0.048, y - 0.064, 0.343, "Iron")


def escalator(f):
    # The first few metres are visible past the automatic doors.
    for j in range(33):
        x = 0.126 + j * 0.295
        z = 0.063 + j * 0.167
        # As at the west entrance, each tread runs between closed
        # balustrades. Join the tread and riser, including both yellow
        # edges. No duplicate blocks buried behind the previous step.
        casing(f, "Iron", 0x4F5050, 0, x, z, 1.079, 0.297, 0.169, (1, 2))
        casing(f, "Wall", 0xE5B537, 0, x - 0.147, z + 0.083, 1.067, 0.021, 0.006, (1, 2))
    for side in (-1, 1):
        x = 0.62 * side
        for dz, r, role, c in ((0.389, 0.191, "Iron", silver), (1.106, 0.051, "Wall", soot)):
            bar(f, role, c, (x, -0.117, dz), (x, 9.916, 5.705 + dz), r, r * 0.851)
        add(
            "Case",
            0xB2BCB8,
            [f(x, y, z) for y, z in [(-0.16, 0.34), (9.922, 6.054), (9.922, 6.803), (-0.16, 1.017)]],
            [(0, 1, 2, 3)],
        )
        box(f, "Iron", silver, x, -0.282, 0.256, 0.162, 0.866, 0.434, 0.045)
        path(
            f,
            "Wall",
            soot,
            [
                (x, -0.129, 1.073),
                (x, -0.386, 0.986),
                (x, -0.615, 0.78),
                (x, -0.687, 0.54),
                (x, -0.646, 0.377),
                (x, -0.524, 0.229),
            ],
            0.058,
            8,
        )
        pane(f, "Glow", warm, x, -0.723, 0.279, 0.047, 0.158)
    sign(f, "warning", 0, -0.034, 0.154, 0.754, 0.082)


def foyer():
    section("03  Eastern lobby · offset of the street glazing and soffit")
    x = door
    # Front line of upper levels at y=0. Public apron underneath.
    apron = [(0, 0), (W, 0), north(corner, 0)[:2], (right, front), (left, front)]
    for z, c in ((soffit - 0.059, 0x99948A), (-0.007, 0xBFB9AE)):
        poly = [(u, v, z) for u, v in apron]
        add("Iron" if z > 0 else "Wall", c, poly, [(4, 3, 2, 1, 0) if z > 0 else (0, 1, 2, 3, 4)])
    # Brushed ceiling below the entrance. The centre UV of a blank part of
    # the letter mask is stable under packing. The game projects a reflected
    # ray onto the sign plane at 100 texels per metre.
    xl, xr = x - 7.412, x + 7.412
    add(
        "Print",
        0xFFFFFF,
        [O(u, v, soffit - 0.081) for u, v in [(xl, front), (xr, front), (xr, 0.019), (xl, 0.019)]],
        [(0, 1, 2, 3)],
        uv=[artuv("mirror-letters", 0.5, 0.5)] * 4,
    )
    for i in range(-1, 14):
        u = x + (i - 6.5) * 2.194
        y = max(0, -u / 0.864, (u - W) / 0.8799)
        if y >= front - 0.1:
            continue
        bar(O, "Iron", coal, (u, y, soffit - 0.096), (u, front, soffit - 0.096), 0.089, 0.043)
        for j in range(3):
            a, b = 0.325 + 1.514 * j, 1.241 + 1.514 * j
            if a > y:
                box(O, "Glow", warm, u, (a + b) * 0.5, soffit - 0.128, 0.046, b - a, 0.019)
    for k in (1, 2, 3):
        a = -0.8639 * k * 1.216
        b = W + 0.8798 * k * 1.216
        pane(O, "Wall", soot, 0.5 * (a + b), 1.216 * k, soffit - 0.067, b - a, 0.021, pi / 2)
    # The glazing of the two businesses projects in front of a recessed lobby.
    for x0 in (11.654, 17.178):
        box(O, "Iron", soot, x0, front + 0.424, 3.036, 0.196, 1.137, 6.441, 0.022)
    storefront(O, left, 11.604, front, 10)
    storefront(O, 17.237, right, front, 10)
    # Slim bronze tracks run behind the glass, not across the public apron.
    for u in (x - 1.443, x + 1.443):
        bar(O, "Glow", 0xFFC069, (u, 6.172, 0.095), (u, 6.172, 3.276), 0.021, 0.017)
        bar(O, "Iron", 0x534637, (u, 6.231, 0.084), (u, 6.231, 3.275), 0.095, 0.071)
    for lane in (9.372, 12.592, 15.538, 18.182):
        for side in (-1, 1):
            box(O, "Iron", soot, x + 2.477 * side, lane, 2.85, 0.212, 0.183, 5.721)
            box(O, "Glow", 0xFFD695, x + 2.439 * side, lane - 0.101, 2.915, 0.078, 0.036, 5.444, 0.009)
    # Continuous warm-white downlights reflected by the glazed vestibule.
    for k in range(4):
        for side in (-1, 1):
            box(O, "Glow", 0xFFE1AB, x + side * 0.747, 6.579 + 0.94 * k, 6.042, 0.098, 0.757, 0.047)

    for u in (-1, 1):
        g = O.at(x + 2.712 * u, front + 0.5, -pi * 0.5 * u)
        storefront(g, -0.53, 0.56, 0, 1)
    y = front + 1.02
    box(O, "Wall", 0xAE9D85, x, front + 1.321, -0.063, 5.547, 2.612, 0.199)
    storefront(O, x - 2.756, x - 1.331, y, 1)
    storefront(O, x + 1.331, x + 2.756, y, 1)
    pane(O, "Glass", 0x9AB1B5, x, y, 4.795, 2.69, 2.793)
    box(O, "Iron", coal, x, y, 3.321, 2.783, 0.25, 0.197)
    for s in (-1, 1):
        u = x + 0.661 * s
        pane(O, "Glass", 0xAFBCB9, u, y - 0.076, 1.696, 1.309, 3.187)
        box(O, "Iron", coal, u, y - 0.086, 0.092, 1.322, 0.106, 0.104)
        for i in (-1, 1):
            box(O, "Iron", coal, u + 0.645 * i, y - 0.081, 1.671, 0.054, 0.094, 3.213, 0.006)
        for i in (-2, -1, 1, 2):
            pane(O, "Wall", 0xEAE2D5, u + 0.211 * i, y - 0.081, 1.368, 0.024, 0.024)
        sign(O, "handle", u, y - 0.083, 1.365, 0.189, 0.083)
    box(O, "Iron", silver, x, y - 0.011, 0.051, 2.731, 0.257, 0.029, 0.003)
    pane(O, "Wall", 0x142535, x, y + 0.186, 4.815, 5.479, 2.771)
    box(O, "Iron", coal, x, y - 0.139, 3.308, 0.411, 0.21, 0.132, 0.027)
    # Suspended letters on dark channels, independent of the reflection pane.
    for z, w in ((5.043, 3.237), (4.039, 3.012)):
        box(O, "Iron", soot, x, front - 0.117, z, w, 0.121, 0.087)
    for u in (x - 1.169, x + 1.169):
        box(O, "Iron", soot, u, front - 0.099, 5.099, 0.047, 0.099, 2.157)
    letters(O, "IT tower", x, front - 0.229, 5.056, 3.365, 0.678, milk, 0.068)
    letters(O, "TOKYO", x + 1.185, front - 0.229, 5.569, 0.823, 0.183, milk, 0.026)
    letters(O, "SHOP ＆ CAFE", x, front - 0.231, 4.081, 3.112, 0.343, milk, 0.04)
    box(O, "Twill", 0x675E51, x, y + 0.882, 0.052, 3.72, 1.465, 0.019)
    box(O, "Wall", 0xD3BDA3, x, 13.974, -0.029, 5.538, 15.982, 0.119)
    # Leave the deck over both flights open.
    box(O, "Wall", 0xB39E8C, x, 7.896, 6.19, 5.581, 5.98, 0.226)
    box(O, "Wall", 0xD6BD92, x, 20.869, 5.585, 5.511, 2.674, 0.202)
    wall(O, x - 2.752, x + 2.752, teak, 0, 9.263, 21.984)
    for s in (-1, 1):
        box(O, "Wall", 0xBEA27D, x + 2.688 * s, 15.58, 4.998, 0.142, 12.881, 10.252)
        for i in range(5):
            box(O, "Glow", warm, x + 1.537 * s, 6.054 + i * 0.926, 6.053, 0.779, 0.201, 0.048)
        for a in range(8):
            box(O, "Iron", 0x694629, x + 2.612 * s, 9.509 + a * 1.61, 4.716, 0.022, 0.017, 9.587)
        instance("Escalator to 2F", O.at(x + 0.736 * s, 9.846), lambda: escalator(O))
    plaque(O, "exits", x, 8.427, 3.987, 2.684, 0.372, "Lit", soot)
    for u in (x - 1.077, x + 1.077):
        rod(O, "Iron", soot, (u, 8.445, 4.144), (u, 8.445, 6.084), 0.011, 6)
    for y in (6.694, 8.979):
        source(O, x, y, 5.782, (x, y, 0.161), 231, 3.04, (1, 0.841, 0.603))


def cellar():
    section("06  Corner grocery · illuminated lettering and deli cases")
    x1, x2 = 17.29, 32.182
    wall(O, x1, 31.628, 0x724126, 0.048, 5.413, 14.895, 0.181, "Oak")
    box(O, "Wall", 0xCAA478, 24.518, 9.978, -0.04, 15.071, 10.203, 0.146)
    box(O, "Wall", 0xCFAB87, 24.525, 9.959, 5.833, 15.279, 10.244, 0.628)
    box(O, "Oak", teak, 17.407, 11.797, 2.775, 0.18, 6.302, 5.65)
    for i in range(7):
        x = 18.016 + 2.073 * i
        for j in range(4):
            y = 6.19 + 2.26 * j
            light(O, x, y, 5.517, 51 if not i % 2 else 0, warm, 0.106)
        box(O, "Wall", 0x654A36, x, 9.97, 5.503, 0.012, 10.159, 0.035)
    f = O.at(17.868, 7.653)
    # A dark wooden transom, faces of brass letters and a suspended menu.
    box(f, "Oak", 0x8D6346, 5.799, 0.132, 3.638, 11.712, 0.293, 1.308, 0.012)
    for i in range(15):
        box(f, "Oak", 0x5C3825, 0.841 * i, 0.087, 4.855, 0.023, 0.053, 1.329)
    letters(f, "成城石井", 6.113, -0.09, 3.683, 2.628, 0.591, milk, 0.062)
    sign(f, "seijo", 3.238, -0.024, 3.657, 2.74, 0.398, "Lit")
    for j in range(6):
        light(f, j * 1.864 + 1.083, 0.069, 2.979, 24)
    for i in range(3):
        u = 18.188 + 2.273 * i
        # Two hangers keep the printed panel square. Its lower return
        # clears a customer's head and no wire protrudes below it.
        for anchor in (u - 0.216, u + 0.216):
            rod(O, "Iron", soot, (anchor, 6.145, 3.241), (anchor, 6.145, 5.588), 0.009, 6)
        plaque(O, "signage", u, 6.116, 2.761, 0.642, 1.027, "Lit", teak)
    # A strip is frosted up to the back of the cabinets. Retain a sightline
    # down each end aisle; this is not a second entrance from outside.
    pane(O, "Wall", 0x868176, 24.675, 5.054, 0.681, 7.987, 1.12)
    for i in range(6):
        x = 17.898 + i * 2.079
        box(O, "Oak", teak, x + 0.952, 14.277, 1.516, 2.043, 1.081, 2.966)
        for j in range(5):
            z = 0.438 + j * 0.468
            box(O, "Oak", cedar, x + 0.943, 13.572, z, 2.054, 0.412, 0.041)
            box(O, "Glow", warm, x + 0.943, 13.454, z - 0.032, 1.916, 0.018, 0.014)
            for k in range(7):
                u = x + 0.276 * k + 0.126
                c = rng.choice([0xD9C9AE, 0x714730, 0x615E3B, 0x822A25])
                h = rng.uniform(0.26, 0.388)
                # The underside sits flush on the shelf and the rear
                # face enters the oak back by 6 mm. Retain both returns,
                # the top and the raised seal on every carton.
                casing(O, "Wall", c, u, 13.597, z + 0.0205 + h / 2, 0.233, 0.292, h, (1, 2, 3, 5))
                pane(O, "Wall", milk, u, 13.45, z + 0.188, 0.142, 0.127)
                casing(O, "Wall", c, u, 13.597, z + 0.036 + h, 0.207, 0.036, 0.031, (1, 2, 3, 5))
                if k % 2 == 0:
                    sign(O, "tid" + str((k + j + i) % 3), u, 13.363, z, 0.138, 0.046, "Tag")
    wall(O, 20.135, 30.346, teak, 2.952, 3.813, 13.439, 0.675, "Oak")
    plaque(O, "fresh", 23.177, 13.397, 3.447, 5.927, 0.639, "Lit", teak)
    plaque(O, "meals", 28.342, 13.396, 3.447, 3.91, 0.639, "Lit", teak)

    # The street-facing window looks over the cabinets into the store.
    # Three packs have different footprints and rims. Keep a price rail
    # along each shelf, not individual price planes in mid-air.
    def deli_pack(t):
        if t == 0:
            turn(O, "Lacquer", 0x493325, 0, 0, 0, [(0.074, 0), (0.112, 0.069)], 9, False)
            turn(O, "Object", 0x839636, 0, 0, 0.061, [(0.106, 0), (0.099, 0.017)], 9)
            for k in range(4):
                a = k * pi / 2
                rod(
                    O,
                    "Object",
                    [0xCC6225, 0x6B973F, 0xF2D2A7, 0x873E29][k],
                    (0.052 * cos(a), 0.052 * sin(a), 0.068),
                    (0.059 * cos(a), 0.059 * sin(a), 0.099),
                    0.041,
                    6,
                )
            turn(O, "Case", 0xC5CED2, 0, 0, 0.069, [(0.114, 0), (0.106, 0.044), (0.086, 0.057)], 10)
            box(O, "Wall", milk, 0, -0.01, 0.129, 0.078, 0.109, 0.005)
            box(O, "Wall", 0x903C25, 0, -0.047, 0.133, 0.075, 0.021, 0.003)
        elif t == 2:
            box(O, "Lacquer", 0x402626, 0, 0, 0.027, 0.235, 0.297, 0.054, 0.006)
            for s in [-1, 1]:
                box(O, "Object", 0xF1DCBF if s == -1 else 0x89A755, s * 0.053, 0, 0.064, 0.102, 0.283, 0.03)
            for j in range(4):
                box(O, "Object", 0x964323, 0.051, -0.104 + 0.067 * j, 0.087, 0.079, 0.052, 0.024)
            box(O, "Case", 0xCCDFD6, 0, 0, 0.088, 0.228, 0.286, 0.044)
            box(O, "Wall", milk, 0, 0.049, 0.112, 0.231, 0.063, 0.006)
            box(O, "Wall", 0x793829, 0.022, 0.039, 0.116, 0.136, 0.024, 0.002)
        else:
            for side in (-1, 1):
                for j in range(2):
                    x = side * 0.06
                    y = -0.068 + j * 0.121
                    c = 0xC6723A if t == 1 else (0xAC375A if j else 0xE89E3F)
                    # A tapered terrine with clip-on lid. The turned bottom
                    # sits on the shelf, the lid closes the cup; no inner
                    # coplanar caps behind the opaque label.
                    turn(O, "Object", c, x, y, 0, [(0.04, 0), (0.054, 0.093)], 8, False)
                    ringv = [
                        O(x + r * sin(k * pi / 4), y - r * cos(k * pi / 4), h)
                        for r, h in ((0.058, 0.093), (0.056, 0.109))
                        for k in range(8)
                    ]
                    add(
                        "Case",
                        0xD9E7E3,
                        ringv,
                        [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)] + [tuple(range(8, 16))],
                    )
                    band = [
                        O(x + u, y + d, h)
                        for h, d in ((0.014, -0.045), (0.109, -0.059), (0.111, 0.054))
                        for u in (-0.025, 0.025)
                    ]
                    add("Wall", milk, band, [(0, 1, 3, 2), (2, 3, 5, 4)])
                    pane(O, "Object", 0x811F35, x, y - 0.056, 0.054, 0.043, 0.018, -0.143)

    for i, x in enumerate((20.14, 24.067, 27.989)):
        wall(O, x - 1.411, x + 1.411, 0x4C3024, 0.026, 1.055, 7.692, 1.275, "Oak")
        box(O, "Iron", soot, x, 8.684, 1.531, 2.808, 0.598, 0.993)
        # The back of each case is covered, with a separate vent plinth.
        box(O, "Iron", silver, x, 7.687, 0.225, 2.726, 0.045, 0.279)
        for k in range(6):
            box(O, "Iron", soot, x, 7.662, 0.133 + k * 0.04, 2.517, 0.012, 0.016)
        for k in range(3):
            box(O, "Oak", cedar, x - 0.858 + k * 0.858, 7.673, 0.704, 0.848, 0.029, 0.629, 0.007)
        for j in range(3):
            z = 1.073 + j * 0.374
            box(O, "Iron", silver, x, 8.074, z, 2.801, 0.683, 0.047)
            box(O, "Glow", warm, x, 7.764, z - 0.029, 2.686, 0.023, 0.024)
            box(O, "Iron", soot, x, 7.721, z, 2.708, 0.03, 0.079)
            for k in range(10):
                t = (j + k // 5 + i) % 4
                u = x - 1.211 + k * 0.272
                if (k + 2 * j + i * 7) % 13 == 0:
                    continue
                instance(
                    "Deli " + str(t),
                    O.at(u, 7.922 + 0.014 * sin(j + 5 * k), 0.033 * cos(k + i), z + 0.0235),
                    lambda: deli_pack(t),
                )
            for side in [-1, 1]:
                u = x + 0.664 * side
                t = (j + i + (1 if side > 0 else 0)) % 4
                plaque(O, "deli" + str(t), u, 7.683, z, 0.198, 0.075, "Tag", silver, 0.027, 0.006)
        for u in (x - 1.381, x + 1.381):
            box(O, "Iron", silver, u, 8.04, 1.558, 0.053, 0.725, 1.037)
        pane(O, "Case", 0xCCDBE0, x, 7.661, 1.563, 2.723, 0.946)
        box(O, "Iron", soot, x, 8.056, 2.097, 2.833, 0.847, 0.116)
        box(O, "Glow", warm, x, 7.727, 2.033, 2.729, 0.042, 0.018)
        for k in [-1, 1]:
            box(O, "Iron", silver, x + k * 0.03, 7.627, 1.577, 0.018, 0.043, 0.812)
            box(O, "Iron", soot, x + k * 0.03, 7.607, 1.572, 0.03, 0.042, 0.246, 0.005)
        if i == 1:
            for s in [-1, 1]:
                box(O, "Iron", silver, x + 1.132 * s, 8.066, 2.19, 0.042, 0.056, 0.21)

    # Bent labels use the same angular steps as the bottle body so the
    # paper follows the shoulder even from oblique angles after packing.
    def bottle(t):
        radius = (0.041, 0.039, 0.043, 0.04)[t]
        shoulder = (0.216, 0.192, 0.176, 0.225)[t]
        glass = (0x1E3925, 0x52271A, 0x3E4C24, 0x3A171A)[t]
        foil = (0x7C2022, 0x261E21, 0xBC9551, 0x502A20)[t]
        turn(
            O,
            "Lacquer",
            glass,
            0,
            0,
            0,
            [
                (radius - 0.005, 0),
                (radius, 0.01),
                (radius, shoulder),
                (radius - 0.007, shoulder + 0.015),
                (0.014, 0.269),
                # The opaque collar closes the neck. No hidden ring
                # inside it, nor duplicate faces touching the oak base.
                (0.014, 0.275),
            ],
            10,
            False,
        )
        turn(O, "Iron", foil, 0, 0, 0.274, [(0.016, 0), (0.016, 0.04)], 8)
        turn(O, "Iron", brass, 0, 0, 0.303, [(0.018, 0), (0.018, 0.006)], 8, False)
        h = (0.108, 0.087, 0.111, 0.098)[t]
        r = radius + 0.004
        grid(
            "Tag",
            0xFFFFFF,
            4,
            1,
            lambda u, v: (
                r * sin((u - 0.5) * 0.8 * pi),
                -r * cos((u - 0.5) * 0.8 * pi),
                0.103 + h * (v - 0.5),
            ),
            "bottle" + str(t),
            smooth=True,
        )

    # The two oak islands have their own feet and price clips. The lower
    # course supports the upper riser across its full depth. No card bridges
    # the gap between islands. Exact stock and shelf spacing are inferred.
    stock = Random(3064)
    for j in range(2):
        x = 30.315 + j * 1.263
        box(O, "Iron", soot, x, 6.266, 0.104, 1.048, 0.747, 0.151)
        box(O, "Oak", 0x694027, x, 6.266, 0.638, 1.125, 0.823, 0.997, 0.012)
        for s in (-1, 1):
            u = x + s * 0.274
            box(O, "Oak", 0x754429, u, 5.844, 0.632, 0.538, 0.028, 0.924, 0.006)
            box(O, "Iron", brass, u - s * 0.192, 5.82, 0.83, 0.093, 0.024, 0.019, 0.005)
        box(O, "Oak", teak, x, 6.459, 1.269, 1.081, 0.378, 0.281)
        box(O, "Iron", brass, x, 6.262, 1.373, 1.062, 0.025, 0.013)
        for k in range(2):
            z = 1.153 + k * 0.284
            box(O, "Oak", cedar, x, 6.066 + 0.39 * k, z, 1.113, 0.397, 0.057, 0.008)
            # Raised edges on the side and a slim strip along the front.
            for s in (-1, 1):
                box(O, "Oak", teak, x + s * 0.539, 6.066 + 0.39 * k, z + 0.052, 0.029, 0.391, 0.067)
            box(O, "Iron", brass, x, 5.884 + 0.39 * k, z + 0.041, 1.068, 0.017, 0.039)
            for i in range(8):
                if (j, k, i) in ((0, 1, 5), (1, 0, 2), (1, 0, 7)):
                    continue
                t = (i // 3 + j + 2 * k) % 4
                u = x + (i - 3.5) * 0.127 + stock.uniform(-0.006, 0.006)
                y = 5.991 + 0.389 * k + stock.uniform(-0.018, 0.018)
                for row in range(2 if not k and i in (1, 2, 3, 6) else 1):
                    instance(
                        "Glass bottles " + str(t),
                        O.at(u, y + row * 0.14, stock.uniform(-0.32, 0.24), z + 0.0285),
                        lambda: bottle(t),
                        (1, 1, (1, 0.956, 1.013, 1.054)[t]),
                    )
        for i in range(3):
            u = x + (i - 1) * 0.358
            plaque(O, "tid" + str((i + j) % 3), u, 5.792, 1.036, 0.214, 0.137, "Print", brass, 0.044, 0.007)
        # A stem belongs to the same piece of furniture as the sign.
        for i in range(2 - j):
            u = x + ((i - 0.5) * 0.512 if not j else 0.07)
            plaque(O, "tid" + str(i + j * 2), u, 6.582, 1.913, 0.313, 0.202, "Print", soot, 0.022, 0.008)
            rod(O, "Iron", brass, (u, 6.597, 1.429), (u, 6.597, 1.818), 0.009, 6)

    # Close the splayed corner. The old two orthogonal floor plates
    # left a wedge of open sky behind the wine bay at oblique angles.
    # Abut the north-wall display at 5.285 m from that pavement.
    e1 = north(2 * nw / 7 + 0.724, 5.29)
    r = 31.692
    bb = north(2 * nw / 7 + 0.747, 0.68)
    polygon = [(r, front + 0.017), (right, front + 0.017), bb[:2], e1[:2], (r, 14.946)]
    for height, col in [(0.021, 0xB4906D), (5.831, 0xB8A78E)]:
        add("Wall", col, [O(x, y, height) for x, y in polygon], [(0, 1, 2, 3, 4)])
    # The first north shop window folds inwards at the end of Seijo.
    wall(north, 2 * nw / 7 + 0.262, 2 * nw / 7 + 0.534, teak, 0.012, 6.207, 0.634, 5.253, "Oak")
    dx, dy = e1[0] - 0.024 - 31.424, e1[1] - 0.116 - 14.876
    wall(
        O.at(31.424, 14.876, atan2(dy, dx)),
        0,
        hypot(dx, dy) + 0.114,
        0x825336,
        0.014,
        6.117,
        0,
        0.162,
        "Oak",
    )
    wall(O, 30.67, 32.211, 0x7A5138, 0.025, 5.795, 14.819, 0.247, "Oak")
    for u in (18.42, 20.604, 23.514, 26.664, 29.523):
        bar(O, "Glow", 0xFFD491, (u, 5.686, 5.51), (u, 13.735, 5.51), 0.046, 0.038)
    # End-of-aisle crates, individual price strips, parcel labels and
    # dark rails keep the case behind the entrance from reading as a wall.
    for i in range(4):
        x = 19.649 + 3.087 * i
        for y in [10.936, 11.493]:
            box(O, "Oak", teak, x, y, 0.504, 2.283, 0.537, 0.914)
            for j in range(3):
                z = 0.962 + j * 0.259
                box(O, "Iron", silver, x, y, z, 2.291, 0.549, 0.036)
                for k in range(9):
                    a = x - 0.998 + 0.247 * k
                    color = [0xF2CC7D, 0x95402D, 0xC89F61, 0xF0D9B3, 0x74834D][(k // 4 + j + 2 * i) % 5]
                    if (k + 3 * j + 5 * i) % 17 == 4:
                        continue
                    box(O, "Wall", color, a, y, z + 0.1185, 0.211, 0.356, 0.201)
                    if y < 11:
                        sign(O, "tid" + str((i + 2 * j) % 3), a, y - 0.184, z + 0.137, 0.173, 0.122, "Tag")
    # A narrower shelf under the northern window, facing the glass.
    f = north.at(10.30, 2.625)
    box(f, "Oak", 0x5B3724, 0.42, 0.01, 0.635, 4.432, 0.711, 1.215)
    for dx in (-1.647, -0.118, 1.318):
        x = dx + 0.661
        box(f, "Oak", cedar, x, 0.014, 1.268, 1.404, 0.739, 0.086)
        for k in range(6):
            t = (k + int(dx) + 2) % 4
            u = x - 0.536 + 0.213 * k
            instance("Glass bottles " + str(t), f.at(u, -0.084, -0.173 + 0.051 * k, 1.311), lambda: bottle(t))
            plaque(f, "tid" + str(t % 3), u, -0.378, 1.172, 0.166, 0.092, "Tag", brass, 0.04, 0.006)

    # The end rack follows the splayed wall. Keep a metre clear between
    # its face and the window island. No bottles in the far bays need a
    # mesh for each label, stopper or shoulder.
    display = north.at(2 * nw / 7 + 0.26, 5.136, -pi / 2)
    wall(display, 0, 3.42, teak, 0.018, 3.4, -0.087, 0.131, "Oak")
    wall(display, 0, 3.42, 0x61201F, 2.744, 3.426, -0.364, 0.307, "Oak", 0.006)
    letters(display, "W I N E", 1.71, -0.377, 3.077, 1.476, 0.307, pearl, 0.032)
    box(display, "Glow", warm, 1.71, -0.335, 2.731, 3.361, 0.022, 0.031)
    for j in range(4):
        box(display, "Oak", cedar, 0.027 + 1.122 * j, -0.217, 1.393, 0.055, 0.38, 2.712)
    for j in range(3):
        x = 0.588 + j * 1.122
        box(display, "Oak", 0x57331F, x, -0.222, 0.297, 1.078, 0.348, 0.539)
        for k in range(5):
            z = 0.563 + k * 0.439
            box(display, "Oak", cedar, x, -0.213, z, 1.087, 0.37, 0.053)
            box(display, "Iron", brass, x, -0.395, z + 0.018, 1.089, 0.012, 0.009)
            for i in range(7):
                if (j * 17 + k * 11 + i) % 23 == 3:
                    continue
                u = x + (i - 3) * 0.146
                t = (j + i // 3 + k % 3) % 4
                c = (0xD6BE84, 0x7C2828, 0x414729, 0x30272C)[t]
                h = (0.349, 0.366, 0.332, 0.388)[t]
                y = -0.212 - stock.uniform(0, 0.04)
                box(display, "Wall", c, u, y, z + 0.026 + h / 2, 0.123, 0.191, h)
                sign(display, "bottle" + str(t), u, y - 0.098, z + 0.207, 0.095, 0.144, "Tag")
            for offset in (-0.23, 0.276):
                sign(display, "tid" + str((j + k) % 3), x + offset, -0.409, z, 0.146, 0.079, "Tag")

    # Restraints along the end gondolas. Tuck the short clips into the shelf.
    for i in range(4):
        u = 19.649 + 3.087 * i
        for h in (0.962, 1.221, 1.48):
            box(O, "Iron", brass, u, 10.657, h + 0.019, 2.293, 0.019, 0.056)
            for j in range(3):
                plaque(
                    O,
                    "tid" + str((i + j) % 3),
                    u + (j - 1) * 0.72,
                    10.622,
                    h + 0.026,
                    0.136,
                    0.074,
                    "Tag",
                    soot,
                    0.027,
                    0.004,
                )
    wall(O, 22.132, 25.976, teak, 2.136, 2.468, 7.998, 0.151, "Oak")
    plaque(O, "meals", 24.056, 7.974, 2.313, 3.484, 0.27, "Lit", soot, 0.055, 0.008)


def returns():
    section("07  Azalea-dori north door · mullions, directory and side lights")
    # Recessed return follows the second survey edge. One interior wraps
    # behind the first glass bays. The office entrance is farther west.
    t = nw / 7
    for i in range(8):
        x = max(0.471, min(nw - 0.482, t * i + 0.306))
        wall(north, x - 0.416, x + 0.416, 0xC9C7C3, -0.212, 6.797, -0.099, 0.923)
        seal(north, x - 0.408, x + 0.408, 0.183, 6.556, -0.101, 0xB1ABA5, 0.815, 1.018)
        wall(north, x - 0.419, x + 0.419, soot, -0.19, 0.136, -0.107, 0.987, "Iron")
    for j in range(1, 7):
        l = corner if j == 1 else t * j + 0.724
        r = t * (j + 1) - 0.117
        if j == 6:
            r = nw - 0.871
        if j == 6:
            # Return glass beside the C4 access. This is not a second
            # independent street entrance, see the public 1F plan.
            storefront(north, l, r, .68, 5)
            continue
        if j != 3:
            storefront(north, l, r, 0.68, 5)
        # Match both cuts. A continuous floor across the two bays would
        # close the B1 opening behind the last glass return of Seijo.
        deck = 3.938 if j in (4, 5) else 7.166
        box(north, "Wall", 0xB3A389, (l + r) * 0.5, deck / 2 - .052, -.114, r - l + .867, deck, .289)
        canopy = 3.886 if j in (4, 5) else 7.126
        box(north, "Iron", silver, (l + r) * 0.5, canopy / 2 - 0.008, 6.154, r - l + 0.92, canopy, 0.11)
        for k in range(3):
            light(north, l + (k + 0.5) * (r - l) / 3, 1.396, 6.083, 43 if j < 5 else 0, warm)
        if j == 1:
            # Window into Seijo, not a second exterior shop.
            # Hang the light box from its casing at both ends. Keep
            # the thin side clear of the sightline down the wine aisle.
            m = (l + r) / 2
            plaque(north, "fresh", m, 1.335, 3.218, 3.247, 0.463, "Lit", teak)
            for x in (m - 1.318, m + 1.318):
                rod(north, "Iron", soot, (x, 1.361, 3.404), (x, 1.361, 6.117), 0.012)
                box(north, "Iron", coal, x, 1.361, 6.086, 0.124, 0.122, 0.049)
        if j == 5:
            # The office core starts behind the last two piers.
            wall(north, l, r, 0x363A40, .002, 6.125, .941, .063, "Iron")
            for u in range(14):
                box(north,"Iron",soot,l+.19+u*(r-l-.38)/13,.794,3.304,.052,.166,5.881)
        if j in (2, 4):
            # Move the complete western display together. Its timber
            # back, boxes and shelf labels stay on the shop side of the lift.
            fixture = north.at(0, -1.696) if j == 4 else north
            wall(fixture, l - 0.482, r + 0.432, 0x916643, 0.047, 6.195, 5.285, 0.147, "Oak")
            m = (l + r) / 2
            box(fixture, "Oak", teak, m, 4.777, 0.224, r - l - 0.096, 1.048, 0.396)
            for i in range(4):
                u = l + 0.052 + i * (r - l - 0.104) / 3
                box(fixture, "Oak", teak, u, 4.711, 1.566, 0.065, 1.168, 3.07)
            for h, z in enumerate((0.455, 1.131, 1.808, 2.485)):
                box(fixture, "Oak", 0x573119, m, 4.696, z, r - l - 0.047, 1.209, 0.087)
                for k in range(15):
                    x = l + (0.5 + k) * (r - l) / 15
                    group = (k // 3 + j + 2 * h) % 4
                    c = [0xE7DABF, 0x744427, 0xB1845B, 0x49502C][group]
                    height = [0.324, 0.432, 0.27, 0.386][group]
                    y = 4.33 + 0.047 * ((k * 13 + j + h) % 3)
                    casing(fixture, "Wall", c, x, y, z + 0.0435 + height / 2, 0.242, 0.271, height, (1, 2, 3, 4, 5))
                    pane(fixture, "Wall", pearl, x, y - 0.14, z + 0.199, 0.156, 0.148)
                    if k % 3 == 1:
                        sign(fixture, "tid" + str(group % 3), x, 4.086, z, 0.143, 0.079, "Tag")
            for i in (l + 0.743, r - 0.718):
                plaque(north, "signage", i, 1.043, 2.384, 0.832, 1.384, "Print", soot)
                for x in (i - 0.291, i + 0.291):
                    rod(north, "Iron", soot, (x, 1.068, 3.058), (x, 1.068, 6.125), 0.009, 6)
        if j == 3:
            m = (l + r) / 2
            storefront(north, l, r, 1.143, 4)
            box(north, "Wall", soot, m, 1.099, 2.762, r - l, 0.276, 0.237)
            for u in (l, r):
                box(north, "Wall", 0xBBB5A7, u, 4.268, 3.093, 0.17, 8.316, 6.366)
            for u in (m - 0.139, m + 0.139):
                rod(north, "Iron", silver, (u, 0.941, 0.83), (u, 0.941, 1.731), 0.019)
                for h in (0.89, 1.66):
                    rod(north, "Iron", silver, (u, 0.931, h), (u, 1.162, h), 0.018)
            plaque(north, "entrance", m, 0.884, 3.257, 2.481, 0.342, "Lit", soot, 0.158)
            # Keep a free, continuous sight line through the airlock to
            # the main concourse. Only side panels carry directory signs.
            box(north,"Wall",0xAF9B82,m,9.496,-.094,r-l,4.962,.244)
            box(north,"Iron",soot,m,9.53,6.135,r-l,4.972,.179)
            wall(north,l,r,0x74614B,.022,6.255,11.975,.17,"Oak")
            for u in (l+.611,r-.611):
                wall(north,u-.559,u+.559,0x9A765B,.028,6.27,5.74,.465,"Oak")
                plaque(north,"floor",u,5.65,1.387,.938,1.573,"Lit",soot,.108)
                light(north,u,8.31,5.957,27,warm)
            plaque(north,"call",m,11.889,2.332,3.056,.582,"Lit")
            for u in (l+1.316,r-1.316):
                box(north, "Iron", 0x928F87, u, 5.864, 1.237, 0.682, 0.179, 2.479)
            box(north, "Twill", 0x584535, m, 2.281, 0.041, 3.151, 1.654, 0.017)
    # Ground line running past the Kinko's return, service doors and core.
    for side in (2, 3):
        f, w = frame(side)
        span = w + left / 0.654 if side == 2 else w
        wall(f, 0, span, 0xA8A7A4, -0.223, 6.625, 0.036, 0.357)
        seal(f, 0, span, 0.189, 6.405, 0.032, 0x827F79, 1.127, 1.095)
        if side == 3:
            for x in (13.193, 23.436, w - 9.322):
                vent(f, x, 0.021, 2.627, 4.834, 3.704, 17)
        if side == 2:
            for u in (1.355, 4.733):
                box(f, "Iron", 0x514D4A, u, 0.026, 1.334, 1.792, 0.091, 2.794)
                for s in (-1, 1):
                    pane(f, "Iron", 0x88837C, u + s * 0.428, -0.023, 1.343, 0.825, 2.677)
                    rod(
                        f,
                        "Iron",
                        soot,
                        (u + s * 0.112, -0.066, 1.014),
                        (u + s * 0.112, -0.066, 1.489),
                        0.021,
                        8,
                    )
            plaque(f, "charge", 2.714, -0.053, 3.151, 1.376, 0.531, "Print", soot)
    west_entry(*frame(4), north, nw, soffit)
    # Plate direction determines the intersection, so there is no reveal gap.
    wall(O, left - 0.041, left + 0.212, soot, -0.199, 6.354, front - 0.029, 0.29, "Iron")


outlines.update(json.loads((output / "type-tower.json").read_text()))
stairwell = well(frame(4)[0])
high()
cladding()
foyer()
from city_bakery import bakery

bakery(left, front)
cellar()
returns()
views = {
    "well": (frame(4)[0](5.08,-1.75,1.601), frame(4)[0](8.775,10.283,3.437), 56),
    "service": (frame(4)[0](10.283,-4.971,1.649),frame(4)[0](16.759,.084,1.901),51),
    "drive": (frame(4)[0](19.644,-8.965,1.66),frame(4)[0](24.702,0.412,2.422),63),
    "lobby": (frame(4)[0](2.611,-2.648,1.562),frame(4)[0](4.754,4.723,2.477),66),
    "west": (frame(4)[0](7.241,-12.46,1.633), frame(4)[0](6.187,.242,3.519), 63),
    "azalea": (north(32.61,-10.86,1.644), north(25.63,.881,3.077), 75),
    "front": ((19.475, -27.876, 4.119), (14.675, 4.281, 8.123), 54),
    "detail": ((8.265, -4.698, 1.712), (14.936, 4.895, 2.389), 48),
    "wine": ((28.744, 3.314, 1.61), (30.621, 6.178, 1.408), 49),
    "office": ((69.7, -90.86, 18), (27.961, 15, 60.013), 73),
    "pastries": ((3.694, 7.164, 1.586), (4.28, 9.378, 1.159), 51),
    "dairy": ((23.824, 5.563, 1.589), (24.254, 8.066, 1.345), 52),
    "tables": ((4.327, 0.352, 1.617), (3.976, 8.74, 1.639), 53),
}
