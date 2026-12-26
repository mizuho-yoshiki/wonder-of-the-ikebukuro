import * as T from 'three'
import { shutterPassable, atGameDoor, entryHalfGap, gameDoor, gameEntries, local } from '../nishiike.ts'
import { type Store, fabric, satin, metal, light, backlit } from './mesh.ts'
import { arcadeArt as art } from './prizeArt.ts'
import type { World } from '../world.ts'

const ink = 0x211c23,
  dark = 0x222022,
  anodised = 0x423433,
  brass = 0xc89a62,
  steel = 0xc3b5a4

function leaf(s: Store, x: number, z: number, width: number, moving: boolean) {
  const { base: b } = s
  const centre = 1.102
  const edge = moving ? 0.028 : 0.048
  for (const sign of [-1, 1]) {
    b.box(dark, x + sign * (width / 2 - edge / 2), centre, z, edge, 2.197, 0.049, metal)
    b.box(anodised, x + sign * (width / 2 - 0.005), centre, z + 0.026, 0.007, 2.162, 0.012, metal)
    b.box(dark, x, centre + sign * 1.039, z, width, 0.115, 0.049, metal)
    b.box(0xab9877, x, centre + sign * 1.01, z + 0.025, width - 0.015, 0.009, 0.007, metal)
  }
  s.pane(x, centre, z, width - 0.026, 2.02)
  b.box(0xc61828, x, 1.084, z, width - 0.022, 0.114, 0.009, satin)
  for (const f of [-1, 1])
    b.sign(art.red, x, 1.084, z + 0.006 * f, width - 0.041, 0.106, f < 0 ? Math.PI : 0)
  if (moving) {
    for (const y of [0.094, 2.118]) b.box(0x54494c, x, y, z + 0.027, 0.08, 0.02, 0.006, metal)
    b.box(0xb1ae9d, x, 1.244, z + 0.007, 0.101, 0.047, 0.007, metal)
  }
}

export function entrance(s: Store) {
  const { base: b, goods: g, small: f } = s
  // Backlit mosaic column, metal jambs and low protected kick plates.
  b.box(dark, gameDoor, 1.47, -0.018, 0.862, 2.953, 0.39, satin)
  b.box(brass, gameDoor, 1.51, 0.19, 0.824, 2.881, 0.034, metal)
  for (const y of [0.833, 2.22]) b.sign(art.pier, gameDoor, y, 0.209, 0.746, 1.387, 0, 0, backlit)
  b.box(0x6a5748, gameDoor, 0.081, 0.149, 0.886, 0.16, 0.153, metal)
  for (const sign of [-1, 1]) {
    const side = gameDoor + sign * 0.393
    b.box(0xffc485, side, 1.53, 0.211, 0.036, 2.783, 0.028, light)
    b.box(brass, side + sign * 0.021, 1.517, 0.224, 0.021, 2.82, 0.038, metal)
    b.box(dark, gameDoor + sign * 4.102, 1.48, -0.012, 0.131, 2.969, 0.389, satin)
  }
  b.box(anodised, gameDoor, 1.37, -0.218, 0.761, 2.733, 0.039, satin)
  b.sign(art.guide, gameDoor, 1.475, -0.242, 0.512, 0.821, Math.PI)
  for (const [i, gate] of gameEntries.entries()) {
    const side = i ? 1 : -1
    b.box(dark, gate, 2.297, 0.005, 3.642, 0.195, 0.249, metal)
    b.box(0x433534, gate, 2.925, 0.017, 3.643, 0.093, 0.233, metal)
    b.box(0x17151a, gate, 2.228, 0.141, 0.27, 0.057, 0.078, satin)
    b.box(0x69e393, gate + side * 0.067, 2.219, 0.182, 0.008, 0.012, 0.006, light)
    // Slim visor and five panes over each bank of doors.
    b.box(dark, gate, 2.85, 0.323, 3.578, 0.092, 0.534, metal)
    b.box(0x322d28, gate, 2.782, 0.576, 3.578, 0.134, 0.041, satin)
    g.box(0xffe8bc, gate, 2.799, 0.435, 3.418, 0.017, 0.061, light)
    g.box(brass, gate, 2.848, 0.603, 3.577, 0.014, 0.009, metal)
    g.sign(art.milk, gate, 2.785, 0.599, 0.728, 0.097)
    for (const x of [gate - 1.167, gate + 1.167])
      f.box(steel, x, 2.851, 0.393, 0.028, 0.022, 0.376, metal)
    for (let k = -2; k <= 2; k++) {
      const u = gate + k * 0.721
      b.box(dark, u - 0.366, 2.625, 0.019, 0.064, 0.562, 0.081, metal)
      s.pane(u, 2.623, 0.005, 0.689, 0.514)
    }
    b.box(dark, gate + 1.789, 2.625, 0.019, 0.064, 0.562, 0.081, metal)
    const outer = gate + side * 1.347
    g.box(ink, outer, 1.477, -0.159, 0.534, 0.758, 0.055, satin)
    g.sign(i ? art.promo : art.guide, outer, 1.477, -0.129, 0.517, 0.733)
    g.sign(i ? art.help : art.promo, outer, 1.477, -0.19, 0.504, i ? 0.221 : 0.714, Math.PI)
    for (const dx of [-0.185, 0.185])
      f.box(0x807b68, outer + dx, 2.034, -0.157, 0.005, 0.414, 0.009, metal)
    for (const hand of [-1, 1]) {
      leaf(s, gate + hand * 1.34, -0.04, 0.898, false)
      const finish = s.leaf(hand * entryHalfGap, i)
      leaf(s, gate + hand * entryHalfGap * 0.5, 0.044, entryHalfGap, true)
      finish()
    }
    b.box(0x90877b, gate, 0.005, 0.003, 3.566, 0.012, 0.19, metal)
    for (const z of [-0.041, 0.047]) g.box(0x231f23, gate, 0.013, z, 3.551, 0.005, 0.013, metal)
    b.box(0x342c28, gate, 0.006, -0.716, 1.945, 0.015, 1.21, fabric)
    b.box(0x7f1c26, gate, 0.0141, -0.716, 1.906, 0.003, 1.149, fabric)
    b.sign(art.red, gate, 0.016, -0.729, 1.792, 0.284, 0, -Math.PI / 2)
    for (let j = 0; j < 27; j++) {
      const z = -0.211 - j * 0.039
      if (Math.abs(z + 0.729) > 0.18) f.box(0x98333a, gate, 0.0163, z, 1.875, 0.002, 0.008, fabric)
    }
  }
}

export function doorMotion(s: Store, w: World, base: T.Mesh, glass: T.Mesh) {
  const sensors = gameEntries.map((gate, i) => {
    const slide = s.slider(base, glass, i)
    let was: number | undefined
    let hold = 0
    return (u: number, d: number, dt: number) => {
      const approach = atGameDoor(gate, u, d) || w.gameApproach[i]
      hold = approach ? 0.668 : Math.max(0, hold - dt)
      const target = hold > 0 && w.gameShutter < shutterPassable ? 1 : 0
      // Reach full travel before a fast walker reaches the track, including
      // after a map jump or a long frame. Slow closing holds for a companion.
      const safety = approach ? 1 - T.MathUtils.smoothstep(Math.abs(d), 0.544, 1.406) : 0
      const progress =
        was === undefined || w.business.comparing
          ? target
          : Math.max(target * safety, was + T.MathUtils.clamp(target - was, -1.41 * dt, 2.39 * dt))
      slide(T.MathUtils.smoothstep(progress, 0, 1))
      was = progress
      return progress
    }
  })
  return (dt: number) => {
    const [u, d] = local(w.walker.x, w.walker.z)
    for (const [i, move] of sensors.entries()) base.userData['entry' + i] = move(u, d, dt)
  }
}
