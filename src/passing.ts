import { lookAhead } from './pace.ts'
import type { Bounds } from './bounds.ts'

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
type Neighbour = {
  id: string
  x: number
  z: number
  y: number
  vx: number
  vz: number
  umbrella: boolean
  seen: number
}

// All walkers make decisions from the same snapshot. The next frame samples
// the displacement actually taken, so a stop, a door or a turn changes the
// prediction. Camera jumps must never look like an approaching runner.
export class PersonalSpace {
  private frame = 0
  private recent = new Map<string, Neighbour>()
  private nearby: Neighbour[] = []
  begin() {
    this.frame++
    this.nearby.length = 0
  }
  observe(id: string, x: number, z: number, y: number, dt: number, umbrella = false) {
    let b = this.recent.get(id)
    if (!b) {
      b = { id, x, z, y, vx: 0, vz: 0, umbrella, seen: -1 }
      this.recent.set(id, b)
    }
    if (dt > 0) {
      const dx = x - b.x,
        dz = z - b.z
      if (b.seen === this.frame - 1 && dx * dx + dz * dz < 36 * dt * dt) {
        const gain = 1 - Math.exp(-dt * 8)
        b.vx += (dx / dt - b.vx) * gain
        b.vz += (dz / dt - b.vz) * gain
      } else b.vx = b.vz = 0
    }
    b.x = x
    b.z = z
    b.y = y
    b.umbrella = umbrella
    b.seen = this.frame
    this.nearby.push(b)
  }
  playerBrowsing() {
    const b = this.recent.get('player')
    return b?.seen === this.frame && Math.abs(b.y) < 1.1 && Math.hypot(b.vx, b.vz) < 0.35
  }
  // Project neighbours onto the walker's forward and right axes. A late
  // arrival at a crossing yields, a queue slows down, a head-on pair parts.
  // A free walker can take a different line past a shop, unlike someone
  // already on a stair rail. Probe only when there is a real conflict.
  advice(
    id: string,
    x: number,
    z: number,
    ux: number,
    uz: number,
    speed: number,
    wet: boolean,
    world?: Bounds,
  ) {
    let conflict: Neighbour | undefined
    let separation = 0,
      width = 0,
      approach = 0
    let side = 0,
      pace = 1,
      risk = 0
    const self = this.recent.get(id)
    const y = self?.y ?? 0
    // During opening or closing the actual span can differ from the weather.
    const open = self?.seen === this.frame ? self.umbrella : wet
    for (const b of this.nearby) {
      if (id === b.id || Math.abs(y - b.y) > 1.46) continue
      const dx = b.x - x,
        dz = b.z - z
      if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue
      const ahead = dx * ux + dz * uz
      if (ahead < -0.24 || ahead > 3.9) continue
      const across = dz * ux - dx * uz
      const gap = 0.82 + (open ? 0.22 : 0) + (b.umbrella ? 0.22 : 0) + (b.id === 'player' ? 0.12 : 0)
      const normal = b.vz * ux - b.vx * uz
      const along = b.vx * ux + b.vz * uz
      const closing = speed - along
      if (closing < 0.04 && ahead > gap * 1.48) continue
      const when = Math.max(0, ahead) / Math.max(0.2, closing)
      const crossing = Math.abs(normal) > 0.48 && Math.abs(normal) > Math.abs(along) * 0.75
      if (crossing) {
        // Only the walker that would reach the intersection second brakes.
        const arrival = -across / normal
        const self = ahead / Math.max(0.4, speed)
        if (arrival >= -0.14 && arrival < 1.9 && Math.abs(self - arrival) < gap * 0.94) {
          if (
            self > arrival + 0.12 ||
            (Math.abs(self - arrival) <= 0.12 && id > b.id) ||
            b.id === 'player'
          )
            pace = Math.min(pace, clamp((ahead - 0.47) / 2.1, 0.09, 0.93))
          else if (ahead > 0.66) continue
        }
      }
      const diff = across + clamp(normal * Math.min(when, 0.87), -0.52, 0.52)
      const lateral = Math.abs(across) < Math.abs(diff) && ahead < 1.25 ? across : diff
      if (Math.abs(lateral) > gap) continue
      if (along > 0.48 && Math.abs(normal) < 0.41 && b.id !== 'player' && speed - along < 0.42) {
        if (ahead > 0 && Math.abs(across) < gap * 0.85)
          pace = Math.min(pace, clamp((ahead - 0.54) / 1.16, 0.13, 1))
        continue
      }
      const range = Math.min(3.85, 1.32 + Math.max(0, closing) * 0.96)
      const danger = clamp((range - ahead) / (range * 0.68), 0, 1) * (1 - Math.abs(lateral) / gap)
      if (danger > risk) {
        conflict = b
        separation = across
        approach = ahead
        width = gap
        risk = danger
        // Both choose their own right in an exact head-on tie.
        side = (lateral > 0.06 ? -1 : 1) * danger * gap
      }
      if (ahead > 0 && ahead < gap * 1.64) {
        const room = clamp((Math.hypot(ahead, across) - 0.43) / gap, 0.12, 1)
        pace = Math.min(pace, room)
      }
    }
    if (world && conflict && Math.abs(side) > 0.035) {
      const post = conflict
      const shift = Math.min(0.69, Math.max(0.33, width - Math.abs(separation)))
      const check = (distance: number, offset: number) =>
        world.clear(x + ux * distance - uz * offset, z + uz * distance + ux * offset, 0.294)
      const forward = clamp(approach * 0.62, 0.12, 0.8)
      const room = (s: number) => check(forward, shift * s) && check(forward * 0.36, shift * s * 0.6)
      const sign = Math.sign(side)
      const fixed = post.id === 'player' || Math.hypot(post.vx, post.vz) < 0.24
      if (!room(sign)) {
        // Two travellers sharing the same wall must not both sidestep
        // toward the street. Stay close to the wall; let the other go wide.
        if (fixed && room(-sign) && Math.abs(separation) < 0.39) {
          side = -sign * Math.max(0.62, Math.abs(side))
        } else {
          const pinch = !room(-sign)
          const yields = fixed || id > post.id
          if (pinch && yields) {
            pace = Math.min(pace, clamp((approach - 0.87) / 1.52, 0.035, 0.61))
            // Wait just outside the throat, not in the doorway.
            side = check(0.09, sign * 0.31) ? sign * 0.71 : 0
          } else {
            side = check(0.23, sign * 0.19) ? sign * 0.16 : 0
            pace = Math.min(pace, pinch ? 0.48 : 0.67)
          }
        }
      }
      if (Math.abs(side) > 0.29) pace = Math.min(pace, fixed ? 0.74 : 0.83)
    }
    return { side, pace }
  }
  // At a shared stop both travellers can reach the same waypoint. Keep
  // the one already waiting in place and let the newcomer stop short.
  clearance(id: string, x: number, z: number, dt: number, waiting: boolean) {
    const self = this.recent.get(id)
    const y = self?.y ?? 0
    let sx = 0,
      sz = 0
    for (const b of this.nearby) {
      if (id === b.id || Math.abs(y - b.y) > 1.1) continue
      const dx = x - b.x,
        dz = z - b.z
      if (Math.abs(dx) > 1.04 || Math.abs(dz) > 1.04) continue
      const gap = 0.67 + (self?.umbrella ? 0.18 : 0) + (b.umbrella ? 0.18 : 0)
      const d = Math.hypot(dx, dz)
      if (d > gap) continue
      const weight = waiting ? 0.38 : 0.68
      const push = Math.min(dt * (waiting ? 0.42 : 1.24), (gap - d) * weight)
      if (d < 0.001) sx += id > b.id ? push : -push
      else {
        sx += (dx / d) * push
        sz += (dz / d) * push
      }
    }
    return { sx, sz }
  }
}

// Let the near shoulder turn first, then relax for half a step.
// The sign is relative to the direction the pedestrian is walking.
export function shoulderTurn(turn: number, side: number, dt: number) {
  const to = clamp(side * 2.25, -1, 1)
  return turn + (to - turn) * (1 - Math.exp(-dt * (Math.abs(to) > Math.abs(turn) ? 7.8 : 3.9)))
}
export type TrackPoint = { x: number; z: number; yaw: number; moving: boolean }
// For a fixed lane keep its exact longitudinal progress, plus a bounded
// sideways displacement. Restore the lane after passing. Check both the
// present and upcoming shoulder against the actual building footprints.
export class PassingLane {
  x = 0
  z = 0
  yaw = 0
  stride = 0
  power = 0
  pace = 1
  shoulder = 0
  private ox = 0
  private oz = 0
  private hold = 0
  private ready = false
  lead = 0
  settle = 0
  private last?: Pick<TrackPoint, 'x' | 'z'>
  move(
    w: Bounds,
    space: PersonalSpace,
    id: string,
    p: TrackPoint,
    dt: number,
    wet: boolean,
    stairs = false,
    freedom = 1,
  ) {
    if (!this.ready) {
      this.x = p.x
      this.z = p.z
      this.yaw = p.yaw
      this.ready = true
    }
    if (dt <= 0) return
    const ux = -Math.sin(p.yaw),
      uz = -Math.cos(p.yaw)
    const velocity = this.last ? Math.hypot(p.x - this.last.x, p.z - this.last.z) / dt : 0
    // Some routes update the same point in place. Keep its coordinates.
    this.last = { x: p.x, z: p.z }
    const speed = clamp(velocity / Math.max(0.1, this.pace), 0.84, 1.75)
    const { side, pace } = p.moving
      ? space.advice(id, this.x, this.z, ux, uz, speed, wet, stairs ? undefined : w)
      : { side: 0, pace: 1 }
    this.shoulder = shoulderTurn(this.shoulder, side, dt)
    this.pace += (pace - this.pace) * (1 - Math.exp(-dt * (pace < this.pace ? 9 : 3.6)))
    const limit = freedom * (stairs ? 0.28 : wet ? 1.08 : 0.86)
    const lateral = this.oz * ux - this.ox * uz
    let goal = clamp(lateral + side * (1 - Math.exp(-dt * 3.4)), -limit, limit)
    if (Math.abs(side) > 0.025) this.hold = 0.34
    else this.hold = Math.max(0, this.hold - dt)
    if (!this.hold) goal *= Math.exp(-dt * 2.25)
    // Preserve separation when turning to face a companion. Release a
    // longitudinal queue offset gradually as the way ahead opens.
    const follow = (this.ox * ux + this.oz * uz) * Math.exp(-dt * 1.45)
    const ax = p.moving ? -uz * goal + ux * follow - this.ox : 0,
      az = p.moving ? ux * goal + uz * follow - this.oz : 0
    const blend = Math.min(1, (dt * 0.87) / Math.max(0.0001, Math.hypot(ax, az)))
    let ox = this.ox + ax * blend,
      oz = this.oz + az * blend
    const { sx, sz } = space.clearance(id, p.x + ox, p.z + oz, dt, !p.moving)
    ox += sx
    oz += sz
    const amount = Math.hypot(ox, oz)
    if (amount > limit) {
      ox *= limit / amount
      oz *= limit / amount
    }
    if (Math.abs(ox) + Math.abs(oz) > 0.002) {
      if (p.moving && !w.clear(p.x + ox + ux * 0.37, p.z + oz + uz * 0.37, 0.31)) {
        const shrink = Math.max(0, 1 - dt * 4.8)
        ox *= shrink
        oz *= shrink
      }
      for (let i = 0; i < 5 && !w.clear(p.x + ox, p.z + oz, 0.275); i++) {
        const fraction = i === 4 ? 0 : 0.74
        ox *= fraction
        oz *= fraction
      }
    } else ox = oz = 0
    this.ox = ox
    this.oz = oz
    const x = p.x + ox,
      z = p.z + oz
    const ds = Math.hypot(x - this.x, z - this.z)
    const face = p.moving && ds > dt * 0.27 ? Math.atan2(this.x - x, this.z - z) : p.yaw
    const turn = face - this.yaw
    this.lead = lookAhead(this.lead, p.yaw - this.yaw, dt)
    this.settle +=
      ((p.moving ? Math.max(0, 1 - this.power * 1.8) : 0) - this.settle) * (1 - Math.exp(-dt * 11))
    this.yaw += Math.max(
      -5.4 * dt,
      Math.min(5.4 * dt, Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 8.2))),
    )
    this.power +=
      (clamp(ds / (dt * (stairs ? 0.88 : 1.16)), 0, 1) - this.power) * (1 - Math.exp(-dt * 9))
    this.stride += ds * (stairs ? 9.75 : 4.18)
    this.x = x
    this.z = z
  }
}
