import { kanameCrossings, kanameWidths } from './kanamePlan.ts'
import { avenueCrossings, avenueWidths, avenueStairs } from './avenuePlan.ts'
import { atPharmacy } from './shops/drugPlan.ts'
import { vestibule, porchEnd } from './theatreCourt.ts'
import { parkStair, c9, hoods } from './junctionAccess.ts'
import {
  junctionCrossings,
  zebraWidths,
  theatreApron,
  parkPath,
  toCrossing,
  eastPavement,
} from './junctionPlan.ts'
import { metroWalk } from './metroWalk.ts'
import { underArcadeRoof } from './arcadeSteps.ts'
import { booth, squareStair, stairs } from './square.ts'
import { insideGame, local as nishiikeLocal } from './nishiike.ts'
import {
  west,
  stationAt,
  cornerCrossing,
  rotaryCrossing,
  stationCrossing,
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
} from './west.ts'
import { clockwise } from './shops/frontSites.ts'
import {
  atOutfitter,
  atAnnex,
  annexLocal,
  outfitterLocal,
  infillBuildings,
  superseded,
  facadeOutline,
} from './shops/junctionSites.ts'
import { overview as area, type Point } from './bounds.ts'
import { door, foyer, hall, inCafe, inHall } from './district.ts'
import { nearby, shots, spots, spotKey } from './shots.ts'

type District = { buildings: { p: Point[]; id: string }[]; roads: { p: Point[]; type: string }[] }
// One coordinate frame for the SVG, hit targets and leader lines. Keep the
// full player arrow visible at the north-west edge and the underground exit.
const minX = Math.floor(area.west) - 10,
  minZ = area.north - 10
const mapWidth = 158 - minX,
  mapHeight = area.south + 10 - minZ
const labels = [
  ['駅西口', 'station', 112, -112],
  ['ゲーム', 'taito', 31, -56],
  ['大通り', 'avenue', 13, -129],
  ['劇場', 'atrium', -109, -17],
  ['バス停', 'bus', -51, -71],
  ['路地', 'alley', 113, -37],
  ['通り', 'ramen', 108, 34],
  ['噴水', 'meet', -51, 37],
  ['カフェ', 'counter', 24, 43],
  ['五差路', 'gosaro', -74, -132],
  ['二又', 'futamata', -168, -137],
] as const

// On a 320 px screen the widest pin fits in 70 x 38 map units.
// Keep the tap padding and player marker clear as pins move.
function mapLabels(x: number, z: number) {
  const pins = labels.map(([title, slug, u, v]) => ({
    title,
    index: spots.findIndex((_, i) => spotKey(i) === slug),
    u: Number(u),
    v: Number(v),
  }))
  for (const pin of pins) {
    const visible = (a: number, b: number) => Math.abs(x - a) > 46 || Math.abs(z - b) > 29
    if (visible(pin.u, pin.v)) continue
    let best = Infinity,
      chosen: Point | undefined
    for (let dx = -144; dx <= 144; dx += 6)
      for (let dz = -144; dz <= 144; dz += 6) {
        let cost = dx * dx + dz * dz
        if (cost >= best) continue
        const a = pin.u + dx,
          b = pin.v + dz
        if (
          a < minX + 38 ||
          a > minX + mapWidth - 38 ||
          b < minZ + 24 ||
          b > minZ + mapHeight - 24 ||
          !visible(a, b)
        )
          continue
        // Keep the visible buttons separate. Penalise a shared tap margin
        // before moving a label across the whole neighbourhood.
        for (const other of pins) {
          if (other === pin) continue
          const du = Math.abs(a - other.u),
            dv = Math.abs(b - other.v)
          if (du < 72 && dv < 41) {
            cost = Infinity
            break
          }
          if (du < 82 && dv < 53) cost += 900
        }
        if (cost >= best) continue
        best = cost
        chosen = [a, b]
      }
    if (chosen) [pin.u, pin.v] = chosen
  }
  return pins
}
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
  ['西口公園の外周', ['parkfold', 'parkchain', 'ringwalk', 'westpark']],
  ['タクシーと広場', ['taxiline', 'islandflowers']],
  ['西口五差路', ['gosaro', 'it-tower', 'seims', 'excelsior', 'mizuki', 'taiyaki', 'capsule']],
  ['五差路から二又交番へ', ['azalea-west', 'yokocho', 'kaneko', 'c1b', 'futamata', 'rikkyo', 'it-west']],
  ['豊島合同庁舎と南のカメラ店', ['cycles', 'tantan', 'film']],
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
    [
      'atriumview',
      'hallleft',
      'hallright',
      'wellside',
      'westdoors',
      'westwalk',
      'eaststeps',
      'eastlane',
    ],
  ],
  ['劇場と公園', ['atrium', 'gallery', 'meet', 'appointment']],
  ['北の店と裏通り', ['sushi', 'produce', 'soba', 'service']],
  ['街の交通', ['parkedge', 'busmap', 'crossing', 'bus']],
  ['グローバルリングカフェ', ['cafe', 'counter', 'window']],
  ['東の路地', ['alley', 'charcoal', 'records', 'noodles', 'books']],
  ['公園沿いの通り', ['izakaya', 'mart', 'ramen', 'gyoza', 'rice', 'flowers']],
] as const
function areaName(x: number, z: number) {
  if (x > 25 && x < 90 && z < -76)
    for (const gate of avenueStairs) {
      const [u, d] = gate.local(x, z)
      if (Math.abs(u) < gate.width * 0.5 + 1.14 && d > -2.6 && d < gate.run + 0.24)
        return '池袋駅　' + gate.code + '番出口前'
    }
  if (x < -102 && z > -83 && z < -62) {
    const [u, d] = outfitterLocal(x, z)
    if (u > 6.664 && u < 11.42 && d > 0 && d < 4.45) return '池袋駅　1b出口前'
    if (u > -0.94 && u < 12 && d > -5.8 && d < 4.5) return '好日山荘 池袋西口店前'
  }
  if (x < -73 && x > -89 && z < -47 && z > -65) {
    const [u, d] = parkStair.local(x, z)
    if (Math.abs(u) < 3.5 && d > -3.1 && d < 10.6) return '池袋駅　2a出口前'
  }
  if (x < -78 && x > -106 && z < -60 && z > -94) return '池袋西口公園前交差点'
  if (x < -60 && x > -104 && z < -94 && z > -119) return '劇場通り'

  if (z > -94 && z < -80 && x > -78 && x < -68) return '豊島都税事務所前'
  if (z > -159 && z < -149 && x > -36 && x < -25) return '池袋駅　C9出口前'
  if (z < -159 && z > -181 && x > -35 && x < -10) return 'みずき通り'
  if (z <= -181 && x > -45 && x < -10) return '劇場通り　五差路北側'
  if (x < -128.6 && z < -139) {
    // Longitudinal and transverse distance along the north shopfronts.
    const curb = z + 196.52 - 0.281 * (x + 163.1)
    if (x < -180 && curb < 7) {
      const [u, d] = annexLocal(x, z)
      if (u >= -0.23 && u < 6.1 && d > -4.3) return '池袋駅　C1b出口前'
      return u < 0 ? '要町通り　ベローチェ前' : 'スーパーホテル前'
    }
    // The triangular waiting area serves both zebras. Its shop-facing
    // edge is set back from the two landings, not a line of constant Z.
    const [ax, az] = kanameCrossings[1][1]
    const [bx, bz] = kanameCrossings[2][0]
    const u = Math.max(0, Math.min(1, (x - ax) / (bx - ax)))
    if (Math.hypot(x - ax - u * (bx - ax), z - az - u * (bz - az)) < 2.45) return '池袋二又交番前'
    if (x < -170 && z > -170.5 && z > -173.6 - 0.402 * (x + 186.2)) return '立教通り'
    if (curb < 5.85) {
      if (x < -175.45) return '池袋二丁目　ホテル脇の路地'
      if (x < -171.66) return '要町通り　グレート・インディア前'
      if (x < -163.42) return '要町通り　池袋商店前'
      if (x < -154.64) return '要町通り　金子園前'
      if (x < -148.32) return '要町通り　タケヤ前'
      if (x < -136.57) return '要町通り　ドコモショップ前'
      if (z < -188) return '池袋二丁目　ホテル脇の横丁'
    }
    if (x < -191 && z < -178 && z > -189) {
      // Project onto the shared line of shopfronts. A world-x test
      // moves the boundary by a metre at the kerb.
      const along = -(x + 198.22) * 0.961524 - (z + 179.88) * 0.274721
      if (along > 3.82) return '要町通り　ラーメン豚山前'
      if (along > 0) return '要町通り　福しん前'
      return '要町通り　日乃屋カレー前'
    }
    if (x < -161.7 && z < -171.5) return '池袋二又交番前'
    if (x < -164.6 && z >= -171.5 && z < -158) return '立教通り　ランドセル館前'
    if (z > -172 && x < -153) return 'IT tower TOKYO 西側'
    if (z > -171) return '要町通り　IT tower TOKYO 北側'
    return '要町通り'
  }
  if (z < -172 && x < -79) {
    if (x < -113) return '要町通り　ホテルストリックス東京前'
    if (x < -100) return '要町通り　須藤石材前'
    return 'ウィックスビル前'
  }
  if (z < -182 && x > -79 && x < -45) return '池袋二丁目　五差路北側'
  if (z < -119 && z > -159 && x < -84) return 'IT tower TOKYO 前'
  if (z < -158 && x < -84) return '要町通り'
  if (z < -119 && x < -36 && x > -65 && z > -132) return '池袋西口センタービル前'
  if (z < -146 && x < -10) return '池袋西口五差路'
  if (z > 41 && x > 30 && x < 89) return '南側の通り'
  if (z < -114 && x > 31 && x < 41) return '北の細道'
  if (underArcadeRoof(x, z)) return 'ゲームセンター前 地下階段'
  if (x > 42 && x < 54 && z < -55 && z > -69) return 'OWNDAYS 池袋西口店前'
  if (atPharmacy(x, z)) return 'マツモトキヨシ 池袋西口駅前店 店頭'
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
    polygon(theatreApron, '#344353') +
    city.roads.map((o) => polygon(o.p, o.type.startsWith('車') ? '#121e2d' : '#344353')).join('') +
    [...city.buildings, ...infillBuildings]
      .filter((b) => !entrances.has(b.id.slice(5, 13)) && !superseded.has(b.id.slice(5, 13)))
      .filter((b) =>
        b.p.some(
          ([x, z]) => x < area.east + 8 && x > area.west - 8 && z > area.north - 9 && z < area.south + 8,
        ),
      )
      .map((b) =>
        polygon(
          facadeOutline(b.id.slice(5, 13), clockwise(b.p)),
          ['b81b6dfb', '98b7ddab', '9de1668d'].includes(b.id.slice(5, 13)) ? '#506571' : '#374350',
        ),
      )
      .join('') +
    '<path d="M-35,-36 L18,-36 Q30,-35 29,-20 L26,20 Q25,29 17,29 L-27,29 Z" fill="#214a46" opacity=".82"/>' +
    [
      ...junctionCrossings,
      ...avenueCrossings,
      ...kanameCrossings,
      cornerCrossing,
      rotaryCrossing,
      stationCrossing,
    ]
      .map(
        ([[x, z], [a, b]], i) =>
          `<path d="M${x} ${z} L${a} ${b}" stroke="#7f99a4" stroke-width="${zebraWidths[i] ?? avenueWidths[i - junctionCrossings.length] ?? kanameWidths[i - junctionCrossings.length - avenueCrossings.length] ?? 3.8}" stroke-dasharray="1.28 .94"/>`,
      )
      .join('') +
    polygon(
      [
        atOutfitter(0.614, 0),
        atOutfitter(0.614, 4.28),
        atOutfitter(10.271, 4.28),
        atOutfitter(10.271, 0),
      ],
      '#344353',
    ) +
    polygon(
      [
        atOutfitter(10.27, 1.6),
        atOutfitter(10.27, 3.51),
        atOutfitter(16.074, 3.51),
        atOutfitter(16.074, 1.6),
      ],
      '#64b2b3',
    ) +
    polygon(
      [
        atAnnex(0.16, 0),
        atAnnex(5.93, 0),
        atAnnex(5.93, 2.78),
        atAnnex(3.4, 2.78),
        atAnnex(3.4, 8.19),
        atAnnex(0.16, 8.19),
      ],
      '#64b2b3',
    ) +
    '<text x="-190" y="-208" font-size="3.46" fill="#aaf6ea" text-anchor="middle">C1b</text>' +
    [...hoods, c9, ...avenueStairs]
      .map(({ width, run, at }) => {
        const d = width / 2
        return polygon([at(-d, 0), at(d, 0), at(d, run), at(-d, run)], '#64b2b3')
      })
      .join('') +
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
    avenueStairs
      .map(({ code, at }) => {
        const [x, z] = at(0, 1.6)
        return `<circle cx="${x}" cy="${z}" r="2.15" fill="#173234" /><text x="${x}" y="${z}" font-size="2.94" fill="#aaf6ea" text-anchor="middle" dy=".35em">${code}</text>`
      })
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
    [...parkPath, ...toCrossing, ...eastPavement].map((p) => p.join(' ')).join(' ') +
    '" stroke="#f5cc81" stroke-width="1.35" stroke-dasharray="2 1.8" fill="none" />' +
    '<polyline points="' +
    metroWalk.map((p) => p.join(',')).join(' ') +
    '" stroke="#f5cc81" stroke-width="1.35" stroke-dasharray="2 1.8" fill="none" />' +
    '<polyline points="' +
    [...stationWalk, ...stationPath].map((p) => p.join(',')).join(' ') +
    '" stroke="#f5cc81" stroke-width="1.35" stroke-dasharray="2 1.8" fill="none" />' +
    '<g fill="#fff1d0" font-size="5" text-anchor="middle" font-weight="600"><text x="-117" y="-193">N</text><path d="M-117 -191l-2 8 2 -2 2 2z"/><path d="M-115 51v2h20v-2" stroke="white" stroke-width=".64" fill="none"/><text x="-105" y="49">20 m</text></g>'
  )
}
export function cartography(city: District) {
  let cached = ''
  return (x: number, z: number, yaw: number) => {
    if (!cached) cached = base(city)
    const pins = mapLabels(x, z)
    const points = pins
      .map(({ index, u, v }) => {
        const place = spots[index]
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
      '</span><small>池袋駅　西口</small></div><div class="plan"><svg aria-hidden="true" viewBox="' +
      [minX, minZ, mapWidth, mapHeight].join(' ') +
      '">' +
      cached +
      points +
      '<g transform="translate(' +
      x +
      ' ' +
      z +
      ') rotate(' +
      (yaw * 180) / Math.PI +
      ')"><circle r="5.7" stroke="#162a33" fill="#172832" stroke-width="1"/><path d="M0 -7L4.4 4.2 0 2.4 -4.4 4.2Z" fill="#66ffe5" stroke="#e0fff8" stroke-width=".68"/></g></svg>' +
      pins
        .map(({ title, index, u, v }) => {
          return (
            '<button data-pin="' +
            index +
            '" style="left:' +
            ((u - minX) / mapWidth) * 100 +
            '%;top:' +
            ((v - minZ) / mapHeight) * 100 +
            '%">' +
            title +
            '</button>'
          )
        })
        .join('') +
      '</div><div class="mapkey">地名を押すと移動します。金色の点線は公園から駅へ向かう2つの道です。劇場側で渡って北のバス停を通る道と、店沿いの道が駅前で合流します。水色の破線は広場の階段とエレベーターを結ぶ地下通路です。駅前の青は地下駐車場への階段、橙は地下通路の入口です。青緑は二又交番前のC1b、五差路のC6〜C9、公園前の1b・2a、駅前の8〜' +
      avenueStairs[avenueStairs.length - 1].code +
      '番です。各入口の地上部分まで歩けます。</div>'
    )
  }
}
