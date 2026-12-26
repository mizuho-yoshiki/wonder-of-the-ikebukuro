import { test } from 'node:test'
import assert from 'node:assert/strict'
import city from '../public/city.json' with { type: 'json' }
import { Bounds } from '../src/bounds.ts'
import {
  front,
  local,
  insideGame,
  gameFixtures,
  underCanopy,
  nishiike,
  shopFootprint,
  gameDoor,
  gameEntries,
  atGameShutter,
  enteringGame,
  shutterDepth,
  shutterWidth,
  shutterBlocks,
  entryHalfGap,
} from '../src/nishiike.ts'
import { closedEntry } from '../src/daylight.ts'
import { afterWork } from '../src/gameVisit.ts'
const bounds = new Bounds()
const { p } = city.buildings.find((b) => b.id.startsWith('bldg_' + nishiike))
const footprint = shopFootprint(p)
bounds.polygon(footprint)
gameFixtures(bounds)
test('第一西池ビルの北面と入口はPLATEAU外周に接し、営業時間外も店内から退出できる', () => {
  for (const pt of p) assert.ok(Math.hypot(...front(...local(...pt)).map((v, i) => v - pt[i])) < 1e-6)
  const inside = front(gameDoor, -1),
    outside = front(gameDoor, 1)
  assert.ok(bounds.clear(...inside) && bounds.clear(...outside))
  assert.ok(!bounds.clear(...front(gameDoor, -4)))
  assert.ok(!bounds.clear(...front(gameDoor, -10)))
  assert.ok(insideGame(...inside) && !insideGame(...outside))
  for (const t of [0, 599, 600, 1439]) {
    assert.equal(closedEntry(t, ...outside, ...inside), t < 600 ? 'game' : undefined)
    assert.equal(closedEntry(t, ...inside, ...outside), undefined)
  }
})
test('深夜の両入口でシャッターの手前で止まり、店内からはそのまま出られる', () => {
  for (const gate of gameEntries) {
    let at = front(gate, 1.9)
    for (let i = 0; i < 58; i++) {
      const [u, d] = local(...at)
      const next = front(u, d - 0.038)
      const moved = bounds.move(...at, next[0] - at[0], next[1] - at[1])
      if (!closedEntry(65, ...at, ...moved)) at = moved
    }
    const setback = local(...at)[1]
    assert.ok(setback > shutterDepth + 0.094 + 0.255 && setback < 0.78)
    assert.ok(!atGameShutter(...at))
    assert.equal(closedEntry(65, ...at, ...front(gate, 0.34)), 'game')
    assert.equal(closedEntry(668, ...at, ...front(gate, 0.34)), undefined)
    assert.ok(enteringGame(...at, ...front(gate, 0.34)))
    for (let k = -10; k <= 10; k++) {
      const from = front(gate, k * 0.1),
        to = front(gate, (k + 1) * 0.1)
      assert.equal(closedEntry(65, ...from, ...to), undefined)
      assert.ok(!enteringGame(...from, ...to))
    }
  }
})
test('左右の戸口と両端に斜めから近づいても半開と全閉のシャッターを通り抜けない', () => {
  const radius = 0.255
  const edges = gameEntries.flatMap((center) => [center - entryHalfGap, center, center + entryHalfGap])
  const extent = shutterWidth / 2 + radius
  for (const closed of [0, 0.5, 1]) {
    for (const end of [gameDoor - extent, ...edges, gameDoor + extent]) {
      for (const slope of [-1.45, -0.57, 0, 0.57, 1.45]) {
        let at = front(end - slope * 0.96, 1.414)
        const target = front(end, 0.454)
        const [dx, dz] = target.map((v, i) => (v - at[i]) / 24)
        for (let k = 0; k < 54; k++) {
          const next = bounds.move(...at, dx, dz)
          if (shutterBlocks(closed, ...at, ...next)) break
          at = next
          if (!closed) continue
          const [u, d] = local(...at)
          const horizontal = Math.max(0, Math.abs(u - gameDoor) - shutterWidth / 2)
          const depth = Math.max(0, Math.abs(d - shutterDepth) - 0.094)
          assert.ok(Math.hypot(horizontal, depth) >= radius, [closed, end, slope, u, d])
          assert.ok(!insideGame(...at))
        }
        if (!closed && gameEntries.includes(end) && slope === 0) assert.ok(insideGame(...at))
      }
    }
  }
})
for (const wet of [true, false])
  test((wet ? '雨は庇の下' : '晴れは歩道') + 'で合流し、無理なく入店・遊技・退店を完了する', () => {
    const a = afterWork()
    const phases = new Set()
    let plays = 0
    for (let i = 0; i < 1500; i++) {
      const before = a.guests.map((p) => [p.u, p.d])
      a.update(1100, 0.05, wet, true)
      phases.add(a.phase)
      if (a.play > 0) plays++
      for (const [j, p] of a.guests.entries()) {
        const pt = front(p.u, p.d)
        assert.ok(bounds.clear(...pt, 0.28), a.phase + ' at ' + [p.u, p.d])
        assert.ok(Math.hypot(p.u - before[j][0], p.d - before[j][1]) < 0.072)
        if (a.phase === 'talk') assert.equal(underCanopy(...pt), wet)
        if (a.phase === 'play') assert.ok(insideGame(...pt))
      }
      const [s, t] = a.guests
      assert.ok(Math.hypot(s.u - t.u, s.d - t.d) > 1)
    }
    assert.deepEqual([...phases], ['meet', 'talk', 'enter', 'play', 'leave', 'home', 'street'])
    assert.ok(plays >= 276 && plays < 282)
    assert.equal(a.occupied, false)
  })
test('時計を進めたときは、入店途中でも台を横切らずに店を出る', () => {
  for (let stop = 260; stop < 740; stop += 15) {
    const a = afterWork()
    for (let j = 0; j < stop; j++) a.update(1100, 0.05, true, true)
    for (let j = 0; j < 360; j++) {
      a.update(0, 0.05, true, false)
      for (const p of a.guests) assert.ok(bounds.clear(...front(p.u, p.d), 0.28))
    }
    assert.equal(a.occupied, false)
    assert.equal(a.phase, 'street')
    assert.equal(a.play, 0)
  }
})
