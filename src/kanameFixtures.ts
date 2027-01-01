import * as T from 'three'
import type { Point } from './bounds.ts'
import type { World } from './world.ts'
import type { Label } from './shops/signs.ts'
import { Batch, metal, print, wood, type V } from './shops/mesh.ts'
import { StreetDetail } from './streetDetail.ts'
import { elevation } from './pavement.ts'
import { finish } from './fixtures.ts'
import { kanameStones } from './junctionStreet.ts'
import { ink, kanameArt } from './kanameArt.ts'
import { kanameTrees, kanameBeds, collegeYaw, northYaw, towerYaw } from './kanameGarden.ts'
import {
  cabinets,
  collegePosts,
  itDirectory,
  officeCovers,
  kanameBounds,
  parked,
  parkingLights,
  posts,
  powerLines,
  stay,
} from './kanameKerbs.ts'
import { officeYaw } from './shops/junctionSites.ts'
import { forkHeads, upperBeam } from './kanamePlan.ts'

const steel = 0x858984,
  ivory = 0xd6d6cc,
  black = 0x282726,
  trim = 0x3f4345
const quarterTurn = Math.PI / 2
const circle = new T.CircleGeometry(1, 22)
const axle = new T.CylinderGeometry(1, 1, 1, 22)
function local([x, z]: Point, yaw: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    base = elevation(x, z)
  return (u: number, h: number, d = 0): V => [x + c * u + s * d, base + h, z - s * u + c * d]
}
function shift([x, y, z]: V, yaw: number, depth: number): V {
  return [x + depth * Math.sin(yaw), y, z + depth * Math.cos(yaw)]
}

// Place painted faces separately from the unprinted fittings. Their backs,
// the brackets on the signal arms and the steel rims remain opaque.
function signs(b: StreetDetail, faces: Batch) {
  function panel(label: Label, center: V, yaw: number, w: number, h: number, depth = 0.04, lit = false) {
    b.box(steel, ...center, w, h, depth, 0, yaw)
    faces.sign(
      label,
      ...shift(center, yaw, depth / 2 + 0.004),
      w - 0.014,
      h - 0.014,
      yaw,
      0,
      lit ? print : 0,
    )
  }
  function pole(at: Point, h: number, r: number, tint = steel) {
    const [x, z] = at,
      y = elevation(x, z)
    b.pot(tint, x, y + h / 2, z, r, h, 0.82, 0, 9)
    b.pot(trim, x, y + 0.067, z, r * 1.31, 0.134, 0.91, 0, 8)
    b.pot(steel, x, y + h, z, r * 1.009, 0.057, 0.792, 0, 9)
    for (const t of [h - 0.217, h - 0.695, 1.316, 0.213])
      b.pot(0xafafaa, x, y + t, z, r * 1.096, 0.039, 1, metal, 9)
  }
  function circular(center: V, yaw: number, r: number, sign: 'entry' | 'park' | Label) {
    const pose = new T.Quaternion().setFromEuler(new T.Euler(quarterTurn, yaw, 0, 'YXZ'))
    b.add(axle, 0xb7b6ac, center, [r, 0.042, r], 0, pose)
    if (typeof sign !== 'string') {
      faces.add(circle, 0xffffff, shift(center, yaw, 0.025), [r, r, 1], 0, [0, yaw, 0], sign)
      return
    }
    b.add(circle, 0xd32628, shift(center, yaw, 0.025), [0.973 * r, 0.973 * r, 1], 0, [0, yaw, 0])
    if (sign === 'entry')
      b.box(0xfffdf9, ...shift(center, yaw, 0.03), 1.58 * r, 0.366 * r, 0.008, 0, yaw)
    else {
      b.add(circle, 0x0c54a2, shift(center, yaw, 0.028), [0.8 * r, 0.8 * r, 1], 0, [0, yaw, 0])
      b.box(0xd32628, ...shift(center, yaw, 0.034), 1.752 * r, 0.198 * r, 0.009, 0, yaw, 0, -Math.PI / 4)
    }
  }
  for (const { at, yaw, reach } of forkHeads) {
    const p = local(at, yaw)
    panel(ink.junction, p(reach, upperBeam + 0.456, 0.055), yaw, 2.368, 0.542, 0.106, true)
    for (const delta of [-0.841, 0.313]) {
      b.box(trim, ...p(reach + delta, upperBeam + 0.265, -0.021), 0.065, 0.582, 0.059, 0, yaw)
      b.box(steel, ...p(reach + delta, upperBeam, 0), 0.125, 0.116, 0.151, metal, yaw)
    }
  }

  // The galvanized cantilever at Strix. The back is prominent when
  // approaching on foot from C6, including the two pairs of clamps.
  {
    const a = northYaw - quarterTurn,
      p = local(posts.route, a)
    pole(posts.route, 7.628, 0.169, 0x8c918f)
    panel(ink.directions, p(3.755, 6.431, 0.163), a, 4.964, 2.895, 0.102)
    for (const h of [5.756, 7.107]) {
      b.rod(steel, p(-0.205, h), p(6.091, h), 0.083, 0, 9)
      for (const u of [0.209, 1.623, 3.714, 5.91]) {
        b.box(0x727675, ...p(u, h, 0.038), 0.109, 0.249, 0.173, 0, a)
        for (const dir of [-1, 1])
          b.box(ivory, ...p(u, h + dir * 0.089, -0.071), 0.058, 0.041, 0.07, metal, a)
      }
    }
    for (const u of [1.623, 3.714, 5.91])
      b.box(0x727979, ...p(u, 6.431, 0.079), 0.053, 2.849, 0.071, 0, a)
    for (const h of [5.223, 5.756, 6.153, 6.729, 7.107, 7.652])
      b.box(0x70736f, ...p(3.745, h, 0.087), 4.986, 0.031, 0.046, metal, a)
  }
  // Crosswalk signs hang on both sides of the small street. The blue
  // printing follows the triangular steel sheet, including the rear edge.
  const triangle = new T.BufferGeometry()
  triangle.setAttribute(
    'position',
    new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0, 0.5, 0], 3),
  )
  triangle.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2))
  triangle.computeVertexNormals()
  function crosswalk([x, y, z]: V, a: number, w: number, h: number) {
    const center: V = [x, y, z]
    faces.add(triangle, 0xffffff, shift(center, a, 0.014), [w, h, 1], 0, [0, a, 0], ink.crossing)
    b.add(triangle, 0x969794, shift(center, a, -0.014), [w, h, 1], 0, [0, a + Math.PI, 0])
    const left: V = [x - 0.5 * w * Math.cos(a), y - h / 2, z + 0.5 * w * Math.sin(a)]
    const right: V = [x + 0.5 * w * Math.cos(a), y - h / 2, z - 0.5 * w * Math.sin(a)]
    b.rod(steel, left, right, 0.014)
    for (const foot of [left, right]) b.rod(steel, foot, [x, y + h / 2, z], 0.014)
  }
  for (const [i, at] of [posts.docomo, posts.strix].entries()) {
    // Stacked on the shop side, side by side facing the other approach
    // on the hotel side. Both project west of their respective poles.
    const a = i ? Math.PI - 0.068 : 0.071,
      p = local(at, a),
      u = i ? 0.585 : -0.585,
      end = i ? 1.249 : u
    pole(at, i ? 4.862 : 6.635, 0.105)
    b.rod(steel, p(0, 3.474), p(end, 3.474), 0.031)
    if (!i) b.rod(steel, p(u, 3.593), p(u, 2.505), 0.029)
    b.rod(trim, p(0, 3.201), p(0.76 * u, 3.474), 0.016, metal)
    circular(p(u, 3.46, 0.053), a, 0.274, 'park')
    crosswalk(p(end, i ? 3.475 : 2.821, 0.044), a, 0.639, 0.616)
  }
  {
    const a = -quarterTurn - 0.038,
      p = local(posts.oneWay, a)
    pole(posts.oneWay, 4.757, 0.061, trim)
    for (const h of [2.686, 3.103]) b.rod(steel, p(0, h), p(-0.614, h), 0.019)
    b.rod(steel, p(-0.609, 2.342), p(-0.609, 3.412), 0.021)
    panel(ink.oneWay, p(-0.606, 3.292, 0.045), a, 0.819, 0.227)
    circular(p(-0.606, 2.851, 0.053), a, 0.263, 'park')
    crosswalk(p(-0.65, 2.344), Math.PI - 0.037, 0.487, 0.474)
  }
  triangle.dispose()
  {
    const a = collegeYaw + quarterTurn,
      p = local(posts.noEntry, a)
    pole(posts.noEntry, 2.55, 0.052, ivory)
    circular(p(0, 2.37, 0.072), a, 0.29, 'entry')
    panel(ink.exceptCycles, p(0, 1.941, 0.071), a, 0.528, 0.174)
  }
  {
    const a = collegeYaw - quarterTurn,
      p = local(posts.priority, a)
    pole(posts.priority, 4.746, 0.068, 0x695d55)
    b.rod(ivory, p(-0.836, 2.774), p(0, 2.774), 0.043)
    b.rod(steel, p(-0.836, 2.871), p(-0.836, 2.375), 0.031)
    circular(p(-0.836, 2.781, 0.051), a, 0.273, ink.share)
    panel(ink.pedestrians, p(-0.836, 2.39, 0.062), a, 0.528, 0.17)
    circular(p(0, 2.604, 0.082), a, 0.271, 'park')
    // The west approach has an internally lit direction sign with an
    // unusual three-arrow layout. The diagonal is a through movement.
    b.rod(trim, p(0, 4.369), p(0.35, 4.702), 0.046)
    b.rod(trim, p(0.35, 4.702), p(0.618, 4.791), 0.045)
    b.rod(trim, p(0.618, 4.791), p(1.781, 4.791), 0.045)
    const face = 1.725
    const rot = new T.Quaternion().setFromEuler(new T.Euler(quarterTurn, a, 0, 'YXZ'))
    b.add(axle, trim, p(face, 4.791, 0.096), [0.411, 0.132, 0.411], 0, rot)
    b.add(circle, 0x1757ba, p(face, 4.791, 0.164), [0.394, 0.394, 1], print, [0, a, 0])
    const arrow = new T.ShapeGeometry(
      new T.Shape(
        [
          [201, 353],
          [201, 248],
          [157, 293],
          [182, 314],
          [95, 330],
          [113, 234],
          [135, 257],
          [213, 168],
          [149, 135],
          [147, 166],
          [83, 86],
          [182, 77],
          [164, 102],
          [239, 137],
          [256, 120],
          [230, 109],
          [319, 72],
          [300, 166],
          [280, 146],
          [231, 201],
          [311, 266],
          [283, 291],
          [234, 244],
          [237, 353],
        ].map(([x, y]) => new T.Vector2((x - 200) / 400, (200 - y) / 400)),
      ),
    )
    b.add(arrow, 0xf4fafb, p(face, 4.791, 0.17), [0.789, 0.789, 1], print, [0, a, 0])
    arrow.dispose()
  }
  {
    const a = towerYaw + quarterTurn,
      p = local(posts.hydrant, a)
    pole(posts.hydrant, 3.661, 0.061, 0xa73f2c)
    for (const side of [1, -1])
      circular(p(0, 3.433, 0.089 * side), a + (side < 0 ? Math.PI : 0), 0.325, ink.hydrant)
    b.box(0xf5d856, ...p(0, 2.865, 0.081), 0.643, 0.233, 0.061, 0, a)
    for (const h of [2.837, 2.91]) b.box(0x624c2d, ...p(0, h, 0.115), 0.468, 0.023, 0.008, metal, a)
  }
  // Pair of yellow parking flags on the dark frames by the ramen shop.
  const a = northYaw + quarterTurn
  for (const at of parkingLights) {
    const p = local(at, a)
    for (const h of [2.632, 3.41]) b.rod(trim, p(-0.057, h), p(0.583, h), 0.017)
    panel(ink.parking, p(0.331, 3.02, 0.026), a, 0.456, 0.763, 0.016)
    panel(ink.parking, p(0.331, 3.02, -0.026), a + Math.PI, 0.456, 0.763, 0.016)
  }
  {
    const { at, width, depth, yaw } = itDirectory
    const p = local(at, yaw)
    b.box(0x242a30, ...p(0, 1.032), width, 2.064, depth, 0, yaw)
    b.box(0x192025, ...p(0, 0.053), width + 0.028, 0.106, depth + 0.022, 0, yaw)
    b.box(0x414b50, ...p(0, 2.052), width + 0.023, 0.035, depth + 0.02, 0, yaw)
    b.box(0x3d4148, ...p(-0.121, 1.036, -0.111), 0.041, 1.997, 0.041, 0, yaw)
    faces.sign(ink.directory, ...p(0, 1.064, depth / 2 + 0.004), width - 0.026, 1.973, yaw, 0, print)
    b.box(0x222831, ...p(-0.12, 1.064, 0.119), 0.017, 1.988, 0.012, 0, yaw)
    for (const x of [-0.86, 0.861])
      for (const y of [0.145, 1.97]) b.oval(steel, ...p(x, y, 0.121), 0.011, 0.011, 0.01, 0, 0, metal)
  }
}

function planting(b: StreetDetail) {
  // Thin steel frames hold the paving inserts. The two access covers
  // stand out against the much lighter granite at the office entrance.
  for (const at of officeCovers) {
    const p = local(at, officeYaw)
    b.box(0x48484a, ...p(0, 0.003), 0.805, 0.012, 0.77, 0, officeYaw)
    b.box(0xcecbc4, ...p(0, 0.009), 0.732, 0.009, 0.703, 0, officeYaw)
    for (const sign of [-1, 1]) {
      b.box(0x676968, ...p(0.328 * sign, 0.014, 0.275 * sign), 0.064, 0.007, 0.082, 0, officeYaw, metal)
      b.box(0x343738, ...p(0.328 * sign, 0.018, 0.275 * sign), 0.032, 0.008, 0.044, 0, officeYaw, metal)
    }
  }
  for (const { at, office } of kanameTrees)
    if (office) {
      const p = local(at, officeYaw)
      b.box(0x74716a, ...p(0, 0.002), 1.394, 0.01, 1.179, 0, officeYaw)
      b.box(0xaeaa9c, ...p(0, 0.007), 0.492, 0.012, 0.492, 0, officeYaw)
      for (const side of [-1, 1]) {
        b.box(0xcac6bd, ...p(0.463 * side, 0.008), 0.448, 0.013, 1.154, 0, officeYaw)
        b.box(0xd4cfc6, ...p(0, 0.008, 0.407 * side), 0.465, 0.013, 0.342, 0, officeYaw)
      }
      b.box(0x7f7d74, ...p(-0.324, 0.158, 0.087), 0.096, 0.302, 0.084, 0, officeYaw, metal)
      b.box(0xb3b2ac, ...p(-0.324, 0.307, 0.087), 0.105, 0.016, 0.091, 0, officeYaw, metal)
    }
  // Paired timber stakes and a crossbar behind each young tree. Unlike
  // the older trees at the curtain wall these stand behind the chain.
  for (const { at, stakes } of kanameTrees)
    if (stakes) {
      const p = local(at, towerYaw)
      for (const side of [-1, 1]) {
        b.rod(0x997959, p(0.364 * side, 0.011, 0.094), p(0.245 * side, 1.292, 0.094), 0.029, wood, 7)
        for (let j = 0; j < 3; j++)
          b.pot(0x493828, ...p(0.251 * side, 1.167 + j * 0.024, 0.094), 0.039, 0.018, 1, metal, 7)
      }
      b.rod(0xa38461, p(-0.326, 1.19, 0.092), p(0.326, 1.19, 0.092), 0.028, wood)
      for (const h of [1.158, 1.184, 1.209]) {
        b.rod(0x4c3b2a, p(-0.184, h, 0.098), p(0, h, -0.14), 0.009, metal)
        b.rod(0x4c3b2a, p(0, h, -0.14), p(0.184, h, 0.098), 0.009, metal)
      }
    }
  for (const { at, yaw: a, length: l, width: w, rail } of kanameBeds) {
    const p = local(at, a),
      low = rail === 'low',
      green = rail === 'green',
      silver = rail === 'silver'
    b.box(0x443825, ...p(0, 0.031), l, 0.061, w, 0, a)
    for (const side of [-1, 1]) {
      b.box(low ? 0xac9c8b : 0x7c7464, ...p(0, 0.047, ((w - 0.039) / 2) * side), l, 0.097, 0.049, 0, a)
      b.box(0x8e8779, ...p((l - 0.041) * 0.5 * side, 0.049), 0.046, 0.098, w, 0, a)
    }
    if (rail === 'none') continue
    const n = Math.ceil(l / (low ? 1.773 : 1.956))
    const tint = green ? 0x2f5a4e : silver ? 0xabaea8 : 0x302d2a
    const top = low ? 0.392 : green ? 0.786 : 0.373
    const z = low ? -0.017 : w * 0.5 - 0.026
    const start = 0.079 - l / 2,
      step = (l - 0.158) / n
    b.rod(tint, p(start, top, z), p(-start, top, z), low ? 0.019 : 0.027, 0, 7)
    if (green) b.rod(tint, p(start, 0.324, z), p(-start, 0.324, z), 0.022, 0, 6)
    if (silver) b.rod(tint, p(start, top, -z), p(-start, top, -z), 0.021, 0, 7)
    for (let j = 0; j <= n; j++) {
      const u = start + j * step
      b.rod(tint, p(u, 0.038, z), p(u, top + 0.034, z), low ? 0.021 : 0.034, 0, 7)
      if (low) b.box(0x9e9281, ...p(u, 0.079, z), 0.171, 0.078, 0.173, 0, a)
      if (silver) b.rod(tint, p(u, 0.038, -z), p(u, top, -z), 0.022, 0, 6)
      if (!low) {
        b.pot(green ? 0xc3a058 : 0x777976, ...p(u, top + 0.044, z), 0.036, 0.019, 1, metal, 7)
        if (j === 0 || j === n) {
          b.rod(tint, p(u, top, z), p(u, top, -z), 0.019)
          if (green) b.rod(tint, p(u, 0.038, -z), p(u, top, -z), 0.026)
        }
      }
      if (!green || j === n) continue
      // A shallow notch at the crown of the green fence's ginkgo motif.
      for (const d of [-1, 1]) {
        let last = p(u + step / 2, top - 0.146, z)
        for (const [offset, drop] of [
          [0.027, 0.136],
          [0.039, 0.117],
          [0.047, 0.042],
          [0.069, 0.019],
          [0.132, 0.036],
          [0.204, 0.073],
          [0.272, 0.127],
          [0.341, 0.212],
          [0.408, 0.336],
          [0.454, 0.462],
        ]) {
          const next = p(u + step / 2 + d * offset, top - drop, z)
          b.rod(tint, last, next, 0.013, 0, 4)
          last = next
        }
      }
    }
  }
  // The new posts on Rikkyo-dori have a single fine chain. The thick
  // double chain remains around the other side of the police box.
  for (const [i, [x, z]] of collegePosts.entries()) {
    const y = elevation(x, z)
    b.pot(black, x, y + 0.397, z, 0.046, 0.792, 0.902, 0, 7)
    b.pot(black, x, y + 0.778, z, 0.053, 0.102, 1.186, 0, 7)
    b.pot(0x82796b, x, y + 0.829, z, 0.055, 0.017, 0.913, metal, 7)
    if (!i) continue
    const [a, d] = collegePosts[i - 1]
    let last: V = [a, y + 0.729, d]
    for (let j = 1; j <= 8; j++) {
      const t = j / 8
      const next: V = [a + t * (x - a), y + 0.729 - 0.336 * t * (1 - t), d + t * (z - d)]
      b.rod(0x8f8e85, last, next, 0.009)
      last = next
    }
  }
}

// Ventilated roadside apparatus. Keep the doors and the tapered rain
// hoods at all distances, stream the recessed locks and louvres.
function boxes(b: StreetDetail) {
  const roof = new T.CylinderGeometry(0.39, Math.SQRT1_2, 1, 4)
  roof.rotateY(Math.PI / 4)
  for (const [i, { at, width: w, depth: d, height: h, yaw: a }] of cabinets.entries()) {
    const p = local(at, a)
    const body = i === 0 ? 0xc2bf97 : i % 2 ? 0x96a98a : 0xb0b79e
    const edge = i === 0 ? 0xb2b18d : i % 2 ? 0x9aa58b : 0xc4c4ad
    b.box(0x716d60, ...p(0, 0.061), w + 0.082, 0.128, d + 0.085, 0, a)
    b.box(0x58604c, ...p(0, 0.15), w, 0.12, d, 0, a)
    b.box(body, ...p(0, h / 2 + 0.053), w, h - 0.201, d, 0, a)
    b.box(edge, ...p(0, h - 0.051), w + 0.034, 0.052, d + 0.042, 0, a)
    b.add(roof, body, p(0, h + 0.024), [w + 0.049, 0.102, d + 0.056], 0, [0, a, 0])
    for (const side of [-1, 1]) {
      b.box(edge, ...p(w * 0.24 * side, h / 2 + 0.058, d / 2 + 0.006), w * 0.472, h - 0.297, 0.024, 0, a)
      b.box(0x4d5045, ...p(w * 0.069 * side, h / 2 + 0.069, d / 2 + 0.021), 0.033, 0.164, 0.018, 0, a)
      b.box(
        0xaeb0a7,
        ...p(w * 0.068 * side, h / 2 + 0.061, d / 2 + 0.032),
        0.022,
        0.124,
        0.013,
        metal,
        a,
      )
      for (const y of [0.251, h - 0.232])
        b.box(0x727263, ...p(w * 0.47 * side, y, d / 2 + 0.022), 0.038, 0.071, 0.022, metal, a)
      for (let j = 0; j < 8; j++) {
        const y = (j < 4 ? 0.29 : h - 0.358) + (j % 4) * 0.031
        b.box(0x7d876e, ...p(w * 0.264 * side, y, d / 2 + 0.019), w * 0.271, 0.016, 0.009, metal, a)
        b.box(0x6f7762, ...p((w / 2 + 0.002) * side, y), 0.012, 0.021, d * 0.536, metal, a)
      }
    }
    b.box(0xe5e4c9, ...p(w * 0.316, h - 0.489, d / 2 + 0.021), 0.157, 0.068, 0.012, metal, a)
  }
  roof.dispose()
}

function utility(b: StreetDetail, faces: Batch) {
  function cable(start: V, end: V, sag: number, r: number) {
    let prev = start
    for (let k = 1; k <= 7; k++) {
      const t = k / 7
      const next: V = [
        start[0] + (end[0] - start[0]) * t,
        start[1] + (end[1] - start[1]) * t - 4 * t * (1 - t) * sag,
        start[2] + (end[2] - start[2]) * t,
      ]
      b.rod(0x262729, prev, next, r, 0, 4)
      prev = next
    }
  }
  const reel = new T.TorusGeometry(0.181, 0.014, 3, 12)
  for (const [line, [a, d]] of powerLines.entries()) {
    const yaw = Math.atan2(a[0] - d[0], a[1] - d[1])
    for (const [i, at] of [a, d].entries()) {
      const p = local(at, yaw)
      b.pot(0x898780, ...p(0, 5.317), 0.172, 10.634, 0.626, 0, 11)
      b.pot(0x77736d, ...p(0, 0.088), 0.214, 0.176, 0.942, 0, 10)
      b.pot(0x4d4b43, ...p(0, 1.186), 0.174, 0.943, 0.968, 0, 10)
      for (const h of [
        0.74, 1.621, 3.76, 4.812, 5.432, 5.694, 6.725, 6.787, 7.317, 9.006, 9.322, 10.163,
      ]) {
        b.pot(trim, ...p(0, h), 0.195 - 0.006 * h, 0.041, 1, metal, 9)
      }
      b.box(trim, ...p(0, 9.331), 1.423, 0.072, 0.078, 0, yaw)
      for (const offset of [-0.547, 0, 0.547]) {
        b.pot(0xb3b5ae, ...p(offset, 9.438), 0.051, 0.166, 0.949, 0, 7)
        for (const h of [9.386, 9.416, 9.461])
          b.pot(steel, ...p(offset, h), 0.068, 0.011, 1.216, metal, 7)
      }
      b.rod(trim, p(-0.531, 9.333), p(0, 8.862), 0.018)
      b.rod(trim, p(0.531, 9.333), p(0, 8.862), 0.018)
      b.box(0x777573, ...p(0.211, 5.734), 0.198, 0.384, 0.316, 0, yaw)
      for (const side of [-1, 1]) {
        b.add(reel, 0x292a2b, p(0.251, 6.179, side * 0.162), [1.146, 0.966, 1], 0, [0, yaw, 0])
        b.rod(black, p(0.181, 5.838, side * 0.123), p(0.231, 6.079, side * 0.162), 0.017, metal)
        b.rod(black, p(0.362, 6.236, side * 0.172), p(0.167, 6.769, side * 0.018), 0.022, metal)
      }
      if (i === 0) {
        b.pot(0x7b7f79, ...p(-0.286, 7.657), 0.183, 0.566, 1, 0, 9)
        b.pot(0x646963, ...p(-0.286, 7.958), 0.207, 0.052, 1, 0, 9)
        for (const h of [7.459, 7.832]) b.rod(trim, p(-0.348, h), p(0, h), 0.042)
        b.rod(black, p(-0.274, 7.934), p(-0.32, 8.296), 0.026, metal)
        b.rod(black, p(-0.32, 8.296), p(-0.121, 8.457), 0.026, metal)
      }
    }
    const left = local(a, yaw),
      right = local(d, yaw)
    for (const u of [-0.547, 0, 0.547]) cable(left(u, 9.508), right(u, 9.508), 0.243 + u * 0.146, 0.011)
    for (const h of [5.632, 6.137, 6.714, 6.886])
      cable(left(0.155, h), right(0.155, h), h === 6.714 ? 0.381 : 0.21, h === 6.137 ? 0.024 : 0.012)
    if (line === 0) {
      const guy = local(stay, yaw)
      for (const s of [-1, 1]) {
        const bottom = guy(s * 0.051, 0.03),
          top = left(s * 0.098, 8.526)
        const at = (t: number) => bottom.map((v, j) => v + (top[j] - v) * t) as V
        b.rod(black, bottom, top, 0.012)
        b.rod(0xe4bb53, bottom, at(0.331), 0.031)
        for (const t of [0.051, 0.176, 0.289]) b.rod(black, at(t), at(t + 0.011), 0.032, metal)
      }
      b.box(0xc6c7b7, ...left(0.176, 1.986), 0.022, 0.69, 0.196, 0, yaw)
      faces.sign(ink.address, ...left(0.193, 1.986), 0.17, 0.659, yaw + quarterTurn, 0, 0)
      const west = local(posts.docomo, 0),
        east = local(posts.strix, 0)
      cable(west(0, 6.546), left(0.121, 6.714), 0.158, 0.015)
      cable(west(0, 6.546), east(0, 4.814), 0.163, 0.015)
    }
  }
  reel.dispose()
}

// Two common parked silhouettes: a step-through with a wire basket, rack
// and mudguards, and a lighter diamond frame. Local x follows the wheels.
function bicycles(b: StreetDetail) {
  const tyre = new T.TorusGeometry(1, 0.063, 4, b.mobile ? 16 : 20)
  const rim = new T.TorusGeometry(1, 0.027, 3, b.mobile ? 16 : 20)
  const guard = new T.TorusGeometry(1, 0.024, 3, 10, Math.PI * 0.856)
  for (const [i, { at, yaw: a, color, basket }] of parked.entries()) {
    const p = local(at, a),
      chrome = i % 3 === 1 ? 0x928775 : 0xb5b5ae,
      rubber = 0x292829
    const r = basket ? 0.302 : 0.317,
      axleHeight = 0.002 + r * 1.063
    const seat = basket ? 0.851 : 0.902
    function tube(
      c: number,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      radius: number,
      d = 0,
      k = 0,
    ) {
      b.rod(c, p(x1, y1, d), p(x2, y2, d), radius, k)
    }
    for (const s of [-1, 1]) {
      const u = s * 0.527,
        center = p(u, axleHeight)
      b.add(tyre, rubber, center, [r, r, r], 0, [0, a, 0])
      b.oval(0x5c5751, ...p(u, 0.004), 0.103, 0.003, 0.037, 0, a, metal)
      b.add(rim, chrome, center, [r * 0.927, r * 0.927, r], 0, [0, a, 0])
      b.rod(steel, p(u, axleHeight, -0.061), p(u, axleHeight, 0.061), 0.024, 0, 7)
      for (let j = 0; j < 10; j++) {
        const t = (j * Math.PI) / 5 + i / 6
        b.rod(
          0xa7a5a1,
          p(u, axleHeight, j % 2 ? 0.024 : -0.024),
          p(u + 0.921 * r * Math.cos(t), axleHeight + 0.921 * r * Math.sin(t)),
          0.003,
          metal,
          3,
        )
      }
      if (basket)
        b.add(guard, steel, center, [r * 1.127, r * 1.127, r * 3.69], 0, [0, a, s === 1 ? 0.096 : 0.306])
      // Two blades emerge from the fork crown and meet the axle.
      b.rod(color, p(0.527, axleHeight, 0.048 * s), p(0.441, 0.486, 0.045 * s), 0.014)
      b.rod(color, p(0.441, 0.486, 0.045 * s), p(0.374, 0.687, 0.044 * s), 0.015)
      b.rod(color, p(-0.527, axleHeight, 0.048 * s), p(-0.187, 0.736, 0.011 * s), 0.011)
      b.rod(color, p(-0.527, axleHeight, 0.048 * s), p(-0.074, 0.322, 0.026 * s), 0.012)
    }
    b.rod(steel, p(0.374, 0.683, -0.056), p(0.374, 0.683, 0.056), 0.018)
    tube(color, -0.071, 0.321, -0.197, 0.747, 0.021)
    tube(color, 0.374, 0.684, 0.311, 0.865, 0.025)
    tube(chrome, 0.312, 0.83, 0.288, 1.013, 0.016)
    tube(chrome, 0.288, 1.013, 0.369, 1.035, 0.014)
    tube(chrome, -0.194, 0.741, -0.224, seat, 0.015)
    if (basket) {
      tube(color, 0.359, 0.727, 0.144, 0.398, 0.027)
      tube(color, 0.144, 0.398, -0.089, 0.338, 0.028)
      tube(color, 0.341, 0.779, 0.115, 0.462, 0.015)
      tube(color, 0.115, 0.462, -0.112, 0.417, 0.015)
    } else {
      tube(color, 0.359, 0.713, -0.073, 0.316, 0.024)
      tube(color, 0.329, 0.814, -0.196, 0.733, 0.021)
    }
    b.oval(black, ...p(-0.235, seat + 0.032), 0.117, 0.043, 0.093, 0, a, 0, true)
    b.oval(rubber, ...p(-0.145, seat + 0.021), 0.069, 0.026, 0.04, 0, a)
    b.rod(trim, p(-0.071, 0.312, -0.032), p(-0.071, 0.312, 0.071), 0.083, 0, 10)
    b.rod(chrome, p(-0.071, 0.312, 0.068), p(-0.071, 0.312, 0.081), 0.067, metal, 10)
    for (const s of [-1, 1]) {
      // Chain run and offset cranks. The side stand meets the pavement.
      tube(trim, -0.527, axleHeight + s * 0.037, -0.071, 0.312 + s * 0.072, 0.007, 0.064, metal)
      tube(steel, -0.071, 0.312, -0.071 + s * 0.119, 0.312 + s * 0.087, 0.011, s * 0.086, metal)
      b.box(
        rubber,
        ...p(-0.071 + s * 0.119, 0.312 + s * 0.087, 0.134 * s),
        0.067,
        0.023,
        0.105,
        metal,
        a,
      )
      b.rod(chrome, p(0.369, 1.035), p(0.371, 1.036, s * 0.101), 0.012)
      b.rod(chrome, p(0.371, 1.036, s * 0.101), p(0.279, 1.083, s * 0.198), 0.013)
      b.rod(black, p(0.292, 1.08, s * 0.185), p(0.234, 1.08, s * 0.258), 0.019)
      b.rod(steel, p(0.337, 1.061, s * 0.145), p(0.322, 1.053, s * 0.242), 0.008, metal)
      b.rod(black, p(0.337, 1.061, s * 0.145), p(0.456, 0.891, s * 0.112), 0.004, metal, 3)
      b.rod(black, p(0.456, 0.891, s * 0.112), p(0.384, 0.698, s * 0.052), 0.004, metal, 3)
    }
    b.rod(trim, p(-0.458, 0.319, 0.061), p(-0.571, 0.014, 0.141), 0.011)
    b.box(black, ...p(-0.571, 0.013, 0.141), 0.063, 0.025, 0.032, 0, a)
    b.box(0xc63729, ...p(-0.694, 0.641), 0.036, 0.04, 0.063, 0, a)
    b.rod(steel, p(0.374, 0.684), p(0.546, 0.73), 0.012)
    b.oval(0xf6e8c5, ...p(0.562, 0.732), 0.051, 0.035, 0.034, 0, a)
    if (!basket) {
      tube(trim, -0.676, 0.642, -0.363, 0.536, 0.01)
      continue
    }
    const tint = i % 2 ? 0x45454a : 0x8e9192
    const lip = (u: number, v: number, d: number) =>
      p(0.575 + u * (0.124 + v * 0.035), 0.781 + v * 0.245, d * (0.163 + v * 0.035))
    // The wire basket is open on top. Keep its taper at long range.
    b.box(tint, ...p(0.575, 0.78), 0.257, 0.018, 0.333, 0, a)
    for (const s of [-1, 1]) {
      b.rod(trim, p(0.386, 0.712, s * 0.042), lip(-0.37, 0, s * 0.66), 0.011)
      b.rod(chrome, p(-0.527, axleHeight, s * 0.048), p(-0.607, 0.722, s * 0.073), 0.01)
      b.rod(chrome, p(-0.713, 0.722, s * 0.072), p(-0.262, 0.722, s * 0.072), 0.011)
      for (let j = 0; j <= 4; j++) {
        const v = j / 4
        b.rod(tint, lip(s, v, -1), lip(s, v, 1), j === 4 ? 0.009 : 0.005, j % 2 ? metal : 0, 4)
        b.rod(tint, lip(-1, v, s), lip(1, v, s), j === 4 ? 0.009 : 0.005, j % 2 ? metal : 0, 4)
      }
      for (let j = -4; j <= 4; j++) {
        const v = j / 4
        b.rod(tint, lip(s, 0, v), lip(s, 1, v), 0.005, j % 2 ? metal : 0, 4)
        if (j !== -4 && j !== 4) b.rod(tint, lip(v, 0, s), lip(v, 1, s), 0.005, j % 2 ? metal : 0, 4)
      }
    }
    for (const x of [-0.712, -0.611, -0.423, -0.287])
      b.rod(chrome, p(x, 0.723, -0.079), p(x, 0.723, 0.079), 0.009)
    tube(steel, -0.694, 0.641, -0.694, 0.724, 0.009)
  }
  tyre.dispose()
  rim.dispose()
  guard.dispose()
}

export function kanameFixtures(w: World) {
  kanameBounds(w)
  const b = new StreetDetail(w.mobile, (_shape, _size, k) => k === metal)
  const faces = new Batch(0, w.mobile)
  kanameStones(b)
  signs(b, faces)
  planting(b)
  boxes(b)
  utility(b, faces)
  bicycles(b)
  const shell = finish(w, b, 'Service wall/Futamata', [0, 0], 0, 0, null)
  shell.castShadow = true
  b.mount(w, shell, w.mobile ? 17 : 22)
  finish(w, faces, 'Service wall/Futamata/lettering', [0, 0], 0, 0, kanameArt())
}
