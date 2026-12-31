import * as T from 'three'
import { komeMark, specials } from './diningArt.ts'
import { blank, board, card, cloth, fascia, poster, type Label } from './signs.ts'

// Same UV layout as the north end of the street. All three businesses are fictional.
export const register: Label = [8, 940, 192, 72]
// Two inks share the former flat lantern poster's slot in this atlas.
export function lanternPrint(i: number): Label {
  const [x, y, width, h] = poster(0)
  return [x + (i * width) / 2, y, width / 2, h]
}
export function marketSigns() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  const cream = '#fff3d3',
    ink = '#272521',
    red = '#ae281a',
    gold = '#ffcf82',
    leaf = '#143c32'
  const box = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  const circle = (x: number, y: number, r: number, c: string) => {
    ctx.fillStyle = c
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 2 * Math.PI)
    ctx.fill()
  }
  function title(
    t: string,
    x: number,
    y: number,
    sz: number,
    c: string,
    width: number,
    font = 'serif',
    weight = 700,
  ) {
    ctx.font = weight + ' ' + sz + 'px ' + font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = c
    ctx.fillText(t, x, y, width)
  }
  function draw(area: Label, bg: string, fn: () => void) {
    const [x, y, w, h] = area
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.clip()
    box(0, 0, w, h, bg)
    fn()
    ctx.restore()
  }
  // Screen-printed beer advert in the original window slot, with a stepped
  // glass rim and the reflected stripes running through the amber liquid.
  function beerPoster() {
    const navy = '#152e40'
    const shade = (x: number, y: number, w: number, h: number, colors: string[]) => {
      const g = ctx.createLinearGradient(x, y, x + w, y)
      colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
      ctx.fillStyle = g
      ctx.fillRect(x, y, w, h)
    }
    box(0, 0, 256, 352, '#ffe8b5')
    box(6, 6, 244, 340, navy)
    box(9, 9, 238, 334, '#f4be61')
    box(11, 11, 234, 330, navy)
    circle(128, 180, 101, '#be4624')
    ctx.save()
    ctx.translate(128, 181)
    for (let i = 0; i < 25; i++) {
      ctx.rotate((Math.PI * 2) / 25)
      ctx.fillStyle = '#d85d2b'
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(-5, 99)
      ctx.lineTo(5, 99)
      ctx.fill()
    }
    ctx.restore()
    ctx.save()
    ctx.translate(128, 48)
    ctx.rotate(-0.06)
    title('生ビール', 2, 3, 51, red, 214)
    title('生ビール', 0, 0, 51, cream, 214)
    ctx.restore()
    const glass = ['#769399', '#fffce6', '#9aafb0', '#f7e9bf', '#fffbe7', '#739496']
    // Handle behind the stein, then a heavy, clear foot.
    ctx.lineJoin = 'round'
    for (const [i, tint] of [navy, '#ced3bd', '#fff5ce'].entries()) {
      ctx.lineWidth = [23, 17, 6][i]
      ctx.strokeStyle = tint
      ctx.beginPath()
      ctx.moveTo(167, 146)
      ctx.lineTo(196, 146)
      ctx.quadraticCurveTo(207, 147, 205, 165)
      ctx.lineTo(202, 210)
      ctx.quadraticCurveTo(201, 224, 170, 233)
      ctx.stroke()
    }
    box(49, 99, 128, 177, navy)
    shade(52, 102, 122, 171, glass)
    shade(59, 127, 108, 130, ['#a94311', '#f39512', '#ffd137', '#ffae18', '#dd6707', '#8e370d'])
    for (let j = 0; j < 4; j++) {
      const x = 63 + j * 26
      box(x, 133, 4, 116, '#fff6b880')
      box(x + 18, 144, 3, 106, '#83330946')
      box(x, 259, 16, 5, '#fffde5')
    }
    for (let i = 1; i < 54; i++) {
      const x = 65 + ((i * 53) % 97),
        y = 140 + ((i * i * 13) % 111)
      circle(x, y, 1.3 + (i % 3), '#aa490852')
      circle(x - 0.7, y - 1, 0.8 + (i % 3) * 0.67, '#fff9debb')
    }
    box(58, 105, 110, 29, '#ffd98d')
    box(55, 105, 116, 23, cream)
    for (const [x, y, r] of [
      [64, 106, 16],
      [87, 99, 22],
      [111, 100, 19],
      [136, 98, 21],
      [158, 104, 17],
      [70, 127, 10],
    ]) {
      circle(x, y, r, cream)
      circle(x - 2, y - 4, r * 0.64, '#fffff4')
    }
    box(63, 114, 8, 85, '#ffffebad')
    box(155, 181, 5, 64, '#fff6c383')
    box(34, 289, 188, 3, gold)
    title('冷えてます', 128, 316, 32, cream, 195)
  }
  function flower(x: number, y: number, r: number, c: string) {
    for (let n = 0; n < 7; n++)
      circle(x + Math.cos(n * 0.898) * r * 0.63, y + Math.sin(n * 0.898) * r * 0.63, 0.37 * r, c)
    circle(x, y, r * 0.33, gold)
  }
  function rice(x: number, y: number, s: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(s, s)
    ctx.beginPath()
    ctx.moveTo(0, -40)
    ctx.lineTo(46, 29)
    ctx.lineTo(-46, 29)
    ctx.closePath()
    ctx.fillStyle = cream
    ctx.strokeStyle = cream
    ctx.lineWidth = 21
    ctx.lineJoin = 'round'
    ctx.stroke()
    ctx.fill()
    box(-20, 0, 40, 42, leaf)
    circle(0, -18, 9, red)
    ctx.restore()
  }
  box(...blank, 'white')
  draw(register, '#316155', () => {
    title('いらっしゃいませ', 96, 21, 21, '#bceac7', 182, 'sans-serif')
    title('こ め 屋', 96, 51, 22, '#bceac7', 171)
  })
  draw(fascia(0), red, () => {
    box(5, 6, 1014, 148, gold)
    box(9, 10, 1006, 140, red)
    title('焼 餃 子', 146, 58, 45, cream, 190)
    title('手 包 み', 146, 113, 26, gold, 168)
    title('餃 子 酒 場', 492, 79, 84, cream, 453)
    circle(863, 80, 66, cream)
    title('池ふく', 863, 80, 40, red, 119)
  })
  draw(fascia(1), '#ecd4a2', () => {
    for (let i = 0; i < 36; i++) box(0, i * 4.7, 1024, 1, '#9a663426')
    // The 1024 × 160 print sits on a 4.15 × 0.83 m sign.
    ctx.save()
    ctx.translate(150, 80)
    ctx.scale(1.27, 1)
    circle(0, 0, 51, leaf)
    rice(0, 2, 0.70)
    ctx.restore()
    title('お む す び', 352, 84, 47, ink, 245)
    komeMark(ctx, 'こ', 547, 83, 132, 105, ink)
    komeMark(ctx, 'め', 675, 80, 137, 108, ink)
    komeMark(ctx, '屋', 808, 78, 139, 109, ink)
    box(883, 36, 44, 86, red)
    title('西', 905, 58, 34, cream, 36)
    title('口', 905, 99, 34, cream, 36)
  })
  draw(fascia(2), leaf, () => {
    title('F L O W E R S', 160, 82, 34, cream, 240, 'serif', 400)
    flower(361, 79, 48, '#df9b89')
    title('池 袋　花 日 和', 669, 81, 65, cream, 457, 'serif', 500)
    box(5, 148, 1014, 2, gold)
  })
  const riceMenu = specials('rice')
  const line = ({ dish, price }: { dish: string; price: string }) => dish + '　' + price
  const menu = [
    specials('gyoza').map(line),
    riceMenu.map(line),
    ['一輪挿し　550', 'ミニブーケ　980', '花束　3,300〜', '劇場へのお届け'],
  ]
  for (let i = 0; i < 3; i++)
    draw(board(i), [ink, cream, leaf][i], () => {
      const color = i === 1 ? ink : cream,
        accent = i === 1 ? red : gold
      title(['名物餃子', '本日のおむすび', '本日の花'][i], 160, 64, 38, accent, 274)
      box(28, 111, 264, 2, accent)
      menu[i].forEach((m, j) => title(m, 160, 165 + j * 58, 29, color, 272))
      box(28, 388, 264, 2, accent)
      title(['一杯からどうぞ', 'お持ち帰り', '贈り物にどうぞ'][i], 160, 442, 25, accent, 290)
    })
  for (let j = 0; j < 8; j++) {
    draw(cloth(j), j < 4 ? '#8d241b' : '#253a2b', () => {
      title('餃子酒場こめ屋米'[j], 64, 95, 95, cream, 112)
      for (let k = 0; k < 32; k++) box(k * 4, 0, 1, 196, '#fff2d710')
    })
    draw(card(j), cream, () => {
      title(
        [...riceMenu.map((m) => m.dish), '本日限定', 'お祝い', '季節の花', '花束'][j],
        64,
        27,
        24,
        ink,
        116,
      )
      title(
        [...riceMenu.map((m) => m.price), '420', '3,300', '550', '980'][j] + '円',
        64,
        57,
        20,
        red,
        110,
      )
    })
    if (j === 0) {
      for (const i of [0, 1]) {
        draw(lanternPrint(i), i ? '#b82416' : '#f5b962', () => {
          const dye = i ? cream : '#431e15'
          title('餃', 64, 105, 144, dye, 103)
          title('子', 64, 251, 147, dye, 102)
        })
      }
      continue
    }
    draw(poster(j), [red, '#e5ad36', ink, leaf, '#f3dfc2', leaf, '#ffeede', '#885534'][j], () => {
      const c = j === 4 || j === 6 ? ink : cream
      if (j === 1) beerPoster()
      else if (j === 2) {
        const dish = '小皿料理'
        for (let k = 0; k < dish.length; k++)
          title(dish[k], 128, ((k + 0.5) * 326) / dish.length + 12, 70, cream, 166)
      } else if (j === 3 || j === 4) {
        title(j === 3 ? '炊きたて' : '新潟県産', 128, 55, 41, c, 226)
        circle(128, 166, 77, leaf)
        rice(128, 168, 1.02)
        title(j === 3 ? '朝むすび' : 'こしひかり', 128, 288, 36, c, 219)
      } else {
        title(['BOUQUET', '花のある暮らし', 'OPEN'][j - 5], 128, 54, 35, c, 232)
        flower(128, 166, 68, j === 6 ? '#dd8571' : '#f6e1a9')
        title(['お祝いに', '季節の花', '花日和'][j - 5], 128, 289, 34, c, 211)
      }
    })
  }
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
