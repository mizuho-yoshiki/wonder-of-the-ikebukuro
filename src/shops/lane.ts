import { laneAwningDepth } from '../shopRoofs.ts'
import { Shape, ShapeGeometry, SphereGeometry } from 'three'
import { standing, roaster, noodleHouse } from './laneCounters.ts'
import { dish } from './diningArt.ts'
import { boards, overlap, lattice, panel, reedBlind, reveal, sash } from './joinery.ts'
import { noren, placard, paperSlips } from './serviceware.ts'
import { bottle } from './fixtures.ts'
import { Store, metal, light, wood, tile, brick, menuLamp, reeded } from './mesh.ts'
import { plaque, bill, lantern } from '../fixtures.ts'
export const laneNames = ['charcoal', 'records', 'noodles'] as const
const red = 0xaf2919,
  charcoal = 0x262325,
  brass = 0xbc955b,
  oak = 0x8a5026,
  cream = 0xffedcb,
  steel = 0xa8a5a1
// Three small tenancies share a service wall and have independent interiors.
export function lane(s: Store, i: number) {
  const b = s.base,
    f = s.goods,
    t = s.small
  const h = s.width / 2,
    coffee = i === 1,
    skewers = i === 0
  const paint = [red, 0x214940, 0xe6bd72][i],
    frame = coffee ? 0x563829 : charcoal
  const box = b.box.bind(b),
    glow = 0xffc16f
  box(0x40352b, 0, 0.012, -2.02, s.width, 0.149, 4.32, tile)
  box(0x352721, 0, 3, -1.87, s.width, 0.22, 4.64, wood)
  box(coffee ? oak : 0xd8c1a0, 0, 1.52, -4.16, s.width, 3.26, 0.215, coffee ? wood : tile)
  for (const r of [-1, 1]) {
    box(frame, r * (h - 0.076), 1.7, -1.96, 0.162, 3.67, 4.27, wood)
    box(frame, r * (h - 0.1), 1.44, 0.11, 0.186, 2.98, 0.24, metal)
    s.obstacle(r * (h - 0.1), 0.11, 0.186, 0.24)
  }
  box(frame, 0, 0.058, 0.02, s.width, 0.104, 0.17)
  box(paint, 0, 3.268, 0.093, s.width, 1.09, 0.533)
  box(frame, 0, 3.764, 0.328, s.width, 0.139, 0.758, metal)
  b.sign(plaque(8 + i), 0, 3.279, 0.37, 3.94, 0.904)
  const slope = 0.192
  const awning = coffee ? 0x245d52 : skewers ? 0x852018 : 0x262120
  for (let k = 0; k < 16; k++)
    box(
      k % 2 || !coffee ? awning : cream,
      ((k - 7.5) * s.width) / 16,
      2.694,
      (laneAwningDepth + 0.04) / 2,
      s.width / 16 + 0.002,
      0.097,
      (laneAwningDepth - 0.04) / Math.cos(slope),
      0,
      0,
      slope,
    )
  box(awning, 0, 2.548, laneAwningDepth - 0.027, s.width, 0.169, 0.073)
  box(glow, 0, 2.573, 0.477, s.width - 0.1, 0.063, 0.083, light)
  for (let j = 0; j < 5; j++) {
    const x = (j - 2) * 1.185
    const finish = j === 1 ? s.leaf(1.13) : undefined
    const l = x - 0.563,
      r = x + 0.563
    const bay = [l, r, 1.009, 2.596] as const
    if (i === 2 && j === 0) {
      ticketBay(s, x)
      const transom = [l, r, 1.996, 2.596] as const
      boards(s, transom, 0x303e54, 0.12)
      lattice(s, [l, r, 2.002, 2.588], oak, 0.124, 0.025)
      box(frame, x - 1.185 / 2, 1.367, 0.072, 0.064, 2.592, 0.14, wood)
      continue
    }
    if (j === 1) {
      // The light-coloured divided door of the coffee shop slides
      // with its glazing, plaque, kick panel and glazing bars.
      const trim = coffee ? 0xf3dbab : frame
      overlap(s, x, 0.568, 2.596, -0.099, frame, 0.134)
      panel(s, [l, r, 0.485, 0.952], trim, wood, -0.098)
      sash(s, bay, trim, i === 2 ? 0xeac698 : 0, -0.092, 0.059)
      if (!skewers) {
        for (const y of [1.288, 1.845, 2.171]) panel(s, [l, r, y, y + 0.028], trim, wood, -0.082, 0.032)
        for (const dx of [-0.214, 0.214])
          panel(s, [x + dx - 0.013, x + dx + 0.013, 1.04, 2.56], trim, wood, -0.084, 0.032)
      }
    } else if (coffee) {
      if (j === 0) panel(s, bay, 0x904734, brick)
      else if (j === 4) {
        // Let the small rack of album jackets face the street.
        reveal(s, bay, [l + 0.031, r - 0.031, 1.04, 1.841], 0x904734, brick, frame)
      } else {
        sash(s, bay, 0xd7bc91)
        reedBlind(s, [l + 0.045, r - 0.045, j === 2 ? 2.031 : 1.691, 2.542])
        for (const edge of [l + 0.072, r - 0.072])
          panel(s, [edge, edge + 0.017, 1.043, 2.556], brass, metal, 0.094, 0.017)
      }
    } else if (skewers) {
      if (j === 0) panel(s, bay, 0x603822, wood)
      else if (j === 4) {
        sash(s, bay, charcoal, 0xffd189)
        lattice(s, [l, r, 1.017, 2.571], oak, 0.093, 0.037)
      } else {
        sash(s, bay, charcoal)
        if (j === 3) paperSlips(s, 'charcoal', x, 2.032, 0.107, 0.172, 0.592)
      }
    } else {
      if (j === 2) {
        // The only opening on this side of the lane is the sliding
        // entrance. A lit wall sign carries the shop even while it is shut.
        boards(s, bay, 0x324358, 0.132)
        ramenLight(s)
      } else if (j === 3) {
        sash(s, bay, charcoal, 0xdac394)
        lattice(s, [l, r, 1.012, 2.57], charcoal, 0.083, 0.035)
        for (const y of [1.265, 1.946, 2.159])
          panel(s, [l, r, y, y + 0.025], charcoal, wood, 0.148, 0.041)
      } else {
        boards(s, bay, 0x303e54, 0.12)
        lattice(s, [l, r, 2.002, 2.588], oak, 0.124, 0.025)
      }
    }

    box(frame, x, 0.969, j === 1 ? -0.117 : 0.12, 1.16, 0.083, 0.104)
    if (j !== 1) box(coffee ? 0x543420 : 0x904325, x, 0.505, 0.093, 1.137, 0.853, 0.15, wood)
    if (j === 1) {
      for (const r of [-1, 1]) box(frame, x + r * 0.544, 1.398, -0.122, 0.051, 2.424, 0.092, wood)
      box(brass, x - 0.419, 1.22, -0.045, 0.031, 0.47, 0.029, metal)
      for (const y of [1.014, 1.422]) box(brass, x - 0.419, y, -0.084, 0.03, 0.031, 0.097, metal)
      box(frame, x, 0.287, -0.124, 1.137, 0.417, 0.15, wood)
      b.sign(plaque(8 + i), x, 1.471, -0.075, 0.437, 0.127)
    } else if (!coffee)
      for (let n = -3; n <= 3; n++) box(oak, x + n * 0.145, 0.532, 0.192, 0.061, 0.79, 0.068, wood)
    finish?.()
    if (j === 1 && i === 2) {
      // Line the inside of both pockets. A grazing view along the lane
      // can otherwise slip past the overlap and into the hidden kitchen.
      // Leave the full track, including the back of the kick panel, clear.
      panel(s, [-h + 0.14, l, 0.086, 2.596], frame, wood, -0.208, 0.032)
      panel(s, [r, 0.625, 0.086, 2.596], frame, wood, -0.208, 0.032)
    }
    box(frame, x - 1.185 / 2, 1.367, 0.072, 0.064, 2.592, 0.14, wood)
  }
  if (coffee) roaster(s)
  else if (skewers) {
    standing(s)
    noren(s, 'charcoal', -1.185, 2.464, 1.206, 0.511, 0.545, 2.65)
    for (const [k, x] of [-2.406, -0.194, 0.434, 1.062, 1.678, 2.346].entries()) {
      const y = 2.188 + 0.024 * Math.sin(14 * k)
      f.rod(charcoal, [x, y, 0.694], [x, 2.67, 0.694], 0.014)
      f.oval(0xff5821, x, y, 0.694, 0.192, 0.293, 0.192, 0, 0, light, true)
      for (const sign of [-1, 1]) f.pot(charcoal, x, y + sign * 0.269, 0.694, 0.114, 0.058)
      for (let j = -4; j <= 4; j++)
        t.pot(0xb63618, x, y + j * 0.051, 0.694, 0.194 * Math.sqrt(1 - (j / 5.83) ** 2), 0.009)
      f.sign(lantern(k % 4), x, y, 0.888, 0.171, 0.313)
    }
  } else {
    noren(s, 'noodles', -1.184, 2.482, 2.339, 0.576, 0.537, 2.666)
  }
  const x = h - 0.694
  if (coffee) {
    box(0x422e21, x, 0.635, 0.839, 0.119, 1.19, 0.748, wood)
    for (const r of [-1, 1])
      b.sign(bill(6), x + r * 0.067, 0.644, 0.839, 0.704, 1.029, (r * Math.PI) / 2)
    pottedFoliage(s, x - 0.67, 0.79)
    s.obstacle(x - 0.357, 0.842, 1.074, 0.86)
  } else if (skewers) {
    for (let j = 0; j < 3; j++) {
      f.box(0x9e331c, x, 0.226 + j * 0.324, 0.744, 0.731, 0.319, 0.495)
      f.box(0xf78e3f, x, 0.354 + j * 0.324, 0.744, 0.762, 0.043, 0.527)
      f.sign(plaque(8), x, 0.209 + j * 0.324, 1.013, 0.425, 0.104)
    }
    for (let j = -2; j <= 2; j++) bottle(f, j + 3, [x + j * 0.13, 1.023, 0.719], 1.023, -0.27 * j, true)
    s.obstacle(x, 0.746, 0.78, 0.53)
  }
  const key = laneNames[i]
  const mx = i === 2 ? 2.37 : -h + 0.739
  // Fasten the menu to the free return, clear of the rolling shutter.
  placard(s, key, mx, 1.46, 0.099, skewers ? 0.47 : coffee ? 0.593 : 0.482)
  if (i === 2) {
    s.casePane(mx, 1.46, 0.132, 0.481, 0.57)
    s.behindDoor(() => noodleHouse(s))
  }
}

// Round projecting sign on indigo shiplap. The dark bowl and three
// wisps are cut from the same sheet and stand proud of the opal face.
function ramenLight(s: Store) {
  const b = s.base,
    y = 1.557,
    ink = 0x2b3040
  b.rod(ink, [0, y, 0.075], [0, y, 0.16], 0.394, metal, 48)
  b.rod(0xb9854a, [0, y, 0.16], [0, y, 0.176], 0.374, metal, 48)
  b.rod(ink, [0, y, 0.176], [0, y, 0.19], 0.363, wood, 48)
  b.rod(0xffe8b7, [0, y, 0.19], [0, y, 0.199], 0.332, reeded, 48)
  const bowl = new Shape()
  bowl.moveTo(-0.209, -0.021)
  bowl.quadraticCurveTo(-0.182, -0.122, -0.079, -0.168)
  bowl.lineTo(-0.079, -0.19)
  bowl.lineTo(0.079, -0.19)
  bowl.lineTo(0.079, -0.168)
  bowl.quadraticCurveTo(0.182, -0.122, 0.209, -0.021)
  bowl.closePath()
  const marks = [bowl]
  for (const x of [-0.093, 0, 0.093]) {
    const steam = new Shape()
    const h = x === 0 ? 0.224 : 0.169
    steam.moveTo(x + 0.007, 0.042)
    steam.bezierCurveTo(x - 0.086, h * 0.5, x + 0.023, h * 0.77, x - 0.008, h)
    steam.bezierCurveTo(x + 0.066, h * 0.81, x - 0.027, h * 0.61, x + 0.007, 0.042)
    marks.push(steam)
  }
  const emblem = new ShapeGeometry(marks, 12)
  b.add(emblem, ink, [0, y, 0.201], [1, 1, 1])
  emblem.dispose()
  b.box(0x963726, 0, y + 0.004, 0.201, 0.446, 0.023, 0.003, wood)
}

// A bent, tapered leaf with a centre vein. Curl each tip down so
// the canopy has a silhouette from eye height and from the pavement.
const leaf = new SphereGeometry(1, 7, 5)
const blade = leaf.attributes.position
for (let j = 0; j < blade.count; j++) {
  const t = (blade.getY(j) + 1) * 0.5,
    x = blade.getX(j)
  blade.setXYZ(
    j,
    x * (1.17 - 0.41 * t),
    blade.getZ(j) * 0.046 + 0.162 * Math.abs(x) + 0.878 * t - 0.982 * t * t,
    t,
  )
}
leaf.computeVertexNormals()
function pottedFoliage(s: Store, x: number, z: number) {
  const { goods: g, small: d } = s
  g.pot(0x955133, x, 0.342, z, 0.174, 0.547, 1.314, 0, 14)
  g.pot(0xb26b41, x, 0.589, z, 0.244, 0.064, 1, 0, 14)
  g.pot(0x473120, x, 0.626, z, 0.223, 0.018, 1, 0, 14)
  for (let j = 0; j < 9; j++) {
    const a = j * 2.399,
      r = 0.041 + (0.127 * (j % 3)) / 2,
      level = 0.816 + (j % 3) * 0.112
    const u = x + r * Math.sin(a),
      v = z + r * Math.cos(a)
    g.rod(0x43602e, [x + 0.041 * Math.sin(a), 0.629, z + 0.041 * Math.cos(a)], [u, level, v], 0.009)
    for (let i = 0; i < (g.mobile ? 3 : 5); i++) {
      const t = a + 2.4 * i,
        length = 0.159 + 0.068 * s.random(),
        h = level - i * 0.038
      const k = (h - 0.629) / (level - 0.629)
      const p = u + (0.041 - r) * (1 - k) * Math.sin(a),
        q = v + (0.041 - r) * (1 - k) * Math.cos(a)
      const yaw = [0, t, 0] as [number, number, number]
      g.add(
        leaf,
        [0x49713a, 0x709d3f, 0x3c6138, 0x5b8b4b][(j + i * 3) % 4],
        [p, h, q],
        [0.061, 0.244, length],
        0,
        yaw,
      )
      d.rod(
        0xa5ad61,
        [p, h, q],
        [p + 0.47 * length * Math.sin(t), h + 0.055, q + 0.47 * length * Math.cos(t)],
        0.0021,
      )
    }
  }
}

// The payment face fits between the left jamb and the fixed return.
// The existing door runs to the right, the shutter clears the folded lip.
function ticketBay(s: Store, x: number) {
  const b = s.base,
    g = s.goods,
    f = s.small
  const box = b.box.bind(b)
  const ink = 0x202733,
    porcelain = 0xe3decb,
    alloy = 0x8b9499
  s.fixture(x, 0, 0, () => {
    box(ink, 0, 1.045, -0.054, 1.146, 1.938, 0.242, metal)
    for (const side of [-1, 1]) {
      box(0x80512c, side * 0.495, 1.032, 0.104, 0.148, 1.885, 0.1, wood)
      for (let i = 0; i < 3; i++)
        box(oak, side * (0.451 + i * 0.047), 1.034, 0.166, 0.037, 1.886, 0.037, wood)
      box(alloy, side * 0.406, 1.042, 0.108, 0.032, 1.846, 0.123, metal)
      g.box(steel, side * 0.395, 1.042, 0.17, 0.008, 1.836, 0.01, metal)
    }
    box(charcoal, 0, 1.974, 0.104, 1.139, 0.068, 0.117, wood)
    box(porcelain, 0, 1.861, 0.119, 0.789, 0.155, 0.087, metal)
    box(0xffdd96, 0, 1.861, 0.164, 0.681, 0.073, 0.019, light)
    box(ink, 0, 1.38, 0.092, 0.79, 0.798, 0.062)
    for (let j = 0; j < 4; j++) {
      const y = 1.672 - j * 0.19
      g.box(alloy, -0.065, y, 0.131, 0.592, 0.159, 0.025, metal)
      g.box(0xffe7bc, -0.065, y, 0.15, 0.562, 0.125, 0.019)
      g.sign(dish('noodles', j), -0.065, y, 0.161, 0.548, 0.094, 0, 0, menuLamp)
      g.box(0x55616a, 0.301, y, 0.136, 0.113, 0.139, 0.035, metal)
      g.box(j ? 0x77c798 : 0xff9525, 0.301, y, 0.167, 0.084, 0.091, 0.032, light)
      f.box(cream, 0.301, y + 0.041, 0.181, 0.076, 0.009, 0.006)
    }
    // Recessed note reader with a lower lead-in, coin slot and cancel button.
    box(alloy, 0, 0.874, 0.094, 0.789, 0.215, 0.073, metal)
    g.box(ink, 0.111, 0.881, 0.14, 0.321, 0.12, 0.023)
    for (const side of [-1, 1]) {
      g.box(charcoal, 0.111 + side * 0.147, 0.881, 0.17, 0.027, 0.118, 0.065, metal)
      g.box(steel, 0.111, 0.881 + side * 0.042, 0.171, 0.268, 0.038, 0.066, metal)
    }
    f.box(0x89be90, 0.111, 0.923, 0.205, 0.198, 0.01, 0.005, light)
    g.box(ink, -0.259, 0.876, 0.14, 0.147, 0.142, 0.025)
    g.rod(steel, [-0.259, 0.876, 0.149], [-0.259, 0.876, 0.184], 0.06, metal, 16)
    g.box(ink, -0.259, 0.876, 0.186, 0.012, 0.082, 0.006)
    g.rod(red, [-0.121, 0.875, 0.125], [-0.121, 0.875, 0.176], 0.031, 0, 12)
    // Open ticket and change pocket, with two wells behind a raised rim.
    box(ink, 0, 0.651, 0.084, 0.784, 0.238, 0.023)
    for (const u of [-0.344, -0.073, 0.344]) g.box(alloy, u, 0.651, 0.149, 0.022, 0.228, 0.125, metal)
    g.box(steel, 0, 0.55, 0.148, 0.721, 0.028, 0.145, metal)
    g.box(0xb6b8ac, 0, 0.578, 0.214, 0.72, 0.051, 0.025, metal)
    g.box(ink, 0.13, 0.701, 0.112, 0.27, 0.031, 0.032)
    box(porcelain, 0, 0.347, 0.096, 0.785, 0.37, 0.093, metal)
    for (let k = 0; k < 7; k++) g.box(0x515454, 0, 0.228 + 0.024 * k, 0.145, 0.488, 0.009, 0.012, metal)
    box(ink, 0, 0.128, 0.105, 0.854, 0.086, 0.092)
  })
}
