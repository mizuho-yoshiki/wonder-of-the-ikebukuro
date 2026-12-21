import { readFileSync } from 'node:fs'
import { walks } from './walks.mjs'
import { parkPosts } from '../src/parkAccess.ts'
import { southPosts, wingPosts, boards, beds, bronze } from '../src/parkBoundary.ts'
import { pedestal } from '../src/sculpture.ts'

// Game coordinates with the fountain as origin. Draw directly from the
// walking test, planting boundaries and the two PLATEAU footprints.
export function parkLoopMap() {
  const { buildings } = JSON.parse(readFileSync(new URL('../public/city.json', import.meta.url)))
  const { path } = walks.find((w) => w.title === '西口公園を一周')
  const at = ([x, z]) => [+(369 + x * 6.62).toFixed(1), +(283 + z * 6.62).toFixed(1)]
  const shape = (pts, fill) =>
    '<polygon fill="' + fill + '" points="' + pts.map(at).join(' ') + '"/>'
  const parcel = (id) => shape(buildings.find((b) => b.id.startsWith('bldg_' + id)).p, '#38575c')
  const dot = (pt, r, fill) => {
    const [x, y] = at(pt)
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>'
  }
  const landmark = ({ x, z }) => dot([x, z], 4, '#cd852f')
  const bedPaint = beds
    .map((b) => shape([...b.map((s) => s[0]), ...b.map((s) => s[1]).reverse()], '#90b57a'))
    .join('')
  const route = path.map(at).join(' ')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 548" role="img" aria-labelledby="loopTitle">
 <title id="loopTitle">池袋西口公園の一周経路と追加写真の照合箇所</title>
 <rect width="740" height="548" rx="14" fill="#e8eeeb"/>
 <g font-family="Noto Sans CJK JP,sans-serif" text-anchor="middle" font-size="15" fill="#213e44">
 <path fill="#fdfbf4" d="M160 48H545L575 78V489H150V395L270 57Z"/>
 <circle cx="369" cy="283" r="131" fill="#f3ebd7" stroke="#b7aa8f" stroke-width="2"/>
 ${parcel('95f29087')}${parcel('b3a249ef')}${bedPaint}
 <polyline points="${route}" stroke="#fff" stroke-width="7" stroke-linejoin="round" fill="none"/>
 <polyline points="${route}" stroke="#137876" stroke-width="4" stroke-linejoin="round" fill="none"/>
 ${path.map((p) => dot(p, 3, '#137876')).join('')}
 ${[...parkPosts, ...southPosts, ...wingPosts].map((p) => dot(p, 2.45, '#253536')).join('')}
 ${landmark(pedestal)}${landmark(boards.south)}${landmark(bronze)}
 <circle cx="369" cy="283" r="28" fill="#c2dedf"/>
 <text x="369" y="289">噴水</text><text x="369" y="226" letter-spacing="2" font-weight="bold">GLOBAL RING</text>
 <text x="370" y="118">駅へ続く歩道</text>
 <text x="470" y="29">バス乗り場　　　池袋駅方面 ↗</text>
 <text x="99" y="211" font-size="18">東京芸術劇場</text>
 <text x="285" y="404" fill="white" transform="rotate(36 285 404)">舞台棟</text>
 <text x="514" y="295" fill="white" transform="rotate(90 514 295)">カフェ</text>
 <text x="459" y="318" font-size="13">テラス</text>
 <text x="471" y="465">南口</text>
 <text x="462" y="390" font-size="13">園名板</text>
 <g fill="none" stroke="#b5502e" stroke-width="2">
 <path d="M561 250H622M561 327H622M622 250V327"/>
 <path d="M196 396H116V465M340 458V508H116V448" stroke-dasharray="5 3"/>
 </g>
 <g fill="#b5502e">
 <circle cx="622" cy="291" r="15"/><circle cx="116" cy="447" r="15"/>
 <text fill="#fff" x="622" y="296">1</text><text fill="#fff" x="116" y="452">2</text>
 <text x="667" y="286">カフェ</text><text x="667" y="307">道路側</text>
 <text x="61" y="441">舞台棟</text><text x="61" y="462">両端</text>
 </g>
 <path d="M24 36H56" stroke="#137876" stroke-width="4"/><text x="130" y="41">点検路　約229 m</text>
 <circle cx="40" cy="66" r="4" fill="#253536"/><text x="91" y="72">車止め</text>
 <text x="562" y="526" fill="#4d696e" font-size="13">ゲーム内の配置図　／　橙の番号は追加写真の照合箇所</text>
 </g></svg>\n`
}
