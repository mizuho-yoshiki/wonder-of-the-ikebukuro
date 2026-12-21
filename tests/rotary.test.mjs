import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nearby } from '../src/shots.ts'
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

test('ゲートから出庫用停止線まで、右車線が黄縁石で塞がれない', () => {
  const island = new Bounds()
  island.polygon(median.map((p) => west(...p)))
  for (let i = 0; i <= 65; i++) {
    const u = garage.lip + i * 0.1
    assert.ok(!island.clear(...west(u, 29.78), 0.02), '黄縁石が途切れる')
    assert.ok(island.clear(...west(u, 31.42), 1.13), '右車線の幅が不足')
  }
})

test('駅前信号の歩道から駐車場、専用帯、分離帯と横断歩道の手前を見渡せる', () => {
  const { place } = nearby.find((s) => s.slug === 'rotaryapproach')
  const bearing = ([x, z]) => Math.atan2(x - place.x, place.z - z) - place.yaw
  const halfFov = Math.atan(1.5 * Math.tan((place.fov * Math.PI) / 360))
  const gate = bearing(west(garage.lip - 1.28, garage.d))
  const taxi = bearing(west(19.72, 37.711))
  const entry = bearing(west(22.91, 34.83))
  const sign = bearing(west(27.77, 34.21))
  assert.ok(-halfFov < gate && gate < taxi && taxi < entry && entry < sign && sign < halfFov)
  const [a, b] = crossings[6]
  const crossing = a.map((t, i) => t + (b[i] - t) * 0.2)
  assert.ok(Math.abs(bearing(crossing)) < halfFov)
  assert.ok(Math.hypot(place.x - a[0], place.z - a[1]) > 2)
})
