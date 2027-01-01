"""Pack an authored shop without flattening the editable Blender file.

Use gltfpack 0.23. Keep material names, which also drive shutter/lighting behaviour.
"""

import argparse
import json
from math import isclose
import os
import re
from pathlib import Path
import struct
import subprocess
import tempfile


def model(path, packed=False):
    with path.open("rb") as stream:
        header = stream.read(20)
        if len(header) != 20:
            raise ValueError(f"Short GLB: {path}")
        magic, version, size, length, kind = struct.unpack("<4sIII4s", header)
        if (magic, version, size, kind) != (b"glTF", 2, path.stat().st_size, b"JSON") or length > size - 20:
            raise ValueError(f"Bad GLB header: {path}")
        data = json.loads(stream.read(length))
        chunk = stream.read(8)
        if len(chunk) != 8 or struct.unpack("<I4s", chunk) != (size - 28 - length, b"BIN\0"):
            raise ValueError(f"Missing GLB binary data: {path}")
    if not data.get("meshes") or not data.get("materials"):
        raise ValueError(f"Empty GLB: {path}")
    if packed and "EXT_meshopt_compression" not in data.get("extensionsRequired", ()):
        raise ValueError("Missing meshopt compression")
    return data


def materials(data):
    return {m["name"]: m.get("pbrMetallicRoughness", {}) for m in data["materials"]}


def attributes(data):
    names = [m["name"] for m in data["materials"]]
    for mesh in data["meshes"]:
        for primitive in mesh["primitives"]:
            yield names[primitive["material"]], primitive["attributes"]


def white(data, buffer, index):
    # gltfpack drops redundant pure white vertex colours, e.g. on printed signs.
    a = data["accessors"][index]
    view = data["bufferViews"][a["bufferView"]]
    code, full = {5121: ("B", 255), 5123: ("H", 65535), 5126: ("f", 1)}[a["componentType"]]
    channels = {"VEC3": 3, "VEC4": 4}[a["type"]]
    sample = struct.Struct("<" + code * channels)
    stride = view.get("byteStride", sample.size)
    offset = view.get("byteOffset", 0) + a.get("byteOffset", 0)
    return all(
        sample.unpack_from(buffer, offset + i * stride) == (full,) * channels for i in range(a["count"])
    )


def verify(source, original, packed):
    before, after = materials(original), materials(packed)
    if missing := before.keys() - after.keys():
        raise ValueError(f"Missing materials: {sorted(missing)}")
    for name, pbr in before.items():
        for field in ("roughnessFactor", "metallicFactor"):
            if not isclose(pbr.get(field, 1), after[name].get(field, 1), abs_tol=1e-6):
                raise ValueError(f"Changed {name} {field}")
        if "baseColorTexture" in pbr and "baseColorTexture" not in after[name]:
            raise ValueError(f"Missing {name} texture")
    retained = {(role, k) for role, attrs in attributes(packed) for k in attrs}
    raw = None
    for name, attrs in attributes(original):
        if (
            "TEXCOORD_0" in attrs
            and "baseColorTexture" in before[name]
            and (name, "TEXCOORD_0") not in retained
        ):
            raise ValueError(f"Missing {name} UVs")
        if "COLOR_0" in attrs and (name, "COLOR_0") not in retained:
            if raw is None:
                buf = source.read_bytes()
                raw = memoryview(buf)[28 + struct.unpack_from("<I", buf, 12)[0] :]
            if not white(original, raw, attrs["COLOR_0"]):
                raise ValueError(f"Missing {name} vertex colours")


def webp_ink(path):
    """Replace only the street print sheet. Keep all meshopt streams byte-exact."""
    from io import BytesIO
    from PIL import Image

    doc = model(path, packed=True)
    raw = path.read_bytes()
    data = raw[28 + struct.unpack_from("<I", raw, 12)[0] :]
    extension = "EXT_texture_webp"
    sheets = [(i, im) for i, im in enumerate(doc["images"]) if im["mimeType"] == "image/png"]
    if len(sheets) != 1 or extension in doc["extensionsUsed"]:
        raise ValueError("Expected a single PNG print sheet in the packed street model")
    index, sheet = sheets[0]
    view = doc["bufferViews"][sheet["bufferView"]]
    if view["buffer"] != 0:
        raise ValueError("Expected embedded print sheet")
    start = view.get("byteOffset", 0)
    end = start + view["byteLength"]
    boundary = (end + 3) & ~3
    pixel = Image.open(BytesIO(data[start:end])).convert("RGBA")
    encoded = BytesIO()
    pixel.save(encoded, "WEBP", lossless=True, exact=True, quality=100, method=4)
    webp = encoded.getvalue()
    check = Image.open(BytesIO(webp)).convert("RGBA")
    if pixel.size != check.size or pixel.tobytes() != check.tobytes() or webp[12:16] != b"VP8L":
        raise ValueError("Non-lossless print sheet")
    payload = webp + bytes(-len(webp) % 4)
    delta = len(payload) - (boundary - start)
    if delta >= 0:
        return
    binary = data[:start] + payload + data[boundary:]
    for buf in doc["bufferViews"]:
        for v in (buf, buf.get("extensions", {}).get("EXT_meshopt_compression")):
            if v is None or v is view or v.get("buffer") != 0:
                continue
            offset = v.get("byteOffset", 0)
            if offset >= boundary:
                v["byteOffset"] = offset + delta
            elif offset + v["byteLength"] > start:
                raise ValueError("Overlapping packed views")
            pos = v.get("byteOffset", 0)
            length = v["byteLength"]
            if binary[pos : pos + length] != data[offset : offset + length]:
                raise ValueError("Moved view changed")
    view["byteLength"] = len(webp)
    doc["buffers"][0]["byteLength"] += delta
    sheet["mimeType"] = "image/webp"
    for texture in doc["textures"]:
        if texture.get("source") == index:
            texture.setdefault("extensions", {})[extension] = {"source": texture.pop("source")}
    for k in ("extensionsUsed", "extensionsRequired"):
        doc.setdefault(k, []).append(extension)
    header = json.dumps(doc, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    size = 28 + len(header) + len(binary)
    path.write_bytes(
        struct.pack("<4sIII4s", b"glTF", 2, size, len(header), b"JSON")
        + header + struct.pack("<I4s", len(binary), b"BIN\0") + binary
    )


def pack(source, dest, *, merge=False, ink=False):
    if source.resolve() == dest.resolve() or dest.suffix != ".glb":
        raise ValueError("Use a different output GLB")
    original = model(source)
    binary = os.environ.get("GLTFPACK", "gltfpack")
    version = subprocess.check_output([binary, "-v"], text=True, stderr=subprocess.STDOUT).strip()
    if not re.fullmatch(r"gltfpack 0\.23(?:\.0)?", version):
        raise ValueError(f"Expected gltfpack 0.23.0, found {version}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    # The workbench output may be on a separate temporary mount. Keep
    # the final replacement atomic, even when the two volumes differ.
    stage = source.parent if source.stat().st_dev == dest.parent.stat().st_dev else dest.parent
    with tempfile.TemporaryDirectory(dir=stage, prefix=".pack-") as tmp:
        packed = Path(tmp) / dest.name
        subprocess.run(
            [
                binary,
                "-i",
                str(source),
                "-o",
                str(packed),
                "-cc",
                "-vp",
                "16",
                "-vt",
                "16",
                "-vn",
                "10",
                "-at",
                "20",
                "-ar",
                "16",
                "-as",
                "20",
                "-km",
                "-mm" if merge else "-mi",
            ],
            check=True,
        )
        if ink:
            webp_ink(packed)
        verify(source, original, model(packed, packed=True))
        packed.replace(dest)
    print(
        f"{dest.name} {source.stat().st_size} → {dest.stat().st_size} bytes, {len(materials(original))} materials"
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("dest", type=Path)
    parser.add_argument("--merge", action="store_true", help="combine small repeats instead of instancing")
    parser.add_argument("--ink", action="store_true", help="store RGB signage in verified lossless WebP")
    args = parser.parse_args()
    pack(args.source, args.dest, merge=args.merge, ink=args.ink)
