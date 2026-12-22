import { journeys } from './passages.ts'
import { covered } from './district.ts'
import { lower, stationAt, stationHeight, west } from './west.ts'

// The first 20 slots also serve the mobile pool. Alternate routes through
// the gates with walks across the square, even when few people are present.
// Each pair is [journey, fraction of the moving time]. On a stair route
// zero is the concourse end, regardless of the order of the source points.
const cast = [
  [0, 0.4],
  [1, 0.64],
  [10, 0.11],
  [5, 0.72],
  [12, 0.24],
  [4, 0.31],
  [3, 0.71],
  [2, 0.63],
  [14, 0.25],
  [11, 0.92],
  [8, 0.25],
  [9, 0.25],
  [16, 0.5],
  [1, 0.34],
  [0, 0.67],
  [6, 0.2],
  [2, 0.18],
  [11, 0.12],
  [4, 0.91],
  [13, 0.7],
  [0, 0.07],
  [5, 0.37],
  [1, 0.88],
  [7, 0.1],
  [4, 0.67],
  [17, 0.34],
  [2, 0.71],
  [15, 0.22],
  [11, 0.24],
  [12, 0.85],
  [0, 0.93],
  [2, 0.06],
  [4, 0.09],
  [1, 0.93],
  [11, 0.06],
  [16, 0.12],
]

// Keep the surveyed vertices, stair cadence and places to pause from the
// original walk. Separate walking time from the time spent at each stop.
const paths = journeys.map(({ parts, pts }) => {
  const inwards =
    stationHeight(...pts[0]) === lower
      ? -1
      : stationHeight(...pts[pts.length - 1]) === lower
        ? 1
        : 0
  let duration = 0
  const legs = parts
    .filter((p) => p.moving)
    .map((a) => {
      const dx = a.next[0] - a.p[0],
        dz = a.next[1] - a.p[1]
      const length = Math.hypot(dx, dz)
      const at = duration
      duration += a.time
      return { ...a, at, dx, dz, length }
    })
  const waits = pts.map((p) => parts.find((a) => a.p === p && !a.moving)?.time ?? 0)
  return { legs, waits, duration, inwards, pts }
})

// Two short alternatives for the final approach only. Leave the travel
// office doorway clear and stand beside the taxi queue's tactile strip.
// Return along the same approach before rejoining the regular route.
function rainStop(id: number, path: (typeof paths)[number]) {
  if (id !== 1 && id !== 6) return
  const taxi = id === 1
  const stop = taxi ? 0 : path.legs.length
  const leg = taxi ? 0 : stop - 1
  const regular = path.legs[leg]
  const spot = taxi ? west(9.25, 23.51) : stationAt(-0.65, -0.31)
  const look = taxi ? west(8.26, 27.45) : stationAt(-1.78, 4.26)
  const p = taxi ? spot : regular.p
  const next = taxi ? regular.next : spot
  const dx = next[0] - p[0],
    dz = next[1] - p[1]
  const length = Math.hypot(dx, dz)
  return {
    leg,
    stop,
    spot,
    yaw: Math.atan2(spot[0] - look[0], spot[1] - look[1]),
    departure: taxi ? 1.36 : 0.72,
    approach: {
      ...regular,
      p,
      next,
      dx,
      dz,
      length,
      time: (regular.time * length) / regular.length,
    },
  }
}

function lunchBreak(minute: number) {
  return minute >= 640 && minute < 930
}
function rushDirection(minute: number) {
  if (minute >= 310 && minute < 600) return 1
  if (minute >= 960 && minute < 1370) return -1
  return 0
}

export function stationFlow(id: number, mobile: boolean) {
  // With fewer people, keep the last plaza walk close to the entrance.
  const [route, start] = cast[mobile && id === 19 ? 23 : id]
  const { legs, waits, duration, inwards, pts } = paths[route]
  const last = legs.length
  const refuge = rainStop(id, paths[route])
  let approach: (typeof legs)[number] | undefined
  let leg = -1,
    seconds = 0,
    dir = 1,
    stride = 0,
    wait = 0,
    facing = 0
  const pace = 0.956 + ((id * 13) % 7) * 0.014
  const contrary = id === 7 || id === 13 || id === 24 || id === 30
  const companion = id === 0 ? paths[1].pts[0] : id === 1 ? paths[0].pts.at(-1) : null

  function begin(minute: number, wet: boolean) {
    const flow = rushDirection(minute)
    const midday = lunchBreak(minute)
    dir = inwards && flow ? inwards * flow * (contrary ? -1 : 1) : id % 2 ? -1 : 1
    // A rainy-night start catches the passenger approaching the shelter.
    // Once initialized, neither weather nor the clock can change the cursor.
    let phase = id === 1 && wet && minute >= 1140 && dir === -1 ? 0.89 : start
    // Two people approach the same sheltered taxi stand from separate lanes.
    // One is already waiting while the other finishes the walk from the plaza.
    if (midday && companion) {
      phase = id === 0 ? 1 : 0.94
      dir = -inwards
    }
    let time = (inwards === 1 ? 1 - phase : phase) * duration
    if (midday && [3, 6, 11, 15, 19].includes(id) && !(wet && id === 6)) {
      time = duration
      dir = 1
    }
    leg = legs.findIndex((a) => time <= a.at + a.time)
    if (leg < 0) leg = last - 1
    seconds = time - legs[leg].at
    stride = seconds * legs[leg].rate + id * 1.23
    if (time === duration) arrive(last, minute, wet)
  }
  function arrive(stop: number, minute: number, wet: boolean) {
    const edge = stop === 0 || stop === last
    const shelter = approach && refuge?.stop === stop ? refuge : undefined
    const p = shelter?.spot ?? pts[stop]
    const isMeet = companion && stop === (id ? 0 : last)
    const lunch = lunchBreak(minute)
    const base = waits[stop] || (edge ? 2 : 0)
    if (shelter) {
      // The delay starts when the shower breaks. If it cleared on the
      // way in, still finish the turn instead of cutting across the path.
      wait = shelter.departure
      facing = shelter.yaw
    } else if (base > 0) {
      const sheltered = covered(...p)
      const rainy = wet && stationHeight(...p) === 0 ? (sheltered ? 1.55 : 0.45) : 1
      const pause = lunch ? 1.72 : rushDirection(minute) ? 0.51 : 1.05
      wait = Math.min(28, base * rainy * pause)
      if (isMeet && lunch) wait = Math.max(wait, 16)
      if (isMeet) facing = Math.atan2(p[0] - companion[0], p[1] - companion[1])
      else {
        const next = pts[stop === last ? stop - 1 : stop + 1]
        facing = Math.atan2(p[0] - next[0], p[1] - next[1])
      }
    }
    if (edge) dir *= -1
    leg = dir === 1 ? stop : stop - 1
    // Choose the branch at the common vertex, never halfway along a leg.
    if (!shelter) {
      approach =
        !edge && wet && refuge?.leg === leg && !(companion && lunch) ? refuge.approach : undefined
    }
    seconds = dir === 1 ? 0 : (approach ?? legs[leg]).time
  }

  function update(minute: number, dt: number, wet: boolean) {
    if (leg < 0) begin(minute, wet)
    const flow = rushDirection(minute)
    let remaining = dt
    // Only integrated time advances the cursor. The clock changes speeds
    // and future dwell times, never the point reached on the current leg.
    while (remaining > 0) {
      if (wait > 0) {
        if (wet && approach) break
        const elapsed = Math.min(wait, remaining)
        wait -= elapsed
        remaining -= elapsed
        continue
      }
      const a = approach ?? legs[leg]
      // The dense stream moves more slowly than the sparse counterflow.
      // Staggered departures and varied dwell times break up return waves.
      const sameWay = dir === inwards * flow
      const crowded = inwards && flow ? (sameWay ? 0.81 : 1.2) : flow ? 1.04 : 0.9
      const scale = pace * crowded * (wet ? 0.92 : 1)
      const distance = dir > 0 ? a.time - seconds : seconds
      const delta = Math.min(distance, remaining * scale)
      seconds += dir * delta
      stride += (a.rate * a.length * delta) / a.time
      if (delta < distance) break
      remaining -= distance / scale
      arrive(dir > 0 ? leg + 1 : leg, minute, wet)
    }
    const a = approach ?? legs[leg]
    const x = a.p[0] + (a.dx * seconds) / a.time,
      z = a.p[1] + (a.dz * seconds) / a.time
    const waiting = wait > 0
    const direction = inwards === 0 ? 'plaza' : dir === inwards ? 'in' : 'out'
    return {
      x,
      z,
      yaw: waiting ? facing : Math.atan2(-a.dx * dir, -a.dz * dir),
      stride,
      moving: !waiting,
      waiting,
      rainPause: wet && waiting && !!approach,
      sheltering: wet && waiting && stationHeight(x, z) === 0 && covered(x, z),
      direction,
    }
  }
  return { update }
}
