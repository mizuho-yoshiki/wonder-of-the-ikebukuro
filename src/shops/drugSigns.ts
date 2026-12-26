import * as T from 'three'
import { stockList } from './packaging.ts'
import type { Label } from './signs.ts'

// A single atlas for all three sides. Prices use the same catalogue as
// the printed packs. These are illustrations, not live offers or adverts.
export const banner = (i: number): Label => [4 + i * 1024, 4, 1014, 204]
export const sale = (item: number): Label => [
  5 + ((item - 24) % 6) * 340,
  616 + Math.floor((item - 24) / 6) * 204,
  332,
  198,
]
export const panel = (i: number): Label => [4 + (i % 3) * 317 + (i >= 3 ? 1040 : 0), 218, 308, 386]
export const pendant: Label = [958, 228, 80, 80]
// Only the wall at the foot of the stairs carries a directional arrow.
export const stairGuide: Label = [958, 322, 80, 124]

export function drugSigns(mobile: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = mobile ? 1024 : 1536
  canvas.height = canvas.width / 2
  const c = canvas.getContext('2d')!
  c.scale(canvas.width / 2048, canvas.width / 2048)
  const ink = '#1e222c',
    red = '#d91616',
    lemon = '#ffeb16',
    white = '#fffcf2'
  const rect = (x: number, y: number, w: number, h: number, colour: string) => {
    c.fillStyle = colour
    c.fillRect(x, y, w, h)
  }
  const type = (
    s: string,
    x: number,
    y: number,
    w: number,
    size: number,
    tint: string,
    font = 'sans-serif',
  ) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 ' + size + 'px ' + font
    c.fillStyle = tint
    c.fillText(s, x, y, w)
  }
  const card = (label: Label, colour: string, draw: () => void) => {
    const [l, t, w, h] = label
    c.save()
    c.translate(l, t)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    rect(0, 0, w, h, colour)
    draw()
    c.restore()
  }
  rect(0, 0, 2048, 1024, '#fff')
  card(stairGuide, ink, () => {
    rect(4, 4, 72, 116, white)
    c.strokeStyle = ink
    c.lineWidth = 7
    c.beginPath()
    c.moveTo(60, 54)
    c.lineTo(21, 15)
    c.lineTo(21, 46)
    c.moveTo(21, 15)
    c.lineTo(52, 15)
    c.stroke()
    rect(8, 65, 64, 3, lemon)
    type('2F', 40, 93, 58, 42, ink)
  })
  card(pendant, lemon, () => {
    type('ポイント', 40, 20, 47, 12, ink)
    type('10', 32, 45, 39, 34, red)
    type('倍', 60, 47, 16, 16, ink)
  })
  card(banner(0), '#fbe260', () => {
    rect(0, 0, 157, 204, white)
    type('免税', 75, 78, 137, 54, red)
    type('TAX FREE', 77, 133, 134, 25, ink)
    type('10', 301, 88, 194, 137, ink)
    type('% ＋', 484, 98, 162, 69, ink)
    type('7', 642, 85, 128, 143, ink)
    type('% OFF', 835, 100, 272, 73, ink)
    type('お会計の前にクーポンをご提示ください', 580, 174, 698, 22, ink)
  })
  card(banner(1), '#ffe766', () => {
    type('カウンセリング化粧品', 336, 86, 615, 59, ink)
    type('ポイント', 337, 147, 474, 36, ink)
    type('10', 762, 99, 202, 161, ink)
    type('倍', 904, 119, 92, 94, ink)
    type('対象商品に限ります', 793, 179, 199, 17, ink)
  })
  for (let i = 0; i < 6; i++)
    card(panel(i), [red, '#153176', '#fff4cb', '#e4f9ff', '#ffdf28', '#fdffff'][i], () => {
      if (i === 0) {
        rect(8, 8, 292, 370, white)
        rect(13, 13, 282, 360, red)
        type('TAX', 154, 74, 244, 94, white)
        type('FREE', 154, 173, 263, 103, white)
        type('免 税 店', 154, 258, 247, 51, lemon)
        type('免税手続きはレジへ', 154, 336, 256, 25, white)
      } else if (i === 1) {
        type('本 日', 154, 45, 241, 49, white)
        type('ポイント', 154, 116, 275, 53, lemon)
        type('10', 117, 220, 188, 165, lemon)
        type('倍', 251, 252, 72, 77, lemon)
        rect(14, 309, 280, 55, white)
        type('会員様限定', 154, 337, 232, 34, ink)
      } else if (i < 4) {
        const warm = i === 2
        const dark = warm ? '#9b5034' : '#0a6787'
        type(warm ? '日差しの季節' : 'うるおい習慣', 154, 41, 270, 37, dark, 'serif')
        type(warm ? 'UV  CARE' : 'DAILY   CARE', 154, 81, 254, 23, dark)
        for (let j = 0; j < 3; j++) {
          const u = 38 + 83 * j,
            y = 115 + 37 * (j % 2)
          rect(u + 7, y + 38, 68, 278 - y, warm ? '#bb956a' : '#92bbc8')
          rect(u, y + 29, 68, 282 - y, '#fff')
          rect(u + 9, y + 5, 50, 27, dark)
          rect(u + 12, y + 54, 4, 228 - y, warm ? '#fff3b9' : '#c8edfd')
          type(['MILK', 'GEL', 'PURE'][j], u + 36, y + 74, 54, 17, dark)
          type(warm ? '50+' : '水', u + 36, y + 112, 51, 25, dark)
        }
        rect(0, 331, 308, 55, dark)
        type('新商品  入荷しました', 154, 358, 277, 26, white)
      } else if (i === 4) {
        type('お買得', 154, 64, 284, 88, red)
        rect(0, 124, 308, 161, ink)
        type('今週の', 154, 168, 237, 49, white)
        type('目玉品', 154, 243, 261, 77, lemon)
        type('数量限定', 154, 336, 246, 45, red)
      } else {
        rect(8, 8, 292, 370, ink)
        rect(15, 15, 278, 356, white)
        // These cards face several directions, so give the floor only.
        type('2F', 154, 97, 228, 125, ink)
        rect(21, 181, 266, 6, lemon)
        type('医 薬 品', 154, 240, 227, 41, ink)
        type('日用品・化粧品', 154, 305, 246, 29, ink)
      }
    })
  for (let i = 24; i < 36; i++) {
    const [name, category, , , , , yen] = stockList[i]
    const accent = [red, '#0f5480', '#dd4123', '#242121'][i % 4]
    card(sale(i), accent, () => {
      rect(6, 6, 320, 186, i % 3 === 0 ? white : lemon)
      rect(12, 11, 308, 46, accent)
      type(['限定価格', '今週のおすすめ', '大特価', 'お買得品'][i % 4], 168, 34, 270, 37, white)
      type(name, 77, 90, 123, 29, ink)
      type(category, 78, 119, 126, 18, ink)
      type(String(yen), 227, 106, 159, 80, red)
      type('円', 311, 125, 23, 23, ink)
      rect(21, 148, 284, 2, accent)
      type('税込 ' + yen + '円', 85, 172, 123, 17, ink)
      for (let k = 0; k < 23; k++) rect(160 + k * 6, 159, 1 + (k % 4), 22, ink)
    })
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = mobile ? 2 : 4
  return tex
}
