import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { Bounds } from '../src/bounds.ts'
import { BusinessDay } from '../src/daylight.ts'
import { northRow, northTop } from '../src/shops/northRow.ts'

const lots = JSON.parse(readFileSync('public/city.json', 'utf8')).buildings
const faces = [
  ['ef883f98', 26.98, 41.1, -20.81],
  ['42817aa8', 20.04, 23.36, 6.09],
  ['f8055812', 31.51, 37.94, 10.33],
  ['29c0a6a7', 30.77, 42.69, 21.16],
]
test('公園北面の4棟。屋上最高点を主屋と分離し、各1面に限定。飲食店は営業時間に合わせて開閉', (t) => {
  const ctx = new Proxy({}, { get: () => () => {} })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    delete globalThis.document
  })
  let pc
  for (const mobile of [false, true]) {
    const updates = []
    const world = Object.assign(new Bounds(), {
      mobile,
      scene: new T.Scene(),
      tick: (f) => updates.push(f),
      light: () => {},
      business: new BusinessDay(),
    })
    const cam = new T.PerspectiveCamera()
    cam.position.set(9, 1.63, -69)
    let triangles = 0
    for (const [id, top, peak, left] of faces) {
      const lot = lots.find((l) => l.id.slice(5, 13) === id)
      assert.equal(lot.h, peak)
      assert.equal(northTop(id, lot.h), top)
      const built = lot.p.filter((a, i) =>
        northRow(world, cam, id, a, lot.p[(i + 1) % lot.p.length], top),
      )
      assert.deepEqual(
        built.map((a) => a[0]),
        [left],
      )
      const front = world.scene.getObjectByName('Service wall/North row / ' + id)
      const bounds = new T.Box3().setFromObject(front)
      assert.ok(Math.abs(bounds.max.y - peak) < 0.39, id + ' + ' + bounds.max.y)
      assert.ok(bounds.max.z < -69.85, id)
      assert.ok(front.geometry.attributes.position.array.every(Number.isFinite))
      assert.ok(
        front.geometry.attributes.uv.array.every((t) => t >= 0 && t <= 1),
        id,
      )
      triangles += front.geometry.index.count / 3
    }
    const gate = world.scene.getObjectByName('shutter/restaurant')
    const groups = world.scene.getObjectByName('shop/restaurant')
    for (const m of groups.children) triangles += m.geometry.index.count / 3
    t.diagnostic((mobile ? 'Mobile' : 'PC') + ' 4棟の専用面・焼鳥店内 ' + triangles + ' 三角形')
    if (!mobile) pc = triangles
    else assert.ok(triangles < pc)
    for (const [minute, dt, shut] of [
      [605, 0, 1],
      [660, 12, 0],
      [1319, 1, 0],
      [1320, 12, 1],
    ]) {
      world.business.step(minute, dt)
      for (const step of updates) step()
      assert.equal(gate.userData.coverage, shut)
    }
  }
})
