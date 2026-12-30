import * as T from 'three'
import type { World } from './world.ts'
import { Batch, metal, streetLens } from './shops/mesh.ts'
import { elevation } from './pavement.ts'
import { finish } from './fixtures.ts'
import { northBounds, type NorthBay } from './azaleaPlan.ts'

// Fixed wording comes from the 2026 operator map. The street-level
// reference predates the route change. Retain its orange/white pole and
// ribbed canopy and the parenthesised Kokusai Kogyo stop name. One face
// shows sample departures, the reverse the terminal sequence.
const maps = new WeakMap<World, T.CanvasTexture>()
const dark = 0x535558,
  steel = 0xa7aaad,
  edge = 0x7b7f81
// Daytime services from the operator's Ikebukuro → Haneda timetable.
// A fixed streetscape reference, not a live feed or a vehicle schedule.
const hanedaMinutes = [
  '45',
  '15　45',
  '45',
  '30',
  '15',
  '15　45',
  '15',
  '15',
  '15',
  '00',
  '00　30',
  '00　30',
  '15　45',
]
function artwork(w: World) {
  const cached = maps.get(w)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = w.mobile ? 1024 : 2048
  canvas.height = canvas.width / 2
  const g = canvas.getContext('2d')!
  if (w.mobile) g.scale(0.5, 0.5)
  northSigns(g)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  maps.set(w, tex)
  return tex
}

export function northSigns(g: CanvasRenderingContext2D) {
  const orange = '#ce4f22',
    blue = '#283e68',
    ink = '#25272a',
    grey = '#e1e3df',
    cream = '#fffdf8'
  function fill(c: string, x: number, y: number, width: number, h: number) {
    g.fillStyle = c
    g.fillRect(x, y, width, h)
  }
  const line = (t: string, x: number, y: number, h: number, c: string, width: number) => {
    g.font = 'bold ' + h + 'px "Noto Sans CJK JP",sans-serif'
    g.fillStyle = c
    g.fillText(t, x, y, width)
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  fill('#ffffff', 0, 0, 2048, 1024)
  // Two faces, an orange departure panel and the stop guide seen on
  // approach. The lower band stays white at the neutral fitting UV.
  for (const x of [12, 478]) {
    fill(grey, x, 10, 454, 944)
    fill(cream, x + 6, 16, 442, 932)
    fill(orange, x + 8, 18, 438, 178)
    line('羽田空港 行', x + 227, 78, 84, cream, 416)
    line('FOR HANEDA AIRPORT', x + 227, 153, 41, cream, 401)
    // The local-bus notice is subordinate. Never describe the airport
    // service itself as alighting-only. Both carriers use both faces.
    line('（国際興業バス 池袋駅西口降車場）', x + 227, 232, 35, ink, 428)
    fill(blue, x + 10, 269, 434, 80)
    line('池袋駅西口　91', x + 227, 309, 58, cream, 408)
    if (x === 12) {
      fill('#ffed9b', x + 12, 356, 430, 54)
      line('発車時刻　抜粋', x + 227, 381, 39, ink, 400)
      for (const [i, minutes] of hanedaMinutes.entries()) {
        const y = 415 + i * 34
        fill(i % 2 ? '#ece9e1' : cream, x + 12, y, 430, 34)
        fill('#ccd8e3', x + 12, y, 102, 34)
        fill('#7a7b81', x + 12, y + 32, 430, 2)
        line(String(6 + i).padStart(2, '0'), x + 63, y + 16, 29, ink, 92)
        line(minutes, x + 276, y + 16, 31, blue, 273)
      }
    } else {
      line('停留所のご案内', x + 227, 397, 46, blue, 409)
      for (const [i, stop] of [
        '池袋駅西口',
        '第２ターミナル',
        '第１ターミナル',
        '第３ターミナル',
      ].entries()) {
        const y = 457 + i * 108
        fill(i === 0 ? orange : '#f7e6be', x + 18, y, 418, 68)
        line(stop, x + 227, y + 34, 48, i === 0 ? cream : ink, 394)
        if (i !== 3) {
          fill(ink, x + 224, y + 69, 7, 22)
          for (let j = 0; j < 4; j++) fill(ink, x + 207 + 5 * j, y + 86 + 4 * j, 40 - 10 * j, 5)
        }
      }
    }
    fill(orange, x + 13, 869, 428, 5)
    line('東京空港交通・国際興業', x + 227, 908, 36, ink, 409)
  }
  fill(cream, 1042, 9, 991, 172)
  line('91', 1121, 95, 109, ink, 134)
  fill(orange, 1206, 21, 9, 144)
  line('羽田空港 行', 1612, 65, 77, orange, 728)
  line('BUS FOR HANEDA AIRPORT', 1612, 137, 37, ink, 724)
  fill('#186a56', 1042, 211, 991, 164)
  line('池袋駅西口　　降車場', 1538, 291, 72, cream, 941)
  fill(cream, 1043, 402, 971, 478)
  fill('#17634f', 1047, 409, 963, 86)
  line('国 際 興 業 バ ス', 1532, 452, 52, cream, 901)
  line('池袋駅西口', 1532, 578, 119, ink, 899)
  line('Ikebukuro Sta. West Exit', 1532, 675, 51, ink, 901)
  fill('#206657', 1047, 736, 963, 123)
  line('降 車 専 用', 1532, 800, 71, cream, 916)
}

export function northernRoof(b: Batch, s: NorthBay, top: number) {
  const { span, r, uprights, back, drain, airport, post, inset } = s
  const x = span / 2
  // Folded lip, standing seams and narrow transverse slats visible
  // from below. Roof pitch follows the original street survey.
  b.box(0xaeb2b0, x, top - 0.059, 0, span, 0.109, 2 * r, metal)
  for (const d of [-r + 0.026, r - 0.026]) {
    b.box(edge, x, top - 0.112, d, span, 0.193, 0.052, metal)
    b.box(steel, x, top - 0.194, d, 0.995 * span, 0.022, 0.082, metal)
  }
  for (const side of [-1, 1]) {
    const ax = x + (x - 0.04) * side
    b.box(steel, ax, top - 0.121, 0, 0.079, 0.227, 2 * r - 0.078, metal)
    b.sign(
      airport ? [1042, 9, 990, 172] : [1042, 211, 990, 164],
      ax + side * 0.042,
      top - 0.12,
      0,
      1.707,
      0.212,
      (side * Math.PI) / 2,
    )
  }
  const count = Math.round(span / 0.146)
  for (let j = 0; j < count; j++)
    b.box(
      j % 5 === 0 ? 0x848784 : 0x969a98,
      ((j + 0.5) * span) / count,
      top - 0.136,
      0,
      0.056,
      0.054,
      2 * r - 0.144,
      metal,
    )
  for (const u of uprights) {
    b.pot(steel, u, (top - 0.242) / 2 - 0.013, back, 0.088, top - 0.216, 1, metal)
    b.pot(dark, u, 0.061, back, 0.124, 0.163, 1, metal)
    for (const h of [0.142, 1.604, top - 0.473, top - 0.314])
      b.pot(edge, u, h, back, 0.096, 0.049, 1, metal)
    b.box(edge, u, top - 0.221, 0, 0.116, 0.122, 2 * r - 0.19, metal)
    b.rod(steel, [u, top - (airport ? 0.719 : 0.426), back], [u, top - 0.234, -r + 0.411], 0.041, metal)
  }
  b.pot(edge, drain, (top - 0.184) / 2, back, 0.039, top - 0.154, 1, metal)
  for (const h of [0.237, 1.113, top - 0.296])
    b.box(dark, drain - 0.042, h, back, 0.144, 0.037, 0.106, metal)
  for (let i = 1; i < uprights.length; i++) {
    const c = (uprights[i] + uprights[i - 1]) / 2,
      l = uprights[i] - uprights[i - 1] - 0.392
    for (const d of [-0.417, 0.238]) {
      b.box(dark, c, top - 0.205, d, l, 0.079, 0.163, metal)
      b.box(0xfff6dd, c, top - 0.25, d, l - 0.071, 0.019, 0.127, streetLens)
    }
  }
  if (!airport) {
    b.box(dark, post, 1.498, inset, 0.742, 0.423, 0.115, metal)
    b.sign([1043, 402, 971, 478], post, 1.498, inset - 0.06, 0.693, 0.368, Math.PI)
    for (const h of [1.353, 1.635]) b.box(edge, post, h, back - 0.018, 0.322, 0.044, 0.213, metal)
    return
  }
  b.pot(edge, post, 0.094, inset, 0.182, 0.229, 0.842, metal)
  b.pot(steel, post, 1.175, inset, 0.068, 2.094, 1, metal)
  b.box(dark, post, 1.312, inset, 0.174, 1.531, 0.623, metal)
  for (const side of [-1, 1]) {
    b.box(steel, post, 1.302, inset + 0.304 * side, 0.198, 1.569, 0.041, metal)
    b.sign(
      [side < 0 ? 12 : 478, 10, 454, 944],
      post + 0.09 * side,
      1.321,
      inset,
      0.575,
      1.429,
      Math.PI * 0.5 * side,
    )
    b.box(steel, post, 1.302 + 0.766 * side, inset, 0.195, 0.046, 0.662, metal)
  }
  b.box(steel, post, 2.156, inset, 0.139, 0.151, 0.548, metal)
  b.sign([1042, 9, 990, 172], post + 0.073, 2.154, inset, 0.531, 0.108, Math.PI / 2)
}

export function installNorthBay(w: World, s: NorthBay) {
  const b = new Batch(0, w.mobile)
  const floor = elevation(...s.at(s.span / 2, 0))
  northernRoof(b, s, s.height - floor)
  northBounds(w, s)
  finish(
    w,
    b,
    'Service wall/Azalea/' + (s.airport ? '91' : 'arrivals'),
    s.a,
    s.yaw,
    floor,
    artwork(w),
  ).castShadow = true
}
