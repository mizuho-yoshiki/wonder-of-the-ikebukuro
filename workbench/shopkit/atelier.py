"""Window dressings, modelled in metres and facing Blender -Y.

A cross-section describes *one* pattern, not the whole outfit.  The same
sleeve can be set in a blouse, a belted coat or a garment on a hanger.
"""
from math import cos, sin, tau


def displays(mesh, material, revolution):
    material('Wool', (.27, .177, .14), .94)
    material('Linen', (.82, .74, .65), .85)
    material('Hide', (.24, .102, .042), .38)
    material('Glaze', (.80, .78, .75), .21)
    material('Aluminium', (.50, .53, .55), .33, .83)

    def cut(name, offset, finish, rows, sides=16, folds=3, square=1.):
        # y above the lowest point of the hem, half width/depth, gather,
        # centre offset, hem lift. Alternating panel depth breaks symmetry.
        points, faces = [], []
        def power(v):
            return abs(v)**square * (-1 if v < 0 else 1)
        for row in rows:
            h, w, d, wave, dx, dz, lift = (list(row) + [0.] * 4)[:7]
            for i in range(sides):
                a = tau*i/sides
                gather = 1. + wave*(sin(folds*a+.29+h*.74) + .4*cos(3*a-.6))
                points.append((w*power(sin(a))*gather+dx,
                               -d*power(cos(a))*gather-dz,
                               h + lift*(.5+.5*cos(a*2))))
        for j in range(len(rows)-1):
            for i in range(sides):
                l, r = j*sides+i, j*sides+(i+1)%sides
                faces.append((l, r, r+sides, l+sides))
        faces.extend([tuple(reversed(range(sides))),
                      tuple(range(len(points)-sides, len(points)))])
        mesh(name, points, faces, finish, offset)

    cut('Pleats', 2.3, 'Wool', [
        (0, .31, .204, .126, -.014, .012, .029),
        (.019, .315, .209, .128, -.014, .012, .029),
        (.141, .30, .191, .118, -.011, .009, .018),
        (.464, .23, .149, .082, .009, -.001),
        (.626, .19, .117, .058), (.776, .147, .099, .025), (.801, .145, .097)
    ], 24, 8)
    cut('Tunic', 3.03, 'Linen', [
        (0, .206, .136, .066, .006, 0, .026), (.024, .212, .14, .068, .006, 0, .026),
        (.149, .181, .116, .038, .007, .006), (.243, .169, .11, .039, .003, .004),
        (.359, .181, .129, .021, 0, .013), (.479, .205, .102, .017, 0, .009),
        (.57, .17, .087), (.606, .076, .069), (.64, .072, .064)
    ], 16, 5)
    cut('Overcoat', 3.63, 'Wool', [
        (0, .256, .166, .052, -.009, 0, .017), (.036, .258, .163, .037),
        (.252, .223, .148, .06), (.526, .177, .123, .028),
        (.724, .205, .135, .017, .002, .014), (.806, .228, .111),
        (.88, .193, .101), (.934, .087, .072), (.965, .085, .07)
    ], 16, 5)
    cut('Sleeve', 4.04, 'Linen', [
        (0, .057, .063), (.044, .056, .061), (.059, .072, .074, .079),
        (.134, .069, .076, .037, -.002, -.017),
        (.244, .066, .067, .056, .003, -.042), (.284, .075, .071, .071, 0, -.04),
        (.466, .076, .088, .024, .009, -.025), (.535, .061, .061, 0, .004, -.018),
        (.565, .025, .033, 0, 0, -.015)
    ], 12)
    cut('Trouser', 4.37, 'Wool', [
        (0, .098, .104, .045), (.027, .101, .108, .06), (.308, .091, .089, .039),
        (.405, .086, .092, .022, 0, .016), (.697, .096, .101, .041),
        (.799, .092, .114), (.86, .074, .094)
    ], 12)
    cut('Carrier', 4.81, 'Hide', [
        (0, .146, .064), (.012, .153, .074), (.057, .158, .075),
        (.141, .144, .059, .045), (.202, .122, .041), (.211, .118, .031)
    ], square=.58)
    cut('Pump', 5.23, 'Hide', [
        (0, .043, .107, 0, 0, .011), (.015, .047, .121, 0, 0, .011),
        (.032, .049, .122, 0, 0, .01), (.046, .048, .113, 0, 0, .008),
        (.065, .044, .085, 0, 0, -.022), (.089, .041, .063, 0, 0, -.046),
        (.147, .046, .062, 0, 0, -.044)
    ], 12, square=.81)
    cut('Knit', 5.65, 'Linen', [
        (0, .151, .115), (.009, .162, .12), (.027, .164, .127),
        (.046, .161, .121), (.051, .144, .105)
    ], square=.39)
    cut('Seat', 6.25, 'Aluminium', [
        (0, .157, .149), (.013, .174, .17), (.031, .178, .175),
        (.042, .163, .156), (.045, .13, .121)
    ], square=.49)
    # A single moulded back with a horizontal curve and a rolled top rail.
    pts, faces = [], []
    for side in [-1, 1]:
        for i in range(15):
            angle = (i/14-.5)*1.48
            for j, (h, gauge) in enumerate([(0., .007), (.009, .012), (.053, .011), (.062, .006)]):
                pts.append((.274*sin(angle), .27*cos(angle)-.208+side*gauge, h+.024*cos(angle)))
                if i and j:
                    v = len(pts)-1
                    quad = (v-5, v-1, v, v-4)
                    faces.append(quad if side < 0 else quad[::-1])
    for i in range(14):
        j = 4*i
        faces.extend([(j, j+60, j+64, j+4), (j+3, j+7, j+67, j+63)])
    for i in range(3):
        faces.extend([(i,i+1,i+61,i+60), (56+i,116+i,117+i,57+i)])
    mesh('Crest', [(x, y, h-.024*cos(.74)) for x, y, h in pts], faces, 'Aluminium', 6.25)
    revolution('Bowl', [(.44, 0), (.48, .074), (.48, .174), (.73, .325), (.965, .77),
                        (1., .98), (.97, 1.), (.923, .94), (.84, .65), (.56, .33)],
               .088, .074, 'Glaze', 6.71, 16)
    revolution('Flute', [(.73, 0), (.8, .036), (1., .91), (.89, .924), (.91, .965),
                         (.944, .978), (.931, 1.)], .046, .145, 'Glaze', 7.02, 12)

    # The side showcases use the same fabric and glazing as the boutique.
    # Offset the neck so the face of the stand recedes towards the top.
    cut('VelvetStand', 7.39, 'Wool', [
        (0, .067, .061), (.014, .074, .066),
        (.105, .107, .083, 0, 0, -.005),
        (.182, .132, .073, 0, 0, -.019),
        (.212, .132, .066, 0, 0, -.029),
        (.243, .069, .05, 0, 0, -.035),
        (.271, .045, .048, 0, 0, -.038),
        (.295, .044, .046, 0, 0, -.041)
    ])
    cut('Brim', 7.8, 'Wool', [
        (0, .194, .169, .023, 0, 0, .021),
        (.009, .195, .171, .026, 0, 0, .021),
        (.03, .126, .125, .012),
        (.046, .107, .109), (.109, .096, .101, .016),
        (.137, .082, .088, .024), (.15, .051, .066, .042),
        (.142, .04, .056, .025)
    ], 20)
    cut('Scarf', 8.21, 'Linen', [
        (0, .092, .032, .17, .016, .016, .023),
        (.019, .09, .031, .14, .014, .017, .025),
        (.157, .077, .032, .166, .011, -.008),
        (.252, .07, .033, .107, -.005, 0),
        (.306, .065, .027, .138, -.008, .006),
        (.331, .063, .016, .039, -.011, .026)
    ], 12, 4, .66)
