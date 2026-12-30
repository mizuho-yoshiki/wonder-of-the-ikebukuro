"""Two operations under the JR sign. Keep 71 cm free for a swing gate beside
the service desks and a full work lane between the hatch and espresso machine.
No fares, traveller names, receipts or makes are copied from real customers.
"""

from service import *

bays = [("railDesk", "train", 0), ("stationBar", "brew", 5)]
views = {
    "chair": ((-3.084, 3.117, 1.356), (-2.277, 5.596, 0.718), 24),
    "forms": ((-0.69, 4.947, 1.21), (-1.498, 5.898, 0.874), 32),
    "wicket": ((-3.976, 4.096, 1.295), (-3.824, 5.64, 0.879), 28),
    "stamp": ((-2.228, 6.916, 1.446), (-1.55, 5.886, 0.855), 30),
    "paper": ((11.797, 2.833, 1.528), (12.414, 3.708, 1.184), 26),
    "sleeve": ((14.128, 2.199, 1.422), (13.497, 3.818, 1.295), 29),
    "machine": ((12.475, 3.97, 1.404), (12.785, 5.34, 1.101), 32),
}
lamps = [((x, 5.231, 3.012), 122, 1.161) for x in [-4.202, -2.409, -0.912]]
lamps += [((x, 4.34, 2.683), 76, 0.84) for x in [10.808, 12.481, 14.205]]
JADE, WHITE, WARM, DARK = 0x1C644A, 0xF6F0DC, 0xCDB392, 0x333632


def poster(j):
    return (j * 240 + (64 if j >= 4 else 0), 268, 238, 360)


def stapler(a, x, z):
    p = a.group("Paper stapler", (x, 0, z), 0.203, tier=F)
    p.edge(DARK, 0, 0.006, 0, 0.043, 0.012, 0.141, iron)
    p.box(INOX, 0, 0.02, -0.055, 0.034, 0.029, 0.02, steel)
    p.edge(SILVER, 0, 0.031, 0, 0.04, 0.013, 0.135, steel, tilt=-0.098)
    p.edge(0x24846F, 0, 0.045, -0.007, 0.048, 0.024, 0.128, plastic, tilt=-0.095)


def consult(s):
    for i, x in enumerate([-3.18, -1.24]):
        # Keyboards face the agent. Top folds of the leaflet holder face the
        # customer. Clear the form, pen, PIN pad and the floor beneath the seat.
        a = s.group("Counter " + str(i + 1), (x, 0.8025, -5.81))
        a.edge(DARK, 0.296, 0.013, -0.331, 0.427, 0.026, 0.147, plastic, tilt=-0.041)
        for j in range(4):
            a.box(
                0x736D66,
                0.279,
                0.027,
                -0.38 + 0.029 * j,
                0.33 - 0.049 * (j == 0),
                0.008,
                0.021,
                plastic,
                tier=F,
            )
        a.part("cushion", BLACK, 0.013, 0.019, -0.344, 0.068, 0.041, 0.107, plastic)
        a.edge(0x7E817E, 0.339, 0.226, -0.143, 0.439, 0.274, 0.007, enamel, tier=F)
        a.edge(DARK, -0.127, 0.004, -0.069, 0.138, 0.008, 0.064, steel)
        for y, z, u, v in [(0.007, -0.083, 0.132, -0.062), (0.132, -0.062, 0.185, 0.015)]:
            a.bar(0x292C2C, (-0.127, y, z), (-0.127, u, v), 0.009, plastic, tier=F)
        a.bar(0x292C2C, (-0.127, 0.185, 0.015), (0.267, 0.199, -0.073), 0.009, plastic, tier=F)
        p = a.group("Copy tray", (-0.521, 0, -0.151))
        p.edge(0x575D60, 0, 0.084, 0, 0.401, 0.168, 0.309, plastic)
        p.edge(0xE0DBCC, 0, 0.177, 0, 0.386, 0.041, 0.289, plastic)
        p.box(DARK, 0, 0.133, 0.154, 0.281, 0.04, 0.016, iron)
        p.edge(0x494C4E, 0, 0.11, 0.184, 0.279, 0.012, 0.082, plastic)
        p.box(IVORY, 0, 0.119, 0.177, 0.239, 0.003, 0.068, linen, tier=F)
        for j in range(4):
            p.box(
                JADE if j else 0xADDB91, -0.156 + j * 0.027, 0.173, 0.147, 0.015, 0.009, 0.011, bulb, tier=F
            )
        # Make the staff side a working face too, with a drawer and pulls.
        a.box(WARM, 0, -0.141, -0.412, 1.725, 0.162, 0.069, oak)
        a.bar(SILVER, (-0.121, -0.144, -0.48), (0.121, -0.144, -0.48), 0.015, steel, tier=F)
        for e in (-1, 1):
            a.bar(SILVER, (e * 0.108, -0.144, -0.48), (e * 0.108, -0.144, -0.441), 0.013, steel, tier=F)
            a.box(0x936545, e * 0.896, -0.396, -0.146, 0.047, 0.669, 0.649, oak)
            # Frame runs up the outside of the upholstered back.
            s.bar(INOX, (x + e * 0.201, 0.279, -4.63), (x + e * 0.219, 0.631, -4.534), 0.027, steel)
            s.bar(INOX, (x + e * 0.219, 0.631, -4.534), (x + e * 0.219, 0.858, -4.536), 0.027, steel)
            for y in (0.636, 0.843):
                s.bar(SILVER, (x + e * 0.219, y, -4.575), (x + e * 0.219, y, -4.511), 0.024, steel, tier=F)
            for z in (-5.05, -4.63):
                s.disc(0x45423B, x + e * 0.201, 0.037, z, 0.054, 0.037, iron, tier=F)
        s.box(0x784C35, x, 0.07, -5.63, 1.869, 0.086, 0.039, oak)
        a.box(0xA38B67, 0, -0.032, 0.509, 1.876, 0.046, 0.013, iron)
        t = a.group("Information", (-0.188, 0, 0.324), yaw=0.137)
        t.edge(0x584E41, 0, 0.009, 0, 0.173, 0.018, 0.158, oak)
        for e in (-1, 1):
            t.box(SILVER, e * 0.078, 0.049, -0.016, 0.006, 0.091, 0.109, steel)
        for k in range(3):
            q = t.group("Brochure", (0, 0.017 + 0.026 * k, 0.031 - 0.034 * k), tilt=-0.106)
            q.box(IVORY, 0, 0.092, 0, 0.125, 0.184, 0.028, linen)
            q.ticket(poster((k + i * 3) % 8), 0, 0.092, 0.015, 0.122, 0.179, kind=ink)
        t.box(0x9C8E7A, 0, 0.041, 0.052, 0.154, 0.016, 0.013, steel)
        stapler(a, 0.721, -0.264)
        # The small number indicator needs its own base.
        a.edge(SILVER, -0.475, 0.006, 0.031, 0.103, 0.012, 0.052, steel)
        for side in (-1, 1):
            a.box(DARK, -0.475 + side * 0.087, 0.111, 0.299, 0.012, 0.022, 0.075, plastic, tier=F)
    s.edge(0xC5AE8D, -4.495, 0.543, -5.596, 0.678, 0.523, 0.052, oak)
    s.box(0x805D3F, -4.495, 0.792, -5.592, 0.679, 0.036, 0.062, oak)
    s.box(JADE, -4.495, 0.595, -5.567, 0.669, 0.047, 0.008, plastic)
    for y in (0.351, 0.689):
        s.edge(SILVER, -4.823, y, -5.597, 0.08, 0.067, 0.068, steel)
        s.disc(SILVER, -4.817, y, -5.557, 0.023, 0.077, steel)
    s.box(BLACK, -4.13, 0.714, -5.598, 0.121, 0.058, 0.047, steel)
    for i in range(6):
        q = s.group("Rear cupboard", (-4.18 + i * 0.697, 0.024, -7.213))
        q.box(0xB28861, 0, 0.647, 0, 0.63, 1.217, 0.017, oak)
        for side in (-1, 1):
            q.disc(BRASS, side * 0.085, 0.999, 0.014, 0.029, 0.033, steel, tilt=pi / 2, tier=F)
        q.box(0x725035, 0, 0.033, 0.005, 0.644, 0.037, 0.051, oak)
        if i in (0, 2, 3):
            for k in range(3):
                a = s.group("Files", (i * 0.697 - 4.436 + k * 0.07, 1.345, -7.447))
                h = 0.271 + (k % 2) * 0.044
                a.edge([0x263E4C, 0x497455, 0x79542D][k], 0, h / 2, 0, 0.062, h, 0.312, linen)
                a.box(MILK, 0, h * 0.635, 0.159, 0.039, 0.088, 0.008, linen, tier=F)
                a.disc(SILVER, 0, 0.051, 0.157, 0.018, 0.007, steel, tilt=pi / 2, tier=F)
    for u in (-0.69, -0.504):
        s.box(DARK, u, 0.993, -1.864, 0.029, 0.089, 0.017, iron)
        s.box(SILVER, u, 1.025, -1.902, 0.029, 0.021, 0.092, iron)
    s.box(0x514D47, -0.597, 0.088, -1.937, 0.419, 0.097, 0.043, iron)


def delivery(s):
    ledge = s.group("Takeaway", (0, 1.0465, -3.65))
    # Valve bags are supported by their gusset, with folded and crimped tops.
    q = ledge.group("Roast flight", (7.748, 0, 0.182))
    q.edge(0x583827, 0, 0.009, 0, 0.567, 0.018, 0.207, oak)
    for dx in (-0.278, 0.278):
        q.box(0x714A2A, dx, 0.034, 0, 0.014, 0.058, 0.205, oak)
    for j in range(3):
        a = q.group(
            "Coffee sack", ((j - 1) * 0.166, 0.018, 0.027 * (j % 2 - 0.5)), yaw=[0.098, -0.031, -0.14][j]
        )
        h = 0.204 + j * 0.018
        a.edge(0xAD7F50, 0, h / 2, 0, 0.131, h, 0.092, linen)
        a.edge(0xBB8E5A, 0, h - 0.002, 0, 0.128, 0.056, 0.049, linen)
        a.edge(0x785434, 0, h + 0.027, 0, 0.137, 0.02, 0.017, linen, tilt=0.18)
        a.ticket((508 + j * 145, 584, 144, 230), 0, h / 2 - 0.006, 0.047, 0.109, 0.176, kind=ink)
        a.disc(0x775B3C, 0, h + 0.006, 0.025, 0.016, 0.006, plastic, tilt=pi / 2, tier=F)
    # Accessible opening at x=6.3..8.46. The fixed right return houses
    # dispensers and empty sleeves, never finished drinks left on the sill.
    for i, x in enumerate([6.42, 6.57, 6.72, 8.118, 8.27, 8.398]):
        ledge.disc(0x43352B, x, 0.009, 0.142, 0.124, 0.018, iron)
        ledge.part("loop", INOX, x, 0.032, 0.142, 0.122, 0.012, 0.122, steel, tier=F)
        for j in (-1, 1):
            ledge.disc(SILVER, x + j * 0.057, 0.024, 0.142, 0.008, 0.033, steel, tier=F)
    c = ledge.group("Kraft collars", (9.071, 0, -0.202))
    c.edge(0x2E382F, 0, 0.012, 0, 0.624, 0.024, 0.237, iron)
    for j in range(3):
        x = (j - 1) * 0.201
        for k in range(3 + j):
            c.edge(0xBC8B58, x, 0.03 + 0.022 * k, 0, 0.165, 0.019, 0.146, linen, tier=F)
        c.box(0x3D4C43, x, 0.111, -0.105, 0.189, 0.193, 0.015, iron)
        c.box(0x29382E, x, 0.046, 0.096, 0.197, 0.064, 0.012, iron)
        c.box(BRASS, x, 0.048, 0.105, 0.113, 0.026, 0.007, steel, tier=F)
    for j in range(4):
        x = 7.489 + j * 0.137
        ledge.disc(0x877254, x, 0.284, -0.178, 0.084, 0.019, steel)
        ledge.disc(DARK, x, 0.303, -0.178, 0.053, 0.031, plastic)
        ledge.disc([0xD7AE7B, 0xBFAE96, 0x9E7951, 0x653924][j], x, 0.189, -0.178, 0.106, 0.019, linen, tier=F)
        ledge.bar(0xDDCEB7, (x, 0.391, -0.234), (x, 0.367, -0.244), 0.011, plastic, tier=F)
    # Shelves with separate supporting pins, clips and hinges.
    for sign in (-1, 1):
        x = 5.935 + sign * 0.288
        ledge.box(STONE, x, 0.351, -0.182, 0.018, 0.697, 0.019, steel)
        for y in (0.033, 0.341, 0.668):
            ledge.disc(0x8C8471, x, y - 0.012, -0.182, 0.036, 0.021, steel)
        for y in (0.082, 0.915):
            ledge.box(INOX, 8.811 + sign * 0.301, y, 0.038, 0.042, 0.069, 0.033, steel)
    # Customer screen plinth, tip of receipt and short card-terminal stand.
    ledge.edge(BLACK, 7.133, 0.013, 0.114, 0.258, 0.026, 0.206, iron)
    ledge.edge(0x3C4143, 7.387, 0.071, 0.219, 0.114, 0.093, 0.132, iron)
    ledge.box(0x6DBA98, 7.387, 0.127, 0.224, 0.095, 0.016, 0.111, enamel, tilt=0.213)
    ledge.edge(BLACK, 7.387, 0.015, 0.219, 0.122, 0.03, 0.144, iron)
    ledge.box(MILK, 7.387, 0.053, 0.292, 0.072, 0.004, 0.054, linen, tilt=0.367, tier=F)
    for x in (6.273, 8.478):
        ledge.bar(BLACK, (x, 0.313, 0.067), (x, 0.622, 0.067), 0.019, iron)
        for y in (0.322, 0.613):
            ledge.bar(SILVER, (x, y, -0.007), (x, y, 0.069), 0.014, steel)
    # Steam wand grips, gasket and catch vessel at the fixed station.
    for e in (-1, 1):
        x = 7.55 + e * 0.248
        s.disc(0x352F27, x, 1.312, -5.377, 0.157, 0.011, iron, tier=F)
        s.part("cup", IVORY, x, 1.21, -5.376, 0.131, 0.094, 0.131, china, tier=F)
        s.part("loop", IVORY, x + e * 0.074, 1.216, -5.376, 0.051, 0.01, 0.05, china, tilt=pi / 2, tier=F)
        s.bar(DARK, (7.55 + e * 0.514, 1.362, -5.284), (7.55 + e * 0.532, 1.292, -5.282), 0.038, iron)
    for x in [6.481, 7.246, 8.011, 8.776, 9.541]:
        s.edge(0x5E3720, x, 0.523, -5.236, 0.736, 0.861, 0.044, oak)
        s.edge(SILVER, x, 0.856, -5.191, 0.235, 0.03, 0.052, iron)
    # Both ends of the retractable barrier and the fixed pavement frame.
    for x in (5.58, 7.112):
        s.disc(0x303537, x, 0.009, -2.19, 0.332, 0.015, iron)
        s.disc(SILVER, x, 0.981, -2.19, 0.097, 0.011, steel)
        s.disc(0xAD9055, x, 0.873, -2.19, 0.099, 0.008, steel, tier=F)
    for x in (9.673, 10.374):
        for sign in (-1, 1):
            s.disc(0x272928, x, 0.022, -2.727 + sign * 0.269, 0.061, 0.042, iron)


def furnish(s, meta):
    (delivery if s.key == "stationBar" else consult)(s)
