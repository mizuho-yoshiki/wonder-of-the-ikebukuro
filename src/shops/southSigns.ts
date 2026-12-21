import * as T from 'three'
import type { Label } from './signs.ts'
import { hours } from '../timetable.ts'
import { southSites } from './southSites.ts'

// One atlas for all five stores. The space around (992,536) is the white
// texel block sampled by unprinted geometry.
export const name = (i: number): Label => [0, i * 197, 944, 168]
export const hoursSign = (i: number): Label => [1040, i * 197, 289, 172]
export const offer = (i: number): Label => [1340, i * 197, 321, 178]
export const badge = (i: number): Label => [1672, i * 197, 180, 180]
export const print = (i: number): Label => [1862, i * 197, 182, 180]
const labels = [
  [
    '西池サイクル',
    'NISHIIKE   /   CYCLE WORKS',
    '修 理 受 付',
    'パンク・空気入れ',
    '輪',
    '#124b49',
    '#f6f1cf',
    '#e99737',
  ],
  [
    '鯛焼き　こがね',
    '小豆と米粉の薄皮焼き',
    'つぶあん  200円',
    '白 あ ん    220円',
    '鯛',
    '#772d24',
    '#fbdfad',
    '#ba8143',
  ],
  [
    '光映カメラ',
    'K O E I     P H O T O    S E R V I C E',
    '中古カメラ',
    '買取・下取いたします',
    '光',
    '#f3c842',
    '#202422',
    '#c13d26',
  ],
  [
    '担々麺　紅 蓮',
    '自 家 焙 煎　　胡 麻 と 花 椒',
    '汁なし担々麺',
    '辛さ、お好みで',
    '辛',
    '#46181a',
    '#ffe5a9',
    '#ec503b',
  ],
  [
    'カプセル横丁',
    'CAPSULE   /   IKEBUKURO',
    '新 作 入 荷',
    'まあるい仲間たち',
    '玩',
    '#1b4169',
    '#fff9df',
    '#fba246',
  ],
]
export function southSigns(mobile: boolean) {
  const sheet = document.createElement('canvas')
  sheet.width = mobile ? 1024 : 2048
  sheet.height = sheet.width / 2
  const p = sheet.getContext('2d')!
  p.scale(sheet.width / 2048, sheet.width / 2048)
  p.textAlign = 'center'
  p.textBaseline = 'middle'
  p.fillStyle = '#fff'
  p.fillRect(0, 0, 2048, 1024)
  function panel([x, y, w, h]: Label, color: string, paint: (w: number, h: number) => void) {
    p.save()
    p.translate(x, y)
    p.beginPath()
    p.rect(0, 0, w, h)
    p.clip()
    p.fillStyle = color
    p.fillRect(0, 0, w, h)
    paint(w, h)
    p.restore()
  }
  function disk(x: number, y: number, r: number, color: string) {
    p.fillStyle = color
    p.beginPath()
    p.arc(x, y, r, 0, 2 * Math.PI)
    p.fill()
  }
  function mark(i: number, x: number, y: number) {
    const [, , , , glyph, bg, ink, accent] = labels[i]
    disk(x, y, 66, accent)
    disk(x, y, 60, ink)
    disk(x, y, 55, bg)
    if (i === 2) {
      for (const [r, color] of [
        [48, ink],
        [39, '#545446'],
        [30, '#152736'],
        [19, '#183d49'],
      ] as const)
        disk(x, y, r, color)
      disk(x - 16, y - 18, 10, '#cce2e3')
    } else if (i === 4) {
      disk(x, y + 6, 40, '#018d82')
      for (const side of [-1, 1]) {
        disk(x + side * 26, y - 23, 12, '#018d82')
        disk(x + side * 18, y - 3, 18, ink)
        disk(x + side * 18, y - 3, 10, bg)
        disk(x + side * 18 - 3, y - 7, 3, '#fff')
      }
      disk(x, y + 16, 7, accent)
    } else {
      p.fillStyle = ink
      p.font = '900 76px serif'
      p.fillText(glyph, x, y + 1, 89)
    }
  }
  for (const [i, site] of southSites.entries()) {
    const [title, caption, headline, note, , bg, ink, accent] = labels[i]
    const [from, to] = hours[site.key]
    panel(name(i), bg, (w, h) => {
      p.strokeStyle = accent
      p.lineWidth = 6
      if (i === 1 || i === 3) p.strokeRect(11, 11, w - 22, h - 22)
      else {
        p.fillStyle = accent
        p.fillRect(0, 4, w, 7)
        p.fillRect(0, h - 11, w, 7)
      }
      mark(i, 102, h / 2)
      mark(i, w - 102, h / 2)
      p.fillStyle = ink
      p.font = i === 1 || i === 3 ? 'bold 89px serif' : '900 93px sans-serif'
      p.fillText(title, w / 2, 67, 598)
      p.font = 'bold 24px sans-serif'
      p.fillText(caption, w / 2, 132, 598)
    })
    panel(hoursSign(i), '#fbf2dc', (w, h) => {
      p.fillStyle = '#2c3138'
      p.font = 'bold 44px serif'
      p.fillText('営業終了', w / 2, 48, w - 20)
      p.fillRect(16, h / 2 - 2, w - 32, 4)
      p.font = 'bold 31px sans-serif'
      p.fillText(from + ':00 〜 ' + (to < from ? '翌' : '') + to + ':00', w / 2, 123, w - 20)
    })
    panel(offer(i), ink, (w, h) => {
      p.fillStyle = bg
      p.strokeStyle = bg
      p.lineWidth = 4
      p.strokeRect(8, 8, w - 16, h - 16)
      p.font = 'bold 44px serif'
      p.fillText(headline, w / 2, 60, w - 42)
      p.font = 'bold 32px sans-serif'
      p.fillText(note, w / 2, 121, w - 40)
    })
    panel(badge(i), bg, (w, h) => mark(i, w / 2, h / 2))
    // Original postcard-sized prints in the film shop and capsule windows.
    panel(print(i), ['#efb88c', '#79b7bc', '#516894', '#edbd64', '#a0687d'][i], (w, h) => {
      disk(i % 2 ? 44 : 112, 56, 31, '#ffe5ab')
      for (let n = 0; n < 11; n++) {
        const y = 131 - 33 * Math.sin(n * n + i * 2) - n * 1.35
        p.fillStyle = n % 2 ? '#5d536a' : '#384260'
        p.fillRect(n * 17, y, 20, h - y)
        p.fillStyle = '#f7ba75'
        for (let k = 0; k < 5; k++)
          if ((n * k + i) % 3) p.fillRect(n * 17 + 6, y + 6 + k * 12, 6, 5)
      }
      p.fillStyle = '#252633'
      p.fillRect(31, 48, 5, 132)
      p.fillRect(25, 77, 17, 6)
      p.strokeStyle = '#f8e8cd'
      p.lineWidth = 9
      p.strokeRect(4, 4, w - 8, h - 8)
    })
  }
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = mobile ? 2 : 4
  tex.name = 'South lane / shop signs'
  return tex
}
