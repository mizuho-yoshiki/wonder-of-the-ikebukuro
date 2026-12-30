// [operation, left, shallow, low, right, deep, high] in metres.
// Interior volumes are checked even when the player stays outside.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { layout, unpack, visitFace } from './fronts.check.mjs'

const cases = {
  donut: [
    ['陳列側', 2.586, 0.64, 0.2, 3.39, 5.85, 1.86],
    ['ケースと調理台の間', 5.273, 1.1, 0.169, 6.44, 5.94, 1.86],
  ],
  grill: [
    ['客席の右', 4.705, 1.3, 0.148, 5.455, 5.68, 1.844],
    ['手前と客席の間', 5.576, 1.216, 0.181, 6.344, 2.342, 1.849],
  ],
  sandwich: [
    ['サラダの注文位置', 2.695, 1.32, 0.158, 3.402, 4.962, 1.824],
    ['冷蔵台の奥の作業帯', 4.331, 1.36, 0.151, 5.031, 4.73, 1.84],
    ['カウンター席の背中', 3.05, 5.112, 0.166, 4.199, 7.621, 1.868],
  ],
  stretch: [['施術台の間', 4.761, 2.23, 0.179, 5.281, 5.225, 1.864]],
  print: [
    ['正面作業台の後ろ', 2.672, 2.314, 0.157, 4.251, 4.564, 1.854],
    ['複合機の前', 0.36, 2.541, 0.163, 1.543, 4.779, 1.812],
  ],
  passage: [
    ['受け渡し窓', 7.119, 0.046, 1.117, 7.464, 1.407, 1.65],
    ['窓と厨房の間', 4.922, 1.316, 0.167, 9.273, 2.512, 1.846],
  ],
  media: [
    ['買取窓口の左', 2.457, 0.426, 0.158, 3.887, 3.52, 1.863],
    ['買取カウンターの内側', 5.123, 1.381, 0.177, 5.764, 3.468, 1.827],
  ],
  'notoya:1': [
    ['注文列', 2.357, 0.638, 0.196, 4.722, 3.454, 1.864],
    ['レジと厨房の間', 2.662, 4.601, 0.146, 8.913, 5.312, 1.867],
    ['注文端末と会計', 4.382, 1.751, 0.154, 8.936, 3.372, 1.832],
  ],
  notoya: [
    ['脇入口の上り口', 0.563, 0.526, 0.748, 1.691, 1.64, 2.481],
    ['上り切った踊り場', 0.563, 1.751, 0.663, 1.517, 2.541, 2.648],
  ],
}
test('8軒の接客面・施術台・作業用通路が、出力後の立体設備で塞がらない', async () => {
  const failures = []
  for (const [id, regions] of Object.entries(cases)) {
    const [key, edge = 0] = id.split(':')
    const site = layout.sites.find((s) => s.name === key)
    const { scene, dispose } = await unpack(site)
    const areas = regions.map(([name, x, d, y, r, b, h]) => ({
      name,
      volume: new Box3(new Vector3(x, y, -b), new Vector3(r, h, -d)),
      hit: null,
    }))
    try {
      scene.updateMatrixWorld(true)
      let count = 0
      visitFace(scene, site, +edge, (triangle, mat) => {
        count++
        for (const a of areas) {
          if (a.hit || !a.volume.intersectsTriangle(triangle)) continue
          const mid = triangle
            .getMidpoint(new Vector3())
            .toArray()
            .map((x) => +x.toFixed(3))
          a.hit = { mat, mid }
        }
      })
      assert.ok(count > 500, key)
      for (const { name, hit, volume } of areas) {
        assert.ok(!volume.isEmpty(), name)
        if (hit) failures.push([key, name, hit.mat, ...hit.mid])
      }
    } finally {
      dispose()
    }
  }
  assert.equal(failures.length, 0, JSON.stringify(failures))
})
