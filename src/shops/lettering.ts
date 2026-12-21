import * as T from 'three'
import type { World } from '../world'
import type { Label } from './signs.ts'
import { hours } from '../timetable.ts'

export const storefront = [
  [
    'skewers',
    '炭焼き　梢',
    'やきとり　・　もつ煮込み',
    '串焼き',
    '一本　180円から',
    '#342321',
    '#ffde9b',
  ],
  [
    'wok',
    '町 中 華　双 葉',
    '餃子　　炒飯　　麺類',
    '自家製餃子',
    '焼餃子　六個  420円',
    '#ae291e',
    '#fff1c1',
  ],
  [
    'patisserie',
    'Mimosa',
    'PÂTISSERIE   •   NISHI IKEBUKURO',
    '洋菓子',
    '季節のタルト　¥580',
    '#214944',
    '#fff4ce',
  ],
  [
    'pottery',
    'うつわ　土と音',
    '暮らしの器と道具',
    'うつわ',
    '作家の器　入荷しました',
    '#e9dec7',
    '#38302b',
  ],
  [
    'pharmacy',
    'みどり薬局',
    '処方せん受付　　医薬品・日用品',
    'くすり',
    '処方せん　受付中',
    '#f3faf8',
    '#047c72',
  ],
  [
    'curry',
    'カレー食堂　太陽',
    'TAIYO    /    SPICE  KITCHEN',
    'カレー',
    '本日のカレー　¥900',
    '#ffc051',
    '#4c3020',
  ],
] as const
export const heading = (i: number): Label => [(i % 2) * 768, Math.floor(i / 2) * 126, 768, 126]
export const closed = (i: number): Label => [1536 + (i % 2) * 256, Math.floor(i / 2) * 126, 256, 126]
export const flag = (i: number): Label => [i * 117, 382, 117, 207]
export const offer = (i: number): Label => [
  1072 + (i % 3) * 320,
  382 + Math.floor(i / 3) * 100,
  320,
  100,
]
export const drink = (i: number): Label => [i * 144, 600, 144, 195]
export const price = (i: number, hot: boolean): Label => [(hot ? 6 : 0) * 144 + i * 144, 799, 144, 64]
export const carton = (i: number): Label => [712 + i * 75, 384, 75, 119]
export const pad: Label = [1734, 598, 314, 420]
export const stripe: Label = [0, 870, 673, 150]
export const caution: Label = [678, 870, 344, 150]
export const waste = (i: number): Label => [1026 + i * 175, 872, 175, 146]
const cans = [
  ['生茶葉', '煎 茶', '#316041', '#fff7c1'],
  ['天然水', 'CLEAR', '#e7faf9', '#187694'],
  ['檸檬', 'SODA', '#ffd547', '#104476'],
  ['珈琲', 'BLACK', '#22262b', '#e7cb8c'],
  ['ほうじ茶', '茶 房', '#9f4826', '#fff6d3'],
  ['アイス', 'LATTE', '#eee1b9', '#5b351d'],
  ['ソーダ', 'COLA', '#ae211c', '#fff7ec'],
  ['無糖', 'COFFEE', '#323e63', '#e3c179'],
  ['みかん', '100%', '#f88a25', '#ffffce'],
  ['スポーツ', 'AQUA', '#2166ae', '#fff'],
  ['ミルク', 'TEA', '#efe3d2', '#b62e23'],
  ['炭酸水', 'ZERO', '#66c6d2', '#143978'],
] as const
const pages = new WeakMap<World, T.CanvasTexture>()
export function lettering(w: World) {
  const current = pages.get(w)
  if (current) return current
  const cv = document.createElement('canvas')
  cv.width = 2048
  cv.height = 1024
  const c = cv.getContext('2d')!
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const fill = (x: number, y: number, width: number, h: number, color: string) => {
    c.fillStyle = color
    c.fillRect(x, y, width, h)
  }
  const text = (
    s: string,
    x: number,
    y: number,
    size: number,
    w: number,
    col: string,
    font = 'sans-serif',
  ) => {
    c.fillStyle = col
    c.font = 'bold ' + size + 'px ' + font
    c.fillText(s, x, y, w)
  }
  fill(0, 0, 2048, 1024, 'white')
  for (const [i, [key, shop, sub, kanji, item, bg, ink]] of storefront.entries()) {
    const [x, y] = heading(i)
    fill(x, y, 768, 126, bg)
    for (const h of [9, 115]) fill(x + 13, y + h, 742, 2, ink)
    text(shop, x + 384, y + 51, i === 2 ? 69 : 57, 699, ink, i === 4 ? 'sans-serif' : 'serif')
    text(sub, x + 384, y + 96, 20, 681, ink)
    const [u, v] = closed(i),
      [a, b] = hours[key]
    fill(u, v, 256, 126, '#fcf1dd')
    text('準 備 中', u + 128, v + 44, 36, 222, '#493228', 'serif')
    text(a + ':00 – ' + (a > b ? '翌' : '') + b + ':00', u + 128, v + 89, 23, 231, '#493228')
    const [r, s] = flag(i)
    fill(r, s, 117, 207, bg)
    for (let k = 0; k < kanji.length; k++)
      text(kanji[k], r + 59, s + 104 + (k - (kanji.length - 1) * 0.5) * 46, 43, 91, ink, 'serif')
    const [p, q] = offer(i)
    fill(p, q, 320, 100, bg)
    text(item, p + 160, q + 50, 33, 295, ink)
  }
  for (let i = 0; i < 4; i++) {
    const [x, y] = carton(i)
    const col = ['#3178ad', '#bc433b', '#168265', '#865bad'][i]
    fill(x, y, 75, 119, '#faf9f0')
    fill(x, y, 75, 19, col)
    fill(x, y + 82, 75, 30, col)
    text(['目薬', 'のど', 'うがい', 'ビタミン'][i], x + 37, y + 48, 22, 70, col)
    text('®  ' + (10 + i * 2), x + 37, y + 98, 14, 67, 'white')
  }
  for (const [i, [title, mark, col, fg]] of cans.entries()) {
    const [x, y] = drink(i)
    fill(x, y, 144, 195, col)
    fill(x, y + 12, 144, 5, fg)
    fill(x, y + 172, 144, 4, fg)
    text(title, x + 72, y + 59, 33, 133, fg, 'serif')
    text(mark, x + 72, y + 111, 42, 129, fg, 'serif')
    text(i % 4 === 3 ? '185 g' : '500 ml', x + 72, y + 149, 19, 118, fg)
  }
  for (let i = 0; i < 6; i++)
    for (const hot of [true, false]) {
      const [x, y] = price(i, hot)
      fill(x, y, 144, 64, '#fffdf3')
      fill(x, y + 33, 144, 31, hot ? '#b62917' : '#135cac')
      text('¥' + (110 + 10 * i), x + 72, y + 18, 29, 135, '#192024')
      text(hot ? 'あったか〜い' : 'つめた〜い', x + 72, y + 48, 21, 131, 'white')
    }
  fill(...pad, '#d1d5d6')
  fill(1744, 608, 294, 142, '#141e20')
  text('販売中', 1889, 650, 45, 250, '#9dee97')
  text('¥   0', 1889, 710, 55, 254, '#ffac45')
  text('硬貨', 1970, 790, 29, 104, '#142635')
  text('おつり', 1817, 790, 28, 137, '#142635')
  text('10   50   100   500', 1891, 936, 27, 263, '#1b2630')
  text('千円札', 1891, 983, 33, 288, '#14467b')
  fill(...stripe, '#a72824')
  text('West Springs', 334, 57 + 870, 78, 580, 'white', 'serif')
  text('IKEBUKURO     /     SOFT DRINKS', 334, 989, 25, 595, '#ffebdc')
  fill(...caution, '#f4efe8')
  text('商品取出口', 850, 918, 41, 310, '#262526')
  text('お取り忘れにご注意ください', 850, 978, 21, 312, '#7b3432')
  for (const [i, label] of ['空き缶', 'ペット', '事業系', '要冷蔵'].entries()) {
    const [x, y] = waste(i)
    fill(x, y, 175, 146, '#fbf9ed')
    fill(x, y + 9, 175, 22, ['#467592', '#326454', '#a33126', '#27577f'][i])
    text(label, x + 87, y + 81, 38, 152, '#272c32')
    text(['CAN', 'PET', '可燃ごみ', '取扱注意'][i], x + 87, y + 122, 19, 151, '#30383b')
  }
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  pages.set(w, t)
  return t
}
