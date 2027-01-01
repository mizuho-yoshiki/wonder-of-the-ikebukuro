// Read the same street geometry, lot numbers, widths and door axes as the game.
// Node only. The stub supplies canvas metrics, never images or collision data.
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { retailViews, retailStop } from '../src/shops/retailViews.ts'
import { northShops } from '../src/shops/north.ts'
import { northDesigns } from '../src/shops/northSites.ts'
import { frontLayout, clockwise } from '../src/shops/frontSites.ts'
import { atOutfitter, infillBuildings, superseded, facadeOutline } from '../src/shops/junctionSites.ts'
import {
  Bounds,
  area,
  junctionArea,
  westAreas,
  forecourtArea,
  porchArea,
  edgeDistance,
} from '../src/bounds.ts'
import { newFootways } from '../src/kanamePlan.ts'
import { hall } from '../src/district.ts'
import { BusinessDay } from '../src/daylight.ts'
import { streetRecord } from './addresses.mjs'
import { blocks } from '../src/blocks.ts'
import { spots, spotKey } from '../src/shots.ts'

const city = JSON.parse(readFileSync(new URL('../public/city.json', import.meta.url)))
const rounded = (n) => Number(n.toFixed(4))
const centre = (l, r) => l.map((n, i) => (n + r[i]) / 2)
const map = new Map(spots.map((s, i) => [spotKey(i), s]))
const labels = {
  tea: 'セブン‐イレブン・レジ側',
  sushi: 'セブン‐イレブン・入口',
  mart: 'PARK MART',
  bottles: '藤屋酒店',
  bakery: '小麦と月',
  restaurant: '公園北の焼鳥店',
}
// Editing and clearance checks only. Preserve the v1.6.10 working frame
// even if the new 39 Building's allotment changes. Never add it to the map.
export function sampleBouquet(w) {
  const reserve = northDesigns.find(({ key }) => key === 'bouquet')
  const place = northShops(w, new T.PerspectiveCamera(), [reserve], new T.CanvasTexture())
  place(0, [39.83, -122.68], [39.81, -114.7])
  return reserve
}

export function surveyRetail(mobile = false, camera = new T.PerspectiveCamera(), detail = undefined) {
  const ctx = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop() {} }),
      measureText: (t) => ({ width: t.length * 15 }),
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  const old = globalThis.document
  const frame = []
  const w = Object.assign(new Bounds(), {
    mobile,
    detail,
    scene: new T.Scene(),
    walker: new T.Vector3(),
    business: new BusinessDay(),
    gameApproach: [false, false],
    gamePlay: 0,
    gameOccupied: false,
    gameShutter: 0,
    minute: 1054,
    light() {},
    tick(callback) {
      frame.push(callback)
    },
  })
  const rows = []
  try {
    globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
    blocks(w, city, camera, {
      model(lot, group) {
        const key = group.name.slice(5),
          { x, z } = group.position,
          { y } = group.rotation
        const dx = (Math.cos(y) * group.userData.frontageWidth) / 2,
          dz = (-Math.sin(y) * group.userData.frontageWidth) / 2
        rows.push({
          key,
          lot,
          l: [x - dx, z - dz],
          r: [x + dx, z + dz],
          title: labels[key] ?? map.get(key)?.name,
          level: 2,
          rank: lot === '263ed88b' ? 'B' : 'C',
        })
      },
      bay(lot, index, l, r, name) {
        rows.push({
          key: lot + '-' + index,
          lot,
          l,
          r,
          ...streetRecord(name, index),
        })
      },
    })
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
  // Pose the actual moving glass and opaque parts when testing a
  // particular point in the opening/closing cycle.
  function shift(phase) {
    w.business.phase = () => phase
    update()
  }
  function update() {
    for (const tick of frame) tick(0, 0)
  }
  return { w, rows, city, shift, update }
}

// A frontage can cross two simulation bays (the convenience store) or
// several PLATEAU edges (the optician). Count each under a stable key.
// Graphics is a production assessment, independent of the evidence grade
// and the extent that can be visited. Unreviewed legacy stock is provisional.
const graphicsReview = new Map([
  ['esola', { level: 4, verdict: '制作' }],
  ...['guitar', 'barber', 'flowers', 'pharmacy', 'books', 'pottery', 'film'].map((key) => [
    key,
    { level: 4, verdict: '制作' },
  ]),
  ...['records', 'parlor', 'bakery', 'patisserie', 'rice', 'bottles', 'produce'].map((key) => [
    key,
    { level: 4, verdict: '制作' },
  ]),
  ['owndays', { level: 4, verdict: '基準' }],
  ...['ramen', 'soba', 'noodles', 'wok', 'gyoza', 'tsukemen', 'charcoal', 'skewers'].map((key) => [
    key,
    { level: 4, verdict: '制作' },
  ]),
  ...['tea', 'sushi', 'mart', 'taito', 'belgaube', 'restaurant'].map((key) => [
    key,
    { level: 4, verdict: '制作' },
  ]),
  ...['cafe', 'gatefront', 'izakaya'].map((key) => [key, { level: 4, verdict: '基準' }]),
])
const routes = { bottles: 'books', bakery: 'books', tea: 'sushi', restaurant: 'yakitori' }
const distinct = [
  [
    'owndays',
    'cfb5cd6d',
    'OWNDAYS',
    2,
    'A',
    [47.9, -61.4],
    '資料O1〜O3。ベルビルの角と左右の陳列窓をBlenderで制作。棚の配置と点灯は推定。',
  ],
  [
    'taito',
    'c69e78b4',
    'タイトーステーション',
    3,
    'A',
    [66.6, -56.6],
    '第一西池ビル。開店時の2か所の入口と1階売場を参照。1階の一部に入れる。台の割付、両替機と景品は推定・創作。',
  ],
  [
    'esola',
    '33ee260d / 24c06550',
    'エソラ池袋',
    2,
    'B',
    [40.1, 45.1],
    '公園側を代表点にした。1階の豆乳専科・鮮芋仙と南面のエステプロ・ラボ・BEARDSLEYを歩道から見る。陳列と奥行きは推定。',
  ],
  [
    'gatefront',
    'ceb28e30',
    'マツモトキヨシ 池袋西口駅前店',
    2,
    'B',
    [119, -144.2],
    '改装後の正面写真と駅前俯瞰。開放された店頭を歩道から見る。棚割り・階段・商品は推定。',
  ],
  [
    'cafe',
    null,
    'GLOBAL RING CAFÉ',
    3,
    'A',
    [20.68, 3.81],
    '施設図面・店内写真に基づき、量り売り、注文台と客席を立体化。会計の位置、席数、厨房奥は推定。表示内容・商品は創作。',
  ],
  [
    'belgaube',
    null,
    'ベル・オーブ',
    2,
    'B',
    hall(-1.42, 37.15).map(rounded),
    '劇場北のテラスとロビーから同じカウンターを見る。家具の数や配置・営業時間は推定。',
  ],
]
// Station side of the pharmacy crosswalk. A hand-picked walkable camera
// facing the yellow frontage, also used for the v1.5.0 inspection.
const pharmacy = [104.227, -135.7215, 1.18265, 0.23, 73.03311]
const publicUrl = 'https://wonder-of-the-ikebukuro.vercel.app/'

// The legacy bays were roughly equal strips. Locate an actual opening
// along the registered edge, while preserving the bay key and survey width.
const frontSites = frontLayout(city.buildings).sites
const focus = {
  'ccc35cf8-0': 2.862,
  'ccc35cf8-1': 10.874,
  '1df8fe4f-0': 5.412,
  '3f3c2405-0': 2.287,
  '3f3c2405-1': 7.901,
  '6c14b33a-0': 3.149,
  'c8495a44-0': 4.51,
  'c8495a44-1': 4.82,
  'fd1e4078-0': 0.717,
  'b342f771-0': 1.386,
  'a9af7f43-0': 4.469,
  'superann-0': 7.422,
  '9c7b3891-0': 5.11,
  '866a44bb-0': 2.351,
  '3d41f8b1-0': 1.215,
  '7e8c3f4c-0': 3.219,
  '7e8c3f4c-1': 9.064,
  '7e8c3f4c-2': 14.651,
  'c8e55262-0': 3.078,
  'd9f6e803-0': 2.426,
  'ba7786af-0': 3.256,
  '0e70d2eb-0': 4.235,
  '4896be16-0': 2.09,
  '4896be16-1': 7.62,
  'f8f7157c-0': 2.947,
  'ef883f98-0': 7.04,
  'ef883f98-2': 15.28,
  '69973567-0': 4.2,
  '69973567-1': 10.567,
  'c8b7bd1b-0': 3.142,
  'c8b7bd1b-1': 12.124,
  'c8b7bd1b-2': 18.837,
  'ae9441cf-0': 3.451,
  '74fcc1e2-0': 4.21,
  'ae9441cf-2': 10.154,
  'd82c30d8-0': 4.792,
  'd82c30d8-1': 13.729,
  'd82c30d8-2': 5.369,
  'it-tokyo-0': 4.914,
  'it-tokyo-2': 23.541,
  'cd3d456d-1': (4.59 + 12.75) / 2,
  'f32b2fc9-1': 7.649,
  'cd3d456d-2': (14.013 + 18.226) / 2,
  '51ffeb23-1': 5.34,
  'eea67645-0': 0,
  'eea67645-1': (10.822 + 13.832) / 2,
}
function marker({ key, building, l, r }) {
  if (!(key in focus)) return centre(l, r)
  const { faces } = frontSites.find((s) => s.name === building)
  const {
    l: [x, z],
    r: [u, v],
    width,
  } = faces[
    key === 'f32b2fc9-1' || key === 'd82c30d8-2' || key === '51ffeb23-1' || key === 'c8495a44-1' ? 1 : 0
  ]
  const d =
    key === '69973567-1' ? 2.506 : building === 'tower' ? 4.864 : building === 'civic' ? -2.67 : 0
  const t = focus[key] / width
  return [x + (u - x) * t + ((v - z) * d) / width, z + (v - z) * t - ((u - x) * d) / width]
}
function viewpoint(w, l, r, [x, z], key) {
  if (key === 'c8e55262-0' || key === 'd9f6e803-0') {
    const [a, b] = key === 'c8e55262-0' ? [37.877, -145.489] : [36.612, -143.693]
    if (w.clear(a, b, 0.355)) return [a, b, rounded(Math.atan2(x - a, b - z)), 0.068, 63]
  }
  if (key === 'ba7786af-0') {
    const [a, b] = [37.877, -145.489]
    if (w.clear(a, b, 0.355)) return [a, b, rounded(Math.atan2(x - a, b - z)), 0.061, 36]
  }
  if (key === '0e70d2eb-0' || key.startsWith('4896be16-')) {
    const [a, b] = key === '0e70d2eb-0' ? [75.40229, -155.89413] : [35.993, -145.935]
    if (w.clear(a, b, 0.355)) return [a, b, rounded(Math.atan2(x - a, b - z)), 0.06, 62]
  }
  if (key === 'fd1e4078-0')
    return [-185.23, -173.03, rounded(Math.atan2(x + 185.23, -173.03 - z)), 0.044, 77]
  if (key === 'c8495a44-0')
    return [-182.522, -163.004, rounded(Math.atan2(x + 182.522, -163.004 - z)), 0.157, 78]
  const stop = {
    'ccc35cf8-0': 'takeya',
    'ccc35cf8-1': 'docomo',
    '1df8fe4f-0': 'kaneko-tea',
    '3f3c2405-0': 'greatindia',
    '3f3c2405-1': 'shouten',
    '6c14b33a-0': 'kandaya',
    'c8495a44-1': 'daichiya',
    'b342f771-0': 'hinoya',
    'a9af7f43-0': 'campus',
    'superann-0': 'superhotel',
    '9c7b3891-0': 'veloce',
    '866a44bb-0': 'fukushin',
    '3d41f8b1-0': 'butayama',
    '69973567-0': 'outdoor',
    '69973567-1': 'exit1b',
    'd82c30d8-0': 'espresso',
    'd82c30d8-1': 'den',
    'd82c30d8-2': 'steak',
    'it-tokyo-0': 'it-patio',
    'it-tokyo-2': 'grocer',
    'c8b7bd1b-0': 'iron',
    'c8b7bd1b-1': 'shoes',
    'c8b7bd1b-2': 'koyashi',
    'ae9441cf-0': 'teke',
    '51ffeb23-1': 'pepper',
    '74fcc1e2-0': 'memorial',
    '18bed23d-0': 'hotel',
    'ae9441cf-2': 'seims',
    '4c87d14d-1': 'bankdoor',
    'cd3d456d-1': 'au',
  }[key]
  if (stop) return Object.values(retailStop(stop).pose)
  if (key === 'eea67645-0') return Object.values(retailStop('printshop').pose)
  if (key === 'f32b2fc9-1') {
    const bank = frontSites.find((s) => s.name === 'bank')
    ;({ l, r } = bank.faces[1])
  }
  const a = Math.atan2(r[1] - l[1], r[0] - l[0]),
    sn = Math.sin(a),
    c = Math.cos(a)
  const yaw = Math.atan2(sn, c)
  for (const d of [4.6, 3.7, 2.9, 2.2, 1.7]) {
    const eye = [x - d * sn, z + d * c].map(rounded)
    if (w.clear(...eye, 0.45)) return [...eye, rounded(yaw), 0.045, 70]
  }
}
export function catalogue(mobile = false) {
  const { w, rows } = surveyRetail(mobile)
  const entries = rows.map((item) => {
    const { l, r, key } = item
    const centrePoint = marker(item)
    const spot = routes[key] ?? key
    const here = map.has(key) ? undefined : viewpoint(w, l, r, centrePoint, key)
    const distance = (s) => Math.hypot(s.x - centrePoint[0], s.z - centrePoint[1])
    const address = map.has(spot)
      ? spot
      : here
        ? [...map]
            .filter(([, s]) => s.overlook === undefined)
            .sort(([, a], [, b]) => distance(a) - distance(b))[0]?.[0]
        : undefined
    const market = item.lot === '263ed88b'
    const note =
      item.note ??
      (market
        ? '豊島会館。道案内⑧と店舗写真。1店を2区画で表現。レジ位置と棚割りは推定。'
        : key === 'mart'
          ? '豊島会館とは別の建物の創作店。'
          : '建物外形は地理資料に基づく。店名・用途・間取りは仮設定。')
    return {
      ...item,
      point: centrePoint.map(rounded),
      width: Math.hypot(r[0] - l[0], r[1] - l[1]),
      spot: address,
      here,
      note,
    }
  })
  for (const [key, lot, title, level, rank, point, note] of distinct) {
    entries.push({
      key,
      lot,
      title,
      level,
      rank,
      point,
      spot: key,
      here: key === 'gatefront' ? pharmacy : undefined,
      note,
    })
  }
  return entries
    .map((e) => {
      const [x, z] = e.point
      const inside = edgeDistance(x, z) >= 0
      const group = e.building ? '街路' : e.key === 'owndays' || e.l ? '路面' : '専用'
      // Seed unevaluated entries from how the facade was built, never from access.
      const graphics = e.graphics ??
        graphicsReview.get(e.key) ?? {
          level: 2,
          verdict: '暫定',
        }
      return { ...e, group, inside, graphics }
    })
    .sort((a, b) => a.point[1] - b.point[1] || a.point[0] - b.point[0])
}

export function shopLink(row, sky = 'day') {
  if (!row.spot) return null
  const query = new URLSearchParams({ spot: row.spot, sky, season: 'autumn', people: 'off' })
  if (row.here) query.set('here', row.here.join(','))
  return publicUrl + '?' + query.toString()
}

export function retailReport(rows, version) {
  const list = rows.map((r, i) => {
    const address = shopLink(r)
    const label = address ? '[昼](' + address + ') ・ [雨夜](' + shopLink(r, 'rain') + ')' : '遠景のみ'
    return (
      '| ' +
      [
        i + 1,
        r.title,
        r.group,
        ['平面', '建具', '外から見る', '一部入店可'][r.level],
        'Lv.' + r.graphics.level + '（' + r.graphics.verdict + '）',
        r.rank,
        r.inside ? '内' : '外',
        r.key,
        r.lot ?? '施設図',
        r.width?.toFixed(2) ?? '—',
        label,
        r.note + (r.key === 'esola' ? ' [南面](' + shopLink({ spot: 'southwall' }) + ')' : ''),
      ].join(' | ') +
      ' |'
    )
  })
  const count = (f) => rows.filter(f).length
  return [
    '# 西口の店先を歩く　v' + version,
    '',
    '[品質の基準と点検手順](../retail.md) ・ [写真の出典](../sources.md) ・ [開発ロードマップ](../../ROADMAP.md)',
    '',
    '北から順に掲載。路面' +
      count((r) => r.group === '路面') +
      '区画、街路' +
      count((r) => r.group === '街路') +
      '区画（' +
      new Set(rows.map((r) => r.building).filter(Boolean)).size +
      '棟）、専用' +
      count((r) => r.group === '専用') +
      '地点。うち平面' +
      count((r) => !r.level) +
      '区画。区画の中心が散策範囲外にあるものは「外」。専用施設の位置は代表点。幅の単位はm。路面は模型の間口、街路は旧調査区画の長さを示す。',
    '',
    '創作店舗は地物の位置を基準にCとした。A・Bは主に外観の裏付け。入店範囲と[グラフィックの評価](../retail.md#quality)を別に記録。図の色は従来の入店範囲を示す。豊島会館の2区画は同じコンビニ。街路は地物と旧区画キーを維持。棟内の車路・シャッターや入口は実際の開口を中心に撮影し、幅欄の数値とは区別した。サブウェイは正面を駅側に改めたため、掲載順と幅を更新。写真と異なる部分や推定の内装は[制作記録](../shops.md)を参照。',
    '',
    '[既存店の制作順](../../docs/roadmap/stores.md) ・ [店巡りの' +
      retailViews.length +
      '視点](../retail.md#tour160)で店先と距離を選べる。[街路23棟の制作記録](../reviews/v1.5.7.md)も参照。東武の窓・三仲ビル・エソラに加えて、西口公園のカフェ、劇場のベル・オーブ、飲食店街も選べる。[駅前](../reviews/v1.5.5.md)と[公園・飲食店街](../reviews/v1.5.6.md)の制作記録に実景と推定の範囲を記載。創作の飲食・食品店19店は[通りからの見え方](../reviews/v1.5.6.1.md)も参照。',
    '',
    '![建物と番号](retail.svg)',
    '',
    '| 番号 | 店先 | 区分 | 見える範囲 | グラフィック | 資料 | 散策範囲 | キー | 地物 | 幅 | 本番で見る | 確認できた範囲 |',
    '| ---: | --- | --- | --- | --- | --- | --- | --- | --- | ---: | --- | --- |',
    ...list,
    '',
  ].join('\n')
}

export function retailMap(rows, version) {
  const [avenue, fork, lane, cut, office] = westAreas
  const scale = 7.1
  const X = (x) => +(1545 + x * scale).toFixed(1),
    Y = (z) => +(1640 + z * scale).toFixed(1)
  const draw = ({ p }) => '<polygon points="' + p.map(([x, z]) => X(x) + ',' + Y(z)).join(' ') + '"/>'
  const used = []
  const pins = rows.map((r, i) => {
    const x = X(r.point[0]),
      y = Y(r.point[1])
    let a = x,
      b = y
    for (let n = 0; used.some(([u, v]) => Math.hypot(a - u, b - v) < 39); n++) {
      a = Math.round(x + (41 + Math.floor(n / 16) * 40) * Math.cos(n * 0.393))
      b = Math.round(y + (41 + Math.floor(n / 16) * 40) * Math.sin(n * 0.393))
    }
    used.push([a, b])
    const color = ['#9d6645', '#65598f', '#126668', '#225697'][r.level]
    const url = shopLink(r)?.replaceAll('&', '&amp;')
    const icon =
      '<title>' +
      r.title +
      ' ' +
      r.key +
      '　' +
      r.note +
      '</title><path d="M' +
      x +
      ' ' +
      y +
      ' L' +
      a +
      ' ' +
      b +
      '" stroke="' +
      color +
      '" stroke-width="3"/><circle cx="' +
      a +
      '" cy="' +
      b +
      '" r="18" fill="' +
      color +
      '" stroke="white" stroke-width="2"/><text x="' +
      a +
      '" y="' +
      (b + 6) +
      '" fill="white" font-size="18" text-anchor="middle">' +
      (i + 1) +
      '</text>'
    return url ? '<a href="' + url + '">' + icon + '</a>' : '<g>' + icon + '</g>'
  })
  // Trace the same street-level limits as the walker, including the
  // covered corner that protrudes past the west pavement at West Park.
  const porchCut = (u) => {
    const [x, z] = atOutfitter(u, 0)
    const [a, b] = atOutfitter(u, 1)
    return [forecourtArea.west, z + ((b - z) * (forecourtArea.west - x)) / (a - x)]
  }
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2560 2240" font-family="sans-serif">',
    '<rect width="100%" height="100%" fill="#f7f5ef"/>',
    '<g fill="#dae1e0">',
    ...newFootways(city.roads).map(draw),
    '</g><g fill="#e7e3d8" stroke="#c4c1ba">',
    ...[...city.buildings.filter((b) => !superseded.has(b.id.slice(5, 13))), ...infillBuildings].map(
      (b) => draw({ p: facadeOutline(b.id.slice(5, 13), clockwise(b.p)) }),
    ),
    '</g>',
    '<rect x="0" y="0" width="2560" height="80" fill="#132e3b"/><text x="55" y="52" font-size="32" fill="white">池袋西口　店舗配置図　v' +
      version +
      '　　 ↑ 北　　 破線内が散策範囲</text>',
    '<polygon points="' +
      [
        [fork.west, fork.north],
        [cut.west, fork.north],
        [cut.west, cut.north],
        [cut.east, cut.north],
        [cut.east, fork.north],
        [fork.east, fork.north],
        [fork.east, avenue.north],
        [lane.west, avenue.north],
        [lane.west, lane.north],
        [lane.east, lane.north],
        [lane.east, junctionArea.north],
        [junctionArea.east, junctionArea.north],
        [junctionArea.east, area.north],
        [area.east, area.north],
        [area.east, area.south],
        [area.west, area.south],
        [area.west, forecourtArea.south],
        [forecourtArea.west, forecourtArea.south],
        porchCut(porchArea.left),
        atOutfitter(porchArea.left, porchArea.back),
        atOutfitter(porchArea.right, porchArea.back),
        porchCut(porchArea.right),
        [forecourtArea.west, junctionArea.south],
        [junctionArea.west, junctionArea.south],
        [junctionArea.west, avenue.south],
        [office.east, avenue.south],
        [office.east, office.south],
        [office.west, office.south],
        [office.west, avenue.south],
        [fork.east, avenue.south],
        [fork.east, fork.south],
        [fork.west, fork.south],
      ]
        .map(([x, z]) => X(x) + ',' + Y(z))
        .join(' ') +
      '" fill="none" stroke="#5b635f" stroke-width="3" stroke-dasharray="12 9"/>',
    '<g font-size="25" fill="#344854"><text x="1435" y="1460">西口公園</text><text x="1110" y="1470">東京芸術劇場</text><text x="2175" y="940">駅前広場</text><text x="1000" y="505">西口五差路</text><text x="111" y="327">二又交番前</text><text x="331" y="548">立教通り</text></g>',
    ...pins,
    '<rect y="2160" width="2560" height="80" fill="#fff"/><g font-size="26"><text x="50" y="2210" fill="#9d6645">● 平面</text><text x="250" y="2210" fill="#65598f">● 外観</text><text x="500" y="2210" fill="#126668">● 外から見る</text><text x="820" y="2210" fill="#225697">● 一部入店可</text><text x="1220" y="2210">地物原典　国土交通省 PLATEAU 豊島区 2025</text></g></svg>',
    '',
  ].join('\n')
}
