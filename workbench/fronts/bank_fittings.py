"""Separate positions for customer, staff and equipment at the bank.
The branch and the rear equipment are inferred behind privacy film.
"""

from math import pi
from architecture import alu, entry, day, graphite, light, plaque
from model import O, box, instance, pane, rod, shade, sign, turn

jade = 0x095847
paper = 0xF3F0E8
smoke = 0x414544


def cashpoint(lintel=jade):
    # Local floor at zero. The keypad is below the privacy hood and faces up;
    # the slot and envelope holder stand proud of the fascia.
    box(O, "Wall", smoke, 0, 0.104, 0.061, 0.741, 0.628, 0.117)
    box(O, "Wall", 0xB3B9B7, 0, 0.116, 0.857, 0.803, 0.613, 1.517, 0.027)
    box(O, "Wall", 0xF0EFE9, 0, -0.196, 0.458, 0.751, 0.072, 0.664, 0.022)
    box(O, "Lacquer", lintel, 0, -0.19, 1.534, 0.806, 0.055, 0.218, 0.014)
    sign(O, "cash", 0, -0.22, 1.534, 0.385, 0.147, "Lit")
    box(O, "Iron", 0xBFC2BE, 0, -0.268, 0.813, 0.805, 0.486, 0.126, 0.021)
    box(O, "Iron", 0x6D7773, 0, -0.257, 1.166, 0.729, 0.151, 0.58, 0.019)
    box(O, "Lacquer", smoke, -0.063, -0.351, 1.173, 0.504, 0.139, 0.352, 0.018, -0.19)
    sign(O, "atmPanel", -0.063, -0.425, 1.186, 0.445, 0.274, "Lit", -0.19)
    for h in [0.975, 1.071, 1.28]:
        box(O, "Iron", smoke, 0.27, -0.35, h, 0.139, 0.043, 0.054, 0.005)
        box(O, "Glow", 0x93D747, 0.27, -0.373, h, 0.119, 0.009, 0.022)
        box(O, "Object", 0x191D1F, 0.27, -0.379, h, 0.103, 0.005, 0.012)
    box(O, "Lacquer", smoke, -0.059, -0.37, 0.901, 0.514, 0.154, 0.069, 0.011)
    box(O, "Iron", alu, -0.062, -0.401, 0.933, 0.411, 0.073, 0.011)
    box(O, "Object", graphite, -0.062, -0.399, 0.94, 0.388, 0.012, 0.009)
    for x in range(3):
        for j in range(4):
            box(
                O,
                "Object",
                paper if j else 0xA5BC55,
                0.215 + x * 0.032,
                -0.46 + j * 0.029,
                0.885,
                0.026,
                0.023,
                0.019,
                0.003,
            )
    for s in [-1, 1]:
        box(O, "Iron", 0xB7B9B2, s * 0.365, -0.398, 1.116, 0.017, 0.219, 0.492, 0.008)
    shade(O, 0, 0.094, 0, 0.872, 0.813)


def atm_row(f, a):
    for j in range(3):
        x = a + 0.683 + j * 1.098
        instance("Cashpoint", f.at(x, 2.657, 0, 0.053), cashpoint)
        light(f, x, 1.745, 3.139, 53, day, 0.082)
    for j in range(4):
        x = a + 0.134 + j * 1.098
        box(f, "Iron", alu, x, 2.252, 0.629, 0.043, 1.767, 1.152, 0.006)
        box(f, "Lacquer", 0xD1D9CC, x, 2.352, 1.497, 0.018, 1.549, 0.584, 0.008)
        box(f, "Iron", jade, x, 1.562, 1.476, 0.039, 0.035, 0.638, 0.006)
    box(f, "Iron", 0xB7BBB1, a + 1.778, 2.946, 2.281, 3.272, 0.327, 0.156, 0.009)
    box(f, "Glow", 0xEAEAD2, a + 1.778, 2.884, 2.198, 3.197, 0.158, 0.013)


def workseat(f, x, y, z, a):
    g = f.at(x, y, a, z)
    turn(g, "Iron", smoke, 0, 0, 0.033, [(0.037, 0), (0.037, 0.367)], 10)
    for i in range(5):
        t = g.at(0, 0, i * 2 * pi / 5)
        rod(t, "Iron", smoke, (0, 0, 0.116), (0.229, 0, 0.068), 0.017)
        turn(t, "Object", graphite, 0.229, 0, 0, [(0.034, 0), (0.034, 0.068)], 8)
    box(g, "Iron", smoke, 0, 0.183, 0.505, 0.083, 0.071, 0.249)
    box(g, "Cotton", 0x465C57, 0, 0, 0.442, 0.487, 0.469, 0.091, 0.043)
    box(g, "Cotton", 0x465C57, 0, 0.219, 0.734, 0.463, 0.093, 0.444, 0.041, -0.108)
    shade(g, 0, 0, 0, 0.473, 0.412)


def screen(f):
    box(f, "Iron", smoke, 0, 0, 0.011, 0.242, 0.182, 0.022, 0.005)
    box(f, "Iron", smoke, 0, 0.024, 0.154, 0.057, 0.055, 0.27, 0.006)
    box(f, "Lacquer", graphite, 0, -0.037, 0.285, 0.458, 0.079, 0.304, 0.019, -0.086)
    pane(f, "Glow", 0x9AB7B5, 0, -0.082, 0.289, 0.419, 0.257, -0.086)
    box(f, "Object", smoke, 0, -0.207, 0.015, 0.352, 0.131, 0.028, 0.005)
    for j in range(4):
        box(f, "Object", 0x6B7274, 0, -0.249 + j * 0.026, 0.033, 0.328, 0.019, 0.01)


def slip_rack(f, key="leaflet"):
    for i in range(3):
        y, h = i * 0.061, i * 0.068
        box(f, "Iron", smoke, 0, y, h / 2 + 0.014, 0.169, 0.066, h + 0.028)
        box(f, "Iron", alu, 0, y + 0.028, h + 0.107, 0.161, 0.007, 0.191)
        box(f, "Wall", paper, 0, y, h + 0.135, 0.144, 0.042, 0.214, 0.004)
        sign(f, key if i != 1 else "bankCard2", 0, y - 0.023, h + 0.135, 0.142, 0.209)
        box(f, "Iron", alu, 0, y - 0.028, h + 0.044, 0.164, 0.012, 0.054)


def consultation(f, x, mirror):
    # Split-height counter. A two legged knee space replaces a solid plinth.
    for j in (-1, 1):
        box(f, "Oak", 0x8E7157, x + 0.636 * j, 2.952, 0.411, 0.062, 0.864, 0.716, 0.006)
    box(f, "Wall", 0xEBE4DA, x, 2.952, 0.79, 1.392, 0.888, 0.046, 0.013)
    box(f, "Oak", 0x9B7058, x, 3.068, 0.472, 1.273, 0.031, 0.546)
    workseat(f, x, 2.115, 0.054, pi)
    workseat(f, x, 3.768, 0.054, -0.091 * mirror)
    slip_rack(f.at(x - 0.492 * mirror, 2.663, 0.091 * mirror, 0.813))
    screen(f.at(x + 0.292 * mirror, 3.052, pi + 0.167 * mirror, 0.813))
    box(f, "Lacquer", 0x36433E, x, 2.771, 0.817, 0.501, 0.354, 0.008, 0.003)
    box(f, "Wall", paper, x + 0.031, 2.757, 0.825, 0.216, 0.298, 0.008)
    rod(f, "Iron", jade, (x - 0.168, 2.668, 0.828), (x - 0.144, 2.826, 0.828), 0.005)
    shade(f, x, 2.952, 0.054, 1.392, 0.947)


def vestibule(f):
    # A second pair of doors behind the curve. The side returns leave
    # 2.25 m clear for the mat and meet the glazing on the inside only.
    box(f, "Wall", 0x928F8A, 0.633, 2.37, 0.018, 3.091, 2.757, 0.057)
    box(f, "Cotton", 0x454745, 0.633, 2.134, 0.059, 1.926, 1.657, 0.021)
    for i in range(12):
        box(f, "Iron", 0x615F5A, 0.633, 1.422 + i * 0.13, 0.069, 1.913, 0.025, 0.003)
    for x in [-0.555, 1.821]:
        box(f, "Wall", 0x898779, x, 3.041, 1.435, 0.172, 1.293, 2.778)
        box(f, "Iron", 0x99968C, x, 2.39, 1.435, 0.173, 0.029, 2.781)
    box(f, "Wall", 0x456056, 0.633, 3.905, 1.405, 2.526, 0.081, 2.764)
    box(f, "Iron", 0x8C9188, 0.633, 2.864, 2.761, 2.522, 1.957, 0.093)
    light(f, 0.633, 2.811, 2.712, 48, day, 0.098)
    entry(f, -0.469, 1.735, 3.593, 2.665, alu, film=True)
    plaque(f, "head", 0.633, 3.466, 2.481, 1.188, 0.212, "Lit", jade, 0.13)
    box(f, "Iron", alu, 0.633, 0.894, 0.057, 1.277, 0.126, 0.025)
    box(f, "Iron", alu, 0.633, 0.904, 2.409, 1.247, 0.093, 0.066)
    for s in [-1, 1]:
        box(f, "Iron", alu, 0.633 + s * 0.017, 0.911, 1.225, 0.031, 0.05, 2.331)
        box(f, "Iron", jade, 0.633 + s * 0.382, 0.844, 1.775, 0.317, 0.044, 0.391, 0.007)
        sign(f, "notice", 0.633 + s * 0.382, 0.818, 1.775, 0.296, 0.366)


def office_lobby(f, x):
    # Satin directory stands clear of the common door. Square sconces and
    # the offset blackboard follow the smaller business entrance.
    box(f, "Iron", alu, x, -0.108, 0.025, 0.81, 0.212, 0.081, 0.012)
    box(f, "Iron", 0x9D9D93, x, -0.093, 1.077, 0.756, 0.16, 2.038, 0.011)
    plaque(f, "tenant", x, -0.194, 1.538, 0.69, 0.785, "Print", alu, 0.025)
    for i in range(3):
        box(f, "Iron", smoke, x, -0.175, 0.936 - i * 0.085, 0.579, 0.013, 0.004)
    for side in [12.786, 17.007]:
        box(f, "Iron", 0x737470, side, -0.041, 2.55, 0.236, 0.12, 0.224, 0.009)
        box(f, "Glow", 0xF5E2C5, side, -0.067, 2.435, 0.206, 0.062, 0.009)
    g = f.at(13.373, 0.343, 0.274, 0.049)
    for s in [-1, 1]:
        box(g, "Oak", 0x674438, 0, 0.142 + s * 0.135, 0.532, 0.473, 0.026, 1.069, 0.003, 0.236 * s)
        for dx in [-0.253, 0.253]:
            box(g, "Oak", 0x785645, dx, 0.142 + s * 0.135, 0.529, 0.037, 0.054, 1.086, 0.004, 0.236 * s)
    sign(g, "bankCard2", 0, -0.012, 0.529, 0.456, 0.754, "Print", -0.236)
    box(g, "Iron", alu, 0, 0.142, 1.054, 0.529, 0.043, 0.036)
