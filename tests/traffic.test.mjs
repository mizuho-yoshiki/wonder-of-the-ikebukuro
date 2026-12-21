import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stationAt } from '../src/west.ts'
import { network } from '../src/traffic/network.ts'
import { BusinessDay, closedEntry, shiftSeconds } from '../src/daylight.ts'
import { hall, door, bar } from '../src/district.ts'
import { footfall } from '../src/routes.ts'
import { physique } from '../src/avatar/physique.ts'

test('劇場両側とカフェは閉店中に入れず、退館はできる', () => {
  const pairs = [
    ['desk', hall(door, 2.94), hall(door, 3.3), 540],
    ['desk', hall(2.8, door), hall(3.21, door), 540],
    ['cafe', bar(18.13, -4.11), bar(18.85, -4.11), 420],
    ['cafe', stationAt(11.23, -8.88), stationAt(10.96, -8.88), 420],
  ]
  for (const [key, out, inside, start] of pairs) {
    for (const m of [0, start - 1, 1320, 1439]) {
      assert.equal(closedEntry(m, ...out, ...inside), key)
      assert.equal(closedEntry(m, ...inside, ...out), undefined)
    }
    for (const m of [start, 1319]) assert.equal(closedEntry(m, ...out, ...inside), undefined)
  }
})
test('珈琲 栞の消灯、退店、シャッターと途中の反転', () => {
  const b = new BusinessDay(),
    k = 'records'
  b.step(1259, 0)
  assert.equal(b.light(k), 1)
  b.step(1260, 3)
  assert.equal(b.light(k), 0)
  assert.equal(b.shutter(k), 0)
  b.step(1260, 6)
  const fall = b.shutter(k)
  assert.ok(fall > 0 && fall < 1)
  b.step(540, 0.1)
  assert.ok(b.shutter(k) < fall && b.shutter(k) > 0)
  b.step(540, shiftSeconds)
  assert.equal(b.light(k), 1)
  assert.equal(b.shutter(k), 0)
  b.step(0, shiftSeconds)
  assert.equal(b.shutter(k), 1)
  assert.equal(b.light('mart'), 1)
  assert.equal(b.light('izakaya'), 1)
  b.replay(k, false)
  assert.equal(b.light(k), 1)
})
test('体型と通りごとの日課', () => {
  const builds = Array.from({ length: 12 }, (_, i) => physique(i, 1))
  for (const k of ['height', 'joint', 'hips', 'arm', 'depth'])
    assert.ok(new Set(builds.map((b) => b[k])).size >= 9)
  assert.ok(builds.every((b) => b.joint < 0.22 && b.joint > 0.17))
  assert.equal(footfall(51, 480), 1)
  assert.equal(footfall(51, 780), 0)
  assert.equal(footfall(54, 780), 1)
  assert.equal(footfall(52, 780), 0)
  assert.equal(footfall(52, 1200), 1)
  assert.equal(footfall(52, 180), 0)
})
for (const mobile of [false, true])
  test((mobile ? 'スマホ' : 'PC') + ' 雨天含む180秒間の信号、車間、横断、バス停車と再発進', () => {
    const n = network(mobile)
    const bus = n.cars[0]
    const phases = n.signals.map(() => new Set())
    let stopped = false,
      braked = false
    for (let i = 0; i < 3000; i++) {
      const waiting = n.walkers.map((w) => !w.active)
      n.step(0.06, 100, 100, i < 1500)
      for (const [j, g] of n.signals.entries()) {
        phases[j].add(g.stage)
        if (g.walk) assert.equal(g.lamp, 2)
      }
      for (const [j, a] of n.walkers.entries()) {
        if (waiting[j] && a.active) assert.ok(a.g.greenMan)
        for (const c of n.cars) if (c.clearance(a.x, a.z) < 0.22) assert.fail('横断中に車両が接近')
      }
      for (const c of n.cars) {
        if (!c.dwell && c.v < 0.01) braked = true
        for (const { s, g } of c.track.stops) if (g.walk) assert.ok(Math.abs(c.s - s) > c.l / 2 + 2.45)
        for (const other of n.cars)
          if (other !== c && other.track === c.track)
            assert.ok(c.distance(other.s) > (c.l + other.l) / 2 + 1.5)
      }
      if (i < 110) assert.equal(bus.travel, 0)
      if (i > 200 && bus.dwell > 0) stopped = true
    }
    assert.ok(stopped && braked)
    assert.ok(phases.every((p) => p.size === 5))
    assert.ok(n.walkers.every((a) => a.laps >= 3))
    assert.ok(n.cars.every((c) => c.travel > 200))
  })
test('車道のプレイヤーの手前で止まり、離れたら再発進する', () => {
  const n = network(),
    c = n.cars.find((c) => !c.track.ring)
  const p = c.track.spline.getPointAt((c.s + 17) / c.track.length)
  for (let i = 0; i < 175; i++) n.step(0.05, p.x, p.z)
  assert.ok(c.clearance(p.x, p.z) > 0.6)
  assert.equal(c.v, 0)
  assert.ok(n.blocks(p.x, p.z, c.p.x, c.p.z))
  assert.ok(!n.blocks(c.p.x, c.p.z, p.x, p.z))
  for (let i = 0; i < 90; i++) n.step(0.05)
  assert.ok(c.v > 0)
})
