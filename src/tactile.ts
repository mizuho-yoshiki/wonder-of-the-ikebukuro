import { glassDoor, dialLanding, dialFork, laneLanding, plazaEnd, clockCrossings } from './clockWalk.ts'
import { booth, stairs } from './square.ts'
import { metroWalk } from './metroWalk.ts'
import { parkCrossing } from './pavingPlan.ts'
import { cafeWest, cafeEast, cafeFork, shopDoor, shopTurn, southWalk } from './southWalk.ts'
import {
  arcadeBend,
  cornerCrossing,
  entry,
  exits,
  northWalk,
  plazaWalk,
  stationAt,
  stationCrossing,
  plazaLanding,
  rotaryCrossing,
  rotaryElbow,
  crossingFork,
  theatreCrossing,
  theatreTurn,
  west,
  localWest,
} from './west.ts'
import { kanameCrossings } from './kanamePlan.ts'
import { collegeSide, northSide } from './kanameGarden.ts'
import { atAnnex, annexYaw } from './shops/junctionSites.ts'
import { avenueStairs, avenueCrossings } from './avenuePlan.ts'
import { c9, hoods, parkStair } from './junctionAccess.ts'
import {
  airBoarding,
  airJunction,
  azaleaYaw,
  bankBend,
  farLane,
  nearLane,
  northLandings,
  rideNodes,
  stopWalk,
} from './azaleaPlan.ts'
import { bankTurn, junctionRibs, junctionCrossings } from './junctionPlan.ts'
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
const stairFork = stationAt(5.84, stairs[1].z)
const clockBend: Point = [16.36, 55.15]
// taxi24 shows the rank marker near the south posts. It is not a cab door.
export const boardingU = 8.41
const taxiFork = west(boardingU, 13)
const taxiStop = west(boardingU, 24.6)
// rotary24: the last legs follow the two zebra axes. The exact joint
// positions and tile dimensions cannot be read from the elevated views.
const stationGuide = [plazaLanding, ...plazaWalk]
const rotaryGuide = [crossingFork, rotaryElbow, rotaryCrossing[1]]
const head = (i: number) => stationAt(stairs[i].lip - 0.79 * stairs[i].direction, stairs[1].z)
const lastFork = metroWalk.at(-3)!
const annexBend: Point = [22.05, 41.37]
// Both the ground paint and raised tiles use this area for the pale plaza finish.
export function plazaTile(x: number, z: number) {
  const [u, d] = localWest(x, z)
  return u > -20 && u < 46 && d > 1 && d < 32
}
// Narrow station heads have room for three or five plates. None extend onto the kerb.
export const avenueRows = avenueStairs.map((head) => {
  const r = head.code === '10' ? 1 : Math.floor(((head.width - 0.43) / 0.55 - 1) / 2)
  const tiles = Array.from({ length: r * 2 + 1 }, (_, i) =>
    i === r ? head.outside : head.at((i - r) * 0.55, -0.73),
  )
  return { head, tiles }
})
const gate8 = avenueRows[0],
  gate9 = avenueRows[1]
export const southBusFork = gate8.head.at(2.45, -0.73)
export const northBusFork = gate9.head.at(-3.35, -0.73)
const westFork: Point = [53.95, -102.04],
  northFork: Point = [55.59, -102.04]
export const takeawayBend = gate9.head.at(-3.35, 8.72)
// The station pavement passes on the shop side of all three hoods.
// At exit 10 the rib turns at the brick lamp, then meets the centre
// of the warning strip. At 11 and 12 it reaches the ends of the rows.
const gate10 = avenueRows[2].head
const lampTurn = gate10.at(0, -1.93)
export const hopeTurns = [
  gate10.at(-4.49, -1.93),
  avenueRows[3].head.at(4.63, -0.73),
  avenueRows[4].head.at(4.34, -0.73),
]
const [hotelFork, collegeFork, officeFork, strixFork] = kanameCrossings
const stairsTurn = atAnnex(1.575, -1.624)
const veloceEnd = atAnnex(-11.025, -1.624)
const hotelTurn = atAnnex(7.422, -1.624)
const stairsLip = atAnnex(1.575, -0.31)
const hotelLip = atAnnex(7.422, -0.31)
const collegeBend: Point = [-169.24, -167.566]
// C1b and the hotel share one entrance bay, two distinct warning
// modules. Keep the brass strips under the canopy in the Blender file.
// Drop a studded plate at every branch. No crossing of the service
// drive at the ramen shop or speculative extension to C4.
export const kanameRibs: Point[][] = [
  [stairsLip, stairsTurn],
  [hotelLip, hotelTurn],
  [veloceEnd, stairsTurn],
  [stairsTurn, hotelTurn],
  [hotelTurn, hotelFork[0]],
  [
    hotelFork[1],
    [-189.72, -181.166],
    [-187.95, -180.55],
    [-184.12, -178.265],
    [-182.868, -176.22],
    collegeFork[0],
  ],
  [collegeFork[1], collegeBend],
  [collegeBend, [-166.56, -167.91], officeFork[0]],
  [
    collegeBend,
    [-174.292, -165.599],
    collegeSide(-189.44, false, 1.721),
    collegeSide(-203.77, false, 1.721),
  ],
  [officeFork[1], [-156.51, -168.122], [-154.624, -167.585], [-152.979, -164.83]],
  [strixFork[0], [-137.709, -187.26], northSide(-146.31, 2.676), northSide(-173.81, 2.702)],
  [strixFork[1], [-126.174, -187.09], [-125.047, -184.023]],
]
export const tactile: Point[][] = [
  [
    theatreTurn,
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
  [junction, parkCrossing[0]],
  [cafeJunction, cafeWest],
  [...northWalk, machineTurn, cornerCrossing[0]],
  [cornerCrossing[1], arcadeTurn, arcadeBend, lastFork, metroWalk.at(-2)!],
  stationGuide,
  // The pale line crosses in front of all three beds. Keep the central
  // approach straight and branch at the rotary, outside the lift entrance.
  [
    west(-18.9, 13),
    taxiFork,
    stationAt(5.84, 13),
    plazaWalk[2],
    stationAt(booth.u, 13),
    stationAt(booth.u, exits[1][1] + 2.2),
  ],
  [stationAt(5.84, 13), stairFork, head(1)],
  [stairFork, head(0)],
  rotaryGuide,
  [taxiFork, taxiStop],
  [entry(3.1, -4.8), entry(4.68, -4.8)],
  [parkCrossing[1], metroWalk[3]],
  [cafeEast, cafeFork],
  [theatreTurn, [theatreCrossing[0][0], -39.79]],
  [theatreCrossing[1], northWalk[0]],
  [[60.6, -101.58], rotaryCrossing[0], [59, -103.94], ...hopeTurns, avenueRows[4].tiles.at(-1)!],
  [hopeTurns[0], lampTurn, gate10.outside],
  [hopeTurns[1], avenueRows[3].tiles.at(-1)!],
  // Landing and return from the unsignalled street to the arcade.
  [[23.12, 36.94], [22.67, 39.9], annexBend, glassDoor, clockBend, [15.41, 54.57]],
  [dialLanding, dialFork, laneLanding],
  [shopTurn, dialFork],
  [plazaEnd, [32.25, 63.05], [29.8, 63.45]],
  // Shop-side T junction and the return on the south side of the stairs.
  // Both walks share the last fork and the strip to the station crossing.
  [...southWalk].reverse().concat(metroWalk.slice(3, -2)),
  ...junctionRibs,
  [machineTurn, avenueCrossings[0][0]],
  [gate8.tiles.at(-1)!, southBusFork],
  [southBusFork, machineTurn],
  ...stopWalk(bankTurn, southBusFork),
  [avenueCrossings[0][1], westFork, northFork, avenueCrossings[1][0]],
  [westFork, takeawayBend, northBusFork],
  [northBusFork, gate9.tiles[0]],
  [farLane, northBusFork],
  [airJunction, airBoarding],
  [northFork, rotaryCrossing[0]],
  [arcadeBend, avenueCrossings[1][1]],
  ...kanameRibs,
]
// Both lanes of the wide entrances or the full width of the 2a flight.
// Keep the half modules within the cheeks. The same grid drives the
// wear, leaf exclusion and visible studs.
export const gateRows = hoods.map((head) => {
  const radius = head === parkStair ? 2 : 3
  const tiles = Array.from({ length: radius * 2 + 1 }, (_, i) =>
    i === radius ? head.outside : head.at((i - radius) * 0.55, -0.73),
  )
  return { head, tiles }
})
export const warning: Point[] = [
  ...avenueRows.flatMap((r) => r.tiles),
  ...hopeTurns,
  lampTurn,
  takeawayBend,
  // Interior vertices of the long run need explicit plates. The two
  // ends (farLane and airBoarding) are already collected below.
  airJunction,
  nearLane,
  ...gateRows.flatMap((row) => row.tiles),
  annexBend,
  glassDoor,
  south,
  shopTurn,
  northWalk.at(-2)!,
  machineTurn,
  arcadeTurn,
  arcadeBend,
  plazaWalk[0],
  metroWalk[9],
  metroWalk[10],
  west(33.97, 13),
  stationAt(booth.u, 13),
  stairFork,
  clockBend,
  rotaryElbow,
  plazaWalk[1],
  ...tactile.slice(1).flatMap((line) => [line[0], line.at(-1)!]),
].filter((p, i, all) => all.findIndex((q) => p[0] === q[0] && p[1] === q[1]) === i)

// The spotted plates at the crossings face the opposite landing.
// Intermediate plates at the forks follow the incoming guide strip.
const machineYaw = Math.atan2(
  cornerCrossing[0][1] - cornerCrossing[1][1],
  cornerCrossing[1][0] - cornerCrossing[0][0],
)
const stationYaw = Math.atan2(
  stationCrossing[0][1] - stationCrossing[1][1],
  stationCrossing[1][0] - stationCrossing[0][0],
)
export function landingYaw(p: Point) {
  if ([stairsLip, hotelLip, stairsTurn, hotelTurn, veloceEnd].includes(p)) return annexYaw
  if (p === c9.outside) return c9.yaw - Math.PI / 2
  for (const pair of avenueCrossings)
    if (pair.includes(p)) return Math.atan2(pair[0][1] - pair[1][1], pair[1][0] - pair[0][0])
  for (const { head, tiles } of avenueRows) if (tiles.includes(p)) return head.yaw
  if (p === lampTurn) return gate10.yaw
  if (hopeTurns.includes(p)) return avenueRows[hopeTurns.indexOf(p) + 2].head.yaw
  for (const { head, tiles } of gateRows) if (tiles.includes(p)) return head.yaw
  for (const [a, b] of [...clockCrossings, ...junctionCrossings, ...kanameCrossings])
    if (p === a || p === b) return Math.atan2(a[1] - b[1], b[0] - a[0])
  if (p === bankBend || northLandings.includes(p) || rideNodes.some((row) => row.includes(p)))
    return azaleaYaw
  if (p === southBusFork) return gate8.head.yaw
  if (p === northBusFork) return gate9.head.yaw
  if (p === rotaryCrossing[0] || p === rotaryCrossing[1] || p === rotaryElbow) {
    const [a, b] = rotaryCrossing
    return Math.atan2(a[1] - b[1], b[0] - a[0])
  }
  if ([cafeWest, cafeEast, cafeFork].includes(p))
    return Math.atan2(cafeWest[1] - cafeEast[1], cafeEast[0] - cafeWest[0])
  if (p === shopTurn || p === shopDoor)
    return Math.atan2(shopTurn[1] - shopDoor[1], shopDoor[0] - shopTurn[0])
  if ([machineTurn, ...cornerCrossing, arcadeTurn].includes(p)) return machineYaw
  if ([lastFork, metroWalk.at(-2), plazaLanding, plazaWalk[0]].includes(p)) return stationYaw
}

// PLATEAU traf_753dca0a. Use a short plate on the narrower of the two
// islands at the theatre crossing so it clears the traffic lanes.
export const refugeTiles = [
  { x: theatreCrossing[0][0], z: -51.06, rows: 4 },
  { x: theatreCrossing[0][0], z: -58.58, rows: 7 },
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
    // Follow the gentle S-shaped grade of the high street. These joints
    // are invisible. Only actual turns and landings have warning plates.
    const n = Math.min(z, v) < -89 ? Math.ceil((length - start - end) / 6) : 1
    for (let i = 0; i < n; i++) {
      const a = start + ((length - start - end) * i) / n,
        b = start + ((length - start - end) * (i + 1)) / n
      yield [x + dx * a, z + dz * a, x + dx * b, z + dz * b]
    }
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
  for (const line of tactile) for (let i = 1; i < line.length; i++) yield [...line[i - 1], ...line[i]]
}
