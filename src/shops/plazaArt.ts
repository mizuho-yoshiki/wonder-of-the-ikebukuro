import * as T from 'three'
import type { World } from '../world.ts'
import type { Label } from './signs.ts'

// Street addresses occupy the left half. The department store shares the
// same texture. Leave (968,512) white for Batch's untextured geometry.
export const plate = {
  chalk: [866, 736, 147, 275],
  upstairs: [866, 652, 132, 72],
  lobby: [4, 4, 514, 86],
  wine: [527, 4, 450, 86],
  bank: [4, 96, 514, 72],
  floor: [527, 96, 450, 72],
  ceramic: [4, 174, 212, 444],
  clinic: [223, 174, 192, 444],
  guide: [425, 174, 238, 444],
  cellar: [673, 174, 265, 444],
  grape: [4, 630, 268, 381],
  offer: [282, 630, 296, 381],
  street: [587, 630, 270, 381],
  tobu: [1030, 4, 518, 142],
  visitor: [1560, 4, 484, 142],
  show: [1030, 157, 354, 477],
  flowers: [1394, 157, 315, 477],
  foyer: [1720, 157, 324, 477],
  scarves: [1030, 647, 620, 365],
  watch: [1662, 647, 382, 365],
} satisfies Record<string, Label>

const cache = new WeakMap<World, T.CanvasTexture>()

export function plazaArt(w: World) {
  const old = cache.get(w)
  if (old) return old
  const k = w.mobile ? 0.625 : 1
  const sheet = document.createElement('canvas')
  sheet.width = k * 2048
  sheet.height = k * 1024
  const c = sheet.getContext('2d')!
  c.scale(k, k)
  const ink = '#13253d',
    navy = '#092b63',
    paper = '#fff9ee',
    straw = '#ffdfac',
    scarlet = '#ad2131'
  function rect(x: number, y: number, width: number, h: number, col: string) {
    c.fillStyle = col
    c.fillRect(x, y, width, h)
  }
  function ellipse(x: number, y: number, rx: number, ry: number, t: number, col: string) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, rx, ry, t, 0, Math.PI * 2)
    c.fill()
  }
  function type(
    label: string,
    x: number,
    y: number,
    h: number,
    color: string,
    width: number,
    font = 'bold',
    serif = false,
  ) {
    c.fillStyle = color
    c.font = font + ' ' + h + 'px ' + (serif ? 'Georgia,serif' : 'sans-serif')
    c.fillText(label, x, y, width)
  }
  function field(
    r: Label,
    color: string,
    draw: (cx: number, cy: number, width: number, h: number) => void,
  ) {
    const [x, y, width, h] = r
    c.save()
    c.translate(x, y)
    if (color) rect(-2, -2, width + 4, h + 4, color)
    else c.clearRect(-2, -2, width + 4, h + 4)
    draw(width / 2, h / 2, width, h)
    c.restore()
  }
  rect(0, 0, 2048, 1024, 'white')
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  field(plate.lobby, '', (x, y) => type('第 一 西 池 ビ ル', x, y, 61, straw, 461, '600', true))
  field(plate.upstairs, '#641e26', (x, y) => type('W I N E', x, y, 56, paper, 119, '500', true))
  field(plate.wine, '#25191c', (x, y) => type('Di PUNTO', x, y, 68, paper, 420, 'bold', true))
  field(plate.bank, '#0c2972', (x, y) => type('みずほ銀行', x, y, 49, paper, 470))
  field(plate.floor, '#27262a', (x, y) => type('三 仲 ビ ル', x, y, 43, paper, 350, '500', true))
  field(plate.ceramic, '#fbfcfa', (x) => {
    rect(6, 5, 200, 88, ink)
    type('陶芸.com', x, 48, 42, paper, 176)
    type('陶芸教室', x, 144, 48, ink, 190)
    type('陶芸機材', x, 197, 48, ink, 190)
    rect(6, 243, 200, 59, navy)
    type('当ビル 8F', x, 271, 32, paper, 170)
    type('器をつくる', x, 341, 26, ink, 163)
    for (let i = 0; i < 3; i++) {
      ellipse(45 + 60 * i, 395, 23, 21, 0.3, [ink, '#a2673f', '#659aa6'][i])
      ellipse(45 + 60 * i, 387, 23, 12, -0.17, paper)
      ellipse(45 + 60 * i, 387, 20, 9, -0.17, '#b2a08b')
    }
  })
  field(plate.clinic, '#ecf8f9', (x) => {
    rect(3, 4, 186, 48, navy)
    type('当ビル 7F', x, 29, 32, paper, 173)
    ellipse(x - 15, 113, 20, 36, -0.47, '#e46787')
    ellipse(x + 16, 119, 14, 31, 0.54, '#d2376d')
    type('ゆうメンタル', x, 196, 33, navy, 183)
    type('クリニック', x, 243, 35, navy, 175)
    rect(4, 275, 184, 25, '#2890b8')
    type('池 袋 院', x, 289, 18, paper, 144)
    type('エレベーター', x, 349, 23, navy, 160)
    type('入口  →', x, 392, 31, navy, 144)
  })
  field(plate.guide, '#e4dfd2', (x) => {
    for (const [i, entry] of [
      '薬　局',
      '大 黒 屋',
      'E A S T',
      'XIN CHÀO',
      'とん汁定食',
      'Di PUNTO',
    ].entries()) {
      const y = 6 + 72 * i
      rect(5, y, 228, 69, ['#ffde42', '#e95329', '#fff', '#9c2926', '#112038', '#92162e'][i])
      type(entry, x, y + 34, 37, i < 3 ? ink : paper, 203)
    }
  })
  field(plate.cellar, '#9d1520', (x) => {
    type('ワインの', x, 78, 47, paper, 233)
    type('酒 場', x, 152, 76, paper, 230)
    rect(34, 228, 197, 3, straw)
    type('Di PUNTO', x, 277, 41, straw, 241, '600', true)
    rect(0, 350, 265, 94, paper)
    type('B1・B2', x, 395, 49, ink, 223)
  })
  // Illustrated menu and notices are original. No copied advertising,
  // prices, phone numbers or QR codes.
  field(plate.grape, '#ead8b0', (x) => {
    type('W I N E', x, 39, 38, scarlet, 228, 'bold', true)
    ellipse(x, 124, 100, 44, 0.3, '#fff7e7')
    for (let i = 0; i < 17; i++) {
      const u = x + Math.cos(i * 2.4) * Math.sqrt(i) * 18,
        v = 123 + Math.sin(i * 2.4) * Math.sqrt(i) * 7
      ellipse(u, v, 20, 12, 0.3, '#da7960')
      ellipse(u, v + 4, 17, 4, 0.3, '#ffac90')
    }
    type('生ハムとワイン', x, 201, 27, ink, 246)
    for (let i = 0; i < 8; i++) rect(24, 239 + 12 * i, i % 2 ? 164 : 218, 3, '#937f68')
    type('Di PUNTO', x, 352, 24, scarlet, 203, 'bold', true)
  })
  // A separate board on the street. Chalk lettering changes more often
  // than the illuminated menu on the wall. No date, price or timetable.
  field(plate.chalk, '#28202a', (x) => {
    type('WINE BAR', x, 24, 23, straw, 132, '600', true)
    rect(13, 44, 120, 2, '#b79a6e')
    for (let j = 0; j < 2; j++) {
      const u = x + (j - 0.5) * 42
      ellipse(u, 83, 19, 25, 0.08, paper)
      ellipse(u, 83, 17, 23, 0.08, '#28202a')
      ellipse(u - 1, 91, 15, 13, 0.08, j ? '#d6a55b' : '#bb3448')
      rect(u - 2, 106, 3, 30, paper)
      ellipse(u, 137, 17, 2, 0, paper)
    }
    type('赤 と 白', x, 164, 23, paper, 130)
    type('グラスワイン', x, 194, 18, straw, 134)
    rect(13, 215, 120, 2, '#b79a6e')
    type('B1 ・ B2', x, 244, 24, paper, 121)
  })
  field(plate.offer, '#ececec', (x) => {
    rect(0, 0, 296, 78, navy)
    type('MIZUHO', x, 39, 48, paper, 215)
    ellipse(105, 178, 89, 84, -0.1, '#95cfdd')
    ellipse(197, 207, 68, 71, 0.23, '#4a7ab3')
    type('みずほ', x, 186, 47, paper, 217)
    type('ご 利 用 案 内', x, 304, 29, ink, 232)
    rect(52, 343, 194, 7, navy)
  })
  field(plate.street, '#fff5cf', (x) => {
    rect(0, 0, 270, 79, '#ad2d24')
    type('XIN CHÀO', x, 38, 33, paper, 245)
    ellipse(x, 169, 97, 74, 0, '#c49973')
    ellipse(x, 164, 90, 72, 0, '#f9f7e6')
    for (let i = 0; i < 95; i++)
      ellipse(
        x + 7.6 * Math.sqrt(i) * Math.cos(i * 2.4),
        164 + 5.73 * Math.sqrt(i) * Math.sin(i * 2.4),
        9,
        6,
        i,
        ['#519046', '#cc7547', '#f8cc75', '#ae7844'][i % 4],
      )
    type('VIỆT   NAM', x, 285, 39, '#803a12', 236, 'bold', true)
    type('ベトナム料理', x, 339, 26, ink, 214)
  })
  field(plate.tobu, '', (x, y) => {
    type('T O B U', x, y, 112, '#edd4a0', 482, '400')
  })
  field(plate.visitor, '#272629', (x) => {
    type('東武百貨店', x, 49, 54, paper, 386, '600', true)
    type('IKEBUKURO   •   1F', x, 109, 24, straw, 366)
  })
  field(plate.show, '#b72d3c', (x) => {
    type('東 武 の', x, 43, 31, paper, 280, '500', true)
    type('大北海道展', x, 118, 62, '#fff0c7', 318, 'bold', true)
    ellipse(x, 270, 139, 115, 0, '#fff2d7')
    ellipse(x, 270, 121, 103, 0.12, '#46311b')
    ellipse(x, 270, 112, 92, 0, '#fdedd9')
    for (let i = 0; i < 160; i++) {
      const r = Math.sqrt(i)
      ellipse(
        x + Math.cos(i * 2.4) * r * 8,
        270 + Math.sin(i * 2.4) * r * 6.4,
        10,
        8,
        0,
        ['#da592c', '#fac578', '#416859', '#de3327'][i % 4],
      )
    }
    for (let j = -1; j < 2; j++) ellipse(x + j * 39, 295 - j * 28, 50, 15, 0.8, '#ff9c62')
    type('8F　催事場', x, 433, 27, paper, 297)
  })
  field(plate.flowers, '#236455', (x) => {
    for (let i = 0; i < 19; i++) {
      const u = x + Math.sin(i * 2.4) * Math.sqrt(i) * 28,
        v = 264 + Math.cos(i * 2.4) * Math.sqrt(i) * 32
      for (let j = 0; j < 7; j++) {
        const a = (2 * Math.PI * j) / 7
        ellipse(
          u + 18 * Math.cos(a),
          v + 18 * Math.sin(a),
          17,
          7,
          a,
          ['#fff1b4', '#ebb9a1', '#ffca40', '#fdeddd'][i % 4],
        )
      }
      ellipse(u, v, 8, 7, 0, '#b76923')
    }
    type('花めぐり', x, 63, 57, paper, 254, '500', true)
    type('TOBU   IKEBUKURO', x, 437, 22, straw, 262)
  })
  field(plate.foyer, '#f7efdf', (x) => {
    type('1 F', x, 58, 55, ink, 246, '600', true)
    for (const [i, t] of [
      '婦人服飾雑貨',
      'アクセサリー',
      'ハンドバッグ',
      '婦 人 靴 下',
      '池袋駅 西口',
    ].entries()) {
      rect(29, 108 + i * 67, 266, 2, '#b0916c')
      type(t, x, 141 + i * 67, 27, i === 4 ? scarlet : ink, 261, '500')
    }
  })
  field(plate.scarves, '#ebe4d0', (x) => {
    for (let j = 0; j < 54; j++) {
      const u = 46 + ((j * 127) % 533),
        v = 46 + Math.sin(4.7 * j) * 12 + ((j * 47) % 269)
      ellipse(u, v, 34, 12, -j * 1.6, ['#5f7e80', '#a04532', '#d8b582', '#deb59a', '#30404c'][j % 5])
    }
    rect(65, 106, 490, 151, '#f8f2e4')
    type('S I L K     &     L I N E N', x, 173, 37, ink, 456, '400', true)
    type('TOBU    IKEBUKURO', x, 221, 15, ink, 366)
  })
  field(plate.watch, '#13383d', (x) => {
    for (let i = 0; i < 24; i++) {
      const t = (2 * Math.PI * i) / 24
      ellipse(x + 99 * Math.sin(t), 152 + 99 * Math.cos(t), 7, 11, Math.PI - t, straw)
    }
    ellipse(x, 155, 26, 29, 0.6, '#c4995b')
    ellipse(x - 4, 149, 21, 19, 0.7, '#ffecca')
    type('J E W E L R Y', x, 311, 31, paper, 320, '400', true)
  })
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  cache.set(w, tex)
  return tex
}
