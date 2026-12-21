import {
  glassDoor,
  dialLanding,
  dialFork,
  laneLanding,
  plazaEnd,
  clockCrossings,
} from './clockWalk.ts'
import { booth } from './square.ts'
import { metroWalk } from './metroWalk.ts'
import { parkCrossing } from './pavingPlan.ts'
import { cafeWest, cafeEast, cafeFork, shopDoor, shopTurn, southWalk } from './southWalk.ts'
import { exits, stationWalk, west, stationAt, entry } from './west.ts'
import type { Point } from './bounds'

// Sidewalk centre lines shared by the diffuse map, relief and route checks.
// Branches terminate short of the kerb. Coordinates in local metres.
const junction = metroWalk[0]
// The southern strip passes between the kerb and the arced row of posts.
// Turn squarely towards the café, then branch to the zebra (Toshima 019).
const south: Point = [23.76, 29.06]
const cafeJunction: Point = [23.66, 24.06]
const machineTurn: Point = [39.92, -79.57]
const arcadeTurn: Point = [54.52, -71.82]
const plazaLanding: Point = [76.62, -76.39]
const lastFork = metroWalk.at(-3)!
const annexBend: Point = [22.05, 41.37]
export const tactile: Point[][] = [
  [
    [-31, -34.35],
    [16, -34.35],
    [22, -36],
    junction,
    [27.25, -37.92],
    [27.48, -35.78],
    [27.48, -33.5],
    // Between the inner line of removable posts and the kerb chain.
    [29.28, -29.8],
    [29.28, -14],
    [28.98, -10],
    [28.98, 11],
    [28.42, 15],
    cafeJunction,
    south,
    [11, 29.32],
    [6, 29.4],
    [-6, 29.58],
    [-31, 29.85],
  ],
  [
    [16, -34.35],
    [16, -39.31],
  ],
  [junction, parkCrossing[0]],
  [cafeJunction, cafeWest],
  [...stationWalk.slice(2, 6), machineTurn, stationWalk[6]],
  [stationWalk[7], arcadeTurn, stationWalk[8], lastFork, metroWalk.at(-2)!],
  [plazaLanding, ...stationWalk.slice(12)],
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
  [west(33.97, 21.64), west(33.97, 29.15), west(37.07, 30.97)],
  [west(7.73, 13), west(7.73, 24.91)],
  [entry(3.1, -4.8), entry(4.68, -4.8)],
  [parkCrossing[1], metroWalk[3]],
  [cafeEast, cafeFork],
  [
    [-31, -34.35],
    [-31.2, -39.79],
  ],
  [
    [-31.2, -68.25],
    [-31.2, -70.5],
  ],
  [
    [60.6, -101.58],
    [59, -103.94],
  ],
  // Landing and return from the unsignalled street to the arcade.
  [[23.12, 36.94], [22.67, 39.9], annexBend, glassDoor, [16.36, 55.15], [15.41, 54.57]],
  [dialLanding, dialFork, laneLanding],
  [shopTurn, dialFork],
  // Continue west behind the stop poles, along the building side.
  [stationWalk[3], [-6, -69.72], [-20.26, -69.91], [-31.2, -70.5]],
  [plazaEnd, [32.25, 63.05], [29.8, 63.45]],
  // Shop-side T junction and the return on the south side of the stairs.
  // Both walks share the last fork and the strip to the station crossing.
  [...southWalk].reverse().concat(metroWalk.slice(3, -2)),
]
export const warning: Point[] = [
  ...tactile.slice(1, 4).flat(),
  annexBend,
  glassDoor,
  south,
  shopTurn,
  stationWalk[3],
  stationWalk[4],
  machineTurn,
  arcadeTurn,
  stationWalk[8],
  stationWalk[12],
  metroWalk[9],
  metroWalk[10],
  west(33.97, 13),
  stationAt(booth.u, 13),
  stationAt(5.84, exits[1][1]),
  ...tactile.slice(4).flatMap((line) => [line[0], line.at(-1)!]),
].filter((p, i, all) => all.findIndex((q) => p[0] === q[0] && p[1] === q[1]) === i)

// The spotted plates at the three crossings face the opposite landing.
// Intermediate plates at the forks follow the incoming guide strip.
const machineYaw = Math.atan2(
  stationWalk[6][1] - stationWalk[7][1],
  stationWalk[7][0] - stationWalk[6][0],
)
const stationYaw = Math.atan2(
  stationWalk[10][1] - stationWalk[11][1],
  stationWalk[11][0] - stationWalk[10][0],
)
export function landingYaw(p: Point) {
  for (const [a, b] of clockCrossings)
    if (p === a || p === b) return Math.atan2(a[1] - b[1], b[0] - a[0])
  if ([cafeWest, cafeEast, cafeFork].includes(p))
    return Math.atan2(cafeWest[1] - cafeEast[1], cafeEast[0] - cafeWest[0])
  if (p === shopTurn || p === shopDoor)
    return Math.atan2(shopTurn[1] - shopDoor[1], shopDoor[0] - shopTurn[0])
  if ([machineTurn, stationWalk[6], stationWalk[7], arcadeTurn].includes(p)) return machineYaw
  if ([lastFork, metroWalk.at(-2), plazaLanding].includes(p)) return stationYaw
}

// PLATEAU traf_c4376: only 0.49 m and 1.40 m of paving interrupt the
// bus-loop crossing. A full-size 64 cm plate would spill onto the first lane.
export const refugeTiles = [
  { x: 16, z: -50.44, rows: 4 },
  { x: 16, z: -57.95, rows: 7 },
]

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
  // The diagonal row between the seats and monument in the high view.
  [10.72, 17.74],
  [12.27, 19.64],
  [13.82, 21.54],
  [15.37, 23.44],
  [16.92, 25.34],
  [26, -18],
  [38.4, -41.45],
  [-12, -33.3],
  [-35, 20],
  [28.14, 4.8],
  [15.08, 16.75],
  [-27, 6],
  [23.4, -15],
  [14.19, -70.15],
  [-7.34, -70.41],
  [25.06, -68.33],
]
export function* ribs() {
  for (const line of tactile)
    for (let i = 1; i < line.length; i++) yield [...line[i - 1], ...line[i]]
}
