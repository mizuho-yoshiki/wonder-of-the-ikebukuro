import * as T from 'three'
import type { Label } from './signs.ts'

// The counter and the window share this single sheet. Draw the blade sign,
// lettering and food illustrations locally. No part of the reference is sampled.
export const prints = {
  seven: [4, 4, 316, 316],
  blade: [328, 4, 260, 356],
  beef: [596, 4, 218, 1000],
  upstairs: [828, 4, 1216, 202],
  wrap: [828, 216, 1216, 128],
  offer: [4, 376, 244, 348],
  coffee: [260, 376, 244, 348],
  cartons: [4, 736, 244, 278],
  one: [510, 374, 80, 54],
  two: [510, 434, 80, 54],
  display: [510, 494, 80, 54],
  service: [1252, 872, 290, 140],
  bin: [510, 608, 80, 70],
  notice: [510, 684, 80, 107],
  hot: [4, 327, 310, 37],
  store: [510, 797, 80, 18],
  coupon: [510, 824, 80, 116],
  exit: [510, 948, 80, 54],
  till: [260, 736, 244, 278],
  mealA: [1040, 358, 380, 388],
  mealB: [1432, 358, 380, 388],
  lunch: [1824, 358, 216, 388],
  glass: [1040, 758, 1000, 100],
  ricePrice: [1040, 872, 200, 140],
  sandwichPrice: [1554, 872, 200, 140],
  flag: [829, 356, 127, 455],
  rice: [830, 826, 202, 186],
  soba: [964, 358, 68, 66],
  spicy: [964, 432, 68, 66],
  seafood: [964, 566, 68, 66],
  cupPrice: [964, 644, 68, 36],
} satisfies Record<string, Label>

export function metroSigns(mobile: boolean) {
  const sheet = document.createElement('canvas')
  sheet.width = mobile ? 1024 : 2048
  sheet.height = sheet.width / 2
  const c = sheet.getContext('2d')!
  c.scale(sheet.width / 2048, sheet.width / 2048)
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 2048, 1024)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const red = '#c6222d',
    green = '#006c49',
    black = '#191719',
    white = '#fdfbf0',
    gold = '#ffe198'
  function panel([x, y, w, h]: Label, color: string, paint: () => void) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    c.fillStyle = color
    c.fillRect(0, 0, w, h)
    paint()
    c.restore()
  }
  function word(
    msg: string,
    x: number,
    y: number,
    size: number,
    ink: string,
    w: number,
    font = 'sans-serif',
  ) {
    c.fillStyle = ink
    c.font = '900 ' + size + 'px ' + font
    c.fillText(msg, x, y, w)
  }
  function dot(x: number, y: number, r: number, q: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, r, q, 0, 0, 2 * Math.PI)
    c.fill()
  }
  for (const [i, label] of [prints.soba, prints.spicy, prints.seafood].entries()) {
    const band = [green, red, '#18508c'][i]
    panel(label, white, () => {
      c.fillStyle = band
      c.fillRect(0, 4, 68, 7)
      c.fillRect(0, 51, 68, 12)
      c.fillStyle = '#c89836'
      c.fillRect(0, 14, 68, 2)
      c.fillRect(0, 47, 68, 2)
      word(['そば', '旨辛', '塩麺'][i], 34, 32, 27, band, 56, 'serif')
      word(['だし香る', 'しょうゆ', '海鮮'][i], 34, 57, 9, white, 56)
    })
  }
  panel(prints.cupPrice, white, () => {
    word('カップ麺', 34, 9, 10, black, 61)
    word('198 円', 34, 23, 17, red, 56)
  })
  function seven() {
    c.fillStyle = '#ec7624'
    c.fillRect(52, 29, 170, 65)
    c.fillStyle = red
    c.beginPath()
    c.moveTo(222, 29)
    c.lineTo(280, 29)
    c.lineTo(280, 88)
    c.bezierCurveTo(224, 127, 187, 212, 184, 284)
    c.lineTo(107, 284)
    c.bezierCurveTo(116, 178, 156, 120, 222, 77)
    c.fill()
    c.fillStyle = white
    c.fillRect(51, 146, 212, 52)
    word('ELEVEN', 158, 175, 53, green, 209)
  }
  panel(prints.seven, white, seven)
  panel(prints.blade, white, () => {
    c.save()
    c.scale(0.826, 0.826)
    seven()
    c.restore()
    c.fillStyle = red
    c.fillRect(0, 264, 260, 92)
    c.fillStyle = green
    c.fillRect(86, 264, 88, 92)
    word('たばこ', 43, 311, 25, white, 73)
    word('酒', 130, 311, 47, white, 75)
    word('ATM', 217, 311, 28, white, 76)
  })
  panel(prints.beef, '#efb928', () => {
    word('神田の', 109, 60, 47, black, 161)
    c.strokeStyle = '#a52320'
    c.lineWidth = 8
    c.beginPath()
    c.arc(109, 186, 84, 0, Math.PI * 2)
    c.stroke()
    for (const [i, ch] of [...'肉バル'].entries()) word(ch, 109, 183 + i * 150, 142, '#a52320', 163)
    // Silhouette with horns, hooves and the raised tail.
    dot(118, 655, 62, 78, black)
    dot(142, 634, 41, 57, black)
    dot(58, 653, 29, 36, black)
    dot(47, 680, 19, 29, black)
    c.fillStyle = black
    for (const x of [76, 144]) {
      c.fillRect(x, 674, 18, 97)
      c.fillRect(x - 8, 760, 27, 16)
    }
    c.strokeStyle = black
    c.lineWidth = 10
    c.beginPath()
    c.moveTo(25, 595)
    c.quadraticCurveTo(30, 636, 59, 637)
    c.quadraticCurveTo(79, 629, 87, 587)
    c.stroke()
    c.beginPath()
    c.moveTo(145, 599)
    c.quadraticCurveTo(162, 559, 192, 552)
    c.stroke()
    dot(193, 551, 9, 10, black)
    word('RUMP CAP', 109, 812, 43, black, 196)
    c.fillStyle = black
    c.fillRect(0, 851, 218, 149)
    word('B1F', 109, 895, 62, white, 172)
    word('72席', 109, 960, 57, white, 147)
  })
  panel(prints.upstairs, '#9c2930', () => {
    c.strokeStyle = gold
    c.lineWidth = 4
    c.strokeRect(10, 10, 1196, 182)
    word('中国料理', 183, 107, 59, gold, 258, 'serif')
    word('祥 龍 房', 619, 108, 138, gold, 531, 'serif')
    word('お食事　・　ご宴会', 1037, 129, 39, gold, 294)
    word('２階', 1037, 70, 46, gold, 244)
  })
  panel(prints.wrap, '#447e97', () => {
    for (const x of [122, 1094]) {
      dot(x, 69, 97, 70, '#bd7e3a')
      dot(x, 69, 86, 60, '#f9d495')
      dot(x, 69, 72, 50, '#fcf4df')
      dot(x - 13, 68, 53, 36, '#b17d43')
      dot(x - 5, 65, 48, 29, '#fcf4df')
    }
    word('至福の', 352, 46, 42, white, 164, 'serif')
    word('ふんわり', 352, 91, 36, white, 151, 'serif')
    word('まろやかスイーツ', 725, 68, 78, '#ffe4a1', 551, 'serif')
  })
  for (let i = 0; i < 2; i++)
    panel(i ? prints.mealB : prints.mealA, i ? '#2f211d' : '#efdec0', () => {
      dot(190, 181, 173, 147, i ? white : '#2f2927')
      dot(190, 182, 156, 132, i ? '#9e4319' : '#cf7326')
      for (let k = 0; k < 78; k++) {
        const a = k * 1.715,
          d = Math.sqrt(k / 78)
        const x = 190 + Math.cos(a) * d * 130,
          y = 181 + Math.sin(a) * d * 104
        dot(
          x,
          y,
          18 + (k % 8),
          13 + (k % 5),
          ['#a4421b', '#e39d54', '#d8722a', '#ffcf88', '#802f1d'][k % 5],
        )
        dot(x + 2, y - 6, 8, 4, '#f7c08c')
        dot(x - 7, y + 13, 5, 4, k % 2 ? '#519943' : '#e3da99')
      }
      word(i ? '麻婆豆腐' : '回鍋肉', 190, 354, 48, i ? gold : '#962622', 288, 'serif')
    })
  panel(prints.lunch, '#fce286', () => {
    word('本日の', 108, 48, 42, '#151414', 187)
    for (const [j, ch] of [...'ランチ'].entries()) word(ch, 108, 118 + j * 77, 80, red, 142)
    word('２Ｆ', 108, 351, 52, black, 167)
  })
  panel(prints.offer, '#fff6dc', () => {
    c.fillStyle = red
    c.fillRect(0, 0, 244, 69)
    word('新 発 売', 122, 35, 43, white, 212)
    dot(122, 176, 103, 75, '#84421d')
    dot(122, 174, 98, 68, '#e6ba72')
    for (let j = 0; j < 28; j++)
      dot(122 + 80 * Math.sin(j), 172 + 48 * Math.cos(j * 3), 11, 8, j % 3 ? '#bc7624' : '#ffe8af')
    word('焼きたて', 122, 292, 45, '#6e341d', 211)
  })
  panel(prints.coffee, '#48241e', () => {
    word('SEVEN CAFÉ', 122, 56, 35, white, 218)
    c.fillStyle = white
    c.fillRect(63, 132, 118, 117)
    dot(122, 132, 59, 27, white)
    dot(122, 132, 53, 22, '#331718')
    dot(122, 130, 46, 18, '#a85231')
    word('C A F É', 122, 199, 24, black, 95)
    word('深煎り珈琲', 122, 304, 38, gold, 218)
  })
  panel(prints.cartons, '#3c4247', () => {
    for (let r = 0; r < 7; r++)
      for (let j = 0; j < 10; j++) {
        const x = j * 24.4,
          y = r * 39.7
        const a = ['#923b30', '#c6a887', '#225899', '#ebeced', '#499471', '#171623'][
          (r * 3 + Math.floor(j / 2) + r * j) % 6
        ]
        c.fillStyle = '#ede9db'
        c.fillRect(x + 1, y, 22, 38)
        c.fillStyle = a
        c.fillRect(x + 1, y + 2, 22, 16)
        c.fillRect(x + 3, y + 21, 11, 4)
        word(String(r * 10 + j + 101), x + 12, y + 32, 10, black, 20)
      }
  })
  for (const [i, area] of [prints.one, prints.two].entries())
    panel(area, green, () => {
      word(String(i + 1), 18, 27, 37, white, 25)
      word('レジ', 52, 21, 14, white, 32)
      word('CASHIER', 52, 36, 8, gold, 37)
    })
  panel(prints.display, white, () => {
    c.fillStyle = green
    c.fillRect(2, 2, 76, 16)
    word('お支払い方法', 40, 10, 8, white, 62)
    for (let j = 0; j < 3; j++) {
      c.fillStyle = [red, green, '#357bb3'][j]
      c.fillRect(5 + 24 * j, 22, 22, 23)
      word(['現金', 'カード', '電子'][j], 16 + 24 * j, 34, 7, white, 19)
    }
  })
  panel(prints.service, white, () => {
    word('たばこ', 94, 56, 54, red, 153)
    word('酒', 225, 51, 77, green, 91)
    word('CIGARETTES', 94, 110, 17, black, 141)
    word('LIQUOR', 225, 110, 17, black, 91)
  })
  panel(prints.bin, white, () => {
    word('分別にご協力ください', 40, 10, 7, black, 69)
    for (let j = 0; j < 3; j++) {
      c.fillStyle = [red, green, '#2e6684'][j]
      c.fillRect(6 + 23 * j, 20, 21, 11)
      c.fillRect(9 + 23 * j, 59, 16, 3)
      dot(16 + 23 * j, 44, 6, 10, c.fillStyle)
    }
  })
  for (const [i, area] of [prints.notice, prints.coupon].entries())
    panel(area, i ? '#a3222f' : white, () => {
      word(i ? 'TAX' : 'お知らせ', 40, 19, 15, i ? white : red, 67)
      if (i) {
        word('FREE', 40, 46, 23, white, 68)
        word('免税', 40, 72, 21, gold, 66)
        word('SHOP', 40, 98, 13, white, 67)
      } else {
        for (let j = 0; j < 8; j++) {
          c.fillStyle = j === 1 ? red : '#4c4c48'
          c.fillRect(9, 36 + j * 7, 60 - (j % 4) * 5, j % 3 ? 2 : 3)
        }
        word('ご協力をお願いします', 40, 98, 5, green, 65)
      }
    })
  panel(prints.store, black, () => word('池袋西口公園前店', 40, 9, 8, '#f4954a', 70))
  panel(prints.exit, '#e8fbec', () => {
    c.fillStyle = green
    c.fillRect(18, 5, 32, 44)
    c.fillStyle = white
    c.fillRect(31, 17, 8, 31)
    word('←', 59, 25, 29, green, 28)
    dot(35, 13, 4, 4, white)
  })
  panel(prints.hot, '#c03322', () => word('揚げたて　ホットスナック', 155, 19, 20, white, 278))
  panel(prints.till, '#faf7e9', () => {
    word('ATM', 122, 54, 61, red, 218)
    word('銀行', 122, 131, 60, green, 218)
    word('24 HOURS', 122, 212, 32, black, 210)
  })
  panel(prints.glass, '#f8f4eb', () => {
    for (let j = 0; j < 5; j++) {
      c.save()
      c.translate(200 * j, 4)
      c.fillStyle = green
      c.fillRect(22, 15, 32, 60)
      c.fillStyle = red
      c.fillRect(57, 15, 32, 60)
      c.fillStyle = '#ed7424'
      c.fillRect(92, 15, 32, 60)
      c.translate(123, 9)
      c.scale(0.235, 0.235)
      seven()
      c.restore()
    }
  })
  for (const [i, label] of [prints.ricePrice, prints.sandwichPrice].entries())
    panel(label, '#f7f0d9', () => {
      word(i ? 'サンドイッチ' : 'おにぎり', 100, 37, 29, black, 175)
      word(i ? '¥210' : '¥158', 100, 97, 41, red, 171)
    })
  panel(prints.rice, white, () => {
    for (const [i, taste] of ['紅しゃけ', '紀州梅', '昆布'].entries()) {
      const y = i * 62
      c.fillStyle = ['#cc5029', '#b03453', '#176341'][i]
      c.fillRect(3, y + 2, 196, 58)
      word(taste, 101, y + 32, 43, white, 186)
    }
  })
  panel(prints.flag, '#e34527', () => {
    c.fillStyle = '#ffd951'
    c.fillRect(9, 15, 109, 396)
    word('二階', 64, 46, 36, black, 105)
    for (const [i, kanji] of [...'中華ランチ'].entries())
      word(kanji, 64, 110 + i * 64, 69, '#b82516', 101, 'serif')
    word('祥 龍 房', 64, 431, 24, white, 115)
  })
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
