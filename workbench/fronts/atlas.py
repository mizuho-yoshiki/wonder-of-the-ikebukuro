"""Assemble the Cycles orthographic views. Hard padding protects every panel
through the first mip levels. No photographic source images are needed.
"""

import json
from pathlib import Path
from PIL import Image
import numpy as np

here = Path(__file__).resolve().parent
data = json.loads((here / "survey.json").read_text())
meta = data.pop("atlas")
margin = meta["gap"]
sheet = np.full((meta["height"], meta["width"], 3), 117, dtype=np.uint8)
used = np.zeros(sheet.shape[:2], dtype=bool)
for name, building in data.items():
    for i, face in enumerate(building["faces"]):
        image = Image.open(here / "output" / f"{name}-plane-{i}.png").convert("RGB")
        w, h = image.size
        assert (w, h) == (face["w"], face["h"])
        x, y = face["u"], face["v"]
        bounds = np.s_[y - margin : y + h + margin, x - margin : x + w + margin]
        assert not np.any(used[bounds])
        used[bounds] = True
        sheet[bounds] = np.pad(np.asarray(image), [(margin, margin), (margin, margin), (0, 0)], mode="edge")
dest = here.parents[1] / "src/models/frontStreet.webp"
Image.fromarray(sheet).save(dest, quality=90, method=6)
print("street metres at 12 px/m", sheet.shape, dest.stat().st_size, "bytes")
