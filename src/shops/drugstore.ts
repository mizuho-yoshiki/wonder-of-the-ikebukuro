import * as T from 'three'
import type { World } from '../world.ts'
import {
  pharmacyEdge,
  pharmacyCorners,
  drugCarts,
  shopDepth,
  drugRuns,
  shopHalfWidth,
} from './drugPlan.ts'
import { Store, metal, satin, light, vinyl, fabric, wrapper, print } from './mesh.ts'
import { setShopLight } from './retailLight.ts'
import { footShade } from './fixtures.ts'
import { promotion } from './packaging.ts'
import { panel, pendant } from './drugSigns.ts'
import { hangingBanner, drugCart, drugRack } from './drugFixtures.ts'
export { pharmacyEdge, pharmacyId, drugstoreEdge } from './drugPlan.ts'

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
      // The rear of the right unit meets the cross-aisle at an angle.
      // Use a single narrow bay here, inside the return of the wall.
      s.fixture(-0.766, -1.686, 0, () => drugRack(s, 1.508, 1.973, 1, false))
      s.fixture(0.321, -1.686, 0, () => drugRack(s, 0.618, 1.973, 3, false))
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

// The common room continues behind the accessible front cross-aisle.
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
  for (const [x, z] of [
    [131.63, -151.8],
    [129.21, -147.64],
    [130.4, -147.15],
    [126.87, -140.98],
  ])
    outline.push(local(x, z))
  // ShapeGeometry stores unscaled metres in its native UVs. Pin them to
  // the neutral swatch so a long room never samples a neighbouring sign.
  function slab(points: T.Vector2[]) {
    const plane = new T.ShapeGeometry(new T.Shape(points))
    plane.attributes.uv.array.fill(0.5)
    return plane
  }
  const floor = slab(outline)
  b.add(floor, 0xd3cfbf, [0, 0.061, 0], [1, 1, 1], vinyl, [-Math.PI / 2, 0, 0])
  const ceiling = slab(outline.map((v) => new T.Vector2(v.x, -v.y)))
  b.add(ceiling, 0xd9d5cd, [0, 2.927, 0], [1, 1, 1], 0, [Math.PI / 2, 0, 0])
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
  // The passage behind the casters connects three openings. Keep every
  // display and clip beyond the player's clearance, including the base trim.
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
  for (let j = 0; j <= drugRuns.length; j++) {
    const left = j ? drugRuns[j - 1][1] : -shopHalfWidth
    const right = drugRuns[j]?.[0] ?? shopHalfWidth
    const x = (right + left) * 0.5
    const h = [1.852, 1.973, 1.527, 1.968][j]
    s.fixture(x, -shopDepth, 0, () => drugRack(s, right - left - 0.006, h, j))
    footShade(g, 0xd3cfbf, [x, 0.061, -shopDepth], 1.349, 0.764, vinyl)
    if (j !== 2) {
      g.box(steel, x, 2.363, -shopDepth - 0.183, 0.589, 0.382, 0.034, metal)
      g.sign(
        [promotion.cosmetics, promotion.arrival, promotion.special, promotion.household][j],
        x,
        2.363,
        -shopDepth - 0.161,
        0.562,
        0.35,
        0,
        0,
        wrapper,
      )
      for (const side of [-1, 1])
        g.box(ink, x + 0.219 * side, 2.741, -shopDepth - 0.181, 0.009, 0.37, 0.009)
    }
  }
  // Aisles, wall racks and the rise of the staircase are visible between
  // low bargain trays. No fictional upper floor or unverified doorway.
  for (const [i, [l, r, d]] of drugRuns.entries()) {
    s.fixture((l + r) / 2, -d, 0, () => drugRack(s, r - l - 0.014, [1.511, 1.129, 0.841][i], i + 2))
    for (const side of [-1, 1]) {
      const span = 2.413
      s.fixture(side < 0 ? l : r, -2.764 - span * 0.5, -side * Math.PI * 0.5, () =>
        drugRack(s, span, [1.847, 1.721, 1.551][i], i + 4, false),
      )
    }
  }
  // Tall perimeter shelves continue along the right return, set back
  // from the lateral walking line. A wing label is readable from the door.
  s.fixture(3.919, -3.592, -Math.PI / 2, () => drugRack(s, 3.076, 2.288, 5, false))
  for (let i = 0; i < 3; i++) {
    const z = -2.336 - 1.161 * i
    g.box(ink, 3.919, 2.495, z, 0.082, 0.378, 0.921)
    g.sign(
      [promotion.household, promotion.cosmetics, promotion.points][i],
      3.873,
      2.495,
      z,
      0.894,
      0.344,
      -Math.PI / 2,
      0,
      wrapper,
    )
  }
  // Suspend promotional cards above the endcaps. A wire
  // and a weighted lip keep each double-sided card aligned.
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
  for (let k = 0; k < 3; k++)
    s.fixture(-4.788 + k * 1.396, -6.83, 0, () => drugRack(s, 1.388, 2.002, k + 3, false))
  b.box(lemon, 1.46, 1.48, -6.513, 5.172, 2.911, 0.108, satin)
  b.box(lemon, -3.017, 2.707, -6.729, 4.663, 0.403, 0.178, satin)
  for (let j = 0; j < 14; j++) {
    const x = 3.756 - 0.26 * j,
      top = 0.233 + j * 0.192
    b.box(0x4f4641, x, (top + 0.061) / 2, -5.783, 0.262, top - 0.061, 1.086)
    g.box(0xaca8a6, x, top, -5.781, 0.292, 0.029, 1.093, metal)
    if (j < 10) g.box(ink, x, top + 0.455, -5.248, 0.027, 0.931, 0.031, metal)
  }
  b.rod(ink, [3.874, 1.087, -5.245], [1.403, 2.91, -5.245], 0.043, metal, 8)
  b.rod(ink, [3.874, 0.279, -5.235], [0.326, 2.9, -5.235], 0.055, metal, 8)
  b.rod(ink, [3.874, 1.087, -6.249], [1.403, 2.91, -6.249], 0.037, metal, 8)
  g.sign(panel(5), 2.913, 2.283, -6.434, 0.782, 0.963)
  g.sign(panel(1), -0.593, 2.147, -6.434, 0.659, 0.806)
}
