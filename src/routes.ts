import { walkSpeed, lookAhead } from './pace.ts'
import { PersonalSpace, shoulderTurn } from './passing.ts'
import { afterParkStop, parkWalk, readerId, shelterInRain } from './parkWalk.ts'
import { rainViews, rainStops, type RainScene } from './rainStops.ts'
import { laneFront } from './shopRoofs.ts'
import { carriesUmbrella } from './umbrella.ts'
import { covered, door, hall } from './district.ts'
import { appointment, customerId, friendId } from './appointment.ts'
import type { Weather } from './calendar.ts'
import type { Bounds, Point } from './bounds.ts'
type Stop = [number, number, number?, number?] // x, z, dwell in seconds, gaze angle
type Tour = {
  schedule?: [number, number, number, number]
  coat: string
  stops: Stop[]
  actor: number
}
const east = Math.PI / 2,
  west = -east
// Stops stay on their side of the road. A pair meets by the fountain,
// lingers, and continues to the theatre. Others browse, commute and take breaks.
export const tours: Tour[] = [
  {
    actor: 1,
    coat: '#b58b62',
    stops: [
      [3.87, -4.85, 1, 0.68],
      [3.84, -4.67, 7, east],
      [-4.7, -5.5],
      [-17, -13.1],
      [-26, -12, 8],
      [-14, -14],
      [6, -12],
    ],
  },
  {
    actor: 7,
    coat: '#6d3541',
    stops: [
      [7.72, -6.25],
      [5.36, -4.65, 7, west],
      [-4.4, -6.91],
      [-16.7, -14.49],
      [-25, -13.3, 8],
      [-13, -15.5],
      [7, -13.4],
    ],
  },
  {
    actor: 4,
    schedule: [0, 2, 4, 4],
    coat: '#375768',
    stops: [
      [41.6, -2.6, 3, east],
      [40.08, -12],
      [41.93, -20.16, 7, east],
      [39.66, -29.5],
      [41.9, -35.31, 4, east],
      [39.72, -19],
    ],
  },
  {
    actor: 3,
    schedule: [2, 0, 0, 3],
    coat: '#d6b99c',
    stops: [
      [39.56, 10.8, 6, 1.86],
      [38.36, 5.9],
      [39.26, -1.7],
      [40.96, -7.4, 6, east],
      [39.2, -13.4],
      [38.95, 4.8],
    ],
  },
  {
    actor: 6,
    schedule: [0, 2, 4, 1],
    coat: '#434756',
    stops: [
      [15.7, -21.55],
      [9.8, -13.27],
      [6.36, -1.7, 4, west],
      [5.7, 10],
      [14, 14.5],
      [25, 12],
      [25, -19],
    ],
  },
  {
    actor: 9,
    schedule: [2, 0, 4, 3],
    coat: '#426252',
    stops: [
      [-5.3, -3.2, 4, 1.97],
      [-9.8, 4],
      [-14, -7],
      [-6, -13],
      [7.4, -9],
      [1, -6.2],
    ],
  },
  {
    actor: 11,
    schedule: [0, 2, 3, 0],
    coat: '#cf9252',
    stops: [
      [12.7, 1.9, 6, east],
      [7.3, 3.41],
      [0.4, 5.94],
      [-6, 4.2, 5, 1],
      [7, 7],
      [11.8, 6.6],
    ],
  },
  {
    actor: 13,
    schedule: [5, 1, 3, 5],
    coat: '#243758',
    stops: [
      [39.72, -32],
      [40.1, -23.88],
      [39.5, -10.3],
      [42, -8.44, 5, east],
      [40, -13.5],
      [41.92, -28.71, 6, east],
      [39, -37],
    ],
  },
  {
    actor: 10,
    schedule: [1, 3, 5, 2],
    coat: '#b4a399',
    stops: [
      [-13, -19],
      [-27, -15.2, 6, west],
      [-25, -5],
      [-12, -4.6],
      [-4.7, -11],
      [-4.3, -18.9, 6, 2.93],
    ],
  },
  {
    actor: 15,
    schedule: [6, 2, 3, 4],
    coat: '#545459',
    stops: [
      [19, -25.22],
      [4.46, -13.4],
      [-15, -12],
      [-27, -9, 6, west],
      [-20, -21],
      [2, -26],
      [17, -26.4],
    ],
  },
  {
    actor: 12,
    schedule: [2, 0, 2, 3],
    coat: '#9b664b',
    stops: [
      [40.48, -18.2],
      [40.18, -25.6],
      [42.28, -27.51, 5, east],
      [39.5, -37.5],
      [39.34, -15.4],
    ],
  },
  {
    actor: 19,
    schedule: [0, 3, 2, 4],
    coat: '#877f65',
    stops: [
      [-11.7, -8.42],
      [-3.1, -6.49],
      [5.31, 3.63, 5, -0.9],
      [10.2, 6.73],
      [12.6, -6.69],
      [4.71, -12.68],
    ],
  },
  {
    actor: 14,
    coat: '#984b3c',
    stops: [
      [14.2, -4.7],
      [7.18, -6.21, 3, -2.24],
      [1.1, -12.81],
      [-9.3, -12],
      [1.12, -18.9],
    ],
  },
  {
    actor: 18,
    coat: '#558182',
    stops: [
      [39, 14.16],
      [39.99, -0.58],
      [42.14, -2.15, 7, east],
      [39.1, 5.55],
      [40.1, 9.05, 5, 1.84],
    ],
  },
  {
    actor: 17,
    coat: '#b0a494',
    stops: [
      [-22, -29.6],
      [-8, -28.76],
      [6, -25.5],
      [9.1, -9.43],
      [1, -14.66],
      [-10, -22],
    ],
  },
  {
    actor: 21,
    coat: '#574636',
    stops: [
      [-5.21, 3.52],
      [5.91, 4.39],
      [11.2, 1.01, 7, east],
      [2.55, 11],
      [-5.9, 7],
    ],
  },
  {
    actor: 22,
    coat: '#555c71',
    stops: [
      [40.44, -38.61],
      [39.4, -18.34],
      [40.5, -5.83],
      [40.4, -1.7],
      [38.4, 9.02],
      [38.62, -16.35],
    ],
  },
  {
    actor: 25,
    coat: '#bd7451',
    stops: [
      [-15, -13.41],
      [-19.11, -17],
      [-27, -10.78, 4, west],
      [-18.94, -4.7],
      [-5.3, -5.68],
      [-11.51, -14.2],
    ],
  },
]
// Indices refer to a morning, lunch, evening and night destination.
// A new destination takes effect at a stop, never by teleporting a walker.
const inside = (u: number, v: number, wait = 0, gaze?: number): Stop => [...hall(u, v), wait, gaze]
export const districtWalks: Tour[] = [
  {
    actor: 23,
    coat: '#804e41',
    schedule: [0, 2, 3, 1],
    stops: [
      inside(8.1, 15.1, 3),
      inside(11.62, 18.26, 6, -1.2),
      inside(17.6, 23.1, 4),
      inside(11.45, 27.96, 5, -1.21),
      inside(9.91, 18.4),
    ],
  },
  {
    actor: 26,
    coat: '#425067',
    schedule: [1, 0, 3, 4],
    stops: [
      inside(30.54, 23.1, 1),
      inside(31.09, 28.69, 4),
      inside(32.88, 21.23, 4),
      inside(32.42, 14.49, 5, 1.9),
      inside(31.74, 9.33, 3),
    ],
  },
  {
    actor: 27,
    coat: '#777051',
    schedule: [0, 2, 3, 1],
    stops: [
      [-4.3, -38.08, 6, 0],
      [-9.92, -36.26],
      [-16.9, -34.2, 4, 2.56],
      [-19.1, -37.77, 7, 0],
      [-11, -35.55],
    ],
  },
  {
    actor: 28,
    coat: '#916755',
    schedule: [2, 4, 1, 3],
    stops: [
      [48.38, -14.68],
      [58.19, -17.02, 4, 0],
      [65.16, -17.37, 4, 0],
      [72.03, -17.69, 4, 0],
      [77.55, -16.46],
      [64.12, -14.65],
    ],
  },
  {
    actor: 31,
    coat: '#283944',
    schedule: [4, 1, 0, 3],
    stops: [
      [68.27, -15.76],
      [73.83, -15.48, 4, 3.1],
      [65.1, -15.4],
      [63.42, -17.41, 3, 0],
      [53.34, -15.63, 1],
    ],
  },
  {
    actor: 29,
    coat: '#b1956d',
    schedule: [0, 3, 4, 6],
    stops: [
      [-31.42, -6.72, 2],
      [-40.32, -4.39],
      inside(door, -1.2),
      inside(door, 2.36),
      inside(9.15, 7.51, 2),
      inside(10.51, 13.9, 5),
      inside(9.15, 6.8),
      inside(door, 2.36),
      inside(door, -1.2),
      [-37.2, -6.97],
    ],
  },
  parkWalk,
]
// Shopfront errands stay on one kerb. The signal network owns the
// crossings. Use the bends beside the trees and the bicycle rank also
// on the return, without taking a shortcut through a planted bed.
export const forkWalks: Tour[] = [
  {
    actor: 61,
    coat: '#825956',
    stops: [
      [-153.86, -191.31],
      [-163.17, -193.978],
      [-170.028, -195.82],
      [-170.156, -197.244, 6, 0.32],
      [-169.66, -195.97],
      [-147.364, -189.52],
      [-142.66, -188.12],
      [-141.77, -189.28, 4, -0.48],
      [-143.12, -188.339],
    ],
  },
  {
    actor: 62,
    coat: '#405265',
    stops: [
      [-185.69, -201.22],
      [-194.164, -203.488],
      [-199.78, -205.12],
      [-200.68, -205.826, 8, 0.27],
      [-199.1, -204.793],
      [-191.835, -202.774],
      [-191.442, -204.674, 5, 0.25],
      [-191.855, -202.743],
      [-186.42, -201.312],
      [-185.851, -202.797, 6, 0.17],
    ],
  },
  {
    actor: 63,
    coat: '#998363',
    stops: [
      [-189.066, -160.378],
      [-178.298, -164.159],
      [-173.92, -165.558, 6, 2.672],
      [-176.38, -164.79],
      [-190.907, -159.732],
      [-198.64, -156.461, 3, 2.85],
      [-191.294, -159.496],
      [-190.154, -158.443, 7, 2.983],
    ],
  },
  {
    actor: 64,
    coat: '#294754',
    stops: [
      [-132.54, -163.397],
      [-145.458, -166.904],
      [-149.186, -167.893],
      [-152.985, -164.924],
      [-155.79, -162.66],
      [-154.64, -159.811, 4, 1.91],
      [-155.75, -162.56],
      [-152.975, -164.902],
      [-148.33, -167.697],
      [-136.35, -164.426],
      [-126.7, -162.009],
      [-123.8, -161.217],
      [-115.82, -159.038],
      [-113.201, -158.34, 3, 2.867],
      [-115.82, -159.038],
      [-123.8, -161.217],
      [-126.7, -162.009],
    ],
  },
]
// Different destinations and dwell times at lunch, last orders and rush hour.
const extras: Tour[] = [
  {
    actor: 51,
    coat: '#2f414c',
    stops: [
      [-18.4, -36.4],
      [-11, -36.72],
      [-8, -37.54, 9, 0],
      [-13.5, -35.7],
      [-22, -36.2, 4, 0],
    ],
  },
  {
    actor: 52,
    coat: '#874846',
    stops: [
      [54.8, -16.18],
      [60.02, -17.26, 7, 0],
      [62.86, -15.32],
      [74.45, -17.11, 8, 0],
      [61.43, -15.61],
    ],
  },
  {
    actor: 53,
    coat: '#c9b497',
    stops: [
      [72, -16.3, 5, 0],
      [66, -15.61],
      [58.99, -17.09, 7, 0],
      [67.1, -15.84],
    ],
  },
  {
    actor: 54,
    coat: '#46566b',
    stops: [
      [39.52, -26.35],
      [41, -20.6, 6, east],
      [40.75, -10.48, 9, east],
      [39.49, -18.98],
    ],
  },
  {
    actor: 55,
    coat: '#bdaf94',
    stops: [
      [-11.91, -36.36, 2, 0],
      [-16.01, -35.95],
      [-20.72, -37.6, 7, 0],
      [-17.5, -35.34],
    ],
  },
  {
    actor: 56,
    coat: '#425c4b',
    stops: [
      [57.12, -17.1, 7, 0],
      [69.01, -15.62],
      [69.66, -17.61, 5, 0],
      [68.06, -15.25],
    ],
  },
  {
    actor: 57,
    coat: '#997655',
    stops: [
      [41.54, -9.28, 7, east],
      [39.46, -6.2],
      [40.1, -19.8, 3, east],
      [40.3, -12.2],
    ],
  },
  {
    actor: 58,
    coat: '#3c353a',
    stops: [
      [76.56, -15.53],
      [73.31, -17.72, 6, 0],
      [71.5, -16.14],
      [61.05, -17.32, 7, 0],
    ],
  },
]
export function footfall(id: number, m: number) {
  const hour = m / 60
  const between = (a: number, b: number) => Number(a < b ? hour >= a && hour < b : hour >= a || hour < b)
  switch (id) {
    case 61:
      return between(9, 23.5)
    case 62:
      return between(6, 24)
    case 63:
      return between(9.5, 21)
    case 64:
      return between(7, 22)
    case 51:
    case 55:
      return between(6, 10) || between(16, 20)
    case 54:
    case 57:
      return between(11, 14) || between(17, 23)
    case 52:
    case 53:
    case 56:
    case 58:
      return between(17 + (id % 3) * 0.5, 1)
    case 28:
      return between(7, 2)
    case 31:
      return between(10, 23.5)
    case 27:
    case readerId:
      return between(5, 24)
    case 1:
    case 7:
      return 1
    default:
      return id % 4 === 0 ? 1 : between(6 + (id % 3), 22 + (id % 3))
  }
}
export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const heading = (a: Point, b: Point) => Math.atan2(b[0] - a[0], a[1] - b[1])
const turn = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
function clearLine(w: Bounds, a: Point, b: Point, viewer?: Point) {
  // A 21 cm segment sample can miss a tangent to the player just as a
  // stopped customer steps away. Check the closest point analytically.
  if (viewer) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1]
    const u = viewer[0] - a[0],
      v = viewer[1] - a[1]
    const t = Math.min(1, (u * dx + v * dz) / (dx * dx + dz * dz || 1))
    if (t > 0 && (u - t * dx) ** 2 + (v - t * dz) ** 2 < 0.755 ** 2) return false
  }
  const steps = Math.ceil(distance(a, b) / 0.21)
  for (let j = 1; j < steps; j++) {
    const f = j / steps
    if (!w.clear(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0.34)) return false
  }
  return true
}
// Beside the three fabric awnings the stacked crates and the coffee
// sign reduce the walking width. Separate opposing traffic before the
// pinch point. Blend back to the real destination for the last steps.
const [laneStart, laneEnd] = laneFront
const slope = (laneEnd[1] - laneStart[1]) / (laneEnd[0] - laneStart[0])
function inShopLane([x, z]: Point) {
  return x > laneStart[0] - 4.5 && x < laneEnd[0] + 4 && z > -19 && z < -13.5
}
function alongShops(p: Point, target: Point, w: Bounds, observer?: Point) {
  const dx = target[0] - p[0],
    dz = target[1] - p[1],
    span = Math.abs(dx)
  // Give someone browsing a window room for their umbrella. The far
  // edge can be a wall or another rack, so look on both sides.
  if (observer && span > 0.45) {
    const [x, z] = observer
    const ahead = (x - p[0]) * Math.sign(dx)
    if (ahead > 0 && ahead < Math.min(span, 2.5) && Math.abs(z - p[1]) < 1.24) {
      const side = p[1] < z ? -1 : 1
      for (const k of [side, -side]) {
        const around = z + k * 1.055
        if (w.clear(x, around, 0.305))
          return Math.atan2(Math.sign(dx) * Math.max(0.5, ahead), p[1] - around)
      }
    }
  }
  if (span <= 1.3 || target[1] < -19 || target[1] > -13.2) return heading(p, target)
  const lead = Math.min(2, span) * Math.sign(dx)
  const front = laneStart[1] + (p[0] + lead - laneStart[0]) * slope
  const lane = front + (dx > 0 ? 1.95 : 3.2)
  const direct = p[1] + (dz * lead) / dx
  return Math.atan2(lead, p[1] - direct - (lane - direct) * Math.min(1, (span - 1.3) / 1.7))
}
// The small grid is searched only when the direct line between stops is occluded.
// Pull the result taut so that walkers do not turn at every cell.
export function route(w: Bounds, from: Point, to: Point, viewer?: Point): Point[] {
  if (clearLine(w, from, to, viewer)) return [to]
  type Node = { p: Point; cost: number; estimate: number; back?: Node }
  const open: Node[] = [{ p: from, cost: 0, estimate: 0 }],
    visited = new Map<number, number>()
  for (let i = 0; open.length && i < 2600; i++) {
    let k = 0
    for (let j = 1; j < open.length; j++) if (open[j].estimate < open[k].estimate) k = j
    const best = open[k]
    open[k] = open[open.length - 1]
    open.pop()
    if (distance(best.p, to) < 1.55 && clearLine(w, best.p, to, viewer)) {
      const points: Point[] = [to]
      let cur: Node | undefined = best
      while (cur?.back) {
        if (!clearLine(w, cur.back.p, points[0], viewer)) points.unshift(cur.p)
        cur = cur.back
      }
      return points
    }
    for (let x = -1; x < 2; x++)
      for (let z = -1; z < 2; z++) {
        if (!x && !z) continue
        const p: Point = [best.p[0] + x * 0.75, best.p[1] + z * 0.75]
        const key = Math.round((p[0] * 4) / 3) * 512 + Math.round((p[1] * 4) / 3)
        const cost = best.cost + (x * z === 0 ? 0.75 : 1.061)
        if (
          (visited.get(key) ?? Infinity) <= cost ||
          !w.clear(...p, 0.42) ||
          !clearLine(w, best.p, p, viewer)
        )
          continue
        visited.set(key, cost)
        open.push({ p, cost, estimate: cost + distance(p, to), back: best })
      }
  }
  return []
}
export function procession(world: Bounds, mobile: boolean) {
  const w = world.fork()
  w.disc(0, 0, 5.24)
  const agents = [
    ...tours.slice(0, mobile ? 12 : 18),
    ...districtWalks,
    ...extras.slice(0, mobile ? 4 : 8),
    ...forkWalks,
  ].map((tour, i) => {
    const stops = tour.stops.map(([x, z, wait = 0, gaze]) => ({ p: w.land(x, z), wait, gaze }))
    const p: Point = [...stops[0].p]
    return {
      tour,
      lastPeriod: -1,
      stops,
      p,
      index: 0,
      wait: stops[0].wait,
      angle: stops[0].gaze ?? heading(p, stops[1].p),
      speed: 0,
      lead: 0,
      settle: 0,
      pace: 0,
      stride: i * 3.02,
      path: [] as Point[],
      standing: true,
      sheltering: false,
      refuge: undefined as Point | undefined,
      shoulder: 0,
      chat: false,
      stuck: 0,
      anchor: p,
      held: 0,
      base: 1.07 + 0.077 * (tour.actor % 6),
    }
  })
  // Selecting the dedicated observation point starts just this encounter again.
  const opening = agents.slice(0, 2).map((a) => ({ ...a }))
  const customer = agents.find((a) => a.tour.actor === customerId)!
  const friendVisitor = agents.find((a) => a.tour.actor === friendId)!
  const visit = appointment(customer, friendVisitor, (from, to, viewer) => route(w, from, to, viewer))
  function meet() {
    opening.forEach((a, i) => Object.assign(agents[i], a, { path: [] }))
  }
  let rain = false,
    clock = 0,
    period = 1
  const reader = agents.find((a) => a.tour.actor === readerId)!
  function readMap() {
    reader.p = [...reader.stops[0].p]
    reader.index = 0
    reader.wait = reader.stuck = reader.shoulder = reader.speed = 0
    reader.angle = heading(reader.p, reader.stops[1].p)
    advance(reader)
  }
  function advance(a: (typeof agents)[number]) {
    a.standing = false
    const plan = a.tour.schedule
    if (a === reader) a.index = afterParkStop(a.index, clock, rain)
    else if (plan && period !== a.lastPeriod) {
      a.index = plan[period]
      a.lastPeriod = period
    } else a.index = (a.index + 1) % a.stops.length
    a.path = route(w, a.p, a.stops[a.index].p)
    if (!a.path.length) a.standing = true
  }
  type Resident = (typeof agents)[number]
  function resume(a: Resident) {
    // A pause under the awning counts as the visit to that storefront.
    // Otherwise a shopper takes one step out, then waits a second time.
    const stop = a.stops[a.index]
    const visited =
      a.sheltering && a.refuge && stop.wait && distance(a.p, stop.p) < 1.8 && clearLine(w, a.p, stop.p)
    a.refuge = undefined
    a.sheltering = false
    a.wait = 0
    if (visited) return advance(a)
    a.path = route(w, a.p, stop.p)
    a.standing = !a.path.length
  }
  function takeCover(a: Resident, avoid?: Point, blocked?: Point) {
    const plan = rainStops[a.tour.actor]
    if (!plan) return false
    const options = plan.places.filter(
      (q) =>
        (!avoid || distance(avoid, q) >= 1.27) &&
        (!blocked || distance(blocked, q) >= 1.04) &&
        covered(...q) &&
        w.clear(...q, 0.32) &&
        distance(a.p, q) < plan.range &&
        !agents.some((b) => b !== a && b.refuge && distance(b.refuge, q) < 1.04),
    )
    options.sort((u, v) => distance(a.p, u) - distance(a.p, v))
    for (const q of options) {
      const path = route(w, a.p, q)
      if (!path.length) continue
      a.refuge = q
      a.path = path
      a.wait = 0
      a.sheltering = false
      a.standing = false
      return true
    }
    return false
  }
  function weather(wet: boolean) {
    if (wet === rain) return
    rain = wet
    if (wet) {
      const stop = shelterInRain(reader.index, reader.p)
      if (stop !== reader.index) {
        reader.index = stop
        resume(reader)
      }
    }
    for (const a of agents) {
      if (wet) takeCover(a)
      else if (a.refuge) {
        if (a.sheltering) a.wait = 0.24 + ((a.tour.actor * 3) % 8) * 0.094
        else resume(a)
      }
    }
  }
  function replay(scene: RainScene, wet: boolean) {
    weather(wet)
    for (const [id, start, index] of rainViews[scene]) {
      const a = agents.find((a) => a.tour.actor === id)
      if (!a) continue
      a.p = w.land(...start)
      a.sheltering = false
      a.index = index
      a.lastPeriod = period
      a.anchor = a.p
      a.speed = a.held = a.stuck = a.shoulder = a.lead = a.settle = a.pace = 0
      resume(a)
      if (wet) takeCover(a)
      a.angle = heading(a.p, a.path[0] ?? a.stops[index].p)
    }
  }
  const localSpace = new PersonalSpace()
  function step(
    dt: number,
    player: Point,
    evening: boolean,
    paused?: Set<number>,
    minute = 0,
    space = localSpace,
  ) {
    clock = minute
    if (space === localSpace) {
      space.begin()
      space.observe('player', ...player, 0, dt, rain)
      for (const a of agents)
        space.observe(
          'walker/' + a.tour.actor,
          ...a.p,
          0,
          dt,
          rain && carriesUmbrella(a.tour.actor) && !covered(...a.p),
        )
    }
    const viewer = inShopLane(player) && space.playerBrowsing() ? player : undefined
    visit.step(dt, minute, rain, player)
    const together =
      agents[0].index === 1 && agents[1].index === 1 && agents[0].standing && agents[1].standing
    for (const [i, a] of agents.entries()) {
      if (paused?.has(a.tour.actor)) continue
      if ((visit.stage() !== 'done' && a === customer) || (a === friendVisitor && visit.together()))
        continue
      const stop = a.stops[a.index],
        friend = agents[1 - i]
      a.chat = i < 2 && together
      if (a.standing) {
        if (a.refuge) {
          a.wait -= dt
          if (a.wait <= 0) resume(a)
        } else if (!(i < 2 && a.index === 1 && !together)) {
          a.wait -= dt
          if (a.wait <= 0) advance(a)
        }
      }
      const p = a.p
      const lane = a.path.length > 0 && inShopLane(p)
      // Giving way may take us past the bend around a crate. Skip only
      // that bend if the whole segment to the next waypoint is clear.
      if (lane && a.path.length > 1 && distance(p, a.path[0]) < 1.25 && clearLine(w, p, a.path[1]))
        a.path.shift()
      if (lane) {
        // Measure progress, not little steps taken in place. When the
        // way through is crowded step aside, then keep the original
        // destination. Only a nearby ordinary stop can be passed over.
        // Someone seeking shelter can use the next awning instead.
        if (distance(p, a.anchor) > 0.75) {
          a.anchor = p
          a.held = 0
        } else a.held += dt
        const occupied =
          viewer &&
          a.path.length === 1 &&
          distance(p, a.path[0]) < 2.35 &&
          distance(viewer, a.path[0]) < 1.27
        if (occupied || a.held > 2.2) {
          a.held = 0
          const destination = a.refuge ?? a.stops[a.index].p
          if (!occupied && distance(p, destination) > 2.8) {
            const away: Point = [p[0] - Math.sign(a.path[0][0] - p[0]) * 2.65, p[1]]
            if (w.clear(...away, 0.34) && clearLine(w, p, away)) {
              const tail = route(w, away, destination)
              if (tail.length) a.path = [away, ...tail]
            }
          } else if (a.refuge) {
            // The awning can also be blocked by another shopper. Try
            // another one, or keep walking to the original errand.
            if (!takeCover(a, viewer, a.refuge)) resume(a)
          } else advance(a)
        }
      } else {
        a.anchor = p
        a.held = 0
      }
      let target = a.path[0]
      while (target && distance(p, target) < (a.path.length > 1 ? 0.24 : 0.096)) {
        a.path.shift()
        target = a.path[0]
        if (!target) {
          a.standing = true
          if (a.refuge) {
            a.sheltering = covered(...p)
            a.wait = a.sheltering ? rainStops[a.tour.actor].seconds : 0
          } else
            a.wait =
              (a.stops[a.index].wait + (a.tour.schedule?.[period] === a.index ? 14 : 0)) *
              (i < 2 ? 1 : evening ? 1.2 : 0.85)
        }
      }
      let desired = target
        ? lane
          ? alongShops(p, target, w, viewer)
          : heading(p, target)
        : a.chat
          ? heading(p, friend.p)
          : a.sheltering
            ? (rainStops[a.tour.actor]?.gaze ?? west)
            : (stop.gaze ?? a.angle)
      let speed = target ? a.base * (rain ? 1.21 : evening ? 0.93 : 1) : 0
      if (target && a.path.length === 1 && (a.stops[a.index].wait || a.refuge))
        speed *= Math.min(1, 0.17 + distance(p, target) * 1.39)
      let bend = 0
      if (target) {
        const { side, pace } = space.advice(
          'walker/' + a.tour.actor,
          p[0],
          p[1],
          Math.sin(desired),
          -Math.cos(desired),
          speed,
          rain && carriesUmbrella(a.tour.actor) && !covered(...a.p),
          w,
        )
        bend = side
        desired += Math.max(-0.96, Math.min(0.96, side * 1.37))
        speed *= pace
      }
      a.shoulder = shoulderTurn(a.shoulder, bend, dt)
      const delta = turn(a.angle, desired)
      a.lead = lookAhead(a.lead, -delta, dt)
      // Turn into the free lane with the head leading the feet.
      a.angle += Math.max(-dt * 4.45, Math.min(dt * 4.45, delta * (1 - Math.exp(-dt * 6.65))))
      if (Math.abs(delta) > 1.4) speed *= 0.12
      const firstStep = target && a.speed < 0.62 && speed > 0.7 ? 1 - a.speed / 0.62 : 0
      a.settle += (firstStep - a.settle) * (1 - Math.exp(-dt * 12))
      a.speed = walkSpeed(a.speed, speed, dt)
      if (!target) {
        a.speed = 0
        a.pace *= Math.exp(-dt * 11)
        continue
      }
      const d = a.speed * dt
      let next = w.move(...p, Math.sin(a.angle) * d, -Math.cos(a.angle) * d)
      if (distance(p, next) < 0.45 * d)
        next = w.move(...p, Math.sin(desired) * d, -Math.cos(desired) * d)
      // The last few centimetres matter when two routes end at the
      // same window. Never displace the person already standing there.
      const { sx, sz } = space.clearance('walker/' + a.tour.actor, ...next, dt, false)
      if (sx || sz) {
        const candidate = w.move(...next, sx, sz)
        if (distance(candidate, p) < dt * 2.13) next = candidate
      }
      const travel = distance(p, next)
      a.stride += travel * (4.1 + 0.38 * Math.abs(a.shoulder))
      const motion = dt > 0 ? Math.min(1, travel / (dt * 1.18)) : 0
      a.pace += (motion - a.pace) * (1 - Math.exp(-dt * 14))
      a.stuck = distance(p, next) < 0.12 * dt ? a.stuck + dt : 0
      a.p = next
      if (a.stuck > 0.52) {
        a.path = route(w, next, a.refuge ?? a.stops[a.index].p)
        if (!a.path.length) a.standing = true
        a.stuck = 0
      }
    }
  }
  function timeOfDay(sky: Weather) {
    const next = sky === 'morning' ? 0 : sky === 'day' ? 1 : sky === 'dusk' ? 2 : 3
    if (next !== period) {
      period = next
      for (const a of agents)
        if (a.tour.schedule && !a.refuge) a.wait = Math.min(1 + (a.tour.actor % 4), a.wait)
    }
  }
  return { agents, step, weather, meet, timeOfDay, visit, replay, readMap }
}
