// The letters key the four park shelters and nearby landmarks to this map.
// They do not represent the city's stop numbers or real bus services.
export function parkBoard(): HTMLCanvasElement {
  const sheet = document.createElement('canvas')
  sheet.width = 1360
  sheet.height = 704
  const c = sheet.getContext('2d')!
  const blue = '#123f7b',
    ink = '#192f42',
    green = '#087453',
    red = '#c73525'
  const paper = '#faf9f0',
    white = '#ffffff',
    rule = '#98a9a5'
  const font = 'Arial, "Hiragino Kaku Gothic ProN", "Noto Sans CJK JP", sans-serif'
  function box(color: string, x: number, y: number, w: number, h: number, r = 0) {
    c.fillStyle = color
    if (!r) return c.fillRect(x, y, w, h)
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  function text(
    s: string,
    x: number,
    y: number,
    px: number,
    max: number,
    color = ink,
    weight = 700,
  ) {
    c.fillStyle = color
    c.font = weight + ' ' + px + 'px ' + font
    c.fillText(s, x, y, max)
  }
  function dot(x: number, y: number, r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fill()
  }
  function path(color: string, width: number, ...coords: number[]) {
    c.beginPath()
    for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1])
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function key(i: number, x: number, y: number) {
    dot(x, y, 18, white)
    dot(x, y, 15.5, i < 4 ? green : blue)
    text('ABCDEFGH'[i], x, y + 1, 22, 26, white)
  }
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  box(paper, 0, 0, 1360, 704)
  box(blue, 21, 18, 1318, 90, 21)
  // Front elevation pictogram, including the destination blind and mirrors.
  box(white, 51, 32, 56, 56, 9)
  box(blue, 63, 37, 32, 5, 2)
  box(blue, 56, 47, 46, 22, 3)
  for (const d of [-1, 1]) {
    box(white, 76 + d * 33, 48, 6, 17, 2)
    box(white, 74 + d * 18, 81, 10, 15, 3)
    dot(79 + d * 18, 78, 4, blue)
  }
  text('池袋駅西口バスのりば案内', 490, 62, 59, 710, white)
  box('#82accc', 873, 34, 2, 58)
  text('Ikebukuro Station West Exit', 1100, 47, 28, 410, white)
  text('Bus Stop Guide', 1100, 80, 27, 405, white)

  // North up. The basin is at (247,467), with 2.7 px per metre. Roads and
  // pedestrian crossings are widened for legibility on the printed panel.
  box(rule, 23, 126, 587, 465)
  box('#e7e7de', 25, 128, 583, 461)
  c.save()
  c.beginPath()
  c.rect(25, 128, 583, 461)
  c.clip()
  const road = '#b3c3cb'
  const block = '#d0d1c8'
  for (let i = 0; i < 7; i++) {
    const x = 26 + i * 44
    box(block, x, 131, 39, 50 + (i % 2) * 9)
    box(block, x, 200, 40, 51, 3)
    box(block, x, 260, 39, 24 - (i % 3) * 6)
  }
  path(road, 45, 4, 323, 78, 333, 293, 333, 386, 263, 461, 88)
  path(road, 20, 332, 636, 345, 433, 344, 336, 378, 281)
  path(road, 23, 378, 284, 473, 334, 488, 459, 516, 614)
  path(road, 27, 385, 266, 332, 114)
  path(white, 2, 8, 323, 78, 333, 293, 333, 386, 263, 453, 104)
  path(white, 2, 331, 622, 345, 433, 344, 336, 378, 281, 473, 334, 488, 459, 516, 614)
  path('#f7e5c5', 0, 469, 120, 568, 128, 509, 315, 412, 272)
  path('#abc7db', 0, 565, 120, 615, 120, 615, 596, 548, 596, 502, 314, 516, 248)
  path(block, 0, 363, 319, 377, 298, 452, 327, 466, 375, 365, 377)
  for (let j = 0; j < 5; j++) {
    box(block, 366, 393 + j * 42, 41, 35, 3)
    box(block, 414, 393 + j * 42, 46, 35, 3)
  }
  path('#becedb', 0, 17, 386, 116, 386, 139, 434, 177, 547, 119, 599, 17, 599)
  path('#bfda9f', 0, 130, 375, 327, 375, 318, 516, 280, 572, 158, 572, 138, 493, 161, 437)
  path('#eef2d8', 9, 132, 402, 249, 463, 321, 383)
  path('#eef2d8', 8, 182, 554, 247, 467, 311, 537)
  dot(247, 467, 63, '#6b9274')
  dot(247, 467, 56, '#f6f4d9')
  dot(247, 467, 24, '#77bbc5')
  box('#729779', 303, 451, 14, 42, 4)
  // Zebra crossings beside the park and next to the station forecourt.
  for (let j = 0; j < 6; j++) {
    const x = 425 + j * 3,
      y = 310 - j * 5
    path(white, 3.5, x, y, x + 12, y + 6)
    box(white, 336 + j * 4, 383, 2, 12)
  }
  path('#fff8df', 10, 88, 364, 320, 369)
  path(green, 4, 91, 365, 320, 369, 320, 354)
  const shelters = [
    [233, 362],
    [190, 361],
    [147, 361],
    [95, 359],
  ]
  shelters.forEach(([x, y], i) => {
    box(green, x - 15, y - 4, 30, 8, 2)
    box(green, x - 1.5, y - 28, 3, 24)
    key(i, x, y - 37)
  })
  text('バスのりば', 163, 278, 23, 142, green)
  box(white, 40, 142, 242, 51, 5)
  text('西口周辺図', 113, 167, 24, 130, blue)
  text('Area Map', 231, 168, 17, 89, blue)
  text('N', 56, 217, 19, 24)
  path(ink, 0, 56, 231, 68, 268, 56, 259, 44, 268)
  path(white, 0, 56, 239, 64, 262, 56, 256)
  key(4, 247, 467)
  key(5, 87, 430)
  key(6, 523, 258)
  key(7, 480, 202)
  text('西口公園', 247, 505, 21, 100)
  text('東京芸術劇場', 93, 466, 20, 125)
  text('Theatre', 92, 491, 16, 91, ink, 500)
  text('池袋駅', 559, 295, 23, 85, blue)
  text('西口', 520, 225, 19, 53, blue)
  text('タクシー', 479, 165, 18, 89)
  text('駅前広場', 458, 260, 16, 76)
  // The sign is at the northeast corner of the park, x 26.9, z −42.
  path(red, 0, 320, 354, 310, 325, 334, 325)
  dot(320, 354, 13, white)
  dot(320, 354, 9, red)
  box(red, 265, 273, 114, 55, 6)
  text('現在地', 322, 291, 24, 90, white)
  text('You are here', 322, 315, 15, 105, white)
  c.restore()

  const rows = [
    ['公園側・東', 'Park East', '公園沿いを西へ、最初の屋根', '約35 m'],
    ['公園側・中央', 'Park Centre', '西へ進み、二つ目の屋根', '約50 m'],
    ['公園側・西', 'Park West', '劇場寄りの三つ目の屋根', '約65 m'],
    ['劇場側', 'Theatre Side', '劇場の北、歩道が曲がる所', '約85 m'],
    ['池袋西口公園', 'Ikebukuro West Gate Park', '噴水とグローバルリング', '南西'],
    ['東京芸術劇場', 'Tokyo Metropolitan Theatre', '公園の西、ガラスの大屋根', '西'],
    ['池袋駅 西口（中央）', 'Ikebukuro Sta. West Exit', '横断歩道を渡り、駅前広場へ', '北東'],
    ['タクシーのりば', 'Taxi Stand', '駅前広場の車道沿い、黒い屋根', '北東'],
  ]
  box(blue, 625, 126, 712, 465)
  text('地図記号・ご案内', 763, 148, 22, 246, white)
  text('現在地からの目印', 1046, 148, 22, 242, white)
  text('距離・方角', 1260, 148, 21, 125, white)
  rows.forEach(([name, en, note, direction], i) => {
    const y = 170 + 52.5 * i
    box(i < 4 ? green : '#217466', 627, y, 273, 51)
    box(i % 2 ? '#e7efe9' : paper, 900, y, 435, 51)
    key(i, 654, y + 25)
    text(name, 786, y + 16, 23, 211, white)
    text(en, 786, y + 39, 15, 212, white, 500)
    text(note, 1047, y + 26, 21, 279, ink, 600)
    box(rule, 1193, y + 4, 1.5, 43)
    text(direction, 1263, y + 26, 23, 117, blue)
  })
  box('#42586c', 0, 604, 1360, 8)
  box('#b2bbb9', 0, 612, 1360, 3)
  box(blue, 24, 631, 184, 55, 7)
  text('ご案内', 116, 650, 23, 136, white)
  text('Information', 116, 674, 16, 150, white)
  text('A〜D はバスのりば、E〜H は周辺施設を示す案内図の記号です。', 766, 644, 26, 1074)
  text(
    'Map key     A–D   Bus stops      /      E–H   Nearby landmarks',
    766,
    676,
    19,
    920,
    blue,
    500,
  )
  const light = c.createLinearGradient(0, 0, 0, 704)
  light.addColorStop(0, '#20261e33')
  light.addColorStop(0.055, '#ffffff08')
  light.addColorStop(0.86, '#ffffff00')
  light.addColorStop(1, '#49372419')
  c.fillStyle = light
  c.fillRect(0, 0, 1360, 704)
  return sheet
}
