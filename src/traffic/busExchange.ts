import type { Point } from '../bounds.ts'

// One stop on the in-game park loop. The approach and the front and middle
// doors are all relative to the same stop, even if a red light delays arrival.
export const berth: Point = [-5.33, -41.56]
export const dwellSeconds = 10.8
export type Bus = {
  p: { x: number; z: number }
  dir: { x: number; z: number }
  dwell: number
  v: number
  s: number
  track: { length: number }
}
type Mark = [time: number, x: number, z: number, y?: number]
const ramp = (n: number) => Math.min(1, Math.max(0, n))
function smooth(n: number) {
  const s = ramp(n)
  return s * s * (3 - 2 * s)
}
const aisle = (i: number) => -1 - 1.04 * i
export const queue: Point[] = [
  [-10.35, -39.39],
  [-10.54, -38.1],
  [-11.03, -36.77],
  [-11.38, -35.44],
]
export function rider(i: number) {
  const [x, z] = queue[i]
  // Walk down the line as each place opens up, pause by the reader at
  // the entrance, and continue along the inside aisle. The first person
  // aboard will be nearest the middle door on the next circuit.
  const start = 1.86 + 1.64 * i
  const enter: Mark[] = [[0, x, z]]
  for (let j = 0; j < i; j++) {
    const wait = 1.88 + 1.63 * j + 0.22 * (i - j)
    enter.push([wait, ...queue[i - j]], [wait + 1.12, ...queue[i - j - 1]])
  }
  const floor = 0.42
  const step = (time: number, x: number, z: number, y = floor): Mark => [
    time,
    berth[0] + x,
    berth[1] + z,
    y,
  ]
  enter.push(
    [start, ...queue[0]],
    step(start + 0.5, -4.53, 1.68, 0.06),
    step(start + 0.98, -4.53, 1.14, 0.42),
    step(start + 1.43, -4.53, 0.65),
    step(start + 1.8, -4.53, 0.65),
    step(start + 2.24, -4.25, 0.1),
    step(start + 2.24 + (aisle(i) + 4.25) / 1.19, aisle(i), 0.1),
  )
  // Leave between the shelter posts; round the bench on the road side.
  // The walk in the park brings the same people back without despawning.
  const off = 1.02 + i * 1.45
  const leave: Mark[] = [
    step(0, aisle(i), 0.1),
    step(0.78 + 0.55 * i, aisle(i), 0.1),
    step(off + 0.14, -0.66, 0.27),
    step(off + 0.89, -0.66, 1.17),
    step(off + 1.35, -0.66, 1.68, 0.04),
    [off + 1.7, -5.95, -39.57],
    [off + 2.99, -4.46, -39.61],
    [off + 3.58, -4.02, -39.16],
    [off + 5.73, -3.91, -36.7],
    [off + 9.18, -2.98, -32.27],
    [off + 11.8, -3.28, -29.42 + i * 0.31],
    [off + 14.9, -6.6 + i * 0.18, -28.13 + i * 0.32],
    [off + 17.63, -9.7 + i * 0.54, -28.09 + i * 0.93],
    [off + 23.1, -10.28 + i * 0.34, -28.38 + i * 1.05],
    [off + 26.85, -10.9, -32.02],
    [off + 30.1, -11.2, -35.72],
    [off + 33.6 - i * 0.9, x, z],
  ]
  return {
    x,
    z,
    y: 0,
    yaw: 0,
    stride: i * 2.61,
    power: 0,
    wet: false,
    gesture: 0,
    phase: 'queue',
    move(bus: Bus, time: number, entering: boolean, rain: boolean, dt: number) {
      const path = entering ? enter : leave
      const onboard = entering ? time >= enter[enter.length - 1][0] : time < 0
      const waiting = entering ? time < start - 0.25 - i * 1.58 : time >= leave[leave.length - 1][0]
      const approaching = bus.track.length - bus.s < 13
      let yaw = this.yaw,
        speed = 0
      if (onboard) {
        const u = aisle(i),
          v = 0.1
        this.x = bus.p.x - bus.dir.x * u + bus.dir.z * v
        this.z = bus.p.z - bus.dir.z * u - bus.dir.x * v
        this.y = floor
        yaw = Math.atan2(bus.dir.z, -bus.dir.x) + (i % 2 ? -0.67 : -1.62)
        this.phase = 'riding'
      } else {
        let k = 1
        while (k < path.length - 1 && time > path[k][0]) k++
        const [t0, x0, z0, y0 = 0] = path[k - 1],
          [t1, x1, z1, y1 = 0] = path[k]
        const f = ramp((time - t0) / (t1 - t0))
        this.x = x0 + (x1 - x0) * f
        this.z = z0 + (z1 - z0) * f
        this.y = y0 + (y1 - y0) * smooth(f)
        speed = time < t1 ? Math.hypot(x1 - x0, z1 - z0) / (t1 - t0) : 0
        if (speed > 0.07) yaw = Math.atan2(x0 - x1, z0 - z1)
        else if (waiting) yaw = (approaching ? -0.9 : -0.14) + 0.08 * Math.cos(time * 1.44 + i)
        else if (!entering && time > off + 17) yaw = 3.04 - 0.21 * i
        this.stride += speed * dt * 4.28
        this.phase = waiting
          ? 'queue'
          : entering
            ? 'boarding'
            : time < off + 4
              ? 'alighting'
              : 'park'
      }
      const turn = yaw - this.yaw
      this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 9))
      this.power += (Math.min(1, speed / 1.26) - this.power) * (1 - Math.exp(-dt * 11))
      this.gesture = waiting && !approaching && time > 36 && i === 1 ? 2 : 0
      // Fold before mounting the step. Don't open under the canopy or
      // while threading between the bench, its supports and the bus.
      this.wet = rain && !entering && time > off + 4.7 && !approaching
    },
  }
}
export function busExchange(mobile: boolean) {
  const count = mobile ? 2 : 3
  const riders = Array.from({ length: count * 2 }, (_, i) => rider(i % count))
  let stopped = false,
    group = 0,
    elapsed = -1
  return {
    riders,
    front: 0,
    middle: 0,
    reset() {
      stopped = false
      group = 0
      elapsed = -1
      this.front = this.middle = 0
    },
    step(bus: Bus, dt: number, rain: boolean) {
      const here = bus.dwell > 0 && bus.v === 0 && bus.s === 0
      if (here && !stopped) {
        group = 1 - group
        elapsed = 0
      } else if (elapsed >= 0) elapsed += dt
      stopped = here
      this.front = here ? smooth((elapsed - 0.53) / 0.79) * smooth((bus.dwell - 0.59) / 0.91) : 0
      this.middle = here ? smooth((elapsed - 0.16) / 0.68) * smooth((7.46 - elapsed) / 0.84) : 0
      for (const [i, r] of riders.entries()) {
        const firstGroup = i < count
        const board = firstGroup === (elapsed < 0 || group === 1)
        r.move(bus, elapsed < 0 ? (board ? 0 : -1) : elapsed, board, rain, dt)
      }
    },
  }
}
