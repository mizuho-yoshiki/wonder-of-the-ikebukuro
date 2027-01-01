"""Check lossless atlas crops, mip borders and area without touching the originals.

Run with system Python, e.g. python3 workbench/fronts/check_prints.py superhotel.
"""

import argparse
from io import BytesIO
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from PIL import Image

from printwork import art, signage


def read_sheet(key):
    with Image.open(art.out / (key + ".png")) as image:
        image.load()
        return image.copy(), json.loads((art.out / (key + ".json")).read_text())


def check_webp(name, atlas):
    """Check the image actually embedded in the compressed model."""
    path = Path(__file__).resolve().parents[2] / "src" / "models" / "fronts" / f"f_{name}.glb"
    data = path.read_bytes()
    end = 20 + int.from_bytes(data[12:16], "little")
    doc = json.loads(data[20:end])
    ink, = [img for img in doc["images"] if img["mimeType"] == "image/webp"]
    view = doc["bufferViews"][ink["bufferView"]]
    start = end + 8 + view.get("byteOffset", 0)
    payload = data[start:start + view["byteLength"]]
    assert payload[12:16] == b"VP8L", name
    with Image.open(BytesIO(payload)) as stored:
        assert atlas.size == stored.size, name
        assert atlas.convert("RGBA").tobytes() == stored.convert("RGBA").tobytes(), name


def check(keys, require_savings=False, glb=False):
    tables = {}
    sheet = art.sheet
    total = count = 0

    def compare(name, width, **kwargs):
        nonlocal total, count
        if not kwargs.get("lossless"):
            raise ValueError("Expected a lossless master: " + name)
        # The tile patch in the police box occupies a fixed square.
        # The remaining sheets opt in even when there is no gain, e.g. Veloce.
        if name != "koban":
            assert kwargs.get("compact"), f"Packing disabled for {name}"
        originals = art.images.copy()
        sheet(name, width, **dict(kwargs, compact=False))
        old, before = read_sheet(name)
        art.images.update(originals)
        sheet(name, width, **kwargs)
        atlas, after = read_sheet(name)
        assert atlas.width == old.width and atlas.height <= old.height
        assert after.keys() == before.keys() == originals.keys()
        occupied = []
        for key, (x, y, w, h) in after.items():
            u, v, w0, h0 = before[key]
            assert (w, h) == (w0, h0) == originals[key].size
            l, t, r, b = x - 6, y - 6, x + w + 6, y + h + 6
            assert 0 <= l < r <= atlas.width and 0 <= t < b <= atlas.height
            for a, c, d, e in occupied:
                assert r <= a or d <= l or b <= c or e <= t, (name, key)
            occupied.append((l, t, r, b))
            crop = atlas.crop((l, t, r, b))
            reference = old.crop((u - 6, v - 6, u + w + 6, v + h + 6))
            assert crop.tobytes() == reference.tobytes(), (name, key)
        if glb:
            check_webp(name, atlas)
            tables[name] = dict(width=width, height=atlas.height, labels=after)
        total += (old.height - atlas.height) * width
        count += len(after)

    with TemporaryDirectory() as target, patch.object(art, "out", Path(target)), patch.object(
        art, "sheet", compare
    ):
        for key in keys:
            signage(key)
    assert count
    if glb:
        assert len(tables) == len(set(keys))
        subprocess.run(["node", str(Path(__file__).with_name("check-uv.mjs"))],
                       input=json.dumps(tables), text=True, check=True)
    if require_savings:
        assert total > 0, "No savings for the production set"
    print(f"Verified {count} padded crops. Saved {total} base pixels across {len(keys)} sheets.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--glb", action="store_true", help="Also check exported WebP images and UVs")
    parser.add_argument("keys", nargs="*")
    args = parser.parse_args()
    check(
        args.keys
        or "tower strix kishino kaneko sato superhotel veloce kandaya koban rikkyo ezawa campus fukushin yajima".split(),
        require_savings=not args.keys,
        glb=args.glb,
    )
