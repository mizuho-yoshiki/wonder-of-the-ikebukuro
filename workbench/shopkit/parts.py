"""Parametric Blender master. Run with --factory-startup --background.
All sizes stored in metres. Each prototype is exported in its own space.
The datum at Z=0 is the shelf top. The flat face looks towards Blender -Y.
"""
import bpy
import math
import os
from pathlib import Path
import sys

out = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'MILLIMETERS'
scene.render.engine = 'CYCLES'
scene.render.resolution_percentage = 100
scene.world = bpy.data.worlds.new('Preview')
scene.world.color = (.23, .24, .26)
materials = {}
models = []


def material(name, color, roughness, metal=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*color, 1.)
    shader = m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = m.diffuse_color
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = roughness
    materials[name] = m


material('Bottle', (.055, .18, .115), .21)
material('Tin', (.67, .70, .71), .34, .83)
material('Paper', (.94, .84, .57), .71)
material('Film', (.84, .234, .056), .32)


def mesh(name, pos, faces, finish, offset, uv=None, smooth=True):
    geometry = bpy.data.meshes.new(name)
    geometry.from_pydata(pos, [], faces)
    geometry.update()
    if geometry.validate(verbose=True):
        raise ValueError(name)
    geometry.materials.append(materials[finish])
    if uv:
        layer = geometry.uv_layers.new(name='Artwork')
        for loop in geometry.loops:
            layer.data[loop.index].uv = uv[loop.vertex_index]
    for poly in geometry.polygons:
        poly.use_smooth = smooth and len(poly.vertices) == 4
    obj = bpy.data.objects.new(name, geometry)
    scene.collection.objects.link(obj)
    obj.location.x = offset
    models.append(obj)


def revolution(name, rings, radius, height, finish, offset, sides):
    coords = [(r*radius*math.sin(a*math.tau/sides), -r*radius*math.cos(a*math.tau/sides), z*height)
              for r, z in rings for a in range(sides)]
    faces = []
    for i in range(len(rings)-1):
        for j in range(sides):
            a, b = i*sides+j, i*sides+(j+1) % sides
            faces.append((a, b, b+sides, a+sides))
    faces.append(tuple(range(len(coords)-sides, len(coords))))
    mesh(name, coords, faces, finish, offset)


def sleeve(name, radius, height, offset, sides):
    # The paper strip follows the facets. Radial clearance 0.7mm.
    n = sides//2
    coords, uv, faces = [], [], []
    for h in [0., 1.]:
        for i in range(n+1):
            a = math.pi*(i/n-.5)
            coords.append(((radius+.0007)*math.sin(a), -(radius+.0007)*math.cos(a), h*height))
            uv.append((i/n, h))
    for j in range(n):
        faces.append((j, j+1, j+n+2, j+n+1))
    mesh(name, coords, faces, 'Paper', offset, uv)


# The lid and the wrap use independent tints, but the shoulder and bottle
# are one mesh. Each alternate profile has the same anchors and maximum size.
for alternate in [False, True]:
    count = 8 if alternate else 12
    suffix = 'Low' if alternate else ''
    x = .68 if alternate else 0
    revolution('Sake'+suffix,
               [(.87, 0.), (1., .022), (1., .63), (.9, .693), (.41, .78), (.37, .97)],
               .047, .36, 'Bottle', x, count)
    revolution('Juice'+suffix,
               [(.83, 0.), (1., .04), (1., .734), (.91, .802), (.39, .889), (.38, .961)],
               .039, .216, 'Bottle', x+.15, count)
    revolution('Coffee'+suffix,
               [(.82, 0.), (1., .045), (1., .931), (.91, .964), (.96, 1.)],
               .034, .148, 'Tin', x+.30, count)
    sleeve('Wrap'+suffix, .047, .18, x+.45, count)

# A pillow pack, with gussets at the base, rounded cheeks and a sealed
# upper edge. Keep both sides mapped to the same original artwork.
def packet():
    coords, uv, faces = [], [], []
    for side in [-1, 1]:
        start = len(coords)
        for r, (height, bulge) in enumerate([(0., .59), (.096, .91), (.54, 1.), (.87, .66), (.935, .095), (1., .069)]):
            for j, a in enumerate([-1., -.78, .05, .75, 1.]):
                x = a*(.969 + .031*math.cos(7*r+a))
                d = bulge * [.065, .727, 1., .79, .065][j]
                if r == 0:
                    d *= .88
                coords.append((.066*x, .037*side*d, .196*height))
                uv.append((.5-.5*a*side, height))
                if j and r:
                    t = len(coords)-1
                    poly = (t-6, t-5, t, t-1)
                    faces.append(poly if side == -1 else poly[::-1])
        if start:
            for j in range(4):
                faces.append((25+j,26+j,56+j,55+j))
            for i in range(5):
                t=i*5
                faces.extend([(t+30,t,t+5,t+35),(t+4,t+34,t+39,t+9)])
    mesh('Pouch',coords,faces,'Film',1.34,uv)


packet()

# Folded paper carton. The ridge is not a separate floating cap.
def carton():
    pos, faces, uv = [], [], []
    for z,d in [(0.,.04),(.158,.04),(.19,.003),(.198,.003)]:
        for x,y in [(-.041,-d),(.041,-d),(.041,d),(-.041,d)]:
            pos.append((x,y,z))
            uv.append((float(x>0),z/.198))
    for k in range(3):
        for j in range(4):
            a,b=k*4+j,k*4+(j+1)%4
            faces.append((a,b,b+4,a+4))
    faces.append((12,13,14,15))
    mesh('Milk',pos,faces,'Paper',1.53,uv,False)


carton()
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from atelier import displays
displays(mesh, material, revolution)
from kitchen import kitchen
kitchen(mesh, material, revolution)
# Store an editable row, without renderer lights or reference images.
for obj in models:
    obj.select_set(True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'shopkit.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'kit.glb'), export_format='GLB',
                           export_yup=True, use_selection=True, export_cameras=False,
                           export_lights=False, export_texcoords=True,
                           export_normals=True, export_materials='EXPORT')
print('Exported', len(models), 'retail parts')
