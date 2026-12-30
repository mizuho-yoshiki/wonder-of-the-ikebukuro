import * as T from 'three'
import type { World } from '../world.ts'
import { staticRetail } from './retailMaterial.ts'
import type { Label } from './signs.ts'

const words = [
  ['Esola', '#17171d', '#fcfcff'],
  ['T O U N Y U   S E N K A', '#292421', '#ffe3ac'],
  ['Meet Fresh', '#352720', '#ffefcc'],
  ['O P E N   8 : 0 0 A M', '#333639', '#fafafa'],
  ['Esthe Pro Labo', '#241811', '#ffffff'],
  null, // Print variants occupy this strip below.
  ['池袋駅　3番出入口　Ikebukuro', '#143887', '#ffffff'],
  ['3  池袋駅', '#153a79', '#ffffff'],
  ['INNER BEAUTY SALON', '#241811', '#faf2d6'],
  ['Esola   IKEBUKURO', '#242329', '#ffffff'],
]
export const label = (i: number): Label => [(i % 2) * 1024, Math.floor(i / 2) * 100, 1024, 100]
// Side margins of the 304 px Esola wordmark. The second menu is laid
// sideways to fit without increasing the texture budget on phones.
export const mat: Label = [8, 4, 320, 92]
export const breakfast: Label = [696, 4, 314, 92]
export const menu: Label = [0, 520, 400, 500],
  directory: Label = [440, 520, 170, 500],
  mall: Label = [650, 520, 170, 500]
const palettes = new WeakMap<World, { fixed: T.MeshBasicMaterial; tex: T.CanvasTexture }>()
export function palette(w: World) {
  const prev = palettes.get(w)
  if (prev) return prev
  const sheet = document.createElement('canvas')
  const k = w.mobile ? 0.5 : 1
  sheet.width = k * 2048
  sheet.height = k * 1024
  const c = sheet.getContext('2d')!
  c.scale(k, k)
  c.fillStyle = 'white'
  c.fillRect(0, 0, 2048, 1024)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  words.forEach((entry, i) => {
    if (!entry) return
    const [word, bg, fg] = entry
    const [x, y] = label(i)
    c.fillStyle = bg
    if ([0, 1, 2, 3, 4, 8].includes(i)) c.clearRect(x, y, 1024, 100)
    else c.fillRect(x, y, 1024, 100)
    c.fillStyle = fg
    c.font = i === 0 ? '400 93px sans-serif' : i === 4 ? '76px Georgia,serif' : 'bold 71px sans-serif'
    c.fillText(word, x + 512, y + 54, 950)
  })
  // Original illustrated menu, no photographic textures or copied prices.
  c.save()
  c.translate(0, 520)
  c.fillStyle = '#fff6e5'
  c.fillRect(0, 0, 400, 500)
  c.font = 'bold 44px serif'
  c.fillStyle = '#602813'
  c.fillText('豆乳専科', 200, 54)
  for (let i = 0; i < 6; i++) {
    const x = 100 + (i % 2) * 196,
      y = 146 + Math.floor(i / 2) * 128
    for (const [r, color] of [
      [77, '#cdb99f'],
      [73, 'white'],
      [66, i % 2 ? '#f8dfad' : '#673b1e'],
    ] as const) {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, r, r * 0.63, 0, 0, 7)
      c.fill()
    }
    for (let j = 0; j < 20; j++) {
      c.fillStyle = ['#ffae27', '#faf1da', '#352322', '#b3653b', '#8eb04a'][(i + j) % 5]
      c.beginPath()
      c.arc(x + Math.sin(i * 8 + j * 7) * 44, y + Math.cos(j * 3) * 23, 7 + (j % 5), 0, 7)
      c.fill()
    }
    c.fillStyle = '#684b31'
    c.fillRect(x - 57, y + 55, 114, 6)
  }
  c.restore()
  c.fillStyle = '#204099'
  c.fillRect(440, 520, 170, 66)
  c.font = 'bold 41px sans-serif'
  c.fillStyle = 'white'
  c.fillText('池袋駅', 525, 555)
  for (let j = 0; j < 7; j++) {
    c.fillStyle = ['#e84939', '#edbe46', '#936845', '#7f9d56'][j % 4]
    c.fillRect(453, 610 + j * 54, 29, 29)
    c.fillStyle = '#353740'
    c.font = 'bold 22px sans-serif'
    c.fillText(
      ['丸ノ内線', '有楽町線', '副都心線', 'JR 線', '東武東上線', '西武池袋線', '地下通路'][j],
      546,
      625 + j * 54,
      108,
    )
    c.fillStyle = '#94877d'
    c.fillRect(452, 650 + j * 54, 145, 1.5)
  }
  c.fillStyle = '#26212b'
  c.fillRect(650, 520, 170, 500)
  c.fillStyle = '#ffecd2'
  c.fillText('Esola', 735, 576)
  c.font = '21px sans-serif'
  for (const [i, line] of ['RESTAURANT', 'CAFE', 'FASHION', 'BEAUTY', 'SERVICE'].entries()) {
    c.fillText(line, 735, 664 + i * 68, 140)
    c.fillRect(668, 682 + i * 68, 134, 2)
  }
  drawDisplays(c)
  // Use the unused corner below the red seal, leaving the neutral
  // patch and both phone and desktop menu graphics intact.
  c.save()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const [i, title] of ['豚肉ネギパイ', 'ネギ蛋餅', '豆乳プリン', '油条'].entries()) {
    const x = 835 + 92 * (i % 2),
      y = 925 + 48 * Math.floor(i / 2)
    c.fillStyle = '#f8efd8'
    c.fillRect(x, y, 89, 45)
    c.fillStyle = '#6e2917'
    c.fillRect(x + 5, y + 34, 79, 3)
    c.font = 'bold 20px sans-serif'
    c.fillText(title, x + 45, y + 19, 77)
  }
  c.restore()
  const t = new T.CanvasTexture(sheet)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  const assets = { fixed: staticRetail(w, t).fixed, tex: t }
  assets.fixed.alphaTest = 0.42
  palettes.set(w, assets)
  return assets
}

// The signs, botanical window prints and menu skins share the original
// 2:1 atlas. Leave the white material swatch at (968,512) clear.
export const feature = (i: number): Label => [1030 + i * 127, 204, 121, 92]
export const tonic: Label = [1030, 516, 276, 395]
export const herb = (i: number): Label => [1314 + 88 * i, 520, 80, 142]
export const printLeaf = (i: number): Label => [1314 + 142 * i, 672, 136, 186]
export const soySeal: Label = [836, 592, 173, 172]
export const dessertSeal: Label = [836, 773, 173, 149]
export const sweets: Label = [1750, 516, 286, 395]
export const banner: Label = [1030, 923, 648, 93]
export const gift: Label = [1314, 868, 419, 49]
export const order: Label = [1690, 923, 346, 93]
function drawDisplays(c: CanvasRenderingContext2D) {
  const ink = '#2e2221'
  const text = (str: string, x: number, y: number, n: number, color: string, width: number) => {
    c.font = 'bold ' + n + 'px serif'
    c.fillStyle = color
    c.fillText(str, x, y, width)
  }
  const disc = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  // A separate breakfast poster for the soy counter. Never advertise the
  // neighbouring dessert shop on the two signboards outside this door.
  c.save()
  c.translate(696, 96)
  c.rotate(-Math.PI / 2)
  c.fillStyle = '#f4e4c1'
  c.fillRect(0, 0, 92, 314)
  c.fillStyle = '#8d3827'
  c.fillRect(0, 0, 92, 58)
  text('台湾の朝食', 46, 23, 21, '#fff3d8', 80)
  text('TOUNYU  SENKA', 46, 44, 10, '#ffd69e', 79)
  for (const [i, t] of ['鹹豆漿', '豆 花'].entries()) {
    const y = 113 + 112 * i
    disc(46, y + 2, 42, '#c69c6a')
    disc(46, y, 41, '#fffaf5')
    disc(46, y, 36, i ? '#804125' : '#f0bf7c')
    for (let j = 0; j < 34; j++) {
      const a = j * 2.4,
        r = Math.sqrt(j) * 5
      disc(
        46 + Math.cos(a) * r,
        y + Math.sin(a) * r,
        i ? 5 : 3.5,
        (i ? ['#f5ddb5', '#63291d', '#ffe6b9', '#c5944c'] : ['#87552e', '#fff1d6', '#568234', '#df572a'])[
          j % 4
        ],
      )
    }
    text(t, 46, y + 56, 18, ink, 73)
  }
  c.restore()

  // A faded runner under the iron-legged table. The darker middle and
  // small radial stains anchor the iron feet on the fabric itself.
  c.save()
  c.translate(mat[0], mat[1])
  for (const [i, color] of [
    '#9c693d',
    '#682e20',
    '#bd924c',
    '#582e22',
    '#983822',
    '#63322a',
    '#8f3725',
  ].entries()) {
    c.fillStyle = color
    c.fillRect(i * 2, i * 2, 320 - i * 4, 92 - i * 4)
  }
  for (let i = 0; i < 25; i++) {
    for (const y of [7, 85]) disc(16 + 12 * i, y, 2.6, '#e6ad59')
  }
  for (let i = 0; i < 9; i++) {
    const x = 32 + 32 * i
    for (const y of [25, 46, 67]) {
      const center = y === 46 && i % 2 === 0
      const r = center ? 15 : 7
      c.save()
      c.translate(x, y)
      c.rotate(Math.PI / 4)
      c.fillStyle = center ? '#daa355' : '#cf7443'
      c.fillRect(-r / 2, -r / 2, r, r)
      disc(0, 0, r * 0.343, '#493d2e')
      disc(0, 0, r * 0.167, '#f0d599')
      c.restore()
    }
  }
  c.fillStyle = '#28171447'
  c.fillRect(29, 17, 262, 58)
  for (const x of [52, 268])
    for (const y of [24, 68]) {
      for (let i = 0; i < 5; i++) disc(x, y, 14 - i * 2, '#1d100e26')
    }
  for (let i = 0; i < 360; i++) {
    c.fillStyle = i % 2 ? '#6f321c40' : '#ebdb9960'
    c.fillRect((i * 107) % 317, (i * 71) % 90, 2.6, 0.84)
  }
  c.restore()
  for (const [i, area] of [soySeal, dessertSeal].entries()) {
    const [x, y, w, h] = area
    c.clearRect(...area)
    c.fillStyle = i ? '#981b1e' : '#db5635'
    if (i) disc(x + w / 2, y + h / 2, 70, '#ab2f24')
    else {
      c.fillRect(x + 7, y + 7, w - 14, h - 14)
      c.fillStyle = '#261d1c'
      c.fillRect(x + 14, y + 14, w - 28, h - 28)
    }
    if (i) text('鮮芋仙', x + 86, y + 76, 47, '#fff2dd', 137)
    else
      for (const [j, ch] of [...'豆乳専科'].entries())
        text(ch, x + 54 + (j % 2) * 66, y + 55 + Math.floor(j / 2) * 63, 64, '#ff8356', 67)
  }
  c.fillStyle = ink
  c.fillRect(...banner)
  c.fillRect(...gift)
  text('B E A R D S L E Y', 1354, 970, 51, '#fff2da', 594)
  text('I K E B U K U R O', 1523, 893, 33, '#ebc17a', 350)
  c.fillStyle = '#493121'
  c.fillRect(...order)
  text('ご 注 文   ／   ORDER', 1863, 971, 32, '#fff5d9', 306)
  for (let j = 0; j < 4; j++) {
    const area = herb(j)
    const [x, y] = area
    const tint = ['#ab4521', '#2b584b', '#932850', '#43304b'][j]
    c.fillStyle = tint
    c.fillRect(...area)
    for (let k = 0; k < 12; k++) {
      disc(x + 12 + (k % 4) * 18, y + 14 + Math.floor(k / 4) * 53, 9, '#f3cd7e')
      disc(x + 12 + (k % 4) * 18, y + 14 + Math.floor(k / 4) * 53, 7, tint)
    }
    disc(x + 40, y + 70, 34, '#cc9659')
    disc(x + 40, y + 70, 32, ink)
    text('HERB', x + 40, y + 70, 19, '#ffe9be', 59)
  }
  for (let i = 0; i < 3; i++) {
    const rec = printLeaf(i)
    const [x, y] = rec
    c.fillStyle = '#f5f1df'
    c.fillRect(...rec)
    c.save()
    c.translate(x + 68, y + 87)
    c.rotate(i * 0.28 - 0.28)
    c.fillStyle = '#696348'
    c.fillRect(-1, -51, 2, 117)
    for (let n = 0; n < 9; n++) {
      c.beginPath()
      c.fillStyle = ['#887151', '#808356', '#576552'][(n + i) % 3]
      c.ellipse(
        (n % 2 ? 1 : -1) * (12 + n * 0.96),
        -51 + n * 10,
        6 + n * 0.5,
        13 + n * 1.4,
        n % 2 ? 0.6 : -0.6,
        0,
        Math.PI * 2,
      )
      c.fill()
    }
    c.restore()
  }
  // Original menu illustrations. These are pictures printed on the two
  // signboards, not texture cutouts on the food or the product displays.
  c.fillStyle = '#19233a'
  c.fillRect(...tonic)
  disc(1168, 697, 132, '#6191b8')
  disc(1168, 697, 120, '#f8e6b1')
  for (let i = 0; i < 145; i++) {
    const a = 2.4 * i,
      r = Math.sqrt(i) * 8.6
    disc(
      1168 + Math.sin(a) * r,
      697 + Math.cos(a) * r,
      7 + 4 * Math.cos(i),
      ['#943e22', '#365833', '#89a345', '#eb9837', '#efc89d'][i % 5],
    )
  }
  c.fillStyle = 'rgba(33,16,27,.49)'
  c.fillRect(1049, 664, 238, 65)
  text('INNER  BEAUTY', 1168, 697, 26, '#fff9de', 216)
  text('HERB    &    FRUIT', 1168, 865, 22, '#ffe0b5', 219)
  // Each design is small enough to share the previously empty strip.
  // Keep the salon's warm campaign distinct from its blue street lightbox.
  for (const [i, title] of [
    'HERB  TEA',
    '豆乳',
    '黒糖',
    '豆花',
    '朝 食',
    '豆漿',
    'TAIWAN',
    '仙 草',
  ].entries()) {
    const [x, y] = feature(i)
    c.fillStyle = ['#9d3822', '#edd5ad', '#593423', '#f5e5cf', '#431e14', '#8f392b', '#f5d6ac', '#8e2922'][
      i
    ]
    c.fillRect(...feature(i))
    const bg = i === 1 || i === 3 || i === 6
    disc(x + 60, y + 57, 32, bg ? '#5b3721' : '#fee8b6')
    disc(x + 60, y + 57, 29, i % 3 ? '#fee7c7' : '#a06120')
    for (let j = 0; j < 40; j++) {
      const t = 2.4 * j,
        r = 3.8 * Math.sqrt(j)
      disc(
        x + 60 + r * Math.sin(t),
        y + 57 + r * Math.cos(t),
        i ? 4.2 : 5.2,
        ['#efa438', '#ffebcb', '#5a3630', '#ac2026', '#5c9354'][(i * 3 + j) % 5],
      )
    }
    text(title, x + 61, y + 14, 18, bg ? '#6c3929' : '#fff1d7', 104)
  }
  c.fillStyle = '#e9f3ef'
  c.fillRect(...sweets)
  text('鮮芋仙', 1892, 565, 45, '#962932', 210)
  for (let i = 0; i < 2; i++) {
    const x = 1850 + i * 83,
      y = 675 + i * 119
    disc(x, y, 81, '#fff')
    disc(x, y, 74, ink)
    disc(x, y, 67, i ? '#fab64b' : '#622c1f')
    for (let j = 0; j < 25; j++) {
      const a = j * 2.4,
        r = Math.sqrt(j) * 10
      disc(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r,
        11,
        ['#ffe5af', '#684136', '#fccd65', '#e1b5a0'][Math.floor(j / 7)],
      )
    }
  }
  text('TAIWAN   SWEETS', 1893, 887, 22, ink, 248)
}
