import { DeckShade } from './shops/deckShade.ts'
import { belgianRoom } from './shops/belgian.ts'
import { angle, hall } from './district.ts'
import { Batch, light, metal, wood } from './shops/mesh.ts'
import { theatreShrub as shrub, finishTheatreBed } from './theatreGarden.ts'
import type { World } from './world.ts'

// Local x is v from the centre of the bay. Positive z faces the garden (-u).
const centre = 37.15,
  yaw = angle + Math.PI / 2,
  width = 8.6
const iron = 0x2c2929,
  steel = 0xb6b2ab

function parasol(b: Batch, x: number, z: number, side: number) {
  const pole = x + side * 1.12,
    fabric = x < 0 ? 0x37323a : 0x2e2d32
  b.box(iron, pole, 0.14, z, 0.47, 0.1, 0.47)
  b.pot(iron, pole, 1.45, z, 0.036, 2.58, 1, metal)
  // One furled shade by the rail, one open in front of the glazing.
  // The base and canopy both clear the outside chairs.
  if (side < 0) {
    b.pot(steel, pole, 1.51, z, 0.044, 0.155, 1, metal, 10)
    b.pot(fabric, pole, 1.946, z, 0.127, 0.542, 1.42, 0, 14)
    b.pot(fabric, pole, 2.422, z, 0.181, 0.41, 0.29, 0, 14)
    b.pot(iron, pole, 1.702, z, 0.137, 0.076, 1, 0, 14)
    b.pot(fabric, pole, 1.421, z, 0.215, 0.5, 0.59, 0, 14)
    for (let j = 0; j < 10; j++) {
      const a = (2 * Math.PI * j) / 10,
        dx = Math.cos(a),
        dz = Math.sin(a)
      const c = j % 2 ? 0x39343a : 0x4a474c
      b.rod(
        c,
        [pole + 0.116 * dx, 1.118 + (j % 3) * 0.04, z + 0.116 * dz],
        [pole + 0.064 * dx, 1.674, z + 0.064 * dz],
        0.013,
      )
      b.rod(
        c,
        [pole + 0.064 * dx, 1.744, z + 0.064 * dz],
        [pole + 0.088 * dx, 2.223, z + 0.088 * dz],
        0.012,
      )
    }
    return
  }
  b.rod(iron, [pole, 2.72, z], [x, 2.52, z], 0.025)
  b.rod(iron, [pole, 2.25, z], [pole - side * 0.39, 2.64, z], 0.02)
  b.pot(fabric, x, 2.29, z, 1.33, 0.36, 0.045, 0, 8)
  b.pot(iron, x, 2.49, z, 0.052, 0.107, 1, metal, 8)
  b.pot(iron, x, 2.105, z, 1.33, 0.022, 1, 0, 8)
  b.pot(steel, x, 2.119, z, 0.032, 0.144, 1, metal, 8)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      dx = 1.33 * Math.cos(a),
      dz = 1.33 * Math.sin(a)
    b.rod(iron, [x, 2.49, z], [x + dx, 2.111, z + dz], 0.011)
    b.rod(steel, [x, 2.06, z], [x + dx, 2.09, z + dz], 0.009)
  }
}

function table(b: Batch, ao: DeckShade, x: number, z: number) {
  ao.add(x, z, 1.177, 0.869, 0.33)
  for (const i of [-1, 1]) {
    const u = x + i * 0.36
    ao.add(u, z, 0.375, 0.376, 0.65)
    b.pot(iron, u, 0.117, z, 0.19, 0.05)
    b.pot(iron, u, 0.46, z, 0.037, 0.68)
    for (const side of [-1, 1]) {
      const d = z + side * (0.616 + 0.04 * Math.sin(x * 7 + side * i))
      ao.add(u, d, 0.483, 0.451, 0.38)
      // Raked legs and a curved woven back with a rolled top edge.
      for (const s of [-1, 1]) {
        const leg = u + 0.203 * s
        ao.add(leg, d - side * 0.198, 0.092, 0.094, 0.72)
        ao.add(leg, d + side * 0.206, 0.092, 0.094, 0.72)
        b.rod(iron, [leg, 0.092, d - side * 0.198], [leg, 0.54, d - side * 0.15], 0.016)
        b.rod(iron, [leg, 0.092, d + side * 0.206], [leg, 0.93, d + side * 0.197], 0.018)
        b.rod(iron, [leg, 0.71, d + side * 0.17], [leg, 0.66, d - side * 0.18], 0.017)
        b.rod(iron, [leg, 0.66, d - side * 0.18], [leg, 0.49, d - side * 0.154], 0.014)
      }
      b.box(0x363233, u, 0.536, d, 0.431, 0.052, 0.426)
      b.box(0x373335, u, 0.797, d + side * 0.22, 0.414, 0.284, 0.033, 0, 0, side * 0.11)
      b.rod(iron, [u - 0.216, 0.933, d + side * 0.235], [u + 0.216, 0.933, d + side * 0.235], 0.024)
      if (!b.mobile)
        for (let j = 0; j < 5; j++)
          b.box(0x544744, u, 0.68 + 0.05 * j, d + side * (0.227 + 0.005 * j), 0.386, 0.008, 0.009)
    }
  }
  b.box(iron, x, 0.778, z, 1.39, 0.045, 0.728)
  // Two small tables brought together on the terrace. Narrow woven
  // edging, a pale inset and a recessed parasol cap, see bel-20.
  for (const dir of [-1, 1]) {
    const u = x + dir * 0.361
    b.box(0x302e30, u, 0.81, z, 0.716, 0.066, 0.733)
    b.box(0xbebeb3, u, 0.841, z, 0.601, 0.008, 0.608, metal)
    b.pot(iron, u, 0.8455, z, 0.026, 0.0016, 1, metal, 14)
    b.pot(0x979382, u, 0.8466, z, 0.022, 0.0012, 1, metal, 14)
    for (const k of [-1, 1]) {
      b.box(0x47403d, u, 0.844, z + 0.343 * k, 0.708, 0.005, 0.008)
      b.box(0x484440, u + 0.334 * k, 0.844, z, 0.008, 0.005, 0.67)
      b.box(0x1e1e20, u, 0.844, z + 0.311 * k, 0.62, 0.005, 0.006)
      b.box(0x1e1e20, u + 0.307 * k, 0.844, z, 0.006, 0.005, 0.62)
    }
  }
}

function garden(b: Batch) {
  b.box(0x69623d, 0, 0.043, 4.75, width, 0.086, 2.5)
  b.box(0x8ba24e, 0, 0.089, 4.75, 8.49, 0.017, 2.4)
  for (let j = 0; j < 22; j++) {
    const x = (j - 10.5) * 0.36
    shrub(b, x, 0.309, 3.925, j, 1)
    shrub(b, x, 0.565 + 0.077 * Math.sin(j * 2), 3.99, j, 2)
    shrub(b, x, 0.324, 4.51 + 0.14 * Math.cos(j), j, 4)
    if (j % 3 !== 0) shrub(b, x, 0.296, 5.22, j, 3)
  }
  // Slim, staked saplings frame the opening on either side of the terrace.
  for (const side of [-1, 1]) {
    const x = side * 3.42,
      z = 4.29
    b.rod(0x685341, [x, 0.1, z], [x + 0.08, 3.21, z - 0.1], 0.055)
    for (const sign of [-1, 1]) b.rod(0xae8b61, [x + sign * 0.42, 0.11, z + 0.14], [x, 1.77, z], 0.032)
    for (let k = 0; k < 10; k++) {
      const a = k * 2.4,
        dx = 0.39 * Math.cos(a),
        dz = 0.48 * Math.sin(a),
        h = 2.06 + 0.174 * k
      b.rod(0x65523f, [x + 0.05, h - 0.73, z - 0.04], [x + dx, h, z + dz], 0.019)
      shrub(b, x + dx, h, z + dz, k, side + 3, 'sapling')
      shrub(b, x + dx * 0.52, h - 0.16, z + dz * 0.53, k + 5, side + 2, 'sapling')
    }
  }
  // Welded wire lawn fence and handrail around the private terrace.
  for (let i = 0; i <= 72; i++) {
    const x = (i - 36) * 0.118,
      r = i % 12 === 0 ? 0.017 : 0.006
    b.box(iron, x, 0.361, 5.94, r * 2, 0.563, r * 2)
  }
  for (let i = 0; i < 6; i++) b.box(iron, 0, 0.15 + i * 0.094, 5.941, 8.51, 0.013, 0.017)
  for (const y of [0.25, 0.97]) {
    b.box(iron, 0, y, 3.45, 8.49, 0.037, 0.037, metal)
    for (const side of [-1, 1]) b.box(iron, 4.228 * side, y, 0.169, 0.037, 0.037, 6.56, metal)
  }
  for (let i = -4; i <= 4; i++) b.pot(iron, i * 1.057, 0.53, 3.45, 0.023, 0.924, 1, metal)
  for (const side of [-1, 1])
    for (let j = 0; j < 5; j++) b.pot(iron, 4.228 * side, 0.53, 2.21 - j * 1.29, 0.023, 0.924, 1, metal)
}

export function brasserie(w: World) {
  const b = new Batch(0, w.mobile)
  const ao = new DeckShade()
  belgianRoom(w, hall(3.16, centre), yaw, width)
  terraceSkin(b, ao)
  ao.place(w.scene, hall(0, centre), yaw, 0.091)
  garden(b)
  finishTheatreBed(w, b, 'BELG AUBE / terrace', hall(0, centre), yaw)
  w.box(...hall(-1.42, centre), 9.16, width, angle)
}

// Keep the glass, threshold, parasols and all four tables in the same
// frame as the surveyed Blender scene. Its zero is 3.16 m inside the deck.
export function terraceSkin(b: Batch, ao: DeckShade) {
  b.box(0x91897c, 0, 4.032, -3.047, width, 0.334, 0.274, metal)
  b.box(iron, 0, 3.878, -2.937, width, 0.042, 0.077)
  b.box(0xffdfa6, 0, 3.857, -2.99, 8.46, 0.018, 0.071, light)
  b.box(0x473e38, 0, 0.143, -3.106, width, 0.19, 0.155)
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.416
    b.box(i % 2 ? 0x74645a : 0x473e38, x, 1.94, -3.114, i % 2 ? 0.069 : 0.034, 3.874, 0.13, metal)
    b.box(steel, x + 0.01, 1.94, -3.043, 0.013, 3.874, 0.012, metal)
    b.box(steel, x, 3.797, -3.03, 0.097, 0.097, 0.057, metal)
    if (i % 2 !== 0) b.box(iron, x, 3.586, -2.994, 0.018, 0.566, 0.022)
  }
  for (const s of [-1, 1]) {
    b.pot(steel, s * 0.114, 1.252, -2.984, 0.021, 0.638, 1, metal)
    for (const y of [1.02, 1.48]) b.rod(steel, [s * 0.114, y, -3.16], [s * 0.114, y, -2.984], 0.014, metal)
  }
  b.box(0x362928, 0, 0.032, 0.17, width, 0.064, 6.66)
  for (let j = 0; j < 52; j++)
    b.box([0x996342, 0xa26b47, 0x89573e][j % 3], (j - 25.5) * 0.165, 0.076, 0.17, 0.157, 0.03, 6.66, wood)
  for (const side of [-1, 1]) {
    // Two aisles from the double doors to the tables. Keep the
    // cantilever posts and feet outside the chair backs.
    table(b, ao, side * 2.91, -1.21)
    table(b, ao, side * 1.61, 1.43)
    parasol(b, side * 2.59, 1.43, side)
    if (side > 0) ao.add(side * 2.59, 1.43, 1.516, 1.545, 0.27)
    ao.add(side * 3.71, 1.43, 0.48, 0.481, 0.75)
  }
}
