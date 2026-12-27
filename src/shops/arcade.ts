import { boards, overlap, lattice, panel, sash } from './joinery.ts'
import { bakehouse, cellar } from './bakehouse.ts'
import { trading } from '../timetable.ts'
import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds'
import { Store, materials, tile, metal, light, wood } from './mesh.ts'
import { title, ticket, nameplates } from './hours.ts'

export const arcade = ['bottles', 'books', 'bakery'] as const
const paper = [0xc88256, 0x657d74, 0xe7ce94, 0x844844, 0xae9458, 0x313d51, 0x84898a, 0xe6daca]
const dark = 0x2a2826,
  brass = 0xc49b5a,
  cream = 0xffe2af,
  oak = 0x805134
export function addArcade(w: World, camera: T.Camera) {
  const palette = materials(w, nameplates(w))
  return (i: number, a: Point, b: Point) => {
    const width = Math.hypot(a[0] - b[0], a[1] - b[1])
    const tenant = arcade[i]
    const s = new Store(
      w,
      new T.Vector3((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2),
      -Math.atan2(b[1] - a[1], b[0] - a[0]),
      width,
      480 + i,
    )
    const base = s.base,
      stock = s.goods,
      small = s.small,
      frame = [0x2c3443, 0x24423e, 0x75402a][i],
      h = width / 2
    const box = base.box.bind(base)
    box(0x685443, 0, 0.012, -1.85, width, 0.12, 3.99, wood)
    box(0x46392f, 0, 2.914, -1.78, width, 0.19, 4.03, wood)
    box(i === 2 ? 0xd7b494 : 0x6b4e38, 0, 1.51, -3.64, width, 3.04, 0.16, i === 2 ? tile : wood)
    for (const side of [-1, 1]) {
      box(oak, side * (h - 0.08), 1.44, -1.77, 0.17, 3, 3.92, wood)
      box(frame, side * (h - 0.075), 1.48, 0.016, 0.16, 3, 0.24)
    }
    box(frame, 0, 3.306, 0.043, width, 1.059, 0.52)
    box(brass, 0, 3.786, 0.254, width, 0.043, 0.25, metal)
    base.sign(title(tenant), 0, 3.34, 0.318, 4.27, 0.86)
    for (let j = 0; j < 24; j++) {
      const x = width * ((j + 0.5) / 24 - 0.5)
      const shade = i === 2 && j % 4 < 2 ? 0xe5cba1 : frame
      box(shade, x, 2.76, 0.399, width / 24 + 0.004, 0.04, 0.843, 0, 0, 0.23)
      box(shade, x, 2.586, 0.797, width / 24 + 0.002, 0.19, 0.034)
      box(brass, x, 2.501, 0.818, width / 24 + 0.002, 0.014, 0.003)
    }
    for (const x of [-2, 0, 2]) {
      base.rod(dark, [x, 2.9, -0.95], [x, 2.39, -0.95], 0.016)
      if (i === 2) {
        base.pot(0xb33019, x, 2.426, -0.95, 0.214, 0.166, 0.673, metal, 20)
        stock.pot(0xde4524, x, 2.548, -0.95, 0.144, 0.087, 0.34, metal, 16)
        small.pot(brass, x, 2.347, -0.95, 0.216, 0.012, 1, metal, 20)
      } else base.pot(brass, x, 2.43, -0.95, 0.197, 0.173, 0.31, metal)
      base.oval(cream, x, 2.33, -0.95, 0.12, 0.049, 0.12, 0, 0, light, true)
      box(cream, x, 2.762, -2.66, 1.37, 0.06, 0.13, light)
    }
    // A recessed glazed entrance, transoms, door closer, kick plates and pulls.
    for (const side of [-1, 1]) {
      const x = (side * (h + 0.62)) / 2,
        span = h - 0.68
      box(oak, x, 0.23, 0, span, 0.37, 0.16, wood)
      box(brass, x, 0.435, 0.041, span, 0.044, 0.18, metal)
      if (i === 0 && side < 0) {
        const l = x - span / 2,
          r = x + span / 2
        // Hide the tasting space, retain clear windows over the bottles.
        sash(s, [l, x, 0.454, 2.607], frame, 0xc3d2d4)
        lattice(s, [l, x, 0.489, 2.572], frame, 0.141, 0.043)
        boards(s, [x, r, 0.454, 1.215], oak, 0.084)
        sash(s, [x, r, 1.215, 2.607], frame)
        panel(s, [l, r, 1.194, 1.222], brass, metal, 0.127, 0.06)
      } else s.pane(x, 1.526, 0.014, span, 2.14)
      for (let k = 0; k < 3; k++)
        box(dark, side * (0.62 + (k * (h - 0.69)) / 2), 1.513, 0.005, 0.066, 2.872, 0.121)
      box(frame, side * 0.591, 1.41, i === 1 ? -0.23 : -0.103, 0.117, 2.79, i === 1 ? 0.513 : 0.257)
      box(brass, side * 0.525, 1.37, i === 1 ? -0.434 : -0.207, 0.044, 2.58, 0.055, metal)
    }
    box(frame, 0, 2.297, i === 1 ? -0.39 : -0.185, 1.12, 0.081, 0.12)
    box(dark, 0, 2.66, 0, width, 0.111, 0.097)
    const closeLeaf = s.leaf(-1.1)
    if (i !== 1) overlap(s, 0, 0.538, 2.597, -0.364, frame, 0.193)
    box(frame, 0, 0.167, -0.393, 1.13, 0.183, 0.124)
    s.pane(0, 1.43, -0.421, 1.09, 2.51)
    box(brass, -0.394, 1.151, -0.284, 0.035, 0.69, 0.037, metal)
    for (const y of [0.847, 1.45]) box(brass, -0.394, y, -0.35, 0.034, 0.047, 0.136, metal)
    closeLeaf()
    box(0x5c3b29, 0, 0.53, -2.093, 2.19, 1.04, 0.636, wood)
    box(0xc99d67, 0, 1.07, -2.093, 2.31, 0.081, 0.714, wood)
    box(dark, 0.38, 1.22, -2.07, 0.413, 0.27, 0.085, metal, 0, -0.18)
    box(0x7da6a5, 0.38, 1.216, -2.024, 0.36, 0.21, 0.016, light, 0, -0.18)
    if (i === 0) cellar(s)
    else if (i === 2) bakehouse(s)
    else {
      // Display racks at two depths keep their silhouettes even at a distance.
      const racks: [number, number, number, number][] = [
        [-1.873, -0.817, 2.214, 3],
        [1.873, -0.817, 2.214, 3],
        [0, -3.241, 5.72, 5],
      ]
      for (const [x, z, span, rows] of racks) {
        const rear = rows === 5
        const y0 = rear ? 0.26 : 0.544,
          dy = rear ? 0.451 : 0.432
        const top = y0 + dy * rows
        for (const side of [-1, 1])
          box(oak, x + (side * span) / 2, top * 0.5, z, 0.069, top, 0.484, wood)
        box(0x422b22, x, y0 / 2, z, span, y0, 0.478, wood)
        if (rear) box(0x30241f, x, top / 2, z - 0.22, span, top, 0.072)
        for (let r = 0; r <= rows; r++) {
          const y = y0 + r * dy
          box(oak, x, y, z, span, 0.049, 0.492, wood)
          box(brass, x, y + 0.012, z + 0.245, span, 0.017, 0.023, metal)
          if (r === rows) continue
          box(0xffcb7a, x, y + dy - 0.032, z + 0.19, span - 0.113, 0.015, 0.049, light)
          {
            const count = Math.floor(span * (rear ? 6 : 9))
            for (let k = 0; k < count; k++) {
              const u = x + span * ((k + 0.5) / count - 0.5),
                ht = 0.215 + s.random() * 0.154
              const c = paper[Math.floor(s.random() * paper.length)]
              const l = span / count - 0.009
              stock.box(
                c,
                u,
                y + 0.031 + ht / 2,
                z + 0.051,
                l,
                ht,
                0.241,
                0,
                0,
                0,
                (s.random() - 0.5) * 0.057,
              )
              if (!rear) {
                for (const t of [0.077, ht - 0.048])
                  small.box(cream, u, y + t, z + 0.174, l * 0.66, 0.007, 0.007)
                small.box(dark, u, y + 0.159, z + 0.174, 0.018, 0.096, 0.005)
              }
            }
          }
          if (!rear)
            for (const side of [-1, 1])
              small.sign(
                ticket(((2 * r + (side === 1 ? 1 : 0)) % 4) + 4),
                x + side * 0.54,
                y - 0.018,
                z + 0.264,
                0.21,
                0.103,
              )
        }
      }
    }
    s.finish(tenant, palette, camera)
    comparison(w, s, i)
  }
}

// One painted plane with the same name and hours for the in-place comparison.
function comparison(w: World, s: Store, index: number) {
  const key = arcade[index],
    canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 320
  const c = canvas.getContext('2d')!
  const rect = (x: number, y: number, a: number, b: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, a, b)
  }
  const frame = ['#293145', '#223f39', '#733d2d'][index]
  rect(0, 0, 512, 320, frame)
  c.drawImage(nameplates(w).image, ...title(key), 68, 5, 376, 76)
  rect(0, 85, 512, 3, '#be9867')
  rect(9, 98, 494, 202, '#483c32')
  rect(15, 105, 482, 7, '#fff1c5')
  for (const side of [11, 305]) {
    rect(side, 114, 196, 42, '#887863')
    for (let r = 0; r < 3; r++) {
      const y = 266 - r * 39
      rect(side, y, 196, 6, '#926739')
      for (let n = 0; n < (index === 2 ? 5 : 12); n++) {
        const x = side + 6 + n * (index === 2 ? 38 : 15)
        c.fillStyle = '#' + paper[(n + r * 3) % 8].toString(16)
        if (index === 2) {
          c.fillStyle = '#d38e48'
          c.beginPath()
          c.ellipse(x + 15, y - 10, 14, 8, 0, 0, Math.PI * 2)
          c.fill()
        } else {
          const h = 17 + ((n * 3 + r * 7) % 12)
          c.fillRect(x, y - h, 11, h)
          if (index === 0) c.fillRect(x + 3, y - h - 5, 5, 6)
          rect(x + 2, y - 9, 7, 4, '#f6e0b0')
        }
      }
    }
    rect(side, 101, 196, 198, 'rgba(143,179,193,.18)')
    rect(side + 96, 101, 4, 198, '#312e2a')
    rect(side + 61, 102, 11, 198, 'rgba(252,253,249,.12)')
  }
  rect(212, 118, 88, 195, '#665544')
  rect(218, 123, 76, 167, '#555452')
  rect(272, 199, 3, 55, '#e2b97b')
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const plane = new T.Mesh(new T.PlaneGeometry(s.width, 3.91), new T.MeshBasicMaterial({ map }))
  plane.position.copy(s.origin)
  plane.position.y += 1.9
  plane.rotation.y = s.yaw
  plane.name = 'front/flat/' + key
  w.scene.add(plane)
  w.tick(() => {
    plane.visible = w.detailedShops === false
    plane.material.color.setScalar(
      0.26 + 0.74 * (w.business?.light(key) ?? Number(trading(key, w.minute))),
    )
  })
}
