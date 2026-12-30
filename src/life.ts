import { dailyLife } from './dailyLife'
import { visibility } from './commuting.ts'
import { customerId, friendId } from './appointment'
import { passengers } from './passengers'
import { PersonalSpace } from './passing'
import { audienceLife } from './audienceLife'
import { commute, type Person } from './departures'
import type { Point } from './bounds'
import { traffic } from './traffic/street'
import { workers, shiftWalk } from './shops/staff'
import { ramp } from './daylight'
import { trading } from './timetable.ts'
import { covered, hall, bar, floorHeight, angle } from './district'
import type { Weather } from './calendar'
import * as T from 'three'
import type { World } from './world'
import { procession, footfall } from './routes'
import { elevation } from './pavement'
import { actor } from './avatar/people'
import { CanopySpace } from './avatar/canopySpace'
import { boardStop, readerId } from './parkWalk'
import { afterWork } from './gameVisit'
import { front, gameEntries, atGameDoor } from './nishiike'

export async function streets(
  w: World,
  cam: T.Camera,
  loading: (n: number, s: string) => Promise<void>,
  player: T.Object3D,
) {
  const canopies = new CanopySpace()
  const view = visibility()
  const group = new T.Group()
  group.name = 'residents'
  if (w.cafeTrial) group.userData.parkLighting = w.cafeTrial.pedestrian
  w.residents = group
  w.scene.add(group)
  const road = traffic(w, cam.position, group)
  const day = dailyLife(w, group, cam.position, road)
  const commutersAtStation = passengers(w, cam.position, group)
  const audience = audienceLife(w, cam.position, group, view.sees)
  const space = new PersonalSpace()
  const movement = procession(w, w.mobile)
  const levels: number[] = []
  const people: ReturnType<typeof actor>[] = []
  const staff: {
    model: ReturnType<typeof actor>
    walk?: ReturnType<typeof shiftWalk>
    angle: number
  }[] = []
  const { agents } = movement
  for (const [i, a] of agents.entries()) {
    if (i % 5 === 0) await loading(7, '広場と通りに人を配置しています')
    const person = actor(group, false, w.season, a.tour.coat, a.tour.actor)
    person.root.name = 'walker/' + a.tour.actor

    people.push(person)
  }
  await loading(8, '店先を整えています')
  for (const [name, x, z, id, color] of workers) {
    const shop = w.scene.getObjectByName('shop/' + name)
    if (!shop) continue
    const model = actor(
      group,
      false,
      w.season,
      color,
      id,
      [
        12, 6, 4, 14, 0, 9, 7, 10, 13, 8, 11, 10, 6, 12, 3, 5, 11, 6, 4, 13, 0, 9, 5, 12, 8, 14, 6, 13, 1, 9,
        3, 10, 2, 1,
      ][staff.length],
      undefined,
      true,
    )
    model.root.name = 'staff/' + name
    model.root.position.set(x, 0.078, z).applyQuaternion(shop.quaternion).add(shop.position)
    staff.push({
      model,
      angle: shop.rotation.y + Math.PI,
      walk: shiftWalk(name, shop, x, z, w, view.sees),
    })
  }
  for (const [name, where, y, angle, id, coat] of [
    ['cafe', bar(22.03, 1.41), 0.21, Math.PI / 2 - 0.13, 11, '#546e5b'],
    ['desk', hall(11.42, 20.41), 0.074, -1.95, 17, '#584b48'],
  ] as const) {
    const model = actor(
      group,
      false,
      w.season,
      coat,
      id,
      [
        12, 6, 4, 14, 0, 9, 7, 10, 13, 8, 11, 10, 6, 12, 3, 5, 11, 6, 4, 13, 0, 9, 5, 12, 8, 14, 6, 13, 1, 9,
        3, 10, 2, 1,
      ][staff.length],
      undefined,
      true,
    )
    model.root.name = 'staff/' + name
    model.root.position.set(where[0], y, where[1])
    staff.push({ model, angle })
  }
  const service = w.cafeTrial?.serve(
    w.scene,
    people[agents.findIndex((a) => a.tour.actor === customerId)].root,
    staff.find((s) => s.model.root.name === 'staff/cafe')!.model.root,
  )
  const readers = [
    { p: [-6.63, -38.83], y: 0.045, yaw: Math.PI, id: 32, coat: '#91633e' },
    { p: hall(11.71, 32.96), y: 0.108, yaw: angle + Math.PI, id: 33, coat: '#48635c' },
  ].map(({ p, y, yaw, id, coat }) => {
    const person = actor(group, false, w.season, coat, id, undefined, undefined, false, true)
    person.root.name = 'reader/' + id
    person.root.position.set(p[0], y, p[1])
    person.root.rotation.y = yaw
    return person
  })
  const commuters = [
    ...agents.flatMap((a, i) =>
      [23, 26, 29].includes(a.tour.actor)
        ? [
            {
              model: people[i],
              id: a.tour.actor,
              home: () => a.p,
              facing: () => -a.angle,
              run: commute(w, a.tour.actor as Person, view.sees),
            },
          ]
        : [],
    ),
    ...staff.slice(-2).map(({ model, angle }) => {
      const p: Point = [model.root.position.x, model.root.position.z]
      return {
        model,
        id: 0,
        home: () => p,
        facing: () => angle,
        run: commute(w, model.root.name === 'staff/desk' ? 'desk' : 'cafe', view.sees),
      }
    }),
    {
      model: readers[1],
      id: 0,
      home: () => hall(11.71, 32.96),
      facing: () => angle + Math.PI,
      run: commute(w, 'reader', view.sees),
    },
  ]
  const paused = new Set<number>(),
    leaving = new Set<(typeof readers)[number]>()
  let visit = afterWork()
  const friends = ['#ac664c', '#51677e'].map((color, i) => {
    const person = actor(group, false, w.season, color, 108 + i, i ? 8 : 5)
    person.root.name = 'arcade/guest/' + i
    return person
  })
  const outfits = [
    ...road.outfits,
    ...day.actors,
    ...readers,
    ...staff.map((s) => s.model),
    ...people,
    ...friends,
  ]
  let wardrobe = w.season,
    next = outfits.length
  let wet = false,
    evening = false,
    t = 0
  w.light((n, r) => {
    wet = r
    evening = n
  })
  const eye = cam.position
  const update = (
    dt: number,
    x: number,
    z: number,
    visible: boolean,
    sky: Weather,
    split = false,
    following = false,
  ) => {
    if (wardrobe !== w.season) {
      wardrobe = w.season
      next = 0
      outfits.sort((a, b) => a.root.position.distanceToSquared(eye) - b.root.position.distanceToSquared(eye))
    }
    // Limit rebuilds to one person per frame, closest first.
    if (next < outfits.length) outfits[next++].dress(wardrobe)
    group.visible = visible
    t += dt
    if (visible) {
      space.begin()
      if (!following) space.observe('player', x, z, w.walker.y, dt, wet && !covered(x, z))
      // A passer-by can briefly stand between the travelling camera and
      // its subject. Use the existing LOD stipple, leaving the path intact.
      const dx = w.walker.x - eye.x,
        dz = w.walker.z - eye.z
      const len = Math.max(0.05, Math.hypot(dx, dz))
      for (const root of group.children) {
        const p = root.position
        let shade = 1
        if (following && !root.name.startsWith('day/')) {
          const rx = p.x - eye.x,
            rz = p.z - eye.z
          const along = (rx * dx + rz * dz) / len
          if (along >= 0 && along < len - 0.15) {
            const side = Math.abs(rx * dz - rz * dx) / len
            shade = 0.16 + 0.84 * ramp(side, 0.22, 0.78)
          }
        }
        root.userData.sight = following ? shade : 1
        if (!root.visible) continue
        space.observe(root.name, p.x, p.z, p.y, dt, root.userData.umbrella > 0.44)
      }
    }
    road.update(dt, following ? Infinity : x, following ? Infinity : z, wet, t, split, day.crossing)
    if (!split) day.update(dt, t, wet, space, following)
    visit.update(w.minute, dt, wet, w.gameShutter < 0.28)
    w.gameOccupied = visible && visit.occupied
    for (const [i, gate] of gameEntries.entries())
      w.gameApproach[i] = visible && visit.guests.some((p) => atGameDoor(gate, p.u, p.d))
    w.gamePlay = visible ? visit.play : 0
    if (!visible) {
      service?.update(false, 'done', 0, false, 0)
      return
    }
    for (const [i, p] of visit.guests.entries()) {
      const model = friends[i],
        root = model.root
      const [u, v] = front(p.u, p.d),
        d = Math.hypot(u - eye.x, v - eye.z)
      root.position.set(u, elevation(u, v) + floorHeight(u, v, w.pavedCafe), v)
      root.rotation.y = p.yaw
      root.userData.activity = visit.phase
      const far = w.mobile ? 46 : 64
      root.visible = d > 0.44 && d < far
      if (root.visible)
        model.pose(
          p.stride,
          p.power,
          0,
          t + i,
          d,
          wet,
          visit.phase === 'talk' ? 1 : visit.phase === 'play' && !i ? 2 : 0,
          1 - ramp(d, far - 10, far),
        )
    }
    view.update(cam)
    commutersAtStation.update(dt, t, wet, space)
    audience.update(dt, t, wet, space)
    movement.timeOfDay(sky)
    movement.weather(wet)
    paused.clear()
    leaving.clear()
    for (const { model, id, home, facing, run } of commuters) {
      const trip = run(w.minute, dt, home(), facing())
      const root = model.root
      root.userData.departing = trip?.facility
      if (!trip) {
        if (!id) {
          const [u, v] = home()
          root.position.set(u, model === readers[1] ? 0.108 : floorHeight(u, v, w.pavedCafe), v)
          root.rotation.y = facing()
        }
        continue
      }
      leaving.add(model)
      if (id) paused.add(id)
      const [u, v] = trip.point,
        d = Math.hypot(u - eye.x, v - eye.z)
      const limit = w.mobile ? 56 : 84
      root.position.set(u, elevation(u, v) + floorHeight(u, v, w.pavedCafe) + 0.034 * trip.seat, v)
      root.rotation.y = trip.yaw
      root.visible = d < limit && d > 0.38 && trip.alpha > 0
      if (root.visible)
        model.pose(
          trip.step,
          trip.power,
          0,
          t,
          d,
          wet,
          0,
          trip.alpha * (1 - ramp(d, limit - 14, limit)),
          trip.seat,
        )
    }
    if (dt > 0) movement.step(dt, [x, z], evening, paused, w.minute, space)
    for (const [i, a] of agents.entries()) {
      const who = people[i]
      if (leaving.has(who)) continue
      const [px, pz] = a.p,
        d = Math.hypot(px - eye.x, pz - eye.z)
      const id = a.tour.actor,
        limit = w.mobile ? 56 : 84
      const visiting =
        (movement.visit.stage() !== 'done' && id === customerId) ||
        (movement.visit.together() && id === friendId)
      if (id === customerId) {
        who.root.userData.departing =
          movement.visit.stage() === 'leave' && !trading('cafe', w.minute) ? 'cafe' : undefined
        who.root.userData.visit = movement.visit.stage()
        who.root.userData.blocker = movement.visit.yielding() ? [x, z] : undefined
      }
      const target = visiting || [23, 26, 29].includes(id) ? 1 : footfall(id, w.minute)
      const level = levels[i] ?? target
      levels[i] = level + Math.sign(target - level) * Math.min(dt * 0.51, Math.abs(target - level))
      const density = levels[i] * (1 - ramp(d, limit - 14, limit))
      who.root.visible = d > 0.52 && density > 0
      who.root.position.set(px, elevation(px, pz) + floorHeight(px, pz, w.pavedCafe), pz)
      if (!who.root.visible) continue
      who.root.rotation.y = -a.angle
      who.root.userData.shoulder = visiting ? 0 : a.shoulder
      who.root.userData.lead = visiting ? 0 : a.lead
      who.root.userData.settle = visiting ? 0 : a.settle
      who.root.userData.rainPause = !!a.refuge && a.sheltering
      who.root.userData.moving = a.speed > 0.22
      who.root.userData.stride = a.stride
      if (id === readerId) who.root.userData.reading = a.standing && a.index === boardStop
      const pace = visiting ? Math.min(1, a.speed / 1.18) : a.pace
      who.pose(a.stride, pace, 0, t, d, wet, a.chat || a.sheltering ? 1 : 0, density)
    }
    for (const reader of readers) {
      if (leaving.has(reader)) continue
      const p = reader.root.position
      const d = Math.hypot(p.x - eye.x, p.z - eye.z)
      const alpha =
        reader.root.name === 'reader/33' ? 1 : ramp(w.minute, 310, 420) * (1 - ramp(w.minute, 1335, 1410))
      reader.root.visible = d < 37 && d > 0.46 && alpha > 0
      if (reader.root.visible) reader.pose(0, 0, 0, t, d, false, 0, alpha * (1 - ramp(d, 30, 37)))
    }
    for (const [j, { model, angle, walk }] of staff.entries()) {
      if (leaving.has(model)) continue
      const key = model.root.name.slice(6),
        phase = w.business.phase(key)
      const exit = walk?.(phase, trading(key, w.minute), t, dt)
      if (exit) model.root.position.copy(exit.pos)
      const activity = exit?.alpha ?? 1
      const d = Math.hypot(model.root.position.x - eye.x, model.root.position.z - eye.z)
      model.root.visible = d < 45 && activity > 0 && d > 0.38
      if (!model.root.visible) continue
      model.root.rotation.y = exit?.yaw ?? angle + 0.29 * Math.sin(0.624 * t + 2 * j)
      model.pose(
        exit?.walk ?? 0,
        exit?.power ?? 0,
        0,
        t + j,
        d,
        false,
        phase > 0.93 ? 2 : phase < 0.36 && phase > 0.15 ? 1 : 0,
        activity * (1 - ramp(d, 35, 45)),
      )
    }
    service?.update(
      !!w.cafeTrial?.service,
      movement.visit.stage(),
      movement.visit.serving(),
      movement.visit.yielding(),
      dt,
    )
    canopies.update(group.children, player, eye, dt)
  }
  // A scripted replay starts with an explicit camera cut to the occupied room.
  function restartClosing() {
    for (const { run, home, facing } of commuters) run(w.minute, 0, home(), facing(), true)
  }
  function replayShop(opening: boolean) {
    staff.find((o) => o.model.root.name === 'staff/records')?.walk?.(opening ? 0 : 1, opening, t, 0, true)
  }
  return {
    update,
    day,
    blocks: road.blocks,
    visitor: movement.visit,
    service,
    arrive: road.arrive,
    restartTaxi: road.restartTaxi,
    meet: movement.meet,
    rainWalk: movement.replay,
    readMap: movement.readMap,
    resetStation: commutersAtStation.reset,
    resetTheatre: audience.reset,
    restartClosing,
    replayShop,
    appointment: movement.visit.replay,
    afterWork: () => {
      visit = afterWork()
    },
  }
}
