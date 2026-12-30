import { type Store, wood, metal, light, stainless, menuInk, enamel } from './mesh.ts'
import { bottle, bottledStock, fillShelf, footShade, prototypeMesh as part } from './fixtures.ts'
import { dish } from './diningArt.ts'
import { placard } from './serviceware.ts'
import { ticket } from './hours.ts'

const honey = 0xe1a357,
  oak = 0x805134,
  brass = 0xc49b5a,
  black = 0x262427,
  cream = 0xffedd1,
  steel = 0xb7b7b3

function loaf(s: Store, x: number, top: number, z: number, recipe: number) {
  const { goods: g, small: d } = s
  const color = [0xc2712d, 0x974824, 0xe09b41, 0xb46224][recipe] + (s.random() > 0.45 ? 0xa0602 : 0)
  const yaw = (s.random() - 0.5) * 0.117
  const scales: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ] = [
    [2.46, 1.371, 1.296],
    [1.25, 1.827, 2.316],
    [0.91, 1.016, 1.065],
    [0.747, 1.025, 1.419],
  ]
  const [w, h, b] = scales[recipe]
  s.fixture(x, z, yaw, () => {
    footShade(d, 0x97633d, [0, top, 0], 0.18 * w, 0.094 * b, wood)
    g.add(part('Batard'), color, [0, top, 0], [w, h, b], 0)
    if (recipe < 2) {
      for (const t of [-1, 0, 1]) {
        // Scored crust follows the changing crown of the baton.
        const q = t * w * 0.039
        const y = top + h * (0.062 - 0.01 * t * t)
        d.oval(0xf8ca82, q, y, 0, 0.015 * w, 0.005, 0.02 * b, -t * 0.156, -0.481, 0, true)
        d.oval(
          0xe8b267,
          q - 0.003,
          y + 0.003,
          0,
          0.009 * w,
          0.003,
          0.016 * b,
          -t * 0.156,
          -0.496,
          0,
          true,
        )
      }
    } else if (recipe === 2) {
      for (const i of [-1, 1])
        d.rod(0xf1b965, [i * 0.032, top + 0.044, -0.027], [i * 0.027, top + 0.056, 0.013], 0.01, 0, 6)
      for (let i = 0; i < 3; i++)
        d.box(
          cream,
          s.random() * 0.031 - 0.012,
          top + 0.062,
          s.random() * 0.014 - 0.007,
          0.004,
          0.003,
          0.004,
        )
    } else
      for (let i = 0; i < 7; i++)
        d.pot(
          i % 2 ? 0x4a2811 : 0xa98441,
          0.014 * Math.sin(i * 2.52),
          top + 0.063,
          0.01 * Math.cos(i * 2.52),
          0.003,
          0.003,
          1,
          0,
          4,
        )
  })
}

function breadRack(s: Store, x: number, z: number, span: number) {
  const { base: b, goods: g, small: d } = s
  const glass = x < 0
  const center = glass ? 0.544 : 0.529
  b.box(oak, x, center, z, span, 0.937, 0.682, wood)
  b.box(0x56311f, x, 0.15, z + 0.027, span + 0.026, 0.168, 0.665, wood)
  b.box(0xd3a578, x, 0.938, z + 0.011, span + 0.046, 0.122, 0.722, wood)
  for (const sign of [-1, 1]) {
    const u = x + 0.532 * sign
    g.box(0x674226, u, 0.576, z + 0.323, 1.04, 0.649, 0.058, wood)
    g.box(0x976744, u, 0.579, z + 0.343, 0.938, 0.542, 0.024, wood)
    d.box(brass, u, 0.782, z + 0.377, 0.194, 0.031, 0.042, metal)
  }
  const width = span - 0.026
  const levels = glass ? [1.039, 1.397] : [1.03, 1.359, 1.716]
  for (let k = 0; k < levels.length; k++) {
    const top = levels[k]
    b.box(oak, x, top - 0.024, z, width, 0.048, 0.692, wood)
    g.box(cream, x, top, z, width - 0.042, 0.013, 0.648, 0)
    g.box(brass, x, top - 0.025, z + 0.351, width, 0.024, 0.012, metal)
    for (const side of [-1, 1]) {
      const u = x + side * 0.53
      const id = (2 * k + (side > 0 ? 1 : 0) + (glass ? 2 : 0)) % 4
      g.box(0xa6632f, u, top + 0.033, z, 1.031, 0.061, 0.578, wood)
      d.box(0xe6bf87, u, top + 0.063, z, 1.012, 0.011, 0.56, wood)
      for (const a of [-1, 1]) {
        g.box(honey, u + 0.508 * a, top + 0.059, z, 0.021, 0.073, 0.585, wood)
        g.box(honey, u, top + 0.047, z + 0.284 * a, 1.014, 0.067, 0.02, wood)
      }
      // Open shelf next to the door. A separate run of tongs and
      // nested trays is fitted here, within a customer's reach.
      if (!glass && k === 0 && side < 0) continue
      const cols = [2, 4, 5, 6][id]
      const rows = id === 1 || s.world.mobile ? 2 : 3
      for (let r = 0; r < rows; r++)
        for (let j = 0; j < cols; j++) {
          if ((j + cols * r + 3 * k + (x > 0 ? 6 : 0)) % 11 === 5) continue
          const dx = (j + 0.5 - cols * 0.5) * (0.974 / cols)
          const dz = ((r + 0.5 - rows * 0.5) * 0.515) / rows
          loaf(s, u + dx, top + 0.069, z + dz, id)
        }
      const px = u + side * 0.116
      g.box(brass, px, top + 0.033, z + 0.31, 0.014, 0.066, 0.039, metal)
      g.box(0x674327, px, top + 0.048, z + 0.332, 0.411, 0.099, 0.021, wood)
      g.sign(dish('bakery', id), px, top + 0.049, z + 0.345, 0.394, 0.073, 0, 0, menuInk)
    }
    if (glass) s.casePane(x, top + 0.155, z + 0.37, width, 0.314)
    g.box(0xffda95, x, top + 0.266, z + 0.27, width - 0.063, 0.015, 0.048, light)
  }
  const top = levels.at(-1)! + 0.309
  for (const k of [-1, 1]) {
    b.box(black, x + k * width * 0.493, (1 + top) * 0.5, z - 0.298, 0.039, top - 1, 0.057, metal)
    g.box(steel, x + k * width * 0.493, (1 + top) * 0.5, z + 0.354, 0.022, top - 1, 0.023, metal)
    if (glass) s.casePane(x + k * width * 0.499, (1 + top) * 0.5, z, 0.689, top - 1, (k * Math.PI) / 2)
  }
  b.box(oak, x, top, z + 0.012, width + 0.026, 0.058, 0.714, wood)
}
export function bakehouse(s: Store) {
  const { base: b, goods: g, small: d } = s
  for (const x of [-1.873, 1.873]) breadRack(s, x, -0.858, 2.214)
  // A bank of glass-fronted ovens under red enamel lamps. Two frame
  // uprights and a stack of baking sheets are visible through the door.
  b.box(0x65482d, 0, 0.441, -3.297, 5.943, 0.742, 0.446, wood)
  b.box(steel, 0, 0.811, -3.271, 5.962, 0.059, 0.471, stainless)
  b.box(black, -1.302, 1.594, -3.313, 2.839, 1.516, 0.421)
  for (let i = 0; i < 3; i++) {
    const y = 1.096 + i * 0.483
    b.box(0x8f8e8b, -1.312, y, -3.101, 2.69, 0.441, 0.113, metal)
    b.box(black, -1.561, y, -3.041, 2.017, 0.285, 0.027)
    g.box(i === 1 ? 0x442719 : 0x251a12, -1.562, y, -3.027, 1.936, 0.241, 0.012)
    g.box(0xab6742, -1.587, y - 0.079, -3.017, 1.833, 0.033, 0.013, metal)
    g.box(steel, -1.564, y + 0.131, -2.991, 1.729, 0.019, 0.071, stainless)
    g.box(black, -0.229, y, -3.041, 0.311, 0.306, 0.033)
    g.box(0xd67328, -0.229, y + 0.074, -3.023, 0.226, 0.067, 0.01, light)
    for (const side of [-1, 1])
      d.rod(
        steel,
        [-0.229 + side * 0.073, y - 0.055, -3.03],
        [-0.229 + side * 0.073, y - 0.055, -2.957],
        0.045,
        metal,
        10,
      )
  }
  placard(s, 'bakery', 0.876, 1.806, -3.508, 1.053)
  for (let i = 0; i < 5; i++) {
    const y = 0.884 + i * 0.294
    b.box(steel, 2.214, y, -3.267, 1.295, 0.038, 0.453, metal)
    g.box(0x5b5047, 2.213, y + 0.034, -3.069, 1.253, 0.057, 0.023)
    for (let j = 0; j < (i === 2 ? 1 : 4); j++)
      loaf(s, 1.772 + j * 0.287, y + 0.02, -3.245, ((i + (j % 2)) % 3) + 1)
  }
  for (const a of [-1, 1]) g.box(steel, 2.214 + 0.656 * a, 1.572, -3.267, 0.042, 1.451, 0.446, metal)
  // The trays and tongs are now at the entrance. Keep this side
  // clear for the paper stock and bag sealer beside the till.
  for (let j = 0; j < 8; j++)
    g.box(0xd6ac73, 0.867, 1.235, -2.126 + j * 0.031, 0.232, 0.246, 0.023, 0, 0, 0.123)
}

export function cellar(s: Store) {
  const { base: b, goods: g, small: d } = s
  // The window bar sits behind the sliding door's travel. An open
  // section of the bar is left between the two short rows of bottles.
  const x = -2.046
  b.box(oak, x, 0.611, -0.785, 1.879, 1.074, 0.365, wood)
  b.box(0xbc7746, x, 1.162, -0.793, 2.009, 0.095, 0.481, wood)
  for (let j = -7; j <= 7; j++) g.box(0x553521, x + 0.124 * j, 0.591, -0.59, 0.106, 0.912, 0.033, wood)
  g.box(brass, x, 0.151, -0.604, 1.934, 0.079, 0.117, metal)
  for (let i = 0; i < 8; i++) {
    const u = x + (i - 3.5) * 0.14 + (i < 4 ? -0.301 : 0.301)
    bottle(
      g,
      (1 + Math.floor(i * 1.72)) % 6,
      [u, 1.211, -0.757 + 0.045 * Math.sin(i)],
      i % 3 === 0 ? 1 : 0.789,
      0.289 * Math.cos(i * 0.882),
    )
  }
  for (const j of [-1, 1]) {
    const p = x + j * 0.174
    g.add(part('Chalice'), 0xd6ddce, [p, 1.212, -0.736], [1.03, 1.07, 1.03], enamel)
    d.pot(0x938571, p, 1.221, -0.738, 0.042, 0.005, 1, metal)
    g.rod(brass, [x + j * 0.746, 0.282, -0.944], [x + j * 0.746, 0.282, -1.136], 0.026, metal)
  }
  g.rod(brass, [x - 0.858, 0.282, -1.136], [x + 0.858, 0.282, -1.136], 0.027, metal)
  // Glazed cupboard on the opposite side. Price labels stay coupled
  // to the SKU. The bottom row is set back behind the crates.
  const p = 1.869
  b.box(black, p, 0.266, -0.814, 2.166, 0.386, 0.434, wood)
  for (const a of [-1, 1]) b.box(oak, p + 1.101 * a, 1.177, -0.812, 0.066, 2.219, 0.474, wood)
  for (let k = 0; k < 4; k++) {
    // Keep the top caps below the light. Refill from the aisle behind the case.
    const top = 0.497 + k * 0.428
    const count = s.world.mobile ? 11 : 14
    const labels = [k, (k + 3) % 6, (k + 1) % 6, (k + 2) % 6, 5]
    const span = 2.139
    const pitch = (span - 0.034) / count
    const front = -0.59
    const depth = 0.441
    const rear = front - depth
    fillShelf(s, {
      x: p,
      top,
      front,
      width: span,
      count,
      labels,
      seed: 52 + k,
      depth,
      timber: true,
    })
    b.box(oak, p, top + 0.035, rear + 0.012, span, 0.07, 0.024, wood)
    g.box(brass, p, top + 0.068, rear + 0.012, span, 0.009, 0.026, metal)
    // One price for each pair of facings. Keep the last bottles of a
    // slow seller on display, add a third row only for high-turnover sake.
    for (let j = 0; j < count; j++) {
      const pair = Math.floor(j / 2)
      const item = labels[pair % labels.length]
      const stock = (pair * 3 + k * 2 + (j % 2)) % 7
      if (stock === 0 || stock === 4) continue
      const x = p + (j + 0.5 - count / 2) * pitch
      const yaw = (stock - 3) * 0.037
      bottledStock(s, item, [x, top, rear + 0.195], 1, yaw, true)
      if (stock === 2 || stock === 5) bottledStock(s, item, [x, top, rear + 0.084], 1, -yaw, true)
    }
  }
  b.box(oak, p, 2.246, -0.79, 2.213, 0.106, 0.452, wood)
  b.box(0xffd783, p, 2.179, -0.721, 2.097, 0.025, 0.15, light)
  s.casePane(p, 1.32, -0.548, 2.152, 1.731)
  for (const side of [-1, 1]) {
    const u = p + side * 0.534
    b.box(0x572724, u, 0.273, -0.392, 0.873, 0.332, 0.295, wood)
    for (let j = 0; j < 5; j++) {
      const a = u + 0.151 * (j - 2)
      bottle(
        g,
        (j + (side === 1 ? 1 : 4)) % 6,
        [a, 0.436, -0.398],
        0.762 + 0.209 * s.random(),
        s.random() * 0.251 - 0.136,
        true,
      )
    }
    b.box(0xa37746, u, 0.531, -0.253, 0.88, 0.262, 0.044, wood)
    d.box(brass, u, 0.623, -0.229, 0.847, 0.012, 0.007, metal)
    g.sign(ticket(9 + side), u, 0.51, -0.228, 0.234, 0.108)
    for (const k of [-1, 1]) g.box(oak, u + k * 0.438, 0.367, -0.421, 0.029, 0.592, 0.362, wood)
  }
  // Keep the passage behind the checkout free, with the preparation
  // glasses upside down on the shelf to the left of the counter.
  b.box(0x433025, 0, 1.31, -3.496, 5.791, 2.493, 0.112, wood)
  for (let k = 0; k < 4; k++) {
    const y = 0.586 + k * 0.457
    b.box(oak, 0, y - 0.036, -3.279, 5.794, 0.072, 0.41, wood)
    // Five under-shelf lamps, one per four bottle spaces. A single 5.68 m
    // strip produced grazing triangles thinner than a pixel across the
    // street, leaking bright specks through nearer façades in SwiftShader.
    for (let j = -2; j <= 2; j++)
      g.box(0xe1a045, j * 1.138, y - 0.081, -3.104, 1.132, 0.018, 0.057, light)
    for (let i = 0; i < 20; i++) {
      const u = (i - 9.5) * 0.278
      if (i < 6 && k === 1) {
        g.add(part('Chalice'), 0xb9bbc2, [u, y + 0.183, -3.18], [1, 0.979, 1], enamel, [0, 0, Math.PI])
      } else {
        const z = -3.207 + Math.sin(i) * 0.034
        bottle(g, (i + 4 * k) % 6, [u, y, z], 0.789 + 0.209 * s.random(), s.random() * 0.6 - 0.28, true)
      }
    }
  }
}
