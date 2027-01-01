"""福しん バス通り店. An island overlooking the service hatch at the back.
The two seating aisles are left open, including the path to the side door.
"""

from math import sin, cos, pi
from architecture import H, W, frame, wall, blade, seal, plaque, vent, light, shutter, day
from model import O, pane, section, sign, box, turn, source, instance, shade, bar, rod, ring
from kaname_south import sandwich, casing
from kaname_counters import (
    foundation,
    storey,
    strip,
    screen,
    barstool,
    galley,
    condiment_set,
    kettle,
    steel,
    steel2,
    grey,
    black,
    cream,
    cream2,
    red,
    white,
    orange,
    wood,
    honey,
    charcoal,
    deck,
)

R, D = frame(1)
views = {
    "front": ((-2.97, -11.76, 2.963), (1.851, 0.47, 4.5), 51),
    "detail": ((0.396, -3.387, 1.63), (1.927, 0.33, 1.822), 69),
    "dining": ((2.557, 0.748, 1.591), (1.681, 4.389, 1.132), 75),
    "through": ((1.965, -1.037, 1.516), (1.663, 2.808, 1.193), 48),
    "rear": (R(1.657, -4.543, 1.641), R(2.35, 0.091, 2.149), 66),
}
brown, apron, indigo, oxidised = 0x784333, 0x8F654E, 0x144894, 0x534138
foundation([0, 2, 3], brown, cream2, 2.931, 0x766F63)
section("North jambs")
for a, b in [(0.009, 0.328), (W - 0.273, W - 0.01)]:
    wall(O, a, b, 0xBBA686, 0.023, 3.389, 0.022, 0.52)
    seal(O, a, b, 0.18, 2.94, 0.022, 0x89745A, 0.079, 0.145)
    wall(O, a, b, oxidised, -0.14, 0.168, -0.012, 0.602, "Iron", 0.002)
wall(O, 0.015, W - 0.011, charcoal, 2.312, 3.405, 0.031, 0.495)
shutter(O, 0.251, W - 0.195, 0.045, 2.325, 0x9B9995, True)
# A fixed pane beside the double track sliding door, set back by 30 cm.
casing(O, 0.798, 0.29, 1.211, 0.928, 2.264, black, 0.059, 0.077)
pane(O, "Glass", 0xBBD1D3, 0.799, 0.288, 1.211, 0.879, 2.166)
screen(1.261, W - 0.262, 0.312, 2.349, black)
sign(O, "choose", 0.781, 0.28, 1.302, 0.556, 0.701)
sign(O, "bag", 0.743, 0.282, 1.863, 0.549, 0.111)
sign(O, "name", 1.808, 0.281, 0.976, 0.34, 0.106)
sign(O, "notice", 3.065, 0.33, 1.622, 0.221, 0.294)
box(O, "Twill", 0x226445, 2.64, -0.079, 0.026, 1.213, 0.508, 0.046, 0.005)
for i in range(13):
    box(O, "Object", 0x203F32, 2.64, -0.296 + i * 0.031, 0.049, 1.15, 0.009, 0.003)
plaque(O, "fuku", 1.907, -0.212, 2.976, 3.307, 0.802, "Lit", 0x302D34, 0.263, 0.032)
for i in [0, 1]:
    x = 0.247 + i * 3.316
    box(O, "Iron", grey, x, -0.224, 2.96, 0.013, 0.013, 0.784)
    for j in range(3):
        box(O, "Iron", steel2, x, -0.235, 2.61 + j * 0.379, 0.021, 0.021, 0.021)
blade(O, "flag", 3.519, -0.543, 3.635, 0.657, 1.898)
for side in [-1, 1]:
    for j in range(15):
        rod(
            O,
            "Glow",
            0xFFEEBE,
            (3.519 + side * 0.107, -0.853, 2.723 + j * 0.131),
            (3.519 + side * 0.119, -0.853, 2.723 + j * 0.131),
            0.021,
        )
    # Blue, slightly drooping awning. Bars sit below the fabric.
    x = 1.912 + side * 1.618
    bar(O, "Iron", charcoal, (x, -0.887, 2.347), (x, 0.002, 2.531), 0.041)
    bar(O, "Iron", steel2, (x, -0.771, 2.304), (x, -0.014, 2.173), 0.022)
box(O, "Twill", indigo, 1.912, -0.438, 2.47, 3.367, 0.914, 0.052, 0.006, 0.196)
box(O, "Iron", 0x222831, 1.912, -0.88, 2.367, 3.411, 0.059, 0.069, 0.005)
for x in (1.132, 2.715):
    strip(x, -0.30, 2.392, 1.263, day, pi / 2)
# Fixed to the pavement, not the interior floor or the shutter.
sandwich(O, "menu", 1.079, -0.243, 0.002, 0.567, 1.006, steel2, False, -0.128)
box(O, "Wall", 0x7A492D, 0.422, -0.151, 0.106, 0.407, 0.243, 0.207, 0.014)
box(O, "Wall", 0xAB683E, 0.422, -0.151, 0.201, 0.442, 0.271, 0.063, 0.009)
box(O, "Wall", 0x41302B, 0.422, -0.151, 0.236, 0.385, 0.223, 0.014)
for j in range(23):
    a = j * 2.3964
    g = O.at(0.427 + 0.144 * sin(j * 4.1), -0.156 + 0.071 * cos(j * 2.1), a, 0.236)
    h = 0.105 + 0.08 * sin(j * 1.58) ** 2
    rod(g, "Object", 0x496237, (0, 0, 0), (0.018, 0, h), 0.003, 5)
    for d in [-1, 1]:
        box(
            g,
            "Leaf",
            [0x436536, 0x66763B, 0x779054][j % 3],
            0.016,
            d * 0.031,
            h - 0.016,
            0.033,
            0.098,
            0.013,
            0.003,
            d * 0.57,
        )
    if j % 3 == 2:
        turn(g, "Object", 0xEDD5B1, 0.011, 0, h, [(0.016, 0), (0.031, 0.023), (0.013, 0.036)], 7)
section("Tiled upper storeys")
for i in range(2):
    z = 3.388 + 2.922 * i
    hi = z + 2.922 if not i else H
    storey(O, W, z, hi, brown, 0.253, 0.303, 0.264, 0.621, 3, 0x7D888A, oxidised)
    seal(O, 0.004, W - 0.004, hi - 0.614, hi - 0.01, 0.021, 0x67402F, 0.216, 0.086)
    for u, v in [(0.005, 0.251), (W - 0.299, W - 0.004)]:
        seal(O, u, v, z + 0.298, hi - 0.616, 0.021, 0x67402F, 0.211, 0.085)
    box(O, "Iron", oxidised, W * 0.5, 0.042, hi - 0.02, W - 0.01, 0.238, 0.076, 0.006)
# The upper tenant is reached from Rikkyo-dori.
sign(O, "thailand", 1.809, 0.112, 4.691, 2.671, 0.544)
sign(O, "stairs", 1.195, 0.113, 4.092, 1.073, 0.248)
sign(O, "lobby", 2.864, 0.109, 4.203, 0.502, 0.493)
blade(O, "thailand", 3.46, -0.48, 5.212, 0.692, 0.336, black, False)
section("Counter and stools")
top = 0.846
# Photo shows one U-shaped laminate worktop with a raised central divider.
box(O, "Oak", wood, 1.86, 5.044, 0.442, 0.815, 5.857, 0.721, 0.014)
box(O, "Iron", charcoal, 1.86, 5.044, 0.117, 0.87, 5.902, 0.09, 0.007)
box(O, "Oak", 0xAC8763, 1.86, 5.013, top - 0.039, 1.368, 6.066, 0.078, 0.033)
for x in [1.293, 2.43]:
    rod(O, "Iron", steel, (x, 2.42, 0.236), (x, 7.825, 0.236), 0.019, 10)
    for y in [2.451, 5.139, 7.792]:
        bar(O, "Iron", steel2, (x, y, 0.237), (1.86, y, 0.169), 0.023)
box(O, "Oak", apron, 1.86, 5.505, top + 0.229, 0.103, 4.812, 0.458, 0.009)
box(O, "Iron", black, 1.86, 5.505, top + 0.455, 0.128, 4.859, 0.051, 0.006)
for side in [-1, 1]:
    x = 1.86 + side * 0.909
    # 0.68 m and 0.74 m behind the seat rims on the respective sides.
    for j in range(8):
        barstool(x, 2.414 + j * 0.744, False, 0x894529)
    g = O.at(1.86 + side * 0.063, 5.423, side * pi / 2, top)
    for j in range(4):
        u = -1.716 + 1.128 * j
        sign(g, "meals", u, -0.006, 0.29, 0.741, 0.161)
        box(g, "Iron", charcoal, u + 0.491, 0, 0.211, 0.029, 0.07, 0.436)
    # Oak-framed long mirrors, two depths of reflected banding, menu rail.
    f = O.at(1.879 + side * 1.754, 5.72, -side * pi / 2)
    wall(f, -4.6, 4.6, 0xBC7440, deck, 1.035, 0.007, 0.022, "Oak")
    for i in range(16):
        pane(f, "Oak", 0x7E4423, -4.54 + i * 0.593, 0.003, 0.568, 0.006, 0.933)
    box(f, "Iron", 0x695744, 0, 0.014, 1.036, 9.204, 0.118, 0.049)
    for j in range(4):
        u = -3.411 + 2.267 * j
        wall(f, u - 1.129, u + 1.129, 0x9C8F80, 1.082, 1.967, 0.04, 0.037, "Iron")
        pane(f, "Glass", 0xAAA6A1, u, -0.02, 1.515, 2.225, 0.855)
        casing(f, u, -0.043, 1.515, 2.267, 0.906, wood, 0.04, 0.05, "Oak")
        plaque(f, "meals", u, -0.033, 2.331, 1.882, 0.427, "Print", 0x9F714C)
    for j in range(3):
        u = 3.513 + j * 1.613
        condiment_set(1.86 + side * 0.198, u, top, side * pi / 2, j)
        instance("Pitcher", O.at(1.86 + side * 0.224, u + 0.419, side * pi / 2, top), lambda: kettle(O))
# Keep the first place setting clear for service.
plaque(O, "choose", 1.859, 2.707, 1.039, 0.253, 0.326, "Print", 0x533622, 0.041)
box(O, "Oak", wood, 1.86, 2.716, 0.865, 0.302, 0.19, 0.038, 0.007)
instance("Pitcher", O.at(2.263, 2.541, 0.409, top), lambda: kettle(O))
section("Pass and service")
# Half wall behind the counter, with an open right-hand service lane.
wall(O, 0.097, 2.562, wood, deck, 0.957, 9.211, 0.112, "Oak")
wall(O, 0.097, 3.656, 0x945639, 2.13, 2.949, 9.211, 0.112, "Oak")
box(O, "Iron", steel, 1.354, 9.124, 0.971, 2.531, 0.412, 0.039, 0.006)
for i in range(2):
    box(O, "Oak", apron, 0.192 + i * 2.242, 9.253, 1.578, 0.1, 0.139, 1.227)
wall(O, 0.052, 3.67, cream, deck, 2.931, 11.687, 0.109)
galley(O.at(0.232, 10.881), 3.163, 2.917)
for i in range(5):
    for x in [0.87, 2.867]:
        strip(x, 1.577 + 2.159 * i, 2.927, 1.798)
for y in [3.115, 7.46]:
    box(O, "Iron", 0xB6B4A6, 1.86, y, 2.88, 0.899, 0.91, 0.098, 0.008)
    for i in range(6):
        box(O, "Iron", 0x66605D, 1.86, y + 0.097 * (i - 2.5), 2.826, 0.621, 0.035, 0.022, pitch=0.167)
section("Rikkyo service end")
# The side street follows a separate, oblique footprint. No retail window here.
wall(R, 0.016, D - 0.016, 0xBFAFA3, 0.021, 3.327, 0.03, 0.183)
seal(R, 0.031, D - 0.024, 0.135, 3.311, 0.028, 0xA5978D, 0.299, 0.18)
wall(R, 0.024, D - 0.043, grey, -0.13, 0.129, -0.014, 0.116)
for i in range(2):
    lo = 3.326 + 2.912 * i
    storey(R, D, lo, min(H, lo + 2.916), 0xAB9587, 0.52, 1.162, 1.196, 0.351, 2, 0x8B928F, steel2)
for x, w in [(1.177, 1.411), (3.403, 0.921)]:
    casing(R, x, -0.027, 1.193, w, 2.323, grey, 0.071, 0.114)
    wall(R, x - w * 0.5 + 0.058, x + w * 0.5 - 0.058, 0x776F62, 0.08, 2.295, -0.039, 0.057, "Iron")
    rod(R, "Iron", steel, (x + 0.306, -0.119, 0.878), (x + 0.306, -0.119, 1.293), 0.017)
    for z in [0.881, 1.284]:
        rod(R, "Iron", grey, (x + 0.306, -0.119, z), (x + 0.306, -0.021, z), 0.012)
plaque(R, "thailand", 1.169, -0.122, 2.62, 1.437, 0.29)
plaque(R, "service", 3.399, -0.062, 1.679, 0.477, 0.117)
vent(R, 2.447, -0.064, 2.55, 0.457, 0.427)
for x in [2.124, 4.233]:
    rod(R, "Iron", steel2, (x, -0.064, 0.067), (x, -0.064, H - 0.208), 0.054, 10)
    for v in [0.34, 2.591, 4.042, 5.911, 7.265]:
        ring(R, "Iron", grey, x, -0.064, v, 0.055, 0.012, 10)
light(R, 1.12, -0.252, 2.388, 6, day)
box(R, "Iron", grey, 1.17, -0.108, 2.429, 1.573, 0.626, 0.071, 0.008)
