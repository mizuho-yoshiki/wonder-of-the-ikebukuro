"""Theatre bar and park yakitori window. Separate local shop frames.
The deck lies +3.16 m in front of the Belgian bar. The grill is 14 m
to the right in the work file only, its origin is the centre of the entry.
"""

from bench import *

bays = [("belgaube", "park", 0), ("restaurant", "north", 14)]
views = {
    "taps": ((-3.848, 3.12, 1.658), (-1.646, 4.127, 1.613), 39),
    "guest": ((-2.974, 4.271, 1.36), (-1.677, 4.173, 1.506), 46),
    "deck": ((-0.269, -6.482, 1.575), (-2.404, -0.21, 1.538), 32),
    "skewer": ((13.383, -1.332, 1.525), (12.908, 0.559, 1.44), 48),
    "pass": ((14.15, 0.417, 1.449), (15.942, 2.432, 1.374), 39),
}
lamps = [
    ((-2.61, 4.146, 2.241), 58, 1.415),
    ((1.61, 2.44, 3.26), 202, 2),
    ((-2, -3.8, 4.758), 504, 5),
    ((15.01, 2.69, 2.435), 75, 1.33),
    ((13, -0.675, 2.113), 54, 1),
]
DARK = 0x392823
WALNUT = 0x714331
MILK = 0xECE7D6
GOLD = 0xC49146
SPILL = 0x847957
PEWTER = 0x91897A


def crest(n):
    return (910 + n % 2 * 65, 583 + n // 2 * 55, 58, 52)


def draft(s):
    # From the guest side one sees the double brass bezel before seeing
    # any of the draw mechanism. Drain slots are on the server's side.
    rail = s.group("Draught head", (-1.99, 0, -4.682), -pi / 2)
    mid = 0.366
    for i, id in enumerate([0, 1, 3, 2, 0, 2, 3, 1, 0, 3]):
        x = mid + (i - 4.5) * 0.188
        tap = rail.group("Belgian pull %02d" % (i + 1), (x, 1.547, -0.45))
        # Rings sit behind the printed lens. That lens was previously a
        # rectangle wider than the badge, edited down on the guest plane.
        tap.bar(GOLD, (0, 0, 0.121), (0, 0, 0.138), 0.153, steel)
        tap.bar([0x491F0E, 0x936524, 0x63222E, 0x225663][id], (0, 0, 0.137), (0, 0, 0.141), 0.137, enamel)
        tap.part("loop", 0xFBE1A3, 0, 0, 0.139, 0.14, 0.005, 0.14, steel, tilt=pi / 2, tier=F)
        tap.bar(PEWTER, (0, 0, -0.064), (0, 0, -0.144), 0.059, steel)
        tap.bar(SILVER, (0, 0, -0.137), (0, 0, -0.201), 0.043, steel)
        tap.disc(BRASS, 0, 0.019, -0.152, 0.039, 0.042, steel, tier=F)
        tap.disc(0x33251E, 0, -0.11, -0.162, 0.023, 0.021, iron, tier=F)
        tap.disc(SILVER, 0, -0.115, -0.161, 0.021, 0.014, steel, tier=F)
        tap.disc(BLACK, 0, -0.121, -0.161, 0.014, 0.003, satin, tier=F)
        # Tapered finial and locknut.
        tap.part("flask", 0x201A18, 0, 0.188, -0.152, 0.043, 0.109, 0.043, enamel, tilt=pi)
        tap.disc(GOLD, 0, 0.241, -0.152, 0.029, 0.009, steel, tier=F)
        if i % 3 != 0:
            tap.bar(0x4D3325, (0, -0.292, -0.037), (0, -0.292, -0.02), 0.103, oak)
            tap.disc(GOLD, 0, -0.372, -0.06, 0.047, 0.011, steel, tier=F)
    # Low chrome pipe behind the small round badges in the bar photo.
    # Keep its two ends tied to the towers, clear of the drain below.
    rail.bar(PEWTER, (mid - 0.923, 1.292, -0.506), (mid + 0.923, 1.292, -0.506), 0.047, steel)
    rail.bar(BRASS, (mid - 0.917, 1.294, -0.484), (mid + 0.917, 1.294, -0.484), 0.009, steel, tier=F)
    for sign in (-1, 1):
        rail.bar(SILVER, (mid + sign * 0.56, 1.292, -0.45), (mid + sign * 0.56, 1.292, -0.528), 0.071, steel)
        rail.disc(PEWTER, mid + sign * 0.56, 1.177, -0.45, 0.197, 0.016, steel)
        rail.edge(PEWTER, mid + sign * 0.971, 1.191, -0.627, 0.009, 0.022, 0.184, steel)
    for z in (-0.713, -0.541):
        rail.box(SILVER, mid, 1.19, z, 1.936, 0.009, 0.006, steel, tier=F)
    # Stacks of paper mats on the free end, ready to be handed out, no
    # unattended food or open drink on either dining table.
    for j, (x, z, n, yaw) in enumerate([(1.637, -0.365, 7, -0.189), (1.786, -0.406, 4, 0.391)]):
        stack = rail.group("Beer mats", (x, 1.169, z), yaw)
        stack.shadow(0, 0, 0, 0.213, 0.19)
        for k in range(n):
            stack.box(
                0xD0B285 if k % 2 else MILK,
                0.0014 * (k % 3),
                0.002 + k * 0.004,
                0,
                0.103,
                0.004,
                0.103,
                linen,
                yaw=0.021 * (k % 4),
                tier=F,
            )
        stack.ticket(crest(j + 1), 0.002, n * 0.004 + 0.001, 0, 0.092, 0.087, tilt=-pi / 2, kind=ink, tier=F)
    for j in range(2):
        u = 1.689 + j * 0.124
        rail.disc(0x604C3A, u, 1.25, -0.623, 0.105, 0.162, oak)
        rail.disc(GOLD, u, 1.327, -0.623, 0.11, 0.011, steel)
        rail.disc(DARK, u, 1.333, -0.623, 0.097, 0.006, oak)
        for k in range(4):
            x = u + (k - 1.5) * 0.019
            rail.bar(
                SILVER,
                (x, 1.334, -0.623),
                (u + 1.882 * (x - u), 1.437 - 0.014 * (k % 2), -0.647 + 0.016 * (k % 2)),
                0.012,
                steel,
                tier=F,
            )
    # Guides support the hanging glass rails at both ends.
    for x in [-1.803, -0.597, 0.609, 1.815]:
        for z in [0.094, 0.154, -0.065, -0.125]:
            rail.box(GOLD, x, 2.277, z, 0.033, 0.027, 0.019, steel, tier=F)
    for x in (-1.54, -0.77, 0, 0.77, 1.54):
        # Below the oak rim, in front of the slatted timber.
        rail.box(GOLD, x, 0.319, 0.033, 0.071, 0.113, 0.019, iron, tier=F)
        rail.bar(GOLD, (x, 0.318, 0.033), (x, 0.316, 0.199), 0.024, steel, tier=F)


def first_course(s):
    # Folded linen, spoon bowl, four fork tines and knife bolster.
    for j, (cx, z, xs) in enumerate([(2.587, -1.477, [-0.352, 0.352]), (3.187, -3.902, [0])]):
        for u in xs:
            for side in [-1, 1]:
                p = s.group("Linen and cutlery", (cx + u, 0.8685, z), 0 if side == 1 else pi, tier=F)
                nap = p.group("Tucked cloth", (0, 0.01, 0.188), -0.065 * side)
                nap.edge(0xF5E2C9, 0, 0.001, 0.017, 0.143, 0.003, 0.132, linen)
                nap.box(0xB79E83, 0, 0.003, 0.041, 0.144, 0.001, 0.018, linen)
                for k in (-1, 0, 1):
                    nap.box(0xF4DEB4, -0.039 + k * 0.006, 0.004, 0.041, 0.003, 0.001, 0.017, linen)
                p.edge(0x493329, 0.131, 0.006, 0.235, 0.016, 0.01, 0.114, oak)
                p.bar(SILVER, (0.131, 0.007, 0.167), (0.131, 0.007, 0.18), 0.016, steel)
                p.edge(SILVER, 0.125, 0.005, 0.142, 0.016, 0.004, 0.073, steel)
                p.edge(SILVER, -0.138, 0.005, 0.136, 0.023, 0.004, 0.032, steel)
                for k in range(4):
                    p.box(SILVER, -0.147 + k * 0.006, 0.005, 0.102, 0.003, 0.003, 0.035, steel)


def grill(s):
    # Ash tray and gas controls are turned away from the glass. The
    # customer sees the wind guard, chimney and strainer behind the cook.
    hood = s.group("Fume hood", (-0.874, 1.987, -0.486))
    for side in [-1, 1]:
        hood.box(0x988D82, 0.528 * side, -0.08, 0, 0.012, 0.24, 0.724, steel)
        hood.box(0x514B48, 0.531 * side, -0.192, 0, 0.02, 0.017, 0.737, iron)
        hood.bar(SILVER, (0.459 * side, 0.455, 0.328), (0.459 * side, 0.235, 0.328), 0.022, steel)
    hood.box(0x413B39, 0, 0.066, 0.392, 1.096, 0.021, 0.017, iron)
    hood.box(SILVER, 0, 0.048, 0.393, 1.1, 0.02, 0.018, steel)
    for i in range(9):
        hood.box(PEWTER, 0, 0.006, -0.321 + i * 0.036, 0.889, 0.013, 0.032, steel, tilt=0.428)
    hood.box(0x2D2D2C, 0.218, 0.171, 0.394, 0.341, 0.104, 0.021)
    for i in range(3):
        hood.disc(
            [0x6D3331, 0xBFB99A, 0x8B9663][i],
            0.118 + i * 0.096,
            0.172,
            0.407,
            0.043,
            0.012,
            steel,
            tilt=pi / 2,
            tier=F,
        )
    stove = s.group("Hot side", (-1.05, 0.995, -0.469))
    for sg in [-1, 1]:
        stove.box(SILVER, 0.368 * sg, 0.19, 0, 0.009, 0.375, 0.414, steel)
        for z in [-0.178, 0.178]:
            stove.bar(SILVER, (sg * 0.368, 0.366, z), (sg * 0.368, 0.366, z + 0.055), 0.014, steel, tier=F)
    stove.box(0xB1A79A, 0, 0.262, 0.221, 0.742, 0.049, 0.013, steel)
    stove.box(0x4E433C, 0, 0.008, 0.267, 0.803, 0.016, 0.106, iron)
    stove.box(0xB1A79A, 0, 0.019, 0.319, 0.801, 0.028, 0.009, steel)
    # Concealed storage supporting the display. Two doors behind bottles
    # open towards the empty end of the bar, not the front glass.
    ret = s.group("Sake shelf", (1.319, 0, -0.331))
    for sign in [-1, 1]:
        ret.box(0x513223, 0.246 * sign, 0.489, -0.209, 0.482, 0.748, 0.02, oak)
        ret.bar(BRASS, (sign * 0.052, 0.725, -0.218), (sign * 0.052, 0.725, -0.242), 0.026, steel)
    ret.box(WALNUT, 0, 0.971, 0.245, 1.066, 0.043, 0.015, oak)
    ret.box(GOLD, 0, 0.969, 0.254, 1.053, 0.006, 0.004, steel, tier=F)
    for j in range(6):
        x = 0.867 + j * 0.163 - 1.319
        # An index card slipped into a vertical brass clip, angled to
        # be read from the pavement.
        ret.edge(0x53331F, x, 0.987, 0.184, 0.119, 0.022, 0.034, oak)
        p = ret.group("Folded stock card %d" % j, (x, 1.034, 0.188), tilt=-0.164)
        p.box(0xE2C491, 0, 0.002, 0, 0.11, 0.088, 0.004, linen)
        p.box(0x682519, 0.034, 0.009, 0.003, 0.02, 0.05, 0.004, enamel)
        for i in range(3):
            p.box(0x49342E, -0.016, -0.01 + i * 0.013, 0.003, [0.049, 0.034, 0.061][i], 0.004, 0.003, tier=F)
    # Hand-off space between the two condiment trays. Deliberately
    # empty in the middle so the cook can set down a platter.
    passbar = s.group("Service counter", (0, 1.075, -2.37))
    for j in range(4):
        passbar.part("plate", 0xF7DDBB, 1.814, 0.016 + j * 0.012, 0, 0.171, 0.032, 0.171, china)
    mat = passbar.group("Bamboo mat", (0.834, 0, 0), -0.089)
    mat.edge(0x584234, 0, 0.004, 0, 0.312, 0.008, 0.151, oak)
    for k in range(12):
        mat.box(0xB99466, k * 0.024 - 0.132, 0.01, 0, 0.019, 0.005, 0.139, oak, tier=F)
    mat.part("cup", 0x432824, -0.031, 0.101, 0, 0.103, 0.181, 0.103, china)
    for j in range(10):
        a = j * tau / 10
        mat.bar(
            0xC89B69,
            (-0.031 + 0.023 * sin(a), 0.041, 0.023 * cos(a)),
            (-0.031 + 0.052 * sin(a), 0.277 - 0.018 * sin(j * 5), 0.047 * cos(a)),
            0.009,
            oak,
            tier=F,
        )
    mat.part("jar", 0x9B401F, 0.084, 0.064, 0, 0.07, 0.099, 0.07, enamel)
    mat.disc(0x2F1D19, 0.084, 0.116, 0, 0.058, 0.018, oak)
    for x in (0.41, 2.39):
        passbar.bar(GOLD, (x, -0.811, 0.572), (x, -0.811, 0.548), 0.081, steel)
    # Lamp collars meet the top. Narrow columns support the liquor shelf
    # from below while respecting both the plate stack and the hand-off.
    for x in (1.689, 3.348):
        for y in (1.578, 2.105):
            s.bar(DARK, (x, y, -3.392), (x, y - 0.198, -3.671), 0.021, iron)


def glazing(s):
    """Individual cut letters, no opaque board behind the lettering."""
    import os

    curve = bpy.data.curves.new("Letter jig", "FONT")
    curve.font = bpy.data.fonts.load(
        os.getenv("BAY_SERIF", "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"),
        check_existing=True,
    )
    curve.extrude = 0.023
    curve.resolution_u = 3
    jig = bpy.data.objects.new("Typeface", curve)
    bpy.context.scene.collection.objects.link(jig)
    sign = s.group("Garden lettering", (0, 3.276, 0), tier=E)
    for text, x, y, width, height in [
        ("BELG", -2.351, 0, 1.706, 0.436),
        ("AUBE", -0.032, 0, 1.731, 0.436),
        ("Café", 1.332, 0.296, 0.672, 0.193),
        ("Brasserie", 2.017, -0.072, 2.069, 0.386),
    ]:
        shape = "cut-" + text
        curve.body = text
        curve.space_character = 1.184 if text.isupper() else 1.03
        bpy.context.view_layer.update()
        mesh = bpy.data.meshes.new_from_object(jig.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=0.00001)
        bmesh.ops.dissolve_degenerate(bm, edges=list(bm.edges), dist=0.00001)
        lo, hi = [Vector([fn(v.co[i] for v in bm.verts) for i in range(3)]) for fn in [min, max]]
        for v in bm.verts:
            a, b, c = [(v.co[i] - lo[i]) / (hi[i] - lo[i]) - 0.5 for i in range(3)]
            v.co = (a, -c, b)
        bm.normal_update()
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        models[shape] = mesh
        # Black cut sides run from the face of the glass out to the pale caps.
        sign.part(shape, 0x35212C, x, y, 0.02, width, height, 0.058, enamel)
        sign.part(shape, 0xFFF2DC, x, y, 0.055, width, height, 0.012, lit)
    bpy.data.objects.remove(jig, do_unlink=True)
    bpy.data.curves.remove(curve)
    # The two ends turn back around a central loop.
    start = Vector((-1.395, -0.214, 0.033))
    a = Vector((-0.546, 0.609, 0.031))
    b = Vector((-1.748, 0.584, 0.03))
    end = Vector((-0.99, -0.206, 0.052))
    prev = start
    for i in range(1, 19):
        t = i / 18
        u = 1 - t
        point = start * u**3 + a * (3 * t * u * u) + b * (3 * t * t * u) + end * t**3
        sign.bar(0xEF2477, prev, point, 0.085, enamel)
        sign.part("orb", 0xEF2477, *point, 0.085, 0.085, 0.085, enamel)
        prev = point


def furnish(s, meta):
    if s.key == "belgaube":
        glazing(s)
        draft(s)
        first_course(s)
    else:
        grill(s)
