import * as T from 'three'
import { angle, hall } from './district.ts'
import { elevation } from './pavement.ts'
import { Batch, metal } from './shops/mesh.ts'
import type { World } from './world'

const steel = 0xc7cace,
  charcoal = 0x232229
const palette = [0x597293, 0xaead90, 0x692f32, 0x393640, 0x213756, 0xf2eee3, 0x407169]
const tau = Math.PI * 2

// Wheel racks flank the approach. Front baskets face the theatre.
// Occupancy and colours are illustrative, separate from moving traffic.
export function eastCycles(w: World, frame: T.Group) {
  const b = new Batch(0, w.mobile)
  const wheel = new T.TorusGeometry(0.321, 0.025, 4, w.mobile ? 14 : 22).rotateY(Math.PI / 2)
  const ring = new T.RingGeometry(0.282, 0.298, w.mobile ? 14 : 22).rotateY(Math.PI / 2)
  function bike(u: number, v: number, idx: number) {
    const y = elevation(...hall(u, v)),
      tint = palette[(idx * 3) % palette.length]
    for (const offset of [-0.518, 0.518]) {
      const z = v + offset
      b.add(wheel, charcoal, [u, y + 0.347, z], [1, 1, 1])
      b.add(ring, steel, [u, y + 0.347, z], [1, 1, 1])
      const n = w.mobile ? 4 : 8
      for (let k = 0; k < n; k++) {
        const a = ((k + 0.25) * tau) / (2 * n)
        b.box(0xabacae, u, y + 0.347, z, 0.006, 0.582, 0.006, 0, 0, a)
      }
      b.rod(charcoal, [u - 0.058, y + 0.347, z], [u + 0.058, y + 0.347, z], 0.024)
      for (const s of [-1, 1])
        b.rod(
          tint,
          [u + s * 0.04, y + 0.346, z],
          [u + s * 0.012, y + 0.754, v + (offset < 0 ? -0.21 : 0.378)],
          0.018,
        )
    }
    const seat = 0.877 + 0.025 * Math.sin(idx * 2)
    b.rod(tint, [u, y + 0.35, v - 0.519], [u, y + 0.298, v - 0.07], 0.023)
    b.rod(tint, [u, y + 0.298, v - 0.07], [u, y + seat, v - 0.214], 0.022)
    b.rod(tint, [u, y + 0.298, v - 0.07], [u, y + 0.67, v + 0.42], 0.034)
    if (idx % 3) b.rod(tint, [u, y + 0.428, v - 0.101], [u, y + 0.736, v + 0.385], 0.021)
    b.oval(idx % 3 ? charcoal : 0x683d2a, u, y + seat, v - 0.214, 0.096, 0.047, 0.164)
    b.rod(steel, [u, y + 0.74, v + 0.379], [u, y + 1.045, v + 0.33], 0.016, metal)
    b.rod(steel, [u - 0.214, y + 1.045, v + 0.33], [u + 0.214, y + 1.045, v + 0.33], 0.015)
    for (const s of [-1, 1])
      b.rod(
        charcoal,
        [u + s * 0.214, y + 1.045, v + 0.33],
        [u + s * 0.224, y + 1.066, v + 0.211],
        0.019,
      )
    b.box(steel, u, y + 0.729, v - 0.535, 0.141, 0.035, 0.34)
    b.box(0xd13026, u, y + 0.636, v - 0.718, 0.055, 0.045, 0.038)
    if (idx % 4 !== 1) {
      const c = idx % 2 ? 0x555760 : 0xa4a7ae
      b.box(c, u, y + 0.793, v + 0.639, 0.299, 0.024, 0.256)
      for (const side of [-1, 1]) {
        b.box(c, u + side * 0.167, y + 1.011, v + 0.639, 0.018, 0.019, 0.302)
        b.box(c, u, y + 1.011, v + 0.639 + side * 0.146, 0.345, 0.019, 0.018)
        for (let j = -2; j <= 2; j++) {
          b.box(c, u + side * 0.158, y + 0.9, v + 0.639 + 0.065 * j, 0.013, 0.214, 0.012)
          b.box(c, u + 0.078 * j, y + 0.9, v + 0.639 + side * 0.135, 0.009, 0.214, 0.013)
        }
      }
    }
  }
  for (const [base, slots] of [
    [38.64, 6],
    [49.45, 17],
  ]) {
    const end = base + (slots - 1) * 0.66
    const z = slots === 6 ? -17.55 : -18.39
    for (let j = 0; j < slots; j++) {
      const u = base + j * 0.66
      const y = elevation(...hall(u, z))
      b.box(steel, u, y + 0.038, z, 0.081, 0.076, 1.68)
      if (j !== 3 && j !== 13) bike(u, z + 0.063 * Math.cos(j * 1.6), j + slots)
      b.pot(0xa7abac, u, y + 0.55, z + 0.977, 0.021, 1.11)
      if (j < slots - 1) {
        b.box(steel, u + 0.33, y + 1.094, z + 0.977, 0.689, 0.049, 0.043)
        b.box(steel, u + 0.33, y + 0.124, z + 0.977, 0.689, 0.041, 0.031)
        for (let k = 1; k < 5; k++)
          b.box(steel, u + 0.132 * k, y + 0.61, z + 0.977, 0.016, 0.968, 0.019)
      }
    }
    w.box(...hall((base + end) / 2, z + 0.042), end - base + 0.54, 1.97, angle)
  }
  const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  w.light((night, rain) => m.color.set(night ? 0x66697c : rain ? 0xa4acb9 : 0xffffff))
  const cycles = b.mesh(m)
  cycles.rotation.y = Math.PI
  frame.add(cycles)
  // Draw a new generic parking panel. No map imagery, tariffs or contact data.
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 288
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#efefeb'
  ctx.fillRect(0, 0, 512, 288)
  ctx.fillStyle = '#40723a'
  ctx.fillRect(0, 0, 512, 81)
  ctx.fillRect(16, 112, 124, 155)
  ctx.fillStyle = '#ffe04f'
  ctx.font = 'bold 73px sans-serif'
  ctx.fillText('P', 15, 68)
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 39px sans-serif'
  ctx.fillText('自転車駐車場', 127, 54)
  ctx.font = 'bold 25px sans-serif'
  ctx.fillText('利用案内', 25, 159)
  ctx.fillStyle = '#254464'
  ctx.fillRect(0, 82, 512, 13)
  ctx.font = '25px sans-serif'
  ctx.fillText('通路をあけてください', 155, 156)
  ctx.fillText('枠内にお停めください', 155, 217)
  ctx.fillRect(140, 181, 340, 2)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const sign = new T.Mesh(new T.PlaneGeometry(1.59, 0.925), new T.MeshStandardMaterial({ map }))
  sign.position.set(-41.17, 0.921, 16.555)
  frame.add(sign)
}
