import type { Point } from './bounds.ts'
import { bar, inCafe } from './district.ts'
import { trading } from './timetable.ts'

// One pair from the existing crowd. Both entrances and the return path are
// walked in park coordinates. Only an explicit scene replay resets positions.
export const customerId = 11,
  friendId = 6
export const serviceTime = 6.5
const firstOrder = 10 * 60
export const visitTime = (minute: number) => minute >= firstOrder && minute < 21 * 60 + 30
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
// Other side of the same shade, or a neighbouring spot at the fountain.
const underCanvas: Point[] = [bar(15.22, -1.96), bar(15.22, -3.28)]
const byBasin: Point[] = [
  [10.3, 2.5],
  [10.5, 1.16],
]
const corner: Point = [11.8, 0.5]
const cafe: Point[] = [
  [11.9, -1.7],
  bar(12.6, -6.02),
  bar(17.31, -6.02),
  bar(17.31, -4.72),
  bar(19.65, -4.72),
  bar(19.68, -2.75),
  // Stand within reach of the counter, off the centre of the aisle.
  bar(20.075, 0.84),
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
function stride(a: Walker, dt: number, pace: number, gaze: Point, viewer?: Point) {
  const to = a.path[0]
  const [x, z] = a.p
  const dx = (to ?? gaze)[0] - x,
    dz = (to ?? gaze)[1] - z
  const d = Math.hypot(dx, dz)
  // Distance to the first intersection of this leg with the visitor's
  // personal space. A visitor just behind us must never prevent retreat.
  let space = Infinity
  if (viewer && to && d > 0) {
    const u = viewer[0] - x,
      v = viewer[1] - z
    const forward = (u * dx + v * dz) / d,
      side = (u * dz - v * dx) / d
    if (forward > 0 && Math.abs(side) < 0.74) {
      const gap = forward - Math.sqrt(0.74 ** 2 - side ** 2)
      if (gap < d) space = Math.max(0, gap)
    }
  }
  const turn = Math.atan2(dx, -dz) - a.angle
  const delta = Math.atan2(Math.sin(turn), Math.cos(turn))
  if (d > 0.001) a.angle += delta * (1 - Math.exp(-dt * 8))
  const speed = to
    ? pace * Math.max(0.18, Math.cos(delta)) * (a.path.length > 1 ? 1 : Math.min(1, 0.22 + d * 1.7))
    : 0
  a.speed += (Math.min(speed, space * 2.8) - a.speed) * (1 - Math.exp(-dt * 9))
  if (to) {
    const step = Math.min(d, dt * a.speed, space)
    if (step >= d) {
      a.p = to
      a.path.shift()
    } else a.p = [x + (dx * step) / d, z + (dz * step) / d]
    a.stride += step * 4.1
  }
  a.standing = !a.path.length || space < 0.04
  return space < 0.36
}

export function appointment(a: Walker, b: Walker, path: (from: Point, to: Point, avoid?: Point) => Point[]) {
  let leg: Leg = 'done',
    wait = 0,
    wet = false,
    ready = true
  const pair = [a, b]
  let progress = 0
  let held = 0,
    service = 0
  let accompanying = false
  let alternate = false
  function depart(viewer?: Point) {
    // The next terrace corner may itself be occupied. On a long wait,
    // pick up the open-air route beyond the obstruction. If the pavement
    // is completely blocked, stay put until the way is clear.
    const next = viewer && Math.hypot(viewer[0] - home[0][0], viewer[1] - home[0][1]) < 1 ? 1 : 0
    const exit = path(a.p, home[next], viewer)
    held = 0
    if (!exit.length) return false
    a.path = exit.concat(home.slice(next + 1))
    leg = 'home'
    return true
  }
  function meet(raining: boolean, replay: boolean) {
    wet = raining
    ready = false
    accompanying = true
    alternate = false
    progress = 0
    held = service = 0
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
  function step(dt: number, minute: number, raining: boolean, viewer?: Point) {
    const open = trading('cafe', minute)
    if (!open || minute < firstOrder) ready = true
    if (leg === 'done' && ready && open && visitTime(minute)) meet(raining, false)
    if (leg === 'done') return
    // Meet under the parasol if rain starts before the two have met.
    if (leg === 'approach' && wet !== raining) {
      wet = raining
      alternate = false
      held = 0
      const point = wet ? rain : dry
      a.path = path(a.p, point[0])
      b.path = path(b.p, point[1])
    }
    if (leg === 'approach' && viewer && held >= 1.1) {
      const usual = wet ? rain : dry
      const occupied = usual.some(([x, z]) => Math.hypot(x - viewer[0], z - viewer[1]) < 0.92)
      const targets = occupied ? (wet ? underCanvas : byBasin) : usual
      const way = path(a.p, targets[0], viewer),
        other = path(b.p, targets[1], viewer)
      if (way.length && other.length) {
        a.path = way
        b.path = other
        alternate = occupied
      }
      held = 0
    }
    if (leg === 'approach' && !a.path.length && !b.path.length) {
      leg = 'chat'
      wait = wet ? 3.4 : 5
    }
    if (leg === 'chat' && (wait -= dt) <= 0) {
      leg = 'enter'
      a.path = wet ? [...cafe] : [corner, ...cafe]
      b.path = wet ? [[11, -7], [8, -11], approach] : [[10, -5], approach]
      if (alternate) {
        const entry = path(a.p, cafe[0], viewer),
          away = path(b.p, b.path[0], viewer)
        a.path = [...(entry.length ? entry : path(a.p, cafe[0])), ...cafe.slice(1)]
        b.path = [...(away.length ? away : path(b.p, b.path[0])), ...b.path.slice(1)]
      }
    }
    if (leg === 'enter') {
      progress = cafe.length - a.path.length
      if (!a.path.length) {
        leg = 'order'
      }
    }
    if (leg === 'order' && open) service = Math.min(serviceTime, service + dt)
    if ((leg === 'enter' && (!open || held >= 9)) || (leg === 'order' && (!open || service >= serviceTime))) {
      // Closing or giving up a long wait retraces only the part traversed.
      if (progress >= 2) {
        leg = 'leave'
        held = 0
        a.path = cafe.slice(1, progress).reverse()
      } else if (!depart(viewer)) {
        a.speed = 0
        return
      }
    }
    if ((leg === 'leave' || leg === 'home') && held >= 2.4 && !inCafe(...a.p)) depart(viewer)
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
    let yielding = stride(
      a,
      dt,
      indoors ? 0.84 : raining ? 1.57 : 1.26,
      leg === 'order' ? bar(22, 0.84) : b.p,
      leg === 'approach' || leg === 'enter' || leg === 'leave' || (leg === 'home' && a.p[1] > -10)
        ? viewer
        : undefined,
    )
    if (accompanying) {
      yielding = stride(b, dt, 1.41, a.p, leg === 'approach' ? viewer : undefined) || yielding
      if (!b.path.length && leg !== 'approach' && leg !== 'chat') {
        accompanying = false
        b.wait = 1
      }
    }
    held = yielding ? held + dt : 0
  }
  return {
    step,
    replay: (raining: boolean) => meet(raining, true),
    stage: () => leg,
    together: () => accompanying,
    serving: () => service,
    customer: () => (leg === 'enter' || leg === 'leave' ? a.p : undefined),
    yielding: () => held > 0,
    // Only resist movement *towards* the visitor. Always allow the player
    // to back out, including after resuming from a saved position.
    inWay(x: number, z: number, nx: number, nz: number, clearance = 0.56) {
      if (leg === 'done' || (leg === 'home' && a.p[1] <= -10)) return false
      function nearer([u, v]: Point) {
        const next = (nx - u) ** 2 + (nz - v) ** 2
        return next < clearance ** 2 && next < (x - u) ** 2 + (z - v) ** 2
      }
      return nearer(a.p) || ((leg === 'approach' || leg === 'chat') && nearer(b.p))
    },
  }
}
