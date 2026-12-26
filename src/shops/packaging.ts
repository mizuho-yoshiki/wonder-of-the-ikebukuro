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
  ['しっとり', 'MOIST', 0xf2dfd7, '#f8ede5', '#883939', '#ce7a7f', 980],
  ['うるおい', 'WATER', 0x8dc9df, '#e0f7ff', '#205383', '#2f8fc2', 780],
  ['朝の光', 'UV CARE', 0xf9ce62, '#ffefb0', '#8c392a', '#ed7831', 1280],
  ['白い泡', 'WASH', 0xdfe9db, '#eff3df', '#344442', '#528175', 690],
  ['つや髪', 'SHAMPOO', 0x623d2d, '#483338', '#f7edcb', '#b59152', 1180],
  ['花の香', 'TREATMENT', 0xe4b7bf, '#fce4e3', '#864258', '#c37c89', 1180],
  ['手洗い', 'HAND SOAP', 0xffefdb, '#fbeadd', '#7b4635', '#dd7d49', 458],
  ['ボディ', 'BOTANICAL', 0x4d8265, '#eff7e6', '#21512d', '#71aa56', 840],
  ['アイカラー', 'Palette', 0xcb8c78, '#fce2d6', '#712b39', '#bd554e', 1480],
  ['頬紅', 'Rose', 0xd3acbd, '#773746', '#ffece4', '#e8ac8c', 1380],
  ['リップ', 'rouge', 0xbc3556, '#3a2d40', '#ffe1dc', '#f2527e', 880],
  ['せっけん', 'PURE', 0x98b0a1, '#fefde6', '#185949', '#76a59e', 298],
] as const

// The bottom strip of the same texture carries removable aisle and sale cards.
export const offer = (id: number): Label => [5 + id * 255, 856, 248, 150]

// Keep signs tied to the department. In particular, do not reuse a
// cosmetics panel as a promotion for food when changing shelf assortments.
export const promotion = {
  special: offer(0),
  cosmetics: offer(1),
  household: offer(2),
  points: offer(3),
  arrival: offer(4),
  coffee: offer(5),
  rice: offer(6),
  noodles: offer(7),
}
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
    } else if (id >= 24) {
      // Avoid a single house label spanning unrelated categories. Packs on
      // the same facing retain their real price and the same identity at both LODs.
      if (id === 25 || id === 27 || id === 30 || id === 35) {
        const stripe = id === 25 ? '#0872ac' : id === 30 ? '#c7451a' : id === 27 ? '#064f81' : '#287864'
        rect(stripe, 0, 0, w, 48)
        word(subtitle, 21, 82, 26, 'white', 131)
        for (let i = 0; i < 9; i++) {
          const px = 14 + ((i * 34) % 147),
            py = 61 + ((i * 33) % 82)
          ellipse(accent, px, py, 7 + i, 7 + i)
          ellipse(paper, px - 2, py + 1, 5 + i, 5 + i)
        }
        c.save()
        c.translate(82, 106)
        c.rotate(-0.12)
        rect(paper, -82, -27, 164, 53)
        word(name, 42, 0, 2, stripe, 144, 'serif')
        c.restore()
        rect(accent, 0, 154, w, 30)
        word(
          id === 30 ? '泡タイプ' : id === 25 ? '保湿化粧水' : id === 27 ? '洗顔料' : '無香料',
          19,
          82,
          169,
          'white',
          122,
        )
      } else if (id === 26) {
        rect('#f69514', 0, 0, 164, 116)
        for (let i = 0; i < 16; i++)
          ellipse(
            paper,
            82 + Math.sin(i * 0.3927) * 46,
            62 + Math.cos(i * 0.3927) * 46,
            3,
            10,
            -i * 0.3927,
          )
        ellipse('#fff8d8', 82, 62, 32, 32)
        word('UV', 32, 82, 63, ink, 61)
        word(name, 35, 82, 139, ink, 136, 'serif')
        word(subtitle, 18, 82, 173, ink, 111)
      } else if (id >= 32) {
        rect(ink, 9, 15, 146, 98)
        const tints = ['#b55861', '#cb9b81', '#ca3b51', '#9b6452']
        for (let j = 0; j < (id === 34 ? 1 : 4); j++) {
          if (id === 34) {
            rect('#b7987d', 27, 51, 89, 24)
            ellipse(accent, 116, 63, 17, 12, -0.17)
            rect('#531b26', 24, 44, 51, 38)
          } else ellipse(tints[(j + id) % 4], 52 + (j % 2) * 59, 41 + (j >> 1) * 45, 25, 19)
        }
        word(subtitle, 20, 82, 132, ink, 134, 'serif')
        word(name, 26, 82, 165, ink, 138)
      } else {
        const motif = id - 24
        const brand = id === 24 ? 'S O I' : id === 28 ? 'SILK' : id === 29 ? 'Fleur' : 'HERBS'
        word(brand, 24, 82, 32, ink, 136, 'serif')
        c.save()
        c.translate(82, 85)
        for (let j = 0; j < 5 + (motif % 4); j++) {
          c.rotate((2 * Math.PI) / (5 + (motif % 4)))
          ellipse(j % 2 ? accent : ink, 17, 0, 21, 5 + (motif % 4))
        }
        ellipse(paper, 0, 0, 9, 9)
        c.restore()
        word(name, 24, 82, 143, ink, 143)
        word(subtitle, 16, 82, 171, ink, 134)
      }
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
  const offers = [
    ['おすすめ', '今週の特価', '#ffe53c', '#b42618'],
    ['化粧品', 'COSMETICS', '#ffe7ed', '#7a2949'],
    ['日用品', 'DAILY CARE', '#14649b', '#fffbe7'],
    ['ポイント', 'カード受付中', '#ffce00', '#1f3979'],
    ['新商品', 'NEW ARRIVAL', '#cb2c27', '#fff6c2'],
    ['挽きたて', 'COFFEE', '#563122', '#fff3d0'],
    ['おにぎり', 'こだわりのお米', '#19614e', '#fff5d4'],
    ['カップ麺', '税込 198 円', '#992d20', '#ffe4ac'],
  ]
  for (const [id, [name, note, paper, ink]] of offers.entries()) {
    const [x, y, w, h] = offer(id)
    rect(paper, x - 2, y - 2, w + 4, h + 4)
    rect(ink, x + 6, y + 6, w - 12, h - 12)
    rect(paper, x + 9, y + 9, w - 18, h - 18)
    word(name, 54, x + w / 2, y + 53, ink, w - 31)
    rect(ink, x + 16, y + 94, w - 32, 39)
    word(note, 24, x + w / 2, y + 113, paper, w - 43)
  }
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = mobile ? 2 : 4
  maps.set(mobile, map)
  return map
}
