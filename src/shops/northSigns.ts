import * as T from 'three'
import type { Label } from './signs.ts'
import { hours } from '../timetable.ts'
import { northSlot, northSites } from './northSites.ts'

// Logical coordinates are shared with Batch's 2048 x 1024 atlas. Leave the
// white material sample centred at (992,536) untouched.
export const fascia = (i: number): Label => [0, i * 192, 944, 164]
export const closed = (i: number): Label => [1040, i * 192, 258, 162]
export const print = (i: number): Label => [1312, i * 192, 318, 180]
export const motif = (i: number): Label => [1648, i * 192, 180, 180]
export const spiral: Label = [1840, 0, 200, 308]
export const mirror: Label = [1840, 336, 200, 386]
export const medallion: Label = [1840, 752, 196, 196]

const artwork = [
  [
    '理 容　マツバ',
    'M A T S U B A    /    B A R B E R',
    'カット・顔そり',
    'お子様もどうぞ',
    '#e7eee6',
    '#163251',
  ],
  [
    '喫 茶　銀の椅子',
    'GIN NO ISU    •    COFFEE  &  TOAST',
    '自家焙煎珈琲',
    '厚切りトースト',
    '#4a231f',
    '#f2d6a4',
  ],
  [
    '花 と 枝　風',
    'K A Z E      /      F L O W E R S',
    '季節の花束',
    'ギフト承ります',
    '#2a4944',
    '#fff5de',
  ],
  ['つけ麺　小 町', '自 家 製 麺　　魚 介 醤 油', '味玉つけ麺', '大盛り無料', '#9c261b', '#fff2cf'],
  [
    '弦楽器工房　奏',
    'K A N A D E    /    GUITARS  &  REPAIR',
    'リペア受付',
    '弦交換・調整',
    '#252320',
    '#ecc488',
  ],
]

export function northSigns(mobile: boolean, active = northSites) {
  const sheet = document.createElement('canvas')
  sheet.width = mobile ? 1024 : 2048
  sheet.height = sheet.width / 2
  const p = sheet.getContext('2d')!
  p.scale(sheet.width / 2048, sheet.width / 2048)
  p.fillStyle = '#fff'
  p.fillRect(0, 0, 2048, 1024)
  p.textAlign = 'center'
  p.textBaseline = 'middle'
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
  for (const site of active) {
    const i = northSlot(site)
    const [title, caption, headline, note, bg, ink] = artwork[i]
    const [from, to] = hours[site.key]
    panel(fascia(i), bg, (w, h) => {
      p.strokeStyle = ink
      p.lineWidth = 3
      if (i === 1 || i === 4) p.strokeRect(13, 11, w - 26, h - 22)
      if (i === 0) {
        for (const off of [0, 755])
          for (let k = 0; k < 9; k++) {
            p.fillStyle = k % 2 ? '#c33430' : '#21558b'
            p.beginPath()
            const at = off + 27 * k
            if ((off === 0 && at > 162) || (off > 0 && at < 789)) continue
            p.moveTo(at, 0)
            p.lineTo(at + 13, 0)
            p.lineTo(at - 26, h)
            p.lineTo(at - 39, h)
            p.fill()
          }
      }
      p.fillStyle = ink
      p.font = i === 0 || i === 3 ? '900 95px sans-serif' : 'bold 91px serif'
      p.fillText(title, w / 2, 65, 718)
      p.font = 'bold 24px sans-serif'
      p.fillText(caption, w / 2, 130, 710)
      if (i === 2 || i === 3)
        for (const x of [113, w - 113]) {
          p.beginPath()
          p.arc(x, h / 2, 47, 0, Math.PI * 2)
          p.stroke()
          p.font = 'bold 50px serif'
          p.fillText(i === 2 ? '花' : '麺', x, h / 2, 65)
        }
    })
    panel(closed(i), '#f9efda', (w, h) => {
      p.fillStyle = '#393428'
      p.font = 'bold 41px serif'
      p.fillText('準 備 中', w / 2, 51, w - 15)
      p.fillRect(18, 84, w - 36, 3)
      p.font = 'bold 26px sans-serif'
      p.fillText(from + ':00 – ' + (to < from ? '翌' : '') + to + ':00', w / 2, 118, w - 14)
    })
    panel(print(i), ink, (w, h) => {
      p.strokeStyle = bg
      p.lineWidth = 4
      p.strokeRect(8, 8, w - 16, h - 16)
      p.fillStyle = bg
      p.font = 'bold 44px serif'
      p.fillText(headline, w / 2, 62, w - 40)
      p.font = 'bold 29px sans-serif'
      p.fillText(note, w / 2, 123, w - 36)
    })
    panel(motif(i), bg, (w, h) => {
      p.fillStyle = ink
      p.font = 'bold 117px serif'
      p.fillText(['髪', '珈', '花', '麺', '奏'][i], w / 2, h / 2, 145)
    })
  }
  panel(spiral, '#faf0da', (w, h) => {
    for (let i = -4; i < 11; i++) {
      p.lineWidth = 20
      p.strokeStyle = i % 2 ? '#bd3028' : '#1a5185'
      p.beginPath()
      p.moveTo(-2, i * 40 + 80)
      p.lineTo(w + 2, i * 40)
      p.stroke()
    }
  })
  panel(mirror, '#aac1c4', (w, h) => {
    const gradient = p.createLinearGradient(0, 0, w * 1.35, h)
    for (const [stop, v] of ['#b4c7c6', '#e3e4d7', '#798c94', '#62727a', '#ad9c7f'].entries())
      gradient.addColorStop(stop / 4, v)
    p.fillStyle = gradient
    p.fillRect(0, 0, w, h)
    p.fillStyle = '#ffffff44'
    p.rotate(0.39)
    for (const x of [111, 151, 165]) p.fillRect(x, -110, x === 111 ? 25 : 6, 530)
  })
  panel(medallion, '#213542', (w, h) => {
    p.translate(w / 2, h / 2)
    p.strokeStyle = '#f6cb86'
    p.lineWidth = 5
    p.beginPath()
    p.arc(0, 0, 87, 0, Math.PI * 2)
    p.stroke()
    for (const side of [-1, 1]) {
      p.beginPath()
      p.arc(side * 27, 41, 17, 0, Math.PI * 2)
      p.moveTo(side * 20, 27)
      p.lineTo(-side * 31, -58)
      p.stroke()
    }
  })
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = mobile ? 2 : 4
  tex.name = 'North lane / shop signs'
  return tex
}
