import { type Store, type Batch, type V, metal, wood, light, plaid } from './mesh.ts'
import { footShade } from './fixtures.ts'
import { coffeeBoard, filmScreen, leaflet, deskSign } from './parkArt.ts'
import { cabinet } from './windows.ts'
import { salonAngle } from '../cafeDeck.ts'

const ash = 0xe0ba82,
  pine = 0xc99762,
  bark = 0x65422b,
  iron = 0x282427
const hues = [0x789948, 0x35704b, 0x447e52, 0x718e43]

function trail(s: Store, x: number, y: number, z: number, k: number) {
  const b = s.goods,
    f = s.small
  b.pot(k % 2 ? 0x82745a : 0xe0d8bd, x, y + 0.101, z, 0.089, 0.203, 1.39)
  b.pot(0x4e3c31, x, y + 0.2, z, 0.119, 0.014)
  for (let j = 0; j < 6; j++) {
    const u = x + 0.15 * Math.sin(j * 2.4)
    const reach = 0.214 + 0.298 * Math.abs(Math.cos(j + k))
    const v = z + 0.187 + 0.041 * Math.sin(j * 3.58)
    const mid: V = [u, y + 0.29 + 0.071 * Math.sin(j * 2), v]
    b.rod(0x547133, [x, y + 0.17, z], mid, 0.008)
    b.rod(0x425d35, mid, [u + 0.052, y - reach, v + 0.077], 0.005)
    b.oval(hues[(k + j) % 4], u, y + 0.251, v - 0.063, 0.077, 0.142, 0.088, j, j)
    for (let i = 0; i < (b.mobile ? 4 : 8); i++) {
      const t = i / (b.mobile ? 4 : 8)
      f.oval(
        hues[(j + i) % 4],
        u + 0.05 * t + (i % 2 ? 0.033 : -0.033),
        mid[1] - (reach + mid[1] - y) * t,
        v + 0.03 + 0.079 * t,
        0.043 - t * 0.019,
        0.088 - t * 0.047,
        0.013,
        i % 2 ? 0.58 : -0.65,
        j * 0.316,
      )
    }
  }
}
function brochure(b: Batch, x: number, y: number, z: number, index: number, scale = 1) {
  const w = 0.151 * scale,
    h = 0.248 * scale
  b.box(0xfff8e3, x, y + h * 0.5, z, w, h, 0.024, 0, 0, -0.125)
  b.sign(leaflet(index % 8), x, y + h * 0.5, z + 0.014, w - 0.003, h - 0.004, 0, -0.125)
}

// Curved hinoki grid. Horizontal shelves stop against each radial divider.
// Round black ducts belong to the upper two rows, the lower ones get books,
// a park information monitor and small sloped shelves for brochures.
export function ringWall(s: Store) {
  const { base: b, goods: g, small: f } = s
  const step = 0.0445
  const outer = 21.946
  for (let i = -8; i <= 8; i++) {
    const angle = i * step
    const a = outer * Math.sin(angle),
      z = 19 - outer * Math.cos(angle)
    s.fixture(a, z, -angle, () => {
      const width = 2 * outer * Math.tan(step / 2)
      b.box(0xb17a44, 0, 3.715, -0.306, width + 0.038, 1.639, 0.075, wood)
      for (const h of [2.899, 3.416, 3.962, 4.5]) {
        b.box(ash, 0, h, 0, width + 0.002, 0.036, 0.608, wood)
        b.box(0xffdd91, 0, h + 0.02, 0.207, width - 0.048, 0.004, 0.021, light)
      }
      b.box(ash, -width / 2, 3.698, 0, 0.036, 1.6, 0.601, wood, -step / 2)
      const u = 0.31 * Math.sin(i * 7)
      if (i % 3 !== 0) {
        const y = i % 2 === 0 ? 4.204 : 3.686
        b.rod(0x412e23, [u, y, -0.236], [u, y, 0.015], 0.193, metal, 18)
        g.rod(0x796350, [u, y, 0.011], [u, y, 0.029], 0.178, metal, 18)
        g.rod(0x1f1e1e, [u, y, 0.018], [u, y, 0.035], 0.16, 0, 18)
        for (let k = -3; k <= 3; k++) {
          const w = 0.302 * Math.sqrt(1 - (k / 4) ** 2)
          f.box(0x312821, u, y + k * 0.039, 0.04, w, 0.01, 0.025, metal)
        }
      }
      if (i % 3 === 0 || i === -5 || i === 7)
        trail(s, i % 2 ? -0.156 : 0.13, i % 3 === 0 ? 3.434 : 3.98, 0.15, i + 8)
      if (i % 2) brochure(g, 0.121, 2.917, 0.158, 8 + i, 1.39)
      if (i === 4 || i === -4 || i === -2 || i === 6) {
        brochure(g, -0.021, 2.917, 0.113, 7 + i, 1.38)
        brochure(g, 0.248, 2.917, 0.132, 9 + i, 1.063)
      }
      if (i % 3 === 1 || i === -5)
        for (let j = 0; j < 4; j++) {
          g.box(
            [bark, 0x315170, 0x916636, 0xd9c6a2][j],
            -0.331 + 0.068 * j,
            3.059,
            0.144,
            0.059,
            0.286,
            0.196,
          )
        }
    })
  }
  // Timber rafters and short track fixtures over the customer side.
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.0642
    s.fixture(19.201 * Math.sin(a), 19 - 19.201 * Math.cos(a), -a, () => {
      b.box(ash, 0, 4.389, -1.514, 0.121, 0.204, 3.112, wood)
      b.box(iron, 0, 4.284, -0.24, 0.113, 0.061, 0.361, metal)
      for (const u of [-0.079, 0.079]) {
        g.rod(iron, [u, 4.254, -0.146], [u, 4.162, -0.276], 0.054)
        g.rod(0xffedd3, [u, 4.164, -0.275], [u, 4.157, -0.284], 0.047, light)
      }
    })
  }
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.06384
    if (i === -4) continue
    // Keep the two opening leaves of the entrance clear.
    s.fixture(19.194 * Math.sin(a), 19 - 19.194 * Math.cos(a), -a, () => {
      const x = i % 2 ? -0.574 : 0.574
      const brace = (v: number, h: number, t: number, l: number) => {
        const slope = Math.atan2(v - t, l - h)
        b.box(
          0xcc9659,
          (v + t) / 2,
          (h + l) / 2,
          -0.026,
          0.115,
          Math.hypot(v - t, l - h),
          0.139,
          wood,
          0,
          0,
          slope,
        )
      }
      if (i !== -3 && i !== -5) {
        brace(x, 0.211, -x, 2.594)
        g.box(0x785536, x, 0.261, -0.027, 0.165, 0.107, 0.162, metal)
      }
      brace(-x, 2.612, x, 4.322)
      b.box(pine, 0, 2.616, -0.012, 1.236, 0.111, 0.188, wood)
    })
  }
  // This black recess leads to the back workbench, not a second bright
  // menu behind the three panels.
  for (const side of [-1, 1]) {
    const x = side * 3.688
    b.box(ash, x, 1.553, -2.357, 0.135, 2.688, 0.274, wood)
    // The north return has a staff door at bar(22.06,-3.68).
    if (side < 0) {
      b.box(pine, x - 0.21, 2.702, -3.635, 0.218, 0.397, 2.609, wood)
      b.box(ash, x - 0.21, 1.351, -4.347, 0.216, 2.307, 1.19, wood)
    } else b.box(pine, x + side * 0.21, 1.559, -3.635, 0.218, 2.69, 2.609, wood)
  }
}

function cushion(s: Store, x: number, z: number, width: number) {
  const { base: b, goods: g } = s
  b.box(bark, x, 0.258, z, width - 0.074, 0.092, 0.386, wood)
  b.box(ash, x, 0.425, z, width, 0.255, 0.454, wood)
  b.box(0x355879, x, 0.594, z, width + 0.006, 0.086, 0.46, plaid)
  for (const v of [-0.227, 0.227]) g.box(0x203e5c, x, 0.565, z + v, width, 0.013, 0.01)
}

// A continuous bench and three small two-tops parallel to the glass,
// outside the public path between the sliding door and the window lookout.
export function salon(s: Store) {
  const { base: b, goods: g, small: f } = s
  // Join the end of the counter to the near side of the angled
  // information case. The workbench is accessed from its north end.
  b.box(bark, 4.495, 1.58, -2.297, 1.159, 2.74, 0.155, wood)
  for (let i = 0; i < 10; i++) g.box(ash, 4.02 + i * 0.108, 1.58, -2.203, 0.068, 2.729, 0.063, wood)
  const a = salonAngle
  s.fixture(19 * Math.sin(a), 19 - 19 * Math.cos(a), -a, () => {
    // View through the return. The public information screen is recessed
    // in a bookcase; the smaller publications face out in two rows.
    b.box(pine, 0, 1.589, -3.35, 3.104, 2.757, 0.135, wood)
    cabinet(s, 0, 0.211, -3.05, 3.147, 0.637, 0.45, 4, ash, pine)
    for (const x of [-1.545, -0.877, 0.877, 1.545])
      b.box(ash, x, 1.866, -3.049, 0.044, 2.052, 0.506, wood)
    b.box(ash, 0, 2.879, -3.041, 3.091, 0.047, 0.517, wood)
    b.box(ash, 0, 2.522, -3.052, 3.101, 0.046, 0.514, wood)
    b.box(iron, 0, 1.833, -3.189, 1.447, 0.844, 0.105)
    b.sign(filmScreen, 0, 1.831, -3.132, 1.398, 0.806)
    b.sign(deskSign(4), 0, 2.477, -2.787, 0.716, 0.147)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = side * 1.204,
          h = 0.881 + i * 0.403
        b.box(ash, x, h, -3.056, 0.614, 0.028, 0.483, wood)
        if ((i === 1 && side === 1) || (i === 0 && side === -1)) {
          brochure(g, x - 0.136, h + 0.014, -2.967, i + 2, 1.325)
          brochure(g, x + 0.091, h + 0.014, -2.934, i + 3, 1.194)
          continue
        }
        if (i === 3 && side === -1) {
          trail(s, x, h + 0.014, -2.91, 3)
          continue
        }
        let start = x - 0.282
        for (let j = 0; j < 28; j++) {
          const height = 0.2 + 0.022 * ((j + 2 * i) % 5) + 0.032 * Math.cos(j * 16 + i + side)
          const col = [
            0x7d3226, 0xe1a644, 0x544e53, 0x312819, 0xdcdfce, 0x414b52, 0x693b25, 0xcac0a7, 0x223638,
          ][(j * 5 + i + 11 * side + 39) % 9]
          const w = 0.017 + 0.023 * (0.5 + 0.5 * Math.sin(j * 2.914 + i)),
            u = start + w * 0.5,
            v = -2.885 + 0.021 * Math.sin(13 * j)
          if (u + w * 0.5 > x + 0.295) break
          g.box(col, u, h + 0.014 + height / 2, v - 0.117, w - 0.0015, height, 0.234)
          f.box(0xe8debe, u, h + 0.078, v + 0.001, w * 0.85, 0.013, 0.003)
          f.box(j % 4 ? 0xe7d3a6 : 0x2b2521, u, h + height - 0.058, v + 0.002, 0.005, 0.072, 0.003)
          f.box(0xffedcf, u, h + 0.014 + height, v - 0.121, w - 0.006, 0.002, 0.216)
          start += w
        }
      }
    }
    for (let j = 0; j < 2; j++) {
      g.box(pine, 0, 0.878 + 0.151 * j, -2.941 - 0.138 * j, 1.684, 0.037, 0.156, wood)
      for (let i = 0; i < 10; i++)
        brochure(g, -0.725 + i * 0.16, 0.897 + 0.151 * j, -2.921 - 0.132 * j, i + j * 4)
    }
    cushion(s, 0, -1.956, 2.796)
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.941
      b.box(iron, x, 0.574, -1.285, 0.055, 0.659, 0.055, metal)
      for (const sign of [-1, 1])
        g.box(iron, x, 0.234, -1.285, 0.567, 0.04, 0.041, metal, (Math.PI / 4) * sign)
      b.box(0xbb7c3e, x, 0.909, -1.285, 0.627, 0.051, 0.567, wood)
      for (const off of [-0.19, 0, 0.19])
        g.box(off === 0 ? 0xd9a25c : 0xc58e54, x, 0.936, -1.285 + off, 0.622, 0.004, 0.187, wood)
      cushion(s, x + (i === 1 ? -0.058 : 0.031), -0.623, 0.416)
      footShade(f, 0xbdb29e, [x, 0.211, -1.23], 1.28, 1.49)
    }
  })
  // Side table under the information symbol, on the southern end wall.
  s.fixture(20.52 * Math.sin(0.375), 19 - 20.52 * Math.cos(0.375), Math.PI / 2 - 0.375, () => {
    b.box(pine, 0, 0.733, 0, 2.847, 1.041, 0.152, wood)
    b.box(0x8f6241, 0, 1.246, 0, 2.949, 0.065, 0.319, wood)
    for (const x of [-0.465, 0.465]) b.box(iron, x, 2.587, 0.067, 0.021, 0.578, 0.021, metal)
    b.box(iron, 0, 2.254, 0.071, 1.219, 0.238, 0.052)
    b.sign(deskSign(4), 0, 2.254, 0.04, 1.194, 0.224, Math.PI)
    b.sign(deskSign(4), 0, 2.254, 0.102, 1.194, 0.224)
  })
  // A library endcap and leaflet rack, seen across the entrance.
  s.fixture(-5.915, -2.33, 0.324, () => {
    b.box(pine, 0, 1.515, -0.201, 1.43, 2.613, 0.061, wood)
    b.box(ash, 0, 0.519, 0, 1.421, 0.617, 0.411, wood)
    for (const x of [-0.692, 0.692]) b.box(ash, x, 1.843, 0, 0.039, 2.035, 0.452, wood)
    for (let i = 0; i < 3; i++) {
      const h = 0.896 + i * 0.452
      b.box(ash, 0, h, 0, 1.375, 0.041, 0.43, wood)
      for (let j = 0; j < 6; j++) brochure(g, (j - 2.5) * 0.204, h + 0.021, 0.073, j + i, 1.16)
    }
    b.sign(coffeeBoard(0), 0, 2.47, -0.152, 1.271, 0.318)
  })
}
