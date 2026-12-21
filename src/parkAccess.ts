import type { Bounds, Point } from './bounds.ts'

// The stands belong at the plaza edge, behind the tactile fork, not beside
// the road railing. Spacing and the last return are estimates from the
// park plan and the station-side view towards GLOBAL RING.
export const parkPosts: Point[] = [
  ...Array.from({ length: 11 }, (_, i): Point => [2.05 + 2.1 * i, -30.84]),
  [24.53, -29.36],
]

// Leave the station path (x=16) and the map-to-fountain diagonal open.
export const parkStands = [1, 2, 3, 4, 10].map((i) => {
  const [x, z] = parkPosts[i],
    [u, v] = parkPosts[i + 1]
  return {
    x: (x + u) / 2,
    z: (z + v) / 2,
    yaw: Math.atan2(z - v, u - x),
    width: Math.hypot(u - x, v - z) * 0.7,
  }
})

export function parkAccessBounds(w: Bounds) {
  for (const [x, z] of parkPosts) w.disc(x, z, 0.065)
  for (const { x, z, yaw, width } of parkStands) w.box(x, z, width, 0.45, yaw)
}
