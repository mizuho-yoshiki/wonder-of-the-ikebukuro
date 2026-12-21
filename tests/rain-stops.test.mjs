import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { distance, procession } from '../src/routes.ts'
import { rainStops, rainViews } from '../src/rainStops.ts'
import { covered } from '../src/district.ts'

test('最寄りの雨宿り場所が使えない場合は別の屋根を選ぶ', () => {
  const world = new Bounds()
  world.disc(...rainStops[54].places[0], 0.38)
  const crowd = procession(world, true)
  crowd.replay('awning', true)
  assert.deepEqual(crowd.agents.find((a) => a.tour.actor === 54).refuge, rainStops[54].places[1])
})

test('移動、雨宿り、元の行き先への復帰を区別。雨を待つ人と短時間だけ寄る人がいる', () => {
  for (const phone of [false, true]) {
    const crowd = procession(new Bounds(), phone)
    crowd.timeOfDay('rain')
    for (const name of Object.keys(rainViews)) crowd.replay(name, true)
    const get = (id) => crowd.agents.find((a) => a.tour.actor === id)
    const run = (n) => {
      for (let i = 0; i < n; i++) crowd.step(0.05, [-85, -120], true, undefined, 1275)
    }
    const waiting = [12, 27, 52, 54].map(get)
    for (const a of waiting) assert.ok(a.refuge && !a.sheltering)
    run(145)
    for (const a of waiting) {
      assert.ok(a.standing && a.sheltering && covered(...a.p), String(a.tour.actor))
      assert.ok(distance(a.p, a.refuge) < 0.1)
    }
    run(220)
    for (const id of [27, 52, 54]) assert.ok(!get(id).refuge && !get(id).sheltering)
    assert.ok(get(12).sheltering)
    const mart = get(12).p
    crowd.weather(false)
    run(2)
    assert.ok(get(12).sheltering)
    run(42)
    assert.ok(!get(12).refuge && !get(12).sheltering)
    assert.ok(distance(get(12).p, mart) > 0.7, '雨上がりに同じコンビニで二度目の待機をしない')
  }
})
