import { parkCorner } from '../parkCorner.ts'
import { west } from '../west.ts'
import type { Point } from '../bounds.ts'
import { Batch, metal } from '../shops/mesh.ts'
import { finish } from '../fixtures.ts'
import { elevation } from '../pavement.ts'
import type { World } from '../world'

// West exit photographs 042, 004 and 002 in Toshima's photo album.
// Each break is explicit. Keep the crossing fans, stop doors and driveways free.
type Run = [Point, Point, 'frame' | 'pipe' | 'chain']
export const runs: Run[] = [
  [west(-21.28, 1.8), west(-21.28, 9.7), 'frame'],
  [west(-21.28, 16.4), west(-21.28, 21.4), 'frame'],
  [west(-27.52, 3.0), west(-27.52, 9.8), 'frame'],
  [west(-27.52, 16.3), west(-27.52, 21.4), 'frame'],
  [west(-18.5, 25.11), west(-14.12, 25.06), 'pipe'],
  [west(-2.17, 25.64), west(0.28, 25.13), 'pipe'],
  [west(0.28, 25.13), west(5.12, 24.99), 'pipe'],
  [west(12.46, 24.89), west(16.26, 24.79), 'pipe'],
  [west(16.28, 24.79), west(21.28, 24.84), 'pipe'],
  [west(39.43, 31.03), west(41.82, 29.88), 'frame'],
  [west(41.82, 29.88), west(43.52, 26.74), 'frame'],
  [west(45.09, 20.63), west(45.31, 14.89), 'frame'],
  [[38.65, -109.22], [49.46, -103.49], 'frame'],
  [[69.52, -124.6], [73.56, -134.53], 'pipe'],
  [[67.1, -118.42], [64.56, -111.98], 'pipe'],
  [[70.8, -68.82], [76.58, -61.26], 'frame'],
  [[31.68, -68.71], [34.36, -71.32], 'pipe'],
  [[30.57, -37.29], [30.41, -6.35], 'frame'],
  [[30.4, -4.84], [30.31, 8.9], 'frame'],
  [[30.21, 9.6], [27.45, 21.79], 'pipe'],
  [[37.03, -37.27], [37.63, -18.34], 'frame'],
  [[37.66, -12.94], [37.69, -2.55], 'frame'],
  [[37.68, -0.83], [37.14, 8.1], 'frame'],
  [[37.42, 9.79], [34.49, 22.54], 'pipe'],
  [[36.73, -51.46], [36.89, -42.34], 'pipe'],
  [[26.67, 28.12], [24.03, 34.8], 'frame'],
  [[33.23, 29.01], [28.65, 41.2], 'pipe'],
  [[29.38, 43.06], [23.48, 61.01], 'chain'],
  [[-57.6, -40.43], [-43.33, -40.36], 'pipe'],
  [[-28.37, -40.28], [-25.81, -40.27], 'frame'],
  [[-17.1, -40.24], [-12.65, -40.18], 'frame'],
  [[2.11, -40.12], [12.83, -40.15], 'frame'],
  [[-27.8, -67.43], [-16.59, -67.51], 'chain'],
  [[-13.12, -67.45], [4.65, -67.61], 'frame'],
  [[6.12, -67.57], [12.73, -67.55], 'chain'],
]
export function railings(w: World) {
  const ink = 0x343838,
    trim = 0x535958,
    glint = 0x969188
  // One batch for the entire district, including collars and reflectors.
  const b = new Batch(0, w.mobile)
  for (const [[x, z], [u, v], kind] of runs) {
    const length = Math.hypot(u - x, v - z),
      a = Math.atan2(z - v, u - x)
    const count = Math.max(1, Math.round(length / (kind === 'chain' ? 1.54 : 1.97)))
    const point = (t: number, h: number): [number, number, number] => {
      const px = x + ((u - x) * t) / count,
        pz = z + ((v - z) * t) / count
      return [px, elevation(px, pz) + h, pz]
    }
    const c = kind === 'chain' ? 0x6a6660 : ink
    w.box((x + u) / 2, (z + v) / 2, length + 0.09, 0.114, a)
    for (let j = 0; j <= count; j++) {
      const [px, y, pz] = point(j, 0)
      b.pot(c, px, y + 0.444, pz, 0.043, 0.886, 1, 0, 8)
      b.pot(trim, px, y + 0.055, pz, 0.078, 0.11, 1, metal, 8)
      b.pot(glint, px, y + 0.899, pz, 0.048, 0.046, 0.85, metal, 8)
      if (!j || j === count) b.pot(0xe9b767, px, y + 0.792, pz, 0.045, 0.036)
      if (j === count) continue
      if (kind === 'chain') {
        const h = (t: number) => 0.747 - 0.212 * 4 * t * (1 - t)
        for (let i = 0; i < 8; i++)
          b.rod(0x514d46, point(j + i / 8, h(i / 8)), point(j + (i + 1) / 8, h((i + 1) / 8)), 0.013)
      } else {
        const l = j + (j ? 0.042 : 0),
          r = j + 1 - (j + 1 < count ? 0.042 : 0)
        for (const h of [0.269, 0.522, 0.775])
          b.rod(ink, point(l, h), point(r, h), kind === 'pipe' ? 0.027 : 0.018)
        if (kind === 'frame') {
          for (const t of [l, r]) b.rod(ink, point(t, 0.264), point(t, 0.784), 0.019)
          b.rod(trim, point(j, 0.523), point(l + 0.04, 0.523), 0.021)
          b.rod(trim, point(r - 0.04, 0.523), point(j + 1, 0.523), 0.021)
        }
      }
    }
  }
  parkCorner(w, b)
  const m = finish(w, b, 'West exit / guardrails')
  m.castShadow = true
}
