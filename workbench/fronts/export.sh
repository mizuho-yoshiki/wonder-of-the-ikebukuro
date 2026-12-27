#!/usr/bin/env bash
# Run from the repository root. See README.md for versions and preparation.
set -euo pipefail
base=workbench/fronts
out=$base/output
mkdir -p src/models/fronts
for shop in "$@"; do
  echo "== $shop =="
  blender -b --factory-startup -t 2 --python-exit-code 1 --python "$base/build.py" -- "$shop" fronts front proof plates ${EXTRA_VIEWS:-}
  # The convenience store has many groups of two or three trays.
  # Flatten these small repeats for delivery, retaining the Blender links.
  packing=-mi
  if [[ "$shop" == family ]]; then packing=-mm; fi
  "${GLTFPACK:-gltfpack}" -i "$out/$shop.glb" -o "src/models/fronts/f_$shop.glb" \
    -cc -vp 16 -vt 16 -vn 10 -at 20 -ar 16 -as 20 -km "$packing" -v
  cp "$out/$shop.blend" "$base/"
  # Recreate the uncompressed intermediate with build.py when inspecting.
  python3 -c 'from pathlib import Path; import sys; Path(sys.argv[1]).unlink()' "$out/$shop.glb"
done
