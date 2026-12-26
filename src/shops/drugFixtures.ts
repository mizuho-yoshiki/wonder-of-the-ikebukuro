import { type Store, light, metal, satin, wrapper, enamel } from './mesh.ts'
import { bottledStock, footShade, packedRow, shelfBoard } from './fixtures.ts'
import { price, sleeve, stockList } from './packaging.ts'
import { banner, panel, sale } from './drugSigns.ts'

const iron = 0x7c7978,
  ice = 0xf8f6ed,
  ink = 0x222529,
  lemon = 0xfed21a
const assortments = [
  [27, 24, 25, 26],
  [30, 31, 29, 28],
  [35, 32, 33, 34],
  [26, 27, 24, 25],
  [29, 28, 30, 31],
  [34, 33, 32, 35],
]
const lineup = (i: number) => assortments[i % assortments.length]

// A placard clipped to a rail, with the ticket folded over the front lip.
// Body, edge and printed side use the same tilt, including from below.
function placard(s: Store, x: number, y: number, z: number, w: number, id: number, lean = 0) {
  const { goods: g, small: f } = s
  const h = w * 0.593
  const tint = id % 2 ? 0xffdc18 : 0xe82715
  const pitch = -0.109
  const dz = 0.003 * Math.cos(pitch)
  g.box(tint, x, y, z, w, h, 0.004, 0, lean, pitch)
  g.sign(
    sale(id),
    x + Math.sin(lean) * dz,
    y - 0.003 * Math.sin(pitch),
    z + Math.cos(lean) * dz,
    w - 0.003,
    h - 0.002,
    lean,
    pitch,
  )
  f.box(0xb2aba0, x, y + h / 2 + 0.008, z - 0.009, 0.039, 0.029, 0.023, metal)
  f.box(0x515054, x, y + h / 2 + 0.021, z - 0.026, 0.009, 0.009, 0.044, metal)
}

function bottles(s: Store, top: number, w: number, front: number, tags: number[], pump: boolean) {
  const count = Math.floor((w - 0.02) / 0.091)
  const pitch = (w - 0.022) / count
  shelfBoard(s.base, s.goods, 0, top, front, w, 0.331, false, false)
  for (let i = 0; i < count; i++) {
    const id = tags[Math.floor((i * tags.length) / count)]
    const x = (i + 0.5 - 0.5 * count) * pitch
    const z = front - 0.068 - s.random() ** 3 * 0.03
    const twist = (s.random() - 0.5) * 0.37
    const scale = pump ? 0.833 + 0.021 * (id % 3) : 0.842 + 0.028 * (id % 3)
    bottledStock(s, id, [x, top, z], scale, twist, true)
    if (pump) {
      const cap = top + 0.216 * scale
      s.small.pot(0xb4aba2, x, cap + 0.011, z, 0.009, 0.024, 1, metal, 7)
      s.small.box(id === 28 ? ink : ice, x + 0.009, cap + 0.027, z, 0.055, 0.01, 0.019, satin, twist)
    }
    // More bottles behind the front row. A simple cap is enough here.
    if (!s.goods.mobile && i % 3 !== 1) {
      s.goods.pot(stockList[id][2], x, top + 0.073, front - 0.207, 0.034, 0.146, 0.94, satin, 7)
      s.goods.pot(ice, x, top + 0.159, front - 0.207, 0.017, 0.028, 1, enamel, 6)
    }
    if (!i || id !== tags[Math.floor(((i - 1) * tags.length) / count)])
      s.small.sign(price(id), x, top - 0.022, front + 0.014, 0.083, 0.034, 0, 0, wrapper)
    footShade(s.small, 0xe8e4dc, [x, top, z], 0.106, 0.118)
  }
}

// Mobile steel carts, measured from the caster contact patch, not to a
// window sill. Local z = 0 is the outer edge of each shop opening.
export function drugCart(s: Store, w: number, h: number, id: number) {
  const { base: b, goods: g, small: f } = s
  const front = -0.097
  const deck = 0.267
  const rows = 6 + (id % 2)
  // Reserve headroom for the pumps before splitting the remaining bays.
  const gaps = Array.from({ length: rows }, (_, j) =>
    j === 2 ? 0.29 : j === rows - 1 ? 0.261 : (h - deck - 0.551) / (rows - 2),
  )
  const heights = gaps.map((_, j) => gaps.slice(0, j).reduce((sum, gap) => sum + gap, deck))
  const trim = [0xffd61f, 0x83c8ed, 0xf7f3ec, 0xffee7f][id % 4]
  for (const side of [-1, 1]) {
    const u = side * (w * 0.5 - 0.067)
    for (const z of [-0.189, -0.547]) {
      g.rod(ink, [u - 0.019, 0.117, z], [u + 0.019, 0.117, z], 0.055, satin, g.mobile ? 7 : 10)
      if (!f.mobile || z > -0.3)
        f.rod(iron, [u - 0.025, 0.117, z], [u + 0.025, 0.117, z], 0.025, metal, f.mobile ? 6 : 9)
      g.box(iron, u, 0.176, z, 0.031, 0.063, 0.084, metal)
    }
    b.box(iron, side * (w * 0.5 - 0.015), h * 0.5 + 0.088, -0.599, 0.034, h - 0.167, 0.045, metal)
    // Steel end panels carry small campaign posters facing the aisle.
    const sx = side * w * 0.5
    g.box(0xc1c1bb, sx - side * 0.012, h * 0.5 + 0.128, -0.305, 0.024, h - 0.229, 0.387, satin)
    g.box(iron, sx, h * 0.5 + 0.123, -0.487, 0.019, h - 0.242, 0.031, metal)
    const ny = h - 0.422 - ((id + (side > 0 ? 1 : 0)) % 3) * 0.048
    for (let j = 0; j < 2; j++) {
      g.sign(
        panel((id * 3 + j + (side < 0 ? 2 : 0)) % 6),
        sx + side * 0.004,
        ny - j * 0.533,
        -0.299,
        0.299,
        0.4,
        (side * Math.PI) / 2,
      )
      f.box(ink, sx + side * 0.006, ny - j * 0.533 + 0.21, -0.296, 0.011, 0.013, 0.314, metal)
    }
    for (let i = 0; i < rows; i++) {
      const cy = heights[i] + 0.049
      g.box(iron, side * (w * 0.5 - 0.017), cy, -0.304, 0.014, 0.012, 0.411, metal)
    }
  }
  b.box(iron, 0, 0.222, -0.365, w, 0.056, 0.536, metal)
  b.box(0x726d66, 0, h * 0.5 + 0.112, -0.451, w - 0.039, h - 0.218, 0.058)
  b.box(0xbbbab2, 0, h * 0.5 + 0.112, -0.59, w - 0.039, h - 0.218, 0.026)
  // The aisle sees the reverse of the rolling display. A flat metal back
  // with a cross member carries a different product poster on each run.
  g.sign(panel([2, 0, 3, 1, 4, 2][id % 6]), 0, h - 0.513, -0.606, 0.456, 0.573, Math.PI)
  for (const y of [0.278, h - 0.083]) g.box(iron, 0, y, -0.617, w, 0.036, 0.038, metal)
  for (let j = 0; j < rows; j++) {
    const y = heights[j],
      gap = gaps[j]
    const pump = j === 2
    const wash = j === rows - 1
    const tags = pump ? lineup(1 + 3 * (id % 2)) : wash ? lineup(3 * ((id + 1) % 2)) : lineup(id * 2 + j)
    const inner = w - 0.046
    if (pump || wash) bottles(s, y, inner, front, tags, pump)
    else
      packedRow(s, {
        x: 0,
        top: y,
        front,
        width: inner,
        depth: 0.316,
        height: gap - 0.064,
        pitch: j % 2 ? 0.071 : 0.093,
        labels: tags,
        seed: id * 12 + j,
      })
    // One clip per row at most. Alternate sections so adjacent cards
    // don't hide every facing of the same product.
    const pos = j % 2 ? 1 : -1
    if ((j + id) % 3 !== 2) {
      const at = j === 0 ? 0 : pos * inner * 0.261
      const run = (id * 12 + j) % 2 ? 3 : 2
      const count = Math.floor((inner - 0.02) / (j % 2 ? 0.071 : 0.093))
      const cell = Math.max(0, Math.floor((0.5 + at / inner) * count))
      const index =
        pump || wash
          ? Math.min(3, Math.floor((0.5 + at / inner) * 4))
          : (Math.floor(cell / run) + id * 12 + j) % 4
      placard(s, at, y - 0.069, -0.049, j === 0 ? 0.236 : 0.185, tags[index], 0.079 * pos)
    }
    if ((j + id) % 4 === 1 && j > 0) {
      // Folded sale tag on the outside rail. Avoid masking the main card.
      const x = -pos * (inner * 0.32)
      g.sign(panel((id + j) % 2 ? 4 : 0), x, y - 0.093, -0.038, 0.121, 0.161, pos * 0.11)
      g.box(iron, x, y - 0.019, -0.042, 0.13, 0.012, 0.033, metal, pos * 0.11)
    }
    if (j % 2 === 0) g.box(trim, 0, y - 0.043, front + 0.016, inner, 0.012, 0.009, satin)
  }
  b.box(iron, 0, h + 0.019, -0.348, w, 0.042, 0.519, metal)
  g.box(trim, 0, h + 0.02, -0.087, w - 0.013, 0.045, 0.01, satin)
  if (id === 1 || id === 4) {
    g.box(iron, 0, h + 0.154, -0.19, 0.516, 0.257, 0.026, metal)
    g.sign(sale(id === 1 ? 25 : 34), 0, h + 0.154, -0.173, 0.506, 0.249)
  } else {
    const key = [1, 3, 2, 4, 0, 2][id % 6]
    for (const sign of [-1, 1]) {
      const u = sign * 0.18
      g.box(ink, u, h + 0.11, -0.402, 0.012, 0.2, 0.016)
      g.sign(panel((key + (sign > 0 ? 1 : 0)) % 6), u, h + 0.228, -0.378, 0.271, 0.347)
      g.box(ice, u, h + 0.226, -0.393, 0.278, 0.353, 0.01)
    }
  }
}

// Deep runs are only visible between shelves. Use a solid row with
// individually printed fronts, saving the full boxes for reachable shelves.
function backRow(s: Store, w: number, y: number, h: number, labels: number[], seed: number) {
  const { base: b, goods: g } = s
  const count = Math.floor(w / (s.base.mobile ? 0.119 : 0.096))
  const dx = w / count
  b.box(ice, 0, y - 0.019, -0.188, w, 0.038, 0.342)
  b.box(0xb1aba2, 0, y + h * 0.5, -0.203, w - 0.006, h, 0.276)
  g.box(seed % 3 ? 0xfff1c2 : lemon, 0, y - 0.017, -0.01, w, 0.03, 0.016, satin)
  for (let i = 0; i < count; i++) {
    const group = Math.floor(i / (seed % 2 ? 3 : 4))
    const k = labels[(group + seed) % 4]
    const x = (i + 0.5 - count * 0.5) * dx
    g.sign(sleeve(k), x, y + h / 2, -0.06, dx - 0.004, h, 0, 0, wrapper)
    if (i % 4 === 0 && !g.mobile) g.sign(price(k), x, y - 0.017, 0.001, 0.084, 0.03, 0, 0, wrapper)
  }
}
// End caps and receding runs share a datum with the walkable threshold.
// A low bargain bin is used where the rear stair should be visible.
export function drugRack(s: Store, w: number, h: number, index: number, showPrices = true) {
  const { base: b, goods: g } = s
  b.box(0x585b5b, 0, 0.126, -0.192, w, 0.13, 0.372)
  b.box(0x928e80, 0, h * 0.5 + 0.089, -0.368, w - 0.013, h - 0.162, 0.041)
  const rows = Math.round((h - 0.198) / 0.241)
  const gap = (h - 0.198) / rows
  for (let j = 0; j < rows; j++) {
    const y = 0.207 + j * gap,
      seed = j + index * 5
    const labels = lineup(seed)
    const pitch = (j + index) % 3 === 1 ? 0.076 : 0.095
    if (!showPrices) backRow(s, w - 0.046, y, gap - 0.067, labels, seed)
    else
      packedRow(s, {
        x: 0,
        top: y,
        front: -0.032,
        width: w - 0.046,
        depth: 0.322,
        height: gap - 0.056,
        pitch,
        seed,
        labels,
      })
    if (showPrices && j % 2 === index % 2) {
      const run = seed % 2 ? 3 : 2,
        count = Math.floor((w - 0.066) / pitch)
      const spot = Math.floor(count * ((j + index) % 3 === 0 ? 0.24 : 0.68))
      const u = ((spot + 0.5) / count - 0.5) * (w - 0.063)
      placard(s, u, y - 0.085, 0.017, 0.235, labels[(Math.floor(spot / run) + seed) % 4])
    }
  }
  for (const side of [-1, 1])
    b.box(ice, side * (w / 2 - 0.011), h * 0.5 + 0.082, -0.196, 0.022, h - 0.15, 0.358, metal)
  b.box(ice, 0, h, -0.186, w, 0.055, 0.373, satin)
  if (h > 1.51) {
    g.box(0xfff2c3, 0, h - 0.04, -0.052, w - 0.061, 0.017, 0.059, light)
    g.box(index % 2 ? lemon : 0xd53527, 0, h + 0.029, 0.004, w, 0.064, 0.028, satin)
  }
}

export function hangingBanner(s: Store, x: number, w: number, id: number) {
  const { base: b, goods: g } = s
  const h = id ? 0.592 : 0.642
  const y = 2.921 - h / 2
  // Shallow ripples are actual geometry under the metal guide rail.
  const strips = 16,
    [left, top, W, H] = banner(id)
  const at = (n: number) => 0.064 + 0.011 * Math.sin(1.57 * n + id) + 0.009 * Math.cos(n * 2.686)
  for (let j = 0; j < strips; j++) {
    const span = w / strips,
      rise = at(j + 1) - at(j)
    const angle = -Math.atan2(rise, span)
    const u = x - w * 0.5 + span * (0.5 + j),
      d = (at(j) + at(j + 1)) * 0.5
    b.sign(
      [left + ((W - 4) * j) / strips, top, (W - 4) / strips + 4, H],
      u,
      y,
      d,
      Math.hypot(span, rise) + 0.0006,
      h,
      angle,
    )
    b.box(0xffde58, u, y, d - 0.013, Math.hypot(span, rise), h, 0.009, 0, angle)
  }
  g.box(ice, x, y - h / 2, 0.063, w + 0.012, 0.014, 0.046, metal)
  g.box(iron, x, y + h / 2, 0.061, w + 0.05, 0.049, 0.053, metal)
}
