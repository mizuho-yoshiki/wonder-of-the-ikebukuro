import type * as T from 'three'
import type { World } from './world'
import { actor } from './avatar/people'
import { elevation } from './pavement'
import { covered, floorHeight } from './district'
import { PassingLane, type PersonalSpace } from './passing'
import { ramp } from './daylight'
import { playbill } from './playtimes'
import { theatreGuest } from './audience'
import type { InView } from './commuting'

// Separate from the permanent foyer residents. Allocate at most one rig
// per update, and only if an audience is needed near the theatre.
export function audienceLife(w: World, eye: T.Vector3, parent: T.Group, sees: InView) {
  const limit = w.mobile ? 10 : 16
  const colors = [
    '#804b50',
    '#3c646c',
    '#d1b493',
    '#525276',
    '#738384',
    '#462e40',
    '#946245',
    '#5d6242',
  ]
  type Guest = {
    model: ReturnType<typeof actor>
    trip?: ReturnType<typeof theatreGuest>
    lane: PassingLane
    alpha: number
    season: string
    unseen: number
  }
  const people: Guest[] = []
  let last = ''
  let wave: ReturnType<typeof playbill>['flow']
  let issued = 0
  function reset() {
    last = ''
    wave = undefined
    issued = 0
    for (const g of people) {
      g.model.root.visible = false
      g.trip = undefined
      g.alpha = 0
    }
  }
  function update(dt: number, t: number, wet: boolean, space: PersonalSpace) {
    const far = w.mobile ? 52 : 72
    const distance = Math.hypot(eye.x + 49, eye.z + 9)
    const show = playbill(w.minute)
    if (distance > far + 58) {
      if (last || wave || people.some((a) => a.trip)) reset()
      return
    }
    const key = show.flow ? show.start + show.flow : ''
    // A wave is triggered once per performance. Automatic time compression
    // can pass a whole show in a few seconds, so finish each walk in real time.
    // Trigger on the approach to the doors. Starting at the render
    // horizon would empty the steps before a walking player reached them.
    if (key && distance < 39 && key !== last) {
      wave = show.flow
      last = key
      issued = 0
    }
    if (!key) last = ''
    if (wave === 'arriving' && (show.label === '閉館中' || show.flow === 'leaving')) {
      for (const a of people) a.trip?.leave()
      wave = undefined
    }
    if (wave && people.length < limit && dt > 0) {
      const i = people.length
      const model = actor(parent, false, w.season, colors[i % colors.length], 116 + i)
      model.root.name = 'audience/' + i
      model.root.visible = false
      people.push({ model, lane: new PassingLane(), season: w.season, alpha: 0, unseen: 0 })
    }
    let changed = false
    for (const [i, g] of people.entries()) {
      const { root } = g.model
      if (wave && i >= issued) {
        issued = i + 1
        if (wave === 'leaving' && g.trip) g.trip.leave()
        else if (!g.trip || !root.visible || !sees([root.position.x, root.position.z])) {
          g.lane = new PassingLane()
          g.trip = theatreGuest(i, wave)
          g.alpha = 0
          g.unseen = 0
        }
      }
      if (!g.trip) {
        root.visible = false
        continue
      }
      if (!changed && g.season !== w.season) {
        g.model.dress(w.season)
        g.season = w.season
        changed = true
      }
      const a = g.trip.step(dt * g.lane.pace, wet)
      g.lane.move(w, space, root.name, a, dt, wet && !covered(a.x, a.z))
      const { x, z, yaw, power, stride } = g.lane
      const d = Math.hypot(eye.x - x, eye.z - z)
      if (a.done && a.paused > 2 && !sees([x, z])) g.unseen += dt
      else g.unseen = 0
      if (g.unseen > 0.42) {
        g.trip = undefined
        root.visible = false
        continue
      }
      g.alpha = Math.min(1, g.alpha + dt * 1.88)
      const density = g.alpha * (1 - ramp(d, far - 12, far))
      root.position.set(x, elevation(x, z) + floorHeight(x, z, w.pavedCafe), z)
      root.rotation.y = yaw
      root.userData.shoulder = g.lane.shoulder
      root.userData.lead = g.lane.lead
      root.userData.settle = g.lane.settle
      root.userData.departing = a.direction === 'leaving' ? 'desk' : undefined
      root.userData.flow = a.direction
      root.userData.progress = a.progress
      root.userData.moving = a.moving
      root.visible = d > 0.42 && density > 0.008
      if (root.visible)
        g.model.pose(stride, power, 0, t + i * 0.53, d, wet, !a.moving ? i % 3 : 0, density)
    }
  }
  return { update, reset }
}
