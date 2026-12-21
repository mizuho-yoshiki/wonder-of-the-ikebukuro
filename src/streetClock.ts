import * as T from 'three'
import type { World } from './world'
import { atDial, clockBollards, timepiece, dialYaw } from './clockWalk.ts'
import { finish } from './fixtures.ts'
import { elevation } from './pavement.ts'
import { Batch, light, metal } from './shops/mesh.ts'

// All four faces share one small canvas. Only redraw when the displayed
// minute changes, including when the user winds the city clock backwards.
export function hands(minute: number) {
  const m = Math.floor(minute)
  return [((m % 720) * Math.PI) / 360, ((m % 60) * Math.PI) / 30]
}
function dial(w: World) {
  const sheet = document.createElement('canvas')
  const scale = w.mobile ? 1 : 2
  sheet.width = 512 * scale
  sheet.height = 256 * scale
  const c = sheet.getContext('2d')!
  c.scale(scale, scale)
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 512, 256)
  c.fillStyle = '#191b22'
  c.fillRect(0, 0, 232, 108)
  c.fillStyle = '#f3f4fa'
  c.font = '500 55px sans-serif'
  c.textAlign = 'center'
  c.fillText('Esola', 116, 86)
  c.translate(384, 128)
  let last = -1
  function draw() {
    const m = Math.floor(w.minute)
    if (last === m) return
    last = m
    c.fillStyle = '#dce0e3'
    c.fillRect(-128, -128, 256, 256)
    c.fillStyle = '#1c2433'
    c.font = 'bold 31px Georgia, serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let i = 1; i <= 60; i++) {
      const theta = (i * Math.PI) / 30
      c.save()
      c.rotate(theta)
      c.fillRect(-1.5, -120, 3, i % 5 ? 5 : 11)
      c.restore()
      if (!(i % 5)) c.fillText(String(i / 5), 92 * Math.sin(theta), -92 * Math.cos(theta))
    }
    hands(m).forEach((theta, i) => {
      c.save()
      c.rotate(theta)
      c.fillRect(i ? -4.5 : -7, i ? -82 : -61, i ? 9 : 14, i ? 99 : 77)
      c.restore()
    })
    c.beginPath()
    c.arc(0, 0, 8, 0, Math.PI * 2)
    c.fill()
    tex.needsUpdate = true
  }
  draw()
  w.tick(draw)
  return tex
}

const silver = 0xb8b7ab,
  iron = 0x353a46,
  gold = 0xe7b554
function casework(b: Batch) {
  b.pot(0x484954, 0, 0.065, 0, 0.297, 0.13)
  b.box(iron, 0, 1.68, 0, 0.21, 3.24, 0.22, metal)
  for (const s of [-1, 1]) {
    b.box(silver, s * 0.113, 1.7, 0, 0.024, 3.29, 0.232, metal)
    b.box(0x988059, 0, 1.23, s * 0.116, 0.11, 1.9, 0.012)
    for (let i = 0; i < 9; i++) b.box(gold, 0, 1.84 - i * 0.108, s * 0.126, 0.043, 0.069, 0.012)
    // Splayed stainless yoke and frosted globes
    b.rod(silver, [0, 3.02, 0], [s * 0.525, 3.99, 0], 0.049, metal)
    b.pot(silver, s * 0.525, 4.73, 0, 0.041, 1.51, 1, metal)
    b.pot(iron, s * 0.525, 5.47, 0, 0.064, 0.122, 1.65, metal)
    b.oval(0xfff5db, s * 0.525, 5.69, 0, 0.196, 0.198, 0.196, 0, 0, light, true)
    b.rod(silver, [s * 0.527, 4.22, 0], [s * 0.32, 4.22, 0], 0.031)
  }
  for (const y of [0.395, 0.782]) {
    const hoop = new T.TorusGeometry(0.468, 0.026, 5, b.mobile ? 16 : 26)
    b.add(hoop, silver, [0, y, 0], [1, 1, 1], metal, [Math.PI / 2, 0, 0])
    b.rod(silver, [-0.47, y, 0], [0.47, y, 0], 0.02)
  }
  b.box(0x323342, 0, 4.835, 0, 0.87, 0.87, 0.87, metal)
  for (const y of [4.4, 5.27]) b.box(iron, 0, y, 0, 0.96, 0.052, 0.96, metal)
  for (let i = 0; i < 4; i++) {
    const yaw = (i * Math.PI) / 2
    b.sign(
      [1024, 0, 1024, 1024],
      Math.sin(yaw) * 0.438,
      4.835,
      Math.cos(yaw) * 0.438,
      0.765,
      0.765,
      yaw,
    )
  }
  b.pot(iron, 0, 4.31, 0, 0.03, 0.23)
  b.pot(gold, 0, 4.18, 0, 0.092, 0.125, 0.55, metal)
  b.pot(0xc69740, 0, 4.055, 0, 0.16, 0.16, 0.57, metal)
  b.pot(gold, 0, 3.966, 0, 0.175, 0.035, 1, metal)
  b.oval(0x956523, 0, 3.936, 0, 0.043, 0.053, 0.043)
}

// The planter sits to the right when looking across the street towards
// the gold curtain wall. The photograph does not establish the plant species.
function bed(b: Batch) {
  b.box(0x62625e, 1.58, 0.19, 0, 2.08, 0.38, 0.97)
  b.box(0x979486, 1.58, 0.387, 0, 2.11, 0.052, 1.01)
  b.box(0x473732, 1.58, 0.418, 0, 1.94, 0.027, 0.854)
  for (let j = 0; j < 33; j++) {
    const x = 0.6 + j * 0.061
    b.box(j % 3 === 1 ? 0x8e8d82 : 0x7b7c74, x, 0.21, 0.496, 0.049, 0.305, 0.025)
  }
  b.pot(0xaaa599, 1.43, 1.02, 0, 0.134, 1.29, 0.84)
  b.pot(0xbeb9aa, 1.43, 1.638, 0, 0.15, 0.068)
  // Rough-carved owl on the short plinth
  b.oval(0xaba89e, 1.43, 1.862, 0, 0.154, 0.219, 0.165, 0, 0, 0, true)
  b.oval(0xb5b2a8, 1.43, 2.024, 0.038, 0.179, 0.136, 0.141, 0, 0, 0, true)
  for (const s of [-1, 1]) {
    b.oval(0x898783, 1.43 + s * 0.142, 1.885, 0, 0.049, 0.151, 0.119, s * 0.065)
    b.oval(0xd0cbbc, 1.43 + s * 0.072, 2.029, 0.152, 0.07, 0.068, 0.031)
    b.oval(0x514e46, 1.43 + s * 0.072, 2.029, 0.178, 0.027, 0.03, 0.015)
  }
  b.oval(0x8c8171, 1.43, 1.984, 0.183, 0.026, 0.052, 0.026)
  for (let i = 0; i < 33; i++) {
    const x = 0.69 + (i % 11) * 0.18,
      z = (Math.floor(i / 11) - 1) * 0.285
    const h =
      0.16 + 0.051 * Math.sin(i * 21) + 0.42 * Math.exp(-(((x - 1) / 0.15) ** 2 + (z / 0.22) ** 2))
    b.oval([0x647a34, 0x384d29, 0x60732f, 0x495928][i % 4], x, 0.43 + h * 0.6, z, 0.176, h, 0.22)
    for (let j = 0; j < (b.mobile ? 3 : 6); j++) {
      const a = i * 19 + j * 2.37
      b.oval(
        j % 2 ? 0x819639 : 0x537339,
        x + 0.11 * Math.sin(a),
        0.39 + h * 1.5 + 0.04 * Math.cos(a * 3),
        z + 0.135 * Math.cos(a),
        0.048,
        0.108,
        0.051,
        Math.sin(a) * 0.9,
      )
    }
  }
}

export function streetClock(w: World) {
  const [x, z] = timepiece
  const b = new Batch(0, w.mobile)
  casework(b)
  bed(b)
  // Slim brown light column beyond the stone bird, outside the crossing.
  const mast = 2.965
  b.pot(0x492d30, mast, 3.74, 0, 0.082, 7.56, 0.92, metal)
  for (const y of [0.3, 1.71, 3.76, 5.12, 6.84]) b.pot(0xa48771, mast, y, 0, 0.094, 0.046, 1, metal)
  b.rod(0x422b26, [mast, 5.69, 0], [mast, 5.69, -1.46], 0.051)
  b.rod(0x50393c, [mast, 5.17, 0], [mast, 5.68, -0.77], 0.034)
  b.box(0x37262b, mast, 5.71, -1.54, 0.395, 0.18, 0.91)
  b.box(0xffe2aa, mast, 5.608, -1.54, 0.337, 0.036, 0.78, light)
  w.disc(...atDial(mast), 0.106)
  const texture = dial(w)
  finish(w, b, 'Service wall/Clock', timepiece, dialYaw, elevation(x, z), texture)
  w.disc(x, z, 0.49)
  w.box(...atDial(1.58), 2.11, 1.01, dialYaw)
  const rail = new Batch(0, w.mobile)
  for (const [i, [u, v]] of clockBollards.entries()) {
    const y = elevation(u, v)
    w.disc(u, v, 0.072)
    rail.pot(iron, u, y + 0.44, v, 0.058, 0.91, 1, metal)
    rail.pot(0x7d7c79, u, y + 0.886, v, 0.062, 0.033, 1, metal)
    // Only the stretch between the crossing apron and planter is open.
    if (i < 2) continue
    const [a, c] = clockBollards[i - 1]
    w.box((a + u) / 2, (c + v) / 2, Math.hypot(u - a, v - c), 0.05, Math.atan2(c - v, u - a))
    const curve = (t: number): [number, number, number] => [
      a + (u - a) * t,
      y + 0.765 - 1.09 * t * (1 - t),
      c + (v - c) * t,
    ]
    for (let j = 0; j < 8; j++) rail.rod(silver, curve(j / 8), curve((j + 1) / 8), 0.011, metal)
  }
  // West elevation above the lower adjoining roof (PLATEAU 24c06550).
  // Letter heights and spacings inferred from Toshima photograph 045.
  for (const [y, width] of [
    [11.42, 5.22],
    [39.03, 4.72],
  ]) {
    rail.box(0x232733, 45.56, y, 44.95, 0.37, width * 0.49, width, metal, -0.099)
    rail.sign([0, 0, 928, 430], 45.36, y, 44.97, width, width * 0.46, -Math.PI * 0.5 - 0.099)
    for (const side of [-1, 1])
      rail.rod(iron, [45.56, y, 44.95 + side * 1.94], [47.61, y - 0.8, 44.95 + side * 1.94], 0.052)
  }
  finish(w, rail, 'Service wall/Clock chain', [0, 0], 0, 0, texture)
}
