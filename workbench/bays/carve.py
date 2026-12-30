"""Curved silhouettes shared only inside the relevant store.
Sketch in elevation (x, height); depth, size and finish belong to each instance.
"""

from bench import bpy, bmesh, models


def profile(name, points, steps=3, rim=0.018):
    if name in models:
        return
    # Closed, interpolating Catmull–Rom curve. Preserve the waist under the
    # neck and the toe of the cutaway even on the handheld quality level.
    curve = []
    for i in range(len(points)):
        a, b, c, d = [points[(i + j) % len(points)] for j in (-1, 0, 1, 2)]
        for k in range(steps):
            t = k / steps
            curve.append(
                tuple(
                    0.5
                    * (
                        2 * y
                        + (-x + z) * t
                        + (2 * x - 5 * y + 4 * z - w) * t * t
                        + (-x + 3 * y - 3 * z + w) * t * t * t
                    )
                    for x, y, z, w in zip(a, b, c, d)
                )
            )

    def normalize(seq):
        lo, hi = min(seq), max(seq)
        return [(x - lo) / (hi - lo) - 0.5 for x in seq]

    pts = list(zip(*(normalize(axis) for axis in zip(*curve))))
    n = len(pts)
    if sum(x * pts[(i + 1) % n][1] - z * pts[(i + 1) % n][0] for i, (x, z) in enumerate(pts)) < 0:
        pts.reverse()
    m = bpy.data.meshes.new(name)
    verts = [(x, y, z) for y in (-0.5, 0.5) for x, z in pts]
    faces = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, n + i, n + j, j))
    m.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(m)
    if rim:
        edges = [e for e in bm.edges if abs(e.verts[0].co.y - e.verts[1].co.y) < 0.0001]
        bmesh.ops.bevel(bm, geom=edges, offset=rim, segments=1, affect="EDGES", clamp_overlap=True)
    bmesh.ops.triangulate(bm, faces=list(bm.faces))
    bm.normal_update()
    assert all(e.is_manifold for e in bm.edges), name
    bm.to_mesh(m)
    bm.free()
    m.update()
    models[name] = m
