import { parkCorner } from '../parkCorner.ts'
import { west } from '../west.ts'
import type { Point } from '../bounds.ts'
import { metal } from '../shops/mesh.ts'
import { StreetDetail } from '../streetDetail.ts'
import { finish } from '../fixtures.ts'
import { elevation } from '../pavement.ts'
import type { World } from '../world'

// West exit photographs 042, 004 and 002 in Toshima's photo album.
// Each break is explicit. Keep the crossing fans, stop doors and driveways free.
type Run = [Point, Point, 'frame' | 'pipe' | 'chain']
export const runs: Run[] = [
  [west(-24.31, 1.8), west(-24.5, 9.7), 'frame'],
  [west(-25.02, 16.4), west(-25.52, 18.1), 'frame'],
  [west(-25.52, 18.1), west(-26.94, 21.4), 'frame'],
  [west(-31.14, 3.0), west(-31.03, 9.8), 'frame'],
  [west(-31.64, 16.3), west(-32.5, 18.3), 'frame'],
  [west(-18.5, 25.11), west(-14.12, 25.06), 'pipe'],
  [west(-2.17, 25.64), west(0.28, 25.13), 'pipe'],
  [west(0.28, 25.13), west(4.22, 25.016), 'pipe'],
  // Black three-bar rail from the open rank past the station stairs.
  // Follow the sloping roadside edge of the triangular bed, stopping
  // before the bollard at the zebra. The cut-out is the taxi door.
  [west(10.93, 24.89), west(16.26, 24.79), 'pipe'],
  [west(16.26, 24.79), west(21.28, 24.84), 'pipe'],
  [west(21.28, 24.84), west(22.12, 24.94), 'pipe'],
  [west(22.12, 24.94), west(31.43, 29.59), 'pipe'],
  [west(39.43, 30.81), west(41.82, 29.62), 'frame'],
  [west(41.82, 29.62), west(43.15, 26.74), 'frame'],
  [west(44.56, 20.63), west(44.77, 16.43), 'frame'],
  [[37.56, -107.27], [40.44, -105.63], 'frame'],
  [[42.89, -104.28], [48.26, -101.32], 'frame'],
  // The station stair cheeks already guard these two stretches.
  // Terminate each rail short of the open side of the landing.
  [[71.54, -123.79], [73.22, -127.9], 'pipe'],
  [[69.07, -117.63], [70.41, -121.04], 'pipe'],
  // Keep the whole 3.8 m crossing clear, not just the centre line.
  [[72.14, -68.8], [74.75, -65.71], 'frame'],
  // Continue from the east end of the shelter to the splayed corner.
  [[13.52, -67.33], [22.11, -67.23], 'pipe'],
  [[22.11, -67.23], [28.53, -67.49], 'pipe'],
  [[28.53, -67.49], [32.51, -67.76], 'pipe'],
  [[32.51, -67.76], [37.27, -73.22], 'pipe'],
  [[37.27, -73.22], [39.35, -75.7], 'pipe'],
  [[39.35, -75.7], [39.97, -76.44], 'pipe'],
  // No railing through stair 8. Its tiled cheek already encloses this edge.
  [[28.67, -89.98], [31.27, -88.63], 'frame'],
  // PLATEAU traf_0784d63b. Interpret panel lengths between the two
  // crossings, following the return around the head of the stairs.
  [[47.93, -67.51], [50.94, -70.97], 'pipe'],
  [[59.11, -75.53], [62.08, -75.53], 'pipe'],
  [[62.08, -75.53], [65.47, -74.02], 'pipe'],
  [[65.47, -74.02], [67.48, -72.8], 'pipe'],
  [[30.57, -37.29], [31.32, -21.86], 'chain'],
  [[31.32, -21.86], [31.68, -6.38], 'chain'],
  [[31.68, -6.38], [31.71, -4.87], 'chain'],
  [[31.71, -4.87], [31.8, 2.03], 'chain'],
  [[31.8, 2.03], [31.28, 9.03], 'chain'],
  [[31.28, 9.03], [31.19, 9.73], 'chain'],
  [[31.19, 9.73], [28.76, 22.05], 'chain'],
  // Chain posts on the shop side in the Metropolitan Hotel walking guide.
  [[37, -37.27], [37.84, -18.35], 'chain'],
  [[38.08, -12.96], [38.06, -7.72], 'frame'],
  [[38.06, -7.72], [37.69, -2.55], 'frame'],
  [[37.53, -0.84], [36.93, 8.08], 'frame'],
  [[36.67, 9.64], [34.16, 22.48], 'pipe'],
  [[38.34, -56.22], [40.04, -58.32], 'chain'],
  [[40.04, -58.32], [44.16, -62.97], 'chain'],
  [[45.24, -64.09], [47.93, -67.51], 'chain'],
  [[36.73, -51.46], [36.89, -42.34], 'chain'],
  [[26.67, 28.12], [24.78, 29.19], 'frame'],
  // Low chain at the TOBU ANNEX corner. Leave the side zebra open.
  [[24.02, 38.21], [23.88, 39.73], 'chain'],
  [[23.88, 39.73], [22.76, 42.47], 'chain'],
  [[17.55, 54.85], [15.76, 59.21], 'chain'],
  [[32.9, 28.94], [31.47, 35.25], 'pipe'],
  [[31.47, 35.25], [29.59, 41.5], 'pipe'],
  [[29.11, 42.97], [28.4, 45.1], 'chain'],
  [[-57.51, -41.28], [-50.46, -40.79], 'pipe'],
  [[-50.46, -40.79], [-43.32, -40.65], 'pipe'],
  [[-28.37, -40.28], [-25.81, -40.27], 'frame'],
  [[-17.1, -40.24], [-12.65, -40.18], 'frame'],
  [[2.1, -39.74], [16.54, -39.8], 'frame'],
  [[16.54, -39.8], [19.26, -40.13], 'frame'],
  [[-27.79, -67.81], [-16.59, -67.63], 'chain'],
  [[-13.12, -67.58], [4.65, -67.38], 'frame'],
  [[6.12, -67.37], [8.06, -67.35], 'chain'],
]
export const chainSag = (span: number) => 0.212 * Math.min(1, span / 1.54)
export function railings(w: World) {
  const ink = 0x343838,
    trim = 0x535958,
    glint = 0x969188
  // The chains, posts and horizontal bars stay visible. Only short feet,
  // plugs, reflectors and collars are allowed to fade.
  const b = new StreetDetail(
    w.mobile,
    (_, size, kind) => Math.max(...size) < 0.16 && (kind === metal || size[0] >= 0.04),
  )
  const corners = new Set<string>()
  for (const [[x, z], [u, v], kind] of runs) {
    const length = Math.hypot(u - x, v - z),
      a = Math.atan2(z - v, u - x)
    const count = Math.max(1, Math.round(length / (kind === 'chain' ? 1.54 : 1.97)))
    const point = (t: number, h: number): [number, number, number] => {
      const px = x + ((u - x) * t) / count,
        pz = z + ((v - z) * t) / count
      return [px, elevation(px, pz) + h, pz]
    }
    const parkChain = kind === 'chain' && x > 30 && x < 32 && z < 10 && z >= -37.3
    const c = kind === 'chain' && !parkChain ? 0x6a6660 : ink
    w.box((x + u) / 2, (z + v) / 2, length + 0.09, 0.114, a)
    for (let j = 0; j <= count; j++) {
      const [px, y, pz] = point(j, 0)
      const joint = j === 0 ? [x, z].join() : j === count ? [u, v].join() : ''
      if (!corners.has(joint)) {
        b.pot(c, px, y + 0.444, pz, 0.043, 0.886, 1, 0, 8)
        b.pot(trim, px, y + 0.055, pz, 0.078, 0.11, 1, metal, 8)
        b.pot(glint, px, y + 0.899, pz, 0.048, 0.046, 0.85, metal, 8)
        if (joint) {
          corners.add(joint)
          b.pot(0xe9b767, px, y + 0.792, pz, 0.045, 0.036)
        }
      }
      if (j === count) continue
      if (kind === 'chain') {
        const sag = chainSag(length / count)
        const h = (t: number) => 0.747 - sag * 4 * t * (1 - t)
        for (let i = 0; i < 8; i++)
          b.rod(
            parkChain ? 0x939490 : 0x514d46,
            point(j + i / 8, h(i / 8)),
            point(j + (i + 1) / 8, h((i + 1) / 8)),
            0.013,
          )
      } else {
        // point() takes a fraction of the panel, not metres. Pipe ends
        // enter the post even where the splayed footway needs short panels.
        const inset = ((kind === 'pipe' ? 0.029 : 0.077) * count) / length
        const l = j + inset,
          r = j + 1 - inset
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
  b.mount(w, m, 44)
}
