import { rainStops } from '../src/rainStops.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { distance, procession, route } from '../src/routes.ts'
import { cycleAt, seasonChoice, tokyoSeason, times } from '../src/calendar.ts'
import { start, spots } from '../src/shots.ts'

test('季節は日本時間の3, 6, 9, 12月初日に変化する', () => {
  for (const [month, from, to] of [
    [3, 'winter', 'spring'],
    [6, 'spring', 'summer'],
    [9, 'summer', 'autumn'],
    [12, 'autumn', 'winter'],
  ]) {
    const start = Date.UTC(2026, month - 1, 1) - 9 * 3600 * 1000
    assert.equal(tokyoSeason(new Date(start - 1)), from)
    assert.equal(tokyoSeason(new Date(start)), to)
    assert.equal(seasonChoice(to), to)
  }
  assert.equal(seasonChoice('other'), 'local')
})
test('五つの空を手動で呼び出せる。自動では180秒で同じ光に戻る', () => {
  for (const [i, mode] of times.entries()) {
    const entry = start('https://example.test/?spot=meet&sky=' + mode + '&compare=1')
    assert.equal(entry.weather, mode)
    assert.equal(spots[entry.i].name, '噴水で待ち合わせ')
    assert.equal(entry.compare, false)
    assert.equal(cycleAt(mode, 23).blend, 0)
    assert.equal(cycleAt(mode, 30).blend, 0.5)
    assert.equal(cycleAt(mode, 36).from, times[(i + 1) % 5])
    assert.deepEqual(cycleAt(mode, 180), cycleAt(mode, 0))
  }
})
test('障害物を迂回し、通り道はプレイヤーと分離できる', () => {
  const w = new Bounds()
  const child = w.fork()
  child.box(0, 0, 1.8, 6, 0.11)
  assert.ok(w.clear(0, 0))
  const path = route(child, [-4, 0], [5, 0])
  assert.ok(path.length > 1)
  let last = [-4, 0]
  for (const dest of path) {
    for (let t = 0; t <= 1; t += 0.02) {
      assert.ok(child.clear(last[0] + (dest[0] - last[0]) * t, last[1] + (dest[1] - last[1]) * t))
    }
    last = dest
  }
  assert.deepEqual(last, [5, 0])
})
test('待ち合わせの後で連れ立って劇場へ移動し、降雨で雨宿りする', () => {
  const world = new Bounds()
  world.disc(0, 0, 2.48)
  const layer = procession(world, true)
  const [a, b, shopper] = layer.agents
  const run = (n) => {
    for (let i = 0; i < n * 20; i++) {
      const prev = layer.agents.map((a) => a.p)
      layer.step(0.05, [5.63, -10.45], false)
      for (const [k, person] of layer.agents.entries()) {
        assert.ok(distance(person.p, prev[k]) < 0.12)
        assert.ok(Math.hypot(...person.p) >= 5.49)
      }
    }
  }
  run(5)
  assert.ok(a.chat && b.chat)
  assert.ok(distance(a.p, b.p) < 1.95)
  assert.ok(Math.sin(a.angle) > 0.8 && Math.sin(b.angle) < -0.8)
  run(10)
  assert.ok(!a.chat && a.p[0] < 1 && b.p[0] < 1)
  layer.meet()
  assert.equal(a.index, 0)
  assert.equal(b.index, 0)
  layer.weather(true)
  run(26)
  assert.ok(shopper.sheltering && shopper.standing)
  assert.ok(distance(shopper.p, rainStops[shopper.tour.actor].places[0]) < 0.15)
  layer.weather(false)
  run(2)
  assert.equal(shopper.sheltering, false)
  assert.ok(distance(shopper.p, rainStops[shopper.tour.actor].places[0]) > 1)
})
