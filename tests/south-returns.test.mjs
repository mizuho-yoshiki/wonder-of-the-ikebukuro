import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { ShapeUtils, Vector2 } from 'three'
import { southReturn, southTiers } from '../src/shops/southReturns.ts'
import { arcade } from '../src/west.ts'
import { plazaSkyline } from '../src/shops/southSkyline.ts'
import { southSites } from '../src/shops/southSites.ts'

const { buildings } = JSON.parse(readFileSync('public/city.json', 'utf8'))
const parcels = new Map(buildings.map((b) => [b.id.slice(5, 13), b]))

test('南側の3棟はPLATEAUの街路線・高さを保ち、上階が順に後退する', () => {
  for (const [id, heights] of [
    ['33ee260d', [4.91, 7.31]],
    ['24c06550', [15.12, 36.69, 40.91, 47.01]],
    ['418d6d1d', [7.92, 10.02, 12.66, 14.56, 16.5, 18.87, 21.53]],
  ]) {
    const { p, h } = parcels.get(id)
    const tiers = southTiers(id, p, h)
    assert.deepEqual(tiers[0].p, p)
    assert.deepEqual(
      tiers.map((t) => t.top),
      heights,
    )
    assert.equal(tiers.at(-1).top, h)
    let previous = Infinity
    for (const { p } of tiers) {
      const outline = p.map((pt) => new Vector2(...pt))
      const area = -ShapeUtils.area(outline)
      assert.ok(area > 0 && area < previous, id)
      assert.equal(ShapeUtils.triangulateShape(outline, []).length, p.length - 2)
      previous = area
    }
  }
})

test('側面の造作はプラザ側の10区画のみで、光映カメラに重ならず歩行者の高さで壁から17cm以内', () => {
  assert.deepEqual(southSites.find(({ key }) => key === 'film').edge, ['418d6d1d', 93.7, 4])
  for (const id of ['33ee260d', '24c06550', '418d6d1d']) {
    let bays = 0
    const { p } = parcels.get(id)
    for (const [i, a] of p.entries()) {
      const b = p[(i + 1) % p.length]
      const width = Math.hypot(b[0] - a[0], b[1] - a[1])
      const n = Math.max(1, Math.round(width / 6.9))
      const len = width / n
      for (let j = 0; j < n; j++) {
        let count = 0
        southReturn(id, i, j, {
          len,
          block: (u, y, w, h, d, depth) => {
            count++
            assert.ok(w > 0 && h > 0 && depth > 0)
            assert.ok(u >= 0 && u + w <= len + 1e-6)
            if (y < 2.2) assert.ok(d + depth <= 0.17)
          },
        })
        if (count) {
          bays++
          assert.ok(
            !southSites.some(({ edge }) => edge[0] === id && edge[1] === a[0] && edge[2] === j),
          )
        }
      }
    }
    assert.equal(bays, id === '418d6d1d' ? 10 : 0, id)
  }
})

test('駅と一体のプラザだけを高さ別に分け、駅前の壁と地上の通行線を保つ', () => {
  const { p, h } = parcels.get('fb241b42')
  const original = structuredClone(p)
  const roofs = new Map()
  const touched = plazaSkyline(
    {
      wall(a, b, lo, top, uv) {
        assert.ok(top > lo && lo >= -0.08)
        assert.ok(a[1] > 74 && b[1] > 74)
        if (uv) {
          const [x, y, w, height] = uv
          assert.ok(x >= 988 && x + w <= 1628 && y >= 1990 && y + height <= 2044)
        }
      },
      cap(points, top) {
        const v = points.map(([x, z]) => new Vector2(x, z))
        const area = -ShapeUtils.area(v)
        assert.ok(area > 0)
        assert.equal(ShapeUtils.triangulateShape(v, []).length, points.length - 2)
        roofs.set(top, area)
      },
    },
    arcade(p),
    28.55,
  )
  assert.equal(touched.size, 24)
  assert.ok(touched.has(p[56]) && !touched.has(p[28]))
  assert.deepEqual(p, original)
  assert.deepEqual(
    [...roofs.keys()].sort((a, b) => a - b),
    [39.63, 42.4, 46.32, 82.97, 86.56, 90.59, 94.14, 98.49, h],
  )
  assert.ok(roofs.get(82.97) > roofs.get(86.56) && roofs.get(86.56) > roofs.get(90.59))
  assert.ok(roofs.get(h) < 4)
})
