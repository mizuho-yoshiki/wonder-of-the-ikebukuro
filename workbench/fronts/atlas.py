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

    def paste(face, image, tag):
        w, h = image.size
        if (w, h) != (face["w"], face["h"]):
            raise ValueError(f"Wrong plate size for {tag}")
        x, y = face["u"], face["v"]
        bounds = np.s_[y - margin : y + h + margin, x - margin : x + w + margin]
        if (
            x < margin
            or y < margin
            or x + w + margin > meta["width"]
            or y + h + margin > meta["height"]
            or np.any(used[bounds])
        ):
            raise ValueError(f"Atlas overlap or bounds error for {tag}")
        used[bounds] = True
        sheet[bounds] = np.pad(np.asarray(image), [(margin, margin), (margin, margin), (0, 0)], mode="edge")

    for name, building in data.items():
        for i, face in enumerate(building["faces"]):
            image = Image.open(here / "output" / f"{name}-plane-{i}.png").convert("RGB")
            # Blender clamps resolution_x to four pixels. The 19 cm
            # return at Rikkyo uses only the two centre samples of the
            # vertically fitted orthographic plate. Keep its metre scale.
            if 0 < face["w"] < 4 and image.size == (4, face["h"]):
                left = (4 - face["w"]) / 2
                image = image.resize(
                    (face["w"], face["h"]),
                    Image.Resampling.BILINEAR,
                    box=(left, 0, 4 - left, face["h"]),
                )
            paste(face, image, f"{name} face {i}")

    # The same original typography is used on both sides of the corner.
    # Include the frame in the art so the thin sides never Z-fight the case.
    if meta["lettering"]:
        source = None
        for panel in meta["lettering"]:
            if source != panel["source"]:
                source = panel["source"]
                labels = json.loads((here / "output" / f"{source}.json").read_text())
                page = Image.open(here / "output" / f"{source}.png").convert("RGB")
            label = panel["label"]
            x, y, w, h = labels[label]
            rim = Image.new("RGB", (panel["w"], panel["h"]), (146, 142, 137))
            art = page.crop((x, y, x + w, y + h))
            rim.paste(art.resize((rim.width - 2, rim.height - 2), Image.Resampling.LANCZOS), (1, 1))
            paste(panel, rim, label)
    # Q87 keeps all orthographic faces at the original texel density.
    # Close lettering is lossless and independent of these distant views.
    Image.fromarray(sheet).save(dest, quality=87, method=6)
    print("street metres at 12 px/m", sheet.shape, dest.stat().st_size, "bytes")


if __name__ == "__main__":
    here = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=here.parents[1] / "src/models/frontStreet.webp")
    assemble(here, parser.parse_args().output)
