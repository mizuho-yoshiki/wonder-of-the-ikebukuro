import { gateYaw, rank, west, stationOffset } from '../west.ts'
import { squareHeight, stairs } from '../square.ts'

// Distances along the station frontage. The queue feeds in from the
// sheltered exit to the north, clear of its wall, the canopy posts and the studs.
type Cab = {
  rankIndex: number
  s: number
  v: number
  dwell: number
  p: { x: number; z: number }
  dir: { x: number; z: number }
}
const stair = stairs[3]
const start = stair.lip + stationOffset - 6.9
const doorU = rank.u - 0.56
const places = [doorU, 3.91, 2.73, 1.54]
const clamp = (x: number) => Math.max(0, Math.min(1, x))
function ease(x: number) {
  const f = clamp(x)
  return f * f * (3 - 2 * f)
}
export const stopTime = (i: number) => 6.48 + (i % 3) * 0.33
const depth = (u: number) => stair.z + 1.12 * ease((u + 1.47) / 4.16)

function passenger(i: number) {
  return {
    i,
    u: start,
    x: 0,
    z: 0,
    y: 0,
    yaw: gateYaw - Math.PI / 2,
    speed: 0,
    power: 0,
    stride: i * 1.7,
    phase: 'off',
    cab: -1,
    sitting: 0,
    gesture: 0,
    alpha: 0,
    grade: 0,
    pause: 0,
  }
}
type Customer = ReturnType<typeof passenger>

export function taxiLine(cabs: Cab[], mobile: boolean) {
  const capacity = mobile ? 3 : 4
  const customers = Array.from({ length: capacity + 3 }, (_, i) => passenger(i))
  const line: Customer[] = []
  const doors = cabs.map(() => ({ open: 0, occupied: false }))
  let leader: Cab | undefined, boarding: Customer | undefined
  let elapsed = 0,
    next = 0,
    clock = 0
  function join(u: number) {
    const r = customers[next]
    if (r.phase !== 'off') return
    next = (next + 1) % customers.length
    r.u = u
    r.phase = 'joining'
    r.cab = -1
    r.pause = r.power = r.gesture = r.sitting = r.speed = 0
    r.yaw = gateYaw - Math.PI / 2
    line.push(r)
    walk(r, line.length - 1, 0)
  }
  function turn(r: Customer, goal: number, dt: number) {
    const a = goal - r.yaw
    r.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (dt ? 1 - Math.exp(-7 * dt) : 1)
  }
  function walk(r: Customer, j: number, dt: number) {
    const goal = Math.min(places[j], j ? line[j - 1].u - 1.02 : Infinity)
    const from = r.u
    r.pause = Math.max(0, r.pause - dt)
    const remaining = Math.max(0, goal - from)
    const pace = from < stair.lip + stationOffset ? 0.94 : 1.19 + 0.072 * (r.i % 4)
    const speed = r.pause > 0 ? 0 : Math.min(pace, 0.17 + remaining * 2.1)
    r.speed += Math.min(dt * 3.7, Math.max(-dt * 4, speed - r.speed))
    r.u += Math.min(remaining, r.speed * dt)
    const d = depth(r.u)
    ;[r.x, r.z] = west(r.u, d)
    r.y = squareHeight(r.x, r.z)
    r.grade = r.y < 0 ? 0.6 : 0
    r.alpha = ease((r.u - start) / 1.7)
    const delta = r.u - from
    const still = delta < 0.0001
    if (still) r.speed = 0
    r.phase = still ? 'waiting' : 'joining'
    r.stride += delta * 4.64
    r.power += ((still ? 0 : Math.min(1, r.speed / 1.14)) - r.power) * (1 - Math.exp(-dt * 11))
    r.gesture = still && j > 0 && Math.sin(0.71 * clock + r.i * 3.7) > 0.67 ? 2 : 0
    // Glance along the lane, then turn towards the open rear door.
    const across = gateYaw - Math.PI
    turn(
      r,
      still
        ? across + (j ? 0.79 + 0.24 * Math.sin(clock * 0.71 + r.i) : 0.16 * Math.sin(clock * 0.94))
        : gateYaw - Math.PI / 2 - Math.atan2(depth(r.u + 0.14) - d, 0.14),
      dt,
    )
  }
  function takeSeat(r: Customer, cab: Cab, localX: number, localZ: number, h: number) {
    r.x = cab.p.x - cab.dir.x * localX + cab.dir.z * localZ
    r.z = cab.p.z - cab.dir.z * localX - cab.dir.x * localZ
    r.y = h
  }
  function enter(r: Customer, cab: Cab, dt: number) {
    const time = elapsed - 1.39
    const stride = ease(time / 1.97),
      slide = ease((time - 1.86) / 1.02)
    const side = (rank.d - depth(doorU)) * (1 - stride) + 1.06 * stride - 0.7 * slide
    const prevX = r.x,
      prevZ = r.z
    takeSeat(r, cab, 0.56 + 0.2 * slide, side, 0.235 * ease((time - 1.42) / 1.05))
    r.stride += Math.hypot(prevX - r.x, prevZ - r.z) * 4.5
    r.power = Math.sin(Math.PI * clamp(time / 2.12))
    r.sitting = ease((time - 1.21) / 1.18)
    turn(r, gateYaw - Math.PI + Math.PI * 0.5 * ease((time - 1.92) / 0.93), dt)
    if (time > 3.1) {
      r.phase = 'riding'
      r.power = 0
      doors[cab.rankIndex].occupied = true
      boarding = undefined
    }
  }
  function reset() {
    leader = boarding = undefined
    elapsed = next = clock = 0
    line.length = 0
    for (const r of customers) Object.assign(r, passenger(r.i))
    for (const door of doors) {
      door.open = 0
      door.occupied = false
    }
    for (let i = 0; i < capacity; i++) join(places[i])
  }
  function step(dt: number) {
    clock += dt
    for (const r of customers) {
      if (r.phase !== 'riding') continue
      const cab = cabs[r.cab]
      takeSeat(r, cab, 0.76, 0.36, 0.235)
      r.yaw = Math.atan2(cab.dir.z, -cab.dir.x) + Math.PI / 2
      // The town ends behind the parking ramp. The interior falls out of
      // view on the return leg, before that car comes back to the rank.
      r.alpha = 1 - ease((cab.s - 49) / 10)
      if (!r.alpha) {
        doors[r.cab].occupied = false
        r.cab = -1
        r.phase = 'off'
      }
    }
    if (leader && leader.dwell <= 0) leader = undefined
    const stopped = cabs.find((c) => c.dwell > 0 && c.s === 0 && c.v === 0)
    if (stopped) {
      if (leader !== stopped) {
        leader = stopped
        elapsed = 0
      }
      const door = doors[stopped.rankIndex]
      const ready = line[0] && line[0].u >= doorU - 0.005
      if (!boarding && !door.occupied && !ready) {
        // An empty rank is not a completed pickup.
        stopped.dwell = stopTime(stopped.rankIndex)
      } else {
        elapsed += dt
        door.open = ease((elapsed - 0.34) / 0.86) * (1 - ease((elapsed - 4.89) / 0.92))
        if (!boarding && !door.occupied && elapsed >= 1.39) {
          boarding = line.shift()!
          boarding.cab = stopped.rankIndex
          boarding.phase = 'boarding'
          boarding.gesture = 0
          for (const [j, r] of line.entries()) r.pause = 0.59 + j * 0.26 + 0.07 * (r.i % 3)
        }
        if (boarding) enter(boarding, stopped, dt)
        if (!door.occupied || door.open > 0) stopped.dwell = Math.max(stopped.dwell, 0.48)
      }
    }
    if (line.length < capacity) join(start)
    for (const [j, r] of line.entries()) walk(r, j, dt)
  }
  return { customers, doors, step, reset }
}
