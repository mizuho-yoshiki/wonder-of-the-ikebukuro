import { stationHeight, stairGrade, gateYaw } from './west'
import type * as T from 'three'
import type { World } from './world'
import { covered } from './district'
import { actor } from './avatar/people'
import { ramp } from './daylight'
import { stationDensity } from './passages'
import { stationFlow } from './stationFlow'
import { PassingLane, type PersonalSpace } from './passing'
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
  const pool: {
    model: ReturnType<typeof actor>
    lane: PassingLane
    trip: ReturnType<typeof stationFlow>
    alpha: number
    season: string
  }[] = []
  const limit = w.mobile ? 20 : 36
  function reset() {
    for (const [i, p] of pool.entries()) {
      p.trip = stationFlow(i, w.mobile)
      p.alpha = 0
      p.lane = new PassingLane()
      p.model.root.visible = false
    }
  }
  function update(dt: number, t: number, wet: boolean, space: PersonalSpace) {
    const d = Math.hypot(eye.x - 104, eye.z + 109)
    const edge = (w.mobile ? 56 : 78) + 48 * ramp(eye.y, 3, 12)
    if (d > edge + 45) {
      for (const a of pool) a.model.root.visible = false
      return
    }
    const need = limit * stationDensity(w.minute)
    if (pool.length < limit && pool.length < need + 0.4 && dt > 0) {
      const id = pool.length
      const model = actor(group, false, w.season, coats[id % coats.length], 66 + id)
      model.root.name = 'passenger/' + id
      pool.push({
        model,
        trip: stationFlow(id, w.mobile),
        lane: new PassingLane(),
        alpha: 0,
        season: w.season,
      })
    }
    let changed = false
    for (const [i, p] of pool.entries()) {
      const { root } = p.model
      const target = ramp(need, i + 0.05, i + 0.95)
      if (!target && !p.alpha) {
        root.visible = false
        continue
      }
      if (!changed && p.season !== w.season) {
        p.model.dress(w.season)
        p.season = w.season
        changed = true
      }
      const a = p.trip.update(w.minute, dt * p.lane.pace, wet)
      const grade = stairGrade(a.x, a.z)
      p.lane.move(w, space, root.name, a, dt, wet && !covered(a.x, a.z), grade > 0.08)
      const { x, z, yaw, stride, power } = p.lane
      const dist = Math.hypot(x - eye.x, z - eye.z)
      // Stagger departures on clock changes, keeping nearby people solid
      // until their path takes them away from the player.
      const change = target - p.alpha
      const fading = change < 0
      if (!fading || dist > 6 || !a.moving)
        p.alpha +=
          Math.sign(change) *
          Math.min(Math.abs(change), dt * (fading ? 0.37 + (i % 5) * 0.043 : 1.33))
      const density = p.alpha * (1 - ramp(dist, edge - 18, edge))
      root.visible = dist > 0.46 && density > 0.006
      root.position.set(x, elevation(x, z) + stationHeight(x, z), z)
      root.rotation.y = yaw
      root.userData.shoulder = p.lane.shoulder
      root.userData.lead = p.lane.lead
      root.userData.settle = p.lane.settle
      root.userData.flow = a.direction
      root.userData.moving = a.moving
      root.userData.sheltering = a.sheltering
      root.userData.rainPause = a.rainPause
      if (!root.visible) continue
      p.model.pose(
        stride,
        power,
        0,
        t + i * 0.72,
        dist,
        wet,
        a.waiting ? (i < 2 ? 1 : i % 3) : 0,
        density,
        1,
        grade,
        grade * Math.cos(yaw - gateYaw),
      )
    }
  }
  return { update, reset }
}
