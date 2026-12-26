import * as T from 'three'
import type { Label } from './signs.ts'

// Separate from the exterior directory. No imported ads, games or characters.
// Leave the shop kit's white patch (968,512) clear for unprinted surfaces.
export const arcadeArt = {
  red: [5, 5, 897, 130],
  milk: [916, 5, 690, 130],
  capsule: [1621, 5, 421, 130],
  ticket: [1412, 151, 326, 255],
  pay: [1752, 151, 290, 255],
  deck: [5, 422, 650, 205],
  reader: [667, 422, 247, 205],
  arrow: [929, 422, 75, 75],
  price: [1030, 422, 210, 205],
  drop: [1253, 422, 408, 205],
  caution: [1674, 422, 368, 205],
  pier: [5, 645, 208, 373],
  change: [226, 645, 237, 373],
  guide: [476, 645, 242, 373],
  promo: [731, 645, 322, 373],
  exchange: [1068, 645, 440, 178],
  service: [1068, 841, 440, 177],
  ribbon: [1522, 645, 520, 178],
  help: [1522, 841, 520, 177],
} satisfies Record<string, Label>
export const campaign = (i: number): Label => [5 + (i % 4) * 352, 151, 339, 255]

export function prizeAtlas(mobile: boolean) {
  const atlas = document.createElement('canvas')
  const scale = mobile ? 0.625 : 1
  atlas.width = 2048 * scale
  atlas.height = 1024 * scale
  const c = atlas.getContext('2d')!
  c.scale(scale, scale)
  const ink = '#20202a',
    white = '#fffef8',
    red = '#d31628',
    blue = '#17519a',
    gold = '#ffc400'
  const rect = (x: number, y: number, w: number, h: number, col: string) => {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  const print = (
    title: string,
    x: number,
    y: number,
    w: number,
    h: number,
    col = ink,
    font = 'sans-serif',
  ) => {
    c.font = '900 ' + h + 'px ' + font
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = col
    c.fillText(title, x, y, w)
  }
  function disk(x: number, y: number, w: number, h: number, col: string, twist = 0) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, w, h, twist, 0, Math.PI * 2)
    c.fill()
  }
  function draw([x, y, w, h]: Label, paper: string, make: (w: number, h: number) => void) {
    c.save()
    c.translate(x, y)
    rect(-3, -3, w + 6, h + 6, paper)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    make(w, h)
    c.restore()
  }
  rect(0, 0, 2048, 1024, white)
  const a = arcadeArt
  for (const [i, k] of [a.red, a.milk].entries()) {
    const col = i ? red : white
    draw(k, i ? white : '#bd1026', (w, h) => {
      for (let x = 0; x < w; x += 22) rect(x, 0, 6, h, i ? '#edc2af47' : '#eb363845')
      rect(0, 3, w, 5, i ? '#ffa639' : '#ff8068')
      rect(0, h - 8, w, 5, i ? '#ed503d' : '#ea4333')
      for (const offset of [0, 1]) {
        const x = offset ? w * 0.91 : w * 0.09
        for (let j = 0; j < 8; j++)
          disk(x + 18 * Math.cos(j * 0.785), h * 0.5 + 18 * Math.sin(j * 0.785), 6, 6, col)
      }
      print('TAITO STATION', w / 2, h * 0.52, w * 0.703, 82, col, 'Arial, sans-serif')
    })
  }
  draw(a.capsule, red, () => {
    rect(0, 7, 421, 4, gold)
    print('カプセルトイ', 210, 56, 379, 59, white)
    print('C A P S U L E    T O Y S', 210, 104, 331, 23, gold)
  })
  // Hand-drawn prize sample cards match the soft toys and boxed prizes.
  for (let i = 0; i < 4; i++) {
    const tone = ['#bd622a', '#d4316a', '#255595', '#2f4e87'][i]
    const bg = ['#fff2c1', '#ffe4ea', '#e2fdff', '#fcd133'][i]
    draw(campaign(i), bg, (w, h) => {
      for (let x = 0; x < w; x += 30)
        for (let y = 0; y < h; y += 30) disk(x + (y % 60 ? 0.75 : 0.25) * 15, y, 5, 5, '#ffffffaa')
      for (let j = 0; j < 2; j++) {
        c.save()
        c.translate(j ? 259 : 85, 109)
        c.rotate(j ? 0.171 : -0.14)
        if (i === 3) {
          rect(-60, -66, 120, 152, j ? red : blue)
          rect(-60, -59, 120, 8, '#ffcc8b')
          disk(-16, 34, 26, 26, '#c9894a')
          disk(14, 42, 24, 24, '#e0a96a')
          for (let k = 0; k < 6; k++) disk(k * 9 - 28, 26 + ((13 * k) % 29), 4, 4, '#49291a')
          print('COOKIE', 0, -23, 110, 34, white, 'serif')
        } else {
          const fur = [
            ['#c28d54', '#f8c281'],
            ['#ec98a9', '#f8bfb3'],
            ['#90cce4', '#b5e6ed'],
          ][i][j]
          for (const f of [-1, 1]) {
            disk(f * 37, -28, 18, i === 2 ? 54 : 22, fur, 0.28 * f)
            disk(f * 37, -31, 10, i === 2 ? 37 : 14, '#ff8a91', 0.28 * f)
          }
          disk(0, 8, 67, 55, fur)
          disk(0, 26, 28, 16, white)
          for (const f of [-1, 1]) {
            disk(f * 23, 4, 5, 7, ink)
            disk(f * 22, 2, 1.5, 1.5, white)
            disk(f * 37, 18, 10, 6, '#f77e89')
          }
          disk(0, 20, 7, 4, '#64262f')
          print('ω', 0, 29, 19, 21, '#64262f')
        }
        c.restore()
      }
      rect(0, 0, 154, 36, tone)
      print(['限定入荷', '数量限定', '新登場！', 'BIG SIZE'][i], 77, 19, 146, 26, white)
      rect(0, 165, w, 90, tone)
      print(
        ['おひるねの森', 'ねこの休日', 'ゆきうさぎ', 'キャラメルサンド'][i],
        w / 2,
        198,
        w - 20,
        44,
        white,
      )
      print(
        i === 3 ? 'S W E E T S   C O L L E C T I O N' : 'ぬいぐるみ　全２種',
        w / 2,
        237,
        w - 55,
        21,
        bg,
      )
    })
  }
  draw(a.ticket, '#ffd926', () => {
    rect(10, 11, 306, 233, '#ed2222')
    print('入荷しました!', 163, 55, 291, 46, white)
    print('NEW', 163, 138, 291, 114, gold)
    print('お一人様 １点まで', 163, 216, 276, 27, white)
  })
  draw(a.pay, red, () => {
    rect(10, 9, 270, 236, white)
    rect(31, 25, 228, 62, '#dd4564')
    print('交通系 IC', 145, 58, 210, 47, white)
    disk(145, 137, 114, 44, '#26834e')
    print('電子マネー', 145, 138, 188, 32, white)
    print('ご利用いただけます', 145, 213, 240, 27)
  })
  // The turquoise wave and the arrows on the two red buttons are
  // independent of the small LCD and coin insert on the sloped console.
  draw(a.deck, '#152227', () => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = ['#308f80', '#10c9b8', '#078177', '#139986'][i % 4]
      c.beginPath()
      c.moveTo(i * 88 - 135, 205)
      c.lineTo(i * 88 + 61, 0)
      c.lineTo(i * 88 + 144, 0)
      c.lineTo(i * 88 - 52, 205)
      c.fill()
    }
    rect(0, 43, 650, 118, '#172629bf')
    print('1', 28, 60, 45, 34, white)
    print('2', 255, 60, 45, 34, white)
    print('クレーンを動かそう！', 436, 182, 351, 27, white)
    for (const x of [12, 638]) for (const y of [11, 194]) disk(x, y, 5, 5, '#ded9c8')
  })
  draw(a.reader, '#3987bd', () => {
    print('料金を選んでタッチ', 124, 19, 215, 20, white)
    rect(24, 38, 198, 76, '#b0c4cb')
    print('¥100', 123, 76, 157, 51, '#2a4052')
    print('電子マネー', 124, 139, 165, 23, white)
    rect(1, 163, 245, 44, '#cedfea')
    for (let j = 0; j < 4; j++) rect(15 + 56 * j, 176, 46, 16, [blue, red, '#428464', '#c13f76'][j])
  })
  draw(a.arrow, '#e01928', () => {
    c.fillStyle = white
    c.beginPath()
    c.moveTo(7, 27)
    c.lineTo(39, 27)
    c.lineTo(39, 13)
    c.lineTo(66, 38)
    c.lineTo(39, 62)
    c.lineTo(39, 49)
    c.lineTo(7, 49)
    c.fill()
  })
  draw(a.price, red, () => {
    rect(8, 8, 194, 189, white)
    print('１プレイ', 105, 45, 176, 36)
    print('100', 105, 114, 185, 97, red)
    print('円', 105, 171, 67, 34, red)
  })
  draw(a.drop, '#f9e9e5', () => {
    print('PRIZE OUT', 204, 65, 312, 63, red)
    print('▼   取出口   ▼', 204, 146, 323, 40, ink)
  })
  draw(a.caution, gold, () => {
    rect(8, 7, 352, 190, white)
    print('あそびかた', 184, 38, 315, 44, red)
    for (const [j, t] of ['① 右に移動　→', '② 奥に移動　↑', '③ 自動でキャッチ！'].entries())
      print(t, 184, 85 + j * 41, 306, 32)
  })
  draw(a.pier, '#6f271c', (w, h) => {
    for (let j = 0; j < 14; j++)
      for (let i = 0; i < 9; i++) {
        const x = i * 27 + (j % 2 ? 0 : 13),
          y = j * 27
        const shade = j % 2 ? '#9a3926' : '#b34926'
        rect(x - 7, y - 5, 14, 10, shade)
        rect(x - 4, y - 9, 8, 18, shade)
        rect(x - 4, y - 2, 3, 3, gold)
        rect(x + 2, y - 2, 3, 3, gold)
      }
    for (let j = 0; j < 19; j++)
      for (const x of [j * 2, w - j * 2])
        rect(x, 0, 2, h, 'rgba(255,187,85,' + 0.67 * Math.pow(1 - j / 20, 3) + ')')
  })
  draw(a.change, '#fff1b4', () => {
    print('MONEY CHANGER', 118, 29, 212, 21)
    rect(0, 50, 237, 69, ink)
    print('両　替', 118, 87, 211, 64, gold)
    print('つり銭にご注意', 118, 142, 198, 27)
    for (let j = 0; j < 4; j++) rect(0, 253 + 33 * j, 237, 20, j % 2 ? blue : '#1373bd')
  })
  draw(a.guide, '#23222a', () => {
    print('FLOOR GUIDE', 121, 26, 223, 26, white)
    rect(0, 52, 242, 4, gold)
    print('B1F – 5F', 121, 107, 215, 48, white)
    rect(0, 158, 242, 115, red)
    print('1F・2F', 121, 189, 201, 45, gold)
    print('クレーンゲーム', 121, 237, 209, 28, white)
    print('OPEN 10:00', 121, 305, 210, 32, white)
    print('CLOSE 24:00', 121, 345, 210, 32, white)
  })
  draw(a.promo, '#e31721', () => {
    rect(12, 11, 298, 350, white)
    print('TAITO STATION', 161, 51, 262, 31, red)
    print('景品', 161, 132, 238, 109, ink)
    rect(18, 201, 286, 92, gold)
    print('続々入荷!', 161, 252, 268, 58, red)
    print('池袋西口店', 161, 325, 236, 32)
  })
  draw(a.exchange, white, () => {
    rect(1, 1, 141, 176, blue)
    print('￥', 70, 89, 127, 99, white)
    print('両替機', 289, 74, 268, 71, blue)
    print('MONEY CHANGER', 289, 135, 221, 24, blue)
  })
  draw(a.service, red, () => {
    print('サービスカウンター', 220, 65, 395, 51, white)
    print('S E R V I C E', 220, 130, 336, 31, white)
  })
  draw(a.ribbon, '#ea5424', () => {
    for (let i = 0; i < 15; i++) disk(30 * i + 35, 26 * (i % 5) + 26, 23, 23, '#ef682a')
    print('TAITO STATION', 260, 89, 463, 52, '#ffaf72')
  })
  draw(a.help, white, () => {
    print('お困りのときは', 260, 48, 477, 47, ink)
    print('スタッフまで！', 260, 119, 477, 61, red)
  })
  const tex = new T.CanvasTexture(atlas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
