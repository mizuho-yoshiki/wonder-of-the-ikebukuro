import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runs } from '../src/traffic/rails.ts'
import { wheelTurn, tyreRadius } from '../src/traffic/coach.ts'
import { network } from '../src/traffic/network.ts'
import { dwellSeconds } from '../src/traffic/busExchange.ts'
import { Bounds } from '../src/bounds.ts'
import { spots } from '../src/shots.ts'
import { ribs } from '../src/tactile.ts'
import { commute } from '../src/departures.ts'
import { distance } from '../src/routes.ts'
import { hall, bar, door, hallBounds, cafeBounds, inHall, inCafe, foyer } from '../src/district.ts'

test('バスの車輪は停車中は止まり、発進後は外周と同じ距離で一回転する', () => {
  const n = network(),
    bus = n.cars[0]
  for (let i = 0; i < Math.floor(dwellSeconds / 0.055); i++) n.step(0.055)
  assert.equal(bus.kind, 'bus')
  assert.equal(wheelTurn(bus.travel), 0)
  for (let i = 0; i < 30; i++) n.step(0.055)
  assert.ok(bus.travel > 0)
  assert.ok(Math.abs(wheelTurn(bus.travel) * tyreRadius - bus.travel) < 1e-6)
  assert.ok(
    Math.abs(wheelTurn(bus.travel + 2 * Math.PI * tyreRadius) - wheelTurn(bus.travel)) < 1e-6,
  )
})
test('柵の切れ目を通って渡れる。散策地点と誘導路も塞がない', () => {
  const w = new Bounds()
  for (const [[x, z], [u, v]] of runs)
    w.box(
      (x + u) / 2,
      (z + v) / 2,
      Math.hypot(u - x, v - z) + 0.09,
      0.114,
      Math.atan2(z - v, u - x),
    )
  for (const p of spots) assert.ok(w.clear(p.x, p.z), p.name)
  for (const [x, z, u, v] of ribs())
    for (let j = 0; j <= 200; j++)
      assert.ok(w.clear(x + ((u - x) * j) / 200, z + ((v - z) * j) / 200, 0.4))
  const n = network()
  for (let j = 0; j < 1600; j++) {
    n.step(0.06)
    for (const p of n.walkers) assert.ok(w.clear(p.x, p.z, 0.29))
  }
  assert.ok(n.walkers.every((p) => p.laps > 0))
})
for (const [id, start] of [
  [23, hall(8.1, 15.1)],
  [26, hall(30.54, 23.1)],
  [29, hall(10.51, 13.9)],
  ['cafe', bar(22.03, 1.41)],
  ['desk', hall(11.42, 20.41)],
  ['reader', hall(11.71, 32.96)],
]) {
  test('閉館後も姿を保ち扉から退出し、再開時も同じ経路を戻る ' + id, () => {
    const w = new Bounds()
    hallBounds(w)
    cafeBounds(w)
    const move = commute(w, id),
      inside = id === 'cafe' ? inCafe : inHall
    assert.equal(move(1319, 0.05, start, 0), undefined)
    let prev = start,
      last,
      cross = 0
    for (let i = 0; i < 1210; i++) {
      last = move(1320, 0.05, start, 0)
      const p = last.point
      assert.ok(distance(prev, p) < 0.08)
      if (inside(...p)) assert.equal(last.alpha, 1)
      if (inside(...prev) && !inside(...p)) {
        if (id === 'cafe') {
          const a = Math.atan2(p[1], p[0])
          assert.ok(a > -0.188 && a < -0.059)
          assert.ok(Math.hypot(...p) < 19)
        } else assert.ok(Math.abs(Math.max(...foyer(...p)) - door) < 1.19)
        cross++
        assert.equal(last.seat, 0)
      }
      prev = p
    }
    assert.equal(cross, 1)
    assert.equal(last.alpha, 0)
    for (let i = 0; i < 1210; i++) {
      last = move(720, 0.05, start, 0)
      if (!last) break
      assert.ok(distance(prev, last.point) < 0.08)
      prev = last.point
    }
    assert.equal(last, undefined)
    assert.ok(distance(prev, start) < 0.08)
  })
}
