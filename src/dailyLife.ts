import type { Group, Vector3 } from 'three'
import type { World } from './world'
import type { traffic } from './traffic/street'
import { actor } from './avatar/people'
import { editorId, companion } from './avatar/wardrobe'
import { ResidentDay, type Chapter } from './errand'
import { elevation } from './pavement'
import { floorHeight, covered } from './district'
import { PassingLane, type PersonalSpace } from './passing'
import { ramp } from './daylight'

type Road = ReturnType<typeof traffic>
function entry(minute: number): Chapter {
  if (minute < 420 || minute >= 1260) return 'home'
  if (minute < 565) return 'morning'
  if (minute < 1040) return 'work'
  if (minute < 1100) return 'meet'
  return 'show'
}
export function dailyLife(w: World, group: Group, eye: Vector3, road: Road) {
  const lead = actor(group, false, w.season, '#e0b989', editorId, 1)
  const friend = actor(group, false, w.season, '#27364a', companion, 7)
  lead.root.name = 'day/editor'
  friend.root.name = 'day/friend'
  lead.root.visible = friend.root.visible = false
  let trip: ResidentDay | undefined
  let lanes = [new PassingLane(), new PassingLane()]
  let unattended = 0
  const actors = [lead, friend]
  function begin(part: Chapter, wet: boolean) {
    lanes = [new PassingLane(), new PassingLane()]
    unattended = 0
    trip = new ResidentDay(w.mobile, part, wet)
    return trip
  }
  function update(dt: number, t: number, wet: boolean, space: PersonalSpace, following: boolean) {
    const m = w.minute
    // Let the last bus finish, even if the clock rolls over during boarding.
    if (!trip || (!following && trip.finished && m >= 420 && m < 1040 && unattended > 3)) {
      if (!trip && (m < 420 || m >= 1380)) return
      begin(entry(m), wet)
    }
    const route = trip!
    route.step(m, dt, wet, road.signals, road.bus)
    for (let i = 0; i < 2; i++) {
      const { root, pose } = actors[i]
      if (i === 1 && !route.friendPresent) {
        root.visible = false
        continue
      }
      const person = i ? route.friend : route.person
      const bus = !i && route.withBus
      const width = bus ? 0 : person.passingWidth
      // Stay precisely on the kerb, on the step and in the aisle. On the
      // pavement the same predictive passing solver as the audience applies.
      const lane = lanes[i]
      if (!bus)
        lane.move(
          w,
          space,
          root.name,
          person,
          dt,
          wet && !covered(person.x, person.z),
          false,
          width,
        )
      person.paceFactor = width ? lane.pace : 1
      const x = bus ? person.x : lane.x,
        z = bus ? person.z : lane.z
      const y = bus ? route.passenger.y : floorHeight(x, z, w.pavedCafe)
      const d = Math.hypot(x - eye.x, z - eye.z)
      const far = w.mobile ? 54 : 79
      root.position.set(x, y + elevation(x, z), z)
      root.rotation.y = bus ? person.yaw : lane.yaw
      root.userData.lead = person.lead
      root.userData.shoulder = width * lane.shoulder
      root.userData.activity = route.stage
      root.userData.waiting = person.signalWait >= 0
      root.userData.moving = person.moving
      root.visible = d < far && (d > 0.4 || (following && !i))
      if (!i) unattended = d > far ? unattended + dt : 0
      if (root.visible)
        pose(
          person.stride,
          person.power,
          0,
          t + i,
          d,
          wet && !bus && route.stage !== 'queue',
          person.gesture,
          1 - ramp(d, far - 10, far),
        )
    }
  }
  return {
    actors,
    begin,
    update,
    get crossing() {
      return trip?.person.crossing ?? -1
    },
  }
}
