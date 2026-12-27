"""In Blender's bundled Python run this script with -- <name> fronts [front detail proof plates]."""

import sys
from pathlib import Path

sys.dont_write_bytecode = True
folder = Path(__file__).resolve().parent
sys.path[:0] = [str(folder), str(folder.parent / "atelier")]
from architecture import H, frame
from model import args, camera, key, output, publish, scene, site
from studio import render_lod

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
    render_lod(scene, camera, frame, site["faces"], H, output, key)
