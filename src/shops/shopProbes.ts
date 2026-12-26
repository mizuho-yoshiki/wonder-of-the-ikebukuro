import { gateYaw, west } from '../west.ts'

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

// Only the same frontage can use an offset probe. The generic fictional
// pharmacy on the other side of the park shares opening hours, not a view.
export function probeFor(key: string, origin?: { x: number; z: number }) {
  const id = shopProbeKeys[key] ?? -1
  if (id < 0 || !origin) return id
  const [x, z] = shopProbes[id]
  return Math.hypot(origin.x - x, origin.z - z) <= 10 ? id : -1
}
