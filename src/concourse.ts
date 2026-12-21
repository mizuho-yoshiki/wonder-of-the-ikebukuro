import type * as T from 'three'
import type { World } from './world'
import { Batch, metal, tile, light } from './shops/mesh'
import { stair, mid, foot, lower, entry, gateYaw, belt } from './west'
import { flags, poster, panel, guideboard } from './stationArt'

const dark = 0x363635,
  steel = 0xc0c4c2,
  milk = 0xefece1,
  yellow = 0xddae35
const floorTile = 8,
  granite = 9,
  studs = 10

export function concourse(w: World, material: T.Material) {
  const b = new Batch(0, w.mobile),
    box = b.box.bind(b)
  const hit = (x: number, z: number, width: number, depth: number) =>
    w.box(...entry(x, z), width, depth, gateYaw)
  const [ox, oz] = entry(0, 0)
  const mount = (batch: Batch, name: string) => {
    const mesh = batch.mesh(material)
    mesh.name = 'station/' + name
    mesh.position.set(ox, 0.19, oz)
    mesh.rotation.y = gateYaw
    w.scene.add(mesh)
    return mesh
  }
  const { lip, rail, tread, steps, rise, landing } = stair
  const center = 2.64
  const left = 0.18,
    right = 6.91
  const width = right - left,
    cx = (left + right) / 2
  // At the nosing the eye follows the mean tread height, without a 16 cm
  // jump each frame. Scuff strips and joint lines follow the physical steps.
  for (const [d0, h0] of [
    [lip, 0],
    [mid - landing, lower / 2],
  ]) {
    for (let i = 0; i < steps; i++) {
      const d = d0 - i * tread,
        h = h0 - (i + 1) * rise
      box(0xb0aba4, cx, h - 0.15, d - tread / 2, width, 0.3, tread, granite)
      for (const shift of [0.026, 0.063])
        box(dark, cx, h + 0.002, d - tread + shift, width, 0.005, 0.018)
      box(0xc6c3b7, cx, h - 0.015, d - tread, width, 0.029, 0.018, metal)
      for (const u of [1.51, 2.84, 4.17, 5.5])
        box(0x696765, u, h + 0.002, d - 0.154, 0.008, 0.004, 0.307)
    }
  }
  box(0xbebbb4, cx, lower / 2 - 0.104, mid - landing / 2, width, 0.208, landing, floorTile)
  for (const [y, d] of [
    [0, lip + 0.36],
    [lower / 2, mid - 0.28],
    [lower / 2, mid - landing + 0.28],
    [lower, foot - 0.42],
  ]) {
    box(yellow, cx, y + 0.006, d, width, 0.012, 0.301, studs)
  }
  for (const u of [0.35, rail, 6.72]) {
    const nodes = [
      [lip + 0.48, 0],
      [lip, 0],
      [mid, lower / 2],
      [mid - landing, lower / 2],
      [foot, lower],
      [foot - 0.52, lower],
    ]
    hit(u, (lip + foot) / 2, 0.106, lip - foot + 1.05)
    for (let j = 1; j < nodes.length; j++) {
      const [d0, h0] = nodes[j - 1],
        [d1, h1] = nodes[j]
      for (const y of [0.664, 0.908]) {
        b.rod(steel, [u, h0 + y, d0], [u, h1 + y, d1], 0.038, metal)
        b.rod(0xeae5d8, [u, h0 + y + 0.026, d0], [u, h1 + y + 0.026, d1], 0.012)
      }
      const count = Math.ceil((d0 - d1) / 1.17)
      for (let k = 0; k < count; k++) {
        const h = h0 + ((h1 - h0) * k) / count,
          d = d0 + ((d1 - d0) * k) / count
        b.pot(steel, u, h + 0.368, d, 0.032, 1.07, 1, metal)
        b.pot(dark, u, h + 0.009, d, 0.071, 0.024, 1, metal)
      }
    }
    for (const [d, h] of [nodes[0], nodes[5]]) {
      b.pot(steel, u, h + 0.778, d, 0.037, 0.275, 1, metal)
      b.pot(0xe4b544, u, h + 0.864, d, 0.04, 0.06)
    }
  }
  // Continuous escalator on the north side. Moving geometry uses the same
  // speed as the walkway, with end plates hiding the wrap of each step.
  const run = lip - foot,
    slope = -lower / run,
    length = Math.hypot(run, lower),
    tilt = -Math.atan(slope)
  const x = (belt.left + belt.right) / 2,
    z = (lip + foot) / 2
  for (const u of [belt.left, belt.right]) {
    hit(u, z, 0.205, run + 1.39)
    box(steel, u, lower / 2 + 0.23, z, 0.206, 1.06, length, metal, 0, tilt)
    for (const [y, c] of [
      [0.14, 0x434744],
      [0.28, 0x868785],
      [0.77, 0xfaf5e4],
      [0.87, 0x16171c],
    ]) {
      box(c, u, lower / 2 + y, z, 0.226, y === 0.87 ? 0.083 : 0.038, length, 0, 0, tilt)
    }
    for (const [h, d, dir] of [
      [0, lip, 1],
      [lower, foot, -1],
    ]) {
      box(steel, u, h + 0.38, d + dir * 0.29, 0.189, 0.85, 0.66, metal)
      box(0x18181b, u, h + 0.87, d + dir * 0.21, 0.221, 0.084, 0.46)
      let a: [number, number, number] = [u, h + 0.87, d + dir * 0.44]
      for (let j = 1; j <= 9; j++) {
        const t = (j * Math.PI) / 9
        const next: [number, number, number] = [
          u,
          h + 0.57 + 0.3 * Math.cos(t),
          d + dir * (0.44 + 0.3 * Math.sin(t)),
        ]
        b.rod(0x141519, a, next, 0.051)
        a = next
      }
      box(dir < 0 ? 0x2fd762 : 0xef3930, u, h + 0.48, d + dir * 0.63, 0.128, 0.052, 0.04, light)
    }
  }
  const treads = new Batch(0, w.mobile),
    step = run / 27
  for (let i = 0; i < 27; i++) {
    const d = foot + step * i,
      h = lower + step * i * slope
    treads.box(0x535654, x, h - 0.14, d + step / 2, 1.58, 0.28, step)
    treads.box(0xe1ba38, x, h + 0.002, d + 0.015, 1.58, 0.006, 0.027)
    for (const side of [-1, 1])
      treads.box(yellow, x + side * 0.675, h + 0.003, d + step / 2, 0.028, 0.006, step)
  }
  for (const [d, y] of [
    [lip + 0.325, 0],
    [foot - 0.325, lower],
  ]) {
    box(0x777773, x, y - 0.01, d, 1.54, 0.05, 1.28, metal)
    for (let j = -14; j <= 14; j++) box(0x494949, x + j * 0.049, y + 0.016, d, 0.012, 0.003, 1.25)
  }
  const moving = mount(treads, 'escalator')
  w.tick((t) => {
    const shift = (t * belt.speed) % step
    moving.position.set(
      ox + Math.sin(gateYaw) * shift,
      0.19 + shift * slope,
      oz + Math.cos(gateYaw) * shift,
    )
  })
  // Retaining walls close the whole depth of the plaza aperture.
  for (const [u, width] of [
    [-1.993, 0.654],
    [0.071, 0.235],
    [7.161, 0.51],
  ]) {
    const h = u === 0.071 ? 0.18 : 1.08
    box(0xc9c5b7, u, lower / 2 - 1.25, z, width, 2.5 + h, length + 0.06, tile, 0, tilt)
    hit(u, z, width, run)
  }
  for (const [u, dir] of [
    [-1.98, 1],
    [7.13, -1],
  ]) {
    hit(u, z, 0.68, run + 1.01)
    box(0xc4bfb3, u, -0.36, z, 0.68, 8.39, run, tile)
    box(milk, u, 1.93, lip + 0.31, 0.72, 3.87, 0.69, tile)
    box(steel, u, 0.24, lip + 0.31, 0.74, 0.48, 0.74, metal)
    box(0xaba599, u, -0.39, foot, 0.74, 7.97, 0.078, metal)
    for (const y of [0.32, 2.6])
      box(0xfff8e7, u + 0.348 * dir, lower / 2 + y, z, 0.044, 0.082, length, light, 0, tilt)
  }
  // A sloping soffit with light strips leads into a shallow barrel vault.
  box(0xc2bbae, center, 3.81 + lower / 2, z, 9.69, 0.39, length + 0.12, 0, 0, tilt)
  for (let i = -6; i <= 6; i++) {
    const u = center + i * 0.68
    box(
      i === -3 || i === 3 ? 0xe9e8d9 : 0x9e9a90,
      u,
      3.567 + lower / 2,
      z,
      i === -3 || i === 3 ? 0.188 : 0.02,
      0.044,
      length,
      i === -3 || i === 3 ? light : 0,
      0,
      tilt,
    )
  }
  const end = -48
  const span = foot - end,
    middle = (foot + end) / 2
  box(0xccc5b5, center, lower - 0.175, middle, 16.18, 0.35, span + 0.01, floorTile)
  for (const side of [-1, 1]) {
    const u = center + side * 6.13
    box(0xcfcabf, u, lower + 1.75, foot + 0.068, 4.43, 3.58, 0.187, tile)
    box(0xc9c8bc, center + side * 7.98, lower + 1.8, middle, 0.27, 3.68, span, tile)
    box(0x88847f, center + side * 7.79, lower + 0.168, middle, 0.22, 0.34, span, metal)
    // Transverse slat ceiling with fluorescent light wells.
    box(0xc0bba8, center + side * 5.31, lower + 3.55, middle, 5.6, 0.35, span)
    for (let i = 0; i < span / 0.27; i++)
      box(0x928f7f, center + side * 5.32, lower + 3.37, foot - i * 0.27, 5.49, 0.023, 0.022)
    for (const dx of [2.86, 4.91, 7.11])
      for (let i = 0; i < 8; i++) {
        const d = foot - 2 - i * 4.08
        box(0x605f55, center + side * dx, lower + 3.347, d, 0.39, 0.041, 3.85, metal)
        for (const k of [-0.083, 0.083])
          box(0xe7eded, center + side * dx + k, lower + 3.318, d, 0.15, 0.028, 3.79, light)
      }
  }
  // Cove lighting and a return above the stairwell conceal the slab edge.
  for (let i = -9; i <= 9; i++) {
    const u = i * 0.28
    const arch = lower + 3.87 - 0.087 * u * u
    const angle = -Math.atan(0.174 * u)
    box(0xffe2a4, center + u, arch - 0.093, foot - 0.29, 0.311, 0.098, 0.34, light, 0, 0, angle)
    box(0x857563, center + u, arch - 0.166, foot - 0.47, 0.312, 0.044, 0.04, metal, 0, 0, angle)
    box(
      0xfffcf1,
      center + u,
      lower + 4.02 - 0.087 * u * u,
      middle,
      0.307,
      0.26,
      span,
      0,
      0,
      0,
      -Math.atan(0.174 * u),
    )
  }
  for (const side of [-1, 1]) {
    box(0xefefe6, center + side * 2.39, lower + 3.436, middle, 0.057, 0.108, span, light)
    box(0x6d695c, center + side * 2.63, lower + 3.36, middle, 0.074, 0.108, span, metal)
    box(0xffefcf, center + side * 2.55, lower + 3.41, middle, 0.135, 0.13, span, light)
    for (const d of [-18.03, -24.02, -34.05, -41.3]) {
      const u = center + side * 3.43
      hit(u, d, 1.81, 2.21)
      box(0xadaba4, u, lower + 1.71, d, 1.51, 3.53, 2.02)
      box(0xf8f6f0, u, lower + 1.643, d, 1.78, 3.03, 2.17)
      box(steel, u, lower + 0.079, d, 1.83, 0.16, 2.21, metal)
      for (const a of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) {
        const ax = Math.sin(a),
          az = Math.cos(a),
          depth = Math.abs(az) > 0.5 ? 1.086 : 0.891
        const y = lower + 1.55
        for (const [off, width, h, c] of [
          [0.012, 1.32, 2.31, 0xc8c3b9],
          [0.026, 1.282, 2.26, 0xeeeae3],
          [0.043, 1.149, 1.971, 0x242423],
        ]) {
          box(c, u + (depth + off) * ax, y, d + (depth + off) * az, width, h, 0.025, 0, a)
        }
        b.sign(
          poster(d < -31 ? 1 : d < -21 ? 2 : 0),
          u + (depth + 0.062) * ax,
          y,
          d + (depth + 0.062) * az,
          1.084,
          1.88,
          a,
        )
        for (const dx of [-0.787, 0.787])
          box(
            milk,
            u + depth * ax + dx * az,
            lower + 1.61,
            d + depth * az - dx * ax,
            0.092,
            3.144,
            0.127,
            0,
            a,
          )
      }
    }
  }
  // Yellow guidance strip is on the left of the view back to daylight.
  const ux = 4.68
  box(0xd6a647, ux, 0.005, -5.17, 0.339, 0.01, 0.68)
  for (let i = -2; i <= 2; i++) box(0xeab652, ux + i * 0.063, 0.012, -5.17, 0.029, 0.011, 0.68)
  box(yellow, ux, lower + 0.004, middle, 0.334, 0.009, span)
  for (let i = -2; i <= 2; i++) box(0xffcc50, ux + i * 0.063, lower + 0.012, middle, 0.027, 0.011, span)
  for (let i = 0; i < span / 0.32; i++)
    box(0x775424, ux, lower + 0.019, foot - i * 0.32, 0.34, 0.003, 0.007)
  for (const d of [-23.2, -36.4]) {
    const height = lower + 3.094
    b.pot(steel, center, lower + 3.68, d, 0.021, 0.58, 1, metal)
    for (let j = -6; j < 6; j++) {
      const y = (i: number) => lower + 3.857 - 0.006 * i * i
      b.rod(steel, [center + j * 0.28, y(j), d], [center + (j + 1) * 0.28, y(j + 1), d], 0.018, metal)
    }
    box(steel, center, lower + 3.659, d, 3.71, 0.026, 0.037, metal)
    for (const side of [-1, 1]) {
      const x = center + side * 0.831
      b.sign(flags(side === 1 ? 0 : 1), x, height, d - 0.009, 1.55, 1.08, Math.PI)
      b.sign(flags(side === 1 ? 1 : 0), x, height, d + 0.009, 1.55, 1.08)
      box(steel, x, height - 0.559, d, 1.65, 0.028, 0.035, metal)
    }
  }
  for (const side of [-1, 1]) {
    const u = center + side * 7.73
    for (let j = 0; j < 4; j++) {
      const d = foot - 4.06 - j * 8.12
      box(0x313338, u, lower + 1.74, d, 0.12, 3.28, 7.95)
      b.sign(panel(j % 2 ? 4 : 3), u - side * 0.076, lower + 2.88, d, 5.6, 0.74, (-side * Math.PI) / 2)
      for (let i = -3; i <= 3; i++) {
        box(0xffd793, u - side * 0.086, lower + 1.46, d + i, 0.08, 1.93, 0.9, light)
        for (let k = 0; k < 4; k++) {
          box(0x643e28, u - side * 0.17, lower + 0.59 + 0.448 * k, d + i, 0.197, 0.08, 1.01)
          for (let a = -1; a <= 1; a++)
            box(
              [0x924832, 0x345554, 0xebb876, 0x666341][(a + i + 8 + k) % 4],
              u - side * 0.138,
              lower + 0.79 + 0.448 * k,
              d + i + 0.28 * a,
              0.122,
              0.298,
              0.215,
            )
        }
      }
    }
    hit(u, middle, 0.46, span)
  }
  // Keep the continuation visually open beyond the limit of this slice.
  box(0xcac7b9, center, lower + 1.67, end, 16, 4.1, 0.15, tile)
  for (const d of [-30.9, -42.9]) {
    box(dark, center, lower + 2.855, d, 4.6, 0.999, 0.167)
    b.sign(guideboard, center, lower + 2.855, d + 0.089, 4.54, 0.94)
    b.sign(panel(2), center, lower + 2.855, d - 0.089, 4.55, 0.78, Math.PI)
    for (const side of [-1, 1])
      b.pot(steel, center + side * 1.82, lower + 3.558, d, 0.022, 0.732, 1, metal)
  }
  // The pavement is a one-sided plane. Close the last riser and
  // the finish slab so the space beneath the street is never visible.
  box(0x938f87, center, -0.159, lip + 0.08, 9.78, 0.317, 0.16, granite)
  box(0xc0bcb1, cx, -0.014, lip + 0.016, width, 0.028, 0.032, metal)
  const mesh = mount(b, 'west-hall')
  w.tick(() => {
    const active = w.walker.x > 58 && w.walker.z < -44
    mesh.visible = active
    moving.visible = active
  })
}
