import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { type Store, metal, satin, light, enamel, backlit } from './mesh.ts'
import { arcadeArt as art } from './prizeArt.ts'

// Paired injection mouldings share one profile. The flat part of the shelf
// stays at the same level as the coin slot and the reader on all machines.
const consoleEdge = new RoundedBoxGeometry(0.795, 0.124, 0.418, 1, 0.052)
const whiteLip = new RoundedBoxGeometry(0.661, 0.069, 0.163, 1, 0.03)
const buttons = new T.CircleGeometry(1, 16)
const chrome = 0xa09ca1,
  ink = 0x242029,
  pearl = 0xfcf6ec

function chute(s: Store, x: number, trim: number) {
  const { base: b, goods: g, small: f } = s
  // Hinge at the top. The return flap swings in, behind the coloured
  // surround. Offset the print along its own surface normal.
  const angle = 0.274
  const y = 0.529 - 0.109 * Math.cos(angle)
  const z = 0.46 - 0.109 * Math.sin(angle)
  b.box(0x9f8e97, x, y, z, 0.461, 0.218, 0.014, satin, 0, angle)
  g.sign(art.drop, x, y - 0.009 * Math.sin(angle), z + 0.009 * Math.cos(angle), 0.309, 0.149, 0, angle)
  g.rod(ink, [x - 0.246, 0.529, 0.46], [x + 0.246, 0.529, 0.46], 0.015, metal, 10)
  for (const side of [-1, 1]) {
    b.box(trim, x + side * 0.265, 0.414, 0.415, 0.029, 0.35, 0.039, satin)
    b.box(trim, x, 0.414 + side * 0.16, 0.414, 0.502, 0.03, 0.039, satin)
    g.box(pearl, x + side * 0.246, 0.409, 0.444, 0.018, 0.273, 0.086, satin)
    f.rod(chrome, [x + side * 0.221, 0.529, 0.46], [x + side * 0.183, 0.529, 0.46], 0.018, metal, 9)
  }
  b.box(0x41333e, x, 0.417, -0.049, 0.509, 0.282, 0.016)
  g.box(chrome, x, 0.277, 0.414, 0.482, 0.012, 0.177, metal)
  // An undercut lower edge is visible even from a child's height.
  b.add(whiteLip, pearl, [x, 0.246, 0.477], [1, 1, 1], satin)
  for (let i = 0; i < 2; i++) g.box(trim, x, 0.157 + i * 0.029, 0.412, 0.564, 0.013, 0.008, satin)
}

// The reader is angled towards the player. The smaller faces are offset
// along the normal to the display, so they cannot sink through the plastic.
function reader(s: Store, x: number) {
  const { goods: g, small: f } = s
  const angle = -0.563
  const d = 0.536
  const y = 0.938
  const at = (offset: number): [number, number, number] => [
    x,
    y - Math.sin(angle) * offset,
    d + Math.cos(angle) * offset,
  ]
  g.box(chrome, x, 0.837, d, 0.092, 0.061, 0.103, metal)
  g.box(pearl, ...at(0), 0.161, 0.149, 0.056, satin, 0, angle)
  g.box(ink, ...at(0.03), 0.149, 0.136, 0.009, satin, 0, angle)
  g.sign(art.reader, ...at(0.035), 0.14, 0.128, 0, angle, backlit)
  f.box(0x61e1cd, x - 0.027, y + 0.081, d - 0.008, 0.051, 0.007, 0.009, light, 0, angle)
}

export function consolePair(s: Store, trim: number, variant: number) {
  const { base: b, goods: g, small: f } = s
  for (const side of [-1, 1]) {
    const cx = side * 0.415
    chute(s, cx, trim)
    b.add(consoleEdge, pearl, [cx, 0.736, 0.546], [1, 1, 1], satin)
    g.box(trim, cx, 0.718, 0.752, 0.693, 0.027, 0.014, satin)
    g.box(0xffe0c6, cx, 0.74, 0.757, 0.611, 0.011, 0.006, light)
    const mid = cx - 0.051
    b.sign(art.deck, mid, 0.799, 0.575, 0.533, 0.168, 0, -Math.PI / 2)
    for (let i = 0; i < 2; i++) {
      const x = mid + (i - 0.5) * 0.171 - 0.059
      const z = 0.592
      const sides = f.mobile ? 10 : 16
      g.pot(ink, x, 0.808, z, 0.051, 0.019, 1, satin, sides)
      g.pot(chrome, x, 0.819, z, 0.047, 0.006, 1, metal, sides)
      g.pot(0xde1827, x, 0.829, z, 0.043, 0.017, 0.948, enamel, sides)
      f.add(
        buttons,
        0xffffff,
        [x, 0.838, z],
        [0.039, 0.039, 1],
        backlit,
        [-Math.PI / 2, 0, (i * Math.PI) / 2],
        art.arrow,
      )
    }
    if (side < 0 || variant % 3 !== 2) reader(s, cx + 0.113)
    else {
      g.box(ink, cx + 0.113, 0.806, 0.56, 0.135, 0.016, 0.142, satin)
      g.sign(art.price, cx + 0.113, 0.815, 0.56, 0.129, 0.129, 0, -Math.PI / 2)
    }
    g.box(chrome, cx + 0.29, 0.805, 0.552, 0.105, 0.015, 0.172, metal)
    g.box(ink, cx + 0.278, 0.814, 0.555, 0.011, 0.006, 0.089)
    g.box(0xf2b733, cx + 0.311, 0.824, 0.583, 0.032, 0.021, 0.036, satin)
    f.sign(art.price, cx + 0.289, 0.817, 0.494, 0.076, 0.04, 0, -Math.PI / 2)
    f.box(ink, cx - 0.201, 0.799, 0.697, 0.205, 0.009, 0.045)
    for (let i = 0; i < 9; i++)
      f.box(0x655c5c, cx - 0.287 + i * 0.021, 0.806, 0.697, 0.006, 0.006, 0.041, metal)
  }
  b.box(0xe5e0d7, 0, 0.425, 0.433, 0.192, 0.604, 0.033, satin)
  g.box(chrome, 0, 0.493, 0.457, 0.127, 0.219, 0.015, metal)
  g.box(ink, 0, 0.52, 0.469, 0.082, 0.071, 0.019, satin)
  g.box(0xa6a5a5, 0, 0.496, 0.481, 0.078, 0.014, 0.025, metal)
  f.rod(chrome, [0, 0.349, 0.449], [0, 0.349, 0.464], 0.025, metal, 10)
  f.box(ink, 0, 0.349, 0.465, 0.006, 0.024, 0.003)
  g.sign(art.price, 0, 0.222, 0.454, 0.107, 0.097)
}
