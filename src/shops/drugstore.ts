import * as T from 'three'
import type { World } from '../world.ts'
import {
  pharmacyEdge,
  pharmacyCorners,
  pharmacyRear,
  drugCarts,
  islandFront,
  islandBack,
  islandWidth,
  pharmacyStair,
} from './drugPlan.ts'
import { Store, metal, satin, light, vinyl, fabric, wrapper, print } from './mesh.ts'
import { setShopLight } from './retailLight.ts'
import { footShade } from './fixtures.ts'
import { promotion } from './packaging.ts'
import { panel, pendant, stairGuide } from './drugSigns.ts'
import { hangingBanner, drugCart, drugRack } from './drugFixtures.ts'
export { pharmacyEdge, pharmacyId, drugstoreEdge } from './drugPlan.ts'

const shopCeiling = 2.927
const steel = 0x878584,
  ink = 0x292a2e,
  lemon = 0xffdf16,
  cream = 0xf6f4e8
export function pharmacyShop(world: World, tex: T.Texture) {
  const groups = pharmacyCorners.slice(1).map((_, j) => {
    const { origin, yaw, width } = pharmacyEdge(j)
    const s = new Store(world, origin, yaw, width, 7143 + 319 * j)
    const { base: b, goods: g } = s
    const h = width / 2
    // Open across the full frontage. No glazing or door furniture behind
    // the displays. The store trades through the night.
    b.box(ink, 0, 3.012, -0.167, width, 0.195, 0.515, metal)
    b.box(steel, 0, 2.941, 0.052, width, 0.096, 0.076, metal)
    b.box(0xfffed7, 0, 2.928, 0.117, width, 0.031, 0.037, light)
    b.box(steel, 0, 0.034, -0.022, width, 0.054, 0.046, metal)
    if (j === 0) {
      drugstoreRoom(s)
      for (const side of [-1, 1]) {
        const u = side * (h - 0.199)
        b.box(0x636263, u, 1.496, -0.262, 0.398, 2.922, 0.567)
        b.box(0x898688, u, 0.184, -0.262, 0.409, 0.248, 0.598, metal)
        b.box(0x525054, u, 1.94, 0.024, 0.386, 0.012, 0.013)
        g.sign(panel(side > 0 ? 0 : 4), u, 1.473, 0.037, 0.313, 0.443)
      }
      for (const [i, [x, w, height]] of drugCarts.entries()) {
        s.fixture(x, 0, 0, () => drugCart(s, w, height, i))
        footShade(s.goods, 0xd3cfbf, [x, 0.061, -0.364], w * 1.52, 0.721, vinyl)
      }
      hangingBanner(s, 0.301, 4.094, 1)
      // Small promotional flags at the inside jambs, outside the walking line.
      for (const side of [-1, 1]) {
        const z = -1.28
        b.box(0xe7e1cf, side * 4.036, 1.332, z, 0.177, 2.647, 1.491, metal)
        for (let i = 0; i < 2; i++)
          g.sign(
            panel((side > 0 ? 1 : 3) + i),
            side * 3.943,
            1.449,
            z - 0.353 + 0.692 * i,
            0.646,
            0.824,
            -side * Math.PI * 0.5,
          )
      }
    } else if (j === 1) {
      b.box(0x4b4b4e, h - 0.128, 1.535, -0.24, 0.25, 3.021, 0.561)
      b.box(lemon, -h + 0.116, 1.515, -0.264, 0.246, 2.954, 0.561)
      hangingBanner(s, -0.048, 3.236, 0)
      for (const [i, x] of [-1.039, 1.062].entries())
        s.fixture(x, -0.015, 0, () => drugCart(s, 0.892, i === 1 ? 1.741 : 1.836, 4 + i))
      s.fixture(0, -0.134, 0, () => drugRack(s, 1.105, 1.279, 3, false))
      // The corner display is served from the return of the left aisle.
    } else {
      // Yellow corner return. End the fixtures at a solid service wall,
      // as seen on the left of the post-refit photograph.
      b.box(lemon, 0, 1.525, -0.213, width, 3.015, 0.471)
      for (let i = 1; i < 5; i++)
        b.box(0xba9521, -h + (i * width) / 5, 1.522, 0.026, 0.011, 2.921, 0.013)
      b.box(ink, 0, 0.167, -0.036, width, 0.224, 0.14, metal)
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 0.889
        g.box(0xe6d6ac, x, 1.617, 0.04, 0.779, 1.006, 0.024)
        g.sign(panel(2 + i), x, 1.614, 0.056, 0.761, 0.976)
        s.small.box(steel, x, 2.123, 0.049, 0.813, 0.023, 0.022, metal)
      }
    }
    const { g: group, rig, update } = s.display('matsukiyo', tex)
    group.name = 'station/drugstore/' + j
    world.scene.add(group)
    return { g: group, rig, update }
  })
  world.tick(() => {
    const light = world.business.light('matsukiyo')
    for (const { rig, update } of groups) {
      setShopLight(rig.phase, world, light)
      update(world.walker)
    }
  })
  return groups
}

// All three shopfronts overlook a single room. Keep its internal paths
// continuous even though the player stays on the pavement.
function drugstoreRoom(s: Store) {
  const { base: b, goods: g, small: f } = s
  const local = (x: number, z: number) => {
    const p = new T.Vector3(x, 0, z).sub(s.origin).applyAxisAngle(new T.Vector3(0, 1, 0), -s.yaw)
    return new T.Vector2(p.x, -p.z)
  }
  const outline = pharmacyCorners.map((_, j) => {
    const i = Math.min(j, 2)
    const { origin, width, yaw } = pharmacyEdge(i)
    const u = width * (j < 3 ? 0.5 : -0.5)
    return local(origin.x + Math.cos(yaw) * u, origin.z - Math.sin(yaw) * u)
  })
  // Continue around the unglazed sides of the survey polygon.
  for (const [x, z] of pharmacyRear) outline.push(local(x, z))
  // ShapeGeometry stores unscaled metres in its native UVs. Pin them to
  // the neutral swatch so a long room never samples a neighbouring sign.
  function slab(points: T.Vector2[], opening?: T.Vector2[]) {
    const shape = new T.Shape(points)
    if (opening) shape.holes.push(new T.Path(opening))
    const plane = new T.ShapeGeometry(shape)
    plane.attributes.uv.array.fill(0.5)
    return plane
  }
  const floor = slab(outline)
  b.add(floor, 0xd3cfbf, [0, 0.061, 0], [1, 1, 1], vinyl, [-Math.PI / 2, 0, 0])
  const { foot, front, width, tread, steps } = pharmacyStair
  const left = foot - steps * tread - 0.4
  const ceiling = slab(
    outline.map((v) => new T.Vector2(v.x, -v.y)),
    [
      new T.Vector2(left, -front + 0.08),
      new T.Vector2(foot, -front + 0.08),
      new T.Vector2(foot, -front - width),
      new T.Vector2(left, -front - width),
    ],
  )
  b.add(ceiling, 0xd9d5cd, [0, shopCeiling, 0], [1, 1, 1], 0, [Math.PI / 2, 0, 0])
  for (let i = 3; i < outline.length; i++) {
    const a = outline[i],
      p = outline[(i + 1) % outline.length]
    b.box(
      0xb1a995,
      (a.x + p.x) * 0.5,
      1.496,
      -(a.y + p.y) * 0.5,
      a.distanceTo(p),
      2.892,
      0.078,
      0,
      Math.atan2(p.y - a.y, p.x - a.x),
    )
  }
  // Black mats between the front displays mark the three open bays.
  const mat = 0x444342
  for (const [u, w] of [
    [-2.492, 1.031],
    [-0.299, 1.481],
    [2.099, 1.344],
  ]) {
    b.box(mat, u, 0.065, -0.361, w, 0.008, 0.67, fabric)
    for (let i = 0; i < 13; i++) f.box(0x625f54, u, 0.07, -0.06 - i * 0.05, w - 0.039, 0.002, 0.014)
  }
  for (let i = 0; i < 6; i++) {
    const x = 3.551 - i * 1.723
    for (let k = 0; k < 4; k++) {
      const z = -1.071 - k * 1.828 - (i > 4 ? 0.945 : 0)
      if (x > left - 0.14 && x < foot + 0.14 && -z + 0.86 > front - 0.08) continue
      b.box(steel, x, 2.883, z, 0.216, 0.077, 1.706, metal)
      for (const side of [-1, 1]) b.box(0xfffee8, x + side * 0.054, 2.832, z, 0.09, 0.029, 1.662, light)
    }
  }
  // Two yellow discs visible just beyond the gap between the awnings
  // in the 2024 photograph. Both faces use one small printed swatch.
  const disc = new T.CircleGeometry(0.181, s.base.mobile ? 16 : 32)
  for (const [x, z, turn] of [
    [-2.747, -1.378, 0.218],
    [-2.302, -1.491, -0.463],
  ]) {
    g.box(ink, x, 2.761, z, 0.008, 0.327, 0.008, metal)
    for (const face of [0, Math.PI])
      g.add(disc, 0xffffff, [x, 2.445, z], [1, 1, 1], print, [0, turn + face, 0], pendant)
  }
  // Endcaps belong to the islands, never to the gap between islands.
  // The rightmost cart lines up with a wall rack, leaving the stair approach clear.
  for (const [j, [x]] of drugCarts.entries()) {
    const wall = j === drugCarts.length - 1
    const u = wall ? 3.708 : x
    const h = [1.861, 1.742, 1.497, 2.073][j]
    const start = islandFront + 0.404
    const span = islandBack - start
    s.fixture(u, -islandFront, 0, () => drugRack(s, islandWidth, h, j))
    footShade(g, 0xd3cfbf, [u, 0.061, -islandFront], 1.159, 0.641, vinyl)
    for (const side of [-1, 1]) {
      if (wall && side === 1) continue
      s.fixture(u + (side * islandWidth) / 2, -(start + span / 2), (side * Math.PI) / 2, () =>
        drugRack(s, span, h, j + 3 + side, false),
      )
    }
    if (j !== 2) {
      const z = -islandFront - 0.184
      g.box(steel, u, 2.363, z, 0.589, 0.382, 0.034, metal)
      g.sign(
        [promotion.cosmetics, promotion.arrival, promotion.special, promotion.household][j],
        u,
        2.363,
        z + 0.021,
        0.562,
        0.35,
        0,
        0,
        wrapper,
      )
      for (const side of [-1, 1]) g.box(ink, u + 0.219 * side, 2.741, z, 0.009, 0.37, 0.009)
    }
  }
  // Keep the rear aisle clear at eye level and underfoot.
  for (const [idx, x] of [-2.25, 0.391, 3.326].entries()) {
    const z = -4.422 + idx * 0.18
    const y = 2.34 + (idx % 2) * 0.173
    const yaw = [0.096, -0.119, -0.32][idx]
    s.fixture(x, z, yaw, () => {
      for (const side of [-1, 1]) {
        g.box(steel, 0.145 * side, (2.88 + y + 0.211) / 2, 0, 0.006, 2.88 - y - 0.211, 0.008, metal)
        g.sign(panel([4, 2, 0][idx]), 0, y, side * 0.004, 0.401, 0.488, side === 1 ? 0 : Math.PI)
      }
      g.box(cream, 0, y, 0, 0.408, 0.496, 0.006)
      for (const edge of [-1, 1]) g.box(steel, 0, y + edge * 0.247, 0, 0.422, 0.015, 0.013, metal)
    })
  }
  // Attach the stock to the rear and right walls, away from the landing.
  for (let k = 0; k < 3; k++)
    s.fixture(-4.891 + k * 1.087, -6.791, 0, () => drugRack(s, 1.079, 2.002, k + 3, false))
  b.box(lemon, -3.799, 2.51, -6.922, 3.346, 0.91, 0.168, satin)
  b.box(cream, 4.17, 1.493, -4.394, 0.109, 2.873, 4.88)
  b.box(ink, 4.104, 0.14, -5.448, 0.033, 0.157, 2.796, metal)
  // The last bay faces into the open landing, clear of the bottom tread.
  g.sign(panel(1), 4.094, 1.768, -5.104, 0.741, 0.927, -Math.PI / 2)
  salesFloorStair(s, left)
}

// Up to the left as seen from the street. The handrails terminate at the
// bottom riser so shoppers can turn straight onto it from the landing.
function salesFloorStair(s: Store, left: number) {
  const { base: b, goods: g } = s
  const { foot, front, width, steps, tread, rise } = pharmacyStair
  const mid = -front - width / 2,
    floor = 0.061
  const rear = -front - width
  b.box(lemon, (left + 4.17) / 2, 1.494, rear - 0.066, 4.17 - left, 2.866, 0.132, satin)
  b.box(0xa58c36, left - 0.028, 1.493, mid, 0.054, 2.88, width + 0.16)
  // The one-storey shop box ends around the stairwell. Continue its walls
  // to a higher soffit, leaving the entire flight and upper landing clear.
  const landing = floor + steps * rise
  const head = landing + 2.61
  const exit = foot - tread * steps
  const edgeX = exit - 1.4
  const span = foot - edgeX
  const centre = (edgeX + foot) / 2
  const wallHeight = head - shopCeiling
  const wallY = head - wallHeight / 2
  b.box(0x635d57, centre, head + 0.054, mid, span, 0.108, width + 0.24)
  b.box(lemon, centre, wallY, rear - 0.067, span, wallHeight, 0.128)
  b.box(cream, centre, wallY, -front + 0.134, span, wallHeight, 0.108)
  b.box(0x81776c, foot + 0.05, wallY, mid, 0.1, wallHeight, width + 0.16)
  b.box(0xb7a47a, edgeX - 0.05, wallY, mid, 0.1, wallHeight, width + 0.16)
  const underside = shopCeiling + 0.005
  b.box(
    0xaaa092,
    exit - 0.7,
    (landing + underside) / 2,
    mid,
    1.4,
    landing - underside,
    width + 0.16,
  )
  b.box(0xfff8dd, centre, head - 0.032, mid, 1.57, 0.063, 0.136, light)
  for (let j = 0; j < steps; j++) {
    const x = foot - tread * (j + 0.5)
    const h = (j + 1) * rise
    b.box(0x585453, x, floor + (h - 0.024) / 2, mid, tread, h - 0.024, width)
    g.box(0xc4bfab, x + 0.005, floor + h - 0.012, mid, tread + 0.01, 0.024, width, metal)
    g.box(0x302e2d, x + tread / 2 - 0.021, floor + h + 0.001, mid, 0.042, 0.002, width)
  }
  // Both handrails rise with the flight all the way to the upper landing.
  const start = foot - tread / 2
  const height = floor + rise + 0.871
  const end = start - (steps - 1) * tread
  const top = landing + 0.871
  const edge = -front + 0.031
  b.rod(ink, [start, height, edge], [end, top, edge], 0.038, metal, 10)
  b.rod(ink, [start, height, rear + 0.093], [end, top, rear + 0.093], 0.033, metal, 8)
  for (let j = 0; j < steps; j++) {
    const x = start - j * tread,
      y = floor + (j + 1) * rise
    g.box(ink, x, y + 0.871 / 2, edge, j % 3 === 0 ? 0.035 : 0.019, 0.871, 0.035, metal)
    g.box(ink, x, y - 0.009, edge - 0.023, 0.048, 0.046, 0.078, metal)
    if (j % 3 === 0) {
      g.rod(ink, [x, height + j * rise, rear], [x, height + j * rise, rear + 0.093], 0.014, metal)
    }
  }
  g.box(ink, 3.302, 1.789, rear + 0.025, 0.728, 1.116, 0.05, metal)
  g.sign(stairGuide, 3.302, 1.789, rear + 0.052, 0.716, 1.104)
  b.box(ink, (foot + 4.115) / 2, floor + 0.073, rear + 0.015, 4.115 - foot, 0.146, 0.028, metal)
  // Shallow, flush storage panels under the high end. Nothing stands in the aisle.
  for (const side of [-1, 1]) {
    const x = -1.004 + side * 0.279
    b.box(0x6b6560, x, 1.016, -front + 0.012, 0.545, 1.734, 0.022, satin)
    g.box(steel, x - side * 0.218, 0.911, -front + 0.044, 0.022, 0.204, 0.031, metal)
    for (let line = 0; line < 4; line++)
      g.box(0x3a3937, x, 0.228 + 0.04 * line, -front + 0.024, 0.319, 0.012, 0.002)
  }
  g.sign(panel(3), -0.725, 1.427, -front + 0.027, 0.354, 0.443)
}
