"""Bring the entire shop and its actual surface/print groups into Blender."""

import json
from pathlib import Path
import bpy
import numpy as np

NAMES = {
    0: "Ivory",
    1: "Wood",
    2: "Iron",
    3: "LED",
    4: "Tile",
    5: "Print",
    7: "Tile edge",
    8: "Enamel",
    9: "Satin",
    10: "Lightbox",
    11: "Canvas",
    12: "Brick",
    13: "Paper",
    14: "Vinyl",
    17: "Menu",
    18: "Cloth",
    19: "Lantern",
    20: "Steel",
    21: "Porcelain",
    22: "Reeded",
    23: "Bamboo",
    32: "Wrapper",
    33: "Film",
    64: "Contact",
    96: "Label",
}
SWATCH = {
    1: (0.49, 0),
    2: (0.28, 0.61),
    4: (0.38, 0),
    8: (0.21, 0.18),
    9: (0.42, 0.21),
    11: (0.86, 0),
    12: (0.8, 0),
    14: (0.24, 0),
    20: (0.29, 0.72),
    21: (0.17, 0.02),
    23: (0.52, 0),
    33: (0.15, 0.12),
    64: (0.9, 0),
}


def material(output, kind, paper=None, color=None, glass=False):
    if glass:
        name = "Window"
    elif color is not None:
        name = f"{NAMES.get(kind, 'Paint')} • {color:06x} {kind}"
    else:
        name = f'{NAMES.get(kind, "Paint")} / {paper or "tinted"} {kind}'
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes.get("Principled BSDF")
    rough, metal = SWATCH.get(kind, (0.58, 0))
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if glass:
        m.diffuse_color = (0.57, 0.79, 0.92, 0.1)
        p.inputs["Base Color"].default_value = m.diffuse_color
        p.inputs["Alpha"].default_value = 0.12
        p.inputs["Roughness"].default_value = 0.11
        return m
    tex = None
    if paper:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(str(output / (paper + ".png")), check_existing=True)
        tex.location = (-460, 240)
    elif color is None:
        tex = nt.nodes.new("ShaderNodeVertexColor")
        tex.layer_name = "Ink"
        tex.location = (-460, 60)
    if tex:
        nt.links.new(tex.outputs["Color"], p.inputs["Base Color"])
    else:
        m.diffuse_color = tuple(((color >> i & 255) / 255.0) ** 2.2 for i in (16, 8, 0)) + (1.0,)
        p.inputs["Base Color"].default_value = m.diffuse_color
    if kind in (3, 10, 19):
        if tex:
            nt.links.new(tex.outputs["Color"], p.inputs["Emission Color"])
        else:
            p.inputs["Emission Color"].default_value = m.diffuse_color
        p.inputs["Emission Strength"].default_value = 4.0 if kind == 3 else 0.83
    return m


def reference(output, key, sheet, dx=0):
    meta = json.loads((output / (key + ".json")).read_text())
    layer = bpy.data.collections.new(key + " • original fixtures")
    bpy.context.scene.collection.children.link(layer)
    with (output / (key + ".bin")).open("rb") as fh:

        def read(dtype, n, columns):
            return np.fromfile(fh, dtype=dtype, count=n * columns).reshape(-1, columns)

        for data in meta["parts"]:
            n = data["n"]
            glass = data["name"] == "panes"
            p = read("<f4", n, 3)[:, [0, 2, 1]]
            p[:, 0] += dx
            p[:, 1] *= -1
            uv = read("<f4", n, 2)
            c = read("u1", n, 4)
            normal = read("i1", n, 3)[:, [0, 2, 1]].astype("f4") / 127.0
            normal[:, 1] *= -1
            tri = read("<i4", data["indices"] // 3, 3)
            kinds = c[tri[:, 0], 3]
            m = bpy.data.meshes.new(key + "/" + data["name"])
            m.vertices.add(n)
            m.vertices.foreach_set("co", p.ravel())
            m.loops.add(tri.size)
            m.loops.foreach_set("vertex_index", tri.ravel())
            m.polygons.add(len(tri))
            m.polygons.foreach_set("loop_start", np.arange(0, tri.size, 3, dtype="i4"))
            ink = m.color_attributes.new(name="Ink", type="BYTE_COLOR", domain="POINT")
            c[:, 3] = 255
            ink.data.foreach_set("color_srgb", (c.astype("f4") / 255.0).ravel())
            layer_uv = m.uv_layers.new(name="Print")
            layer_uv.data.foreach_set("uv", uv[tri].ravel())
            values, ids = np.unique(kinds, return_inverse=True)
            for i in values:
                paper = (
                    "prices"
                    if i in (32, 33, 96)
                    else "eats" if i in (17, 18, 19) else sheet if i in (5, 10, 11, 13, 14) else None
                )
                m.materials.append(material(output, int(i), paper if not glass else None, glass=glass))
            m.polygons.foreach_set("material_index", ids.astype("i4").ravel())
            m.update(calc_edges=True)
            if not glass:
                m.polygons.foreach_set("use_smooth", np.ones(len(tri), dtype=bool))
                m.normals_split_custom_set_from_vertices(normal.tolist())
            ob = bpy.data.objects.new(m.name, m)
            layer.objects.link(ob)
            ob["shop"] = key
            ob["origin"] = meta["origin"]
            ob["yaw"] = meta["yaw"]
            ob["width"] = meta["width"]
        assert not fh.read()
    return meta
