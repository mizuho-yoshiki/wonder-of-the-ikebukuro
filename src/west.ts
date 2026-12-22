import type { Point } from './bounds.ts'

// The 48 m edge of the station building, between the two corners of
// PLATEAU parcel fb241b42. u runs towards the park, d out into the square.
export const gateYaw = Math.atan2(-44.57, -18.7)
const c = Math.cos(gateYaw),
  s = Math.sin(gateYaw)
export const west = (u: number, d: number): Point => [115.08 + c * u + s * d, -107.31 - s * u + c * d]
export const localWest = (x: number, z: number): Point => [
  c * (x - 115.08) - s * (z + 107.31),
  s * (x - 115.08) + c * (z + 107.31),
]
// The 48 m PLATEAU edge is the north wing, not the whole shopfront.
// The glass tower and main arcade straddle the next section of the facade.
// Keep road coordinates in the survey frame, and attach shop interiors,
// concourse, stairs and the lift to this single translated datum.
export const stationOffset = 14.32
export const stationAt = (u: number, d: number): Point => west(u + stationOffset, d)
export const atStation = (x: number, z: number): Point => {
  const [u, d] = localWest(x, z)
  return [u - stationOffset, d]
}
export const stationAnchor = stationAt(0, 0)
export const tobuCenter = 19.19
export const entrance = { u: tobuCenter - 2.64, d: -7.5 }
export const entry = (u: number, d: number): Point => stationAt(u + entrance.u, d + entrance.d)
export const localEntry = (x: number, z: number): Point => {
  const [u, d] = atStation(x, z)
  return [u - entrance.u, d - entrance.d]
}
export const hallBack = -13.5
export const coffee = {
  left: 0.1,
  right: 11.1,
  front: -3.65,
  back: -13.34,
  door: -8.88,
  width: 2.06,
}
// Rotate the front around the stair-side corner. The public entrance stays fixed.
export const hatchAngle = 0.42
export const counterPoint = (u: number, d: number): Point => [
  coffee.right + (u - coffee.right) * Math.cos(hatchAngle) + (d - coffee.front) * Math.sin(hatchAngle),
  coffee.front - (u - coffee.right) * Math.sin(hatchAngle) + (d - coffee.front) * Math.cos(hatchAngle),
]
export const travelDoor = { u: -2.33, d: -1.045, half: 1.04 }
export function inTravel(x: number, z: number) {
  if (x < 105 || z > -84) return false
  const [u, d] = atStation(x, z)
  return u > -4.87 && u < 4.72 && d < travelDoor.d && d > (u < 0 ? -7.82 : -3.58)
}
export function inRoastery(x: number, z: number) {
  if (x < 100 || z > -72) return false
  const [u, d] = atStation(x, z)
  return u >= coffee.left && u <= coffee.right && d <= coffee.front && d >= coffee.back
}
// Heights relative to the forecourt. The JR plan locates the stairs and
// escalator, not the riser sizes. Both flights share one walking profile.
export const stair = {
  lip: -6,
  steps: 13,
  tread: 0.31,
  rise: 0.165,
  landing: 1.24,
  left: -2.31,
  right: 7.41,
  rail: 3.64,
}
export const flight = stair.steps * stair.tread
export const mid = stair.lip - flight
export const foot = mid - stair.landing - flight
export const lower = -2 * stair.steps * stair.rise
export const subway = { left: -5.4, right: 10.5, end: -32.5 }
export const belt = { left: -1.68, right: -0.04, speed: 0.51 }
export const stationPath: Point[] = [entry(3.1, stair.lip), entry(3.1, foot), entry(3.1, -29)]
const unit = (x: number) => Math.max(0, Math.min(1, x))
export function stairHeight(d: number) {
  return lower * 0.5 * (unit((stair.lip - d) / flight) + unit((mid - stair.landing - d) / flight))
}
// Sample the slope over a shoe-length so gait changes ease in at the lip
// and return to normal over the level landing.
export function stairGrade(x: number, z: number) {
  if (x < 109 || z > -50) return 0
  const [u, d] = localEntry(x, z)
  if (u <= 0.17 || u >= 6.91 || d < foot - 0.25 || d > stair.lip + 0.25) return 0
  return (stairHeight(d + 0.25) - stairHeight(d - 0.25)) * 2
}
export function stationHeight(x: number, z: number) {
  if (x < 109 || z > -50) return 0
  const [u, d] = localEntry(x, z)
  if (d > stair.lip || d < subway.end || u < subway.left || u > subway.right) return 0
  if (d <= foot) return lower
  if (u < stair.left || u > stair.right) return 0
  if (u > belt.left && u < belt.right) return lower * unit((stair.lip - d) / (stair.lip - foot))
  return stairHeight(d)
}
// Only the central entrance extends beyond the old surface map.
export function belowStation(x: number, z: number) {
  const [u, d] = localEntry(x, z)
  return Math.min(
    d - subway.end,
    stair.lip - d,
    u - (d <= foot ? subway.left : stair.left),
    (d <= foot ? subway.right : stair.right) - u,
  )
}
export function inPorch(x: number, z: number) {
  if (x < 81 || z > -50) return false
  const [u, v] = atStation(x, z)
  return (u > -20 && u < 26.6 && v < 2.2 && v > (u < -4 ? -8 : hallBack)) || belowStation(x, z) >= 0
}
// First row at JR, then the two pedestrian entrances beside the taxi lane.
// The roof centres use the station frame. The destinations describe the
// visible signs only (north24 / south24 in design/survey.mjs), not B1 links.
export const entrancePlans = [
  { u: 13.29, d: 7.3, direction: -1, destination: 'hope' },
  { u: 26.04, d: 7.76, direction: 1, destination: 'hope' },
  { u: -7.03, d: 7.53, direction: -1, destination: 'hope' },
  { u: -6.12, d: 23.35, direction: -1, destination: 'parking' },
  { u: 25.6, d: 23.22, direction: 1, destination: 'station' },
] as const
export const exits: Point[] = entrancePlans.map(({ u, d }) => [u - stationOffset, d])
// The five facade marks and three planter/roof pairs are measured in the
// station frame. Drawings, navigation, winter lighting and survey use these.
export const facade = {
  panel: -11.4 - stationOffset,
  panelWidth: 14.54,
  jr: 16.24 - stationOffset,
  // Three equal-depth piers. The last two define both sides of the passage
  // all the way to the stair. Never project the middle pier independently.
  pillars: [14.16, 18.36, 23.98],
  frontRow: -1.38,
  rearRow: -5.45,
  wall: 26.48,
}
export const gateAxes = facade.pillars.slice(1)
export const gateCenter = (gateAxes[0] + gateAxes[1]) / 2
export const sideLane = (gateAxes[1] + 0.74 + facade.wall - 0.13) / 2
// This bed is on the rotary, so its footprint uses road coordinates.
export const islandBed: Point[] = [
  [23.08, 25.04],
  [30.85, 28.92],
  [29.86, 25.37],
]
export const beds = [
  [-11.7, 16.47, 7.5, 2.45],
  [exits[1][0] - 0.22, exits[1][1] + 2.91, 7.82, 1.905],
  [exits[0][0] - 0.15, exits[0][1] + 3.04, 8, 1.762],
  [exits[2][0] + 0.51, exits[2][1] + 3.02, 7.82, 1.76],
]
export const lanterns = beds
  .slice(1)
  .flatMap(([x, z, w]) => [-1, 1].map((s) => [x + s * (w / 2 - 0.718), z + 0.12]))
  .concat([[27.95, 10.33]])
export const overlook = {
  eye: west(62.31, 61.2),
  foot: west(52.83, 59.41),
  yaw: 0.697,
  pitch: 0.038,
  fov: 54.81,
  height: 17.34,
}
// Vehicle ramp mouth and vent deck in station metres, shared with the road cut.
export const garage = { back: -15.2, deck: -4.85, lip: 11.65, d: 32.65, half: 3.05 }
// The left rear door stops just before the shelter's middle support.
export const rank = { u: 5.62, d: 27.16, back: 37.5 }
export const bays = [{ u: 5.9, d: 23.977 }]
export const median: Point[] = [
  [11.65, 29.52],
  [18.5, 29.52],
  [21.8, 29.85],
  [24.67, 30.94],
  [28.49, 33.42],
  [28.59, 33.73],
  [27.41, 35.51],
  [27.15, 35.53],
  [23.6, 33.02],
  [21.03, 31.21],
  [18.25, 30.13],
  [11.65, 29.95],
]
export function underShelter(x: number, z: number) {
  if (x < 78 || x > 99 || z > -85 || z < -130) return false
  const [u, d] = localWest(x, z)
  return bays.some((b) => Math.abs(u - b.u) < 4.68 && Math.abs(d - b.d) < 1.5)
}
export const entrances = new Set([
  '455dcb31',
  'd2a4191c',
  '5afeed75',
  '1b2a73d1',
  'c1fbe727',
  'eda76564',
  '5655440b',
])
// Cross the bus loop at the theatre, then follow the shop-side pavement.
// Reuse the landings in the tactile paths, signals and both station routes.
export const theatreTurn: Point = [-31, -34.35]
export const theatreCrossing: [Point, Point] = [
  [-31.2, -39],
  [-31.2, -68.25],
]
export const northWalk: Point[] = [
  [-31.2, -70.5],
  [-20.26, -69.91],
  [-6, -69.72],
  [16, -69.42],
  [31.38, -69.42],
  [36.8, -74.86],
]
export const cornerCrossing: [Point, Point] = [
  [41.12, -78.93],
  [53.54, -72.34],
]
export const arcadeBend: Point = [56, -73.5]
export const stationCrossing: [Point, Point] = [[70.8, -70.9], west(43.88, 23.72)]
// Centres of the warning tiles sit back from the painted limit of the crossing.
export const rotaryCrossing: [Point, Point] = [west(25.6, 49.24), west(37.07, 30.97)]
function setback([a, b]: [Point, Point], amount: number): Point {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    f = amount / Math.hypot(dx, dz)
  return [b[0] + dx * f, b[1] + dz * f]
}
export const plazaLanding = setback(stationCrossing, 0.535)
export const streetLanding = setback([stationCrossing[1], stationCrossing[0]], 0.7)
// Both last runs approach the zebra on its centre line. Work backwards
// from the crossings, leaving the lamp plinth between the two arms. Distances
// and bends are estimates from the two elevated views (rotary24), not surveys.
export const crossingFork = setback(stationCrossing, 5.135)
const [junctionU, junctionD] = localWest(...crossingFork)
const [kerbU, kerbD] = localWest(...rotaryCrossing[1])
const [oppositeU, oppositeD] = localWest(...rotaryCrossing[0])
const crossingSlope = (kerbD - oppositeD) / (kerbU - oppositeU)
export const rotaryElbow = west(junctionU, kerbD + (junctionU - kerbU) * crossingSlope)
export const plazaWalk: Point[] = [
  crossingFork,
  west(33.97, junctionD),
  west(33.97, 13),
  stationAt(19.65, -1.79),
  stationAt(entrance.u + 3.1, -2.94),
  entry(3.1, -4.8),
]
export const stationWalk: Point[] = [
  theatreTurn,
  ...theatreCrossing,
  ...northWalk,
  ...cornerCrossing,
  arcadeBend,
  [66.4, -70.62],
  ...stationCrossing,
  ...plazaWalk,
]
// The building footprint is a roof outline. Recess the arcade at street level,
// preserving both end-points and the adjacent edges in the source dataset.
export function arcade(p: Point[]) {
  const i = p.findIndex(([x, z]) => x === 123.05 && z === -126.32)
  if (i < 0) return p
  return [
    ...p.slice(0, i + 1),
    stationAt(-20, 0),
    stationAt(-20, -8),
    stationAt(-4, -8),
    stationAt(-4, hallBack),
    entry(stair.left, stair.lip),
    entry(stair.left, foot),
    entry(subway.left, foot),
    entry(subway.left, subway.end),
    entry(subway.right, subway.end),
    entry(subway.right, foot),
    entry(stair.right, foot),
    entry(stair.right, stair.lip),
    stationAt(26.6, hallBack),
    stationAt(26.6, 0),
    ...p.slice(i + 5),
  ]
}
export function winterLights(season: string, minute: number) {
  return season === 'winter' && minute >= 16 * 60 + 30 && minute < 24 * 60
}
