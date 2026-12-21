import { stationOffset, stationAt, foot, stair, entrance } from './west.ts'
import type { Point } from './bounds.ts'
import { ramp } from './daylight.ts'

// Walking lanes in the station's own coordinate frame, including a pause
// at the meeting point, in the concourse, or on the kerb by the taxi queue.
// Each lane is independent of cameras, frame rate and the seasonal wardrobe.
type Stop = [number, number, number?]
// The B1 part of each lane uses the same coordinates as the stair model.
// Plazas use the survey coordinates, just like their kerbs and entrances.
const plaza = (u: number, d: number, pause?: number): Stop => [u - stationOffset, d, pause]
const under = (x: number, z: number, pause?: number): Stop => [
  x + entrance.u,
  z + entrance.d,
  pause,
]
const lines: Stop[][] = [
  [
    under(1.31, -28.1, 4),
    under(1.31, foot),
    under(1.31, stair.lip),
    [19.83, -8.51],
    [20.04, -2.6],
    [19.63, 1.48],
    [18.91, 4.28],
    [18.89, 11.51],
    [1.42, 16.76],
    [-7.38, 20.76],
    [-7.44, 24.31, 16],
  ],
  [
    [-5.83, 24.28, 9],
    [-5.83, 20.94],
    [1.12, 17.61],
    [20.36, 14.21],
    [20.18, 5.62],
    under(4.24, stair.lip),
    under(4.24, foot),
    under(4.24, -29.36, 3),
  ],
  [
    under(2.5, -30.1, 2),
    under(2.5, foot),
    under(2.5, stair.lip),
    [19.78, -7.58],
    [19.83, -4.2],
    [19.81, -1.85],
    [19.7, 9.32],
    [18.4, 12.16],
    [-17.2, 12.16, 6],
  ],
  [
    [-17.66, 12.67, 2],
    [5.86, 12.67],
    [5.86, 4.51],
    [-1.4, 4.42],
    [-2.33, -0.42, 4],
  ],
  [
    under(9.4, -20.84, 4),
    under(4.74, -20.84),
    under(4.74, foot),
    under(5.46, stair.lip),
    [20.59, -8.36],
    [20.12, 4.14],
    [20.11, 10.47],
    [23.87, 12.19],
    [26.2, 12.19, 7],
  ],
  [
    [26.77, 13.38],
    [20.45, 13.38],
    [19.37, 10.66],
    [19.32, 4.22],
    [19.82, -3.44],
    [17.64, -3.65],
    [15.18, -3.69],
    [12.21, -4.77, 6],
  ],
  [
    [-16.38, 3.75, 7],
    [3.46, 3.75],
    [13.42, 3.68],
    [23.11, 3.43, 7],
  ],
  [
    [23.22, 2.15, 8],
    [6.31, 2.15],
    [-13.71, 2.45, 5],
  ],
  [
    [-16.79, 14.54, 3],
    [-5.21, 14.6],
    [15.84, 14.47],
    [25.81, 14.42, 2],
  ],
  [
    [12.19, -8.88, 8],
    [12.08, -2.203],
    [11.331, -0.835],
    [9.44, -0.886],
    [9.22, -1.177, 4],
    [8.86, -0.171],
    [9.23, 2.7],
    [6.13, 4.2],
    [6.05, 12.21],
    [8.57, 12.47],
    [26.23, 12.08, 5],
  ],
  [
    [-14.99, 1.06, 4],
    [-2.23, 1.06],
    [9.44, 1.08],
    [23.61, 1.04, 9],
  ],
  [
    under(2, -21.3, 5),
    under(2, foot),
    under(2, stair.lip),
    [20.11, -7.64],
    [20.28, -4.43],
    [20.17, -2.64],
    [19.73, 1.38],
    [6.31, 2.61],
    [5.42, 10.41],
    [-1.67, 14.88],
    [-1.74, 21.18],
    [3.84, 22.36],
    [4.1, 24.17, 13],
  ],
  // Promenade, approaching the cycle entrances and the two street crossings.
  [
    plaza(40.8, 7.68, 3),
    plaza(41.49, 19.3),
    plaza(42.2, 23.5, 4),
    plaza(37.5, 27.49),
    plaza(37.24, 29.36, 7),
  ],
  [
    plaza(-18.3, 19.83, 4),
    plaza(-7.66, 19.4),
    plaza(17.1, 19.4),
    plaza(25.5, 18.33),
    plaza(38.72, 18.29, 6),
  ],
  [
    plaza(17.33, 22.81, 3),
    plaza(18.38, 20.43),
    plaza(30.84, 20.3),
    plaza(32.99, 24.61),
    plaza(34.62, 28.44, 5),
  ],
  [
    plaza(-18, 12.45, 7),
    plaza(-3.25, 12.68),
    plaza(-2.71, 18.28),
    plaza(-0.86, 21.8),
    plaza(-0.81, 23.43, 5),
  ],
  [
    plaza(34.5, 29.4, 5),
    plaza(32.11, 26.16),
    plaza(32.08, 18.18),
    plaza(34.51, 11.94),
    plaza(34.65, 3.81, 8),
  ],
  [
    plaza(8.16, 4.47, 2),
    plaza(8.39, 11.36),
    plaza(7.74, 18.05),
    plaza(6.49, 21.65),
    plaza(6.52, 23.91, 9),
  ],
]
export const journeys = lines.map((line, i) => {
  const pts = line.map(([u, d]) => stationAt(u, d))
  const parts: {
    p: Point
    next: Point
    step: number
    rate: number
    at: number
    time: number
    moving: boolean
  }[] = []
  let duration = 0,
    travel = 0
  for (const [j, p] of pts.entries()) {
    const next = pts[j + 1] ?? pts[j - 1]
    const stop = line[j][2] ?? 0
    if (stop > 0) {
      parts.push({ p, next, step: travel, rate: 0, at: duration, time: stop, moving: false })
      duration += stop
    }
    if (j === pts.length - 1) break
    const meters = Math.hypot(p[0] - next[0], p[1] - next[1])
    const onStairs =
      Math.min(line[j][1], line[j + 1][1]) <= foot + entrance.d &&
      Math.max(line[j][1], line[j + 1][1]) >= stair.lip + entrance.d
    const time = meters / (onStairs ? 0.91 : 1.11 + ((i * 11) % 8) * 0.065)
    const rate = onStairs ? 9.75 : 4.22
    parts.push({ p, next, step: travel, rate, at: duration, time, moving: true })
    travel += meters * rate
    duration += time
  }
  return { pts, duration, parts }
})
export function traveller(id: number, t: number) {
  const lane = journeys[id % journeys.length]
  const { duration, parts } = lane
  // Stagger arrivals so the first people in the mobile pool are
  // distributed between the concourse, steps and square from the start.
  const start =
    id === 0
      ? 0.079
      : id === 1
        ? 0.897
        : id === 4
          ? 1.875
          : (id % journeys.length) * 0.309 + 0.134 + (id >= journeys.length ? 0.91 : 0)
  const at = (t + start * duration) % (2 * duration)
  const back = at > duration
  const phase = back ? 2 * duration - at : at
  const a = parts.find((o) => phase <= o.time + o.at) ?? parts.at(-1)!
  const f = a.moving ? (phase - a.at) / a.time : 0
  const dx = a.next[0] - a.p[0],
    dz = a.next[1] - a.p[1]
  const x = a.p[0] + dx * f,
    z = a.p[1] + dz * f
  return {
    x,
    z,
    yaw: Math.atan2(-dx, -dz) + (back && a.moving ? Math.PI : 0),
    stride: (a.step + Math.hypot(dx, dz) * f * a.rate) * (back ? -1 : 1),
    moving: a.moving,
  }
}
// Art direction for a simulated day, not observed passenger counts.
// The first and last samples meet across midnight, even on the fast clock.
const demand = [
  [0, 0.12],
  [90, 0.08],
  [255, 0.08],
  [330, 0.24],
  [390, 0.51],
  [450, 1],
  [510, 1],
  [630, 0.6],
  [735, 0.61],
  [930, 0.58],
  [1045, 0.96],
  [1110, 0.96],
  [1200, 0.48],
  [1305, 0.4],
  [1390, 0.28],
  [1440, 0.12],
]
export function stationDensity(minute: number) {
  for (let i = 1; i < demand.length; i++) {
    const [end, next] = demand[i]
    if (minute <= end) {
      const [start, previous] = demand[i - 1]
      return previous + (next - previous) * ramp(minute, start, end)
    }
  }
  return demand[0][1]
}
