"""Construction details common to the two counter restaurants at 5-1-10.
Coordinates are local to each building. A side frame always looks into the room.
"""

from math import sin, cos, pi
from architecture import H, W, wall, seal, light, shutter, plaque, vent, day
from model import (
    O,
    site,
    box,
    bar,
    turn,
    pane,
    rod,
    shade,
    sign,
    source,
    section,
    ring,
    instance,
    set_finish,
)
from kaname_south import run, slab, tube, casing
from fittings import stool, condiments

cream, cream2, grey, steel = 0xE1D8BD, 0xF0E6D3, 0x746D67, 0xB1AEA6
steel2, charcoal, black, brass = 0x827A70, 0x2A2726, 0x151619, 0xA8874B
amber, orange, wood, honey = 0xFFDD96, 0xE57A1B, 0x915533, 0xCA955B
red, white = 0xAE271E, 0xFAF6E6
deck = 0.072
P = site["outline"]
set_finish("Iron", roughness=0.303, metallic=0.691)
set_finish("Glass", roughness=0.115, metallic=0.034)
set_finish("Oak", roughness=0.342)
set_finish("Lacquer", roughness=0.222)
set_finish("Upper_Wall", roughness=0.372)


def foundation(edges, soft, inside, ceiling, tile, limit=None):
    section("Shell")
    slab(O, P, -0.16, deck, tile)
    if limit is None:
        slab(O, P, ceiling, ceiling + 0.106, soft)
    else:
        # First floor stops at the stair void. The upper landing is independent.
        slab(O, [(0.0, 0.0), (W, 0.0), (W - 0.373, limit), (-0.041, limit)], ceiling, ceiling + 0.106, soft)
    slab(O, P, H - 0.131, H, grey)
    # Thin flanks on the common property line. Leave the splayed
    # Rikkyo-dori end open for its own stairs, windows or utility entrance.
    for i in edges:
        g, m = run(P[i], P[(i + 1) % len(P)])
        wall(g, 0, m, soft, -0.149, H - 0.03, 0.002, 0.058)
        wall(g, 0.27, m - 0.04, inside, deck, ceiling, 0.061, 0.045)
        wall(g, min(0.28 * m, 1.04), m - 0.041, grey, deck, deck + 0.11, 0.104, 0.018, "Iron")
    for i in range(1, 23):
        box(O, "Wall", 0x504E4E, W * 0.5, 0.575 * i, deck + 0.001, W - 0.196, 0.007, 0.002)
    for i in range(1, 7):
        box(O, "Wall", 0x515051, W * i / 7, 6.68, deck + 0.001, 0.006, 13.24, 0.002)
    # Empty technical floors are deliberately dark behind the blinds.
    wall(O, 0.036, W - 0.032, charcoal, ceiling + 0.092, H - 0.04, 0.794, 0.055)
    for x in [0.163, W - 0.138]:
        box(O, "Iron", steel2, x, 0.543, H - 0.034, 0.17, 0.287, 0.184)


def storey(
    g, w, lo, hi, col, left=0.21, right=0.21, base=0.62, top=0.41, parts=3, glass=0x768186, trim=charcoal
):
    a, b = left, w - right
    wall(g, 0.005, w - 0.005, col, lo, lo + base, 0.021, 0.192)
    wall(g, 0.005, w - 0.005, col, hi - top, hi, 0.021, 0.192)
    wall(g, 0.005, a, col, lo + base, hi - top, 0.021, 0.192)
    wall(g, b, w - 0.005, col, lo + base, hi - top, 0.021, 0.192)
    h = hi - lo - top - base
    u = lo + base + h * 0.5
    wall(g, a - 0.012, b + 0.012, 0x373635, lo + base, hi - top, 0.59, 0.04)
    for j in range(parts):
        t = a + (b - a) * (j + 0.5) / parts
        span = (b - a) / parts
        box(g, "Iron", trim, t - span * 0.5, 0.111, u, 0.055, 0.126, h)
        drop = (0.46, 0.29, 0.88, 0.16)[(j + round(lo)) % 4]
        for k in range(int(h * drop / 0.126)):
            box(
                g,
                "Iron",
                0x9F9C91,
                t,
                0.26,
                hi - top - 0.087 - k * 0.126,
                span - 0.014,
                0.022,
                0.119,
                pitch=-0.215,
            )
        pane(g, "Glass", glass, t, 0.124, u, span - 0.029, h - 0.018)
    for y in (lo + base, hi - top):
        box(g, "Iron", trim, (a + b) * 0.5, 0.094, y, b - a + 0.062, 0.174, 0.062, 0.004)
    box(g, "Iron", trim, b, 0.098, u, 0.055, 0.147, h)
    box(g, "Iron", grey, w * 0.5, 0.056, lo + 0.026, w - 0.006, 0.257, 0.053, 0.004)


def screen(x0, x1, threshold=0.282, top=2.324, color=black):
    # Sliding panel and sidelight on independent tracks behind the roller.
    c = (x1 + x0) * 0.5
    for i, (a, b) in enumerate([(x0, c + 0.017), (c - 0.017, x1)]):
        y = threshold + 0.061 * i
        x = (a + b) * 0.5
        casing(O, x, y, (deck + top) * 0.5, b - a, top - deck, color, 0.051, 0.053)
        box(O, "Iron", color, x, y, deck + 0.063, b - a, 0.06, 0.124, 0.004)
        pane(O, "Glass", 0xBBCCCC, x, y, (deck + top + 0.11) * 0.5, b - a - 0.022, top - deck - 0.146)
    box(O, "Iron", color, c, threshold + 0.033, top - 0.016, x1 - x0 + 0.04, 0.232, 0.108, 0.006)
    box(O, "Iron", steel, c, threshold + 0.034, deck + 0.003, x1 - x0, 0.164, 0.008)
    sign(O, "auto", (c + x1) * 0.5, threshold + 0.026, deck + 0.27, 0.197, 0.044)
    box(O, "Object", 0x20201D, c, threshold - 0.096, top - 0.017, 0.206, 0.062, 0.054, 0.008)
    box(O, "Glow", 0x7AC483, c + 0.058, threshold - 0.13, top - 0.017, 0.022, 0.007, 0.013)
    return threshold


def strip(x, y, z, length, tone=day, angle=0):
    g = O.at(x, y, angle)
    box(g, "Iron", 0xD4D0C8, 0, 0, z - 0.039, 0.147, length, 0.076, 0.009)
    for t in (-0.031, 0.031):
        rod(g, "Glow", tone, (t, -0.48 * length, z - 0.083), (t, 0.48 * length, z - 0.083), 0.026, 8)
    source(g, 0, 0, z - 0.13, (0, 0, 0.79), 43, 1.09, (1, 0.902, 0.79), "Strip light")


def kettle(f):
    turn(f, "Object", 0xD8DFD9, 0, 0, 0, [(0.073, 0), (0.078, 0.018), (0.07, 0.203), (0.066, 0.221)], 14)
    turn(f, "Iron", 0x757269, 0, 0, 0.221, [(0.077, 0), (0.064, 0.021), (0.039, 0.027)], 12)
    ring(f, "Iron", grey, 0, 0, 0.047, 0.075, 0.0025)
    tube(
        f,
        "Iron",
        0x817F77,
        [
            (0.069, 0, 0.195),
            (0.11, 0.01, 0.192),
            (0.116, 0.01, 0.166),
            (0.112, 0.008, 0.081),
            (0.07, 0, 0.068),
        ],
        0.01,
    )
    rod(f, "Object", grey, (-0.037, 0, 0.221), (-0.093, 0, 0.233), 0.021, 8, 0.008)


def condiment_set(x, y, z, rot, kind=0):
    f = O.at(x, y, rot, z)
    rack = ["Rays", "Shoyu", "Togarashi"][kind]

    def set_up():
        condiments(
            O,
            black,
            [
                (0x612311, 0xB55A18, 0x80301F),
                (0x37160D, 0xD7D1BB, 0xB4471C),
                (0x362014, 0x833119, 0xD1C2AE),
            ][kind],
            10 - kind * 2,
        )
        # Different collars and handwritten caps are visible at eye height.
        for i, col in enumerate([0xD34B29, white, 0x935217]):
            ring(O, "Object", col, (i - 1) * 0.09, 0.031, 0.143, 0.031, 0.006, 9)

    instance(rack, f, set_up)


def barstool(x, y, disc, color):
    def make():
        stool(
            O,
            0,
            0,
            0.001,
            "footrest" if disc else "diner",
            0x494442,
            color,
            foot=steel if disc else None,
            shadow=0.404,
        )

    instance("Pressed stool", O.at(x, y, 0, deck), make)


def galley(f, length, height=2.77):
    """Commercial gas top under a filter hood. Front edge of the counter is y=0."""
    box(f, "Iron", 0x837F74, length * 0.5, 0.387, deck + 0.447, length, 0.745, 0.894, 0.018)
    box(f, "Iron", steel, length * 0.5, 0.369, deck + 0.892, length + 0.033, 0.756, 0.049, 0.008)
    for i in range(4):
        x = length * (i + 0.5) / 4
        box(f, "Iron", 0xBCB7AB, x, 0.01, deck + 0.454, length / 4 - 0.032, 0.029, 0.773, 0.01)
        box(f, "Iron", charcoal, x, -0.013, deck + 0.733, 0.257, 0.047, 0.033, 0.006)
        rod(f, "Iron", black, (x - 0.196, -0.048, deck + 0.732), (x - 0.196, 0.009, deck + 0.732), 0.036)
        if i == 3:
            continue
        turn(f, "Iron", charcoal, x, 0.386, deck + 0.918, [(0.224, 0), (0.213, 0.049)], 12)
        turn(
            f,
            "Iron",
            steel,
            x,
            0.386,
            deck + 0.967,
            [(0.151, 0), (0.174, 0.026), (0.174, 0.184 + 0.057 * i), (0.168, 0.188 + 0.057 * i)],
            16,
        )
        turn(
            f,
            "Iron",
            0xA6A599,
            x,
            0.386,
            deck + 1.151 + 0.057 * i,
            [(0.182, 0), (0.139, 0.021), (0.067, 0.041), (0.031, 0.044)],
            14,
        )
        rod(
            f,
            "Object",
            black,
            (x, 0.386, deck + 1.19 + 0.057 * i),
            (x, 0.386, deck + 1.227 + 0.057 * i),
            0.033,
        )
        for d in [-1, 1]:
            box(f, "Iron", steel, x + d * 0.197, 0.386, deck + 1.089 + 0.047 * i, 0.084, 0.087, 0.02, 0.007)
    box(f, "Iron", 0x98938B, length / 2, 0.442, height - 0.198, length, 0.793, 0.363, 0.009)
    for i in range(9):
        box(
            f,
            "Iron",
            steel2,
            length * (i + 0.5) / 9,
            0.434,
            height - 0.401,
            length / 9 - 0.017,
            0.545,
            0.055,
            0.004,
        )
    box(f, "Glow", day, length / 2, 0.093, height - 0.389, length - 0.15, 0.041, 0.038)
    source(
        f,
        length / 2,
        0.083,
        height - 0.444,
        (length / 2, 0.56, 1.253),
        29,
        1.24,
        (1, 0.956, 0.866),
        "Hood strip",
    )
    for x in (0.15, length - 0.15):
        rod(f, "Iron", steel2, (x, 0.729, deck + 0.865), (x, 0.729, height - 0.28), 0.03)
    rod(f, "Iron", grey, (0.15, 0.68, 1.873), (length - 0.15, 0.68, 1.873), 0.017)
    for i in range(5):
        x = 0.264 + i * 0.177
        rod(f, "Iron", charcoal, (x, 0.668, 1.882), (x, 0.631, 1.61 + 0.026 * sin(i)), 0.012, 7)
        turn(
            f,
            "Iron",
            steel,
            x,
            0.635,
            1.56 + 0.026 * sin(i),
            [(0.014, 0), (0.054, 0.02), (0.06, 0.062)],
            10,
        )
