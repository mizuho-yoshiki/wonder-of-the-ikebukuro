"""In Blender's bundled Python run this script with -- <name> fronts [front detail proof plates]."""

import sys
from pathlib import Path

sys.dont_write_bytecode = True
folder = Path(__file__).resolve().parent
sys.path[:0] = [str(folder), str(folder.parent / "atelier")]
from architecture import H, frame
from model import args, bpy, camera, key, output, publish, scene, site

if key == "donut":
    from donut import views
elif key == "family":
    from family import views
elif key == "grill" or key == "supper":
    from food import views
elif key in ("print", "post", "bank", "azalea", "stretch"):
    from office import views
elif key == "sandwich":
    from sandwich import views
elif key in ("passage", "parking", "media", "hotel"):
    from street import views
else:
    assert site["distant"]
    from secondary import views

publish(views)

if "plates" in args:
    # Render each return in its own frame, sharing the exact same origin,
    # proportions and ledge heights as the game. Neither skyline nor terrain
    # comes from a photo. The apron is provided by the existing pavement.
    scene.cycles.samples = 64
    scene.cycles.adaptive_threshold = 0.031
    scene.render.resolution_percentage = 100
    for i, fac in enumerate(site["faces"]):
        f, w = frame(i)
        z = (H - 0.20) * 0.5
        cam = camera("Street plane", f(w * 0.5, -56, z), f(w * 0.5, 0, z), 50)
        cam.data.type = "ORTHO"
        cam.data.ortho_scale = H + 0.20
        scene.camera = cam
        scene.render.resolution_x = fac["w"]
        scene.render.resolution_y = fac["h"]
        scene.render.filepath = str(output / (key + "-plane-" + str(i) + ".png"))
        bpy.ops.render.render(write_still=True)
