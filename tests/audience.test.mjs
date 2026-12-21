import assert from 'node:assert/strict'
import { test } from 'node:test'
import { theatreGuest } from '../src/audience.ts'
import { playbill, shows } from '../src/playtimes.ts'
import { PersonalSpace, PassingLane } from '../src/passing.ts'
import { Bounds } from '../src/bounds.ts'
import { hallBounds, inHall } from '../src/district.ts'

test('昼夜の公演と開閉館が同じゲーム時計で切り替わる', () => {
  for (const { start, end } of shows) {
    assert.equal(playbill(start - 41).flow, undefined)
    assert.equal(playbill(start - 40).flow, 'arriving')
    assert.equal(playbill(start).label, '上演中')
    assert.equal(playbill(end).flow, 'leaving')
    assert.equal(playbill(end + 30).flow, undefined)
  }
  assert.equal(playbill(1320).label, '閉館中')
})
test('両側の入口で16人が入退場し、受け付けの列や柱に重ならない', () => {
  const w = new Bounds()
  hallBounds(w)
  for (const flow of ['arriving', 'leaving']) {
    const people = Array.from({ length: 16 }, (_, i) => ({
      trip: theatreGuest(i, flow),
      lane: new PassingLane(),
    }))
    const space = new PersonalSpace(),
      dt = 0.05
    let min = 10
    for (let f = 0; f < 1440; f++) {
      space.begin()
      if (f) people.forEach(({ lane: { x, z } }, i) => space.observe('audience/' + i, x, z, 0, dt))
      people.forEach(({ trip, lane: l }, i) => {
        const a = trip.step(dt * l.pace, false)
        l.move(w, space, 'audience/' + i, a, dt, false)
        assert.ok(w.clear(l.x, l.z, 0.25))
        for (let j = 0; j < i; j++) {
          const b = people[j].lane
          min = Math.min(min, Math.hypot(b.x - l.x, b.z - l.z))
        }
      })
    }
    assert.ok(min > 0.57, min)
    for (const { lane } of people) assert.equal(inHall(lane.x, lane.z), flow === 'arriving')
  }
})
test('時刻を一気に進めても観客はその場から出口へ戻る', () => {
  for (let i = 0; i < 16; i++) {
    const guest = theatreGuest(i, 'arriving')
    const p = guest.step(11, true)
    guest.leave()
    const q = guest.step(0.05, true)
    assert.equal(p.progress, q.progress)
    assert.equal(q.direction, 'leaving')
    assert.ok(guest.step(70, true).progress > q.progress)
  }
})
