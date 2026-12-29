import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds.ts'
import { elevation } from '../pavement.ts'
import { Store, materials, wood, metal, light, tile } from './mesh.ts'
import { name, badge, offer, hoursSign, southSigns } from './southSigns.ts'
import { southSites } from './southSites.ts'
import { film } from './southInteriors.ts'

const charcoal = 0x252425

export function southShops(w: World, camera: T.Camera) {
  const palette = materials(w, southSigns(w.mobile))
  return (i: number, a: Point, b: Point) => {
    const { door, key } = southSites[i]
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]),
      h = width / 2
    const shop = new Store(
      w,
      new T.Vector3(x, elevation(x, z), z),
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
      width,
      243,
    )
    const bld = shop.base,
      box = bld.box.bind(bld)
    const frame = 0x333635,
      wall = 0xb0aaa0,
      floor = 0x5c5045,
      trim = 0xf0bd44
    box(floor, 0, -0.028, -1.67, width, 0.193, 3.64, tile)
    box(charcoal, 0, 2.84, -1.52, width, 0.18, 3.46)
    box(wall, 0, 1.4, -3.36, width, 2.89, 0.148, tile)
    box(charcoal, 0, 0.151, -3.24, width, 0.167, 0.121)
    for (const sign of [-1, 1]) {
      const side = sign * h
      box(wall, side - sign * 0.063, 1.406, -1.658, 0.125, 2.878, 3.537, tile)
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
    shop.fixture(0, 0, 0, () => {
      shop.pane(door, 1.334, -0.047, 1.196, 2.468)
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
    const sill = 0.377
    box(frame, (left + right) / 2, sill / 2, 0.01, right - left, sill, 0.155, wood)
    box(trim, (left + right) / 2, sill, 0.045, right - left, 0.045, 0.165, metal)
    shop.pane((left + right) / 2, 1.27 + sill / 2, 0.073, right - left, 2.537 - sill)
    box(frame, 0.343, 1.258 + sill / 2, 0.077, 0.051, 2.519 - sill, 0.111, metal)
    box(frame, 0, 3.35, 0.13, width, 1.076, 0.459, wood)
    box(charcoal, 0, 3.882, 0.237, width, 0.096, 0.728)
    box(trim, 0, 2.873, 0.28, width, 0.047, 0.307, metal)
    bld.sign(name(i), 0, 3.43, 0.367, Math.min(width - 0.28, 6.97), 0.812)
    // Backlit blade and overhanging shades signal the different workrooms.
    const blade = h - 0.335
    box(charcoal, blade, 3.282, 0.843, 0.114, 0.826, 0.926, metal)
    for (const sign of [-1, 1])
      bld.sign(badge(i), blade + sign * 0.06, 3.276, 0.856, 0.787, 0.787, (sign * Math.PI) / 2)
    box(frame, 0, 2.788, 0.514, width, 0.09, 0.744, metal)
    box(trim, 0, 2.721, 0.881, width, 0.121, 0.097)
    for (const u of [-1, 1])
      box(0xffe9bc, u * width * 0.237, 2.724, 0.724, width * 0.445, 0.03, 0.109, light)
    for (let u = left + 0.4; u < right; u += 1.326) {
      box(charcoal, u, 2.72, -1.338, 0.225, 0.09, 1.924, metal)
      box(0xfffbdc, u, 2.659, -1.338, 0.162, 0.039, 1.731, light)
    }
    film(shop)
    shop.finish(key, palette, camera, hoursSign(i))
  }
}
