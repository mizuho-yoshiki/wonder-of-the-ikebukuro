import * as T from 'three'
import { finish } from '../fixtures.ts'
import { elevation } from '../pavement.ts'
import type { Point } from '../bounds.ts'
import type { World } from '../world.ts'
import { Batch, Store, light, metal, wood, materials } from './mesh.ts'
import type { Label } from './signs.ts'

// PLATEAU 2025 Toshima data412, facing the park from the north. The tallest
// points are the boards or roof machinery, not a stack of habitable floors.
const bic = 'ef883f98',
  slim = '42817aa8',
  shinto = 'f8055812',
  east = '29c0a6a7'
const parapets = new Map([
  [bic, 26.98],
  [slim, 20.04],
  [shinto, 31.51],
  [east, 30.77],
])
const starts = new Map([
  [bic, -20.81],
  [slim, 6.09],
  [shinto, 10.33],
  [east, 21.16],
])
export function northTop(id: string, highest: number) {
  return parapets.get(id) ?? highest
}
const ash = 0x37383b,
  iron = 0xa5a6a6,
  marble = 0xb9807d,
  burgundy = 0x763536,
  scarlet = 0xc53a34
const labels = [
  ['ビックカメラ', '#ffffff', '#ba1919'],
  ['BIC CAMERA', '#be2225', '#fffdf3'],
  ['カメラ　・　家電', '#faf8ed', '#a42c2a'],
  ['新東第一ビル', '#663e44', '#fff6e2'],
  ['地下　博多満月', '#292321', '#ffc765'],
  ['賃 貸 仲 介　７階', '#fbf6eb', '#a41b33'],
  ['美 容 室', '#3a84a1', '#fef9df'],
  ['英 会 話', '#ebeaf0', '#285791'],
  ['デンタルクリニック', '#e68d31', '#ffffff'],
  ['旅 行 案 内', '#294585', '#ffffff'],
  ['リラクゼーション', '#86312a', '#ffefd8'],
  ['炭火やきとり', '#492a22', '#eacda0'],
  ['焼 鳥　・　釜 飯', '#282320', '#f4dbac'],
  ['仕度中　11時〜22時', '#fff5e3', '#772c21'],
  ['ねぎま　皮　つくね　砂肝', '#ffecbf', '#221d1c'],
  ['もつ鍋　鶏料理　餃子', '#2e2621', '#ffede0'],
  ['貸 会 議 室', '#267767', '#ffffff'],
  ['西口　総合案内', '#313c48', '#ffffff'],
  ['ハウスメイト　↑', '#cb2541', '#ffffff'],
  ['フロアガイド', '#422e2e', '#fff9ef'],
]
// Reserve the common blank UV in row 4. Seven rows fit the atlas.
const label = (i: number): Label => [
  (i % 3) * 576,
  Math.floor(i / 3) * 146,
  i === 10 ? 365 : 570,
  140,
]
const tower: Label = [1742, 0, 124, 1024],
  pub: Label = [1875, 0, 164, 1024]
const paper = new WeakMap<World, T.CanvasTexture>()
function art(world: World) {
  const old = paper.get(world)
  if (old) return old
  const c = document.createElement('canvas')
  const d = world.mobile ? 0.5 : 1
  c.width = 2048 * d
  c.height = 1024 * d
  const ctx = c.getContext('2d')!
  ctx.scale(d, d)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 2048, 1024)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  labels.forEach(([str, bg, fg], i) => {
    const [x, y, width, h] = label(i)
    ctx.fillStyle = bg
    ctx.fillRect(x, y, width, h)
    ctx.fillStyle = fg
    ctx.font = 'bold ' + (i <= 1 ? 110 : 88) + 'px ' + (i >= 11 ? 'serif' : 'sans-serif')
    ctx.fillText(str, x + width / 2, y + h / 2, width - 38)
  })
  const upright = (rect: Label, str: string, bg: string, fg: string) => {
    const [x, y, w, h] = rect
    ctx.fillStyle = bg
    ctx.fillRect(x, y, w, h)
    ctx.fillStyle = fg
    ctx.font = 'bold ' + w * 0.78 + 'px sans-serif'
    Array.from(str).forEach((s, i) =>
      ctx.fillText(s, x + w / 2, y + 82 + (i * (h - 164)) / (str.length - 1), w * 0.91),
    )
  }
  upright(tower, 'ハウスメイト', '#cc2945', '#fffefb')
  upright(pub, '九州料理　博多満月', '#252022', '#ffd46e')
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  paper.set(world, tex)
  return tex
}
function panel(b: Batch, i: number, x: number, y: number, z: number, w: number, h: number) {
  b.box(ash, x, y, z, w, h, 0.12)
  b.sign(label(i), x, y, z + 0.063, w - 0.062, h - 0.055)
}
function panes(b: Batch, x: number, y: number, w: number, h: number, count: number, row: number) {
  b.box(ash, x, y, 0.006, w + 0.15, h + 0.1, 0.08)
  for (let j = 0; j < count; j++) {
    const at = x + ((j - (count - 1) / 2) * w) / count,
      lit = (row * 7 + j * 3) % 13 < 3
    b.box(
      lit ? (j % 2 ? 0xb29965 : 0x8eaaa8) : [0x52616c, 0x39444c, 0x666765][(row + j) % 3],
      at,
      y,
      0.053,
      w / count - 0.046,
      h - 0.056,
      0.026,
      lit ? light : 0,
    )
    if (!b.mobile || row < 3) b.box(iron, at, y + h * 0.25, 0.078, w / count, 0.035, 0.026, metal)
    if (lit) b.box(0xbbb192, at, y + h * 0.382, 0.079, (w / count) * 0.79, 0.039, 0.024, light)
    if (!b.mobile && (row + j) % 4 === 2) {
      for (let k = 0; k < 4; k++)
        b.box(0x73706c, at, y + 0.435 * h - 0.102 * k, 0.079, w / count - 0.079, 0.083, 0.024)
    }
  }
  b.box(0xc7c5bc, x, y - h / 2 - 0.05, 0.097, w + 0.21, 0.072, 0.22, metal)
}
function appliance(b: Batch, w: number, h: number, a: Point, yaw: number) {
  const box = b.box.bind(b)
  box(0x969799, w / 2, (h + 3.76) / 2, -0.079, w, h - 3.76, 0.158)
  for (let i = 0; i <= 12; i++)
    box(0x737577, 0.07 + (i * (w - 0.14)) / 12, (h + 3.82) / 2, 0.009, 0.024, h - 3.82, 0.028)
  // Grey service elevation, red stair bay and the offset roof sign.
  for (let j = 0; j < 6; j++) {
    const y = 5.3 + j * 3.68
    box(0x757579, w / 2, y + 1.64, 0.013, w, 0.036, 0.025)
    box(0x505157, 10.58, y, 0.08, 7.54, 3.13, 0.14)
    for (const x of [19.98, 21.44, 24.97]) panes(b, x, y, 0.81, 1.22, 1, j)
    box(scarlet, 10.58, y + 1.48, 0.17, 8, 0.29, 0.32)
  }
  for (const x of [6.65, 10.58, 14.51]) box(scarlet, x, 15.36, 0.193, 0.32, 23.08, 0.38)
  box(scarlet, 19.98, 24.88, 0.19, 11.28, 4.04, 0.4)
  panel(b, 0, 19.98, 24.88, 0.421, 9.86, 2.83)
  panel(b, 1, 10.6, 10.75, 0.422, 6.99, 1.98)
  panel(b, 2, 10.6, 9.24, 0.42, 6.99, 0.94)
  for (const x of [15.7, 17.87, 20.04, 22.21, 24.38]) {
    box(iron, x, 22.52, 0.422, 0.068, 0.09, 0.84, metal)
    box(0x45494a, x, 22.57, 0.91, 0.52, 0.29, 0.27, 0, 0, -0.48)
    box(0xfdf0d5, x, 22.54, 1.04, 0.45, 0.17, 0.024, light)
  }
  // Plant and sign cage sit behind the park parapet.
  box(0x83898a, 7.83, 28.96, -4.62, 5.8, 4.16, 6.09)
  b.pot(0xc8ccc8, 8.1, 32.36, -6.7, 1.27, 2.94, 1, metal)
  for (const x of [10, 14, 18, 22]) box(iron, x, 30.56, -3, 0.08, 7.3, 0.08, metal)
  for (const y of [27.2, 29.3, 31.5, 34.16]) box(iron, 16, y, -3, 12, 0.1, 0.1, metal)
  // Near the other street the sign turns across five short edges.
  // Convert the measured top polygon to the frame of the park elevation.
  const rim: Point[] = [
    [-5.44, -94.93],
    [-2.33, -100.61],
    [3.42, -97.18],
    [3.78, -96.56],
    [3.96, -95.65],
    [3.86, -94.15],
    [3.59, -93.23],
    [2.25, -90.69],
  ]
  const local = rim.map(([x, z]) => [
    (x - a[0]) * Math.cos(yaw) - (z - a[1]) * Math.sin(yaw),
    (z - a[1]) * Math.cos(yaw) + (x - a[0]) * Math.sin(yaw),
  ])
  for (const [i, [x, z]] of local.entries()) {
    const [x2, z2] = local[(i + 1) % local.length],
      d = Math.hypot(x2 - x, z2 - z),
      ang = -Math.atan2(z2 - z, x2 - x)
    const back = i === local.length - 1
    box(back ? 0x666970 : 0xb52121, (x + x2) / 2, 36.3, (z + z2) / 2, d + 0.014, 9.6, 0.123, 0, ang)
    if (!back)
      box(
        0xfff2dd,
        (x + x2) / 2 - 0.078 * Math.sin(ang),
        35.61,
        (z + z2) / 2 - 0.078 * Math.cos(ang),
        d + 0.02,
        1.57,
        0.045,
        0,
        ang,
      )
    if (i === 1)
      b.sign(
        label(1),
        (x + x2) / 2 - 0.125 * Math.sin(ang),
        35.61,
        (z + z2) / 2 - 0.125 * Math.cos(ang),
        d * 0.96,
        1.22,
        Math.PI + ang,
      )
    box(iron, x, (h + 32) / 2, z, 0.19, 32 - h, 0.19, metal)
  }
}
function bonbori(b: Batch, x: number, y: number, z: number, r: number, h: number, colour: number) {
  const rings = [
    [0.62, -0.49],
    [0.77, -0.44],
    [0.95, -0.31],
    [1, 0],
    [0.95, 0.31],
    [0.77, 0.44],
    [0.62, 0.49],
  ]
  const shape = new T.LatheGeometry(
    rings.map(([u, v]) => new T.Vector2(u, v)),
    b.mobile ? 8 : 12,
  )
  b.add(shape, colour, [x, y, z], [r, h, r], light)
  for (const s of [-1, 1]) b.pot(ash, x, y + s * h * 0.475, z, r * 0.665, 0.043)
  for (const dy of [-0.33, -0.21, 0, 0.21, 0.33])
    b.pot(0x9e4626, x, y + h * dy, z, r * (1.014 - 0.665 * dy * dy), 0.008, 1, 0, b.mobile ? 8 : 12)
}
function shintoBuilding(b: Batch, w: number, h: number) {
  const box = b.box.bind(b)
  box(marble, w / 2, (h + 3.72) / 2, -0.078, w, h - 3.72, 0.156)
  for (let k = 0; k < 15; k++) box(0x8f5657, w / 2, 4.2 + k * 1.813, 0.003, w, 0.016, 0.013)
  for (const u of [0.16, w - 3.14, w - 0.16])
    box(0xa96a6e, u, (h + 3.72) / 2, 0.05, 0.22, h - 3.72, 0.14)
  for (let j = 0; j < 8; j++) {
    const y = 5.26 + j * 3.416
    panes(b, 3.54, y, 6, 1.86, 4, j)
    box(0x774748, w / 2, y + 1.36, 0.011, w, 0.026, 0.029)
    if (j === 0 || j === 2 || j === 6)
      panel(b, j === 0 ? 6 : j === 2 ? 10 : 7, 3.53, y, 0.171, 5.92, 1.28)
    if (j === 5) panel(b, 18, 3.53, y + 0.54, 0.171, 5.92, 0.636)
  }
  box(0xf8f4e6, w - 1.68, 17.86, 0.14, 2.65, 25.93, 0.24)
  b.sign(tower, w - 1.68, 22, 0.266, 2.41, 17.26)
  panel(b, 5, w - 1.68, 6.34, 0.326, 2.46, 0.83)
  for (let j = 0; j < 5; j++) box(0xaa7372, w - 1.68, 7.7 + j * 0.98, 0.277, 1.87, 0.053, 0.02)
  for (let j = 0; j < 3; j++) box(iron, w - 1.68, 12.96 + j * 8.89, 0.01, 2.84, 0.072, 0.681, metal)
  b.pot(0xadadb0, 12.69, 36.64, -5.97, 0.885, 2.6, 1, metal)
  box(0x958f87, 12.08, 33.45, -6.71, 3.64, 3.9, 3.61)
  box(0x797777, 12.45, 32.55, -11.3, 6.17, 2.3, 3.28, 0, -0.48)
  // The terrace in the source photo has a basement pub staircase and a
  // separate shared office entrance. Neither bay is a playable interior.
  box(0x907669, w / 2, 0.172, -1.23, w, 0.15, 2.57)
  box(burgundy, w / 2, 3.28, -1.24, w, 1.08, 2.54)
  box(0x3a322e, w / 2, 1.65, -2.6, w, 2.96, 0.16)
  for (const u of [3.175, 6.405]) {
    box(0x8b7771, u, 1.51, -1.232, 0.018, 2.48, 2.5)
    for (let j = 0; j < 4; j++) box(0x76615c, u, 1.51, -0.51 - j * 0.6, 0.038, 2.48, 0.011)
    for (let j = 0; j < 3; j++) box(0x76615c, u, 0.74 + j * 0.61, -1.232, 0.041, 0.017, 2.5)
  }
  for (const u of [0.25, 2.92, 6.66, w - 0.26]) {
    box(marble, u, 1.97, -1.22, 0.49, 3.92, 2.57)
    box(0xbcbcb4, u, 0.36, 0.033, 0.5, 0.23, 0.14)
  }
  panel(b, 3, 5.03, 3.153, 0.112, 3.12, 0.76)
  panel(b, 4, 1.62, 3.153, 0.12, 2.33, 0.75)
  panel(b, 19, 8.4, 3.153, 0.119, 2.86, 0.71)
  // Recessed passage. Threshold, wall-mounted directory, steel handrail.
  for (let j = 0; j < 5; j++) {
    box(0xb4b1ab, 4.82, 0.255 + 0.064 * j, -0.62 - 0.31 * j, 3.21, 0.115, 0.314)
    box(0x544d46, 4.82, 0.273 + 0.064 * j, -0.47 - 0.31 * j, 3.21, 0.043, 0.024)
  }
  for (const x of [3.56, 6.06]) {
    b.rod(iron, [x, 1.11, -0.3], [x, 1.48, -2.22], 0.024, metal)
    for (const z of [-0.32, -2.17]) {
      const top = z > -1 ? 1.11 : 1.48,
        bottom = z > -1 ? 0.238 : 0.41
      box(iron, x, (top + bottom) / 2, z, 0.036, top - bottom, 0.04, metal)
    }
  }
  for (const x of [4.27, 5.36]) {
    for (const dx of [-0.51, 0.51]) box(iron, x + dx, 1.68, -2.215, 0.06, 2.26, 0.076, metal)
    for (const y of [0.597, 1.177, 2.38, 2.78]) box(iron, x, y, -2.22, 1.01, 0.083, 0.035, metal)
    box(0xa4946e, x, 2.59, -2.228, 1.02, 0.29, 0.026)
    box(0xb8b8aa, x + (x < 5 ? 0.37 : -0.37), 1.44, -2.131, 0.042, 0.64, 0.064, metal)
    box(0x64777c, x, 1.68, -2.28, 1.07, 2.26, 0.057)
  }
  for (const x of [1.5, 4.81, 8.36]) box(0xfff3ca, x, 2.706, -1.19, 1.16, 0.04, 0.37, light)
  box(0x443937, 8.417, 1.55, -0.32, 2.25, 2.65, 0.18)
  for (let j = 0; j < 4; j++)
    panel(b, [7, 18, 10, 6][j], 8.417, 2.22 - j * 0.435, -0.158, 2.04, 0.377)
  box(0x24201d, 1.54, 1.61, -1.61, 2.12, 2.84, 0.17)
  for (let j = 0; j < 14; j++)
    box(0x483228, 0.65 + j * 0.13, 1.45, -1.453, 0.052, 2.38, 0.062, wood)
  b.sign(pub, 1.47, 1.462, -1.387, 0.515, 2.32)
  for (const x of [0.91, 2.04]) {
    b.rod(ash, [x, 2.21, -0.59], [x, 2.74, -0.59], 0.018)
    bonbori(b, x, 2.05, -0.59, 0.183, 0.59, 0xff9f48)
  }
  for (const x of [0.77, 2.16]) box(0x584337, x, 0.54, -0.362, 0.054, 0.69, 0.053, metal)
  panel(b, 15, 1.47, 0.66, -0.321, 1.69, 0.34)
}
function corner(b: Batch, w: number, h: number) {
  const box = b.box.bind(b)
  box(0x98958d, w / 2, (h + 3.7) / 2, -0.067, w, h - 3.7, 0.134)
  for (let j = 0; j < 9; j++) {
    const y = 5.15 + j * 2.95
    panes(b, w * 0.6, y, 4.69, 1.33, 4, j)
    if (j < 3) panel(b, [16, 8, 9][j], w * 0.6, y, 0.151, 4.61, 1.28)
  }
  for (let j = 1; j < 8; j++) box(0x716d65, (w * j) / 8, (h + 3.7) / 2, 0.003, 0.016, h - 3.7, 0.01)
  for (let j = 0; j < 33; j++) box(0x817d72, w / 2, 3.96 + j * 0.805, 0.002, w, 0.021, 0.01)
  // The thin white sign sitting above this corner is open underneath, with
  // duplicate framing on the short oblique return. No current advert assumed.
  const top = 42.69
  for (const [x, z] of [
    [0.61, -0.19],
    [9.64, -0.2],
    [11.6, -9.96],
  ]) {
    box(0x888b8b, x, (h + top) / 2, z, 0.151, top - h, 0.144, metal)
  }
  for (const [x, z, span, yaw] of [
    [5.12, -0.17, 9.04, 0],
    [10.62, -5.08, 9.99, 1.36],
  ]) {
    const y = h + 1.65,
      H = top - y
    box(0x717a84, x, (y + top) / 2, z, span, H, 0.169, 0, yaw)
    for (let j = 0; j < 6; j++) {
      const t = (j / 5 - 0.5) * (span - 0.23)
      box(
        iron,
        x + t * Math.cos(yaw) - 0.13 * Math.sin(yaw),
        y + H / 2,
        z - t * Math.sin(yaw) - 0.13 * Math.cos(yaw),
        0.071,
        H,
        0.109,
        metal,
        yaw,
      )
    }
    for (let j = 0; j < 5; j++)
      box(
        iron,
        x - 0.104 * Math.sin(yaw),
        y + (j * H) / 4,
        z - 0.104 * Math.cos(yaw),
        span,
        0.078,
        0.071,
        metal,
        yaw,
      )
    box(
      0x9da5ad,
      x + 0.1 * Math.sin(yaw),
      (y + top) / 2,
      z + 0.1 * Math.cos(yaw),
      span - 0.16,
      H - 0.15,
      0.044,
      light,
      yaw,
    )
  }
  for (let j = 0; j < 6; j++) {
    const x = 1 + j * 1.64
    b.rod(iron, [x, top - 0.36, -0.049], [x, top + 0.23, 0.33], 0.025, metal)
    box(ash, x, top + 0.23, 0.33, 0.29, 0.16, 0.18, 0, 0, -0.81)
  }
  box(0x939292, 7.4, 32.05, -7.96, 3.36, 2.68, 3.19, 0, -0.5)
  // Black granite plinth and nested door rebates, recessed within the lot.
  box(0x24272a, w / 2, 3.34, -0.47, w, 0.96, 1.02)
  box(0x414044, w / 2, 0.16, -0.46, w, 0.13, 1.04)
  for (const u of [0.55, 2.74, 6.41, w - 0.39])
    box(0x272b2e, u, 1.74, -0.44, u < 1 ? 1.1 : 0.79, 3.69, 0.947)
  for (const [u, count] of [
    [1.77, 1],
    [4.53, 2],
    [7.92, 2],
  ]) {
    const width = count === 1 ? 1.54 : 3.04
    box(0x252c2c, u, 1.62, -0.85, width + 0.1, 2.96, 0.11)
    for (let j = 0; j < count; j++) {
      const x = u + (j - (count - 1) * 0.5) * 1.44
      box(j % 2 ? 0x40535c : 0x51626a, x, 1.554, -0.767, 1.395, 2.49, 0.04)
      box(iron, x, 2.13, -0.726, 1.409, 0.061, 0.05, metal)
      box(iron, x, 1.22, -0.66, 0.046, 0.74, 0.08, metal)
      box(0x998c72, x, 2.415, -0.721, 1.24, 0.408, 0.052)
    }
    box(0xffffe3, u, 2.814, -0.35, width - 0.34, 0.028, 0.17, light)
  }
  panel(b, 17, 4.57, 3.296, 0.127, 3.1, 0.63)
  for (let j = 0; j < 6; j++)
    panel(b, [8, 9, 16, 7, 6, 17][j], w - 0.41, 2.61 - j * 0.362, 0.105, 0.769, 0.315)
}
function grill(s: Store) {
  const b = s.base,
    h = s.width / 2,
    box = b.box.bind(b)
  const oak = 0x825336,
    dark = 0x342522
  // Keep the display shallow on this skewed lot. Leave the door free of stock.
  box(dark, 0, 1.44, -0.81, s.width, 3.01, 0.161)
  box(dark, 0, 3.0, -0.38, s.width, 1.3, 0.843)
  box(0x907a67, 0, -0.028, -0.32, s.width, 0.166, 0.851)
  for (const x of [h - 0.076, -h + 0.076, -0.635, 0.685]) {
    box(oak, x, 1.291, -0.365, 0.126, 2.64, 0.836, wood)
    box(0x3c3631, x, 0.155, 0.04, 0.14, 0.31, 0.14)
  }
  for (let i = 0; i < 11; i++) {
    const x = -h + 0.172 + i * 0.353
    box(0xe5af71, x, 1.61, -0.678, 0.324, 1.47, 0.04, light)
    box(0x7e542f, x, 1.65, -0.637, 0.028, 1.385, 0.131, wood)
    if (i % 3 === 0) box(0xffca89, x, 2.298, -0.39, 0.274, 0.04, 0.32, light)
  }
  for (const y of [0.87, 1.27])
    for (const x of [-1.295, 1.338]) box(0xb5753b, x, y, -0.401, 1.242, 0.074, 0.407, wood)
  for (const x of [-0.494, 0.02, 0.525]) box(0x765033, x, 1.503, -0.572, 0.084, 1.741, 0.074, wood)
  for (let i = 0; i < 7; i++)
    box(0x96623e, 0.02, 0.767 + i * 0.223, -0.59, 1.04, 0.035, 0.052, wood)
  for (const y of [0.559, 1.69, 2.34]) box(oak, 0, y, 0.052, s.width, 0.099, 0.087, wood)
  box(dark, 0, 0.258, 0.059, s.width, 0.548, 0.137)
  for (let i = 0; i < 26; i++) box(oak, -1.891 + i * 0.151, 0.296, 0.14, 0.048, 0.475, 0.028, wood)
  for (const x of [-1.312, 0, 1.312]) s.pane(x, 1.365, 0.048, 1.211, 1.808)
  for (const x of [-1.316, 1.333])
    for (const dx of [-0.36, -0.12, 0.12, 0.36]) box(oak, x + dx, 1.427, 0.079, 0.037, 1.67, 0.041)
  for (const x of [-0.538, 0.538]) box(0xc69547, x, 1.11, 0.127, 0.034, 0.482, 0.051, metal)
  for (let i = 0; i < 16; i++) {
    const x = -1.84 + i * 0.239,
      u = s.goods
    if (Math.abs(x) < 0.77) continue
    const c = [0x2c5236, 0x482921, 0x925121, 0x4d632c][i % 4]
    u.pot(c, x, 1.461, -0.302, 0.079, 0.31)
    u.pot(c, x, 1.658, -0.302, 0.031, 0.126)
    u.pot(i % 2 ? 0xffebc1 : 0xcb4734, x, 1.477, -0.302, 0.081, 0.136)
    if (!b.mobile) {
      s.small.pot(0xffd179, x, 1.72, -0.302, 0.036, 0.029, 1, metal)
      s.small.pot(0xe0c99a, x, 0.983, -0.347, 0.068, 0.152, 1.3)
    }
  }
  box(0x372121, 0, 3.143, 0.106, s.width, 1.016, 0.36, wood)
  panel(b, 11, 0, 3.144, 0.342, s.width * 0.592, 0.472)
  box(0x643828, 0, 2.673, 0.332, s.width, 0.081, 0.785, wood, 0, 0.113)
  box(0xffedbf, 0, 2.602, 0.562, s.width - 0.298, 0.042, 0.061, light)
  for (let j = 0; j < 3; j++) box(0x82342b, (j - 1) * 0.446, 2.139, 0.17, 0.431, 0.715, 0.026)
  b.sign(label(12), 0, 2.147, 0.186, 1.282, 0.296)
  for (const x of [-1.59, 1.62]) {
    b.rod(iron, [x, 2.633, 0.635], [x, 2.36, 0.635], 0.017)
    bonbori(b, x, 2.115, 0.635, 0.164, 0.536, 0xe4502d)
  }
  panel(b, 14, 1.361, 0.746, 0.164, 1.129, 0.273)
}
export function northRow(w: World, camera: T.Camera, id: string, a: Point, b: Point, h: number) {
  // Match the edge in parcel order; the junctions and sky line then follow
  // the same source as the collision hull. No portal through a false door.
  const westEnd = starts.get(id)
  // The centimetre-rounded footprint may move by one grid unit on export.
  if (westEnd === undefined || Math.abs(westEnd - a[0]) > 0.015 || b[0] <= a[0]) return
  const u = b[0] - a[0],
    v = b[1] - a[1],
    len = Math.hypot(u, v),
    yaw = -Math.atan2(v, u)
  const batch = new Batch(0, w.mobile)
  const tex = art(w)
  if (id === bic) appliance(batch, len, h, a, yaw)
  if (id === shinto) shintoBuilding(batch, len, h)
  if (id === east) corner(batch, len, h)
  if (id === slim) {
    const x = (a[0] + b[0]) * 0.5,
      z = (a[1] + b[1]) * 0.5
    const s = new Store(w, new T.Vector3(x, elevation(x, z), z), yaw, len, 42817)
    grill(s)
    s.finish('restaurant', materials(w, tex), camera, label(13))
    batch.box(0xb9a789, len / 2, (h + 3.78) / 2, -0.066, len, h - 3.78, 0.136)
    for (let j = 0; j < 4; j++) panes(batch, 2.829, 5.34 + j * 3.51, 1.456, 1.06, 2, j)
    // Approximate utility enclosure at the rear of the narrow LOD2 parcel.
    batch.box(0xafa18d, 7.95, 21.02, -9.03, 2.1, 1.98, 2.32)
    batch.box(0xac9c81, len / 2, 21.69, -0.056, len, 3.34, 0.107)
  }
  finish(w, batch, 'Service wall/North row / ' + id, a, yaw, 0, tex)
  return id === bic ? 'upper' : id === slim ? 'shop' : 'office'
}
