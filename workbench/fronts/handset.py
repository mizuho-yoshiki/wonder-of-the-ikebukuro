"""Shared shell, illuminated screen, earpiece and anti-theft clip.
The mounts, pitches, graphics and counter layouts belong to each showroom."""

from math import sin, cos
from model import box, sign

smoke = 0x39383C
onyx = 0x25242B


def handset(f, x, y, z, pitch, idx, hook=True):
    """Phone with a separate edge and display; both rotate about the cradle."""
    a = f.at(x, y, 0, z)
    box(a, "Iron", 0x736D6B, 0, 0, 0, 0.081, 0.011, 0.165, 0.003, pitch)
    box(a, "Lacquer", onyx, 0, -0.004 * cos(pitch), -0.004 * sin(pitch), 0.079, 0.007, 0.164, 0.003, pitch)
    sign(a, "display" + str(idx % 3), 0, -0.009 * cos(pitch), -0.009 * sin(pitch), 0.072, 0.15, "Lit", pitch)
    box(
        a,
        "Object",
        onyx,
        0,
        -0.013 * cos(pitch) - 0.072 * sin(pitch),
        0.072 * cos(pitch) - 0.013 * sin(pitch),
        0.022,
        0.006,
        0.004,
        0,
        pitch,
    )
    if hook:
        box(a, "Iron", smoke, 0, 0.022 * cos(pitch), 0.022 * sin(pitch), 0.039, 0.038, 0.061, 0.004, pitch)
