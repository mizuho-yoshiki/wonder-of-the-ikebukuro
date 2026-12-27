import * as T from 'three'
import type { World } from '../world.ts'
import { blank, type Label } from './signs.ts'

// Both sides of the park share a print sheet. Every illustration is drawn
// here. The white island used by plain stock must stay clear of the artwork.
export const coffeeBoard = (i: number): Label => [0, i * 228, 900, 228]
export const leaflet = (i: number): Label => [552 + (i % 4) * 98, 696 + (i >> 2) * 160, 98, 160]
export const filmScreen: Label = [0, 698, 544, 316]
export const brewery: Label = [1044, 0, 1004, 191]
export const lobbyLogo: Label = [1044, 200, 504, 118]
export const beerList: Label = [1044, 326, 504, 624]
export const valance: Label = [1044, 958, 504, 58]
export const deskSign = (i: number): Label => [1564, 196 + i * 96, 480, 96]
export const facilities: Label = [905, 368, 132, 44]
export const visitorMap: Label = [1564, 692, 480, 276]
export const snackSign: Label = [905, 0, 132, 210]
export const cupSeal: Label = [905, 217, 132, 132]
export const crest = (i: number): Label => [910 + (i % 2) * 65, 583 + Math.floor(i / 2) * 55, 58, 52]
export const scoopLabel = (i: number): Label => [950, 696 + i * 80, 88, 78]
export const filling = (i: number): Label => [1564 + i * 120, 972, 120, 51]
export const roast: Label = [909, 425, 115, 67]
type Brush = CanvasRenderingContext2D
const white = '#f9f5e8',
  coal = '#19212c',
  ochre = '#fbbb63'
function ink(
  c: Brush,
  t: string,
  x: number,
  y: number,
  px: number,
  color = white,
  max = 999,
  face = 'sans-serif',
) {
  c.font = 'bold ' + px + 'px ' + face
  c.textAlign = 'center'
  c.fillStyle = color
  c.fillText(t, x, y, max)
}
function oval(c: Brush, x: number, y: number, w: number, h: number, color: string, rot = 0) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, rot, 0, Math.PI * 2)
  c.fill()
}
function brew(c: Brush, x: number, y: number, drink: number) {
  c.save()
  c.translate(x, y)
  const cold = drink % 2
  c.fillStyle = white
  if (!cold) {
    oval(c, 0, 56, 59, 8, '#d0dad8')
    oval(c, 46, 27, 18, 19, white)
    oval(c, 46, 27, 12, 12, coal)
  }
  const h = cold ? 95 : 55
  c.fillStyle = white
  c.beginPath()
  c.moveTo(-45, 53 - h)
  c.lineTo(45, 53 - h)
  c.lineTo(34, 48)
  c.quadraticCurveTo(0, 65, -34, 48)
  c.fill()
  const color = ['#815237', '#c26730', '#8dae52', '#d95444', '#aa6440', '#8a4e29'][drink]
  oval(c, 0, 54 - h, 45, 11, white)
  oval(c, 0, 54 - h, 39, 8, color)
  if (cold) {
    c.fillStyle = color
    c.fillRect(-31, 70 - h, 62, h - 25)
    for (let i = 0; i < 6; i++) oval(c, ((i % 3) - 1) * 19, -20 + 26 * (i >> 1), 8, 10, '#fff4ce91', i)
    oval(c, 16, -47, 12, 23, ochre, 0.73)
    oval(c, -4, -46, 19, 7, '#80ad5c', -0.36)
  } else {
    for (let j = 0; j < 3; j++) oval(c, 11 * j - 13, 54 - h, 7, 4, white, j * 0.21)
    c.strokeStyle = '#ffffffaa'
    c.lineWidth = 3
    for (let i = -1; i <= 1; i++) {
      const x = i * 14
      c.beginPath()
      c.moveTo(x, -16)
      c.bezierCurveTo(x + 14, -31, x - 13, -36, x + 1, -53)
      c.stroke()
    }
  }
  c.restore()
}
function chalk(c: Brush) {
  const names = [
    'ブレンド',
    'ミルクティー',
    '抹茶ラテ',
    'フルーツティー',
    'カプチーノ',
    'アイスコーヒー',
  ]
  for (let k = 0; k < 3; k++) {
    c.save()
    c.translate(0, 228 * k)
    c.fillStyle = coal
    c.fillRect(0, 0, 900, 228)
    c.strokeStyle = '#b6c2bd'
    c.lineWidth = 1.6
    c.strokeRect(10, 10, 880, 208)
    if (k === 1) {
      ink(c, 'GLOBAL RING', 450, 99, 59, white, 416, 'Georgia,serif')
      ink(c, 'COFFEE     &     SANDWICHES', 450, 148, 23, ochre)
      for (const x of [121, 768]) {
        c.save()
        c.translate(x, 111)
        c.rotate(x > 450 ? 0.19 : -0.24)
        oval(c, 0, 0, 92, 75, '#dde7df')
        oval(c, 0, 0, 86, 69, '#56616b')
        for (const [i, f] of ['#e5b473', '#f7e6c2', '#92ae58', '#e9a84b', '#fff3cc'].entries()) {
          c.fillStyle = f
          c.fillRect(-59, -15 - i * 9, 118, 11)
        }
        for (const r of [-1, 0, 1]) oval(c, r * 28, 27 + 4 * r, 20, 11, '#d47e39', r)
        c.restore()
      }
    } else {
      ink(c, k ? 'TEA & SODA' : 'COFFEE', 141, 86, 37, white, 217, 'Georgia,serif')
      ink(c, k ? 'お茶とソーダ' : 'コーヒー', 140, 130, 23)
      ink(c, 'HOT   /   ICED', 140, 168, 21, ochre)
      for (let i = 0; i < 3; i++) {
        const n = (k === 0 ? [0, 4, 5] : [1, 2, 3])[i],
          x = 354 + i * 207
        brew(c, x, 89, n)
        ink(c, names[n], x, 187, 22, white, 177)
      }
    }
    c.restore()
  }
}
function guide(c: Brush) {
  c.save()
  c.translate(0, 698)
  const sky = c.createLinearGradient(0, 0, 0, 268)
  sky.addColorStop(0, '#202b55')
  sky.addColorStop(1, '#da785c')
  c.fillStyle = sky
  c.fillRect(0, 0, 544, 316)
  for (let i = 0; i < 17; i++) {
    c.fillStyle = i % 2 ? '#15223f' : '#243855'
    const h = 128 + Math.sin(i * 7) * 48
    c.fillRect(i * 34, 316 - h, 36, h)
    c.fillStyle = '#f4c28d'
    for (let j = 0; j < 10; j++)
      if ((i + j) % 5) c.fillRect(i * 34 + 4 + (j % 3) * 9, 329 - h + Math.floor(j / 3) * 12, 4, 5)
  }
  for (const x of [86, 458]) {
    c.fillStyle = '#101929'
    c.fillRect(x - 5, 150, 10, 140)
  }
  for (let i = 0; i < 4; i++) {
    c.strokeStyle = '#f5cf91'
    c.lineWidth = 5
    c.beginPath()
    c.ellipse(272, 151 + i * 3, 215 - i * 8, 28, 0, 0, 2 * Math.PI)
    c.stroke()
  }
  ink(c, '池 袋   |   I K E B U K U R O', 272, 76, 24)
  c.restore()
  for (let i = 0; i < 8; i++) {
    const [x, y] = leaflet(i)
    const col = ['#087e8c', '#c26c46', '#334589', '#a82d43', '#c79533', '#538e56', '#21639b', '#713076'][
      i
    ]
    c.fillStyle = col
    c.fillRect(x, y, 98, 160)
    ink(c, ['池袋', '散歩', 'Tokyo', '演劇', '音楽', '公園', 'ART', 'MAP'][i], x + 49, y + 38, 27)
    oval(c, x + 49, y + 87, 33, 33, '#ffdda5')
    for (let j = 0; j < 4; j++) {
      c.fillStyle = col
      c.fillRect(x + 17 + 16 * j, y + 72 + ((j * i) % 3) * 13, 15, 41)
    }
    ink(c, 'TOSHIMA', x + 49, y + 144, 13)
  }
  c.save()
  c.translate(1564, 692)
  c.fillStyle = '#162636'
  c.fillRect(0, 0, 480, 276)
  ink(c, '池袋西口公園', 122, 56, 28)
  ink(c, 'WEST GATE PARK', 120, 82, 16)
  c.strokeStyle = white
  c.lineWidth = 6
  c.strokeRect(241, 42, 149, 189)
  c.beginPath()
  c.arc(316, 130, 57, 0, 2 * Math.PI)
  c.stroke()
  oval(c, 379, 143, 11, 11, '#eb5547')
  ink(c, '駅　→', 432, 149, 18)
  c.restore()
}
// Thin lettering on the white fabric below the canopy, separate from
// the illuminated fascia on the glass.
function canopyName(c: Brush) {
  c.save()
  c.translate(valance[0], valance[1])
  c.clearRect(0, 0, valance[2], valance[3])
  c.lineWidth = 3.5
  c.strokeStyle = '#5c4a3a'
  for (const r of [20, 14, 8]) {
    c.beginPath()
    c.arc(28, 29, r, -Math.PI * 0.25, 1.45 * Math.PI)
    c.stroke()
  }
  ink(c, 'GLOBAL RING CAFÉ', 275, 45, 45, '#3f362e', 428)
  c.restore()
}

function belgian(c: Brush) {
  c.save()
  c.translate(1044, 0)
  c.clearRect(0, 0, 1004, 191)
  c.shadowBlur = 4
  c.shadowColor = '#2a1214'
  c.shadowOffsetY = 5
  ink(c, 'B E L G', 153, 124, 83, white, 270, 'Georgia,serif')
  ink(c, 'A U B E', 516, 124, 83, white, 270, 'Georgia,serif')
  ink(c, 'Café', 722, 59, 42, white, 181, 'Georgia,serif')
  ink(c, 'Brasserie', 831, 138, 81, white, 318, 'Georgia,serif')
  c.lineWidth = 17
  c.lineCap = 'round'
  c.strokeStyle = '#ef317a'
  c.beginPath()
  c.moveTo(300, 122)
  c.bezierCurveTo(418, 28, 271, 23, 369, 122)
  c.stroke()
  c.restore()
  c.save()
  // The second line belongs to the raised gallery lettering only.
  // The garden glass instead bears the larger Café Brasserie script.
  c.translate(lobbyLogo[0], lobbyLogo[1])
  c.clearRect(0, 0, 504, 118)
  c.shadowColor = '#52282d'
  c.shadowOffsetY = 4
  for (const [word, x] of [
    ['B E L G', 116],
    ['A U B E', 388],
  ] as const) {
    ink(c, word, x, 67, 68, white, 211, 'Georgia,serif')
    c.lineWidth = 3
    c.strokeStyle = '#25224b'
    c.strokeText(word, x, 67, 211)
  }
  c.lineCap = 'round'
  c.lineWidth = 13
  c.strokeStyle = '#d82875'
  c.beginPath()
  c.moveTo(229, 64)
  c.bezierCurveTo(287, 14, 223, 6, 275, 62)
  c.stroke()
  c.shadowOffsetY = 2
  ink(c, 'B E L G I A N   B R A S S E R I E', 252, 94, 24, white, 350, 'Georgia,serif')
  c.restore()
  c.save()
  c.translate(beerList[0], beerList[1])
  c.scale(1, beerList[3] / 810)
  c.fillStyle = '#22232b'
  c.fillRect(0, 0, 504, 810)
  c.strokeStyle = '#e8b65f'
  c.lineWidth = 4
  c.strokeRect(14, 14, 476, 782)
  ink(c, 'BELG AUBE', 252, 96, 54, white, 450, 'Georgia,serif')
  ink(c, 'BELGIAN  DRAFT  BEER', 252, 156, 29, ochre)
  for (let i = 0; i < 3; i++) {
    const x = 124 + i * 128
    oval(c, x, 295, 43, 69, ['#efac3e', '#ac5030', '#c89143'][i])
    oval(c, x, 242, 43, 21, white)
    c.fillStyle = '#f4eae0'
    c.fillRect(x - 4, 352, 8, 45)
    oval(c, x, 398, 31, 6, white)
  }
  ;['本日の樽生', '牛肉のビール煮', 'ムール貝の白ワイン蒸し', 'ベルギーワッフル'].forEach((name, i) =>
    ink(c, name, 252, 476 + i * 72, 32),
  )
  ink(c, 'BRASSERIE   /   TOKYO', 252, 763, 24, ochre)
  c.restore()
}
const cache = new WeakMap<World, T.Texture>()
export function parkArt(w: World) {
  const cached = cache.get(w)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = w.mobile ? 1024 : 2048
  canvas.height = canvas.width / 2
  const c = canvas.getContext('2d')!
  if (w.mobile) c.scale(0.5, 0.5)
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 2048, 1024)
  chalk(c)
  guide(c)
  belgian(c)
  canopyName(c)
  ;['ORDER', 'PICK UP', 'TAKE OUT', 'SOFT SERVE', 'INFORMATION'].forEach((v, i) => {
    const [x, y] = deskSign(i)
    c.fillStyle = '#201f1b'
    c.fillRect(x, y, 480, 96)
    ink(c, v, x + 240, y + 69, 58, white, 429)
  })
  c.fillStyle = '#fcf1db'
  c.fillRect(905, 0, 132, 210)
  ink(c, 'NUTS', 971, 49, 32, coal)
  for (let i = 0; i < 15; i++)
    oval(c, 934 + (i % 4) * 24, 78 + (i >> 2) * 22, 9, 13, i % 2 ? '#855935' : '#bb873e', i * 0.7)
  ink(c, '量り売り', 971, 190, 23, coal)
  // Cashews, dried fruit, banana chips and almonds. A single wrapped
  // illustration supplies the deeper pieces, with modelled pieces on top.
  const shades = [
    ['#8a5931', '#fad394', '#c99055', '#ebcc90'],
    ['#472122', '#f8b546', '#652318', '#c47928'],
    ['#b47c32', '#fff1a4', '#d6974a', '#ffe5a1'],
    ['#73361e', '#c46a31', '#9b5124', '#ab632b'],
  ]
  for (let i = 0; i < 4; i++) {
    const [x, y, w, h] = scoopLabel(i)
    c.fillStyle = '#372a27'
    c.fillRect(x, y, w, h)
    ink(c, 'by Weight', x + 44, y + 23, 11, ochre, 76)
    ink(
      c,
      ['Cashew', 'Dry Fruit', 'Banana', 'Almond'][i],
      x + 44,
      y + 48,
      17,
      white,
      76,
      'Georgia,serif',
    )
    ink(c, ['カシュー', 'ドライフルーツ', 'バナナ', 'アーモンド'][i], x + 44, y + 65, 10, white, 70)
    const [u, v, a, b] = filling(i)
    const palette = shades[i]
    c.save()
    c.beginPath()
    c.rect(u, v, a, b)
    c.clip()
    c.fillStyle = palette[0]
    c.fillRect(u, v, a, b)
    for (let k = 0; k < 240; k++) {
      const px = u + a * ((((Math.sin(k * 673.281 + i) * 3493.71) % 1) + 1) % 1),
        py = v + b * ((((Math.sin(k * 134.393) * 941.75) % 1) + 1) % 1)
      const phi = Math.sin(k * 79.35) * 1.84
      const r = i === 2 ? 4.9 : i === 1 ? 3.2 : 3.8
      oval(c, px, py, r, r * 0.749, palette[k % 4], phi)
      oval(c, px, py - 0.35, r * 0.679, r * 0.352, i === 2 ? '#bb7739' : '#fffab13e', phi)
    }
    c.restore()
  }
  oval(c, 971, 283, 61, 61, '#593b25')
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = '#f3dea3'
    c.lineWidth = 4
    c.beginPath()
    c.ellipse(971, 270 + i * 13, 38, 23, -0.28, 0, 2 * Math.PI)
    c.stroke()
  }
  c.fillStyle = '#4a352f'
  c.fillRect(...roast)
  ink(c, 'R I N G', 966, 456, 22, '#fff2c8', 100, 'Georgia,serif')
  ink(c, 'ROAST', 966, 479, 15, ochre)
  for (const [i, t] of ['BL', 'IPA', 'TR', 'SA'].entries()) {
    const [x, y, w, h] = crest(i)
    c.clearRect(x, y, w, h)
    oval(c, x + 29, y + 26, 25, 25, '#f9ebcb')
    oval(c, x + 29, y + 26, 22, 22, ['#832e20', '#a3662e', '#4a3b4d', '#1a5759'][i])
    ink(c, '✦', x + 29, y + 17, 13, ochre)
    ink(c, t, x + 29, y + 34, 17, white, 38, 'Georgia,serif')
    c.fillStyle = '#fbd085'
    c.fillRect(x + 19, y + 37, 20, 2)
  }
  c.clearRect(...facilities)
  c.save()
  c.translate(911, 374)
  c.scale(0.148, 0.152)
  c.fillStyle = c.strokeStyle = '#fff3d6'
  c.lineWidth = 16
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(12, 89)
  c.lineTo(107, 20)
  c.lineTo(202, 89)
  c.moveTo(107, 20)
  c.lineTo(107, 186)
  c.stroke()
  function circle(x: number, y: number, r: number) {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fill()
  }
  for (const x of [326, 476]) {
    circle(x, 33, 21)
    c.beginPath()
    c.moveTo(x - 53, 115)
    c.lineTo(x - 37, 67)
    c.lineTo(x + 37, 67)
    c.lineTo(x + 53, 115)
    c.moveTo(x - 18, 125)
    c.lineTo(x - 18, 188)
    c.moveTo(x + 18, 125)
    c.lineTo(x + 18, 188)
    c.stroke()
    c.beginPath()
    c.moveTo(x - 23, 62)
    c.lineTo(x + 23, 62)
    const hem = x === 326 ? 25 : 49
    c.lineTo(x + hem, 142)
    c.lineTo(x - hem, 142)
    c.fill()
  }
  circle(637, 28, 18)
  c.beginPath()
  c.arc(659, 129, 58, 0.4, 4.6)
  c.stroke()
  c.beginPath()
  c.moveTo(639, 57)
  c.lineTo(650, 105)
  c.lineTo(721, 105)
  c.lineTo(753, 166)
  c.lineTo(780, 156)
  c.moveTo(647, 77)
  c.lineTo(710, 77)
  c.stroke()
  c.restore()
  c.fillStyle = '#fff'
  c.fillRect(...blank)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  cache.set(w, tex)
  return tex
}
