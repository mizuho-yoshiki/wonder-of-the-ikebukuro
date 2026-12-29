import test from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { cafeBounds, bar, inCafe, covered } from '../src/district.ts'
import { procession } from '../src/routes.ts'
import { customerId, serviceTime } from '../src/appointment.ts'
import { terraceYaw } from '../src/cafeDeck.ts'
import { cafeDoorAngle } from '../src/shops/openings.ts'
import { parkSun } from '../src/trial/sun.ts'
import {
  pointAt,
  length,
  guide,
  fixed,
  bend,
  walkLens,
  view,
  points,
  options,
  rows,
  hasLife,
  hasLight,
} from '../src/trial/walk.ts'
import { Recorder, cautions, contrasts, repeatOffsets, suggestions, summarize } from '../src/trial/record.ts'

const config = (s) => options(new URLSearchParams(s))
test('散策は明示した条件のみ。伏せた順序と時分・季節・人数はURLの旧パラメータから独立', () => {
  for (const other of ['', 'spot=gosaro', 'trial=', 'trial=0', 'trial=all', 'trial=night', 'compare=1'])
    assert.equal(config(other), undefined)
  const q = config('trial=blind&sky=rain&people=off&at=09:00&seed=-1')
  assert.deepEqual([q.time, q.season, q.people, q.seed, q.open], [19 * 60 + 44, 'autumn', true, 206, true])
  assert.equal(config('trial=repeat').repeat, true)
  const close = config('trial=B&at=22:10&people=off&seed=713')
  assert.equal(close.open, false)
  assert.equal(close.sky, 'night')
  assert.equal(config('trial=D&at=06:59').label, '朝')
  assert.equal(config('trial=A&at=12:04&sky=rain').label, '雨')
  assert.equal(close.people, false)
  assert.equal(close.seed, 713)
  const pairs = new Set()
  for (const row of rows) {
    assert.equal([...row].sort().join(''), 'ABCD')
    for (let i = 0; i < 3; i++) pairs.add(row.slice(i, i + 2))
  }
  for (let j = 0; j < 4; j++) assert.equal(new Set(rows.map((row) => row[j])).size, 4)
  assert.equal(pairs.size, 12)
  assert.deepEqual(
    Array.from('ABCD', (s) => [hasLight(s), hasLife(s)]),
    [
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ],
  )
})
test('西口公園の時刻と太陽。朝は東、昼は南、夕は西。東京の夏冬で南中高度が変わる', () => {
  const alt = (s, m) => (Math.asin(parkSun(s, m).y) * 180) / Math.PI
  assert.ok(parkSun('spring', 480).x > 0 && parkSun('summer', 16 * 60).x < 0)
  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    assert.ok(parkSun(season, 724).z > 0)
    assert.ok(parkSun(season, 1184).y < 0)
    for (let m = 0; m < 1440; m += 15) {
      const { x, y, z } = parkSun(season, m)
      assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 1e-10)
    }
  }
  const { x, z } = parkSun('autumn', 724)
  assert.ok(Math.abs(alt('autumn', 724) - 45.18) < 0.4)
  assert.ok(Math.abs(180 - (Math.atan2(x, z) * 180) / Math.PI - 193.13) < 0.4)
  assert.ok(alt('summer', 724) > alt('winter', 724) + 31)
})
test('水盤・テラス・入口・注文台・窓側。全停止地点と往復で、半径31 cmが収まる', () => {
  const w = new Bounds()
  cafeBounds(w)
  assert.ok(Math.abs(length - 46.798885) < 0.001)
  for (const name of Object.keys(points)) {
    const { x, z } = view(name)
    assert.ok(w.clear(x, z, 0.31), name)
  }
  for (let j = -1; j < 941; j++) assert.ok(w.clear(...pointAt(j * 0.05), 0.31))
  const door = view('threshold')
  const lightAngle = cafeDoorAngle + terraceYaw
  assert.ok(Math.abs(lightAngle - (Math.atan2(door.z, door.x) + terraceYaw)) * 19 < 0.002)
  assert.ok(walkLens(0.46) > 94 && walkLens(0.38) <= 99 && walkLens(1.74) === 62)
  assert.ok(Math.abs(bend(3, -3, 0.5) - Math.PI) < 1e-9)
})
function visitor(mobile) {
  const w = new Bounds()
  cafeBounds(w)
  const { visit, agents } = procession(w, mobile)
  return { w, visit, guest: agents.find((a) => a.tour.actor === customerId) }
}
for (const rainy of [false, true]) {
  test((rainy ? '雨' : '晴れ') + 'の往復。時刻・接客・客との距離・視線を実際の経路で検査', () => {
    const { visit, guest } = visitor(rainy)
    const g = guide()
    const stops = {}
    let seen = false,
      lastSpeed = 0,
      metres = 0,
      min = Infinity
    for (let k = 1; k < 90 / fixed; k++) {
      const before = g.sight
      g.step(k, seen && visit.stage() !== 'order', visit.inWay, visit.customer())
      const { x, z, yaw } = g.sight
      const ds = Math.hypot(x - before.x, z - before.z)
      metres += ds
      assert.ok(ds <= 2.25 * fixed + 0.0001)
      const speed = (bend(before.yaw, yaw, 1) - before.yaw) / fixed
      assert.ok(Math.abs(speed) <= 1.5, 'turn rate')
      assert.ok(Math.abs(speed - lastSpeed) <= 5.801 * fixed, 'jerky turn')
      lastSpeed = speed
      visit.step(fixed, 724, rainy, [x, z])
      if (visit.stage() === 'order') {
        assert.equal(g.leg, 'exchange')
        seen = true
      }
      min = Math.min(min, Math.hypot(guest.p[0] - x, guest.p[1] - z))
      stops[g.leg] ??= k * fixed
      if (g.leg === 'end') break
    }
    assert.ok(min > 0.73, 'closest ' + min)
    assert.ok(seen)
    assert.ok(stops.window > 30 && stops.exchange > 35 && stops.return >= 55)
    assert.ok(stops.end >= 74 && stops.end < 84, JSON.stringify(stops))
    assert.ok(Math.abs(metres - 2 * length) < 0.04)
    assert.equal(g.progress, 1)
  })
  for (const situation of ['yield', 'order', 'door', 'bend', 'tangent']) {
    test((rainy ? '雨' : '晴れ') + 'の店内での待機と再開 ' + situation, () => {
      const { visit, guest, w } = visitor(!rainy)
      const stop = view(situation === 'door' ? 'threshold' : 'bar')
      const [x, z] =
        situation === 'bend'
          ? bar(12.6, -6.02)
          : situation === 'tangent'
            ? bar(12.8, -6.02)
            : [stop.x, stop.z]
      let min = 100,
        wait = 0,
        ordered = false
      const release = rainy ? 40 : 46
      for (let i = 0; i < 95 * 60; i++) {
        const p = situation === 'yield' && i > release * 60 ? pointAt(length) : [x, z]
        visit.step(fixed, 724, rainy, p)
        assert.ok(w.clear(...guest.p, 0.255))
        const gap = Math.hypot(guest.p[0] - p[0], guest.p[1] - p[1])
        min = Math.min(min, gap)
        if (visit.yielding()) wait += fixed
        if (visit.stage() === 'order') {
          assert.ok(inCafe(...guest.p))
          ordered = true
          const [x, z] = guest.p
          assert.ok(visit.inWay(x - 0.65, z, x - 0.52, z))
          assert.ok(!visit.inWay(x - 0.46, z, x - 0.49, z))
        }
        if (visit.stage() === 'done') break
      }
      assert.equal(visit.stage(), 'done')
      assert.ok(min > 0.739 && wait > 0, 'gap ' + min + ' wait ' + wait)
      assert.equal(ordered, situation === 'yield')
    })
  }
}
test('歩行実時間の集計。処理落ちを含め、休憩を除く。欠測を0点や0msにしない', () => {
  assert.equal(summarize([]), undefined)
  const r = new Recorder()
  const renderer = {
    info: { memory: { textures: 39 }, render: { calls: 104, triangles: 33001 } },
    domElement: { width: 800, height: 600 },
  }
  for (const t of [0, 16, 36, 171]) r.frame(t, renderer)
  r.pause()
  for (const t of [3000, 3015, 3033]) r.frame(t, renderer)
  r.record('door', 2.2186)
  r.record('door', 5)
  const s = r.report()
  assert.deepEqual(
    [s.frames, s.p50, s.p95, s.p99, s.slow, s.verySlow, s.events.door],
    [5, 18, 135, 135, 1, 1, 2.219],
  )
  assert.equal(s.calls, 104)
  const scores = [...'BDAC'].map((condition, i) => ({
    condition,
    scores: [[3, 6, 2, 4][i], null],
    heard: true,
    guided: true,
    finished: true,
    stats: { buffer: '920×560', p95: 30, events: { order: 44, leave: 50 } },
  }))
  assert.deepEqual(contrasts(scores, 0), { light: [1, 2], life: [2, 3], together: 1 })
  assert.equal(contrasts(scores, 1), undefined)
  const slow = structuredClone(scores)
  slow[0].stats = { ...slow[0].stats, readyMs: 2400, slowPerMinute: 3, p95: 35 }
  slow[2].stats = { ...slow[2].stats, readyMs: 1380, slowPerMinute: 0.5, p95: 30 }
  assert.equal(suggestions(slow).length, 2)
  assert.equal(cautions(slow).length, 1)
  assert.equal(contrasts(slow, 0), undefined)
  const missing = structuredClone(scores)
  delete missing[1].stats.p95
  assert.deepEqual(cautions(missing), ['滑らかさを測れなかった回あり'])
  assert.equal(contrasts(missing, 0), undefined)
  const pair = [scores[2], { ...scores[2], scores: [4, 7] }]
  assert.deepEqual(repeatOffsets(pair), [2, null, null, null])
  assert.equal(repeatOffsets(scores), undefined)
  for (const [key, bad] of Object.entries({
    heard: false,
    finished: false,
    guided: false,
    stats: { mixed: true, events: {} },
  })) {
    const data = structuredClone(scores)
    data[1][key] = bad
    assert.equal(contrasts(data, 0), undefined)
  }
})
test('受け渡し後、店員が最後の一歩を戻すまで接客を続ける', () => {
  assert.ok(serviceTime >= 6.47)
})
for (const [raining, point] of [
  [false, [9.1, 1.7]],
  [false, [9.3, 0.36]],
  [true, [13.38, -0.16]],
  [true, [13.62, -1.48]],
]) {
  test('集合場所が使われているとき、同じ広場かテラスの空いた場所で話す ' + point, () => {
    const { w, guest, visit } = visitor(raining)
    let min = 100,
      chat = false,
      ordered = false
    for (let k = 0; k < 95 * 60; k++) {
      visit.step(fixed, 724, raining, point)
      min = Math.min(min, Math.hypot(guest.p[0] - point[0], guest.p[1] - point[1]))
      assert.ok(w.clear(...guest.p, 0.255), 'wall ' + guest.p)
      if (visit.stage() === 'chat') {
        chat = true
        assert.equal(covered(...guest.p), raining)
      }
      ordered ||= visit.stage() === 'order'
      if (visit.stage() === 'done') break
    }
    assert.ok(min > 0.739, 'distance ' + min)
    assert.ok(chat && ordered)
    assert.equal(visit.stage(), 'done')
  })
}
test('初回と再訪を独立に扱い、p95・待ち・長いフレームの個別変動を見て再測定する', async () => {
  const { trialCost } = await import('../tools/dev/trial-cost.mjs')
  const rows = (...times) =>
    times.map((p95) => ({
      p95,
      readyMs: 1230,
      slowPerMinute: 0,
      events: { leave: 51, 'walk/end': 78 },
      buffer: '720×510',
      simSeconds: 78.3,
    }))
  const base = rows(20, 20, 20, 20, 20)
  assert.equal(trialCost(base, rows(21, 22)).result, 'incomplete')
  assert.equal(trialCost(base, rows(22, 22, 22)).result, 'within')
  assert.equal(trialCost(base, rows(23, 23, 23)).result, 'hold')
  assert.equal(trialCost(base, rows(23, 22, 21)).result, 'repeat')
  assert.equal(trialCost([...base, ...rows(20, 20)], rows(23, 22, 21, 21, 23)).result, 'hold')
  for (const [change, result] of [
    [{ slowPerMinute: 2 }, 'hold'],
    [{ readyMs: 1730 }, 'within'],
    [{ readyMs: 1731 }, 'hold'],
    [{ buffer: '1280×720' }, 'invalid'],
    [{ audio: { interrupted: true } }, 'invalid'],
  ])
    assert.equal(
      trialCost(
        base,
        rows(20, 20, 20).map((q) => ({ ...q, ...change })),
      ).result,
      result,
    )
})
