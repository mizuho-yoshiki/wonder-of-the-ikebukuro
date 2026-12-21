import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bounds } from '../src/bounds.ts'
import { west, localWest, median, garage, gateYaw } from '../src/west.ts'
import { network, crossings } from '../src/traffic/network.ts'
import { plazaOutline } from '../src/pavingPlan.ts'

test('タクシーが分離帯を回る間も、車体が横断歩道や駐車場、歩道にはみ出さない', () => {
  // Check the swept sides of the cab as well as its centreline. Distance is
  // sampled in arc length so the tightest part of the turn gets equal coverage.
  const reserved = new Bounds()
  reserved.polygon(median.map((p) => west(...p)))
  reserved.polygon(plazaOutline.map((p) => west(...p)))
  reserved.box(
    ...west((garage.lip + garage.back) / 2, garage.d),
    garage.lip - garage.back + 0.16,
    garage.half * 2 + 0.58,
    gateYaw,
  )
  const [[x, z], [u, d]] = crossings[6]
  reserved.box((x + u) / 2, (z + d) / 2, Math.hypot(u - x, d - z), 3.8, Math.atan2(z - d, u - x))
  const cab = network().cars.find((v) => v.rankIndex === 0)
  assert.ok(cab)
  const points = Math.ceil(cab.track.length / 0.06)
  let approached = false
  for (let k = 0; k < points; k++) {
    cab.s = (k / points) * cab.track.length
    cab.locate()
    const [a, b] = localWest(cab.p.x, cab.p.z)
    if (a > 16 && a < 20 && b > 35) {
      // Back through the taxi-only red lane, not the garage arrow.
      assert.ok(b > 36.4 && b < 38.2)
      approached = true
    }
    for (const side of [-1, 1]) {
      for (let sample = -8; sample <= 8; sample++) {
        const ax = cab.p.x + (cab.dir.x * sample * cab.l) / 16 + (side * cab.width * cab.dir.z) / 2
        const az = cab.p.z + (cab.dir.z * sample * cab.l) / 16 - (side * cab.width * cab.dir.x) / 2
        assert.ok(reserved.clear(ax, az, 0.15))
      }
    }
  }
  assert.ok(approached)
})
