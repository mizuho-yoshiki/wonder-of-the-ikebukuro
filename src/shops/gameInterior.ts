import * as T from 'three'
import { Batch, Store, detailScale, light, metal, satin, type V } from './mesh.ts'
import { capsuleIsland } from './capsules.ts'
import { feltPad, plushPrize } from './prizes.ts'
import { retailOpaque } from './retailMaterial.ts'
import { setShopLight } from './retailLight.ts'
import { aisles, gameDoor, rows } from '../nishiike.ts'
import type { gameSigns } from './gameSigns'
import type { World } from '../world'

// The visible first-floor hall is an interpretation, not a surveyed layout.
// Cabinet bodies and signs are always present. Small prizes share one batch.
export function gameInterior(
  w: World,
  b: Batch,
  art: ReturnType<typeof gameSigns>,
  group: T.Group,
) {
  const box = b.box.bind(b),
    red = 0xc20825,
    white = 0xf5f4ee,
    black = 0x19172a
  box(0xd5ced6, gameDoor, -0.022, -4.14, 8.32, 0.044, 9.1, 11)
  box(0x1d1828, gameDoor, 2.996, -4.4, 8.39, 0.19, 8.93)
  box(0x4b1822, gameDoor, 1.47, -8.76, 8.4, 3, 0.14)
  for (const side of [-1, 1]) {
    box(red, gameDoor + 4.16 * side, 1.49, -4.37, 0.12, 3.17, 8.94)
    for (const u of [2.08, 0.67])
      box(white, gameDoor + u * side, 2.851, -4.37, 0.12, 0.052, 8.33, light)
    box(0x541828, gameDoor + 2.84 * side, 1.55, 0.016, 2.65, 3.18, 0.16)
    box(0xd91431, gameDoor + 2.82 * side, 1.51, 0.138, 2.51, 2.93, 0.13)
    box(white, gameDoor + 1.574 * side, 1.52, 0.206, 0.044, 2.9, 0.032, light)
    box(black, gameDoor + 2.86 * side, 1.606, 0.204, 1.364, 1.94, 0.048)
    b.sign(art.poster[side === -1 ? 0 : 1], gameDoor + 2.86 * side, 1.765, 0.235, 1.241, 1.354)
    b.sign(art.ribbon[20], gameDoor + 2.86 * side, 0.904, 0.239, 1.19, 0.33)
    box(0x373639, gameDoor + 2.8 * side, 0.17, 0.241, 2.51, 0.34, 0.138, metal)
  }
  for (let i = 0; i < 8; i++) {
    const z = -0.57 - i * 1.06
    box(0x595566, gameDoor, 2.898, z, 8.24, 0.031, 0.06)
    for (const side of [-1, 1])
      box(i % 2 ? white : red, gameDoor + 3.15 * side, 2.783, z, 1.81, 0.067, 0.21, light)
  }
  box(red, gameDoor, 2.568, -1.62, 2.47, 0.58, 0.149)
  b.sign(art.directory, gameDoor, 2.56, -1.54, 2.41, 0.545)
  box(0xd22a29, gameDoor, 0.498, -8.23, 5.54, 0.986, 0.98)
  box(0x423b44, gameDoor, 1.02, -8.23, 5.61, 0.088, 1.02)
  box(white, gameDoor, 2.18, -8.54, 5.51, 1.15, 0.152)
  b.sign(art.ribbon[22], gameDoor, 2.16, -8.45, 4.66, 0.96)
  b.sign(art.ribbon[16], gameDoor, 0.531, -7.721, 2.04, 0.54)
  const display = new Store(w, group.position.clone(), 0, 8.4, 37)
  for (const [i, x] of aisles.entries())
    for (const [j, d] of rows.entries()) cabinet(display, art, x, d, i, j)
  capsuleIsland(display, art)
  const { g, rig, update } = display.display('game', art.tex)
  g.name = 'prize/showcases'
  g.position.set(0, 0, 0)
  group.add(g)
  const arm = new Batch(0, w.mobile, true)
  claw(arm, [0, 0, 0], 0xff276a)
  const coverage = { value: 1 }
  const grab = arm.mesh(retailOpaque(art.tex, rig, coverage))
  const telescoping = new Batch(0, w.mobile, true)
  telescoping.pot(0xc0c5cc, 0, 0.5, 0, 0.024, 1, 1, metal)
  const guide = telescoping.mesh(grab.material)
  grab.name = 'prize/claw'
  guide.name = 'prize/shaft'
  group.add(grab, guide)
  return (seconds: number, power: number) => {
    update(w.walker)
    setShopLight(rig.phase, w, power)
    const d = Math.hypot(w.walker.x - group.position.x, w.walker.z - group.position.z)
    // The cases stay behind the entrance at distance. The separate moving
    // head uses the same detail cut as the carriage supporting it.
    g.visible = w.gameShutter < 0.999
    coverage.value = detailScale(d, w.mobile, 1)
    const visible = g.visible && coverage.value > 0
    grab.visible = guide.visible = visible
    if (!visible) return
    const phase = seconds % 7
    const tween = T.MathUtils.smoothstep
    const traverse = tween(phase, 0, 1.8) - tween(phase, 5.1, 7)
    const drop = tween(phase, 2.2, 3.3) - tween(phase, 3.6, 4.8)
    grab.position.set(aisles[0] + 0.211, 1.837 - 0.272 * drop, rows[1] - 0.447 * (1 - traverse))
    guide.position.copy(grab.position)
    guide.scale.y = 1.966 - grab.position.y
  }
}

const milk = 0xf9f6ec,
  carbon = 0x262534,
  steel = 0xc8c6d1
function claw(b: Batch, [x, y, z]: V, accent: number) {
  b.pot(carbon, x, y + 0.057, z, 0.074, 0.05, 1, metal)
  b.pot(0xe8e3f0, x, y + 0.006, z, 0.104, 0.112, 1.083, satin)
  b.pot(accent, x, y + 0.008, z, 0.11, 0.025, 1, light)
  b.pot(0x505663, x, y - 0.055, z, 0.098, 0.024, 0.92, metal)
  for (const f of [-1, 1]) {
    const pivot: V = [x, y - 0.134, z + f * 0.166]
    b.rod(steel, [x, y - 0.061, z + f * 0.071], pivot, 0.018, metal, 8)
    b.rod(steel, pivot, [x, y - 0.255, z + f * 0.105], 0.014, metal, 8)
    b.rod(
      0x585368,
      [x - 0.018, pivot[1], pivot[2]],
      [x + 0.018, pivot[1], pivot[2]],
      0.023,
      metal,
      8,
    )
    b.box(0xe7b998, x, y - 0.256, z + f * 0.091, 0.04, 0.016, 0.049, satin)
  }
}

function cabinet(
  s: Store,
  art: ReturnType<typeof gameSigns>,
  x: number,
  d: number,
  i: number,
  j: number,
) {
  const { base: b, goods, small } = s
  const style = (j + i) % 4
  const rgb = [0xfc4878, 0x24c8dd, 0xffab36, 0x9774e4][style]
  const side = i ? -1 : 1,
    yaw = (side * Math.PI) / 2
  const at = (u: number, y: number, z: number): V => [x + side * z, y, d - side * u]
  const active = !i && j === 1
  const face = (
    colour: number,
    u: number,
    y: number,
    z: number,
    width: number,
    h: number,
    depth: number,
    k = 0,
    batch: Batch = b,
  ) => batch.box(colour, ...at(u, y, z), depth, h, width, k)
  // Fixed shell. The control deck projects by 7 cm beyond the window.
  face(carbon, 0, 0.086, 0, 1.684, 0.159, 1.27)
  face(milk, 0, 0.515, 0, 1.704, 0.722, 1.292, satin)
  face(0x595770, 0, 1.408, -0.619, 1.697, 1.614, 0.066, satin)
  face(0xdad4e5, 0, 0.922, 0.061, 1.682, 0.129, 1.193)
  face(0xffeffb, 0, 0.895, 0.624, 1.682, 0.047, 0.04, light)
  face(milk, 0, 2.193, 0, 1.71, 0.308, 1.32, satin)
  face(rgb, 0, 2.302, 0.663, 1.71, 0.041, 0.047, light)
  face(carbon, 0, 2.138, 0.66, 1.59, 0.249, 0.037)
  b.sign(art.ribbon[17], ...at(0, 2.138, 0.681), 1.535, 0.223, yaw)
  face(rgb, 0, 0.617, 0.653, 1.705, 0.055, 0.041, light)
  face(0x574b62, 0, 0.35, 0.655, 0.742, 0.231, 0.028)
  b.sign(art.ribbon[18], ...at(0, 0.35, 0.671), 0.704, 0.202, yaw)
  // Recess the printed backing and give the rear row a real shelf to sit on.
  face(feltPad, 0, 0.988, 0.003, 1.578, 0.012, 1.159, satin)
  face(0xebbbc0, 0, 1.054, -0.363, 1.57, 0.119, 0.428, satin)
  face(feltPad, 0, 1.117, -0.363, 1.57, 0.01, 0.428, satin)
  face(rgb, 0, 1.72, -0.574, 1.58, 0.59, 0.02, satin)
  b.sign(art.poster[style], ...at(0, 1.733, -0.562), 1.53, 0.532, yaw)
  for (const edge of [-1, 1]) {
    face(0xeae7ed, edge * 0.822, 1.39, 0.003, 0.051, 1.497, 1.252, satin)
    face(carbon, edge * 0.81, 1.395, 0.611, 0.073, 1.525, 0.077, metal)
    face(rgb, edge * 0.81, 1.395, 0.655, 0.04, 1.506, 0.016, light)
    face(rgb, edge * 0.764, 1.512, -0.478, 0.026, 1.052, 0.048, light, goods)
    face(steel, edge * 0.79, 1.001, 0.512, 0.027, 0.034, 0.168, metal, goods)
    // Door pull with two short returns to the stile on either side.
    face(steel, edge * 0.727, 1.406, 0.651, 0.02, 0.159, 0.026, metal, goods)
    for (const h of [1.333, 1.478])
      face(steel, edge * 0.759, h, 0.635, 0.081, 0.018, 0.051, metal, small)
  }
  s.casePane(...at(0, 1.508, 0.609), 1.578, 1.055, yaw)
  // Recessed prize outlet and coin door with a lock, slot and return lever.
  face(carbon, 0.572, 0.36, 0.657, 0.472, 0.375, 0.048, satin)
  face(0x514f63, 0.572, 0.315, 0.686, 0.436, 0.216, 0.015, metal, goods)
  face(steel, 0.572, 0.432, 0.695, 0.432, 0.034, 0.027, metal, goods)
  face(0x454456, -0.614, 0.37, 0.662, 0.267, 0.37, 0.05, metal)
  face(0x15171e, -0.614, 0.456, 0.696, 0.163, 0.044, 0.017, 0, goods)
  face(0xeead28, -0.614, 0.299, 0.702, 0.078, 0.063, 0.047, 0, goods)
  for (const u of [-0.69, -0.536])
    small.rod(steel, at(u, 0.531, 0.689), at(u, 0.531, 0.701), 0.008, metal)
  // The control panel stays inside the walkable aisle clearance.
  face(carbon, 0, 0.772, 0.671, 1.267, 0.188, 0.173, satin)
  face(rgb, 0, 0.697, 0.758, 1.206, 0.017, 0.009, light, goods)
  face(0xbfb7c2, 0, 0.872, 0.677, 1.261, 0.022, 0.18, metal)
  face(0x191a23, -0.48, 0.908, 0.68, 0.214, 0.053, 0.147, satin, goods)
  face(0x45f4eb, -0.48, 0.937, 0.68, 0.146, 0.007, 0.087, light, goods)
  for (const u of [-0.166, 0.154]) {
    goods.pot(steel, ...at(u, 0.897, 0.69), 0.071, 0.026, 1, metal)
    goods.pot(u < 0 ? 0x65e4ff : 0xe41e4e, ...at(u, 0.922, 0.69), 0.055, 0.033, 0.93, light)
    small.pot(0xf7f6fb, ...at(u, 0.939, 0.69), 0.027, 0.004, 1, satin)
  }
  for (let t = 0; t < 6; t++)
    face(carbon, 0.354 + t * 0.029, 0.885, 0.68, 0.012, 0.004, 0.073, 0, small)
  // Slotted aluminium bridge and two under-cabinet strip lights.
  for (const z of [-0.316, 0.467]) {
    face(steel, 0, 2.021, z, 1.561, 0.034, 0.056, metal, goods)
    face(milk, 0, 1.998, z, 1.536, 0.016, 0.024, light, goods)
  }
  const z = active ? 0.211 : 0.076 + 0.09 * (j % 2)
  face(carbon, 0, 1.987, z, 1.531, 0.043, 0.107, metal, goods)
  face(steel, 0, 1.984, z + 0.051, 1.511, 0.013, 0.012, metal, small)
  if (!active) {
    const u = [0.286, -0.314, 0.213, 0.14][style] * side
    const y = 1.842 - 0.031 * (j % 2)
    face(steel, u, 1.951, z, 0.212, 0.043, 0.154, metal, goods)
    goods.pot(steel, ...at(u, (1.96 + y) / 2, z), 0.022, 1.96 - y, 1, metal)
    claw(goods, at(u, y, z), rgb)
    // Return cable curves from the bridge to the moving head.
    let last = at(u, 1.933, z + 0.04)
    for (let seg = 1; seg <= 8; seg++) {
      const t = seg / 8
      const next = at(
        u - 0.28 * Math.sin(Math.PI * t),
        1.933 - 0.064 * t - 0.096 * Math.sin(Math.PI * t),
        z + 0.04,
      )
      small.rod(0x332f3c, last, next, 0.008, 0)
      last = next
    }
  }
  if (style === 3) {
    // Boxed prizes on their own ledge; no parts of the carton touch the glass.
    for (let h = 0; h < 2; h++)
      for (let t = 0; t < 4; t++) {
        const u = -0.56 + 0.36 * t + 0.03 * h,
          top = h ? 1.122 : 0.994,
          z = h ? -0.37 : 0.14
        const height = 0.29 + 0.052 * ((t + h) % 3)
        const tint = [0xf8df72, 0xc68fec, 0xabc7e7, 0xe9aea4][(t + i + h) % 4]
        face(tint, u, top + height * 0.5, z, 0.293, height, 0.274, satin, goods)
        face(0xfaf0db, u, top + height - 0.016, z, 0.302, 0.038, 0.283, satin, goods)
        small.sign(art.poster[(t + h + i) % 4], ...at(u, top + 0.133, z + 0.139), 0.261, 0.201, yaw)
      }
    return
  }
  // Keep the descent of the working claw clear between the two kittens.
  const offsets = active ? [-0.373, 0.334] : [-0.463, -0.022, 0.449]
  for (const [k, u] of offsets.entries()) {
    const size = (active ? 1.182 : 1.021) - s.random() * 0.124
    plushPrize(
      s,
      at(u, 0.994, 0.164 + 0.091 * s.random()),
      yaw + (s.random() - 0.5) * 0.534,
      size,
      style,
      k % 2,
      (s.random() - 0.5) * 0.356,
    )
  }
  for (const [k, u] of [-0.287, 0.256].entries())
    plushPrize(
      s,
      at(u, 1.122, -0.365),
      yaw + (k ? -0.216 : 0.336),
      0.977,
      style,
      2 + k,
      (s.random() - 0.5) * 0.23,
    )
}
