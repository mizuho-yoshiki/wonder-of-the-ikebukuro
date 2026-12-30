import { test } from 'node:test'
import assert from 'node:assert/strict'
import { busExchange, berth } from '../src/traffic/busExchange.ts'
import { network } from '../src/traffic/network.ts'

for (const mobile of [false, true]) {
  const tag = mobile ? 'スマホ' : 'PC'
  test(tag + ' 公園前の乗降は停留所での停車に合わせ、次の便でも同じ人が歩いて戻る', () => {
    const city = network(mobile),
      bus = city.cars.find((c) => c.kind === 'bus')
    const exchange = busExchange(mobile),
      count = mobile ? 2 : 3
    const { riders } = exchange
    const dt = 0.053
    const visits = []
    let lastStop = false
    let previous = []
    for (let j = 0; j < 4700; j++) {
      const wet = j < 2000
      city.step(dt, 100, 100, wet, 1110)
      exchange.step(bus, dt, wet)
      const stopped = bus.dwell > 0
      if (stopped && !lastStop) visits.push({ on: new Set(), off: new Set() })
      lastStop = stopped
      if (exchange.front || exchange.middle) {
        assert.ok(stopped && bus.s === 0 && bus.v === 0)
        assert.ok(Math.hypot(bus.p.x - berth[0], bus.p.z - berth[1]) < 0.02)
      }
      for (const [i, r] of riders.entries()) {
        if (previous[i]) assert.ok(Math.hypot(r.x - previous[i].x, r.z - previous[i].z) < 0.44)
        for (const other of riders.slice(0, i)) assert.ok(Math.hypot(r.x - other.x, r.z - other.z) > 1)
        if (stopped && r.y > 0.06 && r.y < 0.42) {
          const enter = r.phase === 'boarding'
          assert.ok(!r.wet && (enter ? exchange.front : exchange.middle) > 0.99)
          assert.ok(Math.abs(r.x - berth[0] + (enter ? 4.53 : 0.66)) < 0.01)
          visits.at(-1)[enter ? 'on' : 'off'].add(i)
        }
        if (r.phase === 'riding') assert.ok(!r.wet && r.y === 0.42)
      }
      previous = riders.map(({ x, z }) => ({ x, z }))
      if (visits.length === 3 && !stopped) break
    }
    assert.equal(visits.length, 3)
    for (const [i, v] of visits.entries()) {
      assert.equal(v.on.size, count)
      assert.equal(v.off.size, count)
      if (i) assert.deepEqual(v.off, visits[i - 1].on)
    }
  })
  test(tag + ' 自販機の角で両側から集まり、青で順に発進し、次の列でも交錯しない', () => {
    const city = network(mobile),
      people = city.walkers.filter((w) => w.g.i === 3)
    assert.equal(people.length, mobile ? 6 : 8)
    let total = 0,
      allWaiting = false,
      staggered = false
    // A full four-way cycle now includes two vehicle phases and an all-red hold
    // until turning traffic clears. Allow 165 s for three *completed* crossings.
    for (let j = 0; j < 3000; j++) {
      const old = people.map((w) => w.active)
      city.step(0.055, 100, 100, j > 960, 1070)
      const waiting = people.filter((w) => w.waiting).length
      if (waiting === people.length) allWaiting = true
      if (waiting && people.some((w) => w.active)) staggered = true
      for (const [i, w] of people.entries()) {
        if (!old[i] && w.active) {
          assert.ok(w.g.walk && !w.g.flashing)
          total++
        }
        for (const v of people.slice(0, i)) assert.ok(Math.hypot(w.x - v.x, w.z - v.z) > 0.88)
      }
    }
    assert.ok(allWaiting && staggered && total >= people.length * 3)
    assert.ok(people.every((w) => w.laps >= 3))
  })
}
