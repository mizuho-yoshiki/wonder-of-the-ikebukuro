import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { walks } from '../design/walks.mjs'
import { Bounds } from '../src/bounds.ts'
import { covered, floorHeight, foyer, hall, hallBounds, inHall } from '../src/district.ts'
import { closedEntry } from '../src/daylight.ts'

test('劇場のガラス角から南南西と西北西へ進む座標と実寸の往復', () => {
  for (const [u, v, x, z] of [
    [0, 0, -41.88, -11.97],
    [41.62, 0.13, -57.55, 26.6],
    [0.03, 41.17, -80.09, -27.32],
  ]) {
    const p = hall(u, v)
    assert.ok(Math.hypot(p[0] - x, p[1] - z) < 0.06)
    const [a, b] = foyer(...p)
    assert.ok(Math.hypot(u - a, v - b) < 1e-7)
  }
})
test('両扉を斜めと正面から往復し、扉脇・太柱・掲示と曲面には入れない', () => {
  const w = new Bounds()
  hallBounds(w)
  for (const side of [false, true]) {
    const at = (u, d) => (side ? hall(d, u) : hall(u, d))
    for (const offset of [-0.8, 0, 0.8]) {
      let prev = at(4.77 + offset, 0.04)
      assert.equal(floorHeight(...prev), 0)
      for (let i = 1; i <= 64; i++) {
        const next = at(4.77 + offset * (1 - i / 128), 0.04 + 0.04 * i)
        assert.ok(w.clear(...next))
        assert.ok(Math.abs(floorHeight(...prev) - floorHeight(...next)) < 0.006)
        prev = next
      }
      assert.equal(floorHeight(...prev), 0.074)
      assert.ok(inHall(...prev))
    }
    for (let x = 3.1; x <= 6.4; x += 0.025) {
      assert.ok(Math.abs(floorHeight(...at(x, 0.88)) - floorHeight(...at(x + 0.025, 0.88))) < 0.005)
    }
    assert.equal(closedEntry(1320, ...at(4.77, 0.98), ...at(4.77, 1.27)), 'desk')
    for (const [x, d] of [
      [2, 1.2],
      [7.96, 2],
      [10.45, 1.31],
      [17, 3.2],
    ])
      assert.ok(!w.clear(...at(x, d)))
  }
  assert.ok(!w.clear(...hall(-2, 28)))
  assert.ok(!w.clear(...hall(-1.866, 15.56)))
})
test('劇場通りのガラス庇と東の回廊では傘を閉じ、隣の歩道では開く', () => {
  for (const p of [
    [18, 54],
    [45, -14],
    [54, -9],
    [37, -15],
    [62, -10],
  ])
    assert.ok(covered(...hall(...p)), String(p))
  for (const p of [
    [18, 56],
    [37, -12],
    [53, -15],
    [62, -14],
    [-3, 9],
  ])
    assert.ok(!covered(...hall(...p)), String(p))
})
test('劇場を巡る4経路が車道に出ないことを PLATEAU の道路形状と照合', () => {
  const city = JSON.parse(readFileSync(new URL('../public/city.json', import.meta.url)))
  const roads = new Bounds()
  for (const r of city.roads) if (r.type.startsWith('車')) roads.polygon(r.p)
  const paths = walks.filter((r) => ['windlobby', 'marquise', 'eastwing', 'playbills'].includes(r.spot))
  assert.equal(paths.length, 4)
  for (const { path, title } of paths)
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        [a, b] = path[j],
        n = Math.ceil(Math.hypot(x - a, z - b) * 10)
      for (let i = 0; i <= n; i++)
        assert.ok(roads.clear(x + ((a - x) * i) / n, z + ((b - z) * i) / n), title)
    }
})
