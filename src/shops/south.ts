import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds.ts'
import { elevation } from '../pavement.ts'
import { overlap, boards, lattice, panel, reveal, sash } from './joinery.ts'
import { paperSlips, placard } from './serviceware.ts'
import { Store, materials, wood, metal, light, tile } from './mesh.ts'
import { name, badge, offer, hoursSign, southSigns } from './southSigns.ts'
import { southSites } from './southSites.ts'
import { cycles, taiyaki, film, tantan, capsule } from './southInteriors.ts'

const tenants = [cycles, taiyaki, film, tantan, capsule]
const charcoal = 0x252425,
  brass = 0xd3a157

export function southShops(w: World, camera: T.Camera) {
  const palette = materials(w, southSigns(w.mobile))
  return (i: number, a: Point, b: Point) => {
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]),
      h = width / 2
    const shop = new Store(
      w,
      new T.Vector3(x, elevation(x, z), z),
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
      width,
      41 + i * 101,
    )
    const { door, key } = southSites[i]
    const bld = shop.base,
      box = bld.box.bind(bld)
    const frame = [0x18494b, 0x593521, 0x333635, 0x631b14, 0x185382][i]
    const wall = [0xc5dad2, 0xd4b384, 0xb0aaa0, 0xba9c72, 0xe7e0c5][i]
    const floor = [0x798887, 0x815132, 0x5c5045, 0x523326, 0xb9b2a7][i]
    const trim = [0xe5ae53, 0xa97542, 0xf0bd44, 0xd59546, 0xf5b14e][i]
    const traditional = i === 1 || i === 3,
      finish = traditional ? wood : tile
    // The west return of 51ffeb23 cuts 20 cm into the cycle shop at the
    // back wall. Set the room inside the corner, keeping the full fascia.
    const inset = key === 'cycles' ? 0.218 : 0
    box(floor, inset / 2, -0.028, -1.67, width - inset, 0.193, 3.64, finish)
    box(charcoal, inset / 2, 2.84, -1.52, width - inset, 0.18, 3.46)
    box(wall, inset / 2, 1.4, -3.36, width - inset, 2.89, 0.148, finish)
    box(charcoal, inset / 2, 0.151, -3.24, width - inset, 0.167, 0.121)
    for (const sign of [-1, 1]) {
      const side = sign < 0 ? -h + inset : h
      box(wall, side - sign * 0.063, 1.406, -1.658, 0.125, 2.878, 3.537, finish)
      box(charcoal, side - sign * 0.148, 0.152, -1.63, 0.061, 0.17, 3.352)
      box(frame, sign * (h - 0.118), 1.468, 0.043, 0.224, 2.949, 0.251, wood)
      // Foot guards sit behind the roller shutter. Brackets meet the
      // projecting canopies above its travel, clear of the moving leaves.
      box(charcoal, sign * (h - 0.118), 0.187, 0.087, 0.234, 0.362, 0.186, metal)
      box(trim, sign * (h - 0.118), 0.36, 0.176, 0.235, 0.024, 0.018, metal)
      const bracket = sign * (h - 0.167)
      bld.rod(charcoal, [bracket, 2.86, 0.558], [bracket, 3.16, 0.356], 0.026)
      box(charcoal, bracket, 2.851, 0.574, 0.058, 0.055, 0.46, metal)
      box(trim, sign * (h - 0.131), 1.604, 0.178, 0.027, 2.153, 0.018, metal)
    }
    // Left sliding leaf stays behind the display uprights. A full-width
    // shutter can descend outside it while the cornice remains exposed.
    const left = door + 0.681,
      right = h - 0.22
    box(frame, (door - 0.65 - h) / 2, 1.398, 0.018, h + door - 0.65, 2.795, 0.174, wood)
    for (const sign of [-1, 1]) box(frame, door + 0.646 * sign, 1.384, 0.056, 0.083, 2.769, 0.132)
    box(charcoal, door, 0.072, 0.024, 1.29, 0.061, 0.297, metal)
    for (const d of [0.084, 0.121, 0.158]) box(0xb0aea3, door, 0.106, d, 1.216, 0.009, 0.012, metal)
    const slide = shop.leaf(1.194)
    // Recess the leaf, including its handle, behind the display sill.
    shop.fixture(0, traditional ? -0.157 : 0, 0, () => {
      if (traditional) {
        overlap(shop, door, 0.6, 2.546, -0.014, frame)
        const l = door - 0.54,
          r = door + 0.54
        boards(shop, [l, r, 0.292, 1.074], frame, 0.119, -0.019)
        sash(shop, [l, r, 1.074, 2.378], frame, i === 3 ? 0xffbc84 : 0, -0.006)
        for (const h of [1.324, 1.934]) panel(shop, [l, r, h, h + 0.039], frame, wood, 0.009)
      } else shop.pane(door, 1.334, -0.047, 1.196, 2.468)
      for (const sign of [-1, 1]) {
        box(frame, door + sign * 0.57, 1.335, -0.046, 0.064, 2.541, 0.078)
        box(frame, door, 1.334 + sign * 1.143, -0.047, 1.15, 0.217, 0.079)
      }
      box(trim, door - 0.43, 1.119, 0.049, 0.041, 0.511, 0.04, metal)
      for (const y of [0.894, 1.342]) box(trim, door - 0.43, y, 0.017, 0.037, 0.041, 0.079)
      bld.sign(offer(i), door, 1.659, 0.01, 0.65, 0.36)
    })
    slide()
    box(frame, 0, 2.71, 0.047, width, 0.342, 0.207, wood)
    box(trim, 0, 2.537, 0.147, width, 0.042, 0.054, metal)
    const sill = [0.164, 0.852, 0.377, 0.395, 0.16][i]
    box(frame, (left + right) / 2, sill / 2, 0.01, right - left, sill, 0.155, wood)
    box(trim, (left + right) / 2, sill, 0.045, right - left, 0.045, 0.165, metal)
    // Leave a real serving hatch at the sweet shop, with a raised wood sill.
    if (i === 1) {
      // A slot behind the lip keeps the moving leaf clear of the counter.
      panel(shop, [left, right, 0.862, 0.982], 0x81522d, wood, 0.145, 0.203)
      panel(shop, [-0.664, right, 0.862, 0.982], 0x81522d, wood, -0.058, 0.371)
      panel(shop, [left, -0.664, 0.862, 0.982], 0x81522d, wood, -0.258, 0.171)
      for (let j = left + 0.101; j < right; j += 0.117)
        box(0x915d31, j, 0.486, 0.084, 0.045, 0.684, 0.074, wood)
      // A low splash screen in front of the hot plates. Keep the
      // handover space between the irons and the display case open.
      sash(shop, [left, 0.581, 0.982, 1.394], frame, 0, 0.088, 0.028)
      boards(shop, [left, -1.663, 1.394, 2.538], frame, 0.101)
      boards(shop, [3.124, right, 0.982, 2.538], frame, 0.096)
      panel(shop, [-1.663, 3.124, 2.211, 2.538], frame)
      lattice(shop, [-1.663, 3.124, 2.226, 2.521], 0xb8783d, 0.124, 0.047)
      for (const u of [-1.664, 1.181, 3.137])
        panel(shop, [u - 0.035, u + 0.035, 0.982, 2.514], frame, wood, 0.133, 0.109)
      panel(shop, [-1.655, 3.134, 2.163, 2.216], trim, wood, 0.147, 0.115)
    } else if (i === 3) spiceHouse(shop, left, right, frame)
    else {
      shop.pane((left + right) / 2, 1.27 + sill / 2, 0.073, right - left, 2.537 - sill)
      const mullions = [[-0.14, 1.98], [0], [0.343], [0.039, 2.262], [-0.36, 1.58]][i]
      for (const u of mullions) box(frame, u, 1.258 + sill / 2, 0.077, 0.051, 2.519 - sill, 0.111, metal)
    }
    box(frame, 0, 3.35, 0.13, width, 1.076, 0.459, wood)
    box(charcoal, 0, 3.882, 0.237, width, 0.096, 0.728)
    box(trim, 0, 2.873, 0.28, width, 0.047, 0.307, metal)
    bld.sign(name(i), 0, 3.43, 0.367, Math.min(width - 0.28, 6.97), 0.812)
    // Backlit blade and overhanging shades signal the different workrooms.
    const blade = h - 0.335
    box(charcoal, blade, 3.282, 0.843, 0.114, 0.826, 0.926, metal)
    for (const sign of [-1, 1])
      bld.sign(badge(i), blade + sign * 0.06, 3.276, 0.856, 0.787, 0.787, (sign * Math.PI) / 2)
    if (traditional) {
      const tint = i === 1 ? 0x922e23 : 0x391814
      box(tint, 0, 2.853, 0.633, width, 0.069, 0.942, 0, 0, 0.26)
      bld.rod(0x51351f, [-h + 0.09, 2.697, 1.053], [h - 0.09, 2.697, 1.053], 0.031)
      const n = i === 1 ? 8 : 12
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * width) / n - h
        box(tint, u, 2.462, 1.065, width / n - 0.018, 0.462, 0.042, wood)
        box(trim, u, 2.273, 1.093, width / n - 0.028, 0.023, 0.01)
        if (i === 1 && j % 2 === 0) bld.sign(badge(i), u, 2.476, 1.091, 0.372, 0.372)
      }
    } else {
      box(frame, 0, 2.788, 0.514, width, 0.09, 0.744, metal)
      box(trim, 0, 2.721, 0.881, width, 0.121, 0.097)
      for (const u of [-1, 1])
        box(0xffe9bc, u * width * 0.237, 2.724, 0.724, width * 0.445, 0.03, 0.109, light)
    }
    for (let u = left + 0.4; u < right; u += 1.326) {
      if (traditional) {
        bld.rod(charcoal, [u, 2.768, -0.683], [u, 2.312, -0.683], 0.012)
        bld.pot(brass, u, 2.35, -0.683, 0.143, 0.18, 0.49, metal)
        bld.oval(0xffcc8f, u, 2.257, -0.683, 0.095, 0.056, 0.095, 0, 0, light)
      } else {
        box(charcoal, u, 2.72, -1.338, 0.225, 0.09, 1.924, metal)
        box(0xfffbdc, u, 2.659, -1.338, 0.162, 0.039, 1.731, light)
      }
    }
    tenants[i](shop)
    shop.finish(key, palette, camera, hoursSign(i))
  }
}

// Tall red screens in front of the seats, a low clear window over the
// sesame counter, and a menu inset in the rendered wall between them.
function spiceHouse(s: Store, l: number, r: number, frame: number) {
  const mid = 0.425,
    start = 1.762
  panel(s, [l, r, 0.417, 0.977], frame)
  panel(s, [l, r, 0.962, 0.992], brass, metal, 0.098)
  reveal(s, [l, mid, 0.992, 2.528], [-1.83, 0.212, 1.164, 1.94], 0x98352b, wood, charcoal)
  panel(s, [mid, start, 0.992, 2.528], 0xeecb98, 0)
  placard(s, 'tantan', 1.092, 1.723, 0.1, 0.799)
  for (const a of [mid, start]) panel(s, [a - 0.039, a + 0.039, 0.992, 2.524], frame, wood, 0.141, 0.071)
  for (let j = 0; j < 3; j++) {
    const w = (r - start) / 3,
      a = start + j * w,
      x = a + 0.5 * w
    sash(s, [a, a + w, 0.992, 2.528], frame, 0xffbc89)
    // Two courses of diamond muntins in relief.
    for (const y of [1.436, 2.08]) {
      for (const sign of [-1, 1])
        for (const direction of [-1, 1])
          s.base.box(
            frame,
            x + 0.145 * sign,
            y + 0.145 * direction,
            0.092,
            0.441,
            0.028,
            0.041,
            wood,
            0,
            0,
            (-sign * direction * Math.PI) / 4,
          )
      s.base.box(brass, x, y, 0.073, 0.096, 0.096, 0.011, metal, 0, 0, Math.PI / 4)
    }
  }
  for (const y of [1.073, 1.758, 2.421]) panel(s, [start, r, y, y + 0.032], frame, wood, 0.133, 0.071)
  paperSlips(s, 'tantan', -0.748, 2.477, 0.112, 0.112, 0.411)
}
