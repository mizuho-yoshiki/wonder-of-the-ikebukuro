import * as T from 'three'
import type { Label } from './shops/signs'
export const board: Record<string, Label> = {
  garage: [0, 0, 1120, 262],
  gate: [0, 268, 1120, 122],
  height: [0, 397, 702, 86],
  left: [940, 680, 172, 80],
  pickup: [1126, 0, 918, 175],
  stand: [1126, 184, 918, 163],
  vertical: [1126, 354, 141, 661],
  info: [1276, 354, 343, 661],
  fare: [1625, 354, 418, 661],
  blue: [0, 503, 288, 335],
  parking: [302, 503, 219, 333],
  parkingInfo: [535, 503, 398, 508],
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
  text('池袋西口 公共地下駐車場', 684, 177, 38, 732)
  text('HOPE CENTER   ・   東武百貨店', 684, 227, 36, 705)
  panel('gate', '#244594')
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
  panel('pickup', white)
  car(107, 93, 1.45, navy)
  text('タクシーのりば', 498, 66, 78, 578, navy)
  text('T A X I     ・     乗 車 専 用', 496, 136, 34, 601, navy)
  rect(blue, 785, 0, 133, 175)
  text('1', 851, 91, 115, 106)
  panel('stand', navy)
  text('池袋駅 西口', 352, 61, 67, 610)
  text('IKEBUKURO  WEST  EXIT', 352, 124, 31, 630)
  rect('#a37e48', 702, 0, 216, 163)
  text('TAXI', 810, 86, 61, 195)
  panel('vertical', white)
  text('TAXI', 70, 48, 49, 114, navy)
  car(70, 138, 0.95, navy)
  Array.from('タクシーのりば').forEach((t, i) => {
    p.save()
    p.translate(71, 227 + i * 62)
    if (t === 'ー') p.rotate(Math.PI / 2)
    text(t, 0, 0, 55, 104, navy)
    p.restore()
  })
  panel('info', white)
  rect(blue, 0, 0, 343, 154)
  text('のりば案内', 171, 58, 47, 318)
  text('INFORMATION', 171, 113, 27, 318)
  for (let i = 0; i < 6; i++) {
    const y = 175 + i * 79
    rect(i % 2 ? '#dfebee' : '#f6f2e6', 15, y, 313, 71)
    text(
      ['池袋駅西口', '西口公園', '東京芸術劇場', '東武百貨店', '地下駐車場', '地下鉄のりば'][i],
      159,
      y + 26,
      26,
      194,
      navy,
    )
    text(['↑', '↖', '←', '→', '↓', '→'][i], 293, y + 31, 31, 47, blue)
    rect('#909e9d', 69, y + 51, 166, 3)
  }
  panel('fare', '#eee9da')
  rect(navy, 0, 0, 418, 112)
  text('タクシーのご案内', 209, 37, 40, 390)
  text('TAXI INFORMATION', 209, 83, 24, 350)
  for (let i = 0; i < 3; i++) {
    const y = 138 + i * 168
    text(['乗車のご案内', 'お忘れもの', 'お問い合わせ'][i], 208, y + 21, 26, 370, navy)
    for (let j = 0; j < 6; j++)
      rect(j ? '#898d88' : '#35434e', 28, y + 44 + j * 17, j === 5 ? 234 : 358, j ? 4 : 6)
  }
  panel('blue', blue)
  text('TAXI', 144, 57, 79, 252)
  rect(white, 21, 112, 246, 196)
  car(144, 208, 1.79, blue)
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
  panel('parkingInfo', '#235d9f')
  rect(yellow, 275, 122, 107, 340)
  text('P', 329, 245, 209, 97, blue)
  text('24H', 329, 397, 76, 96, blue)
  text('池袋西口  公共地下駐車場', 199, 62, 78, 383)
  text('24 時間営業', 139, 214, 85, 244)
  text('HOPE CENTER', 139, 343, 57, 227)
  text('東武百貨店', 139, 424, 64, 221)
  const map = new T.CanvasTexture(c)
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return map
}
