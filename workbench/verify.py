"""Rebuild shops in scratch space and compare to delivered GLBs without changing masters."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import shutil
import subprocess
import tempfile

from pack import pack

HERE = Path(__file__).resolve().parent
MODELS = HERE.parent / "src/models"


def shops():
    for group in ("fronts", "atelier"):
        for name in json.loads((HERE / group / "survey.json").read_text()):
            if name != "atlas":
                yield name, group


def check(name, group, args):
    street = group == "fronts"
    source = HERE / group
    expected = args.models / ("fronts/f_" + name + ".glb" if street else name + "Study.glb")
    with tempfile.TemporaryDirectory() as temp:
        base = Path(temp)
        # Copy only the recipe and required print sheets. Do not overwrite an author's output.
        for key in ("atelier", "fronts", "shopkit"):
            (base / key).mkdir()
            for file in (HERE / key).glob("*.py"):
                shutil.copyfile(file, base / key / file.name)
        shutil.copyfile(HERE / "shopkit/shopkit.blend", base / "shopkit/shopkit.blend")
        folder = base / group
        shutil.copyfile(source / "survey.json", folder / "survey.json")
        out = folder / "output"
        out.mkdir()
        for file in (
            "type.json",
            *(("type-tower.json",) if name == "tower" else ()),
            "grain.jpg",
            "twill.jpg",
            name + ".json",
            name + (".png" if street else ".jpg"),
            *(("diffuser.json", "diffuser.png") if name == "cafe" else ()),
        ):
            shutil.copyfile(source / "output" / file, out / file)
        script = folder / ("build.py" if street else "model.py")
        cmd = [
            args.blender,
            "-b",
            "--factory-startup",
            "--disable-autoexec",
            "-t",
            "2",
            "--python-exit-code",
            "1",
            "--python",
            str(script),
            "--",
            name,
        ]
        subprocess.run(cmd + (["fronts"] if street else []), check=True)
        result = base / expected.name
        raw = out / (name + ".glb")
        pack(raw, result, merge=name in ("family", "tower"))
        actual = sha256(result.read_bytes()).hexdigest()
        if actual != sha256(expected.read_bytes()).hexdigest():
            print(f"FAIL {name}: different GLB ({actual})")
            return False
        return True


def main():
    targets = dict(shops())
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("shops", nargs="*")
    p.add_argument("--models", type=Path, default=MODELS)
    p.add_argument("--blender", default="blender")
    args = p.parse_args()
    selected = args.shops or list(targets)
    if len(selected) != len(set(selected)) or set(selected) - targets.keys():
        p.error("Unknown or duplicate shop")
    passed = 0
    for name in selected:
        print("Checking", name, flush=True)
        try:
            if check(name, targets[name], args):
                passed += 1
                print("PASS", name, flush=True)
        except (ValueError, OSError, subprocess.CalledProcessError) as err:
            print(f"FAIL {name}: {err}", flush=True)
    print(f"Identical GLBs: {passed}/{len(selected)}")
    return int(passed != len(selected))


if __name__ == "__main__":
    raise SystemExit(main())
