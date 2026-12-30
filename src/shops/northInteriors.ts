import { condiments, noodleBar } from './dining.ts'
import { cups, plates, kettle, grinder } from './crockery.ts'
import { stockBench, donburi, burner, paperSlips, noren, placard, hood, stool } from './serviceware.ts'
import { baskets } from './laneCounters.ts'
import { dish } from './diningArt.ts'
import * as T from 'three'
import { type Store, wood, metal, light, menuLamp, fabric, print as painted } from './mesh.ts'
import { print, spiral, mirror, medallion } from './northSigns.ts'

const silver = 0xcad3ce,
  iron = 0x282425,
  brass = 0xc4975d,
  paper = 0xffedd3,
  walnut = 0x633b26,
  oak = 0xb07945,
  dark = 0x39231b
const pool = new T.CircleGeometry(1, 16).rotateX(-Math.PI / 2)
function shadow(s: Store, x: number, z: number, rx: number, rz: number) {
  s.base.add(pool, 0x382b24, [x, 0.07, z], [rx, 1, rz])
}
function counter(s: Store, x: number, z: number, width: number, finish: number) {
  const b = s.base
  b.box(0x332519, x, 0.147, z, width - 0.055, 0.187, 0.554)
  b.box(finish, x, 0.561, z, width, 0.792, 0.595, wood)
  b.box(oak, x, 1.005, z, width + 0.08, 0.096, 0.744, wood)
  b.box(dark, x, 0.94, z + 0.31, width, 0.041, 0.051)
  for (let i = 0.14; i < width; i += 0.18)
    s.goods.box(oak, x - width / 2 + i, 0.551, z + 0.302, 0.02, 0.742, 0.024, wood)
}

// Enamel hydraulic chairs, porcelain basin, articulated taps and the striped pole.
export function barber(s: Store) {
  const b = s.base
  const pole = new T.CylinderGeometry(0.155, 0.155, 0.92, 16, 1, true)
  b.add(pole, 0xffffff, [-2.064, 1.923, 0.632], [1, 1, 1], painted, [0, 0, 0], spiral)
  for (const side of [-1, 1]) {
    const y = 1.923 + side * 0.488
    b.box(iron, -2.064, y, 0.382, 0.087, 0.071, 0.547, metal)
    b.pot(silver, -2.064, y, 0.632, 0.18, 0.107, 1, metal)
    b.oval(paper, -2.064, y + side * 0.065, 0.632, 0.154, 0.107, 0.154, 0, 0, light, true)
  }
  b.box(0x263a42, 0, 0.49, -3.011, 4.26, 0.86, 0.572)
  b.box(paper, 0, 0.93, -3.011, 4.31, 0.067, 0.641)
  // The chairs face these mirrors, with the sinks and a service aisle between them.
  for (const x of [-0.26, 1.34]) {
    b.box(iron, x, 1.816, -3.28, 1.356, 1.596, 0.078)
    b.sign(mirror, x, 1.81, -3.233, 1.236, 1.488)
    for (const side of [-1, 1]) b.box(paper, x + side * 0.681, 1.814, -3.18, 0.046, 1.369, 0.074, light)
    shadow(s, x, -1.268, 0.484, 0.44)
  }
  b.sign(medallion, -1.586, 1.94, -3.328, 0.826, 0.826)
}

export function parlor(s: Store) {
  const b = s.base,
    g = s.goods,
    d = s.small
  const velvet = 0x6c2625
  counter(s, -0.093, -1.569, 1.74, 0x683523)
  // Rather than identical sets, the older coffeehouse stores the cups
  // by outline and the beans in brass-lidded canisters above the bar.
  b.box(walnut, -0.338, 0.536, -3.104, 3.753, 0.939, 0.445, wood)
  b.box(oak, -0.338, 1.029, -3.103, 3.836, 0.051, 0.483, wood)
  grinder(s, 0.81, 1.055, -3.059, 0x763024, 0.77)
  grinder(s, 1.254, 1.055, -3.059, 0x40473c, 0.626)
  for (let j = 0; j < 3; j++) plates(s, -1.859 + 0.302 * j, 1.055, -3.107, 10 - j * 2, paper)
  for (const y of [1.329, 1.786, 2.277]) {
    b.box(dark, -0.736, y, -3.171, 2.786, 0.057, 0.33, wood)
    b.box(0xffb370, -0.738, y - 0.039, -3.017, 2.582, 0.018, 0.031, light)
    for (let j = 0; j < 9; j++) {
      const u = -1.946 + j * 0.303,
        top = y + 0.029
      if (y === 1.786) {
        const color = [0x923d2f, 0x274334, 0x293748][Math.floor(j / 3)]
        g.pot(color, u, top + 0.137, -3.145, 0.109, 0.273, 1, metal, 14)
        g.pot(brass, u, top + 0.283, -3.145, 0.114, 0.022, 1, metal, 14)
        d.box(paper, u, top + 0.154, -3.033, 0.092, 0.074, 0.007)
        for (let k = 0; k < 3; k++)
          d.box(color, u, top + 0.172 - 0.018 * k, -3.029, 0.061 - k * 0.005, 0.006, 0.003)
      } else {
        if (j === 6 && y > 2) continue
        cups(g, u, top, -3.113, (j % 3) + 1, j < 5 ? paper : 0xb2cecc)
        d.rod(brass, [u - 0.126, top - 0.034, -2.981], [u + 0.119, top - 0.034, -2.981], 0.007, metal)
      }
    }
  }
  placard(s, 'parlor', 1.599, 2.095, -3.283, 0.824, brass)
  kettle(s, 0.537, 1.053, -1.557, 1.141, brass, 0.321)
  cups(g, -0.743, 1.053, -1.637, 3, paper)
  for (let i = 0; i < 3; i++) plates(s, -0.417 + i * 0.258, 1.055, -3.119, 5 + i, 0xc8e1dc)
  // Brass coffee siphons. Clear upper chambers surround the filter.
  for (const x of [-0.39, -0.09, 0.21]) {
    g.pot(brass, x, 1.094, -1.514, 0.118, 0.077, 0.73, metal)
    g.rod(brass, [x - 0.106, 1.095, -1.516], [x - 0.106, 1.581, -1.516], 0.013)
    // Keep the idle siphons transparent. The brass burner has no open flame.
    s.panes.pot(paper, x, 1.267, -1.52, 0.096, 0.17, 0.756, 1, 16)
    if (x === -0.09) g.oval(0x392724, x, 1.245, -1.52, 0.077, 0.067, 0.077, 0, 0, 0, true)
    s.panes.pot(paper, x, 1.454, -1.52, 0.078, 0.194, 1.24, 1, 16)
    if (x === -0.09) d.pot(0x58311c, x, 1.383, -1.52, 0.076, 0.057, 1.04)
    d.pot(brass, x, 1.448, -1.52, 0.086, 0.023, 1, metal)
    d.rod(silver, [x, 1.38, -1.52], [x, 1.524, -1.52], 0.008, metal)
    g.box(walnut, x - 0.124, 1.387, -1.521, 0.035, 0.262, 0.058, wood)
    d.pot(iron, x, 1.554, -1.52, 0.102, 0.029)
  }
  b.box(dark, 2.074, 0.22, -1.493, 0.525, 0.313, 2.252, wood)
  b.box(velvet, 2.074, 0.487, -1.493, 0.622, 0.33, 2.39, fabric)
  for (let i = 0; i < 6; i++)
    g.box(0x833533, 2.023, 0.626, -0.502 - i * 0.394, 0.565, 0.074, 0.385, fabric)
  b.box(velvet, 2.361, 1.043, -1.493, 0.157, 0.943, 2.38, fabric)
  b.box(brass, 2.361, 1.521, -1.493, 0.162, 0.043, 2.411, metal)
  for (let i = 0; i < 11; i++) g.box(0x401f1e, 2.268, 1.038, -0.412 - i * 0.215, 0.022, 0.874, 0.018)
  for (const z of [-0.795, -2.052]) {
    const x = 1.428
    shadow(s, x, z, 0.434, 0.386)
    b.pot(iron, x, 0.106, z, 0.306, 0.071, 0.78)
    b.pot(brass, x, 0.439, z, 0.042, 0.649, 1, metal)
    b.pot(walnut, x, 0.796, z, 0.423, 0.079, 1, wood, 18)
    b.pot(0xe2ceb1, x, 0.84, z, 0.408, 0.016, 1, 0, 18)
    g.box(velvet, x + 0.071, 0.86, z - 0.071, 0.244, 0.024, 0.182, wood, 0.19)
    d.box(0xf4d8b6, x + 0.075, 0.874, z - 0.071, 0.171, 0.005, 0.117, 0, 0.19)
    for (let j = 0; j < 4; j++)
      d.box(walnut, x + 0.061 + j * 0.004, 0.877, z - 0.102 + j * 0.021, 0.112, 0.002, 0.006, 0, 0.19)
    g.pot(0x34624e, x - 0.204, 0.976, z - 0.135, 0.043, 0.252, 0.62)
    d.rod(0x568043, [x - 0.204, 1.105, z - 0.135], [x - 0.246, 1.246, z - 0.108], 0.006)
    g.oval(0xf8c563, x - 0.246, 1.256, z - 0.108, 0.064, 0.053, 0.052)
  }
  for (let j = 0; j < 3; j++)
    s.fixture(2.451, -0.606 - 0.873 * j, -Math.PI / 2, () => {
      b.box(brass, 0, 2.027, 0, 0.546, 0.627, 0.048, metal)
      b.box(walnut, 0, 2.027, 0.024, 0.487, 0.574, 0.016, wood)
      b.sign(j === 0 ? print(1) : medallion, 0, 2.022, 0.033, 0.459, j === 0 ? 0.284 : 0.452)
    })
}

export function bouquet(s: Store) {
  const b = s.base
  counter(s, -0.611, -1.891, 2.262, 0x426554)
  // Wrapped stems flank a free approach to the counter, with cut flowers
  // and hanging pots above the separate preparation bench.
  b.box(walnut, 2.642, 0.35, -1.627, 1.922, 0.557, 1.022, wood)
  b.box(oak, 2.647, 0.667, -1.627, 2.04, 0.105, 1.063, wood)
  b.sign(print(2), -0.913, 1.855, -3.329, 1.59, 0.846)
}

export function tsukemen(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  counter(s, 0.854, -1.504, 4.832, walnut)
  const top = 0.933
  stockBench(s, 0.43, top, -3.051, 5.835, 0.552, 0.068)
  hood(s, 0.438, -3.337, 3.544, 2.074, 2.81)
  for (const [x, r] of [
    [-0.922, 0.232],
    [0.837, 0.25],
    [1.536, 0.219],
  ])
    burner(s, x, top, -3.022, r, x < 0 || x > 1)
  baskets(s, -0.064, top, -3.041)
  for (let i = 0; i < 4; i++) {
    donburi(g, 2.164 + i * 0.279, top, -2.98, 4 + (i % 2), i < 2)
    donburi(g, -2.265 + i * 0.26, top, -2.956, 6 - i, i % 2 === 1)
  }
  paperSlips(s, 'tsukemen', 2.869, 2.44, -3.279, 0.243, 0.723)
  placard(s, 'tsukemen', -2.163, 1.908, -3.305, 0.866)
  for (let j = 0; j < 6; j++) {
    const x = -1.147 + j * 0.789
    shadow(s, x, -0.771, 0.329, 0.311)
    stool(s, x, -0.771, 0x542920, 0.065, 0.675)
    if (j % 2 === 0) condiments(s, x, 1.053, -1.669, oak)
    else noodleBar(s, x, 1.053, -1.531, j)
  }
  // A slim ticket machine, read by customers before joining the row.
  // The 1.14 m clear entrance at x = -2.85 is independent of the machine.
  // Turn the buttons towards the entrance. Keep the rear corner off
  // the first stool and leave the sliding panel a free track in front.
  s.fixture(-1.847, -0.699, -0.701, () => {
    b.box(0xb5a994, 0, 0.988, 0, 0.593, 1.826, 0.478, metal)
    b.box(iron, -0.001, 1.424, 0.255, 0.544, 0.842, 0.062)
    for (let j = 0; j < 4; j++) {
      const y = 1.714 - j * 0.183
      g.box(brass, 0, y, 0.303, 0.507, 0.143, 0.034)
      g.sign(dish('tsukemen', j), -0.036, y, 0.323, 0.396, 0.092, 0, 0, menuLamp)
      f.box(0xf58a5e, 0.205, y, 0.311, 0.046, 0.054, 0.033, light)
    }
    g.box(iron, 0, 0.829, 0.251, 0.362, 0.068, 0.05)
    b.box(iron, 0, 0.528, 0.275, 0.378, 0.106, 0.097)
    g.box(silver, 0, 0.461, 0.316, 0.403, 0.036, 0.136, metal)
  })
  b.box(walnut, 0, 2.77, 0.43, s.width, 0.15, 0.777, wood)
  noren(s, 'tsukemen', -0.084, 2.628, 4.863, 0.596, 0.657, 2.77)
  for (const t of [-1, 1]) g.box(brass, 2.585 * t, 2.723, 0.672, 0.038, 0.101, 0.161, metal)
  const lanternZ = 0.68
  for (const x of [-3.498, 3.433]) {
    b.rod(iron, [x, 2.957, lanternZ], [x, 2.512, lanternZ], 0.021)
    b.oval(0xee6035, x, 2.224, lanternZ, 0.194, 0.34, 0.194, 0, 0, light, true)
    for (const q of [-1, 1]) b.pot(iron, x, 2.224 + q * 0.314, lanternZ, 0.105, 0.074)
    for (let j = -5; j <= 5; j++)
      g.pot(0x992b1c, x, 2.224 + 0.046 * j, lanternZ, 0.198 * Math.sqrt(1 - (j * 0.136) ** 2), 0.009)
  }
}

export function guitar(s: Store) {
  const b = s.base
  counter(s, -0.67, -1.513, 2.154, dark)
  for (let j = 0; j < 21; j++)
    b.box(j % 3 ? oak : walnut, -3.4 + 0.34 * j, 1.48, -3.275, 0.305, 2.686, 0.092, wood)
  // Acoustic instruments hang from the rear rail. The two front stands
  // use the plinth, whose left end clears the end of the service counter.
  b.box(0x413124, 1.968, 0.224, -0.732, 2.946, 0.318, 0.901, wood)
  b.sign(print(4), -0.692, 0.618, -1.182, 1.074, 0.532)
}
