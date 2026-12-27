"""Evidence for information budgets. Do not add unlike measures or infer tokens."""

from pathlib import Path
import re
import shlex
import sys
import subprocess

from common import ROOT, load, local, safe_path, save

START = ("AGENTS.md", "CURRENT.md", "ROADMAP.md")
SHOPS = tuple("workbench/fronts/" + s + ".py" for s in ("donut", "family", "food", "sandwich"))


def count(before, after):
    return dict(
        before=before, after=after, reduction=round((1 - after / before) * 100, 2) if before else None
    )


def stats(args):
    if not re.fullmatch("[0-9a-f]{7,40}", args.base):
        raise ValueError("比較元はコミットのSHAを指定してください")

    def old(path):
        return subprocess.check_output(["git", "show", f"{args.base}:{path}"], text=True)

    def chars(paths):
        return sum(len(Path(f).read_text()) for f in paths)

    result = dict(
        base=args.base,
        readme=count(len(old("README.md")), chars(["README.md"])),
        startChars=chars(START),
        shopLines=count(
            sum(len(old(p).splitlines()) for p in SHOPS),
            sum(len(Path(p).read_text().splitlines()) for p in SHOPS),
        ),
        sharedLines=len(Path("workbench/fronts/fittings.py").read_text().splitlines()),
        excerpts=[],
        logs=[],
        packets=[],
        images=[],
        usage=[],
    )
    for cmd in args.excerpt:
        from selection import ALIASES

        parts = shlex.split(cmd)
        if not parts or parts[0].startswith("-"):
            raise ValueError("excerptは対象ファイルまたは別名から始めてください")
        text = subprocess.check_output([sys.executable, "tools/dev", "read", *parts], text=True)
        full = safe_path(ALIASES.get(parts[0], parts[0])).read_text()
        result["excerpts"].append(dict(file=parts[0], **count(len(full), len(text))))
    for name in args.log:
        d = load(local("logs", name, "result.json"))
        result["logs"].append(dict(name=name, exit=d["exit"], **count(d["logChars"], d["summaryChars"])))
    for name in args.packet:
        d = load(local("reviews", name, "manifest.json"))
        result["packets"].append(dict(name=name, preparedChars=d["chars"], preparedImages=d["images"]))
    for name in args.images:
        d = load(local("images", name, "report.json"))
        result["images"].append(
            dict(
                name=name,
                frames=d["frames"],
                representatives=len(d["selection"]),
                sheets=len(d["sheets"]),
                warnings=len(d["warnings"]),
            )
        )
    if args.usage:
        # Only numerical counters from manually sanitised local records.
        for row in load(safe_path(args.usage)):
            agent = row["agent"]
            if agent not in ("Codex", "Claude Code"):
                raise ValueError("agent")
            numbers = {
                k: row[k]
                for k in (
                    "input_tokens",
                    "output_tokens",
                    "cache_read_input_tokens",
                    "cache_creation_input_tokens",
                    "sentImages",
                    "sentChars",
                )
                if k in row
            }
            if not numbers or not all(type(n) is int and n >= 0 for n in numbers.values()):
                raise ValueError("負荷の値を確認してください")
            result["usage"].append(dict(agent=agent, **numbers))
    result["sent"] = {
        agent: {
            k: sum(r[k] for r in result["usage"] if r["agent"] == agent and k in r)
            for k in (
                "sentChars",
                "sentImages",
                "input_tokens",
                "output_tokens",
                "cache_read_input_tokens",
                "cache_creation_input_tokens",
            )
            if any(k in r for r in result["usage"] if r["agent"] == agent)
        }
        for agent in ("Codex", "Claude Code")
        if any(r["agent"] == agent for r in result["usage"])
    }
    file = local("metrics", args.name + ".json")
    file.parent.mkdir(parents=True, exist_ok=True)
    save(file, result)
    print(
        f"README {result['readme']['before']:,}→{result['readme']['after']:,}字 / 開始3資料 {result['startChars']:,}字",
        f"店舗別4ファイル {result['shopLines']['before']}→{result['shopLines']['after']}行",
        f"共通什器 {result['sharedLines']}行",
        file.relative_to(ROOT),
    )


def register(actions):
    p = actions.add_parser("stats", help="資料・ログ・画像・コードを単位別に集計")
    p.add_argument("name")
    p.add_argument("--base", required=True)
    for key in ("excerpt", "log", "packet", "images"):
        p.add_argument("--" + key, action="append", default=[])
    p.add_argument("--usage", help="任意。担当別の数値だけを含むJSON配列")
    p.set_defaults(run=stats)
