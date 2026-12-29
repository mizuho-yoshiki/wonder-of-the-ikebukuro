"""Verify the two states of each café stop. No live site or customer data.

python3 workbench/atelier/counter_audit.py .dev/cafe-pair --out .dev/cafe-check
Reads only the 16 regular manifests. Extra previews with actors are for visual
review, not a substitute for measurements under reproducible conditions.
"""

import argparse
import itertools
import json
import statistics
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools" / "dev"))
from visual import pair

stops = "serve nuts coffee cash coldcase pass shelves seats books hatch lunch cafe-4 terrace".split()
skies = "day dusk night rain".split()
seasons = "spring summer autumn winter".split()
devices = ["pc", "phone"]
quality = ["normal", "lite"]
modes = ["current", "counter"]


def require(ok, name):
    if not ok:
        raise ValueError(name)


def audit(path, device, grade, season):
    raw = json.loads(path.read_text())["results"]
    entries = {(r["id"], r["sky"], r["mode"]): r for r in raw}
    required = set(itertools.product(stops, skies, modes))
    require(len(raw) == len(entries) and entries.keys() == required, f"Missing or duplicate state in {path}")
    for stop, sky in itertools.product(stops, skies):
        name = f"{path.stem}-{sky}-{stop}"
        rows = [entries[stop, sky, mode] for mode in modes]
        before, after = rows
        for r in rows:
            require(r["phone"] == (device == "phone") and r["lite"] == (grade == "lite"), name)
            require(r["targetDraws"] > 0 and r["model"] and r["clear"] and r["context"], name)
            state = r["conditions"]
            require(state["season"] == season and state["reflected"] == (sky == "rain"), name)
        require(before["pose"] == after["pose"] and before["conditions"] == after["conditions"], name)
        test = pair(*(path.with_name(name + "-" + mode + ".png") for mode in modes))
        require(test["size"] == before["conditions"]["size"], name)
        if not test["changed"]:
            test["issues"].append("no visible change")
        yield {
            "name": name,
            "source": str(path.parent),
            "profile": device + "-" + grade,
            "stop": stop,
            "sky": sky,
            "season": season,
            "image": test,
            "metrics": {
                k: [r[k] for r in rows]
                for k in ("targetDraws", "calls", "triangles", "geometries", "textures", "sessionLoadMs")
            },
        }


def summary(data):
    metrics, warnings, sizes = defaultdict(list), Counter(), set()
    for r in data:
        sizes.add(tuple(r["image"]["size"]))
        warnings.update(r["image"]["issues"])
        for k, (a, b) in r["metrics"].items():
            metrics[k].append((a, b, b - a))
    return {
        "pairs": len(data),
        "sizes": sorted(sizes),
        "warnings": dict(warnings),
        "pct_changed": [op(r["image"]["percent"] for r in data) for op in (min, statistics.median, max)],
        "current_counter_delta": {
            k: [statistics.median(v) for v in zip(*rows)] for k, rows in metrics.items()
        },
        "min_delta": {k: min(v[2] for v in rows) for k, rows in metrics.items()},
        "max_delta": {k: max(v[2] for v in rows) for k, rows in metrics.items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folders", nargs="+", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--partial", action="store_true", help="inspect a subset during development")
    args = parser.parse_args()
    args.out.mkdir(exist_ok=True, parents=True)
    rows = []
    missing = []
    sizes = defaultdict(set)
    for device, grade, season in itertools.product(devices, quality, seasons):
        prefix = "-".join([device, grade, season])
        manifests = [p / (prefix + ".json") for p in args.folders if (p / (prefix + ".json")).is_file()]
        if not manifests:
            missing.append(prefix)
            continue
        require(len(manifests) == 1, f"Ambiguous inputs {prefix}")
        part = list(audit(manifests[0], device, grade, season))
        sizes[device, grade].update(tuple(r["image"]["size"]) for r in part)
        rows.extend(part)
        print(
            prefix,
            len(part),
            "pairs",
            sum(bool(r["image"]["issues"]) for r in part),
            "to inspect",
            flush=True,
        )
    require(rows, "No regular capture manifests found")
    for device in devices:
        for grade in quality:
            require(len(sizes[device, grade]) <= 1, f"Mixed viewport sizes in {device} {grade}")
        normal, lite = (sizes[device, grade] for grade in quality)
        if normal and lite:
            require(
                all(a > b for a, b in zip(next(iter(normal)), next(iter(lite)))), f"Scale mismatch {device}"
            )
    report = {
        "pairs": len(rows),
        "missing": missing,
        "profiles": {
            profile: summary([r for r in rows if r["profile"] == profile])
            for profile in sorted({r["profile"] for r in rows})
        },
        "review": [r["name"] for r in rows if r["image"]["issues"]],
    }
    (args.out / "summary.json").write_text(json.dumps(report, indent=2) + "\n")
    (args.out / "pairs.json").write_text(json.dumps(rows, indent=2) + "\n")
    print(
        len(rows),
        "pairs,",
        len(report["review"]),
        "visual reviews requested,",
        len(missing),
        "missing profiles",
    )
    require(args.partial or not missing, f"Incomplete matrix: {missing}")
    require(
        not any("no visible change" in r["image"]["issues"] for r in rows), "Indistinguishable capture(s)"
    )


if __name__ == "__main__":
    main()
