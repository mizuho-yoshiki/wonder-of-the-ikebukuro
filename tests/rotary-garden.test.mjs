import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Bounds } from '../src/bounds.ts'
import { Batch } from '../src/shops/mesh.ts'
import { foliage, petals } from '../src/squareArt.ts'
import { garden } from '../src/squareGarden.ts'
import { stationAt, west } from '../src/west.ts'

test('地下通路脇の三角花壇は葉と花を駅前と同じ材質で描き、歩道側にはみ出さない', () => {
  const counts = []
  for (const mobile of [true, false]) {
    const w = new Bounds()
    const b = new Batch(0, mobile)
    garden(w, b)
    assert.ok(!w.clear(...west(28, 26.5)))
    assert.ok(w.clear(...west(28, 24.5), 0.55))
    let leaves = 0,
      flowers = 0
    for (let i = 0; i < b.surface.length; i++) {
      const kind = b.surface[i],
        x = b.position[3 * i],
        z = b.position[3 * i + 2]
      if (z < 24.5 || (kind !== foliage && kind !== petals)) continue
      assert.ok(!w.clear(...stationAt(x, z), 0))
      if (kind === foliage) leaves++
      else flowers++
    }
    assert.ok(leaves && flowers)
    counts.push({ leaves, flowers })
  }
  assert.ok(counts[0].leaves < counts[1].leaves)
  assert.ok(counts[0].flowers < counts[1].flowers)
})
