import { TorusGeometry } from 'three'
import { type Batch, light, metal } from './mesh.ts'
import { bag, bakery } from '../coffeeArt.ts'

const ivory = 0xfff5e2,
  steel = 0xbbbcb9,
  charcoal = 0x2a2826,
  coffee = 0x62391f
// One shared silhouette for the ring and icing. All of the following is
// emitted into the existing station batches, including the price strips.
const ring = new TorusGeometry(0.046, 0.026, 6, 15)

function pastry(b: Batch, x: number, y: number, z: number, kind: number, i: number) {
  if (kind === 0) {
    // Folded laminated dough, tapering towards the two ends.
    for (let k = -2; k <= 2; k++) {
      const side = Math.abs(k)
      b.oval(
        [0xcd7734, 0xe0923a, 0xb9672d][side],
        x + k * 0.032,
        y + 0.039 - 0.007 * side,
        z + 0.009 * side * side,
        0.03 - side * 0.004,
        0.043 - side * 0.009,
        0.063 - side * 0.016,
        -0.245 * k,
        -0.26 * k,
        0,
        true,
      )
    }
  } else if (kind === 1 || kind === 2) {
    b.add(ring, 0xcc8049, [x, y + 0.026, z], [1, 1, 1], 0, [Math.PI / 2, 0, 0])
    b.add(ring, kind === 1 ? 0x6f351e : 0xf4d5ae, [x, y + 0.039, z], [1.02, 1.01, 0.66], 0, [
      Math.PI / 2,
      0,
      0,
    ])
    for (let k = 0; k < 7; k++) {
      const a = k * 2.601 + i
      b.box(
        k % 2 ? ivory : 0xbb7640,
        x + 0.047 * Math.sin(a),
        y + 0.056,
        z + 0.047 * Math.cos(a),
        0.012,
        0.005,
        0.005,
        0,
        a,
      )
    }
  } else if (kind === 3) {
    b.pot(0xca8645, x, y + 0.024, z, 0.052, 0.048, 1.29, 0, 12)
    b.pot(ivory, x, y + 0.052, z, 0.064, 0.018, 0.84, 0, 12)
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566 + i
      b.oval(
        k % 2 ? 0xaf2d1c : 0x6b283e,
        x + 0.032 * Math.cos(a),
        y + 0.069,
        z + 0.032 * Math.sin(a),
        0.017,
        0.019,
        0.017,
      )
    }
    b.oval(0x60804c, x, y + 0.078, z, 0.022, 0.006, 0.01, 0.34, 0.42)
  } else {
    // Keep each slice under the shelf above, with a rim of paper.
    const cocoa = kind === 4
    const angle = ((i % 3) - 1) * 0.062
    for (let k = 0; k < 5; k++)
      b.box(
        k % 2 ? (cocoa ? 0xac6444 : 0xe8b076) : cocoa ? 0x54231b : ivory,
        x,
        y + 0.012 + k * 0.024,
        z,
        0.112,
        0.024,
        0.162,
        0,
        angle,
      )
    b.pot(ivory, x, y + 0.136, z, 0.026, 0.032, 0.63)
    if (cocoa) b.box(0x4f2919, x - 0.013, y + 0.153, z, 0.043, 0.036, 0.005, 0, 0.53, 0, -0.37)
    else b.oval(0xcf2e25, x, y + 0.15, z, 0.021, 0.024, 0.021, 0.21, 0, 0, true)
  }
}

export function pastryShelf(b: Batch, row: number, y: number) {
  const kinds = [
    [0, 2, 1],
    [4, 3, 5],
    [3, 0, 4],
  ][row]
  for (let tray = 0; tray < 3; tray++) {
    const x = 6.29 + (tray - 1) * 0.69
    const kind = kinds[tray]
    b.box(0xd0b194, x, y + 0.008, -10.862, 0.654, 0.016, 0.463)
    b.box(ivory, x, y + 0.018, -10.862, 0.633, 0.005, 0.448)
    const count = (row * 3 + tray) % 4 === 1 ? 2 : 3
    for (let k = 0; k < 2; k++) {
      const n = k ? 3 : count
      for (let i = 0; i < n; i++) {
        if (k && (row + tray) % 3 === 2 && i === 2) continue
        const u = x + (i - (n - 1) / 2) * 0.2
        pastry(b, u, y + 0.021, -10.756 - k * 0.21 + 0.009 * Math.cos(tray + i), kind, i)
      }
    }
    b.box(charcoal, x, y + 0.036, -10.531, 0.196, 0.076, 0.007, 0, 0, -0.26)
    b.sign(bakery(kind), x, y + 0.036, -10.525, 0.184, 0.065, 0, -0.26)
  }
}
export function hatchPastry(b: Batch, front: number) {
  for (let i = 0; i < 3; i++) pastry(b, 5.752 + i * 0.183, 1.093, front - 0.192, i, i)
}

// Local coordinates of the angled takeaway counter. Keep the worktop
// entirely behind the barista and below the wall menu.
export function coffeeBar(main: Batch, b: Batch) {
  const ledge = 1.041
  for (const [i, x] of [5.82, 6.086, 6.35, 8.934, 9.238, 9.48].entries()) {
    const h = 0.26 + (i % 3) * 0.027
    b.box(0x92593a, x, ledge + h / 2, -5.475, 0.202, h, 0.127)
    b.sign(bag(i + 1), x, ledge + h / 2, -5.408, 0.196, h - 0.017)
    b.box(0xba9c74, x, ledge + h - 0.009, -5.415, 0.211, 0.018, 0.025)
  }
  const x = 7.55
  main.box(charcoal, x, 1.232, -5.657, 1.17, 0.373, 0.25, metal)
  main.box(steel, x, 1.111, -5.461, 1.171, 0.092, 0.501, metal)
  main.box(steel, x, 1.444, -5.501, 1.164, 0.142, 0.463, metal)
  main.box(charcoal, x, 1.432, -5.259, 1.127, 0.082, 0.027)
  for (let i = 0; i < 11; i++) b.box(0x565655, x, 1.16, -5.502 + i * 0.025, 1.099, 0.006, 0.011, metal)
  for (const dir of [-1, 1]) {
    const u = x + dir * 0.248
    b.pot(steel, u, 1.346, -5.377, 0.093, 0.068, 1.283, metal, 10)
    b.rod(charcoal, [u, 1.339, -5.344], [u + dir * 0.077, 1.301, -5.117], 0.022)
    b.pot(steel, u, 1.29, -5.376, 0.022, 0.051, 1, metal)
    for (let j = -2; j <= 2; j++)
      b.box(j === 0 ? 0x8bc789 : ivory, u + j * 0.052, 1.437, -5.24, 0.029, 0.019, 0.012, light)
    b.rod(steel, [x + dir * 0.502, 1.403, -5.288], [x + dir * 0.553, 1.174, -5.279], 0.012, metal)
  }
  main.box(0x353435, 8.492, 1.204, -5.477, 0.269, 0.326, 0.299, metal)
  b.pot(coffee, 8.499, 1.439, -5.467, 0.087, 0.15, 1.319, 0, 12)
  b.pot(charcoal, 8.499, 1.518, -5.467, 0.129, 0.018, 1, metal, 12)
  b.box(steel, 8.492, 1.288, -5.284, 0.132, 0.109, 0.147, metal)
  b.pot(charcoal, 8.492, 1.227, -5.263, 0.04, 0.032, 1, metal)
}
