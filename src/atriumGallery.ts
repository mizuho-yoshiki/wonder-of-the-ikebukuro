import { type Batch, tile, metal, light, wood } from './shops/mesh.ts'
import { bill } from './fixtures.ts'
import { lobby, bridgePiers } from './atriumLayout.ts'

// Seen from the park doors: white tiled wall and concert balcony ahead,
// honey coloured 2F bridge on the right. No intermediate floor spans a run.
export function gallery(b: Batch) {
  const { left, right, upper, gallery: y, concert: high } = lobby
  const box = b.box.bind(b),
    steel = 0xc4c4bf,
    dark = 0x242127,
    white = 0xc8c8c6,
    honey = 0xd58a50
  function ledge(x0: number, x1: number, z0: number, z1: number, h: number) {
    box(white, (x0 + x1) / 2, h - 0.224, (z0 + z1) / 2, x1 - x0, 0.448, z1 - z0, tile)
  }
  ledge(left.end, 40.8, 3.85, 37.6, y)
  ledge(3.88, left.end, right.end, 37.6, y)
  ledge(upper.end, 40.8, 3.85, 37.6, high)
  // Return above the ticket office. The outer edge stops clear of the right flight.
  ledge(9.17, 14.08, 22.01, right.end, y)
  b.pot(0xb06845, 11.62, y - 0.214, 22.04, 2.53, 0.45, 1, wood, 44)
  for (let j = 0; j < 23; j++) {
    const a = ((j + 0.5) * Math.PI) / 23,
      x = 11.62 + 2.51 * Math.cos(a),
      z = 22.04 - 2.51 * Math.sin(a)
    box(0xa6c2c2, x, y - 0.534, z, 0.343, 0.48, 0.094, metal, Math.PI / 2 + a)
    b.rod(steel, [x, y, z], [x, y + 1, z], 0.018)
    box(steel, x, y + 1, z, 0.348, 0.052, 0.06, metal, Math.PI / 2 + a)
  }
  function rail(
    start: number,
    end: number,
    f: number,
    h: number,
    towardU: boolean,
    colour: number,
  ) {
    const len = end - start
    function part(k: number, t: number, d: number, H: number, width: number, m: number) {
      box(k, towardU ? t : f, H, towardU ? f : t, towardU ? d : 0.13, width, towardU ? 0.13 : d, m)
    }
    part(colour, start + len / 2, len, h - 0.24, 1.76, colour === honey ? wood : tile)
    part(0xffdaa5, start + len / 2, len, h - 1.12, 0.045, light)
    part(steel, start + len / 2, len, h + 1.09, 0.07, metal)
    const n = Math.ceil(len / 1.43)
    for (let i = 0; i <= n; i++) part(steel, start + (i * len) / n, 0.036, h + 0.86, 0.48, metal)
  }
  rail(7.55, 30.9, left.end, y, false, white)
  rail(8.44, 9.17, right.end, y, true, honey)
  rail(14.08, left.end, right.end, y, true, honey)
  rail(22.04, right.end, 14.08, y, false, honey)
  rail(22.04, right.end, 9.17, y, false, honey)
  rail(4, 31.98, upper.end, high, false, white)
  // Stone and glazing around the high-level foyer.
  box(white, 37, 12.55, 20.54, 0.44, 6.31, 33.42, tile)
  box(white, 37, 26.91, 20.54, 0.46, 6.89, 33.42, tile)
  box(white, 20.51, 18.24, 37.74, 33.43, 24.03, 0.47, tile)
  for (const h of [7.94, 20.75]) {
    box(0x20313b, 39, h, 20.5, 0.34, 5.78, 33)
    for (let i = 0; i < 17; i++) {
      const z = 4.52 + i * 1.94
      box(i % 3 === 0 ? 0x4b5053 : 0x37373b, 38.4, h + 0.4, z, 0.13, 3.98, 1.88, metal)
      box(0xffe1bd, 36.22, h + 1.7, z, 0.12, 0.052, 1.34, light)
    }
  }
  for (let i = 0; i < 4; i++) {
    const v = 22.58 + i * 2.42
    b.pot(0x9c3c24, 34.65, high + 2.37, v, 0.217, 4.76, 1, metal, 16)
    b.pot(0x9c3c24, 34.65, high + 4.6, v, 0.59, 0.25, 1.19, metal, 20)
  }
  for (const v of [6.6, 8.76, 10.92, 13.08, 15.24, 17.4, 19.56, 30.22, 32.38]) {
    b.rod(steel, [36.8, 13.65, v], [36.24, 13.65, v], 0.61, metal, 24)
    b.rod(0x393837, [36.23, 13.65, v], [36.18, 13.65, v], 0.452, 0, 24)
  }
  // Long recessed window, wall-mounted prints and the high opening.
  for (const h of [21.65, 25.84]) {
    box(dark, 18, h, 37.42, 21, 0.98, 0.18)
    for (let i = 0; i < 7; i++) box(0x415060, 9 + i * 3, h, 37.32, 2.89, 0.79, 0.08, metal)
  }
  for (const x of [9, 18, 27]) {
    box(0xb5b0a6, x, 13.2, 37.41, 7.5, 4.71, 0.17, metal)
    for (let j = 0; j < 3; j++)
      b.sign(bill((x + j) % 8), x + 2.41 * (j - 1), 13.2, 37.31, 2.39, 4.35, Math.PI)
  }
  // The timber apron follows the glazed facades above the exit.
  for (let i = 0; i < 2; i++) {
    box(
      honey,
      i ? 3.94 : 17.75,
      5.51,
      i ? 17.75 : 3.94,
      i ? 0.13 : 27.64,
      2.06,
      i ? 27.64 : 0.13,
      wood,
    )
    for (let j = 0; j < 17; j++)
      box(
        0x9b5f39,
        i ? 4.012 : 4 + j * 1.69,
        5.51,
        i ? 4 + j * 1.69 : 4.012,
        i ? 0.016 : 0.026,
        2.05,
        i ? 0.026 : 0.016,
      )
  }
  for (const x of bridgePiers) b.pot(dark, x, 3, 31.54, 0.137, 6, 1, metal, 12)
}
