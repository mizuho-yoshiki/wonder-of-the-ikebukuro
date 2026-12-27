import * as T from 'three'

// Pixel bounds in the shared sign sheet. All lettering and graphics are fictional.
export type Label = [number, number, number, number]
export const fascia = (i: number): Label => [0, i * 160, 1024, 160]
export const board = (i: number): Label => [i * 320, 512, 320, 416]
export const product = (i: number): Label => [i * 80, 936, 80, 80]
export const strip = (i: number): Label => [640 + i * 32, 936, 32, 80]
export const poster = (i: number): Label => [1024 + (i % 4) * 256, Math.floor(i / 4) * 352, 256, 352]
export const cloth = (i: number): Label => [1024 + i * 128, 720, 128, 196]
export const card = (i: number): Label => [1024 + i * 128, 936, 128, 80]
// Unused strip between the large shop names and the three easels.
export const extraKey = (i: number): Label => [i * 64, 480, 64, 32]
export const payPad: Label = [901, 936, 115, 80]
export const blank: Label = [968, 512, 48, 48]
export function paintedSigns() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 1024
  const c = sheet.getContext('2d')!
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const type = (
    s: string,
    x: number,
    y: number,
    size: number,
    color: string,
    width: number,
    font = 'serif',
    bold = 600,
  ) => {
    c.font = bold + ' ' + size + 'px ' + font
    c.textAlign = 'center'
    c.fillStyle = color
    c.fillText(s, x, y, width)
  }
  const disc = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  const border = (x: number, y: number, w: number, h: number, color: string, line = 2) => {
    c.strokeStyle = color
    c.lineWidth = line
    c.strokeRect(x, y, w, h)
  }
  const white = '#fff3d5',
    gold = '#efc689',
    black = '#232428'
  const paint = (area: Label, body: () => void) => {
    const [x, y, w, h] = area
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    body()
    c.restore()
  }
  rect(...blank, 'white')
  const red = '#ae221b',
    pine = '#083849',
    blue = '#173764',
    paper = '#ffe7bc'
  function sake(x: number, y: number) {
    for (let i = -1; i <= 1; i++) {
      const h = i === 0 ? 12 : 17
      rect(x + i * 24 - 9, y + h, 18, 28, gold)
      rect(x + i * 24 - 3, y + h - 10, 7, 12, gold)
      rect(x + i * 24 - 10, y + h + 7, 20, 12, '#321d14')
    }
  }
  function bowl(x: number, y: number, r: number) {
    c.save()
    c.translate(x, y)
    c.scale(r / 54, r / 54)
    c.beginPath()
    c.arc(0, 0, 54, 0, Math.PI)
    c.fillStyle = white
    c.fill()
    rect(-18, 47, 36, 12, white)
    rect(-47, 9, 94, 5, red)
    for (let j = 0; j < 3; j++) {
      const u = -22 + 22 * j
      c.beginPath()
      c.moveTo(u, -9)
      c.bezierCurveTo(u - 24, -33, u + 22, -38, u, -57)
      c.strokeStyle = white
      c.lineWidth = 6
      c.stroke()
    }
    c.restore()
  }
  paint(fascia(0), () => {
    rect(0, 0, 1024, 160, '#291b13')
    for (let k = 0; k < 25; k++) rect(0, k * 7, 1024, 1, '#e8c58416')
    border(8, 7, 1008, 146, '#9e7043', 3)
    type('大衆酒場', 191, 81, 49, gold, 242)
    type('炭火焼き・旬の肴', 190, 121, 23, white, 221)
    type('西 口 や', 563, 118, 108, white, 415, 'serif', 800)
    disc(884, 80, 55, red)
    sake(884, 57)
  })
  paint(fascia(1), () => {
    rect(0, 0, 1024, 160, '#fbfff8')
    for (const x of [0, 811]) {
      rect(x, 23, 213, 43, '#027e78')
      rect(x, 72, 213, 15, '#ff8e28')
      rect(x, 94, 213, 43, '#183e72')
    }
    type('PARK', 365, 116, 98, pine, 254, 'sans-serif', 900)
    type('MART', 646, 116, 98, '#047d70', 273, 'sans-serif', 900)
    disc(506, 84, 11, '#f48923')
  })
  paint(fascia(2), () => {
    rect(0, 0, 1024, 160, red)
    border(10, 9, 1004, 142, '#ffd088', 3)
    bowl(115, 78, 43)
    type('中華そば', 402, 110, 76, white, 379, 'serif', 800)
    type('梟', 717, 123, 124, white, 164, 'serif', 900)
    type('ふくろう', 896, 86, 31, gold, 155)
    type('池袋西口', 896, 119, 23, white, 155)
  })
  for (let i = 0; i < 3; i++)
    paint(board(i), () => {
      const ink = i === 1 ? pine : white,
        special = i === 1 ? red : gold
      c.scale(1, 416 / 496)
      rect(0, 0, 320, 496, ['#1b2020', '#fff8d9', '#221511'][i])
      border(12, 12, 296, 472, special)
      border(18, 18, 284, 460, special, 1)
      type(['本日の肴', '新 発 売', 'お品書き'][i], 160, 88, 46, ink, 251)
      type(['酒場　西口や', 'PARK MART', '中華そば　梟'][i], 160, 131, 21, special, 249)
      rect(36, 152, 248, 2, special)
      const lines = [
        ['焼鳥五本　680', 'もつ煮込　480', '出汁巻き　420', '生ビール　490'],
        ['手巻きおにぎり', '炭火焼きとり', '揚げたてチキン', '挽きたて珈琲'],
        ['醤油そば　850', '塩そば　880', '味玉そば　980', 'つけ麺　1050'],
      ][i]
      lines.forEach((s, k) => type(s, 160, 211 + k * 48, 30, ink, 255, 'sans-serif'))
      rect(36, 390, 248, 2, special)
      type(['一杯どうぞ', '24H   OPEN', '食券はこちら'][i], 160, 445, 27, ink, 243)
    })
  const backgrounds = [
    '#bf2114',
    '#213243',
    '#efbf2f',
    '#125848',
    '#114c8a',
    '#ae2c15',
    '#b82017',
    '#17273c',
  ]
  for (let i = 0; i < 8; i++) {
    paint(poster(i), () => {
      const bg = backgrounds[i]
      rect(0, 0, 256, 352, bg)
      if (i === 0) {
        // Curved ribs run all the way around the lantern in the material.
        for (const [n, ch] of [...'酒場'].entries())
          type(ch, 128, 151 + 153 * n, 143, black, 164, 'serif', 900)
        return
      }
      border(9, 9, 238, 334, white)
      if (i === 1) {
        type('炭 火', 128, 66, 38, gold, 215)
        type('焼', 128, 181, 112, white, 179)
        type('鳥', 128, 300, 111, white, 179)
      } else if (i === 2) {
        type('生ビール', 128, 67, 43, black, 217)
        rect(63, 112, 110, 165, white)
        rect(72, 132, 92, 132, '#fc9214')
        border(172, 137, 37, 85, white, 11)
        for (let k = 0; k < 4; k++) disc(83 + k * 23, 113, 21, '#ffffff')
        type('冷えてます', 128, 317, 24, red, 207)
      } else if (i === 3) {
        type('ごちそう', 128, 61, 36, white, 210)
        c.beginPath()
        c.moveTo(130, 102)
        c.lineTo(201, 217)
        c.lineTo(55, 217)
        c.closePath()
        c.lineWidth = 38
        c.lineJoin = 'round'
        c.strokeStyle = white
        c.stroke()
        c.fillStyle = white
        c.fill()
        rect(94, 167, 69, 71, black)
        type('おにぎり', 128, 306, 41, white, 210)
      } else if (i === 4) {
        type('24', 128, 160, 132, white, 214, 'sans-serif', 900)
        type('HOURS', 128, 212, 41, white, 207, 'sans-serif')
        rect(34, 240, 188, 8, '#ffa646')
        type('ATM', 128, 307, 53, white, 209, 'sans-serif')
      } else if (i === 5) {
        type('挽きたて', 128, 64, 38, white, 212)
        rect(82, 130, 92, 102, white)
        rect(76, 124, 104, 18, black)
        rect(82, 161, 92, 50, '#552b18')
        type('珈琲', 128, 197, 30, gold, 90)
        type('COFFEE', 128, 302, 36, white, 205, 'sans-serif')
      } else {
        bowl(128, 131, 78)
        type(i === 6 ? 'つけ麺' : '自家製麺', 128, 273, 42, white, 214)
        type(i === 6 ? '濃厚 魚介' : '国産小麦', 128, 316, 22, gold, 157)
      }
    })
    paint(cloth(i), () => {
      rect(0, 0, 128, 196, i < 3 ? blue : i < 7 ? paper : '#952418')
      type('西口や中華そば梟'[i], 64, 131, 85, i < 3 || i === 7 ? white : black, 109, 'serif', 800)
      for (let j = 0; j < 24; j++) rect(j * 5.6, 0, 1, 196, '#24150614')
    })
    paint(product(i), () => {
      const bg = [
        '#b82313',
        '#e9a11f',
        '#14367c',
        '#fff5db',
        '#448438',
        '#dc6314',
        '#2476a6',
        '#ed99a2',
      ][i]
      const fg = i === 3 ? pine : white
      rect(0, 0, 80, 80, bg)
      rect(0, 3, 80, 4, fg)
      rect(0, 73, 80, 3, fg)
      type(
        ['旨辛', 'ポテト', '塩味', 'ミルク', 'お茶', 'みかん', '天然水', '白桃'][i],
        40,
        32,
        21,
        fg,
        68,
        'sans-serif',
        900,
      )
      for (let j = 0; j < 3; j++) disc(28 + 12 * j, 49 + (j % 2) * 5, 11, i % 2 ? red : gold)
      disc(32, 46, 5, white)
    })
    paint(strip(i), () => {
      rect(0, 0, 32, 80, i % 3 ? '#f8ddac' : '#77352b')
      const fg = i % 3 ? black : white
      const name = ['串焼', '煮込', '刺身', '枝豆', '冷奴', '焼鳥', '地酒', '麦酒'][i]
      type(name[0], 16, 30, 21, fg, 24)
      type(name[1], 16, 55, 21, fg, 24)
      type(['380', '480', '680', '330', '290', '680', '590', '490'][i], 16, 71, 10, fg, 24)
    })
    paint(card(i), () => {
      rect(0, 0, 128, 80, white)
      type(
        ['醤油', '味玉', 'つけ麺', '塩', '新発売', '特売', 'おすすめ', '営業中'][i],
        64,
        33,
        25,
        black,
        111,
        'sans-serif',
      )
      type(['¥850', '¥980', '¥1050', '¥880', 'NEW', 'SALE', '人気', 'OPEN'][i], 64, 64, 19, red, 105)
    })
  }
  const extras = [
    ['特製醤油', 1200],
    ['特製塩', 1230],
    ['特製つけ', 1380],
    ['味噌', 940],
    ['大盛', 130],
    ['替え玉', 160],
    ['味付玉子', 130],
    ['海苔', 100],
    ['メンマ', 150],
    ['焼豚', 320],
    ['九条ねぎ', 150],
    ['辛味', 80],
    ['小ライス', 120],
    ['焼豚丼', 370],
    ['瓶ビール', 600],
    ['黒烏龍茶', 240],
  ] as const
  for (const [i, [item, price]] of extras.entries())
    paint(extraKey(i), () => {
      rect(0, 0, 64, 32, [paper, '#fbf6dd', '#eaf2dc', '#e4f3fd'][i >> 2])
      type(item, 32, 14, 13, black, 56, 'sans-serif')
      type('¥' + price, 32, 27, 12, red, 56, 'sans-serif')
    })
  paint(payPad, () => {
    rect(0, 0, 115, 80, '#f2f7f1')
    rect(0, 0, 115, 23, '#005445')
    type('お支払い方法', 57, 17, 14, white, 102, 'sans-serif')
    for (const [i, label] of ['現金', 'カード', '電子'].entries()) {
      rect(4 + 37 * i, 30, 33, 31, ['#197051', '#bc4726', '#18426c'][i])
      type(label, 20 + 37 * i, 49, 12, white, 30, 'sans-serif')
    }
    rect(8, 68, 99, 3, '#73bab4')
  })
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
