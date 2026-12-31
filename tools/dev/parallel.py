"""Serialize foreground jobs across linked worktrees. Never log argv, env or output."""

import argparse
from contextlib import ExitStack, suppress
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import signal
import stat
import subprocess
import sys
import time

from common import ROOT, local
from privacy import protected
from storage import LABEL, MIB, fast_available, free

ACTIVE = "IKEBUKURO_HEAVY_ACTIVE"


def append_file(path):
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_APPEND | os.O_NOFOLLOW | os.O_NONBLOCK, 0o600)
    info = os.fstat(fd)
    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
        os.close(fd)
        raise ValueError("ロックと記録には通常の単独ファイルが必要です")
    return os.fdopen(fd, "a", encoding="utf-8")


def memory():
    # Sample the current cgroup, not its lifetime high-water mark or child RSS.
    with suppress(OSError, ValueError):
        return round(int(Path("/sys/fs/cgroup/memory.current").read_text()) / MIB, 1)


def disk():
    result = {}
    with suppress(OSError):
        result["workspace"] = free(False)
        if fast_available():
            result["temporary"] = free(True)
    return result


def execute(command, lock, row, cancelled):
    if cancelled:
        return 128 + cancelled[0]
    try:
        # A hard-killed wrapper cannot release the lock while its job is still running.
        child = subprocess.Popen(command, cwd=ROOT, start_new_session=True,
                                 pass_fds=(lock.fileno(),), env={**os.environ, ACTIVE: "1"})
    except OSError as error:
        print(f"heavy 起動失敗 (errno {error.errno})", file=sys.stderr)
        return 127 if isinstance(error, FileNotFoundError) else 126

    while not cancelled:
        try:
            status = child.wait(timeout=0.5)
            if not cancelled:
                return status if status >= 0 else 128 - status
        except subprocess.TimeoutExpired:
            sample_peak(row)

    # Keep the lock until the foreground job and its process group are stopped.
    with suppress(ProcessLookupError):
        os.killpg(child.pid, cancelled[0])
        with suppress(subprocess.TimeoutExpired):
            child.wait(timeout=2)
        os.killpg(child.pid, signal.SIGKILL)
    child.wait()
    return 128 + cancelled[0]


def sample_peak(row):
    value = memory()
    if value is not None:
        row["cgroupPeakMiB"] = max(value, row.get("cgroupPeakMiB", 0))
    return value


def run(args):
    if os.name != "posix":
        raise ValueError("heavy には POSIX の flock が必要です")
    if os.environ.get(ACTIVE):
        raise ValueError("heavy の中で heavy を実行できません")
    if not LABEL.fullmatch(args.label) or protected(args.label):
        raise ValueError("秘密を含まない短い作業名を指定してください")
    if args.max_wait is not None and args.max_wait < 0:
        raise ValueError("待機上限には0以上の秒数を指定してください")
    if not args.command:
        raise ValueError("-- の後に実行するコマンドを指定してください")

    import fcntl
    common = subprocess.check_output(["git", "rev-parse", "--git-common-dir"], cwd=ROOT)
    lock_path = ROOT / os.fsdecode(common.rstrip(b"\n")) / "ikebukuro-heavy.lock"
    log_path = local("heavy.jsonl")
    log_path.parent.mkdir(mode=0o700, exist_ok=True)
    cancelled = []

    def cancel(signum, frame):
        cancelled.append(signum)

    with ExitStack() as stack:
        for sig in (signal.SIGINT, signal.SIGTERM, signal.SIGHUP):
            previous = signal.signal(sig, cancel)
            stack.callback(signal.signal, sig, previous)
        lock = stack.enter_context(append_file(lock_path))
        log = stack.enter_context(append_file(log_path))
        queued = time.monotonic()
        next_warning = 120
        expired = False
        print(f"heavy {args.label} 待機", file=sys.stderr)
        retry = False
        while not cancelled:
            if retry and args.max_wait is not None and time.monotonic() - queued >= args.max_wait:
                expired = True
                print("heavy 待機上限に達しました。先行処理は継続します。", file=sys.stderr)
                break
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except BlockingIOError:
                elapsed = time.monotonic() - queued
                retry = True
                if args.max_wait == 0:
                    continue
                if elapsed >= next_warning:
                    print(f"heavy {args.label} 待機中 {int(elapsed)}秒。先行処理を確認してください", file=sys.stderr)
                    next_warning += 120
                time.sleep(0.1)

        start = time.monotonic()
        row = dict(label=args.label, waitSeconds=round(start - queued, 3), startedAt=None, runSeconds=0)
        if expired:
            row["exit"] = 124
        elif cancelled:
            row["exit"] = 128 + cancelled[0]
        else:
            row["startedAt"] = datetime.now(timezone.utc).isoformat(timespec="milliseconds")
            print(f"heavy {args.label} 開始 {row['startedAt']} 待機 {row['waitSeconds']}秒", file=sys.stderr)
            before = disk()
            row["cgroupStartMiB"] = sample_peak(row)
            with suppress(OSError):
                row["load1Start"] = round(os.getloadavg()[0], 2)
            row["exit"] = execute(args.command, lock, row, cancelled)
            row["runSeconds"] = round(time.monotonic() - start, 3)
            row["cgroupEndMiB"] = sample_peak(row)
            with suppress(OSError):
                row["load1End"] = round(os.getloadavg()[0], 2)
            after = disk()
            row["freeDeltaMiB"] = {k: after[k] - v for k, v in before.items() if k in after}

        line = json.dumps(row, separators=(",", ":"))
        print("heavy", line, file=sys.stderr)
        log.write(line + "\n")
        log.flush()
        return row["exit"]


def register(actions):
    parser = actions.add_parser("heavy", help="同じ Git の全作業ツリーで重い処理を1件ずつ実行")
    parser.add_argument("--max-wait", type=int, help="ロックの待機上限（秒）。0なら空いているときだけ実行")
    parser.add_argument("label", help="秘密を含まない作業名（英数字で開始、英数字と ._- で80字以内）")
    parser.add_argument("command", nargs=argparse.REMAINDER, help="-- npm run build")
    parser.set_defaults(run=run)
