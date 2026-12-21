import * as T from 'three'
import type { World } from './world'
import type { Label } from './shops/signs'
import { Batch, metal, light } from './shops/mesh'
import { approachBounds, banners, notices, poles, troughs } from './approachLayout'
import { finish } from './fixtures'
import { elevation } from './pavement'
import { beds } from './parkBoundary'

const shared: Label = [0, 0, 512, 512],
  arrow: Label = [0, 514, 510, 210],
  warning: Label = [512, 0, 362, 1010]
const flag: Label = [1030, 0, 356, 1012],
  cloth: Label = [1390, 0, 292, 1008],
  street: Label = [1684, 0, 201, 1016]
function lettering(mobile: boolean) {
  const t = document.createElement('canvas'),
    scale = mobile ? 0.5 : 1
  t.width = 2048 * scale
  t.height = 1024 * scale
  const c = t.getContext('2d')!
  c.scale(scale, scale)
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 2048, 1024)
  const navy = '#104998'
  function text(value: string, x: number, y: number, size: number, tone: string, max: number) {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '700 ' + size + 'px "Noto Sans CJK JP",sans-serif'
    c.fillStyle = tone
    c.fillText(value, x, y, max)
  }
  function block([x, y, w, h]: Label, col: string) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  const cycle = (x: number, y: number, r: number, solid = false) => {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    solid ? c.fill() : c.stroke()
  }
  const line = (...pts: number[]) => {
    c.beginPath()
    c.moveTo(pts[0], pts[1])
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    c.stroke()
  }
  c.fillStyle = navy
  cycle(256, 256, 248, true)
  c.strokeStyle = c.fillStyle = 'white'
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.lineWidth = 15
  cycle(191, 91, 22, true)
  line(133, 178, 181, 128, 217, 164, 243, 172)
  c.lineWidth = 22
  line(191, 131, 183, 201, 215, 256)
  line(183, 198, 142, 254)
  c.lineWidth = 11
  cycle(278, 356, 49)
  cycle(416, 356, 49)
  line(278, 356, 325, 356, 388, 304, 293, 304, 278, 356)
  line(325, 356, 281, 285, 266, 285, 306, 285)
  line(416, 356, 375, 275, 399, 265)
  c.strokeStyle = '#26272a'
  c.lineWidth = 10
  c.strokeRect(9, 524, 492, 190)
  text('自転車通行可', 253, 572, 66, '#242525', 452)
  text('ここから', 253, 662, 76, '#242525', 443)
  text('警　告', 692, 85, 78, '#b22013', 289)
  text('自転車等放置禁止区域', 692, 177, 34, '#1a1a1a', 338)
  for (let j = 0; j < 17; j++) {
    c.fillStyle = j % 5 === 1 ? '#a23a37' : '#464241'
    for (let k = 0; k < (j % 6 === 4 ? 10 : 16); k++)
      c.fillRect(541 + k * 19, 224 + j * 39, 15, 18 + ((k * j) % 6))
  }
  text('豊 島 区', 692, 941, 44, '#222', 265)
  block(flag, '#1c3992')
  text('IKEBUKURO', 1208, 225, 44, 'white', 314)
  text('GLOBAL', 1208, 478, 74, 'white', 309)
  text('RING', 1208, 553, 76, 'white', 309)
  c.strokeStyle = '#91bdd8'
  c.lineWidth = 9
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.ellipse(1208, 730 + i * 20, 157, 62, 0.22, 0, Math.PI * 2)
    c.stroke()
  }
  block(cloth, '#ce361c')
  text('中華料理', 1536, 94, 67, '#ffe881', 266)
  for (const [j, letter] of Array.from('ランチ定食').entries())
    text(letter, 1536, 230 + 147 * j, 130, '#fff', 226)
  text('祥 龍 房', 1536, 941, 65, '#ffe78d', 253)
  block(street, '#164594')
  for (const [j, letter] of Array.from('メトロポリタン通り').entries())
    text(letter, 1785, 79 + 106 * j, 86, '#fff', 170)
  // Pictogram on the overhanging triangular pedestrian crossing sign.
  c.save()
  c.translate(0, 739)
  c.fillStyle = navy
  c.beginPath()
  c.moveTo(153, 9)
  c.lineTo(303, 272)
  c.lineTo(3, 272)
  c.closePath()
  c.fill()
  c.fillStyle = c.strokeStyle = 'white'
  cycle(166, 97, 15, true)
  c.lineWidth = 14
  line(163, 121, 139, 164, 105, 209)
  line(138, 162, 171, 180, 180, 207)
  line(117, 139, 151, 121, 182, 147, 203, 135)
  for (let k = 0; k < 7; k++) c.fillRect(57 + k * 29, 224, 18, 12)
  c.restore()
  const tex = new T.CanvasTexture(t)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function approach(w: World) {
  const b = new Batch(0, w.mobile),
    iron = 0x504038,
    steel = 0x989b94,
    white = 0xeae8e0,
    black = 0x2c3030
  const pi = Math.PI
  approachBounds(w)
  for (const [x, z] of troughs) {
    const y = elevation(x, z)
    for (const u of [-0.184, 0.184])
      for (const v of [-0.398, 0.398]) b.pot(black, x + u, y + 0.05, z + v, 0.046, 0.138)
    b.box(0x262728, x, y + 0.247, z, 0.536, 0.352, 1.012)
    b.box(0x484742, x, y + 0.428, z, 0.565, 0.042, 1.05, metal)
    b.box(0x34271e, x, y + 0.451, z, 0.501, 0.022, 0.986)
    for (let j = -5; j <= 5; j++)
      b.box(0x37383a, x + 0.269, y + 0.243, z + 0.091 * j, 0.018, 0.32, 0.036)
  }
  for (const [x, z] of banners) {
    const y = elevation(x, z)
    b.pot(white, x, y + 0.076, z, 0.221, 0.141, 0.723)
    b.pot(white, x, y + 1.12, z, 0.021, 2.17)
    b.rod(white, [x - 0.034, y + 2.19, z], [x + 0.51, y + 2.19, z + 0.148], 0.014)
    for (const [i, ang] of [pi - 0.28, -0.28].entries())
      b.sign(cloth, x + 0.252, y + 1.34, z + 0.073 + i * 0.008, 0.49, 1.64, ang)
  }
  for (const [i, [x, z]] of poles.entries()) {
    const y = elevation(x, z),
      high = i === 2 || i === 3 ? 8.25 : 6.55
    b.pot(iron, x, y + high / 2, z, 0.121, high, 0.761, metal)
    b.pot(iron, x, y + 0.188, z, 0.15, 0.382, 0.765)
    for (const a of [1.04, 2.1, 3.43, 3.55, 4.94, 5.4, high - 0.09])
      b.pot(steel, x, y + a, z, 0.124, 0.032, 1, metal)
    if (i === 0) {
      b.box(navyBlue, x, y + 1.67, z - 0.111, 0.221, 1.19, 0.075)
      b.sign(street, x, y + 1.67, z - 0.152, 0.213, 1.182, pi)
      // Bent white extension over the bicycle crossing.
      const u = x + 1.09,
        v = z - 0.078
      b.rod(white, [x, y + 3.48, v], [x + 0.618, y + 3.48, v], 0.047)
      let px = x + 0.618,
        py = y + 3.48
      for (let j = 1; j <= 7; j++) {
        const a = (j * pi) / 14,
          q = x + 0.618 + 0.472 * Math.sin(a),
          h = y + 3.008 + 0.472 * Math.cos(a)
        b.rod(white, [px, py, v], [q, h, v], 0.048)
        px = q
        py = h
      }
      b.rod(white, [u, y + 3.02, v], [u, y + 2.58, v], 0.044)
      b.rod(steel, [u, y + 3.51, v], [u, y + 3.976, v], 0.028)
      const disc = new T.CircleGeometry(1, 32)
      b.add(disc, white, [u, y + 3.8, v - 0.054], [0.319, 0.319, 1], 5, [0, pi, 0], shared)
      b.add(disc, steel, [u, y + 3.8, v - 0.047], [0.32, 0.32, 1], metal)
      b.box(white, u, y + 3.33, v - 0.05, 0.589, 0.246, 0.024)
      b.sign(arrow, u, y + 3.33, v - 0.066, 0.582, 0.242, pi)
    }
    if (i === 1) {
      const u = x + 1.877,
        h = y + 4.757
      b.rod(iron, [x, h - 0.27, z], [x + 0.528, h + 0.022, z], 0.05)
      b.rod(iron, [x + 0.528, h + 0.022, z], [u, h + 0.022, z], 0.05)
      const triangle = new T.BufferGeometry()
      triangle.setAttribute(
        'position',
        new T.Float32BufferAttribute([-0.383, -0.342, 0, 0.383, -0.342, 0, 0, 0.342, 0], 3),
      )
      triangle.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2))
      triangle.computeVertexNormals()
      b.add(triangle, white, [u, h, z - 0.056], [1, 1, 1], 5, [0, pi, 0], [0, 739, 306, 275])
      b.add(triangle, steel, [u, h, z + 0.056], [1, 1, 1], metal)
    }
    if (i === 4 || i === 5) {
      const a = i === 4 ? 1.22 : -0.61,
        dx = Math.cos(a),
        dz = -Math.sin(a)
      b.rod(steel, [x, 5.38, z], [x + dx * 0.99, 5.38, z + dz * 0.99], 0.018)
      for (const dir of [a, a + pi])
        b.sign(flag, x + dx * 0.549, 4.379, z + dz * 0.549, 0.732, 1.96, dir)
    }
    if (i !== 2 && i !== 3) {
      const side = i === 4 ? -1 : 1
      b.rod(iron, [x, y + 5.51, z], [x + side * 0.58, y + 6.31, z], 0.045)
      b.box(iron, x + side * 0.56, y + 6.32, z, 0.94, 0.163, 0.383)
      b.box(0xf8eacc, x + side * 0.56, y + 6.236, z, 0.72, 0.021, 0.28, light)
    } else {
      for (const h of [6.82, 7.92]) {
        b.box(iron, x, y + h, z, 0.168, 0.141, 1.41, metal)
        for (const d of [-0.56, 0, 0.56]) b.pot(steel, x, y + h + 0.099, z + d, 0.07, 0.164)
      }
      b.box(black, x, y + 5.63, z, 0.43, 0.79, 0.409)
    }
  }
  // Three strands dip a little between the poles above the subway entrance.
  const [x, z] = poles[2],
    [u, v] = poles[3]
  for (const d of [-0.56, 0, 0.56]) {
    const at = (t: number): [number, number, number] => [
      x + (u - x) * t,
      8.287 - (0.44 + d * 0.13) * Math.sin(pi * t),
      z + d + (v - z) * t,
    ]
    for (let j = 0; j < 9; j++) b.rod(black, at(j / 9), at((j + 1) / 9), 0.014)
  }
  for (const [x, z, a] of notices) {
    const y = elevation(x, z)
    for (const s of [-1, 1])
      b.pot(black, x + Math.cos(a) * s * 0.25, y + 0.825, z - Math.sin(a) * s * 0.25, 0.02, 1.65)
    b.box(steel, x, y + 0.952, z, 0.534, 1.46, 0.043, metal, a)
    b.sign(warning, x + 0.03 * Math.sin(a), y + 0.952, z + 0.03 * Math.cos(a), 0.52, 1.442, a)
  }
  const ends = beds[5].filter((_, i) => i % 2 === 0).map((row) => row[1])
  for (const [i, [x, z]] of ends.entries()) {
    b.pot(iron, x, 0.227, z, 0.036, 0.454)
    b.pot(steel, x, 0.448, z, 0.038, 0.024, 1, metal)
    if (i === 0) continue
    const [px, pz] = ends[i - 1]
    const at = (f: number): [number, number, number] => [
      x + f * (px - x),
      0.409 - 0.144 * Math.sin(f * pi),
      z + f * (pz - z),
    ]
    for (let j = 0; j < 6; j++) b.rod(steel, at(j / 6), at((j + 1) / 6), 0.009)
  }
  finish(w, b, 'Service wall/Metropolitan approach', [0, 0], 0, 0, lettering(w.mobile))
}
const navyBlue = 0x123d72
