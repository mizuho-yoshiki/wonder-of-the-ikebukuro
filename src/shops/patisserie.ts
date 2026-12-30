import { type Store, type Batch, wood, metal, enamel, light, satin, menuInk } from './mesh.ts'
import { dish } from './diningArt.ts'
import { footShade, prototypeMesh as part } from './fixtures.ts'
import { heading } from './lettering.ts'
// Original confections. The two lower shelves hold portions, the upper
// level whole cakes. The price is always from the recipe in diningArt.
const vanilla = 0xffeed2,
  sponge = 0xe2a764,
  crust = 0xb46527,
  berry = 0xc72e31,
  cocoa = 0x52251e,
  gilt = 0xc5a364,
  brass = 0x805331,
  green = 0x1a403b,
  black = 0x242528
function strawberry(b: Batch, x: number, h: number, z: number, r: number) {
  b.oval(berry, x, h + r * 0.947, z, r, r * 1.23, r * 0.952, 0.21, 0, enamel, true)
  b.pot(0x638842, x, h + r * 1.982, z, r * 0.433, r * 0.133, 1.421, 0, 5)
}
function tart(s: Store, x: number, h: number, z: number, r: number, tone: number) {
  const { goods: g, small: d } = s
  g.pot(crust, x, h + 0.021, z, r * 0.903, 0.042, 1.119, 0, 14)
  g.pot(vanilla, x, h + 0.046, z, r * 0.95, 0.012, 1, enamel, 16)
  const n = r > 0.1 ? 10 : 5
  for (let j = 0; j < n; j++) {
    const t = (j * Math.PI * 2) / n
    const a = x + Math.sin(t) * r * 0.694,
      b = z + Math.cos(t) * r * 0.694
    if (j % 2) d.oval(tone, a, h + 0.067, b, 0.021, 0.018, 0.022, t * 0.03, 0.5, enamel, true)
    else strawberry(d, a, h + 0.055, b, 0.02)
    if (n === 10)
      d.oval(
        j % 2 ? 0x512139 : 0x64394b,
        x + r * 0.437 * Math.sin(t),
        h + 0.067,
        z + r * 0.437 * Math.cos(t),
        0.013,
        0.012,
        0.014,
      )
  }
  g.pot(vanilla, x, h + 0.071, z, r * 0.37, 0.045, 0.36, enamel, 7)
  d.box(cocoa, x - 0.021, h + 0.1, z, 0.057, 0.037, 0.005, 0, 0.306, -0.293)
}
function portions(s: Store, id: number, x: number, h: number, z: number, j: number) {
  const { goods: g, small: d } = s
  g.pot(gilt, x, h + 0.003, z, 0.079, 0.007, 1, metal, 12)
  h += 0.007
  if (id === 0) tart(s, x, h, z, 0.067, j % 3 ? sponge : 0xa3aa39)
  if (id === 1) {
    g.pot(sponge, x, h + 0.014, z, 0.059, 0.029, 1, 0, 14)
    g.pot(vanilla, x, h + 0.057, z, 0.058, 0.06, 1, enamel, 14)
    d.pot(0xfffcdf, x, h + 0.091, z, 0.059, 0.012, 0.992, 0, 14)
    d.oval(0xaa1324, x + 0.016, h + 0.098, z, 0.031, 0.005, 0.039)
    strawberry(d, x - 0.018, h + 0.099, z - 0.008, 0.016)
  }
  if (id === 2) {
    g.box(cocoa, x, h + 0.032, z, 0.088, 0.063, 0.103)
    for (let i = 1; i < 4; i++)
      d.box(i === 2 ? 0xd1a17b : 0xdfb28f, x, h + i * 0.015, z, 0.089, 0.004, 0.104)
    d.box(0x381912, x, h + 0.066, z, 0.091, 0.009, 0.105, enamel)
    d.rod(gilt, [x - 0.025, h + 0.072, z + 0.027], [x + 0.029, h + 0.072, z - 0.027], 0.002, metal)
    d.box(0xd3a06d, x - 0.017, h + 0.088, z, 0.041, 0.023, 0.004, metal, 0.267, -0.454)
  }
  if (id === 3) {
    g.oval(0xbd6626, x, h + 0.037, z, 0.064, 0.041, 0.063, 0, 0.37, 0, true)
    d.pot(vanilla, x, h + 0.066, z, 0.057, 0.029, 0.789, 0, 11)
    g.oval(0xe7a049, x - 0.004, h + 0.092, z, 0.063, 0.028, 0.065, -0.123, j * 0.232, 0, true)
    for (let k = 0; k < 3; k++) d.oval(0xf8d19b, x - 0.02 + k * 0.017, h + 0.118, z, 0.013, 0.003, 0.012)
  }
}
// Four trays of individually boxed cakes, with a folded name card
// standing on the actual front lip. No stock touches the cabinet glass.
function displayCase(s: Store, x: number, span: number) {
  const { base: b, goods: g, small: d } = s
  const z = -1.332
  b.box(0x33302e, x, 0.156, z, span - 0.059, 0.175, 0.663, metal)
  b.box(green, x, 0.403, z, span, 0.328, 0.723, wood)
  for (const h of [0.249, 0.56, 1.492]) b.box(gilt, x, h, z + 0.012, span + 0.032, 0.026, 0.765, metal)
  for (const k of [-1, 1]) {
    const u = x + k * (span * 0.5 - 0.025)
    b.box(green, u, 1.011, z - 0.338, 0.044, 0.956, 0.092, wood)
    b.box(brass, u, 1.011, z + 0.368, 0.026, 0.974, 0.028, metal)
    s.casePane(u, 1.026, z, 0.74, 0.946, k * Math.PI * 0.5)
  }
  b.box(0x34281c, x, 1.473, z, span, 0.046, 0.787, wood)
  b.box(gilt, x, 1.452, z + 0.394, span, 0.018, 0.012, metal)
  s.casePane(x, 1.026, z + 0.367, span - 0.034, 0.894)
  for (let i = -7; i <= 7; i++) d.box(0x151919, x + 0.031 * i, 0.332, z + 0.364, 0.018, 0.097, 0.008)
  for (const t of [-1, 1]) {
    const u = x + span * 0.296 * t
    for (let i = 0; i < 2; i++)
      g.box(brass, u, 0.293 + i * 0.183, z + 0.367, span * 0.306, 0.015, 0.011, metal)
    for (const side of [-1, 1])
      g.box(brass, u + side * span * 0.153, 0.384, z + 0.367, 0.014, 0.196, 0.011, metal)
  }
  const pitch = (span - 0.073) * 0.25
  for (let j = 0; j < 3; j++) {
    const top = 0.632 + 0.267 * j
    b.box(0xb69c78, x, top - 0.019, z, span - 0.046, 0.037, 0.713, metal)
    g.box(vanilla, x, top - 0.019, z + 0.358, span - 0.052, 0.012, 0.015, enamel)
    g.box(0xffe3b4, x, top + (j === 2 ? 0.262 : 0.214), z + 0.315, span - 0.065, 0.016, 0.037, light)
    for (let k = 0; k < 4; k++) {
      const u = x + pitch * (k - 1.5)
      g.box(0xf4ece2, u, top + 0.006, z, pitch - 0.027, 0.012, 0.641)
      g.box(gilt, u, top + 0.016, z + 0.31, pitch - 0.028, 0.019, 0.012, metal)
      const h = top + 0.012
      if (j === 2) {
        g.add(part('Sideplate'), vanilla, [u, h, z], [1.86, 1.277, 1.86], enamel)
        if (k % 2 === 0) tart(s, u, h + 0.019, z, 0.156, k === 2 ? 0xe9a73c : 0x9ca230)
        else {
          const c = k === 1 ? vanilla : cocoa
          g.pot(c, u, h + 0.069, z, 0.146, 0.106, 1, enamel, 24)
          for (let n = 0; n < 8; n++) {
            const a = (n * Math.PI) / 4
            const p = u + 0.116 * Math.cos(a),
              q = z + 0.116 * Math.sin(a)
            if (n % 2 === 0) strawberry(d, p, h + 0.123, q, 0.021)
            else d.pot(c, p, h + 0.137, q, 0.024, 0.03, 0.352, enamel)
          }
          g.pot(k === 1 ? 0x80241f : 0x3e1712, u, h + 0.126, z, 0.068, 0.011, 1, enamel)
        }
        continue
      }
      const id = j ? 3 - k : k
      const count = s.world.mobile ? 2 : 3
      for (let m = 0; m < count; m++)
        for (let r = 0; r < 2; r++) {
          if ((k * 5 + j * 11 + m + r * 3) % 13 === 5) continue
          const u1 = u + (m - (count - 1) * 0.5) * 0.172
          portions(s, id, u1, h, z + 0.119 - r * 0.229 + s.random() * 0.017, m + k * 2)
        }
      g.box(brass, u, top + 0.026, z + 0.256, 0.022, 0.029, 0.04, metal)
      g.box(black, u, top + 0.064, z + 0.264, 0.324, 0.071, 0.016)
      g.sign(dish('patisserie', id), u, top + 0.063, z + 0.273, 0.311, 0.055, 0, 0, menuInk)
    }
  }
}
function wrap(s: Store, x: number, h: number, z: number, color: number, w: number, ribbon: number) {
  const { goods: g, small: d } = s
  g.box(color, x, h + 0.079, z, w, 0.157, 0.218)
  g.box(color, x, h + 0.146, z, w + 0.014, 0.037, 0.231)
  d.box(ribbon, x - 0.047, h + 0.082, z, 0.031, 0.164, 0.233, satin)
  d.box(ribbon, x - 0.047, h + 0.168, z, 0.033, 0.007, 0.229, satin)
  d.box(ribbon, x, h + 0.087, z + 0.112, w, 0.023, 0.005, satin)
  for (const a of [-1, 1])
    d.oval(ribbon, x - 0.047 + a * 0.019, h + 0.177, z, 0.022, 0.008, 0.013, a * 0.384, 0.23, satin)
  d.box(0xf5e9bf, x + 0.047, h + 0.123, z + 0.112, 0.077, 0.029, 0.006)
}

export function pastry(s: Store, x: number, width: number) {
  const { base: b, goods: g, small: d } = s
  const p = x - width * 0.5
  displayCase(s, x + 0.361, width - 0.724)
  // Flush counter with a short wrapping return, out of the door track.
  const u = p + 0.333
  b.box(0x183931, u, 0.539, -1.339, 0.66, 0.938, 0.647, wood)
  b.box(0xefe6d5, u, 1.049, -1.332, 0.703, 0.082, 0.746, enamel)
  g.box(black, u, 1.122, -1.346, 0.331, 0.061, 0.277)
  g.box(0x343933, u, 1.271, -1.376, 0.357, 0.269, 0.048, metal, 0, -0.198)
  d.box(0x56746b, u, 1.273, -1.351, 0.322, 0.212, 0.028, 0, 0, -0.198)
  for (let k = 0; k < 3; k++)
    d.box(gilt, u + 0.039, 1.239 + 0.024 * k, -1.326 - 0.004 * k, 0.112, 0.006, 0.003)
  g.box(0x634b39, u, 1.096, -1.096, 0.224, 0.011, 0.131, wood)
  for (const dir of [-1, 1]) d.box(gilt, u, 1.103, -1.096 + 0.062 * dir, 0.224, 0.012, 0.007, metal)
  b.box(0xf3e4ce, 0.774, 0.517, -3.034, 3.864, 0.898, 0.492, wood)
  b.box(brass, 0.774, 0.989, -3.023, 3.925, 0.049, 0.541, metal)
  for (let j = 0; j < 5; j++) {
    const m = 0.774 + 0.752 * (j - 2)
    g.box(0xebceaf, m, 0.541, -2.779, 0.701, 0.743, 0.037, wood)
    d.box(gilt, m, 0.831, -2.743, 0.159, 0.02, 0.054, metal)
  }
  b.box(green, 1.136, 1.805, -3.235, 3.033, 1.531, 0.121, wood)
  for (const i of [-1, 0, 1]) b.box(brown, 1.136 + 1.463 * i, 1.834, -3.112, 0.064, 1.574, 0.339, wood)
  for (let j = 0; j < 3; j++) {
    const top = 1.111 + j * 0.454
    b.box(0x91633e, 1.123, top - 0.025, -3.079, 3.039, 0.049, 0.337, wood)
    g.box(0xffd590, 1.129, top - 0.058, -2.927, 3.013, 0.021, 0.016, light)
    for (let k = 0; k < 8; k++) {
      if ((k === 4 && j === 1) || (k === 7 && j === 2)) continue
      const m = 1.136 + (k - 3.5) * 0.351 + (k >= 4 ? 0.028 : -0.028)
      const palette = [0xffdec2, 0x87a899, 0xcf8871, 0x946352, 0xeecf93]
      const kind = (Math.floor(k * 0.5) + j * 3) % palette.length
      for (let a = 0; a < 1 + Number((k + j * 2) % 4 > 1); a++)
        wrap(s, m, top + 0.169 * a, -3.059, palette[kind], 0.282, a ? 0xba7846 : 0xffeab4)
    }
  }
  // Preorders wait on a separate sideboard. Keep the route at x=-1.14 open.
  b.box(green, -2.47, 0.508, -2.094, 0.56, 0.876, 1.92, wood)
  b.box(vanilla, -2.47, 0.976, -2.094, 0.619, 0.06, 1.983, enamel)
  for (const j of [-1, 0, 1]) {
    const v = -2.094 + 0.62 * j
    g.box(0x2c5546, -2.184, 0.532, v, 0.018, 0.766, 0.592, wood)
    d.box(gilt, -2.155, 0.801, v, 0.051, 0.021, 0.121, metal)
    if (j !== 0) wrap(s, -2.46, 1.006, v, j === -1 ? 0xf8ddaf : 0xe89185, 0.374, green)
  }
  wrap(s, -2.46, 1.175, -2.714, vanilla, 0.304, berry)
  // Gilt trim, matching gift wrap and a sprig of mimosa.
  b.box(0x957049, -1.899, 1.791, -3.24, 1.491, 0.627, 0.062, metal)
  b.box(green, -1.899, 1.791, -3.201, 1.436, 0.583, 0.025, wood)
  b.sign(heading(2), -1.899, 1.802, -3.184, 1.335, 0.372)
  g.pot(vanilla, -2.546, 1.105, -2.064, 0.076, 0.198, 0.7, enamel)
  for (let j = -2; j <= 2; j++) {
    const end = -2.535 + 0.099 * j
    const height = 1.59 - 0.03 * Math.abs(j)
    g.rod(0x5c6b31, [-2.546, 1.155, -2.064], [end, height, -2.064 + j * 0.032], 0.005)
    for (let i = 0; i < 4; i++)
      d.oval(
        i % 2 ? 0xeab535 : 0xfbd66a,
        end + Math.cos(i * 4) * 0.029,
        height - i * 0.026,
        -2.064 + j * 0.032,
        0.031,
        0.027,
        0.03,
      )
  }
  for (const m of [0.146, 1.145, 2.166]) {
    b.rod(brass, [m, 2.742, -1.288], [m, 2.273, -1.288], 0.012, metal)
    g.pot(brass, m, 2.252, -1.288, 0.061, 0.13, 0.72, metal)
    b.oval(0xffe1b4, m, 2.076, -1.288, 0.143, 0.147, 0.143, 0, 0, light, true)
    g.pot(gilt, m, 2.16, -1.288, 0.117, 0.015, 1, metal)
  }
  footShade(g, 0x60564a, [x, 0.072, -1.332], width, 0.991)
}
const brown = 0x745132
