import * as T from 'three'
import type { World } from './world.ts'
import { Batch, metal, streetLens, wood } from './shops/mesh.ts'
import { elevation } from './pavement.ts'
import { finish } from './fixtures.ts'
import { southStops, stopBounds, type Stop } from './azaleaPlan.ts'

// A single sheet for all three platforms. The direction groups are real,
// but never present an invented departure time as a timetable. Blank texel
// [968,512,48,48] belongs to the unprinted aluminium, seats and bolts.
const sheets = new WeakMap<World, T.CanvasTexture>()
function boards(w: World) {
  const cached = sheets.get(w)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = w.mobile ? 1024 : 2048
  canvas.height = canvas.width / 2
  const g = canvas.getContext('2d')!
  if (w.mobile) g.scale(0.5, 0.5)
  const rect = (color: string, x: number, y: number, dx: number, dy: number) => {
    g.fillStyle = color
    g.fillRect(x, y, dx, dy)
  }
  const green = '#0c5942',
    dark = '#182928',
    white = '#fffef3',
    gold = '#ffd244'
  rect('#ffffff', 0, 0, 2048, 1024)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  function text(value: string, x: number, y: number, px: number, color: string, width: number) {
    g.font = 'bold ' + px + 'px "Noto Sans CJK JP",sans-serif'
    g.fillStyle = color
    g.fillText(value, x, y, width)
  }
  southStops.forEach(({ routes, no }, i) => {
    const x = page(i)
    rect(white, x, 6, 461, 954)
    rect(green, x, 6, 461, 113)
    rect(gold, x + 4, 10, 104, 104)
    text(no, x + 56, 60, 92, dark, 94)
    text('池袋駅西口', x + 284, 43, 58, white, 317)
    text('Ikebukuro Sta. West Exit', x + 284, 91, 26, white, 317)
    rect('#dcded7', x, 124, 461, 44)
    text('系統', x + 63, 145, 27, dark, 103)
    text('行き先   /   Destination', x + 289, 145, 26, dark, 293)
    routes.forEach(([code, to, colour], j) => {
      const y = 172 + j * 61
      rect(colour, x + 4, y, 117, 55)
      text(code, x + 63, y + 26, 35, white, 112)
      text(to, x + 289, y + 27, 36, dark, 312)
      rect('#959f93', x + 124, y + 54, 331, 1.5)
    })
    rect(green, x, 427, 461, 38)
    // A location diagram, not a made-up succession of intermediate stops.
    const ink = routes[0][2]
    text('のりば案内   /   Bus stops', x + 231, 444, 24, white, 391)
    rect('#d9ddda', x + 5, 475, 452, 275)
    for (const u of [17, 102, 188, 267]) {
      rect('#f8f8ef', x + u, 482, 70, 82)
      rect('#fbf8f1', x + u, 651, 70, 90)
    }
    rect('#d5d9b5', x + 362, 493, 83, 241)
    text('池袋駅', x + 403, 587, 25, dark, 79)
    text('西口', x + 403, 627, 22, green, 66)
    text('←  西口五差路', x + 128, 520, 26, dark, 205)
    text('アゼリア通り', x + 194, 594, 25, '#434d4c', 194)
    for (let n = 1; n <= 3; n++) {
      const sx = x + 425 - 105 * n,
        active = n === i + 1
      g.fillStyle = active ? ink : '#50647a'
      g.beginPath()
      g.arc(sx, 651, 27, 0, Math.PI * 2)
      g.fill()
      text(String(n), sx, 649, 43, white, 43)
      if (active) text('現在地', sx, 711, 26, ink, 101)
    }
    rect('#ebddbf', x + 4, 767, 453, 72)
    text('歩道では通路をあけてお並びください', x + 231, 802, 25, '#75372b', 426)
    rect(green, x, 851, 461, 103)
    text(i === 2 ? '国際興業    関東バス' : '国際興業バス', x + 231, 890, 42, white, 398)
    text('BUS   STOP     •     ' + no, x + 231, 932, 23, white, 341)
    const y = 6 + 307 * i
    rect(green, 1544, y, 497, 104)
    rect(gold, 1549, y + 5, 94, 94)
    text(no, 1596, y + 51, 80, dark, 86)
    text('池袋駅西口', 1843, y + 33, 49, white, 339)
    text('Ikebukuro Sta.  West Exit', 1843, y + 81, 23, white, 344)
    rect('#fff6d2', 1544, y + 124, 497, 111)
    rect(dark, 1548, y + 128, 489, 103)
    rect(ink, 1553, y + 133, 123, 93)
    text(routes[0][0], 1616, y + 178, 39, white, 121)
    text(routes[0][1]+(routes.length>1?' ほか':''), 1852, y + 178, 42, '#ffb44f', 318)
  })
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  sheets.set(w, tex)
  return tex
}
const page = (i: number) => [5, 485, 1041][i]
const oxide = 0x4d4842,
  beam = 0x686254,
  alu = 0xb4b7b0,
  lip = 0x84837b
export function platform(b: Batch, stop: Stop, top: number) {
  const { span, r, back, uprights, bench } = stop,
    i = southStops.indexOf(stop)
  const x = span / 2
  const box = b.box.bind(b)
  // Folded roof, seams on top, gutter behind the beam and fluted soffit.
  box(0xa6a6a0, x, top - 0.061, 0, span, 0.104, 2 * r)
  for (const side of [-1, 1]) {
    box(beam, x, top - 0.085, side * (r - 0.041), span, 0.166, 0.082, metal)
    box(alu, x, top - 0.034, side * (r - 0.002), span, 0.026, 0.012, metal)
    box(beam, x + side * (x - 0.037), top - 0.083, 0, 0.077, 0.164, 2 * r - 0.087, metal)
  }
  for (let j = 0; j <= 8; j++) {
    const u = 0.106 + ((span - 0.212) * j) / 8
    box(lip, u, top - 0.008, 0, 0.026, 0.015, 2 * r - 0.118, metal)
  }
  for (let j = 0; j < 9; j++)
    box(
      j % 3 === 1 ? 0xe0ddd1 : 0xd9d6cd,
      x,
      top - 0.134,
      ((j - 4) * (2 * r - 0.183)) / 9,
      span - 0.146,
      0.047,
      (2 * r - 0.183) / 9 - 0.012,
    )
  const led = top - 0.244
  for (const u of uprights) {
    const H = top - 0.24
    box(beam, u, H / 2 - 0.008, back, 0.142, H + 0.024, 0.168, metal)
    box(oxide, u, 0.044, back, 0.204, 0.136, 0.236, metal)
    box(lip, u, 0.119, back, 0.182, 0.022, 0.201, metal)
    box(0x8c8981, u - 0.052, H * 0.509, back + 0.086, 0.014, H * 0.932, 0.005, metal)
    for (const sign of [-1, 1])
      for (const h of [0.174, H - 0.34, H - 0.218])
        box(alu, u + 0.046 * sign, h, back - 0.086, 0.023, 0.023, 0.015, metal)
    box(beam, u, top - 0.223, 0, 0.135, 0.132, 2 * r - 0.158, metal)
    b.rod(beam, [u, top - 0.583, back - 0.045], [u, top - 0.244, back - 0.624], 0.049, metal)
  }
  // Beam and drain to ground. Lights between the rafters.
  box(oxide, x, led, back, span - 0.156, 0.132, 0.155, metal)
  const drain = stop.drain
  b.pot(lip, drain, (top - 0.21) * 0.5, back, 0.035, top - 0.17, 1, metal)
  for (const y of [0.149, 1.52, top - 0.446]) box(oxide, drain - 0.037, y, back, 0.155, 0.038, 0.094, metal)
  for (const u of [x * 0.553, x * 1.445]) {
    box(alu, u, top - 0.195, -0.146, 1.17, 0.082, 0.197, metal)
    box(0xfff3dc, u, top - 0.242, -0.146, 1.086, 0.023, 0.139, streetLens)
  }
  // The printed service directory sits between uprights, both sides.
  const p = (uprights[0] + x) / 2
  box(oxide, p, 1.289, back, 0.862, 1.735, 0.101, metal)
  for (const h of [0.474, 2.097]) box(alu, p, h, back, x - uprights[0], 0.051, 0.087, metal)
  for (const side of [-1, 1]) {
    b.sign([page(i) + 1, 7, 458, 946], p, 1.291, back + side * 0.053, 0.787, 1.639, side > 0 ? 0 : Math.PI)
    for (const u of [p - 0.414, p + 0.414])
      box(alu, u, 1.296, back + side * 0.054, 0.019, 1.69, 0.009, metal)
  }
  // Three seats face out towards the street. Slats and retaining clips
  // share a pair of feet; a space for boarding remains clear at the west.
  for (const u of [bench - 0.544, bench + 0.544]) {
    box(oxide, u, 0.034, back - 0.25, 0.127, 0.087, 0.436, metal)
    box(beam, u, 0.216, back - 0.25, 0.087, 0.35, 0.136, metal)
    box(oxide, u, 0.36, back - 0.25, 0.079, 0.061, 0.461, metal)
  }
  for (const d of [-0.086, -0.39]) box(oxide, bench, 0.397, back + d, 1.504, 0.054, 0.061, metal)
  for (let j = -1; j <= 1; j++)
    for (let q = 0; q < 4; q++)
      box(
        j % 2 === 0 ? 0x87593f : 0x955d39,
        bench + 0.496 * j,
        0.443,
        back - 0.073 - 0.113 * q,
        0.482,
        0.045,
        0.103,
        wood,
      )
  for (let j = -1.5; j <= 1.5; j++) {
    const u = bench + j * 0.496
    for (const d of [-0.086, -0.39]) b.pot(beam, u, 0.513, back + d, 0.017, 0.245, 1, metal)
    b.rod(beam, [u, 0.634, back - 0.086], [u, 0.634, back - 0.39], 0.017, metal)
  }
  // Illuminated nameplate hanging from the front lip. The shorter
  // destination display above the rear bench faces approaching riders.
  const strip = 6 + 307 * i
  box(oxide, span * 0.75, top - 0.329, -r + 0.131, 1.707, 0.374, 0.146, metal)
  for (const side of [-1, 1])
    b.sign(
      [1545, strip + 1, 495, 102],
      span * 0.75,
      top - 0.329,
      -r + 0.131 + side * 0.076,
      1.632,
      0.326,
      side === 1 ? 0 : Math.PI,
    )
  box(oxide, bench, top - 0.472, back, 1.519, 0.359, 0.136, metal)
  for (const side of [-1, 1])
    b.sign(
      [1545, strip + 125, 495, 109],
      bench,
      top - 0.472,
      back + side * 0.071,
      1.48,
      0.323,
      side === 1 ? 0 : Math.PI,
    )
}
function flag(b: Batch, s: Stop) {
  const x = -0.494,
    d = -s.r + 0.348,
    i = southStops.indexOf(s)
  b.pot(0x595957, x, 0.059, d, 0.212, 0.147, 0.87, metal)
  b.pot(alu, x, 0.14, d, 0.12, 0.052, 0.79, metal)
  b.pot(oxide, x, 1.29, d, 0.051, 2.34, 1, metal)
  b.box(beam, x, 2.32, d, 0.14, 0.47, 0.634, metal)
  b.box(0xbcc3b7, x, 2.564, d, 0.164, 0.032, 0.663, metal)
  b.box(beam, x, 1.407, d, 0.116, 1.034, 0.53, metal)
  for (const k of [-1, 1]) {
    b.sign([1545, 7 + 307 * i, 495, 102], x + 0.072 * k, 2.361, d, 0.581, 0.133, (k * Math.PI) / 2)
    b.sign([1545, 131 + 307 * i, 495, 109], x + 0.072 * k, 2.204, d, 0.581, 0.133, (k * Math.PI) / 2)
    b.sign([page(i) + 1, 7, 458, 946], x + 0.061 * k, 1.407, d, 0.48, 0.983, (k * Math.PI) / 2)
  }
}
export function installStop(w: World, s: Stop) {
  const b = new Batch(0, w.mobile),
    y = elevation(...s.at(s.span / 2, 0))
  platform(b, s, s.height - y)
  flag(b, s)
  stopBounds(w, s)
  finish(w, b, 'Service wall/Azalea/' + s.no, s.a, s.yaw, y, boards(w)).castShadow = true
}
