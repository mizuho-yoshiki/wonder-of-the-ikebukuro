import * as T from 'three'
import { shopDoor } from '../southWalk.ts'
import type { World } from '../world.ts'
import { soyDeck, deckHeight } from '../shopRoofs.ts'
import type { Point } from '../bounds.ts'
import { Batch, light, metal, tile, type Store } from './mesh.ts'
import { displayPower, showWindow, windowAt } from './windows.ts'
import { boutique } from './atelier.ts'
import { lobby, salon } from './esolaMall.ts'
import { palette, directory, label } from './esolaArt.ts'
import { tounyu, fresh } from './esolaTea.ts'

const basalt = 0x23232a,
  steel = 0xc2c6c1,
  ivory = 0xfff0d5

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
  return 0.135 + 0.865 * displayPower(minute, start, end)
}

// The frame is permanent, only merchandise and small fittings stream in.
// Centre the light pools and distance bands on each individual tenant.
function face(w: World, a: Point, b: Point) {
  const { fixed, tex } = palette(w)
  const width = Math.hypot(b[0] - a[0], b[1] - a[1])
  const group = new T.Group()
  group.name = 'Esola / street'
  group.position.set(a[0], 0, a[1])
  const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0])
  group.rotation.y = yaw
  w.scene.add(group)
  const shell = new Batch(0, w.mobile, true)
  function room(x: number, end: number, use: Use, build: (s: Store) => void) {
    const m = (x + end) * 0.5
    const shop = windowAt(w, [a[0] + m * Math.cos(yaw), a[1] - m * Math.sin(yaw)], yaw, end - x)
    build(shop)
    const { base } = showWindow(shop, use, tex, (minute) => esolaLight(use, minute), 'Esola / street')
    base.name = 'Esola / ' + use
  }
  function finish() {
    const obj = shell.mesh(fixed)
    obj.name = 'Esola / frame'
    group.add(obj)
  }
  return { width, group, shell, room, finish }
}

// North to south along the public side of the stair. The 4.91 m PLATEAU
// outline is the *canopy*. The café window follows its recessed upper tier.
function parkSide(w: World, p: Point[]) {
  const a = soyDeck[0],
    b = soyDeck[soyDeck.length - 1]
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
  front.room(0, l, 'soya', tounyu)
  for (const x of [0.14, 6.66, l - 0.19]) s.pot(0xe3e4dc, x, 2.37, 0.224, 0.135, 4.76, 1, metal)
  // Deck underside and cut corner. The outer edge follows the low roof.
  const outline = soyDeck.map(
    ([x, z]) =>
      new T.Vector2(
        ((x - a[0]) * (b[0] - a[0])) / l + ((z - a[1]) * (b[1] - a[1])) / l,
        ((z - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1])) / l,
      ),
  )
  const roof = new T.ShapeGeometry(new T.Shape(outline))
  roof.rotateX(Math.PI / 2)
  roof.translate(0, deckHeight, 0)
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
  north.room(0, north.width, 'meet', fresh)
  north.shell.box(basalt, north.width / 2, 4.68, 0, north.width, 0.51, 0.2)
  north.shell.box(0x736f62, north.width / 2, 0.2, 0.17, north.width, 0.42, 0.4)
  for (let j = 0; j < 6; j++)
    north.shell.box(
      0x94877b,
      (north.width * (j + 0.5)) / 6,
      0.406,
      0.19,
      north.width / 6 - 0.007,
      0.042,
      0.441,
    )
  north.finish()
}

function southSide(w: World, p: Point[]) {
  const f = face(w, p[2], p[3]),
    { shell: s, width: l } = f
  // Left to right in PLANTEC's street view, proportions estimated from 1F.
  s.box(basalt, l / 2, 3.595, 0, l, 0.51, 0.135)
  s.box(0x42414a, l / 2, -0.055, 0, l, 0.206, 0.152)
  // The short return sits behind the projecting café wing.
  s.box(0x37363a, 1.2, 1.662, -0.008, 2.4, 3.39, 0.156, metal)
  for (let j = 0; j < 18; j++)
    s.box(0x5c5651, 0.065 + j * 0.133, 1.692, 0.092, 0.043, 3.306, 0.062, metal)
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
  const cornerWidth = 0.53
  f.room(9.24, 14.22, 'salon', salon)
  f.room(14.22, 19.45, 'hall', lobby)
  f.room(19.45, l - cornerWidth, 'clothing', boutique)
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

    // Close the top of the shallow south return up to the recessed tier.
    f.shell.box(basalt, f.width / 2, 4.114, 0, f.width, 1.61, 0.188)
    f.shell.box(0x3f4045, f.width / 2, 3.782, 0.108, f.width, 0.047, 0.045, metal)
    f.finish()
    for (const i of [4, 5]) out.wall(p[i], p[i + 1], -0.18, base, undefined, basalt)
  } else {
    southSide(w, p)
    for (const i of [0, 1, 3, 4, 5, 6])
      out.wall(p[i], p[(i + 1) % p.length], -0.18, base, undefined, basalt)
  }
  return true
}
