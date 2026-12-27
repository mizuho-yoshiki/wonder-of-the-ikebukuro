"""Reopen the editable masters without running any embedded code.

blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python workbench/atelier/inspect_masters.py
"""

import math
from pathlib import Path

import bpy

root = Path(__file__).resolve().parent
views = {
    "cafe": ("front", "room", "bar"),
    "drug": ("front", "stock"),
    "izakaya": ("front", "seat"),
}
for key, needed in views.items():
    bpy.ops.wm.open_mainfile(filepath=str(root / (key + ".blend")), load_ui=False, use_scripts=False)
    scene = bpy.context.scene
    meshes = [o for o in scene.objects if o.type == "MESH"]
    images = [i for i in bpy.data.images if i.source == "FILE" and i.users]
    cameras = {o.name for o in scene.objects if o.type == "CAMERA"}
    assert scene.render.engine == "CYCLES" and scene.camera, key
    assert set(needed) <= cameras, (key, cameras)
    assert (key + ".jpg") in {i.name for i in images}, key
    for image in images:
        assert image.packed_file and all(image.size), (key, image.name)
    assert not any(lib.users for lib in bpy.data.libraries), key
    assert meshes, key
    for part in meshes:
        assert part.data and part.data.polygons, (key, part.name)
        assert all(math.isfinite(x) for corner in part.bound_box for x in corner), (key, part.name)
    print(key, len(meshes), "meshes,", len(images), "embedded images,", sorted(cameras))
