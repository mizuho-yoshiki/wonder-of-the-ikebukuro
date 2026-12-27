import * as T from 'three'
import type { Label } from './shops/signs'

// Local wayfinding, menu, package labels and botanical artwork. The
// circular sign is an original coffee branch illustration.
export const bakery = (i: number): Label => [(i % 3) * 141, Math.floor(i / 3) * 65, 138, 56]
export const welcome: Label = [1627, 3, 306, 161]
export const lettering: Label = [427, 0, 1194, 167]
export const menu: Label = [0, 170, 1216, 322]
export const mural: Label = [1024, 504, 1024, 516]
export const emblem: Label = [0, 510, 504, 508]
export const insert: Label = [1220, 170, 302, 322]
export const pickup: Label = [1526, 170, 520, 116]
export const order: Label = [1526, 290, 520, 116]
export const ticket: Label = [1526, 406, 516, 88]
export const bag = (i: number): Label => [508 + (i % 3) * 145, 584, 144, 230]
export const band: Label = [508, 823, 470, 126]
export function coffeeArt() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 1024
  const p = sheet.getContext('2d')!
  function start(l: Label, bg: string) {
    const [u, v, w, h] = l
    p.save()
    p.translate(u, v)
    p.beginPath()
    p.rect(0, 0, w, h)
    p.clip()
    p.fillStyle = bg
    p.fillRect(0, 0, w, h)
  }
  const dark = '#103e34',
    paper = '#f6edd9',
    gold = '#dfbb77'
  function label(
    t: string,
    x: number,
    y: number,
    n: number,
    width: number,
    c = paper,
    align: CanvasTextAlign = 'center',
    font = 'sans-serif',
    bold = 600,
  ) {
    p.font = bold + ' ' + n + 'px ' + font
    p.textAlign = align
    p.fillStyle = c
    p.fillText(t, x, y, width)
  }
  const oval = (x: number, y: number, a: number, b: number, rot: number, col: string) => {
    p.beginPath()
    p.ellipse(x, y, a, b, rot, 0, Math.PI * 2)
    p.fillStyle = col
    p.fill()
  }
  function branch(x: number, y: number, rotation: number, scale: number, col: string) {
    p.save()
    p.translate(x, y)
    p.rotate(rotation)
    p.scale(scale, scale)
    p.strokeStyle = col
    p.lineWidth = 6
    p.beginPath()
    p.moveTo(0, 0)
    p.quadraticCurveTo(-12, -113, 38, -237)
    p.stroke()
    for (let j = 0; j < 4; j++) {
      const side = j % 2 ? 1 : -1
      const dx = 14 + j * 3,
        dy = -45 - j * 48
      p.save()
      p.translate(dx - 12, dy)
      p.rotate(side * (0.9 - j * 0.08))
      p.beginPath()
      p.moveTo(0, 0)
      p.bezierCurveTo(55, -36, 13, -100, 0, -139)
      p.bezierCurveTo(-21, -111, -57, -38, 0, 0)
      p.fillStyle = col
      p.fill()
      p.beginPath()
      p.moveTo(0, 0)
      p.lineTo(-7, -98)
      p.strokeStyle = '#9aa978'
      p.lineWidth = 2.5
      p.stroke()
      p.restore()
      oval(dx - 13, dy - 13, 11, 13, 0.3, j % 2 ? '#d47545' : '#a34936')
    }
    p.restore()
  }
  p.fillStyle = 'white'
  p.fillRect(963, 506, 60, 60)
  for (const [i, name] of [
    'クロワッサン',
    'チョコリング',
    'シュガーリング',
    'ベリータルト',
    'ショコラ',
    'いちごのケーキ',
  ].entries()) {
    start(bakery(i), paper)
    label(name, 69, 25, 18, 129, dark)
    label('COFFEE  &  BAKES', 69, 44, 12, 107, '#956343')
    p.restore()
  }
  start(welcome, dark)
  oval(62, 79, 38, 38, 0, paper)
  oval(62, 79, 32, 32, 0, '#744b33')
  oval(62, 79, 26, 26, 0, '#bd8b65')
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) oval(62 + side * (4 + 2 * j), 88 - 8 * j, 4 + j, 8, side * 0.78, paper)
  }
  label('WELCOME', 196, 64, 24, 176, paper)
  label('店内・お持ち帰り', 196, 102, 19, 173, gold)
  p.fillStyle = gold
  p.fillRect(118, 77, 153, 1)
  p.restore()
  start(lettering, '#302d2c')
  label('STARBUCKS', 597, 138, 149, 1990, '#fffef1', 'center', 'sans-serif', 900)
  p.restore()
  start(menu, '#212522')
  const lists = [
    ['COFFEE', 'ドリップ コーヒー', 'カフェ ミスト', 'コールドブリュー', 'カフェ アメリカーノ'],
    ['ESPRESSO', 'ラテ', 'カプチーノ', 'キャラメル マキアート', 'カフェ モカ'],
    ['TEA & MORE', 'アールグレイ', '抹茶 ティー ラテ', 'チャイ ティー ラテ', 'ココア'],
  ]
  for (const [i, [head, ...items]] of lists.entries()) {
    const x = 26 + i * 402
    label(head, x, 62, 36, 320, gold, 'left')
    p.fillStyle = '#948975'
    p.fillRect(x, 76, 350, 2)
    for (const [j, name] of items.entries()) {
      label(name, x, 126 + 48 * j, 26, 252, paper, 'left', 'sans-serif', 500)
      label('¥' + (380 + i * 35 + j * 25), x + 350, 126 + 48 * j, 23, 78, paper, 'right')
    }
  }
  p.restore()
  start(emblem, '#f1eada')
  oval(252, 254, 244, 244, 0, '#00754c')
  oval(252, 254, 215, 215, 0, paper)
  oval(252, 254, 209, 209, 0, '#00754c')
  branch(202, 387, 0.24, 1.03, paper)
  for (const x of [96, 408]) label('✦', x, 285, 39, 46, paper)
  p.restore()
  start(mural, '#c78b56')
  oval(520, 262, 198, 198, 0, '#efcb85')
  for (let j = 0; j < 5; j++) {
    p.beginPath()
    p.moveTo(0, 520)
    for (let x = 0; x <= 1030; x += 4)
      p.lineTo(x, 249 + 47 * j + 62 * Math.cos(x * 0.0078 - j * 1.15) + 23 * Math.sin(x * 0.0184 + j))
    p.lineTo(1030, 520)
    p.closePath()
    p.fillStyle = ['#ae6046', '#99503e', '#657854', '#355c46', '#143b31'][j]
    p.fill()
  }
  for (let j = 0; j <= 5; j++) {
    branch(206 - j * 32, 539, -0.43 + 0.13 * j, 1.49, '#1e4939')
    branch(759 + j * 47, 491, 0.23 - 0.14 * j, 1.2 + j * 0.08, '#214433')
  }
  label('WEST    •    I K E B U K U R O', 517, 465, 21, 445, paper)
  p.restore()
  start(insert, '#e9deca')
  label('本日のコーヒー', 151, 49, 31, 260, dark)
  label('TODAY’S COFFEE', 151, 77, 16, 240, dark)
  oval(150, 162, 68, 68, 0, '#b88a58')
  oval(150, 162, 55, 55, 0, '#fff9eb')
  oval(150, 162, 45, 45, 0, '#582b1c')
  branch(50, 245, -0.07, 0.42, '#216348')
  label('ハウス ブレンド', 151, 278, 24, 230, dark)
  label('HOUSE   BLEND', 151, 305, 13, 230, dark)
  p.restore()
  for (const [l, t] of [
    [order, 'ご注文    ORDER'],
    [pickup, 'お渡し    PICK UP'],
    [ticket, '毎日  7:00 – 22:00'],
    [band, '池袋駅西口   •   COFFEE'],
  ] as const) {
    start(l, dark)
    label(t, l[2] / 2, l[3] * 0.69, l[3] * 0.5, l[2] * 0.9, paper)
    p.restore()
  }
  for (let j = 0; j < 3; j++) {
    start(bag(j), ['#ab653a', '#296352', '#503f53'][j])
    branch(58, 155, 0.15, 0.41, '#f2cea7')
    label(['COLOMBIA', 'HOUSE', 'ESPRESSO'][j], 71, 191, 21, 128)
    label('COFFEE  BEANS', 71, 213, 11, 125)
    p.restore()
  }
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
