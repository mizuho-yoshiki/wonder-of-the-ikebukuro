import test from 'node:test'
import assert from 'node:assert/strict'
import { nearby } from '../src/shots.ts'
import { comparison, average } from '../design/photo5.mjs'
import { mapData } from '../design/survey.mjs'
import { plazaOutline, plazaBands } from '../src/pavingPlan.ts'
import { tactile, warning, relief, boardingU } from '../src/tactile.ts'
import {
  west,
  localWest,
  stationOffset,
  crossingFork,
  plazaWalk,
  rotaryElbow,
  stationCrossing,
  rotaryCrossing,
  plazaLanding,
} from '../src/west.ts'
import { booth } from '../src/square.ts'

test('写真5の赤と青の9点は前後と左右の順序を維持し、同一カメラでも旧配置より近い', () => {
  const p = Object.fromEntries(comparison.map((r) => [r.id, r.after]))
  assert.equal(comparison.length, 9)
  for (const r of comparison) assert.ok(r.after.delta < 12, r.label)
  assert.ok(p.hope2.x < p.panel.x && p.hope2.y > p.panel.y)
  assert.ok(p.hope0.x < p.jr.x && p.jr.x < p.hope1.x)
  assert.ok(p.jr.y < p.hope0.y && p.hope0.y < p.hope1.y)
  assert.ok(p.hope1.x < p.post0.x && p.post0.x < p.lift.x && p.lift.x < p.post1.x && p.post1.x < p.post2.x)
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
  assert.ok(
    tactile.some(
      (line) => line[0] === crossingFork && line[1] === rotaryElbow && line[2] === rotaryCrossing[1],
    ),
  )
  for (const junction of [
    west(boardingU, 13),
    west(33.97, 13),
    plazaWalk[1],
    crossingFork,
    rotaryElbow,
    west(lift, 13),
  ]) {
    assert.equal(warning.filter(([x, z]) => Math.hypot(x - junction[0], z - junction[1]) < 0.001).length, 1)
    for (const [x, z, u, v] of relief()) {
      const t = Math.max(
        0,
        Math.min(
          1,
          ((junction[0] - x) * (u - x) + (junction[1] - z) * (v - z)) / ((u - x) ** 2 + (v - z) ** 2),
        ),
      )
      assert.ok(Math.hypot(x + t * (u - x) - junction[0], z + t * (v - z) - junction[1]) > 0.28)
    }
  }
})

test('二つの横断口は分岐を共有し、最後の直線が白線の中心軸に沿う', () => {
  for (const [[far, near], turn, landing] of [
    [stationCrossing, crossingFork, plazaLanding],
    [rotaryCrossing, rotaryElbow, rotaryCrossing[1]],
  ]) {
    const [x, z] = landing
    const dx = far[0] - near[0],
      dz = far[1] - near[1]
    assert.ok(Math.abs((x - turn[0]) * dz - (z - turn[1]) * dx) < 1e-6)
    assert.ok(((x - turn[0]) * dx + (z - turn[1]) * dz) / Math.hypot(dx, dz) > 3)
    assert.ok(
      tactile.some((line) =>
        line.some((p, i) => p === landing && (line[i - 1] === turn || line[i + 1] === turn)),
      ),
    )
  }
})

test('ロータリーの地上案内と階段下の確度を分け、分岐は現行の通行座標を使う', () => {
  const byId = Object.fromEntries(mapData().records.map((r) => [r.id, r]))
  assert.match(byId.cycle3.title, /地下駐車場/)
  assert.match(byId.cycle4.title, /地下通路/)
  for (const [id, ref] of [
    ['cycle3', 'north24'],
    ['cycle4', 'south24'],
  ]) {
    assert.ok(byId[id].refs.includes(ref))
    assert.equal(byId[id].rank, 'A')
  }
  for (const id of ['cycle-north-b1', 'cycle-b1']) {
    assert.equal(byId[id].rank, 'D')
    assert.doesNotMatch(byId[id].known, /駐輪/)
  }
  const points = byId['plaza-landings'].shape
  for (const [i, end] of [plazaLanding, crossingFork, rotaryElbow, rotaryCrossing[1]].entries()) {
    const [u, v] = localWest(...end)
    assert.ok(Math.hypot(u - points[i][0], v - points[i][1]) < 0.01)
  }
})

test('駅北側の照合地点は敷地の輪郭を使い、散策域内から対象に視線を向ける', async () => {
  const { readPose } = await import('../src/placeLink.ts')
  const { Bounds } = await import('../src/bounds.ts')
  const limits = new Bounds()
  const { records, parcels } = mapData()
  const byId = new Map(records.map((r) => [r.id, r]))
  for (const id of ['pharmacy', 'west-koban', 'north-silver', 'north-awning']) {
    const r = byId.get(id)
    assert.deepEqual(r.shape, parcels.find(([key]) => key === r.property)[1], id)
    const pose = readPose(r.pose.join(','), (x, z) => limits.clear(x, z))
    assert.ok(pose, id)
    const { x, z, yaw, fov } = pose
    const half = Math.atan(1.5 * Math.tan((fov * Math.PI) / 360))
    const visible = r.shape.some(([u, d]) => {
      const [a, b] = west(u, d)
      const direction = Math.atan2(a - x, z - b) - yaw
      return Math.cos(direction) > Math.cos(half)
    })
    assert.ok(visible, id)
  }
  for (const id of ['taxi', 'garage']) assert.ok(byId.get(id).refs.includes('taxi26'))
  assert.ok(byId.get('west-koban').refs.includes('koban24'))
})
