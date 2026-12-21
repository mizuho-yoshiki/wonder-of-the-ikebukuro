import { commuteLeg, type InView } from './commuting.ts'
import type { Bounds, Point } from './bounds.ts'
import { door, hall, bar, foyer, inHall } from './district.ts'
import { distance, route } from './routes.ts'
import { ramp, type Facility } from './daylight.ts'
import { trading } from './timetable.ts'

export type Person = 'desk' | 'cafe' | 'reader' | 23 | 26 | 29
export function exitRoute(w: Bounds, id: Person, start: Point) {
  const line: Point[] = [start]
  // Behind counters the player collision model deliberately covers the staff
  // workspace. Guide employees through actual service gaps first.
  if (id === 'cafe') {
    line.push(
      bar(22.06, -3.68),
      bar(21.96, -4.44),
      bar(20.06, -4.47),
      bar(19.44, -4.71),
      bar(18.25, -4.68),
      bar(16.97, -4.52),
    )
  } else if (id === 'desk') {
    line.push(hall(10.83, 21.12), hall(9.24, 19.64))
  } else if (id === 'reader') {
    line.push(hall(11.71, 31.85))
  }
  const add = (to: Point) => {
    const path = route(w, line.at(-1)!, to)
    if (path.length) line.push(...path)
    return !!path.length
  }
  if (id === 'cafe') {
    add([12.19, -9.56])
    add([6.23, -14.18])
    add([-4.11, -14.21])
  } else {
    const [u, v] = foyer(...line.at(-1)!)
    const side = id === 26 || id === 'reader'
    if (inHall(...start, 2.92) || id === 'desk' || id === 'reader') {
      const frame = (d: number) =>
        side
          ? hall(d, door + (id === 26 ? 0.32 : -0.26))
          : hall(door + (id === 23 ? 0.32 : id === 29 ? -0.33 : 0), d)
      if (Math.min(u, v) > 5.14) add(frame(5))
      add(frame(2.48))
      add(side ? hall(-.72, door) : hall(door, -.72))
    }
    if (side) {
      add([-48.51, -21.25])
      add([-41, -26.75])
      add(id === 26 ? [-28, -30.24] : [-34.31, -32.62])
    } else {
      add([-39.66, -3.47])
      add([-31.42, -6.72])
      add(id === 'desk' ? [-20.41, -13.03] : id === 23 ? [-22.34, -5.75] : [-14.38, -9.26])
    }
  }
  return line
}
const settings: Record<Person, [number, number]> = {
  desk: [2.85, 1.36],
  cafe: [1.48, 1.28],
  reader: [2.34, 1.12],
  23: [0.48, 1.27],
  26: [1.24, 1.45],
  29: [0.1, 1.51],
}
// One distance cursor runs both ways, even if the player rolls the clock
// back halfway through closing. The original tour resumes at the same point.
export function commute(w: Bounds, id: Person, sees: InView = () => false) {
  let street: ReturnType<typeof commuteLeg> | undefined
  const facility: Facility = id === 'cafe' ? 'cafe' : 'desk'
  const [delay, speed] = settings[id]
  let path: Point[] = [],
    lengths: number[] = [],
    total = 0,
    s = 0,
    yaw = 0,
    step = 0,
    power = 0,
    initialized = false
  return (minute: number, dt: number, home: Point, facing: number, reset = false) => {
    if (reset) {
      path = []
      street = undefined
      power = 0
      step = 0
    }
    const open = trading(facility, minute)
    if (!path.length && open) {
      initialized = true
      return
    }
    if (!path.length) {
      path = exitRoute(w, id, [...home])
      lengths = [0]
      for (let j = 1; j < path.length; j++) lengths.push(lengths[j - 1] + distance(path[j - 1], path[j]))
      total = lengths.at(-1)!
      yaw = facing
      s = initialized ? -delay * speed : total
      initialized = true
    }
    // Preserve the pedestrian at the far end of the route while followed.
    // An initially closed facility starts with no one on the street.
    if (s >= total && (street || open)) {
      const end = path.at(-1)!
      if (!street) street = continuation(end)
      if (open && !street.isLive() && !street.approach()) {
        // An unobstructed view of both paths: wait for a camera turn.
        return { point: end, yaw, step, power: 0, alpha: 0, seat: 0, facility }
      }
      const a = street.step(open, dt, speed)
      step += 4.24 * a.d
      power += (Number(a.d > 0) - power) * (1 - Math.exp(-12 * dt))
      if (a.angle !== null)
        yaw += Math.atan2(Math.sin(a.angle - yaw), Math.cos(a.angle - yaw)) * (1 - Math.exp(-dt * 8.1))
      if (!open || !a.home)
        return { point: a.point, yaw, step, power, alpha: Number(a.live), seat: 0, facility }
      street = undefined
      s = total - 1e-7
      dt = 0
    }
    function continuation(end: Point) {
      const side = end[1] < -20
      const targets: Point[] = side
        ? [
            [-49, -26],
            [-13, -30],
          ]
        : [
            [-34, -9],
            [10, -14.3],
          ]
      return commuteLeg(w, end, targets, sees)
    }
    const prev = s
    s = Math.min(total, Math.max(-delay * speed, s + (open ? -1 : 1) * dt * speed))
    if (open && s <= -delay * speed) {
      path = []
      street = undefined
      power = 0
      return
    }
    if (s === total && prev < total) {
      street = continuation(path.at(-1)!)
      street.leave()
    }
    const progress = Math.max(0, s)
    let i = 1
    while (i < path.length - 1 && lengths[i] < progress) i++
    const [x, z] = path[i - 1],
      dx = path[i][0] - x,
      dz = path[i][1] - z
    const f = (progress - lengths[i - 1]) / Math.max(0.0001, lengths[i] - lengths[i - 1])
    const d = Math.abs(progress - Math.max(0, prev))
    step += 4.24 * d
    power += (Number(d > 0) - power) * (1 - Math.exp(-12 * dt))
    const goal =
      s < 0 && (id !== 'reader' || s < -speed)
        ? facing
        : Math.atan2(-dx, -dz) + (open && s > 0 ? Math.PI : 0)
    yaw += Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw)) * (1 - Math.exp(-dt * 8.1))
    const point: Point = [x + dx * f, z + dz * f]
    return {
      point,
      yaw,
      step,
      power,
      alpha: Number(s < total || !!street),
      seat: id === 'reader' ? 1 - ramp(s, -1.16, 0) : 0,
      facility,
    }
  }
}
