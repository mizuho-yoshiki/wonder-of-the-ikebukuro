"""Street details scaled to the clear width of the opening.
Model the folded edge of a menu, fixings and cutlery, not just the print."""

from math import pi, cos, sin
from architecture import steel, alu
from model import box, ellipse, rod, path, ring, bar, turn, sign, grid

iron = 0x373232
soot = 0x282524
brass = 0xAD8757
paper = 0xF2E3C1
rust = 0x784333
cream = 0xDED1B8
cedar = 0x824B30


def hours(f, x, y, z, w, h):
    # Separate faces on the same backing. The second slip rolls down
    # over the first using the actual tenant clock in frontGallery.
    box(f, "Oak", cedar, x, y + 0.018, z, w + 0.014, 0.028, h + 0.021, 0.004)
    # Small rear fasteners pin it to the glass or timber.
    for s in (-1, 1):
        rod(
            f,
            "Iron",
            iron,
            (x + s * w * 0.35, y + 0.027, z + h * 0.371),
            (x + s * w * 0.35, y + 0.079, z + h * 0.371),
            0.008,
            8,
        )
    sign(f, "open", x, y, z, w, h)
    sign(f, "closed", x, y - 0.006, z, w + 0.006, h + 0.006, "Shut_Print")
    for u in (-1, 1):
        rod(
            f,
            "Iron",
            brass,
            (x + u * (w * 0.5 + 0.011), y - 0.014, z + h * 0.5 + 0.008),
            (x + u * (w * 0.5 - 0.008), y - 0.014, z + h * 0.5 + 0.008),
            0.009,
            9,
        )
    bar(
        f,
        "Iron",
        iron,
        (x - w * 0.5, y - 0.013, z + h * 0.5 + 0.008),
        (x + w * 0.5, y - 0.013, z + h * 0.5 + 0.008),
        0.015,
    )


def a_board(f, w, h, key="chalk", wood=0x503629, role="Print"):
    """Both pairs of feet sit on z=0, pitches follow the same hinge."""
    tilt = 0.184
    t = sin(tilt)
    c = cos(tilt)
    for side in (-1, 1):
        at = f.at(0, 0, 0 if side < 0 else pi)
        for x in (-w / 2 + 0.024, w / 2 - 0.024):
            bar(at, "Oak", wood, (x, -t * h - 0.018, 0.001), (x, -0.017, c * h), 0.036)
        box(at, "Oak", wood, 0, -0.032, c * h, w, 0.037, 0.059, 0.004)
        height = h - 0.211
        z = (c * h + 0.132) * 0.5
        y = -(h * 0.5 - 0.067) * t - 0.014
        box(at, "Oak", wood, 0, y, z, w - 0.024, 0.039, height + 0.042, 0.005, -tilt)
        sign(at, key, 0, y - 0.021 * c, z + 0.021 * t, w - 0.052, height, role, -tilt)
    for d in (-1, 1):
        x = (w / 2 - 0.015) * d
        rod(f, "Iron", steel, (x, 0, h * c), (w * 0.5 * d, 0, h * c), 0.012)
        box(f, "Iron", steel, x, 0, 0.189, 0.014, 2 * t * (h - 0.178), 0.017)


def lantern(f, x, y, z, r, h, top, art=None, tint=0xFFBB55):
    bottom = z - h / 2
    rod(f, "Iron", iron, (x, y, z + 0.48 * h), (x, y, top), 0.009)
    profile = [
        (0.64, 0.0),
        (0.69, 0.058),
        (0.89, 0.117),
        (0.987, 0.211),
        (1, 0.502),
        (0.989, 0.796),
        (0.88, 0.902),
        (0.72, 0.956),
        (0.63, 1),
    ]
    turn(f, "Glow", tint, x, y, bottom, [(a * r, b * h) for a, b in profile], 18)
    for j in range(13):
        u = (j + 1) / 14
        rad = next(
            (
                r * (a + (c - a) * (u - b) / (d - b))
                for (a, b), (c, d) in zip(profile, profile[1:])
                if b <= u <= d
            )
        )
        ring(f, "Iron", brass, x, y, bottom + u * h, rad, 0.00182, 12)
    for t in (-0.016, h - 0.019):
        turn(f, "Iron", iron, x, y, bottom + t, [(r * 0.7, 0), (r * 0.7, 0.038)], 14)
    if art:
        grid(
            "Lit",
            0xFFFFFF,
            14,
            2,
            lambda a, b: f(
                x + 1.031 * r * sin((a - 0.5) * 1.43),
                y - 1.031 * r * cos((a - 0.5) * 1.43),
                z + h * (b - 0.5) * 0.531,
            ),
            art,
        )


def exhaust(f, x, y, z, top, r=0.119, small=6):
    rod(f, "Iron", steel, (x, y, z), (x, y, top), r, 14)
    for i in range(small):
        t = z + (top - z) * (i + 0.5) / small
        rod(f, "Iron", 0x807974, (x, y, t - 0.008), (x, y, t + 0.009), r + 0.009, 14)


def table_set(f, garnish=False):
    """Service items live at a table corner. All containers stay in reach."""
    box(f, "Oak", 0x63351D, 0, 0, 0.011, 0.301, 0.158, 0.022, 0.004)
    for i, color in enumerate([0x562D23, 0xDAC098]):
        x = -0.095 + 0.094 * i
        turn(f, "Lacquer", color, x, 0, 0.022, [(0.033, 0), (0.037, 0.086), (0.023, 0.129)], 10)
        turn(f, "Iron", iron if i else 0x922619, x, 0, 0.149, [(0.023, 0), (0.023, 0.029)], 10)
        if garnish:
            box(f, "Iron", steel, x, -0.023, 0.165, 0.012, 0.029, 0.013)
    turn(f, "Iron", iron, 0.094, 0, 0.022, [(0.044, 0), (0.043, 0.139)], 10)
    for i in range(14):
        rod(
            f,
            "Object",
            0xE7C98B,
            (0.068 + 0.011 * (i % 5), -0.017 + 0.015 * (i // 5), 0.127),
            (0.06 + 0.017 * (i % 5), -0.032 + 0.025 * (i // 5), 0.229 + 0.008 * (i % 3)),
            0.0038,
            5,
        )
    box(f, "Iron", steel, 0.012, 0.083, 0.053, 0.117, 0.038, 0.103)
    box(f, "Object", paper, 0.011, 0.082, 0.147, 0.186, 0.015, 0.197, 0.004, 0.085)
    sign(f, "list", 0.011, 0.073, 0.147, 0.169, 0.181, "Print", 0.085)


def spotlight(f, x, wall, height, dy=0.4):
    box(f, "Iron", iron, x, wall - 0.023, height, 0.092, 0.059, 0.165, 0.007)
    rod(f, "Iron", steel, (x, wall - 0.035, height), (x, wall - dy, height + 0.137), 0.016, 9)
    bar(f, "Iron", iron, (x, wall - dy, height + 0.123), (x, wall - dy, height + 0.009), 0.031)
    box(f, "Iron", iron, x, wall - dy, height + 0.021, 0.187, 0.141, 0.085, 0.014, -0.407)
    box(f, "Glow", paper, x, wall - dy + 0.019, height - 0.022, 0.159, 0.117, 0.012, 0.002, -0.407)
