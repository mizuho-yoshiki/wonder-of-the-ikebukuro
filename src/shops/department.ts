import { extension } from '../shopRoofs.ts'
import type { World } from '../world.ts'
import { gateYaw, stationAt } from '../west.ts'
import { prototypeMesh as part, footShade } from './fixtures.ts'
import {
  type Store,
  type Batch,
  metal,
  satin,
  light,
  wood,
  vinyl,
  fabric,
  backlit,
  tile,
  linen,
  plaid,
} from './mesh.ts'
import { plate, plazaArt } from './plazaArt.ts'
import {
  displayPower,
  frame,
  glazing,
  runner,
  showWindow,
  spots,
  windowAt,
  bow,
  cabinet,
} from './windows.ts'
import { bag, knit } from './atelier.ts'

const bronze = 0x867055,
  brass = 0xc6a367,
  glassStop = 0x403a35,
  coal = 0x252328,
  ivory = 0xeee0cb,
  walnut = 0x70533f
const power = (m: number) => 0.055 + 0.945 * displayPower(m, 600, 1200)
const colours = [0xa55442, 0xe4c7aa, 0x475965, 0x63283b, 0x968268, 0x303442, 0x477572]
const { yaw: along, span: pitch } = extension
const offset = 0.773

function room(s: Store, h: number, d: number, wall: number, casing: number, plinth = 0.036) {
  const b = s.base,
    l = s.width
  b.box(wall, 0, h / 2, -d, l, h + 0.14, 0.138)
  b.box(0x4c4847, 0, -0.201, -d / 2, l, 0.399, d + 0.078)
  b.box(casing, 0, h + 0.077, -d / 2, l, 0.165, d + 0.116)
  b.box(0x9c8e7e, 0, 0.5 * plinth, -d / 2, l, plinth, d + 0.036, vinyl)
  for (const i of [-1, 1]) {
    b.box(wall, i * (l / 2 - 0.043), h / 2, -d / 2, 0.087, h + 0.026, d)
    b.box(casing, i * (l / 2 - 0.052), h / 2, 0.012, 0.102, h + 0.025, 0.099, metal)
    b.box(bronze, i * (l / 2 - 0.124), h / 2, -0.063, 0.032, h, 0.037, metal)
    b.box(glassStop, i * (l / 2 - 0.116), 0.102, -d / 2, 0.064, 0.15, d, metal)
  }
}

function pendant(s: Store, x: number, y: number, z: number, i: number) {
  const { goods: g, small: f } = s
  g.add(part('VelvetStand'), i % 3 === 1 ? 0x343334 : 0xe7d8c1, [x, y, z], [1, 1, 1], fabric)
  const gold = i % 2 ? 0xf4c477 : 0xbaaf97
  // A necklace sits on the curved front, with two short returns around the neck.
  for (const j of [-1, 1]) {
    bow(
      f,
      gold,
      [x, y + 0.113, z + 0.08],
      [x + j * 0.068, y + 0.151, z + 0.067],
      [x + j * 0.05, y + 0.247, z + 0.002],
      0.0038,
      metal,
      6,
    )
    f.rod(gold, [x + j * 0.05, y + 0.247, z + 0.002], [x + j * 0.046, y + 0.263, z - 0.039], 0.0034, metal)
  }
  f.oval(gold, x, y + 0.103, z + 0.086, 0.016, 0.022, 0.006, 0, 0, metal, true)
  f.oval(i % 2 ? 0x2f7585 : 0x9a2334, x, y + 0.102, z + 0.091, 0.011, 0.016, 0.005, 0, 0, satin, true)
}

function hat(s: Store, x: number, y: number, z: number, i: number) {
  const { goods: g, small: f } = s
  g.add(part('Brim'), colours[i % 7], [x, y, z], [1, 1, 1], fabric, [0, i * 0.73, 0])
  g.pot(colours[(i + 3) % 7], x, y + 0.069, z, 0.111, 0.032, 0.971, satin, 14)
  f.box(brass, x + 0.044, y + 0.067, z + 0.103, 0.033, 0.018, 0.008, metal, 0.34)
}

function flowerBuckets(s: Store, x: number, z: number) {
  const { base: b, goods: g, small: f } = s
  const tones = [0xe38a86, 0xffd5a1, 0xf5e8cd, 0x842942, 0xca6d57]
  b.box(walnut, x, 0.231, z, 1.29, 0.37, 0.77, wood)
  b.box(0xb48c64, x, 0.413, z, 1.313, 0.041, 0.793, wood)
  for (let j = 0; j < 6; j++) {
    const u = x + 0.418 * ((j % 3) - 1),
      d = z + (j < 3 ? 0.176 : -0.171),
      y = 0.438 + (j < 3 ? 0 : 0.259)
    if (j >= 3) b.box(coal, u, 0.564, d, 0.381, 0.264, 0.306)
    g.pot(0x50554e, u, y + 0.155, d, 0.109, 0.311, 1.38, metal)
    for (let i = 0; i < (g.mobile ? 7 : 11); i++) {
      const a = i * 2.4 + j,
        r = 0.044 * Math.sqrt(i)
      const v = u + r * Math.cos(a),
        t = d + r * Math.sin(a)
      const h = y + 0.626 + 0.116 * Math.sin(j + 5.43 * i)
      g.rod(0x415132, [u, y + 0.203, d], [v, h, t], 0.006)
      g.oval(0x46633e, (u + v) / 2, h - 0.124, (d + t) / 2, 0.047, 0.095, 0.043, a)
      g.oval(tones[j % 5], v, h, t, 0.047, 0.052, 0.047, 0.27)
      if (!g.mobile)
        for (let k = 0; k < 4; k++)
          f.oval(
            tones[(j + (k >> 1)) % 5],
            v + Math.sin(k * 1.57) * 0.044,
            h + 0.021,
            t + Math.cos(k * 1.57) * 0.044,
            0.035,
            0.026,
            0.032,
            k,
          )
    }
  }
}

// The gold wordmark is on the glass transom. Keep the rail, paired handles,
// return glass and second set of doors legible from a low, oblique view.
function vestibule(s: Store, north: boolean) {
  const { base: b, goods: g, small: f } = s
  const top = north ? 3.79 : 3.393,
    d = 4.49,
    w = s.width
  room(s, top, d, 0xded2be, 0x493f36)
  const cross = 2.335
  const n = north ? 1 : 2,
    span = (w - 0.264) / n
  b.box(0x302f32, 0, top - 0.155, -0.038, w, 0.306, 0.216)
  const cap = top - 0.307
  for (let i = 0; i < n; i++) {
    const u = span * (i - (n - 1) * 0.5)
    const open = north ? 3.21 : span - 0.07
    glazing(s, u, -0.015, open, cross, 4, 0.048, bronze)
    s.pane(u, (cap + cross) / 2, -0.066, span, cap - cross)
    frame(b, u, (cap + cross) / 2, -0.049, span, cap - cross, 0.047, bronze)
    b.box(0x373236, u, (cap + cross) / 2, -0.156, span - 0.035, cap - cross, 0.073, metal)
    b.sign(
      plate.tobu,
      u,
      (cap + cross) / 2,
      -0.018,
      north ? 2.985 : 1.935,
      north ? 0.777 : 0.483,
      0,
      0,
      backlit,
    )
    b.box(0x6f6254, u, cross, -0.021, open, 0.112, 0.15, metal)
    b.box(coal, u, cross + 0.006, 0.067, 0.128, 0.053, 0.037)
    for (const j of [-1, 1]) {
      const x = u + j * open * 0.095
      g.rod(brass, [x, 0.76, 0.053], [x, 1.453, 0.053], 0.02, metal, 9)
      for (const h of [0.797, 1.421]) g.rod(bronze, [x, h, 0.051], [x, h, -0.036], 0.018, metal, 7)
      g.box(bronze, u + (j * open) / 4, 0.999, -0.003, open / 2 - 0.021, 0.04, 0.038, metal)
      b.box(0x544739, u + (j * open) / 4, 0.138, -0.013, open / 2 - 0.038, 0.173, 0.056, metal)
      for (let k = 1; k <= 4; k++)
        f.rod(
          ivory,
          [u + j * open * k * 0.105, 1.311, -0.046],
          [u + j * open * k * 0.105, 1.311, -0.031],
          0.011,
          0,
          8,
        )
    }
    runner(s, u, 0.037, -0.827, open - 0.195, 1.277)
    // Recessed second frame is dry even in driving rain.
    for (let j = -2; j <= 2; j++)
      b.box(bronze, u + j * (open - 0.041) * 0.25, 1.197, -1.731, 0.045, 2.315, 0.076, metal)
    b.box(0x574836, u, 2.333, -1.731, open, 0.069, 0.121, metal)
    s.casePane(u, 1.182, -1.756, open, 2.254)
    spots(s, top - 0.013, -0.645, span, 3, u)
  }
  if (north) {
    for (const j of [-1, 1]) {
      const u = j * 2.386
      glazing(s, u, -0.015, 1.528, cross, 2, 0.062, bronze)
      b.box(bronze, j * 1.594, 1.194, -2.394, 0.054, 2.331, 1.36, metal)
    }
    flowerBuckets(s, -2.337, -0.803)
    b.box(walnut, 2.391, 1.325, -0.88, 1.182, 1.942, 0.168, wood)
    b.sign(plate.foyer, 2.391, 1.353, -0.788, 1.053, 1.768)
    frame(g, 2.391, 1.343, -0.772, 1.1, 1.843, 0.032, brass)
  }
  b.box(0x897259, 0, top - 0.163, -2.511, w - 0.19, 0.343, d - 0.978)
  b.box(0xffe2ab, 0, top - 0.342, -3.341, w - 0.27, 0.024, 0.114, light)
  for (const j of [-1, 1]) {
    const u = j * (w / 2 - 0.829)
    cabinet(s, u, 0.037, -3.21, 1.232, 0.761, 0.783, 2, walnut, brass)
    for (let k = 0; k < 3; k++) pendant(s, u + (k - 1) * 0.389, 0.804, -3.184, k + (j > 0 ? 1 : 0))
    b.box(brass, u, 1.242, -3.22, 1.208, 0.021, 0.75, metal)
    b.box(0xffeace, u, 1.222, -3.053, 1.162, 0.015, 0.066, light)
    for (const a of [-1, 1]) g.box(brass, u + a * 0.591, 1.017, -2.862, 0.025, 0.439, 0.032, metal)
    s.casePane(u, 1.009, -2.85, 1.183, 0.452)
    b.box(0xa08d70, u, 1.841, -d + 0.102, 1.251, 1.774, 0.084, metal)
    b.box(j > 0 ? 0x153e44 : 0x9b7350, u, 1.841, -d + 0.158, 1.174, 1.697, 0.023, wood)
    if (j > 0) b.sign(plate.watch, u, 1.911, -d + 0.176, 1.11, 1.114)
    else {
      b.sign(plate.scarves, u, 1.976, -d + 0.176, 1.099, 0.729)
      g.sign(plate.visitor, u, 1.319, -d + 0.179, 0.89, 0.223)
    }
  }
  b.box(0x393235, 0, 1.424, -d + 0.09, 1.734, 2.81, 0.144)
  for (const j of [-1, 1]) b.box(0x938374, j * 0.376, 1.332, -d + 0.154, 0.74, 2.573, 0.071, metal)
  b.sign(plate.visitor, 0, 2.745, -d + 0.178, 1.213, 0.297, 0, 0, backlit)
  spots(s, top - 0.355, -2.367, w - 0.336, 5)
}

// The paired posters face the rotary. They are recessed in a single glazed
// case below the louvres, not repeated along every wall of the south wing.
function rotaryCase(s: Store) {
  const { base: b, goods: g } = s
  const w = s.width
  room(s, 3.974, 0.551, 0x36302f, 0x353034)
  b.box(0x393538, 0, 0.337, -0.127, w, 0.757, 0.313, metal)
  b.box(0x383738, 0, 3.163, -0.113, w, 1.675, 0.301, metal)
  b.box(0x1b191e, 0, 3.184, 0.049, 2.522, 1.043, 0.078)
  for (let j = 0; j < 11; j++)
    g.box(0x585651, 0, 2.754 + j * 0.083, 0.105, 2.46, 0.023, 0.086, metal, 0, -0.263)
  glazing(s, 0, 0.006, w - 0.232, 2.355, 1, 0.716, 0x40393c)
  for (const i of [-1, 1]) {
    const x = i * 0.643
    b.box(0x866c54, x, 1.53, -0.287, 1.199, 1.506, 0.055, metal)
    b.sign(i < 0 ? plate.show : plate.flowers, x, 1.531, -0.251, 1.14, 1.459, 0, 0, backlit)
    frame(g, x, 1.53, -0.247, 1.186, 1.507, 0.019, brass)
    b.box(0xffecc7, x, 2.271, -0.157, 1.189, 0.023, 0.061, light)
  }
  b.box(0x9d8d78, 0, 0.722, -0.021, w - 0.076, 0.043, 0.156, metal)
  b.box(0x888078, 0, 0.095, -0.016, w, 0.196, 0.123, metal)
}

function textiles(s: Store) {
  const { base: b, goods: g, small: f } = s
  b.box(0xd9b69b, 0.766, 1.851, -1.591, 2.921, 1.912, 0.076, wood)
  b.sign(plate.scarves, 0.766, 1.855, -1.542, 2.803, 1.746)
  b.rod(brass, [-2.08, 2.03, -0.827], [-0.592, 2.03, -0.827], 0.019, metal)
  for (const x of [-2.05, -0.634]) {
    b.pot(brass, x, 1.219, -0.827, 0.018, 1.646, 1, metal)
    g.pot(bronze, x, 0.414, -0.827, 0.076, 0.023, 1, metal)
  }
  // The woven pattern follows a curved cross-section. Alternate the
  // drape and the folded end; the fabric loops over the hanging bar.
  for (let i = 0; i < 6; i++) {
    const x = -1.877 + i * 0.218,
      h = i % 3 === 1 ? 0.706 : 0.613 + 0.086 * Math.cos(i * 3.67)
    const colour = colours[(i + 1) % 7]
    g.add(part('Scarf'), colour, [x, 2.066 - h, -0.79], [0.927, h / 0.331, 1], i % 3 === 2 ? plaid : linen)
    g.box(colour, x - 0.014, 2.037, -0.813, 0.124, 0.048, 0.086, linen)
    for (let j = 0; j < 5; j++)
      f.rod(
        colour,
        [x - 0.047 + 0.033 * j, 2.112 - h, -0.771],
        [x - 0.038 + 0.032 * j, 2.027 - h, -0.765],
        0.003,
        linen,
      )
  }
  for (let i = 0; i < 3; i++) {
    const h = [0.317, 0.737, 0.462][i],
      x = [-0.943, 0.207, 1.486][i]
    b.box(i === 1 ? walnut : ivory, x, 0.401 + h * 0.5, -0.712, 1.043, h, 0.673, wood)
    b.box(brass, x, 0.401 + h, -0.712, 1.054, 0.022, 0.683, metal)
    if (i !== 1) knit(g, x - 0.168, 0.415 + h, -0.733, i + 1, i ? 3 : 4)
    const center = i === 1 ? x : x + 0.254
    g.pot(brass, center, 0.434 + h, -0.676, 0.079, 0.021, 1, metal)
    g.pot(brass, center, 0.538 + h, -0.676, 0.009, 0.212, 1, metal)
    hat(s, center, 0.64 + h, -0.676, i * 2 + 1)
  }
}

function leather(s: Store) {
  const { base: b, goods: g } = s
  const green = 0x33544b
  // Stepped plinths and suspended brass shelves behind the front row.
  for (let i = 0; i < 3; i++) {
    const x = -1.438 + 1.441 * i
    const high = i === 1 ? 2.493 : i === 0 ? 2.209 : 2.373
    b.box(i === 1 ? green : 0xdbb68f, x, 0.397 + high * 0.5, -1.52, 1.416, high, 0.148, wood)
    const lower = 1.394 + (i === 1 ? 0.083 : -0.073)
    const stop = lower - 0.068 // seat in the brass nut on the lower carrier
    for (const u of [-0.502, 0.502])
      b.pot(brass, x + u, (3.201 + stop) / 2, -1.183, 0.012, 3.201 - stop, 1, metal)
    for (let j = 0; j < 2; j++) {
      const top = lower + 0.693 * j
      b.box(0xba9062, x, top - 0.022, -1.179, 1.172, 0.044, 0.419, wood)
      b.box(0xffeabb, x, top - 0.055, -1.014, 1.103, 0.014, 0.038, light)
      for (let k = 0; k < (i === 1 ? 1 : 2); k++) {
        const u = x + (i === 1 ? 0 : k * 0.535 - 0.266)
        bag(s, u, top + 0.002, -1.16, i * 5 + j * 2 + k, 0.213 * Math.cos(i + j + k))
        footShade(g, 0xba9062, [u, top, -1.16], 0.47, 0.31, wood)
      }
    }
    const y = [0.682, 0.899, 0.794][i]
    b.box(green, x, (y + 0.405) / 2, -0.486, 1.197, y - 0.405, 0.629, wood)
    b.box(brass, x, y - 0.012, -0.486, 1.211, 0.028, 0.637, metal)
    for (const k of [-1, 1]) {
      const u = x + k * 0.237
      bag(s, u, y + 0.006, -0.488, i + (k > 0 ? 1 : 4), -0.191 * k)
      footShade(g, brass, [u, y + 0.002, -0.488], 0.473, 0.332, metal)
    }
  }
}

function jewellery(s: Store) {
  const { base: b, goods: g, small: f } = s
  b.box(0x1d3e3a, 0, 1.717, -1.535, 4.558, 2.807, 0.155)
  b.sign(plate.watch, 0, 2.071, -1.44, 1.569, 1.492)
  for (let i = -2; i <= 2; i++) {
    const x = 0.865 * i,
      y = 1.324 - Math.abs(i) * 0.164
    b.pot(0xdfcfb5, x, (y + 0.415) / 2, -0.762, 0.333, y - 0.415, 1, wood, 18)
    b.pot(brass, x, y, -0.762, 0.348, 0.035, 1, metal, 20)
    b.pot(0x383b37, x, y + 0.024, -0.762, 0.301, 0.016, 1, fabric, 18)
    pendant(s, x, y + 0.033, -0.749, i + 2)
    // Rings and individual stands sit above the velvet top, not in the glass.
    for (const j of [-1, 1]) {
      const u = x + j * 0.169
      g.box(ivory, u, y + 0.052, -0.649, 0.086, 0.038, 0.082, satin)
      f.rod(brass, [u, y + 0.068, -0.671], [u, y + 0.106, -0.611], 0.019, metal, 9)
      f.oval(0x9bcee0, u, y + 0.111, -0.608, 0.012, 0.012, 0.011, 0, 0, satin, true)
    }
  }
  for (const j of [-1, 1]) {
    const x = j * 1.457
    b.rod(brass, [x, 3.172, -0.741], [x, 1.987, -0.741], 0.009, metal)
    b.pot(brass, x, 1.959, -0.741, 0.116, 0.127, 0.511, metal, 12)
    b.pot(0xffe3b3, x, 1.89, -0.741, 0.084, 0.019, 1, light, 12)
  }
}

function showcase(s: Store, fit: (s: Store) => void) {
  const { base: b } = s,
    w = s.width
  room(s, 3.389, 1.79, 0xe9dcc0, glassStop, 0.402)
  b.box(0x434144, 0, 0.152, -0.022, w, 0.501, 0.123, metal)
  b.box(0x544e48, 0, 3.217, -0.039, w, 0.369, 0.12, metal)
  b.box(0xb99764, 0, 0.397, -0.015, w, 0.044, 0.18, metal)
  b.box(0xffeec4, 0, 2.999, -0.227, w - 0.238, 0.028, 0.094, light)
  b.box(0xc8b798, 0, 3.228, -0.944, w - 0.22, 0.216, 1.552)
  spots(s, 3.107, -0.517, w - 0.411, 5, 0, true)
  glazing(s, 0, 0.019, w - 0.182, 3.067, 2, 0.405, glassStop, true)
  fit(s)
}

export function stationStores(w: World) {
  const tex = plazaArt(w)
  const north = windowAt(w, stationAt(-15.37, -1.629), gateYaw, 6.66, 0.19)
  vestibule(north, true)
  showWindow(north, 'northGate', tex, power, '東武 / 北口側の扉')
  const ads = windowAt(w, stationAt(28.392, 0.12), gateYaw, 3.584, 0.19)
  rotaryCase(ads)
  showWindow(ads, 'tobu', tex, (m) => 0.18 + 0.82 * displayPower(m, 480, 1320), '東武 / 広場の掲示')
}
export const wingFeatures = ['bridgeGate', 'tobuCloth', 'tobuBag', 'tobuJewels'] as const
const bays = ['扉', '服飾雑貨', 'バッグ', 'アクセサリー'] as const
export function wingStore(w: World, i: number, grade: number) {
  if (i >= bays.length) return false
  // The square pillars occupy the left 49.8 cm of each structural bay.
  const u = i * pitch + 0.243
  const s = windowAt(w, extension.at(u, offset), along, pitch - 0.472, grade)
  if (!i) vestibule(s, false)
  else showcase(s, [textiles, leather, jewellery][i - 1])
  // Four different installations share the same reflected plaza and opening hours.
  s.fit(wingFeatures[i])
  showWindow(s, 'accessories', plazaArt(w), power, '東武 / 連絡橋側の' + bays[i])
  return true
}

// Use opaque service bays, insets and dark high windows beyond the photographed
// storefronts. No invented tenants in the less documented southern section.
export function serviceBay(b: Batch, i: number, grade: number) {
  const u = i * pitch + 0.235
  const panel = i === 5 || i === 12 || i === 17
  const vent = [4, 6, 11, 15, 16, 19].includes(i)
  const base = grade - 0.06
  b.box(0xaca9a4, u, 1.675 + base / 2, 0.36, 5.147, 3.479 - base, 0.717, tile)
  b.box(0x625d5c, u, 0.131 + base, 0.716, 5.105, 0.318, 0.104, metal)
  if (panel) {
    const x = u + (i === 12 ? 1.01 : -0.714)
    b.box(0x474646, x, 1.185 + base, 0.756, 2.143, 2.467, 0.114, metal)
    for (let j of [-1, 1]) {
      b.box(0x85817b, x + j * 0.505, 1.173 + base, 0.818, 0.995, 2.315, 0.035, metal)
      b.box(0xccc6b7, x + j * 0.121, 1.157 + base, 0.86, 0.029, 0.356, 0.067, metal)
      b.box(0x35383b, x + j * 0.505, 1.812 + base, 0.85, 0.609, 0.469, 0.033)
    }
    b.box(0xffe8aa, x, 2.63 + base, 0.813, 0.743, 0.07, 0.199, light)
  } else if (vent) {
    b.box(0x67635f, u, 2.083, 0.753, 3.522, 1.083, 0.092)
    for (let j = 0; j < 15; j++)
      b.box(0x93928d, u, 1.624 + j * 0.065, 0.815, 3.466, 0.026, 0.078, metal, 0, -0.21)
  } else {
    const y = i < 10 ? 1.79 : 2.024
    b.box(0x302f31, u, y, 0.761, 4.632, 2.194, 0.101, metal)
    for (let j = -1; j <= 1; j++) {
      const x = u + j * 1.498
      b.box(0x3a4145, x, y, 0.817, 1.464, 2.073, 0.043)
      b.box(0x938673, x, y + 0.57, 0.845, 1.472, 0.036, 0.05, metal)
      b.box(0x484847, x, y - 0.396, 0.845, 1.472, 0.055, 0.05, metal)
    }
  }
  for (const dx of [-2.023, 2.024]) b.box(0x797979, u + dx, 1.751, 0.726, 0.019, 3.39, 0.018, metal)
}
