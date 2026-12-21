import { axles, glazing, driver } from './traffic/coach.ts'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import { Batch, light, wood, metal } from './shops/mesh.ts'
import { finish, lantern, bill, plaque } from './fixtures.ts'
import { elevation } from './pavement.ts'
import type { World } from './world'
const ink = 0x181a1e,
  metallic = 0xb2afb1,
  white = 0xf1eeda,
  green = 0x18745d,
  amber = 0xed8c29,
  red = 0xad2c20,
  steel = 0x47494c,
  pi = Math.PI
const axis = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), pi / 2)
const wheel = new T.CylinderGeometry(1, 1, 1, 22)
// Circulating bus model, based on the kerb and shelters in the PLATEAU data.
export function bus(w: World) {
  const b = new Batch(0, w.mobile),
    box = b.box.bind(b)
  box(ink, 0, 0.516, 0, 10.17, 0.28, 2.22)
  const cap = new RoundedBoxGeometry(10.457, 0.441, 2.49, 2, 0.16)
  b.add(cap, white, [0, 2.883, 0], [1, 1, 1])
  box(0x24262b, 0, 1.019, 0, 10.34, 0.79, 2.409)
  box(0x22292f, 0, 2.284, -1.154, 10.31, 1.046, 0.08)
  box(0x263137, 5.104, 2.006, 0, 0.19, 1.413, 2.41)
  box(ink, 0, 2.697, 0, 10.382, 0.115, 2.464)
  box(ink, -5.149, 2.545, 0, 0.115, 0.459, 2.409)
  box(0x282e34, -5.082, 1.359, 0, 0.25, 0.18, 2.39)
  driver(b, -4.626, 1.961, -0.667, true)
  box(0x393c3c, -4.975, 1.41, 0.613, 0.361, 0.255, 0.766)
  box(0x323936, -4.955, 1.69, 0.771, 0.078, 0.141, 0.283)
  for (const side of [-1, 1]) {
    box(0x232527, -5.135, 1.929, side * 1.157, 0.156, 1.238, 0.143)
    for (let i = 0; i < 8; i++) {
      const x = -3.67 + 1.06 * i
      if ((i === 3 || i === 4) && side > 0) continue
      box(0x3c5663, x, 1.599, 0.89 * side, 0.135, 0.613, 0.534, 0, 0, 0, -0.1)
      box(0xdbd4bd, x + 0.025, 1.867, 0.89 * side, 0.138, 0.105, 0.542)
      b.rod(0xd3923f, [x + 0.12, 1.295, 0.57 * side], [x + 0.12, 2.63, 0.57 * side], 0.016)
      if ((i + (side > 0 ? 1 : 0)) % 3 === 0) {
        b.oval(0x49525f, x - 0.199, 1.725, 0.88 * side, 0.142, 0.248, 0.214)
        b.oval(0x413534, x - 0.22, 2.004, 0.88 * side, 0.119, 0.158, 0.103, 0, 0, 0, true)
      }
    }
  }
  box(white, 0, 2.854, 0, 10.416, 0.287, 2.451)
  box(white, 0, 1.121, 0, 10.389, 0.683, 2.445)
  box(green, 0, 0.713, 0, 10.395, 0.43, 2.416)
  box(0xe0ded9, 0.62, 3.139, 0, 4.326, 0.378, 1.893)
  box(steel, 0.66, 3.338, 0, 4.064, 0.035, 1.676)
  for (let j = 0; j < 28; j++) box(metallic, -1.221 + j * 0.14, 3.363, 0, 0.055, 0.05, 1.612, metal)
  for (const [u, l] of [
    [-4.19, 1.982],
    [-0.225, 4.012],
    [4.114, 2.143],
  ]) {
    box(green, u, 0.584, 0, l, 0.716, 2.467)
    box(ink, u, 0.293, 0, l, 0.125, 2.478)
  }
  const panes = new T.Group()
  const tint = glazing(() => w.illumination, true)
  function glass(x: number, y: number, z: number, l: number, h: number, yaw = 0) {
    const pane = new T.Mesh(new T.PlaneGeometry(l, h), tint)
    pane.position.set(x, y, z)
    pane.rotation.y = yaw
    panes.add(pane)
  }
  for (const s of [-1, 1]) {
    box(amber, 0, 1.009, s * 1.229, 10.39, 0.155, 0.035)
    box(green, 0, 1.161, s * 1.232, 10.38, 0.124, 0.037)
    box(steel, 0, 2.728, s * 1.24, 10.36, 0.097, 0.065)
    for (let i = 0; i < 8; i++) {
      const x = -4.53 + i * 1.29
      const door = s > 0 && (i === 0 || i === 3)
      if (door) {
        box(ink, x, 1.457, s * 1.241, 1.26, 2.445, 0.09)
        for (const a of [-1, 1]) {
          box(0x293137, x + a * 0.298, 1.525, s * 1.302, 0.526, 2.161, 0.038)
          box(amber, x + a * 0.298, 1.206, s * 1.327, 0.526, 0.054, 0.027)
          box(0xefc660, x + a * 0.451, 1.119, s * 1.334, 0.028, 0.81, 0.02)
        }
        b.sign(plaque(14), x, 1.486, 1.338, 0.556, 0.161)
      } else {
        box(ink, x, 2.559, s * 1.248, 1.236, 0.073, 0.058)
        box(ink, x, 1.498, s * 1.248, 1.236, 0.073, 0.058)
        for (let j = 0; j < 2; j++) {
          const u = x + (j - 0.5) * 0.396
          b.rod(white, [u, 2.588, s * 0.914], [u, 2.384, s * 0.914], 0.012)
          b.add(new T.TorusGeometry(0.063, 0.012, 5, 10), white, [u, 2.325, s * 0.914], [1, 1, 1])
        }
        box(amber, x + 0.468, 2.035, s * 1.279, 0.035, 0.845, 0.019)
        box(0xffdaad, x, 2.471, s * 1.262, 1.068, 0.042, 0.028, light)
        glass(x, 2.02, s * 1.304, 1.209, 1.033, s > 0 ? 0 : pi)
        box(ink, x, 2.209, s * 1.32, 1.268, 0.042, 0.037)
      }
      box(ink, x - 0.649, 1.977, s * 1.247, 0.051, 1.428, 0.086)
      box(0xfff2c5, x, 2.871, s * 1.24, 0.14, 0.066, 0.024, light)
    }
    box(white, 2.314, 0.996, s * 1.264, 1.91, 0.084, 0.04)
    for (let j = 0; j < 8; j++) box(steel, 4.39, 0.415 + j * 0.048, s * 1.24, 1.178, 0.022, 0.02)
    b.rod(ink, [-5.129, 2.611, 1.126 * s], [-5.46, 2.469, 1.477 * s], 0.041)
    box(ink, -5.49, 2.242, s * 1.472, 0.134, 0.472, 0.21)
    box(metallic, -5.412, 2.242, s * 1.472, 0.018, 0.411, 0.187, metal)
    box(0xfff4c8, -5.228, 0.777, s * 0.91, 0.044, 0.156, 0.357, light)
    box(amber, -5.233, 0.777, s * 1.146, 0.068, 0.166, 0.081, light)
    box(0xbc2411, 5.209, 0.78, s * 1.1, 0.045, 0.331, 0.122, light)
  }
  for (const side of [-1, 1]) {
    const z = side * 1.244
    for (const x of [-2.718, 2.462]) {
      for (let j = 0; j < 14; j++) {
        const a = ((j + 0.5) * Math.PI) / 14
        box(
          ink,
          x + 0.51 * Math.cos(a),
          0.479 + 0.51 * Math.sin(a),
          z,
          0.126,
          0.051,
          0.063,
          0,
          0,
          0,
          a - Math.PI / 2,
        )
      }
      box(ink, x + 0.552, 0.353, z, 0.087, 0.457, 0.055)
      box(ink, x - 0.552, 0.353, z, 0.087, 0.457, 0.055)
    }
    for (const x of [-1.885, -0.231, 1.703, 3.204, 4.929]) {
      box(steel, x, 0.612, z, 0.018, 0.617, 0.032)
      box(metallic, x + 0.162, 0.734, z + 0.021 * side, 0.156, 0.037, 0.016, metal)
    }
    for (let j = 0; j < 3; j++) {
      box(ink, 5.218, 0.711 + j * 0.131, 0.987 * side, 0.061, 0.128, 0.33)
      box(j === 1 ? amber : red, 5.257, 0.71 + j * 0.131, 0.987 * side, 0.024, 0.087, 0.265)
    }
    box(ink, -5.241, 0.776, side * 0.899, 0.065, 0.218, 0.416)
    for (let j = 0; j < 2; j++) {
      const offset = side * (0.799 + j * 0.195)
      b.add(wheel, metallic, [-5.284, 0.781, offset], [0.092, 0.047, 0.092], metal, [0, 0, pi / 2])
      b.add(wheel, white, [-5.316, 0.781, offset], [0.069, 0.024, 0.069], light, [0, 0, pi / 2])
    }
    box(ink, -5.292, 0.425, side * 0.926, 0.083, 0.119, 0.187)
    box(white, -5.335, 0.425, side * 0.926, 0.021, 0.071, 0.129)
    box(steel, 4.27, 2.107, z, 1.26, 0.054, 0.023, metal)
  }
  b.sign(plaque(15), 5.245, 2.469, 0, 1.364, 0.293, pi / 2)
  box(0x142a2e, 5.207, 1.907, 0, 0.042, 0.781, 2.147)
  glass(5.235, 1.907, 0, 2.147, 0.781, pi / 2)
  for (let j = 0; j < 7; j++) box(steel, 5.217, 0.673 + 0.049 * j, 0, 0.046, 0.019, 1.31)
  box(ink, -5.232, 1.414, 0, 0.02, 0.095, 2.185)
  box(white, -5.224, 1.143, 0, 0.036, 0.072, 2.3)
  box(green, -5.23, 1.044, 0, 0.036, 0.105, 2.33)
  box(steel, -5.244, 0.232, 0, 0.078, 0.071, 2.251, metal)
  for (let j = 0; j < 4; j++) box(steel, -5.264, 0.755 + j * 0.048, 0, 0.033, 0.012, 1.114, metal)
  glass(-5.246, 1.849, 0, 2.255, 1.153, -pi / 2)
  b.sign(plaque(13), -5.228, 2.55, 0, 1.922, 0.394, -pi / 2)
  b.sign(plaque(13), -3.261, 2.246, 1.342, 1.197, 0.387)
  for (const z of [-0.51, 0.51]) {
    b.rod(steel, [-5.28, 1.26, z + 0.21], [-5.28, 1.841, z - 0.11], 0.019)
    b.rod(ink, [-5.28, 1.407, z - 0.12], [-5.28, 2.17, z - 0.12], 0.028)
  }
  box(ink, -5.211, 0.621, 0, 0.106, 0.137, 2.23)
  box(0x215347, -5.298, 0.456, 0, 0.031, 0.196, 0.386)
  for (let j = 0; j < 4; j++) box(white, -5.316, 0.441, -0.116 + 0.077 * j, 0.008, 0.072, 0.029)
  box(amber, -5.223, 0.932, 0, 0.025, 0.044, 2.24)
  box(0xe9e4d4, -5.291, 0.952, 0, 0.074, 0.049, 2.334)
  const vehicle = new T.Group()
  const glassPanels = panes.children.map((o) => {
    o.updateMatrix()
    return (o as T.Mesh).geometry.applyMatrix4(o.matrix)
  })
  vehicle.add(
    ...axles(w.mobile),
    finish(w, b, 'West gate / bus'),
    new T.Mesh(mergeGeometries(glassPanels), tint),
  )
  return vehicle
}

function stops(w: World) {
  w.disc(-6.63, -38.44, 0.235)
  for (const x of [-6.55, -23.1, -37.4]) {
    const b = new Batch(0, w.mobile)
    for (let j = 0; j < 5; j++) b.box(0x896147, 0, 0.48, -0.21 + j * 0.093, 2.85, 0.1, 0.084, wood)
    for (const s of [-1, 1]) {
      b.box(steel, s * 1.194, 0.224, 0, 0.081, 0.421, 0.389, metal)
      b.box(0x967654, 0, 0.828 + s * 0.082, -0.221, 2.85, 0.141, 0.055, wood)
    }
    b.pot(steel, -2.173, 0.053, 0, 0.336, 0.112)
    b.pot(steel, -2.173, 1.366, 0, 0.062, 2.66)
    b.box(0x2c494e, -2.173, 2.443, 0, 1.167, 0.57, 0.128)
    b.sign(plaque(11), -2.173, 2.487, 0.077, 1.141, 0.341)
    b.box(metallic, -2.173, 1.338, 0, 0.693, 1.121, 0.066, metal)
    b.box(white, -2.173, 1.338, 0.043, 0.647, 1.035, 0.022)
    b.sign(plaque(19), -2.173, 1.748, 0.077, 0.634, 0.178)
    for (let j = 0; j < 14; j++) {
      b.box(0x2f3b3b, -2.173, 0.963 + j * 0.047, 0.059, 0.568, 0.008, 0.007)
      for (let a = -2; a < 3; a++)
        b.box(a < 0 ? green : red, -2.173 + a * 0.11, 0.977 + j * 0.047, 0.06, 0.067, 0.009, 0.009)
    }
    b.rod(white, [-1.65, 2.977, 0], [2.48, 2.977, 0], 0.042, light)
    finish(w, b, 'Bus stop', [x, -38.89], 0, 0.016)
    w.box(x, -38.89, 2.86, 0.51)
    w.disc(x - 2.173, -38.89, 0.341)
  }
}
function alley(w: World) {
  const b = new Batch(0, w.mobile)
  const x0 = 45.3,
    z0 = -15.088
  const at = (d: number, z: number): [number, number] => [x0 + d + 0.0516 * z, z0 - 0.0516 * d + z]
  for (let j = 0; j < 5; j++) {
    const x = 2.87 + j * 7.21
    for (let k = 0; k < 9; k++) {
      const t = k / 9,
        q = t + 1 / 9
      b.rod(
        ink,
        [x, 3.92 + 0.64 * (t - 0.5) ** 2, t * 5.12 - 2.56],
        [x, 3.92 + 0.64 * (q - 0.5) ** 2, q * 5.12 - 2.56],
        0.014,
      )
    }
    for (let n = -2; n <= 2; n++) {
      const z = n * 0.797,
        h = 3.519 + z * z * 0.036
      b.rod(ink, [x, h, z], [x, 4.093, z], 0.009)
      b.oval(n % 2 ? 0xffd68d : 0xf93a12, x, h, z, 0.146, 0.23, 0.146, 0, 0, light, true)
      for (const s of [-1, 1]) b.pot(ink, x, h + 0.199 * s, z, 0.092, 0.051, 1, 0, 8)
      b.sign(lantern(n % 2 ? 1 : 2), x - 0.146, h, z, 0.141, 0.216, -pi / 2)
      b.sign(lantern(n % 2 ? 1 : 2), x + 0.146, h, z, 0.141, 0.216, pi / 2)
    }
  }
  // Street drains, outdoor condensers, stands and illuminated beverage case.
  for (let k = 0; k < 75; k++)
    for (const side of [-1, 1]) {
      const x = k * 0.46
      b.box(0x676267, x, 0.012, side * (x < 11 ? 1.838 : 2.252), 0.45, 0.017, 0.207)
      if (k % 10 === 0)
        for (let n = -4; n <= 4; n++)
          b.box(ink, x + n * 0.043, 0.023, side * (x < 11 ? 1.838 : 2.252), 0.023, 0.01, 0.185)
    }
  for (const x of [3.11, 6.4, 17.56, 30.01]) {
    const z = x < 10 ? 1.98 : 2.28
    b.box(0xe0d5c5, x, 0.49, z, 1.113, 0.83, 0.457, metal)
    for (let i = -5; i <= 5; i++) b.box(steel, x, 0.49 + i * 0.057, z - 0.24, 0.804, 0.028, 0.024, metal)
    b.add(wheel, ink, [x, 0.49, z - 0.23], [0.311, 0.033, 0.311], metal, axis)
    for (let j = 0; j < 3; j++)
      b.box(0xb8ad9e, x - 0.391 + 0.39 * j, 0.49, z - 0.264, 0.018, 0.69, 0.028)
    w.box(...at(x, z), 1.13, 0.522, 0.0516)
  }
  const x = 23.52,
    z = 2.49
  b.box(red, x, 0.996, z, 1.23, 1.99, 0.637)
  b.box(0xe2f2ff, x, 1.435, z - 0.346, 1.132, 0.956, 0.036, light)
  b.box(0x27231f, x, 0.343, z - 0.34, 0.861, 0.161, 0.041)
  b.box(ink, x + 0.346, 0.744, z - 0.349, 0.187, 0.279, 0.074)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 9; j++) {
      const xx = x - 0.497 + j * 0.124,
        yy = 1.106 + 0.306 * i
      b.pot(
        [red, green, 0x254b95, white, amber][(i * 4 + j) % 5],
        xx,
        yy,
        z - 0.411,
        0.046,
        0.16,
        1,
        light,
      )
      b.pot(steel, xx, yy + 0.095, z - 0.411, 0.024, 0.028, 0.97, metal)
      b.box(0x18293a, xx, yy - 0.096, z - 0.424, 0.121, 0.032, 0.103)
      b.box(white, xx, yy - 0.097, z - 0.48, 0.074, 0.021, 0.008, light)
    }
  // Coin return, IC reader, cash slot and raised bottle labels.
  b.box(0x8e201c, x, 0.741, z - 0.331, 1.14, 0.382, 0.033)
  b.box(0x251e1f, x - 0.178, 0.781, z - 0.363, 0.38, 0.124, 0.044)
  b.box(0x181917, x - 0.18, 0.79, z - 0.393, 0.298, 0.042, 0.018)
  b.box(0xabc9bf, x - 0.18, 0.831, z - 0.397, 0.132, 0.009, 0.011, light)
  b.box(0xaeb1ad, x + 0.332, 0.699, z - 0.393, 0.139, 0.139, 0.017, metal)
  b.box(0x193447, x + 0.332, 0.699, z - 0.407, 0.106, 0.106, 0.011)
  b.box(0x5cc4ee, x + 0.332, 0.73, z - 0.417, 0.065, 0.008, 0.011, light)
  b.box(0x853328, x, 0.344, z - 0.368, 0.808, 0.102, 0.017)
  b.box(0x555960, x, 0.094, z, 1.179, 0.164, 0.698, metal)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 9; j++) {
      const xx = x - 0.497 + j * 0.124,
        yy = 1.106 + 0.306 * i
      b.box(j % 3 ? 0xf6dbc4 : 0x246354, xx, yy - 0.021, z - 0.458, 0.068, 0.057, 0.005)
      b.box(j % 3 ? 0x583c35 : 0xe7dfdb, xx, yy - 0.018, z - 0.461, 0.044, 0.009, 0.002)
    }
  b.sign(bill(6), x - 0.624, 0.986, z, 0.532, 0.844, -pi / 2)
  w.box(...at(x, z), 1.25, 0.91, 0.0516)
  finish(w, b, 'Side lane', [x0, z0], 0.0516)
}

export function streetlife(w: World) {
  stops(w)
  alley(w)
}
