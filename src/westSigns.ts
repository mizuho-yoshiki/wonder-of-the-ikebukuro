import * as T from 'three'
import type { Label } from './shops/signs'
// Local u, d, then the two faces. +u is to the right when looking
// towards the station. The same destination reads left on the reverse.
export const plazaSigns = [
  [13.56, 16.77, 3, 4],
  [1.31, 15.84, 6, 16],
  [-12.68, 11.18, 7, 7],
] as const
export const signArea = (i: number): Label =>
  i === 0
    ? [0, 0, 1024, 218]
    : i === 1
      ? [0, 222, 1024, 142]
      : i === 2
        ? [0, 368, 1024, 124]
        : i < 7
          ? [0, 512 + (i - 3) * 124, 800, 124]
          : [1024 + ((i - 7) % 2) * 512, Math.floor((i - 7) / 2) * 204, 512, i === 16 ? 80 : 204]
export function lettering() {
  const sheet = document.createElement('canvas')
  sheet.width = 2048
  sheet.height = 1024
  const p = sheet.getContext('2d')!
  p.fillStyle = '#fff'
  p.fillRect(964, 510, 58, 56)
  function title(
    t: string,
    x: number,
    y: number,
    w: number,
    size: number,
    color: string,
    weight = 600,
  ) {
    p.font = weight + ' ' + size + 'px sans-serif'
    p.textAlign = 'center'
    p.fillStyle = color
    p.fillText(t, x, y, w)
  }
  const signs = [
    ['池 袋 駅', 'Ikebukuro Station', '#a2aab1', '#ffffff'],
    [
      '↑　JR線　 東武東上線　 地下鉄',
      'JR Lines      Tobu Tojo Line      Subway',
      '#18242a',
      '#fffcef',
    ],
    ['西 口 （ 中 央 ）', 'West Exit (Central)', '#ecebe0', '#213234'],
    [
      '西口公園　東京芸術劇場　→',
      'West Gate Park     Tokyo Metropolitan Theatre',
      '#14344d',
      '#ffffff',
    ],
    [
      '←　西口公園　東京芸術劇場',
      'West Gate Park     Tokyo Metropolitan Theatre',
      '#14344d',
      '#ffffff',
    ],
    ['東 武 百 貨 店', 'TOBU     I K E B U K U R O', '#233048', '#f5f0e8'],
    ['←  バスのりば　 タクシー', 'Bus Stops    /    Taxi', '#20313f', '#fffef0'],
    ['池 袋 駅', 'WEST   /   CENTRAL', '#194738', '#fbfefc'],
    ['東京芸術劇場', 'T O K Y O    •    C O N C E R T', '#8e313a', '#f8f2cf'],
    ['丸ノ内線', 'M   Marunouchi Line', '#bd3435', '#ffffff'],
    ['有楽町線', 'Y   Yurakucho Line', '#a68039', '#ffffff'],
    ['副都心線', 'F   Fukutoshin Line', '#81523c', '#ffffff'],
    ['13', 'バスのりば   BUS', '#264354', '#fffef3'],
    ['T O B U', 'IKEBUKURO', '#313449', '#ffeee8'],
    ['珈 琲 室', 'COFFEE  &  TOAST', '#5c4033', '#fff0d0'],
    ['西 口 交 番', 'K O B A N', '#2c3943', '#fcfaff'],
    ['バスのりば　 タクシー  →', 'Bus Stops    /    Taxi', '#20313f', '#fffef0'],
  ]
  for (const [i, [jp, en, bg, fg]] of signs.entries()) {
    const [x, y, w, h] = signArea(i)
    p.save()
    p.translate(x, y)
    p.fillStyle = bg
    p.fillRect(0, 0, w, h)
    if (!i) {
      for (let j = 1; j < 10; j++) {
        p.fillStyle = '#828890'
        p.fillRect((j * w) / 10, 0, 2, h)
      }
      p.fillRect(0, 110, w, 2)
      p.shadowColor = '#26282b'
      p.shadowOffsetY = 5
      p.shadowBlur = 4
      title('JR', 293, 145, 182, 156, '#00b87c', 900)
      title('JR東日本', 294, 188, 147, 30, '#00b87c')
      title(jp, 615, 125, 418, 114, fg, 800)
      title(en, 616, 186, 403, 49, fg)
    } else {
      title(jp, w * 0.5, h * 0.596, w * 0.91, h * 0.493, fg, 700)
      title(en, w * 0.5, h * 0.886, w * 0.925, h * 0.213, fg)
    }
    p.restore()
  }
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
