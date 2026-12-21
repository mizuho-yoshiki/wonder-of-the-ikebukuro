import { readFileSync } from 'node:fs'
import { walks } from './walks.mjs'
import { crossings } from '../src/traffic/network.ts'
import { troughs } from '../src/approachLayout.ts'
import { west } from '../src/west.ts'
import { plazaOutline } from '../src/pavingPlan.ts'

// North up. Keep both approaches at one scale, including the shared
// crossing. The two starts differ. Their lengths aren't a time comparison.
export function approachMap() {
  const { buildings, roads } = JSON.parse(
    readFileSync(new URL('../public/city.json', import.meta.url)),
  )
  const at = ([x, z]) => [Math.round(x * 60) / 10, Math.round((z + 92) * 60) / 10]
  const inside = (poly) => poly.some(([x, z]) => x > -42 && x < 136 && z > -113 && z < -12)
  const shape = (p, c) => '<polygon fill="' + c + '" points="' + p.map(at).join(' ') + '"/>'
  const path = (p, c, w, dash = 'none') =>
    '<polyline stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" stroke-dasharray="' +
    dash +
    '" points="' +
    p.map(at).join(' ') +
    '"/>'
  const length = (p) =>
    p
      .slice(1)
      .reduce((s, [x, z], i) => s + Math.hypot(x - p[i][0], z - p[i][1]), 0)
      .toFixed(1)
  const line = (p, c) => path(p, 'white', 8) + path(p, c, 4)
  const bus = walks.find((w) => w.spot === 'station').path
  const route = walks.find((w) => w.spot === 'metroroute').path
  const blue = '#045f69',
    red = '#ba512c'
  const stops = [
    [route[0], 1],
    [route[4], 2],
    [route[7], 3],
    [route[10], 4],
    [route.at(-6), 5],
    [route.at(-1), 6],
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 984 455" role="img" aria-labelledby="approach-title">
 <title id="approach-title">池袋西口公園から駅の中央階段までの二つの点検路</title>
 <defs><clipPath id="trim"><rect width="984" height="455" rx="11"/></clipPath></defs>
 <g clip-path="url(#trim)" font-family="Noto Sans CJK JP,sans-serif">
 <rect width="984" height="455" fill="#e8efdf"/>
 <g transform="translate(240 0)">
 ${roads
   .filter((r) => inside(r.p))
   .map((r) => shape(r.p, r.type.startsWith('車') ? '#becacc' : '#f4f4ed'))
   .join('')}
 ${shape(
   plazaOutline.map((p) => west(...p)),
   '#f4f4ed',
 )}
 ${buildings
   .filter((b) => inside(b.p))
   .map((b) => shape(b.p, '#a4b5b3'))
   .join('')}
 ${troughs.map((p) => '<circle cx="' + at(p)[0] + '" cy="' + at(p)[1] + '" r="3" fill="#74914b"/>').join('')}
 <g fill="none" stroke-linejoin="round">
 ${[0, 2, 3, 4].map((i) => path(crossings[i], '#ffffff', 24, '2.7 3.1')).join('')}
 ${line(bus, blue) + line(route, red)}
 </g>
 <g text-anchor="middle" font-size="14.5" font-weight="700" fill="#1c4041" stroke="#f5f7ee" stroke-width="4" paint-order="stroke">
 <text x="94" y="383">西口公園</text><text x="304" y="281">コンビニ</text>
 <text x="341" y="187">眼鏡店</text><text x="399" y="224">ゲームセンター</text>
 <text x="252" y="43">ガラス階段</text><text x="584" y="44">駅前広場</text>
 <text x="665" y="164">西口（中央）</text><text x="559" y="122">レンガの台座</text><path d="M484 89L500 117H508" stroke="#394954" stroke-width="1" fill="none"/><rect x="482" y="82" width="11" height="7" fill="#a96d55" stroke="none"/>
 <text x="156" y="111">自販機</text>
 <text x="60" y="168">北のバス停</text>
 <text x="-113" y="231">劇場側の横断口</text>
 <text x="-205" y="38">N</text><path d="M-205 43l-6 20 6 -4 6 4Z"/>
 </g>
 ${stops.map(([p, n]) => '<g transform="translate(' + at(p) + ')"><circle r="11.5" fill="' + red + '" stroke="white" stroke-width="2"/><text y="5" font-size="14" font-weight="700" fill="white" text-anchor="middle">' + n + '</text></g>').join('')}
 </g>
 <rect y="399" width="984" height="57" fill="#153d42"/>
 <path d="M24 420h29" stroke="#ff956d" stroke-width="4"/><path d="M326 420h29" stroke="#65d7d2" stroke-width="4"/>
 <g font-size="14.5" fill="white"><text x="66" y="426">店沿いの道　${length(route)} m</text><text x="370" y="426">劇場側の横断歩道・バス停経由　${length(bus)} m</text><text x="825" y="426">10 m</text>
 <path d="M882 414v9h60v-9" stroke="white" stroke-width="2" fill="none"/>
 <text x="24" y="446" font-size="11">ゲーム内の経路と位置　　国土交通省・東京都「Project PLATEAU 豊島区」を加工　CC BY 4.0</text></g>
 </g></svg>`
}
