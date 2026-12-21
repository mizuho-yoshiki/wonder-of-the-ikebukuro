import test from 'node:test'
import { parkPosts, parkStands } from '../src/parkAccess.ts'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { parkAccessBounds } from '../src/parkAccess.ts'
test('公園の案内板から噴水まで車止めを避けて歩ける', (t) => {
  const x = 29.33,
    z = -40.44,
    L = Math.hypot(x, z)
  const distance = ([a, b]) => {
    const t = Math.max(0, Math.min(1, (a * x + b * z) / L ** 2))
    return Math.hypot(a - t * x, b - t * z)
  }
  const gaps = parkPosts
    .map((p, i) => ({ i, edge: distance(p) - 0.065 }))
    .sort((a, b) => a.edge - b.edge)
  const standLowerBound = Math.min(
    ...parkStands.map((s) => distance([s.x, s.z]) - Math.hypot(s.width, 0.45) / 2),
  )
  for (const r of [0.255, 0.39]) {
    const margin = Math.min(gaps[0].edge, standLowerBound) - r
    t.diagnostic(`半径${r} m、残り${(margin * 100).toFixed(2)} cm`)
    assert(margin > 0, '案内板から噴水への直線で接触を要再確認')
  }
  assert.equal(gaps[0].i, 42)
  assert.ok(gaps[0].edge > 0.5)
})
test('公園の案内スタンド9台は表裏を回れて支柱間をすり抜けられない', () => {
  assert.equal(parkStands.length, 9)
  const world = new Bounds()
  parkAccessBounds(world)
  for (const { x, z, yaw, width } of parkStands) {
    const clear = (u, v, r) =>
      world.clear(
        x + u * Math.cos(yaw) + v * Math.sin(yaw),
        z - u * Math.sin(yaw) + v * Math.cos(yaw),
        r,
      )
    for (const sign of [-1, 1]) {
      assert(!clear(0, 0.22 * sign, 0.001))
      assert(clear(0, 0.23 * sign, 0.001))
    }
    // check the whole span between the adjacent posts, including both ends
    const span = width / 0.73
    for (let i = 0; i <= 200; i++) assert(!clear(span * (i / 200 - 0.5), 0, 0.255))
  }
})
