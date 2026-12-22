import { gateYaw, localWest } from './west.ts'
import { parkZ } from './pavingPlan.ts'
import { accessCovers, landingYaw, plazaTile, refugeTiles, relief, warning } from './tactile.ts'
import { approachKerbs, droppedKerbs } from './crosswalks.ts'
import { southKerbs } from './southWalk.ts'
import * as T from 'three'
import type { World } from './world'

// Keep the mapped plaza level. Approximate the approach slope using the
// road surface heights at the bus loop and south approach, in local metres.
export function elevation(x: number, z: number) {
  const north = T.MathUtils.smoothstep(-z, 39, 59) * (0.35 - 0.16 * T.MathUtils.smoothstep(x, -53, 32))
  const south = T.MathUtils.smoothstep(z, 32, 61) * (0.08 + 0.149 * (1 - T.MathUtils.smoothstep(x, -37, 26)))
  return north - south
}

export function pavement(w: World) {
  const g = new T.Group()
  const cube = new T.BoxGeometry()
  const dark = new T.MeshStandardMaterial({ color: 0x27292b, roughness: 0.78 })
  const rim = new T.MeshStandardMaterial({ color: 0x666462, roughness: 0.62, metalness: 0.26 })
  const iron = new T.MeshPhongMaterial({ color: 0x444646, shininess: 17 })
  const ochre = new T.MeshPhongMaterial({ color: 0xc8a357, shininess: 9 })
  const buff = new T.MeshPhongMaterial({ color: 0xd7be84, shininess: 9 })
  // The ground shader catches the lamp pools, but its raised guide tiles
  // are a separate batch. Carry a little of that warm bounce onto the relief.
  w.light((night, rain) => {
    buff.emissive.setHex(night ? (rain ? 0x63512b : 0x31250f) : 0)
  })
  const guideMaterial = (x: number, z: number) => (plazaTile(x, z) ? buff : ochre)
  const concrete = new T.MeshStandardMaterial({ color: 0x9a9694 })
  function bar(
    m: T.Material,
    x: number,
    z: number,
    a: number,
    b: number,
    y: number,
    angle = 0,
    depth = 0.007,
  ) {
    const obj = new T.Mesh(cube, m)
    obj.position.set(x, elevation(x, z) + y, z)
    obj.rotation.y = angle
    obj.scale.set(a, depth, b)
    g.add(obj)
    return obj
  }
  for (const [x, z] of accessCovers) {
    for (const [r, y, m] of [
      [0.35, 0.004, rim],
      [0.323, 0.008, dark],
      [0.299, 0.012, iron],
    ] as const) {
      const obj = new T.Mesh(new T.CircleGeometry(r, 36), m)
      obj.rotation.x = -Math.PI / 2
      obj.position.set(x, elevation(x, z) + y, z)
      g.add(obj)
    }
    for (let i = 0; i < 25; i++) {
      const a = (i * Math.PI * 2) / 25
      for (const radius of [0.146, 0.255])
        bar(rim, x + Math.cos(a) * radius, z + Math.sin(a) * radius, 0.069, 0.014, 0.014, -a + 0.3)
    }
  }
  for (let k = 0; k < 10; k++) {
    const x = 29.84,
      z = -24 + k * 3.6
    bar(dark, x, z, 0.249, 0.69, 0.007)
    for (let i = 0; i < 13; i++) bar(rim, x, z - 0.295 + i * 0.05, 0.25, 0.019, 0.01)
    bar(rim, x, z, 0.02, 0.709, 0.011)
  }
  // Two inset access lids inside the turn of the yellow line (album 019).
  for (const [x, z] of [
    [18.6, 27.5],
    [21, 26.8],
  ]) {
    bar(iron, x, z, 0.71, 0.55, 0.009, -0.018)
    bar(concrete, x, z, 0.65, 0.49, 0.013, -0.018)
    for (const sign of [-1, 1]) {
      bar(dark, x + sign * 0.277, z, 0.04, 0.112, 0.016, -0.018)
      bar(rim, x, z + sign * 0.17, 0.644, 0.012, 0.016, -0.018)
    }
    for (let j = -1; j <= 1; j++) bar(rim, x + j * 0.17, z, 0.012, 0.478, 0.016, -0.018)
  }
  // Raised tactile ribs and warning studs by the pedestrian crossings.
  for (const [x1, z1, x2, z2] of relief()) {
    const a = Math.atan2(z1 - z2, x2 - x1)
    for (const d of [-0.128, -0.043, 0.043, 0.128]) {
      const rib = bar(
        guideMaterial(x1, z1),
        (x1 + x2) / 2 + d * Math.sin(a),
        (z1 + z2) / 2 + d * Math.cos(a),
        Math.hypot(x2 - x1, z2 - z1),
        0.033,
        0.013,
        a,
        0.011,
      )
      // Follow the grade towards the cycle shop instead of burying the
      // uphill ends of the relief in the pavement.
      if (Math.max(z1, z2) > 32) {
        const rise = elevation(x2, z2) - elevation(x1, z1)
        rib.rotateZ(Math.atan2(rise, rib.scale.x))
        rib.scale.x = Math.hypot(rib.scale.x, rise)
      }
    }
  }
  function plate(x: number, z: number, yaw: number, rows = 7) {
    const material = guideMaterial(x, z)
    bar(material, x, z, 0.55, rows === 7 ? 0.64 : 0.32, 0.016, yaw, 0.011)
    for (let a = -3; a <= 3; a++)
      for (let b = -(rows - 1) / 2; b < rows / 2; b++)
        bar(
          material,
          x + a * 0.077 * Math.cos(yaw) + b * 0.083 * Math.sin(yaw),
          z + b * 0.083 * Math.cos(yaw) - a * 0.077 * Math.sin(yaw),
          0.036,
          0.036,
          0.024,
          yaw,
          0.014,
        )
  }
  for (const p of warning) {
    const [u, d] = localWest(...p)
    plate(...p, landingYaw(p) ?? (u >= -20 && u <= 46 && d >= -13 && d < 32 ? gateYaw : 0))
  }
  for (const { x, z, rows } of refugeTiles) plate(x, z, 0, rows)
  // Raised kerbs run on the pavement side of the road boundary and
  // stop before the openings, including the crossing by the theatre.
  function kerb(x: number, z: number, u: number, v: number, height = 0.094, width = 0.205) {
    const length = Math.hypot(u - x, v - z)
    const count = Math.max(1, Math.round(length))
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count
      bar(
        concrete,
        x + t * (u - x),
        z + t * (v - z),
        width,
        length / count - 0.02,
        height / 2,
        Math.atan2(u - x, v - z),
        height,
      )
    }
  }
  kerb(-43.32, -40.92, -33.56, -40.7)
  kerb(-28.84, -40.6, -12.65, -40.28)
  kerb(-12.65, -40.28, 2.11, -40.01)
  kerb(2.11, -40.01, 13.64, -39.99)
  // Round the end of the bus loop, following the mapped road boundary.
  kerb(18.24, -40.2, 19.38, -40.42)
  kerb(19.38, -40.42, 22.5, -41.52)
  kerb(22.5, -41.52, 24.14, -42.27)
  kerb(24.14, -42.27, 25.45, -43)
  kerb(25.45, -43, 27.57, -44.62)
  kerb(27.57, -44.62, 28.7, -45.59)
  kerb(28.7, -45.59, 29.49, -45.61)
  kerb(29.49, -45.61, 30.07, -45.11)
  kerb(30.07, -45.11, 30.49, -43.88)
  kerb(30.49, -43.88, 30.58, parkZ - 2.5)
  kerb(30.84, parkZ + 2.5, 31.6, -21.4)
  kerb(31.6, -21.4, 32.08, 0)
  kerb(32.08, 0, 32.06, 4)
  kerb(32.06, 4, 31.69, 8)
  kerb(31.69, 8, 31.24, 11)
  kerb(31.24, 11, 29.03, 22.05)
  kerb(36.44, -43.94, 36.51, parkZ - 2.5)
  kerb(36.73, parkZ + 2.5, 37.22, -25.99)
  for (const line of approachKerbs) for (let i = 1; i < line.length; i++) kerb(...line[i - 1], ...line[i])
  for (const line of droppedKerbs)
    for (let i = 1; i < line.length; i++) kerb(...line[i - 1], ...line[i], 0.014)
  for (const { low, path, width } of southKerbs)
    for (let i = 1; i < path.length; i++) kerb(...path[i - 1], ...path[i], low ? 0.014 : 0.094, width)
  // Scattered curled leaves around tree wells, all in one draw call.
  const leafMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const v: number[] = [],
    colors: number[] = []
  let seed = 511
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  for (const [cx, cz] of [
    [-21, -2],
    [-14, -21],
    [-10, -24],
    [21, -11],
    [26, 3],
    [8, 22],
    [1, 24],
    [-21, 9],
  ]) {
    for (let i = 0; i < 26; i++) {
      const x = cx + (rand() - 0.5) * 6,
        z = cz + (rand() - 0.5) * 7,
        a = rand() * Math.PI
      const l = 0.031 + rand() * 0.047
      for (const b of [-1, 1])
        for (const [dx, dz, dy] of [
          [-1, 0, 0.003],
          [0.1, 0.41 * b, 0.019],
          [1, 0, 0.002],
        ]) {
          v.push(
            x + (dx * Math.cos(a) + dz * Math.sin(a)) * l,
            0.01 + dy,
            z + (dz * Math.cos(a) - dx * Math.sin(a)) * l,
          )
          const light = 0.36 + rand() * 0.4
          colors.push(0.32 * light, 0.19 * light, 0.033 * light)
        }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.add(new T.Mesh(geo, leafMat))
  w.light((night) => leafMat.color.setScalar(night ? 0.21 : 1))
  w.batch(g)
}
