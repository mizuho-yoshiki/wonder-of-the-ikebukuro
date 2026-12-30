import * as T from 'three'
import type { Label } from './signs.ts'

// Original menus for the fictional tenants. A wall slip, window display
// and button on a ticket machine all refer to the same dish and price.
const menu = {
  charcoal: ['たち呑み 千鳥', '串焼き 串もり もつ煮 冷や奴', '180 640 390 260', '#81231a'],
  records: ['珈琲 栞', 'ブレンド 深煎り カフェオレ バタートースト', '480 530 580 380', '#214639'],
  noodles: ['らーめん 灯', '中華そば 味玉そば つけ麺 焼豚丼', '830 960 900 350', '#28364c'],
  soba: ['立喰いそば 坂道', 'かけそば きつね 月見そば 天ぷらそば', '380 480 470 560', '#533129'],
  gyoza: ['餃子酒場 池ふく', '羽根つき餃子 水餃子 麻婆豆腐 レモンサワー', '420 480 690 390', '#a6261d'],
  rice: ['おむすび こめ屋', '焼き鮭 紀州梅 昆布 明太子', '260 210 200 280', '#294d3c'],
  wok: ['町中華 双葉', '焼餃子六個 炒飯 レバニラ 肉野菜炒め', '420 760 810 790', '#aa271b'],
  skewers: ['炭焼き 梢', 'ねぎま つくね 砂肝 手羽先', '180 240 190 240', '#3a291d'],
  parlor: ['喫茶 銀の椅子', '珈琲 紅茶 昔のプリン ピザトースト', '510 520 460 620', '#683728'],
  tsukemen: ['つけ麺 小町', '魚介つけ麺 特製つけ麺 辛つけ麺 味付玉子', '890 1180 990 120', '#802216'],
  yakitori: ['炭火やきとり', 'もも 鶏かわ 塩つくね 焼きおにぎり', '210 190 250 330', '#543322'],
  curry: [
    'カレー食堂 太陽',
    '本日のカレー ポークカレー チーズカレー ラッシー',
    '900 820 960 310',
    '#99451c',
  ],
  bakery: ['小麦と月', 'バゲット カンパーニュ 塩バターパン あんぱん', '330 460 210 200', '#614131'],
  patisserie: ['Mimosa', '季節のタルト レアチーズ オペラ シュークリーム', '580 520 560 320', '#1f5350'],
}
export type Menu = keyof typeof menu
export function specials(key: Menu) {
  const [, items, prices] = menu[key]
  const amounts = prices.split(' ')
  return items.split(' ').map((dish, i) => ({ dish, price: amounts[i] }))
}
// Use full panels for split curtains. A repeating shop stamp closes
// each name without stretching the lettering across seams.
const lengths = {
  charcoal: '千鳥',
  noodles: '中華そば灯',
  soba: 'そば坂道',
  gyoza: '餃子池ふく',
  rice: 'こめ屋',
  wok: '町中華双葉',
  skewers: '炭焼梢',
  tsukemen: 'つけ麺小町',
  yakitori: '炭火やきとり',
}
export type Curtain = keyof typeof lengths
const shops = Object.keys(menu) as Menu[]
export const curtainKeys = Object.keys(lengths) as Curtain[]
const fabricCells = curtainKeys.flatMap((id) => [...lengths[id]].map((char) => ({ id, char })))
export const wallMenu = (key: Menu): Label => [
  (shops.indexOf(key) % 8) * 256,
  shops.indexOf(key) < 8 ? 0 : 306,
  256,
  306,
]
export const dish = (key: Menu, k: number): Label => {
  const [x, y] = wallMenu(key)
  return [x + 12, y + 146 + k * 37, 232, 36]
}
export const slip = (key: Menu, k: number): Label => [(shops.indexOf(key) * 4 + k) * 32, 616, 32, 136]
export const drape = (key: Curtain): Label[] =>
  [...lengths[key]].map((_, j) => bolt(fabricCells.findIndex((a) => a.id === key) + j))
const bolt = (i: number): Label => [(i % 28) * 72, 756 + Math.floor(i / 28) * 126, 72, 126]
// Roast range for the four sealed samples. These are not the four cafe menu items.
export const beanSample = (k: number): Label => [870 + (k % 2) * 252, 886 + Math.floor(k / 2) * 56, 242, 46]
export const jacket = (k: number): Label => [1392 + k * 126, 882, 122, 122]
const paper = '#ffefce',
  black = '#2d221f',
  gold = '#f1bd68',
  red = '#ab2e23'
type Pen = CanvasRenderingContext2D
function ink(
  c: Pen,
  str: string,
  x: number,
  y: number,
  font: number,
  color: string,
  w: number,
  family = 'serif',
) {
  c.fillStyle = color
  c.font = 'bold ' + font + 'px ' + family
  c.fillText(str, x, y, w)
}
function dot(c: Pen, col: string, x: number, y: number, w: number, h: number, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
  c.fillStyle = col
  c.fill()
}
function rect(c: Pen, col: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}

// Small spot illustrations in the window. No imported photography.
function plate(c: Pen, key: Menu) {
  const grill = ['charcoal', 'skewers', 'yakitori'].includes(key)
  const dumpling = key === 'gyoza' || key === 'wok'
  const coffee = key === 'records' || key === 'parlor'
  const noodles = ['noodles', 'soba', 'tsukemen'].includes(key)
  dot(c, '#1c140e88', 129, 121, 77, 11)
  dot(c, '#dfc697', 128, 113, 82, 16)
  dot(c, paper, 128, 108, 83, 14)
  if (grill) {
    for (let j = 0; j < 3; j++) {
      c.save()
      c.translate(84 + j * 24, 114)
      c.rotate(0.32 - j * 0.34)
      rect(c, '#ffc580', 0, -59, 4, 69)
      for (let i = 0; i < 4; i++) {
        const y = -57 + i * 13
        dot(c, '#62321c', 2, y + 3, 12, 8, 0.1)
        dot(c, i === 1 ? '#a6973c' : '#bb5b22', 2, y, 12, 8, 0.15)
        dot(c, gold, 1, y - 3, 8, 3, 0.15)
        rect(c, '#793119', 4, y - 3, 2, 7)
      }
      c.restore()
    }
  } else if (dumpling) {
    for (let j = 0; j < 6; j++) {
      const x = 77 + j * 19,
        y = 95 + 3 * Math.sin(j)
      dot(c, '#7d3620', x, y + 8, 13, 27, 0.38)
      dot(c, '#ffdb90', x, y, 14, 27, 0.4)
      dot(c, '#b8561a', x, y, 9, 21, 0.36)
      for (let i = 0; i < 5; i++) dot(c, paper, x - 10 + i * 4, y - 18 + 9 * i, 4, 6, 0.44)
    }
  } else if (noodles) {
    dot(c, '#7c4530', 128, 90, 70, 35)
    dot(c, '#f6e6c7', 128, 86, 69, 34)
    rect(c, '#faf2df', 107, 114, 42, 9)
    dot(c, '#fffaf1', 128, 79, 72, 21)
    dot(c, '#995023', 128, 79, 66, 17)
    for (let j = 0; j < 6; j++) {
      c.strokeStyle = gold
      c.lineWidth = 3
      c.beginPath()
      c.bezierCurveTo(74, 77 + j, 99, 55 + j * 6, 158, 81 + j)
      c.stroke()
    }
    dot(c, paper, 157, 76, 16, 12, -0.24)
    dot(c, '#f69813', 156, 75, 9, 8, -0.24)
    for (let j = 0; j < 20; j++)
      dot(c, j % 2 ? '#366e38' : '#83a24d', 93 + j * 1.9, 76 + Math.cos(j * 2) * 10, 4, 3, j)
    for (let j = 0; j < 3; j++) {
      c.strokeStyle = red
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(113, 104 + j * 3)
      c.lineTo(141, 104 + j * 3)
      c.stroke()
    }
  } else if (coffee) {
    dot(c, paper, 181, 88, 20, 16)
    dot(c, menu[key][3], 180, 88, 15, 11)
    dot(c, '#ddb779', 127, 85, 51, 31)
    rect(c, paper, 76, 66, 102, 21)
    dot(c, paper, 127, 66, 51, 11)
    dot(c, '#4c2e1f', 127, 67, 46, 7)
    dot(c, '#945838', 128, 68, 42, 4)
    for (const u of [61, 73, 186]) dot(c, '#4e2a16', u, 111 + 4 * Math.cos(u), 7, 4, u * 0.52)
  } else if (key === 'rice') {
    for (const x of [97, 157]) {
      c.fillStyle = '#fff9e6'
      c.beginPath()
      c.moveTo(x - 26, 111)
      c.quadraticCurveTo(x - 47, 102, x - 7, 58)
      c.quadraticCurveTo(x, 49, x + 10, 59)
      c.quadraticCurveTo(x + 44, 102, x + 26, 111)
      c.fill()
      rect(c, '#273228', x - 14, 82, 28, 31)
      dot(c, x === 97 ? red : '#ee9245', x, 59, 11, 6)
    }
  } else if (key === 'curry') {
    dot(c, '#fff7e4', 107, 90, 51, 28)
    dot(c, '#934020', 151, 96, 53, 22)
    for (let i = 0; i < 14; i++)
      dot(c, i % 2 ? gold : '#d77028', 118 + i * 5, 93 + 11 * Math.sin(i * 2), 6, 5, i)
    for (let j = 0; j < 9; j++) dot(c, '#5a7530', 89 + j * 4, 72 + Math.cos(j) * 4, 3, 2)
  } else if (key === 'patisserie') {
    rect(c, '#fff9de', 84, 75, 92, 37)
    rect(c, '#df945a', 84, 86, 92, 6)
    rect(c, red, 84, 99, 92, 3)
    for (let i = 0; i < 6; i++) dot(c, i % 2 ? '#bc3630' : '#e5b03e', 92 + 14 * i, 69, 8, 11, 0.2)
  } else {
    for (const x of [99, 129, 159]) {
      dot(c, '#9a5221', x, 90, 22, 38, 0.52)
      dot(c, '#e7963a', x, 87, 19, 38, 0.52)
      for (let j = -1; j < 2; j++) dot(c, paper, x + j * 6, 89 - j * 13, 12, 3, -0.16)
    }
  }
}

function printMenu(c: Pen, key: Menu) {
  const [x, y] = wallMenu(key)
  const [title, food, cost, tint] = menu[key],
    dishes = food.split(' '),
    prices = cost.split(' ')
  const dark = key === 'records' || key === 'skewers' || key === 'patisserie' || key === 'parlor'
  c.save()
  c.translate(x, y)
  rect(c, tint, 0, 0, 256, 306)
  rect(c, dark ? black : paper, 6, 6, 244, 294)
  rect(c, tint, 9, 9, 238, 131)
  ink(c, title, 128, 32, 27, paper, 206)
  plate(c, key)
  for (let i = 0; i < 4; i++) {
    const h = 146 + i * 37
    if (i % 2 === 0) rect(c, dark ? '#452f24' : '#f0dbb6', 12, h, 232, 36)
    ink(c, dishes[i], 93, h + 19, 22, dark ? paper : black, 145, 'sans-serif')
    ink(c, prices[i], 207, h + 19, 23, dark ? gold : tint, 63)
  }
  c.restore()
  for (let i = 0; i < 4; i++) {
    const [x, y, w, h] = slip(key, i)
    // The outdoor slips under the skewer shop's lamp use heavier kraft.
    const aged = key === 'skewers'
    rect(c, aged ? (i % 3 ? '#e2c997' : '#dbbb79') : i % 3 ? paper : '#ffe9a7', x, y, w, h)
    const count = dishes[i].length
    Array.from(dishes[i]).forEach((ch, j) =>
      ink(c, ch, x + 16, y + 15 + j * Math.min(22, 83 / (count - 1)), Math.min(21, 96 / count), black, 23),
    )
    ink(c, prices[i], x + 16, y + 118, aged ? 18 : 15, tint, aged ? 28 : 25)
  }
}
function sleeves(c: Pen) {
  for (const [i, title] of ['BLUE LINE', 'SOUVENIR', 'TENOR', '北の夜', 'JAZZ 77'].entries()) {
    c.save()
    const [x, y, w, h] = jacket(i)
    c.translate(x, y)
    const fg = [paper, red, black, paper, '#3c605f'][i]
    const bg = ['#16436d', '#e4a82b', '#d36235', '#36303b', '#f0cb98'][i]
    rect(c, bg, 0, 0, w, h)
    c.save()
    c.beginPath()
    c.rect(4, 25, 114, 76)
    c.clip()
    for (let j = 0; j < 6; j++) {
      if (i === 1 || i === 3) dot(c, j % 2 ? bg : fg, 39, 85, 65 - j * 9, 65 - j * 9)
      else rect(c, fg, 8 + j * 18, 26 + j * 4, 9, 56)
    }
    if (i % 2) dot(c, gold, 76, 47, 19, 19)
    c.restore()
    ink(c, title, 61, 15, 17, fg, 108, i % 2 ? 'serif' : 'sans-serif')
    ink(c, 'STEREO   ·   LP', 62, 110, 9, fg, 105)
    c.restore()
  }
}
const sheets = new Map<boolean, T.Texture>()
export function diningArt(mobile: boolean) {
  const cached = sheets.get(mobile)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = mobile ? 1024 : 2048
  canvas.height = canvas.width / 2
  const c = canvas.getContext('2d')!
  if (mobile) c.scale(0.5, 0.5)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  rect(c, paper, 0, 0, 2048, 1024)
  for (const key of shops) printMenu(c, key)
  for (const [j, { id, char }] of fabricCells.entries()) {
    const [x, y, w, h] = bolt(j)
    const invert = id === 'rice' || id === 'soba' || id === 'tsukemen'
    const bg = invert ? paper : menu[id][3],
      fg = invert ? menu[id][3] : paper
    rect(c, bg, x, y, w, h)
    for (let i = 0; i < 12; i++) rect(c, '#200c0a11', x + 3 + i * 6, y, 1, h)
    if (id === 'noodles' && char === '灯') {
      dot(c, '#b8452e', x + w / 2, y + 61, 31, 34)
      akariMark(c, x + w / 2, y + 61, 51, fg)
    } else if (id === 'noodles') {
      ink(c, char, x + w / 2, y + 59, 52, fg, 54, '"Hiragino Mincho ProN","Noto Serif CJK JP",serif')
    } else if (id === 'rice') {
      komeMark(c, char, x + w / 2, y + 62, 44, 84, fg)
    } else ink(c, char, x + w / 2, y + 63, 56, fg, 55)
    rect(c, fg, x + 1, y + 111, w - 2, 1.4)
    rect(c, fg, x + 1, y + 116, w - 2, 1)
    if (id === 'gyoza') rect(c, gold, x + 2, y + 9, 68, 3)
  }
  const roastLabels = ['浅煎り', '中煎り', '中深煎り', '深煎り']
  for (const [j, description] of roastLabels.entries()) {
    const [x, y, w, h] = beanSample(j)
    rect(c, '#302524', x, y, w, h)
    dot(c, gold, x + 21, y + h / 2, 7, 11, -0.55)
    ink(c, description, x + w / 2, y + h / 2, 30, paper, w - 60)
  }
  sleeves(c)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  sheets.set(mobile, tex)
  return tex
}

// Brush silhouette shared by the enamel shop sign and the last curtain.
export function akariMark(c: Pen, x: number, y: number, size: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(size / 100, size / 100)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(-31, -43)
  c.quadraticCurveTo(-15, -44, -19, -34)
  c.bezierCurveTo(-24, 4, -13, 23, -49, 44)
  c.bezierCurveTo(-24, 16, -29, -27, -31, -43)
  c.moveTo(-42, -16)
  c.quadraticCurveTo(-31, -4, -40, 5)
  c.quadraticCurveTo(-48, 9, -42, -16)
  c.moveTo(-12, -24)
  c.lineTo(-2, -16)
  c.lineTo(-22, 1)
  c.moveTo(-20, 3)
  c.quadraticCurveTo(5, 17, -6, 28)
  c.lineTo(-21, 10)
  c.moveTo(-6, -33)
  c.lineTo(32, -36)
  c.lineTo(39, -43)
  c.lineTo(49, -32)
  c.lineTo(44, -29)
  c.lineTo(-3, -26)
  c.moveTo(13, -29)
  c.lineTo(27, -29)
  c.lineTo(25, 33)
  c.quadraticCurveTo(25, 45, 11, 47)
  c.lineTo(-1, 33)
  c.quadraticCurveTo(14, 37, 14, 30)
  c.closePath()
  c.fill()
  c.restore()
}
// One original brush mark for the timber fascia and the three dyed panels.
// Width and height compensate for the very different physical pixel pitches.
export function komeMark(c: Pen, glyph: string, x: number, y: number, w: number, h: number, dye: string) {
  c.save()
  c.translate(x - w / 2, y - h / 2)
  c.scale(w / 100, h / 100)
  c.fillStyle = dye
  c.beginPath()
  if (glyph === 'こ') {
    c.moveTo(18, 17)
    c.quadraticCurveTo(28, 21, 55, 15)
    c.bezierCurveTo(72, 12, 82, 18, 80, 25)
    c.quadraticCurveTo(79, 29, 70, 29)
    c.quadraticCurveTo(60, 29, 40, 39)
    c.lineTo(51, 28)
    c.bezierCurveTo(35, 31, 22, 29, 18, 17)
    c.closePath()
    c.moveTo(20, 51)
    c.bezierCurveTo(15, 71, 30, 77, 62, 72)
    c.bezierCurveTo(73, 70, 83, 65, 88, 75)
    c.quadraticCurveTo(94, 86, 61, 87)
    c.bezierCurveTo(24, 89, 0, 73, 20, 51)
    c.closePath()
  } else if (glyph === 'め') {
    c.moveTo(13, 18)
    c.quadraticCurveTo(27, 16, 28, 29)
    c.bezierCurveTo(31, 50, 40, 65, 48, 75)
    c.quadraticCurveTo(52, 82, 46, 83)
    c.bezierCurveTo(36, 83, 25, 59, 19, 34)
    c.quadraticCurveTo(16, 22, 13, 18)
    c.closePath()
    c.moveTo(59, 5)
    c.quadraticCurveTo(78, 8, 73, 19)
    c.bezierCurveTo(64, 44, 40, 88, 19, 88)
    c.bezierCurveTo(3, 88, 3, 66, 10, 54)
    c.bezierCurveTo(20, 35, 46, 25, 65, 28)
    c.bezierCurveTo(104, 32, 107, 87, 53, 91)
    c.bezierCurveTo(91, 79, 92, 39, 63, 36)
    c.bezierCurveTo(44, 32, 15, 50, 16, 71)
    c.quadraticCurveTo(16, 81, 26, 74)
    c.bezierCurveTo(42, 63, 66, 18, 59, 5)
    c.closePath()
  } else if (glyph === '屋') {
    c.moveTo(13, 7)
    c.lineTo(25, 11)
    c.lineTo(77, 7)
    c.lineTo(83, 3)
    c.lineTo(94, 12)
    c.lineTo(88, 16)
    c.lineTo(86, 30)
    c.lineTo(76, 32)
    c.lineTo(77, 15)
    c.lineTo(26, 19)
    c.bezierCurveTo(25, 52, 23, 79, 1, 94)
    c.bezierCurveTo(15, 67, 17, 33, 13, 7)
    c.closePath()
    c.moveTo(20, 27)
    c.lineTo(81, 23)
    c.lineTo(80, 30)
    c.lineTo(21, 34)
    c.closePath()
    c.moveTo(26, 41)
    c.lineTo(78, 37)
    c.lineTo(85, 33)
    c.lineTo(94, 41)
    c.quadraticCurveTo(94, 44, 88, 44)
    c.lineTo(29, 48)
    c.closePath()
    c.moveTo(47, 44)
    c.lineTo(60, 46)
    c.lineTo(44, 58)
    c.lineTo(75, 55)
    c.lineTo(67, 47)
    c.quadraticCurveTo(95, 52, 86, 63)
    c.quadraticCurveTo(83, 66, 78, 60)
    c.lineTo(34, 66)
    c.lineTo(29, 57)
    c.quadraticCurveTo(40, 58, 47, 44)
    c.closePath()
    c.moveTo(51, 63)
    c.lineTo(64, 62)
    c.lineTo(62, 91)
    c.lineTo(53, 91)
    c.closePath()
    c.moveTo(30, 72)
    c.lineTo(72, 69)
    c.lineTo(78, 65)
    c.lineTo(87, 72)
    c.quadraticCurveTo(88, 75, 79, 75)
    c.lineTo(33, 79)
    c.closePath()
    c.moveTo(17, 89)
    c.lineTo(81, 85)
    c.lineTo(88, 80)
    c.lineTo(98, 89)
    c.quadraticCurveTo(99, 93, 89, 92)
    c.lineTo(22, 96)
    c.closePath()
  }
  c.fill()
  c.restore()
}
