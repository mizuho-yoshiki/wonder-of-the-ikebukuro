import * as T from 'three'
import type { V } from './shops/mesh.ts'
import { Batch, metal, streetLens } from './shops/mesh.ts'
import type { AvenueStair } from './avenuePlan.ts'
import { hopeFixture } from './owlSites.ts'

// A narrow strip of the station-directory sheet is reserved for the
// reliefs. The small engraved lines are indications, not legible sources.
export function hopeMarks(g: CanvasRenderingContext2D) {
  g.save()
  g.fillStyle = '#282624'
  g.fillRect(1145, 657, 368, 351)
  g.strokeStyle = '#b2a68d'
  g.lineWidth = 4
  g.strokeRect(1151, 663, 356, 339)
  g.textAlign = 'center'
  g.fillStyle = '#e4d8ba'
  g.font = 'bold 41px serif'
  g.fillText('ふくろうの路', 1329, 728, 329)
  g.strokeStyle = '#665c51'
  g.strokeRect(1174, 773, 310, 2)
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < 20 - (j % 3) * 2; i++) {
      g.fillStyle = (i * 3 + j) % 5 ? '#8e8576' : '#bab3a4'
      g.fillRect(1191 + 14 * i, 813 + 23 * j, 8 + (i % 3), 12)
    }
  }
  g.fillStyle = '#d4ddcc'
  g.fillRect(1548, 684, 436, 125)
  g.font = 'bold 61px sans-serif'
  g.fillStyle = '#365544'
  g.fillText('☎  TELEPHONE', 1766, 750, 389)
  g.restore()
}

const ebony = 0x332c2b,
  brass = 0x9a8363,
  bronze = 0x746052,
  dark = 0x443b36
const sph = new T.SphereGeometry(1, 12, 8)
// Scan rings along the curved leading edge. Each primary is narrower
// and longer towards the wing tips and overlaps the adjacent casting.
function primary() {
  const p = [],
    faces = []
  const spans = [
    [0, 0.21],
    [0.17, 0.78],
    [0.45, 1],
    [0.71, 0.854],
    [0.91, 0.42],
    [1, 0.026],
  ]
  for (const [t, w] of spans)
    for (let j = 0; j < 6; j++) {
      const a = (Math.PI * j) / 3
      p.push(w * Math.cos(a), t, w * Math.sin(a) - t * t * 2.2)
    }
  for (let i = 0; i < spans.length - 1; i++)
    for (let j = 0; j < 6; j++) {
      const a = i * 6 + j,
        b = i * 6 + ((j + 1) % 6)
      faces.push(a, a + 6, b, b, a + 6, b + 6)
    }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  shape.setAttribute('uv', new T.Float32BufferAttribute((p.length / 3) * 2, 2))
  shape.setIndex(faces)
  shape.computeVertexNormals()
  return shape
}
const quill = primary()
const bill = new T.ConeGeometry(0.029, 0.076, 7)
const taper = new T.CylinderGeometry(0.456, 0.728, 1, 4, 1, false, Math.PI / 4)
function owl(b: Batch) {
  const egg = (color: number, v: V, size: V, rotation: V = [0, 0, 0]) =>
    b.add(sph, color, v, size, 0, rotation)
  // Low granite planter, small foliage tufts either side of the stone.
  b.box(0x998b7b, 0, 0.122, 0, 2.347, 0.244, 1.631)
  b.box(0x48402d, 0, 0.237, 0, 2.206, 0.032, 1.488)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 5; j++) {
      const x = -0.951 + i * 0.268,
        z = 0.547 - j * 0.279
      if (Math.abs(x) < 0.55 && z > -0.544) continue
      const a = i * 1.27 + j
      b.oval(
        [0x42442b, 0x505a31, 0x545e37, 0x677744][(i + 3 * j) % 4],
        x,
        0.258,
        z,
        0.173,
        0.077 + 0.034 * Math.sin(a),
        0.192,
      )
      for (let k = 0; k < (b.mobile ? 3 : 5); k++) {
        const t = a + 2.4 * k
        b.oval(
          k % 2 ? 0x798646 : 0x586338,
          x + 0.074 * Math.sin(t),
          0.345,
          z + 0.076 * Math.cos(t),
          0.041,
          0.093,
          0.038,
          0.67,
          t,
        )
      }
    }
  b.add(taper, 0xaaa198, [0, 0.884, 0.034], [1, 1.273, 0.879])
  b.box(0x8e8375, 0, 1.523, 0.034, 0.688, 0.047, 0.625)
  b.box(ebony, 0, 0.922, 0.412, 0.493, 0.511, 0.048, metal, 0, -0.132)
  b.sign([1147, 659, 363, 346], 0, 0.922, 0.441, 0.487, 0.502, 0, -0.132)
  for (const y of [0.477, 1.329]) {
    const d = 0.415 - 0.132 * (y - 0.884)
    b.box(dark, 0, y, d, y > 0.9 ? 0.46 : 0.65, 0.112, 0.04, metal, 0, -0.132)
    for (const v of [-1, 1]) b.rod(brass, [v * 0.148, y, d + 0.022], [v * 0.148, y, d + 0.026], 0.01, metal)
  }
  // Owl on a low casting, head turned slightly, swept wings in two layers.
  egg(dark, [0, 1.583, 0.027], [0.233, 0.092, 0.196])
  egg(0x59473c, [0.0, 1.795, 0.028], [0.154, 0.207, 0.159], [0.217, 0, 0])
  egg(0x614e41, [0.002, 1.983, 0.082], [0.178, 0.132, 0.148])
  for (const side of [-1, 1]) {
    egg(bronze, [side * 0.073, 1.994, 0.185], [0.088, 0.083, 0.041], [0, side * 0.225, 0])
    egg(ebony, [side * 0.062, 2.002, 0.224], [0.039, 0.041, 0.018])
    egg(0xb7945f, [side * 0.062, 2.002, 0.238], [0.024, 0.024, 0.009])
    egg(0x2d2623, [side * 0.062, 2.002, 0.243], [0.014, 0.019, 0.006])
    egg(dark, [side * 0.086, 2.051, 0.211], [0.092, 0.025, 0.035], [0, 0, side * 0.335])
    egg(dark, [side * 0.117, 2.059, 0.108], [0.042, 0.104, 0.026], [0, 0, -side * 0.431])
    egg(dark, [side * 0.158, 1.91, 0.011], [0.075, 0.197, 0.119], [0.139, 0, -side * 0.756])
    b.rod(bronze, [side * 0.075, 1.64, 0.129], [side * 0.064, 1.74, 0.078], 0.034)
    for (let k = -1; k <= 1; k++)
      b.rod(brass, [side * 0.074 + k * 0.018, 1.645, 0.137], [side * 0.081 + k * 0.03, 1.606, 0.202], 0.011)
    for (let k = 0; k < 10; k++) {
      const n = k / 9
      const tilt = -side * (0.146 + 0.554 * n)
      const x = side * (0.227 + 0.045 * n)
      b.add(
        quill,
        k % 3 === 0 ? 0x615045 : 0x51443d,
        [x, 1.959 - 0.096 * n, -0.027 + 0.063 * n],
        [0.049, 0.733 - 0.276 * n * n, 0.019],
        0,
        [0.046, 0, tilt],
      )
      b.add(
        quill,
        k % 3 === 0 ? 0x776253 : 0x635244,
        [x * 0.695, 1.937 - 0.081 * n, 0.039 + 0.059 * n],
        [0.051, 0.44 - 0.165 * n, 0.023],
        0,
        [0.041, 0, tilt],
      )
    }
    for (let k = 0; k < 4; k++)
      egg(
        k % 2 ? 0x886e55 : bronze,
        [side * (0.034 + 0.027 * (k % 2)), 1.742 + 0.045 * k, 0.178],
        [0.031, 0.04, 0.012],
        [0, 0, side * 0.272],
      )
  }
  b.add(bill, brass, [0, 1.949, 0.239], [1, 1, 1], metal, [Math.PI, 0, 0])
}

function streetLamp(b: Batch) {
  const post = 0x433334,
    rim = 0x5b4241
  b.box(0x89524d, 0, 0.285, 0, 1.058, 0.57, 1.183)
  // Dark grout stays in the joints at both the top and the sides.
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 7; j++) {
      const x = (i - 2.5) * 0.176,
        z = (j - 3) * 0.169
      b.box([0xbc7865, 0xc58572, 0xae6f5b][(i * 5 + j) % 3], x, 0.575, z, 0.171, 0.036, 0.164)
    }
  for (let i = 1; i <= 4; i++) {
    const y = i * 0.115
    b.box(0x583f37, 0, y, 0, 1.061, 0.006, 1.186)
  }
  b.pot(post, 0, 0.631, 0, 0.466, 0.082, 0.972, metal, 16)
  b.pot(rim, 0, 0.906, 0, 0.406, 0.475, 0.48, metal, 16)
  b.pot(post, 0, 1.159, 0, 0.239, 0.064, 1, metal, 16)
  b.pot(post, 0, 3.71, 0, 0.165, 5.059, 0.718, metal)
  for (const h of [1.392, 2.922, 4.953, 5.898, 6.214])
    b.pot(rim, 0, h, 0, h < 3 ? 0.182 : 0.147, 0.066, 1, metal)
  for (const u of [-1, 1]) {
    const x = u * 1.036
    b.rod(rim, [0, 5.712, 0], [x, 5.712, 0], 0.038, metal)
    b.rod(post, [0, 5.103, 0], [x * 0.872, 5.712, 0], 0.036, metal)
    let last: V = [0, 5.225, 0]
    for (let j = 0; j < 14; j++) {
      const angle = j * 0.508 - 1.994,
        r = 0.282 - j * 0.016
      const v: V = [u * (0.365 + r * Math.cos(angle)), 5.443 + r * Math.sin(angle), 0]
      b.rod(rim, last, v, 0.017, metal)
      last = v
    }
    b.pot(dark, x, 5.815, 0, 0.049, 0.24, 1, metal)
    b.pot(rim, x, 5.938, 0, 0.111, 0.051, 1.554, metal, 6)
    b.pot(0xf3e8d2, x, 6.157, 0, 0.154, 0.422, 1.422, streetLens, 6)
    b.pot(post, x, 6.439, 0, 0.291, 0.164, 0.124, metal, 6)
    b.pot(brass, x, 6.574, 0, 0.036, 0.145, 0.134, metal)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        c = Math.cos(a),
        s = Math.sin(a)
      b.rod(post, [x + s * 0.153, 5.947, c * 0.153], [x + s * 0.224, 6.367, c * 0.224], 0.013)
    }
  }
}
function phoneKiosks(b: Batch) {
  const frame = 0x363437
  b.box(0x8a7e72, 0, 0.043, 0, 2.248, 0.086, 1.089)
  for (const side of [-1, 1]) {
    const x = 0.557 * side
    b.box(frame, x, 2.249, 0, 1.106, 0.163, 1.068, metal)
    b.box(0xf2eac9, x, 2.171, 0, 0.745, 0.037, 0.104, streetLens)
    for (const f of [-1, 1]) {
      b.sign([1548, 684, 436, 125], x, 2.249, 0.54 * f, 0.614, 0.141, f > 0 ? 0 : Math.PI)
      b.box(0x453b34, x, 0.203, f * 0.496, 1.024, 0.229, 0.053, metal)
      for (const e of [-1, 1]) b.box(frame, x + e * 0.511, 1.112, f * 0.487, 0.047, 2.159, 0.053, metal)
      b.box(0xb3a68a, x, 1.796, f * 0.489, 1.036, 0.013, 0.051, metal)
    }
    // Two folding doors open to the pavement, not to the shared glass.
    b.box(frame, x, 1.24, 0.491, 0.024, 1.846, 0.031, metal)
    b.box(frame, x, 1.287, 0.491, 0.983, 0.032, 0.028, metal)
    for (const y of [0.975, 1.19]) b.box(0x79756a, x + 0.084, y, 0.517, 0.032, 0.022, 0.055, metal)
    b.box(0xbfb7a3, x + 0.084, 1.083, 0.552, 0.033, 0.263, 0.023, metal)
    b.box(frame, x - 0.331, 1.173, -0.05, 0.078, 2.004, 0.106, metal)
    b.box(0x746857, x - 0.331, 0.937, -0.006, 0.33, 0.054, 0.467, metal)
    const hue = side === 1 ? 0x559046 : 0x918875
    b.box(hue, x - 0.336, 1.212, -0.006, 0.221, 0.512, 0.341)
    b.box(0x333b35, x - 0.216, 1.362, 0, 0.027, 0.123, 0.194)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++)
        b.box(0xddd5c4, x - 0.209, 1.269 - j * 0.046, -0.051 + 0.052 * i, 0.031, 0.034, 0.041)
    b.rod(hue, [x - 0.258, 1.399, 0.158], [x - 0.259, 1.097, 0.158], 0.026)
    for (const y of [1.385, 1.107]) b.rod(hue, [x - 0.255, y, 0.158], [x - 0.181, y, 0.158], 0.044)
    for (let k = 0; k < 11; k++) {
      const at = (n: number): V => [
        x - 0.21 + 0.1 * Math.sin(n * 0.283),
        1.094 - 0.379 * Math.sin(n * 0.285),
        0.164 - 0.011 * n,
      ]
      b.rod(ebony, at(k), at(k + 1), 0.007)
    }
  }
}

export function decorateHope(b: Batch, a: AvenueStair) {
  const place = hopeFixture(a)
  if (!place) return
  const i = b.position.length
  if (place.type === 'owl') owl(b)
  if (place.type === 'lamp') streetLamp(b)
  if (place.type === 'phones') phoneKiosks(b)
  b.place(i, { x: place.x, y: 0, z: -place.d, c: Math.cos(place.turn), s: Math.sin(place.turn) })
}

export function boothGlass(a: AvenueStair, parent: T.Object3D) {
  const f = hopeFixture(a)
  if (f?.type !== 'phones') return
  const pane = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({ color: 0x7fa5ac, transparent: true, opacity: 0.155, depthWrite: false }),
    7,
  )
  const builder = new T.Object3D()
  let n = 0
  const set = (x: number, z: number, w: number, d: number) => {
    builder.position.set(f.x + x, 1.229, -f.d + z)
    builder.scale.set(w, 1.813, d)
    builder.updateMatrix()
    pane.setMatrixAt(n++, builder.matrix)
  }
  for (const side of [-1, 1]) {
    for (const t of [-1, 1]) set(side * 0.557, t * 0.487, 0.987, 0.009)
    set(side * 1.067, 0, 0.009, 0.938)
  }
  set(0, 0, 0.008, 0.946)
  pane.name = 'Two call boxes / glazing'
  parent.add(pane)
}
