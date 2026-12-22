import { finish, wing } from './westFinish'
import * as T from 'three'
import type { World } from './world'
import { stationOffset, stationAt, gateYaw } from './west'
import { Batch, light, metal, tile } from './shops/mesh'

// Upper floors use the same local axes as the entrances below. The long north
// wing ends at the glass tower; the lower south wing turns along the street.
export function wings(b: Batch) {
  const box = b.box.bind(b)
  const northScale = wing.rise
  function grid(start: number, count: number, floors: number, slope = 0) {
    const scale = floors > 6 ? northScale : 1
    const span = wing.pitch,
      width = span * count,
      angle = Math.atan(slope)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    function part(
      col: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      t: number,
      k = 0,
    ) {
      box(col, start + x * c + z * s, 7 + (y - 7) * scale, z * c - x * s, w, h * scale, t, k, angle)
    }
    const height = wing.storey * floors
    part(0xa5a9ae, width / 2, 7 + height / 2, -4.74, width, height, 9.67, tile)
    for (let level = 0; level < floors; level++) {
      const y = 7.1 + wing.storey * level
      part(0x34373d, width / 2, y + 1.54, 0.163, width, 3.39, 0.164)
      part(0xbab9b5, width / 2, y - 0.36, 0.353, width, 0.78, 0.539, finish.reveal)
      part(0xeeeae1, width / 2, y + 0.022, 0.591, width, 0.204, 0.296, finish.reveal)
      part(0x888581, width / 2, y + 3.065, 0.427, width, 0.224, 0.442, finish.reveal)
      for (let j = 0; j < count; j++) {
        const x = span * (j + 0.5)
        const on = (j * 7 + level * 13 + floors) % 17 < 2
        part(on ? 0x322f2c : 0x171c25, x, y + 1.52, 0.26, 1.86, 2.97, 0.072, on ? finish.occupied : finish.pane)
        const blinds = (j * 13 + level * 3) % 11 === 1
        if (blinds) part(0x484441, x, y + 1.63, 0.311, 1.71, 2.6, 0.037, finish.blind)
        else
          for (const dir of [-1, 1]) {
            part(
              on ? 0x47423c : level < 2 ? 0x2b2b32 : 0x212936,
              x + dir * 0.45,
              y + 2.17,
              0.315,
              0.846,
              1.46,
              0.038,
              on ? finish.occupied : finish.pane,
            )
          }
        if (on) part(0xffefc9, x, y + 2.69, 0.37, 1.23, 0.052, 0.04, light)
        part(0x848789, x, y + 1.51, 0.37, 0.068, 2.89, 0.119, metal)
        part(0xdeddd7, x - span * 0.5, y + 1.49, 0.463, 0.254, 3.149, 0.508, finish.reveal)
        part(0xc9c9c5, x, y + 2.974, 0.476, 1.891, 0.156, 0.413, finish.reveal)
        for (const dir of [-1, 1]) {
          const a = x + dir * 0.832
          part(0xc4c4c1, a, y + 2.826, 0.496, 0.163, 0.19, 0.37, finish.reveal)
        }
      }
    }
    // The lower wing has a projecting maintenance gallery, a narrow
    // parapet with a silver screen and a few rooftop cooling units.
    if (slope > 0) {
      part(0xc4c4c5, width / 2, 18.71, 1.01, width, 0.23, 1.94, tile)
      for (const dy of [0, 0.55, 1.07])
        part(0x989da1, width / 2, 18.84 + dy, 1.89, width, 0.054, 0.083, metal)
      for (let j = 0; j <= count * 2; j++)
        part(0xadaeb2, (j * span) / 2, 19.34, 1.89, 0.047, 1.12, 0.067, metal)
      part(0x9598a0, width / 2, 31.58, -0.86, width, 1.83, 0.16, metal)
      for (let j = 0; j <= count; j++)
        part(0xbabcc1, j * span, 31.54, -0.72, 0.075, 1.91, 0.157, metal)
      for (let j = 0; j < 4; j++) {
        const a = 7.23 + 2.32 * j
        part(0x959796, a, 32.1, -2.81, 2.23, 2.72, 2.94)
        part(0xbfc0be, a, 33.48, -2.81, 2.23, 0.14, 2.96)
        part(0x474b52, a, 32.95, -1.307, 1.72, 0.67, 0.087)
        for (let k = 0; k < 4; k++)
          part(0x919595, a, 32.67 + k * 0.18, -1.23, 1.74, 0.042, 0.071, metal)
      }
    }
    part(0xdedfdc, width / 2, 6.86 + height, 0.015, width, 0.923, 1.37)
    part(0x6b6e74, width / 2, 7.398 + height, 0.01, width, 0.174, 1.49, metal)
    part(0x41444a, width / 2, 5.51, 0.228, width, 2.963, 0.47)
  }
  grid(wing.north, 23, 10)
  // The return wall of the taller block is visible above the TOBU board.
  for (let j = 0; j < 10; j++) {
    const y = 7 + (1.63 + wing.storey * j) * northScale
    box(0xd3d1cb, 12.572, y - 1.89, -4.65, 0.327, 0.628, 9.54)
    for (let k = 0; k < 4; k++) {
      box(0x222735, 12.584, y, -1.16 - k * 2.26, 0.086, 2.947, 1.918)
      box(0xb6b8b1, 12.693, y, -1.16 - k * 2.26, 0.133, 3.032, 0.08)
    }
  }
  grid(wing.south, 2, 6)
  grid(wing.bend, 19, 6, wing.slope)
  // Ribbed service front on the north end and department store windows to
  // the south, on the building edge beyond the covered pedestrian area.
  for (let i = 0; i < 7; i++) {
    const x = -33.86 + i * 2.1
    box(0x6b706f, x, 2.02, 0.138, 2.098, 4.04, 0.27)
    box(0x2a323c, x, 1.95, 0.295, 1.87, 3.55, 0.105)
    for (let j = -2; j <= 2; j++) box(0x999999, x + j * 0.36, 1.97, 0.39, 0.044, 3.53, 0.088, metal)
    box(0xb7b6b0, x, 5.19, 0.65, 2.085, 2.67, 0.813, tile)
  }
  for (let j = -1; j < 9; j++) {
    const th = j === -1 ? 0 : Math.atan(0.47),
      c = Math.cos(th),
      s = Math.sin(th)
    const x = j === -1 ? 28.3 : 30.06 + c * (1.69 + j * 3.38),
      z = j === -1 ? 0 : -s * (1.69 + j * 3.38)
    for (const [y, d, w, h, t, col] of [
      [2.01, 0.1, 3.39, 4.1, 0.21, 0x383537],
      [1.69, 0.23, 3.01, 2.82, 0.11, 0x202930],
      [3.66, 0.29, 3.37, 0.69, 0.298, 0x29272a],
      [0.22, 0.32, 3.4, 0.36, 0.18, 0x777673],
      [1.86, 0.314, 0.083, 2.96, 0.134, 0x918582],
      [2.94, 0.329, 2.38, 0.058, 0.05, 0xd4c6a8],
    ])
      box(col, x + d * s, y, z + d * c, w, h, t, 0, th)
  }
}

// Original event graphics, designed for the dimensions of the three banners.
// Keep the shared 48 px white material swatch at (968,512) untouched.
export function towerGraphic() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const g = canvas.getContext('2d')!
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 2048, 1024)
  g.textAlign = 'center'
  const type = (t: string, x: number, y: number, s: number, col: string, width = 900) => {
    g.fillStyle = col
    g.font = '600 ' + s + 'px serif'
    g.fillText(t, x, y, width)
  }
  const vertical = (t: string, x: number, y: number, s: number, col: string) => {
    for (const [i, k] of [...t].entries()) type(k, x, y + i * s * 1.13, s, col)
  }
  const field = g.createLinearGradient(0, 0, 0, 1024)
  field.addColorStop(0, '#ac4548')
  field.addColorStop(0.58, '#ed8973')
  field.addColorStop(1, '#f0ca92')
  g.fillStyle = field
  g.fillRect(0, 0, 918, 1024)
  const oval = (x: number, y: number, a: number, b: number, rotation: number, col: string) => {
    g.fillStyle = col
    g.beginPath()
    g.ellipse(x, y, a, b, rotation, 0, 2 * Math.PI)
    g.fill()
  }
  oval(403, 407, 262, 274, 0, '#f4c480')
  for (let j = 0; j < 31; j++) {
    const a = j * 2.43
    oval(
      423 + Math.cos(a) * 255,
      526 + Math.sin(a) * 228,
      158,
      47,
      a + 0.77,
      ['#35635c', '#68824d', '#416842'][j % 3],
    )
  }
  for (let i = 0; i < 39; i++) {
    const a = 2.4 * i,
      r = 57 * Math.sqrt(39 - i)
    const x = 449 + 1.07 * Math.cos(a) * r,
      y = 544 + 0.925 * Math.sin(a) * r
    const size = 24 + ((i * 13) % 34)
    for (let k = 0; k < 9; k++) {
      const t = k * 0.699 + a
      oval(
        x + Math.cos(t) * size,
        y + Math.sin(t) * size,
        size * 0.83,
        size * 0.43,
        t,
        ['#cf3537', '#ef633b', '#f8ca33', '#ffefc3', '#872e39', '#ed9588', '#a33954'][i % 7],
      )
    }
    oval(x, y, size * 0.56, size * 0.56, 0, i % 2 ? '#fadb76' : '#683735')
  }
  vertical('花のある暮らし', 817, 73, 55, '#fffde1')
  type('池 袋 花 暦', 345, 121, 90, '#fff7d8')
  type('TOBU    FLOWER    FESTIVAL', 460, 919, 39, '#6b3329')
  type('東 武 百 貨 店　池 袋 店　│　８ Ｆ　催 事 場', 460, 983, 32, '#612d26')
  for (const i of [0, 1]) {
    const x = 1120 + 208 * i
    g.fillStyle = i ? '#f2cb64' : '#067869'
    g.fillRect(x - 92, 0, 184, 792)
    g.fillStyle = i ? '#bd262c' : '#2d9589'
    g.fillRect(x - 89, 15, 178, 61)
    type('東 武 特 選', x, 58, 29, '#fffce7', 158)
    vertical(i ? '昭和レトロ展' : '大北海道展', x, 184, i ? 89 : 101, i ? '#a81715' : '#fffbd4')
    type('８階', x, 883, 61, '#242335', 170)
    type('催事場', x, 963, 50, '#2e2d39', 165)
  }
  // Rooftop letters are drawn as outlines to stay legible at a distance.
  g.save()
  g.translate(1450, 0)
  g.scale(0.588, 1)
  g.fillStyle = '#0c256a'
  g.fillRect(0, 0, 1000, 460)
  g.lineWidth = 26
  g.strokeStyle = '#d4d3c9'
  g.stroke(
    new Path2D(
      'M48 144 H249 M149 144 V327 M533 130 V323 M567 135 H641 Q724 137 708 202 M569 224 H669 C748 225 742 322 666 322 H569 M786 136 V239 C786 349 952 349 952 239 V136',
    ),
  )
  for (const sign of [-1, 1]) {
    g.beginPath()
    g.strokeStyle = sign < 0 ? '#ca353d' : '#d4d3c9'
    g.arc(370, 228, 101, 0.047 * sign, 3.09 * sign, sign < 0)
    g.stroke()
  }
  g.restore()
  g.fillStyle = '#f8bd0d'
  g.fillRect(1451, 480, 596, 462)
  g.fillStyle = '#265cb3'
  g.fillRect(1451, 523, 596, 59)
  type('DRUG      STORE', 1749, 568, 47, '#ffffff', 536)
  type('薬', 1749, 887, 309, '#c7151e', 376)
  type('くすり   ・   化粧品', 1749, 1004, 49, '#2851a5', 548)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Corner drugstore across the north street. Follow the three visible edges
// of PLATEAU bldg_ceb28e30. No pass-through into the background building.
function pharmacy(b: Batch, world: World) {
  const corners = [
    [-35.6, 2.2],
    [-35.5, 10.7],
    [-37.6, 13.6],
    [-40.6, 15.4],
  ]
  for (let j = 0; j < 3; j++) {
    const [u, d] = corners[j],
      [v, e] = corners[j + 1]
    const w = Math.hypot(v - u, e - d),
      angle = Math.atan2(e - d, u - v)
    const point = (a: number, z: number) => [
      (u + v) / 2 - stationOffset + a * Math.cos(angle) + z * Math.sin(angle),
      (d + e) / 2 - a * Math.sin(angle) + z * Math.cos(angle),
    ]
    const box = (
      color: number,
      x: number,
      y: number,
      z: number,
      W: number,
      H: number,
      D: number,
      k = 0,
    ) => {
      const [i, l] = point(x, z)
      b.box(color, i, y, l, W, H, D, k, angle)
    }
    const [cx, cz] = point(0, 0.237)
    world.box(...stationAt(cx, cz), w, 0.64, gateYaw + angle)
    box(0xf7a914, 0, 5.67, 0.142, w + 0.2, 11.35, 0.47)
    box(0x1d2733, 0, 1.68, 0.424, w - 0.28, 3.22, 0.122)
    for (let i = 0; i < (j ? 3 : 8); i++) {
      const x = ((i + 0.5) * w) / (j ? 3 : 8) - w / 2
      box(0x97836e, x, 1.58, 0.511, 0.055, 3.11, 0.05)
      box(0xffdfab, x, 2.987, 0.53, 0.82, 0.047, 0.045, light)
      if (i % 3)
        for (let t = 0; t < 3; t++)
          box([0xf3ce8f, 0xc1dfd5, 0xc94f46][t], x, 0.52 + t * 0.426, 0.51, 0.77, 0.31, 0.065)
    }
    for (const y of [5.32, 8.61]) {
      box(0x677280, 0, y, 0.38, w - 0.39, 1.96, 0.11)
      for (let i = 0; i <= 6; i++)
        box(0xa4a8a8, (w - 0.39) * (i / 6 - 0.5), y, 0.45, 0.046, 2, 0.079, metal)
    }
    const [x, z] = point(0, 0.571)
    b.sign([1451, 945, 596, 78], x, 3.614, z, w - 0.12, 0.74, angle)
    box(0x153966, 0, 10.94, 0.404, w + 0.09, 0.75, 0.131)
    if (!j) {
      const [a, k] = point(-0.028, 0.801)
      b.sign([1451, 480, 596, 462], a, 8.42, k, 5.21, 5.33, angle)
    }
    box(0xe8e8d1, 0, 11.43, 0.216, w + 0.145, 0.27, 0.753)
  }
}

export function glassTower(b: Batch, world: World) {
  const box = b.box.bind(b)
  pharmacy(b, world)
  const x = 19.2
  box(0x71757e, x, 19.09, -3.53, 13.55, 24.99, 8.69)
  for (const s of [-1, 1]) box(0xaaaeb6, x + s * 6.48, 19.1, 0.88, 0.91, 25.54, 0.69, metal)
  for (let j = 0; j < 6; j++) {
    const u = x + (j - 2.5) * 2.01
    for (let i = 0; i < 11; i++) {
      const y = 7.81 + i * 2.226
      box(i < 5 ? 0x292c3a : i < 9 ? 0x354053 : 0x45597a, u, y, 1.129, 2.013, 2.21, 0.412, finish.curtain)
      box(0x202733, u, y + 1.091, 1.375, 2.036, 0.064, 0.15)
    }
    box(0x232734, u + 0.999, 19.03, 1.42, 0.072, 24.37, 0.181)
  }
  for (const a of [-1, 1]) {
    const u = x + a * 5.42
    box(0x343535, u, 20.98, 1.57, 1.976, 20.62, 0.151)
    b.sign([1028 + (a > 0 ? 208 : 0), 0, 184, 1024], u, 20.98, 1.66, 1.901, 20.47)
    for (const h of [10.73, 31.23]) box(0xb3b1a9, u, h, 1.72, 2.1, 0.131, 0.102, metal)
  }
  box(0x4e474a, x, 20.79, 1.62, 8.32, 10.74, 0.191)
  b.sign([0, 0, 918, 1024], x, 20.79, 1.732, 8.15, 10.52)
  for (let i = -3; i <= 3; i++) box(0x7a7f8a, x + i * 1.77, 32.52, -1.72, 0.17, 2.43, 0.27, metal)
  box(0x162146, x, 35.09, -1.41, 11.29, 4.31, 0.446)
  b.sign([1450, 0, 588, 459], x, 35.09, -1.17, 11.25, 4.27)
  for (const h of [31.49, 32.016]) box(0x878d92, x, h, 1.43, 13.667, 0.069, 0.168)
  for (let i = -10; i <= 10; i++) box(0x767d85, x + i * 0.674, 31.75, 1.43, 0.05, 0.55, 0.08)
}
