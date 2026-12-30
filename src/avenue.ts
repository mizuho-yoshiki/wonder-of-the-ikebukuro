import * as T from 'three'
import { hopeBounds } from './owlSites.ts'
import { boothGlass, decorateHope, hopeMarks } from './owlWalk.ts'
import { finish } from './fixtures.ts'
import { elevation } from './pavement.ts'
import { Batch, metal, light } from './shops/mesh.ts'
import type { World } from './world'
import { stairBounds, cheek, sill, stepRise, stepRun, type AvenueStair } from './avenuePlan.ts'

// Ikebukuro west exit. Red return panels seen on the 2011 street walk,
// white overhead panels with black exit number on the more recent view.
// Redrawn lettering, not a copy of the photographs. Keep Batch.blank clear.
const signs = new WeakMap<World, T.CanvasTexture>()
function directory(w: World) {
  const cached = signs.get(w)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = w.mobile ? 1024 : 2048
  canvas.height = canvas.width / 2
  const g = canvas.getContext('2d')!
  if (w.mobile) g.scale(0.5, 0.5)
  g.fillStyle = '#fff'
  g.fillRect(0, 0, 2048, 1024)
  g.textBaseline = 'middle'
  for (let i = 0; i < 5; i++) {
    const y = i * 192 + 6
    if (i >= 2) {
      // Red Hope Center blades on exits 10 to 12.
      // Keep each number legible at the top right in the game.
      g.textAlign = 'center'
      g.fillStyle = '#a33327'
      g.fillRect(4, y, 868, 182)
      g.fillStyle = '#ffe7ce'
      g.font = '40px serif'
      g.fillText('TOBU', 431, y + 47)
      g.font = '70px serif'
      g.fillText('HOPE CENTER', 431, y + 119, 700)
      g.fillStyle = '#262722'
      g.fillRect(787, y + 6, 79, 68)
      g.fillStyle = '#fffaf0'
      g.font = 'bold 46px sans-serif'
      g.fillText(String(i + 8), 826, y + 40)
      continue
    }
    g.fillStyle = '#eeeae0'
    g.fillRect(4, y, 868, 182)
    g.fillStyle = '#191d21'
    g.fillRect(51, y + 23, 121, 134)
    g.fillStyle = '#fffdf4'
    g.beginPath()
    g.roundRect(74, y + 41, 75, 80, 12)
    g.fill()
    g.fillStyle = '#181b1d'
    g.fillRect(82, y + 57, 59, 33)
    g.fillRect(102, y + 47, 19, 5)
    for (const sign of [-1, 1]) {
      g.beginPath()
      g.arc(111 + sign * 21, y + 106, 6, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = '#fffff4'
      g.lineWidth = 6
      g.beginPath()
      g.moveTo(111 + sign * 23, y + 119)
      g.lineTo(111 + sign * 38, y + 138)
      g.stroke()
    }
    g.fillRect(735, y + 17, 107, 88)
    g.textAlign = 'left'
    g.font = 'bold 79px sans-serif'
    g.fillText('池袋駅', 201, y + 63)
    g.font = 'bold 44px sans-serif'
    g.fillText('Ikebukuro Sta.', 203, y + 133)
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = 'bold 67px sans-serif'
    g.fillText(String(8 + i), 788, y + 64)
  }
  g.fillStyle = '#ae3c20'
  g.fillRect(1135, 0, 910, 374)
  g.fillStyle = '#ffecd2'
  g.font = '60px serif'
  g.fillText('TOBU', 1590, 98)
  g.font = 'bold 91px serif'
  g.fillText('HOPE CENTER', 1590, 226, 830)
  g.fillStyle = '#e9e7db'
  g.fillRect(1135, 398, 910, 234)
  g.fillStyle = '#343739'
  g.font = 'bold 50px sans-serif'
  g.fillText('↓　池袋駅　 地下通路', 1590, 465)
  g.font = '38px sans-serif'
  g.fillText('Ikebukuro Sta.   /   Underground', 1590, 555)
  hopeMarks(g)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  signs.set(w, tex)
  return tex
}

const frame = 0x6f716c,
  steel = 0xb5b9b7
// X across the stair, -Z down the flight. The stair is seen from the
// sidewalk only. It does not give access to the station concourse yet.
export function avenueFlight(b: Batch, gate: AvenueStair, top: number) {
  const { run, width, code } = gate
  const box = b.box.bind(b)
  const l = run - 0.26,
    outside = width / 2,
    clear = outside - cheek,
    lane = clear * 2
  const wallEnd = l - 0.096
  const n = Math.floor((wallEnd - sill - 0.78) / stepRun)
  const end = sill + n * stepRun
  const drop = n * stepRise
  // Flashed concrete roof, downturned lip, expansion joints and light trays.
  box(0xb5b3aa, 0, top - 0.119, -run / 2, width, 0.198, run)
  box(0x8b8980, 0, top - 0.031, -run / 2, width + 0.028, 0.065, run + 0.025, metal)
  box(0xeeeae0, 0, top - 0.199, -run / 2, width - 0.087, 0.069, run - 0.061)
  for (const d of [0.068, run - 0.068]) box(0xe6e1d8, 0, top - 0.143, -d, width - 0.019, 0.162, 0.106)
  for (let i = 1; i < 6; i++) box(0xaaa99f, 0, top - 0.237, (-i * run) / 6, width - 0.19, 0.012, 0.014)
  for (const side of [-1, 1]) {
    const x = side * (clear + 0.082)
    // Concrete cheek with pale ceramic rainscreen outside; tile joints
    // continue below street level instead of exposing a hollow cut-out.
    box(0x999386, x, -1.32, -run / 2, 0.159, 4.66, run - 0.52)
    box(0x817a70, x, 0.104, -run / 2, 0.184, 0.202, run - 0.514)
    const spans = 13,
      span = (run - 0.54) / spans
    for (let i = 0; i < spans; i++) {
      const d = 0.269 + (i + 0.5) * span
      box(i % 5 === 3 ? 0xe1dbc9 : 0xe6e0d3, x, 0.586, -d, 0.188, 0.794, span - 0.009)
      const floor = Math.min(drop, Math.max(0, ((d - sill) * stepRise) / stepRun))
      box(0xc4bca5, x, -floor / 2 - 0.084, -d, 0.18, 0.496 + floor, span - 0.009)
    }
    box(0xf3eddd, x, 1.026, -run / 2, 0.239, 0.08, run - 0.458)
    box(0x6e6759, x, 0.968, -run / 2, 0.194, 0.026, run - 0.479, metal)
    for (const d of [0.367, run / 2, run - 0.367]) {
      box(0xece7db, x, (top + 0.82) / 2, -d, 0.144, top - 1.266, 0.159)
      box(0xb8b5a7, x, 1.159, -d, 0.179, 0.185, 0.192, metal)
      box(0xdcd8cc, x, top - 0.299, -d, 0.201, 0.14, 0.218)
    }
    for (const d of [1.78, run / 2, run - 1.61]) {
      box(frame, x * 0.58, top - 0.253, -d, 0.14, 0.037, 1.27)
      box(0xfff6dc, x * 0.58, top - 0.282, -d, 0.107, 0.032, 1.188, light)
    }
    // The rail follows the nosings, returns to the wall at each end.
    const rail = side * (clear - 0.099),
      anchor = side * (clear + 0.012)
    for (const h of [0.727, 0.936]) {
      const pipe = (x0: number, d0: number, y0: number, x1: number, d1: number, y1: number) =>
        b.rod(steel, [x0, y0, -d0], [x1, y1, -d1], 0.019, metal, 8)
      pipe(anchor, 0.31, h, rail, 0.31, h)
      pipe(rail, 0.31, h, rail, sill, h)
      pipe(rail, sill, h, rail, end, h - drop)
      pipe(rail, end, h - drop, rail, end + 0.33, h - drop)
      pipe(rail, end + 0.33, h - drop, anchor, end + 0.33, h - drop)
      for (let i = 2; i < n; i += 4)
        pipe(
          rail,
          sill + i * stepRun,
          h - stepRise * i,
          anchor,
          sill + i * stepRun,
          h - stepRise * i - 0.05,
        )
    }
  }
  // Three strips cast into the sill. The approach is flush with the walk.
  box(0x9d9c98, 0, 0.009, -(sill + 0.24) / 2, lane, 0.025, sill - 0.24)
  for (const d of [0.43, 0.473, 0.516]) box(0x575956, 0, 0.024, -d, lane - 0.067, 0.01, 0.019)
  for (let i = 0; i < n; i++) {
    const d = sill + i * stepRun,
      y = -(i + 1) * stepRise
    box(i < 7 ? 0x92918b : 0x767874, 0, y - 0.037, -d - stepRun / 2, lane, 0.074, stepRun)
    box(0x555551, 0, y + stepRise / 2, -d - 0.022, lane, stepRise + (i ? 0 : 0.014), 0.046)
    box(0xbfbbaa, 0, y + 0.003, -d - stepRun + 0.024, lane - 0.038, 0.009, 0.046, metal)
    box(0x343431, 0, y + 0.008, -d - stepRun + 0.039, lane - 0.042, 0.005, 0.011)
  }
  box(0x434445, 0, -drop - 0.071, -(wallEnd + end) / 2, lane, 0.142, wallEnd - end + 0.09)
  // Continue the landing a short distance beneath the pavement. A low
  // soffit hides its end from eye height, so the lamp has a housing and
  // reveals two short returns instead of shining on a flat black plane.
  const recess = wallEnd + 2.26
  box(0x474747, 0, -drop - 0.071, -recess, lane, 0.142, 4.52)
  box(0x676457, 0, -0.368, -recess, lane, 0.674, 4.67)
  box(0x353333, 0, -drop / 2, -recess - 2.236, lane, drop, 0.163)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = s * (clear - 0.006)
      box(
        [0xb8ad95, 0x82786a, 0x676059, 0x57524f, 0x444140][i],
        x,
        -drop / 2,
        -wallEnd - 0.454 - i * 0.904,
        0.083,
        drop - 0.012,
        0.915,
      )
    }
    box(frame, s * (clear - 0.067), -0.584, -recess, 0.068, 0.225, 4.47, metal)
  }
  box(0xe8decb, 0, 0.506, -wallEnd, lane + 0.26, 1.063, 0.185)
  const panels = Math.ceil((lane + 0.228) / 0.599),
    panel = (lane + 0.223) / panels
  for (let i = 0; i < panels; i++)
    box(0xded9cd, (i + 0.5 - panels / 2) * panel, 0.589, -wallEnd - 0.095, panel - 0.012, 0.783, 0.016)
  box(0x928778, 0, 0.114, -wallEnd - 0.096, lane + 0.233, 0.197, 0.024)
  box(0xc1bbae, 0, 0.966, -wallEnd - 0.104, lane + 0.282, 0.049, 0.037, metal)
  box(0xf2edde, 0, 1.033, -wallEnd, lane + 0.27, 0.065, 0.256)
  const backWidth = lane - 0.093
  box(frame, 0, 0.182, -wallEnd + 0.118, backWidth + 0.057, 1.508, 0.074, metal)
  if (Number(code) < 10) {
    b.sign([1136, 401, 907, 228], 0, 0.65, -wallEnd + 0.16, backWidth, 0.46)
    b.sign([1136, 1, 908, 373], 0, -0.06, -wallEnd + 0.16, backWidth, 0.885)
  } else {
    box(0x806850, 0, -0.352, -wallEnd + 0.127, backWidth, 0.326, 0.071)
    b.sign([1136, 1, 908, 373], 0, 0.368, -wallEnd + 0.165, backWidth, 1.062)
  }
  box(frame, 0, -0.717, -wallEnd - 0.053, backWidth * 0.682, 0.055, 0.192, metal)
  box(0xfaf2cb, 0, -0.757, -wallEnd - 0.051, backWidth * 0.67, 0.032, 0.144, light)
  // The visible face of the overhead station sign must remain above head height.
  const y = Math.max(2.36, top - 0.691),
    w = Math.min(2.13, lane - 0.157)
  for (const x of [-w * 0.354, w * 0.354])
    box(frame, x, (top + y) * 0.5, -0.882, 0.038, top - y - 0.417, 0.038, metal)
  box(0x565755, 0, y, -0.882, w + 0.043, 0.482, 0.11)
  for (const dir of [1, -1])
    b.sign(
      [5, 7 + 192 * (Number(code) - 8), 865, 180],
      0,
      y,
      -0.882 + dir * 0.057,
      w,
      0.437,
      dir === 1 ? 0 : Math.PI,
    )
}
export function installStair(w: World, gate: AvenueStair) {
  const y = elevation(gate.x, gate.z)
  const b = new Batch(0, w.mobile)
  avenueFlight(b, gate, gate.height - y)
  stairBounds(w, gate)
  decorateHope(b, gate)
  hopeBounds(w, gate)
  const group = finish(w, b, 'Azalea / Ikebukuro ' + gate.code, gate.a, gate.yaw, y, directory(w))
  boothGlass(gate, group)
}
