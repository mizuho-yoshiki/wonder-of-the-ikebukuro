import * as T from 'three'
import { type Store, type Batch, light, metal, wood } from './mesh.ts'
import { badge, print } from './southSigns.ts'

const black = 0x222329,
  steel = 0xa9b2b1,
  oak = 0x966538,
  brass = 0xc39146,
  cream = 0xf3e6cf,
  red = 0xae3324
const pool = new T.CircleGeometry(1, 14).rotateX(-Math.PI / 2)
const lens = new T.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2)
function shadow(b: Batch, x: number, z: number, rx: number, rz: number, y = 0.072) {
  b.add(pool, 0x382b25, [x, y, z], [rx, 1, rz])
}
function counter(s: Store, x: number, z: number, w: number, tint: number) {
  const b = s.base
  b.box(black, x, 0.173, z, w - 0.07, 0.203, 0.5)
  b.box(tint, x, 0.561, z, w, 0.761, 0.562, wood)
  b.box(oak, x, 0.989, z, w + 0.083, 0.105, 0.704, wood)
  b.box(brass, x, 0.888, z + 0.29, w, 0.02, 0.027, metal)
  for (const sign of [-1, 1])
    b.box(brass, x + sign * (w / 2 - 0.071), 0.553, z + 0.29, 0.023, 0.715, 0.026, metal)
}
function ring(b: Batch, x: number, y: number, z: number, r: number, t: number, tint: number) {
  const hoop = new T.TorusGeometry(r, t, b.mobile ? 4 : 6, b.mobile ? 16 : 22)
  b.add(hoop, tint, [x, y, z], [1, 1, 1])
}
export function cycles(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  counter(s, -1.225, -1.49, 2.1, 0x254849)
  b.box(0x444847, -1.06, 1.693, -3.179, 2.55, 1.41, 0.077)
  // A working tool wall and floor pump flank a row of assembled bicycles.
  for (let j = 0; j < 7; j++) {
    const x = -2.033 + j * 0.31
    g.rod(steel, [x, 2.16, -3.105], [x, 1.514, -3.105], 0.025, metal)
    g.box(j % 2 ? red : 0x21867b, x, 1.594, -3.105, 0.084, 0.264, 0.09)
    for (const side of [-1, 1])
      f.rod(steel, [x, 2.09, -3.105], [x + side * 0.078, 2.202, -3.105], 0.028)
  }
  b.box(black, -0.573, 1.21, -1.475, 0.497, 0.314, 0.096)
  b.box(steel, -0.573, 1.086, -1.475, 0.186, 0.108, 0.211)
  b.box(black, -1.535, 0.112, -0.532, 0.388, 0.087, 0.18)
  b.pot(red, -1.535, 0.476, -0.532, 0.064, 0.676)
  b.pot(steel, -1.535, 0.861, -0.532, 0.028, 0.31, 1, metal)
  b.rod(black, [-1.735, 1.019, -0.532], [-1.335, 1.019, -0.532], 0.038)
  b.box(0x504538, 2.035, 0.142, -0.858, 3.81, 0.15, 1.298, wood)
  function bike(x: number, y: number, z: number, tint: number) {
    for (const dx of [-0.54, 0.54]) {
      ring(b, x + dx, y, z, 0.319, 0.03, black)
      ring(g, x + dx, y, z, 0.291, 0.013, steel)
      g.add(lens, steel, [x + dx, y, z], [0.041, 0.041, 0.115], metal)
      for (let k = 0; k < 10; k++) {
        const a = (k * Math.PI) / 10
        f.box(steel, x + dx, y, z, 0.007, 0.583, 0.009, metal, 0, 0, a)
      }
    }
    const frame = (a: number, c: number, d: number, e: number, r = 0.027, color = tint) =>
      b.rod(color, [x + a, y + c, z], [x + d, y + e, z], r)
    frame(-0.54, 0, -0.081, -0.037)
    frame(-0.54, 0, -0.214, 0.414)
    frame(-0.081, -0.037, -0.221, 0.524)
    frame(-0.081, -0.037, 0.378, 0.36, 0.036)
    frame(-0.211, 0.414, 0.351, 0.458)
    frame(0.54, 0, 0.321, 0.593)
    frame(0.321, 0.593, 0.438, 0.653, 0.019, steel)
    frame(0.438, 0.653, 0.443, 0.57, 0.025, black)
    b.oval(0x493628, x - 0.224, y + 0.553, z, 0.167, 0.041, 0.076, -0.045, 0, 0, true)
    g.add(lens, black, [x - 0.081, y - 0.037, z + 0.035], [0.091, 0.091, 0.034])
    for (const sign of [-1, 1]) {
      g.rod(
        steel,
        [x - 0.081, y - 0.037, z + 0.062],
        [x - 0.081 + sign * 0.086, y - 0.037 + sign * 0.113, z + 0.064],
        0.014,
      )
      f.box(
        black,
        x - 0.081 + sign * 0.086,
        y - 0.037 + sign * 0.113,
        z + 0.086,
        0.108,
        0.022,
        0.092,
      )
    }
  }
  for (const [u, tint] of [
    [1.018, 0xe29834],
    [3.059, 0x16857c],
  ]) {
    shadow(b, u, -0.685, 0.873, 0.19, 0.221)
    bike(u, 0.575, -0.685, tint)
    b.box(black, u - 0.54, 0.26, -0.687, 0.46, 0.083, 0.19)
    b.box(0x37444a, u, 1.48, -3.155, 1.568, 0.069, 0.166)
    bike(u, 1.835, -2.978, tint === 0x16857c ? red : 0x30476c)
    for (const dx of [-0.54, 0.54]) g.box(black, u + dx, 1.484, -3.058, 0.18, 0.067, 0.341)
  }
}

// Deep-bodied, tapered castings with an eye, tail and embossed scales.
export function taiyaki(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  const fish = new T.Shape()
  fish.moveTo(-0.153, 0)
  fish.bezierCurveTo(-0.125, 0.091, -0.025, 0.087, 0.064, 0.039)
  fish.lineTo(0.131, 0.068)
  fish.lineTo(0.112, 0)
  fish.lineTo(0.131, -0.061)
  fish.lineTo(0.061, -0.025)
  fish.bezierCurveTo(-0.031, -0.091, -0.137, -0.063, -0.153, 0)
  const casting = new T.ExtrudeGeometry(fish, {
    depth: 0.051,
    bevelEnabled: false,
    curveSegments: s.world.mobile ? 4 : 7,
  })
  const uv = casting.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, 0.5)
  function bream(x: number, y: number, z: number, k: number, color: number) {
    g.add(casting, color, [x, y, z], [k, k, k], wood)
    g.oval(0x623717, x - 0.092 * k, y + 0.016 * k, z + 0.052 * k, 0.012 * k, 0.012 * k, 0.005 * k)
    for (let j = 0; j < 5; j++)
      f.oval(
        0xe9ad4c,
        x + ((j % 3) * 0.034 - 0.035) * k,
        y + (j < 3 ? 0.024 : -0.017) * k,
        z + 0.051 * k,
        0.013 * k,
        0.014 * k,
        0.006 * k,
      )
  }
  b.box(0x54291d, 0.746, 0.532, -0.717, 5.032, 0.925, 0.79, wood)
  b.box(steel, 0.746, 0.984, -0.717, 5.072, 0.085, 0.871, metal)
  b.box(0x30221d, -0.432, 1.068, -0.65, 2.082, 0.08, 0.73, metal)
  // Clamshell iron with raised lids and handles turned toward the cook.
  for (let k = 0; k < 3; k++) {
    const x = -1.111 + k * 0.673
    b.box(black, x, 1.145, -0.699, 0.64, 0.105, 0.56, metal)
    if (k === 1) {
      b.box(0x3f3b38, x, 1.241, -0.692, 0.65, 0.087, 0.513, metal)
      g.box(black, x, 1.295, -0.681, 0.36, 0.039, 0.152)
    } else {
      b.box(0x3f3b38, x, 1.39, -0.393, 0.65, 0.513, 0.087, metal, 0, -0.115)
      for (const sign of [-1, 1]) bream(x + sign * 0.147, 1.394, -0.332, 0.89, 0x272423)
    }
    b.rod(steel, [x, 1.167, -0.925], [x, 1.169, -1.297], 0.019)
    b.box(0x4b2c18, x, 1.169, -1.309, 0.065, 0.065, 0.21, wood)
  }
  b.box(oak, 1.918, 1.066, -0.721, 2.223, 0.077, 0.751, wood)
  for (const dx of [-1, 1])
    b.box(brass, 1.918 + dx * 1.071, 1.297, -0.487, 0.051, 0.489, 0.044, metal)
  b.box(oak, 1.918, 1.553, -0.706, 2.24, 0.069, 0.727, wood)
  s.casePane(1.918, 1.309, -0.34, 2.18, 0.417)
  for (let j = 0; j < 2; j++) {
    b.box(0xe0ae78, 1.91, 1.129 + j * 0.186, -0.663 - j * 0.231, 2.041, 0.039, 0.278, wood)
    for (let k = 0; k < 6; k++)
      bream(
        1.085 + k * 0.334,
        1.218 + j * 0.186,
        -0.616 - j * 0.225,
        1,
        k % 2 ? 0xdca059 : 0xb37430,
      )
  }
  b.box(oak, 0.337, 1.75, -3.159, 5.079, 1.519, 0.191, wood)
  for (let j = 0; j < 19; j++)
    b.box(0x4d301d, -1.989 + j * 0.256, 1.748, -3.037, 0.041, 1.52, 0.084)
  b.box(0xf8deb1, 1.627, 1.837, -2.943, 1.884, 1.041, 0.083)
  bream(1.688, 1.825, -2.895, 5.29, 0xaf5623)
  for (const x of [-1.857, 3.145]) {
    b.rod(black, [x, 2.74, -0.034], [x, 2.344, -0.034], 0.017)
    b.oval(0xffc577, x, 2.057, -0.037, 0.208, 0.316, 0.208, 0, 0, light, true)
    for (const sign of [-1, 1]) b.pot(black, x, 2.057 + sign * 0.294, -0.037, 0.112, 0.087)
    g.sign(badge(1), x, 2.056, 0.176, 0.231, 0.231)
  }
}

export function film(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  counter(s, -0.703, -1.281, 1.672, 0x363d45)
  const deck = (x: number, y: number, z: number, twin: boolean, tint: number) => {
    const h = twin ? 0.368 : 0.245
    g.box(black, x, y + h / 2, z, 0.351, h, 0.186)
    g.box(tint, x, y + h - 0.032, z, 0.364, 0.063, 0.194, metal)
    g.box(tint, x, y + 0.016, z, 0.362, 0.026, 0.191, metal)
    f.pot(tint, x - 0.115, y + h + 0.019, z, 0.036, 0.036, 1, metal)
    if (!twin) {
      g.box(tint, x, y + h, z, 0.137, 0.096, 0.162, metal)
      g.box(black, x + 0.144, y + 0.118, z + 0.071, 0.069, 0.19, 0.122)
    }
    for (const dy of twin ? [0.111, 0.249] : [0.118]) {
      const r = twin ? 0.061 : 0.095
      for (const [d, k, hue] of [
        [0.119, 1, black],
        [0.168, 0.93, steel],
        [0.187, 0.8, black],
        [0.197, 0.62, 0x22515a],
      ]) {
        g.add(
          lens,
          hue,
          [x, y + dy, z + d],
          [r * k, r * k, d === 0.119 ? 0.092 : 0.018],
          hue === steel ? metal : 0,
        )
      }
      f.oval(cream, x - 0.019, y + dy + 0.021, z + 0.209, 0.012, 0.009, 0.009)
    }
  }
  b.box(0x3c3a35, 1.599, 0.46, -0.786, 2.64, 0.795, 0.692, wood)
  b.box(0x716957, 1.599, 1.779, -0.786, 2.699, 0.071, 0.74, metal)
  for (let j = 0; j < 2; j++) {
    const y = 0.876 + j * 0.444
    b.box(steel, 1.599, y, -0.786, 2.64, 0.054, 0.691, metal)
    b.box(0xffe7ae, 1.599, y + 0.386, -0.511, 2.596, 0.028, 0.076, light)
    for (let k = 0; k < 5; k++) {
      const x = 0.621 + k * 0.489
      deck(x, y + 0.028, -0.784, (k + 2 * j) % 4 === 0, k % 2 === j ? steel : 0x514c3c)
      f.box(cream, x, y + 0.065, -0.508, 0.176, 0.069, 0.012)
      f.box(0x70534a, x, y + 0.061, -0.499, 0.103, 0.017, 0.005)
    }
  }
  for (const u of [0.321, 2.876]) b.box(steel, u, 1.336, -0.484, 0.063, 0.89, 0.077, metal)
  s.casePane(1.594, 1.336, -0.428, 2.537, 0.874)
  b.box(black, 1.599, 0.494, -0.432, 1.768, 0.437, 0.043)
  // Developing machine, amber backlit strip of prints and hanging sample photos.
  b.box(0x40474c, -0.57, 1.009, -2.972, 1.893, 1.889, 0.471)
  b.box(0xded8ca, -0.57, 1.552, -2.695, 1.718, 0.645, 0.104)
  b.box(black, -0.637, 1.729, -2.627, 1.077, 0.146, 0.086)
  b.box(0xffc258, -0.637, 1.729, -2.58, 0.882, 0.026, 0.01, light)
  b.rod(0x71593d, [0.375, 2.479, -2.634], [3.122, 2.479, -2.634], 0.009)
  for (let j = 0; j < 5; j++) {
    const u = 0.638 + j * 0.54
    b.sign(print(j), u, 2.206, -2.616, 0.49, 0.472)
    g.box(oak, u, 2.466, -2.612, 0.031, 0.13, 0.043)
    b.sign(print(j), 0.964 + j * 0.319, 0.49, -0.408, 0.288, 0.301)
  }
  deck(-0.697, 1.042, -1.169, false, steel)
  for (let j = 0; j < 4; j++) {
    g.pot(black, -1.243 + j * 0.083, 1.119, -1.191, 0.037, 0.147)
    f.pot(0xf2c441, -1.243 + j * 0.083, 1.11, -1.191, 0.038, 0.064)
  }
}

export function tantan(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  counter(s, 0.609, -1.466, 4.953, 0x5a2119)
  b.box(steel, 0.563, 0.557, -2.982, 5.439, 0.976, 0.571, metal)
  b.box(0x373335, 0.457, 2.534, -2.878, 5.3, 0.514, 0.74, metal)
  b.box(0xffc57a, 0.457, 2.244, -2.518, 5.143, 0.056, 0.055, light)
  for (const side of [-1, 1]) {
    const x = 0.407 + side * 1.891
    b.pot(black, x, 1.088, -2.919, 0.251, 0.085, 0.88, metal)
    b.pot(0x272426, x, 1.209, -2.919, 0.113, 0.193, 2.328, metal)
    b.rod(black, [x + 0.13 * side, 1.208, -2.919], [x + 0.462 * side, 1.489, -2.905], 0.033)
    b.pot(steel, x, 1.307, -2.919, 0.265, 0.011)
    b.pot(black, x, 1.318, -2.919, 0.245, 0.015)
  }
  for (const x of [-1.352, -0.362, 0.628, 1.619, 2.609]) {
    shadow(b, x, -0.666, 0.264, 0.221)
    for (const k of [-1, 1])
      for (const q of [-1, 1])
        b.rod(
          0x462119,
          [x + 0.168 * k, 0.084, -0.666 + 0.168 * q],
          [x + 0.118 * k, 0.618, -0.666 + 0.118 * q],
          0.032,
          wood,
        )
    b.pot(brass, x, 0.621, -0.666, 0.222, 0.054, 1, metal)
    b.pot(0xcc4530, x, 0.693, -0.666, 0.224, 0.101, 0.94)
    if (x === -0.362 || x === 1.619) {
      g.pot(black, x, 1.117, -1.311, 0.089, 0.156, 1.929)
      g.pot(0xd65024, x, 1.193, -1.311, 0.157, 0.022)
      for (let j = 0; j < 8; j++) {
        const a = j * 0.78
        f.oval(
          j % 2 ? 0x497738 : 0xe6ab59,
          x + 0.092 * Math.sin(a),
          1.215,
          -1.311 + 0.094 * Math.cos(a),
          0.048,
          0.019,
          0.034,
          a,
        )
      }
      g.oval(0x703325, x, 1.235, -1.311, 0.073, 0.052, 0.063)
      for (const k of [-1, 1])
        f.rod(
          oak,
          [x + 0.161 + k * 0.016, 1.21, -1.323],
          [x + 0.237 + k * 0.022, 1.042, -1.177],
          0.007,
        )
    } else {
      g.pot(0x272120, x, 1.132, -1.561, 0.063, 0.184)
      for (let k = -3; k <= 3; k++)
        f.rod(
          0xccac7a,
          [x, 1.18, -1.553],
          [x + k * 0.018, 1.356 + s.random() * 0.057, -1.57 + s.random() * 0.033],
          0.008,
        )
      g.pot(red, x + 0.158, 1.12, -1.539, 0.057, 0.161)
      g.pot(black, x + 0.158, 1.211, -1.539, 0.06, 0.026)
    }
  }
  // Hanging lanterns, wood lattice and bamboo steamers.
  for (const x of [-1.753, 3.157]) {
    b.rod(brass, [x, 2.766, 0.618], [x, 2.178, 0.618], 0.014)
    b.oval(0xe84d26, x, 1.912, 0.618, 0.225, 0.299, 0.225, 0, 0, light, true)
    for (const sign of [-1, 1]) b.pot(black, x, 1.912 + sign * 0.274, 0.618, 0.141, 0.076)
    for (let j = -4; j <= 4; j++)
      g.pot(0x7e2010, x, 1.912 + 0.05 * j, 0.618, 0.227 * Math.sqrt(1 - (j / 6) ** 2), 0.009)
    g.sign(badge(3), x, 1.912, 0.853, 0.266, 0.266)
  }
  for (let j = 0; j < 12; j++)
    b.box(0x622117, -s.width / 2 + 0.166, 1.53, -0.318 - j * 0.231, 0.083, 2.34, 0.056, wood)
  for (let j = 0; j < 3; j++) {
    g.pot(0xb57839, 2.793, 1.105 + j * 0.135, -1.467, 0.196, 0.127)
    g.pot(0xe1b577, 2.793, 1.164 + j * 0.135, -1.467, 0.207, 0.029)
  }
}

export function capsule(s: Store) {
  const b = s.base,
    g = s.goods,
    f = s.small
  counter(s, -1.215, -1.356, 1.495, 0x274f73)
  const colors = [0x078d88, 0xc43c52, 0x4769b2, 0xe99626, 0x814483]
  function dispenser(x: number, y: number, z: number, j: number) {
    const color = colors[j % colors.length]
    b.box(color, x, y + 0.432, z, 0.684, 0.852, 0.555)
    b.box(cream, x, y + 0.218, z + 0.28, 0.642, 0.402, 0.082)
    b.box(black, x + 0.129, y + 0.158, z + 0.322, 0.281, 0.189, 0.037)
    b.add(lens, color, [x - 0.141, y + 0.252, z + 0.355], [0.114, 0.114, 0.08])
    g.box(cream, x - 0.141, y + 0.252, z + 0.398, 0.042, 0.16, 0.076, 0, 0, 0, 0.184 * j)
    g.box(black, x + 0.135, y + 0.338, z + 0.327, 0.024, 0.082, 0.014)
    b.box(0xb7dbdf, x, y + 0.597, z + 0.281, 0.607, 0.351, 0.075)
    b.sign(print(j % 5), x - 0.111, y + 0.624, z + 0.322, 0.244, 0.25)
    for (let k = 0; k < 6; k++) {
      const dx = k === 5 ? 0.15 : -0.197 + k * 0.105
      const dy = k === 5 ? 0.626 : 0.497 + s.random() * 0.06
      const shade = colors[(j + k + 2) % 5]
      g.oval(shade, x + dx, y + dy, z + 0.368, 0.063, 0.053, 0.061)
      f.oval(cream, x + dx, y + dy + 0.032, z + 0.368, 0.057, 0.039, 0.056)
    }
    s.casePane(x, y + 0.61, z + 0.435, 0.611, 0.354)
    g.box(0xfff3ca, x, y + 0.799, z + 0.35, 0.61, 0.023, 0.089, light)
  }
  for (let j = 0; j < 5; j++) {
    const x = -0.015 + j * 0.714
    b.box(black, x, 0.161, -1.091, 0.663, 0.191, 0.54)
    for (let row = 0; row < 2; row++) dispenser(x, 0.26 + row * 0.867, -1.091, j + row * 2)
  }
  // A giant capsule in the sign colour and a family of original tiny owls.
  for (const [j, x] of [-1.617, -0.832, 0.088, 1.195, 2.306].entries()) {
    b.rod(black, [x, 2.766, -2.99], [x, 2.205, -2.99], 0.01)
    const y = 2.074 + 0.128 * Math.cos(j * 3)
    b.oval(colors[j], x, y, -2.99, 0.243, 0.238, 0.243, 0, 0, 0, true)
    b.oval(cream, x, y + 0.082, -2.99, 0.229, 0.193, 0.229, 0, 0, light, true)
  }
  function owl(x: number, y: number, z: number, k: number, tint: number) {
    g.oval(tint, x, y + 0.157 * k, z, 0.138 * k, 0.168 * k, 0.112 * k, 0, 0, 0, true)
    g.oval(cream, x, y + 0.109 * k, z + 0.061 * k, 0.097 * k, 0.091 * k, 0.064 * k)
    for (const q of [-1, 1]) {
      g.oval(tint, x + 0.076 * q * k, y + 0.294 * k, z, 0.033 * k, 0.065 * k, 0.058 * k, -q * 0.34)
      g.add(
        lens,
        cream,
        [x + 0.056 * k * q, y + 0.221 * k, z + 0.087 * k],
        [0.054 * k, 0.053 * k, 0.039 * k],
      )
      f.add(
        lens,
        black,
        [x + 0.056 * k * q, y + 0.219 * k, z + 0.111 * k],
        [0.024 * k, 0.025 * k, 0.016 * k],
      )
      f.oval(brass, x + 0.053 * k * q, y + 0.016 * k, z + 0.054 * k, 0.04 * k, 0.019 * k, 0.043 * k)
    }
    f.oval(brass, x, y + 0.174 * k, z + 0.126 * k, 0.018 * k, 0.036 * k, 0.024 * k)
  }
  for (let j = 0; j < 3; j++)
    owl(-1.663 + j * 0.391, 1.042, -1.216, j === 1 ? 1.35 : 0.97, colors[j + 1])
  b.pot(0x114c6c, 2.241, 0.229, -0.391, 0.257, 0.312, 0.891)
  owl(2.241, 0.39, -0.391, 1.62, colors[0])
}
