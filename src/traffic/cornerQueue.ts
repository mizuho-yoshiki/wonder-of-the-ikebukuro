import type { signal } from './network.ts'

// Approaches are in the crossing's own frame. People approach in loose
// pairs, look towards the signal, then feed into two files per direction.
// A second row follows the first, never starting on flashing green.
export function cornerWalker(g: ReturnType<typeof signal>, i: number) {
  // The station has two continuous through routes at +/-0.73 m.
  // Local pairs use the two outer lanes behind the tactile strips.
  const station = g.i === 4
  const band = (i % 2 ? 1 : -1) * (station ? 1.78 : i % 4 < 2 ? 0.56 : 1.68)
  let rear = i >= (station ? 2 : 4)
  const home = i % 2 ? -1 : 1
  const back = rear ? 2.94 : 1.73
  let rest = 0.51 * (i % 4) + (rear ? (station ? 0.82 : 2.54) : 0),
    retreat = 0,
    walk = 0,
    drift = 0,
    look = 0
  let stage: 'approach' | 'wait' | 'depart' | 'pause' | 'cross' = 'approach'
  const targetOffset = (lap: number) => 0.092 * Math.sin(2.14 * i + 1.93 * lap + 0.52)
  return {
    g,
    dir: home,
    offset: band,
    s: home > 0 ? -back : g.length + back,
    active: false,
    laps: 0,
    gesture: 0,
    stride: i * 1.643,
    power: 0,
    yaw: Math.atan2(-home * g.dx, -home * g.dz),
    pace: station ? 1.76 : 1.65 + 0.027 * ((3 * i) % 5),
    delay: 0,
    get x() {
      return g.x + this.s * g.dx - (band + drift) * g.dz
    },
    get z() {
      return g.z + this.s * g.dz + (band + drift) * g.dx
    },
    get waiting() {
      return stage === 'wait'
    },
    step(dt: number, wet = false) {
      const dir = this.dir
      const origin = dir > 0 ? 0 : g.length
      const curb = (station ? (rear ? 1.86 : 0.6) : rear ? 1.47 : 0.2) + 0.066 * ((3 * i + 1) % 4)
      const queue = origin - dir * (curb + (wet && rear ? 0.13 : 0))
      let facing = dir
      const prev = this.s
      look += dt
      this.gesture = 0
      let turn = 0
      if (stage === 'approach' || stage === 'pause') {
        if (stage === 'pause' || rest > 0) {
          rest -= dt
          facing = stage === 'pause' ? -dir : dir
          turn = 0.48 * Math.sin(look * 0.8 + i)
          if (rest <= 0) stage = 'approach'
        } else {
          const remaining = Math.abs(queue - this.s)
          const speed = Math.min(0.98 + 0.087 * (i % 4), 0.23 + remaining * 1.74)
          this.s += Math.sign(queue - this.s) * Math.min(speed * dt, remaining)
          if (remaining < 0.01) stage = 'wait'
        }
      } else if (stage === 'wait') {
        const early = g.stage === 0 && g.elapsed < 10.65
        turn = early ? 0.24 * Math.sin(look * 1.57 + i) : 0.045 * Math.sin(look + i)
        if (early && !wet && (i + this.laps) % 3 === 0) this.gesture = 2
        this.delay = (rear ? (station ? 0.81 : 0.53) : 0.09) + 0.092 * ((i * 3 + this.laps) % 4)
        if (
          g.walk &&
          !g.flashing &&
          g.elapsed >= this.delay &&
          g.elapsed + (g.length + Math.abs(this.s - origin)) / this.pace + 0.2 < g.walkDuration
        ) {
          stage = 'cross'
          this.active = true
          walk = 0
        }
      } else if (stage === 'cross') {
        walk += dt
        const end = dir > 0 ? g.length : 0
        this.s +=
          dir * Math.min(Math.abs(this.s - end), dt * this.pace * Math.min(1, 0.24 + walk * 4.8))
        if (this.s === end) {
          this.dir = -dir
          // The first person across walks farther into the opposite
          // pavement, so the second is now closest to the kerb.
          rear = !rear
          this.active = false
          this.laps++
          stage = 'depart'
          retreat = 0
        }
      } else {
        facing = -dir
        const depth = rear ? 2.94 : 1.73
        retreat += Math.min(
          depth - retreat,
          dt * Math.min(this.pace, (depth - retreat) * 1.6 + 0.27),
        )
        this.s = origin - dir * retreat
        if (retreat >= depth) {
          stage = 'pause'
          rest = (rear ? 7.85 : 3.16) + ((i * 2.42 + this.laps * 1.37) % 2.3)
        }
      }
      const d = Math.abs(this.s - prev)
      const offset = stage === 'cross' ? 0 : targetOffset(this.laps) * (wet ? 0.27 : 1)
      drift += (offset - drift) * (1 - Math.exp(-dt * 3))
      this.stride += d * 4.12
      const goal = dt > 0 ? Math.min(1, d / (dt * 1.21)) : this.power
      this.power += (goal - this.power) * (1 - Math.exp(-dt * 11))
      const delta = Math.atan2(-facing * g.dx, -facing * g.dz) + turn - this.yaw
      this.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 6.5))
    },
  }
}
