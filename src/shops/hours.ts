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
  tea: ['西池袋　茶の香', '煎茶　・　ほうじ茶　・　抹茶', '#304f3c'],
  sushi: ['鮨　よ し 野', '西池袋　　江戸前ずし', '#212b38'],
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
const sheets = new WeakMap<World, T.CanvasTexture>()
export function nameplates(world: World) {
  const old = sheets.get(world)
  if (old) return old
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
  // Reserve the white swatch for all unprinted vertices.
  c.fillStyle = '#fff'
  c.fillRect(964, 511, 55, 51)
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  sheets.set(world, tex)
  return tex
}
