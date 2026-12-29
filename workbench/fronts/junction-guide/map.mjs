// Author the game-only plan for the fixed-position comparison guide.
import assert from 'node:assert/strict'
import city from '../../../public/city.json' with { type: 'json' }
import { walks } from '../../../design/walks.mjs'
import { hoods, c9 } from '../../../src/junctionAccess.ts'
import { theatreApron, junctionCrossings, zebraWidths } from '../../../src/junctionPlan.ts'
import { apronTrees, courtTrees } from '../../../src/junctionGarden.ts'
import { itPodium, superseded, atOutfitter } from '../../../src/shops/junctionSites.ts'
import { entrances } from '../../../src/west.ts'
import { byLot, junction } from '../../../src/shops/frontSites.ts'
const focus = walks.filter((r) => ['gosaro', 'it-tower', 'excelsior', 'westpark'].includes(r.spot))
assert.equal(focus.length, 8)
const length = (p) =>
  Math.round(p.slice(1).reduce((a, [x, y], i) => a + Math.hypot(x - p[i][0], y - p[i][1]), 0))
export const metres = focus.map((w) => length(w.path))
const series = ['#247476', '#6b5597', '#b64922', '#9d7017', '#37755a', '#216083', '#ae4739', '#967018']
// Origin (x, z), span (m) and drawing scale (pixels per metre).
const sheets = [
  [-137, -211, 282, 191, 4],
  [-136, -212, 134, 112, 8],
  [-149, -158, 160, 132, 8],
]
export function draw(mode) {
  const [x0, z0, W, H, S] = sheets[mode]
  const w = W * S,
    h = H * S
  const digits = (x) => Number(x.toFixed(2))
  const pos = ([x, z]) => [digits((x - x0) * S), digits((z - z0) * S)]
  const attr = (p) => `x="${pos(p)[0]}" y="${pos(p)[1]}"`
  let data = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="五差路とゲーム内の散策経路。地図の上が北"><rect width="100%" height="100%" fill="#ecece2"/><g font-family="Noto Sans CJK JP, sans-serif" stroke-linecap="round" stroke-linejoin="round">`
  const intersects = (p) =>
    p.some(([x, z]) => x > x0 - 18 && z > z0 - 18 && x < x0 + W + 18 && z < z0 + H + 18)
  function shape(p, fill, stroke, width = 1, more = '') {
    if (!intersects(p)) return
    data += `<path d="M${p.map(pos).join(' ')}${fill === 'none' ? '' : 'Z'}" fill="${fill}" stroke="${stroke ?? 'none'}" stroke-width="${width}" ${more}/>`
  }
  const line = (points, stroke, width = 1, more = '') => shape(points, 'none', stroke, width, more)
  function dot(pt, r, col, outline = 'none', th = 1.2) {
    const [x, y] = pos(pt)
    data += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${outline}" stroke-width="${th}"/>`
  }
  function label(x, z, tx, sz, ink = '#0d373c', paper = '#fafbf5', outline = 5, bold = 700) {
    const vals = tx.split('|')
    for (const [i, t] of vals.entries()) {
      data += `<text ${attr([x, z + (sz * 0.35) / S + ((i - (vals.length - 1) / 2) * sz * 1.35) / S])} fill="${ink}" font-size="${sz}" font-weight="${bold}" text-anchor="middle" stroke="${paper}" paint-order="stroke" stroke-width="${outline}">${t}</text>`
    }
  }
  shape(theatreApron, '#fffdf6')
  for (const r of city.roads) {
    const t = r.type.startsWith('車') ? '#bdc9cc' : '#fffdf6'
    shape(r.p, t, t, 0.72)
  }
  for (const b of [...city.buildings, itPodium]) {
    const id = b.id.slice(5, 13)
    if (entrances.has(id) || superseded.has(id)) continue
    const high = junction.has(byLot.get(id)?.name)
    shape(b.p, high ? '#bed5cf' : '#dbdbcf', high ? '#849e97' : '#f8f6ef', 0.88)
  }
  const p = [
    [-35, -36],
    [18, -36],
    [29, -19],
    [27, 28],
    [-27, 29],
  ]
  shape(p, '#bed6b9')
  dot([0, 0], 17 * S, '#cce4c6', '#edf4dd', 5)
  for (const [i, q] of junctionCrossings.entries())
    line(
      q,
      '#f4f9fa',
      zebraWidths[i] * S,
      `stroke-dasharray="${0.85 * S} ${1.129 * S}" stroke-linecap="butt"`,
    )
  for (const p of [...courtTrees, ...apronTrees]) dot(p, mode === 0 ? 3 : 5.1, '#6d9963', '#fff', 0.7)
  shape(
    [
      [0.61, 0],
      [0.61, 4.28],
      [10.27, 4.28],
      [10.27, 0],
    ].map((p) => atOutfitter(...p)),
    '#fffdf4',
  )
  shape(
    [
      [10.27, 1.6],
      [16.074, 1.6],
      [16.074, 3.51],
      [10.27, 3.51],
    ].map((p) => atOutfitter(...p)),
    '#20616a',
  )
  for (const { at, width, run } of [...hoods, c9]) {
    const q = [at(-width / 2, 0), at(width / 2, 0), at(width / 2, run), at(-width / 2, run)]
    shape(q, '#20616a', '#20616a')
    if (mode === 2) line(q.slice(0, 2), '#1fd1d2', 4)
  }
  for (const [i, r] of focus.entries()) {
    if (mode === 2 ? i < 5 : i >= 5) continue
    const stroke = mode === 0 ? (i === 2 ? 7.2 : 6.6) : i === 2 ? 8 : 6.5
    line(r.path, '#fffffa', stroke + 3.6)
    line(r.path, series[i], stroke)
    for (const p of [r.path[0], r.path.at(-1)]) dot(p, stroke, series[i], '#fff', 2)
  }
  if (mode === 2) {
    label(-15, -121, '駅方面 →', 18)
    label(-112, -46, '劇場通り ↓', 18)
    label(-32, -152.86, 'C9', 17, 'white', '#194f55', 6)
    label(-66, -144.7, '五差路へ ↑', 22)
    label(-101, -133, 'IT tower|TOKYO', 22)
    label(-112, -108.1, 'キンコーズ', 20)
    label(-51.52, -120.53, '西口センタービル', 18)
    label(-72.3, -115.8, '劇場通り', 17)
    label(-59, -89, '東京都豊島|合同庁舎', 23)
    label(-116.15, -85.1, '好日山荘', 19)
    label(-43, -45.3, '西口公園', 23)
    label(-88, -42, '東京芸術劇場', 22)
    label(-87.25, -79.88, '西口公園前', 17)
    for (const [x, z, t] of [
      [-83, -143.76, 'C7'],
      [-49.72, -128.55, 'C8'],
      [-110, -78, '1b'],
      [-81.52, -58.76, '2a'],
    ])
      label(x, z, t, 17, 'white', '#194f55', 6)
  } else if (!mode) {
    label(100, -56.8, '池袋駅西口', 25)
    label(-19, -24.5, '池袋西口公園', 23)
    label(-113, -131, 'IT tower', 20)
    label(35, -93, 'アゼリア通り', 17)
    label(-36, -202, '池袋西口五差路', 24)
    label(-111, -197, '池袋二丁目', 18)
    label(-56, -44, '東京芸術劇場', 18)
  } else {
    label(-121.86, -197, 'ホテル|ストリックス', 16)
    label(-110.11, -188.7, '須藤石材', 16)
    label(-91, -193, 'セイムス', 18)
    label(-67, -199, 'エクセルシオール', 17)
    label(-20, -193, '三井住友銀行', 17)
    label(-10.99, -150.55, '藤久ビル', 17)
    label(-48.9, -112, '西口センタービル', 18)
    label(-117.7, -131, 'IT tower|TOKYO', 20)
    label(-101, -138, 'テラス', 16)
    label(-106, -170, '要町通り', 16)
    label(-18.1, -167.9, 'みずき通り', 16)
    label(-19.3, -124.9, '駅方面 ↘', 17)
    label(-34.9, -104, '公園方面 ↓', 17)
    label(-57, -162, '五差路', 24)
  }
  if (mode === 1)
    for (const [x, z, t] of [
      [-67, -184.37, 'C6'],
      [-84.1, -143.76, 'C7'],
      [-49.72, -128.55, 'C8'],
      [-28.32, -151.45, 'C9'],
    ])
      label(x, z, t, 17, 'white', '#194f55', 7)
  const bracket = [40, 20, 10][mode]
  const sw = bracket * S
  data += `<g transform="translate(22,${h - 54})"><rect width="${sw + 34}" height="42" fill="#fffefa" rx="5"/><path d="M17,24v6h${sw}v-6" fill="none" stroke="#19343c" stroke-width="2.6"/><text x="${sw / 2 + 17}" y="21" font-size="15" text-anchor="middle" font-weight="600" fill="#19343c">${bracket} m</text></g>`
  data += `<g transform="translate(${w - 34} 40)" fill="#123f4b" stroke="#fffcf1" stroke-width="4" paint-order="stroke"><text y="-10" font-weight="700" text-anchor="middle" font-size="17">N</text><path d="M0 0l10 26 -10 -6 -10 6Z" /></g>`
  return data + '</g></svg>'
}
