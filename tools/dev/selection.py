"""Bounded, line-addressable context. Use the original files as the index."""

import json
import re
from unicodedata import normalize

from privacy import clean_line, clean_log_lines, json_fields
from common import OPAQUE, ROOT, safe_path, small

ALIASES = {
    "sources": "design/sources.md",
    "walks": "design/output/walks.md",
    "shops": "design/output/retail.md",
    "city": "public/city.json",
    "workflow": "design/workflow.md",
    "quality": "design/retail.md",
    "west": "docs/roadmap/west.md",
    "releases": "docs/roadmap/releases.md",
}


def fold(text):
    return normalize("NFKC", text).casefold()


def pick(value, path):
    if not path:
        return value
    for key in path.split("."):
        if isinstance(value, list) and key.isdecimal() and int(key) < len(value):
            value = value[int(key)]
        elif isinstance(value, dict) and key in value:
            value = value[key]
        else:
            raise ValueError(f"JSON の項目がありません {path}")
    return value


def outline(value, depth=1):
    if isinstance(value, dict):
        if not depth:
            return f"{{{len(value)} keys}}"
        keys = list(value)[:64]
        result = {k: outline(value[k], depth - 1) for k in keys}
        if len(value) > len(keys):
            result = {"…省略キー数": len(value) - len(keys), **result}
        return result
    if isinstance(value, list):
        return f"[{len(value)} items]"
    return small(value, 120) if isinstance(value, str) else value


def objects(text, args):
    node = pick(json.loads(text, object_hook=json_fields), args.path)
    if args.index or (not args.path and not args.fields and not args.where and not args.query):
        sample = node[0] if isinstance(node, list) and node else node
        count = f" 配列{len(node)}件の先頭" if isinstance(node, list) else ""
        yield f"{args.path or '$'}{count} " + json.dumps(outline(sample), ensure_ascii=False)
        return
    filters = []
    for pair in args.where:
        key, sep, expected = pair.partition("=")
        if not sep or not key:
            raise ValueError("--where field=value")
        filters.append((key, expected))

    def same(value, expected):
        return (json.dumps(value) if value is None or type(value) is bool else str(value)) == expected

    for i, row in enumerate(node if isinstance(node, list) else [node]):
        try:
            if any(not same(pick(row, k), v) for k, v in filters):
                continue
        except ValueError:
            continue
        if args.query and fold(args.query) not in fold(json.dumps(row, ensure_ascii=False)):
            continue
        data = (
            {k: outline(pick(row, k), 0) for k in args.fields.split(",")} if args.fields else outline(row)
        )
        label = args.path or "$"
        if isinstance(node, list):
            label += f"[{i}]"
        yield label + " " + json.dumps(data, ensure_ascii=False, separators=(",", ":"))


def passages(text, args):
    headings, header, previous = [], None, None
    needle, section = fold(args.query), fold(args.section)
    for number, line in enumerate(text.splitlines(), 1):
        m = re.match(r"^(#{1,6})\s+(.+)$", line)
        if m:
            headings = [(n, t) for n, t in headings if n < len(m[1])] + [(len(m[1]), m[2])]
        if not line.startswith("|"):
            header = None
        elif header is None:
            header = (number, line)
        if number < args.start or (args.end and number > args.end) or not line.strip():
            continue
        if args.index and not m:
            continue
        if section and not any(section in fold(t) for n, t in headings):
            continue
        if needle and needle not in fold(line):
            continue
        if re.match(r"^\|[| :\-]+\|$", line):
            continue
        if (
            header
            and header[0] < number
            and header != previous
            and needle
            and args.limit > 1
            and header[0] >= args.start
        ):
            yield f"{header[0]} {header[1]}"
        previous = header
        if not args.links:
            line = re.sub(r"\]\(https?://[^)]+\)", "]", line)
        line = OPAQUE.sub("〈データ省略〉", line)
        if needle and len(line) > args.width:
            at = fold(line).find(needle)
            if at > args.width // 2:
                start = max(0, at - args.width // 3)
                line = f"…(+{start}) " + line[start:]
        yield f"{number} {line}"


def extract(args):
    path = safe_path(ALIASES.get(args.file, args.file))
    rel = path.relative_to(ROOT)
    if any(p.startswith((".env", ".git", ".vercel", ".ssh")) for p in rel.parts):
        raise ValueError("保護対象のパスです")
    if args.limit < 1 or args.width < 40 or args.start < 1 or (args.end and args.end < args.start):
        raise ValueError("limit ≥ 1, width ≥ 40, start ≥ 1")
    text = path.read_text()
    raw_chars = len(text)
    is_json = path.suffix.lower() == ".json"
    if not is_json and (
        path.suffix.lower() in (".log", ".jsonl", ".ndjson") or rel.parts[:2] == (".dev", "logs")
    ):
        text = "\n".join(clean_log_lines(text.splitlines()))
    if not is_json and (args.path or args.fields or args.where):
        raise ValueError("--path, --fields, --where は JSON 用です")
    if is_json and (args.section or args.start > 1 or args.end):
        raise ValueError("JSON は --path, --fields, --where で指定してください")
    lines = objects(text, args) if is_json else passages(text, args)
    results, count = [], 0
    for count, line in enumerate(lines, 1):
        if count <= args.limit:
            if is_json and rel.parts[:2] == (".dev", "logs"):
                line = clean_line(line)
            results.append(small(line, args.width))
    if not results:
        raise ValueError(f"{rel} に該当なし")
    excerpt = "\n".join(results)
    print(f"{rel}  {len(results)}/{count}行  {len(excerpt):,}/{raw_chars:,}字")
    print(excerpt)


def register(actions):
    p = actions.add_parser("read", help="台帳・経路・コード・JSON を抜粋")
    p.add_argument("file", help="相対パス または " + ", ".join(ALIASES))
    p.add_argument("query", nargs="?", default="", help="部分一致")
    p.add_argument("--index", action="store_true", help="見出し または JSON の構造")
    p.add_argument("--links", action="store_true", help="URL も表示")
    p.add_argument("--section", default="", help="この見出し以下に限定")
    p.add_argument("--path", default="", help="JSON のパス 例 buildings.0")
    p.add_argument("--fields", default="", help="JSON の列 例 id,h,lod")
    p.add_argument("--where", action="append", default=[], help="JSON field=value")
    for name, default in (("limit", 16), ("width", 320), ("start", 1), ("end", 0)):
        p.add_argument("--" + name, type=int, default=default)
    p.set_defaults(run=extract)
