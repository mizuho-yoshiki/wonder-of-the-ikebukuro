import { slidingTravel, cafeEntry, slidingSpan } from './shops/openings.ts'
import { inside, type Facility } from './daylight.ts'
import { trading } from './timetable.ts'
import * as T from 'three'
import type { World } from './world'
import type { Point } from './bounds'
import { Batch, metal, light } from './shops/mesh'
import { finish } from './fixtures'

export function sliding(
  w: World,
  p: Point,
  yaw: number,
  sill: number,
  height: number,
  facility: Facility = 'desk',
) {
  const span = facility === 'cafe' ? cafeEntry.span : slidingSpan
  const glass = new T.MeshPhongMaterial({
    color: 0x9fbfce,
    transparent: true,
    opacity: 0.23,
    shininess: 78,
    depthWrite: false,
    side: T.DoubleSide,
  })
  glass.forceSinglePass = true
  const leaves = [-1, 1].map((dir) => {
    const b = new Batch(0, w.mobile)
    for (const side of [-1, 1]) {
      b.box(0xb7b3aa, side * 0.564, height * 0.5, 0, 0.047, height, 0.064, metal)
      b.box(0xe5dcd2, 0, height * 0.5 + side * (height * 0.5 - 0.042), 0, 1.15, 0.084, 0.057, metal)
    }
    b.box(0x797578, 0, 1, 0, 1.152, 0.033, 0.067, metal)
    b.box(0xffeed5, -dir * 0.336, 1.31, 0, 0.188, 0.085, 0.048, light)
    for (let j = -2; j <= 2; j++) b.box(0xdad5c4, j * 0.174, 1.46, 0, 0.032, 0.032, 0.04)
    const g = finish(w, b, 'automatic door', p, yaw, sill)
    const pane = new T.Mesh(new T.PlaneGeometry(1.11, height - 0.12), glass)
    pane.position.y = height * 0.5
    g.add(pane)
    return { g, dir }
  })
  const panel = document.createElement('canvas')
  panel.width = 512
  panel.height = 136
  const c = panel.getContext('2d')!
  c.fillStyle = '#152633'
  c.fillRect(0, 0, 512, 136)
  c.strokeStyle = '#dcbb85'
  c.lineWidth = 3
  c.strokeRect(6, 6, 500, 124)
  c.textAlign = 'center'
  c.fillStyle = '#f6d297'
  c.font = 'bold 48px serif'
  c.fillText(facility === 'desk' ? '閉 館 中' : '閉 店 中', 256, 62)
  c.font = '32px sans-serif'
  c.fillStyle = '#fff'
  c.fillText(facility === 'desk' ? '9:00  —  22:00' : '7:00  —  22:00', 256, 110)
  const map = new T.CanvasTexture(panel)
  map.colorSpace = T.SRGBColorSpace
  const sign = new T.Mesh(
    new T.PlaneGeometry(0.98, 0.26),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  )
  const outward = facility === 'cafe' ? Math.PI : 0
  sign.rotation.y = yaw + outward
  sign.position.set(
    p[0] + 0.087 * Math.sin(sign.rotation.y),
    1.59,
    p[1] + 0.087 * Math.cos(sign.rotation.y),
  )
  sign.name = 'closed/' + facility
  w.scene.add(sign)
  let t = 0
  w.tick((_, dt) => {
    let d = Math.hypot(w.walker.x - p[0], w.walker.z - p[1])
    const open = trading(facility, w.minute)
    let unlocked = open || inside(facility, w.walker.x, w.walker.z)
    if (w.residents?.visible)
      for (const a of w.residents.children) {
        const leaving = a.userData.departing === facility
        if (
          !a.visible ||
          (!leaving && !(open && (a.name.startsWith('walker/') || a.name.startsWith('audience/'))))
        )
          continue
        const dist = Math.hypot(a.position.x - p[0], a.position.z - p[1])
        if (leaving && dist < 2.85) unlocked = true
        if (open || leaving) d = Math.min(d, dist)
      }
    const target = unlocked ? T.MathUtils.smoothstep(3.4 - d, 0.2, 1.75) : 0
    t += T.MathUtils.clamp(target - t, -dt * 1.7, dt * 3.4)
    sign.visible = !open && t < 0.05
    sign.userData.aperture = t
    for (const { g, dir } of leaves) {
      const dx = dir * (span / 4 + slidingTravel * t)
      g.position.x = p[0] + Math.cos(yaw) * dx
      g.position.z = p[1] - Math.sin(yaw) * dx
    }
  })
  return leaves.map(({ g }) => g)
}
