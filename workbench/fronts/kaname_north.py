"""Fittings for the northern frontage of Kaname-dori, authored in metres."""

import json
from model import (
    add,
    box,
    outlines,
    output,
    pane,
    ring,
    rod,
    sign,
    turn,
)

BLACK = 0x272321
CHROME = 0xB7B6AD
MILK = 0xE8E0D2


def typeface(name):
    outlines.update(json.loads((output / ("type-" + name + ".json")).read_text()))


def lip(f, x, y, z, w, h, c, role="Iron", depth=0.042, t=0.02):
    """A raised rectangular moulding around a plate. y is the outside edge."""
    for s in [-1, 1]:
        box(f, role, c, x, y + depth * 0.5, z + s * (h - t) / 2, w, depth, t)
        box(f, role, c, x + s * (w - t) / 2, y + depth * 0.5, z, t, depth, h - 2 * t)


def bowl(f, x, y, z, colour, r=0.121, h=0.077, broth=None, trim=None, n=16):
    """Open lacquer or ceramic bowl. z is the resting surface."""
    rev = [(0.35, 0), (0.38, 0.1), (0.71, 0.32), (0.94, 0.77), (1, 1), (0.94, 1), (0.86, 0.73)]
    if broth is None:
        rev += [(0.65, 0.39), (0.3, 0.21)]
    turn(f, "Lacquer", colour, x, y, z, [(a * r, b * h) for a, b in rev], n)
    if broth is not None:
        rod(f, "Lacquer", broth, (x, y, z + 0.73 * h), (x, y, z + 0.81 * h), 0.90 * r, n)
    if trim is not None:
        ring(f, "Lacquer", trim, x, y, z + 0.84 * h, 0.967 * r, 0.024 * r, n)


def bottle(f, x, y, z, colour, paper, cap, r=0.042, h=0.294, n=9):
    prof = [(0.962, 0), (1, 0.065), (1, 0.61), (0.94, 0.705), (0.43, 0.771), (0.386, 0.956)]
    turn(f, "Lacquer", colour, x, y, z, [(a * r, b * h) for a, b in prof], n)
    turn(f, "Lacquer", cap, x, y, z, [(0.462 * r, 0.89 * h), (0.45 * r, h)], n)
    if paper:
        turn(f, "Wall", paper, x, y, z, [(r + 0.001, 0.163 * h), (r + 0.001, 0.498 * h)], n, False)
        pane(f, "Wall", colour, x, y - r - 0.003, z + 0.343 * h, 0.51 * r, 0.136 * h)


def caddy(f, x, y, z, colour=0x722C1C):
    """Folded napkins on a table-top menu holder."""
    box(f, "Lacquer", colour, x, y, z + 0.042, 0.146, 0.071, 0.084)
    for i in range(4):
        box(
            f,
            "Wall",
            [MILK, 0xDCD6C3][i % 2],
            x,
            y + 0.008 * (i - 1.5),
            z + 0.096,
            0.128 - 0.003 * (i % 2),
            0.008,
            0.091 - 0.002 * i,
            pitch=-0.024 * i,
        )
    box(f, "Iron", BLACK, x, y - 0.032, z + 0.066, 0.152, 0.013, 0.018)


def downspot(f, x, y, z, r=0.072, shell=BLACK, colour=0xFFE0BA):
    """Downlight on an arm from a vertical face. Keep the reflector visible."""
    rod(f, "Iron", shell, (x, 0.061, z + 0.04), (x, y + 0.043, z + 0.111), 0.016, 6)
    rod(f, "Iron", shell, (x, y + 0.043, z + 0.111), (x, y, z), 0.029, 8)
    rod(f, "Iron", shell, (x, y, z + 0.06), (x, y + 0.062, z - 0.032), 0.042, 9, r)
    rod(f, "Glow", colour, (x, y + 0.06, z - 0.031), (x, y + 0.065, z - 0.036), 0.87 * r, 9)


def metal_stand(f, x, y, name, w=0.45, h=0.63, z=1.03, trim=CHROME, role="Print"):
    """Grounded T-base menu board with a rim round the printed insert."""
    box(f, "Iron", trim, x, y, 0.05, w + 0.065, 0.044, 0.039)
    for s in (-1, 1):
        u = x + s * w * 0.404
        box(f, "Iron", trim, u, y, 0.026, 0.049, 0.291, 0.04, 0.005)
        for side in [-1, 1]:
            box(f, "Wall", BLACK, u, y + side * 0.117, 0.005, 0.046, 0.043, 0.013)
        box(f, "Iron", trim, u, y, z * 0.5, 0.032, 0.032, z)
    box(f, "Iron", trim, x, y - 0.033, z, w, 0.049, h, 0.005)
    lip(f, x, y - 0.069, z, w, h, trim, t=0.012)
    sign(f, name, x, y - 0.061, z, w - 0.021, h - 0.021, role)


def polygon_floor(f, points, floor, ceiling, top, ground=0.06, bottom=-0.16):
    """Follow the surveyed returns around a splayed frontage."""
    n = len(points)
    ends = [tuple(range(n - 1, -1, -1)), tuple(range(n, n * 2))]
    sides = [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
    for a, b, c in [(bottom, ground, floor), (top, top + 0.09, ceiling)]:
        add("Wall", c, [f(x, y, z) for z in (a, b) for x, y in points], ends + sides)
