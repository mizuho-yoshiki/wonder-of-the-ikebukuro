"""A luthier's display and a two-chair barber. Both seen from the north street."""

from service import *
from carve import profile

bays = [("guitar", "upper", 0), ("barber", "upper", 10)]
views = {
    "bridge": ((0.49, -0.154, 1.47), (0.924, 0.648, 1.013), 35),
    "amp": ((2.511, 0.098, 1.084), (1.93, 0.688, 0.893), 33),
    "wall": ((-0.154, 0.801, 1.484), (-0.375, 3.01, 1.671), 28),
    "chairs": ((8.623, 0.263, 1.655), (10.397, 1.619, 0.98), 28),
    "basin": ((10.264, 2.219, 1.611), (9.69, 2.97, 1.071), 29),
    "jack": ((10.83, 0.445, 0.676), (11.31, 1.18, 0.692), 36),
}
lamps = (
    [((x + 0.33, 0.705, 2.303), 152, 1.72) for _, _, x in bays]
    + [((x - 0.595, 2.351, 2.197), 123, 1.215) for _, _, x in bays]
    + [((x + 0.487, -1.285, 2.525), 106, 2.181) for _, _, x in bays]
)

NUT, EBONY, COCOA, TOLEX = 0xF1D9B1, 0x211D1A, 0x673321, 0x393638


def bodies():
    half = [
        (0, -0.51),
        (0.23, -0.479),
        (0.428, -0.382),
        (0.49, -0.214),
        (0.451, -0.091),
        (0.294, 0.073),
        (0.357, 0.239),
        (0.321, 0.39),
        (0.212, 0.467),
        (0, 0.5),
    ]
    profile("dreadnought", half + [(-x, y) for x, y in half[-2:0:-1]])
    profile(
        "strat",
        [
            (-0.03, -0.48),
            (0.204, -0.467),
            (0.433, -0.391),
            (0.486, -0.262),
            (0.312, 0.071),
            (0.397, 0.23),
            (0.344, 0.299),
            (0.236, 0.225),
            (0.178, 0.202),
            (0.101, 0.301),
            (-0.155, 0.288),
            (-0.274, 0.461),
            (-0.383, 0.468),
            (-0.417, 0.359),
            (-0.308, 0.09),
            (-0.456, -0.152),
            (-0.436, -0.35),
            (-0.276, -0.46),
        ],
    )
    profile(
        "guard",
        [
            (0, -0.46),
            (0.389, -0.374),
            (0.474, -0.23),
            (0.283, 0),
            (0.354, 0.329),
            (0.285, 0.38),
            (0.17, 0.281),
            (-0.199, 0.381),
            (-0.321, 0.194),
            (-0.205, -0.142),
        ],
        rim=0.009,
    )
    profile(
        "shell",
        [
            (-0.24, 0.499),
            (-0.424, 0.238),
            (-0.466, -0.071),
            (-0.236, -0.404),
            (0.354, -0.47),
            (0.452, -0.184),
            (0.285, -0.026),
            (0.119, 0.216),
        ],
        rim=0.005,
    )


def instrument(g, tint, solid=False, scale=1, guard=True):
    # All references use the back of the instrument, not the glass display plane.
    u = scale

    def disc(t, x, y, z, d, kind=steel, layer=F):
        g.disc(t, x * u, y * u, z * u, d * u, 0.004 * u, kind, tilt=pi / 2, tier=layer)

    def box(t, x, y, z, w, h, d, m=oak, tier=H):
        g.box(t, x * u, y * u, z * u, w * u, h * u, d * u, m, tier=tier)

    def face(shape, t, x, y, z, w, h, d, m, tier):
        g.part(shape, t, x * u, y * u, z * u, w * u, h * u, d * u, m, tier=tier)

    w, h, d = (0.334, 0.468, 0.048) if solid else (0.394, 0.496, 0.114)
    if solid:
        face("strat", tint, 0, 0, d / 2, w, h, d, enamel, E)
        face("guard", IVORY, 0.039, -0.044, d + 0.004, 0.189, 0.268, 0.006, plastic, H)
        for y in [0.056, -0.046, -0.102]:
            box(EBONY, 0, y, d + 0.012, 0.084, 0.024, 0.01, satin)
            for j in [-1, 1]:
                disc(INOX, j * 0.034, y, d + 0.018, 0.006)
        for n in range(2):
            disc(MILK, 0.078 + n * 0.031, -0.11 - n * 0.032, d + 0.011, 0.021)
        bridge = INOX
    else:
        face("dreadnought", COCOA, 0, 0, d / 2, w, h, d, oak, E)
        face("dreadnought", NUT, 0, 0, d + 0.001, w - 0.002, h - 0.002, 0.005, linen, H)
        face("dreadnought", tint, 0, 0, d + 0.004, w - 0.012, h - 0.011, 0.004, oak, E)
        disc(EBONY, 0, 0.017, d + 0.008, 0.127, oak, H)
        disc(0xD09957, 0, 0.017, d + 0.011, 0.116, oak, F)
        disc(0x1C1410, 0, 0.017, d + 0.014, 0.103, 0, E)
        if guard:
            face("shell", 0x522620, 0.078, -0.004, d + 0.01, 0.059, 0.149, 0.006, satin, H)
        bridge = EBONY
    # Frets run progressively closer together towards the bridge.
    box(bridge, 0, -0.144, d + 0.015, 0.148, 0.033, 0.015)
    box(IVORY, 0, -0.14, d + 0.024, 0.09, 0.005, 0.004, linen, F)
    box(COCOA, 0, 0.447, d - 0.013, 0.059, 0.499, 0.031, oak, E)
    box(EBONY, 0, 0.372, d + 0.012, 0.061, 0.578, 0.016, oak, E)
    box(NUT, 0, 0.662, d + 0.021, 0.061, 0.012, 0.008, linen, H)
    box(tint if solid else COCOA, 0, 0.743, d - 0.005, 0.089, 0.156, 0.038, oak, E)
    for j in range(1, 19):
        y = 0.661 - 0.803 * (1 - 2 ** (-j / 12))
        if y < 0.084:
            break
        box(INOX, 0, y, d + 0.021, 0.061, 0.003, 0.002, steel, F)
        if j in (3, 5, 7, 9, 12):
            disc(NUT, 0, y + 0.009, d + 0.021, 0.005, china)
    for j in range(6):
        x = (j - 2.5) * 0.0099
        # The strings terminate at the saddle and nut, with the tuning posts above.
        box(0xDAC499, x, 0.261, d + 0.026, 0.0015, 0.805, 0.00125, steel, F)
        sign = -1 if j < 3 else 1
        y = 0.689 + 0.045 * (j % 3)
        box(INOX, sign * 0.05, y, d - 0.006, 0.031, 0.009, 0.01, steel, H)
        box(IVORY, sign * 0.064, y, d - 0.006, 0.015, 0.024, 0.016, china, H)
        disc(INOX, sign * 0.028, y, d + 0.016, 0.011)
        disc(NUT, x, -0.151, d + 0.024, 0.0055)


def guitars(s):
    bodies()
    rack = s.group("Rear hanging system")
    rack.box(EBONY, 0, 2.132, -3.199, 6.6, 0.115, 0.067, oak, tier=E)
    rack.box(BRASS, 0, 2.116, -3.158, 6.61, 0.008, 0.017, steel)
    for i, tint in enumerate(
        [0xC8924F, 0x712824, 0xF1B95A, 0x84372E, 0xE5A85F, 0x442322, 0xEFD39C, 0xA4743F, 0x844927, 0xC4944B]
    ):
        x = -2.953 + 0.654 * i
        u = 1 if i not in (1, 7, 8) else (0.784 if i == 1 else 0.661)
        y = 2.142 - 0.659 * u
        rack.box(TOLEX, x, 2.119, -3.056, 0.092, 0.045, 0.219, iron)
        for side in (-1, 1):
            rack.bar(EBONY, (x + side * 0.04 * u, 2.13, -3.056), (x + side * 0.04 * u, 2.141, -2.902), 0.019)
        # Front of the fretboard is 1–2 cm forward of the soundboard.
        instrument(s.group("Hanging %02d" % i, (x, y, -3.039)), tint, scale=u, guard=i % 3 != 0)
    for i, (x, angle) in enumerate(((0.962, 0.21), (2.971, -0.245))):
        stand = s.group("Padded stand %d" % i, (x, 0.383, -0.695), yaw=angle)
        stand.shadow(0, 0, 0, 0.481, 0.547, tier=H)
        stand.bar(BLACK, (0, 0.011, -0.221), (0, 0.923, -0.087), 0.03)
        stand.bar(BLACK, (-0.065, 0.918, -0.087), (0.065, 0.918, -0.087), 0.025)
        for side in [-1, 1]:
            v = side * 0.163
            stand.bar(BLACK, (0, 0.048, -0.103), (v, 0.016, 0.224), 0.027)
            stand.bar(BLACK, (0, 0.018, -0.221), (v, 0.015, 0.224), 0.021)
            stand.bar(TOLEX, (v, 0.016, 0.224), (0.104 * side, 0.095, 0.113), 0.026)
            stand.bar(TOLEX, (0.104 * side, 0.095, 0.113), (0.104 * side, 0.093, -0.033), 0.029)
            stand.bar(TOLEX, (0.104 * side, 0.095, 0.113), (0.104 * side, 0.143, 0.127), 0.027)
            stand.bar(TOLEX, (0.057 * side, 0.918, -0.087), (0.057 * side, 0.934, 0.032), 0.017)
        instrument(
            stand.group("On stand", (0, 0.322, 0.001), tilt=-0.086),
            0xD59848 if i == 0 else 0x3C6E71,
            solid=bool(i),
        )
    amp = s.group("Woven cabinet", (1.97, 0.383, -0.754))
    amp.shadow(0, 0, 0, 1.037, 0.549)
    for sign in (-1, 1):
        for q in (-1, 1):
            amp.disc(EBONY, sign * 0.371, 0.023, q * 0.172, 0.058, 0.046)
    amp.edge(TOLEX, 0, 0.382, 0, 0.96, 0.674, 0.454, satin, tier=E)
    amp.edge(NUT, 0, 0.332, 0.23, 0.898, 0.533, 0.021, linen)
    amp.box(0x7F664D, 0, 0.332, 0.245, 0.877, 0.515, 0.015, linen, tier=E)
    for i in range(37):
        amp.box(0x443730, -0.422 + i * 0.0234, 0.333, 0.254, 0.009, 0.501, 0.006, oak, tier=F)
    for i in range(13):
        amp.box(0xCAAB76, 0, 0.096 + i * 0.0395, 0.258, 0.862, 0.004, 0.003, linen, tier=F)
    amp.box(EBONY, 0, 0.65, 0.238, 0.858, 0.077, 0.027, iron)
    for j in range(6):
        x = -0.281 + j * 0.098
        amp.bar(BRASS, (x, 0.65, 0.246), (x, 0.65, 0.284), 0.039)
        amp.box(NUT, x, 0.662, 0.286, 0.004, 0.013, 0.003, linen, tier=F)
    amp.disc(0xF1793A, 0.341, 0.65, 0.255, 0.025, 0.01, bulb, tilt=pi / 2)
    for x in (-0.127, 0.127):
        amp.edge(INOX, x, 0.735, 0.01, 0.052, 0.041, 0.074, iron)
    amp.edge(BLACK, 0, 0.772, 0.01, 0.277, 0.048, 0.054, satin)
    # Empty loop waiting to be plugged in. Hook fixed to the side plate.
    amp.edge(BRASS, -0.49, 0.605, 0, 0.049, 0.021, 0.069, steel)
    for j in range(3):
        amp.part("loop", EBONY, -0.49 - j * 0.012, 0.499, 0, 0.212, 0.012, 0.226, satin, roll=pi / 2, tier=F)
    for x, z, n in ((-1.486, -1.489, 3), (-1.233, -1.621, 4)):
        for k in range(n):
            kit = s.group("Spare strings", (x, 1.053 + 0.012 * k, z), yaw=0.143 * k)
            kit.box(IVORY, 0, 0.006, 0, 0.164, 0.012, 0.159, linen)
            kit.box(VERM, 0, 0.013, 0.02, 0.13, 0.004, 0.046, linen, tier=F)


def chair(s, x, angle, leather):
    # Parked looking into the mirror. The pedestal stays centred while
    # the seat, both arm rests, headrest and footboard swivel as a unit.
    s.disc(0x38353A, x, 0.091, -1.268, 0.725, 0.05, satin, tier=E)
    s.disc(INOX, x, 0.127, -1.268, 0.703, 0.058, steel, tier=E)
    post(s, EBONY, x, 0.236, -1.268, 0.251, 0.164)
    post(s, INOX, x, 0.364, -1.268, 0.178, 0.136, steel)
    c = s.group("Hydraulic salon chair", (x, 0, -1.268), yaw=pi + angle)
    c.edge(EBONY, 0, 0.465, 0, 0.607, 0.103, 0.569, iron, tier=E)
    c.part("cushion", leather, 0, 0.577, 0.062, 0.688, 0.173, 0.632, satin, tier=E)
    c.edge(0x746256, 0, 0.57, 0.374, 0.595, 0.009, 0.009, linen)
    for dx in [-0.288, 0.288]:
        c.part("cushion", leather, dx, 0.644, 0.105, 0.122, 0.082, 0.503, satin)
        c.edge(0x464343, dx, 0.661, 0.106, 0.008, 0.004, 0.467, linen, tier=F)
    back = c.group("Tilting back", (0, 0.931, -0.306), tilt=-0.141)
    back.part("cushion", 0x383438, 0, 0, 0, 0.652, 0.757, 0.191, plastic, tier=E)
    back.part("cushion", leather, 0, 0.008, 0.087, 0.682, 0.724, 0.132, satin, tier=E)
    back.part("cushion", leather, 0, 0.18, 0.143, 0.531, 0.143, 0.061, satin)
    back.edge(0x201F20, 0, -0.031, -0.095, 0.417, 0.475, 0.045, plastic)
    back.edge(SILVER, 0, 0.015, -0.117, 0.124, 0.29, 0.024, steel)
    back.edge(STONE, 0, 0.044, -0.129, 0.083, 0.213, 0.005, iron)
    for i in [-1, 1]:
        back.edge(INOX, i * 0.105, 0.39, -0.023, 0.029, 0.146, 0.028, steel)
        for j in [-1, 1]:
            back.disc(INOX, i * 0.171, j * 0.174, -0.121, 0.016, 0.009, steel, tilt=pi / 2, tier=F)
        back.edge(0x504840, i * 0.293, 0.022, -0.087, 0.008, 0.501, 0.008, linen, tier=F)
    back.part("cushion", leather, 0, 0.514, 0.034, 0.389, 0.191, 0.194, satin, tier=E)
    back.part("cushion", 0x31292B, 0, 0.525, 0.122, 0.357, 0.144, 0.055, satin)
    for i in [-1, 1]:
        side = i * 0.37
        c.edge(0x39373A, side, 0.62, 0, 0.095, 0.258, 0.471, satin)
        c.edge(SILVER, i * 0.421, 0.632, 0, 0.016, 0.179, 0.36, steel)
        c.disc(0x241E24, i * 0.433, 0.651, -0.106, 0.074, 0.017, satin, roll=pi / 2)
        for q in (-0.196, 0.206):
            c.bar(INOX, (side, 0.579, q), (side, 0.802, q + 0.029), 0.042, steel)
        c.edge(INOX, side, 0.806, 0, 0.131, 0.045, 0.638, steel)
        c.part("cushion", leather, side, 0.86, 0.015, 0.142, 0.094, 0.651, satin, tier=E)
        c.bar(INOX, (0.219 * i, 0.439, 0.194), (0.219 * i, 0.24, 0.626), 0.032, steel)
        c.edge(SILVER, i * 0.269, 0.243, 0.625, 0.041, 0.034, 0.195, steel)
    c.edge(EBONY, 0, 0.237, 0.63, 0.557, 0.033, 0.212, satin, tier=E)
    for k in range(12):
        c.box(0x605B59, -0.236 + k * 0.043, 0.256, 0.63, 0.018, 0.009, 0.187, plastic, tier=F)
    # The pump lever sits below the arm on the accessible side.
    c.bar(INOX, (0, 0.24, -0.087), (0.254, 0.197, -0.286), 0.018, steel)
    c.edge(TOLEX, 0.266, 0.195, -0.312, 0.133, 0.03, 0.071, satin)


def shampoo(s, x, j):
    b = s.group("Sink and mixer", (x, 0.964, -2.98))
    b.part("bowl", 0xF8F5F1, 0, 0.077, 0.003, 0.589, 0.161, 0.442, china, tier=E)
    b.disc(STONE, 0, 0.034, 0.003, 0.069, 0.006, iron)
    b.disc(INOX, 0, 0.038, 0.003, 0.056, 0.006, steel)
    b.disc(EBONY, 0, 0.043, 0.003, 0.031, 0.006, iron, tier=F)
    b.bar(INOX, (0.067, 0, -0.222), (0.067, 0.284, -0.222), 0.034, steel)
    b.bar(INOX, (0.067, 0.278, -0.222), (0.039, 0.259, -0.085), 0.028, steel)
    b.bar(BLACK, (0.039, 0.259, -0.085), (0.039, 0.239, -0.085), 0.021, satin)
    for dx in [-0.137, 0.214]:
        b.disc(INOX, dx, 0.037, -0.219, 0.064, 0.074, steel)
        b.disc(VERM if dx < 0 else 0x426A7F, dx, 0.077, -0.219, 0.033, 0.007, plastic, tier=F)
    for k, t in enumerate([0x364B3A, 0xEED5B0, 0xA37348]):
        u = -0.614 + 0.105 * k
        y = [0.21, 0.156, 0.174][(j + k) % 3]
        b.part("flask", t, u, y * 0.5, 0.086, 0.084, y, 0.082, satin)
        b.disc(EBONY, u, y + 0.011, 0.086, 0.043, 0.023, satin)
        b.box(TOLEX, u - 0.012, y + 0.027, 0.086, 0.071, 0.011, 0.017, plastic, tier=F)
        b.box(IVORY, u, y * 0.403, 0.127, 0.053, 0.065, 0.002, linen, tier=F)
    for k in range(3 + j):
        b.part(
            "cushion",
            0xDFD8CB if k % 2 else 0x6B645E,
            0.499,
            0.031 + 0.061 * k,
            0.02,
            0.281,
            0.062,
            0.253,
            linen,
        )
        b.box(0xB0A997, 0.505, 0.027 + 0.061 * k, 0.146, 0.227, 0.006, 0.004, linen, tier=F)


def salon(s):
    for j, x in enumerate((-0.26, 1.34)):
        chair(s, x, 0.225 if j == 0 else -0.061, 0x28242A if j == 0 else 0x322B29)
        shampoo(s, x, j)
        for k in [-1, 1]:
            s.edge(COCOA, x + k * 0.324, 0.517, -2.718, 0.639, 0.744, 0.027, oak, tier=E)
            s.edge(BRASS, x + k * 0.093, 0.783, -2.691, 0.122, 0.024, 0.031, steel)
    # Tools rest upright on an open rolling trolley, clear of the sliding door.
    c = s.group("Stylist trolley", (1.913, 0, -0.413), yaw=0.079)
    for side in [-1, 1]:
        for q in [-1, 1]:
            x, z = side * 0.203, q * 0.151
            c.disc(TOLEX, x, 0.101, z, 0.073, 0.029, plastic, roll=pi / 2)
            c.bar(INOX, (x, 0.104, z), (x, 0.878, z), 0.024, steel)
    for i in range(4):
        c.edge(TOLEX, 0, 0.263 + 0.188 * i, 0, 0.406, 0.103, 0.317, satin)
        c.box(INOX, -0.018, 0.267 + 0.188 * i, 0.162, 0.191, 0.012, 0.014, steel)
    c.edge(BLACK, 0, 0.873, 0, 0.482, 0.044, 0.373, satin)
    c.part("cup", 0x513824, -0.137, 0.972, 0, 0.13, 0.155, 0.132, oak)
    for i in [-1, 0, 1]:
        x = -0.134 + i * 0.028
        c.bar(CEDAR, (x, 0.958, 0.016), (x + i * 0.042, 1.135, 0), 0.016)
        c.part("post", EBONY, x + i * 0.048, 1.158, 0, 0.032, 0.06, 0.035, linen, roll=-0.175 * i, tier=F)
    for k in range(3):
        c.edge(IVORY if k == 1 else EBONY, 0.091 + k * 0.045, 0.915, 0.032, 0.031, 0.04, 0.132, plastic)


def furnish(s, meta):
    (guitars if s.key == "guitar" else salon)(s)
