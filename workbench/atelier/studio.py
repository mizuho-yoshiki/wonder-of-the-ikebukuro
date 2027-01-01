"""Shared Blender export, render passes and distant façades for the street atlas."""

from pathlib import Path
from tempfile import TemporaryDirectory

import bpy


def export_glb(scene, path):
    """Export geometry before adding studio-only ground, proof lights and cameras."""
    for o in scene.objects:
        o.select_set(o.type == "MESH")
    status = bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        export_yup=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
        export_vertex_color="ACTIVE",
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_apply=False,
        export_keep_originals=False,
        use_selection=True,
        export_image_format="AUTO",
    )
    if "FINISHED" not in status:
        raise RuntimeError(f"GLB export failed for {path}")


def render_still(scene):
    # Older builds can share a cached PNG via hard links. Always write
    # a fresh inode before replacing this build's path.
    dest = Path(scene.render.filepath)
    with TemporaryDirectory(dir=dest.parent) as folder:
        path = Path(folder) / dest.name
        scene.render.filepath = str(path)
        try:
            bpy.ops.render.render(write_still=True)
            path.replace(dest)
        finally:
            scene.render.filepath = str(dest)


def render_views(scene, cams, args, output, key):
    for name in args[1:]:
        if name not in cams:
            continue
        scene.camera = cams[name]
        scene.render.filepath = str(output / (key + "-" + name + ".png"))
        if "proof" in args:
            scene.render.resolution_percentage = 63
            scene.cycles.samples = 16
        if "quick" in args[1:]:
            scene.render.resolution_percentage = 50
            scene.cycles.samples = 5
        render_still(scene)


def render_lod(scene, camera, frame, faces, height, output, key, samples=64):
    # Render each return in its own frame, sharing the exact same origin,
    # proportions and ledge heights as the game. Neither skyline nor terrain
    # comes from a photo. The apron is provided by the existing pavement.
    scene.cycles.samples = samples
    scene.cycles.adaptive_threshold = 0.031
    scene.render.resolution_percentage = 100
    for i, fac in enumerate(faces):
        f, w = frame(i)
        tier = fac.get("tier", {})
        base, top = tier.get("sill", -0.20), tier.get("top", height)
        z = (base + top) * 0.5
        crop = fac.get("plate", {"start": 0, "span": w})
        mid = crop["start"] + crop["span"] * 0.5
        cam = camera("Street plane", f(mid, -56, z), f(mid, 0, z), 50)
        cam.data.type = "ORTHO"
        # The comparison camera uses vertical sensor fit.
        cam.data.ortho_scale = top - base
        scene.camera = cam
        scene.render.resolution_x = fac["w"]
        scene.render.resolution_y = fac["h"]
        scene.render.filepath = str(output / (key + "-plane-" + str(i) + ".png"))
        render_still(scene)
