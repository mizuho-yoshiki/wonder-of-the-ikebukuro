import type { Point } from '../bounds.ts'
import { readMinute, preset, trading, skyAt } from '../timetable.ts'
import { seasonChoice } from '../calendar.ts'

export const conditions = ['A', 'B', 'C', 'D'] as const
export type Condition = (typeof conditions)[number]
export const titles = { A: '基準', B: '光と影', C: '人の動きと音', D: '両方' }
export const rows = ['ABDC', 'BCAD', 'CDBA', 'DACB'] as const
export const hasLight = (c: Condition) => c === 'B' || c === 'D'
export const hasLife = (c: Condition) => c === 'C' || c === 'D'
export const trialSkies = { day: '昼', dusk: '夕方', night: '夜', rain: '雨の夜' }
export function options(args: URLSearchParams) {
  const key = args.get('trial')
  const direct = conditions.find((v) => v === key)
  if (!direct && key !== 'blind' && key !== 'repeat') return
  const selection =
    (Object.keys(trialSkies) as (keyof typeof trialSkies)[]).find((k) => k === args.get('sky')) ?? 'day'
  const m = readMinute(args.get('at'))
  const time = direct && m !== null ? m : selection === 'rain' ? preset.night : preset[selection]
  const sky = selection === 'rain' ? 'rain' : skyAt(time)
  const label = sky === 'morning' ? '朝' : sky === 'rain' && skyAt(time) !== 'night' ? '雨' : trialSkies[sky]
  const season = seasonChoice(args.get('season'))
  return {
    direct,
    measure: args.get('measure') === '1',
    repeat: key === 'repeat',
    sky,
    label,
    time,
    open: trading('cafe', time),
    season: season === 'local' ? ('autumn' as const) : season,
    people: !direct || args.get('people') !== 'off',
    seed: args.has('seed') && /^\d{1,8}$/.test(args.get('seed')!) ? Number(args.get('seed')) : 206,
  }
}
export type Options = NonNullable<ReturnType<typeof options>>

// Never change the park, camera height, shop or aisle to suit a view.
// Points after the second bend are the measured narrow route, in metres.
export const route: Point[] = [
  [-17, -5.7],
  [-8.2, -5.7],
  [0, -5.25],
  [7.65, -3.28],
  [13.274, -4.336],
  [16.474, -2.099],
  [18.667, -2.314],
  [20.096, -2.133],
  [19.87, -0.176],
  [19.532, 2.034],
  [19.43, 3.56],
  [18.95, 6.401],
]
const distance = [0]
for (let i = 1; i < route.length; i++) {
  const [x, z] = route[i]
  distance.push(distance[i - 1] + Math.hypot(x - route[i - 1][0], z - route[i - 1][1]))
}
export const length = distance.at(-1)!
// On the way back from the window, take two steps clear of the cake case.
const counter = length - 2.12
export const walkLens = (aspect: number) =>
  Math.max(62, Math.min(99, (Math.atan(0.51 / aspect) * 360) / Math.PI))
export const points = {
  park: [0, 1.77, 0.038],
  terrace: [3, 1.92733, 0.09059],
  door: [5, 1.578, 0.031],
  threshold: [6, 1.63, -0.093],
  inside: [8, 3.01, -0.12],
  bar: [9, 2.189, -0.07],
  window: [11, 0.296, -0.145],
  exchange: [10, 0.913, -0.242],
} as const
export type Mark = keyof typeof points
export type Gaze = { x: number; z: number; yaw: number; pitch: number }
export function view(name: Mark): Gaze {
  const [index, yaw, pitch] = points[name]
  const [x, z] = name === 'exchange' ? pointAt(counter) : route[index]
  return { x, z, yaw, pitch }
}
export function pointAt(d: number): Point {
  if (d <= 0) return route[0]
  if (d >= length) return route.at(-1)!
  const j = distance.findIndex((v) => v >= d)
  const t = (d - distance[j - 1]) / (distance[j] - distance[j - 1])
  const [x, z] = route[j - 1]
  return [x + (route[j][0] - x) * t, z + (route[j][1] - z) * t]
}
function ease(a: number, b: number, n: number) {
  const t = Math.max(0, Math.min(1, (n - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export function bend(a: number, b: number, t: number) {
  return a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t
}
export const fixed = 1 / 60
export type Leg = Mark | 'return' | 'end'
export type Walk = ReturnType<typeof guide>

// A piecewise linear walk with continuous gaze and ease-in/out at the stops.
// One simulation tick per call. The renderer is free to run at any rate.
export function guide() {
  let d = 0,
    speed = 0,
    turnRate = 0,
    rest = 0,
    next = 0,
    back = false,
    age = 0
  let leg: Leg = 'park'
  const stops = [distance[3], distance[9], length, counter, 0]
  let sight = view('park')
  function step(
    tick: number,
    served: boolean,
    blocked: (x: number, z: number, nx: number, nz: number, clearance?: number) => boolean,
    guest?: Point,
  ) {
    const t = tick * fixed
    if (leg === 'end') return
    if (rest > 0) {
      speed = 0
      rest--
      age += fixed
      if (!rest && next === 3 && (t < 55 || (!served && t < 75))) rest = 1
      if (!rest) {
        if (next === 2) back = true
        next++
      }
    } else {
      const target = stops[next],
        gap = Math.abs(d - target)
      const [u, v] = pointAt(Math.max(0, d - 0.01))
      const following = back && blocked(sight.x, sight.z, u, v, 1.65)
      const limit = next === 3 ? 1.33 : following ? 1.05 : 2.25
      const cap = Math.min(limit, Math.sqrt(6.4 * gap))
      speed = Math.min(cap, speed + 3.3 * fixed)
      const future = d + (back ? -1 : 1) * Math.min(gap, speed * fixed)
      const [nx, nz] = pointAt(future)
      if (!blocked(sight.x, sight.z, nx, nz, back ? 0.85 : 0.56)) {
        d = future
        if (Math.abs(d - target) < 1e-6) {
          d = target
          age = 0
          if (next === 4) leg = 'end'
          else rest = [180, 360, 223, 1][next]
        }
      } else speed = 0
    }
    const [x, z] = pointAt(d)
    if (leg !== 'end')
      leg =
        next === 3
          ? 'exchange'
          : back
            ? 'return'
            : d < distance[3]
              ? 'park'
              : d < distance[5]
                ? 'terrace'
                : d < distance[7]
                  ? 'door'
                  : d < distance[9]
                    ? 'inside'
                    : d < length
                      ? 'bar'
                      : 'window'
    const look = (px: number, pz: number) => Math.atan2(px - x, z - pz)
    const [ax, az] = pointAt(d + (back ? -1 : 1) * 1.55)
    let yaw = look(ax, az),
      pitch = -0.035
    if (next === 3) {
      const swing = ease(length, counter, d)
      yaw = 0.34 + (0.913 - 0.34) * swing
      pitch = -0.166 - 0.076 * swing
      // Follow the guest towards the door before starting back. No sudden
      // pivot at the end of a long stop on a narrow phone screen.
      if (guest) {
        // Follow the actual position, including the earlier arrival on a
        // rainy evening. Frame both faces before the barista acknowledges.
        const aisle = ease(3.38, 2.12, guest[1])
        yaw = bend(yaw, look(Math.max(19.6, guest[0]), Math.max(-2.18, guest[1])) + 0.07, aisle)
        pitch += (-0.097 - pitch) * aisle
      } else if (served) {
        const turn = ease(53.4, 55, t)
        yaw = bend(yaw, look(19.87, -0.176), turn)
        pitch += (-0.07 - pitch) * turn
      }
    } else if (back) {
      if (d < 2.6) yaw = -1.567
      else if (d < distance[3] && d > distance[1])
        yaw = bend(yaw, look(0, 0), 0.37 * ease(distance[1], 17, d) * (1 - ease(17, distance[3], d)))
      pitch = -0.07 + 0.14 * ease(distance[5], distance[3], d)
    } else if (d < distance[3]) {
      yaw = bend(yaw, look(0, 1), 0.34 * ease(0, 6, d) * (1 - ease(12, 18, d)))
      pitch = 0.048
    } else if (d === distance[3]) {
      yaw = 1.73 + 0.47 * Math.sin(Math.min(1, age / 3) * Math.PI)
      pitch = 0.09
    } else if (d < distance[7]) {
      pitch = -0.03
    } else if (d < distance[9]) {
      yaw = bend(yaw, 2.23, 0.84 * ease(distance[8] - 0.44, distance[9], d))
      pitch = -0.09
    } else if (d === distance[9]) {
      yaw = 2.16 - 0.24 * Math.sin(age * 0.9) + 0.89 * ease(4.1, 6, age)
      pitch = -0.11 - 0.11 * Math.sin(age * 0.72)
    } else if (d < length) {
      yaw = bend(yaw, 2.46, ease(length - 2.3, length - 0.04, d))
      pitch = -0.116
    } else {
      // Pass the book wall on the turn instead of reversing through a post.
      yaw = 2.46 - 2.12 * ease(0.55, 3.45, age)
      pitch = -0.11 - 0.056 * ease(1, 3, age)
    }
    // Keep the same path and event times. Limit both the angular speed and
    // how quickly the automatic camera can change direction at a bend.
    const delta = bend(sight.yaw, yaw, 1) - sight.yaw
    const desired = 1.5 * Math.tanh(4 * delta)
    turnRate += Math.min(5.8 * fixed, Math.max(-5.8 * fixed, (desired - turnRate) * 0.23))
    sight = {
      x,
      z,
      yaw: sight.yaw + turnRate * fixed,
      pitch: sight.pitch + (pitch - sight.pitch) * 0.072,
    }
  }
  return {
    step,
    get sight() {
      return sight
    },
    get leg() {
      return leg
    },
    get metres() {
      return d
    },
    get progress() {
      return back ? 1 - d / (2 * length) : d / (2 * length)
    },
  }
}
