import * as T from 'three'
import { Batch, Store, detailScale } from './mesh.ts'
import { capsuleIsland } from './capsules.ts'
import { craneCabinet, craneHead, slideTube } from './crane.ts'
import { hall } from './gameHall.ts'
import { doorMotion, entrance } from './gameEntry.ts'
import { retailOpaque } from './retailMaterial.ts'
import { setShopLight } from './retailLight.ts'
import { aisles, rows } from '../nishiike.ts'
import type { World } from '../world'

// The visible first-floor hall is an interpretation, not a surveyed layout.
// Cabinet bodies and signs are always present. Small prizes share one batch.
export function gameInterior(w: World, b: Batch, art: { tex: T.Texture }, group: T.Group) {
  const display = new Store(w, group.position.clone(), 0, 8.4, 37)
  entrance(display)
  hall(display, b)
  for (const [i, x] of aisles.entries())
    for (const [j, d] of rows.entries())
      display.fixture(x, d, ((i ? -1 : 1) * Math.PI) / 2, () => craneCabinet(display, i, j))
  capsuleIsland(display)
  const { g, rig, update, base, glass } = display.display('game', art.tex)
  const slide = doorMotion(display, w, base, glass)
  g.name = 'prize/showcases'
  g.position.set(0, 0, 0)
  group.add(g)
  const arm = new Batch(0, w.mobile, true)
  craneHead(arm, 0, 0, 0, 0xff276a)
  const coverage = { value: 1 }
  const grab = arm.mesh(retailOpaque(art.tex, rig, coverage))
  grab.rotation.y = Math.PI / 2
  const telescoping = new Batch(0, w.mobile, true)
  slideTube(telescoping)
  const guide = telescoping.mesh(grab.material)
  grab.name = 'prize/claw'
  guide.name = 'prize/shaft'
  group.add(grab, guide)
  return (seconds: number, power: number, dt = 1 / 60) => {
    slide(dt)
    update(w.walker)
    setShopLight(rig.phase, w, power)
    const d = Math.hypot(w.walker.x - group.position.x, w.walker.z - group.position.z)
    // The cases stay behind the entrance at distance. The separate moving
    // head uses the same detail cut as the carriage supporting it.
    g.visible = w.gameShutter < 0.999
    coverage.value = detailScale(d, w.mobile, 1)
    const visible = g.visible && coverage.value > 0
    grab.visible = guide.visible = visible
    if (!visible) return
    const phase = seconds % 7
    const tween = T.MathUtils.smoothstep
    const traverse = tween(phase, 0, 1.8) - tween(phase, 5.1, 7)
    const drop = tween(phase, 2.2, 3.3) - tween(phase, 3.6, 4.8)
    grab.position.set(aisles[0] + 0.211, 1.837 - 0.272 * drop, rows[1] - 0.447 * (1 - traverse))
    guide.position.copy(grab.position)
    guide.scale.y = 1.966 - grab.position.y
  }
}
