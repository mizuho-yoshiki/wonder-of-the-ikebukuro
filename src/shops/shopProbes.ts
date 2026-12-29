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
// Views from the two arcs and the two short end walls of GLOBAL RING CAFÉ.
export const ringProbes: [number, number, number][] = [
  [18.15, -2.25, -1.694],
  [17.73, 5.93, -1.247],
  [20, -5.53, -0.251],
  [17.66, 10.88, 2.627],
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

// A separate local reflection for each side of a narrow lane. Measured
// 70 cm in front of each signed bay, looking out along its local +Z.
// Keep pairs together. Each consecutive pair occupies one atlas row.
const dining: Record<string, [number, number, number]> = {
  charcoal: [59.6174, -17.4222, 3.09],
  records: [65.8599, -17.7447, 3.09],
  noodles: [72.1024, -18.0672, 3.09],
  soba: [78.3449, -18.3897, 3.09],
  gyoza: [42.891, -8.0623, -1.6247],
  rice: [42.9604, -1.7869, -1.6038],
  bakery: [65.692, -13.8612, -0.0377],
  bottles: [78.6053, -14.3478, -0.0377],
  skewers: [56.0078, -13.7793, -0.0461],
  wok: [53.7672, -17.3752, 3.117],
  curry: [52.9898, -112.3252, 3.1205],
  patisserie: [58.424, 7.1709, -0.0515],
  restaurant: [8.029, -70.7577, -3.0543],
  parlor: [38.9252, -125.5853, -1.5919],
  tsukemen: [33.7049, -127.8154, 1.5844],
  belgaube: [-77.2603, -23.5636, 0.3828],
}
// Preserve the last cell (17) in the nine paired rows of the original
// baked sheet. Retired stores occupy 15 and 16. These cannot be sampled.
export const foodProbes = Object.values(dining)
export const foodKeys = Object.keys(dining)
export const foodSlots = [...foodKeys]
foodSlots.splice(15, 0, '', '')
export const foodFrames = foodSlots.map((name) => dining[name] ?? null)

// Only the same frontage can use an offset probe. The generic fictional
// pharmacy on the other side of the park shares opening hours, not a view.
export function probeFor(key: string, origin?: { x: number; z: number }) {
  const food = foodKeys.indexOf(key)
  if (food >= 0) {
    const [x, z] = foodProbes[food]
    return !origin || Math.hypot(origin.x - x, origin.z - z) < 2
      ? shopProbes.length + westProbes.length + food
      : -1
  }
  const office = westKeys[key]
  const id = office === undefined ? (shopProbeKeys[key] ?? -1) : shopProbes.length + office
  if (id < 0 || !origin) return id
  const [x, z] = shopProbes[id] ?? westProbes[office]
  return Math.hypot(origin.x - x, origin.z - z) <= 10 ? id : -1
}
