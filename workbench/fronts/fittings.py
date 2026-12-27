"""Reusable assemblies in the local coordinates of a measured frontage.
Choose dimensions, tray contents, colour and printed artwork in each shop.
All input positions are metres. Recipes are data, never Python evaluated from JSON.
"""

from math import cos, pi, sin
from architecture import steel, warm
from model import O, box, ellipse, grid, instance, pane, part, ring, rng, rod, shade, sign, turn

# Profiles are pairs of sections (height from floor, radii & rises, sides).
STOOLS = {
    "disc": (
        (0, [(0.17, 0), (0.164, 0.02), (0.03, 0.037), (0.03, 0.508)], 12),
        (0.501, [(0.197, 0), (0.206, 0.034), (0.206, 0.138), (0.185, 0.153)], 16),
    ),
    "footrest": (
        (0, [(0.136, 0.0), (0.148, 0.039), (0.044, 0.069), (0.046, 0.537), (0.09, 0.552)], 14),
        (0.548, [(0.131, 0.0), (0.187, 0.013), (0.176, 0.073), (0.139, 0.089)], 18),
    ),
    "diner": (
        (0, [(0.151, 0.0), (0.059, 0.04), (0.047, 0.399)], 9),
        (0.389, [(0.166, 0), (0.177, 0.036), (0.157, 0.079)], 12),
    ),
}


def stool(f, x, y, z, profile, metal, fabric, seat_role="Object", foot=None, shadow=0):
    stem, cushion = STOOLS[profile] if isinstance(profile, str) else profile
    for role, colour, (rise, outline, sides) in (("Iron", metal, stem), (seat_role, fabric, cushion)):
        turn(f, role, colour, x, y, z + rise, outline, sides)
    if foot is not None:
        ring(f, "Iron", foot, x, y, z + 0.192, 0.159, 0.014, 14)
    if shadow:
        shade(f, x, y, z, shadow, shadow)


def cup_stack(
    f, x, y, z, count, c, step=0.019, profile=((0.035, 0.0), (0.041, 0.039), (0.046, 0.116), (0.043, 0.122))
):
    for i in range(count):
        turn(f, "Object", c, x, y, z + i * step, profile, 12)


# Allow round-off from subtracting decimal heights (metres), never missing clearance.
EPS = 1e-9


def snack_case(f, x, y, levels, colours, pieces=6, width=0.827, depth=0.552, light=warm):
    """Split metal shelves, front glass and a warm strip below the top tray."""
    if (
        len(levels) < 2
        or min(b - a for a, b in zip(levels, levels[1:])) < 0.15 - EPS
        or pieces < 1
        or width < 0.121 * pieces + 0.03 - EPS
        or depth < 0.5
        or not colours
    ):
        raise ValueError("Check tray spacing and footprint")
    mid = (levels[0] + levels[-1]) / 2
    for side in (-1, 1):
        for end in (-1, 1):
            box(
                f,
                "Iron",
                steel,
                x + 0.0025 + side * (width / 2 - 0.015),
                y - 0.001 + end * (depth / 2 - 0.03),
                mid + 0.0145,
                0.029,
                0.032,
                levels[-1] - levels[0] + 0.081,
            )
    for z in levels:
        box(f, "Iron", steel, x, y, z, width, depth, 0.036)
        if z != levels[-1]:
            for i in range(pieces):
                ellipse(
                    f,
                    "Object",
                    rng.choice(colours),
                    x - 0.0065 + (i - (pieces - 1) / 2) * 0.121,
                    y - 0.135 * (depth / 0.552),
                    z + 0.062,
                    0.053,
                    0.095,
                    0.049,
                    7,
                )
        else:
            box(f, "Glow", light, x + 0.002, y - depth / 2 + 0.064, z - 0.024, width - 0.054, 0.037, 0.018)
    pane(
        f,
        "Case",
        0xFAF8EC,
        x + 0.001,
        y - depth / 2 + 0.027,
        mid + 0.0015,
        width - 0.047,
        levels[-1] - levels[0] - 0.023,
    )


def chilled(f, headers, handle, fill=None, heights=(0.365, 0.651, 0.937, 1.223, 1.509, 1.795)):
    """One door per header. The shop fills each tray without controlling cabinet assembly.
    The plinth and enclosed door glass are sized for a 2.18 m cabinet.
    """
    n = len(headers)
    if (
        not n
        or not heights
        or heights[0] < 0.29
        or heights[-1] > 1.85
        or any(b - a < 0.11 - EPS for a, b in zip(heights, heights[1:]))
    ):
        raise ValueError("Check shelf heights")
    length = n * 0.878
    box(f, "Wall", 0xBBB5A8, length / 2, 0.37, 1.082, length + 0.067, 0.562, 2.061)
    box(f, "Iron", 0x797471, length / 2, 0.106, 1.088, length - 0.024, 0.087, 1.844)
    box(f, "Iron", 0xE3DED3, length / 2, 0.01, 0.166, length + 0.029, 0.217, 0.192, 0.007)
    box(f, "Wall", 0xE3DFD7, length / 2, 0.043, 2.071, length + 0.041, 0.31, 0.217, 0.006)
    for j, z in enumerate(heights):
        box(f, "Wall", 0xF3F0E7, length / 2, 0.059, z - 0.017, length, 0.238, 0.034, 0.004)
        box(f, "Iron", 0x928D82, length / 2, -0.052, z - 0.021, length, 0.017, 0.044)
        lamp = heights[j + 1] - 0.027 if j + 1 < len(heights) else 2.054
        box(f, "Glow", 0xFFFBEC, length / 2, -0.052, lamp, length, 0.017, 0.02)
        for i in range(n):
            where = f.at(0.442 + i * 0.876, 0, 0, z)
            if fill is not None:
                fill(i, j, z, where)
    for j in range(n + 1):
        x = j * 0.878
        box(f, "Iron", 0xC0C0B7, x, -0.096, 1.144, 0.027, 0.066, 1.799)
        if j < n:
            box(f, "Iron", handle, x + 0.067, -0.132, 1.033, 0.028, 0.071, 0.492, 0.007)
            sign(f, headers[j], x + 0.441, -0.12, 2.073, 0.771, 0.181, "Lit")
    pane(f, "Case", 0xD7F9EE, length / 2, -0.097, 1.131, length, 1.729)


def gondola(f, end_label, fill=None, tiers=5, *, deck=0xFFF5E5, trim=0xAAA797):
    """Dual-sided island with endcap poster. A bay takes two 1.197 m trays."""
    if tiers not in range(1, 6):
        raise ValueError("Check island height")
    box(f, "Iron", 0x98958D, 1.244, 0.007, 0.79, 2.503, 0.061, 1.464)
    box(f, "Wall", 0xC7C1AB, 1.24, 0.011, 0.134, 2.532, 0.712, 0.177)
    for s in (-1, 1):
        g = f if s == -1 else f.at(2.489, 0, pi)
        for j in range(tiers):
            z = 0.257 + j * 0.251
            box(g, "Wall", deck, 1.236, -0.18, z - 0.019, 2.542, 0.325, 0.039)
            box(g, "Iron", trim, 1.236, -0.34, z - 0.015, 2.543, 0.018, 0.036)
            for i in range(2):
                if fill is not None:
                    fill(i, j, g.at(0.118 + i * 1.197, -0.306, 0, z))
    for j in (0, 2.468):
        box(f, "Wall", 0xF4F2E4, j, 0.004, 0.776, 0.05, 0.695, 1.458)
    sign(f.at(0, 0, -pi / 2), end_label, 0, -0.031, 0.968, 0.611, 0.83)


def sake(f, label, s=1, glass=0x304332, cap=0xDEC08B):
    instance(
        "House sake" if glass == 0x304332 else f"Sake {glass:x}",
        f,
        lambda: part(O, "Sake", "Object", glass, 0, 0, 0),
        s,
    )
    grid(
        "Tag",
        0xFFFFFF,
        7,
        1,
        lambda u, v: f(
            0.048 * s * sin((u - 0.5) * 2.29), -0.048 * s * cos((u - 0.5) * 2.29), s * (0.038 + 0.158 * v)
        ),
        label,
        smooth=True,
    )
    turn(f, "Fine", cap, 0, 0, 0.314 * s, [(0.019 * s, 0), (0.018 * s, 0.038 * s)], 10)


def condiments(g, char, sauces=(0x4F2319, 0xAA1C0F, 0xEEE9D5), sticks=8):
    box(g, "Oak", 0x59321E, 0, 0, 0.021, 0.318, 0.215, 0.039, 0.005)
    for i in (-1, 0, 1):
        turn(
            g,
            "Lacquer",
            sauces[i + 1],
            i * 0.09,
            0.031,
            0.041,
            [(0.034, 0), (0.041, 0.057), (0.036, 0.107), (0.022, 0.134)],
            10,
        )
        rod(g, "Object", char, (i * 0.09, 0.031, 0.167), (i * 0.09, 0.031, 0.195), 0.029, 10)
    turn(g, "Object", char, 0.198, 0.07, 0, [(0.054, 0), (0.06, 0.132)], 14)
    for i in range(sticks):
        rod(
            g,
            "Oak",
            0xE7C485,
            (0.194, 0.065, 0.037),
            (0.223 + 0.041 * cos(i * 1.87), 0.069 + 0.029 * sin(i * 1.87), 0.251 + 0.014 * sin(i)),
            0.004,
            6,
        )
