import * as T from 'three'
import { parkBoard } from './parkBoard.ts'
import { Batch, light, metal } from './shops/mesh.ts'
import { elevation } from './pavement.ts'
import type { World } from './world'
import type { Bounds, Point } from './bounds.ts'

// PLATEAU traf_15ebd132, inset from the bus loop kerb. The last tube
// turns back along Metropolitan-dori and stops just before the zebra.
export const curve: Point[] = [
  [19.35, -40.16],
  [21.38, -40.83],
  [23.22, -41.57],
  [24.98, -42.48],
  [26.59, -43.6],
  [28.26, -44.97],
  [28.59, -45.17],
  [28.94, -45.23],
  [29.29, -45.17],
  [29.61, -45.01],
  [29.87, -44.75],
  [30.03, -44.39],
  [30.12, -43.95],
  [30.2, -42.32],
]
export const wayfinder = { x: 26.88, z: -42.07, yaw: 0.63, width: 2.28 }
const globes: Point[] = [
  [23.86, -41.04],
  [20.12, -39.56],
  [13.84, -39.58],
  [8.13, -39.53],
  [3.18, -39.5],
]
const posts: Point[] = [
  [27.91, -40.94],
  [29.81, -37.4],
  [29.71, -35.81],
  [29.72, -34.26],
  [29.74, -32.69],
]
export function cornerBounds(w: Bounds) {
  const { x, z, width, yaw } = wayfinder
  w.box(x, z, width + 0.07, 0.17, yaw)
  w.disc(27.38, -42.91, 0.135)
  for (const [x, z] of globes) w.disc(x, z, 0.095)
  for (const [x, z] of posts) w.disc(x, z, 0.065)
  for (let i = 1; i < curve.length; i++) {
    const [x, z] = curve[i - 1],
      [u, v] = curve[i]
    w.box(
      (x + u) / 2,
      (z + v) / 2,
      Math.hypot(x - u, z - v) + 0.083,
      0.126,
      Math.atan2(z - v, u - x),
    )
  }
}

export function parkCorner(w: World, b: Batch) {
  cornerBounds(w)
  const dark = 0x303236,
    steel = 0xb8c2cb,
    ink = 0x252528,
    aluminium = 0x949eaa
  const at = ([x, z]: Point, h: number): [number, number, number] => [x, elevation(x, z) + h, z]
  // Silver double tube, black cast elbows, reflective collars and base plates.
  for (const [i, p] of curve.entries()) {
    const [x, z] = p,
      y = elevation(x, z)
    if (i > 0) {
      const q = curve[i - 1]
      for (const h of [0.53, 0.784]) {
        b.rod(steel, at(q, h), at(p, h), 0.041, metal)
        b.rod(0xf3f2ea, at(q, h + 0.031), at(p, h + 0.031), 0.011)
      }
    }
    if (i > 5 && i < 12 && i !== 9) continue
    b.pot(ink, x, y + 0.42, z, 0.055, 0.84, 1, metal)
    b.pot(dark, x, y + 0.064, z, 0.088, 0.112)
    b.pot(0xc8bda7, x, y + 0.15, z, 0.058, 0.03)
    const end = curve[i + 1] ?? curve[i - 1]
    for (const h of [0.53, 0.784]) {
      b.oval(dark, x, y + h, z, 0.071, 0.059, 0.067, 0, 0, metal, true)
      b.rod(ink, at(p, h), at([x + (end[0] - x) * 0.12, z + (end[1] - z) * 0.12], h), 0.046)
    }
  }
  for (const [x, z] of posts) {
    const y = elevation(x, z)
    b.pot(dark, x, y + 0.37, z, 0.05, 0.74, 1, metal)
    b.pot(ink, x, y + 0.04, z, 0.089, 0.08)
    b.pot(steel, x, y + 0.68, z, 0.051, 0.028)
    b.pot(dark, x, y + 0.745, z, 0.051, 0.026, 0.84)
  }
  for (const [x, z] of globes) {
    const y = elevation(x, z)
    b.pot(aluminium, x, y + 1.27, z, 0.043, 2.54, 0.87, metal)
    b.pot(0x6b757a, x, y + 0.29, z, 0.078, 0.56, 0.89, metal)
    b.pot(ink, x, y + 2.525, z, 0.091, 0.096)
    b.oval(0xd6dce2, x, y + 2.72, z, 0.167, 0.208, 0.167, 0, 0, light, true)
  }
  const { x, z, yaw, width } = wayfinder
  const y = elevation(x, z),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  function panel(
    color: number,
    u: number,
    h: number,
    v: number,
    wid: number,
    ht: number,
    d: number,
    k = 0,
  ) {
    b.box(color, x + c * u + s * v, y + h, z - s * u + c * v, wid, ht, d, k, yaw)
  }
  for (const side of [-1, 1]) {
    const u = side * (width / 2 - 0.022)
    panel(ink, u, 0.956, 0, 0.072, 1.89, 0.096)
    panel(0x636467, u, 0.04, 0, 0.18, 0.072, 0.189, metal)
    panel(0x6d6b69, u, 1.907, 0, 0.079, 0.022, 0.107, metal)
    for (const h of [0.729, 1.766]) panel(steel, u, h, 0.057, 0.025, 0.025, 0.022)
  }
  panel(0x3f4044, 0, 1.304, 0, width - 0.04, 1.184, 0.106)
  for (const h of [0.712, 1.894]) panel(ink, 0, h, 0, width, 0.039, 0.133)
  for (const h of [0.79, 1.75]) panel(0x86898c, 0, h, -0.064, width - 0.12, 0.033, 0.035, metal)
  const map = new T.CanvasTexture(parkBoard())
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = w.mobile ? 2 : 4
  const plate = new T.Mesh(new T.PlaneGeometry(2.18, 1.132), new T.MeshBasicMaterial({ map }))
  plate.position.set(x + 0.056 * s, y + 1.305, z + 0.056 * c)
  plate.rotation.y = yaw
  plate.name = 'Park / bus information'
  w.scene.add(plate)
  w.tick(() => plate.material.color.setScalar(1 - w.illumination * 0.34))

  // The round prohibition sign behind the frame, seen above the map.
  const pole = 27.38,
    pz = -42.91,
    base = elevation(pole, pz)
  b.pot(steel, pole, base + 1.29, pz, 0.032, 2.58, 1, metal)
  b.box(0xaeb3bb, pole, base + 0.056, pz, 0.48, 0.108, 0.34, 0, yaw)
  b.box(0xd8d6d3, pole, base + 2.069, pz, 0.36, 0.139, 0.049, 0, yaw)
  const disk = new T.CircleGeometry(1, 32)
  for (const [r, v, color] of [
    [0.239, 0, 0xb2afb0],
    [0.228, 0.004, 0xb81f28],
    [0.189, 0.008, 0x426494],
  ]) {
    b.add(disk, color, [pole + s * (0.035 + v), base + 2.405, pz + c * (0.035 + v)], [r, r, 1], 0, [
      0,
      yaw,
      0,
    ])
  }
  b.add(disk, 0x797c81, [pole, base + 2.405, pz], [0.237, 0.237, 1], metal, [0, yaw + Math.PI, 0])
  b.box(0xc3262d, pole + s * 0.05, base + 2.405, pz + c * 0.05, 0.033, 0.41, 0.009, 0, yaw, 0, 0.79)
}
