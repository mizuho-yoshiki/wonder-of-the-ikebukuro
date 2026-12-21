// Compare fixed plan coordinates with the extracted PLATEAU roof outlines.
// These numbers measure co-registration, not survey accuracy of individual models.
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const city = JSON.parse(readFileSync(new URL('../public/city.json', import.meta.url), 'utf8'))
assert.equal(city.buildings.length, 571)
assert.equal(city.buildings.filter((b) => b.lod === 2).length, 126)
assert.equal(city.roads.length, 201)
assert.deepEqual(
  new Set(city.roads.map((r) => r.type)),
  new Set(['車道部', '歩道部', '車道交差部', '島']),
)
for (const item of [...city.roads, ...city.buildings]) {
  assert.ok(item.p.length >= 3 && item.p.every((p) => p.length === 2 && p.every(Number.isFinite)))
  if ('h' in item) assert.ok(item.h > 0)
  else assert.ok(item.hi >= item.lo && Number.isFinite(item.hi))
}
const landmarks = [
  ['bldg_c99df6f4', [[395, 351]]],
  [
    'bldg_95f29087',
    [
      [570, 650],
      [682, 586],
      [812, 688],
      [787, 814],
    ],
  ],
  [
    'bldg_b3a249ef',
    [
      [1068, 434],
      [1135, 416],
      [1047, 591],
      [1108, 626],
    ],
  ],
]
const distances = landmarks.flatMap(([id, controls]) => {
  const shape = city.buildings.find((b) => b.id.startsWith(id))
  assert.ok(shape && shape.lod === 2)
  return controls.map(([u, v]) => {
    const x = (u - 860.5) / 11.27
    const z = (v - 486.5) / 11.27
    return Math.min(...shape.p.map(([a, b]) => Math.hypot(a - x, b - z)))
  })
})
console.log(
  'Plan / PLATEAU residuals in metres',
  distances.map((x) => x.toFixed(2)),
)
assert.ok(distances.filter((x) => x < 1).length >= 7)
assert.ok(Math.max(...distances) < 1.15)
