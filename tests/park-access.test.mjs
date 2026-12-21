import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Bounds } from '../src/bounds.ts'
import { parkAccessBounds, parkPosts, parkStands } from '../src/parkAccess.ts'
import { cornerBounds, curve, wayfinder } from '../src/parkCorner.ts'
import { boardStop, parkWalk } from '../src/parkWalk.ts'
import { tactile } from '../src/tactile.ts'
import { stationWalk } from '../src/west.ts'

const w = new Bounds()
cornerBounds(w)
parkAccessBounds(w)
function open([x, z], [u, v], radius) {
  const n = Math.ceil(Math.hypot(u - x, v - z) / 0.08)
  for (let i = 0; i <= n; i++)
    assert.ok(w.clear(x + ((u - x) * i) / n, z + ((v - z) * i) / n, radius))
}

test('案内板・車道柵は残し、点字脇の旧ポール位置から通行できる', () => {
  assert.ok(!w.clear(wayfinder.x, wayfinder.z) && curve.every((p) => !w.clear(...p)))
  assert.ok(w.clear(27.91, -40.94, 0.3))
  open([29.81, -37.4], [29.74, -32.69], 0.35)
  open([29.24, -24.71], [29.24, -16.28], 0.35)
  for (const line of tactile.slice(0, 3))
    for (let i = 1; i < line.length; i++) open(line[i - 1], line[i], 0.55)
})

test('広場境界のスタンドの間を抜けて、駅・案内板から噴水側へ歩ける', () => {
  assert.equal(parkPosts.length, 12)
  assert.equal(parkStands.length, 5)
  for (const p of parkPosts) assert.ok(!w.clear(...p, 0.02))
  for (const { x, z, width, yaw } of parkStands)
    for (const t of [-0.48, 0, 0.48])
      assert.ok(!w.clear(x + width * t * Math.cos(yaw), z - width * t * Math.sin(yaw), 0.02))
  open(stationWalk[0], [16, -26], 0.65)
  open([29.33, -40.44], [0, 0], 0.39)
  open(parkWalk.stops[boardStop], parkWalk.stops[7], 0.48)
  open(parkWalk.stops[7], parkWalk.stops[8], 0.48)
  for (let i = 5; i < 10; i++) {
    const x = (parkPosts[i][0] + parkPosts[i + 1][0]) / 2
    open([x, -32], [x, -29], 0.75)
  }
})
