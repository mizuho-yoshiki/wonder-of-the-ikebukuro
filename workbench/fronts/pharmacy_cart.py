"""WICS street racks. Local zero is under the front rail.

A shallow bottle lane, a pair of peg racks and a wired paper-goods row
use different fittings. Clear the threshold and the folding shutter.
"""

from math import pi, sin
from random import Random
from model import O, box, pane, turn, rod, bar, path, sign, instance
from service_tools import receipt, pinpad

steel, black, linen, jade = 0x99958C, 0x242028, 0xFFF7E4, 0x186B4F
hues = [0x2470A6, 0x62B29B, 0xBE4369, 0x755591, 0xEB9C48, 0x50B9C4, 0xAF8940, 0x81362C, 0x8FBD64, 0xBC7894]


def cleanser(i):
    # A recessed foot and a short pump, mirrored on each refill run.
    body = hues[i]
    turn(
        O,
        "Object",
        body,
        0,
        0,
        0,
        [(0.036, 0), (0.043, 0.008), (0.043, 0.122), (0.039, 0.139), (0.023, 0.148)],
        10,
    )
    turn(O, "Object", linen, 0, 0, 0.148, [(0.022, 0), (0.022, 0.017), (0.010, 0.019), (0.01, 0.042)], 9)
    box(O, "Object", black if i == 7 else linen, 0, -0.012, 0.194, 0.023, 0.061, 0.012, 0.003)
    box(O, "Object", linen, 0, -0.039, 0.187, 0.022, 0.009, 0.011)
    # Wrap three facets around the bottle, shaded bands below the name.
    for k in (-1, 0, 1):
        f = O.at(0, 0, k * 0.628)
        pane(f, "Object", linen, 0, -0.044, 0.079, 0.028, 0.078)
        pane(f, "Object", body, 0, -0.045, 0.056, 0.025, 0.009)
    sign(O, "pack" + str(i), 0, -0.046, 0.086, 0.043, 0.054)


def pouch(i):
    # Gusset, crimped top seal, press-stud and a punched paper hanger.
    c = hues[i]
    box(O, "Object", c, 0, 0.016, 0.077, 0.103, 0.031, 0.144, 0.004)
    box(O, "Object", linen, 0, 0.015, 0.162, 0.104, 0.005, 0.048)
    pane(O, "Object", black, 0, 0.011, 0.175, 0.019, 0.006)
    box(O, "Object", linen, 0, 0.016, 0.006, 0.101, 0.035, 0.012)
    box(O, "Object", c, 0, -0.003, 0.019, 0.106, 0.006, 0.008)


def sale(f, x, z, key, w, h, tilt):
    # Clip each ticket to the rail that carries it, including the long
    # promotional tags. Lower corners can curl out below a steel shelf.
    h0 = z - 0.016
    box(f, "Iron", steel, x, -0.049, h0, 0.058, 0.054, 0.025)
    box(f, "Wall", 0x513D32, x, -0.064, h0, 0.019, 0.024, 0.049, 0.003)
    y = -0.079 - 0.5 * h * sin(tilt)
    mid = h0 - 0.5 * h
    box(f, "Wall", linen, x, y, mid, w, 0.006, h, 0, -tilt)
    sign(f, key, x, y - 0.005, mid, w - 0.006, h - 0.005, "Print", -tilt)
    box(f, "Iron", steel, x, -0.087, h0, 0.063, 0.012, 0.018)


def cart(f, index, h):
    w = 1.10
    rng = Random(index + 3061)
    for side in (-1, 1):
        x = side * 0.526
        for d in (0.049, 0.282):
            rod(f, "Iron", black, (x - 0.019, d, 0.116), (x + 0.019, d, 0.116), 0.052, 9)
            rod(f, "Iron", steel, (x, d, 0.148), (x, d, 0.204), 0.016, 6)
        box(f, "Iron", steel, x, 0.316, (h + 0.194) / 2, 0.036, 0.034, h - 0.194)
        for m in range(11):
            pane(f, "Iron", black, x, 0.297, 0.27 + 0.096 * m, 0.012, 0.026)
    box(f, "Wall", 0x665C4F, 0, 0.184, 0.195, 1.084, 0.3, 0.042)
    box(f, "Iron", 0xB4AD9E, 0, 0.339, (h + 0.2) / 2, w, 0.02, h - 0.172)
    base = 0.223
    pitch = (h - base) / 5
    for k in range(5):
        z = base + pitch * k
        box(f, "Wall", linen, 0, 0.165, z, w, 0.356, 0.023)
        box(f, "Iron", steel, 0, -0.015, z - 0.014, w, 0.034, 0.053)
        for s in (-1, 1):
            x = 0.542 * s
            bar(f, "Iron", steel, (x, 0.002, z + 0.045), (x, 0.305, z + 0.045), 0.009)
            bar(f, "Iron", steel, (x, 0.002, z), (x, 0.002, z + 0.05), 0.011)
        if index in (4, 5) and k >= 1:
            # Wire fingers on the last two bays take flat pouches. Stock
            # is stepped back when the front pack has already been sold.
            for j in range(8):
                x = (j - 3.5) * 0.128
                i = (j // 3 + 2 * k + index) % 10
                hh = z + 0.038 + 0.175
                rod(f, "Iron", steel, (x, 0.337, hh), (x, 0.046, hh), 0.0038, 5)
                rod(f, "Iron", steel, (x, 0.046, hh), (x, 0.043, hh + 0.018), 0.0038, 5)
                for r in range(2 if rng.random() < 0.8 else 1):
                    y = 0.057 + 0.053 * r
                    pack = f.at(x, y, 0, z + 0.038)
                    instance(f"Strung {i}", pack, lambda: pouch(i))
                    # Batch the differently printed faces with the shop signs.
                    sign(pack, "pack" + str(i), 0, -0.003, 0.077, 0.097, 0.133)
        else:
            bar(f, "Iron", steel, (-0.542, 0.002, z + 0.046), (0.542, 0.002, z + 0.046), 0.01)
            bottles = (index + 2 * k) % 5 in (0, 1)
            n = 10 if bottles else [8, 7, 9, 6, 8][(index + 3 * k) % 5]
            for j in range(n):
                x = (j - (n - 1) / 2) * 1.041 / n
                i = ((index + k) % 3 + j // 4) % 3
                if bottles:
                    tint = (1, 5, 7)[i]
                    start = 1 if rng.random() < 0.09 else 0
                    for r in range(start, 2):
                        y = 0.076 + r * 0.103 + rng.uniform(0, 0.006)
                        instance(
                            f"Pump {tint}",
                            f.at(x, y, rng.uniform(-0.253, 0.253), z + 0.012),
                            lambda: cleanser(tint),
                        )
                else:
                    i = (index * 3 + k + j // 3) % 10
                    t = min(pitch - 0.062, (0.206, 0.155, 0.173, 0.132, 0.227)[(i + index) % 5])
                    width = 1.021 / n - 0.005
                    # A few rear boxes remain after a sale. The peg holes
                    # and side returns show through the breaks.
                    y = 0.035 + rng.uniform(0, 0.026)
                    if j in (1, 4) and rng.random() < 0.26:
                        y += 0.102
                    box(f, "Object", hues[i], x, y + 0.066, z + 0.012 + t / 2, width, 0.132, t)
                    box(f, "Object", linen, x, y + 0.068, z + 0.014 + t, width - 0.007, 0.123, 0.004)
                    sign(f, "pack" + str(i), x, y - 0.003, z + 0.012 + t / 2, width - 0.002, t - 0.005)
        for j in range(3):
            x = (j - 1) * 0.352
            if k >= 1 and (index + k + 2 * j) % 5 == 1:
                sale(f, x, z, "point" + str((j + k + index) % 4), 0.263, 0.169, 0.083 + (k % 3) * 0.048)
            else:
                sign(f, "yen" + str((index + k + j) % 8), x, -0.034, z - 0.013, 0.149, 0.067)
    # Lower baskets stand off the cardboard; top tags attach to the
    # uprights behind the products, never through the front row.
    x = 0.371 * (1 if index % 2 else -1)
    if index not in (3, 4):
        box(f, "Iron", steel, x, 0.356, h + 0.028, 0.022, 0.023, 0.329)
        box(f, "Wall", linen, x, 0.327, h + 0.122, 0.339, 0.015, 0.208)
        box(f, "Iron", black, x, 0.343, h + 0.134, 0.054, 0.026, 0.043)
        sign(f, "event" + str(index % 4), x, 0.316, h + 0.122, 0.336, 0.205)


def pay(x, y):
    f = O.at(x, y, pi / 2, 1.024)
    box(f, "Object", black, 0, 0.097, 0.04, 0.294, 0.323, 0.08, 0.011)
    rod(f, "Iron", steel, (0, 0.097, 0.07), (0, 0.097, 0.322), 0.025)
    box(f, "Object", black, 0, 0.121, 0.284, 0.317, 0.062, 0.213, 0.012, 0.157)
    pane(f, "Object", 0xBCEAD7, 0, 0.087, 0.289, 0.263, 0.127, 0.157)
    box(f, "Object", black, 0, -0.099, 0.128, 0.145, 0.158, 0.078, 0.009)
    pane(f, "Object", 0x802428, 0, -0.18, 0.126, 0.119, 0.044)
    rod(f, "Iron", black, (0, -0.082, 0.042), (0, -0.098, 0.112), 0.022, 8)
    pinpad(f, 0.346, -0.213, 0, -0.135)
    receipt(f, -0.364, 0.247, 0, pi + 0.059)
    box(f, "Object", jade, -0.364, -0.214, 0.024, 0.252, 0.138, 0.047, 0.009)
    box(f, "Object", 0xB0D4B8, -0.364, -0.214, 0.049, 0.222, 0.11, 0.006, 0.003)


def placard():
    f = O.at(6.776, 0.121, -0.055, 0.047)
    for x in (-0.279, 0.279):
        rod(f, "Iron", steel, (x, 0, 0), (x, 0, 0.987), 0.019)
        bar(f, "Iron", steel, (x, -0.072, 0.038), (x, 0.321, 0.038), 0.028)
    box(f, "Iron", linen, 0, 0, 0.59, 0.61, 0.03, 0.884, 0.005)
    sign(f, "consult", 0, -0.019, 0.59, 0.591, 0.864)
    for j in (-1, 1):
        for d in (-0.058, 0.308):
            rod(f, "Iron", black, (0.277 * j - 0.012, d, 0.034), (0.277 * j + 0.012, d, 0.034), 0.034, 8)
