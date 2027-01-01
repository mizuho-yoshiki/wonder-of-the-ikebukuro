#!/usr/bin/env bash
# Run from the repository root. See README.md for versions and preparation.
set -euo pipefail
base=workbench/fronts
out=$base/output
mkdir -p src/models/fronts
for shop in "$@"; do
  echo "== $shop =="
  blender -b --factory-startup -t 2 --python-exit-code 1 --python "$base/build.py" -- "$shop" fronts front proof plates ${EXTRA_VIEWS:-}
  # Avoid dozens of tiny draws from trays and fittings. Flatten linked
  # parts before quantizing the 140 m shaft and its small tabletop props.
  # The editable files retain the original links.
  packing=("$out/$shop.glb" "src/models/fronts/f_$shop.glb")
  if [[ "$shop" == family || "$shop" == tower || "$shop" == bank ]]; then packing+=(--merge); fi
  case "$shop" in
    fukushin|yajima|kishino|kaneko|sato|kandaya|rikkyo|koban|ezawa|campus|veloce|superhotel|supper|family|parking|donut|grill|sandwich|stretch|print|passage|media|notoya|bic|goko|katsu|westpark|civic|center|tower|wics|sumitomo|stone|strix|sugiyama|azalea|steps|lanes|quick|phone|noodle|bank|hotel|post|arcade|offices|delivery|lodge|milano|daio|en|natori) packing+=(--ink) ;;
  esac
  python3 workbench/pack.py "${packing[@]}"
  cp "$out/$shop.blend" "$base/"
  # Recreate the uncompressed intermediate with build.py when inspecting.
  python3 -c 'from pathlib import Path; import sys; Path(sys.argv[1]).unlink()' "$out/$shop.glb"
done
