"""Re-open the editable storefronts without running any scripts in a .blend.
Use Blender in background mode. This check never writes to a project file.
"""

import json
from collections import Counter
from pathlib import Path

import bpy


def check():
    folder = Path(__file__).resolve().parent
    sites = json.loads((folder / "survey.json").read_text(encoding="utf-8"))
    del sites["atlas"]
    assert set(sites) == {p.stem for p in folder.glob("*.blend")}
    total = Counter()
    for key in sites:
        project = folder / (key + ".blend")
        bpy.ops.wm.open_mainfile(filepath=str(project), load_ui=False, use_scripts=False)
        scene = bpy.context.scene
        counts = Counter(o.type for o in scene.objects)
        assert scene.camera and counts["CAMERA"], (key, "missing proof camera")
        assert counts["LIGHT"] >= 2, (key, "missing studio lights")
        assert counts["MESH"] > 1 and scene.render.engine == "CYCLES", key
        assert not bpy.data.libraries, (key, "linked libraries")
        for image in bpy.data.images:
            if image.source in {"VIEWER", "GENERATED"}:
                continue
            assert image.packed_file and image.packed_file.size, (key, image.name)
            counts["packed"] += 1
        # Force Blender to load the pixel data instead of trusting the filename.
        for image in bpy.data.images:
            if image.packed_file:
                assert min(image.size) > 0 and image.has_data, (key, image.name)
        print("source", key, dict(counts))
        total.update(counts)
    print("verified", len(sites), "projects", dict(total))


if __name__ == "__main__":
    check()
