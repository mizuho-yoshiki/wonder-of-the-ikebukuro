import { streetSheet } from '../mobilePrints.ts'
import * as T from 'three'
import { hours } from '../timetable.ts'
import type { Label } from './signs'
import type { World } from '../world'

const names: Record<string, [string, string, string]> = {
  izakaya: ['西 口 や', '酒と肴　　大衆居酒屋', '#6d2418'],
  ramen: ['中華そば　梟', '醤油　・　味噌　・　つけ麺', '#812622'],
  rice: ['おむすび　こめ屋', '炊きたてごはん', '#654e37'],
  flowers: ['池 袋　花 日 和', 'HANA BIYORI   •   FLORIST', '#39533d'],
  gyoza: ['餃子酒場　池ふく', '自家製焼き餃子', '#943329'],
  charcoal: ['たち呑み　千鳥', '西池袋　　炭火焼鳥', '#83291b'],
  records: ['珈 琲　栞', 'COFFEE   &   RECORDS', '#21423a'],
  noodles: ['らーめん　灯', '中華そば　・　つけ麺', '#654523'],
  books: ['古 書　水 紋', 'SUIMON   /   ART BOOKS   &   FICTION', '#24413d'],
  bakery: ['小麦と月', 'BAKERY   •   NISHI IKEBUKURO', '#86452a'],
  bottles: ['西池袋　藤屋酒店', '地酒とワイン　　角打ち', '#26354b'],
  tea: ['セブン‐イレブン', '豊島会館　陳列窓', '#007450'],
  sushi: ['セブン‐イレブン', '豊島会館　入口', '#007450'],
  produce: ['青果　まるみ', '本日のおすすめ　　産地直送', '#94382a'],
  soba: ['立喰いそば　坂道', '天ぷら　・　そば　・　うどん', '#613224'],
  cafe: ['GLOBAL RING CAFÉ', 'IKEBUKURO WEST GATE PARK', '#524239'],
}
const tenants = Object.keys(names)
// The common white UV swatch occupies the left of the fourth right-hand
// cell. Pack the shorter bakery title to its right, outside the mip gutter.
export const title = (key: string): Label =>
  key === 'bakery'
    ? [1048, 464, 488, 116]
    : [(tenants.indexOf(key) % 2) * 768, Math.floor(tenants.indexOf(key) / 2) * 116, 768, 116]
export const notice = (key: string): Label => [
  1536 + (tenants.indexOf(key) % 2) * 256,
  Math.floor(tenants.indexOf(key) / 2) * 116,
  256,
  116,
]
export const ticket = (i: number): Label => [i * 120, 944, 120, 72]
// Painted wisteria crest, shop name and vermilion stamp. Compensate for
// the UV cell's aspect on the 4.27 m x 0.86 m fascia. No external font load.
function fujiya(c: CanvasRenderingContext2D, x: number, y: number) {
  c.save()
  c.translate(x, y)
  c.scale(768 / 576, 1)
  c.beginPath()
  c.rect(0, 0, 576, 116)
  c.clip()
  const gold = '#ddb878'
  const ivory = '#fff2d4'
  c.fillStyle = gold
  c.strokeStyle = gold
  c.lineWidth = 3.5
  c.beginPath()
  c.arc(64, 58, 40, 0, 2 * Math.PI)
  c.stroke()
  c.lineWidth = 2
  for (const side of [-1, 1]) {
    c.beginPath()
    c.moveTo(64, 38)
    c.quadraticCurveTo(64 + 10 * side, 21, 64 + 26 * side, 37)
    c.quadraticCurveTo(64 + 16 * side, 44, 64, 38)
    c.fill()
  }
  for (const j of [-1, 0, 1]) {
    const u = 64 + j * 17
    const n = j === 0 ? 5 : 3
    c.beginPath()
    c.moveTo(64, 36)
    c.quadraticCurveTo(u, 38, u, 47 + 7 * n)
    c.stroke()
    for (let r = 0; r < n; r++) {
      for (const side of [-1, 1]) {
        c.beginPath()
        c.ellipse(
          u + side * (4.2 - r * 0.43),
          47 + 7.5 * r,
          2.6 - r * 0.22,
          5.1 - r * 0.44,
          0.82 * side,
          0,
          2 * Math.PI,
        )
        c.fill()
      }
    }
    c.beginPath()
    c.arc(u, 48 + 7.5 * n, 2.5, 0, 2 * Math.PI)
    c.fill()
  }
  c.textAlign = 'center'
  c.font = 'bold 18px "Noto Serif CJK JP", "Yu Mincho", serif'
  for (const [j, ch] of [...'西池袋'].entries()) c.fillText(ch, 134, 42 + 23 * j)
  c.save()
  c.translate(244, 94)
  c.transform(1.07, -0.047, -0.039, 1, 0, 0)
  c.font = '900 88px "Yuji Syuku", "Hiragino Mincho ProN", "Noto Serif CJK JP", serif'
  c.fillStyle = ivory
  c.lineWidth = 1.2
  c.strokeStyle = ivory
  for (const [j, ch] of [...'藤屋'].entries()) {
    const u = -41 + 87 * j
    c.strokeText(ch, u, 0)
    c.fillText(ch, u, 0)
  }
  c.restore()
  c.fillStyle = ivory
  c.font = 'bold 60px "Hiragino Mincho ProN", "Noto Serif CJK JP", serif'
  c.fillText('酒', 381, 69)
  c.fillText('店', 452, 69)
  c.fillStyle = gold
  c.font = 'bold 17px "Noto Serif CJK JP", serif'
  for (const [i, ch] of [...'地酒とワイン'].entries()) c.fillText(ch, 361 + i * 22, 96)
  c.fillStyle = '#ad3525'
  c.fillRect(505, 19, 39, 78)
  c.strokeStyle = '#fedcb1'
  c.lineWidth = 1.2
  c.strokeRect(508, 22, 33, 72)
  c.fillStyle = ivory
  c.font = 'bold 21px "Noto Serif CJK JP", serif'
  for (const [i, ch] of [...'角打ち'].entries()) c.fillText(ch, 525, 43 + i * 23)
  c.restore()
}

const sheets = new WeakMap<World, T.CanvasTexture>()
export function nameplates(world: World) {
  const old = sheets.get(world)
  if (old) return old
  const tex = streetSheet(paintSheet)
  sheets.set(world, tex)
  return tex
}

function paintSheet() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 1024
  const c = sheet.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 2048, 1024)
  c.textAlign = 'center'
  for (const key of tenants) {
    const [jp, en, bg] = names[key]
    const [a, b] = hours[key]
    for (const closed of [false, true]) {
      const [x, y, w, h] = closed ? notice(key) : title(key)
      c.fillStyle = closed ? '#fbf4dc' : bg
      c.fillRect(x, y, w, h)
      if (key === 'bottles' && !closed) {
        fujiya(c, x, y)
        continue
      }
      c.fillStyle = closed ? bg : '#fff1d1'
      c.fillRect(x + 18, y + 9, w - 36, 2)
      c.fillRect(x + 18, y + h - 11, w - 36, 2)
      c.font = 'bold ' + (closed ? 35 : 54) + 'px serif'
      c.fillText(closed ? '準 備 中' : jp, x + w / 2, y + 64, w - 36)
      c.font = 'bold ' + (closed ? 22 : 18) + 'px sans-serif'
      c.fillText(
        closed ? a + ':00  –  ' + (b < a ? '翌' : '') + b + ':00' : en,
        x + w / 2,
        y + 96,
        w - 29,
      )
    }
  }
  ;[
    '¥ 280',
    '¥ 350',
    '¥ 190',
    '¥ 490',
    '文 庫',
    '写 真',
    '新 入 荷',
    '美 術',
    '地 酒',
    '純 米',
    '吟 醸',
    '生 酒',
  ].forEach((word, i) => {
    const [x, y, w, h] = ticket(i)
    c.fillStyle = i % 3 ? '#f9e8c9' : '#773532'
    c.fillRect(x, y, w, h)
    c.fillStyle = i % 3 ? '#4d2a20' : '#ffefd1'
    c.font = 'bold 29px serif'
    c.fillText(word, x + w / 2, y + 47, w - 12)
  })
  // Bottom-right of the nameplate sheet, outside all 12 price cells.
  // The reverse wall of the produce shop has its own four handbills.
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const [i, word] of ['朝 採 れ', '青 森 産', '旬 の 野 菜', '本 日 特 売'].entries()) {
    const x = 1456 + 146 * i
    c.fillStyle = ['#134539', '#fff0c1', '#e9d287', '#b13c29'][i]
    c.fillRect(x, 944, 136, 72)
    c.fillStyle = i % 3 === 0 ? '#fff0cd' : '#733426'
    c.font = '900 30px serif'
    c.fillText(word, x + 68, 982, 126)
  }
  // Reserve the white swatch for all unprinted vertices.
  c.fillStyle = '#fff'
  c.fillRect(964, 511, 55, 51)
  return sheet
}
