import * as T from 'three'
import { type Batch, metal } from './shops/mesh.ts'

// Fabric and artwork for a fictional programme, not the anniversary
// banners in the reference photographs. Suspend from the sloping grid.
export function banners(group: T.Group, b: Batch) {
  const sheet = document.createElement('canvas')
  sheet.width = 768
  sheet.height = 1024
  const c = sheet.getContext('2d')!
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(i * 256, 0)
    c.beginPath()
    c.rect(0, 0, 256, 1024)
    c.clip()
    c.fillStyle = '#fcf6e5'
    c.fillRect(0, 0, 256, 1024)
    const colors = ['#153755', '#357c98', '#c34c35', '#eab452']
    for (let j = 0; j < 12; j++) {
      c.fillStyle = colors[(i + j) % 4]
      c.fillRect(0, 27 + j * 7, 256, 6)
      c.strokeStyle = colors[(i + j) % 4]
      c.lineWidth = 12
      c.beginPath()
      c.arc(99 + 63 * i, 929, 72 + 16 * j, 0, Math.PI * 2)
      c.stroke()
    }
    c.fillStyle = colors[i === 1 ? 2 : 0]
    c.textAlign = 'center'
    c.font = 'bold 26px sans-serif'
    c.fillText('TOKYO  ARTS', 128, 159)
    c.font = 'bold 76px serif'
    Array.from(['池袋の音楽祭', '西池のワルツ', '劇場の四季'][i]).forEach((q, j) =>
      c.fillText(q, 128, 266 + j * 79),
    )
    c.fillStyle = colors[i]
    c.fillRect(0, 968, 256, 56)
    c.restore()
  }
  const texture = new T.CanvasTexture(sheet)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const cloth = new T.MeshBasicMaterial({ map: texture, color: 0xf2ede8 })
  for (const [i, u, v, y] of [
    [0, 17, 11, 7.45],
    [1, 16, 15.9, 6.76],
    [2, 15.2, 20.3, 7.89],
  ]) {
    const r = -2.03 + i * -0.18
    const geo = new T.PlaneGeometry(1.68, 6.72, 8, 4)
    const pos = geo.attributes.position,
      uv = geo.attributes.uv
    for (let j = 0; j < pos.count; j++) {
      pos.setZ(j, 0.044 * Math.sin(pos.getX(j) * 8 + pos.getY(j) * 0.35))
      uv.setX(j, (i + 0.01 + 0.98 * uv.getX(j)) / 3)
    }
    for (const side of [0, 1]) {
      const f = new T.Mesh(geo, cloth)
      f.position.set(u, y + 3.36, v)
      f.rotation.y = r + side * Math.PI
      group.add(f)
    }
    b.box(0x53595b, u, y + 6.74, v, 1.78, 0.051, 0.057, metal, r)
    for (const j of [-0.72, 0.72]) {
      const x = u + j * Math.cos(r),
        z = v - j * Math.sin(r)
      b.rod(0x494748, [x, y + 6.74, z], [x, 6.4 + (x + z) * 0.594, z], 0.012, metal)
    }
  }
}
