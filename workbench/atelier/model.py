"""Shared authoring tools. Run with Blender 4.3 in background mode, see README.
Metres, x left to right, y into the shop, z up. An F is a rotated datum.
The scene retains editable subassemblies. Only the delivery copy is flattened.
"""

import bpy
import bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import json, sys, random, math
from pathlib import Path
from math import pi, sin, cos, sqrt, hypot, atan2, tan, tau
from collections import defaultdict
from functools import lru_cache

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root))
sys.dont_write_bytecode = True
from finish import board_uv, properties, weather
from studio import export_glb, render_views

args = sys.argv[sys.argv.index("--") + 1 :]
# Keep each set of measured fronts, texture sheets and working copies isolated.
if "fronts" in args:
    root = root.parent / "fronts"
output = root / "output"
key = args[0]
# Keep the published masters and their texture atlases completely separate.
counter_edition = key == "cafe" and "counter" in args[1:]
if counter_edition:
    output = output / "counter"
site = json.loads((root / "survey.json").read_text())[key]
labels = json.loads((output / (key + ".json")).read_text())
outlines = json.loads((output / "type.json").read_text())
rng = random.Random(1562)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.render.engine = "CYCLES"
scene.world = bpy.data.worlds.new("Twilight")
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes.get("Background")
sky.inputs[0].default_value = (0.46, 0.57, 0.74, 1)
sky.inputs[1].default_value = 0.48


class F:
    def __init__(self, x=0, y=0, a=0, z=0):
        self.x, self.y, self.z, self.a = x, y, z, a
        self.c, self.s = cos(a), sin(a)

    def __call__(self, x=0, y=0, z=0):
        return (self.x + self.c * x - self.s * y, self.y + self.s * x + self.c * y, self.z + z)

    def at(self, x=0, y=0, a=0, z=0):
        u, v, w = self(x, y, z)
        return F(u, v, self.a + a, w)


O = F()


@lru_cache(None)
def tint(c):
    if isinstance(c, str):
        c = int(c.strip("#"), 16)

    def linear(x):
        return x / 255 / 12.92 if x < 11 else ((x / 255 + 0.055) / 1.055) ** 2.4

    return tuple(linear((c >> i) & 255) for i in (16, 8, 0))


@lru_cache(None)
def img(filename):
    ext = ".png" if filename == "diffuser" or ("fronts" in args and filename == key) else ".jpg"
    i = bpy.data.images.load(str(output / (filename + ext)))
    i.pack()
    return i


aw, ah = img(key).size

# Keep animated and near-only finishes separate through meshopt material merging.
styles = {
    "Wall": (0.76, 0),
    "Oak": (0.43, 0),
    "Iron": (0.34, 0.68),
    "Lacquer": (0.27, 0.1),
    "Cotton": (0.92, 0),
    "Twill": (0.94, 0),
    "Glass": (0.087, 0),
    "Case": (0.16, 0),
    "Glow": (0.41, 0.04),
    "Letter": (0.34, 0.29),
    "Print": (0.6, 0),
    "Lit": (0.47, 0),
    "Object": (0.33, 0.081),
    "Leaf": (0.69, 0),
    "Fine": (0.39, 0.31),
    "Tag": (0.52, 0),
    "Shade": (0.95, 0),
    "Rib": (0.37, 0.22),
}


def surface(role):
    return role.split("_")[-1]


def texture(role):
    if counter_edition and role in cafe_contact.planes:
        return "contacts"
    if key == "cafe" and role == "Letter":
        return "diffuser"
    kind = surface(role)
    return {"Oak": "grain", "Twill": "twill", "Print": key, "Lit": key, "Tag": key}.get(kind)


# Optional per-shop properties keyed by the precise material name.
# Set before publish() so the Blender preview and the GLB share a finish.
_finishes = {}
_built = set()


def set_finish(role, *, roughness=None, metallic=None):
    """Configure a shop material before its first mesh is built."""
    if role in _built:
        raise ValueError(f"Material already built: {role}")
    options = dict(roughness=roughness, metallic=metallic)
    properties(*styles[surface(role)], **options)
    _finishes[role] = options


@lru_cache(None)
def material(role):
    kind = surface(role)
    rough, metal = properties(*styles[kind], **_finishes.get(role, {}))
    m = bpy.data.materials.new(role)
    m.use_nodes = True
    nt = m.node_tree
    nodes, wire = nt.nodes, nt.links.new
    bs = nodes.get("Principled BSDF")
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Metallic"].default_value = metal
    bs.location = (200, 150)
    nodes.get("Material Output").location = (620, 170)
    col = nodes.new("ShaderNodeVertexColor")
    col.layer_name = "Colour"
    col.location = (-700, 180)
    pigment = col.outputs[0]
    tex = texture(role)
    if tex:
        im = nodes.new("ShaderNodeTexImage")
        im.image = img(tex)
        if tex == "diffuser":
            wire(im.outputs["Alpha"], bs.inputs["Alpha"])
            m.surface_render_method = "DITHERED"
        im.location = (-700, 550)
        mix = nodes.new("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs[0].default_value = 1
        mix.location = (-240, 260)
        wire(pigment, mix.inputs[1])
        wire(im.outputs[0], mix.inputs[2])
        pigment = mix.outputs[0]
    wire(pigment, bs.inputs["Base Color"])
    if kind in ["Glow", "Letter", "Lit"]:
        wire(pigment, bs.inputs["Emission Color"])
        bs.inputs["Emission Strength"].default_value = {"Glow": 4.6, "Letter": 2.2, "Lit": 0.54}[kind]
        if hasattr(m.cycles, "emission_sampling"):
            m.cycles.emission_sampling = "NONE"
    # The thin diffuser is backed by bronze. Match the one-sided game material.
    m.use_backface_culling = tex == "diffuser"
    _built.add(role)
    return m


def preview_materials():
    # Thin glazing, including the panes behind the inside of the sliding doors.
    for role in list(mats):
        m = material(role)
        kind = surface(role)
        nt = m.node_tree
        bs = nt.nodes.get("Principled BSDF")
        if kind in ("Glass", "Case", "Shade"):
            tr = nt.nodes.new("ShaderNodeBsdfTransparent")
            tr.location = (200, 420)
            blend = nt.nodes.new("ShaderNodeMixShader")
            blend.location = (520, 350)
            nt.nodes.get("Material Output").location = (790, 240)
            if kind == "Shade":
                tr.inputs[0].default_value = (0.89, 0.88, 0.88, 1)
                blend.inputs[0].default_value = 0.015
            else:
                tr.inputs[0].default_value = (0.921, 0.951, 0.967, 1)
                fresnel = nt.nodes.new("ShaderNodeFresnel")
                fresnel.inputs[0].default_value = 1.5
                fresnel.location = (200, 590)
                nt.links.new(fresnel.outputs[0], blend.inputs[0])
                # The legacy Fresnel preview brightens glass. Respect explicit finishes.
                if _finishes.get(role, {}).get("metallic") is None:
                    bs.inputs["Metallic"].default_value = 1
            nt.links.new(tr.outputs[0], blend.inputs[1])
            nt.links.new(bs.outputs[0], blend.inputs[2])
            nt.links.new(blend.outputs[0], nt.nodes.get("Material Output").inputs[0])
        if kind in ("Oak", "Twill"):
            im = next(n for n in nt.nodes if n.type == "TEX_IMAGE")
            bump = nt.nodes.new("ShaderNodeBump")
            bump.location = (-170, -40)
            bump.inputs["Strength"].default_value = 0.28
            bump.inputs["Distance"].default_value = 0.001
            nt.links.new(im.outputs[0], bump.inputs["Height"])
            nt.links.new(bump.outputs[0], bs.inputs["Normal"])


chunk = "00  Envelope"
prototype = ""
items = defaultdict(list)
linked = defaultdict(list)
mats = set()
counts = defaultdict(int)


def section(name):
    global chunk
    chunk = name


def instance(name, f, fn, scale=1):
    global prototype
    if name not in linked:
        assert not prototype
        prototype = name
        fn()
        prototype = ""
    linked[name].append((f, (scale, scale, scale) if isinstance(scale, (float, int)) else scale))


def add(role, c, v, faces, b=0, uv=None, smooth=False):
    assert all(len(p) >= 3 for p in faces)
    if uv is not None:
        assert len(uv) == len(v)
    mats.add(role)
    counts[role] += 1
    items[chunk, prototype, role, b].append((v, faces, c, uv, smooth))


faces6 = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def box(f, role, c, x, y, z, w, t, h, b=0, pitch=0, *, grain=None, wear=None):
    assert min(w, t, h) > 0, (role, w, t, h)
    p, q = cos(pitch), sin(pitch)
    v = [
        f(x + u * w / 2, y + j * t / 2 * p - k * h / 2 * q, z + j * t / 2 * q + k * h / 2 * p)
        for k in (-1, 1)
        for u, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    uv = None
    if surface(role) in ("Oak", "Twill"):
        # A board keeps its own grain even when the shop front is oblique.
        uv = board_uv(w, t, h, rng.random(), **(grain or {}))
    elif grain:
        raise ValueError("Grain needs Oak or Twill")
    if wear:
        c = weather(v, c, **wear)
    add(role, c, v, faces6, b, uv)


def pane(f, role, c, x, y, z, w, h, pitch=0):
    add(
        role,
        c,
        [
            f(x + i * w / 2, y - j * h * sin(pitch) / 2, z + j * h * cos(pitch) / 2)
            for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
        ],
        [(0, 1, 2, 3)],
    )


def artuv(name, u, v):
    l, t, w, h = labels[name]
    return ((l + u * (w - 1) + 0.5) / aw, 1 - (t + (1 - v) * (h - 1) + 0.5) / ah)


def grid(role, c, cols, rows, loc, name=None, uvfn=None, smooth=False):
    v = []
    uv = []
    faces = []
    for j in range(rows + 1):
        for i in range(cols + 1):
            u, t = i / cols, j / rows
            v.append(loc(u, t))
            if name:
                uv.append(artuv(name, u, t))
            elif uvfn:
                uv.append(uvfn(u, t))
            if i and j:
                a = j * (cols + 1) + i
                faces.append((a - cols - 2, a - cols - 1, a, a - 1))
    add(role, c, v, faces, 0, uv or None, smooth)


def sign(f, name, x, y, z, w, h, role="Print", pitch=0):
    grid(
        role,
        0xFFFFFF,
        1,
        1,
        lambda u, v: f(x + (u - 0.5) * w, y - (v - 0.5) * h * sin(pitch), z + (v - 0.5) * h * cos(pitch)),
        name,
    )


def bar(f, role, c, p1, p2, w, depth=None):
    # A rectangular hollow section, including inclined transoms and diagonal braces.
    a, b = Vector(f(*p1)), Vector(f(*p2))
    z = (b - a).normalized()
    v = Vector((-f.s, f.c, 0))
    if abs(z.dot(v)) > 0.98:
        v = Vector((0, 0, 1))
    x = v.cross(z).normalized()
    y = z.cross(x)
    pts = [
        p + x * (i * w / 2) + y * (j * (depth or w) / 2)
        for p in (a, b)
        for i, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    uv = (
        [
            (i * (b - a).length * 0.6 + j * w * 0.6, k * (depth or w) * 0.875 + j * w * 0.63)
            for i in (0, 1)
            for j, k in ((-1, -1), (1, -1), (1, 1), (-1, 1))
        ]
        if role == "Oak"
        else None
    )
    add(role, c, pts, faces6, 0, uv)


def rod(f, role, c, a, b, r, n=8, tip=None):
    p = Vector(f(*a))
    q = Vector(f(*b))
    w = (q - p).normalized()
    u = w.orthogonal().normalized()
    v = w.cross(u)
    coords = [
        k + (u * cos(i * tau / n) + v * sin(i * tau / n)) * s
        for k, s in [(p, r), (q, tip or r)]
        for i in range(n)
    ]
    add(
        role,
        c,
        coords,
        [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        + [tuple(reversed(range(n))), tuple(range(n, 2 * n))],
        smooth=True,
    )


def turn(f, role, c, x, y, z, profile, n=16, caps=True):
    vv = [f(x + r * sin(j * tau / n), y - r * cos(j * tau / n), z + h) for r, h in profile for j in range(n)]
    ff = [
        (i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)
        for i in range(len(profile) - 1)
        for j in range(n)
    ]
    if caps:
        ff.extend([tuple(reversed(range(n))), tuple(range(len(vv) - n, len(vv)))])
    add(role, c, vv, ff, smooth=True)


def ring(f, role, c, x, y, z, r, t, n=16):
    turn(f, role, c, x, y, z, [(r + t * cos(j * pi / 2), t * sin(j * pi / 2)) for j in range(5)], n, False)


def ellipse(f, role, c, x, y, z, w, d, h, n=10):
    turn(
        f,
        role,
        c,
        x,
        y,
        z,
        [(0.025 * w, -h), (0.74 * w, -0.66 * h), (w, 0), (0.74 * w, 0.66 * h), (0.025 * w, h)],
        n,
    )
    if w != d:
        for i, v in enumerate(items[chunk, prototype, role, 0][-1][0]):
            u = (v[1] - f.y) * f.c - (v[0] - f.x) * f.s - y
            dv = u * (d / w - 1)
            items[chunk, prototype, role, 0][-1][0][i] = (v[0] - f.s * dv, v[1] + f.c * dv, v[2])


def path(f, role, c, pts, r, n=6):
    for a, b in zip(pts, pts[1:]):
        rod(f, role, c, a, b, r, n)


def shade(f, x, y, z, w, d):
    # Two vertex rings for a soft foot shadow. Remains on the receiving plane.
    v = [
        f(x + r * w * sin(j * tau / 12), y - r * d * cos(j * tau / 12), z)
        for r in [0.2, 0.5]
        for j in range(12)
    ]
    add(
        "Shade",
        [0x777777] * 12 + [0xFFFFFF] * 12,
        v,
        [tuple(range(12))] + [(j, j + 12, (j + 1) % 12 + 12, (j + 1) % 12) for j in range(12)],
    )


def letters(f, line, x, y, z, width, rise, c=0xFFF0CE, deep=0.027, role="Letter"):
    # Actual contours form the edges and cast shadows. No runtime font requirement.
    scale = width / sum(outlines[k][0] for k in line)
    pts = [p[1] for k in line for row in outlines[k][1] for p in row]
    sy = rise / (max(pts) - min(pts))
    base = z - 0.5 * (max(pts) + min(pts)) * sy
    offset = x - width * 0.5
    curve = bpy.data.curves.new("Contours", "CURVE")
    curve.dimensions = "2D"
    curve.fill_mode = "BOTH"
    curve.extrude = deep * 0.5
    for k in line:
        adv, rows = outlines[k]
        for points in rows:
            spl = curve.splines.new("POLY")
            spl.points.add(len(points) - 1)
            for pt, (u, v) in zip(spl.points, points):
                pt.co = (offset + u * scale, base + v * sy, 0, 1)
            spl.use_cyclic_u = True
        offset += adv * scale
    o = bpy.data.objects.new("Foundry", curve)
    scene.collection.objects.link(o)
    mesh = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    add(
        role,
        c,
        [f(p.co.x, y - p.co.z, p.co.y) for p in mesh.vertices],
        [tuple(p.vertices) for p in mesh.polygons],
    )
    bpy.data.objects.remove(o, do_unlink=True)
    bpy.data.curves.remove(curve)


@lru_cache(None)
def kit(name):
    with bpy.data.libraries.load(str(root.parent / "shopkit/shopkit.blend")) as (src, dest):
        assert name in src.meshes, name
        dest.meshes = [name]
    m = dest.meshes[0]
    return ([tuple(p.co) for p in m.vertices], [tuple(p.vertices) for p in m.polygons])


def part(f, name, role, c, x, y, z, s=1):
    vv, ff = kit(name)
    u, v, t = (s, s, s) if isinstance(s, (float, int)) else s
    add(role, c, [f(x + i * u, y + j * v, z + k * t) for i, j, k in vv], ff, smooth=True)


@lru_cache(None)
def collection(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c


def make_mesh(chunk, proto, role, b, data):
    geo = bpy.data.meshes.new((proto or chunk) + " · " + role)
    verts = []
    faces = []
    colors = []
    uvs = []
    soft = []
    for v, ff, c, uv, smooth in data:
        n = len(verts)
        verts.extend(v)
        faces.extend(tuple(n + i for i in face) for face in ff)
        colors.extend(c if isinstance(c, list) else [c] * len(v))
        uvs.extend(uv if uv else [(0.0, 0.0)] * len(v))
        # Keep the end caps of round fittings flat. An open surface such
        # as a folded leaf can also smooth the triangles at its tips.
        soft.extend(smooth == "all" or (smooth and len(face) == 4) for face in ff)
    geo.from_pydata(verts, [], faces)
    geo.update()
    if geo.validate(verbose=True):
        raise ValueError((chunk, proto, role))
    attr = geo.color_attributes.new(name="Colour", type="BYTE_COLOR", domain="POINT")
    for i, v in enumerate(colors):
        attr.data[i].color = (*tint(v), 1)
    if texture(role):
        layer = geo.uv_layers.new(name="Surface")
        for loop in geo.loops:
            layer.data[loop.index].uv = uvs[loop.vertex_index]
    if b:
        bm = bmesh.new()
        bm.from_mesh(geo)
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=b,
            segments=2 if b >= 0.012 else 1,
            affect="EDGES",
            clamp_overlap=True,
        )
        bm.to_mesh(geo)
        bm.free()
    elif any(soft):
        geo.polygons.foreach_set("use_smooth", soft)
    geo.update()
    geo.materials.append(material(role))
    geo.color_attributes.active_color_index = 0
    geo.color_attributes.render_color_index = 0
    for f, scale in linked[proto] if proto else [(O, (1, 1, 1))]:
        o = bpy.data.objects.new(geo.name, geo)
        collection(chunk).objects.link(o)
        o.location = f()
        o.rotation_euler.z = f.a
        o.scale = scale
    return geo


def contact():
    # Bake only short-range contact occlusion, never the time of day. Linked parts
    # retain their shared mesh. The local luminaire response runs in Three.js.
    vv = []
    ff = []

    def solid(p, r):
        return (
            not p
            and not r.startswith("Shut_")
            and surface(r) in ("Wall", "Oak", "Iron", "Lacquer", "Cotton", "Twill", "Object")
        )

    for (_, p, r, _), data in items.items():
        if not solid(p, r):
            continue
        for v, faces, _, __, ___ in data:
            n = len(vv)
            ff.extend(tuple(n + i for i in face) for face in faces)
            vv.extend(v)
    tree = BVHTree.FromPolygons(vv, ff)
    rays = [
        Vector((cos(t) * 0.816, sin(t) * 0.816, h * 0.577))
        for t in (0, pi / 2, pi, pi * 1.5)
        for h in (-1, 1)
    ]
    for (_, p, r, _), data in items.items():
        if not solid(p, r):
            continue
        for index, (v, faces, c, uv, sm) in enumerate(data):
            if len(v) != 8 or faces != faces6:
                continue
            centre = sum((Vector(pt) for pt in v), Vector()) / 8
            colours = []
            for vertex_index, pt in enumerate(v):
                rgb = tint(c[vertex_index] if isinstance(c, list) else c)
                pos = Vector(pt)
                edge = (pos - centre).normalized()
                occ = 0
                for ray in rays:
                    if edge.dot(ray) < -0.17:
                        continue
                    dist = tree.ray_cast(pos + ray * 0.006, ray, 0.39)[3]
                    if dist is not None:
                        occ += 0.123 * (1 - dist / 0.39)
                lum = max(0.47, 1 - occ)
                colors = [
                    (
                        min(255, round(255 * (1.055 * (v * lum) ** (1 / 2.4) - 0.055)))
                        if v * lum > 0.00313
                        else round(3294.6 * v * lum)
                    )
                    for v in rgb
                ]
                colours.append((colors[0] << 16) + (colors[1] << 8) + colors[2])
            data[index] = (v, faces, colours, uv, sm)


def source(f, x, y, z, target, watts, width=1, c=(1, 0.706, 0.42), name="Lighting", length=None):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = watts
    data.color = c
    data.shape = "RECTANGLE" if length else "DISK"
    if length:
        data.size_y = length
    data.size = width
    o = bpy.data.objects.new(name, data)
    collection("90  Photometry · studio only").objects.link(o)
    o.location = f(x, y, z)
    o.rotation_euler = (Vector(f(*target)) - Vector(o.location)).to_track_quat("-Z", "Y").to_euler()


def camera(name, p, t, fov):
    d = bpy.data.cameras.new(name)
    d.sensor_fit = "VERTICAL"
    d.lens = d.sensor_height / (2 * tan(fov * pi / 360))
    d.clip_start = 0.015
    cam = bpy.data.objects.new(name, d)
    collection("91  Comparison views").objects.link(cam)
    cam.location = p
    cam.rotation_euler = (Vector(t) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
    return cam


def publish(views, *, stairwell=None):
    if "quick" not in args[1:]:
        contact()
    if counter_edition:
        cafe_contact.bake("quick" in args[1:])
    for data_key, data in items.items():
        make_mesh(*data_key, data)
    scene["footprint"] = json.dumps(site, ensure_ascii=False)
    scene["kit"] = ",".join(sorted(m.name for m in bpy.data.meshes if m.users == 0))
    print("Authored", key, dict(counts), "Linked parts", sum(map(len, linked.values())), flush=True)
    export_glb(scene, output / (key + ".glb"))
    if "fronts" in args:
        for mesh in scene.objects:
            if mesh.type == "MESH" and mesh.data.materials[0].name.startswith("Shut_"):
                mesh.hide_render = True
                mesh.hide_set(True)
    preview_materials()
    source(O, -4, -7, 8, (0, 0, 2), 830, 8, (0.92, 0.91, 1), "Sky / square")
    source(O, 9, 5, 12, (0, 1, 2), 1030, 10, (1, 0.91, 0.79), "Sky / roof")
    # The real deck is shared with the surrounding park. Never export this floor.
    ground_z = 0.064 if key == "cafe" else -0.002
    if stairwell is None:
        bpy.ops.mesh.primitive_plane_add(size=88, location=(0, 0, ground_z))
        o = bpy.context.object
    else:
        # The proof floor must leave the same opening as the ground shader.
        outer = [(-44, -44), (44, -44), (44, 44), (-44, 44)]
        if isinstance(stairwell[0], tuple):
            # A rotated shop can supply its actual four corners, counterclockwise
            # starting at the lower left. Never enlarge the hole to its AABB.
            inner = list(stairwell)
            # Far wings of a deep podium can lie beyond the default
            # 44 m studio. Centre its test floor on the actual aperture.
            assert len(inner) == 4
            if any(max(abs(x), abs(y)) >= 44 for x, y in inner):
                cx, cy = (sum(p[j] for p in inner) / 4 for j in (0, 1))
                outer = [(cx + x * 2, cy + y * 2) for x, y in outer]
                assert all(abs(x-cx) < 88 and abs(y-cy) < 88 for x, y in inner)
            assert all(inner[i][axis] < inner[j][axis] for i,j,axis in [(0,1,0),(3,2,0),(0,3,1),(1,2,1)])
        else:
            x0, y0, x1, y1 = stairwell[:4]
            assert -44 < x0 < x1 < 44 and -44 < y0 < y1 < 44
            inner = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
        strip = [(i, (i + 1) % 4, (i + 1) % 4 + 4, i + 4) for i in range(4)]
        if len(stairwell) == 6:
            # L-shaped return behind the lift. Retain the slab under the lift
            # and join the two extra corners to the front and right strips.
            u, d = stairwell[4:]
            assert x0 < u < x1 and y0 < d < y1
            inner.extend([(u, y0), (u, d), (x1, d)])
            strip[:2] = [(0, 1, 5, 8, 4), (1, 2, 6, 10, 5), (8, 5, 10, 9)]
        floor = bpy.data.meshes.new("Street with stairwell")
        floor.from_pydata([(x, y, ground_z) for x, y in outer + inner], [], strip)
        floor.update()
        o = bpy.data.objects.new("Street", floor)
        scene.collection.objects.link(o)
    o.name = "Ground · studio only"
    stone = bpy.data.materials.new("Studio only")
    stone.diffuse_color = (0.146, 0.139, 0.132, 1)
    stone.roughness = 0.64
    o.data.materials.append(stone)
    for o in scene.objects:
        o.select_set(False)
    cams = {name: camera(name, *info) for name, info in views.items()}
    scene.camera = next(iter(cams.values()))
    scene.cycles.samples = 72
    scene.cycles.sample_clamp_indirect = 2.6
    scene.cycles.adaptive_threshold = 0.026
    scene.cycles.use_denoising = False
    scene.cycles.max_bounces = 5
    scene.cycles.transparent_max_bounces = 9
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 80
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                area.spaces.active.region_3d.view_perspective = "CAMERA"
    scene.render.filepath = "//" + key + "-"
    bpy.ops.wm.save_as_mainfile(filepath=str(output / (key + ".blend")), compress=True)
    render_views(scene, cams, args, output, key)


# The individual shops can use these functions directly in Blender.
if __name__ == "__main__":
    assert key in ("cafe", "drug", "izakaya")
    exec(compile((root / (key + ".py")).read_text(), key + ".py", "exec"))
