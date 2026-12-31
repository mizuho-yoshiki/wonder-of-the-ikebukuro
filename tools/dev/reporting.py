"""Run existing tests unchanged. Never turn a known failure into a pass."""

import argparse
import hashlib
import json
from collections import Counter
import re
import subprocess
import time

from privacy import clean_line, clean_log_lines, MASKED
from common import ROOT, load, local, save, small
from storage import preflight

ANSI = re.compile(r"\x1b\[[0-9;?]*[ -/]*[@-~]")
WARNING = re.compile(r"(?i)\b(?:warn(?:ings?)?|[a-z]+Warning|deprecated)\b|⚠|\(!\)")
FAIL = re.compile(
    r"^(?:✖ (?!failing tests)|not ok |FAIL\b|test at |FAILED \(|Traceback |npm error|error\b)"
    r"|\berror TS\d+|(?:Error|Exception)(?: \[[^]]+\])?:|AssertionError|\bfailed to (?:load|resolve)\b",
    re.I,
)
COUNTS = re.compile(r"^[ℹ#]\s*(tests|pass|fail|cancelled|skipped|todo)\s+(\d+)\b")
FRAME = re.compile(r"(?:^|\s)(?:at |file:///|File \").*(?:\.(?:m?js|ts|py)[:\",]|:\d+:\d+)")
PROOF = re.compile(r"^PASS\b|(?: |^)OK(?: |$)|^(?:配布対象|Vercel READY)|配布対象 \d+ ファイル|^✓ built in")


def cleaned(line):
    return small(clean_line(line), 240)


def signature(line):
    line = re.sub(r"^\(node:\d+\)\s*", "", line)
    return re.sub(r" \([\d.]+ms\)$", "", line)


def summarize(raw, status, known=(), minimum=0):
    source = [ANSI.sub("", line).strip().replace(str(ROOT) + "/", "") for line in raw.splitlines()]
    lines = [small(line, 240) for line in clean_log_lines(source)]
    counts, warnings, errors, proofs = Counter(), Counter(), {}, []
    # Blender probes an optional Draco library even when exporting uncompressed.
    # Require the full GLB comparison or the explicit post-compression material test.
    verified = (
        not status
        and source
        and (
            re.fullmatch(r"Identical GLBs: ([1-9]\d*)/\1", source[-1])
            or (
                "PASS compressed wood, texture coordinates and glass" in source
                and "PASS finish + contact + UV + bevel + GLB + glass + tray clearance" in source
            )
        )
    )
    draw = []
    node_reports = node_totals = python_reports = python_ok = 0
    for i, line in enumerate(source):
        if line == "OK" or line.startswith("OK ("):
            python_ok += 1
        m = COUNTS.match(line)
        if m:
            node_reports += int(m[1] == "tests")
            node_totals += int(m[1] == "pass")
            counts[m[1]] += int(m[2])
        elif m := re.match(r"^Ran (\d+) tests? in ", line):
            python_reports += 1
            counts["tests"] += int(m[1])
        elif m := re.match(r"^OK \(.*?skipped=(\d+)", line):
            counts["skipped"] += int(m[1])
        elif verified and line.startswith(
            "ERROR Draco mesh compression is not available because library could not be found at "
        ):
            warnings["Blenderの任意Dracoライブラリなし。使用したMeshoptの検査は全件合格"] += 1
        elif FAIL.search(line):
            key = f"{MASKED} L{i+1}" if lines[i] == MASKED else cleaned(signature(line))
            context = [
                f"{j+1} {lines[j]}"
                for j in range(i + 1, min(i + 13, len(lines)))
                if FRAME.search(source[j])
                or lines[j].startswith(("Expected", "actual:", "expected:", "error:"))
            ]
            errors.setdefault(key, {"line": i + 1, "context": context[:3]})
        elif WARNING.search(line):
            match = WARNING.search(line)
            # Preserve the actual warning even if a long log prefix precedes it.
            display = f"{MASKED} L{i+1}" if lines[i] == MASKED else signature(line)
            if match.start() > 150 and lines[i] != MASKED:
                display = "…" + line[match.start() :]
            warnings[cleaned(display)] += 1
        elif PROOF.search(line):
            proofs.append(lines[i])
        elif m := re.match(r"^(?:lite|normal|phone|pc)\s+\S+ (?:\d+ )?(\d+) (\d+)$", line):
            draw.append(tuple(map(int, m.groups())))
    if counts["fail"] or counts["cancelled"]:
        if not errors:
            failure = next(
                i
                for i, l in enumerate(source)
                if (m := COUNTS.match(l)) and m[1] in ("fail", "cancelled") and int(m[2])
            )
            errors["失敗・中止の報告"] = {"line": failure + 1, "context": [lines[failure]]}
    confirmed = sum(bool(re.search(r"^PASS\b|(?: |^)OK(?: |$)", s)) for s in proofs)
    checked = counts.get("tests", len(draw) or confirmed)
    if not status and not errors:
        # Exit 0 alone is not enough if a runner disabled tests or omitted results.
        reason = None
        if not any(source):
            reason = "検査出力が空です"
        elif node_reports != node_totals or python_reports > python_ok:
            reason = "合格数または最終結果が欠落"
        elif counts.get("skipped") or counts.get("todo"):
            reason = "未実施の検査あり"
        elif "tests" in counts and (not checked or ("pass" in counts and counts["pass"] != checked)):
            reason = "検査件数ゼロまたは合格数が不一致"
        elif checked < minimum:
            reason = f"検査件数が下限未満 {checked}/{minimum}"
        if reason:
            lineset = [
                (i + 1, lines[i])
                for i, l in enumerate(source)
                if COUNTS.match(l) or l.startswith(("Ran ", "OK ("))
            ]
            errors[reason] = {
                "line": lineset[0][0] if lineset else len(lines),
                "context": [line for _, line in lineset[:2]],
            }
    if status and not errors:
        errors["command exited " + str(status)] = {
            "line": len(lines),
            "context": [s for s in lines if s][-5:],
        }
    issues = list(dict.fromkeys([*errors, *warnings]))
    known = {k for k in known if MASKED not in k}
    result = dict(
        commandExit=status,
        checked=checked,
        minimum=minimum,
        exit=status or int(bool(errors)),
        logChars=len(raw),
        counts=dict(counts),
        warnings=dict(warnings),
        errors=errors,
        successes=proofs,
        new=[k for k in issues if k not in known],
        known=[k for k in issues if k in known],
    )
    if draw:
        result["peaks"] = dict(
            views=len(draw), calls=max(v[0] for v in draw), triangles=max(v[1] for v in draw)
        )
    return result


def short_report(report):
    counts, ok = report["counts"], not report["exit"]
    status = report["commandExit"]
    msg = [
        "成功" if ok else f"失敗 (exit {status})" if status else "要確認（コマンド終了0、失敗の記録あり）"
    ]
    if ok and not report["checked"] and not report["successes"]:
        msg[0] = "終了0・件数未確認"
    if counts:
        if "pass" in counts:
            msg.append(f"{counts['pass']}/{counts.get('tests','?')} 合格")
        else:
            msg.append(f"実行 {counts.get('tests','?')}件")
        msg += [f"{k} {v}" for k, v in counts.items() if v and k not in ("pass", "tests")]
    elif ok:
        msg.append(f"確認 {len(report['successes'])}件" if report["successes"] else "1コマンド")
    if p := report.get("peaks"):
        msg.append(f"描画 {p['views']}視点 最大 {p['calls']} calls / {p['triangles']:,} tris")
    if report["errors"] or report["warnings"]:
        msg.append(f"要確認 {len(report['new'])}種 / 既知 {len(report['known'])}種")
    lines = ["　".join(msg)]
    if ok:
        lines += [
            s for s in report["successes"] if "配布対象" in s or "built in " in s or "Vercel READY" in s
        ][-3:]
    errors = sorted(report["errors"].items(), key=lambda item: item[0] in report["known"])
    for issue, info in errors[:4]:
        lines.append(f"L{info['line']} " + ("既知 " if issue in report["known"] else "") + issue)
        lines.extend(info["context"][:2])
    for issue in [w for w in report["new"] if w in report["warnings"]][:3]:
        lines.append(f"警告 ×{report['warnings'][issue]} {issue}")
    for issue, diff in list(report.get("warningIncreases", {}).items())[:3]:
        lines.append(f"既知の警告が増加 +{diff} {issue}")
    return "\n".join(lines)


def run(args):
    directory = local("logs", args.name)
    if not args.command:
        raise ValueError("実行するコマンドを -- の後に指定してください")
    if args.minimum < 0:
        raise ValueError("最低件数は0以上")
    # Keep only a fingerprint. Arguments can include private local paths or values.
    fingerprint = hashlib.sha256(json.dumps(args.command).encode()).hexdigest()
    known = set()
    minimum = args.minimum
    version = load(ROOT / "package.json")["version"]
    if args.known:
        ref = load(args.known)
        if ref.get("commandHash") != fingerprint:
            raise ValueError("既知の記録と実行コマンドが一致しません")
        known = set(ref["warnings"]) | set(ref["errors"])
        minimum = max(minimum, ref["checked"], ref.get("minimum", 0))
    preflight(quiet=True)
    directory.mkdir(mode=0o700, parents=True, exist_ok=False)
    path = directory / "full.log"
    start = time.monotonic()
    with path.open("xb") as log:
        try:
            status = subprocess.run(args.command, stdout=log, stderr=subprocess.STDOUT).returncode
        except OSError as error:
            log.write(str(error).encode())
            status = 127
    status = status if status >= 0 else 128 - status
    report = summarize(path.read_text(errors="replace"), status, known, minimum)
    report.update(commandHash=fingerprint, version=version)
    if args.known:
        report["baselineVersion"] = ref["version"]
        report["warningIncreases"] = {
            k: v - ref["warnings"][k]
            for k, v in report["warnings"].items()
            if k in report["known"] and v > ref["warnings"].get(k, v)
        }
    report["seconds"] = round(time.monotonic() - start, 2)
    summary = short_report(report) + f"\n{directory.relative_to(ROOT)}/full.log  {report['seconds']}秒\n"
    report["summaryChars"] = len(summary)
    save(directory / "result.json", report)
    (directory / "summary.txt").write_text(summary)
    print(summary, end="")
    return report["exit"]


def register(actions):
    p = actions.add_parser("run", help="実行ログを保存し、結果だけを表示")
    p.add_argument("--minimum", type=int, default=0, help="最低件数。tests、描画行数、PASS行数の順で採用")
    p.add_argument("--known", help="確認済みの result.json")
    p.add_argument("name", help="未使用の検査名")
    p.add_argument("command", nargs=argparse.REMAINDER, help="-- npm run deploy:check")
    p.set_defaults(run=run)
