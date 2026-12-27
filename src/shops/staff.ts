import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds.ts'
import { elevation } from '../pavement.ts'
import { commuteLeg, type InView } from '../commuting.ts'
import { northSites } from './northSites.ts'
import { southSites } from './southSites.ts'

type Staff = [string, number, number, number, string]
// Counter positions in the same local frame as the shop model.
export const workers: Staff[] = [
  ['gyoza', -0.688, -2.949, 12, '#eee3cd'],
  ['rice', -0.923, -0.978, 11, '#f2e7ce'],
  ['flowers', 0.886, -1.637, 17, '#ddd6c1'],
  ['izakaya', 1.6, -3.236, 8, '#e3e1d9'],
  ['ramen', 0.682, -2.69, 4, '#c9d4df'],
  ['charcoal', -0.81, -2.91, 4, '#dfdad5'],
  ['records', 0.95, -2.89, 12, '#526556'],
  ['noodles', 0.45, -2.91, 17, '#d3c2b8'],
  ['books', -0.38, -2.71, 5, '#e9ceaa'],
  ['bakery', -0.43, -2.704, 17, '#e3dbce'],
  ['bottles', -0.42, -2.74, 6, '#414d5a'],
  // The two registers are 1.435 m apart on the same wall. Coordinates
  // here are measured from two different halves of the 10.686 m frontage.
  ['tea', -1.542, -3.542, 12, '#3a795e'],
  ['sushi', -6.885, -4.977, 11, '#3a795e'],
  ['produce', 0.567, -2.481, 6, '#507351'],
  ['soba', 0.39, -2.496, 5, '#e2decc'],
  ['mart', -1.447, -2.82, 6, '#448f80'],
  ['skewers', 0.44, -2.38, 11, '#242a32'],
  ['wok', 0.309, -2.372, 8, '#f3ebe2'],
  ['patisserie', 0.81, -2.421, 6, '#e2d3b5'],
  ['pottery', 0.71, -2.42, 12, '#395d65'],
  ['pharmacy', 0.574, -2.396, 5, '#efece8'],
  ['curry', 0.584, -2.391, 17, '#9b4f27'],
  ...[...northSites, ...southSites].map<Staff>(({ key, worker }) => [key, ...worker]),
]

// A reversible walk from the counter around its end to the street. Local
// coordinates keep the door crossing aligned even on a rotated frontage.
const doors: Record<string, number> = {
  skewers: -1.14,
  wok: -1.14,
  patisserie: -1.14,
  pottery: -1.14,
  pharmacy: -1.14,
  curry: -1.14,
  produce: -1.638,
  soba: -1.638,
  izakaya: 0.33,
  ramen: 0.77,
  gyoza: 0.54,
  rice: 1.18,
  flowers: -0.38,
  records: -1.185,
  noodles: -1.185,
  charcoal: -1.185,
}
export function shiftRoute(key: string, shop: T.Object3D, x: number, z: number) {
  const north = northSites.find((site) => site.key === key)
  const south = southSites.find((site) => site.key === key)
  const u = shop.userData.streetDoor ?? north?.door ?? south?.door ?? doors[key] ?? 0
  const lane = u === -1.185
  const arcade = ['bottles', 'bakery', 'books'].includes(key)
  const side = key === 'ramen' ? 1.825 : lane ? -2.39 : arcade ? -1.471 : u
  const checkout = key === 'tea' || key === 'sushi'
  const points = [
    [1, x, z],
    [0.93, x, z],
    // Go around the inner end of the tills, then down the centre aisle.
    ...(checkout
      ? [
          [0.86, x, -6.71],
          [0.74, u, -6.71],
        ]
      : [[0.74, side, z]]),
    // Turn before the glazed cases, then follow the centre of the aisle.
    ...(arcade
      ? [
          [0.645, side, -1.482],
          [0.572, u, -1.482],
        ]
      : [[0.614, side, -0.53]]),
    [0.534, u, -0.44],
    [0.408, u, 1.12],
    [0.363, u + 0.25, 1.45],
    [0.159, u + 0.25, 1.45],
  ]
  return { checkout, north, south, points }
}

export function shiftWalk(
  key: string,
  shop: T.Object3D,
  x: number,
  z: number,
  world: World,
  sees: InView,
) {
  const route = shiftRoute(key, shop, x, z)
  const { checkout, north, south } = route
  const points = route.points.map(([k, a, b]) => ({
    k,
    p: new T.Vector3(a, b < 0 ? 0.08 : 0.028, b).applyQuaternion(shop.quaternion).add(shop.position),
  }))
  const facing = shop.rotation.y
  const working = facing + (checkout ? -Math.PI / 2 : Math.PI)
  let last = 1,
    walk = 0,
    power = 0,
    yaw = working
  const pos = new T.Vector3()

  const foot = points.at(-1)!.p
  const anchor: Point = [foot.x, foot.z]
  const zLine =
    foot.z < -90 ? -110.6 : foot.z < -62 ? -69.63 : foot.z > 18 ? 25.22 : foot.z > 0 ? 4.62 : -15.55
  const goals: Point[] = south
    ? south.pavement
    : north
      ? [
          [36.3, -109],
          [36.3, -148],
        ]
      : foot.x < 44 && foot.z > -62
        ? [
            [40.4, Math.min(16, foot.z + 19)],
            [40.4, Math.max(-54, foot.z - 19)],
          ]
        : [
            [foot.x + 18, zLine],
            [foot.x - 18, zLine],
          ]
  const leg = commuteLeg(world, anchor, goals, sees)
  let outside = false,
    waitingInside = false
  return (p: number, opening: boolean, t: number, dt: number, reset = false) => {
    if (reset) {
      leg.reset()
      outside = p <= 0.159
      waitingInside = false
      last = p
      power = 0
      return { pos, yaw, power, walk, alpha: 0 }
    }
    if (p >= 0.93) waitingInside = false
    if (p <= 0.159 && !outside && !waitingInside) {
      outside = true
      if (last < 0.22) leg.leave()
    }
    let alpha = 1
    let angle: number | null = null
    let moved = 0
    if (outside && p <= 0.159 && !waitingInside) {
      if (opening && !leg.isLive() && !leg.approach()) {
        // Both ends of the street are in frame. The lowered opaque shutter
        // is the only safe entrance. Start the shift inside, behind it.
        waitingInside = true
      }
      if (!waitingInside) {
        const a = leg.step(opening, dt, 1.54)
        if (opening && !a.home) world.business.holdForArrival(key)
        alpha = Number(a.live)
        moved = a.d
        angle = a.angle
        pos.set(a.point[0], elevation(...a.point) + 0.028, a.point[1])
      }
    }
    if (p > 0.159 || waitingInside) {
      outside = false
      const value = waitingInside ? 1 : p
      let n = 1
      while (n < points.length - 1 && points[n].k > value) n++
      const a = points[n - 1],
        b = points[n]
      pos.lerpVectors(a.p, b.p, (value - a.k) / (b.k - a.k))
      if (!waitingInside && Math.abs(last - p) < 0.06 && a.p.distanceTo(b.p) > 0.04) {
        moved = (Math.abs(last - p) / Math.abs(b.k - a.k)) * a.p.distanceTo(b.p)
        if (moved) angle = Math.atan2(b.p.x - a.p.x, b.p.z - a.p.z) + (opening ? 0 : Math.PI)
      }
      if (waitingInside && !opening && p === 0) {
        alpha = 0
        waitingInside = false
        outside = true
      }
    }
    last = p
    walk += moved * 4.3
    power += (Number(moved > 0) - power) * (1 - Math.exp(-dt * 11))
    const goal =
      angle ??
      (outside && p < 0.159 ? yaw : p < 0.37 && !waitingInside ? facing : working + 0.19 * Math.sin(t))
    yaw += Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw)) * (1 - Math.exp(-dt * 11))
    return { pos, yaw, power, walk, alpha }
  }
}
