import * as T from 'three'
import { arcadeArt, campaign } from './prizeArt.ts'
import { type Store, type Batch, type V, light, metal, satin, enamel } from './mesh.ts'
import { gameDoor } from '../nishiike.ts'

// Four faces on the original 1.54 x 2.93 m island. Cabinet controls must
// stay behind that outline even when the player brushes past a corner.
const top = new T.SphereGeometry(1, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2)
const bottom = new T.SphereGeometry(1, 8, 3, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
const pocketTop = new T.SphereGeometry(1, 7, 2, 0, Math.PI * 2, 0, Math.PI / 2)
const pocketBottom = new T.SphereGeometry(1, 7, 2, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
const milk = 0xf5f0eb,
  ink = 0x292634,
  steel = 0xc8c4cf,
  red = 0xdb1534
const colours = [0xffcf45, 0xfb6488, 0x5fbef2, 0x68deb7]
export function capsuleIsland(s: Store) {
  const { base, goods, small } = s
  const z = -4.03
  base.box(ink, gameDoor, 0.113, z, 1.407, 0.216, 2.723)
  base.box(red, gameDoor, 1.089, z, 1.02, 1.743, 2.403, satin)
  base.box(ink, gameDoor, 1.991, z, 1.475, 0.079, 2.816, metal)
  base.box(red, gameDoor, 2.15, z, 1.486, 0.252, 2.823, satin)
  for (const side of [-1, 1]) {
    for (const u of [-0.692, 0.692])
      base.box(red, gameDoor + u, 1.093, z + 1.259 * side, 0.08, 1.759, 0.297, satin)
    const yaw = side > 0 ? 0 : Math.PI
    base.sign(arcadeArt.capsule, gameDoor, 2.152, z + side * 1.414, 1.33, 0.212, yaw)
    base.box(0xffe8cd, gameDoor, 2.012, z + side * 1.425, 1.436, 0.029, 0.02, light)
    base.sign(arcadeArt.capsule, gameDoor + 0.746 * side, 2.149, z, 1.856, 0.211, (side * Math.PI) / 2)
  }
  for (let face = 0; face < 4; face++) {
    const yaw = face * Math.PI * 0.5
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw)
    const end = !(face % 2)
    const cells = end ? 2 : 4
    const pitch = end ? 0.639 : 0.578
    const depth = end ? 1.461 : 0.766
    for (let i = 0; i < cells; i++) {
      const lane = (i - (cells - 1) * 0.5) * pitch
      // All dimensions below are measured back from the walkway boundary.
      const at = (u: number, y: number, d: number): V => [
        gameDoor + (lane + u) * cos + (depth - d) * sin,
        y,
        z - (lane + u) * sin + (depth - d) * cos,
      ]
      const panel = (
        b: Batch,
        c: number,
        u: number,
        y: number,
        d: number,
        w: number,
        h: number,
        t: number,
        k = 0,
        turn = 0,
      ) => b.box(c, ...at(u, y, d), w, h, t, k, yaw, 0, turn)
      const index = (face + i) % 4
      const tint = colours[index]
      const width = pitch - 0.013
      panel(base, milk, 0, 1.088, 0.222, width, 1.737, 0.103, satin)
      panel(base, ink, 0, 0.313, 0.139, width, 0.19, 0.213)
      panel(base, 0x555363, 0, 0.319, 0.032, width - 0.031, 0.12, 0.016, metal)
      for (let j = -2; j <= 2; j++) panel(small, ink, j * 0.066, 0.319, 0.022, 0.028, 0.075, 0.008)
      for (let r = 0; r < 2; r++) {
        const h = 0.41 + r * 0.77
        for (const side of [-1, 1])
          panel(
            base,
            milk,
            side * (width * 0.5 - 0.018),
            h + 0.384,
            0.129,
            0.036,
            0.763,
            0.201,
            satin,
          )
        panel(base, milk, 0, h + 0.138, 0.125, width - 0.011, 0.273, 0.203, satin)
        panel(base, tint, 0, h + 0.287, 0.122, width - 0.01, 0.044, 0.22, satin)
        panel(base, milk, 0, h + 0.742, 0.129, width - 0.054, 0.047, 0.191, satin)
        panel(goods, 0xffeff9, 0, h + 0.709, 0.068, width - 0.088, 0.015, 0.058, light)
        // Coin slot, turn dial, handle and hinged collection door.
        panel(goods, ink, -0.16, h + 0.133, 0.025, 0.12, 0.174, 0.023)
        panel(small, steel, -0.16, h + 0.17, 0.011, 0.094, 0.066, 0.009, metal)
        panel(small, ink, -0.16, h + 0.17, 0.005, 0.066, 0.016, 0.006)
        panel(goods, ink, 0.155, h + 0.131, 0.022, 0.153, 0.147, 0.024)
        panel(small, 0x494453, 0.155, h + 0.117, 0.009, 0.131, 0.08, 0.007, metal)
        panel(small, steel, 0.155, h + 0.17, 0.007, 0.136, 0.014, 0.009, metal)
        goods.rod(
          tint,
          at(-0.006, h + 0.142, 0.046),
          at(-0.006, h + 0.142, 0.012),
          0.09,
          satin,
          s.world.mobile ? 9 : 14,
        )
        panel(
          small,
          milk,
          -0.006,
          h + 0.142,
          0.008,
          0.137,
          0.048,
          0.015,
          satin,
          0.2 + ((i * 2 + r + face) % 4) * 0.369,
        )
        panel(base, ink, 0, h + 0.507, 0.181, width - 0.058, 0.43, 0.024)
        base.sign(campaign(index + r), ...at(0, h + 0.589, 0.167), width - 0.08, 0.231, yaw)
        s.casePane(...at(0, h + 0.514, 0.027), width - 0.055, 0.43, yaw)
        const count = end ? 6 : 5
        // Mixed stock, with each capsule in the top layer supported by
        // two underneath. Identical layout on phone and PC.
        const lot=(3*i+2*face+r+1)%5
        const sold=lot===0? 2 : lot<3?1:0
        const start=face%2?sold:0
        const stop=start+count-sold
        const stack=[0,0,1,2,count-1][lot]
        for (let a = start; a < stop; a++) {
          // Each ball has two differently coloured halves around a tipped seam.
          for (let row = 0; row < 2; row++) {
            if(row&&(a===stop-1||a-start>=stack)) continue
            const point = at(
              (a - (count - 1 - row) * 0.5) * 0.085,
              h + 0.351 + 0.073 * row,
              0.087 + 0.022 * s.random(),
            )
            const rot: V = [(s.random() - 0.5) * 1.5, yaw, (s.random() - 0.5) * 2.8]
            const scale: V = [0.042, 0.042, 0.042]
            goods.add(
              goods.mobile ? pocketTop : top,
              (a + r + i) % 3 ? milk : colours[(a + 3) % 4],
              point,
              scale,
              enamel,
              rot,
            )
            goods.add(
              goods.mobile ? pocketBottom : bottom,
              colours[(a + i + row + face) % 4],
              point,
              scale,
              satin,
              rot,
            )
          }
        }
      }
    }
  }
}
