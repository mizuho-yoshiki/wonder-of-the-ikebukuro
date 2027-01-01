"""In Blender's bundled Python run this script with -- <name> fronts [front detail proof plates]."""

import sys
from pathlib import Path

sys.dont_write_bytecode = True
folder = Path(__file__).resolve().parent
sys.path[:0] = [str(folder), str(folder.parent / "atelier")]
from architecture import H, frame
from model import args, camera, key, output, publish, scene, site
from studio import render_lod

stairwell = None
if key in ("kishino", "kaneko", "sato", "kandaya", "rikkyo", "koban", "ezawa", "campus", "superhotel", "veloce", "fukushin", "yajima"):
    from importlib import import_module

    shop = import_module("kaname_" + key)
    views = shop.views
    stairwell = getattr(shop, "stairwell", None)
elif key == "katsu":
    from katsu import views, stairwell
elif key == "goko":
    from goko import views
elif key == "bic":
    from bic import views
elif key == "notoya":
    from notoya import views
elif key == "donut":
    from donut import views
elif key in ("westpark", "civic", "sumitomo", "wics", "stone", "strix", "sugiyama", "center", "tower"):
    from importlib import import_module

    shop = import_module("gosaro_" + key)
    views = shop.views
    stairwell = getattr(shop, "stairwell", None)
elif key == "family":
    from family import views
elif key == "supper":
    from oura import views
elif key == "grill":
    from food import views
elif key == "bank":
    from equinia import views, stairwell
elif key in ("milano", "daio", "en", "natori"):
    from importlib import import_module

    views = import_module("alley_" + key).views
elif key == "phone":
    from cotti import views
elif key == "steps":
    from shinanoya import views
elif key == "post":
    from shinko import views
elif key in ("print", "azalea", "stretch"):
    from office import views

    if key == "print":
        stairwell = (12.429, 2.384, 13.741, 7.124)
elif key == "sandwich":
    from sandwich import views
elif key in ("lanes", "quick", "noodle"):
    from mizuki import views

    if key == "lanes":
        stairwell = (8.015, 1.094, 9.197, 5.481)
elif key == "hotel":
    from theatre_lane import views
elif key in ("passage", "parking", "media"):
    from street import views
else:
    assert site["distant"]
    from secondary import views

publish(views, stairwell=stairwell)

if "plates" in args:
    render_lod(scene, camera, frame, site["faces"], H, output, key)
