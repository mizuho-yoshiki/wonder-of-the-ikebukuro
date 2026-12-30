import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { surveyRetail } from '../design/retail.mjs'
import { fitout } from '../src/shops/fitout.ts'
import { steam } from '../src/shops/steam.ts'
import { hours } from '../src/timetable.ts'
import { DistrictStream } from '../src/detailStream.ts'
import { World } from '../src/world.ts'

// Shop-local clear segments from the working side of the pass to the
// approach to the kitchen. Include drawer pulls, plate piles and pan handles.
const passages = {
  ramen: [-1.46, 1.83, -2.68],
  soba: [-1.63, 2.57, -1.995],
  noodles: [-2.35, 2.221, -2.802],
  tsukemen: [-2.616, 2.832, -2.27],
  gyoza: [-2.517, 0.54, -2.835],
  wok: [-1.196, 1.82, -2.272],
  charcoal: [-2.389, 2.041, -2.839],
  skewers: [-1.04, 1.725, -2.272],
}
// 'charcoal' has a standing rail with a burner immediately behind the
// splash screen. The skewers are on a different grill behind the pass.
// These positions come from the mesh builders, independent of steam.ts.
const fire = {
  ramen: [-0.521, 1.398, -3.746],
  soba: [1.866, 1.245, -2.72],
  tsukemen: [0.837, 1.41, -3.022],
  noodles: [0.848, 1.249, -3.715],
  gyoza: [-1.044, 1.231, -3.543],
  wok: [0.883, 1.178, -2.911],
  charcoal: [0.617, 1.415, -1.971],
  skewers: [0.539, 1.221, -2.961],
}
function onStove(shop, fog, key) {
  const center = fog.position.clone()
  center.y -= fog.scale.y / 2
  const expected = new T.Vector3(...fire[key])
  const bounds = new T.Box3().setFromCenterAndSize(expected, new T.Vector3(0.18, 0.084, 0.16))
  assert.ok(bounds.containsPoint(center), key + ' 火元の外')
  // Intersect actual local-space triangles in the cookware region, not an
  // AABB of the whole shop. Exclude the billboard and its transparent pass.
  const tri = new T.Triangle()
  const point = new T.Vector3()
  assert.ok(
    shop.children.some(({ geometry: { attributes, index } }) => {
      for (let i = 0; i < index.count; i += 3) {
        tri.setFromAttributeAndIndices(
          attributes.position,
          index.getX(i),
          index.getX(i + 1),
          index.getX(i + 2),
        )
        if (
          bounds.intersectsTriangle(tri) &&
          tri.closestPointToPoint(center, point).distanceTo(center) < 0.045
        )
          return true
      }
      return false
    }),
    key + ' 器具から浮いた湯気',
  )
}
function fits(shop, [a, b, z], key) {
  const aisle = new T.Box3(new T.Vector3(a, 0.125, z - 0.32), new T.Vector3(b, 1.909, z + 0.32))
  const tri = new T.Triangle()
  for (const child of shop.children) {
    const { index, attributes } = child.geometry
    for (let i = 0; i < index.count; i += 3) {
      tri.setFromAttributeAndIndices(
        attributes.position,
        index.getX(i),
        index.getX(i + 1),
        index.getX(i + 2),
      )
      if (aisle.intersectsTriangle(tri)) assert.fail(key + ' 通路の障害物 ' + JSON.stringify(tri))
    }
  }
}
for (const mobile of [false, true]) {
  const mode = mobile ? '軽量' : '通常'
  test(mode + '　厨房の作業帯を鍋から配膳台まで8軒通しで確認', () => {
    const { w } = surveyRetail(mobile)
    const errors = []
    for (const [key, box] of Object.entries(passages)) {
      assert.ok(fitout[key], key)
      const obj = w.scene.getObjectByName('shop/' + key)
      assert.ok(obj, key)
      try {
        fits(obj, box, key)
      } catch (e) {
        errors.push(e.message)
      }
      const fog = obj.getObjectByName('steam/' + key)
      assert.ok(fog)
      onStove(obj, fog, key)
      assert.equal(fog.material.depthWrite, false)
      assert.equal(fog.geometry.index.count, 6)
    }
    assert.equal(errors.join('\n'), '')
    // Cover the change tray and leave room to step out of line to the
    // door without testing the inaccessible volume inside the restaurant.
    const soba = w.scene.getObjectByName('shop/soba')
    function clear(x, z) {
      const p = soba.localToWorld(new T.Vector3(x, 0, z))
      return w.clear(p.x, p.z, 0.255)
    }
    assert.equal(clear(-2.641, 1.366), false)
    for (let j = 0; j <= 16; j++) {
      assert.equal(clear(-2.641 + j * (1.003 / 16), 1.5), true)
      assert.equal(clear(-1.638, 1.5 - j * 0.044), true)
    }
  })
  test(mode + '　8軒の火床と湯気を街区単位で解放し、開店・比較中・再訪直後の同じフレームで検査', () => {
    const camera = new T.PerspectiveCamera()
    const detail = new DistrictStream()
    const { w, update } = surveyRetail(mobile, camera, detail)
    const draw = () => {
      // main.ts: district update precedes the per-shop frame callbacks.
      detail.update(camera.position.x, camera.position.z)
      update()
    }
    // Capture the streamed stock while every district is cold. Do not
    // depend on the order of the permanent panels or the number of layers.
    const sites = Object.keys(passages).map((key) => {
      const shop = w.scene.getObjectByName('shop/' + key)
      const stock = shop.children.filter((m) => m.isMesh && m.geometry.index === null)
      assert.ok(stock.length, key)
      return { key, shop, stock, haze: shop.getObjectByName('steam/' + key) }
    })
    for (const { key, shop, stock, haze } of sites) {
      camera.position.copy(shop.position)
      w.minute = hours[key][0] * 60 + 5
      w.business.replay(key, true)
      w.business.step(w.minute, 6)
      draw()
      assert.equal(w.business.light(key), 0, key)
      assert.equal(haze.visible, false, key)
      // The indigo sliding door opens for the employee, then closes.
      // The cooking area is opaque to pedestrians during normal trading.
      const covered = key === 'noodles'
      if (covered) assert.ok(stock.every((m) => m.geometry.drawRange.count === Infinity))
      w.business.step(w.minute, 6)
      draw()
      if (covered) assert.ok(stock.every((m) => Number.isFinite(m.geometry.drawRange.count)))
      assert.equal(haze.visible, !covered, key)
      const originals = stock.map((m) => m.geometry)
      assert.ok(
        originals.every((g) => g.index?.count > 0),
        key,
      )
      const live = w.minute
      const afterHours = (hours[key][1] * 60 + 15) % 1440
      // The picture and the live clock may point to different shifts.
      w.business.compare(afterHours)
      draw()
      assert.equal(haze.visible, false, key)
      w.minute = afterHours
      w.business.compare(live)
      draw()
      assert.equal(haze.visible, !covered, key)
      w.business.compare(null)
      draw()
      assert.equal(haze.visible, false, key)
      w.minute = live
      camera.position.x += 151
      draw()
      assert.ok(
        stock.every((m) => m.geometry.index === null),
        key,
      )
      assert.equal(haze.visible, false, key)
      camera.position.copy(shop.position)
      draw()
      assert.ok(
        stock.every((m, i) => m.geometry !== originals[i] && m.geometry.index?.count > 0),
        key,
      )
      assert.equal(haze.visible, !covered, key)
      assert.equal(shop.getObjectsByProperty('name', 'steam/' + key).length, 1, key)
    }
  })
  test(mode + '　湯気は営業中の開いた厨房だけ。距離で薄れ、閉店時と遠方では描かない', () => {
    const w = new World(mobile)
    const near = new T.Vector3()
    const at = (x) => ({ x, z: 0 })
    const end = mobile ? 12 : 18
    assert.equal(steam(w, w.scene, 'tea', near), undefined)
    for (const key of Object.keys(passages)) {
      const update = steam(w, w.scene, key, near)
      const h = w.scene.getObjectByName('steam/' + key)
      w.minute = hours[key][0] * 60 + 5
      update(at(2), false)
      assert.equal(h.visible, false, key)
      update(at(2), true)
      assert.equal(h.visible, true, key)
      const { strength, clock } = h.material.uniforms
      const full = strength.value
      // An enclosed boiler does not change output with the weather outside.
      w.set(false, true)
      update(at(2), true)
      assert.equal(strength.value, full, key)
      w.set(false, false)
      if (hours[key][0] > hours[key][1] && hours[key][1]) {
        w.minute = 8
        update(at(2), true)
        assert.equal(h.visible, true, key)
      }
      assert.ok(full > 0)
      w.frame(1, 0)
      const t = clock.value
      w.frame(1.2, 0.2)
      assert.ok(clock.value > t)
      update(at(end - 2), true)
      assert.ok(strength.value < full && strength.value > 0)
      update(at(end), true)
      assert.equal(h.visible, false)
      w.minute = (hours[key][1] * 60 + 15) % 1440
      update(at(2), true)
      assert.equal(h.visible, false, key)
    }
  })
}
