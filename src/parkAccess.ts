import type { Bounds, Point } from './bounds.ts'

// Sheet 1, 2019 GLOBAL RING site plan. Local metres from the fountain.
// The dark centres on the inside of the boundary form FOUR runs. Use
// endpoints and counts, not a row parallel to the edge of a photograph.
// Each bend is a single socket shared by the two adjacent runs.
export const parkEdges: { key: string; end: Point; intervals: number }[] = [
  { key: 'theatre', end: [-12.721, -30.301], intervals: 25 },
  { key: 'promenade', end: [22.885, -29.763], intervals: 18 },
  { key: 'corner', end: [28.158, -24.431], intervals: 4 },
  { key: 'cafe', end: [28.236, -9.858], intervals: 8 },
  { key: 'cafeEnd', end: [28.251, -7.86], intervals: 1 },
]
export const parkPosts: Point[] = [[-29.85, 16.673]]
for (const {
  end: [x, z],
  intervals,
} of parkEdges) {
  const [u, v] = parkPosts.at(-1)!
  for (let i = 1; i <= intervals; i++)
    parkPosts.push([u + ((x - u) * i) / intervals, v + ((z - v) * i) / intervals])
}

// Removable stands. The gap along the chamfer faces the stage. Keep
// the tactile fork, station path and the map-to-fountain diagonal free.
export const parkStands = [25, 35, 36, 37, 38, 45, 46, 47, 49].map((i) => {
  const [x, z] = parkPosts[i],
    [u, v] = parkPosts[i + 1]
  return {
    x: (x + u) / 2,
    z: (z + v) / 2,
    yaw: Math.atan2(z - v, u - x),
    width: Math.hypot(u - x, v - z) * 0.73,
  }
})

export function parkAccessBounds(w: Bounds) {
  for (const [x, z] of parkPosts) w.disc(x, z, 0.065)
  for (const { x, z, yaw, width } of parkStands) w.box(x, z, width, 0.45, yaw)
}
