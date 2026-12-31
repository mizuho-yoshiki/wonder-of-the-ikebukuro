import * as T from 'three'
import { lanternBrackets, lanternReach } from './avenuePlan.ts'
import type { World } from './world'
import type { Point } from './bounds.ts'
import { finish } from './fixtures.ts'
import { elevation } from './pavement.ts'
import { Batch, light, metal, wood, streetLens, type V } from './shops/mesh.ts'
import { shrub } from './squareGarden.ts'

// Shelter bldg_902e01a2, measured from the centre pier along the front
// edge. The ribs, lettering and bench are interpretations of local fittings.
export const stopOrigin: Point = [10.80159, -67.9401]
export const stopYaw = -Math.atan2(0.08, 5.19)
export const northTrees: Point[] = [
  [-18.04, -68.73],
  [-10.81, -68.52],
  [-2.52, -68.38],
  [4.9, -68.36],
  [23.08, -68.29],
  [29.66, -68.3],
]
function streetArt() {
  const sheet = document.createElement('canvas')
  sheet.width = 1024
  sheet.height = 512
  const c = sheet.getContext('2d')!
  const box = (x: number, y: number, w: number, h: number, colour: string) => {
    c.fillStyle = colour
    c.fillRect(x, y, w, h)
  }
  const text = (t: string, x: number, y: number, f: number, colour: string, width: number) => {
    c.font = 'bold ' + f + 'px sans-serif'
    c.fillStyle = colour
    c.fillText(t, x, y, width)
  }
  const ink = '#192835',
    cream = '#faf8ed',
    green = '#23634f'
  box(0, 0, 1024, 512, '#fff')
  box(0, 0, 784, 105, green)
  text('池袋駅西口', 26, 70, 53, cream, 330)
  text('Ikebukuro Sta.   West Exit', 335, 64, 26, cream, 395)
  box(0, 120, 338, 390, cream)
  text('周辺地図', 15, 153, 20, ink, 210)
  box(14, 166, 306, 3, green)
  const streets = ['西口公園', '東京芸術劇場', '池袋駅', '東武', 'バス通り']
  box(15, 180, 305, 195, '#e1dddc')
  box(20, 272, 114, 92, '#b3d5a0')
  for (let i = 0; i < 3; i++) {
    box(21, 206 + i * 48, 282, 10, '#fff')
    box(72 + i * 79, 184, 11, 184, '#fff')
  }
  box(153, 207, 8, 130, green)
  box(153, 207, 134, 8, green)
  box(238, 189, 49, 122, '#b0c6d2')
  text('駅', 252, 254, 21, ink, 27)
  text('西口公園', 34, 324, 19, ink, 98)
  box(92, 196, 19, 19, '#ae3731')
  text('現在地', 75, 238, 17, ink, 60)
  text('N ↑', 27, 201, 16, ink, 35)
  for (let j = 0; j < 5; j++) {
    const u = 16 + (j % 2) * 164,
      y = 401 + Math.floor(j / 2) * 41
    box(u, y - 16, 13, 13, j % 2 ? green : '#35658c')
    text(streets[j], u + 20, y, 16, ink, 126)
  }
  box(341, 122, 387, 390, cream)
  // Keep the centre white: Batch samples blank at 484..508, 256..280.
  // This is an orientation sign, not a timetable for real bus services.
  box(350, 137, 368, 48, green)
  text('西口周辺のご案内', 376, 171, 26, cream, 328)
  text('WEST EXIT   /   AREA GUIDE', 373, 218, 19, ink, 337)
  for (const [i, t] of ['東京芸術劇場', '池袋西口公園', '池袋駅 西口（中央）'].entries()) {
    const y = 307 + i * 47
    box(354, y, 360, 42, i % 2 ? '#dfe8e1' : '#dae3ec')
    text(i === 2 ? '東' : i === 1 ? '南' : '南西', 371, y + 30, 21, green, 49)
    text(t, 441, y + 30, 22, ink, 260)
  }
  box(353, 465, 362, 31, '#784f36')
  text('この案内図はゲーム用の略図です', 367, 488, 17, cream, 331)
  box(752, 125, 255, 163, '#eed663')
  text('自転車は', 771, 173, 31, ink, 216)
  text('押して通行', 772, 214, 36, '#913a2a', 225)
  text('歩行者にご注意ください', 767, 265, 20, ink, 222)
  box(792, 0, 228, 103, cream)
  text('路線バスを除く', 796, 65, 35, ink, 218)
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

const steel = 0x5f605e,
  brow = 0x524337
function waiting(w: World, tex: T.CanvasTexture) {
  const b = new Batch(0, w.mobile),
    box = b.box.bind(b)
  const [x, z] = stopOrigin
  const base = elevation(x, z)
  const part = (u: number, width: number, depth: number) => {
    w.box(x + u * Math.cos(stopYaw), z - u * Math.sin(stopYaw), width, depth, stopYaw)
  }
  // Attach to the existing three load-bearing posts. Base of the canopy
  // is at 2.85 in world coordinates, pavement rises about 20cm here.
  const y = 2.85 - base
  for (let i = -4; i <= 4; i++) {
    box(0x9ea09a, i * 0.55, y - 0.038, 0, 0.042, 0.078, 1.65, metal)
  }
  for (const u of [-2.195, 0, 2.195]) {
    box(0x494d4b, u, 0.147, 0, 0.237, 0.31, 0.246)
    box(0xa9aca5, u, 0.313, 0, 0.187, 0.04, 0.194, metal)
    box(steel, u, y - 0.14, 0, 0.214, 0.22, 1.61, metal)
    for (const s of [-1, 1]) b.rod(steel, [u, y - 0.66, 0], [u, y - 0.14, s * 0.754], 0.042, metal)
  }
  for (const a of [-0.57, 0.57]) {
    box(0x767772, 0, y - 0.128, a, 4.2, 0.085, 0.152)
    box(0xfff3d3, 0, y - 0.183, a, 4.1, 0.038, 0.096, light)
  }
  box(0x234033, 0, y + 0.018, 0.873, 5.2, 0.26, 0.102)
  box(0xcbcfc6, 0, y + 0.133, 0.879, 5.23, 0.048, 0.142)
  b.sign([0, 0, 1568, 210], 0, y + 0.02, 0.932, 1.84, 0.237)
  // Local map and pedestrian directions on both faces.
  box(steel, 1.096, 1.385, 0, 2.098, 1.497, 0.12, metal)
  part(1.096, 2.08, 0.146)
  for (const s of [-1, 1]) {
    box(0xbbbdb5, 1.096, 1.386, s * 0.066, 1.981, 1.378, 0.024)
    b.sign([0, 240, 676, 780], 1.096 - s * 0.487, 1.383, s * 0.089, 0.918, 1.311, s > 0 ? 0 : Math.PI)
    b.sign([682, 244, 774, 780], 1.096 + s * 0.48, 1.383, s * 0.089, 0.95, 1.311, s > 0 ? 0 : Math.PI)
  }
  part(-1.1, 1.896, 0.54)
  for (const u of [-1.856, -0.344]) {
    box(steel, u, 0.248, 0, 0.084, 0.42, 0.35)
    box(steel, u, 0.032, 0, 0.17, 0.065, 0.442)
  }
  for (let i = -2; i <= 2; i++) box(0x93623e, -1.1, 0.475, i * 0.089, 1.896, 0.082, 0.077, wood)
  for (const u of [-1.988, -1.4, -0.8, -0.212]) {
    b.rod(steel, [u, 0.52, -0.18], [u, 0.694, -0.146], 0.024, metal)
    b.rod(steel, [u, 0.694, -0.146], [u, 0.694, 0.146], 0.024, metal)
    b.rod(steel, [u, 0.694, 0.146], [u, 0.52, 0.18], 0.024, metal)
  }
  finish(w, b, 'Service wall/North shelter', stopOrigin, stopYaw, base, tex)
}

function alleyFittings(b: Batch) {
  const dark = 0x382f2c,
    brass = 0x92724a,
    rim = 0x514237
  for (const [x, z, dx, dz, h] of lanternBrackets) {
    const y = elevation(x, z) + h
    const at = (d: number, u: number, t: number): V => [x + dx * d - dz * u, y + t, z + dz * d + dx * u]
    b.box(rim, ...at(0.06, 0, 0), dx ? 0.25 : 0.19, 0.482, dx ? 0.19 : 0.25, metal)
    b.rod(dark, at(0.062, 0, 0.144), at(1.063, 0, 0.144), 0.037, metal, 7)
    b.rod(dark, at(0.116, 0, -0.187), at(0.724, 0, 0.144), 0.026, metal, 6)
    const depth = lanternReach
    b.rod(brass, at(depth, 0, 0.144), at(depth, 0, 0.376), 0.033, metal, 7)
    b.rod(rim, at(depth, -0.516, 0.196), at(depth, 0.516, 0.196), 0.027, metal, 6)
    for (let i = 0; i < 12; i++) {
      const arc = (j: number) =>
        at(depth, 0.264 * Math.cos((j * Math.PI) / 12), 0.216 + 0.264 * Math.sin((j * Math.PI) / 12))
      b.rod(0xbfb29b, arc(i), arc(i + 1), 0.019, metal)
    }
    for (let i = -3; i <= 3; i++) {
      b.rod(
        0x914330,
        at(depth, i * 0.055, 0.235),
        at(depth, i * 0.055, 0.308 + 0.041 * Math.cos(i)),
        0.014,
        metal,
      )
    }
    for (const side of [-1, 1]) {
      const k = side * 0.467
      b.rod(rim, at(depth, k, 0.228), at(depth, k, 0.08), 0.024, metal)
      b.pot(rim, ...at(depth, k, 0.016), 0.251, 0.151, 0.164, metal, 6)
      b.pot(dark, ...at(depth, k, -0.064), 0.25, 0.036, 0.95, metal, 6)
      b.pot(0xfff2dc, ...at(depth, k, -0.253), 0.126, 0.35, 1.612, streetLens, 6)
      b.pot(rim, ...at(depth, k, -0.434), 0.13, 0.047, 1.179, metal, 6)
      b.pot(brass, ...at(depth, k, -0.486), 0.032, 0.072, 1.57, metal, 8)
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3,
          c = Math.cos(a),
          s = Math.sin(a)
        const base = at(depth, k, -0.422),
          head = at(depth, k, -0.084)
        b.rod(
          dark,
          [base[0] + s * 0.128, base[1], base[2] + c * 0.128],
          [head[0] + s * 0.205, head[1], head[2] + c * 0.205],
          0.011,
          metal,
        )
      }
    }
  }
  // Inspection covers seen from the corner, seated in the brick bond.
  for (const [x, z, r] of [
    [37.25, -139.661, 0.3],
    [42.027, -141.586, 0.206],
    [35.453, -151.628, 0.309],
    [36.618, -127.833, 0.238],
  ]) {
    const y = elevation(x, z)
    b.pot(0x514e4b, x, y + 0.001, z, r, 0.007, 1, metal, 24)
    b.pot(0x777169, x, y + 0.006, z, r - 0.025, 0.005, 1, metal, 24)
    for (let i = -3; i <= 3; i++) {
      const u = i * r * 0.21
      const w = 2 * Math.sqrt((r - 0.048) ** 2 - u ** 2)
      b.box(0x5f5b54, x, y + 0.009, z + u, w, 0.003, 0.014, metal)
    }
    for (const d of [-1, 1]) b.box(0x323339, x + d * r * 0.731, y + 0.01, z, 0.042, 0.003, 0.071, metal)
  }
  const x = 35.027,
    z = -142.933,
    y = elevation(x, z)
  b.box(0x5c5957, x, y, z, 0.932, 0.009, 0.73, metal)
  for (let j = -1; j <= 1; j++) {
    const u = x + j * 0.295
    b.box(0x928a7e, u, y + 0.006, z, 0.281, 0.006, 0.682, metal)
    for (const d of [-1, 1]) b.box(0x534c45, u, y + 0.01, z + d * 0.185, 0.073, 0.003, 0.026, metal)
  }
}

export function northStreet(w: World) {
  const tex = streetArt()
  waiting(w, tex)
  const b = new Batch(0, w.mobile)
  alleyFittings(b)
  const median = (x: number) => -58.31 + (x + 12) * 0.0135
  // Continue the planting over the unbroken PLATEAU traf_c43766 island.
  const start = -20.41,
    length = 38,
    center = start + length / 2
  w.box(center, median(center), length + 0.14, 1.18, -0.0135)
  const lights = [12.1, -9]
  for (let j = 0; j < length; j++) {
    const x = start + 0.5 + j,
      z = median(x),
      y = elevation(x, z)
    b.box(0x59463a, x, y + 0.105, z, 1, 0.17, 0.921, 0, -0.0135)
    for (const k of [-1, 1]) {
      b.box(0xb9b5ac, x, y + 0.124, z + k * 0.519, 0.996, 0.239, 0.142, 0, -0.0135)
      if (lights.some((pole) => Math.abs(pole - x) < 0.52)) continue
      shrub(b, x - 0.215, y + 0.341, z + k * 0.172, j, k + 1)
      shrub(b, x + 0.225, y + 0.344, z + k * 0.133, j + 1, k + 1)
    }
  }
  for (const x of [start, start + length])
    b.box(0xb9b5ac, x, elevation(x, median(x)) + 0.124, median(x), 0.142, 0.239, 0.95, 0, -0.0135)
  for (let i = -2; i < 11; i++) {
    const x = 12.4 - i * 2.62,
      z = -50.73 + (x + 10) * 0.0135
    b.pot(0x302f30, x, elevation(x, z) + 0.312, z, 0.052, 0.642)
    b.pot(0xffc031, x, elevation(x, z) + 0.49, z, 0.054, 0.089)
    w.disc(x, z, 0.062)
  }
  for (const [x, z] of [[-6.77, -68.1], [20.26, -67.94], ...lights.map((x) => [x, median(x)])]) {
    const y = elevation(x, z)
    w.disc(x, z, 0.164)
    b.pot(brow, x, y + 3.51, z, 0.092, 7.06, 0.79, metal)
    b.pot(brow, x, y + 0.53, z, 0.159, 1.06, 0.82, metal)
    for (const sign of [-1, 1]) {
      b.rod(brow, [x, y + 6.38, z], [x, y + 6.93, z + sign * 0.56], 0.047)
      b.rod(brow, [x, y + 6.93, z], [x, y + 6.93, z + sign * 1.93], 0.049)
      b.box(0x484445, x, y + 6.94, z + sign * 2.1, 0.309, 0.189, 0.911)
      b.box(0xffe7c4, x, y + 6.837, z + sign * 2.1, 0.263, 0.042, 0.83, light)
    }
  }
  // Looking west the two no-entry signs flank the pole (street photo 134).
  const postX = lights[0],
    postZ = median(postX),
    armY = elevation(postX, postZ) + 4.36
  for (const side of [-1, 1]) {
    const z = postZ + side * 1.57
    b.rod(brow, [postX, armY - 0.39, postZ], [postX, armY, postZ + side * 0.73], 0.043, metal)
    b.rod(brow, [postX, armY, postZ + side * 0.73], [postX, armY, z], 0.043, metal)
    b.rod(0xd9d6ce, [postX - 0.05, armY, z], [postX + 0.055, armY, z], 0.365, metal, 24)
    b.rod(0xbf2319, [postX + 0.055, armY, z], [postX + 0.066, armY, z], 0.343, 0, 24)
    b.box(0xfff9e7, postX + 0.077, armY, z, 0.024, 0.114, 0.547)
    b.box(0xcccabe, postX, armY - 0.513, z, 0.073, 0.303, 0.72)
    b.sign([1584, 0, 456, 206], postX + 0.046, armY - 0.513, z, 0.68, 0.284, Math.PI / 2)
  }
  for (const x of [-8, 25.67]) {
    const z = x < 0 ? -67.47 : -67.61
    for (const dx of [-0.36, 0.36])
      b.box(0x92948d, x + dx, elevation(x, z) + 0.568, z + 0.062, 0.042, 0.736, 0.055, metal)
    b.box(steel, x, elevation(x, z) + 0.568, z, 1.04, 0.65, 0.062)
    b.sign([1504, 250, 510, 326], x, elevation(x, z) + 0.568, z - 0.046, 1.0, 0.614, Math.PI)
  }
  finish(w, b, 'Service wall/North reservation', [0, 0], 0, 0, tex)
}
