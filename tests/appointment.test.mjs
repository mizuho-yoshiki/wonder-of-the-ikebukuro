import test from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { covered, inCafe, cafeBounds } from '../src/district.ts'
import { procession, distance } from '../src/routes.ts'
import { customerId, friendId } from '../src/appointment.ts'

function setup(mobile) {
  const w = new Bounds()
  cafeBounds(w)
  const { agents, visit } = procession(w, mobile)
  const actor = (id) => agents.find((a) => a.tour.actor === id)
  return { w, visit, a: actor(customerId), b: actor(friendId) }
}

for (const mobile of [true, false])
  for (const rain of [true, false]) {
    test(
      (mobile ? 'スマホ' : 'PC') +
        (rain ? ' 雨のパラソル' : ' 晴れの噴水前') +
        'から入店・退店して公園北側へ戻る',
      () => {
        const { a, b, w, visit } = setup(mobile)
        const dt = mobile ? 0.055 : 0.025
        const phases = new Set()
        visit.replay(rain)
        for (let t = 0; t < 90; t += dt) {
          const from = a.p
          visit.step(dt, rain ? 1275 : 724, rain)
          const phase = visit.stage()
          phases.add(phase)
          assert.ok(distance(a.p, from) < dt * 1.61)
          assert.ok(w.clear(...a.p, 0.255))
          if (phase === 'chat') {
            assert.ok(a.chat && b.chat && distance(a.p, b.p) < 1.5)
            assert.equal(covered(...a.p), rain)
            assert.equal(covered(...b.p), rain)
          }
          if (phase === 'order') assert.ok(inCafe(...a.p))
          if (phase === 'done') break
        }
        assert.deepEqual(
          [...phases],
          ['approach', 'chat', 'enter', 'order', 'leave', 'home', 'done'],
        )
        assert.ok(a.p[1] < -24 && !visit.together())
        visit.step(dt, 1280, rain)
        assert.equal(visit.stage(), 'done')
      },
    )
  }

test('閉店中は開始せず、待ち合わせ前の雨で行き先を変え、閉店時には入口から退出する', () => {
  const { a, visit, w } = setup(false)
  visit.step(0.05, 1340, false)
  assert.equal(visit.stage(), 'done')
  visit.step(0.05, 605, false)
  assert.equal(visit.stage(), 'approach')
  let met = false
  for (let i = 0; i < 1200 && visit.stage() !== 'order'; i++) {
    visit.step(0.05, 760, true)
    if (visit.stage() === 'chat') met = covered(...a.p)
  }
  assert.ok(met && inCafe(...a.p))
  visit.step(0.05, 1321, true)
  assert.equal(visit.stage(), 'leave')
  for (let i = 0; i < 900 && visit.stage() !== 'done'; i++) {
    visit.step(0.05, 1321, true)
    assert.ok(w.clear(...a.p, 0.255))
  }
  assert.equal(visit.stage(), 'done')
  assert.ok(!inCafe(...a.p))
})
