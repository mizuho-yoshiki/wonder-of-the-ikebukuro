"""Shared paths and small local reports. Keep inputs inside the repository."""

import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[2]
LOCAL = ROOT / ".dev"
OPAQUE = re.compile(r"(?:data:[^,\s]*;base64,)?[A-Za-z0-9_+/-]{120,}={0,2}")


def safe_path(name, root=ROOT):
    base = root.resolve()
    path = (base / name).resolve()
    if not path.is_relative_to(base):
        raise ValueError("範囲外のパスです")
    return path


def local(*names):
    directory = safe_path(LOCAL)
    if directory != LOCAL:
        raise ValueError(".dev にリンクは使えません")
    for name in names:
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,95}", name):
            raise ValueError("出力名は英数字から始め、英数字と . - _ を使ってください")
        directory /= name
        if directory.is_symlink():
            raise ValueError("出力先にリンクは使えません")
    return directory


def save(path, value):
    with NamedTemporaryFile("w", dir=path.parent, delete=False) as out:
        tmp = Path(out.name)
        try:
            json.dump(value, out, ensure_ascii=False, indent=2, allow_nan=False)
            out.write("\n")
            out.close()
            tmp.replace(path)
        finally:
            tmp.unlink(missing_ok=True)


def load(path):
    return json.loads(Path(path).read_text())


def display_rgb(source):
    """Flatten transparency before any crop, JPEG or compact copy. Drop private metadata."""
    from PIL import Image

    rgba = source.convert("RGBA")
    flat = Image.new("RGB", rgba.size, "white")
    flat.paste(rgba, mask=rgba.getchannel("A"))
    return flat


def small(text, width=320):
    text = OPAQUE.sub(lambda m: f"〈データ {len(m[0])}字〉", text)
    if len(text) > width:
        return text[: max(0, width - 16)] + f"…〈全{len(text)}字〉"
    return text
