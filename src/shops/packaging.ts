import * as T from 'three'
import type { Label } from './signs.ts'

// Original sleeve art. The title, colour, and price share a catalogue
// index, including where a facing is missing. All values are illustrative.
export const stockList = [
  ['里の雪', '純米吟醸', 0x23463b, '#efead8', '#1e3334', '#ae1f21', 840],
  ['宵桜', '梅酒', 0x693021, '#742634', '#ffedbb', '#df9393', 760],
  ['青波', '本醸造', 0x183740, '#184963', '#eee7cc', '#65b5be', 720],
  ['千秋', '大吟醸', 0x663110, '#1f2224', '#efd295', '#a81a2a', 940],
  ['玉雫', '辛口', 0x938349, '#e0d59c', '#254438', '#977046', 660],
  ['宙', '生貯蔵', 0x253239, '#f3efe2', '#2c2734', '#a42d1b', 820],
  ['深蒸茶', '緑茶', 0x797638, '#327249', '#fff8c8', '#a5b54d', 148],
  ['みかん', '果汁', 0xee9624, '#ffdc56', '#a02d20', '#ef6e23', 168],
  ['珈琲', '深煎り', 0x482719, '#291e18', '#f5dcc1', '#b28253', 138],
  ['ミルク', '高原牛乳', 0xf6f0db, '#fffaf0', '#1e4e89', '#5fabbd', 189],
  ['ぶどう', '果汁', 0x542e52, '#594064', '#fff4cf', '#bc90ba', 175],
  ['天然水', '軟水', 0x9bcbd9, '#efeedd', '#184379', '#54b3be', 108],
  ['ポテト', 'うす塩', 0xdca032, '#f2be3a', '#b43619', '#ee6c26', 168],
  ['炭火焼', 'しょうゆ', 0xa73921, '#a83224', '#ffe8ae', '#e18b34', 198],
  ['ナッツ', '素焼き', 0xe0ceab, '#e5d3ab', '#613920', '#ad6048', 210],
  ['塩豆', '北海道産', 0x386650, '#387158', '#fff7d6', '#a7c567', 132],
  ['チョコ', 'ビター', 0x472828, '#582731', '#fff4d9', '#b58750', 168],
  ['バター', 'クッキー', 0xeee1ba, '#f9e6b1', '#564336', '#dc9532', 185],
  ['香る茶', '抹茶菓子', 0x648647, '#628541', '#fffbe4', '#acb97b', 220],
  ['苺ミルク', 'ウェハース', 0xdf9388, '#f5b7b2', '#872733', '#d13e41', 198],
  ['ビスケ', 'ミルク', 0x4881a3, '#2a699d', '#fff1be', '#f2be57', 158],
  ['米菓', '海苔塩', 0x233844, '#223947', '#ffedc8', '#cf5033', 148],
  ['はちみつ', 'かりんとう', 0xf1b751, '#f4c567', '#662417', '#ca722d', 189],
  ['果実', 'ゼリー', 0xe6e3cf, '#fefbea', '#ac3a2f', '#ed7235', 226],
] as const

export const sleeve = (item: number): Label => [
  16 + (item % 12) * 168,
  Math.floor(item / 12) * 208 + 4,
  164,
  200,
]
export const price = (item: number): Label => [
  16 + (item % 12) * 168,
  630 + Math.floor(item / 12) * 72,
  164,
  66,
]
const maps = new Map<boolean, T.Texture>()

export function productAtlas(mobile: boolean) {
  if (maps.has(mobile)) return maps.get(mobile)!
  const sheet = document.createElement('canvas')
  sheet.width = mobile ? 1024 : 2048
  sheet.height = sheet.width / 2
  const c = sheet.getContext('2d')!
  c.scale(sheet.width / 2048, sheet.width / 2048)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#f6eddb'
  c.fillRect(0, 0, 2048, 1024)
  function rect(color: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  function word(
    text: string,
    size: number,
    x: number,
    y: number,
    color: string,
    w = 146,
    face = 'sans-serif',
  ) {
    c.font = 'bold ' + size + 'px ' + face
    c.fillStyle = color
    c.fillText(text, x, y, w)
  }
  function ellipse(color: string, x: number, y: number, rx: number, ry: number, r = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2)
    c.fill()
  }
  for (const [id, [name, subtitle, , paper, ink, accent, yen]] of stockList.entries()) {
    const [x, y, w, h] = sleeve(id)
    c.save()
    c.translate(x, y)
    rect(paper, -2, -3, w + 4, h + 6)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    rect(accent, 0, 6, w, 4)
    rect(accent, 0, 188, w, 5)
    if (id < 6) {
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = accent
        c.lineWidth = 1.6
        c.beginPath()
        c.arc(14 + i * 27, 189, 18, Math.PI, 2 * Math.PI)
        c.stroke()
      }
      rect(accent, 12, 24, 23, 60)
      ;[...subtitle].forEach((ch, j) => word(ch, 14, 23, 33 + 14 * j, paper))
      const spacing = name.length === 3 ? 46 : 62
      ;[...name].forEach((ch, j) =>
        word(ch, spacing, 84, 99 + (j - (name.length - 1) * 0.5) * spacing, ink, 79, 'serif'),
      )
      rect('#aa3026', 123, 133, 23, 26)
      word('蔵', 16, 135, 147, '#f8e9ce')
      word('池 袋', 12, 129, 36, ink)
    } else {
      const drink = id < 12
      rect(accent, 0, 159, w, 26)
      word(subtitle, 19, 82, 173, paper)
      c.save()
      c.translate(82, drink ? 104 : 109)
      c.rotate(-0.22)
      if (drink) {
        if (id === 6) {
          for (let j = 0; j < 3; j++) ellipse(accent, 21 * (j - 1), 4, 11, 37, (j - 1) * 0.92)
        } else if (id === 7 || id === 10) {
          const r = id === 7 ? 36 : 19
          for (let j = 0; j < (id === 7 ? 1 : 5); j++)
            ellipse(accent, (j % 2) * 32 - 13 + (j % 3) * 4, Math.floor(j / 2) * 21 - 17, r, r)
          ellipse('#469754', 23, -32, 21, 8, -0.61)
          ellipse('#fff3c0', -16, -19, 8, 4, -0.38)
        } else if (id === 8) {
          ellipse('#99714f', 0, 20, 54, 12)
          rect('#fff4db', -38, -17, 76, 35)
          ellipse('#c59356', 0, -17, 38, 11)
          ellipse('#492317', 0, -17, 32, 7)
        } else {
          for (let j = 0; j < 3; j++) {
            c.fillStyle = j === 1 ? ink : accent
            c.beginPath()
            c.moveTo(-66, 26 + j * 7)
            c.lineTo(j * 25 - 47, -15 - j * 8)
            c.lineTo(63, 26 + j * 6)
            c.fill()
          }
        }
      } else if (id === 23 || id === 19) {
        for (const [u, v] of [
          [-23, 2],
          [22, -4],
        ]) {
          ellipse('#af3538', u, v, 22, 29, -0.04)
          ellipse('#f86a55', u, v - 3, 19, 24)
          for (let j = 0; j < 3; j++) {
            ellipse('#f7d887', u - 11 + j * 10, v + 5 - j * 4, 2, 3)
            ellipse('#468446', u + (j - 1) * 9, v - 24, 6, 13, (j - 1) * 0.91)
          }
        }
      } else if (id === 16 || id === 18 || id === 22) {
        const chocolate = id === 16,
          tea = id === 18
        for (let j = 0; j < 6; j++) {
          const u = (j % 3) * 34 - 50,
            v = Math.floor(j / 3) * 29 - 28
          rect(tea ? '#3c5524' : chocolate ? '#371915' : '#904625', u, v, 33, 28)
          rect(tea ? '#b2c85d' : chocolate ? '#ad6650' : '#ffde91', u + 1, v + 1, 29, 21)
          rect(tea ? '#869938' : chocolate ? '#83452f' : '#df9638', u + 5, v + 5, 23, 17)
        }
      } else if (id === 14 || id === 15) {
        for (let j = 0; j < 12; j++) {
          const u = Math.sin(j * 2.4) * 14 * Math.sqrt(j),
            v = Math.cos(j * 2.4) * 10 * Math.sqrt(j)
          ellipse(id === 14 ? '#784223' : '#19441f', u, v + 3, 10, 19, j)
          ellipse(id === 14 ? '#bf783e' : '#bcd177', u, v, 10, 18, j)
          ellipse('#f6e4b1', u, v, 3, 13, j)
        }
      } else {
        for (let j = 0; j < 3; j++) {
          const u = (j - 1) * 34,
            v = j === 1 ? 9 : -7
          ellipse('#783919', u, v + 5, 30, 22, j * 0.82)
          ellipse('#e5a652', u, v, 30, 22, j * 0.82)
          ellipse('#f7d892', u, v - 3, 26, 17, j * 0.82)
          if (id === 21 || id === 13) rect('#343836', u - 16, v - 4, 33, 17)
          else if (id === 17 || id === 20)
            for (let k = 0; k < 5; k++)
              ellipse('#ac6337', u + 17 * Math.sin(k * 5), v + 10 * Math.cos(k * 5), 2.7, 2)
        }
      }
      c.restore()
      word(name, drink ? 39 : 41, 82, 45, ink, 148, drink ? 'serif' : 'sans-serif')
      word(drink ? 'IKÉ   /   DRINKS' : 'WEST   •   SELECTION', 10, 82, 18, ink)
    }
    c.restore()
    const [a, b, W, H] = price(id)
    c.save()
    c.translate(a, b)
    rect('#fff9e5', -2, -3, W + 4, H + 6)
    rect(id % 4 === 0 ? '#cc291a' : '#373226', 3, 3, 5, H - 6)
    word(name, 18, 65, 16, '#271d15', 102)
    word('¥' + yen, 34, 78, 44, '#a8251a', 116)
    for (let j = 0; j < 8; j++) rect('#33211a', 123 + j * 4, 13, (j % 3) + 1, 21)
    c.restore()
  }
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = mobile ? 2 : 4
  maps.set(mobile, map)
  return map
}
