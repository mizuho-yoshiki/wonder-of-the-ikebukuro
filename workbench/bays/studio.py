"""Rebuild or re-export a street shop. One shared set of exact ground control points."""

import bpy
import importlib
import json
import os
from pathlib import Path
import sys
from mathutils import Vector

work = Path(__file__).resolve().parent
sys.path.insert(0, str(work))
from shell import reference
from bench import Bench, pivot

output = Path(os.environ.get("BAYS", work / "output")).resolve()
output.mkdir(parents=True, exist_ok=True)
args = sys.argv[sys.argv.index("--") + 1 :]
plan = importlib.import_module(args[0])
editing = "--edited" in args
dest = output / (args[0] + ".blend")
if editing:
    bpy.ops.wm.open_mainfile(filepath=str(dest))
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
if not editing:
    scene.unit_settings.system = "METRIC"
    scene.world = bpy.data.worlds.new("Overcast")
    scene.world.color = (0.43, 0.49, 0.61)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 3
    scene.cycles.max_bounces = 3
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 864
    scene.render.resolution_y = 558
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    for key, sheet, dx in plan.bays:
        meta = reference(output, key, sheet, dx)
        group = bpy.data.collections.new(key + " • made to measure")
        scene.collection.children.link(group)
        scene["offset_" + key] = dx
        plan.furnish(Bench(group, key, pivot(dx, 0, 0), output, sheet), meta)
    for i, (at, power, size) in enumerate(plan.lamps):
        data = bpy.data.lights.new("Bounce", "AREA")
        data.energy = power
        data.size = size
        light = bpy.data.objects.new("Preview light " + str(i), data)
        scene.collection.objects.link(light)
        light.location = at
    for name, (at, target, mm) in plan.views.items():
        cam = bpy.data.objects.new("Eye " + name, bpy.data.cameras.new("Street"))
        scene.collection.objects.link(cam)
        cam.data.lens = mm
        cam.location = at
        cam.rotation_euler = (Vector(target) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        cam.data.clip_start = 0.025
        if not scene.camera:
            scene.camera = cam
    bpy.context.view_layer.update()
    bpy.context.preferences.filepaths.save_version = 0
    # Relative artwork links, one copy per stock sheet for all locations.
    bpy.ops.wm.save_as_mainfile(filepath=str(dest), compress=True, relative_remap=True)
    bpy.ops.file.make_paths_relative()
    bpy.ops.wm.save_as_mainfile(filepath=str(dest), compress=True)
for name in plan.views:
    if name not in args:
        continue
    scene.camera = scene.objects["Eye " + name]
    scene.render.filepath = str(output / (args[0] + "-" + name + ".png"))
    bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action="DESELECT")
counts = {}
for ob in scene.objects:
    if ob.get("key"):
        ob.select_set(True)
        counts[ob["key"]] = counts.get(ob["key"], 0) + 1
if counts:
    # Export only new cutwork. Shell batches already exist byte for byte in
    # the streamed game. Exporting those a second time would double their draw.
    bpy.ops.export_scene.gltf(
        filepath=str(output / (args[0] + ".glb")),
        export_format="GLB",
        use_selection=True,
        export_materials="NONE",
        export_extras=True,
        export_apply=True,
        export_normals=True,
        export_yup=True,
        export_texcoords=True,
    )
    print("PLACEMENTS", counts)
if "--whole" in args:
    bpy.ops.export_scene.gltf(
        filepath=str(output / (args[0] + "-whole.glb")),
        export_format="GLB",
        export_extras=True,
        export_apply=True,
        export_yup=True,
    )
