import {
  type Store,
  stainless,
  type Batch,
  menuInk,
  lanternPaper,
  light,
  metal,
  wood,
  enamel,
  fabric,
} from './mesh.ts'
import { donburi, noren, stockBench, placard, paperSlips, stool, burner, hood } from './serviceware.ts'
import { condiments, noodleBar } from './dining.ts'
import { cups, dripStand, kettle, grinder, plates } from './crockery.ts'
import { bottle, footShade } from './fixtures.ts'
import { cabinet } from './windows.ts'
import { beanSample, jacket, dish } from './diningArt.ts'
const oak = 0x94532c,
  dark = 0x33211e,
  coal = 0x272326,
  steel = 0xb0b2b1,
  brass = 0xc49256,
  china = 0xf6e6cb,
  mahogany = 0x5a3322,
  wall = -4.046
function pendant(s: Store, x: number, z: number, y: number, paint: number, r = 0.145) {
  const b = s.base
  b.rod(coal, [x, 2.895, z], [x, y + 0.121, z], 0.011, metal)
  b.pot(paint, x, y + 0.082, z, r, 0.164, 0.296, metal)
  b.pot(0xffde8b, x, y, z, r * 0.85, 0.026, 1, light)
  s.goods.pot(0x8c6747, x, y + 0.181, z, 0.039, 0.068, 1, metal)
  s.goods.pot(brass, x, y + 0.009, z, r * 1.017, 0.015, 1, metal)
}

// Covered charcoal station. The skewers cook over coals behind the pass,
// never on the seating side. The flat wire rack remains on the worktop.
export function grill(s: Store, x: number, y: number, z: number, n: number, reachFront = false) {
  const { goods: g, small: d } = s,
    w = n * 0.144 + 0.143
  g.box(steel, x, y + 0.098, z, w, 0.196, 0.41, stainless)
  // Pull-out ash pan, vents and the retaining screws on both flanges.
  g.box(0x524741, x, y + 0.08, z + 0.206, w - 0.08, 0.113, 0.008)
  g.box(0xa9a19c, x, y + 0.08, z + 0.211, w - 0.09, 0.102, 0.009, stainless)
  for (const side of [-1, 1]) {
    g.rod(
      steel,
      [x + side * 0.063, y + 0.076, z + 0.21],
      [x + side * 0.063, y + 0.076, z + 0.241],
      0.009,
      metal,
    )
    g.rod(
      coal,
      [x + side * (w * 0.5 - 0.023), y + 0.146, z + 0.207],
      [x + side * (w * 0.5 - 0.023), y + 0.146, z + 0.214],
      0.01,
      metal,
    )
    for (let i = 0; i < n; i++) {
      const u = x + side * (0.098 + (i * (w * 0.5 - 0.18)) / n)
      d.box(coal, u, y + 0.087, z + 0.217, 0.014, 0.057, 0.003)
    }
  }
  g.rod(0x6b6158, [x - 0.07, y + 0.076, z + 0.241], [x + 0.07, y + 0.076, z + 0.241], 0.012, wood)

  g.box(coal, x, y + 0.198, z, w - 0.027, 0.019, 0.381)
  for (const i of [-1, 1]) {
    g.box(brass, x, y + 0.239, z + i * 0.149, w + 0.021, 0.026, 0.029, metal)
    for (const r of [-1, 1])
      g.box(steel, x + (w / 2 - 0.034) * r, y + 0.219, z + i * 0.149, 0.018, 0.071, 0.026, metal)
  }
  for (let j = 0; j < n; j++) {
    const u = x + (j - (n - 1) * 0.5) * 0.144
    for (let i = -1; i <= 1; i++) {
      g.box(
        (i + j) % 3 ? 0x923020 : 0xd16429,
        u,
        0.216 + y,
        z + i * 0.093,
        0.122,
        0.024,
        0.065,
        light,
        0.1 * Math.cos(j),
      )
      d.rod(
        steel,
        [u + 0.042 * i, y + 0.255, z - 0.184],
        [u + 0.042 * i, y + 0.255, z + 0.184],
        0.004,
        metal,
        4,
      )
    }
    if (j % 4 === 3) continue
    // Alternate leeks, glazed chicken and meatballs. Skewers rest
    // on both side rails. Darker seared edges interrupt the glaze.
    const drift = 0.017 * Math.sin(j * 2.07)
    const kind = j % 5
    const glaze = [0xb6571c, 0xca7936, 0xa54d24, 0x994222, 0xd18a39][kind]
    // Keep the cool handle over the cook's edge of the coals.
    const near = reachFront ? 0.285 : 0.167
    const far = reachFront ? 0.167 : 0.285
    g.rod(0xf2d08d, [u - drift, y + 0.277, z - far], [u + drift, y + 0.277, z + near], 0.006, wood)
    for (let i = -1; i <= 1; i++) {
      const angle = 0.54 * Math.sin(i * 1.7 + j * 3.8)
      const q = u + (0.23 + i * 0.342) * drift,
        v = z + i * 0.081
      const ball = kind === 2
      if (!i && kind % 2) {
        g.rod(0xb4b36a, [q, y + 0.282, v - 0.031], [q, y + 0.282, v + 0.031], 0.023, 0, 8)
        d.rod(0xf2eacc, [q, y + 0.282, v - 0.034], [q, y + 0.282, v - 0.007], 0.024, 0, 8)
      } else {
        g.oval(glaze, q, y + 0.283, v, ball ? 0.036 : 0.046, 0.033, 0.041, angle * 0.41, angle, 0, true)
        if (!ball) d.oval(glaze, q + 0.026, y + 0.287, v + 0.014, 0.025, 0.026, 0.022, angle)
      }
      for (const sign of [-1, 1]) {
        const t = sign * 0.013
        d.oval(
          sign < 0 ? 0x662c16 : 0x84371a,
          q + t * angle,
          y + 0.303 + (ball ? 0.006 : 0),
          v + t,
          0.027,
          0.006,
          0.007,
          angle * 0.37,
          -angle * 0.36,
        )
      }
    }
  }
}
// The standing bar has a brass foot rail and a short return at the right.
// The bartender can pass behind it and leave by x=-2.39.
export function standing(s: Store) {
  const { base: b, goods: g, small: f } = s,
    y = 1.14
  b.box(dark, 0.492, 0.581, -1.905, 4.728, 0.989, 0.637, wood)
  b.box(0xad6c36, 0.48, y - 0.043, -1.873, 4.868, 0.086, 0.821, wood)
  b.box(0x75391f, 2.453, 0.584, -1.254, 0.754, 0.998, 0.757, wood)
  b.box(0xad6c36, 2.491, y - 0.044, -1.107, 0.846, 0.088, 0.707, wood)
  b.box(0xffba6f, 0.032, 0.985, -1.558, 3.859, 0.025, 0.059, light)
  for (let i = 0; i < 19; i++)
    b.box(i % 3 ? 0x79402b : oak, -1.719 + i * 0.201, 0.599, -1.556, 0.182, 0.698, 0.052, wood)
  b.rod(brass, [-1.801, 0.294, -1.298], [1.938, 0.294, -1.298], 0.023, metal, 10)
  for (const x of [-1.786, -0.546, 0.694, 1.927])
    g.rod(brass, [x, 0.294, -1.566], [x, 0.294, -1.298], 0.023, metal)
  for (const x of [-1.624, -0.313, 1.75]) condiments(s, x, y, -2.009, 0xad6c36)
  for (const x of [-1.43, -0.496, 1.764, 2.543]) pendant(s, x, -1.77, 2.222, 0x3c2a20, 0.111)
  stockBench(s, 0, 0.95, -3.715, 5.631)
  // The front grill is visible through a low glass splash screen.
  const gx = 0.617
  hood(s, gx, -2.459, 1.544, 2.124, 2.894, true)
  grill(s, gx, y, -1.971, 8)
  s.casePane(gx, 1.427, -1.625, 1.455, 0.553)
  for (const side of [-1, 1]) g.box(steel, gx + 0.703 * side, 1.414, -1.63, 0.025, 0.549, 0.035, metal)
  b.box(steel, gx, 1.692, -1.627, 1.438, 0.028, 0.047, metal)
  for (let i = 0; i < 2; i++) {
    const h = 1.445 + i * 0.488
    b.box(mahogany, -0.287, h, -3.878, 3.383, 0.044, 0.323, wood)
    b.box(0xffba60, -0.287, h - 0.036, -3.746, 3.309, 0.026, 0.03, light)
    for (let j = 0; j < 16; j++) {
      const u = -1.782 + j * 0.197
      if (!i && j === 7) continue
      bottle(
        g,
        (i * 3 + j) % 6,
        [u, h + 0.022, -3.872 + 0.038 * Math.cos(j)],
        0.942 + 0.146 * Math.sin(13 * j + i),
        0.399 * Math.sin(3 * j),
        true,
      )
    }
  }
  for (const x of [-1.064, -0.689, -0.294, 0.104, 0.507])
    plates(s, x, 0.951, -3.695, 4 + Math.round(2 * Math.sin(x * 7)), china)
  for (const k of [-1, 1]) burner(s, 1.94 + k * 0.251, 0.95, -3.716, 0.166, true)
  for (let j = 0; j < 3; j++) bottle(g, j, [2.469 + j * 0.071, y, -1.29 + j * 0.172], 1.12, -0.242)
  for (let j = 0; j < 3; j++) g.box(0x4f331c, -1.117 + j * 0.094, 1.311, -1.977, 0.018, 0.342, 0.177, wood)
  for (let j = 0; j < 8; j++)
    f.rod(0xb5825f, [-1.089 + j * 0.013, 1.15, -1.971], [-1.133 + j * 0.028, 1.388, -1.951], 0.008, wood)
  paperSlips(s, 'charcoal', 2.168, 2.475, wall + 0.067, 0.252, 0.826)
  placard(s, 'charcoal', -2.413, 1.785, wall + 0.021, 0.764)
}

function vinyl(g: Batch, x: number, y: number, z: number, id: number) {
  g.rod(0x191919, [x, y, z], [x, y, z + 0.013], 0.151, enamel, 20)
  g.rod(id % 2 ? 0xa53b27 : 0xe8cc71, [x, y, z + 0.013], [x, y, z + 0.017], 0.044, 0, 12)
  g.rod(0x1c1d1d, [x, y, z + 0.017], [x, y, z + 0.018], 0.005, metal, 6)
}
export function player(s: Store, x: number, top: number, z: number) {
  const { goods: g, small: f } = s
  g.box(0x322521, x, top + 0.057, z, 0.562, 0.114, 0.411, wood)
  g.box(steel, x, top + 0.121, z, 0.544, 0.016, 0.399, metal)
  g.pot(coal, x - 0.057, top + 0.146, z, 0.163, 0.041, 1, enamel, 20)
  g.pot(0x97381d, x - 0.057, top + 0.168, z, 0.044, 0.003)
  g.pot(steel, x - 0.057, top + 0.178, z, 0.004, 0.021, 1, metal)
  g.pot(brass, x + 0.166, top + 0.172, z - 0.141, 0.034, 0.084, 1, metal)
  f.rod(steel, [x + 0.164, top + 0.211, z - 0.141], [x + 0.051, top + 0.19, z + 0.068], 0.007, metal)
  f.box(coal, x + 0.051, top + 0.183, z + 0.068, 0.019, 0.03, 0.056)
  f.pot(coal, x + 0.19, top + 0.148, z + 0.132, 0.022, 0.025)
}
export function vinylRack(
  s: Store,
  x: number,
  y: number,
  z: number,
  span: number,
  n: number,
  bottom = false,
) {
  const { base: b, goods: g, small: f } = s
  b.box(mahogany, x, y, z, span, 0.042, 0.359, wood)
  for (let i = 0; i < n; i++) {
    const centre = x + span * ((i + 0.5) / n - 0.5)
    if (bottom && i % 2) {
      vinyl(g, centre, y + 0.179, z - 0.09, i)
      for (const side of [-1, 1])
        f.box(brass, centre + 0.052 * side, y + 0.039, z - 0.079, 0.014, 0.04, 0.06, metal)
      continue
    }
    if (i % 3 === 0) {
      const w = span / n - 0.081
      for (let j = 0; j < 21; j++) {
        const u = centre + w * ((j + 0.5) / 21 - 0.5)
        const col = [0xbc9950, 0xdbd3b9, 0xb2472d, 0x273334, 0x53625e, 0x503522][(i + j * 5) % 6]
        g.box(col, u, y + 0.181, z, w / 21 - 0.002, 0.32, 0.308 - 0.032 * Math.sin(j))
        f.box(0xd8b789, u, y + 0.268, z + 0.159 - 0.016 * Math.sin(j), w / 24, 0.011, 0.006)
      }
    } else {
      const id = (i + Number(bottom) * 3) % 5
      g.box(0xd8ceb5, centre, y + 0.183, z, 0.316, 0.317, 0.125)
      g.sign(jacket(id), centre, y + 0.183, z + 0.064, 0.316, 0.316, 0, 0, menuInk)
    }
  }
}
export function roaster(s: Store) {
  const { base: b, goods: g, small: d } = s,
    top = 1.042
  cabinet(s, 0.671, 0.086, -2.031, 4.184, 0.915, 0.608, 6, mahogany, brass)
  b.box(0x855739, 0.657, top - 0.031, -2.04, 4.342, 0.062, 0.784, wood)
  for (let j = 0; j < 4; j++) {
    const x = -0.998 + j * 1.092
    stool(s, x, -1.24, 0x384b44, 0.087, 0.652)
    b.box(mahogany, x, 0.797, -1.042, 0.048, 0.268, 0.051, wood)
    b.box(0x48554a, x, 0.961, -1.038, 0.461, 0.215, 0.063, fabric, 0, 0.088)
    g.box(oak, x, 1.072, -1.031, 0.462, 0.023, 0.058, wood)
  }
  for (const u of [-0.908, 0.444, 1.878]) pendant(s, u, -1.825, 2.236, 0x376456, 0.197)
  cabinet(s, 0, 0.086, -3.744, 5.534, 0.888, 0.573, 8, mahogany, oak)
  const t = 0.975
  dripStand(s, -0.53, top, -2.149, 4)
  kettle(s, 0.204, top, -2.13, 1.1, 0xae7544, -0.3)
  grinder(s, 1.91, top, -2.085, 0x445242, 0.86)
  grinder(s, 2.244, top, -2.085, 0x8a3928, 0.41)
  for (let i = 0; i < 3; i++) cups(g, 0.903 + 0.161 * i, top, -2.17, 3 - i, china)
  player(s, -1.771, t, -3.758)
  for (const x of [-2.461, -1.095]) {
    b.box(dark, x, 1.304, -3.743, 0.543, 0.656, 0.49, wood)
    g.box(0x514336, x, 1.305, -3.489, 0.497, 0.615, 0.024, fabric)
    for (const r of [0.073, 0.164]) {
      const y = r < 0.1 ? 1.493 : 1.173
      g.rod(coal, [x, y, -3.482], [x, y, -3.449], r, enamel, 18)
      d.rod(steel, [x, y, -3.445], [x, y, -3.437], r * 0.37, metal, 12)
    }
  }
  for (const y of [1.728, 2.155]) vinylRack(s, -1.086, y, -3.861, 3.578, 9, y < 2)
  for (const y of [1.412, 1.831]) {
    b.box(mahogany, 1.727, y, -3.858, 1.87, 0.044, 0.317, wood)
    b.box(0xffdf8a, 1.727, y - 0.034, -3.713, 1.855, 0.022, 0.033, light)
    for (let j = 0; j < 6; j++) {
      const x = 1.022 + j * 0.279
      if (y > 1.5) {
        const h = 0.202 + 0.092 * Math.sin(j * 16)
        g.pot(j % 2 ? 0x78503c : 0x372820, x, y + 0.022 + h / 2, -3.83, 0.081, h, 1, enamel)
        g.pot(brass, x, y + h + 0.036, -3.83, 0.088, 0.024, 1, metal)
        d.box(china, x, y + h * 0.6, -3.744, 0.104, 0.049, 0.004)
      } else {
        cups(g, x - 0.055, y + 0.022, -3.791, 2 + (j % 3), j % 2 ? china : 0x547b82)
      }
    }
  }
  for (let i = 0; i < 4; i++) plates(s, -0.373 + 0.282 * i, t, -3.68, i + 3, china)
  b.box(mahogany, 2.33, 0.672, -0.386, 1.212, 1.169, 0.577, wood)
  vinylRack(s, 2.324, 1.264, -0.377, 1.231, 3)
  for (let j = 0; j < 4; j++) {
    const u = 1.871 + 0.294 * j
    // The beans below these cards are sealed samples. Drawers open inward.
    g.box(0x302524, u, 1.217, -0.083, 0.277, 0.069, 0.039, wood)
    d.sign(beanSample(j), u, 1.217, -0.061, 0.265, 0.047, 0, 0, menuInk)
  }
  placard(s, 'records', 0.358, 1.357, -3.99, 0.418)
  footShade(g, 0x855739, [-0.546, top, -2.12], 1.124, 0.41, wood)
}

export function noodleHouse(s: Store) {
  const { base: b, goods: g } = s,
    y = 1.041
  b.box(0x3a281c, 0.491, 0.551, -1.77, 4.493, 0.927, 0.538, wood)
  b.box(0xdcb277, 0.487, y - 0.047, -1.875, 4.599, 0.094, 0.791, wood)
  b.box(0x542927, 0.486, 0.909, -1.456, 4.578, 0.054, 0.061, wood)
  b.box(0xeece96, 0.486, y + 0.063, -2.17, 4.618, 0.133, 0.098, wood)
  b.box(oak, 0.486, y + 0.156, -2.17, 4.677, 0.048, 0.236, wood)
  for (let j = 0; j < 5; j++) {
    const u = -1.263 + j * 0.874
    stool(s, u, -1.112, 0x782825)
    if (j === 0 || j === 4) condiments(s, u, y, -1.879, 0xdcb277)
    else noodleBar(s, u, y, -1.771, j)
  }
  for (const u of [-1.018, 0.539, 2.064]) pendant(s, u, -1.761, 2.309, 0x232628, 0.152)
  stockBench(s, 0.317, 0.948, -3.701, 5.141)
  hood(s, 0.072, wall, 2.864, 2.043, 2.898)
  burner(s, -0.977, 0.949, -3.673, 0.187, true)
  burner(s, -0.422, 0.949, -3.689, 0.217, false)
  burner(s, 0.099, 0.949, -3.726, 0.163, true)
  baskets(s, 0.848, 0.949, -3.715)
  for (let j = 0; j < 4; j++) donburi(g, 1.682 + 0.301 * j, 0.949, -3.561, 6 - j, j % 2 === 1)
  for (let j = 0; j < 2; j++) {
    const y = 1.444 + 0.433 * j
    b.box(0x706050, 2.113, y, -3.856, 1.272, 0.052, 0.355, wood)
    b.box(0xffdb89, 2.113, y - 0.041, -3.702, 1.208, 0.026, 0.028, light)
    for (let k = 0; k < 4; k++) donburi(g, 1.688 + 0.294 * k, y + 0.026, -3.851, 3 + (k % 2), j === k % 2)
  }
  paperSlips(s, 'noodles', -1.884, 2.302, wall + 0.071, 0.195, 0.644)
  placard(s, 'noodles', -2.562, 1.796, wall + 0.036, 0.558)
}
export function baskets(s: Store, x: number, y: number, z: number) {
  const { goods: g, small: d } = s
  g.box(steel, x, y + 0.103, z, 0.785, 0.206, 0.466, metal)
  g.box(coal, x, y + 0.201, z, 0.753, 0.022, 0.384)
  for (let j = -1; j <= 1; j++) {
    const u = x + 0.247 * j
    g.pot(0x83776a, u, y + 0.244, z, 0.093, 0.123, 1.064, metal, 10)
    g.pot(0xc4bda9, u, y + 0.304, z, 0.105, 0.015, 1, metal, 12)
    g.pot(0x5f574b, u, y + 0.313, z, 0.089, 0.006)
    for (let k = -4; k <= 4; k++) {
      const v = 0.019 * k
      const l = Math.sqrt(0.089 ** 2 - v * v)
      d.rod(steel, [u - l, y + 0.316, z + v], [u + l, y + 0.316, z + v], 0.002, metal, 4)
    }
    g.rod(steel, [u, y + 0.271, z + 0.069], [u, y + 0.38, z + 0.138], 0.009, metal)
    g.rod(j === 0 ? coal : oak, [u, y + 0.38, z + 0.138], [u + 0.023, y + 0.639, z + 0.212], 0.016, wood)
    d.pot(steel, u + 0.023, y + 0.635, z + 0.211, 0.018, 0.017, 1, metal)
  }
}

/** The door and the gap beside the pass both leave the left bay clear.
 * The glazed frontage belongs to a standing shop, not a seated diner. */
export function sobaShop(s: Store, door: number) {
  const { base: b, goods: g, small: f } = s
  const c = 0.36,
    y = 1.105,
    // A standing ledge needs no stools. Move it toward the glass to
    // leave a working aisle in front of the boiler at the deep end.
    z = -1.279,
    back = -3.05
  b.box(mahogany, c, 0.296, z, 2.931, 0.45, 0.617, wood)
  b.box(oak, c, 0.718, z, 2.931, 0.654, 0.622, wood)
  for (let j = -8; j <= 8; j++)
    g.box(j % 3 === 1 ? 0x693e23 : 0x724327, c + j * 0.169, 0.687, z + 0.321, 0.161, 0.682, 0.026, wood)
  b.box(0xd8a865, c, y - 0.049, z, 3.021, 0.098, 0.752, wood)
  g.box(0x834123, c, y - 0.067, z + 0.379, 3.023, 0.021, 0.01, wood)
  b.box(dark, c, y + 0.044, z - 0.313, 3.012, 0.094, 0.121, wood)
  for (const u of [-0.882, 0.356, 1.547]) {
    g.rod(brass, [u, 0.305, z + 0.29], [u, 0.305, z + 0.476], 0.023, metal)
    condiments(s, u, y, z - 0.112, 0x94542b)
  }
  g.rod(brass, [-1.099, 0.305, z + 0.476], [1.821, 0.305, z + 0.476], 0.027, metal)
  footShade(g, 0x342c25, [c, 0.073, z], 3.25, 1.04, wood)
  // A return shelf with separate stacks for cold and hot soba, adjacent
  // to the boiling well on the right. No stock in the opening to the left.
  stockBench(s, 2.151, 0.941, -2.718, 1.514, 0.586, 0.073)
  hood(s, 2.109, back, 1.611, 2.097, 2.831)
  baskets(s, 1.86, 0.941, -2.721)
  burner(s, 2.59, 0.941, -2.735, 0.219, true)
  b.box(oak, 0.377, 1.374, back + 0.136, 1.938, 0.066, 0.261, wood)
  for (const u of [-0.548, 1.232]) g.box(coal, u, 1.519, back + 0.073, 0.041, 0.257, 0.087, metal)
  for (let i = 0; i < 5; i++) donburi(g, -0.394 + i * 0.351, 1.407, back + 0.138, [4, 6, 3, 5, 5][i], i > 1)
  for (let i = 0; i < 9; i++)
    g.box(0x593220, -2.741 + i * 0.153, 1.473, back + 0.037, 0.056, 2.745, 0.074, wood)
  paperSlips(s, 'soba', 0.255, 2.584, back + 0.067, 0.243, 0.754)
  placard(s, 'soba', -2.063, 1.501, back + 0.109, 0.859)
  b.box(oak, 0, 2.785, 0.275, s.width - 0.141, 0.154, 0.68, wood)
  noren(s, 'soba', door, 2.577, 1.662, 0.615, 0.537, 2.744)
  // Real buttons, a separate slot for coins, and a projecting change tray.
  const x = -2.641
  // Keep the back at z=0.44 and guard the return lip at z=1.124.
  s.obstacle(x, 0.786, 0.699, 0.692)
  b.box(0xd9d4c5, x, 1.006, 0.719, 0.654, 1.906, 0.512, metal)
  b.box(coal, x, 0.113, 0.729, 0.661, 0.167, 0.531)
  b.box(0x5d3d25, x, 1.497, 0.983, 0.598, 0.773, 0.028)
  b.box(0xf7de92, x, 1.918, 0.982, 0.595, 0.069, 0.033, light)
  for (let j = 0; j < 4; j++) {
    const h = 1.778 - j * 0.178
    g.box(coal, x, h, 0.998, 0.547, 0.168, 0.012)
    g.box(brass, x + 0.205, h, 1.021, 0.108, 0.087, 0.046, metal)
    g.box(0xf9ead1, x - 0.069, h, 1.012, 0.391, 0.1, 0.021, light)
    f.sign(dish('soba', j), x - 0.069, h, 1.024, 0.386, 0.094, 0, 0, menuInk)
    g.box(0x9cd794, x + 0.205, h - 0.056, 1.029, 0.07, 0.014, 0.013, light)
  }
  g.box(coal, x + 0.079, 0.936, 0.989, 0.377, 0.103, 0.037)
  f.box(steel, x + 0.066, 0.941, 1.009, 0.246, 0.014, 0.009, metal)
  g.box(coal, x, 0.656, 0.992, 0.481, 0.114, 0.055)
  g.box(steel, x, 0.595, 1.047, 0.507, 0.024, 0.149, metal)
  g.box(0x8d6b47, x, 0.617, 1.119, 0.508, 0.042, 0.01, metal)
  // Deep eaves, raised hoops and wire caps around the soft paper light.
  const p = 2.549,
    lanternZ = 0.65
  b.rod(coal, [p, 2.721, lanternZ], [p, 2.391, lanternZ], 0.016, metal)
  b.oval(0xe65528, p, 2.061, lanternZ, 0.179, 0.337, 0.179, 0, 0, lanternPaper, true)
  for (const k of [-1, 1]) g.pot(coal, p, 2.061 + k * 0.298, lanternZ, 0.118, 0.05, 1, metal)
  for (let i = -4; i <= 4; i++)
    f.pot(
      0x8c2b1a,
      p,
      2.061 + i * 0.062,
      lanternZ,
      0.18 * Math.sqrt(1 - ((i * 0.062) / 0.337) ** 2),
      0.006,
      1,
      0,
      16,
    )
}
