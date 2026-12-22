import { metal, type Batch } from './shops/mesh.ts'
import type { Label } from './shops/signs.ts'
import { beds } from './west.ts'

// End of the planter at the park-side flight in west plaza photograph 1.
// All placements here are in the station frame. The map is a new schematic.
const [x, d, length] = beds[1]
export const directory = { u: x + length / 2 + 0.58, d: d - 0.14, width: 1.06 }
const face: Label = [1784, 505, 258, 434]
const blades: Label[] = [
  [0, 954, 380, 66],
  [384, 954, 380, 66],
  [768, 954, 380, 66],
  [1152, 954, 380, 66],
]
export function paintDirectory(c: CanvasRenderingContext2D) {
  c.save()
  const ink = '#294656'
  function panel(x: number, y: number, w: number, h: number, col: string) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function note(text: string, x: number, y: number, size: number, width: number, col = ink) {
    c.font = 'bold ' + size + 'px sans-serif'
    c.textAlign = 'center'
    c.fillStyle = col
    c.fillText(text, x, y, width)
  }
  // Read the left/right directions from the station approach and the
  // reverse side of the same blades. The map itself is always north up.
  for (const [i, [a, b, w, h]] of blades.entries()) {
    panel(a, b, w, h, '#f2efe5')
    const right = i === 1 || i === 2
    const at = a + (right ? 72 : 304)
    panel(at - 25, b + 9, 50, 48, i < 2 ? '#317d54' : '#236798')
    note(right ? '→' : '←', a + (right ? 338 : 40), b + 47, 51, 55)
    if (i < 2) {
      panel(at - 3, b + 33, 6, 18, 'white')
      c.beginPath()
      c.arc(at, b + 30, 14, 0, Math.PI * 2)
      c.fill()
    } else note('JR', at, b + 45, 33, 46, 'white')
    note(i < 2 ? '西口公園' : '池袋駅', a + (right ? 205 : 169), b + 34, 29, 187)
    note(i < 2 ? 'West Gate Park' : 'Ikebukuro Sta.', a + (right ? 205 : 169), b + 54, 16, 182)
  }
  c.translate(face[0], face[1])
  panel(0, 0, 258, 434, '#fff9e9')
  panel(0, 0, 258, 38, ink)
  note('池袋駅 西口周辺案内', 129, 26, 19, 226, 'white')
  panel(8, 47, 242, 287, '#e6dbc4')
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 8; j++) {
      const px = 10 + 30 * i,
        py = 50 + j * 35
      panel(px, py, 27, 32, '#f3e9dc')
      panel(px + 2, py + 2, 11, 24, '#d3c2ab')
      panel(px + 15, py + 5, 9, 23, '#e1d0b9')
    }
  panel(181, 47, 69, 287, '#cbd4d2')
  for (let j = 0; j < 4; j++) panel(229 + j * 5, 47, 2, 286, '#929790')
  panel(109, 94, 83, 109, '#fcf9e4')
  panel(92, 217, 71, 64, '#a2c97d')
  panel(34, 226, 53, 76, '#c1afcf')
  c.lineWidth = 11
  c.strokeStyle = '#fff'
  c.beginPath()
  c.moveTo(14, 68)
  c.lineTo(102, 126)
  c.lineTo(99, 199)
  c.lineTo(18, 212)
  c.moveTo(48, 326)
  c.lineTo(182, 180)
  c.stroke()
  panel(9, 164, 140, 9, '#f2c65e')
  panel(100, 108, 10, 198, '#f2c65e')
  note('N ↑', 32, 70, 16, 35)
  for (const [t, px, py] of [
    ['東京芸術劇場', 58, 261],
    ['西口公園', 135, 242],
    ['バス', 122, 150],
    ['タクシー', 135, 185],
    ['広場', 164, 119],
    ['東武', 206, 101],
    ['池袋駅', 208, 163],
    ['エソラ', 185, 295],
  ] as const)
    note(t, px, py, 11, 57)
  c.fillStyle = '#d84636'
  c.beginPath()
  c.arc(170, 151, 6, 0, Math.PI * 2)
  c.fill()
  note('現在地', 164, 140, 10, 39, '#b02125')
  note('WEST EXIT     /     IKEBUKURO', 129, 355, 13, 237)
  for (const [i, t] of ['池袋駅', '公園', '芸術劇場', '現在地'].entries()) {
    panel(12 + i * 60, 370, 47, 7, ['#93b9bd', '#8ebd68', '#b4a1cc', '#d84636'][i])
    note(t, 35 + i * 60, 395, 11, 48)
  }
  panel(0, 408, 258, 26, ink)
  note('i      周辺案内図      AREA GUIDE', 129, 426, 12, 233, 'white')
  c.restore()
}
export function plazaDirectory(b: Batch) {
  const { u, d, width } = directory
  const dark = 0x514638,
    steel = 0xc2bba7,
    turn = Math.PI / 2
  b.box(dark, u, 1.32, d, 0.12, 1.83, width)
  for (const side of [-1, 1]) {
    const z = d + side * (width / 2 + 0.021)
    b.box(dark, u, 1.13, z, 0.105, 2.26, 0.061)
    b.box(steel, u, 0.046, z, 0.218, 0.092, 0.137, metal)
    b.box(steel, u, 1.34, z, 0.124, 1.756, 0.022, metal)
    b.sign(face, u + side * 0.063, 1.32, d, 1.025, 1.76, side * turn)
  }
  b.box(dark, u, 2.263, d, 0.193, 0.058, width + 0.134)
  const pole = d + 0.676
  b.pot(0x827765, u, 1.78, pole, 0.046, 3.56, 1, metal)
  b.pot(dark, u, 0.172, pole, 0.104, 0.344, 0.74, metal)
  b.pot(steel, u, 3.594, pole, 0.058, 0.064, 0.87, metal)
  for (let i = 0; i < 2; i++) {
    const y = 3.07 - i * 0.238,
      z = pole + (i ? -0.595 : 0.595)
    b.box(steel, u, y, z, 0.066, 0.191, 1.084, metal)
    b.pot(steel, u, y, pole, 0.067, 0.152, 1, metal)
    for (const side of [-1, 1])
      b.sign(blades[i * 2 + (side < 0 ? 1 : 0)], u + side * 0.035, y, z, 1.075, 0.183, side * turn)
  }
}
