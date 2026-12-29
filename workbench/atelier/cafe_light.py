"""Bake diffuse visibility and static lamp access for the opt-in walking trial.

blender -b --factory-startup --disable-autoexec workbench/atelier/cafe.blend \
  --python-exit-code 1 -t 1 -P workbench/atelier/cafe_light.py

Coordinates (frontage, depth, height) in metres. No sun, exposure, people,
glass, opening hours, leaf positions or seasonal lights in this volume.
"""
from pathlib import Path
from math import cos, sin, sqrt
import struct
import zlib

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import numpy as np

assets = Path(__file__).resolve().parents[2] / "src" / "models"
scene = bpy.context.scene
verts, faces, fixtures, lights = [], [], [], []
for o in scene.objects:
    if o.type == "LIGHT":
        p = o.matrix_world.translation
        if o.name.startswith("Sky") or p.y < -3:
            continue
        # Three samples along each broad strip, one for a small reflector.
        disk = o.data.size < 0.85
        samples = [0] if disk else [-0.32, 0, 0.32]
        axes = o.matrix_world.to_3x3()
        for t in samples:
            lights.append((p + axes.col[0] * (t * o.data.size), axes.col[2], o.data.energy / len(samples)))
        continue
    if o.type != "MESH" or o.hide_render:
        continue
    role = o.active_material.name
    if role == "Glow" and o.name.startswith("06"):
        fixtures.extend([o.matrix_world @ v.co for v in o.data.vertices if (o.matrix_world @ v.co).z > 2.60])
    if role in ("Glass", "Case", "Shade", "Studio only", "Glow", "Film") or role.startswith(("Left_", "Right_")):
        continue
    off = len(verts)
    verts.extend([o.matrix_world @ v.co for v in o.data.vertices])
    faces.extend([tuple(off + i for i in f.vertices) for f in o.data.polygons])

heads = np.array(sorted(fixtures, key=lambda v: v.x)).reshape(4, 24, 3).mean(axis=1)
assert np.allclose(heads, [[-3.448 + i * 2.234, 1.647, 2.633] for i in range(4)], atol=0.0002)
print("Bar luminaires in Blender frame", heads.round(4), flush=True)
tree = BVHTree.FromPolygons(verts, faces)
del verts, faces
rays = []
for i in range(64):
    z = (i + 0.5) / 32 - 1
    r = sqrt(1 - z*z)
    rays.append(Vector((cos(i*2.39996323)*r, sin(i*2.39996323)*r, z)))


def sample(p):
    # R: sky access, including the upper windows, with a soft horizon.
    # G: short range accessibility for the underside of shelves and soffits.
    sky, blocked = 0., 0.
    cast = tree.ray_cast
    for ray in rays:
        d = cast(p, ray, 11 if ray.z > 0 else 1.2)[3]
        if d is not None:
            blocked += max(0., 1 - d/1.2)**2
        elif ray.z > 0:
            sky += .6 + .8*ray.z
    # B: unobstructed irradiance proxy from the author's area lights.
    # The four counter downlights use a separate continuous runtime model.
    warm = 0.
    for lamp, normal, energy in lights:
        delta = lamp - p
        dist = delta.length
        if dist > 5.8 or dist < .001:
            continue
        cosine = delta.dot(normal) / dist
        if cosine > 0 and cast(p, delta, dist - .065)[0] is None:
            warm += energy*cosine*(1 - (dist/5.8)**2)**2 / (.55 + dist*dist)
    return sky/32, 1 - blocked/64, warm/(warm + 9)


volume = np.zeros((40, 96, 128, 3), dtype=np.float32)
for k, plane in enumerate(volume):
    for j, row in enumerate(plane):
        for i in range(len(row)):
            row[i] = sample(Vector(((i - 63.5)/8, (j - 47.5)/8, (k + .5)/8)))
    if k % 8 == 7:
        print("Baked", k+1, "of 40 slices", flush=True)

# Keep a neighbour's light on either side of a thin lip, not a hard voxel edge.
for axis in range(3):
    prev = volume.take(np.arange(volume.shape[axis])-1, axis, mode="clip")
    after = volume.take(np.arange(volume.shape[axis])+1, axis, mode="clip")
    volume = volume * .68 + (prev + after) * .16
# 8 x 5 slices. Filter the RGB data with PNG Sub without any gamma metadata.
texels = np.rint(volume.clip(0, 1) * 63).astype(np.uint8)*4
atlas = np.zeros((768,1024,3), dtype=np.uint8)
atlas[:480] = texels.reshape(5, 8, 96, 128, 3).transpose(0, 2, 1, 3, 4).reshape(480, 1024, 3)

# The volume is too coarse for contact below the till, pastry cards,
# coffee equipment and feet of furniture. Reuse the same BVH for the
# horizontal surfaces only, with a short cosine-weighted hemisphere.
# Separate very short contact from the wider, softer penumbra.
up = [(v, v.z/16) for v in rays if v.z>0]
def receivers(x0, y0, width, height, xmin, xmax, ymin, ymax, top):
    for j in range(height):
        y = ymin + (j+.5)*(ymax-ymin)/height
        for i in range(width):
            x = xmin + (i+.5)*(xmax-xmin)/width
            r2 = (y+19)**2+x*x
            z = top if top else .066 if r2<19**2 else .21
            p = Vector((x,y,z+.004))
            contact = occlusion = window = 0.
            for ray, weight in up:
                d = tree.ray_cast(p, ray, .98)[3]
                if d is not None:
                    contact += weight*max(0, 1-d/.145)
                    occlusion += weight*(1-d)**2
                    if ray.y < 0:
                        window += weight*(-ray.y)*(1-d)
            atlas[y0+j,x0+i] = (round(255*contact),round(255*occlusion),round(255*min(1,window*4)))
receivers(0,480,512,288,-8,8,-6,6,None)
receivers(512,480,512,80,-3.6,3.6,1.4,2.42,1.154)
receivers(512,560,512,80,-3.8,3.8,3.9,4.82,1.14)
for j in range(2):
    receivers(512+256*j,640,256,64,1.45,3.38,1.53,2.22,1.2205+j*.302)
    receivers(512,704+32*j,512,32,-3.8,3.8,4.22,4.76,1.7865+j*.424)
print("Detail receivers completed", flush=True)
atlas[:,1:] = atlas[:,1:] - atlas[:,:-1]
def chunk(tag, data):
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag+data))
header = struct.pack(">2I5B", 1024, 768, 8, 2, 0, 0, 0)
data = zlib.compress(b"".join(bytes([1]) + row.tobytes() for row in atlas), 9)
(assets / "cafeLight.png").write_bytes(bytes.fromhex("89504e470d0a1a0a") + chunk(b"IHDR", header)
    + chunk(b"IDAT", data) + chunk(b"IEND", b""))
print("cafeLight.png", len(data) + 57, "bytes")
