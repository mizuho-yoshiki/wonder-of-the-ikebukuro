"""Blender regression check. Supply -- family fronts after generating its artwork.
A quick build would skip contact occlusion. Exercise the full path on a small fixture.
"""

import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import model

# Validate the optional fittings against the real street coordinate frame.
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "fronts"))
from fittings import chilled, gondola, snack_case

try:
    snack_case(model.O, 0, 0, (1.1, 1.35), (0xC87648,), depth=0.3)
except ValueError:
    pass
else:
    raise AssertionError("A shallow tray would clip through the front glass")

assert "quick" not in model.args
model.set_finish("Oak", roughness=0.49)
model.box(
    model.O,
    "Oak",
    0xBB8855,
    0,
    0,
    0.15,
    2.5,
    0.085,
    0.26,
    b=0.004,
    grain={"along": "x"},
    wear={"floor": 0.02, "fade": 0.18, "strength": 0.4, "tint": "#24180f"},
)
model.box(model.O, "Wall", 0xEEEEEE, 0, 0, -0.03, 3, 1, 0.06)
model.set_finish("Glass", metallic=0.18)
model.pane(model.O, "Glass", 0xBFD1CB, 0, -0.1, 0.7, 2.5, 0.75)
model.contact()
for key, blocks in model.items.items():
    if key[2] == "Oak":
        colours = blocks[0][2]
        assert len(colours) == 8 and max(colours[:4]) < min(colours[4:]), colours
    mesh = model.make_mesh(*key, blocks)
    if key[2] == "Oak":
        assert len(mesh.vertices) > 8 and mesh.uv_layers["Surface"]
        colors = mesh.color_attributes["Colour"].data
        assert len(colors) == len(mesh.vertices)
        lower = [colors[v.index].color[0] for v in mesh.vertices if v.co.z < 0.03]
        upper = [colors[v.index].color[0] for v in mesh.vertices if v.co.z > 0.27]
        assert max(lower) < min(upper), (lower, upper)
        bsdf = mesh.materials[0].node_tree.nodes["Principled BSDF"]
        assert abs(bsdf.inputs["Roughness"].default_value - 0.49) < 1e-5

with TemporaryDirectory(dir=model.output) as directory:
    out = Path(directory) / "finish.glb"
    model.export_glb(model.scene, out)
    assert out.read_bytes()[:4] == b"glTF"
    if "packed" in model.args:
        sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
        import pack

        dest = Path(directory) / "packed.glb"
        pack.pack(out, dest)
        packed = pack.model(dest, packed=True)
        pbr = pack.materials(packed)
        assert abs(pbr["Oak"]["roughnessFactor"] - 0.49) < 1e-5
        assert abs(pbr["Glass"]["metallicFactor"] - 0.18) < 1e-5
        assert any(
            role == "Oak" and {"COLOR_0", "TEXCOORD_0"} <= attrs.keys()
            for role, attrs in pack.attributes(packed)
        )
        subprocess.run(
            ["node", Path(__file__).with_name("verify-finish.mjs"), out, dest], check=True
        )
        print("PASS compressed wood, texture coordinates and glass")
model.preview_materials()
bsdf = model.material("Glass").node_tree.nodes["Principled BSDF"]
assert abs(bsdf.inputs["Metallic"].default_value - 0.18) < 1e-5
# Exercise both exact minima even when decimal subtraction rounds down.
snack_case(model.O, 3, 0, (1.1, 1.25), (0xC87648,), depth=0.5)
levels = []
cases = model.counts["Case"]
chilled(model.O, ["aisle0"], 0xC87648, lambda i, j, z, p: levels.append(z), heights=(0.4, 0.51))
assert levels == [0.4, 0.51] and model.counts["Case"] == cases + 1
slots = []
gondola(model.O, "sweets", lambda i, j, p: slots.append((i, j)))
assert len(slots) == 20
# Empty cabinets need end panels, doors and glass even with no stocking callback.
cases = model.counts["Case"]
metal = model.counts["Iron"]
chilled(model.O, ["aisle0"], 0xC87648, None, heights=(0.4, 0.51))
assert model.counts["Case"] == cases + 1
assert model.counts["Iron"] - metal == 7  # two trims, two shelves, two posts and a handle
walls = model.counts["Wall"]
gondola(model.O, "sweets")
assert model.counts["Wall"] - walls == 13  # plinth, ten trays, two ends
for build in (
    lambda: snack_case(model.O, 3, 0, (1.1, 1.249), (0xC87648,)),
    lambda: chilled(model.O, ["aisle0"], 0xC87648, None, heights=(0.4, 0.509)),
    lambda: model.set_finish("Oak", roughness=0.8),
):
    try:
        build()
    except ValueError:
        pass
    else:
        raise AssertionError("An invalid shelf or a late PBR override was accepted")
print("PASS finish + contact + UV + bevel + GLB + glass + tray clearance")
