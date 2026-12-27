// Build the self-contained comparison in design/views from locally captured
// frames. No outside requests, customer photos or game code in this viewer.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { retailFronts, retailPose, retailStop } from '../../src/shops/retailViews.ts'
import { streetRecord } from '../../design/addresses.mjs'

const root = process.argv[2] || 'workbench/fronts/output/compare'
const survey = JSON.parse(readFileSync(new URL('survey.json', import.meta.url)))
const rows = [
  [
    'donut',
    '二階の窓際と一階右端のビル玄関を目印に、ドーナツの段とトレーへ近づいてみてください。',
    '売場の奥行きと商品の種類は推定です。',
  ],
  [
    'grill',
    '電球の下にのれん、その手前に冷凍庫。足元の瓶ケースや金属の樽まで見渡せます。',
    '厨房と奥の卓数、短冊の品書きは推定です。',
  ],
  [
    'supper',
    '木格子と曇りガラスが重なる小さな店です。のれんの脇から焼き台がのぞきます。',
    '建物の位置に合わせて設計した架空の串焼き店です。',
  ],
  [
    'sandwich',
    'エイブルと並ぶ入口から、壁に沿う席と注文台を見比べられます。具材の色や容器も一つずつ変えました。',
    '店の境界と座席の位置は推定です。',
  ],
  [
    'stretch',
    '左側の階段と右側の黒い店構えが目印。受付の奥に施術台、左には夜も点く地下のバーの看板があります。',
    '受付や施術台の配置は推定です。',
  ],
  [
    'print',
    '斜めに切った角の掲示を回り込むと入口。ガラスの奥に複合機と赤い作業椅子があります。',
    '機器の配置とブラインドの開閉時刻は推定です。',
  ],
  [
    'passage',
    '持ち帰りの窓口に弁当の見本と温かいおかず。隣の閉じた区画との明るさの差も見てください。',
    '業態から創作した持ち帰り店です。',
  ],
  [
    'media',
    '青い壁と赤い庇の下に、背表紙の色や並べ方の違う棚が続きます。',
    '2011年の街並みを参考にした架空の店です。現在のテナントは未確認です。',
  ],
  [
    'family',
    '角を回る三色の帯、目隠しのある窓と透明な入口。冷蔵ケースは扉ごとに品ぞろえを変えました。',
    '棚とレジの配置、広告は推定です。',
  ],
]
const conditions = [
  ['dusk', '夕方', '17:34', 'dusk'],
  ['noon', '昼', '12:20', 'day'],
  ['late', '深夜', '23:35', 'night'],
  ['mobile', '雨の夜・縦', '19:25', 'rain'],
]
const first = retailFronts.findIndex(({ views }) => views[0][0] === 'donut')
assert(first >= 0)
const tour = rows.map(([key, look, note], index) => {
  const { title, views } = retailFronts[first + index]
  const { rank, graphics } = streetRecord(key, survey[key].bays[0])
  return { key, title, look, note, rank, level: graphics.level, ids: views.map((v) => v[0]) }
})
assert.equal(tour.at(-1).ids.at(-1), 'fm-chilled')
const frames = {}
for (const [condition, , clock, sky] of conditions) {
  const pair = condition === 'dusk' ? ['before', 'dusk'] : ['old-' + condition, condition]
  const phone = condition === 'mobile'
  const [h, m] = clock.split(':').map(Number)
  for (const [index, dir] of pair.entries()) {
    const log = JSON.parse(readFileSync(join(root, dir, 'views.json')))
    assert.equal(log.version, index ? '1.5.7' : '1.5.6.2', dir)
    assert.deepEqual(
      [log.season, log.sky, log.clock, log.phone, log.lite],
      ['autumn', sky, clock, phone, phone],
      dir,
    )
    assert.deepEqual(
      log.viewport,
      phone ? { width: 390, height: 754 } : { width: 920, height: 560 },
      dir,
    )
    const map = new Map(log.results.map((r) => [r.id, r]))
    for (const { ids, key } of tour)
      for (const id of ids) {
        const r = map.get(id)
        assert.ok(r?.clear && !r.failed?.length, dir + ' ' + id)
        assert.deepEqual(r.pose, Object.values(retailPose(retailStop(id), phone)), dir + ' ' + id)
        assert.equal(r.minute, h * 60 + m, dir + ' ' + id)
        assert.equal(r.wetness, sky === 'rain' ? 1 : 0, dir + ' ' + id)
        if (index) assert.ok(r.loaded.includes(key), dir + ' ' + id)
      }
  }
  for (const entry of tour) {
    for (const id of entry.ids) {
      frames[id + '-' + condition] = pair.map((dir) => {
        const path = join(root, dir, id + '.jpg')
        const buf = execFileSync('convert', [path, '-strip', '-quality', '87', 'webp:-'])
        return 'data:image/webp;base64,' + buf.toString('base64')
      })
    }
  }
}
const template = readFileSync(new URL('album.html', import.meta.url), 'utf8')
const inline = (obj) => JSON.stringify(obj).replaceAll('<', '\\u003c')
const html = template.replace('/*DATA*/', () => inline({ tour, conditions, frames }))
writeFileSync('design/views/1.5.7.html', html)
console.log(
  tour.length,
  'stops,',
  Object.keys(frames).length,
  'pairs,',
  Buffer.byteLength(html),
  'bytes',
)
