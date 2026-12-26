import type { Point } from '../bounds.ts'
import { inPorch, west } from '../west.ts'
import type { signal } from './network.ts'

type Signal = ReturnType<typeof signal>

// Keep the two approaches apart, including under the entrance canopy. Both
// routes stop at street level. The plaza paths split around the glass lift.
function route(g: Signal, i: number) {
  const street: Point[] = i
    ? [
        [58.14, -65.18],
        [63.47, -64.07],
        [64.96, -64.52],
        [66.33, -67.71],
        [69.18, -69.07],
      ]
    : [
        [53.23, -71.25],
        [57.78, -72.86],
        [61.26, -71.83],
        [65.25, -69.96],
        [67.36, -68.72],
      ]
  const station: Point[] = i
    ? [
        [41.07, 21.75],
        [37.61, 20.58],
        [38.72, 17.99],
        [42.87, 15.43],
        [40.79, 9.36],
        [40.31, 5.27],
        [40.24, 2.73],
        [40.14, -2.6],
      ]
    : [
        [41.28, 22.87],
        [38.12, 21.83],
        [35.04, 20.19],
        [32.28, 16.04],
        [31.45, 12.45],
        [31.26, 7.43],
        [30.66, 3.01],
        [30.55, -2.66],
      ]
  const offset = i ? 0.73 : -0.73
  // Wait one step back from the tactile warning, never on the asphalt.
  const kerb = (s: number): Point => [
    g.x + s * g.dx - g.dz * offset,
    g.z + s * g.dz + g.dx * offset,
  ]
  const points = [...street, kerb(-0.81), kerb(g.length + 0.84), ...station.map((p) => west(...p))]
  return { points, offset, from: street.length, to: street.length + 1 }
}

// A time change can release someone who has reached their destination. It
// cannot change their position or reverse them in the middle of a crossing.
function rush(minute: number) {
  if (minute >= 330 && minute < 600) return 1
  if (minute >= 960 && minute < 1410) return -1
  return 0
}

export function stationCommuter(g: Signal, i: number) {
  const { points, offset, from, to } = route(g, i)
  const last = points.length - 1
  let node = -1,
    rest = 0,
    rainWait = 0
  const pace = i ? 1.56 : 1.66
  const delay = i ? 0.51 : 0.09
  const crossingTime =
    Math.hypot(points[to][0] - points[from][0], points[to][1] - points[from][1]) / pace
  return {
    g,
    offset,
    pace,
    delay,
    dir: 1,
    x: points[0][0],
    z: points[0][1],
    active: false,
    stride: 0,
    power: 0,
    yaw: 0,
    laps: 0,
    gesture: 0,
    sheltering: false,
    get s() {
      return Math.min(g.length, Math.max(0, (this.x - g.x) * g.dx + (this.z - g.z) * g.dz))
    },
    step(dt: number, wet: boolean, minute: number) {
      const flow = rush(minute)
      if (node < 0) {
        // The game clock is set after the people are constructed. Stagger
        // departures so the pair do not start at the same light every time.
        this.dir = flow || (i ? -1 : 1)
        node = this.dir === 1 ? (i ? 0 : from - 2) : i ? to + 2 : last
        this.x = points[node][0]
        this.z = points[node][1]
        this.yaw = Math.atan2(
          this.x - points[node + this.dir][0],
          this.z - points[node + this.dir][1],
        )
        if (node === last) {
          // Pause between the columns before joining the outbound stream.
          rest = 6
          if (wet) rainWait = 5.2
        }
      }
      const arrived = node + this.dir < 0 || node + this.dir > last
      const roof = wet && inPorch(this.x, this.z)
      const staying = arrived && flow === this.dir
      if (!roof) rainWait = 0
      if (rest > 0) rest = Math.max(0, rest - dt)
      else if (rainWait > 0) rainWait = Math.max(0, rainWait - dt)
      const paused = staying || rest > 0 || rainWait > 0
      this.sheltering = roof && paused
      this.gesture = (rest || rainWait) && (!wet || roof) ? (i ? 1 : 2) : 0
      if (paused) {
        this.power *= Math.exp(-dt * 10)
        return
      }
      if (arrived) this.dir *= -1
      const next = node + this.dir
      const crossing = this.dir > 0 ? node === from : node === to
      if (crossing && !this.active) {
        // Include the acceleration from rest. Do not start on a flashing
        // green, even if the pedestrian symbol happens to be lit.
        this.active =
          g.walk &&
          !g.flashing &&
          g.elapsed >= delay &&
          g.elapsed + crossingTime + 0.23 < g.walkDuration
      }
      const [x, z] = points[next]
      const dx = x - this.x,
        dz = z - this.z
      const distance = Math.hypot(dx, dz)
      const turn = Math.atan2(-dx, -dz) - this.yaw
      this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 7))
      const wait = crossing && !this.active
      const stopping = next === 0 || next === last || (!crossing && (next === from || next === to))
      const target = wait ? 0 : stopping ? Math.min(1, 0.26 + distance * 1.65) : 1
      this.power += (target - this.power) * (1 - Math.exp(-dt * 10))
      if (wait) return
      const travel = Math.min(distance, dt * pace * this.power)
      this.stride += travel * 4.12
      if (travel < distance) {
        this.x += (dx * travel) / distance
        this.z += (dz * travel) / distance
        return
      }
      this.x = x
      this.z = z
      node = next
      if (this.active) {
        this.active = false
        this.laps++
      }
      if (node === 0 || node === last) {
        rest = i ? 5.7 : 8.1
        if (wet && node === last) rainWait = 10
      }
    },
  }
}
