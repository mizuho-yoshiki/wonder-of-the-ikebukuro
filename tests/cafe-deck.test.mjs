import test from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { bar, cafeBounds, covered } from '../src/district.ts'
import {
  cone,
  menuBoard,
  parasolCover,
  parasols,
  parasolX,
  shadeWidth,
  crates,
  counterX,
  counters,
} from '../src/cafeDeck.ts'

test('テラスの白いパラソル3台は角まで雨を遮り、隣との隙間は屋外になる', () => {
  assert.equal(parasols.length, 3)
  for (const z of parasols) {
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        const corner = bar(parasolX + u * (shadeWidth - 0.01), z + v * (shadeWidth - 0.01))
        assert.equal(covered(...corner), true)
        assert.equal(parasolCover(...bar(parasolX + u * (shadeWidth + 0.01), z)), false)
      }
  }
  for (const v of [-1.27, 1.27]) assert.equal(covered(...bar(parasolX, v)), false)
})
test('外のカウンターと植木鉢をよけて、雨宿りと北の入口、テラスの散策地点を往復できる', () => {
  const world = new Bounds()
  cafeBounds(world)
  for (const p of [
    menuBoard,
    cone,
    ...crates.map((z) => bar(counterX, z)),
    ...counters.map(([z]) => bar(counterX, z)),
  ])
    assert.equal(world.clear(...p), false)
  for (const p of [
    [13.38, -0.16],
    [13.62, -1.48],
  ]) {
    assert.equal(covered(...p), true)
    assert.ok(world.clear(...p, 0.29))
  }
  const route = [[16.05, 2.18], bar(15.64, -4.52), bar(17.31, -4.72), bar(19.65, -4.72)]
  for (const points of [route, route.slice().reverse()])
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i]
      const [tx, tz] = world.move(x, z, u - x, v - z)
      assert.ok(Math.hypot(tx - u, tz - v) < 0.01)
    }
})
