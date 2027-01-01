import { avenueCrossings, avenueMasts, busArm, diagonal, stationArms } from '../avenuePlan.ts'
import { kanameCrossings, kanameMasts, firstFork, forkArms, forkMedian } from '../kanamePlan.ts'
import {
  fiveWay,
  fourWay,
  stationWay,
  forkWay,
  azaleaToStation,
  theatreRoute,
  toKaname,
} from './junction.ts'
import {
  junctionMasts,
  junctionCrossings,
  firstArm,
  fiveArms,
  linkedArm,
  parkArms,
} from '../junctionPlan.ts'
import { stationCommuter } from './commuters.ts'
import { berth, dwellSeconds } from './busExchange.ts'
import { taxiLine, stopTime } from './taxiLine.ts'
import { cornerWalker } from './cornerQueue.ts'
import { parkCrossing } from '../pavingPlan.ts'
import { west, rank, cornerCrossing, stationCrossing, rotaryCrossing, theatreCrossing } from '../west.ts'
import { CatmullRomCurve3, Vector3 } from 'three'
import type { Point } from '../bounds.ts'

export const crossings: [Point, Point][] = [
  parkCrossing,
  [
    [26.6, 24.6],
    [36.8, 26.45],
  ],
  theatreCrossing,
  cornerCrossing,
  stationCrossing,
  rotaryCrossing,
  ...junctionCrossings,
  ...avenueCrossings,
  ...kanameCrossings.slice(0, kanameMasts.length),
]
export function signal(i: number) {
  const [[x, z], [u, v]] = crossings[i],
    length = Math.hypot(u - x, v - z)
  const dx = (u - x) / length,
    dz = (v - z) / length
  return {
    i,
    x,
    z,
    dx,
    dz,
    length,
    walkDuration: length / 1.48 + 2.4,
    stage: 0,
    elapsed: [8, 0, 10, 4, 10, 5][i] ?? 0,
    get lamp() {
      return Math.min(2, this.stage)
    },
    get walk() {
      return this.stage === 3
    },
    get flashing() {
      return this.walk && this.elapsed > this.walkDuration - 3
    },
    get greenMan() {
      return this.walk && (!this.flashing || this.elapsed % 0.6 < 0.32)
    },
    step(dt: number, vehicles: boolean, pedestrians: boolean) {
      this.elapsed += dt
      const duration = [14, 2.5, 1.4, this.walkDuration, 1.8][this.stage]
      if (this.elapsed < duration || (this.stage === 2 && vehicles) || (this.stage === 4 && pedestrians))
        return
      this.stage = (this.stage + 1) % 5
      this.elapsed = 0
    },
  }
}
type Signal = ReturnType<typeof signal>
export function signalPost(g: Signal, end: number): Point {
  // The road bends at both station approaches. A post perpendicular to
  // the straight pedestrian route would stand in a lane or on a guardrail.
  if (g.i === 3 && !end) return avenueMasts[0][0]
  if (g.i === busArm || g.i === diagonal) return avenueMasts[g.i - busArm][end]
  if (forkArms(g.i)) return kanameMasts[g.i - firstFork][end]
  if (linkedArm(g.i)) return junctionMasts[g.i - firstArm][end]
  const h = end ? 2.6 : -2.6
  let s = end * g.length
  if (g.i === 1) s = end ? 7.7 : 1.05
  if (g.i === 3) s -= end ? 0.85 : 0.78
  if (g.i === 4) s += end ? 1.08 : -0.86
  if (g.i === 5 && end) return west(41.04, 29.27)
  return [g.x + s * g.dx - h * g.dz, g.z + s * g.dz + h * g.dx]
}
export type Kind = 'car' | 'cab' | 'bus' | 'bike'
const road: Point[] = [
  [93.15, -161],
  [86.11, -142],
  [76.62, -120],
  [68.42, -101],
  [60, -91],
  [49, -83],
  [42, -75],
  [39, -68],
  [37, -61],
  [33.3, -52],
  [33.6, -40],
  [34.18, -29],
  [34.9, -10],
  [34.65, 1],
  [34.05, 9],
  [33.25, 13],
  [31.9, 20],
  [30.96, 25],
  [29.5, 29],
  [27.5, 37],
  [26, 42],
  [24, 48],
  [22, 54],
  [19.8, 62],
  [13.3, 75],
  [-1, 110],
]
// Offset the lane across the actual carriageway. Translating east
// alone squeezed the two directions together on the diagonal bend.
const avenue = (sign: number): Point[] =>
  road.map(([x, z], i): Point => {
    const a = road[Math.max(i - 1, 0)],
      b = road[Math.min(road.length - 1, i + 1)]
    const dx = b[0] - a[0],
      dz = b[1] - a[1]
    const k = (sign * 1.32) / Math.hypot(dx, dz)
    return [x + dz * k, z - dx * k]
  })
const loop = (d: number): Point[] => [
  [berth[0], berth[1] - d],
  [-17, -41.56 - d],
  [-40, -42.8 - d],
  [-60 + d, -43.4 - d],
  [-67 + d, -47 - d * 0.6],
  [-69 + d, -55],
  [-66 + d, -62 + d * 0.6],
  [-56, -64.4 + d],
  [12, -64.3 + d],
  [21 - d * 0.7, -64 + d],
  [26 - d, -61 + d * 0.6],
  [28 - d, -55],
  [26 - d, -47 - d * 0.6],
  [20 - d * 0.6, -43 - d],
  [6, -41.56 - d],
]
const size = {
  car: [4.51, 1.8, 8.4],
  cab: [4.62, 1.82, 7.7],
  bus: [10.6, 2.51, 6.5],
  bike: [1.84, 0.63, 4.65],
}
const stopDistance = 4.51
function lane(points: Point[], ring: boolean, signals: Signal[]) {
  const spline = new CatmullRomCurve3(
    points.map(([x, z]) => new Vector3(x, 0, z)),
    ring,
  )
  spline.arcLengthDivisions = 1200
  const length = spline.getLength(),
    pos = new Vector3()
  const stops: { s: number; g: Signal }[] = []
  // Intersect the centreline with each zebra, once for each direction.
  let prev = points[0]
  for (let i = 1; i <= 900; i++) {
    spline.getPointAt(i / 900, pos)
    for (const g of signals) {
      const a = (prev[0] - g.x) * g.dz - (prev[1] - g.z) * g.dx,
        b = (pos.x - g.x) * g.dz - (pos.z - g.z) * g.dx
      // Ignore the return carriageway beyond the refuge island.
      const along = (pos.x - g.x) * g.dx + (pos.z - g.z) * g.dz
      if (along >= -0.5 && along <= g.length + 0.5 && a < 0 !== b < 0)
        stops.push({ s: (length * (i - 1 + a / (a - b))) / 900, g })
    }
    prev = [pos.x, pos.z]
  }
  // A through lane can cross two junctions in either order. Bind each
  // entry to its own exit once, in the lane's direction of travel.
  const paired = new Map<(typeof stops)[number], (typeof stops)[number]>()
  for (const match of [fiveArms, parkArms, stationArms]) {
    // The diagonal is in the middle of the junction, with no stop bar.
    const pair = stops.filter(({ g }) => g.i !== diagonal && match(g.i))
    if (!pair.length) continue
    if (pair.length !== 2) throw new Error('Incomplete junction in traffic lane')
    paired.set(pair[0], pair[1])
  }
  // No zebra on the east arm. Project the marked stop bar onto the
  // spline. The upstream reference lies 4.51 m past the paint, so the
  // same braking and commitment distances apply in both directions.
  const west = stops.find((e) => e.g.i === firstFork)
  if (west) {
    const [[a, b], [x, z]] = forkMedian
    const towardsWest = spline.getTangentAt(west.s / length).x < 0
    let lo = towardsWest ? 0 : west.s,
      hi = towardsWest ? west.s : length
    for (let j = 0; j < 20; j++) {
      const mid = (lo + hi) * 0.5
      spline.getPointAt(mid / length, pos)
      if ((pos.x - x) * (x - a) + (pos.z - z) * (z - b) < 0 === towardsWest) lo = mid
      else hi = mid
    }
    const bar = { g: west.g, s: (lo + hi) * 0.5 + (towardsWest ? stopDistance : 0) }
    if (towardsWest) {
      stops.splice(stops.indexOf(west), 0, bar)
      paired.set(bar, west)
    } else paired.set(west, bar)
  }
  return { spline, length, stops, ring, paired }
}
function vehicle(track: ReturnType<typeof lane>, kind: Kind, part: number) {
  const [l, width, max] = size[kind],
    p = new Vector3(),
    dir = new Vector3()
  const bus = kind === 'bus'
  const c = {
    track,
    kind,
    l,
    width,
    s: part * track.length,
    v: bus ? 0 : max,
    braking: false,
    max,
    dwell: bus ? dwellSeconds : 0,
    travel: 0,
    rankIndex: -1,
    p,
    dir,
    locate() {
      track.spline.getPointAt(this.s / track.length, p)
      track.spline.getTangentAt(this.s / track.length, dir)
    },
    // Reserve spacing across the respawn point on an open road too.
    // Otherwise a second car can reappear inside a queue at its start.
    distance(s: number) {
      return (s - this.s + track.length) % track.length
    },
    // Signed distance to the oriented footprint also permits walking out of a blocked spawn.
    clearance(x: number, z: number) {
      const u = x - p.x,
        v = z - p.z
      return Math.max(
        Math.abs(dir.x * u + dir.z * v) - l / 2,
        Math.abs(dir.z * u - dir.x * v) - width / 2,
      )
    },
  }
  c.locate()
  return c
}
function pedestrian(g: Signal, i: number) {
  if (g.i === 4) return stationCommuter(g, i)
  if (g.i === 3) return cornerWalker(g, i)
  // Use the full width of the park crossing for passing with umbrellas.
  const officeTree = g.i === firstFork + 1 && !i
  const offset = officeTree
    ? -0.328
    : (g.i === 0 ? [-0.59, 0.59, 1.77, -1.77] : [-0.62, 0.56, 1.43, -1.38])[i]
  const dir = i % 2 ? -1 : 1
  const home = dir === 1 ? 0 : g.length
  // Continue along the pavement after crossing. Stay behind the ends of
  // the zebra and pass behind the signal mast before turning along the kerb.
  const side = Math.sign(offset),
    // Less space to turn between West Park Building and the west mast.
    run =
      g.i === busArm
        ? 0.283
        : g.i === diagonal
          ? 0.762
          : g.i === 14
            ? 0.694
            : officeTree
              ? 0.07
              : forkArms(g.i)
                ? 0.66
                : linkedArm(g.i)
                  ? 1.22
                  : g.i === 5
                    ? 1.36
                    : i < 2
                      ? 3.53
                      : 5.18,
    depth =
      g.i === busArm
        ? 0.34
        : g.i === diagonal
          ? 0.67
          : officeTree
            ? 0.283
            : forkArms(g.i)
              ? 0.63
              : linkedArm(g.i)
                ? 0.67
                : g.i === 0
                  ? 0.86
                  : i < 2
                    ? 0.78
                    : 1.11
  let away = 0,
    along = 0,
    rest = 0,
    leg = 0
  return {
    g,
    offset,
    dir,
    s: home,
    active: false,
    delay: 0.085 + i * 0.304,
    gesture: 0,
    pace: 1.48 + 0.091 * ((i + g.i) % 4),
    stride: 0,
    power: 0,
    yaw: Math.atan2(-dir * g.dx, -dir * g.dz),
    laps: 0,
    get x() {
      return g.x + (this.s - away * this.dir) * g.dx - g.dz * (offset + along * side)
    },
    get z() {
      return g.z + (this.s - away * this.dir) * g.dz + g.dx * (offset + along * side)
    },
    step(dt: number, wet = false) {
      if (!this.active && !leg) this.delay = 0.12 + 0.23 * i + 0.106 * ((i + g.i + this.laps * 3) % 4)
      if (!this.active && !leg && g.walk && !g.flashing && g.elapsed >= this.delay && g.elapsed < 1.9)
        this.active = true
      this.power +=
        (Number(this.active || (leg > 0 && leg !== 3)) - this.power) * (1 - Math.exp(-dt * 9))
      let target = Math.atan2(-this.dir * g.dx, -this.dir * g.dz)
      const idle = !this.active && !leg && g.stage === 0 && g.elapsed < 11
      this.gesture = idle && !wet && (this.laps + i + g.i) % 3 === 0 ? 2 : 0
      if (idle) target += 0.2 * Math.sin(0.95 * g.elapsed + 3.25 * i + g.i)
      const d = this.pace * dt * this.power
      if (this.active) {
        this.stride += d * 4.12
        this.s += this.dir * d
        if (this.s >= g.length || (this.s <= 0 && this.dir < 0)) {
          this.s = this.dir > 0 ? g.length : 0
          this.dir *= -1
          this.active = false
          this.laps++
          leg = 1
          rest = 2.73 + ((i * 1.3 + this.laps * 1.6 + g.i) % 5)
        }
      } else if (leg) {
        // On the park side the pavement narrows behind the mast and
        // wraps into the bus loop. Stop short of the sign and curved rail.
        const corner = g.i === 0 && this.dir > 0
        const reach =
          corner && side < 0
            ? 3.4 - Math.abs(offset)
            : g.i === 1 && this.dir > 0 && side > 0
              ? Math.min(run, 3.58 - Math.abs(offset))
              : g.i === 5 && this.dir < 0
                ? 0.9
                : run
        if (leg !== 3) this.stride += d * 4.12
        if (leg === 1) {
          target += Math.PI
          away = Math.min(depth, away + d)
          if (away === depth) leg = 2
        } else if (leg === 2 || leg === 4) {
          const sign = leg === 2 ? 1 : -1
          target = Math.atan2(side * g.dz * sign, -side * g.dx * sign)
          along = Math.min(reach, Math.max(0, along + sign * d))
          if (along === reach && leg === 2) leg = 3
          if (!along && leg === 4) leg = 5
        } else if (leg === 3) {
          rest -= dt
          if (g.i === 0 && this.dir < 0) target += Math.PI
          if (rest <= 0) leg = 4
        } else {
          away = Math.max(0, away - d)
          if (!away) leg = 0
        }
      }
      this.yaw +=
        Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw)) * (1 - Math.exp(-dt * 3))
    },
  }
}
export function network(mobile = false) {
  const signals = crossings.map((_, i) => signal(i)),
    north = [signals[2]],
    east = [signals[0], signals[1], signals[3], signals[5], signals[diagonal]]
  const outer = lane(loop(0), true, north),
    inner = lane(loop(3.65), true, north)
  const cars = [
    vehicle(outer, 'bus', 0),
    vehicle(inner, 'cab', 0.08),
    vehicle(inner, 'car', 0.44),
    vehicle(inner, 'cab', 0.79),
  ]
  for (const sign of [1, -1]) {
    const track = lane(sign > 0 ? avenue(1) : avenue(-1).reverse(), false, east)
    const kinds: Kind[] =
      sign > 0 ? ['car', 'cab', 'bike', 'car', 'cab'] : ['cab', 'car', 'car', 'cab', 'bike']
    if (!mobile) kinds.push('car')
    kinds.forEach((kind, i) =>
      cars.push(vehicle(track, kind, (i + (sign === 1 ? 0.54 : 0.16)) / kinds.length)),
    )
  }
  // The loading lane runs beside an uninterrupted central reservation.
  const { u, back } = rank
  const d = 27.58
  const cabLane = lane(
    [
      west(u, rank.d),
      west(10.2, rank.d),
      // The stand clears the splitter on the station side before turning
      // back via the dedicated approach. Keep the full vehicle off the zebra.
      west(16.6, d),
      west(20.9, d + 0.123),
      west(23.95, d + 0.972),
      west(27.18, 30.63),
      west(29.51, 32.36),
      west(29.84, 34.75),
      west(28.86, 36.92),
      west(26.64, 38.04),
      west(23.1, 37.62),
      west(18.69, back + 0.013),
      west(14, back),
      west(-12, back),
      west(-17.84, back),
      west(-21.4, back - 0.96),
      west(-23.37, back - 3),
      west(-23.83, back - 5.28),
      west(-22.5, d + 1.91),
      west(-20.65, d + 0.54),
      west(-17.73, d),
      west(-11, d),
      west(-3.5, d),
      west(1.2, rank.d),
    ],
    true,
    [],
  )
  const cabs = Array.from({ length: mobile ? 4 : 5 }, (_, i) => {
    const cab = vehicle(cabLane, 'cab', 0)
    cab.max = 6.38
    cab.rankIndex = i
    cars.push(cab)
    return cab
  })
  const stand = taxiLine(cabs, mobile)
  function restartTaxi() {
    for (const [i, c] of cabs.entries()) {
      c.s = i === 0 ? 0 : i === 4 ? 0.097 * cabLane.length : cabLane.length - 6.64 * i
      c.v = i === 4 ? 4.1 : 0
      c.braking = false
      c.dwell = i === 0 ? stopTime(i) : 0
      c.locate()
    }
    stand.reset()
  }
  restartTaxi()
  const through = signals.slice(firstArm)
  const lanes = [azaleaToStation, theatreRoute(1), theatreRoute(-1), toKaname].map((points) =>
    lane(points, false, [...through, signals[5]]),
  )
  // Use a single commitment plane. A bumper before the plane may
  // stop. Once over it, that lane keeps all other movements red.
  const singleCommitment = 3.6
  const commitment = 4.44
  const throughCars = lanes.flatMap((road, i) => [
    vehicle(road, i === 1 ? 'cab' : 'car', 0.082 + i * 0.039),
    ...(mobile ? [] : [vehicle(road, i === 2 ? 'car' : 'cab', 0.804 + i * 0.019)]),
  ])
  cars.push(...throughCars)
  const clocks = ([fiveArms, parkArms, stationArms, forkArms] as const).map((match, i) => {
    const advance = [fiveWay, fourWay, stationWay, forkWay][i](signals)
    const spans = cars.flatMap((car) =>
      Array.from(car.track.paired)
        .filter(([entry]) => match(entry.g.i))
        .map(([entry, exit]) => ({
          car,
          start: entry.s - car.l / 2 - commitment,
          end: exit.s + car.l / 2 + 3.6,
        })),
    )
    return { advance, match, spans }
  })
  const walkers = signals.flatMap((g) =>
    Array.from(
      { length: g.i === 3 ? (mobile ? 6 : 8) : mobile ? 2 : g.i < 2 ? 4 : g.i === 2 ? 3 : 2 },
      (_, i) => pedestrian(g, i),
    ),
  )
  // Keep the through commuters distinct from the queue turning back at
  // the kerb. Both sets must clear the road before cars see green.
  const queue = Array.from({ length: mobile ? 2 : 4 }, (_, i) => cornerWalker(signals[4], i))
  const pedestrians = [...walkers, ...queue]
  function step(dt: number, x = Infinity, z = Infinity, wet = false, minute = 720, extraCrossing = -1) {
    if (dt <= 0) return
    // Hold every conflicting approach red until the last car clears the
    // far zebra. This includes delays caused by a player in the roadway.
    for (const { advance, match, spans } of clocks) {
      const occupied = spans.some(({ car, start, end }) => car.s > start && car.s < end)
      advance(dt, occupied, match(extraCrossing) || pedestrians.some((a) => a.active && match(a.g.i)))
    }
    for (const g of signals) {
      if (linkedArm(g.i) || stationArms(g.i) || forkArms(g.i)) continue
      const busy = cars.some((c) =>
        c.track.stops.some(
          (stop) => stop.g === g && Math.abs(stop.s - c.s) < c.l / 2 + singleCommitment,
        ),
      )
      g.step(dt, busy, extraCrossing === g.i || pedestrians.some((a) => a.g === g && a.active))
    }
    for (const a of pedestrians) a.step(dt, wet, minute)
    for (const c of cars) {
      const { track, p, dir, l } = c
      let gap = Infinity
      for (const other of cars)
        if (other !== c && other.track === track)
          gap = Math.min(gap, c.distance(other.s) - (l + other.l) / 2 - 1.85)
      for (const stop of track.stops) {
        const { s, g } = stop
        if (linkedArm(g.i) || stationArms(g.i) || forkArms(g.i)) {
          // Only the entry stop bar governs a through vehicle. Once
          // committed, it must keep going even if the signal changes.
          const exit = track.paired.get(stop)
          if (!exit) continue
          const front = c.distance(s) - l / 2
          if (front >= commitment && (g.lamp !== 0 || gap < front + exit.s - s + l + 4))
            gap = Math.min(gap, front - stopDistance)
          continue
        }
        const front = c.distance(s) - l / 2
        // Beyond the line, finish clearing the junction. Never queue on the zebra.
        if (front >= singleCommitment && (g.lamp !== 0 || gap < front + l + 3))
          gap = Math.min(gap, front - 3.67)
      }
      const u = x - p.x,
        v = z - p.z,
        along = dir.x * u + dir.z * v
      if (along > 0 && Math.abs(dir.x * v - dir.z * u) < c.width / 2 + 0.62)
        gap = Math.min(gap, along - l / 2 - 0.86)
      if (c.kind === 'bus' || c.rankIndex >= 0) {
        if (c.dwell > 0) {
          c.dwell -= dt
          continue
        }
        gap = Math.min(gap, track.length - c.s)
      }
      const limit = c.max * (wet ? 0.82 : 1) * (track.ring && (p.x > 17 || p.x < -55) ? 0.68 : 1)
      // The first few metres of a queue advance are a crawl. Let the
      // driver ahead create room before the next one starts rolling.
      const rankCar = c.rankIndex >= 0
      const following = rankCar && gap < track.length - c.s - 0.02
      const hold = gap <= 0 || (following && c.v < 0.025 && gap < 0.13 && c.travel > 0.6)
      const target = hold
        ? 0
        : Math.min(
            limit,
            Math.sqrt((rankCar ? 3.6 : 5.6) * Math.max(0, gap)),
            rankCar && gap < 8 ? (following ? Math.min(2.65, 0.32 + gap * 0.95) : 2.6) : Infinity,
          )
      c.braking = target < c.v - 0.035 || target < 0.1
      c.v += Math.max(-dt * 4.6, Math.min(dt * (c.kind === 'bus' ? 1.25 : 2.13), target - c.v))
      const d = Math.min(c.v * dt, Math.max(0, gap))
      if (d < c.v * dt) c.v = d / dt
      c.s += d
      c.travel += d
      if (c.s >= track.length - 0.0001) {
        c.s = 0
        if (c.kind === 'bus' || c.rankIndex >= 0) {
          c.v = 0
          c.dwell = c.kind === 'bus' ? dwellSeconds : stopTime(c.rankIndex)
        }
      }
      c.locate()
    }
    stand.step(dt)
  }
  function blocks(x: number, z: number, nx: number, nz: number) {
    return cars.some((c) => {
      const dest = c.clearance(nx, nz)
      return dest < 0.27 && c.clearance(x, z) > dest
    })
  }
  return { signals, cars, walkers, pedestrians, queue, step, blocks, stand, restartTaxi }
}
