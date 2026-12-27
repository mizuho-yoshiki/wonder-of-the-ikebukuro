"""Per-shop overrides. No bpy dependency, global seed changes or new draw calls."""

from math import sin, isfinite


def properties(rough, metal, *, roughness=None, metallic=None):
    values = rough if roughness is None else roughness, metal if metallic is None else metallic
    if not all(0 <= value <= 1 for value in values):
        raise ValueError("PBR factors must be in [0,1]")
    return values


def board_uv(w, t, h, offset, scale=(0.79, 1.8), along=None):
    """Project along the long axis of the board before rotating the local frame."""
    if along is None:
        along = "x" if w >= max(t, h) else "y" if t >= h else "z"
    if along not in ("x", "y", "z") or len(scale) != 2 or not all(isfinite(v) and v > 0 for v in scale):
        raise ValueError("Expected grain axis and positive UV scale")
    uv = []
    for k in (-1, 1):
        for u, j in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
            a, d, e = u * w / 2, j * t / 2, k * h / 2
            i, l = (a, d + e) if along == "x" else (d, a + e) if along == "y" else (e, a + d)
            uv.append((i * scale[0] + offset, l * scale[1] + offset))
    return uv


def weather(vertices, colour, *, fade, tint=0x605243, floor=0, strength=0.24):
    """Low-edge splash or patina on a plinth. Interpolated vertex colour, not a decal.
    Apply on a short course: no extra faces on large walls just to carry dirt.
    """
    if not isfinite(fade) or fade <= 0 or not 0 <= strength <= 1:
        raise ValueError("Expected positive fade distance and strength in [0,1]")
    if isinstance(colour, str):
        colour = int(colour.strip("#"), 16)
    if isinstance(tint, str):
        tint = int(tint.strip("#"), 16)
    result = []
    for x, y, z in vertices:
        mix = max(0, min(1, 1 - (z - floor) / fade))
        mix *= strength * (0.84 + 0.16 * sin(19 * x + 7 * y))
        result.append(
            sum(
                round(((colour >> k) & 255) * (1 - mix) + ((tint >> k) & 255) * mix) << k
                for k in (0, 8, 16)
            )
        )
    return result
