"""Inspect full-resolution images before making any review thumbnails."""

import hashlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps

from common import ROOT, display_rgb, local, save


def pixels(path):
    with Image.open(path) as source:
        return np.asarray(source.convert("RGBA"))


def suspect(a):
    rgb = a[..., :3]
    reasons = []
    if np.mean(a[..., 3] < 128) > 0.95:
        reasons.append("transparent")
    if np.mean(np.max(rgb, axis=2) < 8) > 0.97:
        reasons.append("black")
    if np.mean(np.min(rgb, axis=2) > 247) > 0.97:
        reasons.append("white")
    if np.max(rgb.reshape(-1, 3).std(axis=0)) < 2:
        reasons.append("flat")
    if np.mean((rgb[..., 0] > 245) & (rgb[..., 1] < 10) & (rgb[..., 2] > 245)) > 0.01:
        reasons.append("magenta")
    return reasons


def small_patches(mask, size=16):
    # A small missing surface may span four tiles. Scan overlapping windows in O(pixels).
    if min(mask.shape) < size or mask.sum() < size * size * 0.95:
        return
    s = np.pad(mask, ((1, 0), (1, 0))).cumsum(0, dtype=np.int32).cumsum(1, dtype=np.int32)
    area = s[size:, size:] + s[:-size, :-size] - s[size:, :-size] - s[:-size, size:]
    hits = area >= size * size * 0.95
    for y in np.flatnonzero(hits.any(axis=1)):
        for x in np.flatnonzero(hits[y]):
            if hits[y, x]:
                yield int(x), int(y)
                # Keep disjoint patches, suppress overlapping votes for the same hole.
                hits[y : y + size, max(0, x - size + 1) : x + size] = False


def compare(a, b):
    if a.shape != b.shape:
        raise ValueError(f"異なる画面サイズ {a.shape} {b.shape}")
    h, w, _ = a.shape
    exact = np.max(np.abs(a.astype(np.int16) - b), axis=2)
    mask = exact > 12
    change = int(mask.sum())
    report = dict(
        size=[w, h],
        pixels=w * h,
        different=int(np.count_nonzero(exact)),
        changed=change,
        percent=round(100 * change / (w * h), 5),
        mean=round(float(exact.mean()), 4),
        regions=[],
    )
    if not change:
        return report
    # Rank tiles, retaining all suspected faults even if the list of changes is long.
    black = (b[..., :3].max(axis=2) < 9) & (a[..., :3].max(axis=2) > 55)
    white = (b[..., :3].min(axis=2) > 246) & (a[..., :3].min(axis=2) < 210)
    tile = max(16, min(w, h) // 6)
    for y in range(0, h, tile):
        for x in range(0, w, tile):
            box = np.s_[y : y + tile, x : x + tile]
            total = int(mask[box].sum())
            if not total:
                continue
            cutout = exact[box]
            flags = []
            if cutout.size > tile * tile / 3:
                if black[box].mean() > 0.58:
                    flags.append("dark patch")
                if white[box].mean() > 0.70:
                    flags.append("white patch")
            report["regions"].append(
                dict(
                    rect=[x, y, min(w, x + tile), min(h, y + tile)],
                    changed=total,
                    score=int(cutout[mask[box]].sum()),
                    flags=flags,
                )
            )
    for colour, binary in (("dark patch", black), ("white patch", white)):
        for region in report["regions"]:
            if colour in region["flags"]:
                x, y, end, bottom = region["rect"]
                binary[y:bottom, x:end] = False
        for x, y in small_patches(binary):
            box = np.s_[y : y + 16, x : x + 16]
            report["regions"].append(
                dict(
                    rect=[x, y, x + 16, y + 16],
                    changed=int(mask[box].sum()),
                    score=int(exact[box].sum()),
                    flags=[colour],
                )
            )
    regions = sorted(report["regions"], key=lambda r: (bool(r["flags"]), r["score"]), reverse=True)
    report["regions"] = [r for i, r in enumerate(regions) if i < 4 or r["flags"]]
    return report


def pair(before, after):
    a, b = pixels(before), pixels(after)
    result = compare(a, b)
    result["issues"] = [
        f"{side}: {reason}" for side, image in (("before", a), ("after", b)) for reason in suspect(image)
    ]
    result["issues"].extend(sorted({f for region in result["regions"] for f in region["flags"]}))
    result["hashes"] = [hashlib.sha256(p.tobytes()).hexdigest() for p in (a, b)]
    return result


def choose(rows, extra=4):
    """Cover all cameras, seasons, skies and profiles. Include high-signal changes."""
    seen, selected = set(), []

    def keys(row):
        return {
            ("view", row["id"]),
            ("season", row["season"]),
            ("profile", row["profile"]),
            ("sky", row["sky"]),
            ("zone", row["zone"], row["angle"]),
        }

    def rank(row):
        return (bool(row["issues"]), len(keys(row) - seen), row["percent"])

    pool = rows.copy()
    for _ in range(extra):
        if not pool:
            break
        item = max(pool, key=rank)
        if not item["issues"] and not item["changed"]:
            break
        selected.append(item)
        seen.update(keys(item))
        pool.remove(item)
    while pool:
        item = max(pool, key=lambda row: (len(keys(row) - seen), bool(row["issues"]), row["percent"]))
        if keys(item) <= seen:
            break
        selected.append(item)
        seen.update(keys(item))
        pool.remove(item)
    # First sheets remain representative. Later sheets preserve every other alert.
    selected.extend(row for row in pool if row["issues"])
    return selected


def sheet(folder, rows, path):
    """Before and after views and paired detail crops at the original pixel scale."""
    cell = (320, 192)
    panel = Image.new("RGB", (cell[0] * 3, (cell[1] + 22) * len(rows)), "#111a26")
    draw = ImageDraw.Draw(panel)
    for i, row in enumerate(rows):
        top = (cell[1] + 22) * i
        title = f"{row['key']}    before / after / detail    {row['percent']}%    " + " ".join(
            row["issues"]
        )
        draw.text((7, top + 3), title, fill="#ffbd6d" if row["issues"] else "#d4e3f2")
        rect = row["regions"][0]["rect"] if row["regions"] else None
        for j, name in enumerate(("before", "after")):
            with Image.open(folder / row[name]) as file:
                original = display_rgb(file)
            img = ImageOps.contain(original, cell, Image.Resampling.LANCZOS)
            x = cell[0] * j + (cell[0] - img.width) // 2
            y = top + 22 + (cell[1] - img.height) // 2
            panel.paste(img, (x, y))
            if rect:
                draw.rectangle(
                    [
                        x + rect[0] * img.width / original.width,
                        y + rect[1] * img.height / original.height,
                        x + rect[2] * img.width / original.width,
                        y + rect[3] * img.height / original.height,
                    ],
                    outline="#ffad33",
                    width=2,
                )
            w, h = original.size
            cx, cy = ((rect[0] + rect[2]) // 2, (rect[1] + rect[3]) // 2) if rect else (w // 2, h // 2)
            cw, ch = min(w, 160), min(h, 192)
            left, upper = max(0, min(w - cw, cx - cw // 2)), max(0, min(h - ch, cy - ch // 2))
            panel.paste(original.crop((left, upper, left + cw, upper + ch)), (640 + j * 160, top + 22))
    panel.save(path, quality=92, subsampling=0)


def diff(args):
    output = local("diff", args.name)
    a, b = Path(args.before).resolve(), Path(args.after).resolve()
    result = pair(a, b)
    output.mkdir(parents=True)
    save(output / "diff.json", result)
    sheet(output, [dict(result, key=args.name, before=a, after=b)], output / "pair.jpg")
    print(
        f"{result['different']:,}画素に差 / 主要な差 {result['percent']}%",
        ", ".join(result["issues"]) or "警告なし",
        (output / "pair.jpg").relative_to(ROOT),
    )
    return int(bool(result["issues"] or (args.exact and result["different"])))
