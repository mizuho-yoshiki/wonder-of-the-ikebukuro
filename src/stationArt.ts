import * as T from 'three'
import type { Label } from './shops/signs'

// Original station graphics, set at print scale. The four narrow posters
// share a palette with the twin flags suspended below the vault.
export const poster = (i: number): Label => [i * 252, 0, 252, 448]
export const flags = (i: number): Label => [1024 + i * 512, 0, 512, 366]
export const panel = (i: number): Label =>
  i >= 6
    ? [(i - 6) * 468, 452, 467, 124]
    : [(i % 2) * 1024, i < 2 ? 580 : i < 4 ? 728 : 876, 1024, 148]
export const guideboard: Label = [1024, 368, 1024, 208]
export function stationArt() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 1024
  const p = sheet.getContext('2d')!
  const box = (color: string, x: number, y: number, w: number, h: number) => {
    p.fillStyle = color
    p.fillRect(x, y, w, h)
  }
  const text = (
    value: string,
    x: number,
    y: number,
    size: number,
    w: number,
    color = '#fff',
    font = 'sans-serif',
    bold = 600,
  ) => {
    p.font = bold + ' ' + size + 'px ' + font
    p.fillStyle = color
    p.textAlign = 'center'
    p.fillText(value, x, y, w)
  }
  function start(label: Label) {
    const [x, y, w, h] = label
    p.save()
    p.translate(x, y)
    p.beginPath()
    p.rect(0, 0, w, h)
    p.clip()
  }
  box('#fff', 965, 507, 55, 61)
  const palettes = [
    ['#103852', '#5ca99f', '#f1cf90', '池袋の夜', 'NIGHT WALK'],
    ['#45253f', '#bf625d', '#ffdb9a', '秋の音', 'SYMPHONY'],
    ['#1c3759', '#5f8dd6', '#c5f6f7', '空とまち', 'SKY GALLERY'],
    ['#184748', '#56a590', '#f7eccb', '緑の街角', 'URBAN GARDEN'],
  ]
  for (let i = 0; i < 6; i++) {
    const [dark, mid, glow, title, sub] = palettes[i % 4]
    const wide = i >= 4
    start(wide ? flags(i - 4) : poster(i))
    const w = wide ? 512 : 252,
      h = wide ? 366 : 448
    const sky = p.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, dark)
    sky.addColorStop(0.54, mid)
    sky.addColorStop(0.82, glow)
    p.fillStyle = sky
    p.fillRect(0, 0, w, h)
    const sun = (wide ? 0.69 : 0.53) * w
    p.beginPath()
    p.arc(sun, 0.47 * h, wide ? 86 : 61, 0, Math.PI * 2)
    p.fillStyle = glow
    p.fill()
    for (let layer = 0; layer < 3; layer++) {
      p.globalAlpha = 0.48 + layer * 0.25
      for (let k = 0; k < 40; k++) {
        const x = k * 17 - 6 * layer,
          y = h * (0.53 + 0.092 * layer) + Math.sin(k * 8.3 + layer * 4 + i) * 32
        box(dark, x, y, 16 + layer * 2, h - y)
        if (k % 4 === 1) box(dark, x + 6, y - 21, 2, 22)
        for (let j = 0; j < 8; j++) if ((k + j * 3) % 5 < 3) box(glow, x + 3, y + 5 + j * 6, 7, 1)
      }
    }
    p.globalAlpha = 1
    for (let r = 0; r < 7; r++) {
      p.beginPath()
      p.ellipse(w * 0.63, h * 0.74 + r * 2, 129 + r * 3, 18 + r * 2, -0.19, 0, Math.PI * 2)
      p.strokeStyle = r % 2 ? mid : glow
      p.lineWidth = 1.4
      p.stroke()
    }
    text('I K E B U K U R O    /    T O K Y O', w * 0.5, 30, 11, w - 38, glow)
    text(title, w * 0.5, wide ? 122 : 107, wide ? 69 : 47, w - 40, 'white', 'serif')
    text(sub, w * 0.5, wide ? 155 : 132, 15, w - 28, glow)
    text('池袋西口公園   ×   東京芸術劇場', w * 0.5, h - 37, wide ? 19 : 13, w - 35)
    text('ARTS    &    CULTURE     •     TOSHIMA', w * 0.5, h - 15, 10, w - 34, glow)
    if (i === 3) {
      box('#f4c12b', 0, 0, w, h)
      for (let j = 0; j < 47; j++) {
        const a = j * 2.4,
          r = 64 + 15 * Math.cos(j * 2)
        p.fillStyle = ['#d45663', '#bd2824', '#fff3ce', '#85a645', '#c45485'][j % 5]
        p.beginPath()
        p.arc(126 + r * Math.cos(a), 103 + r * Math.sin(a), 11 + (j % 6), 0, Math.PI * 2)
        p.fill()
      }
      text('TOBU', 126, 234, 31, 190, '#583729')
      text('花めぐり', 126, 287, 42, 220, '#4a3026')
      text('IKEBUKURO', 126, 325, 19, 180, '#4a3026')
      text('駅前で出会う季節の花', 126, 404, 15, 201, '#4a3026')
    }
    p.restore()
  }
  const labels = [
    [
      '東武鉄道    池 袋 駅   西口（中央）',
      'Ikebukuro Station     West Entrance (Central)',
      '#39373b',
      '#fff8ed',
    ],
    ['池袋駅　地下通路', 'Ikebukuro Station    /   Underground Passage', '#233446', '#f5faf9'],
    [
      '↑   西口（中央）    バス・タクシー',
      'West Exit (Central)      Bus  /  Taxi',
      '#ffcb38',
      '#22252a',
    ],
    ['味 の 小 路　　東 武 百 貨 店', 'TOBU    DEPARTMENT    STORE', '#303249', '#fffdfa'],
    ['COFFEE    &    TEA', 'WEST SIDE    •    ROASTERY', '#153e35', '#fffbeb'],
    [
      '西口交番　　←　　　東京芸術劇場　→',
      'Police Box                     Tokyo Metropolitan Theatre',
      '#1a363e',
      '#fff',
    ],
  ]
  labels.push(['', '', '#87827b', 'white'], ['', '', '#252427', 'white'])
  for (const [i, [jp, en, bg, fg]] of labels.entries()) {
    start(panel(i))
    box(bg, 0, 0, 1024, 148)
    if (i === 0) {
      box('#697078', 0, 0, 1024, 148)
      for (let j = 1; j < 12; j++) box('#4a5158', (j * 1024) / 12, 0, 1.4, 148)
      for (const y of [57, 127]) box('#454c52', 0, y, 1024, 1.4)
      // The raised lettering has three distinct cap heights.
      for (const [dx, dy, c] of [
        [4, 7, '#222328'],
        [1, 3, '#424345'],
        [0, 0, fg],
      ] as const) {
        text('東武鉄道', 148 + dx, 86 + dy, 53, 232, c)
        text('池 袋 駅', 471 + dx, 90 + dy, 85, 383, c)
        text('西口（中央）', 836 + dx, 92 + dy, 49, 298, c)
        text('Ikebukuro Station', 471 + dx, 132 + dy, 35, 356, c)
        text('West Entrance (Cntr.)', 841 + dx, 132 + dy, 33, 327, c)
      }
    } else if (i === 2) {
      p.lineWidth = 9
      p.strokeStyle = fg
      p.beginPath()
      p.moveTo(72, 103)
      p.lineTo(27, 56)
      p.lineTo(25, 96)
      p.moveTo(27, 56)
      p.lineTo(67, 56)
      p.stroke()
      text('東京芸術劇場方面', 216, 72, 35, 260, fg)
      text('For Tokyo Metropolitan Theatre', 215, 110, 22, 257, fg)
      text('西口（中央）', 487, 69, 48, 258, fg)
      text('West Exit (Cntr.)', 487, 114, 34, 250, fg)
      text('バス・タクシーのりば', 749, 72, 29, 236, fg)
      text('Bus stop / TAXI stand', 749, 111, 24, 221, fg)
      // Front-view pictograms are useful on a phone even when the
      // secondary line is too small to read.
      for (const x of [898, 945]) {
        box(fg, x - 21, 47, 43, 55)
        const bus = x === 898
        box('#fff9e4', x - 15, bus ? 55 : 66, 31, bus ? 37 : 23)
        box(fg, x - 12, bus ? 63 : 68, 25, bus ? 13 : 9)
        for (const d of [-10, 10]) {
          box('#fff9e4', x + d - 2, 88, 5, 6)
          box(fg, x + d - 2, 82, 5, 4)
        }
        if (!bus) text('TAXI', x, 63, 13, 33)
      }
      text('↑', 991, 106, 78, 47, fg)
    } else if (i === 6) {
      const pane = p.createLinearGradient(0, 0, 0, 124)
      pane.addColorStop(0, '#7c8589')
      pane.addColorStop(1, '#b6b2a8')
      p.fillStyle = pane
      p.fillRect(0, 0, 467, 124)
      text('TAKANO', 234, 74, 31, 159, '#743743', 'serif')
    } else if (i === 7) {
      p.scale(467 / 1024, 124 / 148)
      for (const [j, l] of ['西口交番', '池袋西口公園', '東京芸術劇場'].entries()) {
        const left = j * 342
        box(['#332c54', '#f6d138', '#ae3b49'][j], left + 8, 0, 324, 108)
        box('#efeee4', left + 8, 108, 324, 40)
        text(l, left + 169, 74, 42, 299, j === 1 ? '#382829' : 'white')
        text(['POLICE BOX', 'WEST GATE PARK', 'THEATRE'][j], left + 169, 138, 23, 299, '#2e2e2e')
      }
    } else {
      text(jp, 512, 85, 73, 965, fg)
      text(en, 512, 129, 35, 948, fg)
    }
    p.restore()
  }
  start(guideboard)
  box('#14222a', 0, 0, 1024, 208)
  box('#ffce39', 0, 0, 108, 208)
  text('↑', 54, 105, 74, 99, '#202121')
  text('B1', 54, 171, 44, 88, '#202121')
  for (const [i, [code, name, en, color]] of [
    ['JR', 'JR線', 'JR Lines', '#289a54'],
    ['TJ', '東武東上線', 'Tobu Tojo Line', '#2870b5'],
    ['M', '地下鉄', 'Subway', '#16a4ba'],
  ].entries()) {
    const x = 128 + i * 302
    box(color, x, 44, 73, 73)
    text(code, x + 36, 97, 44, 66)
    text(name, x + 184, 103, 51, 192)
    text(en, x + 149, 163, 29, 264)
    box('#697477', x + 286, 20, 1, 167)
  }
  p.restore()
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
