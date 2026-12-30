import { title, notice, ticket } from '../src/shops/hours.ts'
import { blank } from '../src/shops/signs.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  clockAt,
  fountainAt,
  fountainLabel,
  formatMinute,
  parkDate,
  preset,
  readMinute,
  skyAt,
  trading,
} from '../src/timetable.ts'
import { times } from '../src/calendar.ts'
import { frontage } from '../src/frontage.ts'
import { ribs, warning, accessCovers, gateRows, avenueRows } from '../src/tactile.ts'
import { readFileSync } from 'node:fs'

test('噴水は8時から毎時3回、各11分間。19時40分が最終回', () => {
  let active = 0,
    starts = 0,
    prev = false
  for (let m = 0; m < 1440; m++) {
    const next = fountainAt(515, m).active
    if (next) active++
    if (!prev && next) {
      starts++
      assert.equal(m % 20, 0)
    }
    prev = next
  }
  assert.equal(starts, 36)
  assert.equal(active, 36 * 11)
  for (const [at, on] of [
    ['07:59', false],
    ['08:00', true],
    ['08:10', true],
    ['08:11', false],
    ['08:20', true],
    ['19:50', true],
    ['19:51', false],
    ['20:00', false],
  ])
    assert.equal(fountainAt(515, readMinute(at)).active, on)
  assert.match(fountainLabel(515, 1191), /翌朝/)
})
test('東京日付で運転期間と夏の水盤を切り替える', () => {
  assert.equal(parkDate('local', new Date('2026-12-07T14:59:59Z')), 1207)
  assert.equal(parkDate('local', new Date('2026-12-07T15:00:00Z')), 1208)
  for (const d of [1208, 1231, 101, 427]) assert.equal(fountainAt(d, 720).active, false)
  for (const d of [428, 802, 1001, 1207]) assert.equal(fountainAt(d, 720).active, true)
  for (const d of [803, 930, parkDate('summer')]) {
    assert.equal(fountainAt(d, 719).summer, false)
    assert.equal(fountainAt(d, 735).active, true)
    assert.equal(fountainAt(d, 1019).summer, true)
    assert.equal(fountainAt(d, 1020).summer, false)
  }
  assert.equal(fountainAt(802, 735).active, false)
  assert.equal(fountainAt(1001, 735).active, false)
})
test('どの開始時刻でも180秒で一周し、日付をまたいで進む', () => {
  for (const t of times) {
    assert.equal(clockAt(t, 0), preset[t])
    assert.equal(clockAt(t, 180), preset[t])
    let delta = 0
    for (let j = 0; j < 1800; j++) delta += (clockAt(t, (j + 1) / 10) - clockAt(t, j / 10) + 1440) % 1440
    assert.ok(Math.abs(delta - 1440) < 0.00001)
    assert.equal(skyAt(preset[t], t === 'rain'), t)
  }
  for (const q of [null, '08', '9:1', '23:70', '24:00', '1e:01']) assert.equal(readMinute(q), null)
  for (let j = 0; j < 1440; j++) assert.equal(readMinute(formatMinute(j)), j)
})
test('業種ごとの開閉と日付をまたぐ営業時間', () => {
  for (const m of [0, 59, 419, 719, 1330, 1439]) assert.equal(trading('mart', m), true)
  for (const [key, start, end] of [
    ['cafe', 420, 1320],
    ['ramen', 660, 120],
    ['izakaya', 960, 60],
    ['books', 600, 1260],
    ['charcoal', 1020, 0],
    ['bakery', 420, 1140],
  ]) {
    assert.equal(trading(key, start - 1), false)
    assert.equal(trading(key, start), true)
    assert.equal(trading(key, (end + 1439) % 1440), true)
    assert.equal(trading(key, end), false)
  }
})
test('間口だけで判断せず、道幅のない側面と中庭に店を出さない', () => {
  const box = (a, b, x, z) => ({
    p: [
      [a, b],
      [a, z],
      [x, z],
      [x, b],
    ],
  })
  const a = [0, 0],
    b = [7, 0],
    roads = [box(-1, 0.1, 9, 6)]
  assert.equal(frontage({ roads, buildings: [] })(a, b), true)
  assert.equal(frontage({ roads, buildings: [box(0, 2, 7, 6)] })(a, b), false)
  assert.equal(frontage({ roads, buildings: [box(0, 3, 1, 4)] })(a, b), false)
  assert.equal(frontage({ roads: [], buildings: [] })(a, b), false)
  assert.equal(frontage({ roads, buildings: [] })(a, [2, 0]), false)
  const city = JSON.parse(readFileSync('public/city.json', 'utf8'))
  assert.equal(frontage(city)([81.86, -13.77], [75.4, -13.526]), true)
})
test('警告ブロックは全て誘導路に接続し、マンホールを避ける', () => {
  const lines = [...ribs()]
  for (const tile of warning) {
    // A single landing now spans both escalator lanes. Every tile must
    // be reachable from a rib endpoint over contiguous studded modules.
    const station = avenueRows.find((r) => r.tiles.includes(tile))
    const row = station ?? gateRows.find((r) => r.tiles.includes(tile))
    // The station flights connect from the end of the row instead of
    // detouring over the centre stud. Both edges must stay on the pavement.
    const [a, b] = station
      ? station.tiles[
          station.head.code === '9' || station.head.code === '10' ? 0 : station.tiles.length - 1
        ]
      : row
        ? row.head.outside
        : tile
    if (row) {
      assert.equal(row.tiles[Math.floor(row.tiles.length / 2)], row.head.outside)
      for (let i = 1; i < row.tiles.length; i++) {
        const [x, z] = row.tiles[i - 1],
          [u, v] = row.tiles[i]
        assert.ok(warning.includes(row.tiles[i - 1]) && warning.includes(row.tiles[i]))
        assert.ok(Math.abs(Math.hypot(x - u, z - v) - 0.55) < 1e-6)
      }
      for (const [x, z] of accessCovers) assert.ok(Math.hypot(x - tile[0], z - tile[1]) > 0.65)
    }
    assert.ok(lines.some(([x, z, u, v]) => (x === a && z === b) || (u === a && v === b)))
  }
  for (const [x, z, u, v] of lines) {
    const n = Math.ceil(Math.hypot(u - x, v - z) * 10)
    for (let i = 0; i <= n; i++)
      for (const [a, b] of accessCovers)
        assert.ok(Math.hypot(a - x - ((u - x) * i) / n, b - z - ((v - z) * i) / n) > 0.65)
  }
})

test('閉店札と3店の商品ラベルに他の印刷や白い領域が重ならない', () => {
  const keys = [
    'izakaya',
    'ramen',
    'rice',
    'flowers',
    'gyoza',
    'charcoal',
    'records',
    'noodles',
    'books',
    'bakery',
    'bottles',
    'tea',
    'sushi',
    'produce',
    'soba',
    'cafe',
  ]
  const items = [
    blank,
    ...keys.flatMap((key) => [title(key), notice(key)]),
    ...Array.from({ length: 12 }, (_, i) => ticket(i)),
  ]
  for (const [i, [x, y, w, h]] of items.entries()) {
    assert.ok(x >= 0 && y >= 0 && x + w <= 2048 && y + h <= 1024)
    for (const [a, b, c, d] of items.slice(i + 1))
      assert.ok(x + w <= a || x >= a + c || y + h <= b || y >= b + d)
  }
})
