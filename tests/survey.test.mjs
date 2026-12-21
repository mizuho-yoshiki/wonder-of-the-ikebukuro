import test from 'node:test'
import assert from 'node:assert/strict'
import { nearby } from '../src/shots.ts'
import { comparison, average } from '../design/photo5.mjs'
import { mapData } from '../design/survey.mjs'
import { plazaOutline, plazaBands } from '../src/pavingPlan.ts'
import { tactile, warning, relief } from '../src/tactile.ts'
import { west, localWest, stationOffset } from '../src/west.ts'
import { booth } from '../src/square.ts'

test('写真5の赤と青の9点は前後と左右の順序を維持し、同一カメラでも旧配置より近い', () => {
  const p = Object.fromEntries(comparison.map((r) => [r.id, r.after]))
  assert.equal(comparison.length, 9)
  for (const r of comparison) assert.ok(r.after.delta < 12, r.label)
  assert.ok(p.hope2.x < p.panel.x && p.hope2.y > p.panel.y)
  assert.ok(p.hope0.x < p.jr.x && p.jr.x < p.hope1.x)
  assert.ok(p.jr.y < p.hope0.y && p.hope0.y < p.hope1.y)
  assert.ok(
    p.hope1.x < p.post0.x && p.post0.x < p.lift.x && p.lift.x < p.post1.x && p.post1.x < p.post2.x,
  )
  assert.ok(p.lift.y > p.post2.y)
  assert.ok(average('placement') < average('before'))
  assert.ok(average('after') < average('placement'))
})

test('照合マップの各項目には一意のID、出典、次の確認点、有効な散策地点がある', () => {
  const { records, ranks, sources, parcels } = mapData()
  const ids = new Set()
  for (const r of records) {
    assert.ok(!ids.has(r.id), r.id)
    ids.add(r.id)
    assert.ok(Object.hasOwn(ranks, r.rank) && r.gap && r.known && r.refs.length > 0, r.id)
    for (const k of r.refs) assert.ok(Object.hasOwn(sources, k), k)
    assert.ok(r.shape.length >= 2 && r.shape.flat().every(Number.isFinite), r.id)
    if (r.property)
      assert.ok(
        parcels.some((p) => p[0] === r.property),
        r.id,
      )
    assert.ok(
      nearby.some((s) => s.slug === r.spot),
      r.spot,
    )
  }
  for (const r of comparison) assert.ok(ids.has(r.id))
  assert.ok(ids.has('cycle-b1') && ids.has('passage'))
})

test('広場の舗装・点字の案内は実際の地面を描くデータと共通で、EV前の支線は直交する', () => {
  const { studs, outline, bands } = mapData()
  assert.deepEqual(outline, plazaOutline)
  assert.deepEqual(bands, plazaBands)
  const lift = booth.u + stationOffset
  assert.ok(
    studs.some(
      (line) =>
        line.some(([u, d]) => u === 33.97 && d === 13) &&
        line.slice(-2).every(([u]) => Math.abs(u - lift) < 0.01),
    ),
  )
  const toLane = tactile.find((line) =>
    line.some(([x, z]) => Math.abs(localWest(x, z)[1] - 29.15) < 0.01),
  )
  assert.deepEqual(toLane[0], west(33.97, 21.64))
  assert.ok(toLane.at(-1).every(Number.isFinite))
  for (const junction of [west(7.73, 13), west(33.97, 13), west(33.97, 21.64), west(lift, 13)]) {
    assert.equal(
      warning.filter(([x, z]) => Math.hypot(x - junction[0], z - junction[1]) < 0.001).length,
      1,
    )
    for (const [x, z, u, v] of relief()) {
      const t = Math.max(
        0,
        Math.min(
          1,
          ((junction[0] - x) * (u - x) + (junction[1] - z) * (v - z)) /
            ((u - x) ** 2 + (v - z) ** 2),
        ),
      )
      assert.ok(Math.hypot(x + t * (u - x) - junction[0], z + t * (v - z) - junction[1]) > 0.28)
    }
  }
})
