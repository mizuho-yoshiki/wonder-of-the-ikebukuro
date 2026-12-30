"""Fixtures resting on the counter, with the customer at negative depth.

Positions in metres in the Blender frame. Select a surface in the appropriate
master first; keep space to serve on one side and to reach it on the other.
"""

from math import cos, sin, pi
from model import box, path, rod, turn

CARBON, BONE, STEEL, SILICA = 0x252625, 0xF2EDDE, 0xAAA8A4, 0x81B8BA


def receipt(frame, x, d, height, angle=0, tone=BONE, pending=False):
    p = frame.at(x, d, angle, height)
    box(p, "Object", CARBON, 0, 0, 0.009, 0.131, 0.154, 0.018, 0.004)
    box(p, "Object", tone, 0, 0, 0.081, 0.142, 0.169, 0.133, 0.011)
    box(p, "Object", 0xB2ADA3, 0, 0, 0.134, 0.144, 0.17, 0.009, 0.002)
    box(p, "Iron", CARBON, 0, -0.086, 0.113, 0.115, 0.016, 0.028, 0.002)
    box(p, "Object", 0x111312, 0, -0.096, 0.109, 0.082, 0.006, 0.006)
    if pending:
        box(p, "Object", BONE, 0, -0.132, 0.096, 0.076, 0.088, 0.002, 0, 0.302)
    box(p, "Iron", CARBON, 0, -0.085, 0.049, 0.113, 0.011, 0.045, 0.004)
    for k in (-1, 1):
        box(p, "Object", 0x82BB87 if k < 0 else STEEL, 0.031 * k, -0.092, 0.054, 0.034, 0.006, 0.011)


def pinpad(frame, x, d, height, angle=0, tone=CARBON):
    p = frame.at(x, d, angle, height)
    box(p, "Iron", CARBON, 0, 0, 0.009, 0.119, 0.181, 0.018, 0.004)
    box(p, "Object", tone, 0, 0.011, 0.039, 0.127, 0.183, 0.067, 0.01, 0.203)
    box(p, "Object", CARBON, 0, -0.087, 0.028, 0.099, 0.008, 0.008)
    box(p, "Object", SILICA, 0, 0.043, 0.083, 0.097, 0.069, 0.008, 0.001, 0.203)
    for j in range(4):
        v = -0.063 + 0.022 * j
        for k in (-1, 0, 1):
            color = [0xDC6757, BONE, 0x68B373][k + 1] if j == 0 else 0x979D98
            box(p, "Object", color, k * 0.03, v, 0.074 + v * 0.206, 0.025, 0.018, 0.009, 0.002, 0.203)
    for e in (-1, 1):
        box(p, "Iron", 0x383738, 0.062 * e, -0.02, 0.082, 0.007, 0.132, 0.047, 0.002, 0.203)


def handled_trays(frame, x, d, height, count, w=0.362, depth=0.237, c=0x695349):
    # Stacked trays nest into one another. The upper lip is just outside
    # the working face and leaves an actual hollow visible at grazing angles.
    for j in range(count):
        p = frame.at(
            x + 0.0035 * sin(6 * j), d + 0.003 * cos(1.7 * j), 0.015 * sin(j * 3.77), height + j * 0.013
        )
        box(p, "Object", c, 0, 0, 0.005, w, depth, 0.01, 0.004)
        for e in (-1, 1):
            box(p, "Object", c, e * (w / 2 - 0.006), 0, 0.012, 0.012, depth, 0.014, 0.002)
            box(p, "Object", c, 0, e * (depth / 2 - 0.006), 0.012, w - 0.024, 0.012, 0.014, 0.002)


def tong_trough(frame, x, d, height, count, finish=STEEL):
    # Spring end faces the customer. Both jaws touch the perforated base.
    w = 0.117 * count + 0.029
    p = frame.at(x, d, 0, height)
    box(p, "Iron", finish, 0, 0, 0.006, w, 0.317, 0.012, 0.003)
    for side in (-1, 1):
        box(p, "Iron", finish, side * (w / 2 - 0.004), 0, 0.028, 0.008, 0.31, 0.049, 0.002)
        box(p, "Iron", finish, 0, side * 0.154, 0.019, w, 0.009, 0.028, 0.002)
    for j in range(count):
        q = p.at((j - (count - 1) / 2) * 0.116, 0, 0.059 * cos(j * 4.1))
        for h in range(5):
            box(q, "Iron", 0x706862, 0, -0.087 + 0.043 * h, 0.012, 0.098, 0.008, 0.003)
        for side in (-1, 1):
            u = side * 0.034
            path(
                q,
                "Iron",
                0xCFCCC0,
                [
                    (0, -0.128, 0.023),
                    (u * 0.5, -0.115, 0.024),
                    (u * 0.87, 0.045, 0.051),
                    (u, 0.082, 0.047),
                    (u, 0.108, 0.025),
                ],
                0.006,
            )
            box(q, "Iron", 0xB3B0A6, u, 0.115, 0.021, 0.029, 0.049, 0.015, 0.005)
        box(q, "Iron", 0x4C4540, 0, -0.123, 0.019, 0.019, 0.016, 0.013, 0.003)


def water_station(g, x, d, height, tone):
    p = g.at(x, d, 0, height)
    box(p, "Iron", CARBON, 0, 0, 0.013, 0.249, 0.304, 0.026, 0.004)
    box(p, "Iron", tone, 0, 0.055, 0.147, 0.239, 0.187, 0.254, 0.01)
    for j in range(5):
        box(p, "Iron", STEEL, 0, -0.127 + j * 0.017, 0.027, 0.205, 0.008, 0.005)
    box(p, "Object", tone, 0, 0, 0.281, 0.245, 0.278, 0.043, 0.005)
    for e in (-1, 1):
        rod(p, "Iron", STEEL, (0.048 * e, -0.092, 0.229), (0.048 * e, -0.092, 0.263), 0.019, 10)
        box(
            p, "Object", 0xB36750 if e < 0 else 0x527E88, 0.048 * e, -0.123, 0.238, 0.022, 0.061, 0.018, 0.003
        )
    turn(p, "Iron", tone, 0, 0.006, 0.3, [(0.111, 0), (0.118, 0.042), (0.12, 0.198)], 14)
    turn(p, "Iron", CARBON, 0, 0.006, 0.498, [(0.126, 0), (0.126, 0.016), (0.041, 0.028), (0.031, 0.05)], 14)
