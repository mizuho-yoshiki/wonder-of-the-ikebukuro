import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Bounds } from '../src/bounds.ts'
import { visibility, commuteLeg } from '../src/commuting.ts'
import { commute } from '../src/departures.ts'
import { bar, cafeBounds } from '../src/district.ts'
import { BusinessDay } from '../src/daylight.ts'
import { shiftWalk } from '../src/shops/staff.ts'
import { blank } from '../src/shops/signs.ts'
import * as art from '../src/shops/lettering.ts'

test('出勤時は視野の外から歩き、店に着いてから開錠する', () => {
  const w = Object.assign(new Bounds(), { business: new BusinessDay() })
  const cam = new T.PerspectiveCamera(59, 1.5, 0.025, 280)
  cam.position.set(0, 1.62, 5.1)
  cam.updateMatrixWorld()
  const view = visibility()
  view.update(cam)
  const shop = new T.Group()
  const step = shiftWalk('records', shop, 0.95, -2.89, w, view.sees)
  w.business.step(539, 0)
  assert.equal(step(0, false, 0, 0.05).alpha, 0)
  let last,
    seen = false
  for (let j = 0; j < 362; j++) {
    w.business.step(540, 0.05)
    const { pos, alpha } = step(w.business.phase('records'), true, j * 0.05, 0.05)
    const inside = view.sees([pos.x, pos.z])
    if (j === 0) assert.ok(!inside)
    if (inside) {
      assert.equal(alpha, 1)
      seen = true
    }
    if (last) assert.ok(last.distanceTo(pos) < 0.1)
    if (pos.x < -1.5 && pos.z > 1.4) assert.equal(w.business.shutter('records'), 1)
    last = pos.clone()
  }
  assert.ok(seen && w.business.light('records') === 1)
  assert.ok(last.distanceTo(new T.Vector3(0.95, 0.08, -2.89)) < 0.01)
})

test('路地を追いかけている間は店員を消さず、画面を外した後に退場する', () => {
  const w = Object.assign(new Bounds(), { business: new BusinessDay() })
  const cam = new T.PerspectiveCamera(59, 390 / 844, 0.05, 160),
    view = visibility()
  const shop = new T.Group()
  const step = shiftWalk('records', shop, 0.95, -2.89, w, view.sees)
  let p = new T.Vector3(0.95, 0.08, -2.89)
  w.business.step(1259, 0)
  for (let i = 0; i < 512; i++) {
    cam.position.set(p.x, 1.61, p.z + 3.65)
    cam.updateMatrixWorld()
    view.update(cam)
    w.business.step(1260, 0.05)
    const result = step(w.business.phase('records'), false, i * 0.05, 0.05)
    assert.equal(result.alpha, 1)
    assert.ok(p.distanceTo(result.pos) < 0.1)
    p = result.pos.clone()
  }
  assert.ok(Math.abs(p.x) > 13)
  cam.rotation.y = Math.PI
  cam.updateMatrixWorld()
  view.update(cam)
  assert.ok(!view.sees([p.x, p.z]))
  assert.equal(step(0, false, 27, 0.05).alpha, 1)
  for (let i = 0; i < 9; i++) step(0, false, 27 + i * 0.05, 0.05)
  assert.equal(step(0, false, 28, 0.05).alpha, 0)
})

test('出勤と退勤を交互に指定しても歩道で瞬間移動しない', () => {
  const leg = commuteLeg(
    new Bounds(),
    [0, 0],
    [
      [14, 0],
      [-14, 0],
    ],
    () => true,
  )
  leg.leave()
  let prev = [0, 0]
  for (let i = 0; i < 380; i++) {
    const a = leg.step(i > 120 && i < 201, 0.05, 1.45)
    assert.ok(a.live)
    assert.ok(Math.hypot(a.point[0] - prev[0], a.point[1] - prev[1]) < 0.08)
    prev = a.point
  }
})

test('カフェを退店後、公園で見守られている従業員の濃度は一定', () => {
  const w = new Bounds()
  cafeBounds(w)
  const home = bar(22.03, 1.41)
  let watch = true
  const next = commute(w, 'cafe', () => watch)
  next(1319, 0.05, home, 0)
  for (let i = 0; i < 1550; i++) assert.equal(next(1320, 0.05, home, 0).alpha, 1)
  watch = false
  for (let i = 0; i < 12; i++) next(1320, 0.05, home, 0)
  assert.equal(next(1320, 0.05, home, 0).alpha, 0)
})

test('新店舗と自販機、分別の文字がテクスチャ内で重ならない', () => {
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i))
  const labels = [
    blank,
    ...[art.heading, art.closed, art.offer, art.flag].flatMap((f) => repeat(6, f)),
    ...repeat(4, art.carton),
    ...repeat(12, art.drink),
    ...repeat(6, (i) => art.price(i, false)),
    ...repeat(6, (i) => art.price(i, true)),
    ...repeat(4, art.waste),
    art.stripe,
    art.caution,
    art.pad,
  ]
  for (const [i, [x, y, w, h]] of labels.entries()) {
    assert.ok(x >= 0 && y >= 0 && x + w <= 2048 && y + h <= 1024)
    for (const [a, b, c, d] of labels.slice(i + 1))
      assert.ok(x + w <= a || a + c <= x || y + h <= b || b + d <= y)
  }
})
