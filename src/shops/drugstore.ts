import * as T from 'three'
import type { World } from '../world.ts'
import { gateYaw, west, localWest } from '../west.ts'
import type { Point } from '../bounds.ts'
import { Store, metal, satin, light, wrapper, tile, type V } from './mesh.ts'
import { setShopLight } from './retailLight.ts'
import { bottledStock, footShade } from './fixtures.ts'
import { offer, price, sleeve, stockList } from './packaging.ts'

// ceb28e30 in the west exit frame. The first floor has three panes of
// frontage, all on the same 557 mm collision allowance as the upper shell.
export const pharmacyCorners: Point[] = [
  [-35.6, 2.2],
  [-35.5, 10.7],
  [-37.6, 13.6],
  [-40.6, 15.4],
]
export const pharmacyId = 'ceb28e30'
export function drugstoreEdge(a: Point, b: Point) {
  const index = ([x, z]: Point) => {
    const [u, d] = localWest(x, z)
    return pharmacyCorners.findIndex(([mu, md]) => Math.hypot(mu - u, md - d) < 0.07)
  }
  const i = index(a),
    j = index(b)
  return i >= 0 && j >= 0 && Math.abs(i - j) === 1
}
const glazing = 0.529
const angles = pharmacyCorners
  .slice(1)
  .map(([u, d], i) => Math.atan2(d - pharmacyCorners[i][1], pharmacyCorners[i][0] - u))
export function pharmacyEdge(j: number) {
  const [u, d] = pharmacyCorners[j],
    [v, e] = pharmacyCorners[j + 1]
  const angle = angles[j]
  // Extend each front to the intersection of the two offset lines. Do not
  // leave wedge-shaped holes or a row of overlapping frames at the corners.
  const left = glazing * Math.tan(((angles[j - 1] ?? angle) - angle) * 0.5)
  const right = glazing * Math.tan((angle - (angles[j + 1] ?? angle)) * 0.5)
  const centre = (left - right) * 0.5
  const [x, z] = west(
    (u + v) * 0.5 + Math.cos(angle) * centre + Math.sin(angle) * glazing,
    (d + e) * 0.5 - Math.sin(angle) * centre + Math.cos(angle) * glazing,
  )
  return {
    origin: new T.Vector3(x, 0.19, z),
    yaw: angle + gateYaw,
    width: Math.hypot(v - u, e - d) + left + right,
  }
}
const steel = 0x878584,
  ink = 0x161e28,
  cream = 0xf5f0db
const grades = [
  [27, 24, 25, 26],
  [30, 31, 29, 28],
  [35, 32, 33, 34],
  [26, 27, 24, 25],
  [29, 28, 30, 31],
  [34, 33, 32, 35],
]

// The manufacturers, pack sizes, shelf plans and sale cards are invented.
// The close view adds a pump, a label around the curved body and a price
// rail. A single case stays inside the building's footprint at each corner.
function cosmetics(s: Store, x: number, width: number, bay: number, section: number) {
  const { base, goods, small } = s
  const deck = 0xf7f5ea
  const depth = section === 0 ? 0.326 : 0.286
  const lip = -0.114
  base.box(0x9b9481, x, 0.12, -0.273, width, 0.192, 0.321, metal)
  base.box(0xe3e0d1, x, 1.018, -0.432, width, 1.827, 0.036, satin)
  for (const f of [-1, 1]) {
    base.box(steel, x + f * (width / 2 - 0.019), 1.068, -0.415, 0.024, 1.76, 0.045, metal)
    goods.box(steel, x + f * (width / 2 - 0.023), 1.105, -0.268, 0.012, 1.51, 0.262, metal)
  }
  for (let row = 0; row < 5; row++) {
    const y = 0.274 + row * 0.329
    const pair = grades[(row + bay + section * 2) % grades.length]
    const cells = pair[0] < 32 ? (s.world.mobile ? 6 : 8) : 6
    const gap = (width - 0.058) / cells
    base.box(deck, x, y - 0.021, lip - depth * 0.5, width, 0.042, depth, satin)
    base.box(
      row % 3 === 1 ? 0xffcb22 : 0xf6eac4,
      x,
      y - 0.026,
      lip - 0.002,
      width,
      0.056,
      0.026,
      satin,
    )
    goods.box(steel, x, y + 0.005, lip - 0.006, width, 0.009, 0.019, metal)
    if (row !== 0)
      goods.box(0xffefd4, x, y - 0.046, lip - 0.066, width - 0.055, 0.009, 0.018, light)
    for (let a = 0; a < cells; a++) {
      const variant = Math.floor(((a + 0.03) * pair.length) / cells)
      const id = pair[variant]
      const lane = x + (a - (cells - 1) / 2) * gap
      const z = lip - 0.086 - s.random() ** 5 * 0.084
      const vacant = (a + 3 * row + bay * 7) % 29 === 15
      if (!vacant) {
        if (id < 32) {
          const pump = id >= 28
          // Include the 39 mm dispenser in the shelf clearance. The upper
          // light hangs lower than an ordinary shelf so it takes a short pack.
          const scale = pump
            ? (row === 4 ? 0.827 : 0.955) + 0.031 * (id % 3)
            : 0.844 + 0.044 * (id % 3)
          const rotation = (s.random() - 0.5) * 0.44
          bottledStock(s, id, [lane, y, z], scale, rotation, true)
          if (pump) {
            const top = y + 0.216 * scale
            small.pot(0xcfc1ae, lane, top + 0.012, z, 0.009, 0.027, 1, metal, 7)
            small.box(
              id === 28 ? ink : cream,
              lane + 0.012,
              top + 0.032,
              z,
              0.054,
              0.014,
              0.021,
              satin,
              rotation,
            )
          }
          footShade(small, deck, [lane, y, z], 0.124, 0.142, satin)
        } else {
          const h = [0.19, 0.146, 0.221, 0.135][id - 32]
          const w = gap * (id === 34 ? 0.563 : 0.86)
          const colour = stockList[id][2]
          goods.box(colour, lane, y + h / 2, z, w, h, 0.083, satin)
          goods.sign(sleeve(id), lane, y + h / 2, z + 0.042, w * 0.982, h * 0.959, 0, 0, wrapper)
          small.box(0xf2ccad, lane, y + h - 0.014, z, w + 0.003, 0.007, 0.084, metal)
          footShade(small, deck, [lane, y, z], w * 1.16, 0.109, satin)
        }
      }
      if (!a || pair[Math.floor(((a - 0.97) * pair.length) / cells)] !== id) {
        small.sign(
          price(id),
          lane,
          y - 0.026,
          lip + 0.012,
          Math.min(0.113, gap * 0.935),
          0.045,
          0,
          0,
          wrapper,
        )
      }
    }
  }
  base.box(cream, x, 1.891, -0.272, width, 0.086, 0.319, satin)
  base.box(0xffe9cc, x, 1.838, -0.163, width - 0.053, 0.018, 0.026, light)
  const number = [0, 1, 2, 4, 1, 2][bay % 6]
  // Promotional cards are clipped above the shelf, not over the products.
  if (section === 0 || bay % 2 === 0) {
    const w = Math.min(0.596, width - 0.22)
    goods.box(0x3a383a, x, 2.131, -0.225, w + 0.023, 0.37, 0.028)
    goods.sign(offer(number), x, 2.131, -0.208, w, 0.35, 0, 0, wrapper)
    for (const edge of [-1, 1])
      goods.box(steel, x + edge * w * 0.41, 1.957, -0.243, 0.016, 0.145, 0.023, metal)
  }
}

function entrance(s: Store, x: number, width: number, card: boolean) {
  const { base, goods } = s
  base.box(0x887867, x, 0.042, -0.234, width, 0.042, 0.406)
  base.box(0x37424b, x, 0.073, -0.159, width - 0.091, 0.013, 0.235)
  base.box(0x7b8181, x, 2.164, -0.118, width, 0.142, 0.232, metal)
  base.box(0xfff0d3, x, 2.101, -0.143, width * 0.82, 0.024, 0.093, light)
  for (const side of [-1, 1]) {
    const edge = x + side * (width / 2 - 0.044)
    base.box(steel, edge, 1.143, -0.061, 0.038, 2.091, 0.087, metal)
    goods.box(0xeee3d1, edge, 1.159, -0.017, 0.021, 0.435, 0.025, metal)
  }
  base.box(steel, x, 1.146, -0.021, width - 0.045, 0.049, 0.04, metal)
  base.box(steel, x, 0.108, -0.022, width, 0.082, 0.038, metal)
  base.box(0xefd969, x, 0.782, -0.021, width - 0.049, 0.077, 0.024, satin)
  base.box(0xaf2b1e, x, 0.724, -0.021, width - 0.049, 0.039, 0.024)
  if (card) {
    goods.box(0x7d5e40, x, 1.483, -0.092, 0.488, 0.304, 0.027)
    goods.sign(offer(3), x, 1.483, -0.076, 0.473, 0.287, 0, 0, wrapper)
  }
}

export function pharmacyShop(world: World, tex: T.Texture) {
  const groups = angles.map((_, j) => {
    const { origin, yaw, width } = pharmacyEdge(j)
    const s = new Store(world, origin, yaw, width, 7143 + 319 * j)
    const b = s.base
    const columns = j ? 3 : 8,
      step = width / columns
    if (!j) drugstoreRoom(s)
    // Short solid returns seal the window reveal against the two side streets.
    if (j !== 1)
      b.box(0x584e42, (j ? -1 : 1) * (width * 0.5 - 0.027), 1.51, -0.311, 0.067, 2.99, 0.702, metal)
    b.box(ink, 0, 2.914, -0.206, width, 0.213, 0.518, metal)
    b.box(0xfabe18, 0, 2.968, 0.059, width, 0.129, 0.134, satin)
    b.box(0xe07412, 0, 2.888, 0.069, width, 0.041, 0.139, satin)
    b.box(0xc9b897, 0, 0.042, -0.14, width, 0.072, 0.318, metal)
    b.box(steel, 0, 2.337, -0.005, width, 0.069, 0.063, metal)
    b.box(steel, 0, 2.803, -0.011, width, 0.063, 0.057, metal)
    for (const side of [-1, 1])
      b.box(0xeeb323, side * (width / 2 - 0.042), 1.489, -0.155, 0.088, 2.96, 0.347, satin)
    for (let i = 0; i < columns; i++) {
      const x = (i + 0.5) * step - width / 2
      const entry = j === 1 || (j === 0 && (i === 2 || i === 3))
      if (i) b.box(steel, x - step / 2, 1.423, -0.001, 0.046, 2.764, 0.053, metal)
      b.box(0xefe4cf, x, 2.681, -0.289, step - 0.097, 0.034, 0.054, light)
      b.box(0xfeefdd, x, 2.804, 0.125, step - 0.086, 0.042, 0.097, light)
      s.pane(x, 2.568, 0, step - 0.038, 0.408)
      s.pane(x, 1.216, 0, step - 0.046, 2.212)
      if (entry) entrance(s, x, step, i === 2)
      else cosmetics(s, x, step - 0.126, i, j)
    }
    const { g, rig, update } = s.display('matsukiyo', tex)
    g.name = 'station/drugstore/' + j
    world.scene.add(g)
    return { g, rig, update }
  })
  world.tick(() => {
    const light = world.business.light('pharmacy')
    for (const { rig, update } of groups) {
      setShopLight(rig.phase, world, light)
      update(world.walker)
    }
  })
  return groups
}

// A continuous, glazed room across the three returns. The plan follows
// parcel ceb28e30. Shelving and lighting remain a visual reconstruction;
// there is no player access to the merchandise floor.
function drugstoreRoom(s: Store) {
  const { base: b, goods: g, small: f } = s
  const local = (x: number, z: number) => {
    const p = new T.Vector3(x, 0, z).sub(s.origin).applyAxisAngle(new T.Vector3(0, 1, 0), -s.yaw)
    return new T.Vector2(p.x, -p.z)
  }
  const outline = pharmacyCorners.map((_, j) => {
    const i = Math.min(j, 2)
    const { origin, width, yaw } = pharmacyEdge(i)
    const u = width * (j < 3 ? 0.5 : -0.5)
    return local(origin.x + Math.cos(yaw) * u, origin.z - Math.sin(yaw) * u)
  })
  // Continue around the unglazed sides of the survey polygon.
  for (const [x, z] of [
    [131.63, -151.8],
    [129.21, -147.64],
    [130.4, -147.15],
    [126.87, -140.98],
  ])
    outline.push(local(x, z))
  // ShapeGeometry stores unscaled metres in its native UVs. Pin them to
  // the neutral swatch so a long room never samples a neighbouring sign.
  function slab(points: T.Vector2[]) {
    const plane = new T.ShapeGeometry(new T.Shape(points))
    plane.attributes.uv.array.fill(0.5)
    return plane
  }
  const floor = slab(outline)
  b.add(floor, 0xd3cfbf, [0, 0.061, 0], [1, 1, 1], tile, [-Math.PI / 2, 0, 0])
  const ceiling = slab(outline.map((v) => new T.Vector2(v.x, -v.y)))
  b.add(ceiling, 0xd9d5cd, [0, 2.927, 0], [1, 1, 1], 0, [Math.PI / 2, 0, 0])
  for (let i = 3; i < outline.length; i++) {
    const a = outline[i],
      p = outline[(i + 1) % outline.length]
    b.box(
      0xb1a995,
      (a.x + p.x) * 0.5,
      1.496,
      -(a.y + p.y) * 0.5,
      a.distanceTo(p),
      2.892,
      0.078,
      0,
      Math.atan2(p.y - a.y, p.x - a.x),
    )
  }
  // An inset threshold mat sits above both floor triangles.
  b.box(0x5b5653, 1.024, 0.065, -0.569, 2.071, 0.006, 0.772)
  for (let r = 0; r < 12; r++) f.box(0x716b67, 1.024, 0.069, -0.23 - r * 0.061, 2.036, 0.003, 0.028)
  // Light strips follow the aisles so a step along the kerb reveals the
  // receding stock through both doors.
  for (let i = 0; i < 5; i++) {
    const x = 3.15 - i * 1.94
    const z = i === 4 ? -1.141 : -0.402
    for (let t = 0; t < 3; t++) {
      const at = z - t * 1.776 - 0.841
      b.box(0xb1b6ae, x, 2.893, at, 0.348, 0.061, 1.676, metal)
      b.box(0xfff9ea, x, 2.851, at, 0.294, 0.023, 1.595, light)
    }
  }
  for (const [k, [x, z, width]] of [
    [-3.16, -2.623, 1.29],
    [0.726, -2.46, 1.31],
    [2.69, -2.891, 1.29],
    [-1.431, -6.126, 1.36],
    [-5.31, -4.934, 1.356],
    [0.64, -6.257, 1.32],
  ].entries()) {
    b.box(0xeee3bd, x, 0.869, z - 0.231, width, 1.611, 0.472, satin)
    b.box(0x295aa1, x, 1.643, z - 0.237, width + 0.059, 0.149, 0.564, satin)
    b.box(0xffd432, x, 1.78, z - 0.232, width + 0.065, 0.152, 0.571, satin)
    b.box(0xfffbce, x, 1.568, z + 0.035, width, 0.032, 0.084, light)
    for (let r = 0; r < 4; r++) {
      const y = 0.266 + 0.323 * r
      b.box(cream, x, y - 0.034, z + 0.106, width, 0.067, 0.265, satin)
      g.box(0xf1b622, x, y - 0.013, z + 0.238, width, 0.021, 0.015)
      const index = (r * 3 + k) % 4
      for (let a = 0; a < 6; a++) {
        const id = 24 + ((index * 2 + Math.floor(a * 0.5) + k) % 12)
        const w = (width - 0.113) / 6
        const u = x + (a - 2.5) * w
        const h = 0.176 + 0.026 * (id % 4)
        g.box(stockList[id][2], u, y + h / 2, z + 0.122, w - 0.019, h, 0.16, satin)
        g.sign(sleeve(id), u, y + h / 2, z + 0.203, w - 0.022, h, 0, 0, wrapper)
      }
    }
    if (k % 2 === 0) {
      for (const side of [-1, 1])
        f.rod(
          steel,
          [x + 0.23 * side, 2.923, z + 0.026],
          [x + 0.23 * side, 2.48, z + 0.026],
          0.006,
          metal,
        )
      g.box(0x505568, x, 2.333, z + 0.011, 0.687, 0.411, 0.048)
      g.sign(offer([1, 0, 2][k / 2]), x, 2.333, z + 0.037, 0.661, 0.392, 0, 0, wrapper)
    }
  }
  // Aisle endcaps run perpendicular to the front. Visible from the bevel.
  for (let j = 0; j < 2; j++) {
    const z = -3.85 - 1.272 * j
    const x = -3.23
    b.box(0xc8bdaf, x, 0.911, z, 0.754, 1.708, 1.263)
    for (let r = 0; r < 4; r++) {
      const y = 0.313 + 0.336 * r
      g.box(0xeee9d4, x - 0.49, y, z, 0.245, 0.038, 1.25)
      for (let k = 0; k < 6; k++) {
        const id = 24 + ((j * 5 + k + r * 3) % 12)
        const point: V = [x - 0.445, y + 0.143, z + (k - 2.5) * 0.193]
        g.box(stockList[id][2], ...point, 0.127, 0.249, 0.173, satin)
        g.sign(
          sleeve(id),
          point[0] - 0.065,
          point[1],
          point[2],
          0.172,
          0.248,
          -Math.PI / 2,
          0,
          wrapper,
        )
      }
    }
  }
}
