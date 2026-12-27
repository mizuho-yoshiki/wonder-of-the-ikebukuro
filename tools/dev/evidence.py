"""Local, exhaustive evidence index. Review sheets are only an entry point."""

from common import ROOT, load, local


def index(folder, report):
    pending = set(report["warnings"])
    selected = set(report["selection"])
    rows = sorted(report["rows"], key=lambda r: (r["key"] not in pending, -r["different"]))
    lines = [
        "# 前後比較",
        "",
        f"全{report['pairs']}組。要確認{len(pending)}組、画素差{report['different']}組。"
        "要確認を先頭に、差のある画素数が多い順に表示。★は代表画像。"
        "画像が同一のときは保存先を共有。差は保存用の圧縮前に計測。",
        "",
        " ・ ".join(f"[比較シート{i}]({name})" for i, name in enumerate(report["sheets"], 1)),
        "",
        "| 条件・視点 | 変更前 | 変更後 | 差のある画素 | 主な変化 | 対象の描画数 | 確認箇所 |",
        "| --- | --- | --- | ---: | ---: | --- | --- |",
    ]
    for row in rows:
        key = row["key"]
        targets = " → ".join(str(d["targetDraws"]) for d in row["draw"])
        issues = ", ".join(row["issues"]).replace("|", "／").replace("\n", " ")
        rect = str(row["regions"][0]["rect"]) if row["regions"] else ""
        lines.append(
            f"| {'★' if key in selected else ''}`{key}` | [前]({row['before']}) | [後]({row['after']}) "
            f"| {row['different']} | {row['percent']}% | {targets} | {issues} {rect} |"
        )
    (folder / "index.md").write_text("\n".join(lines) + "\n")


def detail(args):
    from matrix import collect
    from visual import sheet

    folder = local("images", args.name)
    plan, report = load(folder / "plan.json"), load(folder / "report.json")
    rows = []
    for group in plan["groups"]:
        if not (folder / "-".join(group)).is_dir():
            raise ValueError("未完の検査です。撮影を再開してください")
        rows += collect(folder, plan, group)
    if (
        rows != report["rows"]
        or len(rows) != report["pairs"]
        or [row["key"] for row in rows if row["issues"]] != report["warnings"]
    ):
        raise ValueError("保存された証拠と検査結果が異なります")
    index(folder, report)
    print((folder / "index.md").relative_to(ROOT), f"{len(rows)}組 / 要確認{len(report['warnings'])}組")
    if not (args.key or args.warnings or args.changed):
        return
    if set(args.key) - {r["key"] for r in rows}:
        raise ValueError("該当しない視点です")
    selected = [
        row
        for row in rows
        if row["key"] in args.key
        or (args.warnings and row["issues"])
        or (args.changed and row["different"])
    ]
    if not selected:
        print("該当なし")
        return
    # A deterministic name per camera keeps earlier, unrelated sheets intact.
    for row in selected:
        sheet(folder, [row], folder / (row["key"] + ".jpg"))
    print(f"指定した{len(selected)}組を再抽出。例 {selected[0]['key']}.jpg")


def register(actions):
    p = actions.add_parser("detail", help="保存済み全画像の索引・差分・警告を確認")
    p.add_argument("name")
    p.add_argument("--key", action="append", default=[], help="索引の条件・視点キー")
    p.add_argument("--warnings", action="store_true")
    p.add_argument("--changed", action="store_true")
    p.set_defaults(run=detail)
