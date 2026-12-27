"""Distant buildings beyond the walk perimeter. Use the recorded use and
storey count. These plausible ground floor studies are not verified tenants.
"""

from architecture import (
    W,
    blade,
    blades,
    day,
    directory,
    drainage,
    entry,
    framed,
    graphite,
    ivy,
    lift,
    light,
    meter,
    plaque,
    plinth,
    room,
    seal,
    shutter,
    staff,
    stair,
    storeys,
    vent,
    wall,
    warm,
    window,
)
from model import O, box, ellipse, key, section, turn

base = 3.438
# floors above first, bays, concrete, reveals, section
profile = {
    "phone": (4, 2, 0xACB6B1, 0x445058, "panel"),
    "steps": (3, 3, 0x957868, 0x554433, "punch"),
    "noodle": (4, 2, 0xAD8264, 0x575248, "ribbon"),
    "quick": (8, 3, 0xB5B3AD, 0x4E4E50, "prism"),
    "lanes": (4, 4, 0x948779, 0x5F5852, "panel"),
    "arcade": (7, 5, 0x979089, 0x484748, "dark"),
    "lodge": (5, 10, 0xB2A08D, 0x5E584C, "punch"),
    "offices": (5, 4, 0xDDCCB3, 0x6F624D, "ribbon"),
    "delivery": (7, 5, 0xB1ABAB, 0x49453C, "panel"),
}
n, bays, c, trim, style = profile[key]
section("01  Upper rooms")
storeys(O, W, base, n, bays, c, trim, style)
section("02  Street level")
if key == "steps":
    room(O, 0.014, W, 6.435, 2.948, 0.052, 0.566, 0x8A7D68, 0x907C68)
    wall(O, 0, W, c, 2.87, base)
    wall(O, 0, 1.351, c, -0.2, 2.886)
    wall(O, 3.477, W, trim, -0.2, 2.886)
    stair(O, 1.422, 3.338, 1.071, 5.85, 16, 2.935)
    directory(O, 0.673, -0.079, 1.614, 0.91, 1.113, "stack")
    staff(O, 3.829, 4.943, -0.064, 0x8D8172)
    meter(O, 5.41, -0.021)
    blade(O, "board", 3.594, -0.411, 2.787, 0.504, 2.27)
    light(O, 2.374, 0.426, 2.939, 33)
elif key in ("phone", "noodle", "quick", "lanes"):
    right = W - 3.979 if key == "lanes" else (5.462 if key == "quick" else W)
    room(O, 0, right, 3.109, 2.68, 0.046, 0, 0x796A55, c, trim)
    wall(O, 0, right, trim, 2.622, base, -0.045, 0.141)
    if right < W:
        wall(O, right, W, c, -0.2, base)
        if key == "lanes":
            shutter(O, right + 0.194, W - 0.197, -0.099, 2.438, 0x998F88)
            vent(O, right + 1.978, 0, 2.956, 2.685, 0.409)
        else:
            staff(O, right + 0.31, right + 1.557, -0.041, trim, vents=True)
            drainage(O, W - 0.16)
            vent(O, W - 0.838, 0, 1.444, 0.933, 1.426, 14)
    if key == "lanes":
        blade(O, "flag", 0.351, -0.439, 2.765, 0.527, 2.176)
        wall(O, 0.103, 3.868, 0x664429, 0.0, 2.698, 0.144, 0.15, "Oak")
        blades(O, 1.994, 0.113, 1.447, 3.673, 2.266, 24)
        plaque(O, "garden", 2.256, 0.027, 1.467, 0.663, 0.941, "Print", trim, 0.066)
        entry(O, 3.976, right - 0.243, 0.122, 2.668, trim, False)
        for i in range(7):
            ellipse(O, "Glow", warm, 0.705 + 0.835 * i, -0.155, 2.996, 0.094, 0.071, 0.15, 8)
    else:
        plaque(O, "store", right * 0.5, -0.124, 3.056, right - 0.533, 0.634, "Lit", trim, 0.097)
        window(O, 0.1, right * 0.545, 3, 0.187, 0.246, 2.643, trim, 1.021, 2.124)
        entry(O, right * 0.545 + 0.095, right - 0.186, 0.224, 2.645, trim, key != "noodle")
        shutter(O, 0.038, right - 0.034, -0.071, 2.78, 0x818177, True)
        if key == "noodle":
            blade(O, "flag", right - 0.247, -0.474, 2.734, 0.369, 1.478)
            blades(O, 1.531, 0.108, 1.387, 2.434, 2.095, 17)
        else:
            plaque(
                O,
                "plan" if key == "phone" else "garden",
                1.181,
                0.127,
                1.422,
                0.648,
                0.889,
                "Print",
                trim,
                0.052,
            )
    box(O, "Wall", 0xC8A581, right / 2, 2.248, 0.564, right - 0.419, 0.542, 1.047)
    box(O, "Wall", 0xF9E4C6, right / 2, 2.248, 1.127, right - 0.287, 0.591, 0.071)
    if key == "phone":
        for i in range(9):
            box(O, "Iron", graphite, 0.679 + i * 0.593, 2.11, 1.305, 0.117, 0.051, 0.233, pitch=-0.147)
            box(O, "Wall", 0x7EB8C4, 0.679 + i * 0.593, 2.081, 1.307, 0.09, 0.022, 0.185, pitch=-0.147)
    else:
        for i in range(4):
            x = 0.615 + i * 1.177
            turn(O, "Iron", trim, x, 1.399, 0.054, [(0.154, 0), (0.054, 0.044), (0.044, 0.566)], 8)
            turn(O, "Wall", 0x9A3824, x, 1.399, 0.619, [(0.14, 0), (0.151, 0.065)], 10)
    for i in range(3):
        light(O, right * (i + 0.5) / 3, 1.191, 2.67, 55, day if key == "phone" else warm)
elif key == "delivery":
    wall(O, 0, W, c, -0.2, base, 0.016, 0.212)
    plinth(O, 0, W)
    for i in range(2):
        shutter(O, 1.125 + 5.255 * i, 5.975 + 5.255 * i, -0.079, 2.771, 0x807976)
    staff(O, 11.772, 13.485, -0.016, trim, 2.687, vents=True)
    vent(O, 14.813, -0.015, 1.729, 1.514, 1.611, 16)
    plaque(O, "store", 6.27, -0.128, 3.144, 1.721, 0.364, "Print", trim, 0.173)
    for x in (0.514, 11.451, 15.899):
        drainage(O, x, -0.083, 3.44)
else:
    lodge = key == "lodge"
    facade = W / 2
    a = facade - 2.28
    b = facade + 2.28
    room(O, a, b, 3.067, 2.84, 0.05, 0.512, 0xA9977E, 0xA39889, 0x664F3A)
    for u, v in ((0, a), (b, W)):
        wall(O, u, v, c, -0.2, 3.383, 0.04, 0.317)
        seal(O, u, v, 0.181, 3.381, 0.04, 0x6A605A, 0.685, 0.446)
        plinth(O, u, v)
    wall(O, 0, W, trim, 2.771, base, -0.04, 0.21, "Iron")
    entry(O, a + 0.874, b - 0.874, 0.341, 2.773, trim)
    for u, v in ((a + 0.104, a + 0.816), (b - 0.816, b - 0.103)):
        window(O, u, v, 1, 0.25, 0.154, 2.723, trim, 1.42)
    if lodge:
        shutter(O, 0.851, 6.265, -0.058, 2.58)
        staff(O, W - 4.354, W - 2.927, -0.044, trim)
        plaque(O, "car", 3.487, -0.147, 3.146, 0.86, 0.426)
        wall(O, a - 0.684, b + 0.684, 0x423730, 2.629, 2.923, -0.987, 1.218, "Iron")
        for x in (a - 0.931, b + 0.931):
            ivy(O, x, 0.017, 0.048, 1.387)
    else:
        for x in (a / 2, b + a / 2):
            framed(O, x, -0.055, 1.446, a - 0.824, 1.877, 0x404548, trim)
            if key == "offices":
                vent(O, x, -0.062, 1.421, a - 1.065, 1.476, 19)
            else:
                blades(O, x, -0.13, 1.421, a - 0.939, 1.795, 18)
    plaque(O, "store", facade, -0.139, 3.163, 2.263, 0.444, "Lit", trim, 0.136)
    light(O, facade, 1.377, 2.828, 71)
    lift(O, facade, 2.834)
views = {"front": ((W * 0.437, -max(6, W * 0.842), 1.657), (W * 0.5, 0.0, 2.313), 48)}
