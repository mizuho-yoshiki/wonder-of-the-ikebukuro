import * as T from 'three'
import { Batch, metal } from '../shops/mesh'
import { finish } from '../fixtures'
import type { World } from '../world'
import { elevation } from '../pavement'
import type { signal } from './network'
type Gate = ReturnType<typeof signal>
const steel = 0x626a71,
  back = 0x242b31
const face = new T.CircleGeometry(0.139, 24)
const display = new T.PlaneGeometry(0.324, 0.693)
const lamps = [0x31ffc1, 0xffbb27, 0xff3e32, 0x131b21].map(
  (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false }),
)
// Independent pedestrian panels, including a dark phase for flashing green.
const panels = [0, 1, 2].map((mode) => {
  const canvas = document.createElement('canvas')
  canvas.width = 96
  canvas.height = 196
  const p = canvas.getContext('2d')!
  p.fillStyle = '#091316'
  p.fillRect(0, 0, 96, 196)
  for (let i = 0; i < 2; i++) {
    p.save()
    p.translate(48, 100 * i)
    p.lineWidth = 9
    p.lineCap = 'round'
    p.lineJoin = 'round'
    p.strokeStyle = p.fillStyle = i === mode ? (i ? '#38ffbc' : '#ff3629') : '#242e2c'
    p.beginPath()
    p.arc(i ? 6 : 0, 17, 9, 0, Math.PI * 2)
    p.fill()
    for (const row of i
      ? [
          [3, 31, -4, 51],
          [21, 39, 12, 46, 2, 32, -14, 35, -21, 48],
          [-24, 81, -4, 55, 11, 65, 18, 82],
        ]
      : [
          [0, 30, 0, 58],
          [-16, 54, -14, 32, 14, 32, 16, 54],
          [-7, 81, -7, 53, 7, 53, 7, 81],
        ]) {
      p.beginPath()
      for (let j = 0; j < row.length; j += 2) p.lineTo(row[j], row[j + 1])
      p.stroke()
    }
    p.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map, toneMapped: false })
})
export function install(w: World, g: Gate) {
  const ends = [0, 1].map((i) => {
    const a = i ? Math.PI : 0,
      h = i ? 1 : -1,
      x = g.x + i * g.dx * g.length - h * 2.6 * g.dz,
      z = g.z + i * g.dz * g.length + h * 2.6 * g.dx
    w.disc(x, z, 0.119)
    const b = new Batch(0, w.mobile)
    const beam = Math.min(g.length * 0.34, 4.18)
    b.pot(steel, 0, 2.645, 0, 0.094, 5.29, 1, metal)
    b.pot(back, 0, 0.268, 0, 0.132, 0.536)
    b.box(0x9a9c97, -0.13, 1.52, 0, 0.21, 0.432, 0.286)
    for (const y of [4.8, 5.068]) {
      b.rod(steel, [0, y, 0], [beam + 0.38, y, 0], 0.048, metal)
      for (const u of [-0.35, 0.35]) b.rod(steel, [beam + u, y, 0], [beam + u, y - 0.29, 0.068], 0.032)
    }
    b.box(steel, beam, 4.576, 0.127, 1.255, 0.46, 0.223)
    b.box(back, beam, 4.576, 0.245, 1.169, 0.388, 0.05)
    for (const u of [-0.373, 0, 0.373]) {
      b.box(back, beam + u, 4.736, 0.314, 0.321, 0.022, 0.16)
      b.box(back, beam + u, 4.576, 0.274, 0.29, 0.286, 0.035)
    }
    b.box(steel, 0.165, 2.71, 0.18, 0.182, 0.778, 0.39)
    for (const y of [2.717, 3.068]) b.box(back, 0.314, y, 0.18, 0.185, 0.021, 0.366)
    const pole = finish(w, b, 'signals/' + g.i, [x, z], a - Math.atan2(g.dz, g.dx), elevation(x, z))
    const man = new T.Mesh(display, panels[0])
    man.position.set(0.26, 2.71, 0.18)
    man.rotation.y = Math.PI / 2
    pole.add(man)
    const heads = [0, 1, 2].map((j) => {
      const bulb = new T.Mesh(face, lamps[3])
      bulb.position.set(beam + (j - 1) * 0.373, 4.565, 0.296)
      pole.add(bulb)
      return bulb
    })
    return { man, heads }
  })
  return () => {
    for (const { man, heads } of ends) {
      man.material = panels[g.greenMan ? 1 : g.walk ? 2 : 0]
      heads.forEach((bulb, i) => (bulb.material = lamps[g.lamp === i ? i : 3]))
    }
  }
}
