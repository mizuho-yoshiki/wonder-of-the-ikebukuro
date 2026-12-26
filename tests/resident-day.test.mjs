import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clothes, editorId } from '../src/avatar/wardrobe.ts'
import { ResidentDay, chapter } from '../src/errand.ts'
import { turnAngle, walkSpeed, lookAhead } from '../src/pace.ts'
import { covered, inCafe, inHall } from '../src/district.ts'
import { network } from '../src/traffic/network.ts'
import { dwellSeconds } from '../src/traffic/busExchange.ts'

const dt = 0.06
function walk(part, wet = false, mobile = false) {
  const trip = new ResidentDay(mobile, part, wet)
  const city = network(mobile)
  const bus = city.cars[0]
  let minute = chapter(part)[1]
  const crossed = [],
    stages = []
  const p = trip.person
  const next = (rain = wet, clock) => {
    const [x, z] = p.point,
      wasCrossing = p.crossing
    minute = clock ?? trip.advance(minute) ?? minute
    city.step(dt, Infinity, Infinity, rain, minute, wasCrossing)
    trip.step(minute, dt, rain, city.signals, bus)
    if (!trip.withBus) assert.ok(Math.hypot(p.x - x, p.z - z) <= 1.77 * dt, trip.stage)
    if (stages.at(-1) !== trip.stage) stages.push(trip.stage)
    if (wasCrossing < 0 && p.crossing >= 0) {
      const light = city.signals[p.crossing]
      assert.ok(light.walk && !light.flashing)
      crossed.push(p.crossing)
    }
    if (p.crossing >= 0) assert.ok(city.signals[p.crossing].stage >= 3)
    if (trip.stage === 'boarding') assert.ok(bus.s === 0 && bus.v === 0 && bus.dwell > 0)
  }
  const until = (stage, rain = wet, clock, limit = 2500) => {
    for (let i = 0; i < limit && trip.stage !== stage; i++) next(rain, clock)
    assert.equal(trip.stage, stage, stages.join(' '))
  }
  return { trip, p, next, until, crossed, stages, bus }
}

for (const [mobile, wet] of [
  [false, false],
  [true, true],
]) {
  test(
    '同じ住人が西口から2回横断して出勤、待ち合わせ、観劇、乗車と発車を経る ' +
      (wet ? '雨・軽量' : '晴・通常'),
    () => {
      const { trip, p, until, next, crossed, stages, bus } = walk('morning', wet, mobile)
      until('work')
      assert.deepEqual(crossed, [4, 0])
      assert.ok(inCafe(p.x, p.z))
      until('chat')
      assert.equal(trip.rainMeet, wet)
      assert.equal(covered(p.x, p.z), wet)
      assert.equal(covered(trip.friend.x, trip.friend.z), wet)
      until('performance')
      assert.ok(inHall(p.x, p.z))
      until('queue')
      assert.deepEqual(p.point, trip.passengerPoint)
      until('boarding')
      assert.ok(bus.dwell > dwellSeconds - 0.25)
      until('riding')
      assert.equal(trip.passenger.y, 0.42)
      for (let i = 0; i < 500 && !trip.finished; i++) next()
      assert.ok(trip.finished && bus.s > 0)
      assert.ok(Math.hypot(bus.p.x - p.x, bus.p.z - p.z) < 4.6)
      assert.deepEqual(stages, [
        'commute',
        'enter',
        'work',
        'leave',
        'meet',
        'chat',
        'toHall',
        'door',
        'inside',
        'performance',
        'return',
        'queue',
        'boarding',
        'riding',
      ])
    },
  )
}

test('雨の合流先に歩き直し、晴れると噴水へ戻る。合流してから会話する', () => {
  const { trip, p, until, next } = walk('meet')
  until('chat')
  const first = p.point
  for (const wet of [true, false]) {
    next(wet)
    assert.equal(trip.stage, 'meet')
    until('chat', wet)
    assert.ok(trip.friend.arrived && p.arrived)
    assert.equal(covered(...p.point), wet)
    assert.equal(covered(...trip.friend.point), wet)
    assert.ok(Math.hypot(trip.friend.x - p.x, trip.friend.z - p.z) > 1.1)
  }
  assert.deepEqual(p.point, first)
})

test('閉館を見て回り道。近づいている途中で閉まっても扉を通り抜けない', () => {
  for (const part of ['late', 'show']) {
    const { p, next, trip, until, stages } = walk(part)
    if (part === 'show') {
      until('inside')
      for (let i = 0; i < 6; i++) next()
    }
    until('closed', false, 1320)
    for (let i = 0; i < 1800 && trip.stage !== 'queue'; i++) {
      assert.ok(!inHall(...p.point))
      next(false, 1320)
    }
    assert.ok(!stages.includes('performance'))
    assert.equal(trip.stage, 'queue')
  }
})
test('テラスで閉店を迎えたら入店せず引き返す', () => {
  const { p, next, until, trip } = walk('morning')
  until('enter')
  for (let i = 0; i < 25; i++) next()
  next(false, 1321)
  assert.equal(trip.stage, 'leave')
  assert.ok(!inCafe(...p.point))
  until('toHall', false, 1321)
})

test('駅前の列は横断中の通勤者の軌跡を空け、青点滅からは出発しない', () => {
  const city = network(false)
  const pair = city.walkers.filter((a) => a.g.i === 4)
  const laps = city.queue.map(() => 0)
  for (let k = 0; k < 2100; k++) {
    const waiting = city.queue.map((a) => !a.active)
    city.step(dt, Infinity, Infinity, k > 1000, k > 1000 ? 1120 : 475)
    for (const [i, b] of city.queue.entries()) {
      for (const a of pair) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.85)
      if (b.active && waiting[i]) {
        assert.ok(b.g.walk && !b.g.flashing)
        laps[i]++
      }
    }
  }
  assert.ok(laps.every((n) => n >= 3))
})
test('発進と制動は時間に比例して上限を持ち、視線は最短の向きに先行する', () => {
  let speed = 0
  for (let i = 0; i < 40; i++) {
    const prev = speed
    speed = walkSpeed(prev, 1.4, 0.04)
    assert.ok(speed >= prev && speed <= 1.4 && speed - prev <= 0.092)
  }
  assert.ok(speed > 1.39)
  assert.ok(walkSpeed(speed, 0, 0.05) < speed - 0.19)
  assert.ok(lookAhead(0, Math.PI * 2 - 0.1, 0.05) < 0)
  assert.ok(Math.abs(turnAngle(-Math.PI * 2 + 0.1) - 0.1) < 1e-6)
})
test('同じ人の季節が変わっても鞄・目印を保ち、上着とボリュームは変える', () => {
  const summer = clothes(editorId, 'summer'),
    winter = clothes(editorId, 'winter')
  assert.ok(summer.pack && winter.pack && summer.bag && winter.bag)
  assert.equal(summer.trousers, winter.trousers)
  assert.ok(!summer.jacket && winter.jacket && winter.bulk > summer.bulk)
  const group = Array.from({ length: 48 }, (_, i) => clothes(i, 'spring'))
  assert.ok(new Set(group.map((a) => a.colour)).size > 7)
  assert.ok(group.some((a) => !a.jacket) && group.some((a) => a.jacket))
})

for (const [part, inBuilding, stage] of [
  ['show', inHall, 'closed'],
  ['morning', inCafe, 'leave'],
]) {
  test(part + ' 入るまさにその1フレームで閉まっても敷居の外で引き返す', () => {
    const a = walk(part)
    let frames = 0
    while (!inBuilding(...a.p.point) && frames < 2600) {
      a.next()
      frames++
    }
    assert.ok(frames > 0 && frames < 2600)
    const b = walk(part)
    for (let i = 0; i < frames - 1; i++) b.next()
    assert.ok(!inBuilding(...b.p.point))
    b.next(false, 1320)
    assert.ok(!inBuilding(...b.p.point))
    assert.equal(b.trip.stage, stage)
  })
}

test('先客が同時に待ち合わせても、紬たちと同じ立ち位置を使わない', async () => {
  const { Bounds } = await import('../src/bounds.ts')
  const { cafeBounds } = await import('../src/district.ts')
  const { procession, distance } = await import('../src/routes.ts')
  const { customerId, friendId } = await import('../src/appointment.ts')
  const w = new Bounds()
  cafeBounds(w)
  for (const wet of [true, false]) {
    const { agents, visit } = procession(w, false)
    const { trip, until, p } = walk('meet', wet)
    until('chat')
    visit.replay(wet)
    for (let i = 0; i < 300 && visit.stage() !== 'chat'; i++) visit.step(dt, 1054, wet)
    assert.equal(visit.stage(), 'chat')
    for (const { p: other, tour } of agents)
      if ([customerId, friendId].includes(tour.actor))
        for (const point of [p.point, trip.friend.point]) {
          assert.ok(w.clear(...point, 0.35))
          assert.ok(distance(other, point) > 1.32)
        }
  }
})
