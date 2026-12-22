import { lobby, directories } from './atriumLayout.ts'
import { type Batch, metal, light } from './shops/mesh.ts'
import { bill, plaque } from './fixtures.ts'

// Travel runs along +u on the left and +v on the right. Steps meet
// the level comb plates, with the balustrades on the outside of the treads.
export function flights(b: Batch) {
  const { floor, gallery, concert, left, right, upper, lower, wellV } = lobby
  const ink = 0x191b1f,
    steel = 0xaaaeb0,
    brass = 0xf0c361,
    grey = 0x555b62
  type Run = { start: number; end: number; low: number; high: number }
  function bank(
    { start, end, low, high }: Run,
    y0: number,
    y1: number,
    { alongV = false, fixed = false } = {},
  ) {
    const delta = y1 - y0,
      len = end - start,
      width = high - low,
      across = (low + high) / 2
    const n = fixed ? 38 : Math.round(len / 0.379),
      tread = len / n,
      rise = delta / n
    const pitch = Math.atan2(delta, len),
      slope = Math.hypot(len, delta)
    const at = (x: number, y: number, z: number): [number, number, number] =>
      alongV ? [z, y, x] : [x, y, z]
    function part(
      color: number,
      x: number,
      y: number,
      z: number,
      l: number,
      h: number,
      d: number,
      k = 0,
      r = 0,
    ) {
      b.box(
        color,
        ...at(x, y, z),
        alongV ? d : l,
        h,
        alongV ? l : d,
        k,
        0,
        alongV ? -r : 0,
        alongV ? 0 : r,
      )
    }
    const mid = (start + end) / 2
    const side = (z: number, dy: number, thickness: number, depth: number, color: number, k = 0) =>
      part(color, mid, (y0 + y1) / 2 + dy, z, slope, thickness, depth, k, pitch)
    side(across, -0.5, 0.63, width, y0 === gallery ? 0x563636 : 0x33363b)
    side(across, -0.84, 0.04, 0.075, 0xffdeb2, light)
    for (let i = 0; i < n; i++) {
      const x = start + (i + 0.5) * tread
      const y = y0 + (i + (delta > 0 ? 1 : 0)) * rise
      part(fixed ? 0xe3ddd2 : 0x414349, x, y - 0.149, across, tread + 0.002, 0.298, width - 0.11)
      part(
        fixed ? 0x4a4442 : brass,
        x - tread / 2 + 0.021,
        y + 0.005,
        across,
        0.038,
        0.011,
        width - 0.13,
      )
      if (!fixed && !b.mobile)
        for (let j = -1; j <= 1; j++)
          part(grey, x + j * tread * 0.2, y + 0.003, across, 0.011, 0.006, width - 0.15)
    }
    if (!fixed) {
      part(grey, start - 0.3, y0 - 0.035, across, 0.6, 0.07, width)
      part(brass, start - 0.07, y0 + 0.005, across, 0.079, 0.01, width - 0.16)
      part(grey, end + 0.28, y1 - 0.033, across, 0.56, 0.079, width)
    }
    const edges = width > 3 ? [low + 0.064, across, high - 0.064] : [low + 0.064, high - 0.064]
    for (const z of edges) {
      if (fixed) {
        side(z, 1.076, 0.07, 0.077, 0x775339, metal)
        side(z, 0.646, 0.036, 0.04, steel, metal)
        for (let i = 0; i <= n; i += 2) {
          const x = start + i * tread,
            h = y0 + i * rise
          b.rod(steel, at(x, h, z), at(x, h + 1.1, z), 0.022, metal)
        }
        continue
      }
      side(z, 0.28, 0.77, 0.114, steel, metal)
      side(z, 0.8, 0.41, 0.061, 0x839598, metal)
      side(z, 1.05, 0.097, 0.128, ink)
      side(z, 0.14, 0.033, 0.123, 0xffd890, light)
      for (const [x, y, dir] of [
        [start, y0, -1],
        [end, y1, 1],
      ]) {
        part(steel, x + dir * 0.21, y + 0.39, z, 0.48, 0.816, 0.122, metal)
        part(ink, x + dir * 0.21, y + 1.05, z, 0.48, 0.09, 0.128)
        part(0x839598, x + dir * 0.21, y + 0.89, z, 0.42, 0.23, 0.079)
        let last = at(x + dir * 0.41, y + 1.05, z)
        for (let j = 1; j <= 8; j++) {
          const theta = (j * Math.PI) / 8
          const p = at(
            x + dir * (0.41 + 0.26 * Math.sin(theta)),
            y + 0.79 + 0.26 * Math.cos(theta),
            z,
          )
          b.rod(ink, last, p, 0.056)
          last = p
        }
      }
    }
  }
  bank(left, floor, gallery)
  bank({ ...right, high: right.split }, floor, gallery, { alongV: true })
  bank({ ...right, low: right.split }, floor, gallery, { alongV: true, fixed: true })
  bank(upper, gallery, concert)
  bank(
    { ...lower, low: wellV - lower.width / 2, high: wellV + lower.width / 2 },
    floor,
    lower.bottom,
  )
  // Upright directory pylons flank the escalators. No suspended cables
  // running through the upper landing or projecting through the roof.
  for (const { u, v, id, faceV: turn } of directories) {
    b.box(ink, u, 1.65, v, turn ? 0.84 : 0.22, 3.16, turn ? 0.22 : 0.84, metal)
    b.box(0xf6ac4f, u, 2.84, v, turn ? 0.86 : 0.24, 0.06, turn ? 0.24 : 0.86, light)
    for (const side of [-1, 1]) {
      const x = u + (turn ? 0 : side * 0.115),
        z = v + (turn ? side * 0.115 : 0)
      const yaw = turn ? (side < 0 ? Math.PI : 0) : (side * Math.PI) / 2
      b.sign(bill(id % 7), x, 1.63, z, 0.702, 1.13, yaw)
      b.sign(plaque(id), x, 2.49, z, 0.8, 0.19, yaw)
    }
    b.box(grey, u, 0.118, v, turn ? 0.94 : 0.54, 0.088, turn ? 0.54 : 0.94, metal)
  }
}
