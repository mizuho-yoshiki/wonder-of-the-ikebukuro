import * as T from 'three'

// Lettering visible from the west pavement. The fine print on the
// information panel cannot be read from the supplied pictures.
export function westSigns(frame: T.Group, mobile: boolean) {
  const sheet = document.createElement('canvas')
  sheet.width = 1024
  sheet.height = 512
  const c = sheet.getContext('2d')!
  const white = '#f5f3ec',
    red = '#b31825',
    brown = '#443934'
  const box = (x: number, y: number, width: number, height: number, ink: string) => {
    c.fillStyle = ink
    c.fillRect(x, y, width, height)
  }
  function letter(x: number, y: number, size: number, text: string, width: number, ink: string) {
    c.fillStyle = ink
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.font = '600 ' + size + 'px sans-serif'
    c.fillText(text, x, y, width)
  }
  box(0, 0, 1024, 512, brown)
  box(0, 0, 96, 512, red)
  for (let i = 0; i < 6; i++) letter(48, 69 + 55 * i, 44, 'IKEBUS'[i], 88, white)
  letter(48, 445, 43, '●', 84, white)
  box(96, 0, 128, 512, '#c6282d')
  box(96, 0, 128, 114, white)
  letter(160, 62, 93, '〒', 110, red)
  letter(160, 172, 81, 'JP', 102, white)
  for (let i = 0; i < 3; i++) letter(160, 254 + 67 * i, 56, '郵便局'[i], 100, white)
  box(224, 0, 528, 132, '#cbc9c3')
  letter(488, 48, 67, '東京芸術劇場', 496, '#25282a')
  letter(488, 100, 23, 'TOKYO METROPOLITAN THEATRE', 474, '#444646')
  box(224, 132, 528, 126, '#383235')
  letter(488, 173, 42, '劇場通り口', 478, white)
  letter(488, 224, 26, 'WEST ENTRANCE', 478, white)
  box(224, 258, 260, 254, '#c02a32')
  letter(354, 384, 65, '消火栓', 240, white)
  box(484, 258, 268, 254, '#735e52')
  letter(618, 330, 87, 'i', 250, white)
  letter(618, 399, 43, 'ご案内', 245, white)
  letter(618, 463, 24, 'Information', 230, white)
  letter(888, 45, 32, '東京芸術劇場', 245, white)
  letter(888, 82, 15, 'TOKYO METROPOLITAN THEATRE', 235, white)
  for (const [i, name] of [
    'コンサートホール',
    'プレイハウス',
    'アトリウム',
    'シアターイースト',
    'シアターウエスト',
  ].entries()) {
    box(765, 117 + i * 47, 227, 1, '#b9ad9b')
    letter(791, 141 + i * 47, 19, ['5F', '2F', '1F', 'B1', 'B1'][i], 35, white)
    letter(906, 141 + i * 47, 17, name, 158, white)
  }
  for (let j = 0; j < 10; j++) {
    const x = 765 + (j % 5) * 46,
      y = 370 + Math.floor(j / 5) * 60
    box(x, y, 40, 54, ['#8c533a', '#326058', '#966a46', '#a63b38', '#606894'][j % 5])
    box(x + 4, y + 36, 32, 3, white)
    box(x + 4, y + 42, 21, 2, white)
  }
  const texture = new T.CanvasTexture(sheet)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = mobile ? 2 : 4
  const paint = new T.MeshBasicMaterial({ map: texture })
  const marks = {
    bus: [0, 0, 96, 512],
    post: [96, 0, 128, 512],
    title: [224, 0, 528, 132],
    door: [224, 132, 528, 126],
    hydrant: [224, 258, 260, 254],
    guide: [484, 258, 268, 254],
    info: [752, 0, 272, 512],
  }
  return (
    key: keyof typeof marks,
    u: number,
    y: number,
    v: number,
    width: number,
    height: number,
    yaw = Math.PI,
  ) => {
    const [a, b, w, h] = marks[key]
    const shape =
      key === 'hydrant' ? new T.CircleGeometry(width / 2, 24) : new T.PlaneGeometry(width, height)
    const uv = shape.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (a + 2 + uv.getX(i) * (w - 4)) / 1024,
        1 - (b + 2 + (1 - uv.getY(i)) * (h - 4)) / 512,
      )
    const sign = new T.Mesh(shape, paint)
    sign.position.set(-u, y, -v)
    sign.rotation.y = yaw
    frame.add(sign)
  }
}
