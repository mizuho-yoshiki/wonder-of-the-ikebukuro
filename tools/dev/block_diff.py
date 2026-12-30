"""Pair unmodified block-pass captures, keep the full survey off Git."""
import argparse
import json
from itertools import product
from pathlib import Path
from statistics import median

from visual import pair

PROFILES = ("pc-normal", "pc-lite", "phone-normal", "phone-lite")
SKIES = ("day", "dusk", "night", "rain")
SEASONS = ("spring", "summer", "autumn", "winter")
METRICS = ("calls", "triangles", "geometries", "textures")


def load(folder):
    rows = {}
    for profile, season in product(PROFILES, SEASONS):
        path = folder / f"{profile}-{season}.json"
        if not path.is_file():
            continue
        manifest = json.loads(path.read_text())
        for row in manifest["rows"]:
            name = row["name"]
            if (row["profile"], row["season"]) != (profile, season) or row["version"] != manifest["version"]:
                raise ValueError(f"プロファイル・季節・版の不一致 {path} {name}")
            if name != f'{profile}-{season}-{row["sky"]}-{row["id"]}' or name in rows:
                raise ValueError(f"視点名の不一致・重複 {name}")
            rows[name] = row
    if not rows or len({r["version"] for r in rows.values()}) != 1:
        raise ValueError(f"入力なし・異なるビルドの混在 {folder}")
    return rows


def verify(before, after, ids, partial):
    if before.keys() != after.keys():
        raise ValueError(f"比較対象が不一致 {sorted(before.keys() ^ after.keys())[:4]}")
    if not partial:
        expected = {"-".join(k) for k in product(PROFILES, SEASONS, SKIES, ids)}
        if before.keys() != expected:
            raise ValueError(f"視点・条件が不足または余分 {sorted(before.keys() ^ expected)[:4]}")
    elif {r["id"] for r in before.values()} != set(ids):
        raise ValueError("指定と異なる視点")
    for key, a in before.items():
        b = after[key]
        for field in ("pose", "eye", "minute", "size", "mobile", "reflection", "wet"):
            if a[field] != b[field]:
                raise ValueError(f"条件不一致 {key} {field}")


def totals(rows, profile):
    def stats(key):
        seq = sorted(row[key] for row in rows.values() if profile == row["profile"])
        return [median(seq), seq[(len(seq) * 95 - 1) // 100], max(seq)] if seq else []
    return {key: stats(key) for key in METRICS}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("before", "after", "output"):
        parser.add_argument(key, type=Path)
    parser.add_argument("--partial", action="store_true", help="個別再検査のみ")
    parser.add_argument("ids", nargs="+")
    args = parser.parse_args()
    a, b = load(args.before), load(args.after)
    verify(a, b, args.ids, args.partial)
    perf = {}
    for p in PROFILES:
        old, new = totals(a, p), totals(b, p)
        if old["calls"]:
            perf[p] = {key: [x, new[key], [j - i for i, j in zip(x, new[key])]] for key, x in old.items()}
    checks = []
    warnings = {}
    for key, row in a.items():
        record = pair(args.before / (key + ".png"), args.after / (key + ".png"))
        if record["size"] != row["size"]:
            raise ValueError("画像サイズ不一致 " + key)
        if row["warn"] or b[key]["warn"]:
            warnings[key] = [row["warn"], b[key]["warn"]]
        checks.append({"name": key, "id": row["id"], **record})
    issues = [r["name"] for r in checks if r["issues"]]
    views = {}
    for view in args.ids:
        group = [r for r in checks if r["id"] == view]
        peak = max(group, key=lambda r: r["mean"])
        views[view] = [peak["name"], peak["mean"], median(r["percent"] for r in group)]
    versions = [next(iter(x.values()))["version"] for x in (a, b)]
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(dict(versions=versions, perf=perf, views=views, warnings=warnings,
                                           issues=issues, checks=checks), ensure_ascii=False))
    print(versions, len(a), "pairs", len(warnings), "warnings", len(issues), "inspect", issues[:3])
    for p, result in perf.items():
        print(p, *[f"{k} {result[k][0][0]}→{result[k][1][0]}" for k in METRICS])
    return int(bool(warnings or any(s.startswith(("before:", "after:"))
                                    for r in checks for s in r["issues"])))


if __name__ == "__main__":
    raise SystemExit(main())
