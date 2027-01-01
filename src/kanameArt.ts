import { streetSheet } from './mobilePrints.ts'
import type { Label } from './shops/signs.ts'

// A single atlas for the large overhead boards and the street-height
// lettering. Coordinates use Batch's 2048×1024 reference even on mobile.
export const ink = {
  directory: [4, 4, 880, 1016],
  directions: [904, 4, 1136, 544],
  junction: [904, 560, 1136, 239],
  hydrant: [908, 814, 202, 202],
  parking: [1125, 814, 149, 202],
  share: [1288, 814, 202, 202],
  crossing: [1507, 814, 202, 202],
  exceptCycles: [1724, 814, 244, 61],
  pedestrians: [1724, 885, 244, 60],
  oneWay: [1724, 954, 244, 62],
  address: [1980, 813, 60, 203],
} satisfies Record<string, Label>

export function kanameArt() {
  return streetSheet(paint)
}

const snow = '#f7f8ef',
  navy = '#184477',
  carbon = '#1e2a34',
  blue = '#07549b'
function paint() {
  const sheet = document.createElement('canvas')
  sheet.width = 1536
  sheet.height = 768
  const c = sheet.getContext('2d')!
  c.scale(0.75, 0.75)
  function fill(x: number, y: number, w: number, h: number, tone: string) {
    c.fillStyle = tone
    c.fillRect(x, y, w, h)
  }
  function area(label: Label, tone: string) {
    c.save()
    c.translate(label[0], label[1])
    c.beginPath()
    c.rect(0, 0, label[2], label[3])
    c.clip()
    fill(0, 0, label[2], label[3], tone)
  }
  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    w: number,
    tone = snow,
    style = '700',
    face = '"Noto Sans CJK JP",sans-serif',
  ) {
    c.font = style + ' ' + size + 'px ' + face
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = tone
    c.fillText(value, x, y, w)
  }
  function path(points: number[][], tone: string, width = 0) {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    if (width) {
      c.strokeStyle = tone
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = tone
      c.closePath()
      c.fill()
    }
  }
  function frame(x: number, y: number, w: number, h: number, tone: string, line: number) {
    c.strokeStyle = tone
    c.lineWidth = line
    c.strokeRect(x, y, w, h)
  }
  function disc(x: number, y: number, r: number, tone: string, w = 0) {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    if (w) {
      c.strokeStyle = tone
      c.lineWidth = w
      c.stroke()
    } else {
      c.fillStyle = tone
      c.fill()
    }
  }

  // Western entrance. The left blade belongs to the subway and the
  // wider pale blade is the floor guide of the office and shopping tower.
  area(ink.directory, '#2d373e')
  fill(382, 0, 8, 1016, '#161e27')
  fill(18, 19, 123, 107, '#069ebc')
  c.lineCap = 'round'
  c.strokeStyle = snow
  c.lineWidth = 9
  c.beginPath()
  c.moveTo(48, 95)
  c.bezierCurveTo(18, 40, 77, 29, 93, 99)
  c.moveTo(67, 99)
  c.bezierCurveTo(86, 29, 143, 40, 111, 95)
  c.stroke()
  fill(147, 19, 219, 107, '#184c7e')
  text('東京メトロ', 255, 56, 34, 194)
  text('Tokyo Metro', 250, 93, 24, 188)
  fill(18, 128, 348, 84, snow)
  // C4, facing the west pavement. From left to right on the actual sign.
  for (const [i, line] of ['F', 'M', 'Y'].entries()) {
    const x = 51 + i * 58
    disc(x, 165, 25, ['#9c5d3c', '#d92738', '#b69b56'][i], 6)
    text(line, x, 155, 18, 36, carbon)
    text(i === 1 ? '25' : '09', x, 175, 19, 36, carbon)
  }
  fill(203, 139, 153, 48, '#12161a')
  text('出入口', 239, 153, 19, 65, '#fff698')
  text('Entrance', 239, 174, 14, 65)
  text('C4', 315, 161, 43, 73, '#ffec76')
  // Schematic drawn in the sign's frame. The subway runs diagonally
  // through the station plaza. Do not confuse this with a street entrance.
  fill(18, 213, 348, 434, '#dce4e5')
  text('池袋駅 周辺案内', 192, 242, 26, 315, carbon)
  c.save()
  c.beginPath()
  c.rect(23, 268, 338, 334)
  c.clip()
  c.translate(190, 422)
  c.rotate(0.22)
  for (let i = -5; i <= 4; i++)
    for (let j = -5; j <= 4; j++) {
      const x = 59 * i,
        y = 49 * j
      fill(x + 2, y + 3, 49, 38, '#faf9ef')
      fill(x + 7, y + 8, 15, 23, (i + 2 * j) % 5 === 0 ? '#9fb6a5' : '#c6cbcd')
      fill(x + 25, y + 8, 21, 16, '#d2cec6')
      fill(x + 25, y + 28, 21, 7, '#c3c9cf')
    }
  path(
    [
      [-228, -42],
      [-79, -50],
      [120, -31],
      [188, -59],
    ],
    '#fefcf2',
    24,
  )
  path(
    [
      [-72, -230],
      [-79, -50],
      [-159, 240],
    ],
    '#fefcf2',
    21,
  )
  path(
    [
      [146, -235],
      [96, 227],
    ],
    '#929395',
    22,
  )
  path(
    [
      [-195, -46],
      [-79, -50],
      [121, -34],
    ],
    '#e6b74b',
    7,
  )
  path(
    [
      [-222, -51],
      [-80, -55],
      [126, -38],
    ],
    '#a3866c',
    4,
  )
  fill(-11, 8, 72, 93, '#9db89a')
  fill(-134, -38, 33, 52, '#d77563')
  c.restore()
  text('東京芸術劇場', 208, 466, 13, 87, carbon)
  text('池袋駅', 313, 414, 19, 74, carbon)
  disc(94, 363, 12, '#e21d2a')
  disc(94, 363, 5, snow)
  text('現在地', 91, 341, 15, 52, '#a72728')
  for (const [i, a] of ['#bf9563', '#d1ab41', '#ae393a'].entries()) fill(30 + 107 * i, 618, 91, 9, a)
  fill(18, 646, 348, 116, snow)
  fill(18, 646, 348, 20, '#26476a')
  text('ご案内    Information', 192, 655, 13, 322)
  text('副都心線   丸ノ内線   有楽町線', 192, 688, 20, 316, carbon)
  text('終日禁煙', 100, 734, 26, 129, carbon)
  disc(192, 733, 18, '#bc4639', 4)
  path(
    [
      [180, 720],
      [204, 746],
    ],
    '#bc4639',
    4,
  )
  text('No Smoking', 280, 734, 18, 125, carbon)
  fill(18, 762, 348, 123, '#265382')
  text('この出入口は', 107, 788, 23, 161)
  text('海抜', 69, 823, 29, 78)
  text('Above sea level', 87, 855, 14, 111)
  text('33.2m', 238, 822, 52, 195)
  fill(410, 0, 471, 1016, '#343b40')
  text('IT tower', 589, 72, 68, 294, snow, '500', 'Georgia,serif')
  text('TOKYO', 784, 54, 26, 111)
  fill(426, 126, 422, 523, '#e9e8de')
  text('フロアガイド', 637, 165, 27, 367, carbon)
  text('FLOOR  GUIDE', 637, 195, 15, 318, carbon)
  const directory = [
    ['6F–27F', 'オフィス', '#667e82'],
    ['5F', 'SHARE LOUNGE', '#507080'],
    ['2F–4F', 'ビックカメラ', '#b63728'],
    ['2F', 'スターバックス', '#127552'],
    ['1F', '成城石井', '#81453d'],
    ['B1F', 'タリーズコーヒー & TEA', '#38634d'],
  ]
  for (const [i, [floor, name, tag]] of directory.entries()) {
    const y = 209 + i * 71
    fill(437, y, 399, 1, '#96a29e')
    text(floor, 481, y + 32, 19, 75, carbon)
    fill(525, y + 10, 54, 46, tag)
    if (floor === '2F' || floor === 'B1F') disc(551, y + 33, 16, '#d8e8d4', 3)
    else text(name[0], 552, y + 33, 24, 38)
    text(name, 705, y + 26, 18, 221, carbon)
    fill(599, y + 43, 129 + (i % 3) * 22, 4, '#88928e')
  }
  text('SHOP  &  CAFE', 642, 699, 25, 310)
  fill(470, 733, 331, 1, '#7d878d')
  c.restore()

  // Approach from Kanamecho. The two upper arrows are separate routes,
  // unlike the destination signs at the four-arm park junction.
  area(ink.directions, '#164b85')
  frame(14, 14, 1108, 516, '#eaeef4', 7)
  const destination = (jp: string, en: string, x: number, y: number, w: number) => {
    text(jp, x, y, 71, w)
    text(en, x, y + 66, 33, w, '#f2f4ef', '600', 'Arial,sans-serif')
  }
  destination('池袋大橋', 'Ikebukuro-ohashi', 283, 86, 434)
  destination('池袋駅西口', 'Ikebukuro Sta. W.', 832, 86, 474)
  destination('川越街道', 'Kawagoe-kaido Ave.', 229, 298, 347)
  destination('劇場通り', 'Gekijo-dori Ave.', 894, 298, 353)
  c.lineCap = 'butt'
  path(
    [
      [607, 525],
      [607, 231],
    ],
    snow,
    29,
  )
  path(
    [
      [607, 440],
      [391, 216],
    ],
    snow,
    26,
  )
  path(
    [
      [173, 440],
      [978, 440],
    ],
    snow,
    29,
  )
  path(
    [
      [607, 177],
      [561, 245],
      [653, 245],
    ],
    snow,
  )
  path(
    [
      [351, 180],
      [384, 265],
      [433, 219],
    ],
    snow,
  )
  path(
    [
      [103, 440],
      [195, 399],
      [195, 481],
    ],
    snow,
  )
  path(
    [
      [1054, 440],
      [969, 399],
      [969, 481],
    ],
    snow,
  )
  c.restore()

  area(ink.junction, '#f4f5ec')
  frame(14, 13, 1108, 214, navy, 5)
  for (const [j, ch] of [...'池袋二又交番前'].entries())
    text(ch, 126 + 147 * j, 92, 131, 143, navy, '500')
  text('Ikebukuro-Futamata Koban', 568, 179, 65, 1008, navy, '600', 'Arial,sans-serif')
  c.restore()

  area(ink.hydrant, '#bc2929')
  disc(101, 101, 92, '#f0edef', 4)
  text('FIRE HYDRANT', 101, 60, 17, 149)
  text('消火栓', 101, 108, 46, 169)
  path(
    [
      [67, 147],
      [135, 147],
    ],
    snow,
    4,
  )
  c.restore()
  area(ink.parking, '#f6c934')
  text('Times', 72, 36, 41, 132, '#252123', 'italic 800', 'Arial,sans-serif')
  text('ここ入る', 73, 90, 27, 132, carbon)
  path(
    [
      [8, 146],
      [54, 146],
      [54, 124],
      [93, 157],
      [54, 189],
      [54, 169],
      [8, 169],
    ],
    '#ae2221',
  )
  text('5台', 116, 160, 28, 48, carbon)
  c.restore()

  area(ink.share, blue)
  disc(101, 101, 95, snow, 5)
  disc(66, 51, 12, snow)
  path(
    [
      [43, 91],
      [51, 72],
      [68, 69],
      [80, 97],
    ],
    snow,
    9,
  )
  path(
    [
      [64, 70],
      [57, 108],
      [46, 138],
    ],
    snow,
    12,
  )
  path(
    [
      [58, 104],
      [77, 138],
    ],
    snow,
    10,
  )
  for (const x of [107, 162]) disc(x, 134, 16, snow, 5)
  path(
    [
      [107, 134],
      [118, 106],
      [143, 106],
      [137, 134],
      [107, 134],
      [144, 94],
      [156, 94],
    ],
    snow,
    4,
  )
  path(
    [
      [137, 134],
      [118, 98],
      [107, 98],
    ],
    snow,
    4,
  )
  c.restore()
  area(ink.crossing, blue)
  path(
    [
      [101, 16],
      [15, 183],
      [187, 183],
      [101, 16],
    ],
    snow,
    6,
  )
  disc(108, 72, 10, snow)
  path(
    [
      [79, 107],
      [92, 88],
      [104, 87],
      [118, 100],
      [128, 100],
    ],
    snow,
    8,
  )
  path(
    [
      [102, 88],
      [93, 115],
      [114, 124],
      [118, 143],
    ],
    snow,
    9,
  )
  path(
    [
      [92, 112],
      [79, 137],
      [69, 139],
    ],
    snow,
    9,
  )
  for (let j = -2; j <= 2; j++) fill(91 + 26 * j, 154, 18, 5, snow)
  c.restore()
  area(ink.exceptCycles, snow)
  text('自転車を除く', 122, 29, 36, 222, carbon)
  c.restore()
  area(ink.pedestrians, snow)
  text('歩行者優先', 122, 30, 38, 226, carbon)
  c.restore()
  area(ink.oneWay, blue)
  frame(4, 4, 236, 54, snow, 3)
  path(
    [
      [25, 24],
      [159, 24],
      [159, 10],
      [224, 31],
      [159, 53],
      [159, 39],
      [25, 39],
    ],
    snow,
  )
  c.restore()
  area(ink.address, '#1a694f')
  for (const [j, ch] of [...'池袋'].entries()) text(ch, 30, 23 + j * 37, 31, 50)
  text('2', 30, 94, 27, 53)
  fill(6, 115, 48, 2, snow)
  text('13', 30, 157, 34, 54)
  c.restore()
  return sheet
}
