import { directory } from './plazaDirectory.ts'
import { gateYaw, atStation, lower, stationAt, entrancePlans, exits } from './west.ts'
import type { Bounds, Point } from './bounds.ts'

// The signs identify the destinations above ground. No through route is assumed at B1.
// The flights face the open walking lanes, with steps away from the station exits.
export const stairs = entrancePlans.map(({ direction, destination }, index) => {
  const [x, z] = exits[index]
  return { x, z, direction, index, destination, lip: x - direction * 3.78 }
})
export const parkingHoop = { u: stairs[3].lip + 0.285, d: stairs[3].z + 1.949, width: 0.662 }
export const steps = 26,
  run = 7.12,
  tread = run / steps
// Ground floor opens towards the rotary (+d). B1 opens towards JR (-u).
export const booth = {
  u: 22.78,
  d: stairs[1].z,
  w: 3.1,
  l: 3.12,
  door: 21.23,
  front: stairs[1].z + 1.56,
  span: 1.46,
}
export const rear = booth.d - booth.l / 2
export const eastWall = booth.u + booth.w / 2
export const parkFlight = stairs[1]
export const transition = parkFlight.lip + run
export function squareStair(x: number, z: number) {
  if (x < 76 || x > 118 || z > -65 || z < -128) return
  const [u, d] = atStation(x, z)
  for (const f of stairs) {
    const along = (u - f.lip) * f.direction
    if (Math.abs(d - f.z) < 1.526 && along >= -0.48 && along < 7.75) return { f, along }
  }
}
export function squareHeight(x: number, z: number) {
  const s = squareStair(x, z)
  return s && s.along > 0 ? lower * Math.min(1, s.along / run) : 0
}
export function inCabin(u: number, d: number) {
  return u > booth.door && u < booth.u + booth.w / 2 && d < booth.front && d > rear
}
const smooth = (v: number) => v * v * (3 - 2 * v)
// Both floors occupy the same X/Z footprint. Only crossing the bottom
// step or riding the car changes level. Never move the street's colliders.
export class PlazaLift {
  basement = false
  height = 0
  slide = 0
  private from = 0
  private to = 0
  private travel = 0
  private passenger = false
  get moving() {
    return this.from !== this.to
  }
  get transport() {
    return this.passenger
  }
  reset() {
    this.basement = this.passenger = false
    this.slide = this.travel = this.height = this.from = this.to = 0
  }
  private start(to: number, rider: boolean) {
    this.from = this.height
    this.to = to
    this.travel = 0
    this.passenger = rider
  }
  canRide(x: number, z: number) {
    const [u, d] = atStation(x, z)
    return (
      !this.moving &&
      inCabin(u, d) &&
      (this.basement ? u > booth.door + 0.53 : d < booth.front - 0.53) &&
      this.height === (this.basement ? lower : 0)
    )
  }
  ride(x: number, z: number) {
    if (!this.canRide(x, z)) return
    this.start(this.basement ? 0 : lower, true)
  }
  update(x: number, z: number, dt: number) {
    const [u, d] = atStation(x, z)
    const near = this.basement
      ? Math.abs(d - booth.d) < 1.6 && u > booth.door - 2.58 && u < eastWall
      : Math.abs(u - booth.u) < 1.55 && d > rear && d < booth.front + 2.35
    const floor = this.basement ? lower : 0
    if (near && !this.moving && this.height !== floor) this.start(floor, false)
    const target = near && !this.moving ? 1 : 0
    this.slide += Math.sign(target - this.slide) * Math.min(Math.abs(target - this.slide), dt * 1.68)
    if (this.moving && this.slide <= 0) {
      this.travel = Math.min(1, this.travel + dt / 3.16)
      this.height = this.from + (this.to - this.from) * smooth(this.travel)
      if (this.travel === 1) {
        this.height = this.from = this.to
        if (this.passenger) this.basement = this.height === lower
        this.passenger = false
      }
    }
  }
  floor(x: number, z: number) {
    if (this.passenger) return this.height
    if (this.basement && atStation(x, z)[0] >= transition) return lower
    return squareHeight(x, z)
  }
  // At B1 the public landing runs under the plaza to the lift.
  clear(w: Bounds, x: number, z: number, r = 0.255) {
    const [u, d] = atStation(x, z)
    const gap = this.basement ? u - booth.door : booth.front - d
    const offset = this.basement ? d - booth.d : u - booth.u
    if (Math.abs(gap) < r + 0.102 && Math.abs(offset) < 1.6) {
      if (
        this.moving ||
        this.height !== (this.basement ? lower : 0) ||
        Math.abs(offset) + r > booth.span * this.slide * 0.5
      )
        return false
    }
    if (!this.basement) return w.clear(x, z, r)
    if (u < transition - 1.4 || u > eastWall - 0.17 - r) return false
    return Math.abs(d - parkFlight.z) < 1.391 - r
  }
  move(w: Bounds, x: number, z: number, dx: number, dz: number): Point {
    if (this.passenger) return [x, z]
    if (!this.basement && (x < 86 || x > 109 || z > -67 || z < -104)) return w.move(x, z, dx, dz)
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.08))
    for (let i = 0; i < n; i++) {
      const [before, bd] = atStation(x, z)
      const ax = x + dx / n,
        az = z + dz / n
      if (this.clear(w, ax, az)) {
        x = ax
        z = az
      }
      // Wait square to the door instead of drifting into a jamb while calling the car.
      else if (
        this.slide < 1 &&
        Math.abs(this.basement ? before - booth.door : bd - booth.front) < 0.55 &&
        Math.abs(this.basement ? bd - booth.d : before - booth.u) < 0.6
      )
        break
      else if (this.clear(w, ax, z)) x = ax
      else if (this.clear(w, x, az)) z = az
      const [u, d] = atStation(x, z)
      if (Math.abs(d - parkFlight.z) < 1.45) {
        if (this.basement && u < transition - 0.1) this.basement = false
        else if (!this.basement && before < transition && u >= transition) this.basement = true
      }
    }
    return [x, z]
  }
}
export function squareBounds(w: Bounds) {
  function hit(u: number, d: number, a: number, b: number) {
    w.box(...stationAt(u, d), a, b, gateYaw)
  }
  for (const f of stairs) {
    for (const side of [-1, 1]) hit(f.x, f.z + side * 1.547, 8.02, 0.262)
    hit(f.x + f.direction * 3.947, f.z, 0.152, 3.151)
  }
  // Low hoop on the car-park side of the north entrance.
  hit(parkingHoop.u, parkingHoop.d, 0.086, parkingHoop.width)
  hit(directory.u, directory.d + 0.07, 0.21, directory.width + 0.31)
  const { u, d, w: wide, front, span } = booth
  for (const side of [-1, 1]) {
    hit(u + side * (wide / 2 - 0.073), d - 0.5, 0.167, 4.19)
    hit(u + (side * (wide + span)) / 4, front, (wide - span) / 2, 0.17)
    hit(u + side * (wide / 2 + 0.115), d - 0.32, 0.28, 4.55)
  }
  hit(u, d - 2.1, wide, 1.44)
}
