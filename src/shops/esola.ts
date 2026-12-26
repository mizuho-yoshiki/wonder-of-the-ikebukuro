import * as T from 'three'
import { shopDoor } from '../southWalk.ts'
import type { World } from '../world.ts'
import type { Point } from '../bounds.ts'
import { Batch, light, metal, tile, wood } from './mesh.ts'
import { staticRetail } from './retailMaterial.ts'
import type { Label } from './signs.ts'

const basalt = 0x23232a,
  steel = 0xc2c6c1,
  brass = 0xd0a36d,
  ivory = 0xfff0d5,
  oak = 0x89502e
const words = [
  ['Esola', '#17171d', '#fcfcff'],
  ['TOUNYU SENKA  豆乳専科', '#292421', '#ffe3ac'],
  ['Meet Fresh   鮮芋仙', '#352720', '#ffefcc'],
  ['OPEN  8:00 AM', '#333639', '#fafafa'],
  ['Esthe Pro Labo', '#241811', '#ffe1a1'],
  ['BEARDSLEY', '#ede6d9', '#3e3934'],
  ['池袋駅   ❸   Ikebukuro', '#143887', '#ffffff'],
  ['3  池袋駅', '#153a79', '#ffffff'],
  ['INNER BEAUTY SALON', '#241811', '#faf2d6'],
  ['Esola   IKEBUKURO', '#242329', '#ffffff'],
]
const label = (i: number): Label => [(i % 2) * 1024, Math.floor(i / 2) * 100, 1024, 100]
const menu: Label = [0, 520, 400, 500],
  directory: Label = [440, 520, 170, 500],
  mall: Label = [650, 520, 170, 500]
const palettes = new WeakMap<
  World,
  ReturnType<typeof staticRetail> & { rooms: Map<Use, T.MeshBasicMaterial> }
>()
function palette(w: World) {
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
  words.forEach(([word, bg, fg], i) => {
    const [x, y] = label(i)
    c.fillStyle = bg
    if (i === 0) c.clearRect(x, y, 1024, 100)
    else c.fillRect(x, y, 1024, 100)
    c.fillStyle = fg
    c.font =
      i === 0
        ? '400 93px sans-serif'
        : i === 4 || i === 5
          ? '76px Georgia,serif'
          : 'bold 71px sans-serif'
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
    c.fillRect(492, 610 + j * 54, 102, 10)
    c.fillRect(492, 627 + j * 54, 65, 6)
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
  const t = new T.CanvasTexture(sheet)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  const assets = { ...staticRetail(w, t), rooms: new Map<Use, T.MeshBasicMaterial>() }
  assets.fixed.alphaTest = 0.42
  palettes.set(w, assets)
  return assets
}

type Use = 'soya' | 'meet' | 'salon' | 'clothing' | 'hall'
const schedule: Record<Use, [number, number]> = {
  soya: [480, 1260],
  meet: [600, 1260],
  salon: [630, 1290],
  clothing: [630, 1290],
  hall: [450, 1380],
}
export function esolaLight(use: Use, minute: number) {
  const [start, end] = schedule[use]
  const level =
    T.MathUtils.smoothstep(minute, start - 10, start) *
    (1 - T.MathUtils.smoothstep(minute, end, end + 10))
  return 0.135 + 0.865 * level
}

// Local x follows the wall. The normal (+z) faces the observer. Each display
// has its own clock but the opaque materials share a shader and a single atlas.
function face(w: World, a: Point, b: Point) {
  const { fixed, glass, rooms } = palette(w)
  const group = new T.Group()
  const width = Math.hypot(b[0] - a[0], b[1] - a[1])
  group.position.set(a[0], 0, a[1])
  group.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0])
  group.name = 'Esola / street'
  w.scene.add(group)
  const shell = new Batch(0, w.mobile, true),
    panes = new Batch(0, w.mobile, true)
  function flush(batch: Batch, use?: Use) {
    const mat = use ? (rooms.get(use) ?? fixed.clone()) : fixed
    if (use && !rooms.has(use)) {
      rooms.set(use, mat)
      mat.onBeforeCompile = fixed.onBeforeCompile
      mat.customProgramCacheKey = fixed.customProgramCacheKey
      w.tick(() => mat.color.setScalar(esolaLight(use, w.minute)))
    }
    const obj = batch.mesh(mat)
    obj.name = 'Esola / ' + (use ?? 'frame')
    group.add(obj)
  }
  function room(x: number, end: number, use: Use, d = 2.5, z = 0, top = 3.34) {
    const l = end - x,
      m = (x + end) / 2
    const batch = new Batch(0, w.mobile, true)
    const wall =
      use === 'salon' ? 0x392620 : use === 'clothing' ? 0xfff1d9 : use === 'hall' ? 0x433d3c : 0x633a2c
    const food = use === 'soya' || use === 'meet'
    // The café wraps the corner behind the continuous window. Solid end
    // partitions here would mask the next pane from an oblique viewpoint.
    if (!food || d > 2) batch.box(wall, m, top / 2, z - d, l, top + 0.19, 0.12, food ? tile : 0)
    batch.box(use === 'salon' ? ivory : 0xbb9877, m, 0.012, z - d / 2, l, 0.13, d, wood)
    batch.box(use === 'clothing' ? ivory : 0x584d44, m, top - 0.08, z - d / 2, l, 0.13, d)
    if (!food) for (const u of [x, end]) batch.box(wall, u, top / 2, z - d / 2, 0.08, top, d)
    if (food) {
      batch.box(0x222326, m, top - 0.33, z - 0.38, l, 0.1, 0.65)
      for (let i = 0; i < l * 2 - 1; i++)
        batch.box(0x3c3d3e, x + 0.28 + i * 0.5, top - 0.42, z - 0.43, 0.022, 0.09, 0.82)
      if (d > 2)
        for (const u of [x + 0.48, end - 0.58]) {
          batch.box(0x28252a, u, top / 2, z - d + 0.21, 0.86, top, 0.26)
          for (let j = 0; j < 7; j++)
            batch.box(oak, u, 0.6 + j * 0.43, z - d + 0.43, 0.81, 0.046, 0.27, wood)
        }
    }
    const bays = Math.round(l / 1.46)
    for (let j = 0; j <= bays; j++) {
      const u = x + (j * l) / bays
      shell.box(steel, u, top / 2, z, 0.047, top, 0.072, metal)
      if (j < bays)
        batch.pot(0xffe6bb, u + (l / bays) * 0.5, top - 0.156, z - 0.88, 0.094, 0.045, 1, light)
    }
    for (const y of [0.09, top - 0.58, top - 0.04]) shell.box(steel, m, y, z, l, 0.076, 0.096, metal)
    panes.box(0xffffff, m, top / 2, z - 0.036, l, top, 0.01)
    return batch
  }
  function finish() {
    flush(shell)
    if (panes.indices.length) group.add(panes.mesh(glass))
  }
  return { width, shell, group, flush, room, finish }
}

function counter(b: Batch, x: number, z: number, len: number) {
  b.box(oak, x, 0.53, z, len, 1.02, 0.67, wood)
  b.box(0xc28b61, x, 1.053, z, len + 0.04, 0.075, 0.72, wood)
  b.box(0xffdb95, x, 0.95, z + 0.343, len, 0.032, 0.028, light)
  b.box(0x242126, x, 1.86, z - 1.03, len, 1.55, 0.19)
  for (let i = 0; i < 3; i++) {
    const y = 1.27 + 0.42 * i
    b.box(oak, x, y, z - 0.8, len, 0.044, 0.53, wood)
    for (let j = 0; j < 9; j++) {
      const h = 0.15 + 0.05 * ((j + 2 * i) % 3)
      b.pot(
        [0xddcfb9, 0x612f22, 0xac7850, 0xe3b463][(i + j) % 4],
        x + ((j - 4) * len) / 10,
        y + h / 2 + 0.022,
        z - 0.68,
        0.078,
        h,
        1.12,
      )
    }
  }
  for (let i = 0; i < 4; i++) {
    const u = x + (i - 1.5) * len * 0.23
    b.box(0x413938, u, 2.32, z - 0.62, len * 0.21, 0.42, 0.12)
    for (let j = 0; j < 4; j++) b.box(0xdbb788, u, 2.45 - j * 0.08, z - 0.55, len * 0.156, 0.014, 0.02)
  }
  for (const u of [x - 0.54, x + 0.32]) {
    b.box(steel, u, 1.37, z, 0.58, 0.57, 0.43, metal)
    b.box(0x251f22, u, 1.4, z + 0.22, 0.53, 0.29, 0.028)
    b.pot(ivory, u, 1.18, z + 0.25, 0.06, 0.143, 1.2)
  }
}
function snacks(b: Batch, x: number, z: number, count: number) {
  for (let i = 0; i < count; i++) {
    const u = x + i * 1.81
    b.pot(steel, u, 0.4, z, 0.05, 0.74, 1, metal)
    b.box(0xf0e8dc, u, 0.778, z, 0.91, 0.07, 0.59)
    for (const v of [u - 0.58, u + 0.58]) {
      b.box(steel, v, 0.46, z, 0.36, 0.05, 0.41, metal)
      for (const f of [-1, 1]) {
        b.box(steel, v + f * 0.145, 0.47, z + 0.17, 0.032, 0.94, 0.032, metal)
        b.box(steel, v + f * 0.145, 0.23, z - 0.17, 0.032, 0.46, 0.032, metal)
      }
      for (let j = 0; j < 4; j++)
        b.box(steel, v - 0.14 + 0.093 * j, 0.72, z + 0.17, 0.031, 0.37, 0.036, metal)
      b.box(steel, v, 0.93, z + 0.17, 0.32, 0.04, 0.04, metal)
    }
  }
}

// North to south along the public side of the stair. The 4.91 m PLATEAU
// outline is the *canopy*. The café window follows its recessed upper tier.
function parkSide(w: World, p: Point[]) {
  const a: Point = [43.01, 40.34],
    b: Point = [44.19, 52.09]
  const front = face(w, a, b),
    { shell: s, width: l } = front
  // The shop and the stairwell have separate bounds. The north landing
  // stays walkable under the roof, with no step through the counter.
  w.polygon([p[0], a, b, p[4], p[5], p[6]])
  const local = (x: number, z: number): Point => [
    a[0] + (x * (b[0] - a[0]) - z * (b[1] - a[1])) / l,
    a[1] + (x * (b[1] - a[1]) + z * (b[0] - a[0])) / l,
  ]
  const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0])
  w.box(...local(5.57, 2.25), 7.23, 2.05, yaw)
  w.box(...local(9.08, 0.57), 1.46, 0.84, yaw)
  for (const x of [0.14, 6.66, l - 0.19]) w.disc(...local(x, 0.224), 0.143)
  // Wayfinding panel is offset from the lettering on the window behind.
  const board = 3.73
  w.box(...local(board, 3.25), 0.88, 0.267, yaw)
  s.box(0x96918b, 0.98, -0.061, 1.62, 2.04, 0.116, 3.22, tile) // paved landing
  const cafe = front.room(0, l, 'soya', 2.98, 0, 4.47)
  counter(cafe, 5.51, -1.61, 8.86)
  snacks(cafe, 1.4, -0.63, 5)
  for (const x of [1.22, 3.36, 5.75, 8.04, 9.75]) {
    cafe.pot(basalt, x, 3.93, -0.84, 0.022, 1.01)
    cafe.pot(0x1f2021, x, 3.42, -0.84, 0.179, 0.17, 0.55)
    cafe.pot(0xffd89b, x, 3.317, -0.84, 0.156, 0.042, 1, light)
  }
  cafe.box(0x252423, 5.48, 2.97, -0.72, 7.82, 0.82, 0.08)
  for (let i = 0; i < 26; i++) cafe.box(0x60503e, 1.71 + i * 0.3, 2.97, -0.66, 0.018, 0.78, 0.026)
  cafe.sign(label(1), 5.48, 2.8, -0.54, 3.82, 0.372)
  s.sign(menu, 11.25, 1.986, 0.055, 0.777, 1.38)
  s.box(basalt, 10.52, 2.67, 0.052, 2.28, 0.111, 0.142)
  for (const u of [10.22, 10.4]) s.box(steel, u, 1.03, 0.067, 0.036, 0.61, 0.071, metal)
  s.box(basalt, 10.31, 1.347, 0.014, 0.046, 2.59, 0.058)
  s.box(basalt, 10.31, 1.018, 0.092, 1.47, 0.045, 0.041)
  cafe.sign(label(3), 5.48, 3.23, -0.064, 2.66, 0.226)
  s.box(steel, l / 2, 1.04, 0.031, l, 0.053, 0.062, metal)
  for (const x of [0.14, 6.66, l - 0.19]) s.pot(0xe3e4dc, x, 2.37, 0.224, 0.135, 4.76, 1, metal)
  for (const x of [8.72, 9.44]) {
    s.box(basalt, x, 0.75, 0.48, 0.702, 1.48, 0.13)
    s.sign(menu, x, 0.87, 0.555, 0.647, 1.04)
    s.box(basalt, x, 0.063, 0.52, 0.703, 0.12, 0.82)
  }
  front.flush(cafe, 'soya')
  // Deck underside and cut corner. The outer edge follows the low roof.
  const outline = [a, p[1], p[2], p[3], b].map(
    ([x, z]) =>
      new T.Vector2(
        ((x - a[0]) * (b[0] - a[0])) / l + ((z - a[1]) * (b[1] - a[1])) / l,
        ((z - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1])) / l,
      ),
  )
  const roof = new T.ShapeGeometry(new T.Shape(outline))
  roof.rotateX(Math.PI / 2)
  roof.translate(0, 4.71, 0)
  const glass = new T.Mesh(
    roof,
    new T.MeshBasicMaterial({
      color: 0xafe1df,
      transparent: true,
      opacity: 0.44,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
  front.group.add(glass)
  for (let i = 0; i < outline.length; i++) {
    const u = outline[i],
      v = outline[(i + 1) % outline.length]
    s.rod(steel, [u.x, 4.69, u.y], [v.x, 4.69, v.y], 0.074, metal)
  }
  for (let i = 0; i < 9; i++) {
    const u = i * 1.35,
      d = u < 9 ? 3.15 + 0.05 * u : 3.6 - (u - 9) * 1.22
    s.box(steel, u, 4.616, d / 2, 0.074, 0.146, d, metal)
    s.rod(steel, [u, 5.17, 0], [u, 4.72, d * 0.89], 0.017)
    s.pot(ivory, u, 4.54, d * 0.73, 0.087, 0.038, 1, light)
  }
  s.box(basalt, l / 2, 4.65, 0, l, 0.56, 0.19)
  // Rim-mounted letters, above the outer glass edge rather than behind it.
  for (const x of [4.04, 6.96]) s.box(basalt, x, 5.013, 3.37, 0.055, 0.55, 0.082, metal)
  s.box(basalt, 5.5, 4.97, 3.37, 3.46, 0.085, 0.112)
  for (const u of [4.49, 5.07, 5.64, 6.15, 6.51]) s.box(basalt, u, 5.17, 3.357, 0.045, 0.42, 0.047)
  s.sign([360, 0, 304, 100], 5.5, 5.369, 3.437, 3.42, 1.06)
  for (let i = 0; i < 10; i++) s.box(0x343138, i * 1.17 + 0.14, 5.995, 0.036, 0.018, 2.15, 0.063)
  // Entrance 3 is a street-level model only. Keep the player out of the stairwell.
  s.box(0x12131b, 5.57, -0.052, 2.23, 7.08, 0.114, 1.81)
  for (const z of [1.39, 3.09]) {
    s.box(0x1b1c24, 5.57, 0.46, z, 7.07, 0.94, 0.15, metal)
    s.box(0x565357, 5.57, 0.939, z, 7.09, 0.054, 0.21, metal)
    for (let j = 1; j < 6; j++) s.box(basalt, 2.04 + j * 1.18, 0.5, z + 0.08, 0.023, 0.87, 0.029)
    for (const x of [2.08, 4.49, 6.68, 9.06]) s.pot(steel, x, 1.158, z, 0.025, 0.416, 1, metal)
    s.rod(steel, [2.08, 1.36, z], [9.06, 1.36, z], 0.04, metal)
    const inner = z < 2 ? z + 0.114 : z - 0.114
    s.box(0xe2e1dc, 5.57, 0.47, inner, 7, 0.916, 0.052, tile)
    s.rod(steel, [2.08, 0.798, inner], [3.39, 0.099, inner], 0.034, metal)
  }
  s.box(basalt, 9.04, 0.46, 2.22, 0.16, 0.96, 1.83)
  s.box(0xe0b54b, 1.77, 0.044, 2.23, 0.49, 0.046, 1.8)
  for (let j = 0; j < 6; j++) {
    const rise = 0.063 - j * 0.01
    s.box(
      [0x706e69, 0x5a5b5a, 0x4c4b4a, 0x393939, 0x252628, 0x212123][j],
      2.194 + j * 0.302,
      rise - 0.025,
      2.22,
      0.3,
      0.05,
      1.49,
    )
    s.box(0xb0afa1, 2.05 + j * 0.302, rise, 2.22, 0.022, 0.008, 1.49, metal)
  }
  // Bridge the pavement's last warning tile and the studded landing. The
  // landing has its own floor just above the road mesh, so raise the ribs too.
  const dx = shopDoor[0] - a[0],
    dz = shopDoor[1] - a[1]
  const startX = dx * Math.cos(yaw) - dz * Math.sin(yaw)
  const startZ = dx * Math.sin(yaw) + dz * Math.cos(yaw)
  const pitch = Math.atan2(startZ - 2.23, 1.24 - startX)
  const length = Math.hypot(startZ - 2.23, startX - 1.24)
  const strip = (off: number, width: number, y: number) =>
    s.box(
      0xd5ad45,
      (startX + 1.24) * 0.5 + off * Math.sin(pitch),
      y,
      (startZ + 2.23) * 0.5 + off * Math.cos(pitch),
      length,
      width === 0.3 ? 0.022 : 0.01,
      width,
      0,
      pitch,
    )
  strip(0, 0.3, 0.002)
  for (let i = -2; i <= 2; i++) strip(i * 0.056, 0.031, 0.019)
  s.box(0xe0b54b, 1.34, 0.014, 2.23, 0.48, 0.04, 0.53)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 15; j++)
      s.pot(0xf8d469, 1.598 + i * 0.108, 0.071, 1.435 + j * 0.11, 0.022, 0.014)

  s.box(0x33343b, board, 1.49, 3.25, 0.87, 3.03, 0.232, metal)
  s.sign(directory, board, 1.62, 3.374, 0.745, 2.39)
  s.sign(label(6), board, 2.931, 3.38, 0.817, 0.125)
  s.sign(label(7), 6.44, 0.62, 3.184, 0.97, 0.203)
  front.finish()
  const north = face(w, p[6], p[0])
  const northYaw = north.group.rotation.y
  w.box(
    (p[6][0] + p[0][0]) / 2 + 0.17 * Math.sin(northYaw),
    (p[6][1] + p[0][1]) / 2 + 0.17 * Math.cos(northYaw),
    north.width,
    0.4,
    northYaw,
  )
  const shop = north.room(0, north.width, 'meet', 2.77, 0, 4.53)
  counter(shop, 2.64, -1.44, 4.1)
  shop.sign(label(2), 2.51, 2.71, -0.55, 3.05, 0.395)
  shop.sign(label(3), 2.52, 3.2, -0.055, 2.16, 0.199)
  north.shell.box(basalt, north.width / 2, 4.68, 0, north.width, 0.51, 0.2)
  north.shell.box(0x736f62, north.width / 2, 0.2, 0.17, north.width, 0.42, 0.4)
  for (let j = 0; j < 49; j++)
    north.shell.oval(
      j % 3 ? 0x6a803e : 0x38602c,
      0.09 + j * 0.1,
      0.46 + Math.sin(j) * 0.053,
      0.208,
      0.163,
      0.184,
      0.207,
    )
  north.flush(shop, 'meet')
  north.finish()
  const side = face(w, p[0], a)
  const flank = side.room(0, side.width, 'meet', 0.5, 0, 4.38)
  flank.sign(label(2), side.width / 2, 2.75, -0.29, 2.43, 0.36)
  side.shell.box(basalt, side.width / 2, 4.58, 0, side.width, 0.53, 0.14)
  side.flush(flank, 'meet')
  side.finish()
}

function salon(b: Batch, x: number) {
  b.sign(label(4), x, 2.53, -0.32, 3.26, 0.332)
  b.sign(label(8), x, 2.838, -0.322, 2.36, 0.165)
  for (const dx of [-1.57, 0, 1.57]) {
    const u = x + dx
    b.box(basalt, u, 1.44, -1.87, 1.51, 2.84, 0.73)
    for (const j of [-1, 1]) b.box(brass, u + j * 0.717, 1.44, -1.48, 0.019, 2.83, 0.025)
    for (let j = 0; j < 4; j++) {
      const y = 0.81 + j * 0.395
      b.box(brass, u, y, -1.35, 1.44, 0.046, 0.37)
      b.box(0xffbd4c, u, y - 0.032, -1.22, 1.39, 0.026, 0.033, light)
      for (let i = 0; i < 8; i++) {
        const v = u + (i - 3.5) * 0.163
        b.pot(
          [0xb92f12, 0xe9931d, 0x462524, 0x191620][(i + j) % 4],
          v,
          y + 0.137,
          -1.28,
          0.059,
          0.211,
          0.98,
          0,
          6,
        )
        b.pot(brass, v, y + 0.261, -1.28, 0.039, 0.049, 1, metal, 6)
      }
    }
  }
  b.box(basalt, x, 0.516, -0.74, 1.83, 0.99, 0.55)
  for (const y of [0.16, 0.906]) b.box(brass, x, y, -0.454, 1.67, 0.027, 0.019)
  for (const u of [x - 0.84, x, x + 0.84]) b.box(brass, u, 0.536, -0.45, 0.024, 0.77, 0.021)
  b.box(0xffda90, x, 1.028, -0.74, 1.86, 0.042, 0.58, metal)
}
const clothes = [0x425061, 0xbb8161, 0xe1ccb0, 0x806857, 0x454449, 0x9c8e6d]
function boutique(b: Batch, x: number, z: number, i: number) {
  const coat = clothes[i % 6]
  b.box(0xebd3ac, x, 0.17, z, 1.26, 0.22, 0.86, wood)
  b.pot(0x554235, x, 0.3, z, 0.28, 0.036, 1, metal)
  b.pot(brass, x, 0.76, z, 0.024, 0.94, 1, metal)
  b.pot(0xd8c7b0, x, 1.87, z, 0.067, 0.25)
  b.oval(coat, x, 1.551, z, 0.232, 0.31, 0.149, 0.035, 0, 0, true)
  b.pot(clothes[(i + 3) % 6], x, 1.015, z, 0.29, 0.736, 0.614)
  for (const dir of [-1, 1]) {
    b.rod(coat, [x + dir * 0.176, 1.717, z], [x + dir * 0.327, 1.239, z + 0.047], 0.074, 0, 8)
    b.rod(ivory, [x + dir * 0.113, 1.803, z + 0.105], [x, 1.562, z + 0.165], 0.021)
  }
  b.box(brass, x, 1.346, z + 0.064, 0.435, 0.039, 0.259, metal)
  b.box(0x935333, x + 0.494, 0.514, z, 0.238, 0.203, 0.13, wood)
  b.rod(0x714522, [x + 0.405, 0.604, z], [x + 0.476, 0.74, z], 0.012)
  b.rod(0x714522, [x + 0.476, 0.74, z], [x + 0.585, 0.604, z], 0.012)
}
function southSide(w: World, p: Point[]) {
  const f = face(w, p[2], p[3]),
    { shell: s, width: l } = f
  // Left to right in PLANTEC's street view, proportions estimated from 1F.
  s.box(basalt, l / 2, 3.595, 0, l, 0.51, 0.135)
  s.box(0x42414a, l / 2, 0.03, 0, l, 0.285, 0.152)
  const cafeReturn = f.room(0, 2.4, 'soya', 1.93)
  snacks(cafeReturn, 1.2, -0.72, 1)
  cafeReturn.sign(label(1), 1.2, 2.475, -0.21, 2.18, 0.227)
  cafeReturn.box(0x3e332d, 1.2, 1.62, -1.88, 2.4, 3.24, 0.112, tile)
  f.flush(cafeReturn, 'soya')
  s.box(0x656569, 5.82, 1.694, 0, 6.84, 3.44, 0.149)
  for (let i = 0; i <= 8; i++) s.box(0x383839, 2.4 + 0.855 * i, 1.698, 0.085, 0.021, 3.32, 0.024)
  for (const x of [3.5, 7.9]) {
    s.box(0x23252c, x, 2.64, 0.085, 1.57, 0.71, 0.025)
    for (let i = 0; i < 8; i++) s.box(0x505155, x, 2.34 + i * 0.086, 0.11, 1.48, 0.029, 0.043, metal)
  }
  for (const y of [0.32, 2.13, 3.17]) s.box(0x343339, 5.82, y, 0.083, 6.84, 0.019, 0.03)
  s.box(0x383638, 6.24, 1.225, 0.09, 1.73, 1.824, 0.08)
  for (const u of [5.823, 6.666]) {
    s.box(0x626166, u, 1.228, 0.139, 0.819, 1.782, 0.024, metal)
    s.box(steel, u + Math.sign(6.24 - u) * 0.313, 1.122, 0.163, 0.035, 0.207, 0.038, metal)
  }
  const lab = f.room(9.24, 14.22, 'salon')
  salon(lab, 11.73)
  f.flush(lab, 'salon')
  const boutiqueStart = 19.45,
    cornerWidth = 0.53,
    bay = (l - cornerWidth - boutiqueStart) / 3
  const hall = f.room(14.22, boutiqueStart, 'hall', 4)
  s.box(basalt, 16.835, 3.013, 0.043, 5.23, 0.704, 0.19)
  s.sign([286, 0, 452, 100], 16.835, 2.998, 0.148, 2.65, 0.582)
  hall.sign(label(9), 16.835, 2.38, -3.912, 2.41, 0.34)
  for (const u of [14.63, 19.04]) {
    s.box(basalt, u, 1.36, 0.075, 0.69, 2.72, 0.186)
    s.sign(mall, u, 1.49, 0.176, 0.537, 1.86)
    hall.box(0xffedcb, u, 1.644, -2.17, 0.22, 2.94, 0.19, light)
  }
  s.box(steel, 16.835, 1.36, 0.045, 0.037, 2.672, 0.051, metal)
  s.box(steel, 16.835, 1.11, 0.049, 3.71, 0.041, 0.038, metal)
  hall.box(0x242733, 16.835, 1.31, -3.875, 2.47, 2.48, 0.05)
  for (const x of [16.219, 17.451]) hall.box(0x8a7863, x, 1.19, -3.82, 1.173, 2.23, 0.043, metal)
  for (const z of [-1, -2.25, -3.48]) hall.box(0xffe8c2, 16.835, 3.103, z, 2.81, 0.035, 0.106, light)
  for (const u of [16.7, 16.97]) s.box(steel, u, 1.29, 0.057, 0.033, 0.612, 0.051, metal)
  f.flush(hall, 'hall')
  // The shop narrows towards the east chamfer.
  for (let i = 0; i < 3; i++) {
    const x = boutiqueStart + i * bay,
      depth = 3.31 - i * 0.794
    const b = f.room(x, x + bay, 'clothing', depth)
    for (const [n, v] of [1.18, 3.12, 4.83].entries())
      boutique(b, x + v, -0.881 - 0.22 * (n % 2), 3 * i + n)
    if (i === 1) b.sign(label(5), x + 2.965, 2.48, -0.113, 3.7, 0.43)
    else {
      b.rod(brass, [x + 0.31, 2.1, -depth + 0.34], [x + 5.6, 2.1, -depth + 0.34], 0.02, metal)
      for (let j = 0; j < 18; j++) {
        const u = x + 0.6 + j * 0.267
        b.rod(brass, [u, 2.11, -depth + 0.34], [u, 1.85, -depth + 0.34], 0.013)
        b.box(clothes[(j >> 1) % 6], u, 1.42, -depth + 0.34, 0.135, 0.98 + 0.06 * (j % 3), 0.38, 0, 0.35)
      }
    }
    s.box(basalt, x, 1.7, 0, 0.168, 3.364, 0.174)
    f.flush(b, 'clothing')
  }
  s.box(basalt, l - cornerWidth / 2, 1.69, 0, cornerWidth, 3.4, 0.177)
  s.box(0x3b3e41, l / 2, 3.768, 0.152, l, 0.102, 0.472, metal)
  f.finish()
}

type Walls = {
  wall: (
    a: Point,
    b: Point,
    low: number,
    high: number,
    region?: [number, number, number, number],
    color?: number,
  ) => void
}
export function esola(w: World, id: string, p: Point[], base: number, out: Walls) {
  if (id !== '33ee260d' && id !== '24c06550') return false
  if (id === '33ee260d') {
    parkSide(w, p)
    const f = face(w, [44.19, 52.09], p[4])
    const cafe = f.room(0, f.width, 'soya', 1.87)
    snacks(cafe, 1.054, -0.69, 2)
    // Close the top of the shallow south return up to the recessed tier.
    f.shell.box(basalt, f.width / 2, 4.114, 0, f.width, 1.61, 0.188)
    f.shell.box(0x3f4045, f.width / 2, 3.782, 0.108, f.width, 0.047, 0.045, metal)
    f.flush(cafe, 'soya')
    f.finish()
    for (const i of [4, 5]) out.wall(p[i], p[i + 1], -0.18, base, undefined, basalt)
  } else {
    southSide(w, p)
    for (const i of [0, 1, 3, 4, 5, 6])
      out.wall(p[i], p[(i + 1) % p.length], -0.18, base, undefined, basalt)
  }
  return true
}
