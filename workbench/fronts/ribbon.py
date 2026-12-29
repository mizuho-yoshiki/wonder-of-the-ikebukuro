"""Join measured bays around a street corner, including its curved spandrels."""

from math import sin, cos, tan
from model import add, faces6
from architecture import frame


class Ribbon:
    def __init__(self, indices, closed=False, *, turn=None):
        self.path = [frame(i) for i in indices]
        if turn:
            # Tangent arc between survey edges, kept inside the lot.
            i, r, n = turn
            (f, w), (g, d) = self.path[i : i + 2]
            theta = g.a - f.a
            inset = r * tan(theta * 0.5)
            assert 0 < inset < min(w, d)
            step = theta / n
            arc = [
                (
                    f.at(w - inset + r * sin(j * step), r * (1 - cos(j * step)), (j + 0.5) * step),
                    2 * r * sin(0.5 * step),
                )
                for j in range(n)
            ]
            self.path[i : i + 2] = [(f, w - inset), *arc, (g.at(inset), d - inset)]
        self.seams = []
        for i, (f, w) in enumerate(self.path):
            before = self.path[i - 1][0] if i or closed else f
            after = self.path[(i + 1) % len(indices)][0] if closed or i + 1 < len(indices) else f
            if after is not f:
                x, y, _ = f(w)
                assert abs(after.x - x) + abs(after.y - y) < 0.001, (indices, i)
            self.seams.append((-tan((before.a - f.a) * 0.5), -tan((after.a - f.a) * 0.5)))

    def band(self, z, h, c, y=0, d=0.16, role="Wall", ends=True):
        assert z < h and d > 0
        last = len(self.path) - 1
        for i, ((f, w), (left, right)) in enumerate(zip(self.path, self.seams)):
            ring = [
                (left * y, y),
                (w + right * y, y),
                (w + right * (y + d), y + d),
                (left * (y + d), y + d),
            ]
            xyz = [f(u, v, t) for t in (z, h) for u, v in ring]
            add(
                role,
                c,
                xyz,
                faces6[:3]
                + ([faces6[3]] if i == last and ends else [])
                + [faces6[4]]
                + ([faces6[5]] if i == 0 and ends else []),
            )
