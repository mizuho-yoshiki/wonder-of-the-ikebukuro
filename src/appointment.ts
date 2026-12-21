import type { Point } from './bounds.ts'
import { bar, inCafe } from './district.ts'
import { trading } from './timetable.ts'

// One pair from the existing crowd. Both entrances and the return path are
// walked in park coordinates. Only an explicit scene replay resets positions.
export const customerId = 11,
  friendId = 6
const start: Point = [7.3, 3.41],
  approach: Point = [7, -11]
const dry: Point[] = [
  [9.1, 1.7],
  [9.3, 0.36],
]
const rain: Point[] = [
  [13.38, -0.16],
  [13.62, -1.48],
]
const corner: Point = [11.8, 0.5]
const cafe: Point[] = [
  [11.9, -1.7],
  bar(12.6, -6.02),
  bar(17.31, -6.02),
  bar(17.31, -4.72),
  bar(19.65, -4.72),
  bar(19.68, -2.75),
  bar(19.68, 0.84),
]
const home: Point[] = [
  [11, -10],
  [8, -16],
  [11, -20],
  [13.4, -24.6],
]
type Walker = {
  p: Point
  speed: number
  angle: number
  stride: number
  standing: boolean
  path: Point[]
  wait: number
  chat: boolean
  sheltering: boolean
  lastPeriod: number
}
type Leg = 'approach' | 'chat' | 'enter' | 'order' | 'leave' | 'home' | 'done'

// Advance no farther than the next corner, even on a slow frame. The narrow
// cafe door must be passed down the centre in both directions.
function stride(a: Walker, dt: number, pace: number, gaze: Point) {
  const to = a.path[0]
  const [x, z] = a.p
  const dx = (to ?? gaze)[0] - x,
    dz = (to ?? gaze)[1] - z
  const d = Math.hypot(dx, dz)
  const turn = Math.atan2(dx, -dz) - a.angle
  const delta = Math.atan2(Math.sin(turn), Math.cos(turn))
  if (d > 0.001) a.angle += delta * (1 - Math.exp(-dt * 8))
  const speed = to
    ? pace * Math.max(0.18, Math.cos(delta)) * (a.path.length > 1 ? 1 : Math.min(1, 0.22 + d * 1.7))
    : 0
  a.speed += (speed - a.speed) * (1 - Math.exp(-dt * 9))
  if (to) {
    const step = Math.min(d, dt * a.speed)
    if (step >= d) {
      a.p = to
      a.path.shift()
    } else a.p = [x + (dx * step) / d, z + (dz * step) / d]
    a.stride += step * 4.1
  }
  a.standing = !a.path.length
}

export function appointment(a: Walker, b: Walker, path: (from: Point, to: Point) => Point[]) {
  let leg: Leg = 'done',
    wait = 0,
    wet = false,
    ready = true
  const pair = [a, b]
  let progress = 0
  let accompanying = false
  function meet(raining: boolean, replay: boolean) {
    wet = raining
    ready = false
    accompanying = true
    progress = 0
    leg = 'approach'
    for (const [i, p] of pair.entries()) {
      const origin = i === 0 ? start : approach
      if (replay) {
        p.p = origin
        p.angle = i === 0 ? 0.9 : Math.PI
        p.speed = 0
      }
      p.path = replay ? [] : path(p.p, origin)
      p.chat = p.sheltering = p.standing = false
      p.lastPeriod = -1
    }
    a.path.push(...(wet ? [corner, rain[0]] : [dry[0]]))
    b.path.push(...(wet ? [[11.8, -3.8] as Point, rain[1]] : [[7.2, -5.5] as Point, dry[1]]))
  }
  function step(dt: number, minute: number, raining: boolean) {
    const open = trading('cafe', minute)
    if (!open || minute < 600) ready = true
    if (leg === 'done' && ready && open && minute >= 600 && minute < 1290) meet(raining, false)
    if (leg === 'done') return
    // Meet under the parasol if rain starts before the two have met.
    if (leg === 'approach' && wet !== raining) {
      wet = raining
      const point = wet ? rain : dry
      a.path = path(a.p, point[0])
      b.path = path(b.p, point[1])
    }
    if (leg === 'approach' && !a.path.length && !b.path.length) {
      leg = 'chat'
      wait = wet ? 3.4 : 5
    }
    if (leg === 'chat' && (wait -= dt) <= 0) {
      leg = 'enter'
      a.path = wet ? [...cafe] : [corner, ...cafe]
      b.path = wet ? [[11, -7], [8, -11], approach] : [[10, -5], approach]
    }
    if (leg === 'enter') {
      progress = cafe.length - a.path.length
      if (!a.path.length) {
        wait = 6.5
        leg = 'order'
      }
    }
    if ((leg === 'enter' && !open) || (leg === 'order' && (!open || (wait -= dt) <= 0))) {
      // A clock jump at closing retraces only the part already traversed.
      leg = 'leave'
      a.path = progress < 2 ? path(a.p, cafe[1]) : cafe.slice(1, progress).reverse()
    }
    if (leg === 'leave' && !a.path.length) {
      leg = 'home'
      a.path = [...home]
    }
    if (leg === 'home' && !a.path.length) {
      leg = 'done'
      a.wait = 3
      return
    }
    a.chat = b.chat = leg === 'chat'
    a.sheltering = leg === 'chat' && wet
    const indoors = inCafe(...a.p)
    stride(a, dt, indoors ? 0.84 : raining ? 1.57 : 1.26, leg === 'order' ? bar(22, 0.84) : b.p)
    if (accompanying) {
      stride(b, dt, 1.41, a.p)
      if (!b.path.length && leg !== 'approach' && leg !== 'chat') {
        accompanying = false
        b.wait = 1
      }
    }
  }
  return {
    step,
    replay: (raining: boolean) => meet(raining, true),
    stage: () => leg,
    together: () => accompanying,
  }
}
