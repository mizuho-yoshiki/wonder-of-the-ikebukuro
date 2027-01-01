"""West elevation visible from the new fork. Same frame as the IT podium.
1F door, office lift and escalator relationship from the operator's plan.
Details beyond the vestibule are a sightline study, not a navigable floor.
"""

from math import pi, cos, sin
from architecture import H, wall, seal, day, warm, plaque
from model import box, pane, bar, rod, sign, add, section, source, letters, turn, faces6

dark, metal, stone = 0x22262A, 0x77777B, 0xD5D6D5


def light(f, x, y, z=2.85, watts=36, c=warm, r=0.068):
    # An open-backed recessed fitting. Only the outward-facing annulus
    # and diffuser are visible, the other faces were inside the slab.
    ring = [
        f(x + r * a * sin(i * pi / 6), y - r * a * cos(i * pi / 6), z + d)
        for a, d in ((0.865, -0.017), (1.17, 0))
        for i in range(12)
    ]
    add(
        "Iron",
        0x79756C,
        ring,
        [(i, (i + 1) % 12, (i + 1) % 12 + 12, i + 12) for i in range(12)],
        smooth=True,
    )
    add("Glow", c, ring[:12], [tuple(reversed(range(12)))])
    if watts:
        source(f, x, y, z - 0.035, (x, y, 0.47), watts, 0.5, (1, 0.89, 0.76) if c == day else (1, 0.72, 0.44))


def casing(f, role, c, x, y, z, w, t, h, faces):
    # As in atelier.model.box, in local frontage coordinates. Keep all
    # exposed edges. Cap only the faces visible from outside the slab.
    add(
        role,
        c,
        [
            f(x + i * w / 2, y + j * t / 2, z + d * h / 2)
            for d in (-1, 1)
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))
        ],
        [faces6[k] for k in faces],
    )


def channel(f, c, x, y, z, w, t, h):
    # Three visible sides of the high mullion. Its head, foot and back
    # are embedded in the spandrels and never face a playable camera.
    add(
        "Iron",
        c,
        [
            f(x + i * w / 2, y + j * t / 2, z + d * h / 2)
            for d in (-1, 1)
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))
        ],
        [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)],
    )


def transom(f, c, x, y, z, w, t, h):
    # The cover abuts the two vertical reveals. Preserve the front and
    # both shadow edges without inserting another closed box in the wall.
    add(
        "Iron",
        c,
        [
            f(x + i * w / 2, y + j * t / 2, z + d * h / 2)
            for d in (-1, 1)
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))
        ],
        [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4)],
    )


def west_offices(f, w, top, rise):
    # The solid end wall belongs only to the service core. The front twenty
    # metres have a blue glazed curtain wall with strong vertical divisions.
    v = 19.651
    wall(f, v, w, stone, H - 0.026, top - 0.164, 0.004, 0.211)
    seal(f, v, w, H, top - 0.164, 0.004, 0x96989A, 2.248, 4.773)
    for j in range(19):
        h = H + j * rise
        for k in range(12):
            u = (k + 0.5) * v / 12
            c = [0x527398, 0x3A597F, 0x48688B, 0x40587B][(k + j % 4 * 3) % 4]
            pane(
                f,
                "Upper_Wall" if (k // 3 + j * 9) % 7 < 4 else "Wall",
                c,
                u,
                0.081,
                h + 0.5 * rise,
                v / 12 - 0.042,
                rise - 0.078,
            )
        pane(f, "Iron", 0x465E7B, v / 2, 0.027, h + 0.094, v, 0.153)
        pane(f, "Wall", 0x30455B, v / 2, 0.049, h + 0.454, v, 0.54)
    for k in range(13):
        u = k * v / 12
        channel(f, 0x2E3948, u, 0.013, H + 9.5 * rise, 0.059 if k % 4 else 0.137, 0.204, 19 * rise)
    wall(f, 0, v, stone, top - 8.91, top - 0.184, -0.056, 0.241)
    seal(f, 0, v, top - 8.892, top - 0.203, -0.056, 0x858789, 1.795, 2.065)


graphite_panels = 0x54565A


def west_skin(f, w, soffit):
    # The corner of the white skin cantilevers over the black airlock.
    for a, b, col in [
        (0, 11.516, stone),
        (11.516, 21.316, graphite_panels),
        (21.316, w, stone),
    ]:
        y = -0.103 if a == 0 else -0.023
        wall(f, a, b, col, soffit + 0.274, H - 0.478, y, 0.312, "Iron")
        seal(
            f,
            a + 0.019,
            b - 0.02,
            soffit + 0.328,
            H - 0.491,
            y - 0.005,
            0x9C9B9A if col == stone else 0x272729,
            1.073 if col == stone else 1.964,
            4.8,
        )
    # The smooth graphite panels run from the lobby to the vehicle bay.
    # Horizontal blades continue above the clearance bar. At this height
    # show the blade fronts only, over an opaque shadowed backing.
    pane(f, "Iron", 0x222123, 24.619, -0.048, 10.521, 6.599, 7.966)
    for j in range(67):
        pane(f, "Iron", 0x414142, 24.619, -0.066, 6.602 + j * 0.118, 6.573, 0.055)


# Five ways out of the west hall. The three landings by the lift face
# down towards B1. Only the remaining two runs rise beside the oak wall.
axes = (4.812, 6.292, 7.772, 9.252, 10.732)
opening = (4.118, 5.08, 8.467, 13.184)


def well(f):
    # Reorder the rotated plan corners to match the proof floor winding.
    a, d, b, e = opening
    return tuple(f(x, y)[:2] for x, y in [(b, e), (a, e), (a, d), (b, d)])


def return_belt(f, x, up):
    # Rubber strip with a semicircular return on the edge of the glass.
    # Sweep a continuous rectangular section. The strip enters the plinth
    # at the lower end. The two warm edges follow the glass, not the rail.
    arc = [
        (4.7 - 0.396 * sin(i * pi / 8), 0.587 + 0.396 * cos(i * pi / 8), -sin(i * pi / 8), cos(i * pi / 8))
        for i in range(8, -1, -1)
    ]
    arc += [(5.078, 0.983, 0, 1), (13.18, 0.983 + up * 4.671, 0, 1), (13.746, 0.983 + up * 4.671, 0, 1)]
    add(
        "Iron",
        0x151513,
        [
            f(x + j * 0.047, y + ny * r, z + nz * r)
            for y, z, ny, nz in arc
            for j, r in [(-1, 0.024), (1, 0.024), (1, -0.023), (-1, -0.023)]
        ],
        [
            (4 * k + j, 4 * k + (j + 1) % 4, 4 * k + (j + 1) % 4 + 4, 4 * k + j + 4)
            for k in range(len(arc) - 1)
            for j in range(4)
        ],
        smooth=False,
    )
    rim = [(y, z) for y, z, _, _ in arc[:10]]
    add("Case", 0xB9C9C9, [f(x, y, z) for y, z in rim], [tuple(range(len(rim)))])
    # Matching trims on both sides. The bronze core and the glass bend
    # are kept separate so the end still reads against the bright floor.
    casing(f, "Iron", 0x564837, x, 4.873, 0.157, 0.155, 0.533, 0.237, (1, 2, 3, 5))
    for dx in (-0.012, 0.012):
        add(
            "Glow",
            0xFAD798,
            [f(x + dx, y, z) for y, z in [(4.516, 0.294), (4.595, 0.294), (4.97, 0.948), (4.894, 0.948)]],
            [(0, 1, 2, 3)],
        )
    bar(f, "Iron", 0x494033, (x, 5.082, 0.165), (x, 13.19, 0.165 + up * 4.671), 0.179, 0.224)
    y, z = 13.19, 0.165 + up * 4.671
    add(
        "Case",
        0x957F61,
        [f(x, d, h) for d, h in [(5.074, 0.207), (y, z + 0.045), (y, z + 0.808), (5.074, 0.976)]],
        [(0, 1, 2, 3)],
    )
    casing(f, "Iron", metal, x, 13.488, 0.515 + up * 4.671, 0.098, 0.607, 0.905, (1, 3, 4, 5))


def escalator(f, x, up, enter):
    # The flat comb plates keep the upper edge of the stair flush with
    # the floor. Each flight continues onto an opaque return landing.
    for i in range(27):
        z = 0.033 + up * (i + 1) * 0.173
        y = 5.08 + i * 0.3
        add(
            "Iron",
            0x484342 if up == 1 else 0x38332E,
            [
                f(x + u, d, h)
                for d, h in ((y, z - up * 0.173), (y, z), (y + 0.302, z))
                for u in (-0.513, 0.513)
            ],
            [(0, 1, 3, 2) if up == 1 else (2, 3, 1, 0), (2, 3, 5, 4)],
        )
        if up == 1:
            pane(f, "Wall", 0xD7AB46, x, y - 0.004, z - 0.011, 0.946, 0.018)
    casing(f, "Iron", 0x5C5751, x, 4.563, 0.029, 1.326, 1.036, 0.012, (1,))
    casing(f, "Wall", 0xD7AB46, x, 5.051, 0.038, 1.018, 0.024, 0.006, (1,))
    for s in (-1, 1):
        u = x + s * 0.588
        return_belt(f, u, up)
        pane(f, "Glow", 0x85CA81 if enter else 0xF04F36, u, 4.603, 0.129, 0.069, 0.043)


def hall(f, soffit):
    # Keep both the presentation model and the runtime street out of
    # the three B1 flights. Only the view from the street is modelled.
    a, d, b, e = opening
    for l, r, start, end in [(0, 12.948, 0.014, d), (0, a, d, 13.204), (b, 12.948, d, 13.204)]:
        wall(f, l, r, 0xC3AF94, -0.21, 0.026, start, end - start)
    wall(f, 0, 12.948, 0x463E32, soffit - 0.156, soffit + 0.002, 0, 4.457, "Iron")
    wall(f, 0.03, 8.482, 0xA49680, soffit - 0.064, soffit + 0.166, 4.415, 8.852)
    wall(f, 11.558, 12.946, metal, soffit - 0.064, soffit + 0.166, 4.394, 8.832)
    # Shaft to B1. Close the backs and sides under the partition, with
    # an upper floor over the deeper part and a balustrade at its edge.
    for x in (a - 0.068, b):
        wall(f, x, x + 0.068, 0x554E47, -4.951, 0.025, d, 10.837)
    wall(f, a, b, 0x494342, -4.851, -4.645, 13.18, 2.802)
    wall(f, a, b, 0x554E47, -4.79, 0.075, 15.866, 0.137)
    wall(f, a, b, 0x635845, -0.226, 0.026, 13.184, 2.81)
    wall(f, a, b, 0xE3D2B5, 0.02, 6.246, 13.201, 0.102)
    for j in range(1, 49):
        pane(f, "Wall", 0xB19F84, (a + b) / 2, 13.193, 0.024 + 0.126 * j, b - a - 0.016, 0.009)
    plaque(f, "down", 6.104, 13.12, 1.89, 1.68, 0.892, "Print", 0xA49378, 0.075)
    # Screening below the upper runs and a continuous rear landing.
    wall(f, b, 11.64, 0x806E57, 0.029, 4.694, 13.197, 0.161, "Oak")
    wall(f, 8.465, 11.692, metal, 4.553, 4.705, 13.177, 2.791, "Iron")
    wall(f, 8.481, 8.566, 0xA69479, 6.102, 8.123, 4.326, 11.612)
    wall(f, 8.481, 8.566, 0xA69479, 4.675, 6.116, 13.187, 2.742)
    # Fascia below the stairs, never in front of them.
    for x in [8.494, 9.991, 11.519]:
        add(
            "Iron",
            0x736A5E,
            [f(x, y, z) for y, z in [(5.08, 0.024), (13.211, 0.024), (13.211, 4.722), (5.08, 0.216)]],
            [(0, 1, 2, 3)],
        )
    for x in [8.502, 9.992, 11.509]:
        bar(f, "Iron", 0x554F45, (x, 5.1, 0.118), (x, 13.197, 4.781), 0.181, 0.137)
    wall(f, 11.567, 11.652, 0xAC8D68, 6.1, 8.123, 4.326, 11.612)
    wall(f, 8.481, 11.652, 0x827261, 6.112, 8.125, 4.321, 0.119, "Iron")
    wall(f, 8.471, 11.652, 0xB7A892, 8.027, 8.157, 4.308, 11.688)
    wall(f, 8.482, 11.642, 0x966E43, 4.702, 8.041, 15.824, 0.155, "Oak")
    for x in (8.677, 11.427):
        box(f, "Iron", dark, x, 10.187, 7.977, 0.137, 10.492, 0.14)
        box(f, "Glow", warm, x, 10.184, 7.898, 0.067, 10.446, 0.029)
    for j, x in enumerate(axes):
        escalator(f, x, -1 if j < 3 else 1, j in (0, 3))
    # The side wall at the bottom of the escalator should not leave
    # gaps onto the service court through the glazed north elevation.
    wall(f, 0, a, 0x625853, 0.023, 6.365, 13.218, 0.159, "Oak")
    for j in range(8):
        l = 1.49 + j * 0.271
        box(f, "Oak", 0x966F4E if j % 2 else 0x805938, l, 12.996, 3.005, 0.172, 0.468, 5.966)


def pendant(f):
    # The bent luminaire in Shimizu's view of the west entrance. Two
    # crossing loops in plan; vary their depth so the returns pass behind
    # the nearer strands. The anchors hang from the vestibule, never over
    # the stair opening. Use a single swept section, not a luminous card.
    control = [
        (5.692, 3.243, 4.557),
        (5.803, 3.437, 3.826),
        (6.244, 3.666, 2.981),
        (6.812, 3.652, 3.656),
        (7.421, 3.669, 4.479),
        (7.594, 3.824, 3.377),
        (8.071, 3.644, 3.531),
        (8.711, 3.321, 3.721),
        (8.923, 3.882, 5.437),
        (8.623, 3.991, 4.693),
        (8.472, 4.046, 4.438),
        (8.422, 4.111, 4.194),
        (8.428, 4.124, 4.195),
        (8.564, 4.144, 4.818),
        (8.963, 4.178, 4.897),
        (8.712, 4.176, 4.117),
        (8.117, 4.049, 2.742),
        (7.677, 3.141, 3.712),
        (7.274, 3.067, 4.106),
        (6.806, 2.917, 4.778),
        (6.213, 2.876, 3.813),
        (6.629, 3.018, 3.215),
        (6.984, 3.143, 2.685),
        (7.227, 3.357, 3.081),
        (7.373, 3.463, 3.687),
        (7.576, 3.594, 4.206),
        (8.006, 3.425, 3.051),
        (8.442, 3.316, 3.774),
        (8.674, 3.239, 4.112),
        (8.727, 3.237, 4.499),
        (8.813, 3.236, 4.966),
    ]
    pts = [control[0]]
    for k in range(0, len(control) - 1, 3):
        for i in range(1, 11):
            t = i / 10
            w = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3)
            pts.append(tuple(sum(w[j] * control[k + j][a] for j in range(4)) for a in range(3)))
    # The local tangent and first normal define a parallel frame.
    from mathutils import Vector

    vertices, faces = [], []
    n = Vector((0, 1, 0))
    for i, pt in enumerate(pts):
        tangent = Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])
        b = tangent.cross(n).normalized()
        n = b.cross(tangent).normalized()
        for j in range(6):
            a = j * pi / 3
            pos = Vector(pt) + (n * cos(a) + b * sin(a)) * 0.021
            vertices.append(f(*pos))
            if i:
                r = (i - 1) * 6 + j
                q = (i - 1) * 6 + (j + 1) % 6
                faces.append((r, q, q + 6, r + 6))
    add("Glow", 0xFFCE74, vertices, faces, smooth=True)
    for i in [0, 30, 63, 100]:
        x, d, z = pts[i]
        rod(f, "Iron", metal, (x, d, z), (x, d, 6.065), 0.006, 5)
        box(f, "Iron", dark, x, d, 6.038, 0.061, 0.061, 0.06)
    source(f, 7.164, 3.48, 3.624, (7.14, 5.6, 0.4), 41, 1.58, (1.0, 0.648, 0.291), "Loop")


def lift_lobby(f):
    # West-facing, to the left of the escalators. The north glass behind
    # this box is a closed corner window, not another office entrance.
    wall(f, 1.081, 3.981, 0xAA855B, 0.021, 6.145, 5.708, 4.782, "Oak")
    wall(f, 0.727, 1.249, 0xA98766, 0.021, 6.117, 3.733, 9.583, "Oak")
    for l, r in [(1.183, 1.703), (3.148, 3.455)]:
        wall(f, l, r, 0x81796E, 0.024, 2.401, 5.259, 0.47, "Iron", 0.008)
    for j in range(3):
        bot = 2.397 + 1.217 * j
        wall(f, 1.181, 3.459, 0x888581, bot, bot + 1.202, 5.269, 0.494, "Iron", 0.008)
        wall(f, 1.202, 3.435, 0x504F4B, bot - 0.015, bot + 0.002, 5.285, 0.218, "Iron")
    wall(f, 1.678, 3.165, 0x3F4150, 0.042, 2.399, 5.663, 0.146, "Iron")
    for i in range(2):
        u = 1.709 + 0.718 * i
        wall(f, u, u + 0.708, 0x868889, 0.039, 2.337, 5.604, 0.077, "Iron", 0.007)
    box(f, "Iron", metal, 2.423, 5.386, 0.037, 1.477, 0.488, 0.025)
    for d in [5.307, 5.418, 5.529]:
        box(f, "Iron", dark, 2.42, d, 0.052, 1.441, 0.017, 0.006)
    plaque(f, "pad", 3.253, 5.251, 1.179, 0.137, 0.461)
    plaque(f, "floor", 1.465, 5.238, 1.362, 0.347, 0.727, "Print")
    wall(f, 3.442, 3.977, 0x947050, 0.024, 6.146, 5.144, 0.602, "Oak", 0.005)
    seal(f, 3.445, 3.968, 0.04, 6.109, 5.14, 0x583D2C, 0.56, 1.248)
    plaque(f, "transit", 3.884, 5.016, 4.526, 0.316, 2.086, "Lit", dark, 0.157)
    # Small raised bronze strips in the limestone. The route meets the
    # studs in front of the call panel instead of running into the doors.
    for i in range(9):
        for j in range(4):
            casing(
                f,
                "Iron",
                0x8D7554,
                2.888 + j * 0.064,
                2.346 + i * 0.259,
                0.034,
                0.024,
                0.236,
                0.011,
                (
                    1,
                    2,
                    3,
                    4,
                    5,
                ),
            )
    for i in range(9):
        for j in range(5):
            casing(
                f,
                "Iron",
                0xAE9773,
                2.752 + 0.064 * i,
                4.641 + j * 0.064,
                0.035,
                0.025,
                0.025,
                0.014,
                (
                    1,
                    2,
                    3,
                    4,
                    5,
                ),
            )
    for x in (1.399, 2.368, 3.369, 4.341, 5.313, 6.35, 7.311, 8.319, 9.331, 10.379, 11.337):
        casing(f, "Wall", 0x8D7960, x, 2.558, 0.028, 0.009, 4.878, 0.003, (1,))
    for d in [1.018, 2.057, 3.089, 4.016]:
        casing(f, "Wall", 0x8D7960, 6.423, d, 0.0282, 10.181, 0.009, 0.003, (1,))


def service_approach(f):
    # Read the return towards the south from the lobby: three metal
    # enclosures sit outside the wall, followed by a much smaller one
    # fixed to it. Keep the paving clear between the boxes and the trees.
    for i, x in enumerate((13.574, 14.936, 16.298)):
        wall(f, x - 0.537, x + 0.537, 0x68686A, -0.047, 0.128, -0.809, 0.819)
        wall(f, x - 0.488, x + 0.488, 0x303239, 0.119, 1.541, -0.736, 0.754, "Iron", 0.009)
        casing(f, "Iron", 0x545760, x, -0.362, 1.553, 1.001, 0.766, 0.035, (1, 2, 3, 5))
        for j in (-1, 1):
            u = x + j * 0.24
            casing(
                f,
                "Iron",
                0x464951 if i != 1 else 0x4A4C55,
                u,
                -0.748,
                0.838,
                0.475,
                0.028,
                1.384,
                (1, 2, 3, 5),
            )
            box(f, "Iron", 0x767981, x + j * 0.042, -0.772, 1.393, 0.026, 0.026, 0.047)
            box(f, "Iron", metal, x + j * 0.214, -0.773, 0.711, 0.032, 0.023, 0.074)
            for h in (0.287, 1.314):
                box(f, "Iron", 0x676971, x + j * 0.461, -0.762, h, 0.021, 0.021, 0.057)
        casing(f, "Wall", 0xDAD8D3, x - 0.293, -0.765, 0.224, 0.236, 0.004, 0.051, (2,))
        # Recessed vent under the label. A short steel grate drains the bay.
        for j in range(3):
            casing(f, "Iron", 0x191B1F, x + 0.244, -0.764, 0.196 + 0.034 * j, 0.292, 0.005, 0.014, (2,))
        casing(f, "Iron", 0x626466, x, -1.025, 0.004, 1.088, 0.324, 0.014, (1,))
        for j in range(10):
            casing(f, "Wall", 0x26282D, x - 0.449 + 0.099 * j, -1.025, 0.012, 0.028, 0.298, 0.004, (1,))
    wall(f, 16.918, 17.432, 0x86878A, 0.326, 1.513, -0.288, 0.303, "Iron", 0.008)
    casing(f, "Iron", 0x98999B, 17.175, -0.293, 0.863, 0.482, 0.021, 0.914, (1, 2, 3, 5))
    rod(f, "Iron", 0x9D3831, (17.175, -0.294, 1.406), (17.175, -0.313, 1.406), 0.073, 12)
    box(f, "Iron", metal, 17.416, -0.319, 0.977, 0.031, 0.042, 0.076)
    # The left planter turns back into the cut in the wall, clear of
    # the entrance stripe. Cut soil below the dark metal coping.
    u = 20.629
    box(f, "Iron", 0x272B2E, u, 0.384, 0.283, 0.851, 2.239, 0.625, 0.01)
    box(f, "Wall", 0x302723, u, 0.384, 0.598, 0.787, 2.166, 0.018)
    for x in (u - 0.412, u + 0.412):
        casing(f, "Iron", 0x3F4348, x, 0.384, 0.612, 0.027, 2.244, 0.055, (1, 2, 3, 4, 5))
    for y in (-0.721, 1.489):
        casing(f, "Iron", 0x3F4348, u, y, 0.612, 0.801, 0.026, 0.055, (1, 2, 3, 4, 5))
    for j in range(30):
        x = u - 0.241 + 0.236 * (j % 3) + 0.034 * sin(j * 1.5)
        y = -0.528 + 0.203 * (j // 3) + 0.026 * cos(j * 2.5)
        h = 0.206 + 0.069 * cos(j * 1.32)
        tone = [0x465326, 0x657332, 0x5E6B38, 0x415323, 0x80833A][(j * 7 + j // 3) % 5]
        turn(
            f,
            "Leaf",
            tone,
            x,
            y,
            0.606,
            [(0.083, 0), (0.164, h * 0.58), (0.116, h), (0.028, h + 0.027)],
            7,
            False,
        )
        # Bend individual leaflets away from the core, with a raised vein.
        for k in range(6):
            a = j * 3.107 + k * 2.399
            dx, dy = cos(a), sin(a)
            radius = 0.088 + 0.021 * cos(5.3 * j + k)
            px = x + radius * dx
            py = y + radius * dy
            pz = 0.604 + h * (0.88 + 0.12 * sin(j + k))
            add(
                "Leaf",
                tone,
                [
                    f(px - 0.042 * dx, py - 0.042 * dy, pz - 0.044),
                    f(px - 0.039 * dy, py + 0.039 * dx, pz),
                    f(px + 0.054 * dx, py + 0.054 * dy, pz + 0.039),
                    f(px + 0.039 * dy, py - 0.039 * dx, pz),
                    f(px, py, pz + 0.017),
                ],
                [(i, 4, (i + 1) % 4) for i in range(4)],
                # Keep the ridge and avoid four flat, disconnected facets.
                # Smooth only within a leaf, never between adjacent leaves.
                smooth="all",
            )


def west_entry(f, w, north, nw, soffit):
    section("08 | West lobby · lift, steps and garage")
    # No collision beyond the original curtain line. Leave the last
    # north bay unobstructed at eye level through to this vestibule.
    hall(f, soffit)
    # Full-height transoms. A pair of low open doors in the second bay,
    # with the movable leaves resting behind the two adjacent fixed panes.
    # Steel cantilever at the left-hand door. Keep lower glass clear.
    wall(f, 0.044, 5.928, 0x242527, 3.371, 3.493, -1.941, 2.115, "Iron", 0.012)
    wall(f, 0.049, 5.922, 0x38383B, 3.379, 3.402, -1.951, 0.028, "Iron")
    for x in [0.112, 1.539, 2.959, 4.379, 5.799]:
        box(f, "Iron", 0x141314, x, -0.936, 3.366, 0.025, 1.948, 0.015)
    width = 11.36
    for j in range(9):
        x = 0.119 + j * width / 8
        bottom = 3.272 if j in (2, 3) else 0.036
        box(f, "Iron", dark, x, 0.187, (bottom + 6.261) * 0.5, 0.074, 0.304, 6.27 - bottom)
    for h in [0.049, 3.326, 5.217, 6.172]:
        box(f, "Iron", dark, 5.792, 0.166, h, width + 0.122, 0.237, 0.106)
    for x1, x2 in [(0.12, 1.54), (4.378, 11.486)]:
        pane(f, "Glass", 0x9EB9BC, (x1 + x2) / 2, 0.187, 1.692, x2 - x1 - 0.012, 3.249)
    pane(f, "Glass", 0x9BB5BA, 5.793, 0.187, 4.722, width, 2.778)
    for x in [0.845, 5.082]:
        pane(f, "Glass", 0x98AFB7, x, 0.353, 1.675, 1.405, 3.241)
        box(f, "Iron", dark, x, 0.349, 0.092, 1.404, 0.089, 0.111)
        for j in [-0.691, 0.691]:
            box(f, "Iron", dark, x + j, 0.348, 1.671, 0.049, 0.097, 3.242)
            for z in [1.193, 1.292]:
                pane(f, "Wall", 0xACA393, x + j * 0.63, 0.172, z, 0.113, 0.018)
    box(f, "Iron", dark, 2.974, 0.178, 3.191, 3.196, 0.37, 0.259, 0.011)
    box(f, "Iron", 0x111419, 2.972, 0.057, 3.023, 0.258, 0.249, 0.105, 0.016)
    box(f, "Twill", 0x494340, 3.077, 1.229, 0.046, 3.046, 1.648, 0.029)
    wall(f, 11.511, 12.334, graphite_panels, -0.191, 6.311, 0.013, 4.23, "Iron")
    plaque(f, "brace", 11.846, -0.023, 0.822, 0.278, 0.102, "Print", 0x5D4B41)
    wall(f, 12.334, 13.047, graphite_panels, -0.18, 6.398, 0.013, 0.205, "Iron")
    for x in [1.521, 4.881, 7.871, 10.417]:
        light(f, x, 1.23, 6.045, 29, day, 0.083)
        box(f, "Iron", 0x242729, x, 2.226, 6.041, 0.046, 4.426, 0.055)
    lift_lobby(f)
    pendant(f)
    # Warm wall with a raised wordmark, visible between the door
    # jambs. There is no overhead sign across the street-facing glass.
    g = f.at(11.624, 13.195, -pi / 2)
    wall(g, 0, 9.032, 0xBD9C75, 0.024, 6.25, 0, 0.165, "Oak")
    seal(g, 0, 9.027, 0.041, 6.111, 0.0, 0x71563E, 2.72, 0.586)
    letters(g, "IT tower", 7.47, -0.045, 1.739, 2.227, 0.289, 0xFFF6DE, 0.031)
    letters(g, "TOKYO", 8.222, -0.045, 1.957, 0.596, 0.097, 0xFFF6DE, 0.031)
    for y in [5.071, 7.532, 10.584]:
        for x in [3.186, 7.394]:
            light(f, x, y, 6.128, 37)
    # Switch-room, black slats and the entrance to mechanical parking,
    # visible in perspective south of the end of the accessible footway.
    wall(f, 13.047, 17.541, graphite_panels, -0.189, 6.61, 0.013, 0.21, "Iron")
    # Broad sheet joints emerge above the three freestanding cabinets.
    for u in (13.476, 15.436, 17.396):
        pane(f, "Iron", 0x212224, u, 0.003, 3.081, 0.019, 6.182)
    for h in (1.579, 5.284):
        pane(f, "Iron", 0x212224, 14.522, -0.004, h, 5.986, 0.019)
    # The lane runs nearly due south. A sign on the extended office
    # building line would be on the tarmac. The opening returns inside the
    # overhang, leaving a narrow paved island for the indicator on the right.
    wall(f, 17.472, 17.638, graphite_panels, -0.185, 6.603, 0.103, 1.782, "Iron")
    wall(f, w - 0.128, w - 0.015, stone, -0.211, 6.599, -0.008, 1.825)
    wall(f, 17.527, w - 0.11, dark, 6.427, 6.636, -0.065, 1.945, "Iron")
    wall(f, 17.524, w - 0.084, 0xB6B6B7, -0.18, 0.024, -0.024, 1.817)
    for k in range(14):
        casing(f, "Wall", 0x817F7D, 17.814 + 0.856 * k, 0.764, 0.026, 0.012, 1.572, 0.003, (1,))
    service_approach(f)
    f = f.at(-1.32, 1.64, 0)
    w += 1.32
    wall(f, 18.851, 22.661, graphite_panels, -0.271, 6.623, 0.045, 0.278, "Iron")
    seal(f, 18.867, 22.659, 0.071, 6.453, 0.044, 0x252428, 1.464, 2.019)
    wall(f, 22.619, w, dark, 3.301, 6.625, 0.029, 0.274, "Iron")
    wall(f, 29.24, w - 0.02, stone, -0.251, 3.615, 0.028, 0.353)
    wall(f, 29.384, w - 0.289, 0xC9C9C8, 0.015, 2.634, -0.069, 0.183, "Iron")
    for x in (29.971, 30.326):
        box(f, "Iron", 0x555453, x, -0.092, 1.124, 0.037, 0.046, 0.246)
    wall(f, 22.615, 29.255, 0x141618, -0.211, 3.436, 7.018, 0.278)
    wall(f, 22.625, 29.287, 0x565758, -0.171, 0.037, -1.665, 8.781)
    wall(f, 22.626, 29.302, 0x38383C, 3.302, 3.477, 0.081, 7.134)
    for x in [22.665, 29.218]:
        box(f, "Wall", 0x777575, x, 3.514, 1.595, 0.157, 7.085, 3.457)
    for x in (24.253, 27.537):
        for y in (1.637, 4.952):
            light(f, x, y, 3.295, 0, day)
        for j in (-1, 1):
            box(f, "Wall", 0xE4E1D9, x + 1.368 * j, 2.668, 0.044, 0.074, 8.533, 0.007)
    # Clearance under the suspended bar at the entrance. This is not
    # the (different) vehicle limit for the mechanical parking equipment.
    plaque(f, "park", 25.933, -0.083, 3.563, 6.371, 0.461, "Lit", dark, 0.106)

    for j in range(23):
        transom(f, 0x414142, 25.939, -0.032, 3.881 + 0.118 * j, 6.546, 0.133, 0.057)
    # Measure clear height from the top of the painted lane, allowing
    # for the bar radius and the quantisation of a 140 m envelope.
    stripe_top = 0.044 + 0.007 / 2
    radius = 0.034
    clearance_axis = stripe_top + 3.2 + radius + 0.0045
    for u in [22.905, 25.931, 28.913]:
        rod(f, "Iron", 0x252424, (u, -0.203, clearance_axis), (u, -0.203, 3.442), 0.013)
        box(f, "Iron", dark, u, -0.142, 3.435, 0.045, 0.159, 0.051)
    rod(f, "Iron", 0xF6C343, (22.823, -0.203, clearance_axis), (29.005, -0.203, clearance_axis), radius, 8)
    # Freestanding parking indicator outside the southern walk limit.
    box(f, "Iron", 0x26272B, 30.075, -1.253, 1.619, 0.784, 0.216, 3.319, 0.009)
    plaque(f, "parkpanel", 30.075, -1.382, 1.986, 0.753, 2.42, "Lit", dark, 0.048)
    box(f, "Wall", 0x303134, 30.075, -1.008, 0.184, 1.164, 1.316, 0.449)
    for j in range(15):
        x = 29.648 + 0.214 * (j % 5)
        y = -0.574 - 0.224 * (j // 5)
        height = 0.201 + 0.071 * cos(j * 1.637)
        turn(
            f,
            "Leaf",
            [0x626D31, 0x455825, 0x49601D][j % 3],
            x,
            y,
            0.387,
            [(0.102, 0), (0.157, 0.116), (0.081, height), (0.023, height + 0.022)],
            7,
        )
    box(f, "Iron", 0x31333A, 25.919, 2.944, 0.564, 0.218, 4.674, 1.141)
    for x in [26.063, 25.761]:
        box(f, "Glow", 0xF0C866, x, 0.631, 0.686, 0.109, 0.045, 0.221)
    # Keep the same fire cabinet zone and temporary fencing out of the
    # permanent circulation lane. No projecting equipment on this glass.
