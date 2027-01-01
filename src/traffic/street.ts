import * as T from 'three'
import { actor } from '../avatar/people'
import { ramp } from '../daylight'
import { elevation } from '../pavement'
import type { World } from '../world'
import { network } from './network'
import { install } from './signals'
import { vehicleModel, taxiDoor } from './vehicles'
import { busExchange } from './busExchange.ts'
import { busDoors } from '../streetlife'
export function traffic(w: World, eye: T.Vector3, people: T.Group) {
  const city = network(w.mobile),
    lights = city.signals.map((g) => install(w, g))
  const group = new T.Group()
  group.name = 'traffic'
  w.scene.add(group)
  const vehicles = city.cars.map((c, i) => {
    const model = vehicleModel(w, c.kind, i, c.rankIndex)
    group.add(model.group)
    return model
  })
  const coats = ['#8e553b', '#2a435a', '#83837c', '#6f3440', '#b99d6e', '#526960', '#566886']
  const crossing = city.pedestrians.map((a, i) => {
    const p = actor(
      people,
      false,
      w.season,
      coats[(3 * i) % 7],
      i < city.walkers.length ? 35 + i : 188 + i - city.walkers.length,
    )
    p.root.name = 'crossing/' + a.g.i + '/' + i
    return p
  })
  const density: number[] = []
  const guests = city.stand.customers.map(({ i }) => {
    const model = actor(
      people,
      false,
      w.season,
      ['#a35c39', '#36546b', '#908764', '#80394f', '#43816c', '#82767d', '#567592'][i],
      152 + i,
      [6, 14, 4, 2, 9, 8, 0][i],
    )
    model.root.name = 'fare/' + i
    return model
  })
  const exchange = busExchange(w.mobile)
  const bus = city.cars.find((c) => c.kind === 'bus')!
  const coach = vehicles[city.cars.indexOf(bus)].group
  const riders = exchange.riders.map((_, i) => {
    const model = actor(
      people,
      false,
      w.season,
      ['#973a37', '#546d87', '#dcc399', '#735b82', '#6c8774', '#795c42'][i],
      126 + i,
      [9, 5, 7, 10, 2, 4][i],
    )
    model.root.name = 'rider/' + i
    return model
  })
  // Only the explicit bus-stop camera cut starts a fresh approach.
  // No other vehicles use the outer lane.
  function arrive() {
    bus.s = bus.track.length - 10.76
    bus.v = 4.77
    bus.braking = false
    bus.dwell = 0
    bus.locate()
    exchange.reset()
  }
  const outfits = [
    ...crossing,
    ...riders,
    ...guests,
    ...vehicles.flatMap((v) => (v.rider ? [v.rider] : [])),
  ]
  function update(
    dt: number,
    x: number,
    z: number,
    wet: boolean,
    t: number,
    split: boolean,
    extraCrossing = -1,
  ) {
    group.visible = !split
    if (split) return
    city.step(dt, x, z, wet, w.minute, extraCrossing)
    for (const p of city.stand.customers) {
      const m = guests[p.i],
        r = m.root
      const d = Math.hypot(p.x - eye.x, p.z - eye.z)
      const limit = w.mobile ? 36 : 57
      r.position.set(p.x, elevation(p.x, p.z) + p.y, p.z)
      r.userData.phase = p.phase
      r.userData.cab = p.cab
      r.userData.sitting = p.sitting
      r.visible = p.alpha > 0 && d < limit && d > 0.43
      if (!r.visible || !people.visible) continue
      r.rotation.y = p.yaw
      m.pose(
        p.stride,
        p.power,
        0,
        t + p.i,
        d,
        wet && p.cab < 0,
        p.sitting > 0 ? 4 : p.gesture,
        p.alpha * (1 - ramp(d, limit - 10, limit)),
        p.sitting,
        p.grade,
        p.grade,
      )
    }
    exchange.step(bus, dt, wet)
    busDoors(coach, exchange.front, exchange.middle)
    coach.userData.front = exchange.front
    coach.userData.middle = exchange.middle
    coach.userData.speed = bus.v
    for (const [i, p] of exchange.riders.entries()) {
      const m = riders[i],
        r = m.root
      const d = Math.hypot(p.x - eye.x, p.z - eye.z)
      const limit = w.mobile ? 40 : 62
      r.position.set(p.x, elevation(p.x, p.z) + p.y, p.z)
      r.userData.phase = p.phase
      r.visible = d < limit && d > 0.44
      if (!r.visible || !people.visible) continue
      r.rotation.y = p.yaw
      m.pose(p.stride, p.power, 0, t + i, d, p.wet, p.gesture, 1 - ramp(d, limit - 12, limit))
    }
    for (const f of lights) f()
    for (const [i, c] of city.cars.entries()) {
      const m = vehicles[i],
        o = m.group
      if (c.rankIndex >= 0) {
        const { open, occupied } = city.stand.doors[c.rankIndex]
        taxiDoor(o, open, occupied)
        o.userData.rank = c.rankIndex
        o.userData.open = open
        o.userData.occupied = occupied
        o.userData.speed = c.v
        o.userData.distance = c.travel
      }
      const d = eye.distanceTo(c.p)
      const cutoff = c.kind === 'bus' ? 260 : w.mobile ? 92 : 122
      const edge = c.track.paired.size ? ramp(Math.min(c.s, c.track.length - c.s), 1, 15) : 1
      o.visible = d < cutoff && edge > 0
      if (!o.visible) continue
      const { x: px, z: pz } = c.p,
        { x: dx, z: dz } = c.dir
      o.position.set(px, elevation(px, pz) + 0.025, pz)
      o.rotation.set(
        0,
        Math.atan2(dz, -dx),
        Math.atan((elevation(px - dx, pz - dz) - elevation(px + dx, pz + dz)) * 0.5),
        'YXZ',
      )
      m.move(d, c.travel, c.braking || c.dwell > 0, t, edge * (1 - ramp(d, cutoff - 20, cutoff)))
    }
    for (const [i, a] of city.pedestrians.entries()) {
      const m = crossing[i],
        d = Math.hypot(a.x - eye.x, a.z - eye.z)
      const limit = (w.mobile ? 55 : 78) + 36 * ramp(eye.y, 3, 12)
      m.root.position.set(a.x, elevation(a.x, a.z) + 0.023, a.z)
      const hour = w.minute / 60
      const busy = (hour >= 7 && hour < 10) || (hour >= 16 && hour < 21)
      const target =
        i >= city.walkers.length
          ? Number(hour >= 5.5 && hour < 23.5 && (busy || i - city.walkers.length < 2))
          : 'waiting' in a
            ? Number(hour > 5.5 && hour < 23.5 ? busy || i % 4 !== 0 : i % 3 === 0)
            : Number(i % 3 === 0 || (w.minute > 330 && w.minute < 1410))
      m.root.userData.waiting = 'waiting' in a && a.waiting
      m.root.userData.active = a.active
      const alpha = density[i] ?? target
      density[i] = a.active
        ? alpha
        : alpha + Math.sign(target - alpha) * Math.min(Math.abs(target - alpha), dt * 0.41)
      m.root.visible = d < limit && d > 0.42 && density[i] > 0
      if (!m.root.visible || !people.visible) continue
      m.root.rotation.y = a.yaw
      m.pose(
        a.stride,
        a.power,
        0,
        t + i,
        d,
        wet,
        a.gesture,
        density[i] * (1 - ramp(d, limit - 14, limit)),
      )
    }
  }
  return {
    outfits,
    update,
    bus,
    signals: city.signals,
    blocks: city.blocks,
    arrive,
    restartTaxi: city.restartTaxi,
  }
}
