import { inDrugstore } from './shops/drugPlan.ts'
import { vestibule, porchEnd } from './theatreCourt'
import { metroWalk } from './metroWalk.ts'
import { underArcadeRoof } from './arcadeSteps.ts'
import { booth, squareStair, stairs } from './square.ts'
import { insideGame, local as nishiikeLocal } from './nishiike.ts'
import {
  west,
  stationAt,
  median,
  beds,
  garage,
  localWest,
  stationWalk,
  entrances,
  exits,
  stationPath,
  stationHeight,
  entry,
  inRoastery,
  inTravel,
  subway,
  foot,
} from './west'
import { area, type Point } from './bounds'
import { door, foyer, hall, inCafe, inHall } from './district'
import { nearby, shots, spots, spotKey } from './shots'

type District = { buildings: { p: Point[]; id: string }[]; roads: { p: Point[]; type: string }[] }
const labels = [
  ['駅西口', 'station', ...stationAt(19.19, -1)],
  ['ゲーム', 'taito', 63, -57],
  ['大通り', 'avenue', 37, -110],
  ['劇場', 'atrium', -72, -25],
  ['バス停', 'bus', -13, -56],
  ['路地', 'alley', 65, -33],
  ['通り', 'ramen', 63, 8],
  ['噴水', 'meet', -6, 13],
  ['カフェ', 'counter', 30, 26],
] as const
const groups = [
  [
    '西口中央と駅前広場',
    [
      'gateout',
      'gatefront',
      'plazainfo',
      'liftarch',
      'plantwalk',
      'cabstand',
      'rampview',
      'plazareturn',
      'plazatower',
      'liftfork',
      'crossreturn',
      'taxiend',
      'taxinorth',
      'passagefront',
    ],
  ],
  [
    '公園北のビルとバス通り',
    ['northrow', 'yakitori', 'shinto', 'northeaves', 'northstop', 'northwalk', 'northbend', 'northway'],
  ],
  ['時計台と二つの横断口', ['clockbell', 'clockwalk', 'clocklane', 'esolasky', 'clockturn']],
  [
    '公園から駅へ　メトロポリタン通り',
    [
      'metroroute',
      'marketlane',
      'streetshop',
      'parkreturn',
      'gamewalk',
      'gatewalk',
      'arcadereturn',
      'glasssteps',
    ],
  ],
  ['駅前広場の屋根と花壇', ['plazaseat', 'plazalamp', 'roofback']],
  [
    '東武アネックスとエソラ',
    ['annex', 'annexcorner', 'annexdoor', 'southfork', 'esola', 'cyclereturn', 'southwall', 'southback'],
  ],
  ['公園の南側と舞台裏', ['peace', 'parkdoors', 'backstage']],
  [
    '西口公園を一周',
    [
      'parkgate',
      'parkwall',
      'parkpath',
      'parkcafe',
      'parkavenue',
      'parkbench',
      'parkwing',
      'parkback',
      'parkgreen',
      'parkterrace',
    ],
  ],
  ['西口公園の外周', ['parkfold', 'parkchain', 'ringwalk']],
  ['タクシーと広場', ['taxiline', 'islandflowers']],
  ['北西の店先と南のカメラ店', ['cycles', 'tantan', 'taiyaki', 'capsule', 'film']],
  ['バスと横断歩道', ['boarding', 'waiting', 'junction']],
  ['北の細道', ['barber', 'parlor', 'bouquet', 'tsukemen', 'guitar']],
  ['雨の散歩', ['awning', 'narrow', 'busroof']],
  ['駅と劇場の一日', ['commute', 'lunch', 'curtain', 'music']],
  ['ゲームセンターと公園側の角', ['taito', 'games', 'prizes', 'owndays', 'arcadestairs', 'rush']],
  [
    '西口公園から池袋駅へ',
    [
      'towest',
      'avenue',
      'station',
      'forecourt',
      'piers',
      'landing',
      'roastery',
      'coffeebar',
      'takeout',
      'viewplaza',
      'jrfront',
      'plazafront',
      'westexit',
      'steps',
      'concourse',
      'porch',
      'lights',
    ],
  ],
  ['西口の屋外広場', ['square', 'hope', 'lift', 'owls', 'beds']],
  [
    'ロータリー・タクシー・地下入口',
    [
      'panorama',
      'cycle-north',
      'cycle-south',
      'rotary',
      'taxi',
      'parking',
      'rotaryapproach',
      'zebra',
      'westview',
    ],
  ],
  ['路地と大通りの店', ['skewers', 'wok', 'patisserie', 'pottery', 'pharmacy', 'curry']],
  [
    '東京芸術劇場の外周',
    ['geigeki', 'windlobby', 'playbills', 'belgaube', 'marquise', 'eastwing', 'wingreturn', 'foyerout'],
  ],
  [
    '劇場の館内と両側の通り',
    ['atriumview', 'hallleft', 'hallright', 'wellside', 'westdoors', 'westwalk', 'eaststeps', 'eastlane'],
  ],
  ['劇場と公園', ['atrium', 'gallery', 'meet', 'appointment']],
  ['北の店と裏通り', ['sushi', 'produce', 'soba', 'service']],
  ['街の交通', ['parkedge', 'busmap', 'crossing', 'bus']],
  ['グローバルリングカフェ', ['cafe', 'counter', 'window']],
  ['東の路地', ['alley', 'charcoal', 'records', 'noodles', 'books']],
  ['公園沿いの通り', ['izakaya', 'mart', 'ramen', 'gyoza', 'rice', 'flowers']],
] as const
function areaName(x: number, z: number) {
  if (z > 41 && x > 30 && x < 89) return '南側の通り'
  if (z < -114 && x > 31 && x < 41) return '北の細道'
  if (underArcadeRoof(x, z)) return 'ゲームセンター前 地下階段'
  if (x > 42 && x < 54 && z < -55 && z > -69) return 'OWNDAYS 池袋西口店前'
  if (inDrugstore(x, z)) return 'マツモトキヨシ 池袋西口駅前店 店頭'
  if (insideGame(x, z)) return 'タイトーステーション 池袋西口店 1階'
  const [right, out] = nishiikeLocal(x, z)
  if (Math.abs(right) < 11.3 && out > 0 && out < 10.9) return '第一西池ビル前'
  if (inTravel(x, z)) return 'びゅうプラザ'
  if (inRoastery(x, z)) return '西口駅前のコーヒー店'
  if (stationHeight(x, z) < -4.28) return '池袋駅西口（中央） 地下1階'
  if (stationHeight(x, z) < 0) return '池袋駅西口（中央） 階段'
  const [u, d] = localWest(x, z)
  if (d > 29.2 && d < 36.1 && u > -16 && u < 22.6) return '西口地下駐車場 入口'
  const entrance = squareStair(x, z)?.f.destination
  if (entrance === 'parking') return '池袋西口 地下駐車場への階段'
  if (entrance === 'station') return '池袋駅 地下通路への階段'
  if (d > 21.96 && d < 26.45 && u > -1.86 && u < 13.3) return '池袋駅西口 タクシー乗り場'
  if (d > 23 && d < 48 && u > -22 && u < 41) return '西口駅前ロータリー'
  if (d > 1.95 && d < 23 && u > -18 && u < 43) return '池袋駅西口 駅前広場'
  if (x > 76 && z < -80) return '池袋駅西口（中央）'
  if (z < -78) return '西口の大通り'
  if (inCafe(x, z)) return 'カフェ店内'
  if (inHall(x, z)) return '劇場アトリウム'
  if (x > 45 && Math.abs(z + 15.5) < 4.7) return '東の路地'
  if (x > 35 && x < 44 && z > -62 && z < -27) return 'メトロポリタン通り'
  if (Math.hypot(x - 12.48, z - 25.04) < 6.7) return '西口公園　平和の像'
  if (x < -35) {
    const [south, west] = foyer(x, z)
    if (west >= 47 && south >= -4) return '東京芸術劇場　劇場通り側'
    if (west > 31 && west < 43 && south > -13) return '東京芸術劇場　北側テラス'
    if (south >= 31 && west > -21 && west <= 0) return '東京芸術劇場　東側回廊'
  }
  if (z < -35) return '公園北側'
  if (x < -31) return '東京芸術劇場前'
  if (x > 31) return '公園東側'
  if (z > 27) return '公園南側'
  return '池袋西口公園'
}
export function directory(i: number) {
  return groups
    .map(
      ([title, entries]) =>
        '<h3>' +
        title +
        '</h3><div class="list stops">' +
        entries
          .map((slug) => {
            const n = nearby.findIndex((v) => v.slug === slug)
            const { icon, place } = nearby[n]
            return (
              '<button data-place="' +
              (n + shots.length) +
              '" class="' +
              (i === n + shots.length ? 'current' : '') +
              '"><i data-icon="' +
              icon +
              '"></i><b>' +
              (slug === 'games' ? 'タイトー 店前' : place.name) +
              '</b></button>'
            )
          })
          .join('') +
        '</div>',
    )
    .join('')
}
function base(city: District) {
  const polygon = (points: Point[], fill: string) =>
    '<polygon points="' +
    points.map(([x, z]) => x + ',' + z).join(' ') +
    '" fill="' +
    fill +
    '" stroke="#384652" stroke-width=".46"/>'
  const ring = (n: number) =>
    Array.from({ length: 17 }, (_, k): Point => [
      n * Math.cos(-0.251 + (0.766 * k) / 16),
      n * Math.sin(-0.251 + (0.766 * k) / 16),
    ])
  return (
    city.roads.map((o) => polygon(o.p, o.type.startsWith('車') ? '#121e2d' : '#344353')).join('') +
    city.buildings
      .filter((b) => !entrances.has(b.id.slice(5, 13)))
      .filter((b) =>
        b.p.some(
          ([x, z]) => x < area.east + 8 && x > area.west - 8 && z > area.north - 9 && z < area.south + 8,
        ),
      )
      .map((b) =>
        polygon(
          b.p,
          ['b81b6dfb', '98b7ddab', '9de1668d'].includes(b.id.slice(5, 13)) ? '#506571' : '#374350',
        ),
      )
      .join('') +
    '<path d="M-35,-36 L18,-36 Q30,-35 29,-20 L26,20 Q25,29 17,29 L-27,29 Z" fill="#214a46" opacity=".82"/>' +
    beds
      .map(([x, z, len]) =>
        polygon(
          [
            stationAt(x - len / 2, z - 0.94),
            stationAt(x + len / 2, z - 0.94),
            stationAt(x + len / 2, z + 0.94),
            stationAt(x - len / 2, z + 0.94),
          ],
          '#7ebf8b',
        ),
      )
      .join('') +
    stairs
      .map(({ x, z: d, destination }) =>
        polygon(
          [
            stationAt(x - 4, d - 1.63),
            stationAt(x + 4, d - 1.63),
            stationAt(x + 4, d + 1.63),
            stationAt(x - 4, d + 1.63),
          ],
          destination === 'parking' ? '#84b8f0' : destination === 'station' ? '#f79963' : '#b1a388',
        ),
      )
      .join('') +
    polygon(
      [
        west(garage.back, garage.d - garage.half),
        west(garage.lip, garage.d - garage.half),
        west(garage.lip, garage.d + garage.half),
        west(garage.back, garage.d + garage.half),
      ],
      '#617fa4',
    ) +
    polygon(
      median.map((p) => west(...p)),
      '#939da2',
    ) +
    polygon([west(1.26, 22.5), west(10.55, 22.5), west(10.55, 25.51), west(1.26, 25.51)], '#aa876a') +
    polygon(
      [
        stationAt(booth.u - 1.62, booth.d - 2.62),
        stationAt(booth.u + 1.62, booth.d - 2.62),
        stationAt(booth.u + 1.62, booth.d + 2.03),
        stationAt(booth.u - 1.62, booth.d + 2.03),
      ],
      '#5baca5',
    ) +
    polygon(
      [
        stationAt(-4.86, -1.04),
        stationAt(4.8, -1.04),
        stationAt(4.8, -3.55),
        stationAt(0, -3.55),
        stationAt(0, -7.82),
        stationAt(-4.86, -7.82),
      ],
      '#447f5b',
    ) +
    '<polyline points="' +
    [
      stationAt(exits[1][0] - 4.4, booth.d),
      stationAt(booth.u, booth.d),
      stationAt(booth.u, booth.front + 1.85),
    ]
      .map((p) => p.join(','))
      .join(' ') +
    '" stroke="#a0e2fb" stroke-width="1.14" stroke-dasharray="1.2 1.2" fill="none"/>' +
    polygon(
      [
        hall(vestibule, vestibule),
        hall(vestibule, porchEnd),
        hall(3.2, porchEnd),
        hall(3.2, 41),
        hall(41, 41),
        hall(41, 3.2),
        hall(porchEnd, 3.2),
        hall(porchEnd, vestibule),
      ],
      '#716048',
    ) +
    polygon([...ring(19), ...ring(25).reverse()], '#b58d58') +
    '<circle cx="-64.6" cy="4.2" r="8" fill="#303947" stroke="#d4ad6a" stroke-width=".6"/>' +
    '<circle r="17.7" fill="none" stroke="#86ad9d" stroke-width=".8"/><circle r="5.3" fill="#669ba4" stroke="#9ad1d4" stroke-width=".58"/>' +
    '<path d="M' +
    hall(door, vestibule).join(' ') +
    ' L' +
    hall(door, -1.6).join(' ') +
    ' L-37 -8 L-16 -13 L-6 -7 L4 -7 L15 -3 L18 -2 M0 -7 L0 -32 L-6 -38 M15 -3 L27 -25 L26.8 -39.8 L40 -39.8 L40 -15 L55 -15 L79 -16 M40 -15 L39 14" fill="none" stroke="#cdd6da" stroke-opacity=".5" stroke-width=".72" stroke-dasharray="1.2 1.75"/>' +
    polygon(
      [
        entry(subway.left, foot),
        entry(subway.right, foot),
        entry(subway.right, subway.end),
        entry(subway.left, subway.end),
      ],
      '#69593f',
    ) +
    '<polyline points="' +
    metroWalk.map((p) => p.join(',')).join(' ') +
    '" stroke="#f5cc81" stroke-width="1.35" stroke-dasharray="2 1.8" fill="none" />' +
    '<polyline points="' +
    [...stationWalk, ...stationPath].map((p) => p.join(',')).join(' ') +
    '" stroke="#f5cc81" stroke-width="1.35" stroke-dasharray="2 1.8" fill="none" />' +
    '<g fill="#fff1d0" font-size="5" text-anchor="middle" font-weight="600"><text x="-88" y="-133">N</text><path d="M-88 -131l-2 8 2 -2 2 2z"/><path d="M-88 51v2h20v-2" stroke="white" stroke-width=".64" fill="none"/><text x="-78" y="49">20 m</text></g>'
  )
}
export function cartography(city: District) {
  let cached = ''
  return (x: number, z: number, yaw: number) => {
    if (!cached) cached = base(city)
    const points = labels
      .map(([_, slug, u, v]) => {
        const place = spots.find((_, i) => spotKey(i) === slug)!
        return (
          '<path d="M' +
          u +
          ' ' +
          v +
          'L' +
          place.x +
          ' ' +
          place.z +
          '" stroke="#ffdea5" stroke-width=".64"/><circle cx="' +
          place.x +
          '" cy="' +
          place.z +
          '" r="1.69" fill="#ffdea5"/>'
        )
      })
      .join('')
    return (
      '<div class="locator"><span><i></i>現在地　' +
      areaName(x, z) +
      '</span><small>西池袋　1丁目</small></div><div class="plan"><svg aria-hidden="true" viewBox="-99 -146 257 210">' +
      cached +
      points +
      '<g transform="translate(' +
      x +
      ' ' +
      z +
      ') rotate(' +
      (yaw * 180) / Math.PI +
      ')"><circle r="5.7" stroke="#162a33" fill="#172832" stroke-width="1"/><path d="M0 -7L4.4 4.2 0 2.4 -4.4 4.2Z" fill="#66ffe5" stroke="#e0fff8" stroke-width=".68"/></g></svg>' +
      labels
        .map(([title, slug, u, v]) => {
          const j = spots.findIndex((_, i) => spotKey(i) === slug)
          const close = Math.hypot(u - x, v - z) < 13,
            offset = close ? (v < -47 ? 15 : -14) : 0
          return (
            '<button data-pin="' +
            j +
            '" style="left:' +
            ((u + 99) / 257) * 100 +
            '%;top:' +
            ((v + 146 + offset) / 210) * 100 +
            '%">' +
            title +
            '</button>'
          )
        })
        .join('') +
      '</div><div class="mapkey">地名を押すと移動します。金色の点線は公園から駅へ向かう2つの道です。劇場側で渡って北のバス停を通る道と、店沿いの道が駅前で合流します。水色の破線は広場の階段とエレベーターを結ぶ地下通路です。車道沿いの青は地下駐車場への階段、橙は池袋駅の地下通路入口です。</div>'
    )
  }
}
