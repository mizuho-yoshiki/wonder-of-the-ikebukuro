"""Re-open the editable storefronts without running any scripts in a .blend.
Use Blender in background mode. This check never writes to a project file.
"""

import json
from collections import Counter
from math import cos, sin
from pathlib import Path

import bpy


def check_details(scene, key, site):
    """Check the saved, assembled geometry, including studio-only occluders."""
    if key == "superhotel":
        # Check the proof floor on its own. C1b turns behind the lift at
        # d=7.713. A rectangular opening leaves pavement in the line of sight.
        ground = scene.objects["Ground · studio only"]
        for x in (0.18, 1.78, 3.38, 3.425, 4.93, 5.87):
            for d in (2.76, 2.81, 5, 7.63, 7.72, 8.51, 9.49, 9.55):
                opening = 2.78 < d < 9.523 and (x < 3.4 or d > 7.713)
                covered = ground.ray_cast((x, d, 5), (0, 0, -1))[0]
                assert covered != opening, (x, d, covered)
    if key == "bank":
        # Measure the four saved corners in the Equinia street frame.
        # An axis-aligned cut would leave a lip down one side of the stair.
        ground = scene.objects["Ground · studio only"]
        frame = site["faces"][1]
        c, s = cos(frame["angle"]), sin(frame["angle"])
        corners = ground.data.vertices[4:]
        assert len(corners) == 4
        for v, (u, d) in zip(corners, [(-.6025, 5.987), (-.6025, 0), (.6025, 0), (.6025, 5.987)]):
            x, y, _ = ground.matrix_world @ v.co
            x -= frame["at"][0]
            y -= frame["at"][1]
            assert abs(x*c + y*s - 10.67 - u) < .0001, (key, u)
            assert abs(-x*s + y*c - 1.321 - d) < .0001, (key, d)
        return
    if key not in ("wics", "westpark", "tower", "sugiyama"):
        return
    deps = bpy.context.evaluated_depsgraph_get()

    def hit(p, direction=(0, 0, -1), limit=4.0):
        ok, point, _, face, obj, _ = scene.ray_cast(deps, p, direction, distance=limit)
        assert ok, (key, "miss", p, direction)
        material = obj.data.materials[obj.data.polygons[face].material_index]
        return point, material.name

    if key == "sugiyama":
        # Probe the four braces slightly in front of the wall storage,
        # at the same lateral position as the two upright supports.
        f = site["faces"][1]
        c, s = cos(f["angle"]), sin(f["angle"])
        for x in (3.972, 5.666):
            for shelf in (1.409, 1.794):
                for y in (4.046, 4.111):
                    h = shelf - 0.018 - 0.184 * (y - 3.812) / 0.299
                    p = (f["at"][0] + x * c - y * s, f["at"][1] + x * s + y * c, h + 0.041)
                    point, role = hit(p, limit=0.066) if y < 4.1 else hit(
                        (p[0] - 0.04 * c, p[1] - 0.04 * s, h), (c, s, 0), 0.038
                    )
                    assert role == "Iron", (p, point, role)
        return

    if key in ("wics", "westpark"):
        # The real street surface is not exported. In the master, however,
        # Studio Ground must not hide the descending treads in proof views.
        start, fall, count = (0.05, 0.154, 10) if key == "wics" else (0.0425, 0.161, 19)
        for i in range(count):
            for offset in (-0.57, 0, 0.57):
                if key == "wics":
                    p = (3.63 + offset, 1.091 + 0.258 * i, 0.09)
                    height = start - (i + 1) * fall
                else:
                    p = (10.269 + 0.292 * i, 2.55 + offset, 0.09)
                    height = start - i * fall
                point, role = hit(p)
                assert role == "Wall" and abs(point.z - height) < 0.002, (key, i, p, point, role)
                if i < count - 1:
                    lip = (p[0], p[1] + 0.093, p[2]) if key == "wics" else (p[0] + 0.113, p[1], p[2])
                    strip, material = hit(lip)
                    assert material == "Iron" and 0 < strip.z - point.z < 0.015, (key, i, strip)
        if key == "westpark":
            # Probe ahead of the wall lights, then underneath their housings.
            foot, role = hit((15.871, 2.55, 0.09))
            assert role == "Wall" and abs(foot.z - height) < 0.002, (foot, role)
            foot, role = hit((15.991, 2.55, -2.78))
            assert role == "Wall" and abs(foot.z - height) < 0.002, (foot, role)
        return

    # Three B1 runs are below grade. Test from the lid of the street
    # model, including the studio floor, independently of the GLB tests.
    f = site["faces"][4]
    c, s = cos(f["angle"]), sin(f["angle"])
    for x in (4.812, 6.292, 7.772):
        for i in range(27):
            d = 5.23 + i * .3
            p = (f["at"][0] + x*c - d*s, f["at"][1] + x*s + d*c, .052)
            face, role = hit(p, limit=5)
            assert role == "Iron" and abs(face.z - (.033 - (i+1)*.173)) < .002, (key, x, i, face, role)

    # The upper wine deck has to rest on the carcass. Check its rear riser
    # below each end, and the backing of every shelf ticket from the window.
    for centre in (30.315, 31.578):
        for dx in (-0.45, 0.45):
            assert hit((centre + dx, 6.68, 1.241), (0, -1, 0), 0.045)[1] == "Oak"
        for dx in (-0.358, 0, 0.358):
            assert hit((centre + dx, 5.793, 1.036), (0, 1, 0), 0.015)[1] == "Iron"
            assert hit((centre + dx, 5.889, 1.036), (0, -1, 0), 0.055)[1] == "Oak"

    # The printed labels follow each profile. Match the actual instances
    # (including rotated rows), then probe the centre of each paper facet.
    bottles = {}
    for obj in scene.objects:
        if obj.name.startswith("Glass bottles "):
            bottles.setdefault(tuple(obj.location), {})[obj.data.materials[0].name] = obj
    assert len(bottles) == 54, len(bottles)
    for parts in bottles.values():
        glass, label = parts["Lacquer"], parts["Tag"]
        # Compare in bottle space. The small clearance is intentional for
        # the compressed model at long range. A twisted label cuts the glass.
        into_glass = glass.matrix_world.inverted() @ label.matrix_world
        assert len(label.data.polygons) == 4
        for face in label.data.polygons:
            p = into_glass @ face.center
            dr = (-p.x, -p.y, 0)
            ok, q, _, _ = glass.ray_cast(p, dr, distance=0.005)
            assert ok and 0.003 < (p - q).length < 0.0045, (glass.name, p, q)

    # Test the two ends of the light box from the north window. Rods clear
    # of both the sign and its hangers used to show up as bright slivers.
    side = site["faces"][1]
    c, s = cos(side["angle"]), sin(side["angle"])
    mid = ((4.864 - 0.68 * c) / s + 2 * side["width"] / 7 - 0.117) / 2
    for u in (mid - 1.318, mid + 1.318):
        x = side["at"][0] + u * c - 1.361 * s
        y = side["at"][1] + u * s + 1.361 * c
        for z in (3.478, 6.033):
            assert hit((x - 0.05, y, z), (1, 0, 0), 0.06)[1] == "Iron"
        mount, mat = hit((x + 0.025 * c, y + 0.025 * s, 3.50), limit=0.06)
        assert mat == "Iron" and abs(mount.z - 3.4655) < 0.006, (mount, mat)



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
        check_details(scene, key, sites[key])
        print("source", key, dict(counts))
        total.update(counts)
    print("verified", len(sites), "projects", dict(total))


if __name__ == "__main__":
    check()
