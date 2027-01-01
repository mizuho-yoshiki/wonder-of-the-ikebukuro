import { azaleaYaw, tubs } from './azaleaPlan.ts'
import * as T from 'three'
import type { World } from './world.ts'
import type { Point } from './bounds.ts'
import { Batch, streetLens, metal, type V } from './shops/mesh.ts'
import { elevation } from './pavement.ts'
import { finish } from './fixtures.ts'
import { StreetDetail } from './streetDetail.ts'
import { junctionCourses, kanameCourses, junctionRails, lampType, type Lamp } from './junctionKerbs.ts'
import { junctionArt, avenueTile, nameboard, unprinted } from './junctionArt.ts'
import { gates } from './junctionGates.ts'
import { apronLamps, apronBounds, busEdge, courtLamps, courtPosts } from './junctionGarden.ts'
import { junctionMasts, junctionCrossings } from './junctionPlan.ts'

const iron = 0x282b2c,
  band = 0x494946,
  cap = 0x1c2021,
  rimTone = 0x282f2f
type Corner = (typeof junctionCourses)[number]
const link = new T.TorusGeometry(0.022, 0.006, 3, 6)

// Keep the silhouette and the full chain permanent. Individual links,
// fixings, grate slots and fluting use the existing detail stream.
function bollard(b: StreetDetail, [x, z]: Point) {
  const y = elevation(x, z)
  b.pot(iron, x, y + 0.459, z, 0.091, 0.914, 0.57, 0, 8)
  b.box(cap, x, y + 0.029, z, 0.211, 0.058, 0.216)
  b.pot(band, x, y + 0.922, z, 0.084, 0.034, 0.93, metal, 10)
  b.oval(iron, x, y + 0.951, z, 0.052, 0.049, 0.052, 0, 0, 0, true)
  for (const h of [0.104, 0.268, 0.341, 0.523, 0.605, 0.832]) {
    b.pot(h === 0.341 || h === 0.832 ? cap : band, x, y + h, z, 0.1 - 0.037 * h, 0.022, 1, metal, 8)
  }
}
function railing(b: StreetDetail, corner: Corner) {
  for (const { start, end, first } of corner.fence) {
    if (first) bollard(b, start)
    bollard(b, end)
    const [x, z] = start,
      [u, v] = end
    const yaw = Math.atan2(z - v, u - x)
    const length = Math.hypot(u - x, v - z)
    const mizuki = (corner.id === 'east' || corner.id === 'c9') && x > -32 && z < -160
    if (mizuki) {
      for (const h of [0.33, 0.575, 0.824])
        b.rod(iron, [x, elevation(x, z) + h, z], [u, elevation(u, v) + h, v], 0.021)
      continue
    }
    for (const h of [0.341, 0.832]) {
      const point = (t: number): V => {
        const px = x + (u - x) * t,
          pz = z + (v - z) * t
        return [px, elevation(px, pz) + h - 0.34 * length * t * (1 - t), pz]
      }
      for (let i = 0; i < 7; i++)
        b.rod(i % 2 ? 0x6e7372 : 0x949491, point(i / 7), point((i + 1) / 7), 0.011)
      const count = Math.round(length / 0.108)
      for (let i = 1; i < count; i++) {
        const t = i / count
        const q = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, Math.atan(0.68 * t - 0.34), 'YXZ'))
        b.add(link, 0x999b94, point(t), [1.37, 0.72, 0.84], metal, q)
      }
    }
  }
}

function stones(b: StreetDetail, corner: Corner) {
  for (const {
    start: [x, z],
    end: [u, v],
    low,
  } of corner.stones) {
    const yaw = Math.atan2(z - v, u - x)
    const width = Math.hypot(u - x, v - z)
    const px = (x + u) * 0.5,
      pz = (z + v) * 0.5
    const y = elevation(px, pz)
    const college = px < -174.45 && pz > -172.95
    const lip = college ? 0xc1b6a1 : px < -127 && pz > -172 ? 0xa6a59e : 0x9d998e
    b.box(lip, px, y + (low ? -0.037 : 0.003), pz, width - 0.009, 0.1, 0.229, 0, yaw)
    b.box(
      college ? 0x938f80 : 0x777673,
      px + 0.279 * Math.sin(yaw),
      y - 0.016,
      pz + 0.279 * Math.cos(yaw),
      width - 0.008,
      0.042,
      0.333,
      0,
      yaw,
    )
    // Narrow slot in the rebuilt street's rainwater collection blocks.
    if (college && !low)
      b.box(
        0x3a3834,
        px + 0.181 * Math.sin(yaw),
        y + 0.008,
        pz + 0.181 * Math.cos(yaw),
        width - 0.051,
        0.004,
        0.024,
        metal,
        yaw,
      )
  }
  for (const {
    at: [x, z],
    yaw,
  } of corner.inlets) {
    const y = elevation(x, z)
    b.box(iron, x, y + 0.012, z, 0.685, 0.009, 0.297, 0, yaw)
    for (const side of [-1, 1])
      b.box(
        0x62625b,
        x + 0.139 * Math.sin(yaw) * side,
        y + 0.019,
        z + 0.139 * Math.cos(yaw) * side,
        0.701,
        0.012,
        0.021,
        metal,
        yaw,
      )
    for (let j = -8; j <= 8; j++)
      b.box(
        0x787670,
        x + 0.04 * j * Math.cos(yaw),
        y + 0.018,
        z - 0.04 * j * Math.sin(yaw),
        0.022,
        0.012,
        0.263,
        metal,
        yaw,
      )
  }
}

// The rebuilt avenue has a pleated lantern, with alternate crests and
// troughs cut into the rim. Its ribs stay visible against the opal panes.
function collegeLamp(b: StreetDetail, x: number, y: number, z: number, yaw: number) {
  const low: V[] = [],
    high: V[] = []
  for (let j = 0; j < 12; j++) {
    const a = yaw + (Math.PI * j) / 6
    const at = (r: number, h: number): V => [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]
    low.push(at(0.102, 4.512))
    high.push(j % 2 ? at(0.258, 5.268) : at(0.368, 5.43))
  }
  const panes = new T.BufferGeometry()
  const faces: number[] = []
  for (let j = 0; j < 12; j++) {
    const k = (j + 1) % 12
    faces.push(...low[j], ...high[j], ...high[k], ...low[j], ...high[k], ...low[k])
    faces.push(x, y + 5.316, z, ...high[k], ...high[j])
    b.rod(cap, low[j], high[j], 0.012, 0, 4)
    b.rod(iron, high[j], high[k], 0.018, 0, 4)
    b.rod(band, high[j], [x, y + 5.316, z], 0.012, metal, 4)
  }
  panes.setAttribute('position', new T.Float32BufferAttribute(faces, 3))
  panes.setAttribute('uv', new T.Float32BufferAttribute((faces.length / 3) * 2, 2))
  panes.computeVertexNormals()
  b.add(panes, 0xffefd4, [0, 0, 0], [1, 1, 1], streetLens)
  panes.dispose()
  b.pot(iron, x, y + 4.444, z, 0.056, 0.16, 2.084, 0, 10)
  b.box(iron, x, y + 3.331, z, 1.291, 0.029, 0.031, 0, yaw)
  for (const r of [-0.575, -0.133, 0.133, 0.575])
    b.add(link, band, [x + r * Math.cos(yaw), y + 3.298, z - r * Math.sin(yaw)], [0.866, 1, 1], metal, [
      0,
      yaw,
      0,
    ])
}

const lampHeight: Record<Lamp, number> = {
  azalea: 8.616,
  tall: 7.49,
  triple: 6.27,
  lantern: 4.734,
  frame: 4.683,
  hood: 4.119,
  folded: 4.401,
  pair: 5.35,
}
function lamp(b: StreetDetail, x: number, z: number, yaw: number, kind: Lamp) {
  const y = elevation(x, z)
  const height = lampHeight[kind]
  const local = (d: number, h: number, angle = yaw): V => [
    x + d * Math.cos(angle),
    y + h,
    z - d * Math.sin(angle),
  ]
  b.pot(iron, x, y + height * 0.5, z, 0.098, height, 0.69, 0, 10)
  b.pot(band, x, y + 0.373, z, 0.14, 0.746, 0.847, 0, 10)
  for (const h of [0.098, 0.212, 0.72, 1.61, 2.413, height - 0.325, height - 0.11])
    b.pot(h < 3 ? 0x615f55 : iron, x, y + h, z, h < 0.76 ? 0.153 : 0.109, 0.053, 1, metal)
  if (kind === 'folded') return collegeLamp(b, x, y, z, yaw)
  if (kind === 'hood') {
    // Square hipped lights in the narrow lane behind the chamfer.
    const tip: V = [x, y + height + 0.287, z]
    b.box(cap, ...local(0, height - 0.055), 0.619, 0.034, 0.619, 0, Math.PI / 4)
    b.box(0xfff2da, ...local(0, height + 0.013), 0.521, 0.119, 0.521, streetLens, Math.PI / 4)
    b.pot(iron, ...local(0, height + 0.169), 0.479, 0.222, 0.053, 0, 4)
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2
      b.rod(band, local(0.482, height + 0.052, a), tip, 0.019, 0, 4)
      b.rod(cap, local(0.431, height - 0.057, a), local(0.431, height + 0.077, a), 0.016)
    }
    b.rod(iron, local(0, 3.163), local(-0.79, 3.163), 0.022)
    b.rod(band, local(0, 3.393), local(-0.74, 3.163), 0.009, metal)
    return
  }
  if (kind === 'frame') {
    // A twin lantern across the pavement, enclosed by a rectangular
    // cage with clipped corners. Several carry brackets below the arm.
    const at = (d: number, h: number, u = 0): V => [
      x + Math.sin(yaw) * d + Math.cos(yaw) * u,
      y + h,
      z + Math.cos(yaw) * d - Math.sin(yaw) * u,
    ]
    b.box(0x473a32, ...at(0, 4.548), 0.067, 0.068, 1.613, 0, yaw)
    b.pot(0x45362e, ...at(0, 4.774), 0.073, 0.216, 0.104, 0, 6)
    for (const s of [-1, 1]) {
      const d = s * 0.792
      b.box(0x4c372d, ...at(d, 4.553), 0.083, 0.311, 0.078, 0, yaw)
      b.pot(0x44372f, ...at(d, 4.687), 0.197, 0.049, 1, 0, 6)
      b.pot(0xffe7c5, ...at(d, 4.885), 0.191, 0.351, 1, streetLens, 6)
      b.pot(0x5a493a, ...at(d, 5.093), 0.207, 0.063, 0.878, 0, 6)
      const frame = [
        [-0.265, 4.674],
        [-0.265, 5.011],
        [-0.155, 5.142],
        [0.155, 5.142],
        [0.265, 5.011],
        [0.265, 4.674],
        [-0.265, 4.674],
      ].map(([r, h]) => at(d + r, h))
      for (let i = 1; i < frame.length; i++) b.rod(0x49372e, frame[i - 1], frame[i], 0.024, 0, 5)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3,
          rib = (h: number) => at(d + 0.191 * Math.cos(a), h, 0.191 * Math.sin(a))
        b.rod(0x3c302a, rib(4.703), rib(5.073), 0.012, 0, 4)
      }
    }
    if (x > -163) {
      b.pot(0xddd8cd, ...at(0, 4.294), 0.148, 0.108, 1, 0, 10)
      b.oval(0x242223, ...at(0, 4.21), 0.139, 0.077, 0.139, 0, 0, 0, true)
      b.rod(cap, at(-0.104, 4.239), at(-0.173, 4.034), 0.012, metal)
      b.rod(cap, at(-0.173, 4.034), at(0, 3.978), 0.012, metal)
    }
    return
  }
  b.oval(iron, x, y + height + 0.096, z, 0.097, 0.169, 0.097, 0, 0, 0, true)
  if (kind === 'azalea') {
    // A low hexagonal lantern over the pavement, on a triangular bracket
    // with three open scrolls. A separate flat head lights the carriageway.
    const a = yaw + Math.PI / 2
    const p = (r: number, h: number) => local(r, h, a)
    b.rod(iron, p(0, 3.645), p(0.946, 3.811), 0.031)
    b.rod(iron, p(0.946, 3.677), p(0.946, 4.16), 0.036)
    for (const [u, r] of [
      [0.222, 0.144],
      [0.514, 0.118],
      [0.765, 0.096],
    ]) {
      const h = 3.645 + 0.176 * u + r
      let prev = p(u, h - r)
      for (let k = 1; k <= 10; k++) {
        const phi = (k * Math.PI) / 5,
          next = p(u + Math.sin(phi) * r, h - Math.cos(phi) * r)
        b.rod(band, prev, next, 0.013, metal)
        prev = next
      }
    }
    b.pot(band, ...p(0.946, 3.654), 0.064, 0.105, 0.781, metal, 8)
    b.pot(iron, ...p(0.946, 4.122), 0.139, 0.118, 0.881, 0, 6)
    b.pot(0xffeed6, ...p(0.946, 4.401), 0.093, 0.461, 2.24, streetLens, 6)
    b.pot(iron, ...p(0.946, 4.649), 0.239, 0.055, 1, 0, 6)
    b.pot(iron, ...p(0.946, 4.755), 0.25, 0.188, 0.25, 0, 6)
    b.pot(band, ...p(0.946, 4.911), 0.045, 0.177, 0.19, metal, 8)
    for (let j = 0; j < 6; j++) {
      const v = (j * Math.PI) / 3
      const rib = (r: number, h: number): V => {
        const [dx, dy, dz] = p(0.946, h)
        return [dx + Math.cos(v) * r, dy, dz + Math.sin(v) * r]
      }
      b.rod(iron, rib(0.101, 4.164), rib(0.219, 4.648), 0.013)
    }
    b.rod(iron, p(0, height - 0.715), p(-1.474, height - 0.329), 0.052)
    b.rod(iron, p(0, height - 1.125), p(-0.931, height - 0.471), 0.034)
    b.box(iron, ...p(-1.64, height - 0.318), 0.892, 0.121, 0.382, 0, a)
    b.box(band, ...p(-1.64, height - 0.258), 0.785, 0.083, 0.315, metal, a)
    b.box(0xfff9dc, ...p(-1.738, height - 0.385), 0.558, 0.029, 0.298, streetLens, a)
    return
  }
  if (kind === 'tall') {
    const az = yaw - Math.PI / 2
    b.rod(iron, local(0, height - 0.51), local(1.92, height - 0.51, az), 0.056)
    b.rod(iron, local(0, height - 0.95), local(1.14, height - 0.51, az), 0.027)
    b.box(0x454946, ...local(1.956, height - 0.53, az), 0.911, 0.134, 0.352, 0, az)
    b.box(0xfff4d6, ...local(1.953, height - 0.61, az), 0.736, 0.032, 0.276, streetLens, az)
    return
  }
  if (kind === 'lantern') {
    // Mizuki-dori, next to exit C9: the lantern over the pavement is
    // one arm lower. A slim secondary post joins the two arms.
    const a = yaw + Math.PI / 2
    const col = (r: number, h: number) => local(r, h, a)
    for (const h of [3.31, 3.98]) {
      b.rod(iron, col(0, h), col(1.041, h), 0.038)
      b.rod(band, col(0.532, h), col(0.692, h - 0.179), 0.021, metal)
      b.rod(band, col(0.692, h - 0.179), col(0.859, h), 0.021, metal)
    }
    b.rod(band, col(0.536, 3.29), col(0.536, 5.78), 0.029)
    for (const [u, h] of [
      [0, 4.734],
      [1.041, 3.986],
    ]) {
      b.pot(rimTone, ...col(u, h + 0.074), 0.147, 0.158, 0.79, 0, 6)
      b.pot(0xffedcc, ...col(u, h + 0.387), 0.112, 0.481, 1.897, streetLens, 6)
      b.pot(iron, ...col(u, h + 0.639), 0.255, 0.052, 1, 0, 6)
      b.pot(iron, ...col(u, h + 0.772), 0.281, 0.223, 0.139, 0, 6)
      b.pot(iron, ...col(u, h + 0.953), 0.039, 0.155, 0.47)
      for (let j = 0; j < 6; j++) {
        const [xx, , zz] = col(u, 0),
          r = (j * Math.PI) / 3
        b.rod(
          iron,
          [xx + 0.112 * Math.sin(r), y + h + 0.144, zz + 0.112 * Math.cos(r)],
          [xx + 0.214 * Math.sin(r), y + h + 0.626, zz + 0.214 * Math.cos(r)],
          0.013,
        )
      }
    }
    return
  }
  if (kind === 'triple') {
    // Kanamecho-dori, two curved arms along the kerb and a third one
    // over the pavement. Retain the finial, collars and opal dome.
    for (const az of [yaw, yaw + Math.PI, yaw + Math.PI / 2]) {
      const at = (u: number, v: number) => local(u, height + v, az)
      let last = at(0, -0.566)
      for (let j = 1; j <= 7; j++) {
        const t = j / 7,
          next = at(1.288 * t, -0.566 + 0.692 * (1 - (1 - t) ** 2))
        b.rod(iron, last, next, 0.039)
        last = next
      }
      b.rod(iron, last, at(1.288, -0.175), 0.036)
      b.rod(iron, last, at(1.288, 0.238), 0.023, metal)
      b.pot(iron, ...at(1.288, -0.235), 0.232, 0.254, 0.447, 0, 11)
      b.pot(0x777775, ...at(1.288, -0.389), 0.377, 0.141, 0.583, 0, 13)
      b.pot(0x9e8872, ...at(1.288, -0.462), 0.381, 0.037, 1, metal)
      b.oval(0xffefce, ...at(1.288, -0.524), 0.236, 0.164, 0.236, 0, 0, streetLens, true)
    }
    b.rod(iron, local(0, height - 0.898), local(-1.167, height - 0.898), 0.039)
    return
  }
  for (const d of [-1, 1]) {
    const h = height - 0.746
    const at = (s: number, y: number) => local(s * d, h + y)
    b.rod(band, at(0, -0.13), at(0.95, 0.043), 0.043)
    b.rod(band, at(0, 0.356), at(0.73, 0.397), 0.031)
    b.rod(iron, at(0.73, 0.397), at(0.95, 0.29), 0.029)
    b.pot(iron, ...at(0.93, 0.12), 0.254, 0.235, 0.373, 0, 13)
    b.pot(band, ...at(0.93, 0.02), 0.289, 0.059)
    b.oval(0xfff2ce, ...at(0.93, -0.071), 0.242, 0.112, 0.242, 0, 0, streetLens, true)
  }
}

function court(w: World) {
  // The seven globe lamps are seen from just beneath the canopy.
  // Share a smooth globe silhouette on both quality settings.
  const globe = new T.SphereGeometry(1, w.mobile ? 14 : 18, w.mobile ? 9 : 12)
  const b = new Batch(0, w.mobile)
  apronBounds(w)
  for (let i = 0; i < busEdge.length; i++) {
    const [x, z] = busEdge[i],
      y = elevation(x, z)
    // Two lines of satin tube with a crank in each support and dark clips.
    const post = (h: number): V => [x + (h >= 0.81 ? 0.112 : 0), y + h, z]
    b.pot(0x5b5752, x, y + 0.027, z, 0.086, 0.054, 0.93, 0, 9)
    b.rod(0xa69f94, post(0.024), post(0.56), 0.034, metal, 8)
    b.rod(0xb9b7ae, post(0.56), post(0.841), 0.034, metal, 8)
    for (const h of [0.511, 0.837]) {
      const p = post(h)
      b.oval(0x59554f, ...p, 0.052, 0.051, 0.062, 0, 0, 0, true)
      if (i === 0) continue
      const [u, v] = busEdge[i - 1]
      b.rod(0xbebbb0, p, [u + p[0] - x, elevation(u, v) + h, v], 0.026, metal, 8)
    }
  }
  for (const point of courtLamps) w.disc(...point, 0.112)
  for (const [x, z] of [...courtLamps, ...apronLamps]) {
    const y = elevation(x, z)
    b.pot(0x848681, x, y + 1.875, z, 0.063, 3.75, 0.752, 0, 9)
    b.pot(0x494842, x, y + 0.123, z, 0.105, 0.246, 0.764, 0, 10)
    b.pot(0x626259, x, y + 3.7, z, 0.093, 0.184, 1.63, 0, 10)
    b.add(globe, 0xfff3d4, [x, y + 3.987, z], [0.243, 0.251, 0.243], streetLens)
  }
  globe.dispose()
  for (const [x, z] of courtPosts) {
    w.disc(x, z, 0.074)
    const y = elevation(x, z)
    b.pot(0x423f3b, x, y + 0.404, z, 0.052, 0.81, 0.948, 0, 9)
    b.pot(0x35312d, x, y + 0.023, z, 0.089, 0.046, 0.89, 0, 8)
    for (const h of [0.578, 0.712, 0.792]) b.pot(0xe3dcb8, x, y + h, z, 0.053, 0.043, 1, 0, 8)
  }
  finish(w, b, 'Public lighting/Toshima', [0, 0], 0, 0, null).castShadow = true
}

function streetTubs(b: StreetDetail) {
  const a = azaleaYaw,
    c = Math.cos(a),
    s = Math.sin(a)
  for (const [x, z] of tubs) {
    const y = elevation(x, z)
    const p = (u: number, h: number, d: number): V => [x + c * u + s * d, y + h, z - s * u + c * d]
    b.box(0x322e23, ...p(0, 0.201, 0), 0.764, 0.335, 0.651, 0, a)
    b.box(0x4d3627, ...p(0, 0.386, 0), 0.722, 0.068, 0.614, 0, a)
    for (const t of [-1, 1]) {
      for (let j = -5; j <= 5; j++)
        b.box(j % 2 ? 0x5b4c3a : 0x52412d, ...p(j * 0.071, 0.246, t * 0.33), 0.063, 0.431, 0.03, 0, a)
      for (let j = -4; j <= 4; j++)
        b.box(j % 2 ? 0x453425 : 0x53432e, ...p(t * 0.387, 0.246, j * 0.073), 0.032, 0.431, 0.062, 0, a)
      for (const h of [0.093, 0.387]) {
        b.box(band, ...p(0, h, t * 0.347), 0.807, 0.029, 0.014, metal, a)
        b.box(band, ...p(t * 0.402, h, 0), 0.012, 0.029, 0.69, metal, a)
      }
      for (const d of [-0.276, 0.276]) b.box(iron, ...p(t * 0.328, 0.024, d), 0.11, 0.074, 0.091, 0, a)
    }
  }
}
function railsAndLights(b: StreetDetail, corner: Corner) {
  railing(b, corner)
  for (const {
    at: [x, z],
    yaw,
  } of corner.lamps)
    lamp(b, x, z, yaw, lampType(corner.id, x, z))
}
export function kanameStones(b: StreetDetail) {
  for (const corner of kanameCourses) {
    stones(b, corner)
    railsAndLights(b, corner)
  }
}
export function junctionStreet(w: World) {
  court(w)
  const atlas = junctionArt()
  gates(w, atlas)
  junctionRails(w)
  for (const corner of junctionCourses) {
    const b = new StreetDetail(w.mobile, (_, size, k) => k === metal)
    stones(b, corner)
    if (corner.id === 'c8') streetTubs(b)
    if (corner.id === 'strix') {
      // Small recessed water-company lid on the edge of the pale inlay.
      const x = -125.08,
        z = -186.176,
        ground = elevation(x, z)
      b.pot(0x342d29, x, ground + 0.008, z, 0.106, 0.013, 1, 0, 14)
      b.pot(0x584439, x, ground + 0.016, z, 0.089, 0.008, 1, metal, 14)
      for (const d of [-0.04, 0.04])
        b.box(iron, x + 0.51 * d, ground + 0.023, z + 0.86 * d, 0.011, 0.006, 0.028, metal, 0.53)
    }
    if (corner.id === 'wics') {
      const x = -79.234,
        z = -187.684,
        y = elevation(x, z),
        angle = -Math.PI / 2 + 0.104
      b.box(iron, x, y + 0.009, z, 1.038, 0.014, 0.483, 0, angle)
      for (const s of [-1, 1])
        b.box(
          0x766f65,
          x + 0.218 * Math.sin(angle) * s,
          y + 0.019,
          z + 0.218 * Math.cos(angle) * s,
          1.033,
          0.015,
          0.047,
          0,
          angle,
        )
      for (let j = -13; j <= 13; j++)
        b.box(
          0x6e6a65,
          x + 0.037 * j * Math.cos(angle),
          y + 0.021,
          z - 0.037 * j * Math.sin(angle),
          0.021,
          0.013,
          0.392,
          metal,
          angle,
        )
    }
    railsAndLights(b, corner)
    const obj = finish(w, b, 'Service wall/Gosaro/' + corner.id, [0, 0], 0, 0, null)
    obj.castShadow = true
    // The 12 mm wire and drain detail fall below one pixel before
    // the end of this fade. Keep the curved chain and posts at all ranges.
    b.mount(w, obj, w.mobile ? 19 : 22)
  }
  const print = new Batch(0, w.mobile)
  // Low brass diamond on Mizuki-dori. Rotate in plane about its centre.
  const plate = new T.PlaneGeometry(0.551, 0.551)
  const q = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0.748, 0, 'YXZ'))
  print.box(0x554a3a, -27.13, elevation(-27.13, -174.89) + 0.006, -174.89, 0.58, 0.016, 0.58, 0, 0.748)
  print.add(
    plate,
    0xffffff,
    [-27.13, elevation(-27.13, -174.89) + 0.017, -174.89],
    [1, 1, 1],
    5,
    q,
    avenueTile,
  )
  plate.dispose()
  // Street name board at the signal, facing into each approach.
  for (const i of [0, 1, 3, 4]) {
    const [[x, z], [u, v]] = junctionCrossings[i]
    const sign = i === 0 || i === 4 ? 1 : -1,
      end = sign === 1 ? 0 : 1
    const [a, d] = junctionMasts[i][end]
    const yaw = Math.atan2((z - v) * sign, (u - x) * sign)
    const px = a + 2.08 * Math.cos(yaw),
      pz = d - 2.08 * Math.sin(yaw)
    const y = elevation(a, d) + 5.495
    print.box(band, px, y, pz, 2.44, 0.576, 0.11, 0, yaw)
    for (const s of [-1, 1])
      print.box(
        band,
        px + 0.84 * Math.cos(yaw) * s,
        y - 0.356,
        pz - 0.84 * Math.sin(yaw) * s,
        0.051,
        0.432,
        0.057,
        0,
        yaw,
      )
    print.sign(nameboard, px + 0.069 * Math.sin(yaw), y, pz + 0.069 * Math.cos(yaw), 2.391, 0.519, yaw)
  }
  unprinted(print)
  finish(w, print, 'Service wall/Gosaro/plates', [0, 0], 0, 0, atlas)
}
