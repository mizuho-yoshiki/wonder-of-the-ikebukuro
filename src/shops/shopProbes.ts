import { gateYaw, stationAt, west } from '../west.ts'
import { bearing, front } from '../nishiike.ts'

// Camera [x, z, heading] at pavement-level windows. The two 90-degree
// halves are packed side-by-side, daylight above night. Index by the
// frontage, never by the nearest building across the street.
export const shopProbes: [number, number, number][] = [
  [42.86, -44.58, -1.564],
  [42.85, -33.38, -1.577],
  [42.88, -21.77, -1.574],
  [...west(-34.61, 6.45), Math.PI - (gateYaw + Math.atan2(8.5, -0.1))],
]
export const shopProbeKeys: Record<string, number> = {
  tea: 0,
  sushi: 0,
  izakaya: 1,
  mart: 1,
  ramen: 2,
  matsukiyo: 3,
}

// Separate map for the station windows. This lets the existing captures
// stay cached. A folded return uses the procedural sky beyond the 180° arc.
export const westProbes: [number, number, number][] = [
  [39.65, 40.57, -1.668],
  [61.81, 49.324, 3.024],
  [76.118, 47.692, 3.024],
  [...front(-8.34, 0.422), Math.PI - bearing],
  [...front(7.13, 0.422), Math.PI - bearing],
  [...stationAt(-15.37, -1.172), Math.PI - gateYaw],
  [...stationAt(28.34, 0.427), Math.PI - gateYaw],
  [97.029, -54.185, -Math.PI / 2 - 0.041],
]
const westKeys: Record<string, number> = {
  soya: 0,
  meet: 0,
  salon: 1,
  hall: 1,
  clothing: 2,
  bank: 3,
  cellar: 4,
  directory: 4,
  northGate: 5,
  tobu: 6,
  accessories: 7,
}

// Only the same frontage can use an offset probe. The generic fictional
// pharmacy on the other side of the park shares opening hours, not a view.
export function probeFor(key: string, origin?: { x: number; z: number }) {
  const office = westKeys[key]
  const id = office === undefined ? (shopProbeKeys[key] ?? -1) : shopProbes.length + office
  if (id < 0 || !origin) return id
  const [x, z] = shopProbes[id] ?? westProbes[office]
  return Math.hypot(origin.x - x, origin.z - z) <= 10 ? id : -1
}
