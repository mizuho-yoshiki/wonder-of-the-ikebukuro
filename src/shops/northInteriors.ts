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
  dark = 0x39231b,
  red = 0x9f3429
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
  const b = s.base,
    g = s.goods,
    f = s.small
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
  for (const x of [-1.16, 0.46]) {
    b.box(iron, x, 1.816, -3.28, 1.356, 1.596, 0.078)
    b.sign(mirror, x, 1.81, -3.233, 1.236, 1.488)
    for (const side of [-1, 1]) b.box(paper, x + side * 0.681, 1.814, -3.18, 0.046, 1.369, 0.074, light)
    b.oval(0xf5f4e8, x, 0.993, -2.906, 0.316, 0.111, 0.231, 0, 0, 0, true)
    b.oval(0x718f91, x, 1.068, -2.91, 0.232, 0.047, 0.159)
    g.rod(silver, [x, 0.996, -3.144], [x, 1.246, -3.144], 0.024, metal)
    g.rod(silver, [x, 1.246, -3.144], [x, 1.214, -2.977], 0.022, metal)
    for (const dx of [-0.384, 0.412, 0.504]) {
      const h = 0.13 + s.random() * 0.116
      g.pot(dx < 0 ? 0x5b908f : paper, x + dx, 0.968 + h / 2, -2.89, 0.041, h)
      f.pot(iron, x + dx, 0.982 + h, -2.89, 0.029, 0.042)
    }
  }
  b.sign(medallion, 1.69, 1.94, -3.328, 0.826, 0.826)
  for (const x of [-0.204, 1.38]) {
    const z = -1.15
    shadow(s, x, z, 0.527, 0.516)
    b.pot(silver, x, 0.139, z, 0.376, 0.096, 0.84, metal)
    b.pot(iron, x, 0.314, z, 0.128, 0.316, 1, metal)
    b.box(dark, x, 0.504, z, 0.766, 0.14, 0.731)
    b.oval(red, x, 0.604, z, 0.448, 0.144, 0.437, 0, 0, 0, true)
    b.box(red, x, 0.986, z - 0.35, 0.701, 0.744, 0.204, 0, 0, -0.131)
    b.oval(red, x, 1.337, z - 0.408, 0.357, 0.127, 0.115, 0, 0, 0, true)
    b.box(silver, x, 1.48, z - 0.428, 0.112, 0.282, 0.043, metal)
    b.oval(0x542624, x, 1.603, z - 0.418, 0.248, 0.142, 0.119, 0, 0, 0, true)
    for (const q of [-1, 1]) {
      b.rod(silver, [x + 0.35 * q, 0.53, z + 0.22], [x + 0.416 * q, 0.86, z + 0.22], 0.024, metal)
      b.box(0x302627, x + 0.412 * q, 0.874, z, 0.113, 0.092, 0.642)
      g.rod(silver, [x + 0.221 * q, 0.497, z + 0.27], [x + 0.221 * q, 0.235, z + 0.691], 0.021, metal)
    }
    b.box(iron, x, 0.24, z + 0.698, 0.612, 0.039, 0.206, metal)
    for (let j = -3; j <= 3; j++)
      f.box(silver, x + j * 0.073, 0.26, z + 0.698, 0.021, 0.015, 0.198, metal)
  }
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
  const b = s.base,
    g = s.goods,
    f = s.small
  counter(s, -0.611, -1.521, 2.262, 0x426554)
  // Loose branches break up the outline above the covered buckets. Keep the
  // big leaves and kraft paper in the fixed mesh when petals fade out.
  const colors = [0xffdf73, 0xec997d, 0xf3dbc9, 0xe75f64, 0xb19bc6, 0xfdb84d]
  function stems(x: number, y: number, z: number, k: number, tall: boolean) {
    const base = tall ? 0.364 : 0.263
    b.pot([0x6e9990, 0xb9ac91, 0xac7860][k % 3], x, y + base / 2, z, 0.133, base, 1.28, metal)
    b.pot(0x3d6251, x, y + base, z, 0.179, 0.032, 1, wood)
    const size = tall ? 0.311 : 0.249
    b.pot(k % 2 ? 0xb89866 : 0xd9be89, x, y + base + 0.112, z, 0.092, 0.265, 2.24)
    b.pot(0x384b3a, x, y + base + 0.237, z, 0.183, 0.032)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4 + k,
        dx = Math.sin(a),
        dz = Math.cos(a)
      const X = x + dx * (j === 0 ? 0.025 : size * 0.73),
        Z = z + dz * (j === 0 ? 0.025 : size * 0.73)
      const Y = y + base + (tall ? 0.939 : 0.483) + s.random() * 0.201
      b.rod(0x436239, [x, y + base, z], [X, Y, Z], 0.011)
      b.oval(
        j % 2 ? 0x335d46 : 0x669054,
        x + dx * 0.159,
        Y - 0.188,
        z + dz * 0.159,
        0.063,
        0.173,
        0.05,
        -0.69,
        a,
      )
      const tint = colors[(j === 3 ? k + 1 : k) % colors.length]
      g.oval(tint, X, Y, Z, 0.094, 0.062, 0.094)
      f.oval(0xdb9b3a, X, Y + 0.051, Z, 0.035, 0.032, 0.029)
      for (let q = 0; q < 4; q++) {
        const angle = (q * Math.PI) / 2 + j
        f.oval(
          tint,
          X + Math.cos(angle) * 0.078,
          Y + 0.016,
          Z + Math.sin(angle) * 0.078,
          0.059,
          0.048,
          0.045,
          0.3,
          angle,
        )
      }
    }
  }
  for (const [x, z, k] of [
    [-1.774, -0.51, 0],
    [-0.992, -0.7, 2],
    [0.097, -0.585, 3],
    [0.855, -0.694, 1],
    [2.447, -0.594, 4],
  ]) {
    shadow(s, x, z, 0.355, 0.31)
    stems(x, 0.068, z, k, k === 2 || k === 1)
  }
  b.box(walnut, 2.642, 0.35, -1.627, 1.922, 0.557, 1.022, wood)
  b.box(oak, 2.647, 0.667, -1.627, 2.04, 0.105, 1.063, wood)
  stems(2.026, 0.719, -1.481, 2, false)
  stems(2.913, 0.719, -1.78, 3, true)
  for (let j = 0; j < 3; j++) {
    const x = 1.128 + j * 1.067
    b.rod(iron, [x, 2.819, -2.731], [x, 2.234, -2.731], 0.011)
    b.pot(0xa76849, x, 2.146, -2.731, 0.118, 0.21, 1.43)
    for (let k = 0; k < 8; k++)
      g.oval(
        k % 2 ? 0x5e7944 : 0x477252,
        x + Math.cos(k) * 0.158,
        2.069 + s.random() * 0.315,
        -2.608 + Math.sin(k) * 0.119,
        0.092,
        0.224,
        0.086,
        Math.cos(k) * 0.89,
        k,
      )
  }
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
  const b = s.base,
    g = s.goods,
    f = s.small
  counter(s, -0.67, -1.513, 2.154, dark)
  for (let j = 0; j < 21; j++)
    b.box(j % 3 ? oak : walnut, -3.4 + 0.34 * j, 1.48, -3.275, 0.305, 2.686, 0.092, wood)
  const shape = new T.Shape()
  shape.moveTo(0, 0.245)
  shape.bezierCurveTo(0.214, 0.247, 0.161, 0.097, 0.142, 0.062)
  shape.bezierCurveTo(0.098, -0.027, 0.23, -0.037, 0.204, -0.165)
  shape.bezierCurveTo(0.182, -0.328, -0.182, -0.328, -0.204, -0.165)
  shape.bezierCurveTo(-0.23, -0.037, -0.098, -0.027, -0.142, 0.062)
  shape.bezierCurveTo(-0.161, 0.097, -0.214, 0.247, 0, 0.245)
  const body = new T.ExtrudeGeometry(shape, {
    depth: 0.119,
    bevelEnabled: false,
    curveSegments: s.world.mobile ? 4 : 7,
  })
  const uv = body.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, 0.5)
  function acoustic(x: number, y: number, z: number, tint: number) {
    b.add(body, tint, [x, y, z], [1, 1, 1], wood)
    b.box(iron, x, y + 0.363, z + 0.081, 0.067, 0.612, 0.053)
    b.box(walnut, x, y + 0.729, z + 0.073, 0.094, 0.191, 0.064, wood)
    b.oval(0x50352b, x, y + 0.012, z + 0.122, 0.075, 0.075, 0.007, 0, 0, 0, true)
    g.oval(0x1d1b1b, x, y + 0.012, z + 0.132, 0.058, 0.058, 0.007, 0, 0, 0, true)
    b.box(dark, x, y - 0.134, z + 0.132, 0.157, 0.033, 0.025)
    for (let k = 0; k < 12; k++) f.box(silver, x, y + 0.13 + k * 0.04, z + 0.123, 0.068, 0.005, 0.007)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        g.box(silver, x + side * 0.058, y + 0.659 + j * 0.063, z + 0.069, 0.031, 0.022, 0.026)
      for (let q = 0; q < 3; q++)
        f.box(0xe4cbaa, x + side * (q + 0.5) * 0.009, y + 0.273, z + 0.144, 0.002, 0.811, 0.005)
    }
  }
  b.box(iron, 0.104, 2.147, -3.11, 6.17, 0.103, 0.127)
  for (let j = 0; j < 6; j++) {
    const x = -2.547 + j * 1.02
    acoustic(x, 1.46, -3.017, [0xdc9c49, 0x973923, 0xd3ae74, 0x402626, 0xc18b45, 0x974a21][j])
    g.rod(iron, [x, 2.129, -3.087], [x, 2.129, -2.893], 0.048)
  }
  b.box(0x413124, 1.864, 0.227, -0.779, 3.174, 0.31, 0.951, wood)
  for (const [x, tint] of [
    [0.864, 0xeeb662],
    [2.797, 0xae4d2b],
  ]) {
    b.rod(iron, [x, 0.367, -0.791], [x, 1.413, -0.791], 0.026)
    b.rod(iron, [x - 0.233, 0.379, -0.464], [x + 0.236, 0.379, -0.96], 0.023)
    acoustic(x, 0.739, -0.693, tint)
  }
  b.box(iron, 1.837, 0.729, -0.817, 0.94, 0.686, 0.453)
  b.box(0x8b775d, 1.837, 0.696, -0.578, 0.863, 0.533, 0.022)
  for (let j = 0; j < 17; j++) g.box(dark, 1.454 + j * 0.048, 0.693, -0.561, 0.012, 0.489, 0.016)
  for (let j = 0; j < 6; j++) f.oval(brass, 1.615 + j * 0.087, 1.006, -0.58, 0.027, 0.026, 0.031)
  b.sign(print(4), -0.692, 0.618, -1.182, 1.074, 0.532)
}
