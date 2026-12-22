import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Batch } from '../src/shops/mesh.ts'
import { cutEdge, drainD, grates, repairs, taxiGrates, taxiKerb } from '../src/taxiSurface.ts'
import { localWest, rank, west } from '../src/west.ts'
import { boardingU, tactile } from '../src/tactile.ts'

test('排水格子は実際の傾いた縁石に沿い、縁石と車道白線の間に収まる', () => {
  const [start, lip, end, tip] = taxiKerb
  const count = []
  for (const mobile of [false, true]) {
    const batch = new Batch(0, mobile)
    taxiGrates(batch)
    const seen = new Set()
    for (let j = 0; j < batch.position.length; j += 3) {
      const [u, y, d] = batch.position.slice(j, j + 3)
      const kerb = lip + ((tip - lip) * (u - start)) / (end - start)
      assert.ok(u > start && u < end && d > kerb + 0.112 && d < kerb + 0.53)
      assert.ok(y >= 0 && y < 0.025)
      const grate = grates.find((x) => Math.abs(u - x) < 0.36)
      assert.ok(grate)
      seen.add(grate)
    }
    assert.equal(seen.size, grates.length)
    count.push(batch.indices.length)
  }
  assert.ok(count[1] < count[0])
})

test('補修線は同じ形で再生成され、歩道や点字ブロックに届かない', () => {
  const stops = tactile.flat().map(([x, z]) => localWest(x, z))
  assert.ok(stops.some(([x, z]) => Math.abs(x - boardingU) < 1e-4 && Math.abs(z - 24.6) < 1e-4))
  for (const shape of repairs) {
    const outline = cutEdge(shape)
    assert.deepEqual(outline, cutEdge(shape))
    assert.ok(outline.length > shape.length)
    for (const [u, d] of outline) {
      assert.ok(u > taxiKerb[0] && u < taxiKerb[2])
      assert.ok(d > drainD(u) + 0.18 && d < rank.d + 1)
      const [x, z] = west(u, d)
      assert.ok(tactile.flat().every(([a, b]) => Math.hypot(x - a, z - b) > 0.55))
    }
  }
})
