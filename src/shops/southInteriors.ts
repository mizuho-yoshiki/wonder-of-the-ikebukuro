import * as T from 'three'
import { type Store, light, metal, wood } from './mesh.ts'
import { print } from './southSigns.ts'

const black = 0x222329,
  steel = 0xa9b2b1,
  oak = 0x966538,
  brass = 0xc39146,
  cream = 0xf3e6cf
const lens = new T.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2)
function counter(s: Store, x: number, z: number, w: number, tint: number) {
  const b = s.base
  b.box(black, x, 0.173, z, w - 0.07, 0.203, 0.5)
  b.box(tint, x, 0.561, z, w, 0.761, 0.562, wood)
  b.box(oak, x, 0.989, z, w + 0.083, 0.105, 0.704, wood)
  b.box(brass, x, 0.888, z + 0.29, w, 0.02, 0.027, metal)
  for (const sign of [-1, 1])
    b.box(brass, x + sign * (w / 2 - 0.071), 0.553, z + 0.29, 0.023, 0.715, 0.026, metal)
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
