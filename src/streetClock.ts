import * as T from 'three'
import type { World } from './world'
import { atDial, clockBollards, timepiece, dialYaw, dialShrub } from './clockWalk.ts'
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
  sheet.width = 256 * scale
  sheet.height = 256 * scale
  const c = sheet.getContext('2d')!
  c.scale(scale, scale)
  const tex = new T.CanvasTexture(sheet)
  tex.colorSpace = T.SRGBColorSpace
  c.translate(128, 128)
  let last = -1
  function draw() {
    const m = Math.floor(w.minute)
    if (last === m) return
    last = m
    c.fillStyle = '#dce0e3'
    c.fillRect(-128, -128, 256, 256)
    c.fillStyle = '#1c2433'
    c.font = 'bold 33px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let i = 1; i <= 60; i++) {
      const theta = (i * Math.PI) / 30
      c.save()
      c.rotate(theta)
      if (i % 5) c.fillRect(-1.3, -117, 2.6, 5)
      else {
        c.beginPath()
        c.arc(0, -109, 6, 0, Math.PI * 2)
        c.fill()
      }
      c.restore()
      if (!(i % 15)) c.fillText(String(i / 5), 81 * Math.sin(theta), -81 * Math.cos(theta))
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
function dedication(b: Batch, side: number) {
  // Only the four vertical numerals can be read from across the street.
  b.box(0x524836, 0, 1.371, side * 0.118, 0.128, 0.982, 0.016, metal)
  b.box(0x806e50, 0, 1.371, side * 0.127, 0.112, 0.956, 0.009, metal)
  for (const y of [1.334, 1.805]) b.pot(gold, 0, y, side * 0.132, 0.006, 0.011, 1, metal)
  // Cast the date as raised brass so it cannot sample the moving dial.
  for (let i = 0; i < 4; i++) {
    const y = 1.255 - 0.094 * i
    const z = side * 0.133
    for (const j of [-1, 0, 1]) {
      if (j !== 0 || i === 0) b.box(0xe9cc87, 0, y + j * 0.033, z, 0.045, 0.01, 0.007, metal)
    }
    for (const j of [-1, 1]) {
      if (i === 0) b.box(0xe9cc87, j * side * 0.02, y + j * 0.0165, z, 0.01, 0.027, 0.007, metal)
      else b.box(0xe9cc87, j * 0.02, y, z, 0.01, 0.057, 0.007, metal)
    }
  }
}
function casework(b: Batch, faces: Batch) {
  b.pot(0x484954, 0, 0.065, 0, 0.297, 0.13)
  b.box(iron, 0, 1.68, 0, 0.21, 3.24, 0.22, metal)
  for (const s of [-1, 1]) {
    b.box(silver, s * 0.113, 1.7, 0, 0.024, 3.29, 0.232, metal)
    dedication(b, s)
    // Splayed stainless yoke and frosted globes
    b.rod(silver, [0, 3.02, 0], [s * 0.525, 3.99, 0], 0.049, metal)
    b.pot(silver, s * 0.525, 4.73, 0, 0.041, 1.51, 1, metal)
    b.pot(iron, s * 0.525, 5.47, 0, 0.064, 0.122, 1.65, metal)
    b.oval(0xfff5db, s * 0.525, 5.69, 0, 0.196, 0.198, 0.196, 0, 0, light, true)
  }
  for (const y of [0.395, 0.782]) {
    const hoop = new T.TorusGeometry(0.468, 0.026, 5, b.mobile ? 16 : 26)
    b.add(hoop, silver, [0, y, 0], [1, 1, 1], metal, [Math.PI / 2, 0, 0])
    b.rod(silver, [-0.47, y, 0], [0.47, y, 0], 0.02)
  }
  b.box(0x8d9295, 0, 4.835, 0, 0.87, 0.87, 0.87, metal)
  for (const y of [4.4, 5.27]) {
    b.box(iron, 0, y, 0, 0.96, 0.052, 0.96, metal)
    for (const sign of [-1, 1]) {
      b.box(silver, sign * 0.49, y, 0, 0.082, 0.041, 0.091, metal)
      b.pot(iron, sign * 0.525, y, 0, 0.053, 0.073, 1, metal)
    }
  }
  for (let i = 0; i < 4; i++) {
    const yaw = (i * Math.PI) / 2
    faces.sign(
      [0, 0, 2048, 1024],
      Math.sin(yaw) * 0.438,
      4.835,
      Math.cos(yaw) * 0.438,
      0.765,
      0.765,
      yaw,
    )
  }
  // Two bells just below the clock and one set back from them.
  b.rod(silver, [-0.53, 4.22, 0], [0.53, 4.22, 0], 0.033, metal)
  b.rod(silver, [0, 4.22, 0], [0, 4.22, -0.116], 0.026, metal)
  for (const [x, z, y] of [
    [-0.22, 0, 4.15],
    [0.22, 0, 4.15],
    [0, -0.1, 4.01],
  ]) {
    b.pot(iron, x, (y + 4.22) / 2, z, 0.018, 4.22 - y)
    b.pot(gold, x, y - 0.063, z, 0.094, 0.129, 0.66, metal)
    b.pot(0xd79f42, x, y - 0.142, z, 0.126, 0.045, 0.74, metal)
    b.pot(gold, x, y - 0.17, z, 0.133, 0.021, 1, metal)
    b.oval(0x9b6520, x, y - 0.189, z, 0.026, 0.031, 0.026)
  }
}

// The planter sits to the right when looking across the street towards
// the gold curtain wall. The photograph does not establish the plant species.
function bed(b: Batch) {
  b.box(0x62625e, 1.58, 0.19, 0, 2.08, 0.38, 0.97)
  b.box(0x979486, 1.58, 0.387, 0, 2.11, 0.052, 1.01)
  b.box(0x473732, 1.58, 0.418, 0, 1.94, 0.027, 0.854)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 33; j++) {
      const x = 0.6 + j * 0.061
      b.box(j % 3 === 1 ? 0x858579 : 0x76786f, x, 0.187, side * 0.491, 0.052, 0.34, 0.019)
    }
    for (const y of [0.125, 0.242]) b.box(0x50514b, 1.58, y, side * 0.5, 2.03, 0.012, 0.007)
  }
  b.rod(0x69513c, [0.91, 0.427, 0], [0.94, 0.763, -0.022], 0.021)
  for (const [x, y, z] of dialShrub) b.rod(0x69553e, [0.94, 0.747, -0.022], [x, y, z], 0.011)

  // The stone pedestal has a full-height opening between its legs.
  for (const s of [-1, 1]) b.box(0xb7b3a6, 1.43 + s * 0.09, 0.968, 0, 0.088, 1.104, 0.204)
  b.box(0xaaa599, 1.43, 1.55, 0, 0.274, 0.148, 0.22)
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
  // A low dark core under the seasonal sprays in park.ts.
  for (let j = 0; j < 9; j++) {
    for (const k of [-1, 1]) {
      const rise = j === 6 ? 0.076 : 0
      b.oval(
        j % 3 ? 0x46592b : 0x586527,
        0.77 + j * 0.204,
        0.469 + rise,
        0.186 * k,
        0.155,
        0.09 + rise,
        0.158,
        0,
        j,
      )
    }
  }
}

export function streetClock(w: World) {
  const [x, z] = timepiece
  const b = new Batch(0, w.mobile)
  // The clock canvas covers the entire face. It has no neutral white
  // swatch at the shop atlas UV used by boxes, rods and leaves.
  const faces = new Batch(0, w.mobile)
  casework(b, faces)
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
  const base = elevation(x, z)
  finish(w, b, 'Service wall/Clock', timepiece, dialYaw, base, null)
  finish(w, faces, 'Service wall/Dials', timepiece, dialYaw, base, dial(w))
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
  finish(w, rail, 'Service wall/Clock chain', [0, 0], 0, 0, null)
}
