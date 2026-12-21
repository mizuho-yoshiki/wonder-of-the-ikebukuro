import * as T from 'three'
import type { Bounds, Point } from './bounds.ts'
import { distance, route } from './routes.ts'

// Check the full pedestrian, including a margin for a moving camera, against
// the actual render camera (zoom, third person and portrait all use it).
export type InView = (p: Point) => boolean
export function visibility() {
  const f = new T.Frustum(),
    vp = new T.Matrix4(),
    volume = new T.Box3()
  return {
    update(camera: T.Camera) {
      f.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    },
    sees: ([x, z]: Point) => {
      volume.min.set(x - 0.83, -0.44, z - 0.83)
      volume.max.set(x + 0.83, 2.63, z + 0.83)
      return f.intersectsBox(volume)
    },
  }
}

// The workplace animation ends on the pavement. Continue along a clear
// street in either direction. Keep the route cursor if time reverses.
export function commuteLeg(w: Bounds, origin: Point, goals: Point[], sees: InView) {
  const tracks = goals
    .map((to) => {
      const track: Point[] = [origin]
      // Short sections keep a blocked pavement from sending someone on a long detour.
      const n = Math.ceil(distance(origin, to) / 4)
      let last = origin
      for (let j = 1; j <= n; j++) {
        const p: Point = [
          origin[0] + ((to[0] - origin[0]) * j) / n,
          origin[1] + ((to[1] - origin[1]) * j) / n,
        ]
        if (!w.clear(...p, 0.36)) break
        const way = route(w, last, p)
        if (!way.length || way.length > 3) break
        for (const end of way) {
          const steps = Math.ceil(distance(last, end) / 0.25)
          for (let i = 1; i <= steps; i++)
            track.push([
              last[0] + ((end[0] - last[0]) * i) / steps,
              last[1] + ((end[1] - last[1]) * i) / steps,
            ])
          last = end
        }
      }
      return track
    })
    .sort((a, b) => b.length - a.length)
  let track = tracks[0],
    cursor = 0,
    live = false,
    unseen = 0
  function leave() {
    track = tracks[0]
    cursor = 0
    live = true
    unseen = 0
  }
  function approach() {
    if (cursor > 0 && !sees(track[Math.floor(cursor)]) && !sees(track[Math.ceil(cursor)])) {
      live = true
      unseen = 0
      return true
    }
    let best = Infinity
    for (const path of tracks) {
      for (let i = 10; i < path.length && i < best; i++) {
        if (!sees(path[i])) {
          track = path
          best = i
          break
        }
      }
    }
    if (!Number.isFinite(best)) return false
    cursor = best
    live = true
    unseen = 0
    return true
  }
  function step(open: boolean, dt: number, speed: number) {
    const at = () => {
      const j = Math.min(Math.floor(cursor), track.length - 1),
        a = track[j],
        b = track[j + 1] ?? a
      return [a[0] + (b[0] - a[0]) * (cursor - j), a[1] + (b[1] - a[1]) * (cursor - j)] as Point
    }
    const prev = at()
    if (live) cursor = Math.min(track.length - 1, Math.max(0, cursor + (open ? -1 : 1) * dt * speed * 4))
    const point = at(),
      d = distance(prev, point)
    if (!open && live) {
      unseen = sees(point) ? 0 : unseen + dt
      if (unseen > 0.36 && (cursor >= 10 || cursor === track.length - 1)) live = false
    }
    return {
      point,
      d,
      live,
      home: cursor === 0,
      angle: d > 0 ? Math.atan2(prev[0] - point[0], prev[1] - point[1]) : null,
    }
  }
  return {
    leave,
    approach,
    step,
    isLive: () => live,
    reset: () => {
      live = false
      cursor = 0
      unseen = 0
    },
  }
}
