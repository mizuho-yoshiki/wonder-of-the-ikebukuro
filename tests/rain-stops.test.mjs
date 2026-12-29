import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { distance, procession } from '../src/routes.ts'
import { retailStop, retailViews } from '../src/shops/retailViews.ts'
import { rainStops, rainViews } from '../src/rainStops.ts'
import { covered } from '../src/district.ts'

import { PersonalSpace } from '../src/passing.ts'
import { UmbrellaMotion } from '../src/umbrella.ts'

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

// The three shop windows, crate stack, coffee sign and the case on the opposite side.
// These are the ground footprints seen on the production build, rounded to centimetres.
const laneFile = process.env.LANE_BOUNDS
const shapes = laneFile && JSON.parse(readFileSync(laneFile, 'utf8'))
function backLane() {
  const w = new Bounds()
  if (shapes) {
    assert.ok(shapes.lots.length >= 10)
    for (const p of shapes.lots) w.polygon(p)
    for (const p of shapes.discs) w.disc(...p)
    return w
  }
  for (const p of [
    [
      [56.46, -17.96],
      [75.19, -18.93],
      [75.21, -18.48],
      [56.48, -17.52],
    ],
    [
      [61.64, -17.75],
      [62.42, -17.79],
      [62.45, -17.26],
      [61.67, -17.22],
    ],
    [
      [67.38, -18.11],
      [68.45, -18.17],
      [68.5, -17.31],
      [67.42, -17.25],
    ],
    [
      [74.07, -18.43],
      [74.97, -18.47],
      [75, -17.8],
      [74.1, -17.75],
    ],
    [
      [74.75, -14.6],
      [76.01, -14.65],
      [76.03, -14.14],
      [74.77, -14.08],
    ],
    [
      [62.4, -13.95],
      [63.53, -14],
      [63.56, -13.48],
      [62.43, -13.42],
    ],
    [
      [68.3, -14.23],
      [69.55, -14.3],
      [69.6, -13.39],
      [68.35, -13.33],
    ],
  ])
    w.polygon(p)
  return w
}

function laneScene(phone, player = [59.48, -14.26]) {
  const w = backLane()
  const crowd = procession(w, phone)
  const get = (id) => crowd.agents.find((a) => a.tour.actor === id)
  const active = [28, 31, 52, 53, 56, 58].map(get).filter(Boolean)
  assert.equal(active.length, phone ? 4 : 6)
  const paused = new Set(crowd.agents.filter((a) => !active.includes(a)).map((a) => a.tour.actor))
  const space = new PersonalSpace()
  const umbrellas = active.map((a) => new UmbrellaMotion(a.tour.actor))
  let time = 0,
    nearest = Infinity
  crowd.timeOfDay('rain')
  crowd.weather(true)

  let raining = true
  function step(dt, wet = true) {
    if (wet !== raining) {
      raining = wet
      crowd.timeOfDay(wet ? 'rain' : 'night')
      crowd.weather(wet)
    }
    space.begin()
    space.observe('player', ...player, 0, dt, wet && !covered(...player))
    for (const [j, a] of active.entries()) {
      assert.ok(w.clear(...a.p))
      const open = umbrellas[j].update(time, ...a.p, wet).spread > 0.44
      space.observe('walker/' + a.tour.actor, ...a.p, 0, dt, open)
      for (let k = 0; k < j; k++) nearest = Math.min(nearest, distance(a.p, active[k].p))
    }
    time += dt
    crowd.step(dt, player, true, paused, 1275, space)
  }
  return { get, active, crowd, step, nearest: () => nearest }
}
test('店頭の酒箱と置き看板。雨宿りとすれ違いを繰り返しても待っている客と重ならない', () => {
  for (const phone of [false, true]) {
    const { crowd, get, step, nearest } = laneScene(phone)
    if (!phone) {
      // A prior visit ended with another pair on the new camera's marks.
      get(56).p = [58.72, -16.35]
      get(58).p = [69.28, -16.05]
    }
    for (const dt of [0.055, 0.033, 0.07]) {
      crowd.replay('narrow', true)
      let passed = false,
        shelter = false
      for (let i = 0; i < Math.ceil(15 / dt); i++) {
        step(dt)
        if (i * dt <= 9 && get(28).p[0] > get(31).p[0]) passed = true
        if (get(52).sheltering) shelter = true
      }
      assert.ok(
        passed && shelter && nearest() > 0.55,
        JSON.stringify({ phone, dt, passed, shelter, nearest: nearest() }),
      )
    }
  }
})

test('雨宿りの直前で先客が動かないときは別の屋根に移る。両方使えなければ元の用事を続ける', () => {
  const [near, far] = rainStops[52].places
  for (const closed of [false, true]) {
    const world = new Bounds()
    if (closed) world.disc(...far, 0.4)
    const crowd = procession(world, false)
    crowd.replay('narrow', true)
    const a = crowd.agents.find((v) => v.tour.actor === 52)
    assert.deepEqual(a.refuge, near)
    const index = a.index
    a.anchor = a.p = [near[0], near[1] + 0.75]
    a.held = 2.21
    const paused = new Set(crowd.agents.filter((v) => v !== a).map((v) => v.tour.actor))
    crowd.step(0.04, closed ? near : [0, 0], true, paused, 1275)
    assert.equal(a.index, index)
    assert.deepEqual(a.refuge, closed ? undefined : far)
    assert.deepEqual(a.path.at(-1), closed ? a.stops[index].p : far)
  }
})

test('通常散策の雨夜も店先で立ち往生しない。自分の用事での待機を除外', () => {
  const cases = [
    [null, 0.055],
    [null, 0.065],
    [null, 0.065, true],
    [null, 0.04, true],
    ['bread', 0.055],
    ['bread', 0.04, true],
    ['cellar', 0.065],
    ['basket', 0.055],
    ['charcoalgrill', 0.065],
    ['drip', 0.04],
    ['indigo', 0.055, true],
  ]
  if (shapes) {
    const windows = retailViews.filter(({ pose: { x, z } }) => x > 54 && x < 80 && z < -13 && z > -19)
    assert.ok(windows.length >= 23)
    cases.length = 0
    for (const dt of [0.04, 0.065, 0.055, 0.033, 0.07, 0.0167])
      for (const wetChange of [true, false])
        for (const id of [null, ...windows.map((v) => v.id)]) cases.push([id, dt, wetChange])
  }
  let slowest = 0,
    toShelter = 0,
    closest = Infinity
  for (const phone of [false, true]) {
    for (const [id, dt, change] of cases) {
      const pose = id && retailStop(id).pose
      const { step, active, nearest } = laneScene(phone, pose ? [pose.x, pose.z] : undefined)
      const mark = new Map()
      const visited = new Set()
      let sheltered = false
      for (let frame = 0; frame * dt < 116; frame++) {
        const prior = active.map((a) => a.index)
        step(dt, !change || frame < Math.round(20 / dt) || frame >= Math.round(42 / dt))
        for (const [k, a] of active.entries()) {
          if (a.index !== prior[k]) {
            // A walker must not skip an entire street just to satisfy
            // the progress check. Allow one step after leaving a stop.
            assert.ok(
              distance(a.stops[prior[k]].p, a.p) < 2.96,
              JSON.stringify({
                phone,
                dt,
                view: id,
                actor: a.tour.actor,
                frame,
                before: prior[k],
                index: a.index,
                p: a.p,
              }),
            )
          }
          if (a.tour.actor === 52 && a.sheltering && covered(...a.p)) sheltered = true
          if (a.standing) {
            mark.delete(a)
            if (frame * dt > 20) visited.add(a)
            continue
          }
          const ref = mark.get(a)
          if (!ref || distance(ref.point, a.p) > 0.7) mark.set(a, { point: a.p, frame })
          else {
            slowest = Math.max(slowest, (frame - ref.frame) * dt)
            if (a.refuge) toShelter = Math.max(toShelter, (frame - ref.frame) * dt)
            if ((frame - ref.frame) * dt > (a.refuge ? 5.5 : 9.5))
              assert.fail(
                JSON.stringify({
                  phone,
                  dt,
                  view: id,
                  change,
                  id: a.tour.actor,
                  frame,
                  p: a.p,
                  path: a.path,
                }),
              )
          }
        }
      }
      closest = Math.min(closest, nearest())
      assert.ok(sheltered, JSON.stringify({ phone, dt, id, change }))
      assert.ok(nearest() > 0.55)
      assert.equal(visited.size, active.length, JSON.stringify({ phone, id, change, dt }))
    }
  }
  if (shapes)
    console.log(
      '路地',
      cases.length * 2,
      '条件',
      slowest.toFixed(2),
      '秒以内、雨宿りへは',
      toShelter.toFixed(2),
      '秒以内',
      closest.toFixed(2),
      'm以上',
    )
})
