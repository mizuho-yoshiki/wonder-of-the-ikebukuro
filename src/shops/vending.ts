import * as T from 'three'
import { type Batch, metal, print, light } from './mesh.ts'
import { drink, price, pad, stripe, caution } from './lettering.ts'

const dark = 0x161d22,
  trim = 0x9a9fa0,
  edge = 0x373d44,
  snow = 0xe4e9e8
const disc = new T.CylinderGeometry(1, 1, 1, 12).rotateX(Math.PI / 2)
const label = new T.CylinderGeometry(1, 1, 1, 6, 1, true, -1.45, 2.9)
const colours = [
  0x456e3b, 0xd8edf2, 0xd8b633, 0x252228, 0xc08341, 0xe8ca89, 0xb52d22, 0x21315b, 0xfd9d26, 0x387fca,
  0xb49368, 0x9cd5d9,
]
export function vending(m: Batch, u: number, variant: number) {
  const box = m.box.bind(m),
    shell = [0xbd241a, 0x226395, 0xe3e6e3][variant]
  const round = (c: number, x: number, y: number, z: number, r: number, kind = 0) =>
    m.add(disc, c, [u + x, y, z], [r, r, 0.015], kind)
  for (const s of [-1, 1]) {
    box(0x77736d, u + s * 0.438, 0.044, 0.453, 0.226, 0.091, 0.78)
    box(edge, u + s * 0.438, 0.106, 0.437, 0.136, 0.063, 0.602, metal)
  }
  box(0x313033, u, 0.136, 0.435, 1.18, 0.092, 0.696)
  box(shell, u, 1.013, 0.403, 1.224, 1.777, 0.681)
  box(dark, u, 1.024, 0.745, 1.217, 1.738, 0.024)
  box(shell, u, 1.01, 0.784, 1.201, 1.726, 0.065)
  box(0x999d9d, u, 1.902, 0.413, 1.23, 0.018, 0.703, metal)
  for (const s of [-1, 1]) {
    const x = u + 0.583 * s
    box(shell, x, 1.019, 0.832, 0.046, 1.72, 0.054)
    box(trim, x, 1.424, 0.869, 0.019, 0.877, 0.018, metal)
    box(0x27343e, x, 0.446, 0.873, 0.012, 0.529, 0.014)
    box(0xc9cfcb, x, 0.709, 0.891, 0.021, 0.11, 0.012, metal)
  }
  box(edge, u, 1.416, 0.841, 1.148, 0.902, 0.042)
  box(0xd8e0ec, u, 1.418, 0.865, 1.106, 0.861, 0.008, light)
  for (let j = 0; j < 3; j++) {
    const y = 1.008 + j * 0.282
    box(trim, u, y + 0.049, 0.906, 1.12, 0.051, 0.114, metal)
    box(0x273039, u, y - 0.002, 0.901, 1.134, 0.048, 0.093)
    box(0xeefbff, u, y + 0.268, 0.898, 1.11, 0.021, 0.085, light)
    for (let i = 0; i < 9; i++) {
      const t = u + (i - 4) * 0.119
      const id = [
        [3, 7, 5, 10, 4, 0, 5, 3, 7],
        [6, 11, 6, 2, 8, 2, 9, 6, 5],
        [1, 1, 0, 0, 4, 11, 9, 2, 10],
      ][j][(i + variant * 2) % 9]
      const hot = j === 0 && (i < 4 || i > 6)
      const can = id === 3 || id === 5 || id === 7 || id === 6
      const h = can ? 0.115 : 0.126
      const r = can ? 0.038 : 0.037
      const bottom = y + 0.073
      m.pot(colours[id], t, bottom + h / 2, 0.91, r, h, 1, 0, 8)
      m.add(
        label,
        0xffffff,
        [t, bottom + h / 2, 0.91],
        [r + 0.0018, h - 0.008, r + 0.0018],
        print,
        [0, 0, 0],
        drink(id),
      )
      if (can) {
        m.pot(0xcad1d3, t, bottom + h + 0.005, 0.91, r, 0.012, 0.92, metal, 8)
        m.pot(trim, t, bottom + 0.004, 0.91, r + 0.001, 0.007, 1, metal, 8)
      } else {
        m.pot(id === 4 ? 0xb3742e : 0xb5d7da, t, bottom + h + 0.014, 0.91, r, 0.028, 0.47, 0, 8)
        m.pot([snow, 0x197549, 0xf6ba38][id % 3], t, bottom + h + 0.038, 0.91, 0.018, 0.021, 1, 0, 8)
      }
      m.sign(price((id + 1) % 6, hot), t, y + 0.05, 0.965, 0.096, 0.044)
      box(hot ? 0xff5624 : 0x53aadc, t, y - 0.002, 0.951, 0.071, 0.022, 0.018, light)
      box(0xdafdfd, t, y + 0.002, 0.962, 0.056, 0.006, 0.006, light)
    }
  }
  // Bill reader, IC reader, status panel, return lever, cash slot and tray.
  m.sign(stripe, u - 0.275, 0.806, 0.821, 0.511, 0.135)
  box(0x111a21, u + 0.071, 0.773, 0.859, 0.162, 0.211, 0.075)
  round(0x51dce8, 0.071, 0.787, 0.903, 0.058, light)
  round(0x37454c, 0.071, 0.787, 0.914, 0.045)
  box(snow, u + 0.071, 0.788, 0.929, 0.048, 0.031, 0.011)
  box(trim, u + 0.357, 0.758, 0.859, 0.313, 0.368, 0.077, metal)
  m.sign(pad, u + 0.357, 0.759, 0.9, 0.287, 0.348)
  round(dark, 0.427, 0.711, 0.91, 0.043)
  round(trim, 0.427, 0.711, 0.924, 0.036, metal)
  box(0x121313, u + 0.428, 0.711, 0.935, 0.047, 0.009, 0.01)
  round(edge, 0.283, 0.711, 0.91, 0.041)
  box(0xe47a28, u + 0.289, 0.703, 0.928, 0.063, 0.016, 0.02, 0, 0, 0, -0.58)
  box(edge, u + 0.358, 0.573, 0.864, 0.239, 0.057, 0.083)
  box(0x101316, u + 0.358, 0.571, 0.909, 0.192, 0.023, 0.013)
  box(0x78da81, u + 0.358, 0.553, 0.916, 0.163, 0.007, 0.012, light)
  box(dark, u - 0.067, 0.429, 0.84, 0.873, 0.219, 0.062)
  box(0x434b50, u - 0.067, 0.431, 0.877, 0.807, 0.162, 0.026, metal, 0, -0.1)
  box(trim, u - 0.067, 0.487, 0.902, 0.756, 0.013, 0.022, metal)
  m.sign(caution, u - 0.067, 0.423, 0.903, 0.223, 0.094)
  box(edge, u + 0.472, 0.439, 0.846, 0.149, 0.156, 0.052)
  box(0x15181c, u + 0.472, 0.448, 0.88, 0.11, 0.097, 0.017)
  box(trim, u + 0.472, 0.39, 0.899, 0.116, 0.017, 0.057, metal)
  box(0x272a2c, u, 0.235, 0.824, 1.006, 0.098, 0.01)
  for (let j = 0; j < 6; j++) box(shell, u, 0.189 + j * 0.017, 0.837, 1.019, 0.009, 0.018)
}
