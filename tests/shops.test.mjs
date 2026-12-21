import { BusinessDay } from '../src/daylight.ts'
import { front, gameDoor } from '../src/nishiike.ts'
import { storefront } from '../src/shops/lettering.ts'
import { arcade } from '../src/shops/arcade.ts'
import * as T from 'three'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Bounds } from '../src/bounds.ts'
import { blocks } from '../src/blocks.ts'
import { laneNames } from '../src/shops/lane.ts'
import { shopKeys } from '../src/shops/street.ts'
import { detailScale } from '../src/shops/mesh.ts'
import { spots, shots, adjacent, spotKey, start } from '../src/shots.ts'

const first = shots.length + 1
test('通りの直通リンクと巡回は実景写真の6地点と独立', () => {
  for (const [n, slug] of shopKeys.entries()) {
    const i = first + n
    assert.equal(spotKey(i), slug)
    assert.equal(spotKey(adjacent(i, 1)), shopKeys[(n + 1) % shopKeys.length])
    assert.equal(spotKey(adjacent(i, -1)), shopKeys[(n + shopKeys.length - 1) % shopKeys.length])
    assert.deepEqual(start('https://local.test/?spot=' + slug + '&sky=rain&compare=1'), {
      i,
      third: false,
      compare: false,
      weather: 'rain',
    })
  }
  assert.equal(adjacent(shots.length, 1), 0)
  assert.equal(adjacent(shots.length, -1), shots.length - 1)
  assert.equal(adjacent(0, -1), shots.length - 1)
})
test('距離を離すと小物から連続的に省略する', () => {
  for (const mobile of [false, true]) {
    let previous = [1, 1]
    for (let d = 0; d <= 51; d += 0.2) {
      const scale = [1, 2].map((t) => detailScale(d, mobile, t))
      assert.ok(scale[0] >= scale[1])
      for (let k = 0; k < 2; k++) {
        assert.ok(scale[k] <= previous[k] && previous[k] - scale[k] < 0.05)
        if (d < 13) assert.equal(scale[k], 1)
        if (d >= 50) assert.equal(scale[k], 0)
      }
      previous = scale
    }
  }
})
test('実際の建物から23軒生成し、歩道、店前の当たり判定、雨の在庫を確認', (t) => {
  // Use the production geometry. Only canvas lettering is omitted in this test.
  const ctx = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop() {} }),
      measureText: (s) => ({ width: s.length * 15 }),
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    delete globalThis.document
  })
  const city = JSON.parse(readFileSync('public/city.json', 'utf8'))
  let desktop = 0
  for (const mobile of [false, true]) {
    const steps = [],
      lights = []
    const w = Object.assign(new Bounds(), {
      mobile,
      scene: new T.Scene(),
      walker: new T.Vector3(),
      business: new BusinessDay(),
      tick: (f) => steps.push(f),
      light: (f) => lights.push(f),
    })
    const camera = new T.PerspectiveCamera()
    blocks(w, city, camera)
    const street = w.scene.children.filter((m) => m.name.startsWith('shop/'))
    assert.deepEqual(
      street.map((o) => o.name.slice(5)).sort(),
      [
        ...shopKeys,
        ...laneNames,
        ...arcade,
        ...storefront.map(([k]) => k),
        'produce',
        'tea',
        'sushi',
        'soba',
      ].sort(),
    )
    assert.equal(w.scene.userData.frontage.models, 23)

    assert.ok(w.scene.getObjectByName('First Nishiike / 1F'))
    assert.equal(w.scene.userData.frontage.shops, 52)
    assert.equal(
      Object.values(w.scene.userData.services).reduce((a, b) => a + b, 0),
      120,
    )
    for (const p of spots.slice(-21)) assert.ok(w.clear(p.x, p.z), p.name)
    const frame = (x) => {
      camera.position.set(x, 1.61, -29)
      for (const update of steps) update(0, 0.016)
    }
    frame(39)
    let triangles = 0
    for (const [index, slug] of shopKeys.entries()) {
      const place = spots[first + index],
        group = w.scene.getObjectByName('shop/' + slug)
      camera.position.z = place.z
      steps.forEach((f) => f(1, 0.016))
      assert.ok(w.clear(place.x, place.z), slug)
      assert.ok(w.move(place.x, place.z, 12, 0)[0] < group.position.x + 0.22)
      assert.equal(group.children.filter((m) => m.visible).length, 4)
      for (const mesh of group.children) triangles += mesh.geometry.index.count / 3
    }
    if (mobile) assert.ok(triangles < desktop)
    else desktop = triangles
    assert.ok(Math.abs(w.move(40, -38, 0, 19)[1] + 19) < 0.01)
    assert.equal(w.clear(42.47, -22.02), false)
    const goods = w.scene.getObjectByName('shop/mart').children[2].geometry
    for (const rainy of [false, true, false]) {
      lights.forEach((f) => f(true, rainy))
      assert.equal(goods.drawRange.count < goods.index.count, rainy)
    }
    frame(-79)
    for (const group of street) assert.equal(group.children.filter((m) => m.visible).length, 2)
    // Closing may be delayed by a person inside or crossing the threshold.
    const closeAt = (d) => {
      const [x, z] = front(gameDoor, d)
      w.walker.set(x, 0, z)
      w.business.step(0, 18)
      frame(x)
      return w.gameShutter
    }
    assert.equal(closeAt(-1), 0)
    assert.equal(closeAt(0.37), 0)
    const crack = closeAt(1)
    assert.ok(crack > 0 && crack < 0.01)
    for (let j = 0; j < 180; j++) closeAt(2)
    assert.equal(closeAt(0.37), 1)
    t.diagnostic((mobile ? 'Mobile' : 'PC') + ' 6店の最大三角形数 ' + triangles)
  }
})
