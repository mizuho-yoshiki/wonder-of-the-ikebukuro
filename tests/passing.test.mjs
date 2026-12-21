import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PersonalSpace, PassingLane, shoulderTurn } from '../src/passing.ts'
import { Bounds } from '../src/bounds.ts'

function encounter(wet, dt, wall = false) {
  const world = new Bounds(),
    space = new PersonalSpace(),
    lanes = [new PassingLane(), new PassingLane()]
  if (wall) world.box(0, 0.78, 10, 0.6, 0)
  const x = [-4, 4]
  let least = 10,
    prev = [0, 0]
  for (let i = 0; i < 10 / dt; i++) {
    space.begin()
    for (let j = 0; j < 2; j++) space.observe(String(j), x[j], lanes[j].z, 0, dt, wet)
    for (const [j, l] of lanes.entries()) {
      x[j] += (j ? -1 : 1) * dt * l.pace * 1.23
      l.move(
        world,
        space,
        String(j),
        { x: x[j], z: 0, yaw: ((j ? 1 : -1) * Math.PI) / 2, moving: true },
        dt,
        wet,
      )
      assert.ok(world.clear(l.x, l.z, 0.26))
      assert.ok(Math.abs(l.z - prev[j]) <= 0.89 * dt)
      prev[j] = l.z
    }
    least = Math.min(least, Math.hypot(x[0] - x[1], lanes[0].z - lanes[1].z))
  }
  assert.ok(lanes.every((a) => Math.abs(a.z) < 0.015))
  assert.ok(x[0] > 4 && x[1] < -4)
  return least
}
test('店先に人が立っていたら看板の反対側へ、両側が狭い時は手前で待つ', () => {
  const space = new PersonalSpace(),
    world = new Bounds()
  space.begin()
  space.observe('walker', 0, 0, 0, 0.05, true)
  space.observe('waiting', 1.32, 0, 0, 0.05, false)
  const next = () => space.advice('walker', 0, 0, 1, 0, 1.2, false, world)
  assert.ok(next().side > 0)
  world.box(0.65, 0.78, 1.4, 0.6)
  assert.ok(next().side < 0)
  const turning = shoulderTurn(0, next().side, 0.05)
  assert.ok(turning < 0 && turning > -1)
  assert.ok(shoulderTurn(turning, 0, 0.05) > turning)
  assert.equal(shoulderTurn(turning, 0, 0), turning)
  world.box(0.65, -0.78, 1.4, 0.6)
  assert.ok(next().pace < 0.35)
})
test('対向時に横へ一歩よけて戻る。傘を差すと間隔を広げ、壁があれば片側に寄る', () => {
  for (const dt of [0.016, 0.05]) {
    const dry = encounter(false, dt)
    assert.ok(dry > 0.69, dry)
    assert.ok(encounter(true, dt) > dry + 0.22)
    assert.ok(encounter(false, dt, true) > 0.54)
  }
})
test('交差では後着側が譲る。真後ろなら減速し、階が違えば反応しない', () => {
  const space = new PersonalSpace()
  for (let i = 0; i <= 20; i++) {
    space.begin()
    const t = (i - 20) * 0.05
    space.observe('a', t, 0, 0, 0.05)
    space.observe('b', 1.4, t - 0.94, 0, 0.05)
    space.observe('other', t, 0, -4, 0.05)
  }
  assert.ok(space.advice('a', 0, 0, 1, 0, 1, false).pace < 0.8)
  assert.equal(space.advice('b', 1.4, -0.94, 0, 1, 1, false).pace, 1)
  assert.deepEqual(space.advice('other', 0, 0, 1, 0, 1, false), { side: 0, pace: 1 })
  space.begin()
  space.observe('a', 0.05, 0, 0, 0.05)
  const following = space.advice('c', -0.93, 0, 1, 0, 1.23, false)
  assert.ok(following.pace < 0.75)
  assert.equal(following.side, 0)
})

test('同じ場所に二人が到着しても待機中に重ならず、列を離れると戻る', () => {
  const world = new Bounds(),
    space = new PersonalSpace()
  const lanes = [new PassingLane(), new PassingLane()]
  const dt = 0.04
  for (let i = 0; i < 180; i++) {
    space.begin()
    if (i) for (const [j, l] of lanes.entries()) space.observe(String(j), l.x, l.z, 0, dt)
    for (const [j, l] of lanes.entries()) {
      const moving = i > 80
      l.move(
        world,
        space,
        String(j),
        {
          x: (moving ? (i - 80) * dt : 0) * (j ? -1 : 1),
          z: 0,
          yaw: ((j ? 1 : -1) * Math.PI) / 2,
          moving,
        },
        dt,
        false,
      )
    }
    if (i >= 30 && i <= 80) assert.ok(Math.abs(lanes[0].x - lanes[1].x) > 0.6)
  }
  assert.ok(Math.abs(lanes[0].x - 3.96) < 0.03)
})
