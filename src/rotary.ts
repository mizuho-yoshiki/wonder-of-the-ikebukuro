import * as T from 'three'
import { Batch, light, metal } from './shops/mesh'
import { garage, median, bays, gateYaw, west } from './west'
import type { World } from './world'
import { board } from './rotaryArt'
export { rotaryArt } from './rotaryArt'

const cream = 0xe4dec9,
  concrete = 0xc0bdaf,
  steel = 0xa4a7a3,
  bronze = 0x513f39,
  dark = 0x333438,
  ink = 0x1d2528,
  gold = 0xffdb89,
  pi = Math.PI
type V = [number, number, number]

function parking(w: World, b: Batch) {
  const { back, deck, lip, d, half } = garage
  const x = (lip + back) / 2,
    len = lip - back
  const box = b.box.bind(b)
  // Two-lane sunken approach. Keep a small overlap under the asphalt cut.
  const grade = 0.163,
    slope = Math.atan(grade)
  const strip = (
    color: number,
    u: number,
    h: number,
    v: number,
    l: number,
    t: number,
    width: number,
  ) => {
    box(color, u, (u - lip) * grade + h, v, l / Math.cos(slope), t, width, 0, 0, 0, slope)
  }
  w.box(...west(x, d), len + 0.16, half * 2 + 0.58, gateYaw)
  strip(0x4f5052, x, -0.085, d, len + 0.38, 0.17, 6.23)
  strip(0xe6e6dc, x, 0.012, d, len, 0.015, 0.139)
  for (const sign of [-1, 1]) {
    const v = d + sign * (half + 0.129)
    box(0xdeddd7, x, -1.933, v, len, 5.36, 0.325)
    box(cream, x, 0.79, v, len + 0.024, 0.116, 0.368)
    // The red band descends inside the ramp but stays level along the taxi
    // lane. Wrap the bullnose on the inbound side back onto the outer wall.
    const grey = 0x939495,
      red = 0xd65a65
    const outer = v + sign * 0.166
    box(grey, x, 0.165, outer, len, 0.378, 0.017)
    box(red, x, 0.412, outer, len, 0.124, 0.017)
    if (sign === 1) {
      for (const [h, t, k] of [
        [0.174, 0.352, grey],
        [0.412, 0.124, red],
        [0.601, 0.254, 0xe0dcd0],
        [0.79, 0.122, cream],
      ]) {
        b.pot(k, lip - 0.04, h, v, 0.205, t, 1, 0, 16)
      }
    }
    for (let u = back + 0.23; u < lip; u += 1.737) {
      box(0x9b978f, u, 0.402, v, 0.01, 0.798, 0.357)
      box(0x8a8a81, u, 0.794, v, 0.012, 0.119, 0.376)
    }
    const inner = d + sign * 3.009
    strip(grey, x, 0.08, inner, len, 0.64, 0.058)
    strip(red, x, 0.45, inner - sign * 0.026, len, 0.129, 0.038)
    strip(0xde9527, x, 0.065, d + sign * 2.883, len, 0.133, 0.214)
    strip(0xd4d2c3, x, 0.014, d + sign * 2.58, len, 0.022, 0.109)
    // Low conduit and clamps alongside the cabs, below the stripe.
    if (sign === -1) {
      const conduit = outer - 0.032
      box(steel, x, 0.144, conduit, len, 0.038, 0.041, metal)
      for (let u = back + 0.8; u < lip; u += 2.3) {
        box(ink, u, 0.144, conduit, 0.038, 0.083, 0.069)
        box(0xc2bfb8, u, 0.144, conduit - 0.039, 0.034, 0.061, 0.022)
      }
    }
    // Concrete deck, portal ribs and recessed light strips.
    for (let i = 0; i < 8; i++) {
      const u = deck - 0.7 - i * 1.256
      box(0x393733, u, -0.04, d + sign * 2.688, 0.879, 0.095, 0.111)
      box(0xffdaa1, u, -0.097, d + sign * 2.688, 0.83, 0.06, 0.072, light)
      box(0x484647, u - 0.534, -0.051, d + sign * 1.46, 0.155, 0.15, 2.94)
    }
  }
  // Low-level side lights lead the eye into the tunnel, below the lintel.
  for (let i = 0; i < 8; i++) {
    const u = deck - 0.67 - i * 1.29
    const h = (u - lip) * grade + 1.63
    for (const side of [-1, 1]) {
      box(0x4c4e51, u, h, d + side * 2.927, 1.215, 0.191, 0.11)
      box(0xffe7b1, u, h, d + side * 2.854, 1.082, 0.091, 0.063, light)
      box(0x79796d, u, h - 0.18, d + side * 2.946, 1.244, 0.13, 0.049)
    }
  }
  box(0x12171d, back, -2, d, 0.19, 5.58, 6.44)
  box(0x3c3934, (deck + back) * 0.5, 0.315, d, deck - back, 0.46, 6.29)
  box(concrete, (deck + back) * 0.5, 0.724, d, deck - back + 0.16, 0.365, 6.57)
  box(cream, deck, -0.002 + 0.37, d, 0.3, 0.896, 6.41)
  box(0x232933, deck + 0.159, 0.023, d, 0.024, 0.1, 6.12)
  for (const v of [-2.95, 2.95]) {
    box(0x68685f, deck - 0.39, 1.49, d + v, 0.121, 1.65, 0.158, metal)
    const u = lip - 1.3
    b.pot(steel, u, 1.797, d + v, 0.103, 2.12, 1, metal)
    b.pot(0x75797b, u, 0.989, d + v, 0.184, 0.379, 0.55, metal)
    b.pot(0x868886, u, 0.837, d + v, 0.201, 0.076, 1, metal)
    b.pot(0x707275, u, 2.653, d + v, 0.11, 0.24, 1.57, metal)
  }
  // The fascia reads from the incoming (+u) end of the ramp.
  box(0x153773, deck - 0.122, 1.62, d, 0.441, 1.45, 6.22)
  b.sign(board.garage, deck + 0.103, 1.62, d, 6.19, 1.425, pi / 2)
  box(0x205795, lip - 1.28, 3.012, d, 0.21, 0.485, 6.486)
  box(steel, lip - 1.28, 3.267, d, 0.245, 0.031, 6.51, metal)
  box(0x153252, lip - 1.29, 2.764, d, 0.212, 0.035, 6.48)
  // The left end of the gantry has a separate notice and occupancy
  // panel. Its frame sits over the end of the wall, outside the car lane.
  const mastU = lip - 0.39,
    mastD = d + half + 0.126
  b.pot(0xbd463b, mastU, 1.66, mastD, 0.065, 1.76)
  b.pot(0xb04338, mastU, 1.013, mastD, 0.162, 0.343, 0.421)
  box(0xb75b39, mastU, 2.697, mastD, 0.203, 0.414, 0.911)
  b.sign(board.vacancy, mastU + 0.108, 2.697, mastD, 0.834, 0.359, pi / 2)
  box(steel, mastU, 3.302, mastD, 0.069, 0.933, 0.059)
  const disc = new T.CircleGeometry(1, 24)
  for (const [k, dx, r] of [
    [steel, -0.03, 0.271],
    [0xc33932, 0.038, 0.266],
    [0x234596, 0.044, 0.208],
  ]) {
    b.add(disc, k, [mastU + dx, 3.46, mastD], [r, r, 1], 0, [0, pi / 2, 0])
  }
  b.add(disc, steel, [mastU - 0.037, 3.46, mastD], [0.27, 0.27, 1], metal, [0, -pi / 2, 0])
  box(0xc33932, mastU + 0.051, 3.46, mastD, 0.012, 0.064, 0.466, 0, 0, -0.76)
  disc.dispose()
  box(0x505453, mastU, 3.044, mastD, 0.111, 0.184, 0.544)
  b.sign(board.gateSide, mastU + 0.06, 3.044, mastD, 0.531, 0.173, pi / 2)
  b.pot(steel, lip + 0.176, 0.739, mastD, 0.024, 1.478)
  b.rod(0xded2c1, [lip + 0.1, 1.22, mastD], [lip + 0.265, 1.22, mastD], 0.164, 0, 16)
  b.rod(0xf48226, [lip + 0.254, 1.22, mastD], [lip + 0.287, 1.22, mastD], 0.129, light, 16)
  b.sign(board.gate, lip - 1.168, 3.012, d, 6.48, 0.48, pi / 2)
  box(0xecc63e, lip - 1.259, 2.484, d + 1.49, 0.115, 0.317, 2.61)
  b.sign(board.height, lip - 1.194, 2.484, d + 1.49, 2.603, 0.309, pi / 2)
  for (const z of [0.31, 2.57])
    b.rod(ink, [lip - 1.28, 2.604, d + z], [lip - 1.28, 3, d + z], 0.023)
  box(0x636660, lip - 0.08, 0.001, d, 0.31, 0.061, 6.05)
  for (let i = -36; i <= 36; i++)
    box(0x303235, lip - 0.08, 0.032, d + i * 0.081, 0.247, 0.012, 0.034)
  // Flared honeycomb ventilation clusters: each cell has its own hexagonal
  // barrel, rolled rim, dark recessed grille and parallel blades.
  const tilt = 0.77,
    rot = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -tilt)
  const tube = new T.CylinderGeometry(0.739, 0.614, 2.48, 6)
  const rim = new T.CylinderGeometry(0.761, 0.746, 0.095, 6)
  const cell = new T.CylinderGeometry(0.68, 0.68, 0.014, 6)
  for (let j = 0; j < 2; j++) {
    const center = deck - 2.56 - j * 4.13
    box(0x767872, center - 0.763, 1.013, d, 3.44, 0.336, 5.048)
    box(cream, center - 0.92, 1.244, d, 3.16, 0.33, 4.834)
    for (let k = -1; k < 6; k++) {
      const a = (k * pi) / 3,
        off = k < 0 ? 0 : 1.332
      const pos = (len: number, delta = 0): V => [
        center + Math.sin(tilt) * len + Math.cos(tilt) * (off * Math.cos(a) + delta),
        2.014 + Math.cos(tilt) * len - Math.sin(tilt) * (off * Math.cos(a) + delta),
        d + off * Math.sin(a),
      ]
      b.add(tube, k % 2 ? cream : 0xd6d3c3, pos(0), [1, 1, 1], 0, rot)
      b.add(rim, 0xe6e2d8, pos(1.23), [1, 1, 1], 0, rot)
      b.add(cell, 0x23272a, pos(1.287), [1, 1, 1], 0, rot)
      for (let h = -4; h <= 4; h++)
        box(
          0x444849,
          ...pos(1.301, h * 0.115),
          0.047,
          0.025,
          1.268 - Math.abs(h) * 0.117,
          0,
          0,
          0,
          -tilt,
        )
    }
  }
}

function shelter(w: World, b: Batch, glass: Batch, x: number, z: number) {
  const box = b.box.bind(b),
    paint = 0x392f2b
  const half = 4.68
  const width = half * 2
  const side = z - 1.06
  const seat = x - 1.436
  const frame = (dx: number, d: number) => {
    const u = x + dx
    w.disc(...west(u, d), 0.107)
    box(paint, u, 1.397, d, 0.151, 2.812, 0.168)
    box(0x54463c, u, 2.602, d, 0.192, 0.218, 0.209)
    box(0x77736a, u, 2.687, d, 0.199, 0.031, 0.213, metal)
    for (const s of [-1, 1]) {
      box(0x63524a, u + s * 0.074, 1.421, d, 0.014, 2.149, 0.048)
      box(0x77736a, u + s * 0.073, 0.025, d, 0.088, 0.05, 0.281, metal)
    }
    box(dark, u, 0.154, d, 0.19, 0.308, 0.211, metal)
    box(steel, u, 0.339, d, 0.13, 0.038, 0.156)
    box(paint, u, 2.705, z, 0.097, 0.124, 2.77)
    b.rod(paint, [u, 2.177, d], [u, 2.696, d + (d > z ? -1 : 1) * 0.684], 0.043)
  }
  for (const du of [-half + 0.23, 0.01, half - 0.23]) frame(du, side)

  for (const du of [-half + 0.23, 0.01, half - 0.23]) frame(du, z + 1.06)
  // Laminated, barrel-vaulted bronze glass. Curved ribs share the panel edges.
  const roof = (v: number) => 2.798 + 0.329 * (1 - (v / 1.53) ** 2)
  const slices = b.mobile ? 12 : 20
  const segment = 3.06 / slices
  for (let i = 0; i < slices; i++) {
    const v = (i - slices / 2) * segment,
      end = v + segment,
      h = roof(v),
      r = roof(end)
    glass.box(
      0x49484b,
      x,
      (h + r) * 0.5,
      z + v + segment / 2,
      width,
      0.041,
      Math.hypot(segment, h - r) + 0.005,
      0,
      0,
      Math.atan2(h - r, segment),
    )
    for (let j = -4; j <= 4; j++) {
      const u = x + ((half - 0.029) * j) / 4
      b.rod(bronze, [u, h + 0.012, z + v], [u, r + 0.012, z + end], j % 4 ? 0.026 : 0.055)
    }
  }
  for (let j = -3; j < 1; j++) {
    const u = x + (j - 0.5) * 1.096
    glass.box(0x9caba9, u, 1.534, side, 1.069, 2.197, 0.027)
    box(bronze, u - 0.543, 1.518, side, 0.041, 2.211, 0.041)
    for (const y of [0.444, 1.102, 1.19, 2.607])
      box(y > 1 && y < 2 ? cream : bronze, u, y, side, 1.097, 0.033, 0.04)
  }
  w.box(...west(x - 2.19, side), 4.4, 0.072, gateYaw)
  for (const s of [-1, 1]) {
    box(paint, x, 2.794, z + 1.492 * s, width + 0.06, 0.19, 0.138)
    box(steel, x, 2.891, z + 1.49 * s, width + 0.11, 0.037, 0.174, metal)
    box(0x373133, x + s * 2.241, 2.66, z, 2.023, 0.093, 0.227)
    for (const dx of [-0.051, 0.051])
      box(0xffedc9, x + s * 2.241, 2.595, z + dx, 1.951, 0.046, 0.071, light)
    for (let i = -4; i <= 4; i++)
      box(0x594f49, x + s * 2.241 + i * 0.21, 2.569, z, 0.021, 0.019, 0.211, metal)
  }
  // The short ends of the canopy are dark fascia boards. Keep the long
  // edges clear, matching the open taxi boarding side in photo 5.
  const outline = new T.Shape()
  outline.moveTo(-1.53, 2.676)
  outline.lineTo(1.53, 2.676)
  for (let i = slices; i >= 0; i--) {
    const v = i * segment - 1.53
    outline.lineTo(v, roof(v))
  }
  outline.closePath()
  const fascia = new T.ShapeGeometry(outline)
  for (const s of [-1, 1]) {
    const u = x + s * half
    for (const face of [-1, 1])
      b.add(fascia, paint, [u + 0.042 * face, 0, z], [1, 1, 1], 0, [0, (face * pi) / 2, 0])
    box(paint, u, 2.699, z, 0.084, 0.05, 3.065)
    b.sign(
      s === 1 ? board.pickup : board.stand,
      u + s * 0.051,
      2.854,
      z,
      2.132,
      0.315,
      (s * pi) / 2,
    )
    box(0x433b3a, x, 2.65, z + s * 1.068, width, 0.076, 0.051)
  }
  fascia.dispose()
  // Oiled wood seat, separate curved arms, steel feet, anti-slip trim.
  for (let i = 0; i < 6; i++) {
    box(i % 2 ? 0x7d5139 : 0x65402e, seat, 0.458, z - 0.619 + i * 0.092, 2.691, 0.074, 0.08)
    if (i < 4)
      box(
        0x754831,
        seat,
        0.653 + i * 0.096,
        z - 0.679 - i * 0.017,
        2.691,
        0.083,
        0.047,
        0,
        0,
        -0.171,
      )
  }
  for (const dx of [-1.291, -0.441, 0.441, 1.291]) {
    const u = seat + dx
    box(dark, u, 0.241, z - 0.391, 0.074, 0.472, 0.089, metal)
    box(steel, u, 0.061, z - 0.391, 0.126, 0.122, 0.477, metal)
    b.rod(dark, [u, 0.423, z - 0.128], [u, 0.676, z - 0.178], 0.029)
    b.rod(dark, [u, 0.676, z - 0.178], [u, 0.681, z - 0.648], 0.029)
    b.rod(dark, [u, 0.423, z - 0.65], [u, 0.997, z - 0.731], 0.034)
  }
  w.box(...west(seat, z - 0.409), 2.72, 0.739, gateYaw)
  const info = x + half - 1
  box(paint, info, 1.571, side, 0.852, 1.59, 0.115)
  b.sign(board.info, info, 1.571, side - 0.062, 0.797, 1.532, pi)
  b.sign(board.fare, info, 1.571, side + 0.062, 0.797, 1.532)
  box(paint, info, 2.522, side, 0.049, 0.353, 0.091)
  w.box(...west(info, side), 0.87, 0.123, gateYaw)
  for (const s of [-1, 1]) {
    box(0x907963, info + s * 0.426, 1.571, side, 0.046, 1.623, 0.133, metal)
    box(0x7b716c, info, 1.571 + s * 0.793, side, 0.881, 0.039, 0.134, metal)
  }
}
function lantern(w: World, b: Batch, u: number, d: number) {
  // The lantern by the crossing has a long brick plinth with a plaque.
  const corner = u === 40.3,
    len = corner ? 1.88 : 1.041
  w.box(...west(u, d), len + 0.042, 1.083, gateYaw)
  b.box(0x846c5c, u, 0.261, d, len - 0.018, 0.522, 1.02)
  for (let i = 0; i < 7; i++) {
    if (corner) {
      for (const side of [-1, 1])
        for (let k = 0; k < 6; k++)
          b.box(
            [0xa16a55, 0xb9795e, 0xad745c][(i + k) % 3],
            u + side * (len / 2 + 0.003),
            0.037 + i * 0.074,
            d + (k - 2.5) * 0.173,
            0.014,
            0.067,
            0.167,
          )
    }
    const n = corner ? 10 : 5
    for (let j = 0; j < n; j++)
      b.box(
        [0xba7b5e, 0x9f6956, 0xbd836f, 0xaf7661][(i + j * 3) % 4],
        u + len * ((j + 0.5) / n - 0.5),
        0.037 + i * 0.074,
        d,
        len / n - 0.006,
        0.067,
        1.041,
      )
  }
  if (corner) {
    b.box(0xe4e0cb, u, 0.37, d - 0.524, 0.289, 0.181, 0.022)
    for (let i = 0; i < 4; i++)
      b.box(0x79695e, u, 0.318 + i * 0.031, d - 0.537, 0.232, 0.007, 0.005)
  }
  b.box(0xc6937e, u, 0.531, d, len + 0.043, 0.06, 1.084)
  b.pot(bronze, u, 0.774, d, 0.343, 0.458, 0.427, 0, 12)
  b.pot(bronze, u, 3.48, d, 0.132, 5, 0.602, metal, 12)
  for (const h of [1.107, 1.336, 4.811, 5.723, 5.961]) b.pot(dark, u, h, d, 0.163, 0.077, 1, metal)
  b.pot(gold, u, 6.367, d, 0.139, 0.692, 1.83, light, 6)
  for (let i = 0; i < 6; i++) {
    const a = (i * pi) / 3
    b.rod(
      bronze,
      [u + 0.14 * Math.cos(a), 6, d + 0.14 * Math.sin(a)],
      [u + 0.26 * Math.cos(a), 6.714, d + 0.26 * Math.sin(a)],
      0.017,
    )
  }
  b.pot(bronze, u, 6.854, d, 0.356, 0.292, 0.12, metal, 6)
  b.pot(bronze, u, 7.082, d, 0.053, 0.193, 0.29)
}

// The splitter is a concrete kerb, not a second passenger platform. Use
// the same bent outline for the cap, collision, overview and street paint.
function divider(w: World, b: Batch) {
  w.polygon(median.map(([u, d]) => west(u, d)))
  const outline = new T.Shape(median.map(([u, d]) => new T.Vector2(u, -d)))
  const base = new T.ExtrudeGeometry(outline, { depth: 0.147, bevelEnabled: false })
  // ExtrudeGeometry generates metre-valued UVs. Sample only the neutral
  // swatch, never the surrounding taxi lettering and black canvas margin.
  base.getAttribute('uv').array.fill(0.5)
  base.rotateX(-pi / 2)
  b.add(base, 0xb9b6aa, [0, 0, 0], [1, 1, 1], 0)
  base.dispose()
  for (const [j, [u, d]] of median.entries()) {
    const [v, e] = median[(j + 1) % median.length]
    const len = Math.hypot(v - u, e - d),
      yaw = Math.atan2(d - e, v - u)
    const n = Math.ceil(len / 0.882)
    for (let k = 0; k < n; k++) {
      const a = (k + 0.5) / n
      b.box(
        Math.max(u, v) <= 18.5 ? 0xddaa48 : k % 2 ? 0xc2bdb1 : 0xaaa89d,
        u + (v - u) * a,
        0.089,
        d + (e - d) * a,
        len / n - 0.012,
        0.178,
        0.163,
        0,
        yaw,
      )
    }
  }
  // The blue P and red arrow face drivers entering from the signal.
  const u = 27.77,
    d = 34.21,
    angle = pi / 2 - 0.676
  b.box(0xb1aba1, u, 0.246, d, 0.713, 0.193, 0.66, 0, angle)
  b.pot(steel, u, 0.582, d, 0.063, 0.651, 1, metal)
  b.pot(0x7f8582, u, 0.447, d, 0.101, 0.386, 1, metal)
  b.box(steel, u, 1.468, d, 0.704, 1.235, 0.091, metal, angle)
  b.sign(
    board.parking,
    u + 0.052 * Math.sin(angle),
    1.468,
    d + 0.052 * Math.cos(angle),
    0.675,
    1.196,
    angle,
  )
  for (const y of [1.118, 1.9])
    b.box(
      0x767a7a,
      u - 0.085 * Math.sin(angle),
      y,
      d - 0.085 * Math.cos(angle),
      0.671,
      0.088,
      0.102,
      metal,
      angle,
    )
  // The parking arrow is a low sign. Above it, two direction signs
  // share a separate mast on the island at the station signal.
  const mast = (right: number, front: number, y: number): V => [
    26.89 + right * Math.cos(angle) + front * Math.sin(angle),
    y,
    33.86 - right * Math.sin(angle) + front * Math.cos(angle),
  ]
  b.pot(dark, ...mast(0, 0, 1.93), 0.078, 3.62, 1, metal)
  b.box(dark, ...mast(0, 0, 3.16), 1.24, 0.056, 0.054, 0, angle)
  b.box(steel, ...mast(-0.48, 0.069, 3.16), 0.858, 0.41, 0.082, metal, angle)
  b.sign(board.left, ...mast(-0.48, 0.114, 3.16), 0.835, 0.394, angle)
  const disk = new T.CircleGeometry(1, 24)
  for (const [tint, z, r] of [
    [0xd7dbd9, 0.074, 0.324],
    [0xc52824, 0.104, 0.288],
  ]) {
    b.add(disk, tint, mast(0.495, z, 3.16), [r, r, 1], 0, [0, angle, 0])
  }
  b.add(disk, steel, mast(0.495, 0.072, 3.16), [0.324, 0.324, 1], metal, [0, angle + pi, 0])
  disk.dispose()
  b.box(cream, ...mast(0.495, 0.124, 3.16), 0.458, 0.078, 0.015, 0, angle)
  b.pot(cream, 27.987, 1.455, 33.605, 0.043, 2.62)
  b.box(0xeaa824, 27.987, 1.657, 33.605, 0.321, 0.837, 0.169, 0, angle)
  b.box(steel, 27.987, 2.776, 33.605, 0.449, 0.039, 0.337, 0, angle, 0.44)
  // Service cabinet visible behind the P sign in the station approach view.
  const cabinetAngle = pi / 2 - 0.445
  b.box(0x7c7167, 22.35, 0.233, 31.367, 1.292, 0.144, 0.654, 0, cabinetAngle)
  b.box(0xe5e2d8, 22.35, 1.119, 31.367, 1.13, 1.664, 0.545, 0, cabinetAngle)
  b.box(steel, 22.35, 1.963, 31.367, 1.189, 0.088, 0.59, metal, cabinetAngle)
  for (let j = 0; j < 7; j++)
    b.box(0x95989a, 22.097, 1.33 + 0.055 * j, 31.244, 0.716, 0.019, 0.023, metal, cabinetAngle)
  b.sign(
    board.thankYou,
    22.35 + 0.279 * Math.sin(cabinetAngle),
    1.119,
    31.367 + 0.279 * Math.cos(cabinetAngle),
    1.09,
    1.634,
    cabinetAngle,
  )
  // A low blue guide along the yellow kerb faces the parking approach.
  for (const u of [12.56, 13.84]) b.pot(steel, u, 0.571, 29.78, 0.038, 0.818, 1, metal)
  b.box(0x555d61, 13.2, 0.928, 29.78, 1.824, 0.841, 0.093, metal, 0.05)
  b.sign(board.parkingInfo, 13.203, 0.928, 29.834, 1.809, 0.826, 0.05)
  // The exposed reverse of the price panel has two rails, metal braces
  // and a cable run secured to the splitter, visible from the taxi stand.
  for (const sign of [-1, 1]) {
    b.box(0x2873ae, 13.2, 0.928 + sign * 0.408, 29.718, 1.848, 0.037, 0.059, 0, 0.05)
    b.box(0x71777a, 13.2, 0.928 + sign * 0.232, 29.711, 1.813, 0.056, 0.057, metal, 0.05)
    const u = 13.2 + sign * 0.618
    b.box(0x8f979d, u, 0.803, 29.676 - sign * 0.031, 0.046, 1.235, 0.043, metal)
    b.box(0x57575a, u, 0.18, 29.744, 0.149, 0.034, 0.249, metal)
  }
  b.box(0x435055, 12.22, 0.199, 29.726, 1.269, 0.066, 0.064)
  // White reverse face and blue rim of the freestanding board.
  b.box(0x235390, 17.952, 0.787, 29.85, 0.089, 1.23, 0.496, 0, -0.23)
  b.box(steel, 17.9, 0.787, 29.84, 0.028, 1.15, 0.421, metal, -0.23)
  b.pot(cream, 18.06, 0.808, 29.878, 0.033, 1.32)
  for (const y of [0.31, 0.78, 1.274])
    b.box(0x5e8eb4, 18.014, y, 29.864, 0.051, 0.038, 0.499, 0, -0.23)
  for (const [x, z] of [
    [24.41, 32.49],
    [21.39, 30.781],
  ]) {
    b.pot(steel, x, 0.505, z, 0.073, 0.721, 1, metal)
    for (const y of [0.648, 0.791]) b.pot(0xf5ce58, x, y, z, 0.079, 0.079)
  }
}

export function rotary(w: World, mat: T.Material) {
  const b = new Batch(0, w.mobile),
    g = new Batch(0, w.mobile)
  parking(w, b)
  divider(w, b)
  for (const { u, d } of bays) shelter(w, b, g, u, d)
  lantern(w, b, 40.3, 20)
  lantern(w, b, 35.94, 28.3)
  lantern(w, b, -14.6, 24.149)
  // Thin protective kerbs with dropped edges at all crossings.
  for (const [u, d, x, z] of [
    [-18, 25.66, -14, 25.61],
    [-14, 25.61, -12, 26.1],
    [-12, 26.1, -1, 26.1],
    [-1, 26.1, 1, 25.42],
    [1, 25.42, 19.72, 25.09],
    [19.72, 25.09, 22, 25.44],
    [22, 25.44, 31.24, 30.12],
    [31.24, 30.12, 34.1, 31.57],
    [39.78, 31.44, 42.23, 30.29],
    [42.23, 30.29, 43.21, 28.66],
    [43.21, 28.66, 44.06, 26.5],
    [45.29, 20.89, 45.34, 16.71],
    [45.34, 16.71, 47.64, 13.8],
    [47.64, 13.8, 50.41, 10.97],
    [50.41, 10.97, 53.27, 8.44],
    [53.27, 8.44, 59.27, 3.37],
  ]) {
    const n = Math.ceil(Math.hypot(x - u, z - d))
    for (let j = 0; j < n; j++)
      b.box(
        j % 2 ? 0xccc4b6 : 0xbfb7aa,
        u + ((x - u) * (j + 0.5)) / n,
        0.057,
        d + ((z - d) * (j + 0.5)) / n,
        Math.hypot(x - u, z - d) / n - 0.017,
        0.114,
        0.223,
        0,
        Math.atan2(d - z, x - u),
      )
  }
  for (const [u, z] of [
    [16.63, 24.82],
    [32.16, 29.97],
    [43.59, 26.63],
    [45.12, 20.84],
    [50.17, 30.01],
  ]) {
    w.disc(...west(u, z), 0.088)
    b.pot(dark, u, 0.384, z, 0.086, 0.768, 0.91, metal)
    b.pot(steel, u, 0.764, z, 0.091, 0.084, 0.914, metal)
    for (const h of [0.584, 0.678]) b.pot(0xf2d380, u, h, z, 0.087, 0.041)
  }
  // Wrap the road-side end column. A freestanding second post here
  // obscured the vertical sign and pinched the space for boarding.
  for (const { u: x, d: z } of bays) {
    const u = x + 4.45,
      d = z + 1.06
    w.box(...west(u, d), 0.43, 0.43, gateYaw)
    b.box(bronze, u, 1.284, d, 0.348, 2.568, 0.355)
    b.box(steel, u, 0.154, d, 0.403, 0.308, 0.402, metal)
    for (const yaw of [0, pi / 2, pi, -pi / 2]) {
      const px = u + Math.sin(yaw) * 0.18,
        pz = d + Math.cos(yaw) * 0.181
      b.sign(board.vertical, px, 1.259, pz, 0.344, 1.852, yaw)
      b.sign(board.blue, px, 2.373, pz, 0.324, 0.331, yaw)
    }
    // Low cabinet beneath the fare board, out of the aisle.
    const info = x + 3.68,
      side = z - 1.06
    w.box(...west(info, side), 0.87, 0.36, gateYaw)
    b.box(0x61473b, info, 0.366, side, 0.831, 0.732, 0.317)
    b.box(steel, info, 0.742, side, 0.863, 0.034, 0.35, metal)
    b.box(ink, info, 0.58, side + 0.16, 0.32, 0.079, 0.018)
  }
  const opaque = b.mesh(mat)
  opaque.castShadow = true
  const glass = g.mesh(
    new T.MeshPhongMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      specular: 0xb5b4a2,
      shininess: 25,
    }),
  )
  for (const mesh of [opaque, glass]) {
    mesh.name = 'station/rotary' + (mesh === opaque ? '' : '/glass')
    mesh.position.set(115.08, 0.19, -107.31)
    mesh.rotation.y = gateYaw
    w.scene.add(mesh)
  }
}
