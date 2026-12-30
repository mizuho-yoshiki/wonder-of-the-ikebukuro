import * as T from 'three'
import { enamel, fabric, satin, type Store, type V } from './mesh.ts'
import { footShade } from './fixtures.ts'

// Centred on the seat of the toy. The table and the step under the rear
// row are separate supports. The bear, kitten and rabbit are original designs.
const plush = new T.SphereGeometry(1, 14, 10)
const soft = new T.SphereGeometry(1, 10, 7)
const trim = new T.SphereGeometry(1, 8, 5)
const seam = new T.SphereGeometry(1,7,4)
const tiny = new T.SphereGeometry(1, 6, 4)
const tip = new T.SphereGeometry(1, 10, 7)
{
  const p = tip.attributes.position
  for (let i = 0; i < p.count; i++) {
    const k = 0.8 - 0.53 * p.getY(i)
    p.setXYZ(i, k * p.getX(i), p.getY(i), k * p.getZ(i))
  }
  tip.computeVertexNormals()
}
const coats = [
  [0xd59b61, 0xf3c991, 0xab704e, 0xfce6bf],
  [0xffacbb, 0xffd2c9, 0xe99da8, 0xfce9da],
  [0x8cd6e8, 0xc5edf0, 0x98abd3, 0xe3f4fd],
  [0xf4d488, 0xf9be71, 0xdbc7aa, 0xffe4b0],
]
const creamy = 0xfff4de
const axis = new T.Vector3(0, 1, 0)
const turn = new T.Vector3(0, 0, 1)
export const feltPad = 0xffe6e6

export function plushPrize(
  s: Store,
  centre: V,
  angle: number,
  scale: number,
  style: number,
  variety: number,
  roll: number,
) {
  const { goods, small } = s
  const compact = goods.mobile
  const shade = coats[style][variety % 4]
  const cat = style === 1,
    rabbit = style === 2
  const head = compact ? soft : plush,
    limb = compact ? trim : soft
  // The backs of the raised stitching disappear into the stuffed paw
  // and head. Keep the full ears and outline, trim only those patches.
  const needle = compact ? tiny : centre[2]<0?seam:trim
  const facing = new T.Quaternion().setFromAxisAngle(axis, angle)
  const base = new T.Vector3(...centre)
  const place = (point: V): V =>
    new T.Vector3(...point).multiplyScalar(scale).applyQuaternion(facing).add(base).toArray()
  const stitch = (
    shape: T.BufferGeometry,
    colour: number,
    origin: V,
    [a, b, c]: V,
    rz = 0,
    kind = fabric,
    coarse = false,
  ) => {
    const rot = facing.clone()
    if (rz) rot.multiply(new T.Quaternion().setFromAxisAngle(turn, rz))
    ;(coarse ? goods : small).add(
      shape,
      colour,
      place(origin),
      [scale * a, scale * b, scale * c],
      kind,
      rot,
    )
  }
  // A flat-bottomed body, tucked paws and inset belly. Contact patch never
  // crosses the edge of the prize well, even in the raised rear row.
  footShade(small, feltPad, centre, 0.446 * scale, 0.384 * scale, satin)
  stitch(limb, shade, [0, 0.119, 0], [0.137, 0.122, 0.114], 0, fabric, true)
  stitch(limb, creamy, [0, 0.11, 0.058], [0.101, 0.094, 0.069])
  for (const side of [-1, 1]) {
    stitch(limb, shade, [0.09 * side, 0.055, 0.086], [0.061, 0.056, 0.071], -0.19 * side)
    stitch(needle, creamy, [0.091 * side, 0.055, 0.139], [0.04, 0.036, 0.02])
    stitch(limb, shade, [side * 0.132, 0.144, 0.049], [0.05, 0.079, 0.052], side * 0.54)
  }
  const scarf = [0xb22c39, 0xc25674, 0x447cb4, 0xb96438][style]
  stitch(trim, scarf, [0, 0.185, 0.023], [0.144, 0.038, 0.109])
  for (const side of [-1, 1])
    stitch(needle, scarf, [side * 0.032, 0.175, 0.131], [0.036, 0.025, 0.014], -0.24 * side)
  stitch(needle, 0xffd372, [0, 0.174, 0.145], [0.016, 0.016, 0.012], 0, satin)
  // A rolled head with the expression anchored to it. Detailing follows the
  // surface instead of billboard faces, including at a glancing angle.
  const face = (u: number, h: number, d: number): V => [
    u * Math.cos(roll) - h * Math.sin(roll),
    0.298 + h * Math.cos(roll) + u * Math.sin(roll),
    d,
  ]
  stitch(head, shade, face(0, 0, 0), [0.174, 0.139, 0.144], roll, fabric, true)
  for (const side of [-1, 1]) {
    const lean = roll - side * (rabbit ? 0.16 : cat ? 0.33 : 0.59)
    const u = side * (rabbit ? 0.076 : 0.114)
    const y = rabbit ? 0.15 : cat ? 0.097 : 0.095
    const h = rabbit ? 0.129 : cat ? 0.077 : 0.063
    const ear = cat ? tip : limb
    stitch(ear, shade, face(u, y, 0), [rabbit ? 0.045 : 0.064, h, 0.044], lean, fabric, true)
    stitch(
      needle,
      cat ? 0xff8390 : 0xf69b99,
      face(u, y + 0.003, 0.025),
      [rabbit ? 0.024 : 0.037, 0.72 * h, 0.024],
      lean,
    )
    stitch(needle, 0x33252e, face(side * 0.065, 0.009, 0.128), [0.014, 0.019, 0.012], roll, enamel)
    stitch(
      tiny,
      0xfffbdb,
      face(side * 0.065 - 0.003, 0.016, 0.138),
      [0.0043, 0.0045, 0.0043],
      roll,
      satin,
    )
    stitch(needle, 0xff8d89, face(side * 0.088, -0.02, 0.121), [0.022, 0.012, 0.006], roll)
    if (cat)
      for (let k = 0; k < 2; k++) {
        small.rod(
          0x914453,
          place(face(side * 0.097, -0.034 - k * 0.01, 0.11)),
          place(face(side * 0.147, -0.028 - k * 0.024, 0.087)),
          0.0023 * scale,
          fabric,
        )
      }
  }
  stitch(needle, creamy, face(0, -0.031, 0.127), [0.059, 0.042, 0.029], roll)
  stitch(
    needle,
    cat ? 0xc85b70 : 0x432633,
    face(0, -0.016, 0.154),
    [0.018, 0.011, 0.008],
    roll,
    enamel,
  )
  for (const side of [-1, 1]) {
    const path = [
      [0, -0.023, 0.156],
      [0, -0.037, 0.156],
      [side * 0.012, -0.044, 0.154],
      [side * 0.022, -0.038, 0.152],
    ] as V[]
    for (let i = side < 0 ? 1 : 2; i < path.length; i++)
      small.rod(
        0x52343d,
        place(face(...path[i - 1])),
        place(face(...path[i])),
        0.0026 * scale,
        fabric,
      )
  }
}
