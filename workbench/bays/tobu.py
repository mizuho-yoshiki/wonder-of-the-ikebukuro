"""Station arcade. A single doorway, a poster case, paired doors and three
exhibition windows. The display contents and hardware are studies, not a claim
about today's campaign or the shops behind the glass.
"""

from service import *

bays = [
    ("northGate", "plaza", 0),
    ("bridgeGate", "plaza", 10),
    ("tobu", "plaza", 18),
    ("tobuCloth", "plaza", 25),
    ("tobuBag", "plaza", 33),
    ("tobuJewels", "plaza", 41),
]
views = {
    "pull": ((0.947, -0.967, 1.286), (0.074, 0.212, 1.118), 35),
    "double": ((7.693, -2.866, 1.568), (10.24, 0.2, 1.646), 24),
    "poster": ((16.627, -1.266, 1.218), (17.837, 0.173, 1.507), 23),
    "drape": ((24.275, -0.83, 1.318), (23.65, 0.817, 1.449), 29),
    "leather": ((31.783, -1.061, 1.324), (33.072, 0.589, 1.334), 29),
    "velvet": ((41.654, -0.241, 1.29), (41.031, 0.678, 1.523), 42),
}
lamps = [((x, 0.389, 2.85), 86, 1.309) for x in (-2.08, 0.233, 2.31, 8.9, 11.3, 17.43, 18.58)]
lamps += [((x + i, 0.25, 2.842), 71, 1.142) for x in (25, 33, 41) for i in (-1.55, 0.18, 1.61)]
SABLE, CHAMPAGNE, DEEP = 0x473B37, 0xB99A6F, 0x272527


def lobby(s):
    north = s.key == "northGate"
    span, drop = (3.21, 3.4555) if north else (2.357, 3.0585)
    for u in [0] if north else [-1.2135, 1.2135]:
        a = s.group("Paired bronze leaves", (u, 0, 0))
        # Rail pocket and light strip over the second set of doors. Match the
        # dry entry mat width and keep the floor level with the existing sill.
        a.box(DEEP, 0, 2.269, -0.017, span - 0.072, 0.022, 0.068, iron)
        a.box(CHAMPAGNE, 0, 0.043, -0.087, span, 0.011, 0.102, iron)
        a.edge(0x655549, 0, 2.394, -1.724, span - 0.024, 0.111, 0.141, iron)
        a.box(CHAR, 0, 2.345, -1.648, span - 0.052, 0.019, 0.011, iron)
        a.box(0xFFDEAC, 0, 2.294, -1.733, span - 0.127, 0.011, 0.057, bulb)
        a.box(0x282526, 0, 0.107, -1.727, span, 0.144, 0.044, iron)
        a.edge(0x395058, 0, 2.342, 0.087, 0.079, 0.026, 0.013, enamel, tier=F)
        a.disc(0xA2E398, 0.051, 2.343, 0.087, 0.008, 0.003, bulb, tilt=pi / 2, tier=F)
        for sign in (-1, 1):
            x = sign * span * 0.095
            a.bar(CHAMPAGNE, (x, 0.763, -0.114), (x, 1.452, -0.114), 0.023, steel)
            for y in (0.797, 1.421):
                a.bar(SABLE, (x, y, -0.123), (x, y, -0.035), 0.022, iron)
                a.disc(CHAMPAGNE, x, y, -0.039, 0.051, 0.021, steel, tilt=pi / 2, tier=F)
                a.disc(0xEBD2A3, x, y, 0.056, 0.025, 0.016, steel, tilt=pi / 2, tier=F)
            a.box(CHAMPAGNE, sign * span / 4, 0.222, 0.016, span / 2 - 0.041, 0.012, 0.011, steel, tier=F)
            a.box(SABLE, sign * span / 4, 0.964, -1.723, span / 2 - 0.027, 0.062, 0.053, iron)
            a.disc(CHAMPAGNE, sign * 0.071, 0.144, 0.022, 0.046, 0.018, iron, tilt=pi / 2, tier=F)
            a.box(DEEP, sign * 0.071, 0.143, 0.032, 0.006, 0.018, 0.004, iron, tier=F)
            for y in (0.438, 1.87):
                x = sign * (span / 2 - 0.018)
                a.disc(0x867255, x, y, 0.031, 0.028, 0.131, iron, tier=F)
            x = sign * span * 0.271
            a.disc(0x483E3B, x, drop - 0.009, -1.379, 0.212, 0.04, iron)
            a.disc(IVORY, x, drop - 0.032, -1.379, 0.171, 0.012, bulb)


def posters(s):
    # Independent cassettes hanging clear of the back of the cabinet.
    for e in (-1, 1):
        q = s.group("Light box", (0.643 * e, 1.53, -0.287))
        for u in (-0.481, 0.481):
            q.box(DEEP, u, 0, -0.13, 0.031, 1.714, 0.084, iron)
            for t in (-1, 1):
                q.edge(0x75716D, u, t * 0.701, -0.066, 0.067, 0.132, 0.126, steel)
                q.edge(CHAMPAGNE, u, t * 0.726, 0.045, 0.049, 0.058, 0.031, iron, tier=F)
                q.disc(0x8A7356, u, t * 0.719, 0.061, 0.013, 0.005, iron, tilt=pi / 2, tier=F)
        q.box(SABLE, 0, 0.761, 0.121, 1.197, 0.02, 0.112, iron)
        for u in (-0.561, 0.561):
            q.box(SABLE, u, 0.754, 0.069, 0.02, 0.027, 0.121, iron)
        s.box(0x796E65, e * 1.227, 3.166, 0.115, 0.037, 0.928, 0.086, iron)
        s.edge(0x675D55, e * 1.622, 1.535, 0.031, 0.058, 0.125, 0.048, iron)
        s.disc(CHAMPAGNE, e * 1.622, 1.535, 0.059, 0.037, 0.017, steel, tilt=pi / 2, tier=F)
        s.box(BLACK, e * 1.622, 1.536, 0.069, 0.018, 0.006, 0.004, iron, tier=F)
        for y in (0.91, 2.141):
            s.disc(0x676257, e * 1.668, y, 0.061, 0.029, 0.148, iron)
    s.box(0x574D45, 0, 0.687, 0.038, 3.45, 0.034, 0.079, iron)


def card(s, x, y, z, angle, finish=CHAMPAGNE):
    q = s.group("Bent card and foot", (x, y, z), angle, tier=F)
    q.edge(finish, 0, 0.004, 0, 0.117, 0.008, 0.043, steel)
    p = q.group("Engraved card", (0, 0.034, 0), tilt=-0.194)
    p.box(0xF9E8C6, 0, 0, 0, 0.111, 0.059, 0.005, linen)
    for i, w in enumerate((0.073, 0.043, 0.057)):
        p.box(0x544139, 0, 0.013 - 0.012 * i, 0.003, w, 0.004, 0.001, linen)


def hats(s):
    for i, h in enumerate((0.317, 0.737, 0.462)):
        x = (-0.943, 0.207, 1.486)[i]
        y = h + 0.412
        u = x if i == 1 else x + 0.254
        s.disc(SABLE, u, y + 0.006, -0.676, 0.175, 0.012, oak)
        s.disc(CHAMPAGNE, u, y + 0.217, -0.676, 0.116, 0.023, steel)
        s.shadow(u, y, -0.676, 0.223, 0.238)
        card(s, x + 0.384, y, -0.457, 0.096 * (i - 1))
        # The stepped plinths fold inwards at their bottom edge.
        s.box(SABLE, x, 0.437, -0.372, 0.964, 0.046, 0.012, oak)
        for sign in (-1, 1):
            s.box(BRASS, x + sign * 0.482, 0.408 + 0.5 * h, -0.37, 0.008, h - 0.028, 0.017, iron, tier=F)
    for i in range(6):
        x = -1.877 + 0.218 * i
        h = 0.706 if i % 3 == 1 else 0.613 + 0.086 * cos(i * 3.67)
        # Basting thread loops and paper labels on selected folded ends.
        a = s.group("Swatch", (x, 2.112 - h, -0.73), tier=F)
        if i % 2 == 0:
            a.bar(SABLE, (0.01, 0.164, -0.045), (0.056, 0.121, 0.007), 0.003, linen)
            a.box(0xDBC59D, 0.056, 0.086, 0.005, 0.039, 0.076, 0.004, linen, roll=-0.128)
            a.box(SABLE, 0.059, 0.099, 0.008, 0.018, 0.007, 0.002, linen)
        for side in (-1, 1):
            s.disc(CHAMPAGNE, x + side * 0.094, 2.03, -0.827, 0.039, 0.016, steel, roll=pi / 2, tier=F)


def valise(s):
    for i in range(3):
        x = -1.438 + i * 1.441
        y = (0.682, 0.899, 0.794)[i]
        s.edge(SABLE, x, 0.432, -0.169, 1.159, 0.049, 0.017, iron)
        for j in range(2):
            h = 1.394 + 0.693 * j + (0.083 if i == 1 else -0.073)
            s.box(CHAMPAGNE, x, h - 0.011, -0.966, 1.182, 0.011, 0.012, steel)
            for e in (-1, 1):
                u = x + e * 0.502
                s.disc(CHAMPAGNE, u, h - 0.059, -1.183, 0.049, 0.031, iron)
                # Continuous under-shelf carriage from the rear panel.
                s.box(0x82582F, u, h - 0.057, -1.276, 0.061, 0.026, 0.377, iron)
                s.bar(CHAMPAGNE, (u, h - 0.203, -1.455), (u, h - 0.056, -1.132), 0.019, steel)
        for e in (-1, 1):
            u = x + e * 0.237
            a = s.group("Clasp", (u, y + 0.006, -0.488), yaw=-0.191 * e, tier=F)
            cut = (i + (1 if e > 0 else 4)) % 5
            h = (1.12, 0.98, 0.864, 1.02, 0.875)[cut]
            a.disc(DEEP, 0, h * 0.108, 0.086, 0.011, 0.003, iron, tilt=pi / 2)
            a.disc(CHAMPAGNE, 0, h * 0.108, 0.09, 0.006, 0.009, steel, tilt=pi / 2)
            a.box(CHAMPAGNE, 0, h * 0.108, 0.094, 0.016, 0.004, 0.004, steel)
            for k in (-1, 1):
                a.disc(SABLE, k * 0.08, h * 0.178, 0.058, 0.009, 0.004, steel, tilt=pi / 2)
            card(s, u + e * 0.07, y + 0.002, -0.247, -0.088 * e)


def jewels(s):
    for i in range(-2, 3):
        x = i * 0.865
        y = 1.324 - abs(i) * 0.164
        s.disc(0x5F5243, x, 0.426, -0.762, 0.712, 0.047, oak)
        s.disc(CHAMPAGNE, x, y - 0.044, -0.762, 0.698, 0.017, steel)
        s.disc(CHAMPAGNE, x, y - 0.068, -0.762, 0.701, 0.006, steel, tier=F)
        card(s, x + 0.006, y + 0.032, -0.538, -i * 0.111)
        for e in (-1, 1):
            a = s.group("Jewellery pad", (x + e * 0.169, y + 0.032, -0.649), tier=F)
            a.edge(0x63412C, 0, 0.004, 0, 0.099, 0.009, 0.094, oak)
            a.edge(0xB59565, 0, 0.038, 0, 0.089, 0.008, 0.085, iron)
            a.part("loop", CHAMPAGNE, 0, 0.063, 0.003, 0.03, 0.006, 0.03, steel, tilt=0.994)
        # Narrow seams bridge the timber face to the metal rings.
        for k in (-2, -1, 0, 1, 2):
            t = k * 0.34906585
            s.box(
                0xBFA284,
                x + 0.329 * sin(t),
                (y + 0.381) / 2,
                -0.762 + 0.329 * cos(t),
                0.008,
                y - 0.527,
                0.012,
                oak,
                yaw=t,
                tier=F,
            )


def furnish(s, meta):
    {
        "northGate": lobby,
        "bridgeGate": lobby,
        "tobu": posters,
        "tobuCloth": hats,
        "tobuBag": valise,
        "tobuJewels": jewels,
    }[s.key](s)
