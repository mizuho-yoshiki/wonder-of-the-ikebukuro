import * as T from 'three'
import type { World } from './world'
import {
  terraceYaw,
  parasolX,
  parasols,
  shadeWidth,
  counterX,
  counters,
  crates,
} from './cafeDeck.ts'

// Metres in a frame facing the counter. +Z is right from the fountain.
// The café's frontage follows the site plan. Furniture and stock are illustrative.
type V = [number, number, number]
const tau = Math.PI * 2
const ink = 0x211e20,
  oak = 0xa66840,
  dark = 0x42271b,
  honey = 0xce9154,
  brass = 0xc28b51,
  cream = 0xfff2d9,
  milk = 0xfff7e9,
  chrome = 0xb9b6b0,
  coffee = 0x3d1d0e,
  ember = 0xffd78d
const localYaw = terraceYaw
const grain = 1,
  steel = 2,
  luminous = 3
const up = new T.Vector3(0, 1, 0)
const axis = new T.Vector3(1, 0, 0)
const PI = Math.PI
function labels() {
  const image = document.createElement('canvas')
  image.width = 1536
  image.height = 1024
  const c = image.getContext('2d')!
  const text = (
    s: string,
    x: number,
    y: number,
    px: number,
    align: CanvasTextAlign = 'left',
    color = '#fff2d8',
    weight = '500',
    face = 'sans-serif',
  ) => {
    c.font = weight + ' ' + px + 'px ' + face
    c.textAlign = align
    c.fillStyle = color
    c.fillText(s, x, y)
  }
  function logo(x: number, y: number, r: number) {
    c.save()
    c.translate(x, y)
    c.rotate(-0.34)
    c.strokeStyle = '#ffe3ac'
    c.lineWidth = 3.5
    for (let i = -1; i <= 1; i++) {
      c.beginPath()
      c.ellipse(0, r * 0.25 * i, r, 0.68 * r, 0, 0, tau)
      c.stroke()
    }
    c.restore()
  }
  c.fillStyle = '#1c1919'
  c.fillRect(0, 0, 1536, 1024)
  const lines = [
    [
      ['コーヒー', '450'],
      ['カフェラテ', '520'],
      ['カプチーノ', '540'],
      ['エスプレッソ', '390'],
      ['カフェモカ', '580'],
    ],
    [
      ['抹茶ラテ', '580'],
      ['ほうじ茶', '480'],
      ['ダージリン', '520'],
      ['アールグレイ', '520'],
      ['ゆずソーダ', '580'],
    ],
    [
      ['クロワッサン', '320'],
      ['ハムとチーズのサンド', '680'],
      ['りんごのタルト', '540'],
      ['季節のケーキ', '620'],
      ['プリン', '480'],
    ],
  ]
  for (let i = 0; i < 3; i++) {
    const x = i * 512
    text(['COFFEE', 'TEA  &  SODA', 'BAKERY'][i], x + 32, 76, 46, 'left', '#f7ce96', '600', 'serif')
    c.fillStyle = '#c69968'
    c.fillRect(x + 32, 99, 448, 2)
    lines[i].forEach(([s, n], j) => {
      text(s, x + 33, 158 + j * 59, 29)
      text(n, x + 479, 158 + j * 59, 29, 'right')
    })
    c.fillStyle = '#b28964'
    c.fillRect(x + 32, 422, 448, 1)
    text(['HOT   /   ICED', 'JAPANESE BLEND', 'BAKED TODAY'][i], x + 32, 470, 24, 'left', '#e8c594')
  }
  // Northern end. Trace just the readable directions and pictograms.
  // The notices in the window are unreadable in the exterior photos:
  // reproduce their size and colour blocks without inventing instructions.
  c.clearRect(0, 512, 860, 256)
  c.save()
  c.translate(36, 538)
  c.fillStyle = c.strokeStyle = '#fff3d6'
  c.lineWidth = 16
  c.lineCap = 'round'
  c.beginPath()
  c.moveTo(12, 89)
  c.lineTo(107, 20)
  c.lineTo(202, 89)
  c.moveTo(107, 20)
  c.lineTo(107, 186)
  c.stroke()
  function circle(x: number, y: number, r: number) {
    c.beginPath()
    c.arc(x, y, r, 0, tau)
    c.fill()
  }
  for (const x of [326, 476]) {
    circle(x, 33, 21)
    c.beginPath()
    c.moveTo(x - 53, 115)
    c.lineTo(x - 37, 67)
    c.lineTo(x + 37, 67)
    c.lineTo(x + 53, 115)
    c.moveTo(x - 18, 125)
    c.lineTo(x - 18, 188)
    c.moveTo(x + 18, 125)
    c.lineTo(x + 18, 188)
    c.stroke()
    c.beginPath()
    c.moveTo(x - 23, 62)
    c.lineTo(x + 23, 62)
    const hem = x === 326 ? 25 : 49
    c.lineTo(x + hem, 142)
    c.lineTo(x - hem, 142)
    c.fill()
  }
  circle(637, 28, 18)
  c.beginPath()
  c.arc(659, 129, 58, 0.4, 4.6)
  c.stroke()
  c.beginPath()
  c.moveTo(639, 57)
  c.lineTo(650, 105)
  c.lineTo(721, 105)
  c.lineTo(753, 166)
  c.lineTo(780, 156)
  c.moveTo(647, 77)
  c.lineTo(710, 77)
  c.stroke()
  c.restore()
  c.fillStyle = '#f8f4e9'
  c.fillRect(860, 512, 224, 256)
  c.fillStyle = '#dcd7ca'
  c.fillRect(874, 560, 192, 110)
  for (let i = 0; i < 4; i++) {
    c.fillStyle = ['#9b7149', '#88602e', '#655e46', '#9f5928'][i]
    c.beginPath()
    c.arc(901 + 46 * i, 613, 19, 0, tau)
    c.fill()
    c.fillStyle = '#685242'
    c.fillRect(879, 534 + i * 4, 149 + (i % 2) * 21, 2)
    c.fillRect(879, 691 + i * 11, 175 - (i % 2) * 43, 4)
  }
  text('ORDER', 1307, 603, 65, 'center')
  c.fillStyle = '#f9e9ce'
  c.fillRect(0, 768, 512, 256)
  text('本日のおすすめ', 256, 842, 48, 'center', '#673e22', '600')
  text('季節のケーキ', 256, 910, 44, 'center', '#33271b')
  text('¥ 620', 256, 980, 48, 'center', '#53311f', '600')
  text('ORDER', 768, 893, 78, 'center', '#ffedca', '600', 'serif')
  text('ご注文はこちら', 768, 966, 42, 'center')
  c.fillStyle = '#29514c'
  c.fillRect(1024, 768, 512, 256)
  logo(1113, 894, 54)
  text('TAKE  OUT', 1348, 890, 49, 'center')
  text('お持ち帰り', 1348, 951, 34, 'center')
  c.save()
  c.translate(1086, 640)
  c.scale(0.866, 0.48)
  c.translate(0, -768)
  c.fillStyle = '#243849'
  c.fillRect(0, 768, 512, 256)
  c.strokeStyle = '#abbbbc'
  c.lineWidth = 5
  c.beginPath()
  c.arc(303, 894, 84, 0, tau)
  c.stroke()
  c.beginPath()
  c.moveTo(325, 793)
  c.lineTo(143, 796)
  c.lineTo(110, 955)
  c.lineTo(424, 949)
  c.lineTo(438, 860)
  c.stroke()
  c.fillStyle = '#dbc5a4'
  c.fillRect(366, 862, 13, 48)
  c.fillStyle = '#81997f'
  c.fillRect(172, 845, 73, 46)
  c.fillStyle = '#d66c49'
  c.beginPath()
  c.arc(368, 839, 7, 0, tau)
  c.fill()
  c.restore()
  const t = new T.CanvasTexture(image)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function furnishCafe(w: World) {
  const fit = new T.Group()
  fit.rotation.y = localYaw
  let seed = 2959
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  // Bake colours, directional shading and gradients into a single indexed
  // mesh. Cups, lights and bottles share one draw call regardless of quantity.
  const pos: number[] = [],
    color: number[] = [],
    index: number[] = [],
    wood: number[] = []
  const v = new T.Vector3(),
    n = new T.Vector3(),
    q = new T.Quaternion(),
    m = new T.Matrix4(),
    nm = new T.Matrix3()
  const tint = new T.Color()
  function put(
    geo: T.BufferGeometry,
    tone: number,
    at: V,
    size: V,
    kind = 0,
    rotation?: T.Quaternion,
  ) {
    const first = pos.length / 3
    m.compose(v.set(...at), rotation || q.identity(), n.set(...size))
    nm.getNormalMatrix(m)
    const a = geo.getAttribute('position'),
      b = geo.getAttribute('normal')
    tint.setHex(tone)
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i).applyMatrix4(m)
      n.fromBufferAttribute(b, i).applyNormalMatrix(nm)
      const side = 0.76 + 0.24 * n.y - 0.09 * n.x + 0.135 * n.z
      const soft = 0.75 + 0.25 * Math.min(1, Math.max(0, (v.y - 0.2) * 1.6))
      let power = side * soft * (0.93 + 0.08 * Math.cos(4.4 * v.z))
      if (kind === steel)
        power *=
          0.56 +
          0.31 * Math.sin(n.z * 11 + 2 * n.x) +
          0.95 * Math.pow(Math.abs(n.z * 0.7 + n.y * 0.5 - n.x * 0.51), 18)
      if (kind === luminous) power = 1.42
      pos.push(v.x, v.y, v.z)
      color.push(tint.r * power, tint.g * power, tint.b * power)
      wood.push(kind === grain ? 1 : 0)
    }
    if (geo.index) {
      // Cap faces inside the joint or below a tray can be omitted.
      const count =
        geo instanceof T.CylinderGeometry && size[0] < 0.14 && at[1] < 2.45
          ? geo.groups[0].count + (size[0] < 0.021 ? 0 : geo.groups[1].count)
          : geo.index.count
      for (let j = 0; j < count; j++) index.push(first + geo.index.array[j])
    } else for (let i = 0; i < a.count; i++) index.push(first + i)
  }
  const cube = new T.BoxGeometry(),
    round = new T.SphereGeometry(1, w.mobile ? 7 : 10, w.mobile ? 4 : 6)
  // A shallow central fold and a pointed tip keep a leaf legible in silhouette.
  const leaf = new T.BufferGeometry()
  leaf.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        0, -1, 0, -0.86, -0.23, 0, -0.66, 0.49, 0, 0, 1, 0.26, 0.66, 0.49, 0, 0.86, -0.23, 0, 0,
        -0.06, 0.38, 0, -0.06, -0.08,
      ],
      3,
    ),
  )
  const faces: number[] = []
  for (let i = 0; i < 6; i++) faces.push(6, (i + 1) % 6, i, 7, i, (i + 1) % 6)
  leaf.setIndex(faces)
  leaf.computeVertexNormals()
  const shapes = new Map<string, T.CylinderGeometry>()
  function cyl(top: number, bottom: number, sides: number) {
    const key = top + '/' + bottom + '/' + sides
    if (!shapes.has(key)) shapes.set(key, new T.CylinderGeometry(top, bottom, 1, sides))
    return shapes.get(key)!
  }
  function box(
    t: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
    k = 0,
    ry = 0,
  ) {
    put(cube, t, [x, y, z], [a, b, d], k, ry ? q.setFromAxisAngle(up, ry) : undefined)
  }
  function disc(
    t: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    k = 0,
    ratio = 1,
    sides = w.mobile ? 10 : 14,
  ) {
    put(cyl(ratio, 1, sides), t, [x, y, z], [r, h, r], k)
  }
  function ball(
    t: number,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    k = 0,
    angle = 0,
  ) {
    put(
      round,
      t,
      [x, y, z],
      [a, b, c],
      k,
      angle ? q.setFromAxisAngle(new T.Vector3(1, 0, 0), angle) : undefined,
    )
  }
  function rod(t: number, a: V, b: V, r: number, k = 0, sides = 6) {
    const start = new T.Vector3(...a),
      dir = new T.Vector3(...b).sub(start),
      len = dir.length()
    put(
      cyl(1, 1, sides),
      t,
      start.addScaledVector(dir, 0.5).toArray(),
      [r, len, r],
      k,
      q.setFromUnitVectors(up, dir.normalize()),
    )
  }
  const lit = new T.MeshBasicMaterial({ map: labels(), alphaTest: 0.36 })
  const glass = new T.MeshBasicMaterial({
    color: 0xbdd9ed,
    transparent: true,
    opacity: 0.09,
    depthWrite: false,
    side: T.DoubleSide,
  })
  glass.forceSinglePass = true
  const exteriorPrints = new Map([
    [3, [0, 512, 860, 256]],
    [7, [1086, 640, 444, 123]],
    [8, [860, 512, 224, 256]],
    [9, [1084, 512, 452, 126]],
  ])
  function label(
    id: number,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    angle = 0,
  ) {
    const g = new T.PlaneGeometry(width, height)
    const uv = g.getAttribute('uv')
    const [u, v, s, t] = exteriorPrints.get(id) ?? [
      (id % 4) * 512,
      id < 3 ? 0 : 768,
      512,
      id < 3 ? 512 : 256,
    ]
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (u + 4 + uv.getX(i) * (s - 8)) / 1536,
        1 - (v + 4 + (1 - uv.getY(i)) * (t - 8)) / 1024,
      )
    const plane = new T.Mesh(g, lit)
    plane.position.set(x, y, z)
    plane.rotation.y = -PI / 2 + angle
    fit.add(plane)
  }
  function cup(x: number, y: number, z: number, fill = true, t = milk) {
    disc(t, x, y + 0.008, z, 0.092, 0.016, 0, 0.94)
    disc(t, x, y + 0.057, z, 0.038, 0.084, 0, 1.54)
    disc(fill ? 0x95532a : 0xd7b799, x, y + 0.1, z, 0.051, 0.003)
    if (fill) {
      ball(cream, x, y + 0.101, z, 0.027, 0.002, 0.016)
      for (let j = 1; j <= 2; j++)
        ball(cream, x - 0.013 * j, y + 0.101, z, 0.004, 0.002, 0.021 - j * 0.004)
    }
    rod(t, [x, y + 0.08, z + 0.048], [x, y + 0.073, z + 0.079], 0.008)
    rod(t, [x, y + 0.073, z + 0.079], [x, y + 0.034, z + 0.042], 0.008)
  }
  function plant(x: number, y: number, z: number, r: number, h: number, pot: number) {
    disc(pot, x, y + r * 0.64, z, r * 0.81, 1.28 * r, 0, 1.2)
    disc(dark, x, y + 1.28 * r, z, r * 0.93, 0.02)
    for (let i = 0; i < (w.mobile ? 8 : 13); i++) {
      const u = i * 2.4,
        reach = r * (0.5 + rand() * 0.9),
        height = h * (0.4 + rand() * 0.55),
        tip = y + 1.28 * r + height
      const a = x + Math.cos(u) * reach,
        b = z + Math.sin(u) * reach
      rod(0x47512b, [x, y + 1.26 * r, z], [a, tip, b], r * 0.034)
      for (let j = 0; j < 3; j++) {
        const heading = u + 2.3 * j
        q.setFromAxisAngle(up, heading).multiply(
          new T.Quaternion().setFromAxisAngle(axis, 0.46 + 0.74 * rand()),
        )
        put(
          leaf,
          [0x427242, 0x78913c, 0x244538, 0x5a7b3b][(i + j) % 4],
          [a + 0.28 * r * Math.sin(heading), tip - j * 0.147 * h, b + 0.28 * r * Math.cos(heading)],
          [r * 0.47, h * 0.208, r * 0.77],
          0,
          q,
        )
      }
    }
  }
  function chair(x: number, z: number, s: number) {
    disc(oak, x, 0.67, z, 0.22, 0.062, grain)
    for (const a of [-1, 1]) {
      for (const b of [-1, 1])
        rod(ink, [x + 0.18 * a, 0.21, z + 0.17 * b], [x + 0.125 * a, 0.65, z + 0.125 * b], 0.018)
      rod(ink, [x + 0.14 * a, 0.67, z + s * 0.14], [x + 0.16 * a, 1.04, z + s * 0.23], 0.014)
    }
    box(honey, x, 0.988, z + s * 0.208, 0.39, 0.113, 0.034, grain)
  }
  function pendant(x: number, z: number, y: number) {
    disc(ink, x, (4.04 + y + 0.23) / 2, z, 0.009, 4.04 - y - 0.23)
    disc(brass, x, y + 0.235, z, 0.045, 0.116, steel)
    disc(0x272226, x, y + 0.101, z, 0.205, 0.194, 0, 0.3, 18)
    disc(brass, x, y + 0.016, z, 0.209, 0.03, steel, 1, 18)
    disc(ember, x, y, z, 0.194, 0.016, luminous)
    ball(cream, x, y - 0.018, z, 0.064, 0.073, 0.064, luminous)
  }
  // Two rows of illuminated cubbies behind the folded glass. The alternating
  // dark circular outlets are conspicuous even across the fountain at dusk.
  for (let i = -8; i <= 8; i++) {
    const a = i * 0.0445,
      c = Math.cos(a),
      s = Math.sin(a)
    function panel(t: number, r: number, h: number, w: number, d: number, b: number, k = 0) {
      box(t, r * c, h, r * s, d, b, w, k, -a)
    }
    panel(0x855334, 20.94, 3.687, 0.95, 0.093, 1.884, grain)
    for (const h of [2.824, 3.346, 3.95, 4.523])
      panel(0xcf9559, 20.566, h, 0.937, 0.694, 0.043, grain)
    panel(0xffcb7b, 20.342, 4.486, 0.914, 0.04, 0.029, luminous)
    const d = a - 0.02225
    box(honey, 20.582 * Math.cos(d), 3.684, 20.582 * Math.sin(d), 0.681, 1.792, 0.031, grain, -d)
    if (i > -6 && i < 8) {
      const y = i % 2 ? 3.653 : 4.216
      const pipe = (t: number, r: number, rad: number, k = 0) =>
        rod(
          t,
          [(r + 0.032) * c, y, (r + 0.032) * s],
          [(r - 0.033) * c, y, (r - 0.033) * s],
          rad,
          k,
          w.mobile ? 9 : 14,
        )
      pipe(ink, 20.685, 0.18)
      if (!w.mobile) pipe(0x7d6343, 20.661, 0.152, steel)
      pipe(0x272320, 20.636, 0.125)
      if (!w.mobile) pipe(0x554936, 20.613, 0.087, steel)
    }
    if (i % 4 === -2 || i % 4 === 2) plant(20.545 * c, 3.367, 20.545 * s, 0.137, 0.356, 0x6a4b2f)
    if (i % 3 === 0)
      for (const k of [-1, 0, 1]) {
        disc(
          k ? 0xb57c3e : cream,
          20.497 * c - 0.161 * s * k,
          3.003,
          20.497 * s + 0.161 * c * k,
          0.057,
          0.31,
        )
      }
  }
  // Slatted wall, continuous walnut workbench, three recessed menu boards.
  for (let j = -12; j <= 12; j++) {
    const angle = j * 0.0304,
      x = Math.cos(angle),
      z = Math.sin(angle)
    box(dark, 24.33 * x, 2.12, 24.33 * z, 0.15, 3.85, 0.77, grain, -angle)
    for (let b = -1; b <= 1; b++) {
      const u = angle + b * 0.0101
      box(
        j % 2 ? 0x83502e : 0x935e38,
        24.23 * Math.cos(u),
        2.1,
        24.23 * Math.sin(u),
        0.073,
        3.81,
        0.217,
        grain,
        -u,
      )
    }
  }
  box(ink, 23.31, 0.715, 0.45, 1.03, 1.01, 9.89)
  box(0xe1c8aa, 23.26, 1.23, 0.45, 1.18, 0.063, 9.94)
  for (let i = 0; i < 10; i++) {
    const z = -3.985 + i * 0.99
    box(0x785741, 22.78, 0.74, z, 0.054, 0.9, 0.961, grain)
    box(brass, 22.73, 1.067, z, 0.043, 0.028, 0.43, steel)
  }
  for (let i = 0; i < 3; i++) {
    const z = -1.02 + 1.47 * i
    box(ink, 23.47, 2.34, z, 0.19, 1.22, 1.45)
    label(i, 23.37, 2.34, z, 1.408, 1.17)
    box(honey, 23.36, 1.734, z, 0.046, 0.034, 1.449, grain)
    rod(ink, [23.56, 2.98, z], [23.005, 3.19, z], 0.027)
    disc(ink, 23.005, 3.14, z, 0.127, 0.12, 0, 0.65)
    disc(ember, 23.005, 3.074, z, 0.11, 0.021, luminous)
  }
  for (const s of [-1, 1]) {
    const mid = 0.45 + 3.443 * s
    for (let j = 0; j < 3; j++) {
      const y = 1.75 + j * 0.512
      box(oak, 23.55, y, mid, 0.74, 0.072, 2.33, grain)
      box(ember, 23.26, y - 0.044, mid, 0.039, 0.023, 2.24, luminous)
      for (let i = 0; i < 8; i++) {
        const z = mid - 0.946 + i * 0.27,
          x = 23.38 + rand() * 0.14
        if ((i + j) % 5 === 0) continue
        if (j === 0 && i < 4) {
          const t = [0x656647, 0x995733, 0x495f50, 0x744231][i]
          disc(t, x, y + 0.157, z, 0.071, 0.24, 0, 1, 8)
          disc(t, x, y + 0.297, z, 0.071, 0.064, 0, 0.39, 8)
          disc(t, x, y + 0.354, z, 0.028, 0.089, 0, 1, 8)
          disc(cream, x, y + 0.16, z, 0.073, 0.098, 0, 1, 8)
          disc(brass, x, y + 0.403, z, 0.03, 0.029, steel, 1, 8)
        } else if (j === 1 && i > 3) {
          for (let k = 0; k < 3; k++)
            disc(milk, x, y + 0.08 + k * 0.068, z, 0.065, 0.08, 0, 1.16, 9)
        } else {
          const t = [0x32463e, 0x994c2a, 0xc08e5f, 0x785441][(i + 2 * j) % 4],
            h = 0.197 + rand() * 0.09
          disc(t, x, y + 0.042 + h / 2, z, 0.095, h, 0, 1, 10)
          disc(brass, x, y + 0.047 + h, z, 0.097, 0.024, steel, 1, 10)
          box(cream, x - 0.096, y + 0.055 + h / 2, z, 0.004, 0.083, 0.077)
        }
      }
    }
    plant(23.46, 2.82, mid, 0.135, 0.43, cream)
  }
  for (let j = -6; j <= 6; j++) box(0x68462e, 21.39, 3.785, j * 1.304, 4.86, 0.17, 0.104, grain)
  for (let j = -2; j <= 2; j++) pendant(21.47, 0.33 + j * 1.62, 2.526 + (j % 2) * 0.102)
  // Front bar, oak ribs, brass foot rail and stone edge.
  box(ink, 20.91, 0.63, 0.5, 1.02, 0.84, 8.52)
  box(0x70503a, 20.91, 0.705, 0.5, 1.085, 0.72, 8.6, grain)
  for (let i = 0; i < 94; i++)
    box(i % 5 ? oak : honey, 20.34, 0.702, -3.693 + i * 0.09, 0.069, 0.655, 0.063, grain)
  box(ember, 20.27, 1.031, 0.5, 0.026, 0.018, 8.64, luminous)
  box(0xc29467, 20.88, 1.062, 0.5, 1.31, 0.047, 8.69, steel)
  box(0xc4ad95, 20.88, 1.123, 0.5, 1.34, 0.078, 8.72)
  rod(brass, [20.06, 0.42, -3.63], [20.06, 0.42, 4.61], 0.029, steel)
  for (let i = 0; i < 6; i++)
    rod(brass, [20.06, 0.42, -3.63 + i * 1.64], [20.35, 0.42, -3.63 + i * 1.64], 0.026, steel)
  // Espresso station and burr grinder. The illuminated face is visible
  // from the park; service handles and steam wand turn towards the barista.
  const top = 1.163
  function machine(z: number) {
    for (const s of [-1, 1]) {
      box(ink, 20.91, 1.2, z + s * 0.416, 0.627, 0.074, 0.094)
      box(0x33625b, 20.95, 1.478, z + s * 0.451, 0.654, 0.523, 0.079, steel)
      rod(chrome, [20.63, 1.23, z + s * 0.449], [20.63, 1.726, z + s * 0.449], 0.023, steel)
      rod(chrome, [20.618, 1.68, z + s * 0.417], [20.618, 1.732, z + s * 0.417], 0.018, steel)
    }
    box(chrome, 20.962, 1.256, z, 0.725, 0.084, 0.895, steel)
    box(ink, 20.785, 1.47, z, 0.342, 0.423, 0.886)
    box(0x254b44, 20.592, 1.486, z, 0.042, 0.422, 0.854)
    box(brass, 20.565, 1.491, z, 0.018, 0.017, 0.812, steel)
    box(chrome, 20.964, 1.691, z, 0.762, 0.094, 0.94, steel)
    box(0x202628, 20.964, 1.749, z, 0.722, 0.024, 0.914)
    for (let i = -1; i < 2; i++) {
      const zz = z + 0.247 * i
      disc(chrome, 21.18, 1.564, zz, 0.069, 0.167, steel)
      rod(ink, [21.18, 1.504, zz], [21.402, 1.485, zz - 0.067], 0.022)
      cup(20.78, 1.761, zz, false)
      cup(21.06, 1.761, zz + 0.012, false)
      rod(chrome, [20.57, 1.592, zz], [20.545, 1.592, zz], 0.039, steel, 14)
      rod(cream, [20.542, 1.592, zz], [20.536, 1.592, zz], 0.029, 0, 14)
      rod(ink, [20.534, 1.589, zz], [20.534, 1.606, zz + 0.018], 0.003)
    }
    rod(chrome, [21.15, 1.63, z + 0.46], [21.323, 1.48, z + 0.62], 0.015, steel)
    rod(chrome, [21.323, 1.48, z + 0.62], [21.323, 1.339, z + 0.64], 0.014, steel)
    const a = z - 0.78
    disc(ink, 20.79, 1.189, a, 0.149, 0.052)
    disc(ink, 20.86, 1.388, a, 0.098, 0.385)
    disc(brass, 20.86, 1.593, a, 0.115, 0.07, steel)
    disc(coffee, 20.86, 1.724, a, 0.061, 0.199, 0, 2.05)
    disc(ink, 20.86, 1.833, a, 0.136, 0.022)
    rod(chrome, [20.86, 1.532, a], [20.68, 1.424, a], 0.035, steel)
    disc(chrome, 20.647, 1.287, a, 0.062, 0.148, steel, 1.12)
  }
  machine(-0.64)
  for (let j = 0; j < 3; j++) {
    const z = -2.58 + 0.218 * j
    disc(dark, 20.85, 1.174, z, 0.088, 0.023)
    disc([0x4f6341, 0x804220, 0x9d6533][j], 20.85, 1.334, z, 0.079, 0.315)
    disc(cream, 20.85, 1.321, z, 0.081, 0.172)
    disc(brass, 20.85, 1.512, z, 0.076, 0.045, steel)
  }
  for (let j = 0; j < 3; j++) {
    const z = 0.042 + 0.169 * j
    for (let i = 0; i < 5 + j; i++)
      disc(milk, 20.843, top + 0.062 + i * 0.028, z, 0.047, 0.12, 0, 1.23)
    disc(0x56554f, 20.843, top + 0.062, z, 0.063, 0.053)
  }
  // Register and freestanding table signs.
  disc(ink, 20.85, 1.18, 0.882, 0.17, 0.034)
  disc(chrome, 20.85, 1.32, 0.882, 0.035, 0.28, steel)
  box(ink, 20.82, 1.454, 0.882, 0.09, 0.277, 0.422)
  box(0x36504c, 20.769, 1.454, 0.882, 0.014, 0.232, 0.384)
  for (let j = 0; j < 4; j++)
    box(0xedecd8, 20.76, 1.52 - 0.038 * j, 0.847, 0.005, 0.012, j % 2 ? 0.137 : 0.236)
  box(brass, 20.416, top + 0.081, 0.905, 0.044, 0.159, 0.32, steel)
  label(5, 20.389, top + 0.081, 0.905, 0.309, 0.146)
  cup(20.461, top, -0.81)
  cup(20.498, top, -0.527, true, 0x769e94)
  plant(20.64, top, 1.385, 0.113, 0.38, cream)
  // Two glass shelves, trays, individual baked goods, berries and price tags.
  const start = 1.735,
    end = 3.936,
    mid = (start + end) / 2
  box(ink, 20.85, 1.215, mid, 0.884, 0.106, end - start)
  box(0x474138, 20.85, 1.892, mid, 0.872, 0.063, end - start)
  for (const z of [start, end]) {
    for (const x of [20.437, 21.248]) box(brass, x, 1.562, z, 0.035, 0.692, 0.033, steel)
    const side = new T.Mesh(new T.PlaneGeometry(0.839, 0.636), glass)
    side.position.set(20.85, 1.563, z)
    fit.add(side)
  }
  const front = new T.Mesh(new T.PlaneGeometry(end - start, 0.639), glass)
  front.rotation.y = -PI / 2
  front.position.set(20.417, 1.563, mid)
  fit.add(front)
  for (let i = 0; i < 2; i++) {
    const y = 1.267 + 0.298 * i
    box(ember, 20.496, y + 0.286, mid, 0.04, 0.017, end - start, luminous)
    box(0x847265, 20.85, y, mid, 0.844, 0.014, end - start, steel)
    for (let j = 0; j < 4; j++) {
      const z = start + 0.286 + j * 0.54
      box(cream, 20.86, y + 0.018, z, 0.524, 0.029, 0.488)
      box(ink, 20.494, y + 0.049, z, 0.03, 0.079, 0.145)
      box(cream, 20.477, y + 0.052, z, 0.009, 0.011, 0.086)
      for (let h = 0; h < 2; h++) {
        const x = 20.74 + h * 0.224
        for (let k = 0; k < 2; k++) {
          const b = z - 0.115 + k * 0.223
          if (i === 0) {
            if (j % 2 === 0) {
              ball(0xbc5e20, x, y + 0.076, b, 0.069, 0.051, 0.102)
              for (let l = -1; l <= 1; l++)
                ball(
                  l === 0 ? 0xe39143 : 0xd58029,
                  x - 0.008 * l * l,
                  y + 0.081,
                  b + 0.05 * l,
                  0.062,
                  0.057,
                  0.039,
                  0,
                  l * 0.34,
                )
            } else {
              disc(0xcd8841, x, y + 0.058, b, 0.075, 0.062, 0, 1.13)
              disc(cream, x, y + 0.09, b, 0.071, 0.023)
              ball(j === 1 ? 0xad2523 : 0xf2be53, x, y + 0.12, b, 0.034, 0.042, 0.033)
            }
          } else {
            const tone = [cream, 0x826247, 0xb2be7c, 0x5a362a][j]
            disc(tone, x, y + 0.083, b, 0.077, 0.104, 0, 1, 9)
            disc(j % 2 ? dark : 0xb66539, x, y + 0.079, b, 0.078, 0.019, 0, 1, 9)
            disc(tone, x, y + 0.143, b, 0.078, 0.015, 0, 0.97, 9)
            ball(milk, x, y + 0.158, b, 0.041, 0.026, 0.043)
            ball([0xad251b, coffee, 0x3c6025, 0x994723][j], x, y + 0.19, b, 0.023, 0.021, 0.021)
          }
        }
      }
    }
  }
  label(4, 20.399, 1.311, 2.12, 0.264, 0.125)
  plant(20.986, top, 4.361, 0.161, 0.492, 0x57402d)
  // Side seating, small tables and the counter along the glass.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      if (side < 0 && j === 0) continue
      const x = 19.485 + j * 2.036,
        z = side < 0 ? -6.037 : 6.066
      disc(ink, x, 0.244, z, 0.26, 0.057)
      disc(ink, x, 0.567, z, 0.044, 0.624)
      disc(honey, x, 0.933, z, 0.466, 0.052, grain, 1, 20)
      cup(x - 0.085, 0.959, z + 0.195)
      cup(x + 0.102, 0.959, z - 0.197, true, 0x376553)
      chair(x, z + 0.775, 1)
      chair(x, z - 0.775, -1)
      pendant(x, z, 2.17)
    }
    plant(21.36, 0.212, side * 7.517, 0.344, 1.137, 0xbe8053)
    if (side > 0) plant(19.01, 0.212, side * 3.35, 0.258, 1.122, 0x385145)
    box(oak, 19.164, 0.982, side * 2.581, 0.304, 0.054, 2.923, grain, -side * 0.137)
  }
  label(6, 19.204, 1.218, -2.219, 0.51, 0.25, 0.13)
  box(ink, 19.244, 1.193, -2.22, 0.04, 0.334, 0.484, 0, 0.13)
  // Pictograms and map on the dark end panel. Directions are seen looking
  // south. The front panes only carry small printed notices, not opaque walls.
  const angle = 0.251 - localYaw
  function north(r: number, h: number, offset: number) {
    return [
      r * Math.cos(angle) - offset * Math.sin(angle),
      h,
      -r * Math.sin(angle) - offset * Math.cos(angle),
    ] as V
  }
  label(3, ...north(24.033, 2.121, 0.029), 1.126, 0.328, angle - PI / 2)
  box(ink, ...north(24.036, 0.547, 0.065), 0.768, 1.074, 0.116, 0, angle)
  label(7, ...north(24.036, 0.894, 0.132), 0.717, 0.318, angle - PI / 2)
  label(9, ...north(20.239, 2.281, 0.02), 0.7, 0.179, angle - PI / 2)
  for (const [a, h, u, v] of [
    [-0.021, 1.897, 0.42, 0.572],
    [0.326, 1.914, 0.378, 0.487],
    [0.353, 1.831, 0.274, 0.329],
  ]) {
    const r = 18.945
    const x = r * Math.cos(a + localYaw),
      z = r * Math.sin(a + localYaw)
    label(8, x, h, z, u, v, -a - localYaw)
    box(0xf3efe6, x + 0.016, h, z, 0.008, v, u, 0, -a - localYaw)
  }

  // Low, square parasols with raised wind vents and warm lamps under the ribs.
  for (const z of parasols) {
    const x = parasolX
    cup(x + 0.06, 0.842, z + 0.215)
    if (z) cup(16.914, 0.842, z - 0.173, true, 0x375956)
    disc(ink, x, 1.265, z, 0.029, 2.357)
    const canvas = (tone: number, half: number, h: number, y: number, top: number) => {
      const radius = half * Math.SQRT2
      put(cyl(top, 1, 4), tone, [x, y, z], [radius, h, radius], 0, q.setFromAxisAngle(up, PI / 4))
    }
    canvas(0xf7f2e4, shadeWidth, 0.183, 2.311, 0.201)
    canvas(0xeee7d9, shadeWidth, 0.063, 2.191, 1)
    canvas(0xece4d1, 0.32, 0.069, 2.428, 0.949)
    disc(ink, x, 2.465, z, 0.034, 0.039)
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8,
        dx = Math.round(Math.sin(a)),
        dz = Math.round(Math.cos(a))
      rod(0x655744, [x, 1.932, z], [x + 0.731 * dx, 2.276, z + 0.731 * dz], 0.012)
      rod(0x74664d, [x, 2.305, z], [x + 1.24 * dx, 2.19, z + 1.24 * dz], 0.012)
      if (i % 2) {
        const u = x + 0.762 * dx,
          v = z + 0.762 * dz
        disc(ink, u, 2.203, v, 0.024, 0.123)
        ball(0xffe2a6, u, 2.127, v, 0.039, 0.054, 0.039, luminous)
      }
    }
  }
  // Plank counters on folding trestles and three moveable planters.
  for (const [mid, width] of counters) {
    box(0x85634d, counterX, 0.987, mid, 0.34, 0.111, width, grain)
    for (const s of [-1, 1]) {
      const z = mid + s * (width * 0.5 - 0.112)
      for (const d of [-1, 1]) {
        rod(ink, [counterX + d * 0.193, 0.059, z], [counterX - d * 0.104, 0.932, z], 0.019)
        disc(ink, counterX + d * 0.193, 0.077, z, 0.027, 0.036)
      }
      rod(ink, [counterX - 0.155, 0.29, z], [counterX + 0.155, 0.29, z], 0.018)
    }
  }
  for (const z of crates) {
    const x = counterX
    box(ink, x, 0.357, z, 0.572, 0.374, 0.886)
    for (let i = 0; i < 4; i++)
      box(i % 2 ? 0x85644f : 0x997861, x, 0.18 + i * 0.105, z, 0.615, 0.097, 0.923, grain)
    for (const d of [-1, 1])
      for (const s of [-1, 1]) {
        const px = x + d * 0.25,
          pz = z + s * 0.389
        rod(ink, [px - 0.022, 0.114, pz], [px + 0.022, 0.114, pz], 0.052)
        disc(chrome, px, 0.166, pz, 0.02, 0.066, steel)
      }
    for (let i = -1; i <= 1; i++)
      plant(x, 0.425, z + 0.285 * i, 0.179, 0.709 + rand() * 0.353, dark)
  }
  // Soft contact shadows under the equipment. One small mask for the entire counter.
  const mask = document.createElement('canvas')
  mask.width = 768
  mask.height = 128
  const brush = mask.getContext('2d')!
  brush.fillStyle = '#fff'
  brush.fillRect(0, 0, 768, 128)
  function contact(x: number, z: number, a: number, b: number) {
    brush.save()
    brush.translate((z + 3.86) * 88, (x - 20.21) * 95)
    brush.scale(b * 88, a * 95)
    const gradient = brush.createRadialGradient(0, 0, 0.05, 0, 0, 1)
    gradient.addColorStop(0, 'rgba(0,0,0,.88)')
    gradient.addColorStop(0.47, 'rgba(0,0,0,.5)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    brush.fillStyle = gradient
    brush.fillRect(-1, -1, 2, 2)
    brush.restore()
  }
  contact(20.89, -0.64, 0.57, 0.82)
  contact(20.79, -1.42, 0.28, 0.29)
  for (const z of [-0.81, -0.527, 0.905]) contact(20.46, z, 0.16, 0.18)
  for (let j = 0; j < 3; j++) {
    contact(20.85, -2.58 + j * 0.218, 0.16, 0.18)
    contact(20.843, 0.042 + 0.169 * j, 0.15, 0.14)
  }
  for (let z = start; z < end + 0.1; z += 0.33) contact(20.85, z, 0.56, 0.46)
  contact(20.85, 0.882, 0.31, 0.28)
  contact(20.64, 1.385, 0.19, 0.19)
  contact(20.986, 4.361, 0.27, 0.26)
  const shade = new T.CanvasTexture(mask)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  geo.setAttribute('timber', new T.Float32BufferAttribute(wood, 1))
  geo.setIndex(index)
  const finish = new T.MeshBasicMaterial({ vertexColors: true })
  finish.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute float timber; varying vec4 vCafe;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvCafe=vec4(position,timber);',
      )
    s.uniforms.counterShade = { value: shade }
    s.fragmentShader =
      'uniform sampler2D counterShade;varying vec4 vCafe;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 p=vCafe.xyz;
      float wave=sin(5.1*p.z+2.0*p.x);
      float grain=sin(204.*p.y+18.*wave+6.*sin(10.*p.x+8.*p.z));
      diffuseColor.rgb*=1.+vCafe.w*(.067*grain+.045*wave);
      float pool=pow(.5+.5*cos((p.z-.33)*3.87),2.);
      float light=.79+.42*pool;
      light*=1.-.41*smoothstep(2.64,3.75,p.y);
      light*=.66+.34*smoothstep(.21,1.31,p.y);
      if(p.x<21.1 && p.y>2.78) light+=.55+.86*pow(.5+.5*cos((p.y-3.29)*10.65),3.);
      if(p.x>23.8) light*=.49+.52*pow(.5+.5*cos((p.y-1.61)*12.26),2.);
      if(abs(p.y-1.162)<.002&&abs(p.x-20.88)<.671) {
        light*=1.32*texture2D(counterShade,vec2((p.z+3.86)/8.72,1.-(p.x-20.21)/1.34)).r;
      }
      if(p.y<1.04 && p.y>.69 && abs(p.x-20.34)<.1) light+=.9*pow((p.y-.69)/.35,4.);
      diffuseColor.rgb*=mix(.86,light,smoothstep(18.5,20.,p.x));
    `,
      )
  }
  const counterDark = new T.Color(0x535770),
    lampsDark = new T.Color(0x4b4755)
  w.tick(() => {
    const power = w.business.light('cafe')
    finish.color
      .set(w.illumination > 0.75 ? (w.wetness > 0.5 ? 0xffd3a7 : 0xffe5ca) : 0xfff6e8)
      .lerp(counterDark, 1 - power)
    lit.color.set(w.illumination > 0.75 ? 0xffedc5 : 0xfff5ea).lerp(lampsDark, 1 - power)
  })
  const furniture = new T.Mesh(geo, finish)
  furniture.rotation.y = localYaw
  furniture.name = 'Global Ring Café'
  w.scene.add(furniture)
  w.batch(fit)
}
