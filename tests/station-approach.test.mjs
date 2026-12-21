import { approachBounds, troughs, banners, poles, notices } from '../src/approachLayout.ts'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import city from '../public/city.json' with { type: 'json' }
import { Bounds } from '../src/bounds.ts'
import { approachKerbs, droppedKerbs } from '../src/crosswalks.ts'
import { metroWalk } from '../src/metroWalk.ts'
import { plazaOutline } from '../src/pavingPlan.ts'
import { refugeTiles, ribs, warning } from '../src/tactile.ts'
import { signal } from '../src/traffic/network.ts'
import { runs } from '../src/traffic/rails.ts'
import { stationWalk, west } from '../src/west.ts'

const asphalt = new Bounds()
const plaza = new Bounds()
const islands = new Bounds()
plaza.polygon(plazaOutline.map((p) => west(...p)))
for (const { type, p } of city.roads) {
  if (type.startsWith('車')) asphalt.polygon(p)
  if (type === '島') islands.polygon(p)
}

function trace(line, check) {
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i - 1],
      [u, v] = line[i]
    const count = Math.ceil(Math.hypot(u - x, v - z) / 0.05)
    for (let j = 0; j <= count; j++) check(x + ((u - x) * j) / count, z + ((v - z) * j) / count)
  }
}

test('公園から西口への3横断は両岸で縁石を下げ、横断帯の全幅を柵から空ける', () => {
  for (const line of [...approachKerbs, ...droppedKerbs])
    trace(line, (x, z) =>
      assert.ok(asphalt.clear(x, z, 0.103) || !plaza.clear(x, z, 0), [x, z].join()),
    )
  for (const [index, i] of [2, 4, 5].entries()) {
    const g = signal(i)
    const side = ([x, z]) => (z - g.z) * g.dx - (x - g.x) * g.dz
    for (const end of [0, 1]) {
      const edge = droppedKerbs[2 * index + end].map(side)
      assert.ok(Math.min(...edge) < -1.9 && Math.max(...edge) > 1.9)
    }
    for (const line of [...approachKerbs, ...runs.map(([a, b]) => [a, b])])
      trace(line, (x, z) => {
        const along = (x - g.x) * g.dx + (z - g.z) * g.dz
        if (along > -1.5 && along < g.length + 1.5)
          assert.ok(Math.abs(side([x, z])) > 2.01, [i, x, z].join())
      })
  }
})

test('バス通りの横断途中にある2か所の安全島に警告ブロックが収まる', () => {
  assert.equal(refugeTiles.length, 2)
  for (const { x, z, rows } of refugeTiles) {
    const half = rows === 7 ? 0.32 : 0.16
    for (const a of [x - 0.275, x + 0.275])
      for (const b of [z - half, z + half])
        assert.ok(!islands.clear(a, b, 0) && asphalt.clear(a, b, 0.025))
  }
})

test('眼鏡店のT字から地下階段南側を経て駅前横断の手前まで点字が連続する', () => {
  const lines = [...ribs()]
  assert.deepEqual(metroWalk.at(-1), stationWalk[10])
  for (const point of [metroWalk[3], metroWalk.at(-3)]) {
    const [a, b] = point
    const at = (x, z) => x === a && z === b
    assert.ok(warning.some(([x, z]) => at(x, z)))
    assert.equal(lines.filter(([x, z, u, v]) => at(x, z) || at(u, v)).length, 3)
  }
  const sidewalk = metroWalk.slice(2, -1)
  for (let i = 1; i < sidewalk.length; i++)
    assert.ok(lines.some((l) => l.join() === [...sidewalk[i - 1], ...sidewalk[i]].join()))
  trace(sidewalk, (x, z) => assert.ok(asphalt.clear(x, z, 0.52)))
})

test('店前の鉢・のぼり・標識は2つの点検路と点字を塞がない', () => {
  const w = new Bounds()
  approachBounds(w)
  for (const path of [metroWalk, stationWalk])
    trace(path, (x, z) => assert.ok(w.clear(x, z, 0.39), [x, z].join()))
  for (const [x, z, u, v] of ribs())
    trace(
      [
        [x, z],
        [u, v],
      ],
      (a, b) => assert.ok(w.clear(a, b, 0.29), [a, b].join()),
    )
  for (const [x, z] of [...troughs, ...banners, ...poles, ...notices])
    assert.ok(asphalt.clear(x, z, 0.155), [x, z].join())
  for (const [x, z] of troughs)
    for (const [a, b] of banners) assert.ok(Math.abs(b - z) > 0.76 || Math.abs(a - x) > 0.51)
})
