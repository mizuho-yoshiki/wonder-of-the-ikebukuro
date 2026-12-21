import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { UmbrellaMotion } from '../src/umbrella.ts'
import { covered, bar, cafeBounds, inCafe } from '../src/district.ts'

test('カフェに向かうときに入口の手前で傘を閉じ、通りに出るまで開かない', () => {
  const gear = new UmbrellaMotion(0)
  const w = new Bounds()
  cafeBounds(w)
  let folding = false
  for (let i = 0; i <= 70; i++) {
    const [x, z] = bar(19.5 - Math.abs(i - 35) * 0.075, -4.67)
    assert.ok(w.clear(x, z, 0.26))
    gear.update(i / 20, x, z, true)
    if (i === 9) assert.equal(gear.spread, 1)
    if (i < 35 && !covered(x, z) && gear.spread > 0 && gear.spread < 1) folding = true
    if (inCafe(x, z)) assert.ok(gear.spread < 0.02)
  }
  assert.ok(folding)
  assert.equal(gear.spread, 1)
})

test('中華そば店の軒先に着いてからたたみ、閉じた傘を持ったまま、出る手前で持ち上げる', () => {
  for (const dt of [0.016, 0.055]) {
    const gear = new UmbrellaMotion(54)
    let part = false,
      ready = false
    for (let i = 0; i * dt < 7; i++) {
      const t = i * dt,
        x = 42.53 - Math.max(0, 2 - t, t - 4) * 1.2
      gear.update(t, x, -20.81, true)
      if (t < 2 && !covered(x, -20.81)) assert.equal(gear.spread, 1)
      if (t < 3.7 && gear.spread > 0 && gear.spread < 1) {
        part = true
        const snapshot = gear.spread
        gear.update(t, x, -20.81, true)
        assert.equal(gear.spread, snapshot)
      }
      if (t > 3.7 && t < 4) assert.deepEqual([gear.raised, gear.spread, gear.carry], [0, 0, 1])
      if (t > 4 && covered(x, -20.81)) {
        if (gear.raised > 0) ready = true
        assert.equal(gear.spread, 0)
      }
    }
    assert.ok(part && ready)
    assert.equal(gear.spread, 1)
  }
})

test('バス停を横切るだけなら開閉しない。屋内でしまい、視点の切り替えでは現在地に合わせる', () => {
  const gear = new UmbrellaMotion(0)
  let sheltered = false
  for (let i = 0; i < 42; i++) {
    const z = -37.4 - 0.078 * i
    if (covered(-3.08, z)) sheltered = true
    assert.equal(gear.update(i * 0.05, -3.08, z, true).spread, 1)
  }
  assert.ok(sheltered)
  for (let i = 0; i < 130; i++) gear.update(2.1 + i * 0.05, 21, 0, true)
  assert.equal(gear.carry, 0)
  assert.equal(gear.update(8.6, 40, -21, true).spread, 1)
})

test('降り始めの反応には個人差があり、雨上がりもすぐには傘を手放さない', () => {
  const times = [0, 7, 12].map((id) => {
    const gear = new UmbrellaMotion(id)
    let start
    for (let i = 0; i <= 180; i++) {
      gear.update(i / 20, 40, -21, i > 0 && i < 44)
      if (gear.spread > 0) start ??= i
      if (i === 43) assert.equal(gear.spread, 1)
      if (i === 46) assert.ok(gear.spread > 0)
      if (i === 90) assert.deepEqual([gear.carry, gear.spread], [1, 0])
    }
    assert.equal(gear.carry, 0)
    return start
  })
  assert.ok(new Set(times).size > 1)
})
