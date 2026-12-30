import { lobby } from '../atriumLayout.ts'
import { DeckShade } from './deckShade.ts'
import type { Point } from '../bounds.ts'
import type { World } from '../world.ts'
import {
  type Store,
  type Batch,
  backlit,
  enamel,
  fabric,
  light,
  metal,
  wood,
  polished,
  stainless,
  tile,
} from './mesh.ts'
import { prototypeMesh as part, footShade } from './fixtures.ts'
import { plates } from './crockery.ts'
import { displayPower, showWindow, cabinet, spots, windowAt, frame } from './windows.ts'
import { parkArt, lobbyLogo, beerList, crest } from './parkArt.ts'

const oak = 0x955b34,
  walnut = 0x5a2d1f,
  stain = 0x381e1a,
  brass = 0xbd8a46,
  black = 0x261e22,
  ivory = 0xffefda,
  bronze = 0x967157,
  steel = 0xbfbcb3
const floor = 0.094,
  pi = Math.PI

// The Belgian bottles sit in the curved recesses above the glass rails.
// Keep their labels apart from the Japanese sake labels used in the lanes.
function abbey(b: Batch, x: number, y: number, z: number, i: number, scale = 1) {
  const red = [0x953526, 0xd39333, 0x456788, 0xe8d4aa, 0x2a4946][i % 5]
  const glass = i % 4 === 0 ? 0x303c27 : 0x45231b
  b.add(part('JuiceLow'), glass, [x, y, z], [scale, scale, scale], enamel)
  b.pot(red, x, y + 0.095 * scale, z, 0.04 * scale, 0.079 * scale, 1, 0, 8)
  b.pot(ivory, x, y + 0.124 * scale, z, 0.0404 * scale, 0.015 * scale, 1, 0, 8)
  b.sign(crest(i % 4), x, y + 0.092 * scale, z + 0.042 * scale, 0.054 * scale, 0.048 * scale)
  b.pot(i % 3 === 0 ? brass : red, x, y + 0.205 * scale, z, 0.017 * scale, 0.026 * scale, 1, metal, 8)
}
function pediment(s: Store) {
  const { base: b, goods: g, small: d } = s
  b.box(walnut, 0, 2.66, -0.427, 4.217, 0.564, 1.317, wood)
  for (const [y, w, h, k] of [
    [2.327, 4.316, 0.057, brass],
    [2.394, 4.241, 0.08, oak],
    [2.94, 4.37, 0.094, stain],
    [3.01, 4.386, 0.044, brass],
  ]) {
    b.box(k, 0, y, -0.421, w, h, 1.477 + h, k === brass ? metal : wood)
  }
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.799
    // A half-round inset with a raised sill, stepped bronze edge and backlight.
    b.rod(i % 3 === 0 ? 0x814325 : 0x50281b, [x, 2.548, 0.23], [x, 2.548, 0.241], 0.252, 0, 16)
    b.box(walnut, x, 2.425, 0.248, 0.604, 0.243, 0.029, wood)
    for (let j = 0; j < 10; j++) {
      const a = pi * j * 0.1,
        c = a + pi * 0.1
      g.rod(
        brass,
        [x + 0.25 * Math.cos(a), 2.55 + 0.25 * Math.sin(a), 0.243],
        [x + 0.25 * Math.cos(c), 2.55 + 0.25 * Math.sin(c), 0.243],
        0.014,
        metal,
      )
    }
    g.box(oak, x, 2.525, 0.295, 0.551, 0.041, 0.127, wood)
    g.box(0xffdb8f, x, 2.555, 0.243, 0.376, 0.021, 0.018, light)
    for (let j = -1; j <= 1; j++)
      abbey(g, x + j * 0.109, 2.546, 0.295, 5 + i * 3 + j, j === 0 ? 0.91 : 0.819)
  }
  // Clear bowls on the front rail, dark amber glass behind. Only the
  // nearest rail needs a full transparent silhouette for grazing views.
  const count = s.world.mobile ? 16 : 24
  for (let k = 0; k < 2; k++) {
    const z = 0.124 - k * 0.219
    b.box(0xffdf92, 0, 2.291, z, 4, 0.022, 0.054, light)
    for (let j = 0; j < 2; j++) g.box(brass, 0, 2.26, z + 0.03 * (j ? 1 : -1), 3.972, 0.013, 0.021, metal)
    for (let i = 0; i < count; i++) {
      if ((i * 7 + k) % 13 === 3) continue
      const u = 3.951 * ((i + 0.5 + 0.338 * k) / count - 0.5),
        scale = 1.02 + (i % 3) * 0.055
      const glasses = k === 0 || !s.world.mobile ? s.panes : g
      glasses.add(
        part('Chalice'),
        0xc2a576,
        [u, 2.277, z],
        [1.01, scale, 1.01],
        glasses === s.panes ? 1 : enamel,
        [pi, 0, 0],
      )
      if (!k || !s.world.mobile) {
        d.pot(0xedce90, u, 2.221, z, 0.006, 0.065, 1, metal, 6)
        g.pot(0xffedce, u, 2.277 - 0.184 * scale, z, 0.034, 0.0034, 1, polished, 10)
        d.rod(0xffecbf, [u + 0.03, 2.185, z + 0.02], [u + 0.034, 2.139, z + 0.03], 0.0028, light, 4)
      }
    }
  }
  // Two pairs of rods carry the gallery lettering above the cornice.
  for (const side of [-1, 1])
    for (const x of [1.14, 1.59]) g.box(black, x * side, 3.233, 0.178, 0.017, 0.477, 0.019, metal)
  g.box(brass, 0, 3.164, 0.206, 3.759, 0.015, 0.019, metal)
  b.sign(lobbyLogo, 0, 3.354, 0.238, 3.772, 0.77, 0, 0, backlit)
}

function barChair(s: Store, ao: DeckShade, x: number, i: number) {
  const { base: b, goods: g } = s
  const offset = 0.505 + (i % 2) * 0.041
  const turn = 0.06 * Math.sin(i * 2)
  // The front stools stand on the tiled lobby, 20 mm below the parquet.
  ao.add(x, offset, 0.503, 0.48, 0.43)
  s.fixture(x, offset, turn, () => {
    b.pot(stain, 0, 0.849, 0, 0.225, 0.069, 1, wood, 12)
    g.pot(0x372120, 0, 0.885, 0, 0.215, 0.027, 1, fabric, 12)
    for (const side of [-1, 1]) {
      const u = 0.156 * side
      for (const z of [-1, 1]) {
        const px = side * 0.19,
          pz = 0.195 * z
        b.rod(walnut, [px, lobby.floor, pz], [u, 0.85, 0.146 * z], 0.023, wood)
        ao.add(
          x + px * Math.cos(turn) + pz * Math.sin(turn),
          offset + pz * Math.cos(turn) - px * Math.sin(turn),
          0.082,
          0.079,
          0.74,
        )
      }
      b.rod(stain, [u, 0.829, 0.145], [u, 1.32, 0.226], 0.025, wood)
      g.rod(walnut, [u, 0.386, -0.174], [u, 0.386, 0.174], 0.018, wood)
    }
    b.box(walnut, 0, 1.27, 0.217, 0.359, 0.129, 0.034, wood, 0, 0.107)
    g.box(oak, 0, 1.331, 0.23, 0.377, 0.019, 0.041, wood)
    b.rod(brass, [-0.17, 0.365, -0.173], [0.17, 0.365, -0.173], 0.016, metal)
  })
}
function cask(s: Store, ao: DeckShade) {
  const { base: b, goods: g, small: d } = s
  // Rear shelves, slate backsplash and the service aisle behind the taps.
  b.box(0x31251e, 0, 1.794, -1.947, 4.32, 3.4, 0.183, wood)
  b.box(0x38524a, 0, 1.615, -1.85, 3.979, 1.323, 0.036, enamel)
  b.box(0x999891, -0.061, 1.147, -1.804, 3.788, 0.876, 0.036, stainless)
  // Leave a pass between the little bottle bays. A long shelf at
  // shoulder height would run straight through the service opening.
  b.box(steel, 0, 0.945, -1.674, 3.897, 0.251, 0.31, stainless)
  b.box(0x362921, 0.19, 1.643, -1.778, 2.081, 1.09, 0.077, wood)
  // Recessed cooler behind the taps. Keep its lower sill and the
  // bottle bays at either side free of the glass rack.
  b.box(0x29383c, 0.19, 1.649, -1.73, 1.905, 0.939, 0.026, polished)
  for (const x of [-0.734, -0.129, 0.478, 1.108])
    g.box(steel, x, 1.679, -1.688, 0.025, 0.89, 0.051, stainless)
  for (const x of [-0.709, 1.082]) g.box(0xffd897, x, 1.752, -1.684, 0.012, 0.688, 0.017, light)
  g.box(steel, 0.187, 1.817, -1.607, 1.864, 0.027, 0.22, stainless)
  d.box(0xffdfb2, 0.187, 1.798, -1.519, 1.838, 0.015, 0.023, light)
  for (let i = 0; i < 13; i++) {
    if (i === 8 || i === 9) continue
    const x = -0.65 + i * 0.139
    if (i < 5) abbey(g, x, 1.832, -1.59, i + 3, i % 2 ? 0.942 : 1.122)
    else {
      const h = 0.151 + (i % 3) * 0.031
      g.pot(i % 3 === 0 ? brass : steel, x, 1.831 + h / 2, -1.58, 0.054, h, 0.896, polished, 10)
      d.pot(0x2a3435, x, 1.832 + h, -1.58, 0.042, 0.002, 1, metal, 10)
    }
  }
  b.box(0x7a5036, 0.18, 1.204, -1.646, 2.03, 0.047, 0.275, wood)
  g.box(0xffde93, 0.166, 2.126, -1.701, 1.893, 0.024, 0.091, light)
  for (const [x, w, n] of [
    [-1.347, 1.131, 7],
    [1.541, 0.709, 4],
  ]) {
    for (let k = 0; k < 3; k++) {
      const y = 1.082 + 0.403 * k
      b.box(stain, x, y, -1.66, w, 0.039, 0.334, wood)
      g.box(0xffd391, x, y - 0.023, -1.502, w, 0.012, 0.024, light)
      for (let i = 0; i < n; i++) {
        const u = x + w * ((i + 0.53) / n - 0.5) + 0.012 * Math.cos(i * k)
        if (k === 0 && x < 0) {
          if (i % 2 === 1) plates(s, u, y + 0.02, -1.633, 4 + (i % 3), ivory)
        } else if ((i * 7 + k) % 11 !== 5)
          abbey(
            g,
            u,
            y + 0.021,
            -1.634 + 0.047 * Math.sin(3 * i),
            i + 3 * k,
            1.028 + 0.08 * ((i + 2 * k) % 5),
          )
      }
    }
  }
  for (let i = 0; i < 5; i++) abbey(g, -0.604 + i * 0.117, 1.228, -1.601, i + 1, 1.033 + 0.031 * i)
  for (let i = 0; i < 4; i++) {
    const x = 0.434 + 0.183 * i
    g.pot(i % 2 ? steel : brass, x, 1.325, -1.676, 0.057, 0.194, 0.97, stainless)
    d.pot(black, x, 1.422, -1.676, 0.046, 0.004, 1, metal, 9)
  }
  for (const side of [-1, 1]) {
    const x = side * 2.004
    b.box(walnut, x, 1.248, -1.704, 0.17, 2.305, 0.32, wood)
    // Leave the terrace end of the service aisle open. The rear upright
    // terminates behind the bottle shelf, clear of the bartender's path.
    if (side > 0) continue
    b.box(walnut, x, 0.584, -0.963, 0.122, 0.98, 1.715, wood)
    b.box(oak, x, 1.101, -0.959, 0.248, 0.074, 1.748, wood)
    b.box(0x37291b, x, 1.731, -0.93, 0.108, 1.218, 0.112, wood)
  }
  b.box(walnut, 0, 0.592, -0.37, 4.124, 0.996, 0.711, wood)
  b.box(stain, 0, 0.206, -0.338, 4.145, 0.221, 0.726, wood)
  b.box(oak, 0, 1.114, -0.33, 4.286, 0.083, 0.882, wood)
  b.box(0xcea067, 0, 1.155, -0.332, 4.296, 0.028, 0.893, wood)
  b.box(brass, 0, 1.096, 0.11, 4.214, 0.021, 0.025, metal)
  for (let j = 0; j < 31; j++)
    g.box(j % 3 ? walnut : 0x6d3922, (j - 15) * 0.132, 0.686, -0.003, 0.114, 0.737, 0.039, wood)
  g.rod(brass, [-2, 0.315, 0.201], [2, 0.315, 0.201], 0.024, metal)
  for (const x of [-1.94, -0.688, 0.688, 1.94])
    g.rod(brass, [x, 0.315, 0.015], [x, 0.315, 0.201], 0.019, metal)
  for (let i = 0; i < 5; i++) barChair(s, ao, (i - 2) * 0.769, i)
  // The mirrored beer rail sits off centre. The pull handles and
  // drain face the server, the round badges face the guest.
  for (const x of [-1.699, -1.544, -1.362])
    abbey(g, x, 1.17, -0.347 + 0.113 * Math.cos(x * 31), Math.round(-x * 8), 1.31)
  plates(s, -1.062, 1.17, -0.502, 4, ivory)
  const mid = 0.366,
    pitch = 0.188
  for (const side of [-1, 1]) {
    const x = mid + side * 0.56
    g.pot(steel, x, 1.362, -0.45, 0.054, 0.386, 0.974, polished, 14)
    for (const y of [1.184, 1.212, 1.479]) g.pot(brass, x, y, -0.45, 0.071, 0.022, 1, polished, 14)
    g.oval(steel, x, 1.465, -0.45, 0.072, 0.092, 0.071, 0, 0, polished, true)
  }
  g.rod(steel, [mid - 0.942, 1.547, -0.45], [mid + 0.942, 1.547, -0.45], 0.063, polished, 14)
  g.box(steel, mid, 1.178, -0.627, 1.947, 0.018, 0.179, stainless)
  for (let j = -14; j <= 14; j++) d.box(black, mid + j * 0.065, 1.188, -0.627, 0.014, 0.002, 0.147)
  for (let i = 0; i < 10; i++) {
    const x = mid + (i - 4.5) * pitch
    g.rod(steel, [x, 1.547, -0.45], [x, 1.547, -0.639], 0.024, polished)
    g.rod(steel, [x, 1.547, -0.638], [x, 1.427, -0.61], 0.012, polished)
    g.pot(black, x, 1.683, -0.602, 0.022, 0.206, 0.933, enamel, 9)
    d.pot(brass, x, 1.599, -0.602, 0.023, 0.034, 1, polished)
    g.rod(steel, [x, 1.547, -0.43], [x, 1.547, -0.327], 0.086, polished, 18)
    const id = [0, 1, 3, 2, 0, 2, 3, 1, 0, 3][i]
    g.rod(
      [0x94512d, 0xeaca82, 0x7f2833, 0x397071][id],
      [x, 1.547, -0.327],
      [x, 1.547, -0.311],
      0.071,
      enamel,
      16,
    )
    d.sign(crest(id), x, 1.547, -0.307, 0.149, 0.132)
    d.rod(0xffdb96, [x - 0.058, 1.605, -0.329], [x - 0.033, 1.622, -0.329], 0.0041, light)
    if (i % 3 !== 0) {
      const y = 1.255
      g.rod(0x3f2b23, [x, y, -0.532], [x, y, -0.47], 0.047, wood, 12)
      d.sign(crest(id), x, y, -0.468, 0.097, 0.088)
      g.pot(brass, x, 1.204, -0.51, 0.01, 0.07, 1, metal)
    }
  }
  pediment(s)
}

function bistro(s: Store, x: number, z: number, wide: boolean, seed: number) {
  const { base: b, goods: g, small: d } = s
  s.fixture(x, z, 0, () => {
    const w = wide ? 1.405 : 0.799
    b.box(0x834326, 0, 0.827, 0, w, 0.052, 0.798, wood)
    b.box(0xcb8654, 0, 0.854, 0, w + 0.012, 0.014, 0.808, wood)
    g.box(0x995432, 0, 0.78, 0, w - 0.2, 0.058, 0.682, wood)
    for (const dir of [-1, 1])
      for (const sign of [-1, 1]) {
        b.box(oak, (w / 2 - 0.092) * sign, 0.45, 0.327 * dir, 0.048, 0.713, 0.048, wood)
      }
    for (const v of [-1, 1]) {
      for (const u of wide ? [-0.352, 0.352] : [0]) {
        const n = seed + Math.abs(u * 3) * v + u * 11 + v
        const pos = v * (0.64 + 0.061 * Math.sin(11 * n))
        s.fixture(u, pos, (v === 1 ? 0 : pi) + 0.15 * Math.cos(n * 8), () => {
          const tint = wide ? 0x483936 : 0x735743
          for (const side of [-1, 1]) {
            b.rod(walnut, [0.196 * side, floor, 0.213], [0.167 * side, 0.519, 0.17], 0.019, wood)
            b.rod(walnut, [0.194 * side, floor, -0.203], [0.173 * side, 0.511, -0.157], 0.018, wood)
          }
          b.pot(tint, 0, 0.548, 0, 0.227, 0.076, 1, fabric, 10)
          // Low curved shell chairs with tapering arms and piping.
          for (let i = -2; i <= 2; i++) {
            const a = 0.557 * i,
              dx = 0.218 * Math.sin(a),
              dz = 0.218 * Math.cos(a)
            const h = 0.277 - 0.031 * Math.abs(i)
            b.box(tint, dx, 0.55 + h / 2, dz, 0.132, h, 0.036, fabric, a, 0.105)
            g.box(0x846251, dx, 0.55 + h, dz + 0.01, 0.144, 0.012, 0.043, wood, a)
          }
        })
        g.box(0x49322b, u, 0.865, 0.188 * v, 0.415, 0.007, 0.298, fabric)
        g.box(ivory, u, 0.873, 0.188 * v, 0.154, 0.01, 0.192, fabric, -0.065 * v)
        d.box(steel, u - 0.138 * v, 0.872, 0.195 * v, 0.014, 0.006, 0.19, metal)
        d.box(steel, u + 0.131 * v, 0.872, 0.198 * v, 0.011, 0.006, 0.178, metal)
      }
    }
    const cx = w * 0.315
    g.box(walnut, cx, 0.887, 0, 0.206, 0.052, 0.109, wood)
    g.box(0xccaa7a, cx, 0.927, 0, 0.181, 0.028, 0.081, wood)
    g.box(black, cx, 0.977, 0, 0.154, 0.137, 0.024, 0, 0, 0.061)
    g.box(0xe9d2a0, cx, 0.968, 0.013, 0.126, 0.083, 0.007, 0, 0, 0.061)
    footShade(g, 0xc38251, [cx, 0.861, 0], 0.336, 0.236, wood)
    footShade(g, 0xad7750, [0, floor, 0], w + 0.854, 2.386, wood)
  })
}

// The signed window and the counter belong to one volume. Local x runs
// from the lobby to the corner, z = 3.16 - u towards the outdoor deck.
export function belgianRoom(w: World, origin: Point, yaw: number, width: number) {
  const s = windowAt(w, origin, yaw, width)
  const { shadow, barX, barZ, barYaw } = diningRoom(s)
  const room = showWindow(
    s,
    'belgaube',
    parkArt(w),
    (m) => displayPower(m, 690, 1380),
    'BELG AUBE / dining room',
  )
  shadow.place(room.g, [barX, barZ], barYaw, lobby.floor)
  return room
}

export function diningRoom(s: Store) {
  const { base: b, goods: g, width } = s
  // Physical opening in the lobby wall at u=3.4..10.22. Continue through
  // the leftmost pane into the public aisle; no fourth enclosing wall.
  b.box(0xac7754, 1.1, 0.066, -3.55, 6.316, 0.056, 7.024, wood)
  b.box(0xdfcfaf, 1.078, 3.846, -3.566, 6.55, 0.307, 7.11)
  b.box(0xe1c9a7, 1.127, 1.901, -7.028, 6.45, 3.613, 0.086, tile)
  b.box(0xc6b28f, 4.197, 1.901, -3.56, 0.126, 3.633, 7.012)
  for (let j = 0; j < 6; j++) {
    const z = -0.626 - j * 1.173
    b.box(bronze, 4.119, 1.894, z, 0.034, 3.611, 0.036, metal)
    b.box(j % 2 ? 0xc58e5c : 0xb07144, 4.102, 0.578, z, 0.062, 0.972, 1.141, wood)
  }
  for (const x of [-1.907, 0.53, 3.109]) s.fixture(x, -3.4, pi * 0.5, () => spots(s, 3.69, 0, 6.092, 4))
  b.box(0x842d23, -2.081, 3.881, -3.566, 0.263, 0.324, 6.998, wood)
  b.box(0xffd293, -2.128, 3.706, -3.536, 0.154, 0.027, 6.974, light)
  for (const z of [-0.201, -6.92]) {
    b.box(0x69251f, -2.078, 1.927, z, 0.309, 3.692, 0.228, wood)
    for (const y of [0.305, 3.61]) b.box(brass, -2.078, y, z, 0.344, 0.044, 0.262, metal)
  }
  const shadow = new DeckShade()
  const barX = -1.99,
    barZ = -4.682,
    barYaw = -pi * 0.5
  s.fixture(barX, barZ, barYaw, () => cask(s, shadow))
  // Terrace entrance opposite the seating gap and a separate lobby threshold.
  s.pane(0, 1.992, -0.009, width, 3.683)
  // Individually mounted serif letters in the permanent detail tier
  // leave the glazed transom visible between the strokes.
  b.box(brass, -2.061, 0.103, -1.382, 0.074, 0.062, 2.08, metal)
  bistro(s, 2.587, -1.477, true, 4)
  bistro(s, 3.187, -3.902, false, 2)
  bistro(s, 2.946, -6.012, false, 3)
  // Continuation towards the dining room. The back of the pass is
  // recessed from both the pickup shelf and the timber side mullions.
  cabinet(s, 1.06, floor, -6.643, 1.935, 0.876, 0.567, 4, walnut, bronze)
  b.box(0x3b2920, 1.07, 2.106, -6.946, 2.019, 2.315, 0.077, wood)
  b.box(0x59534e, 1.046, 1.68, -6.891, 1.804, 1.156, 0.051, metal)
  b.box(0xffd097, 1.046, 2.181, -6.768, 1.795, 0.031, 0.308, light)
  for (let i = 0; i < 4; i++) {
    plates(s, 0.42 + 0.304 * i, 0.971, -6.557, 7 - i, ivory)
    abbey(g, 0.512 + 0.266 * i, 2.31, -6.758, i + 2, 1.33)
  }
  for (const y of [2.267, 2.776]) b.box(oak, 1.066, y, -6.724, 2.113, 0.085, 0.447, wood)
  for (const x of [0.111, 2.027]) b.box(stain, x, 2.198, -6.79, 0.109, 2.291, 0.337, wood)
  b.box(0x363636, 1.659, 1.215, -6.658, 0.441, 0.481, 0.342, metal)
  b.box(steel, 1.659, 1.223, -6.472, 0.392, 0.367, 0.052, metal)
  b.box(black, 1.659, 1.237, -6.438, 0.302, 0.105, 0.023)
  b.sign(beerList, 3.103, 2.14, -6.966, 1.04, 1.676)
  frame(b, 3.103, 2.14, -6.934, 1.117, 1.763, 0.046, brass)
  // The chalkboard is set inside the threshold, leaving the lobby lane clear.
  s.fixture(-1.722, -2.284, -pi * 0.609, () => {
    b.box(black, 0, 0.751, 0, 0.673, 1.074, 0.047)
    g.sign(beerList, 0, 0.755, 0.031, 0.609, 0.98)
    frame(b, 0, 0.752, 0.009, 0.682, 1.096, 0.035, oak)
    for (const side of [-1, 1]) {
      b.box(stain, 0.287 * side, 0.535, -0.02, 0.046, 0.882, 0.048, wood)
      b.rod(stain, [0.287 * side, floor, -0.412], [0.287 * side, 1.232, -0.012], 0.02, wood)
    }
  })
  return { shadow, barX, barZ, barYaw }
}
