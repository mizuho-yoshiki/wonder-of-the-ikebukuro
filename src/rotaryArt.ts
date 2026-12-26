import * as T from 'three'
import type { Label } from './shops/signs'
export const board: Record<string, Label> = {
  garage: [0, 0, 1120, 262],
  gate: [0, 268, 1120, 122],
  height: [0, 397, 702, 86],
  left: [940, 680, 172, 80],
  pickup: [1126, 0, 918, 175],
  stand: [1126, 184, 918, 163],
  info: [1276, 354, 343, 661],
  vertical: [1670, 354, 210, 661],
  parking: [302, 503, 219, 333],
  parkingInfo: [535, 503, 398, 508],
  vacancy: [711, 397, 407, 86],
  gateSide: [0, 844, 288, 171],
  thankYou: [944, 771, 159, 243],
}
// Original type and pictograms. Keep the blank swatch for untextured metal.
export function rotaryArt() {
  const c = document.createElement('canvas')
  c.width = 2048
  c.height = 1024
  const p = c.getContext('2d')!
  const white = '#fffdf4',
    yellow = '#ffda37',
    blue = '#134298',
    navy = '#182e47'
  function text(value: string, x: number, y: number, h: number, w: number, ink = white) {
    p.fillStyle = ink
    p.textAlign = 'center'
    p.textBaseline = 'middle'
    p.font = 'bold ' + h + 'px "Noto Sans CJK JP", sans-serif'
    p.fillText(value, x, y, w)
  }
  function rect(ink: string, x: number, y: number, w: number, h: number) {
    p.fillStyle = ink
    p.fillRect(x, y, w, h)
  }
  rect('#ffffff', 968, 512, 48, 48)
  function panel(name: string, bg: string) {
    const [x, y, w, h] = board[name]
    p.resetTransform()
    p.translate(x, y)
    rect(bg, 0, 0, w, h)
  }
  function car(x: number, y: number, s: number, color: string) {
    p.save()
    p.translate(x, y)
    p.scale(s, s)
    for (const [u, v, w, h] of [
      [-53, -6, 106, 33],
      [-41, -30, 82, 31],
      [-19, -42, 38, 11],
      [-43, 27, 14, 13],
      [29, 27, 14, 13],
    ]) {
      p.beginPath()
      p.roundRect(u, v, w, h, 6)
      p.fillStyle = color
      p.fill()
    }
    rect(white, -32, -23, 64, 16)
    for (const u of [-38, 25]) rect(white, u, 5, 13, 11)
    p.restore()
  }
  panel('garage', '#0c66b6')
  rect('#124c94', 0, 149, 1120, 114)
  rect(yellow, 32, 16, 205, 227)
  text('P', 136, 108, 201, 167, blue)
  text('24H', 136, 214, 47, 144, blue)
  text('24 時間営業', 684, 78, 120, 790)
  rect(white, 320, 177, 209, 3)
  rect(white, 837, 177, 209, 3)
  text('提携駐車場', 684, 177, 39, 277)
  text('HOPE CENTER   ・   東武百貨店', 684, 227, 36, 705)
  panel('gate', '#1561b4')
  text('IN', 188, 62, 79, 133)
  text('池袋西口', 426, 62, 75, 259, yellow)
  text('都市計画', 618, 42, 35, 106, yellow)
  text('公共地下', 618, 84, 35, 106, yellow)
  text('駐車場', 787, 62, 75, 203, yellow)
  p.fillStyle = white
  p.beginPath()
  p.arc(988, 61, 48, 0, 7)
  p.fill()
  p.fillStyle = '#c62922'
  p.beginPath()
  p.arc(988, 61, 43, 0, 7)
  p.fill()
  rect(white, 952, 51, 72, 17)
  panel('height', '#ffd438')
  text('高さ制限  2.0M', 351, 43, 65, 633, '#a42116')
  panel('left', blue)
  rect(white, 36, 34, 117, 12)
  p.beginPath()
  p.moveTo(55, 16)
  p.lineTo(19, 40)
  p.lineTo(55, 64)
  p.lineWidth = 12
  p.strokeStyle = white
  p.stroke()
  // Narrow white lettering on the short, curved end facing the ramp.
  panel('pickup', '#352f2e')
  text('優良タクシーのりば', 459, 84, 112, 804)
  panel('stand', '#352f2e')
  text('TAXI', 130, 81, 77, 191, yellow)
  rect('#b69a68', 251, 28, 4, 106)
  text('タクシーのりば', 579, 81, 90, 560)
  // Long dark panel with two seals, a yellow TAXI band and queue pictograms.
  panel('info', '#222343')
  for (const [y, r] of [
    [91, 76],
    [224, 49],
  ]) {
    p.strokeStyle = '#dfc891'
    p.lineWidth = 6
    p.beginPath()
    p.arc(171, y, r, 0, Math.PI * 2)
    p.stroke()
    car(171, y, r / 76, '#c7ba85')
  }
  rect('#d9b352', 15, 295, 313, 94)
  text('TAXI', 171, 344, 81, 296, navy)
  text('優良タクシーのりば', 171, 429, 26, 310, '#ffefcf')
  rect('#d9b352', 15, 484, 313, 166)
  for (let j = 0; j < 3; j++) {
    const at = 72 + j * 99
    p.fillStyle = navy
    p.beginPath()
    p.arc(at, 522, 16, 0, 2 * Math.PI)
    p.fill()
    rect(navy, at - 20, 542, 40, 44)
    for (const dx of [-18, 3]) rect(navy, at + dx, 583, 15, 36)
  }
  // 1 June 2026, facing the park. The back of this panel is not shown.
  panel('vertical', '#f3f1df')
  p.strokeStyle = navy
  p.lineWidth = 7
  p.beginPath()
  p.arc(105, 63, 47, 0, Math.PI * 2)
  p.stroke()
  p.fillStyle = yellow
  p.fill()
  car(105, 63, 0.52, navy)
  text('TAXI', 105, 167, 56, 179, navy)
  car(105, 265, 1.05, navy)
  for (const [i, c] of [...'タクシーのりば'].entries()) {
    if (c === 'ー') rect(navy, 103, 334 + 44 * i, 5, 34)
    else text(c, 105, 351 + 44 * i, 41, 80, navy)
  }
  panel('parking', blue)
  text('P', 110, 106, 205, 191)

  p.beginPath()
  p.moveTo(184, 228)
  p.lineTo(61, 300)
  p.lineTo(89, 234)
  p.moveTo(61, 300)
  p.lineTo(142, 300)
  p.lineJoin = 'round'
  p.lineWidth = 24
  p.strokeStyle = white
  p.stroke()
  p.lineWidth = 16
  p.strokeStyle = '#cc382b'
  p.stroke()
  // The entrance photograph still shows the older tariff. Use the
  // operator's four-wheel price table for both time bands.
  panel('parkingInfo', '#235d9f')
  rect(yellow, 259, 138, 124, 343)
  text('P', 318, 277, 302, 105, blue)
  text('24H', 323, 425, 67, 101, blue)
  text('池袋西口', 91, 69, 80, 164)
  text('都市計画', 217, 43, 38, 73)
  text('公共地下', 217, 90, 38, 73)
  text('駐車場', 323, 69, 80, 119)
  for (const [i, start] of ['6時〜24時', '0時〜6時'].entries()) {
    const y = 169 + i * 173
    text(start, 79, y, 47, 120)
    text((i ? '60' : '30') + '分 / 350円', 132, y + 76, 82, 221)
  }
  panel('vacancy', '#2a2e2f')
  for (let x = 5; x < 407; x += 10) for (let y = 5; y < 86; y += 9) rect('#404347', x, y, 4, 4)
  text('空', 128, 44, 76, 114, '#fdb447')
  text('車', 273, 44, 76, 114, '#ffefe1')
  panel('gateSide', '#f4efe3')
  text('入口', 144, 84, 116, 244, '#275a94')
  panel('thankYou', '#e3e0d6')
  for (const [i, c] of Array.from('ありがとう').entries()) text(c, 107, 32 + i * 37, 34, 39, navy)
  for (const [i, c] of Array.from('ございました').entries()) text(c, 53, 52 + i * 30, 26, 31, '#81817d')
  const map = new T.CanvasTexture(c)
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return map
}
