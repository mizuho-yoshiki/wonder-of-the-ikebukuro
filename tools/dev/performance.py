"""Compare matched conditions only. Supports street and atelier reports and tools/measure."""

from collections import defaultdict
import json
from math import isfinite
from statistics import mean, median

from common import ROOT, load, local, save

METRICS = (
    "calls",
    "triangles",
    "meshBytes",
    "ms",
    "fps",
    "jsHeap",
    "first",
    "boot",
    "ready",
    "gpuTextures",
    "registered",
    "shopBytes",
    "inputBytes",
    "geometries",
    "sourceBytes",
    "streetBytes",
)
ALIASES = dict(
    bytes="meshBytes",
    heapBytes="jsHeap",
    textures="gpuTextures",
    firstDrawMs="first",
    bootMs="boot",
    readyMs="ready",
    probeReadyMs="ready",
)


def number(n):
    return type(n) in (int, float) and isfinite(n) and n >= 0


def rows(document, variants=False):
    meta = document if isinstance(document, dict) else {}
    eyewear = "shop" in meta and isinstance(meta.get("samples"), list)
    records = meta.get("rows", meta.get("samples")) if meta else document
    if not isinstance(records, list):
        raise ValueError("計測の配列がありません")
    for original in records:
        r = {ALIASES.get(k, k): v for k, v in original.items()}
        draws = r.get("draws")
        if r.get("errors") or draws is False:
            raise ValueError("描画失敗または描画省略の行は比較できません")
        if variants or isinstance(draws, dict):
            if (
                not isinstance(draws, dict)
                or not draws
                or not all(number(v) and v > 0 for v in draws.values())
            ):
                raise ValueError("主カメラの対象別描画が欠けています")
        # The previous street build had no storefront GLBs. An empty map there
        # is expected. Loaded street models must contribute main-camera draws.
        if r.get("streetBytes", 0) and not any(
            number(v) and v > 0 for v in r.get("mainShopCalls", {}).values()
        ):
            raise ValueError("街路の実描画がありません")
        frames = r.get("render", r.get("frames"))
        if frames is not None:
            if not frames or any(
                not number(f.get(k)) or f[k] <= 0 for f in frames for k in ("calls", "triangles", "ms")
            ):
                raise ValueError("不正なフレーム計測")
            if type(meta.get("samples")) is int and len(frames) != meta["samples"]:
                raise ValueError("フレーム不足")
            if "render" in r or eyewear:
                # The district benchmark publishes median readback latency;
                # the eyewear benchmark publishes its mean. Neither measures live FPS.
                for field in ("calls", "triangles", "ms"):
                    aggregate = median if "render" in r and field == "ms" else mean
                    r[field] = aggregate(frame[field] for frame in frames)
        point = r.get("key") or r.get("id") or r.get("view")
        device = r.get("profile", "phone" if r.get("phone") else "pc")
        quality = (
            "lite"
            if r.get("lite", False)
            else "normal" if "lite" in r else "compact" if r.get("compact") else "standard"
        )
        mode = r.get("mode") if not variants else None
        if eyewear:
            r["width"], r["height"] = r["pixels"]
        condition = {
            k: r.get(k, meta.get(k))
            for k in (
                "renderer",
                "season",
                "sky",
                "people",
                "clock",
                "scope",
                "minute",
                "water",
                "width",
                "height",
                "pixels",
                "dpr",
                "pose",
                "pos",
                "mobile",
                "compact",
            )
        }
        condition.update(
            browser=r.get("browser", meta.get("chromium", meta.get("browser"))),
            probe=(
                "district"
                if "render" in r
                else "eyewear" if eyewear else "atelier" if "mode" in r else "street"
            ),
            frames=len(frames or []),
            warm=len(r.get("warm", [])),
            mode=mode,
            device=device,
            quality=quality,
            point=point,
        )
        if variants:
            condition.update(subjects=sorted(draws))
        version = r.get("version", meta.get("version"))
        label = r["mode"] if variants else version
        metrics = {k: r[k] for k in METRICS if r.get(k) is not None}
        pose = condition["pose"] or condition["pos"]
        if (
            not label
            or not version
            or not point
            or not device
            or not all(number(condition[k]) and condition[k] > 0 for k in ("width", "height"))
            or not isinstance(pose, list)
            or not pose
            or not all(type(x) in (int, float) and isfinite(x) for x in pose)
            or not condition["browser"]
            or not any(k in r for k in ("phone", "profile"))
            or not any(k in r for k in ("lite", "compact"))
            or not all(type(r[k]) is bool for k in ("phone", "lite", "compact", "mobile") if k in r)
            or not all(number(v) for v in metrics.values())
            or not all(k in metrics and metrics[k] > 0 for k in ("calls", "triangles", "ms"))
        ):
            raise ValueError(f"不完全な計測 {label} {point}")
        yield label, condition, metrics


def table(data):
    out = {}
    for label, condition, metrics in data:
        key = json.dumps(condition, sort_keys=True)
        if key in out:
            raise ValueError(f"同条件の重複 {label} {condition['point']}")
        out[key] = metrics
    return out


def compare(current, previous=None, variants=None, limits=None, both=False):
    limits = limits or {}
    if variants:
        if previous is not None or not isinstance(current, dict) or not current.get("rows"):
            raise ValueError("同一版の店舗別計測を指定してください")
        versions = {row.get("version") for row in current["rows"]}
        if len(versions) != 1 or (current.get("version") and current["version"] not in versions):
            raise ValueError("モデルの比較に複数の版が混在しています")
    data = list(rows(current, bool(variants)))
    if previous is None:
        labels = variants or list(dict.fromkeys(label for label, _, _ in data))
        if len(labels) != 2 or labels[0] == labels[1]:
            raise ValueError("旧・新の順に2版を計測してください。別ファイルは --previous で指定")
        old, new = [table(row for row in data if row[0] == label) for label in labels]
    else:
        other = list(rows(previous))
        labels = []
        for group in (other, data):
            versions = {row[0] for row in group}
            if len(versions) != 1:
                raise ValueError("2ファイルの比較は各1版を指定")
            labels.append(versions.pop())
        if labels[0] == labels[1]:
            raise ValueError(
                "前版比較には異なる版を指定してください。同一版のモデル比較は --variants を使用"
            )
        old, new = table(other), table(data)
    if not old or not new:
        raise ValueError("比較対象が空です")
    result = dict(
        versions=labels,
        rows=[],
        missing=[],
        alerts=[],
        medians={},
        limits=limits,
        mode=("absolute" if both else "regression") if limits else "summary",
    )
    for side, delta in (("before", new.keys() - old.keys()), ("after", old.keys() - new.keys())):
        result["missing"].extend(dict(side=side, condition=json.loads(k)) for k in sorted(delta))
    groups = defaultdict(list)
    for key in sorted(old.keys() & new.keys()):
        ctx = json.loads(key)
        diffs = {}
        for field in METRICS:
            a, b = old[key].get(field), new[key].get(field)
            if a is None and b is None and field not in limits:
                continue
            if a is None or b is None:
                result["missing"].append(dict(field=field, condition=ctx))
                continue
            pct = (b / a - 1) * 100 if a else None
            diffs[field] = dict(
                before=a, after=b, delta=round(b - a, 4), percent=round(pct, 2) if pct is not None else None
            )
            worse = a - b if field == "fps" else b - a
            if both:
                worse = abs(worse)
            if field in limits and worse > (a * limits[field] / 100) + 1e-8:
                result["alerts"].append(dict(field=field, condition=ctx, **diffs[field]))
        result["rows"].append(dict(condition=ctx, metrics=diffs))
        groups[ctx["device"] + "/" + ctx["quality"]].append(diffs)
    for group, entries in groups.items():
        result["medians"][group] = {
            k: [round(median(item[k][side] for item in entries), 4) for side in ("before", "after")]
            for k in METRICS
            if all(k in item for item in entries)
        }
    return result


def report(args):
    limits = {}
    for item in args.limit:
        key, sep, pct = item.partition("=")
        try:
            value = float(pct)
        except ValueError:
            raise ValueError("閾値は calls=5 の形式で指定してください") from None
        if not sep or key in limits or key not in METRICS or not isfinite(value) or value < 0:
            raise ValueError(f"無効な閾値または重複 {key}")
        limits[key] = value
    if (args.gate or args.both) and not limits:
        raise ValueError("合否判定には --limit が必要です")
    result = compare(
        load(args.measurement),
        load(args.previous) if args.previous else None,
        args.variants,
        limits,
        args.both,
    )
    path = local("perf", args.name + ".json")
    path.parent.mkdir(parents=True, exist_ok=True)
    save(path, result)
    print(
        " → ".join(result["versions"]),
        f"条件一致 {len(result['rows'])}件",
        f"欠測・条件差 {len(result['missing'])}件",
        f"閾値超過 {len(result['alerts'])}件" if limits else "集計のみ（閾値未指定）",
    )
    for profile, metrics in result["medians"].items():
        detail = []
        for field in ("calls", "triangles", "meshBytes", "ms", "fps", "jsHeap"):
            if field not in metrics:
                continue
            a, b = metrics[field]
            if field.endswith("Bytes") or field == "jsHeap":
                a, b = a / 1048576, b / 1048576
                field += "(MiB)"
            detail.append(f"{field} {a:.2f}→{b:.2f}")
        print(profile, "一致分の中央値" if result["missing"] else "中央値", " / ".join(detail))
    for row in result["alerts"][:3]:
        print("要確認", row["condition"]["point"], row["field"], row["before"], "→", row["after"])
    print(path.relative_to(ROOT))
    return int(bool(result["missing"] or result["alerts"] or not result["rows"]))


def register(actions):
    p = actions.add_parser("perf", help="街路・店舗・街区の計測JSONを同条件で集計")
    p.add_argument("measurement")
    p.add_argument("--name", default="comparison")
    baseline = p.add_mutually_exclusive_group()
    baseline.add_argument("--previous", help="前版のみの JSON")
    baseline.add_argument(
        "--variants", nargs=2, metavar=("BEFORE", "AFTER"), help="同一版内の old finish 等"
    )
    p.add_argument("--gate", action="store_true", help="閾値なしでは実行しない")
    p.add_argument("--both", action="store_true", help="指定率を超える減少・増加をともに検査")
    p.add_argument("--limit", action="append", default=[], help="許容悪化率(%%) 例 calls=5")
    p.set_defaults(run=report)
