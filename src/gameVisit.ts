import { bearing, front, insideGame, gameEntries, shutterClearance } from './nishiike.ts'
import { trading } from './timetable.ts'
import type { Point } from './bounds.ts'

// Local path nodes are also the return path. If closing interrupts the visit
// mid-aisle, the friends retrace just the part they have actually walked.
const lanes: Point[][] = [
  [
    [-10.2, 4.65],
    [-4.8, 3.55],
    [-2.11, 3.24],
    [-2.01, 1.35],
    [gameEntries[0], 0.706],
    [gameEntries[0], -0.8],
    [-3.3, -1.69],
    [-3.33, -3.14],
  ],
  [
    [10.43, 5.49],
    [2.3, 3.86],
    [-0.47, 3.27],
    [-0.465, 1.35],
    [gameEntries[1], 0.706],
    [gameEntries[1], -1.16],
    [-2.54, -1.73],
    [-2.81, -2.14],
  ],
]
function guest(lane: Point[], i: number) {
  let step = 0
  return {
    u: lane[0][0],
    d: lane[0][1],
    yaw: bearing + ((i ? 1 : -1) * Math.PI) / 2,
    stride: 0,
    power: 0,
    go(to: number, dt: number, face?: Point) {
      // step is fractional between nodes, including when reversing direction.
      const node =
        Math.sign(to - step) > 0
          ? Math.floor(step) + 1
          : Math.sign(to - step) < 0
            ? Math.ceil(step) - 1
            : step
      const moving = step !== to
      const [u, d] = moving ? lane[node] : (face ?? lane[step])
      const du = u - this.u,
        dd = d - this.d,
        distance = Math.hypot(du, dd)
      if (distance > 0.001) {
        const turn = bearing + Math.atan2(-du, -dd) - this.yaw
        this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 7.4))
      }
      const target = !moving ? 0 : node === to ? Math.min(1, 0.34 + distance * 1.5) : 1
      this.power += (target - this.power) * (1 - Math.exp(-dt * 9))
      if (moving && dt) {
        const ds = Math.min(distance, dt * (i ? 1.42 : 1.27) * this.power)
        this.stride += ds * 4.12
        if (ds >= distance) {
          this.u = u
          this.d = d
          step = node
        } else {
          this.u += (du * ds) / distance
          this.d += (dd * ds) / distance
          step += ((node - step) * ds) / distance
        }
      }
      return step === to
    },
  }
}
export function afterWork() {
  const guests = lanes.map(guest)
  let phase: 'street' | 'meet' | 'talk' | 'enter' | 'play' | 'leave' | 'home' = 'street'
  let timer = 0,
    ready = true
  function change(next: typeof phase) {
    phase = next
    timer = 0
  }
  return {
    guests,
    get phase() {
      return phase
    },
    get occupied() {
      return guests.some((p) => p.d < shutterClearance && (p.d >= 0 || insideGame(...front(p.u, p.d))))
    },
    get play() {
      return phase === 'play' ? timer : 0
    },
    update(minute: number, dt: number, rain: boolean, doorOpen: boolean) {
      const evening = minute >= 17 * 60 && trading('game', minute)
      if (!evening) ready = true
      if (phase === 'street' && evening && ready) {
        change('meet')
        ready = false
      }
      if (!evening && phase !== 'street' && phase !== 'leave' && phase !== 'home') change('home')
      const wait = rain ? 3 : 2
      timer += dt
      let all = true
      for (const [i, p] of guests.entries()) {
        const friend = guests[1 - i]
        const other: Point = [friend.u, friend.d]
        let target = 0,
          face: Point | undefined
        switch (phase) {
          case 'street':
            // Browse the neighbouring windows before or after the appointment.
            target = (timer + i * 3.12) % 27 < 14 ? 0 : 1
            face = [p.u, 0.05]
            break
          case 'meet':
          case 'talk':
            target = wait
            face = other
            break
          case 'enter':
          case 'play':
            target = i && timer < 1.2 ? wait : lanes[i].length - 1
            face = i ? [-4, -3.09] : [-4, -3.14]
            break
          case 'leave':
            target = 3
            break
          case 'home':
            target = 0
        }
        if (!p.go(target, dt, face)) all = false
      }
      if (!all) return
      if (phase === 'meet') change('talk')
      else if (phase === 'talk' && timer > 3.7 && doorOpen) change('enter')
      else if (phase === 'enter' && timer > 1.2) change('play')
      else if (phase === 'play' && timer >= 14) change('leave')
      else if (phase === 'leave') change('home')
      else if (phase === 'home') change('street')
    },
  }
}
