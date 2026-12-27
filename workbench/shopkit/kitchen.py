"""Café, counter kitchen and pastry prototypes. Units are metres.
+Z is up. Every part sits on Z=0, including the folded cotton panel.
"""
from math import cos, sin, tau


def kitchen(mesh, material, revolution):
    material('Bread', (.74, .31, .085), .66)
    material('Rice', (.91, .85, .67), .64)
    material('Bronze', (.67, .33, .115), .264, .78)
    material('Canvas', (.12, .28, .34), .86)
    # Open cross sections: a turned rim and a real interior, not a cap at
    # the top. A mug can be inverted on a shelf or stacked in a dispenser.
    revolution('Demitasse', [(.53, 0), (.58, .11), (.8, .21), (.95, .5), (1, .96),
                            (.99, 1), (.89, .997), (.85, .48), (.64, .24)],
               .044, .073, 'Glaze', 8.64, 12)
    revolution('Sideplate', [(.57, 0), (.61, .21), (.79, .47), (.98, .86), (1, 1),
                             (.93, .976), (.71, .49), (.53, .38)],
               .112, .023, 'Glaze', 8.86, 16)
    revolution('Chalice', [(.83, 0), (.84, .025), (.26, .056), (.127, .1), (.119, .31),
                           (.18, .35), (.75, .41), (1, .529), (.973, .68), (.765, .945),
                           (.789, 1), (.739, .997), (.705, .946), (.917, .68), (.91, .55),
                           (.74, .466), (.25, .401)], .045, .184, 'Glaze', 9.09, 12)
    revolution('Kettle', [(.78, 0), (.954, .034), (1, .221), (.884, .51), (.684, .721),
                           (.634, .92), (.72, .974), (.71, 1), (.621, .98), (.588, .89)],
               .089, .147, 'Bronze', 9.31, 16)
    revolution('Dripper', [(.64, 0), (.68, .051), (.28, .077), (.275, .121),
                            (1, .905), (.997, .986), (.94, 1), (.88, .899), (.234, .158)],
               .069, .105, 'Glaze', 9.54, 12)

    # Loaves and pleated dumplings have different contours along the
    # long axis. Bend the gyoza seam and pinch the two tapered ends.
    def bake(name, stations, offset):
        pts, faces = [], []
        sections = 11 if name == 'Gyoza' else 9
        for j in range(sections):
            t = 2*j/(sections-1)-1
            for i, (width, h) in enumerate(stations):
                top = h / max(z for _, z in stations)
                if name == 'Gyoza':
                    y = width*(1-.73*t*t)+.019*t*t + (.003*(-1)**j if i in (3, 4, 5) else 0)
                    pts.append((.056*t, y, h*(1-.55*t*t)+top*.002*(-1)**j))
                else:
                    pts.append((.088*t, width*(1-.916*t*t), h*(1-.812*t*t)))
        n = len(stations)
        for j in range(sections-1):
            for k in range(n):
                a = j*n+k
                b = j*n+(k+1) % n
                faces.append((a, b, b+n, a+n))
        faces.append(tuple(reversed(range(n))))
        faces.append(tuple(range(len(pts)-n, len(pts))))
        mesh(name, pts, faces, 'Rice' if name == 'Gyoza' else 'Bread', offset)
    bake('Gyoza', [(0, 0), (.015, .004), (.017, .021), (.006, .03), (.003, .044),
                   (-.003, .043), (-.004, .031), (-.017, .019), (-.017, .005), (-.012, 0)], 9.76)
    bake('Batard', [(0, 0), (.033, .002), (.041, .023), (.029, .052), (.015, .059),
                    (-.01, .062), (-.028, .057), (-.042, .028), (-.034, .002)], 9.99)

    # A filleted rice triangle, modelled with a shallow, crowned face.
    pts, faces = [], []
    corners = [(-.035, 0), (.035, 0), (.051, .009), (.054, .024), (.015, .092),
               (.005, .097), (-.006, .097), (-.018, .09), (-.054, .024), (-.051, .009)]
    for y, s in [(-.027, .69), (-.024, .91), (-.017, 1.), (.017, 1.), (.024, .91), (.027, .69)]:
        pts.extend((x*s, y, .039+(z-.039)*s) for x, z in corners)
    n = len(corners)
    for j in range(5):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1) % n
            faces.append((a, a+n, b+n, b))
    faces.extend((tuple(range(n)), tuple(reversed(range(5*n, 6*n)))))
    mesh('Omusubi', pts, faces, 'Rice', 10.22)

    # Shared 48 cm x 64 cm panel. The top wraps the rod. The lower
    # corners lift a little. Artwork is parameterised by the flat cloth.
    pts, faces, uv = [], [], []
    rows = [0, .029, .23, .52, .84, .949, .985, 1]
    for j, t in enumerate(rows):
        for i in range(17):
            u = i/16
            a = (u*2.54+t*.119)*tau
            y = (.021*sin(a)+.006*sin(2*a+.64))*(1-.85*t)
            z = t*.64 + (.007*(1+sin(a))+.014*(u-.46)**2)*(1-t)**2
            pts.append(((u-.5)*(.474+.006*t), y-(.019 if j==6 else 0), z))
            uv.append((u,t))
            if i and j:
                k = j*17+i
                faces.append((k-18,k-17,k,k-1))
    low = min(p[2] for p in pts)
    mesh('Noren', [(x, y, z-low) for x,y,z in pts], faces, 'Canvas', 10.64, uv)

    # The embossed fish is upright in its display cradle. The two sides
    # of the iron pinch the pectoral fin and the fork of the tail; avoid
    # the silhouette of a constant-depth extruded biscuit.
    section = [(-.086, .038, .05, .003), (-.081, .027, .063, .009),
               (-.069, .014, .076, .014), (-.054, .005, .084, .017),
               (-.037, .001, .093, .019), (-.024, .0, .088, .020),
               (-.008, .001, .089, .020), (.012, .008, .081, .018),
               (.032, .019, .068, .014), (.049, .028, .055, .009),
               (.057, .025, .058, .007), (.073, .014, .073, .006),
               (.086, .007, .082, .003)]
    pts, faces = [], []
    n = 12
    for i, (x, low, high, radius) in enumerate(section):
        for k in range(n):
            a = tau*k/n
            # The wide cheeks taper abruptly towards the mould seam.
            width = radius * (1 if cos(a) >= 0 else -1) * abs(cos(a))**.61
            bend = -.014*abs(cos(a)) if i == len(section)-1 else 0
            pts.append((x+bend, width, (low+high)/2+sin(a)*(high-low)/2))
            if i:
                j = n*(i-1)
                a0, b0 = j+k, j+(k+1) % n
                faces.append((a0, b0, b0+n, a0+n))
    faces.extend([tuple(reversed(range(n))), tuple(range(len(pts)-n, len(pts)))])
    mesh('Taiyaki', pts, faces, 'Bread', 11.03)
