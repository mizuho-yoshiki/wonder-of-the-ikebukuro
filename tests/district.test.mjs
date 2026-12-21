import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bounds, area } from '../src/bounds.ts'
import {
  hall,
  foyer,
  door,
  well,
  cafeBounds,
  hallBounds,
  inCafe,
  inHall,
  bar,
  floorHeight,
  covered,
} from '../src/district.ts'
import { route, procession, distance } from '../src/routes.ts'
import { spotKey, spots, nearby, adjacent, start } from '../src/shots.ts'
import { plaque, bill, lantern } from '../src/fixtures.ts'
import { blank } from '../src/shops/signs.ts'
const w = new Bounds()
hallBounds(w)
cafeBounds(w)
function openPassage(world, vertices) {
  for (let k = 1; k < vertices.length; k++) {
    const [x, z] = vertices[k - 1],
      dest = vertices[k]
    const p = world.move(x, z, dest[0] - x, dest[1] - z)
    assert.ok(distance(p, dest) < 0.015, JSON.stringify({ x, z, p, dest }))
  }
}
test('劇場の2方向の入口を歩いて通過し、吹き抜けと案内所は通り抜けられない', () => {
  for (const pt of [
    [2.7, 6.56],
    [36.5, 11],
    [11, 29.01],
  ])
    assert.ok(distance(pt, foyer(...hall(...pt))) < 0.00001)
  const entrance = hall(door, door)
  openPassage(w, [hall(door, -1), entrance, hall(door, 14.67), entrance, hall(-1, door)])
  assert.ok(!w.clear(...well))
  assert.ok(!w.clear(...hall(11.4, 21.8)))
  assert.ok(!w.clear(...hall(5, 3.2)))
  assert.ok(!inHall(...hall(door, 0.25)))
  assert.ok(inHall(...entrance) && covered(...entrance))
  assert.ok(route(w, entrance, hall(32.4, 26.6)).length > 1)
})
test('カフェ北寄りの自動扉からカウンターと窓際を往復できる', () => {
  const walk = [
    bar(16.99, -4.52),
    bar(19.5, -4.67),
    bar(19.68, -3.09),
    bar(19.68, 3.67),
    bar(19.62, 4.22),
  ]
  openPassage(w, walk)
  openPassage(w, walk.slice().reverse())
  assert.ok(!inCafe(...walk[0]))
  for (const p of walk.slice(1))
    assert.ok(inCafe(...p) && covered(...p) && floorHeight(...p) > 0.205)
  assert.ok(!w.clear(...bar(20.48, -1.7)))
})
test('全散策地点のURLは一意で、拡張した歩行範囲の内側にある', () => {
  const codes = spots.map((_, j) => spotKey(j))
  assert.equal(new Set(codes).size, 144)
  for (const [j, slug] of codes.entries()) {
    const { x, z } = spots[j]
    assert.equal(start('https://example.test/?spot=' + slug).i, j)
    assert.ok(w.clear(x, z), slug)
    if (j >= 14) assert.equal(adjacent(adjacent(j, 1), -1), j)
  }
  assert.equal(nearby.length, spots.length - 6)
  assert.equal(area.east - area.west, 228)
  assert.equal(area.south - area.north, 210)
  for (const x of [-100, 130]) assert.equal(w.clear(x, -15), false)
  assert.equal(w.clear(90, -15), true)
})
test('同じ人物の朝と夕方の行き先が異なり、時間変更でも瞬間移動しない', () => {
  const lay = procession(w, true),
    person = lay.agents.find((a) => a.tour.actor === 28)
  lay.timeOfDay('morning')
  lay.step(0.045, [0, 8], false)
  assert.equal(person.index, 2)
  const p = person.p
  lay.timeOfDay('dusk')
  assert.deepEqual(person.p, p)
  for (let j = 0; j < 560 && person.lastPeriod !== 2; j++) lay.step(0.05, [0, 8], true)
  assert.equal(person.index, 1)
  assert.equal(person.lastPeriod, 2)
})
test('提灯、案内板、バスの行先やポスターの印刷範囲が重ならない', () => {
  const signs = [
    blank,
    ...Array.from({ length: 20 }, (_, n) => plaque(n)),
    ...Array.from({ length: 8 }, (_, n) => bill(n)),
    ...Array.from({ length: 6 }, (_, n) => lantern(n)),
  ]
  for (const [i, [x, y, w, h]] of signs.entries()) {
    assert.ok(x >= 0 && y >= 0 && x + w <= 2048 && y + h <= 1024)
    for (const [a, b, l, d] of signs.slice(i + 1))
      assert.ok(a >= x + w || b >= y + h || x >= a + l || y >= b + d)
  }
})
