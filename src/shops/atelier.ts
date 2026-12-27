import { type Store, type Batch, linen, plaid, fabric, metal, wood, light, satin } from './mesh.ts'
import { prototypeMesh as part, footShade } from './fixtures.ts'
import { bow, spots, frame, glazing } from './windows.ts'
import { printLeaf, banner, mat } from './esolaArt.ts'

const walnut = 0x6b4735,
  ivory = 0xfff2d6,
  ink = 0x29242a,
  brass = 0xbd9455
const tones = [0x4c5961, 0xede2ca, 0x896041, 0x343442, 0x9f9c85, 0xe3cab0, 0x613b3b, 0x272328, 0xacbac1]
const hide = [0x583326, 0x95613b, 0x29252a, 0xa07851, 0x40412e]

export function bag(s: Store, x: number, y: number, z: number, i: number, yaw = 0) {
  s.fixture(x, z, yaw, () => {
    const color = hide[i % hide.length],
      wide = 0.81 + 0.142 * (i % 3),
      h = [1.12, 0.98, 0.864, 1.02, 0.875][i % 5],
      drop = 0.358 + 0.053 * (i % 4)
    s.goods.add(part('Carrier'), color, [0, y, 0], [wide, h, 1], satin)
    // Both handles meet the rounded shoulders, rather than floating
    // above a flat lid. The flap and brass catch face the pavement.
    for (const side of [-1, 1]) {
      bow(
        s.small,
        color,
        [-0.081, y + h * 0.192, side * 0.034],
        [0, y + h * drop, side * 0.041],
        [0.081, y + h * 0.192, side * 0.034],
        0.008,
        satin,
        8,
      )
      for (const u of [-0.08, 0.08])
        s.small.box(brass, u, y + h * 0.178, side * 0.051, 0.024, 0.029, 0.01, metal)
    }
    s.small.box(
      i % 4 === 1 ? hide[(i + 3) % 5] : color,
      0,
      y + h * 0.144,
      0.062,
      i % 3 === 1 ? 0.233 : 0.149,
      0.073 * h,
      0.018,
      satin,
      0,
      0.17,
    )
    s.small.box(brass, 0, y + h * 0.108, 0.081, 0.03, 0.025, 0.009, metal)
    s.small.rod(
      brass,
      [-0.122 * wide, y + h * 0.211, 0.003],
      [0.122 * wide, y + h * 0.211, 0.003],
      0.004,
      metal,
    )
  })
}

export function knit(b: Batch, x: number, y: number, z: number, i: number, n: number) {
  for (let j = 0; j < n; j++) {
    const yaw = 0.056 * Math.cos(j * 43 + i)
    const col = tones[(i + (j >> 1)) % tones.length]
    b.add(part('Knit'), col, [x + 0.007 * Math.sin(i + j * 12), y + j * 0.051, z], [1, 1, 1], fabric, [
      0,
      yaw,
      0,
    ])
    if (j === n - 1) {
      b.box(0xc5a988, x, y + n * 0.051, z + 0.011, 0.042, 0.004, 0.172, fabric, yaw)
      b.box(ivory, x + 0.024, y + n * 0.051 + 0.004, z + 0.046, 0.075, 0.004, 0.053, 0, yaw + 0.1)
    }
  }
}

function boot(s: Store, x: number, y: number, z: number, i: number) {
  for (const d of [-1, 1]) {
    const yaw = 0.32 + d * 0.175
    s.goods.add(part('Pump'), hide[i % 5], [x + d * 0.065, y, z - 0.025 * d], [1, 1, 1], satin, [
      0,
      yaw,
      0,
    ])
    s.small.oval(
      0x1a1517,
      x + d * 0.065 - 0.012,
      y + 0.148,
      z - 0.025 * d - 0.04,
      0.036,
      0.005,
      0.051,
      0,
      yaw,
    )
    s.small.box(ink, x + d * 0.065, y + 0.008, z - 0.025 * d, 0.089, 0.018, 0.221, 0, yaw)
  }
}

// The shoulder seam is the common datum for dressed forms and garments
// on the rail. A compressed pattern stays recognisable between hangers.
function top(
  s: Store,
  b: Batch,
  seam: number,
  color: number,
  coat: boolean,
  packed = false,
  compression = 1,
) {
  const cloth = coat || color === tones[4] ? plaid : linen
  const thick = packed ? 0.58 : 1
  b.add(
    part(coat ? 'Overcoat' : 'Tunic'),
    color,
    [0, seam - (coat ? 0.965 : 0.64), 0],
    [1, 1, thick * compression],
    cloth,
  )
  for (const d of [-1, 1]) {
    b.add(
      part('Sleeve'),
      color,
      [d * (packed ? 0.204 : 0.273), seam - 0.624, 0.048 * compression],
      [1, 1, thick * compression],
      cloth,
      [0, 0, d * (packed ? 0.058 : 0.153)],
    )
  }
  if (packed) return
  const f = s.small
  const edge = coat ? 0x46322a : ivory
  const outer = coat ? 0.165 : 0.142
  // Fall and notch of the lapel, contrasting facing and tiny fastening.
  for (const d of [-1, 1]) {
    f.rod(edge, [d * 0.124, seam - 0.049, 0.094], [d * 0.009, seam - 0.297, outer], 0.022, fabric, 7)
    f.box(
      coat ? color : 0xe6d6bf,
      d * 0.099,
      seam - 0.098,
      0.108,
      0.076,
      0.115,
      0.023,
      fabric,
      0,
      0.28,
      d * 0.419,
    )
    f.rod(
      color,
      [d * 0.121, seam - 0.107, 0.136],
      [d * 0.042, seam - 0.262, outer + 0.017],
      0.018,
      fabric,
    )
    f.rod(edge, [d * 0.264, seam - 0.587, 0.105], [d * 0.271, seam - 0.611, 0.108], 0.043, fabric)
  }
  for (let j = 0; j < (coat ? 4 : 2); j++) {
    const h = seam - 0.323 - 0.098 * j
    f.rod(brass, [0, h, 0.116], [0, h, outer + 0.006], 0.01, metal, 7)
  }
  if (coat) {
    f.box(0x533627, 0, seam - 0.418, 0, 0.378, 0.036, 0.272, satin)
    frame(f, 0.016, seam - 0.418, 0.143, 0.067, 0.036, 0.006, brass)
    for (const d of [-1, 1])
      f.box(color, d * 0.131, seam - 0.595, 0.135, 0.122, 0.049, 0.028, fabric, 0, 0.06, d * 0.087)
  }
}

function form(s: Store, x: number, z: number, floor: number, i: number, yaw: number) {
  s.fixture(x, z, yaw, () => {
    const { base: b, goods: g, small: f } = s
    const seam = floor + 1.571 + (i % 2) * 0.062,
      pants = i === 1 || i === 3,
      coat = i === 1 || i === 4
    const podium = floor > 0.1
    footShade(g, podium ? ivory : walnut, [0, floor, 0], 0.68, 0.481, podium ? 0 : wood)
    // A brass finial on a tailor's bust and a wheeled, splayed stand.
    b.pot(ink, 0, floor + 0.569, 0, 0.017, 1.021, 1, metal)
    for (const d of [-1, 1]) {
      g.rod(ink, [-0.19, floor + 0.068, d * 0.158], [0.19, floor + 0.068, -d * 0.158], 0.016, metal)
      for (const u of [-0.19, 0.19]) g.oval(ink, u, floor + 0.031, d * 0.158, 0.021, 0.034, 0.031)
    }
    if (pants)
      for (const d of [-1, 1]) {
        b.add(
          part('Trouser'),
          tones[i === 1 ? 7 : 4],
          [d * 0.121, seam - 1.37, 0],
          [0.98, 1, 0.964],
          linen,
          [0, 0, d * 0.045],
        )
      }
    else
      b.add(
        part('Pleats'),
        tones[[3, 4, 5, 7, 1][i]],
        [0, seam - 1.313, 0],
        [1 + (i % 2) * 0.105, 1, 1],
        i === 4 ? plaid : linen,
      )
    top(s, b, seam, tones[[1, 2, 0, 1, 7][i]], coat)
    b.pot(0xe3c5a1, 0, seam + 0.031, 0, 0.064, 0.114, 0.93)
    g.pot(walnut, 0, seam + 0.098, 0, 0.071, 0.029, 1, wood)
    g.oval(brass, 0, seam + 0.145, 0, 0.026, 0.041, 0.026, 0, 0, metal, true)
    if (i % 2 === 0) {
      bow(
        f,
        brass,
        [-0.069, seam, 0.061],
        [0, seam - 0.535, 0.268],
        [0.069, seam, 0.061],
        0.004,
        metal,
        14,
      )
      f.oval(brass, 0, seam - 0.277, 0.172, 0.019, 0.028, 0.01, 0, 0, metal)
    } else {
      // Draped scarf. The tails intentionally end at different heights.
      for (const d of [-1, 1])
        f.box(
          0xbfa58d,
          d * 0.054,
          seam - 0.244,
          0.176,
          0.071,
          d < 0 ? 0.483 : 0.381,
          0.024,
          fabric,
          0,
          0.16,
          d * 0.117,
        )
    }
  })
}

function rail(s: Store, x: number, z: number, span: number, n: number, h: number, index: number) {
  const { base: b, goods: g, small: f } = s
  for (const d of [-1, 1]) {
    const u = x + (d * span) / 2
    b.pot(ink, u, h / 2 + 0.03, z, 0.017, h, 1, metal)
    b.box(ink, u, 0.114, z, 0.062, 0.071, 0.61, metal)
  }
  footShade(g, walnut, [x, 0.095, z], span + 0.328, 0.942, wood)
  b.rod(brass, [x - span / 2, h, z], [x + span / 2, h, z], 0.017, metal)
  for (let j = 0; j < n; j++) {
    const split = Math.ceil(n * 0.58)
    const pitch = (span - 0.582) / n
    const u = x + (j - (n - 1) / 2 + 0.024 * Math.cos(71 * j)) * pitch + (j >= split ? 0.17 : -0.13)
    const i = (index + Math.floor(j * 0.51)) % tones.length
    s.fixture(u, z, (j < split ? 1.29 : 1.879) + 0.036 * Math.cos(j * 0.75), () => {
      const seam = h - 0.145 - 0.015 * Math.cos(i * 14 + j)
      const long = (j + index) % 5 < 2 || i === 3
      top(s, g, seam, tones[i], long, true, 0.566)
      g.rod(brass, [0, h + 0.023, 0.018], [0, seam - 0.033, 0], 0.007, metal, 6)
      for (const d of [-1, 1])
        f.rod(walnut, [0, h - 0.088, 0], [d * 0.205, seam - 0.075, 0], 0.009, wood)
      if (j % 4 === 0) f.box(ivory, -0.184, seam - 0.448, -0.042, 0.045, 0.091, 0.008, 0, 0, 0, 0.23)
    })
  }
}

// A central merchandise table, two stepped vignettes, then a shallower
// hanging display at the chamfer. Keep a line of sight behind the forms.
function worktable(s: Store, x: number, z: number, ground: number) {
  const { base: b, goods: g, small: f } = s
  b.box(walnut, x, ground + 0.788, z, 2.56, 0.085, 0.86, wood)
  b.box(0xb78955, x, ground + 0.834, z, 2.57, 0.015, 0.878, wood)
  const y = ground + 0.842
  for (const side of [-1, 1]) {
    const u = x + side * 0.829
    for (const d of [-1, 1]) {
      bow(
        b,
        ink,
        [u, ground + 0.767, z + d * 0.242],
        [u - side * 0.232, ground + 0.223, z + d * 0.039],
        [u + side * 0.094, ground + 0.028, z + d * 0.345],
        0.023,
      )
      b.pot(ink, u + side * 0.094, ground + 0.018, z + d * 0.345, 0.048, 0.035, 1, metal)
    }
    b.box(ink, u, ground + 0.635, z, 0.08, 0.11, 0.676, metal)
  }
  b.rod(ink, [x - 0.776, ground + 0.375, z], [x + 0.776, ground + 0.375, z], 0.023, metal)
  knit(g, x - 0.898, y, z + 0.134, 2, 4)
  knit(g, x - 0.457, y, z + 0.13, 5, 3)
  knit(g, x + 0.489, y, z - 0.103, 0, 6)
  bag(s, x + 0.93, y, z + 0.141, 3, -0.25)
  bag(s, x + 0.117, y, z + 0.169, 2, 0.161)
  g.pot(0x365348, x - 0.208, y + 0.172, z - 0.174, 0.098, 0.344, 0.834, satin)
  for (let i = 0; i < 13; i++) {
    const p = i * 2.42
    const xx = 0.3 * Math.sin(p),
      zz = 0.193 * Math.cos(p)
    const h = 0.623 + 0.233 * Math.cos(3 * p)
    f.rod(0x59703d, [x - 0.208, y + 0.229, z - 0.174], [x - 0.208 + xx, y + h, z - 0.174 + zz], 0.005)
    f.oval(
      i % 3 ? 0x6c753d : 0x485938,
      x - 0.208 + xx,
      y + h,
      z - 0.174 + zz,
      0.03,
      0.147,
      0.024,
      -1.085 * Math.sin(p),
      p,
      fabric,
      true,
    )
  }
  b.sign(mat, x, ground + 0.005, z, 2.732, 1.441, 0, -Math.PI / 2, fabric)
}
function pendant(s: Store, x: number, z: number) {
  const { base: b, goods: g, small: f } = s
  b.pot(ink, x, 2.827, z, 0.027, 0.882, 1, metal)
  for (const [h, r] of [
    [2.374, 0.091],
    [2.589, 0.068],
    [3.194, 0.12],
  ])
    g.pot(brass, x, h, z, r, 0.084, 0.68, metal)
  for (let j = 0; j < 7; j++) {
    const a = (j * 2 * Math.PI) / 7,
      u = 0.402 * Math.cos(a),
      v = 0.402 * Math.sin(a)
    bow(g, ink, [x, 2.432, z], [x + u, 2.084, z + v], [x + u, 2.394, z + v], 0.013)
    g.pot(brass, x + u, 2.397, z + v, 0.042, 0.061, 1, metal)
    g.oval(0xffdb8a, x + u, 2.487, z + v, 0.035, 0.071, 0.034, 0, 0, light, true)
    bow(f, brass, [x, 2.765, z], [x + u * 0.68, 2.282, z + v * 0.68], [x + u, 2.396, z + v], 0.005)
  }
}

export function boutique(s: Store) {
  const { base: b, goods: g, small: f, width: w } = s
  const bay = w / 3
  const floor = 0.095
  // Projected depth shrinks as the real parcel tapers towards the chamfer.
  const depth = [4.24, 3.57, 2.55]
  for (const [i, d] of depth.entries()) {
    const x = (i - 1) * bay
    b.box(0xfff2de, x, 1.646, -d, bay, 3.385, 0.102)
    b.box(walnut, x, 0.013, -d / 2, bay, 0.164, d, wood)
    b.box(0xfff8ef, x, 3.262, -d / 2, bay, 0.132, d)
    b.box(0xba9876, x, 0.183, -d + 0.07, bay, 0.172, 0.046, wood)
    if (i > 0) {
      const delta = depth[i - 1] - d
      b.box(0xe9dac2, x - bay / 2, 1.66, -d - delta / 2, 0.136, 3.38, delta)
    }
    spots(s, 3.196, -0.78, bay, 4, x)
    spots(s, 3.196, -d + 0.684, bay * 0.917, 5, x)
    for (let j = 0; j < 5; j++) {
      const u = x + bay * (j - 2) * 0.173
      const z = -d + 0.079
      frame(g, u, 2.619, z, 0.365, 0.478, 0.021, brass)
      g.sign(printLeaf((i + j) % 3), u, 2.619, z + 0.002, 0.338, 0.45)
      b.box(0xffd984, u, 3.136, z + 0.084, 0.655, 0.021, 0.091, light)
    }
    glazing(s, x, 0, bay, 3.34, 3, 0.132, 0x4b4645, true)
    b.box(ink, x - bay / 2, 1.652, -0.018, 0.137, 3.356, 0.187, metal)
  }
  for (const d of [-1, 1]) {
    const len = depth[d < 0 ? 0 : 2]
    b.box(0xd9c5a8, d * (w / 2 - 0.048), 1.64, -len / 2, 0.093, 3.382, len)
  }
  // The long left return is seen at an angle through the first pane.
  // Frame two wall-styled outfits above the skirting as in the shop photo.
  for (const [i, z] of [-1.139, -2.423].entries()) {
    s.fixture(-w / 2 + 0.103, z, Math.PI / 2, () => {
      b.box(0xffefdf, 0, 1.687, 0.005, 1.169, 2.893, 0.026)
      frame(g, 0, 1.756, 0.049, 0.901, 1.792, 0.016, brass)
      g.rod(brass, [0, 2.322, 0.037], [0, 2.322, 0.298], 0.021, metal)
      s.fixture(0, 0.277, 0, () => {
        g.rod(ink, [0, 2.332, 0], [0, 2.106, 0], 0.012, metal)
        top(s, g, 2.13, tones[i ? 3 : 0], i === 1, true)
        for (const a of [-1, 1]) g.rod(walnut, [0, 2.156, 0], [a * 0.216, 2.052, 0], 0.011, wood)
      })
      g.box(walnut, 0, 0.702, 0.208, 0.852, 0.047, 0.409, wood)
      bag(s, -0.053, 0.726, 0.201, i + 2, i ? -0.185 : 0.21)
      g.pot(brass, 0, 3.16, 0.326, 0.07, 0.081, 1, metal)
      g.pot(0xffebc3, 0, 3.116, 0.326, 0.061, 0.012, 1, light)
    })
  }
  // Display furniture aimed into the glazing, preserving clear aisles.
  b.box(0x382d29, 0, 2.749, -0.181, 2.986, 0.416, 0.086, wood)
  b.sign(banner, 0, 2.746, -0.133, 2.878, 0.391)
  for (const d of [-1, 1]) g.pot(brass, d * 1.238, 3.065, -0.183, 0.008, 0.306, 1, metal)
  rail(s, -bay - 0.68, -3.734, 3.985, 17, 1.913, 1)
  rail(s, -0.054, -3.075, 4.93, 21, 1.992, 7)
  rail(s, bay + 1.08, -2.062, 3.303, 13, 1.842, 3)
  for (const [i, [x, z, yaw]] of [
    [-bay - 1.542, -0.943, 0.366],
    [-bay - 0.393, -1.312, 0.1],
    [2.073, -0.895, -0.343],
    [bay - 1.773, -0.952, 0.264],
    [bay - 0.744, -0.782, -0.21],
  ].entries()) {
    const h = i === 0 || i === 2 ? 0.135 : i === 3 ? 0.21 : 0
    if (h > 0) {
      b.pot(ivory, x, floor + h / 2, z, 0.452, h, 1, 0, 24)
      g.pot(brass, x, floor + 0.014, z, 0.458, 0.023, 1, metal, 24)
    }
    form(s, x, z, floor + h, i, yaw)
  }
  // The photo shows a wall-mounted look flanked by low bags and shoes.
  for (const [x, d] of [
    [-3.673, depth[0]],
    [3.972, depth[2]],
  ]) {
    b.box(0xddc9ad, x, 1.317, -d + 0.09, 1.038, 2.155, 0.095, wood)
    frame(g, x, 1.317, -d + 0.157, 1.089, 2.213, 0.035, brass)
    s.fixture(x, -d + 0.351, 0, () => {
      top(s, g, 2.021, x < 0 ? tones[3] : tones[4], x < 0, true, 0.925)
      g.rod(ink, [0, 2.231, -0.22], [0, 2.231, 0], 0.015, metal)
      g.rod(brass, [0, 2.231, 0], [0, 2.001, 0], 0.008, metal)
      for (const a of [-1, 1]) g.rod(walnut, [0, 2.049, 0], [a * 0.199, 1.946, 0], 0.009, wood)
      g.box(walnut, 0, 0.561, 0.086, 0.798, 0.052, 0.438, wood)
      bag(s, -0.167, 0.587, 0.071, x < 0 ? 1 : 2, 0.154)
      boot(s, 0.184, 0.587, 0.131, 0)
    })
  }
  worktable(s, -0.341, -1.257, floor)
  pendant(s, -0.304, -1.276)
  for (const [i, x] of [-4.931, -4.163, 6.186, 7.371, 8.032].entries()) {
    const h = [0.291, 0.58, 0.307, 0.608, 0.226][i]
    const z = i === 0 || i === 4 ? -0.61 : -0.772
    b.box(i % 2 ? 0xb08156 : walnut, x, floor + h / 2, z, 0.591, h, 0.483, wood)
    g.box(0xc99054, x, floor + h - 0.049, z, 0.6, 0.018, 0.49, wood)
    for (const d of [-1, 1])
      f.box(brass, x + d * 0.245, floor + h - 0.089, z + 0.246, 0.036, 0.077, 0.016, metal)
    if (i % 2) bag(s, x, floor + h, z, i, -0.28 + i * 0.12)
    else boot(s, x, floor + h, z, i)
    footShade(g, walnut, [x, floor, z], 0.85, 0.732, wood)
  }
}
