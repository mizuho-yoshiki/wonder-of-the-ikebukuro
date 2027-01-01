import { firstFork, kanameWidths, kanameMasts, forkArms, kanameCrossings } from './kanamePlan.ts'
import { avenueWidths, busArm } from './avenuePlan.ts'
import { firstArm, zebraWidths } from './junctionPlan.ts'
import { clockCrossings } from './clockWalk.ts'
import type { Point } from './bounds.ts'
import { plazaOutline } from './pavingPlan.ts'
import { west } from './west.ts'

type Road = { type: string; p: number[][] }
type Span = [number, number]
type Crossing = [Point, Point]
type Mark = { i: number; x: number; z: number; angle: number; width: number; depth: number }

// PLATEAU traf_11774599, traf_15ebd132 and traf_0784d63b. The kerb is
// centred just inside the footway. Split the raised edge at the actual
// opening on each side, including the long return past the subway stairs.
export const approachKerbs: Point[][] = [
  [
    [13.64, -39.99],
    [16.54, -40.02],
    [18.24, -40.2],
  ],
  [
    [3.7, -67.15],
    [13.68, -67.05],
    [18.32, -67.01],
    [22.07, -66.97],
    [31.76, -67.35],
    [32.56, -67.5],
    [33.75, -68.68],
    [40.32, -76.53],
  ],
  [
    [30, -89.79],
    [38.5, -84.76],
  ],
  [
    [36.44, -43.94],
    [36.16, -51.46],
    [36.73, -53.99],
    [37.18, -55.49],
    [39.61, -58.37],
    [47.84, -67.69],
    [50.88, -71.2],
  ],
  [
    [59.02, -75.92],
    [62.19, -75.79],
    [65.82, -74.14],
    [68.72, -72.4],
  ],
  [
    [72.39, -69.09],
    [74.57, -66.46],
  ],
]

// Low, flush stones across the six landings. The last one follows the
// square's paving edge (the modern plaza replaces part of the old road).
export const droppedKerbs: Point[][] = [
  [
    [-33.56, -40.7],
    [-28.84, -40.6],
  ],
  [
    [-33.56, -67.67],
    [-28.84, -67.6],
  ],
  [
    [42.03, -81.74],
    [42.22, -81.26],
    [42.26, -80.35],
    [41.83, -78.7],
    [41.07, -77.4],
    [40.32, -76.53],
  ],
  [
    [50.88, -71.2],
    [51.61, -72.04],
    [53.55, -73.8],
    [54.72, -74.54],
  ],
  [
    [68.72, -72.4],
    [68.99, -72.24],
    [72.39, -69.09],
  ],
  [west(44.73, 20.89), west(43.55, 26.14)],
  [
    [38.5, -84.76],
    [40.49, -83.59],
    [41.68, -82.54],
    [42.03, -81.74],
  ],
  [
    [54.72, -74.54],
    [56.19, -75.46],
    [57.84, -75.82],
    [59.02, -75.92],
  ],
]

// Short, unsignalled crossings on the side roads.
const sideStreets: Crossing[] = [
  [west(-30.95, 13.02), west(-21, 13.02)],
  [
    [23.068, 29.9],
    [23.132, 35.9],
  ],
  ...clockCrossings,
  kanameCrossings[3],
]
// Keep the park and clock side-street slots stable relative to the last
// signal. Only the hotel side street takes the narrow western profile.
export const hotelStripe = firstFork + kanameMasts.length + sideStreets.length - 1
export const forkZebra = (i: number) => i === hotelStripe || forkArms(i)

// Distance along each pedestrian route covered by the stopping lanes.
// They are asymmetric at the corner where traffic turns into the bus loop.
const stops: Record<number, [number, number, number][]> = {
  1: [
    [1.58, 4.01, 3.45],
    [4.42, 6.45, -3.45],
  ],
  2: [
    [2.03, 10.93, 3.5],
    [20.64, 28.16, -3.5],
  ],
  3: [
    [0.58, 2.83, 3.45],
    [3.51, 6.2, -3.4],
  ],
  // Five distinct stop lines. Traffic keeps left on each incoming arm.
  6: [[2.02, 11.45, 4.08]],
  7: [[9.22, 16.37, -4.08]],
  8: [[6.27, 10.16, -4.08]],
  9: [[10.21, 17.64, -4.08]],
  10: [[9.88, 16.9, -4.08]],
  // Four approaches at the south end of this stretch of Theatre-dori.
  11: [[1.75, 6.21, 4.08]],
  12: [[9.28, 15.89, -4.08]],
  13: [[9.81, 16.94, -4.08]],
  14: [[5.36, 8.861, -4.08]],
  15: [[12.42, 19.35, -4.08]],
  [firstFork]: [[1.54, 7.64, 4.08]],
}

// Intersect the zebra with the PLATEAU carriageways, excluding the rebuilt
// station forecourt. Both ends and the middle of each bar must fit. Refuge
// islands split the paint into separate runs, but walking remains continuous.
export function crosswalks(roads: Road[], crossings: Crossing[]) {
  const marks: Mark[] = []
  const lanes = roads.filter((r) => r.type.startsWith('車')).map((r) => r.p)
  const square = plazaOutline.map(([u, d]) => west(u, d))
  const polygons = [...lanes, square]
  for (const [i, [[x, z], [u, v]]] of [...crossings, ...sideStreets].entries()) {
    if (!i) continue // Park corner has its own six painted bars.
    const length = Math.hypot(u - x, v - z)
    const dx = (u - x) / length,
      dz = (v - z) / length
    const angle = Math.atan2(dz, dx)
    let spans: Span[] = [[0, length]]
    const depth =
      zebraWidths[i - firstArm] ??
      avenueWidths[i - busArm] ??
      (i === hotelStripe ? kanameWidths[3] : forkArms(i) ? kanameWidths[i - firstFork] : 3.8)
    const steps = i >= firstArm ? 24 : 4
    for (let sample = 0; sample <= steps; sample++) {
      const h = (sample / steps - 0.5) * depth
      const events: [number, boolean][] = []
      for (const poly of polygons) {
        let previous = poly[poly.length - 1]
        let a = (previous[1] - z) * dx - (previous[0] - x) * dz - h
        for (const p of poly) {
          const b = (p[1] - z) * dx - (p[0] - x) * dz - h
          if (a > 0 !== b > 0) {
            const t = a / (a - b)
            const px = previous[0] + t * (p[0] - previous[0]) - x
            const pz = previous[1] + t * (p[1] - previous[1]) - z
            events.push([px * dx + pz * dz, poly === square])
          }
          a = b
          previous = p
        }
      }
      events.sort((a, b) => a[0] - b[0])
      const clear: Span[] = []
      let road = false,
        plaza = false,
        start = 0
      for (const [d, isSquare] of events) {
        if (road && !plaza) {
          const last = clear.at(-1)
          if (last && start - last[1] < 0.015) last[1] = d
          else clear.push([start, d])
        }
        if (isSquare) plaza = !plaza
        else road = !road
        start = d
      }
      spans = spans.flatMap(([a, b]) =>
        clear.map(([l, r]): Span => [Math.max(a, l), Math.min(b, r)]).filter(([l, r]) => r - l > 0.6),
      )
    }
    const mark = (d: number, h: number, width: number, depth: number) => {
      marks.push({ i, x: x + dx * d - dz * h, z: z + dz * d + dx * h, angle, width, depth })
    }
    for (const [a, b] of spans) {
      const count = Math.max(1, Math.round((b - a) / 0.94))
      const pitch = (b - a) / count
      for (let k = 0; k < count; k++)
        mark(a + pitch * (k + 0.5), 0, Math.min(0.445, pitch * 0.49), depth)
    }
    for (const [a, b, h] of stops[i] ?? []) mark((a + b) / 2, h, b - a, 0.3)
  }
  return marks
}
