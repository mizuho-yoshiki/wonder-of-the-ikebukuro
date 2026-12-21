import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Bounds } from '../src/bounds.ts'
import { parkAccessBounds, parkPosts, parkStands } from '../src/parkAccess.ts'
import { cornerBounds, curve, wayfinder } from '../src/parkCorner.ts'
import { boardStop, parkWalk } from '../src/parkWalk.ts'
import { tactile } from '../src/tactile.ts'
import { audiencePaths } from '../src/audiencePaths.ts'
import { runs } from '../src/traffic/rails.ts'
import { spotKey, spots } from '../src/shots.ts'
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
  assert.equal(parkPosts.length, 57)
  assert.equal(parkStands.length, 9)
  for (const p of parkPosts) assert.ok(!w.clear(...p, 0.02))
  for (const { x, z, width, yaw } of parkStands)
    for (const t of [-0.48, 0, 0.48])
      assert.ok(!w.clear(x + width * t * Math.cos(yaw), z - width * t * Math.sin(yaw), 0.02))
  open(stationWalk[0], [16, -26], 0.65)
  open([29.33, -40.44], [0, 0], 0.39)
  open(parkWalk.stops[boardStop], parkWalk.stops[7], 0.48)
  open(parkWalk.stops[7], parkWalk.stops[8], 0.48)
  for (const path of audiencePaths) {
    for (let j = 1; j < path.length; j++) open(path[j - 1], path[j], 0.55)
  }
  for (const key of ['parkfold', 'parkchain']) {
    const { x, z, yaw } = spots.find((_, i) => spotKey(i) === key)
    open([x, z], [x + 17 * Math.sin(yaw), z - 17 * Math.cos(yaw)], 0.38)
  }
})

test('劇場側の折れとカフェ側の隅切りは施設図の目印を共有し、車道の鎖と区別する', () => {
  // Independent observations on the site plan, in metres at the basin origin.
  const marks = [
    [-29.85, 16.67],
    [-21.63, -5.87],
    [-12.72, -30.3],
    [3.11, -30.06],
    [22.89, -29.76],
    [25.52, -27.1],
    [28.16, -24.43],
    [28.2, -17.15],
    [28.25, -7.86],
  ]
  for (const [x, z] of marks)
    assert.equal(parkPosts.filter(([u, v]) => Math.hypot(x - u, z - v) < 0.025).length, 1)
  for (const [i, [x, z]] of parkPosts.entries()) {
    for (const [u, v] of parkPosts.slice(i + 1)) assert.ok(Math.hypot(x - u, z - v) > 1.79)
    if (i > 0) assert.ok(Math.hypot(x - parkPosts[i - 1][0], z - parkPosts[i - 1][1]) < 2.02)
  }
  for (const z of [-32, -21, -11])
    assert.ok(
      runs.some(
        ([[x, a], [u, b], style]) => style === 'chain' && x > 30 && u < 32 && a <= z && b >= z,
      ),
    )
})
