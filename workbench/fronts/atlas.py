"""Assemble the Cycles orthographic views. Hard padding protects every panel
through the first mip levels. No photographic source images are needed.
"""

import argparse
import json
from pathlib import Path
from PIL import Image
import numpy as np


def assemble(here, dest):
    data = json.loads((here / "survey.json").read_text())
    meta = data.pop("atlas")
    margin = meta["gap"]
    sheet = np.full((meta["height"], meta["width"], 3), 117, dtype=np.uint8)
    used = np.zeros(sheet.shape[:2], dtype=bool)
    for name, building in data.items():
        for i, face in enumerate(building["faces"]):
            image = Image.open(here / "output" / f"{name}-plane-{i}.png").convert("RGB")
            w, h = image.size
            if (w, h) != (face["w"], face["h"]):
                raise ValueError(f"Wrong plate size for {name} face {i}")
            x, y = face["u"], face["v"]
            bounds = np.s_[y - margin : y + h + margin, x - margin : x + w + margin]
            if (
                x < margin
                or y < margin
                or x + w + margin > meta["width"]
                or y + h + margin > meta["height"]
                or np.any(used[bounds])
            ):
                raise ValueError(f"Atlas overlap or bounds error for {name} face {i}")
            used[bounds] = True
            sheet[bounds] = np.pad(
                np.asarray(image), [(margin, margin), (margin, margin), (0, 0)], mode="edge"
            )
    # With the Azalea frontage the 3291-line WebP is 679 kB at Q89,
    # vs 750 kB at Q90. Extra mean absolute error < 0.06 per 8-bit
    # channel. This is the distant sheet; close-up type stays lossless.
    Image.fromarray(sheet).save(dest, quality=89, method=6)
    print("street metres at 12 px/m", sheet.shape, dest.stat().st_size, "bytes")


if __name__ == "__main__":
    here = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=here.parents[1] / "src/models/frontStreet.webp")
    assemble(here, parser.parse_args().output)
