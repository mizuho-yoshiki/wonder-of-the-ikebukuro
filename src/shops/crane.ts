import * as T from 'three'
import { type Store, type Batch, type V, metal, light, satin, enamel, backlit } from './mesh.ts'
import { arcadeArt as art, campaign } from './prizeArt.ts'
import { consolePair } from './gameConsole.ts'
import { plushPrize, feltPad } from './prizes.ts'

const ivory = 0xfdf9f3,
  steel = 0xc9c6c3,
  graphite = 0x49424d,
  dark = 0x231f28,
  cherry = 0xe82852

// The local x axis runs along the case, +z faces the player. A single
// moving head uses the very same pivots as the parked ones.
export function craneHead(b: Batch, x: number, y: number, z: number, trim: number) {
  const n = b.mobile ? 10 : 16
  b.pot(steel, x, y + 0.054, z, 0.069, 0.052, 0.81, metal, n)
  b.pot(ivory, x, y + 0.002, z, 0.106, 0.101, 1.027, satin, n)
  b.pot(trim, x, y - 0.009, z, 0.108, 0.034, 1, satin, n)
  b.pot(graphite, x, y - 0.055, z, 0.094, 0.021, 1, metal, n)
  b.rod(ivory, [x, y + 0.001, z + 0.088], [x, y + 0.001, z + 0.111], 0.061, satin, n)
  b.rod(trim, [x, y + 0.001, z + 0.112], [x, y + 0.001, z + 0.117], 0.044, light, n)
  b.rod(ivory, [x, y + 0.001, z + 0.117], [x, y + 0.001, z + 0.12], 0.026, satin, n)
  for (const side of [-1, 1]) {
    const pivot: V = [x + side * 0.156, y - 0.132, z]
    const foot: V = [x + side * 0.111, y - 0.246, z]
    b.rod(steel, [x + side * 0.078, y - 0.037, z], pivot, 0.014, metal, 7)
    b.rod(steel, pivot, foot, 0.012, metal, 7)
    b.rod(graphite, [pivot[0], pivot[1], z - 0.021], [pivot[0], pivot[1], z + 0.021], 0.023, metal, 7)
    b.box(0xe9be89, x + side * 0.092, y - 0.25, z, 0.059, 0.015, 0.046, satin, 0, 0, -side * 0.11)
  }
}

// The cable is scaled along its length only. It ends inside the collar at
// the lower end and the stationary rail at the upper end of the stroke.
export function slideTube(b: Batch) {
  b.pot(steel, 0, 0.5, 0, 0.019, 1, 1, metal)
  const coil = new T.CatmullRomCurve3(
    Array.from(
      { length: 33 },
      (_, i) =>
        new T.Vector3(0.034 * Math.cos(i * Math.PI * 0.5), i / 32, 0.034 * Math.sin(i * Math.PI * 0.5)),
    ),
  )
  b.add(new T.TubeGeometry(coil, b.mobile ? 40 : 64, 0.006, 4), graphite, [0, 0, 0], [1, 1, 1], satin)
}

function rails(s: Store, active: boolean, trim: number, index: number) {
  const { base: b, goods: g, small: f } = s
  for (const z of [-0.261, 0.211]) {
    b.rod(steel, [-0.819, 1.982, z], [0.819, 1.982, z], 0.018, metal, 9)
    g.box(graphite, 0, 2.011, z, 1.64, 0.021, 0.058, metal)
  }
  // A carriage for both sets of buttons. In bay 2 the right head
  // travels to the centre toy while the left one stays behind.
  const anchors = active?[-.449]:[-.443,.427]
  for (const [i, x] of anchors.entries()) {
    const z = !active && (i + index) % 2 ? 0.211 : -0.261
    const y = 1.851 - 0.011 * ((i + index) % 3)
    g.box(graphite, x, 1.978, z, 0.136, 0.062, 0.143, metal)
    g.rod(steel, [x, y, z], [x, 1.966, z], 0.018, metal, 8)
    if (!f.mobile) {
      let start: V = [x + 0.033, y, z]
      for (let j = 1; j <= 12; j++) {
        const end: V = [
          x + 0.033 * Math.cos(j * 1.57),
          y + ((1.95 - y) * j) / 12,
          z + 0.033 * Math.sin(j * 1.57),
        ]
        f.rod(graphite, start, end, 0.005, satin, 5)
        start = end
      }
    }
    craneHead(g, x, y, z, trim)
  }
}

// Both soft-toy chutes and both carton bridges drop directly above
// their own lower hatch. There is no turn round a central divider.
export const pockets=[-.415,.415] as const
export const softCabinet=(index:number)=>[0,1,5,7].includes(index)
function deck(
  s: Store,
  index: number,
  color: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  finish: number,
) {
  const radius=softCabinet(index)?.202:.227
  const spans=pockets.map(x=>[x-radius,x+radius])
  let edge=-w/2
  for (const [lo,hi] of spans){
    baffle(edge,lo,z-d/2,z+d/2)
    baffle(lo,hi,z-d/2,-.045)
    baffle(lo,hi,.302,z+d/2)
    edge=hi
  }
  baffle(edge,w/2,z-d/2,z+d/2)
  function baffle(left:number,right:number,back:number,front:number){
    s.base.box(color, (left + right) * 0.5, y, (back + front) * 0.5, right - left, h, front - back, finish)
  }
}
function enclosure(s: Store, trim: number, index: number, active: boolean) {
  const { base: b, goods: g, small: f } = s
  // Levelling pads, a recessed plinth and the enamelled cabinet.
  b.box(0x706f73, 0, 0.102, -0.059, 1.559, 0.103, 0.933, metal)
  b.box(0x423839, 0, 0.094, 0.411, 1.553, 0.082, 0.009)
  for (const side of [-1, 1]) {
    // Slim vent in the kick plate and visible levelling feet near the aisle.
    for (let j = 0; j < 4; j++) f.box(graphite, side * 0.446, 0.067 + j * 0.016, 0.418, 0.364, 0.006, 0.006)
    b.box(dark, side * 0.708, 0.028, 0.387, 0.116, 0.056, 0.096)
    g.box(steel, side * 0.708, 0.047, 0.419, 0.095, 0.018, 0.046, metal)
  }
  // The rear return, sill and piers leave two clear 510 × 282 mm mouths.
  // The two pairs of guide walls and the return ramps come from Blender.
  b.box(ivory, 0, 0.428, -0.313, 1.699, 0.637, 0.512, satin)
  b.box(ivory, 0, 0.19225, 0.174, 1.699, 0.1655, 0.462, satin)
  for (const x of [-0.75975, 0.75975]) {
    b.box(ivory, x, 0.429, 0.174, 0.1795, 0.308, 0.462, satin)
    b.box(ivory, Math.sign(x) * 0.82475, 0.66475, 0.174, 0.0495, 0.1635, 0.462, satin)
  }
  for (const x of [-0.132, 0.132]) b.box(ivory, x, 0.429, 0.174, 0.056, 0.308, 0.462, satin)
  b.box(ivory, 0, 0.51075, 0.354, 0.2079, 0.4715, 0.102, satin)
  // Above the flap, keep only the front panel, avoiding the falling prize.
  for (const x of [-0.415, 0.415]) b.box(ivory, x, 0.65175, 0.36, 0.51, 0.1895, 0.09, satin)
  deck(s, index, 0x908989, 0.773, -0.081, 1.707, 0.053, 1.002, metal)
  deck(s, index, 0xf2e7dc, 0.859, -0.076, 1.701, 0.133, 0.989, satin)
  b.box(trim, 0, 0.823, 0.423, 1.644, 0.021, 0.014, satin)
  for (const side of [-1, 1]) {
    for (const z of [-0.446, 0.297]) {
      g.pot(0x443b43, side * 0.712, 0.042, z, 0.052, 0.084, 1.115, metal, 8)
      g.box(steel, side * 0.712, 0.073, z, 0.118, 0.038, 0.129, metal)
    }
    b.box(0xf4ebdb, side * 0.839, 1.493, -0.551, 0.048, 1.182, 0.053, satin)
    b.box(ivory, side * 0.832, 1.438, 0.416, 0.052, 1.269, 0.05, satin)
    g.box(steel, side * 0.826, 1.454, 0.443, 0.021, 1.195, 0.014, metal)
    b.box(0xfffbec, side * 0.794, 1.449, 0.367, 0.019, 1.183, 0.028, light)
    for (const y of [0.876, 1.891]) {
      g.box(steel, side * 0.779, y, 0.435, 0.08, 0.043, 0.021, metal)
      f.box(graphite, side * 0.759, y, 0.448, 0.008, 0.027, 0.005)
    }
    s.casePane(side * 0.831, 1.465, -0.069, 0.943, 1.129, (side * Math.PI) / 2)
    g.box(trim, 0.855 * side, 0.39, -0.052, 0.021, 0.295, 0.856, satin)
    g.sign(art.milk, 0.868 * side, 0.393, -0.04, 0.761, 0.141, (side * Math.PI) / 2)
  }
  b.box(0xe2d7d9, 0, 1.492, -0.558, 1.651, 1.171, 0.052, satin)
  b.box(0xf8f0ea, 0, 2.121, -0.052, 1.725, 0.235, 1.054, satin)
  const pale = index === 2 || index === 5
  b.box(trim, 0, 2.095, 0.485, 1.685, 0.205, 0.035, satin)
  b.sign(pale ? art.milk : art.red, 0, 2.098, 0.504, 1.623, 0.173, 0, 0, backlit)
  b.box(0xffebcd, 0, 1.992, 0.408, 1.607, 0.018, 0.102, light)
  b.box(0xfff9f0, 0, 1.993, -0.396, 1.572, 0.016, 0.058, light)
  b.box(steel, 0, 2.241, -0.05, 1.698, 0.023, 1.008, metal)
  // Two hinged access panes and their clips. Strips run inside the glass.
  for (const side of [-1, 1]) {
    s.casePane(side * 0.4, 1.465, 0.421, 0.797, 1.065)
    g.box(steel, side * 0.008, 1.469, 0.422, 0.008, 1.039, 0.011, metal)
    g.box(steel, side * 0.039, 0.971, 0.435, 0.052, 0.079, 0.021, metal)
    g.box(0x4c4750, side * 0.039, 0.971, 0.447, 0.009, 0.03, 0.01)
  }
  rails(s, active, trim, index)
  consolePair(s, trim, index)
}

function placards(s: Store, index: number, theme: number) {
  const { goods: g, small: f } = s
  const flip = index % 2 ? 1 : -1
  // Folded point of sale cloth, clipped to the rail of the machine.
  const u = flip * (0.378 + (index % 3) * 0.078)
  g.box(steel, u, 2.347, 0.224, 0.019, 0.201, 0.03, metal)
  g.box(index % 3 === 0 ? cherry : ivory, u, 2.518, 0.241, 0.549, 0.351, 0.012, satin)
  g.sign(index % 3 === 0 ? art.ticket : campaign(theme), u, 2.518, 0.249, 0.528, 0.335)
  f.box(0xcabdb4, u, 2.347, 0.248, 0.561, 0.016, 0.019, metal)
  if (index % 3 !== 1) {
    const x = -0.685 * flip
    f.box(steel, x, 1.986, 0.482, 0.018, 0.123, 0.043, metal)
    g.box(ivory, x, 1.815, 0.489, 0.198, 0.21, 0.025, satin)
    g.sign(index % 2 ? art.pay : art.price, x, 1.816, 0.503, 0.188, 0.199)
  }
  // Flags on a projecting clamp are legible lengthwise down the aisle.
  // Keep them inside the outside edge of the control deck (0.767).
  if ([0, 2, 5, 7].includes(index)) {
    const post = index < 4 ? -0.817 : 0.817
    const sign = index === 0 || index === 5 ? art.pay : art.ticket
    g.box(steel, post, 1.873, 0.579, 0.018, 0.018, 0.288, metal)
    g.box(graphite, post, 1.873, 0.451, 0.066, 0.052, 0.049, metal)
    for (const z of [0.518, 0.682]) f.box(steel, post, 1.852, z, 0.016, 0.051, 0.022, metal)
    g.box(cherry, post, 1.723, 0.599, 0.009, 0.237, 0.237, satin)
    for (const side of [-1, 1])
      g.sign(sign, post + side * 0.006, 1.723, 0.599, 0.231, 0.231, side * Math.PI * 0.5)
  }
  const x = 0.576 * flip
  f.box(ivory, x, 1.042, 0.433, 0.248, 0.149, 0.008, satin)
  f.sign(art.caution, x, 1.042, 0.439, 0.238, 0.143)
  for (let j = 0; j < 2; j++) {
    const x = (j - 0.5) * 0.78
    g.sign(campaign(theme), x, 1.547, -0.527, 0.742, 0.517)
  }
  // Two narrow prizes carry a paper card in the side return, readable on
  // approach. Do not repeat it on every machine or over the clear opening.
  if (index === 0 || index === 4) {
    const side = index === 0 ? -1 : 1
    g.box(ivory, 0.837 * side, 1.462, -0.23, 0.012, 0.55, 0.412, satin)
    g.sign(
      index === 0 ? art.promo : art.ticket,
      0.846 * side,
      1.462,
      -0.23,
      0.401,
      0.536,
      (side * Math.PI) / 2,
    )
  }
}

// Candy and sample cartons on a bridge pair. Front boxes bear directly on
// the parallel rods. A gap separates the bridge from the display stack.
function bridge(s: Store, index: number, theme: number) {
  const { base: b, goods: g, small: f } = s
  deck(s,index,0x4c383c,0.928,-.031,1.597,.007,.834,satin)
  for (const x of [-.415,.415]) {
    for (const side of [-1,1]){
      b.box(0x544049,x+.225*side,.724,.128,.004,.402,.342,satin)
      b.box(0x372930,x,.744,.128+.17*side,.448,.362,.004,satin)
    }
  }
  for (const z of [-0.028, 0.226]) {
    g.rod(index % 2 ? cherry : 0x319995, [-0.815, 0.986, z], [0.815, 0.986, z], 0.017, satin, 9)
    for (const x of [-0.77, 0.77]) g.box(steel, x, 0.968, z, 0.052, 0.091, 0.056, metal)
  }
  b.box(0xf5d3c3, 0, 0.981, -0.374, 1.566, 0.112, 0.293, satin)
  function parcel(x: number, y: number, z: number, w: number, h: number, d: number, t: number) {
    const tint = [0xcc7146, 0xd9305f, 0x5a88c0, 0xffdd66][theme]
    s.fixture(x, z, t, () => {
      g.box(tint, 0, y + h / 2, 0, w, h, d, enamel)
      for (const side of [-1, 1]) {
        g.sign(
          campaign(theme),
          0,
          y + h / 2,
          side * (d / 2 + 0.001),
          w - 0.008,
          h - 0.009,
          side < 0 ? Math.PI : 0,
        )
        f.sign(
          campaign(theme),
          side * (w / 2 + 0.001),
          y + h / 2,
          0,
          d - 0.01,
          h - 0.012,
          (side * Math.PI) / 2,
        )
        f.box(ivory, 0, y + h * 0.962, (side * d) / 2, w, 0.009, 0.003, satin)
      }
      g.sign(campaign(theme), 0, y + h + 0.001, 0, w - 0.011, d - 0.011, 0, -Math.PI / 2)
    })
  }
  for (const scale of [-1, 1]) {
    parcel(
      0.415 * scale,
      1.003,
      0.099,
      index % 2 ? 0.272 : 0.298,
      index % 2 ? 0.197 : 0.174,
      0.332,
      scale * ((index % 3) - 1) * 0.137,
    )
    g.box(steel, 0.402 * scale, 0.953, -0.074, 0.231, 0.054, 0.056, metal)
  }
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.368
    for (let k = 0; k < 2; k++) parcel(x, 1.037 + k * 0.221, -0.365, 0.351, 0.221, 0.227, 0)
  }
}

function softPrizes(s: Store, style: number, index: number, active: boolean) {
  const { base: b, goods: g } = s
  const top = 0.956
  deck(s, index, feltPad, top - 0.017, -0.052, 1.601, 0.034, 0.932, satin)
  b.box(feltPad,0,1.0135,-.31,1.601,.115,.41,satin)
  g.box(0xe491a6, 0, top + 0.029, 0.388, 1.571, 0.058, 0.024, satin)
  for (const x of pockets) {
    for (const side of [-1,1]) {
      b.box(0x665368,x+side*.2,.74,.128,.004,.441,.343,satin)
      b.box(side<0?0x503a50:0x97707c,x,.767,.128+side*.171,.4,.379,.004,satin)
      g.box(0xdaced1,x+.206*side,top+.029,.128,.009,.061,.356,satin)
      g.box(0xdaced1,x,top+.029,.128+.178*side,.405,.061,.008,satin)
    }
  }
  // A smaller centre prize can be lifted from the clear strip between
  // the two drops. Its ears stay clear of the tips on the moving head.
  plushPrize(s,[0,top,.114],active?-.21:.219,active?.69:.896,style,index%2,.071)
  const rear = index===0 ? [-.451,-.048,.424]:[-.49,-.06,.421]
  for (const [k, u] of rear.entries()) {
    const size = style === 2 ? .718 : .767+.061*s.random()
    plushPrize(
      s,
      [u, 1.071, -0.317],
      k === 1 ? -0.442 : 0.32,
      size,
      style,
      (k + 2) % 4,
      (s.random() - 0.5) * 0.41,
    )
  }
}

export function craneCabinet(s: Store, i: number, j: number) {
  const index = i * 4 + j
  const active = !i && j === 1
  const trim = [cherry, 0xf46e92, 0x16a1ae, 0xb52949][(index + i) % 4]
  const theme = [0, 1, 3, 2, 3, 2, 0, 1][index]
  enclosure(s, trim, index, active)
  placards(s, index, theme)
  if (softCabinet(index)) softPrizes(s, theme, index, active)
  else bridge(s, index, theme)
}
