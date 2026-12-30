import { pastry } from './patisserie.ts'
import { kitchen, diningBay, diningLeaf } from './backstreet.ts'
import * as T from 'three'
import { Store, materials, wood, tile, light, metal, type Batch } from './mesh.ts'
import { heading, lettering, flag, offer, closed, storefront, carton } from './lettering.ts'
import type { World } from '../world'
import type { Point } from '../bounds.ts'
import { elevation } from '../pavement.ts'
import { northShops } from './north.ts'
import { northSites } from './northSites.ts'
import { southShops } from './south.ts'
import { southSites } from './southSites.ts'

// Specific PLATEAU edges. The other sides of these lots are kept blank.
const sites: [string, number, number][] = [
  ['151d0830', 58.21, 0],
  ['70c2e3ce', 51.51, 0],
  ['7b6fd683', 61.37, 0],
  ['eb003c86', 40.94, 1],
  ['ef883f98', -20.81, 3],
  ['e809d906', 49.42, 0],
  ...[...northSites, ...southSites].map(({ edge }) => edge),
]
export function shopPlan(id: string, x: number, bay: number) {
  return sites.findIndex(([lot, a, j]) => id === lot && a === x && j === bay)
}
const ink = 0x282324,
  brass = 0xd9b977,
  cream = 0xe8deca,
  oak = 0x835838,
  aluminium = 0xb4bdbc
export function streetside(w: World, camera: T.Camera) {
  const palette = materials(w, lettering(w))
  const north = northShops(w, camera)
  const south = southShops(w, camera)
  return (i: number, a: Point, b: Point) => {
    const atSouth = i - storefront.length - northSites.length
    if (atSouth >= 0) return south(atSouth, a, b)
    if (i >= storefront.length) return north(i - storefront.length, a, b)
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2,
      width = Math.hypot(b[0] - a[0], b[1] - a[1])
    const s = new Store(
      w,
      new T.Vector3(x, elevation(x, z), z),
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
      width,
      80 + i * 822,
    )
    const B = s.base,
      G = s.goods,
      F = s.small,
      box = B.box.bind(B),
      h = width / 2
    const color = [0x38211a, 0xa62921, 0x1a403b, 0x73523a, 0x238474, 0xe89b34][i]
    const frame = [0x4b3021, 0x712520, 0x1b3635, 0x665140, 0x939c9f, 0x4b3026][i]
    const food = i === 0 || i === 1 || i === 5,
      drug = i === 4
    const wall = i === 0 ? 0x9c805a : i === 1 ? 0xf7eee2 : i === 3 ? 0xded3c1 : 0xf3eee6
    const dark = i === 0 || i === 3
    box(wall, 0, 1.53, -3.37, width, 3.28, 0.14, dark ? wood : tile)
    box(dark ? 0x5a4331 : 0xbfb5a4, 0, -0.025, -1.61, width, 0.187, 3.55, dark ? wood : tile)
    box(dark ? 0x432e25 : cream, 0, 2.82, -1.57, width, 0.185, 3.6)
    box(frame, 0, 0.05, 0.05, width, 0.104, 0.4)
    box(frame, 0, 2.727, 0.05, width, 0.188, 0.26)
    // A sliding entrance at left and a deep display on the right.
    // Measure from the left reveal. Narrow bays have a short return,
    // the spice kitchen needs a full 1.58 m for its display cabinet.
    const span = 1.26,
      jamb = 0.07,
      edge = -h + 0.134,
      pocket = i === 5 ? 1.58 : i === 0 ? 0.2 : 0.265,
      door = food ? edge + pocket + jamb + span / 2 : -1.14,
      left = door + span / 2 + jamb,
      right = h - 0.14
    const glass = (l: number, r: number, side: 'entry' | 'counter') => {
      if (r - l < 0.05) return
      const mid = (l + r) / 2,
        y = food ? 0.59 : 0.29
      box(frame, mid, y * 0.5, 0.076, r - l, y, 0.14, wood)
      box(dark ? oak : cream, mid, y, 0.104, r - l, 0.046, 0.19, metal)
      if (food) return diningBay(s, i, l, r, side)
      s.pane(mid, 1.335 + y * 0.5, 0.066, r - l, 2.67 - y)
      const panes = Math.ceil((r - l) / (dark ? 1.09 : 1.67))
      for (let k = 1; k < panes; k++)
        box(frame, l + ((r - l) * k) / panes, 1.37, 0.09, 0.047, 2.68, 0.075, metal)
      if (dark)
        for (let k = l + 0.046; k < r; k += 0.094) box(oak, k, 2.475, 0.144, 0.028, 0.381, 0.039, wood)
      if (drug)
        for (const [v, t] of [
          [0.974, 0x1b926b],
          [0.858, 0x8fcf72],
        ])
          box(t, mid, v, 0.081, r - l, 0.069, 0.012)
    }
    glass(edge, door - span / 2 - jamb, 'entry')
    glass(left, right, 'counter')
    for (const sign of [-1, 1]) {
      box(wall, sign * (h - 0.047), 1.52, -1.64, 0.096, 3.18, 3.44, dark ? wood : tile)
      box(frame, sign * (h - 0.072), 1.44, 0.078, 0.145, 2.88, 0.22, metal)
      box(frame, door + sign * 0.66, 1.4, 0.04, 0.07, 2.776, 0.16)
      // Keep the left panel within the very short pocket beside the
      // yakitori and Chinese kitchens even at full travel.
      const room = sign < 0 && food ? h + door - span / 2 - 0.114 : 0.604
      const stop = s.leaf(sign * T.MathUtils.clamp(room, 0, 0.604)),
        u = door + sign * 0.315
      if (food) {
        diningLeaf(s, i, u, sign, frame)
        stop()
        continue
      }
      s.fixture(0, i === 2 ? -0.102 : 0, 0, () => {
        if (i === 2) box(frame, u + sign * 0.328, 1.348, -0.016, 0.063, 2.513, 0.041)
        s.pane(u, 1.35, -0.056, 0.623, 2.55)
        box(frame, u, 0.216, -0.016, 0.623, 0.246, 0.068)
        box(frame, door + sign * 0.022, 1.35, -0.019, 0.042, 2.615, 0.066)
        box(brass, door + sign * 0.082, 1.17, 0.03, 0.025, 0.456, 0.028, metal)
      })
      stop()
    }
    box(frame, door, 2.331, 0.085, 1.31, 0.082, 0.1)
    box(color, 0, 3.29, 0.124, width, 1.07, 0.407)
    B.sign(
      heading(i),
      0,
      i === 2 ? 3.431 : 3.378,
      0.337,
      Math.min(width - 0.131, 5.51),
      i === 2 ? 0.638 : 0.739,
    )
    box(frame, 0, 3.79, 0.153, width, 0.074, 0.54, metal)
    box(frame, 0, 2.811, 0.183, width, 0.062, 0.54)
    // Bracket, a small vertical blade, and a light tucked under the awning.
    const blade = h - 0.287
    for (const y of [2.94, 3.67]) box(ink, blade, y, 0.73, 0.069, 0.061, 0.91, metal)
    box(color, blade, 3.29, 1.09, 0.472, 0.902, 0.147)
    B.sign(flag(i), blade, 3.29, 1.171, 0.444, 0.875)
    const c = food ? 0.81 : drug ? 0.59 : i === 2 ? 0.884 : 1.01
    // The valance follows the facade. Pitch about local X; yaw would
    // bury one end of the canopy in the door and leave the other end open.
    const slope = drug ? 0 : 0.21
    const rise = Math.tan(slope)
    const frontHeight = 2.669
    box(
      i === 3 ? 0xbda078 : color,
      0,
      frontHeight + rise * c * 0.5,
      0.18 + c * 0.5,
      width,
      0.13,
      c / Math.cos(slope),
      0,
      0,
      slope,
    )
    box(drug ? 0x87c658 : color, 0, 2.512, c + 0.15, width, 0.236, 0.062)
    const railZ = c * 0.56
    const under = frontHeight + (0.18 + c - railZ) * rise - 0.065 / Math.cos(slope)
    for (const x of [-h + 0.324, h - 0.324])
      box(ink, x, (under + 2.535) * 0.5, railZ, 0.048, under - 2.522, 0.055, metal)
    box(ink, 0, 2.546, railZ, width - 0.317, 0.033, 0.147, metal)
    box(drug ? 0xddeeff : 0xffdda0, 0, 2.512, railZ, width - 0.34, 0.042, 0.123, light)
    if (i === 2) {
      for (let u = -h + 0.12; u < h; u += 0.236) box(0xede0bd, u, 2.505, c + 0.188, 0.08, 0.224, 0.014)
    }
    const display = (left + right) / 2,
      spanX = right - left - 0.15
    // The patisserie has individual price cards on the trays.
    if (i !== 2) {
      const tagHeight = food ? 0.35 : 0.61
      B.sign(offer(i), display, tagHeight, 0.188, 1.502, 0.422)
      box(frame, display, tagHeight, 0.159, 1.542, 0.458, 0.048, wood)
    }
    // Keep shelves away from both the door path and the staff corridor.
    for (let k = 0; k < 3; k++) {
      const px = (k - 1) * width * 0.27
      box(aluminium, px, 2.715, -1.44, 0.743, 0.065, 0.25, metal)
      box(drug ? 0xdfffff : 0xffe0a1, px, 2.665, -1.44, 0.701, 0.047, 0.19, light)
    }
    if (food) {
      // The dining frontage already has its own top, apron and return.
      // The cabinet underneath recesses at the feet and at the cook's side.
      box(oak, display, 0.535, -1.637, spanX - 0.014, 0.961, 0.469, wood)
    } else if (i !== 2) {
      box(oak, display, 0.54, -1.679, spanX, 0.962, 0.499, wood)
      box(dark ? 0xc18948 : cream, display, 1.048, -1.67, spanX + 0.051, 0.09, 0.621, food ? wood : metal)
    }
    if (food) kitchen(s, i, display, spanX, door)
    if (i === 2) pastry(s, display, spanX)
    if (i === 3 || i === 4) shelving(s, i, display, spanX)
    // The dining rooms have the printer and till in their Blender layout.
    if (!food && i !== 2) {
      const register = left + 0.343
      box(ink, register, 1.151, -1.744, 0.36, 0.111, 0.264)
      G.box(0x40474a, register, 1.324, -1.739, 0.312, 0.239, 0.054, metal, 0, -0.16)
      F.box(0x748886, register, 1.34, -1.703, 0.269, 0.191, 0.017, 0, 0, -0.16)
    }
    const group = s.finish(storefront[i][0], palette, camera, closed(i))
    group.userData.streetDoor = door
  }
}

function shelving(s: Store, i: number, x: number, width: number) {
  const b = s.base,
    g = s.goods,
    f = s.small
  function stock(m: Batch, u: number, y: number, z: number, n: number) {
    if (i === 4) {
      m.box([0xf7f1d9, 0xcedee7, 0xefc4a1, 0xf6f7ea][n % 4], u, y + 0.112, z, 0.158, 0.209, 0.126)
      f.sign(carton(n % 4), u, y + 0.116, z + 0.066, 0.15, 0.189)
    } else {
      const glaze = [0x305461, 0xe4dcca, 0x6d7060, 0x935d42, 0x383743][n % 5]
      if (n % 3 === 0) {
        m.pot(glaze, u, y + 0.129, z, 0.114, 0.248, 0.79)
        f.pot(glaze, u, y + 0.274, z, 0.058, 0.049)
      } else {
        m.pot(glaze, u, y + 0.086, z, 0.075, 0.147, 1.86)
        f.pot(0x292729, u, y + 0.156, z, 0.125, 0.009)
      }
    }
  }
  for (const [depth, max] of [
    [-3.061, 5],
    [-0.634, 4],
  ]) {
    const cnt = Math.floor(width / (i === 4 ? 0.202 : 0.388))
    for (let j = 0; j < max; j++) {
      const y = 0.44 + j * (i === 4 ? 0.334 : 0.393)
      b.box(i === 4 ? cream : oak, x, y, depth, width, 0.052, 0.428, wood)
      for (let k = 0; k < cnt; k++) stock(g, x + ((k + 0.5) / cnt - 0.5) * width, y + 0.021, depth, k + j)
    }
    for (const u of [-1, 0, 1])
      b.box(
        i === 4 ? aluminium : oak,
        x + (width - 0.057) * 0.5 * u,
        1.254,
        depth,
        0.054,
        2.337,
        0.438,
        wood,
      )
  }
}
