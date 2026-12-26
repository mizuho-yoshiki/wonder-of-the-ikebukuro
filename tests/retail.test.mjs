import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue, shopLink, retailMap, retailReport } from '../design/retail.mjs'
import { start, spotKey, spots } from '../src/shots.ts'
import { readPose } from '../src/placeLink.ts'
import { Bounds } from '../src/bounds.ts'
import { gameVersion } from '../tools/version.mjs'
import { existsSync, readFileSync } from 'node:fs'

const rows = catalogue()
const version = gameVersion(JSON.parse(readFileSync('package.json')).version)
test('店舗台帳で同一店の複数区画・専用施設・範囲外を区別する', () => {
  assert.equal(rows.length, 70)
  assert.equal(new Set(rows.map((r) => r.key)).size, rows.length)
  assert.equal(rows.filter((r) => r.group === '路面').length, 34)
  assert.equal(rows.filter((r) => r.group === '汎用').length, 31)
  assert.equal(rows.filter((r) => r.style !== undefined && r.inside).length, 20)
  assert.equal(rows.filter((r) => r.group === '専用').length, 5)
  assert.deepEqual(
    rows
      .filter((r) => r.lot === '263ed88b')
      .map((r) => r.key)
      .sort(),
    ['sushi', 'tea'],
  )
  assert.deepEqual(
    rows
      .filter((r) => r.level === 3)
      .map((r) => r.key)
      .sort(),
    ['cafe', 'taito'],
  )
  assert.equal(rows.find((r) => r.key === 'gatefront').level, 2)
  assert.deepEqual(rows, catalogue(true))
})
test('店先ごとに昼夜の直通リンクを検査し、立体度と資料の確度を別に示す', () => {
  const bounds = new Bounds()
  for (const r of rows) {
    assert.ok(r.title && r.rank && r.note && [0, 1, 2, 3].includes(r.level), r.key)
    if (r.inside) assert.ok(r.spot, r.key)
    if (!r.spot) continue
    if (!spots.some((_, i) => spotKey(i) === r.key)) assert.ok(r.here, r.key)
    for (const sky of ['day', 'rain']) {
      const url = shopLink(r, sky)
      assert.equal(new URL(url).hostname, 'wonder-of-the-ikebukuro.vercel.app')
      const a = start(url)
      assert.equal(spotKey(a.i), r.spot)
      assert.equal(a.weather, sky)
      if (r.here) {
        const pose = readPose(new URL(url).searchParams.get('here'), (x, z) => bounds.clear(x, z))
        assert.ok(pose, r.key)
        const angle = Math.atan2(r.point[0] - pose.x, pose.z - r.point[1])
        assert.ok(Math.cos(angle - pose.yaw) > 0.79, r.key)
      }
    }
  }
  const report = retailReport(rows, version)
  const svg = retailMap(rows, version)
  assert.equal((svg.match(/<circle /g) ?? []).length, rows.length)
  for (const r of rows) {
    assert.ok(report.includes('| ' + r.key + ' |'), r.key)
    assert.ok(svg.includes(r.key + '　' + r.note), r.key)
  }
  // Vercel deliberately excludes design/output. Also catch stale files in a checkout.
  if (existsSync('design/output/retail.md') || existsSync('design/output/retail.svg')) {
    assert.equal(readFileSync('design/output/retail.md', 'utf8'), report)
    assert.equal(readFileSync('design/output/retail.svg', 'utf8'), svg)
  }
})

test('実在店の資料と仮店舗を分け、エソラ両面のカメラが各区画を向く', () => {
  assert.equal(rows.find((r) => r.key === 'mart').rank, 'C')
  assert.notEqual(rows.find((r) => r.key === 'mart').lot, rows.find((r) => r.key === 'tea').lot)
  const report = retailReport(rows, version)
  for (const [spot, [x, z]] of [
    ['esola', rows.find((r) => r.key === 'esola').point],
    ['southwall', [63.6, 48.7]],
  ]) {
    const url = shopLink({ spot })
    assert.ok(report.includes(url))
    const a = start(url)
    assert.equal(spotKey(a.i), spot)
    const s = spots[a.i]
    assert.ok(Math.cos(Math.atan2(x - s.x, s.z - z) - s.yaw) > 0.72, spot)
  }
})
