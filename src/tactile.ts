import { booth } from './square.ts'
import { parkCrossing, parkZ } from './pavingPlan.ts'
import { exits, stationWalk, west, stationAt, entry } from './west.ts'
import type { Point } from './bounds'

// Sidewalk centre lines shared by the diffuse map, relief and route checks.
// Branches terminate short of the kerb. Coordinates in local metres.
const junction: Point = [26.8, parkZ]
export const tactile: Point[][] = [
  [
    [-31, -34.35],
    [16, -34.35],
    [22, -36],
    junction,
    [27.25, -37.92],
    [27.48, -35.78],
    [27.48, -33.5],
    [27.25, -29.8],
    [27.25, -14],
    [28.98, -10],
    [28.98, 11],
    [28.42, 15],
    [25.62, 24.5],
    [22.8, 29.88],
    [-31, 29.93],
  ],
  [
    [16, -34.35],
    [16, -39.31],
  ],
  [junction, parkCrossing[0]],
  [
    [25.62, 24.5],
    [26.49, 24.66],
  ],
  stationWalk.slice(2, 7),
  stationWalk.slice(7, 11),
  stationWalk.slice(11),
  // The pale line crosses in front of all three beds. Keep the central
  // approach straight and branch at the rotary, outside the lift entrance.
  [
    west(-18.9, 13),
    west(7.73, 13),
    stationAt(5.84, 13),
    west(33.97, 13),
    stationAt(booth.u, 13),
    stationAt(booth.u, exits[1][1] + 2.2),
  ],
  [stationAt(5.84, 13), stationAt(5.84, exits[1][1]), stationAt(exits[1][0] - 4.34, exits[1][1])],
  [west(33.97, 21.64), west(33.97, 29.15), west(36.88, 30.66), west(36.88, 31.13)],
  [west(7.73, 13), west(7.73, 24.91)],
  [entry(3.1, -4.8), entry(4.68, -4.8)],
  [parkCrossing[1], [40, parkZ]],
]
export const warning: Point[] = [
  ...tactile.slice(1, 4).flat(),
  tactile[0].at(-2)!,
  west(33.97, 13),
  stationAt(booth.u, 13),
  stationAt(5.84, exits[1][1]),
  ...tactile.slice(4).flatMap((line) => [line[0], line.at(-1)!]),
].filter((p, i, all) => all.findIndex((q) => p[0] === q[0] && p[1] === q[1]) === i)

// The raised bars stop at the edges of each studded tile. Keep the paint
// underneath continuous, including across a three-way junction.
export function* relief() {
  const tile = (x: number, z: number) => warning.some((p) => p[0] === x && p[1] === z)
  for (const [x, z, u, v] of ribs()) {
    const length = Math.hypot(u - x, v - z)
    const start = tile(x, z) ? 0.285 : 0
    const end = tile(u, v) ? 0.285 : 0
    if (length <= start + end) continue
    const dx = (u - x) / length,
      dz = (v - z) / length
    yield [x + dx * start, z + dz * start, u - dx * end, v - dz * end]
  }
}
export const accessCovers: Point[] = [
  [13, 28.2],
  [26, -18],
  [-12, -33.3],
  [-35, 20],
  [28.14, 4.8],
  [15, 17],
  [-27, 6],
  [23.4, -15],
]
export function* ribs() {
  for (const line of tactile)
    for (let i = 1; i < line.length; i++) yield [...line[i - 1], ...line[i]]
}
