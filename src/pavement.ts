import { gateYaw, localWest } from './west.ts'
import { parkZ } from './pavingPlan.ts'
import { accessCovers, landingYaw, plazaTile, refugeTiles, relief, warning } from './tactile.ts'
import { approachKerbs, droppedKerbs } from './crosswalks.ts'
import { southKerbs } from './southWalk.ts'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { World } from './world'

// Keep the mapped plaza level. Approximate the approach slope using the
// road surface heights at the bus loop and south approach, in local metres.
export function elevation(x: number, z: number) {
  const north = T.MathUtils.smoothstep(-z, 39, 59) * (0.35 - 0.16 * T.MathUtils.smoothstep(x, -53, 32))
  const south =
    T.MathUtils.smoothstep(z, 32, 61) * (0.08 + 0.149 * (1 - T.MathUtils.smoothstep(x, -37, 26)))
  return north - south
}

type HalfPlate = { x: number; y: number; z: number; yaw: number; tint: T.Color }

// Two halves per full landing, one on the narrow theatre refuge. Instance
// an entire half, including its bevels, instead of merging thousands of
// tiny box meshes into a city-wide draw. The yellow base remains at all
// distances. Only the last 5mm of relief flatten as the dots become subpixel.
function warningStuds(w: World, plates: HalfPlate[]) {
  const peg = new T.CylinderGeometry(0.008, 0.012, 0.0058, 8)
  // No underside. Embed the skirts in the plates. Lift from that fixed base.
  const top = peg.groups[1]
  peg.setIndex(Array.from(peg.index!.array.slice(0, top.start + top.count)))
  peg.clearGroups()
  peg.translate(0, 0.0029, 0)
  const dots: T.BufferGeometry[] = []
  for (let x = -4; x <= 4; x++)
    for (let z = -2; z <= 2; z++) dots.push(peg.clone().translate(0.06 * x, 0, 0.064 * z))
  const studs = new T.InstancedMesh(
    mergeGeometries(dots),
    new T.MeshPhongMaterial({ shininess: 19, emissive: 0x715226 }),
    plates.length,
  )
  studs.name = 'Tactile / warning studs'
  studs.castShadow = false
  studs.receiveShadow = true
  // Moving instance set, culled below using horizontal distance.
  studs.frustumCulled = false
  studs.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const matrix = new T.Matrix4()
  const tint = new T.Color()
  let lastX = Infinity,
    lastZ = Infinity
  const update = () => {
    const { x, z } = w.walker
    if ((x - lastX) ** 2 + (z - lastZ) ** 2 < 0.04) return
    lastX = x
    lastZ = z
    let n = 0
    for (const t of plates) {
      const d2 = (x - t.x) ** 2 + (z - t.z) ** 2
      if (d2 >= 18 * 18) continue
      const strength = 1 - T.MathUtils.smoothstep(d2, 9 * 9, 18 * 18)
      matrix.makeRotationY(t.yaw).setPosition(t.x, t.y, t.z)
      matrix.elements[5] = strength
      studs.setMatrixAt(n, matrix)
      studs.setColorAt(n++, tint.copy(t.tint).multiplyScalar(1 + 0.18 * strength))
    }
    studs.visible = n > 0
    studs.count = n
    studs.instanceMatrix.needsUpdate = true
    if (studs.instanceColor) studs.instanceColor.needsUpdate = true
  }
  update()
  w.tick(() => {
    studs.material.emissiveIntensity = w.illumination * (0.4 + 0.66 * w.wetness)
    update()
  })
  w.scene.add(studs)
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
  buff.emissive.setHex(0x72572b)
  ochre.emissive.setHex(0x6c4e24)
  w.tick(() => {
    const bounce = w.illumination * (0.31 + 0.62 * w.wetness)
    buff.emissiveIntensity = ochre.emissiveIntensity = bounce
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
      if (Math.max(z1, z2) > 32 || Math.min(z1, z2) < -89) {
        const rise = elevation(x2, z2) - elevation(x1, z1)
        rib.rotateZ(Math.atan2(rise, rib.scale.x))
        rib.scale.x = Math.hypot(rib.scale.x, rise)
      }
    }
  }
  const plates: HalfPlate[] = []
  function plate(x: number, z: number, yaw: number, rows = 7) {
    const material = guideMaterial(x, z)
    const tile = bar(material, x, z, 0.55, rows === 7 ? 0.64 : 0.32, 0.016, yaw, 0.011)
    for (const offset of rows === 7 ? [-0.16, 0.16] : [0]) {
      plates.push({
        x: x + offset * Math.sin(yaw),
        z: z + offset * Math.cos(yaw),
        y: tile.position.y + 0.005,
        yaw,
        tint: material.color,
      })
    }
  }
  for (const p of warning) {
    const [u, d] = localWest(...p)
    plate(...p, landingYaw(p) ?? (u >= -20 && u <= 46 && d >= -13 && d < 32 ? gateYaw : 0))
  }
  for (const { x, z, rows } of refugeTiles) plate(x, z, 0, rows)
  warningStuds(w, plates)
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
  for (const line of approachKerbs)
    for (let i = 1; i < line.length; i++) kerb(...line[i - 1], ...line[i])
  for (const line of droppedKerbs)
    for (let i = 1; i < line.length; i++) kerb(...line[i - 1], ...line[i], 0.014)
  for (const { low, path, width } of southKerbs)
    for (let i = 1; i < path.length; i++) kerb(...path[i - 1], ...path[i], low ? 0.014 : 0.094, width)
  w.batch(g)
}
