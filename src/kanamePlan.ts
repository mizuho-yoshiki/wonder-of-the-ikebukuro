import type { Point } from './bounds.ts'

// Keep the old arm numbers and saves stable. There is NO second zebra on
// the east arm of the fork. Its stop bar and overhead signals face traffic
// coming from the five-way. The short lane by Kishino has paint only.
export const firstFork = 17
export const kanameCrossings: [Point, Point][] = [
  [
    [-185.01, -197.99],
    [-189.45, -182.72],
  ],
  [
    [-181.63, -174.15],
    [-169.41, -169.92],
  ],
  [
    [-165.37, -168.41],
    [-158.07, -168.09],
  ],
  [
    [-135.78, -187.64],
    [-127.82, -187.13],
  ],
]
export const kanameWidths = [4.19, 3.82, 3.25, 3.18]
export const kanameMasts: [Point, Point][] = [
  [
    [-182.3, -198.92],
    [-186.66, -182.27],
  ],
  [
    [-181.45, -176.63],
    [-171.57, -167.94],
  ],
  [
    [-165.01, -166.05],
    [-157.96, -170.26],
  ],
]
// The stop bar facing the junction has no crosswalk. Traffic and
// asphalt use the same plane, perpendicular to the straight approach.
export const forkMedian: [Point, Point] = [
  [-118.04, -170.71],
  [-150.68, -179.14],
]
export const approachMast: Point = [-147.5, -187.2]
// The name plates and vehicle signals share a real arm. A single yaw
// keeps both clamps seated at the same height on the upper tube.
export const upperBeam = 5.068
export const forkHeads = [
  {
    arm: firstFork,
    end: 1,
    at: kanameMasts[0][1],
    yaw: Math.atan2(0.964, 0.265),
    reach: 3.7,
    stand: false,
  },
  {
    arm: firstFork + 1,
    end: 1,
    at: kanameMasts[1][1],
    yaw: Math.atan2(0.925, -0.381),
    reach: 2.35,
    stand: false,
  },
  { arm: firstFork, end: 0, at: approachMast, yaw: Math.atan2(-0.965, -0.264), reach: 4.2, stand: true },
]
export const forkArms = (i: number) => i >= firstFork && i < firstFork + kanameMasts.length

// Rikkyo-dori is one way towards the police box. Measure the length
// from the junction and use the centre between the *new* kerbs.
export const rikkyoAxis: [Point, Point] = [
  [-179.29, -168.525],
  [-218.778, -152.65],
]
export const rikkyoStop = 5.37
export const rikkyoEdge = 1.99

// Rikkyo-dori was narrowed to a single 4.5 m lane in 2026. Keep the
// property line of the PLATEAU footways. Apply *exactly* the same offset
// to every shared kerb vertex, including the two small returns at the fork.
// How the new section tapers into the junction is estimated from photos.
export function rikkyoKerb([x, z]: Point): Point {
  const m = (x + 186.2) * 0.373 + (z + 169.52) * 0.92782
  const along =
    x < -180.86 && m >= -1.21 && m < 0.04
      ? 1.25 * Math.min(1, (-180.86 - x) / 3.6)
      : x < -171.55 && m >= 5.69 && m <= 6.52
        ? -0.75 * Math.min(1, (-171.55 - x) / 3.78)
        : 0
  return [x + 0.373 * along, z + 0.92782 * along]
}
const forkSurfaces = new Set(['eaa3018b', '839dc913', 'e0d753f1', 'b0429648'])
export function newFootways<T extends { id: string; p: Point[] }>(roads: T[]): T[] {
  return roads.map((r) => (forkSurfaces.has(r.id.slice(5, 13)) ? { ...r, p: r.p.map(rikkyoKerb) } : r))
}
