import type { Point } from './bounds.ts'
import { audiencePaths } from './audiencePaths.ts'
import { inHall } from './district.ts'
import type { Flow } from './playtimes.ts'

// Paths are sampled in half-metre intervals. Progress is in metres, relative
// to the sill, so both doors can be used without queuing at a single point.
const routes = audiencePaths.map((points) => {
  const last = points.length - 1
  const lengths = [0]
  for (let i = 1; i <= last; i++)
    lengths.push(
      lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
    )
  const door = lengths[points.findIndex((q) => !inHall(...q))]
  const size = lengths[last]
  function at(s: number) {
    const pos = Math.max(0, Math.min(size, s + door))
    let i = Math.min(last - 1, Math.floor((pos * last) / size))
    while (i > 0 && lengths[i] > pos) i--
    while (i < last - 1 && lengths[i + 1] < pos) i++
    const a = points[i],
      b = points[i + 1]
    const f = (pos - lengths[i]) / (lengths[i + 1] - lengths[i])
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] as Point
  }
  return { door, size, at }
})

// The two streams start partway along the route, rather than materialising
// on the doorstep. Faster walkers and companions alternate with small gaps.
export function theatreGuest(id: number, flow: Flow) {
  // Fill the deeper destinations first so later arrivals do not walk
  // through a group already standing just inside the door.
  const back = flow === 'arriving' && id < 12
  const index = flow === 'leaving' ? id % routes.length : back ? [2, 5, 4, 3][id % 4] : id % 2
  const path = routes[index]
  const group =
    flow === 'leaving'
      ? Math.floor(id / routes.length)
      : back
        ? Math.floor(id / 4)
        : Math.floor((id - 12) / 2)
  const column = Math.floor(id / 2)
  const min =
    -path.door +
    (flow === 'arriving'
      ? back
        ? group * 1.32
        : id % 2
          ? 1.5 + group * 2.4
          : 2.11 + group * 1.48
      : 0)
  const max = path.size - path.door - group * 2.31
  let dir = flow === 'arriving' ? -1 : 1
  const start =
    flow === 'arriving'
      ? [-1.7, 1.3, 4.25, 8.5, 12.6, 15.3, 20.4, 24][column]
      : [6.9, 4.1, 1.8, -0.72, -3.22, -4.66, -8.6, -10.4][column]
  let progress = Math.max(min, Math.min(max, start + (id % 2 ? 0.68 : 0)))
  let clock = 0,
    paused = 0
  const tempo = 1.33 - ((id * 5) % 8) * 0.018
  let look = 0
  let delay = flow === 'leaving' && id > 9 ? 1.23 * (id - 9) : 0
  let done = false
  function step(dt: number, rain: boolean) {
    clock += dt
    const before = progress
    const held = Math.min(delay, dt)
    delay -= held
    if (dt > held) {
      const pace = tempo * (rain && progress > 3 ? 1.08 : 1)
      progress = Math.max(min, Math.min(max, progress + dir * (dt - held) * pace))
    }
    const moving = progress !== before
    const [x, z] = path.at(progress)
    if (!done) {
      const [fx, fz] = path.at(progress + dir * 0.45)
      if (Math.hypot(fx - x, fz - z) > 0.01) look = Math.atan2(x - fx, z - fz)
    }
    done = dir > 0 ? progress >= max : progress <= min
    if (done) paused += dt
    return {
      x,
      z,
      yaw: look,
      moving,
      done,
      paused,
      clock,
      progress,
      direction: dir > 0 ? 'leaving' : 'arriving',
    }
  }
  // If the clock jumps while someone is walking, keep their position. They
  // walk back out through the same entrance, even after the lobby closes.
  function leave() {
    if (dir > 0) return
    dir = 1
    done = false
    paused = 0
    delay = 0.35 + (id % 4) * 0.16
  }
  return { step, leave }
}
