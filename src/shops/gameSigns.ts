import * as T from 'three'
import type { Label } from './signs'

// Hand-letter the elements visible in the supplied elevation, including the
// small pixel mark on the two red signs. No photographic pixels are shipped.
export function gameSigns(mobile: boolean) {
  const atlas = document.createElement('canvas')
  const scale = mobile ? 0.75 : 1
  atlas.width = 2048 * scale
  atlas.height = 1024 * scale
  const c = atlas.getContext('2d')!
  c.scale(scale, scale)
  const red = '#d70020',
    paper = '#fffefa',
    blue = '#092f77'
  const rect = (x: number, y: number, w: number, h: number, fill: string) => {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  rect(0, 0, 2048, 1024, paper)
  function text(
    s: string,
    x: number,
    y: number,
    w: number,
    h: number,
    color = paper,
    weight = 800,
  ) {
    c.save()
    c.fillStyle = color
    c.font = weight + ' ' + h + 'px "Arial", "Noto Sans CJK JP", sans-serif'
    c.translate(x, y + h * 0.86)
    c.scale(w / c.measureText(s).width, 1)
    c.fillText(s, 0, 0)
    c.restore()
  }
  function mark(x: number, y: number, r: number) {
    const icon = [
      '00100000100',
      '00010001000',
      '00111111100',
      '01111111110',
      '11101110111',
      '11111111111',
      '10100000101',
      '00110101100',
    ]
    icon.forEach((line, j) =>
      [...line].forEach((bit, i) => {
        if (bit === '1') rect(x + i * r, y + j * r, r + 0.35, r + 0.35, paper)
      }),
    )
  }
  const tall: Label = [0, 0, 408, 498]
  rect(...tall, red)
  mark(94, 37, 20)
  // Narrow square-cut GAME lettering.
  ;[
    ['11111', '10000', '10000', '10111', '10001', '10001', '11111'],
    ['11111', '10001', '10001', '11111', '10001', '10001', '10001'],
    ['11111', '10101', '10101', '10101', '10101', '10101', '10101'],
    ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  ].forEach((lines, i) =>
    lines.forEach((line, j) =>
      [...line].forEach((bit, k) => {
        if (bit === '1') rect(39 + i * 85 + k * 14.8, 220 + j * 24, 15, 24.5, paper)
      }),
    ),
  )
  text('TAITO STATION', 38, 404, 331, 52)
  const entrance: Label = [415, 0, 945, 162]
  rect(...entrance, red)
  mark(624, 33, 12)
  text('TAITO STATION', 777, 29, 446, 105)
  const east: Label = [1368, 0, 425, 162]
  text('X-STATION', 1386, 16, 389, 92, blue)
  text('AMUSEMENT  &  EXPERIENCE', 1410, 115, 342, 22, blue)
  const bank: Label = [1800, 0, 94, 480]
  rect(...bank, '#111969')
  text('MIZUHO', 1809, 11, 76, 25)
  ;[...'みずほ銀行'].forEach((k, i) => text(k, 1814, 66 + 78 * i, 65, 66))
  rect(1807, 45, 78, 5, red)
  const ribbon: Label[] = []
  const notices = [
    ['陶芸.com', blue, paper, '陶芸用品・陶芸材料'],
    ['e-画材.com', red, paper, '画材の専門店'],
    ['P R O M I S E', blue, '#ff6c4a', 'プロミス'],
    ['ゆうメンタルクリニック  7 F', '#142336', paper],
    ['陶 芸 教 室   8F', '#192335', paper],
    ['陶 芸 機 材 店', '#192335', paper],
    ['すみれ薬局　 処方せん受付  9F', '#802938', '#efded1'],
    ['伊 藤 指 圧', red, '#ffe72e'],
    ['ア コ ム', '#ee1934', paper],
    ['大 黒 屋', '#fc552e', '#160e14'],
    ['薬 局', '#ffdb27', '#202035'],
    ['◢　アイフル', paper, red],
    ['E A S T', paper, '#10204a', 'EAST  C L I N I C'],
    ['W I N E', '#4a1924', paper],
    ['みずほ銀行', blue, paper],
    ['M I Z U H O', '#181b69', paper],
    ['両　替　 CHANGE', '#ffef40', '#132360'],
    ['C R A N E　G A M E', red, paper],
    ['  1 PLAY　¥100  ', paper, red],
    ['1F　 クレーンゲーム', '#242731', paper],
    ['10:00 – 24:00', '#171927', paper],
    ['★   PRIZE   ★', '#176eaa', paper],
    ['  受　付　 SERVICE', red, paper],
    ['  1F   エントランス', '#2a333c', paper],
  ]
  notices.forEach(([s, bg, ink, small], i) => {
    // Shop Batch reserves the white colour swatch at (968,512).
    if (i === 13) {
      ribbon.push([1904, 4, 140, 60])
      rect(...ribbon[i], bg)
      text(s, 1911, 10, 125, 43, ink)
      return
    }
    const x = 417 + (i % 4) * 344,
      y = 170 + Math.floor(i / 4) * 112
    const r: Label = [x, y, 335, 106]
    ribbon.push(r)
    rect(...r, bg)
    if (i === 9) {
      c.lineJoin = 'round'
      c.strokeStyle = paper
      c.lineWidth = 12
      c.font = '900 84px sans-serif'
      c.strokeText(s, x + 18, y + 82, 296)
    }
    text(s, x + 15, y + (small ? 6 : 9), 304, small ? 57 : 82, ink)
    if (small) text(small, x + 66, y + 68, 204, 26, ink)
  })
  const screen: Label = [0, 512, 402, 397]
  c.save()
  c.beginPath()
  c.rect(...screen)
  c.clip()
  rect(...screen, '#110f27')
  for (let i = 16; i > 0; i--) {
    c.fillStyle = ['#130e20', '#393b57', '#f6f5ff', '#a2b7d2', '#ff527c'][i % 5]
    c.beginPath()
    c.ellipse(191, 719, 48 + 12 * i, 120 + i * 19, 0.22, 0, Math.PI * 2)
    c.fill()
  }
  rect(108, 528, 154, 356, '#151529')
  for (let i = 0; i < 6; i++) {
    const y = 542 + i * 54
    rect(117, y, 135, 42, ['#ec3159', '#16519b', '#f9fbff'][i % 3])
    text(['PRIZE', 'CRANE', 'ARCADE'][i % 3], 122, y + 5, 123, 31, i % 3 === 2 ? red : paper)
  }
  c.translate(196, 726)
  c.rotate(-0.17)
  rect(-43, -10, 245, 146, '#fffafaeb')
  text('池袋西口', -33, -3, 224, 51, red)
  text('営業中', -19, 53, 211, 73, red)
  c.restore()
  const directory: Label = [414, 848, 626, 164]
  rect(...directory, '#20222d')
  text('B1F    1F    2F    3F    4F    5F', 431, 867, 586, 48)
  text('T A I T O    S T A T I O N', 454, 944, 537, 38, '#ff594f')
  const poster: Label[] = []
  for (let i = 0; i < 4; i++) {
    const x = 1054 + 241 * i,
      y = 848
    const r: Label = [x, y, 229, 166]
    poster.push(r)
    rect(...r, ['#f9e9cb', '#fde6fb', '#e0fdff', '#f6ef80'][i])
    for (let j = 0; j < 8; j++) {
      c.beginPath()
      c.arc(x + 23 + j * 26, y + 22 + Math.sin(j * 2) * 14, 10, 0, Math.PI * 2)
      c.fillStyle = j % 2 ? '#ff6694' : '#f8b42b'
      c.fill()
    }
    text(
      ['くま日和', 'まるねこ', '空色うさぎ', '景品入荷'][i],
      x + 11,
      y + 49,
      207,
      53,
      ['#a5521b', '#d74077', '#2662be', '#a81836'][i],
    )
    text('N E W　 A R R I V A L', x + 24, y + 120, 181, 21, '#32203d')
  }
  const tex = new T.CanvasTexture(atlas)
  tex.anisotropy = 4
  tex.colorSpace = T.SRGBColorSpace
  return { tex, tall, entrance, screen, bank, ribbon, poster, east, directory }
}
