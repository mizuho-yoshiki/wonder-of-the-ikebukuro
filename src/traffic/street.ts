import * as T from 'three'
import { actor } from '../avatar/people'
import { ramp } from '../daylight'
import { inPorch } from '../west'
import { elevation } from '../pavement'
import type { World } from '../world'
import { network } from './network'
import { install } from './signals'
import { vehicleModel } from './vehicles'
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
  const crossing = city.walkers.map((a, i) => {
    const p = actor(people, false, w.season, coats[(3 * i) % 7], 35 + i)
    p.root.name = 'crossing/' + a.g.i + '/' + i
    return p
  })
  const density: number[] = []
  const outfits = [...crossing, ...vehicles.flatMap((v) => (v.rider ? [v.rider] : []))]
  function update(dt: number, x: number, z: number, wet: boolean, t: number, split: boolean) {
    group.visible = !split
    if (split) return
    city.step(dt, x, z, wet, w.minute)
    for (const f of lights) f()
    for (const [i, c] of city.cars.entries()) {
      const m = vehicles[i],
        o = m.group
      const d = eye.distanceTo(c.p)
      const cutoff = c.kind === 'bus' ? 260 : w.mobile ? 92 : 122
      o.visible = d < cutoff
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
      m.move(d, c.travel, c.braking || c.dwell > 0, t, 1 - ramp(d, cutoff - 20, cutoff))
    }
    for (const [i, a] of city.walkers.entries()) {
      const m = crossing[i],
        d = Math.hypot(a.x - eye.x, a.z - eye.z)
      const limit = (w.mobile ? 55 : 78) + 36 * ramp(eye.y, 3, 12)
      m.root.position.set(a.x, elevation(a.x, a.z) + 0.023, a.z)
      const target = Number(i % 3 === 0 || (w.minute > 330 && w.minute < 1410))
      const alpha = density[i] ?? target
      density[i] = alpha + Math.sign(target - alpha) * Math.min(Math.abs(target - alpha), dt * 0.41)
      m.root.visible = d < limit && d > 0.42 && density[i] > 0
      if (!m.root.visible || !people.visible) continue
      m.root.rotation.y = a.yaw
      m.pose(
        a.stride,
        a.power,
        0,
        t + i,
        d,
        wet && !inPorch(a.x, a.z),
        'gesture' in a ? a.gesture : 0,
        density[i] * (1 - ramp(d, limit - 14, limit)),
      )
    }
  }
  return { outfits, update, blocks: city.blocks }
}
