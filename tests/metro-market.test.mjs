import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Bounds } from '../src/bounds.ts'
import { trading } from '../src/timetable.ts'
import { prints } from '../src/shops/metroSigns.ts'
import { shopRow } from '../src/shops/row.ts'
import { blank } from '../src/shops/signs.ts'
import { shiftWalk, workers } from '../src/shops/staff.ts'

test('メトロポリタン通りの店名・メニューは共通の白地や他の印刷領域を上書きしない', () => {
  const labels = [blank, ...Object.values(prints)]
  for (const [i, [x, y, w, h]] of labels.entries()) {
    assert.ok(x >= 0 && y >= 0 && x + w <= 2048 && y + h <= 1024)
    for (const [u, v, a, b] of labels.slice(0, i)) {
      assert.ok(x + w <= u || u + a <= x || y + h <= v || v + b <= y)
    }
  }
})
test('豊島会館の二つの区画は一店舗として同じ入口を使い、深夜も陳列窓と入口が見える', (t) => {
  const ctx = new Proxy({}, { get: () => () => {} })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    delete globalThis.document
  })
  const a = [43.17, -50.43],
    b = [43.52, -39.75],
    joint = a.map((x, i) => (x + b[i]) / 2)
  for (const mobile of [false, true]) {
    const steps = []
    const w = Object.assign(new Bounds(), {
      mobile,
      scene: new T.Scene(),
      tick: (f) => steps.push(f),
      light: () => {},
    })
    const row = shopRow(w, new T.PerspectiveCamera())
    row(0, a, joint)
    row(1, joint, b)
    const left = w.scene.getObjectByName('shop/tea'),
      right = w.scene.getObjectByName('shop/sushi')
    assert.equal(left.position.y, right.position.y)
    assert.equal(left.children[0].material.map, right.children[0].material.map)
    assert.equal(left.children[0].material.map.image.width, mobile ? 1024 : 2048)
    for (const minute of [1439, 0, 180, 720]) {
      w.minute = minute
      steps.forEach((step) => step())
      for (const key of ['tea', 'sushi']) {
        assert.ok(trading(key, minute))
        assert.ok(w.scene.getObjectByName('shop/' + key).children[1].visible)
        assert.ok(!w.scene.getObjectByName('shutter/' + key))
      }
    }
    const exits = ['tea', 'sushi'].map((key) => {
      const [, x, z] = workers.find(([k]) => k === key)
      const walk = shiftWalk(key, w.scene.getObjectByName('shop/' + key), x, z, w, () => true)
      return walk(0.408, false, 0, 0.016).pos
    })
    assert.ok(exits[0].distanceTo(exits[1]) < 0.001)
    assert.ok(w.clear(exits[0].x, exits[0].z, 0.39))
    const crate = right.localToWorld(new T.Vector3(1.332, 0, 0.45))
    assert.ok(!w.clear(crate.x, crate.z, 0.1))
  }
})
