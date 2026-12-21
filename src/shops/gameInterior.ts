import * as T from 'three'
import { Batch, light, metal } from './mesh.ts'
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
  mat: T.Material,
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
  const shine = new Batch(0, w.mobile),
    details = new Batch(0, w.mobile)
  const colors = [0xef3972, 0x26cee2, 0xffaa19, 0x9971fb]
  const pane = new T.PlaneGeometry()
  for (const [i, x] of aisles.entries())
    for (const [j, d] of rows.entries()) {
      const side = i ? -1 : 1,
        yaw = (side * Math.PI) / 2,
        rgb = colors[(j + i) % 4]
      const face = (
        color: number,
        y: number,
        z: number,
        width: number,
        height: number,
        depth: number,
        kind = 0,
        at = d,
      ) => box(color, x + z * side, y, at, depth, height, width, kind)
      face(white, 0.333, 0, 1.704, 0.661, 1.3)
      face(black, 0.092, 0.02, 1.73, 0.172, 1.32)
      face(rgb, 0.628, 0.632, 1.695, 0.098, 0.082, light)
      face(0x76698b, 1.4, -0.619, 1.697, 1.62, 0.066)
      face(white, 0.805, 0.06, 1.682, 0.35, 1.194)
      face(0xffeaf9, 0.98, 0.05, 1.666, 0.02, 1.09, light)
      face(white, 2.185, 0, 1.71, 0.316, 1.32)
      face(rgb, 2.294, 0.663, 1.71, 0.062, 0.045, light)
      face(black, 0.781, 0.655, 1.24, 0.213, 0.34)
      // Stainless control deck, coin slots, return levers and prize hatches.
      face(0xb8b9cb, 0.89, 0.693, 1.245, 0.019, 0.292, metal)
      face(0x273145, 0.36, 0.66, 0.53, 0.37, 0.05, 0, d - 0.51)
      face(0x565566, 0.32, 0.69, 0.464, 0.225, 0.018, 0, d - 0.51)
      face(0xa7a5b1, 0.419, 0.709, 0.394, 0.032, 0.022, metal, d - 0.51)
      face(0x454456, 0.385, 0.662, 0.214, 0.373, 0.05, metal, d + 0.59)
      face(0x191719, 0.46, 0.694, 0.151, 0.038, 0.016, 0, d + 0.59)
      face(0xebb337, 0.319, 0.706, 0.072, 0.061, 0.041, 0, d + 0.59)
      face(0x121520, 0.916, 0.654, 0.195, 0.07, 0.189, 0, d + 0.486)
      face(0x0ccfb1, 0.951, 0.654, 0.109, 0.015, 0.094, light, d + 0.486)
      for (const t of [-0.81, 0.81]) {
        face(white, 1.39, 0.6, 0.093, 1.52, 0.09, 0, d + t)
        face(rgb, 1.39, 0.65, 0.048, 1.48, 0.02, light, d + t)
        face(white, 1.428, 0, 0.045, 1.43, 1.24, 0, d + t)
      }
      b.sign(art.ribbon[17], x + 0.672 * side, 2.125, d, 1.47, 0.21, yaw)
      b.sign(art.ribbon[18], x + 0.659 * side, 0.37, d, 0.739, 0.217, yaw)
      b.sign(art.poster[(i + j) % 4], x - 0.558 * side, 1.616, d, 1.48, 0.78, yaw)
      for (const s of [-1, 1]) {
        b.pot(black, x + 0.687 * side, 0.905, d + s * 0.246, 0.081, 0.017)
        b.pot(
          s < 0 ? 0xf80e49 : 0x80eeff,
          x + 0.687 * side,
          0.93,
          d + s * 0.246,
          0.063,
          0.045,
          1,
          light,
        )
      }
      shine.add(pane, 0xffffff, [x + 0.62 * side, 1.51, d], [1.59, 1.08, 1], 0, [0, yaw, 0])
      for (let q = 0; q < 6; q++) {
        const u = x + (q < 3 ? 0.224 : -0.212) * side,
          z = d + ((q % 3) - 1) * 0.46,
          y = q < 3 ? 1.156 : 1.271
        const coat = [0xffc983, 0xffbacc, 0x98dbfb, 0xffebad][(i + j) % 4]
        details.oval(coat, u, y, z, 0.182, 0.18, 0.209, 0, 0, 0, true)
        for (const f of [-1, 1]) {
          details.oval(
            coat,
            u,
            y + 0.145,
            z + f * 0.134,
            0.067,
            (i + j) % 4 === 2 ? 0.13 : 0.073,
            0.068,
          )
          details.oval(black, u + 0.158 * side, y + 0.021, z + f * 0.069, 0.023, 0.025, 0.022)
        }
        details.oval(white, u + 0.17 * side, y - 0.022, z, 0.031, 0.043, 0.065)
        details.oval(black, u + 0.201 * side, y - 0.009, z, 0.013, 0.018, 0.019)
      }
      if (i || j !== 1) {
        face(0x757880, 1.954, 0.026, 0.039, 0.266, 0.04, metal)
        face(white, 1.814, 0.026, 0.206, 0.133, 0.192)
        for (const f of [-1, 1])
          b.rod(0xaba9a6, [x, 1.777, d], [x, 1.596, d + f * 0.151], 0.022, metal)
      }
    }
  // Double-sided prize island. Leave a full circuit around both ends.
  box(red, gameDoor, 0.556, -4.03, 1.5, 1.11, 2.91)
  box(white, gameDoor, 1.638, -4.03, 1.51, 1.102, 2.91)
  for (const s of [-1, 1]) {
    box(black, gameDoor, 1.536, -4.03 + s * 1.46, 1.293, 1.716, 0.05)
    b.sign(
      art.poster[s === 1 ? 2 : 3],
      gameDoor,
      1.592,
      -4.03 + s * 1.492,
      1.227,
      1.145,
      s === 1 ? 0 : Math.PI,
    )
    box(0xffd83b, gameDoor, 2.389, -4.03 + s * 1.405, 1.47, 0.328, 0.109)
    b.sign(art.ribbon[21], gameDoor, 2.395, -4.03 + s * 1.468, 1.42, 0.27, s === 1 ? 0 : Math.PI)
    for (let i = 0; i < 4; i++) {
      const d = -5.076 + 0.696 * i
      box(black, gameDoor + s * 0.76, 1.283, d, 0.058, 1.22, 0.55)
      b.sign(art.poster[i], gameDoor + s * 0.795, 1.475, d, 0.508, 0.691, (s * Math.PI) / 2)
      b.pot(white, gameDoor + s * 0.8, 0.96, d, 0.084, 0.074)
      box(white, gameDoor + s * 0.772, 0.54, d, 0.06, 0.24, 0.407)
    }
  }
  const detail = details.mesh(mat),
    glazing = shine.mesh(
      new T.MeshBasicMaterial({
        color: 0x90ddff,
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
      }),
    )
  group.add(detail, glazing)
  const arm = new Batch(0, w.mobile)
  arm.pot(0x696671, 0, 0.343, 0, 0.029, 0.69, 1, metal)
  arm.pot(white, 0, 0, 0, 0.132, 0.135)
  arm.pot(0xff1155, 0, -0.034, 0, 0.14, 0.04, 1, light)
  for (const f of [-1, 1]) {
    arm.rod(0xaab5bf, [0, -0.048, 0], [0, -0.122, f * 0.178], 0.026, metal)
    arm.rod(0xc0cacf, [0, -0.122, f * 0.178], [0, -0.254, f * 0.114], 0.026, metal)
  }
  const grab = arm.mesh(mat)
  grab.name = 'prize/claw'
  group.add(grab)
  return (seconds: number) => {
    const d = Math.hypot(w.walker.x - group.position.x, w.walker.z - group.position.z)
    glazing.visible = detail.visible = grab.visible = d < 37
    const phase = seconds % 7
    grab.position.set(
      aisles[0] + 0.22,
      1.85 - 0.294 * Math.max(0, 1 - Math.abs(phase - 3.4) / 1.1),
      rows[1] - 0.45 + 0.45 * Math.min(1, phase * 0.6, (7 - phase) * 0.65),
    )
  }
}
