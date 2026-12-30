import { type Store, light, metal, wood } from './mesh.ts'
import { print } from './southSigns.ts'

const black = 0x222329,
  steel = 0xa9b2b1,
  oak = 0x966538,
  brass = 0xc39146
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
    g = s.goods
  counter(s, -0.703, -1.281, 1.672, 0x363d45)
  b.box(0x3c3a35, 1.599, 0.46, -0.786, 2.64, 0.795, 0.692, wood)
  b.box(0x716957, 1.599, 1.779, -0.786, 2.699, 0.071, 0.74, metal)
  for (let j = 0; j < 2; j++) {
    const y = 0.876 + j * 0.444
    b.box(steel, 1.599, y, -0.786, 2.64, 0.054, 0.691, metal)
    // The strip sits under the upper shelf, behind its lip. A tube
    // hung at the very front masks the raised row at eye height.
    const top = j ? 1.7435 : y + 0.417
    b.box(0x5c5f5b, 1.599, top - 0.006, -0.764, 2.431, 0.012, 0.073, metal)
    g.box(0xffe7ae, 1.599, top - 0.015, -0.765, 2.399, 0.007, 0.057, light)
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
  // Camera bodies, lenses, film, ledges and tray are assembled in paper.py.
}
