import { stationHeight, stairGrade, gateYaw } from './west'
import type * as T from 'three'
import type { World } from './world'
import { covered } from './district'
import { actor } from './avatar/people'
import { ramp } from './daylight'
import { traveller, stationDensity } from './passages'
import { elevation } from './pavement'

const coats = [
  '#675049',
  '#324159',
  '#607a8a',
  '#cdb083',
  '#395051',
  '#253b61',
  '#834544',
  '#cdb8a6',
  '#433734',
  '#5f6452',
  '#bc7b63',
  '#273038',
]
export function passengers(w: World, eye: T.Vector3, group: T.Group) {
  // Allocate at most one new skinned person per frame and only as the
  // station comes into range. Park-only visits do not allocate this pool.
  const pool: { model: ReturnType<typeof actor>; power: number; alpha: number; season: string }[] =
    []
  const limit = w.mobile ? 17 : 30
  return (dt: number, t: number, wet: boolean) => {
    const d = Math.hypot(eye.x - 104, eye.z + 109)
    const edge = (w.mobile ? 56 : 78) + 48 * ramp(eye.y, 3, 12)
    if (d > edge + 45) {
      for (const a of pool) a.model.root.visible = false
      return
    }
    const need = limit * stationDensity(w.minute)
    if (pool.length < limit && pool.length < need + 1) {
      const id = pool.length
      const model = actor(group, false, w.season, coats[id % coats.length], 66 + id)
      model.root.name = 'passenger/' + id
      model.root.rotation.y = traveller(id, t).yaw
      pool.push({ model, power: 0, alpha: 0, season: w.season })
    }
    let changed = false
    for (const [i, p] of pool.entries()) {
      if (!changed && p.season !== w.season) {
        p.model.dress(w.season)
        p.season = w.season
        changed = true
      }
      const { root } = p.model
      const a = traveller(i, t)
      const dist = Math.hypot(a.x - eye.x, a.z - eye.z)
      const target = ramp(need, i - 0.4, i + 0.37) * (1 - ramp(dist, edge - 18, edge))
      p.alpha += Math.sign(target - p.alpha) * Math.min(dt * 1.34, Math.abs(target - p.alpha))
      root.visible = dist > 0.46 && p.alpha > 0.006
      if (!root.visible) continue
      p.power += (Number(a.moving) - p.power) * (1 - Math.exp(-dt * 10))
      root.position.set(a.x, elevation(a.x, a.z) + stationHeight(a.x, a.z), a.z)
      const turn = a.yaw - root.rotation.y
      root.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 7))
      const grade = stairGrade(a.x, a.z)
      p.model.pose(
        a.stride,
        p.power,
        0,
        t + i * 0.72,
        dist,
        wet && !covered(a.x, a.z),
        a.moving ? 0 : i % 3,
        p.alpha,
        1,
        grade,
        grade * Math.cos(root.rotation.y - gateYaw),
      )
    }
  }
}
