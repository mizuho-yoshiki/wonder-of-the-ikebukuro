"""Bound disposable build / screenshot data to this checkout and its release records."""

from contextlib import contextmanager
import gzip
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import time

from common import ROOT, load, local, save

MIB = 1024 * 1024
DAY = 86400
FAST = Path("/tmp/codex-swift")
LABEL = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,79}")
VERSION = re.compile(r"[0-9]+(?:\.[0-9]+){2,3}")
FRAME = re.compile(r"(pc|phone)-(normal|lite)-(spring|summer|autumn|winter)-(day|dusk|night|rain)-[a-z0-9_-]+\.png")
REPORT = re.compile(r"(pc|phone)-(normal|lite)-(spring|summer|autumn|winter)\.json")
BUILD = re.compile(r"index\.html|version\.json|city\.json|credits\.html|mark\.svg|"
                   r"refs/[0-9]+\.jpg|assets/[A-Za-z0-9_.-]+\.(js|css|glb|webp|png|svg|jpg|mp3)")


def fast_available():
    return FAST.is_dir() and FAST.resolve() == FAST and FAST.stat().st_dev != ROOT.stat().st_dev


def registry():
    return local("storage")


def job(name, fast):
    if not isinstance(name, str) or not LABEL.fullmatch(name) or type(fast) is not bool:
        raise ValueError("出力名または保存先が不正です")
    if fast:
        if not fast_available():
            raise ValueError("独立した一時ディスクがありません")
        tag = hashlib.sha256(os.fsencode(ROOT)).hexdigest()[:16]
        parent = FAST / f"ikebukuro-{os.getuid()}-{tag}"
    else:
        parent = local("disposable")
    if parent.is_symlink() or (parent.exists() and
            (parent.stat().st_uid != os.getuid() or parent.stat().st_mode & 0o077)):
        raise ValueError("作業用ディレクトリの所有者・権限を確認してください")
    path = parent / name
    if path.resolve() != path or path.is_mount():
        raise ValueError("リンクやマウント先は使用できません")
    return path


@contextmanager
def locked():
    # Other processes can still capture into different, exclusively reserved jobs.
    import fcntl
    directory = registry()
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    fd = os.open(directory, os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX)
        yield
    finally:
        os.close(fd)


def record(name):
    if not LABEL.fullmatch(name):
        raise ValueError("出力名を確認してください")
    return local("storage", name + ".json")


def inventory(folder, kind):
    """Fingerprint every entry, including non-disposable metrics. Never follow links."""
    if kind not in ("build", "capture") or not folder.is_dir() or folder.resolve() != folder:
        raise ValueError("対象がありません")
    paths = []
    device = folder.stat().st_dev
    tree = hashlib.sha256()
    size = 0
    for file in sorted(folder.rglob("*")):
        key = file.relative_to(folder).as_posix()
        st = file.lstat()
        if file.is_symlink() or st.st_dev != device:
            raise ValueError("リンクまたは別ディスクを検出")
        if file.is_dir() and kind == "build" and key in ("assets", "refs") and not file.is_mount():
            continue
        metric = kind == "capture" and REPORT.fullmatch(key)
        if not (metric or (BUILD if kind == "build" else FRAME).fullmatch(key)):
            raise ValueError("管理外のファイルを検出")
        if not file.is_file() or st.st_nlink != 1 or not st.st_size:
            raise ValueError("通常の単独ファイルではありません")
        tree.update(f"{key}\0{st.st_ino}:{st.st_size}:{st.st_mtime_ns}\0".encode())
        with file.open("rb") as src:
            while chunk := src.read(MIB):
                tree.update(chunk)
        if not metric:
            paths.append(file)
            size += st.st_size
    if not paths or (kind == "build" and not {"index.html", "version.json"} <= {p.name for p in paths}):
        raise ValueError("成果物が不足しています")
    return tree.hexdigest(), size, paths


def evidence(version):
    if not isinstance(version, str) or not VERSION.fullmatch(version):
        raise ValueError("公開版の番号を確認してください")
    files = (f"design/reviews/v{version}.md", f"design/views/{version}.html", f"docs/guides/v{version}.pdf")
    # Offline. The release operator confirms deployment separately after patrol verify.
    hashes = []
    for path in files:
        result = subprocess.run(["git", "rev-parse", "--verify", "origin/main:" + path],
                                cwd=ROOT, capture_output=True, text=True)
        if result.returncode or not (ROOT / path).is_file() or not (ROOT / path).stat().st_size:
            raise ValueError(f"公開記録を確認できません {path}")
        hashes.append(result.stdout.strip())
    return hashes


def free(fast):
    return shutil.disk_usage(FAST if fast else ROOT).free // MIB


def in_use(folder):
    # Never retire a job subsequently linked into the local game or the modelling workflow.
    if os.environ.get("BASE") and Path(os.environ["BASE"]).resolve().is_relative_to(folder):
        return True
    for path in (ROOT / "dist", *(ROOT / "workbench").glob("*/output")):
        if path.is_symlink() and path.resolve().is_relative_to(folder):
            return True
    return (folder / "KEEP").exists()


def prepare(apply=False, fast=False, need=0, quiet=False):
    if need < 0 or (fast and not fast_available()):
        raise ValueError("必要容量または作業ディスクを確認してください")
    volumes = [False, True] if fast_available() else [False]
    before = {v: free(v) for v in volumes}
    now = time.time()
    candidates = []
    held = []
    failures = []
    for path in sorted(registry().glob("*.json")):
        try:
            if path != record(path.stem) or not path.is_file():
                raise ValueError("台帳エラー")
            row = load(path)
            if row["state"] == "retired":
                continue
            if row["state"] != "released":
                held.append(path.stem)
                continue
            volume = row["fast"]
            folder = job(path.stem, volume)
            age = now - row["releasedAt"]
            low = free(volume) < (6144 if volume else 1536) + (need if volume == fast else 0)
            if not (age >= (1 if low else 7) * DAY) or in_use(folder):
                held.append(path.stem)
                continue
            if evidence(row["release"]) != row["proof"]:
                raise ValueError("公開記録が変わりました")
            signature, size, files = inventory(folder, row["kind"])
            if signature != row["signature"] or size != row["bytes"]:
                raise ValueError("出力変更")
            if apply:
                if row["kind"] == "capture":
                    keep_metrics(folder, path.stem)
                retire(folder, files)
                row.update(state="retired", retiredAt=now)
                save(path, row)
            candidates.append((path.stem, size))
        except (KeyError, OSError, ValueError, TypeError, RuntimeError, EOFError):
            failures.append(path.stem)
    after = {v: free(v) for v in volumes}
    if apply:
        save(local("storage-last.json"), dict(time=now,
             volumes=[dict(name="temporary" if v else "workspace", beforeMiB=before[v], afterMiB=after[v])
                      for v in volumes],
             retired=[name for name, _ in candidates], protected=held, check=failures))
    if not quiet or candidates or failures or any(after[v] < (6144 if v else 1536) for v in volumes):
        for v in volumes:
            warn = " 要注意" if after[v] < (6144 if v else 1536) else ""
            print(f"{'一時' if v else '開発'} 空き {after[v]} MiB ({after[v]-before[v]:+d}){warn}")
        print("整理済み" if apply else "整理候補", len(candidates), "件",
              sum(n for _, n in candidates) // MIB, "MiB", "保護", len(held), "件", "要確認", len(failures), "件")
        if candidates:
            print(" ".join(n for n, _ in candidates))
        if failures:
            print("変更・リンク・記録不備等のため保持", *failures[:12])
    if apply and (after[False] < 128 or after[fast] < need + (512 if fast else 128)):
        raise ValueError("作業容量と予備容量が不足しています。対象を分割するか別ディスクを使用してください")
    return candidates


def retire(folder, files):
    # Anchor every unlink to the private directory. Never recursively remove a tree.
    flags = os.O_DIRECTORY | os.O_NOFOLLOW
    parent = os.open(folder.parent, flags)
    try:
        fd = os.open(folder.name, flags, dir_fd=parent)
        try:
            for path in files:
                child = None
                try:
                    if path.parent != folder:
                        child = os.open(path.parent.name, flags, dir_fd=fd)
                    os.unlink(path.name, dir_fd=fd if child is None else child)
                finally:
                    if child is not None:
                        os.close(child)
        finally:
            os.close(fd)
    finally:
        os.close(parent)


def preflight(**options):
    # Do not disable the existing reporter on non-POSIX development machines.
    if os.name != "posix":
        return []
    with locked():
        return prepare(apply=True, **options)


def capture_budget(views):
    count = len(views)
    for name, default in (("SKIES", 4), ("PROFILES", 4), ("SEASONS", 4)):
        count *= len(os.environ[name].split(",")) if os.environ.get(name) else default
    return (count * 3 + 3) // 4 + 96


def keep_metrics(folder, name):
    # Preserve measurements even when the temporary volume disappears.
    metrics = local("storage-metrics", name + ".json.gz")
    metrics.parent.mkdir(mode=0o700, exist_ok=True)
    reports = {p.name: load(p) for p in folder.glob("*.json")}
    if not reports:
        raise ValueError("撮影記録がありません")
    if not metrics.exists():
        with gzip.open(metrics, "xt", encoding="utf-8") as archive:
            json.dump(reports, archive)
    with gzip.open(metrics, "rt", encoding="utf-8") as archive:
        if json.load(archive) != reports:
            raise ValueError("撮影記録が一致しません")


def produce(args):
    folder = job(args.name, args.fast)
    path = record(args.name)
    build = args.operation == "build"
    env = dict(os.environ)
    if build:
        command = ["npm", "run", "build", "--", "--outDir", str(folder)]
    else:
        env["OUTPUT"] = str(folder)
        env["IKE_CAPTURE_RESERVE_MIB"] = "512" if args.fast else "128"
        command = ["node", "tools/dev/block-pass.mjs", *args.views]
    with locked():
        if path.exists() or folder.exists():
            raise ValueError("新しい名前を使ってください")
        need = 128 if build else capture_budget(args.views)
        pre = free(args.fast)
        prepare(True, args.fast, need, quiet=True)
        folder.parent.mkdir(mode=0o700, exist_ok=True)
        folder.mkdir(mode=0o700)
        row = dict(state="unconfirmed", fast=args.fast, kind=args.operation,
                   startedAt=time.time(), startMiB=pre)
        save(path, row)
    print(folder, flush=True)
    ret = subprocess.run(command, cwd=ROOT, env=env).returncode
    if ret:
        return ret
    signature, size, _ = inventory(folder, args.operation)
    if not build:
        keep_metrics(folder, args.name)
    row.update(state="ready", signature=signature, bytes=size, endMiB=free(args.fast))
    save(path, row)
    print(f"保護中 {size / MIB:.2f} MiB　空き {row['endMiB']} MiB")
    return 0


def finish(names, version):
    proof = evidence(version)
    pending = []
    for name in names:
        path = record(name)
        row = load(path)
        if row["state"] != "ready":
            raise ValueError(f"未完了または登録済み {name}")
        folder = job(name, row["fast"])
        signature, size, _ = inventory(folder, row["kind"])
        if signature != row["signature"] or size != row["bytes"]:
            raise ValueError(f"生成後の変更を検出 {name}")
        if row["kind"] == "capture":
            keep_metrics(folder, name)
        row.update(state="released", release=version, proof=proof, releasedAt=time.time())
        pending.append((path, row))
    for path, row in pending:
        save(path, row)
    print("保管確認済み", *names)


def run(args):
    action = args.operation
    if action != "status" and os.name != "posix":
        raise ValueError("整理にはPOSIXのロックとディレクトリ操作が必要です")
    if action in ("capture", "build"):
        return produce(args)
    if action == "path":
        print(job(args.name, load(record(args.name))["fast"]))
    elif action == "prepare":
        preflight(fast=args.fast, need=args.need_mib)
    elif action == "finish":
        with locked():
            finish(args.names, args.release)
            prepare(True)
    else:
        prepare()
    return 0


def register(actions):
    parser = actions.add_parser("storage", help="容量確認と公開済みの検証出力の整理")
    parser.set_defaults(run=run)
    commands = parser.add_subparsers(dest="operation", required=True)
    commands.add_parser("status", help="空き容量と整理候補のみ表示")
    for name in ("prepare", "build", "capture"):
        sub = commands.add_parser(name)
        sub.add_argument("--fast", action="store_true", help="再生成できる出力に独立した一時ディスクを使用")
        if name == "prepare":
            sub.add_argument("--need-mib", type=int, default=0)
        else:
            sub.add_argument("name")
            if name == "capture":
                sub.add_argument("views", nargs="+")
    commands.add_parser("path").add_argument("name")
    release = commands.add_parser("finish", help="配信・記録と必要画像の保管を確認済みの出力を登録")
    release.add_argument("--release", required=True)
    release.add_argument("names", nargs="+")
