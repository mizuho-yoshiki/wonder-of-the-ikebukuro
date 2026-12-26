import { pharmacyCorners, pharmacyObstacles } from './shops/drugPlan.ts'
import * as T from 'three'
import { localEye, toEye, reflection } from './westFinish.ts'
import { gateYaw, stationAt, stationOffset, localWest } from './west.ts'
import type { Point } from './bounds.ts'
import type { World } from './world.ts'
import { type Batch, light, metal, print } from './shops/mesh.ts'
import type { Label } from './shops/signs.ts'

// Retain the roof and building position from photograph 5. The grey skin,
// striped glazing and signage follow the March 2024 refit.
// This occupies the lower right of the existing tower atlas.
export const pharmacyLight = 16
const glass = 17,
  satin = 18,
  beacon = 20
const band: Label = [1452, 480, 590, 77]
export type NorthParcel = { id: string; p: Point[]; h: number }
const character: Label = [1452, 565, 238, 238]
const drinks: Label = [1702, 565, 340, 154]
const awning: Label = [1452, 811, 590, 80]
const stationBoard: Label = [1702, 728, 340, 73]
const fascia: Label = [1452, 900, 590, 118]

export function northGraphics(g: CanvasRenderingContext2D) {
  g.save()
  const text = (
    box: Label,
    colour: string,
    words: string,
    size: number,
    background: string,
    font = 'sans-serif',
  ) => {
    const [x, y, width, height] = box
    g.fillStyle = background
    g.fillRect(x, y, width, height)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = colour
    g.font = 'bold ' + size + 'px ' + font
    g.fillText(words, x + width / 2, y + height * 0.52, width - 24)
  }
  text(stationBoard, '#2a1f1c', '池袋駅西口交番', 35, '#989b9b')
  const slate = '#343841'
  text(band, '#ffffff', 'matsukiyo', 67, slate)
  text(awning, '#ffffff', 'マツモトキヨシ', 65, slate)
  text(drinks, '#c52b31', 'KIRIN', 73, '#f2f1e3', 'serif')
  // A yellow chamfered corner, recessed edge and separate raised lettering.
  const [cx, cy] = character
  g.fillStyle = '#171d2c'
  g.fillRect(cx, cy, 238, 238)
  g.fillStyle = '#ffea3c'
  g.beginPath()
  for (const [i, [u, v]] of [
    [6, 6],
    [232, 6],
    [232, 189],
    [214, 232],
    [6, 232],
  ].entries()) {
    if (i) g.lineTo(cx + u, cy + v)
    else g.moveTo(cx + u, cy + v)
  }
  g.fill()
  g.save()
  g.translate(cx + 90, cy + 121)
  g.rotate(-0.245)
  g.lineJoin = 'round'
  g.strokeStyle = '#fff'
  g.lineWidth = 21
  g.font = '1000 185px sans-serif'
  g.strokeText('マ', 0, 0, 154)
  g.fillStyle = '#1e2634'
  g.fillText('マ', 0, 0, 154)
  g.restore()
  g.save()
  g.translate(cx + 178, cy + 133)
  g.rotate(-1.04)
  g.font = 'bold 19px sans-serif'
  g.fillStyle = '#172130'
  g.fillText('matsukiyo', 0, 0, 141)
  g.restore()
  const [x, y, width, height] = fascia
  g.save()
  g.beginPath()
  g.rect(x, y, width, height)
  g.clip()
  g.fillStyle = '#e2eef1'
  g.fillRect(x, y, width, height)
  // Diagonal ribbons continue around the bevel. Advertising art is original.
  for (const [i, colour] of [
    '#efd848',
    '#c24067',
    '#35adc3',
    '#255198',
    '#ffd92a',
    '#42c5ae',
    '#df395d',
    '#f4ce43',
    '#2583b8',
    '#ebbd21',
  ].entries()) {
    const u = x + 14 + i * 63,
      v = y + (i % 3 === 0 ? 43 : i % 3 === 1 ? -63 : -4)
    g.strokeStyle = colour
    g.lineWidth = 3.6
    for (let j = 0; j < 6; j++) {
      g.beginPath()
      g.moveTo(u + j * 5.8, v + 118)
      g.lineTo(u + 45 + j * 5.8, v)
      g.stroke()
    }
  }
  g.restore()
  g.restore()
}

// The coordinates of these PLATEAU edges use the survey datum (west), not
// the shifted shop-interior datum. Positive depth is out towards the street.
function edge(b: Batch, [u, d]: Point, [v, e]: Point) {
  const w = Math.hypot(v - u, e - d),
    angle = Math.atan2(e - d, u - v)
  const point = (a: number, z: number): Point => [
    (u + v) / 2 - stationOffset + a * Math.cos(angle) + z * Math.sin(angle),
    (d + e) / 2 - a * Math.sin(angle) + z * Math.cos(angle),
  ]
  const box = (
    color: number,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    depth: number,
    k = 0,
  ) => {
    const [i, l] = point(x, z)
    b.box(color, i, y, l, width, h, depth, k, angle)
  }
  const sign = (label: Label, x: number, y: number, z: number, width: number, h: number) => {
    const [i, l] = point(x, z)
    b.sign(label, i, y, l, width, h, angle)
  }
  return { w, angle, point, box, sign }
}

function pharmacy(b: Batch, world: World) {
  const corners = pharmacyCorners
  pharmacyObstacles(world)
  for (let j = 0; j < 3; j++) {
    const { w, angle, point, box, sign } = edge(b, corners[j], corners[j + 1])
    if (j) {
      const [cx, cz] = point(0, 0.237)
      world.box(...stationAt(cx, cz), w, 0.64, gateYaw + angle)
    }
    const slate = 0x373d46
    const bays = j === 0 ? 5 : 4
    box(slate, 0, 7.213, 0.151, w + 0.219, 8.277, 0.509, satin)
    for (let i = 1; i < bays + 2; i++) {
      const x = w * (i / (bays + 2) - 0.5)
      box(0x333941, x, 7.785, 0.408, 0.011, 6.98, 0.013, metal)
    }
    for (let j = 1; j <= 8; j++) box(0x30363d, 0, 4.382 + j * 0.77, 0.407, w + 0.1, 0.016, 0.012)
    // Dark projecting fascia, a slender yellow nose and retracted awning.
    box(0x2e343b, 0, 3.586, 0.53, w + 0.269, 0.986, 0.687)
    box(0xfadd0e, 0, 3.179, 0.656, w + 0.302, 0.166, 0.637, light)
    box(0xfff577, 0, 3.12, 0.926, w + 0.302, 0.031, 0.133, light)
    if (j < 2) {
      box(0x222831, 0, 5.604, 0.465, w - 0.093, 2.08, 0.225)
      const [l, t, a, h] = fascia
      sign([l + (j ? 0 : 0.39 * a), t, a * (j ? 0.39 : 0.61), h], 0, 5.6, 0.583, w - 0.159, 1.904)
      for (let i = 0; i <= bays; i++)
        box(0x20242d, (w - 0.129) * (i / bays - 0.5), 5.6, 0.604, 0.058, 2.012, 0.067, metal)
      for (const y of [4.602, 6.591]) box(0x171c21, 0, y, 0.601, w - 0.051, 0.066, 0.098, metal)
      box(0x121419, 0, 4.197, 0.593, w - 0.199, 0.285, 0.374, metal)
      box(0xc6ceca, 0, 4.203, 0.768, w - 0.32, 0.173, 0.164, metal)
      box(0xf8f8e2, 0, 4.096, 0.82, w - 0.36, 0.066, 0.058)
      for (const side of [-1, 1])
        box(0x454954, side * (w / 2 - 0.306), 4.187, 0.729, 0.058, 0.218, 0.214)
    }
    if (!j) {
      box(0x383841, 0.988, 3.649, 0.902, 2.52, 0.544, 0.146)
      sign(awning, 0.988, 3.649, 0.978, 2.468, 0.519)
      sign(band, 3.026, 3.636, 0.88, 1.365, 0.234)
      box(0x333841, -2.217, 8.666, 0.462, 3.056, 0.686, 0.127)
      sign(band, -2.217, 8.68, 0.533, 3.033, 0.689)
      box(0x181c1d, 0.19, 9.136, 0.511, 1.895, 1.913, 0.232, metal)
      sign(character, 0.19, 9.136, 0.633, 1.851, 1.865)
      box(0x3c4349, 2.294, 10.001, 0.427, 1.106, 2.34, 0.054, satin)
      box(0x1a1f24, 2.294, 11.159, 0.472, 1.125, 0.05, 0.064, metal)
      // Three panels set back on a steel frame. The end advertisements
      // stand in for artwork that cannot be read from across the rotary.
      for (const x of [-3.86, -1.46, 1.46, 3.86])
        box(0x686a70, x, 12.89, -0.37, 0.132, 3.29, 0.12, metal)
      box(0x505860, 0, 13.33, -0.19, 8.18, 2.53, 0.245)
      for (const x of [-3.49, -1.125, 1.125, 3.49]) {
        box(0x434447, x, 11.862, 0.14, 0.05, 0.064, 0.782, metal)
        box(0x34383d, x, 11.928, 0.532, 0.301, 0.153, 0.181)
      }
      box(0xadada9, 0, 14.63, -0.17, 8.31, 0.093, 0.427, metal)
      sign(drinks, 0, 13.33, -0.045, 3.36, 2.34)
      for (const s of [-1, 1]) {
        box(s < 0 ? 0xd9ab76 : 0x488a84, s * 2.854, 13.33, -0.037, 2.26, 2.35, 0.074)
        box(0xffe0ad, s * 3.24, 13.38, 0.043, 0.652, 1.98, 0.083)
        box(s < 0 ? 0xcf6943 : 0xf1bc7a, s * 2.32, 13.05, 0.042, 0.805, 1.185, 0.08)
      }
    } else if (j === 2) {
      box(slate, 0.252, 8.589, 0.435, 2.896, 0.587, 0.144)
      sign(band, 0.252, 8.589, 0.52, 2.867, 0.569)
    }
    box(0x2e323a, 0, 11.381, 0.222, w + 0.166, 0.114, 0.56, metal)
  }
}

// a87f4715 is beyond the walkable boundary but forms the dark, rounded
// silhouette behind the taxi queue. Follow its real outline, including the
// short straight bays. The base building remains in the permanent skyline.
function policeBox(b: Batch, parcel: NorthParcel) {
  const outline = parcel.p.map(([x, z]) => localWest(x, z))
  const height = parcel.h - 0.19
  for (let i = 0; i < outline.length; i++) {
    const a = outline[(i + 1) % outline.length],
      c = outline[i]
    const { box, w } = edge(b, a, c)
    const n = Math.ceil(w / 0.204)
    box(0x2a2d32, 0, (height + 3.26) / 2, 0.18, w + 0.105, height - 3.26, 0.219)
    for (let j = 0; j < n; j++) {
      box(
        j % 3 === 0 ? 0x48494b : 0x36383b,
        w * ((j + 0.5) / n - 0.5),
        (height + 3.42) / 2,
        0.332,
        0.052,
        height - 3.02,
        0.123,
      )
    }
    box(0xb6b6b3, 0, 3.18, 0.268, w + 0.204, 0.196, 0.251, metal)
    const front = (a[0] + c[0]) / 2 > -42.8
    box(front ? 0x365055 : 0x77797b, 0, 1.43, 0.105, w + 0.072, 3.24, 0.18, front ? glass : 0)
    box(0x707982, 0, height - 0.13, 0.352, w + 0.098, 0.047, 0.1, metal)
    box(0x26262a, 0, 3.34, 0.316, w + 0.096, 0.083, 0.186)
    if (front) box(0xadb1b4, 0, 1.019, 0.218, w + 0.114, 0.036, 0.083, metal)
    if (front) {
      box(0xacaeaa, 0, 2.64, 0.254, w + 0.09, 0.694, 0.117)
      box(0x939b9e, -w * 0.46, 1.121, 0.254, 0.079, 2.4, 0.095, metal)
      box(0x64737a, 0, 0.164, 0.247, w + 0.11, 0.365, 0.071)
    }
  }
  const front = edge(b, [-42.36, 30.3], [-42.45, 34.19])
  policeEntrance(b)
  front.sign(stationBoard, 0, 2.65, 0.438, 3.41, 0.55)
}
export function northFront(b: Batch, world: World, parcels: NorthParcel[]) {
  const police = parcels.find((row) => row.id.slice(5, 13) === 'a87f4715')
  if (police) policeBox(b, police)
  // Tag only the shop's luminous surfaces after baking their normal tints.
  // The police sign and the three adjacent door lights have separate hours.
  const start = b.surface.length
  pharmacy(b, world)
  for (let i = start; i < b.surface.length; i++) {
    if (b.surface[i] === print || b.surface[i] === light) b.surface[i] = pharmacyLight
  }
  // b6f8076a, the much lower row in the gap to the station. Avoid assigning
  // a current tenant from the coloured vertical signs in the old photograph.
  const shopEdges: [Point, Point][] = [
    [
      [-34.91, -1.79],
      [-35.24, 1.1],
    ],
    [
      [-34.7, -4.75],
      [-34.8, -1.75],
    ],
    [
      [-35.4, -8.28],
      [-34.9, -4.86],
    ],
  ]
  for (const [i, ends] of shopEdges.entries()) {
    const { w, box, point, angle } = edge(b, ...ends)
    if (!i) world.box(...stationAt(...point(0, 0.168)), w + 0.13, 0.335, gateYaw + angle)
    const colour = [0xcd2420, 0xe1a822, 0x7b4133][i]
    box(0x292429, 0, 2.61, 0.113, w + 0.19, 5.29, 0.168)
    box(colour, 0, 4.35, 0.268, w + 0.08, 2.83, 0.211)
    box(0xffe1a7, 0, 2.88, 0.435, w + 0.24, 0.267, 0.62, light)
    for (const s of [-1, 1]) {
      box(0xd3b084, s * w * 0.418, 1.372, 0.252, 0.085, 2.647, 0.135)
      box(0x4c4b4a, s * w * 0.229, 6.331, 0.169, w * 0.438, 0.847, 0.178, glass)
    }
    for (const side of [-1, 1]) {
      const x = side * w * 0.23
      box(0x435253, x, 1.288, 0.218, w * 0.386, 2.354, 0.053, glass)
      box(0xe8d6ae, x, 1.724, 0.27, w * 0.274, 0.541, 0.048)
      box(colour, x, 1.909, 0.31, w * 0.282, 0.133, 0.036)
      box(0xae9e83, x, 1.184, 0.276, w * 0.375, 0.057, 0.061, metal)
      box(0xf8cf7a, x, 2.456, 0.327, w * 0.251, 0.053, 0.157, light)
    }
    // Stepped lightboxes and an upper row of recessed casements.
    for (let j = 0; j < 4; j++) {
      box(0x707078, (j / 3 - 0.5) * (w - 0.13), 6.329, 0.267, 0.075, 0.93, 0.121, metal)
      box(0xd6bb84, (j / 3 - 0.5) * w * 0.575, 3.89, 0.436, 0.33, j % 2 ? 0.41 : 0.31, 0.044)
    }
    box(0x342f29, 0, 5.712, 0.185, w + 0.074, 0.152, 0.516)
    box(0x232529, w * 0.39, 4.281, 0.365, 0.428, 3.111, 0.232)
    box(colour, w * 0.39, 4.281, 0.528, 0.362, 3.013, 0.164)
    for (let j = 0; j < 4; j++)
      box(0xf9e6d1, w * 0.39, 4.814 - 0.299 * j, 0.621, 0.23, 0.202, 0.043)
    box(0xf1e9df, 0, 4.93, 0.391, w * 0.793, 0.203, 0.056)
    box(0x563932, 0, 3.949, 0.385, w * 0.786, 0.817, 0.076)
  }
  // 8c03c004, the silver corner with a warm parapet to the left.
  const neighbours: [Point, Point][] = [
    [
      [-45.52, 18.03],
      [-49.03, 19.72],
    ],
    [
      [-49.26, 10.26],
      [-45.52, 18.03],
    ],
  ]
  for (const [i, ends] of neighbours.entries()) {
    const { w, box } = edge(b, ...ends)
    box(0xd4d4d1, 0, 7.868, 0.11, w + 0.065, 15.939, 0.197)
    box(0xe18655, 0, 14.24, 0.253, w + 0.184, 3.25, 0.252)
    box(0x35343b, 0, 1.55, 0.25, w, 3.13, 0.177, glass)
    const panes = i ? 5 : 3
    for (let j = 0; j <= panes; j++)
      box(0x7f8082, (j / panes - 0.5) * (w - 0.14), 1.29, 0.388, 0.083, 2.58, 0.128, metal)
    for (const j of [-1, 1]) {
      box(0x22282d, j * w * 0.285, 1.336, 0.395, w * 0.192, 1.12, 0.108)
      box(0xd1d2c9, j * w * 0.285, 1.277, 0.471, w * 0.152, 0.84, 0.042)
      box(0x2d717f, j * w * 0.285, 1.521, 0.511, w * 0.147, 0.214, 0.051)
    }
    for (const y of [3.91, 6.63, 9.65, 11.88, 14.92]) {
      box(0x38424b, 0, y, 0.398, w - 0.479, y > 14 ? 0.58 : 1.08, 0.106, glass)
      for (let j = 1; j < (i ? 6 : 3); j++)
        box(0x9da6aa, (j / (i ? 6 : 3) - 0.5) * (w - 0.48), y, 0.464, 0.058, 1.139, 0.066)
    }
    box(0xc3402c, 0.224, 9.72, 0.566, 1.69, 1.741, 0.251)
    box(0x337a94, 0, 2.668, 0.42, w, 0.438, 0.736)
  }
}

// Street-level details visible from inside the northern boundary. All of
// this forecourt is outside the walking area. No new pedestrian barriers.
function policeEntrance(b: Batch) {
  const face = edge(b, [-42.36, 30.3], [-42.45, 34.19])
  const { box, point } = face
  // A low concrete apron separates the tyres and cone bases from the road.
  box(0x8b8783, 0.24, -0.023, 0.59, 6.94, 0.098, 2.38)
  for (let i = 0; i < 7; i++) box(0xb1ada5, -2.73 + 0.992 * i, 0.02, 1.793, 0.979, 0.063, 0.178)
  box(0x111f23, -0.321, 1.109, 0.379, 1.112, 2.295, 0.076, glass)
  box(0x252627, -0.321, 0.062, 0.515, 1.2, 0.126, 0.358)
  for (const side of [-1, 1])
    box(0x8a9698, -0.321 + side * 0.554, 1.131, 0.437, 0.056, 2.264, 0.102, metal)
  box(0x354446, 0.982, 1.443, 0.346, 1.018, 1.32, 0.101)
  for (let j = 0; j < 6; j++) {
    const x = 0.697 + (j % 3) * 0.278,
      y = 1.657 - 0.39 * Math.floor(j / 3)
    box(j % 3 === 0 ? 0xadb4ad : 0x788990, x, y, 0.415, 0.226, 0.314, 0.036)
    box(j % 2 ? 0x405667 : 0x985f4d, x, y + 0.063, 0.445, 0.134, 0.081, 0.01)
  }
  for (const s of [-1, 1]) {
    box(0x7d888b, s * 1.812, 2.657, 0.398, 0.242, 0.493, 0.177, metal)
    box(0xd23424, s * 1.812, 2.666, 0.527, 0.157, 0.455, 0.121, beacon)
  }
  // The darker service bay is around the turn from the public counter.
  const side = edge(b, [-44.24, 26.29], [-42.94, 27.43])
  side.box(0x918c88, 0, -0.026, 0.566, 3.493, 0.099, 2.12)
  side.box(0x28262a, 0, 1.326, 0.346, 1.855, 2.679, 0.198)
  side.box(0x48484d, -0.26, 1.106, 0.478, 1.062, 2.217, 0.08)
  side.box(0x27262a, 0.513, 1.659, 0.483, 0.427, 0.517, 0.141)
  for (let j = 0; j < 5; j++) side.box(0x858787, 0.513, 1.5 + j * 0.077, 0.568, 0.426, 0.019, 0.046)
  side.box(0x959692, 0, 2.829, 0.494, 2.284, 0.273, 0.616, metal)
  for (let j = 0; j < 4; j++) {
    const [x, z] = side.point(-0.581 + j * 0.537, 1.003 + 0.082 * (j % 2))
    b.box(0x57332f, x, 0.044, z, 0.364, 0.078, 0.364, 0, side.angle)
    b.pot(0xc93520, x, 0.355, z, 0.153, 0.58, 0.161, 0, 7)
  }
  // Narrow parked bicycles in profile. The front wheel turns away from
  // the facade, leaving the central entrance clear.
  const tyre = new T.RingGeometry(0.284, 0.319, b.mobile ? 12 : 18)
  for (const s of [-1, 1]) {
    const yaw = face.angle + s * 0.234,
      frame = s === 1 ? 0xb7bdbc : 0x28312f
    const [u, d] = point(s * 1.863, 1.133)
    const at = (x: number, y: number, z = 0): [number, number, number] => [
      u + x * Math.cos(yaw) + z * Math.sin(yaw),
      y + 0.016,
      d - x * Math.sin(yaw) + z * Math.cos(yaw),
    ]
    for (const x of [-0.51, 0.51]) {
      b.add(tyre, 0x1b1b22, at(x, 0.329), [1, 1, 1], 0, [0, yaw, 0])
      b.rod(frame, at(x, 0.329), at(x * 0.684, 0.738), 0.022)
      b.rod(frame, at(x, 0.329), at(-0.12, 0.277), 0.016)
    }
    b.rod(frame, at(-0.12, 0.277), at(-0.305, 0.89), 0.023)
    b.rod(frame, at(-0.12, 0.277), at(0.309, 0.657), 0.024)
    b.rod(0xadb2af, at(0.348, 0.724), at(0.31, 0.986), 0.018)
    b.rod(0x1e252b, at(0.31, 0.992, -0.224), at(0.31, 0.992, 0.224), 0.026)
    b.box(0x1f2126, ...at(-0.305, 0.903), 0.292, 0.087, 0.137, 0, yaw)
  }
}

// The street uses the same atlas as the tower. A separate, small shader
// avoids applying the station's indoor stair and canopy lights here.
export function northMaterial(w: World, map: T.Texture) {
  const m = new T.MeshBasicMaterial({ map, vertexColors: true })
  const dusk = { value: 0 },
    shop = { value: 1 },
    wet = { value: 0 }
  w.tick(() => {
    dusk.value = w.illumination
    wet.value = w.wetness
    shop.value = w.business.light('matsukiyo')
  })
  m.customProgramCacheKey = () => 'north/windows'
  m.onBeforeCompile = (p) => {
    Object.assign(p.uniforms, { dusk, wet, shop })
    p.vertexShader =
      toEye +
      'attribute float surface;varying vec4 st;\n' +
      p.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nst=vec4(position,surface);' + localEye,
      )
    p.fragmentShader =
      toEye +
      reflection +
      'uniform float dusk,shop,wet;varying vec4 st;\n' +
      p.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 a=st.xyz;
      float k=st.w;
      vec3 viewDir=normalize(toEye);
      vec3 px=fwidth(a);
      vec3 base=mix(vec3(1.04,1.045,1.05),vec3(.15,.17,.227),dusk);
      float shade=.948+.043*sin(a.z*3.8)*cos(a.y*.612);
      shade*=.77+.23*smoothstep(.0,.83,a.y);
      if(abs(k-${satin}.)<.1){
        float sky=smoothstep(4.,10.,a.y-3.3*viewDir.y);
        float grain=.56+.36*sin(a.z*2.76+5.*viewDir.z);
        float seam=abs(fract(a.y*1.674)-.5);
        float cut=(1.-smoothstep(.001,.011+px.y*.84,seam))*(1.-smoothstep(.05,.195,px.y));
        shade*=.83+.14*sky+.062*grain-.17*cut;
        diffuseColor.rgb+=vec3(.04,.05,.068)*sky;
      }else if(abs(k-${glass}.)<.1){
        vec2 reflected=vec2(a.z-a.x,a.y)-vec2(viewDir.z+viewDir.x*.28,viewDir.y)*18.;
        float street=streetLight(reflected,vec2(px.x+px.z,px.y)*1.7);
        float sky=smoothstep(.28,4.,a.y-6.*viewDir.y);
        float band=.5+.5*cos(a.z*2.1-a.x*1.73);
        shade*=.63+.47*sky+.166*band;
        diffuseColor.rgb+=vec3(.042,.081,.105)*(.42+.58*sky)*street*(1.+.3*wet);
        diffuseColor.rgb+=vec3(.20,.168,.082)*max(street-1.,0.)*dusk;
      }else if(abs(k-${metal}.)<.1){
        shade*=.85+.25*sin(a.y*11.+viewDir.z*13.);
      }else if(abs(k-${beacon}.)<.1){
        base=vec3(1.2+.65*dusk,.71,.61);
      }else if(abs(k-${pharmacyLight}.)<.1){
        base=vec3(1.11)*(1.-dusk*(1.-shop)*.87);
      }else if(abs(k-${light}.)<.1 || abs(k-${print}.)<.1){
        base=vec3(1.09,1.055,.954);
      }
      diffuseColor.rgb*=base*shade;
      `,
      )
  }
  return m
}
