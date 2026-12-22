import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Bounds } from '../src/bounds.ts'
import { canopySeasons, sprayTriangles, sprayVertices } from '../src/treeSeasons.ts'
import { canSettle, scatterPlan, fallenLeaves } from '../src/fallenLeaves.ts'
import { elevation } from '../src/pavement.ts'
import { warning, accessCovers, ribs } from '../src/tactile.ts'

function sample() {
  const sprays = [
    ['bronze', 0.4, 0.1, 1],
    ['hedge', 0.99, 0, 5],
    ['gold', 0.89, 0.4, 6],
    ['green', 0.82, 0.4, 7],
    ['bronze', 0.15, 0.98, 4],
    ['bronze', 0.15, 0.02, 4],
    ['sapling', 0.6, 0.6, 0.7],
  ].map(([habit, seed, tree, y], i) => ({
    habit,
    seed,
    tree,
    light: 0.5,
    centre: new T.Vector3(i, y, 0),
  }))
  const g = new T.BufferGeometry()
  const points = sprays.flatMap(({ centre: { x, y } }) => [
    x - 1,
    y,
    1,
    x + 1,
    y,
    1,
    x - 1,
    y,
    -1,
    x + 1,
    y,
    -1,
    x,
    y + 0.1,
    0,
  ])
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute(
    'color',
    new T.Float32BufferAttribute(
      points.map(() => 0.2),
      3,
    ),
  )
  g.setIndex(sprays.flatMap((_, i) => sprayTriangles.map((j) => i * sprayVertices + j)))
  return { g, sprays }
}
test('A high hedge stays full, while low deciduous sprays and individual branches shed leaves', () => {
  const { g, sprays } = sample()
  const season = canopySeasons(g, sprays)
  season('winter')
  assert.deepEqual(
    Array.from(g.index.array.slice(0, g.drawRange.count)),
    [1, 3, 4].flatMap((i) => sprayTriangles.map((j) => i * sprayVertices + j)),
  )
  assert.equal(g.attributes.position.getZ(sprayVertices), 1)
  assert.ok(g.attributes.position.getZ(4 * sprayVertices) < 0.2)
  season('autumn')
  const c = g.attributes.color
  assert.ok(c.getX(0) > c.getY(0))
  assert.ok(c.getY(sprayVertices) > c.getX(sprayVertices))
  assert.equal(g.drawRange.count, g.index.count)
})
test('Repeated season changes restore the full crown and preserve its bounds', () => {
  const { g, sprays } = sample()
  assert.throws(() => canopySeasons(g, sprays.slice(1)), /spray mesh/)
  const season = canopySeasons(g, sprays)
  const faces = g.index.array.slice(),
    rest = g.attributes.position.array.slice()
  season('summer')
  const summer = g.attributes.color.array.slice()
  for (const key of ['autumn', 'winter', 'spring', 'winter', 'spring']) season(key)
  assert.ok(g.drawRange.count < faces.length)
  season('summer')
  assert.equal(g.drawRange.count, faces.length)
  assert.deepEqual(g.index.array, faces)
  assert.deepEqual(g.attributes.position.array, rest)
  assert.deepEqual(g.attributes.color.array, summer)
})
const sites = [
  { x: -18.04, z: -68.73, radius: 0.824, habit: 'gold' },
  { x: 17.24, z: 57.12, radius: 0.824, habit: 'bronze' },
  { x: -21.69, z: -2.88, radius: 1.04, habit: 'bronze' },
  { x: 25.1, z: 4.1, radius: 0.64, habit: 'green' },
]
test('Litter leaves the whole tactile route and utility covers clear', () => {
  for (const [a, b, u, v] of ribs()) {
    for (const t of [0, 0.25, 0.5, 0.75, 1])
      assert.equal(canSettle(a + (u - a) * t, b + (v - b) * t), false)
  }
  for (const [x, z] of [...warning, ...accessCovers])
    assert.equal(canSettle(x + 0.24, z - 0.21), false)
})
test('Phone uses a subset at each tree, independent of insertion order', () => {
  const desktop = scatterPlan(sites, false),
    mobile = scatterPlan(sites, true)
  assert.ok(mobile.length < desktop.length)
  assert.deepEqual(desktop, scatterPlan([...sites].reverse(), false))
  for (const leaf of mobile)
    assert.ok(desktop.some((l) => l.x === leaf.x && l.z === leaf.z && l.tone === leaf.tone))
  for (const { x, z, radius } of sites) {
    const distances = mobile.map((l) => Math.hypot(x - l.x, z - l.z))
    assert.ok(Math.min(...distances) > radius && Math.min(...distances) < radius + 0.6)
  }
})
test('Fallen leaves follow the incline, darken in rain and thin out across all seasons', () => {
  const scene = new T.Scene(),
    w = new Bounds()
  let step
  Object.assign(w, {
    scene,
    mobile: false,
    tick(f) {
      step = f
    },
    wetness: 0,
  })
  const set = fallenLeaves(w, sites)
  const { geometry: g, material } = scene.getObjectByName('Trees / litter')
  let previous = 0
  for (const key of ['summer', 'spring', 'winter', 'autumn']) {
    set(key)
    assert.ok(g.drawRange.count > previous, key)
    previous = g.drawRange.count
  }
  assert.equal(previous, g.index.count)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const clearance = pos.getY(i) - elevation(pos.getX(i), pos.getZ(i))
    assert.ok(clearance > 0.004 && clearance < 0.031)
  }
  step()
  const dry = material.color.r
  w.wetness = 1
  step()
  assert.ok(material.color.r < dry)
})
