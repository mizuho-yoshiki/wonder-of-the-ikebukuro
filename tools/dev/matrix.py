"""Paired, resumable visual QA for actual offline game builds. No server or upload."""

import hashlib
import itertools
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

from common import ROOT, display_rgb, load, local, save

HERE = Path(__file__).resolve().parent
PROFILES = ("pc-normal", "pc-lite", "phone-normal", "phone-lite")
SKIES = ("day", "dusk", "night", "rain")
SEASONS = ("spring", "summer", "autumn", "winter")
ANGLES = ("front", "oblique", "near", "far")
ZONES = ("outside", "inside")
MODES = ("old", "form", "finish", "eyewear-old", "trial-A", "trial-B", "trial-C", "trial-D")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def describe(root, mode, target):
    folder = Path(root).resolve()
    if not (folder / "index.html").is_file():
        raise ValueError(f"ビルドが見つかりません {root}")
    version = load(folder / "version.json")["version"]
    tree = hashlib.sha256()
    for path in sorted(folder.rglob("*")):
        if path.is_file():
            tree.update(str(path.relative_to(folder)).encode())
            tree.update(digest(path).encode())
    return dict(root=str(folder), version=version, sha256=tree.hexdigest(), mode=mode, target=target)


def check_plan(plan):
    for sky, value in plan.get("clock", {}).items():
        if sky not in SKIES or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value):
            raise ValueError(f"時刻の指定を確認してください {sky}")
    found, ids = set(), set()
    for view in plan["views"]:
        name, axis = view["id"], (view["zone"], view["angle"])
        if (
            not re.fullmatch(r"[a-z0-9-]{1,48}", name)
            or name in ids
            or axis[0] not in ZONES
            or axis[1] not in ANGLES
        ):
            raise ValueError(f"視点の重複・区分エラー {name}")
        if bool(view.get("stop")) == ("pose" in view) or ("portrait" in view and "pose" not in view):
            raise ValueError(f"{name} に stop または pose の一方が必要です")
        if "beforeTarget" in view and (
            not isinstance(view["beforeTarget"], str) or not view["beforeTarget"].strip()
        ):
            raise ValueError(f"旧版の描画対象を確認してください {name}")
        if "beforeAccess" in view and view["beforeAccess"] not in ("outside", "lot"):
            raise ValueError(f"旧版の通行条件を確認してください {name}")
        for k in ("pose", "portrait"):
            if k not in view:
                continue
            coords = view[k]
            if (
                len(coords) != 5
                or not all(type(x) in (int, float) and math.isfinite(x) for x in coords)
                or not 0 < coords[-1] < 180
            ):
                raise ValueError(f"カメラの指定を確認してください {name}")
        height = view.get("height", 1.61)
        if type(height) not in (int, float) or not math.isfinite(height) or height <= 0:
            raise ValueError(f"目線の高さを確認してください {name}")
        ids.add(name)
        found.add(axis)
    missing = set(itertools.product(ZONES, ANGLES)) - found
    if missing:
        raise ValueError(f"視点不足 {sorted(missing)}")


def configuration(args):
    plan = load(args.plan)
    check_plan(plan)
    for side in ("before", "after"):
        for view in plan["views"]:
            target = getattr(args, side + "_target") or view.get("target", plan.get("target"))
            if not isinstance(target, str) or not target.strip():
                raise ValueError(f"{side} の描画対象ノードを指定してください")
    groups = list(itertools.product(args.profiles, args.seasons, args.skies))
    if len(groups) != len(set(groups)):
        raise ValueError("条件の重複")
    # Fingerprint camera inputs and pixel analysis. Summary/report formatting can change on resume.
    sources = [
        "tools/dev/capture.mjs",
        "tools/dev/common.py",
        "tools/dev/matrix.py",
        "tools/dev/visual.py",
        "tools/shop-page.mjs",
        "src/pavement.ts",
        "src/timetable.ts",
        "src/shops/retailViews.ts",
        "src/shops/studyViews.ts",
    ]
    if any((v or "").startswith("trial-") for v in (args.before_mode, args.after_mode)):
        sources.extend(["src/district.ts", "src/cafeDeck.ts"])
        plan.setdefault("clock", {}).setdefault("rain", "19:44")
    return dict(
        schema=4,
        plan=plan,
        groups=[list(g) for g in groups],
        before=describe(args.before, args.before_mode, args.before_target),
        after=describe(args.after, args.after_mode, args.after_target),
        scripts={s: digest(ROOT / s) for s in sources},
        compact=args.compact,
        exact=args.exact,
    )


def persist(path, destination, compact):
    from PIL import Image

    if compact:
        with Image.open(path) as image:
            display_rgb(image).save(destination, quality=94, method=4)
    else:
        shutil.copyfile(path, destination)


def identity(config):
    return hashlib.sha256(json.dumps(config, sort_keys=True).encode()).hexdigest()


def inspect(raw, evidence, config, key):
    from visual import pair

    a, b = [load(raw / (side + ".json")) for side in ("before", "after")]
    if "-".join([a["profile"], a["season"], a["sky"]]) != key or any(
        a[k] != b[k] for k in ("browser", "profile", "sky", "season", "clock")
    ):
        raise ValueError("ブラウザまたは条件の不一致")
    rows = []
    ext = ".webp" if config["compact"] else ".png"
    for i, (view, x, y) in enumerate(zip(config["plan"]["views"], a["rows"], b["rows"], strict=True)):
        if x["id"] != view["id"] or any(
            x[k] != y[k] for k in ("id", "pose", "minute", "season", "wet", "mobile")
        ):
            raise ValueError(f"視点・時刻・地面の不一致 {view['id']}")
        paths = [raw / f"{side}-{i}.png" for side in ("before", "after")]
        row = pair(*paths)
        row.update({k: a[k] for k in ("profile", "sky", "season", "browser", "clock")})
        row.update({k: x[k] for k in ("zone", "angle", "id", "pose")})
        row["key"] = key + "-" + x["id"]
        if config["exact"] and row["different"]:
            row["issues"].append("non-identical")
        row["draw"] = []
        for j, (side, frame) in enumerate((("before", x), ("after", y))):
            flags = list(frame["issues"])
            # The new walk extends beyond the old edge. Inspect the previous
            # block explicitly instead of flooding the sheets with it. Keep
            # the raw condition, both draw records and every other warning.
            if side == "before" and view.get("beforeAccess") in ("outside", "lot"):
                row["beforeAccess"] = view["beforeAccess"]
                if frame["clear"] or "blocked" not in flags:
                    flags.append("expected previous block")
                elif "blocked" in flags:
                    flags.remove("blocked")
            if not frame["clear"] and (side == "after" or not view.get("beforeAccess")):
                if "blocked" not in flags:
                    flags.append("blocked")
            row["issues"] += [side + ": " + flag for flag in flags]
            row["draw"].append(
                {k: frame[k] for k in ("calls", "triangles", "clear", "reflected", "target", "targetDraws")}
            )
            name = side + "-" + str(i) + ext
            if j and row["hashes"][0] == row["hashes"][1]:
                row[side] = row["before"]
            else:
                persist(paths[j], evidence / name, config["compact"])
                row[side] = str(Path(key) / name)
        rows.append(row)
    files = {p.name: digest(p) for p in evidence.iterdir()}
    save(evidence / "data.json", dict(plan=identity(config), rows=rows, files=files))
    (evidence / "data.sha256").write_text(digest(evidence / "data.json"))
    return rows


def collect(folder, config, group, args=None):
    key = "-".join(group)
    dest = folder / key
    if dest.exists():
        if dest.is_symlink() or (dest / "data.sha256").read_text() != digest(dest / "data.json"):
            raise ValueError(f"保存済みの検査記録が破損 {key}")
        stored = load(dest / "data.json")
        files, rows = stored["files"], stored["rows"]
        expected = [key + "-" + v["id"] for v in config["plan"]["views"]]
        saved = {row[s] for row in rows for s in ("before", "after")}
        if (
            stored.get("plan") != identity(config)
            or [row["key"] for row in rows] != expected
            or {key + "/" + name for name in files} != saved
            or any(
                not re.fullmatch(r"(?:before|after)-\d+\.(?:png|webp)", name)
                or (dest / name).is_symlink()
                or digest(dest / name) != sha
                for name, sha in files.items()
            )
        ):
            raise ValueError(f"保存済みの検査ファイルが破損 {key}")
        return rows
    with tempfile.TemporaryDirectory(dir=folder, prefix="capture-") as run:
        tmp = Path(run)
        job = {k: config[k] for k in ("plan", "before", "after")}
        job.update(profile=group[0], season=group[1], sky=group[2])
        save(tmp / "job.json", job)
        logfile = folder / (key + ".log")
        with logfile.open("w") as log:
            result = subprocess.run(
                ["node", str(HERE / "capture.mjs"), str(tmp / "job.json")],
                stdout=log,
                stderr=subprocess.STDOUT,
            )
        if result.returncode:
            raise ValueError(f"撮影失敗 {logfile.relative_to(ROOT)}")
        evidence = tmp / "evidence"
        evidence.mkdir()
        rows = inspect(tmp, evidence, config, key)
        if args is not None and configuration(args) != config:
            raise ValueError("撮影中に入力が変わったためこの組は保存しません")
        evidence.rename(dest)
        return rows


def run(args):
    from visual import choose, sheet
    from evidence import index

    config = configuration(args)
    folder = local("images", args.name)
    if args.resume:
        if load(folder / "plan.json") != config:
            raise ValueError("入力・条件・処理が異なります。新しい名前で再撮影してください")
    else:
        folder.mkdir(parents=True)
        save(folder / "plan.json", config)
    rows = []
    for i, group in enumerate(config["groups"]):
        rows += collect(folder, config, group, args)
        (folder / "progress.txt").write_text(f"{i+1}/{len(config['groups'])}   {len(rows)} pairs\n")
    expected = len(config["groups"]) * len(config["plan"]["views"])
    if len({r["key"] for r in rows}) != expected or len({r["browser"] for r in rows}) != 1:
        raise ValueError("撮影不足またはブラウザ版の混在")
    if configuration(args) != config:
        raise ValueError("実行中に入力が変わりました。新しい名前で再撮影してください")
    warnings = [r["key"] for r in rows if r["issues"]]
    changes = [r["key"] for r in rows if r["changed"]]
    selected = choose(rows)
    sheets = []
    for i in range(0, len(selected), 5):
        name = f"review-{i//5+1:02}.jpg"
        sheet(folder, selected[i : i + 5], folder / name)
        sheets.append(name)
    report = dict(
        full=len(config["groups"]) == len(PROFILES) * len(SKIES) * len(SEASONS),
        pairs=len(rows),
        frames=len(rows) * 2,
        warnings=warnings,
        priorBlocks=[r["key"] for r in rows if not r["draw"][0]["clear"]],
        changes=changes,
        different=sum(r["different"] > 0 for r in rows),
        sheets=sheets,
        selection=[r["key"] for r in selected],
        rows=rows,
    )
    index(folder, report)
    save(folder / "report.json", report)
    print(
        "全条件" if report["full"] else "部分確認",
        f"{len(rows)}組 / {len(rows)*2}枚",
        f"画素差 {report['different']}組 / 主な変化 {len(changes)}組 / 要確認 {len(warnings)}組",
        f"代表 {len(selected)}組 → {len(sheets)}シート",
    )
    for r in [r for r in rows if r["issues"]][:3]:
        print(r["key"], ", ".join(r["issues"]))
    print((folder / "report.json").relative_to(ROOT))
    return int(bool(warnings))


def register(actions):
    p = actions.add_parser("matrix", help="変更前後を同じ視点で撮影し比較")
    p.add_argument("name")
    p.add_argument("--plan", default=str(HERE / "cafe.json"))
    for side in ("before", "after"):
        p.add_argument("--" + side, default="dist", required=side == "before")
        p.add_argument("--" + side + "-mode", choices=MODES)
        p.add_argument("--" + side + "-target", help="その版で表示を要求するノード")
    for name, choices in (("profiles", PROFILES), ("seasons", SEASONS), ("skies", SKIES)):
        p.add_argument("--" + name, nargs="+", choices=choices, default=choices)
    p.add_argument("--compact", action="store_true", help="画素検査後の保存だけ高画質 WebP")
    p.add_argument("--exact", action="store_true", help="1画素でも違えば要確認")
    p.add_argument("--resume", action="store_true")
    p.set_defaults(run=run)

    p = actions.add_parser("diff", help="2枚の画像を比較、差分のある位置を表示")
    p.add_argument("name")
    p.add_argument("before")
    p.add_argument("after")
    p.add_argument("--exact", action="store_true")

    def compare_images(opts):
        from visual import diff

        return diff(opts)

    p.set_defaults(run=compare_images)
