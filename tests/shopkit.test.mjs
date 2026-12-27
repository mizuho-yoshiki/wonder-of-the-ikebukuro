import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { World } from '../src/world.ts'
import {
  Batch,
  Recipe,
  Store,
  wrapper,
  film,
  contact,
  shelfPrint,
  materials,
} from '../src/shops/mesh.ts'
import { setShopLight } from '../src/shops/retailLight.ts'
import { shopLighting } from '../src/shops/retailMaterial.ts'
import { shopProbes, shopProbeKeys } from '../src/shops/shopProbes.ts'
import { kitData } from '../src/shops/kitData.ts'
import { prototypeMesh, bottle, fillShelf } from '../src/shops/fixtures.ts'
import { price, sleeve, stockList } from '../src/shops/packaging.ts'
import { mart, tavern } from '../src/shops/interiors.ts'
import { metroMarket } from '../src/shops/metroMarket.ts'

test('共通のBlender原型は台の上から始まり、同じ形は再利用する', () => {
  for (const name of Object.keys(kitData)) {
    const g = prototypeMesh(name)
    assert.equal(prototypeMesh(name), g)
    const { position, normal, uv } = g.attributes
    assert.equal(g.index.count % 3, 0)
    assert.ok(Math.max(...g.index.array) < position.count)
    g.computeBoundingBox()
    assert.equal(g.boundingBox.min.y, 0)
    const garment = ['Pleats', 'Tunic', 'Overcoat', 'Sleeve', 'Trouser'].includes(name)
    if (name === 'Noren') {
      const span = g.boundingBox.getSize(new T.Vector3())
      assert.ok(Math.abs(span.x - 0.48) < 0.001 && Math.abs(span.y - 0.64) < 0.002)
      assert.ok(span.z >= 0.04 && span.z < 0.06)
    } else assert.ok(g.boundingBox.max.y > 0 && g.boundingBox.max.y < (garment ? 1 : 0.4), name)
    if (garment) assert.ok(g.boundingBox.max.y > 0.55, name)
    for (let i = 0; i < normal.count; i++) {
      assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(normal, i).length() - 1) < 0.009)
      assert.ok(uv.getX(i) >= 0 && uv.getX(i) <= 1 && uv.getY(i) >= 0 && uv.getY(i) <= 1)
    }
  }
  for (const id of ['Sake', 'Juice', 'Coffee', 'Wrap']) {
    const a = prototypeMesh(id),
      b = prototypeMesh(id + 'Low')
    assert.ok(b.index.count < a.index.count)
    assert.ok(a.boundingBox.equals(b.boundingBox))
  }
})

test('ラベルと価格は商品ごとに別の領域で、半解像度でも重ならない', () => {
  const allocated = []
  for (const [item, [name, , color, , , , yen]] of stockList.entries()) {
    assert.ok(name.length && color > 0 && yen > 0)
    for (const [x, y, w, h] of [price(item), sleeve(item)]) {
      assert.ok(x >= 2 && y >= 2 && x + w <= 2046 && y + h <= 1022)
      for (const [u, v, a, b] of allocated)
        assert.ok(x + w + 4 <= u || u + a + 4 <= x || y + h + 4 <= v || v + b + 4 <= y)
      allocated.push([x, y, w, h])
    }
  }
})

for (const mobile of [false, true]) {
  const mode = mobile ? '軽量' : '通常'
  test(mode + '　瓶と曲がった紙ラベルの原点が一致し、ふたの上面が閉じる', () => {
    for (const [item, h] of [
      [0, 0.36],
      [6, 0.216],
      [8, 0.148],
    ]) {
      const a = new Batch(1, mobile, true),
        b = new Recipe(1, mobile, true)
      for (const batch of [a, b]) bottle(batch, item, [0.163, 1.16, -0.202], 1, 0.215)
      const g = a.geometry(),
        saved = b.geometry()
      for (const k in g.attributes) assert.deepEqual(saved.attributes[k].array, g.attributes[k].array)
      assert.deepEqual(g.index.array, saved.index.array)
      assert.equal(g.attributes.pivot, undefined)
      assert.equal(g.attributes.normal.normalized, true)
      assert.ok(g.attributes.normal.array instanceof Int8Array)
      const { position: p, surface: m, normal: n } = g.attributes
      g.computeBoundingBox()
      assert.ok(Math.abs(g.boundingBox.min.y - 1.16) < 0.0001)
      assert.ok(Math.abs(g.boundingBox.max.y - 1.16 - h) < 0.0001)
      let lid = 0,
        wrap = 0
      for (let i = 0; i < p.count; i++) {
        if (m.getX(i) === film) {
          const r = Math.hypot(p.getX(i) - 0.163, p.getZ(i) + 0.202)
          const body = item === 0 ? 0.047 : item === 6 ? 0.039 : 0.034
          assert.ok(r > body + 0.00036 && r < body + 0.0009)
          wrap++
        }
        if (Math.abs(p.getY(i) - 1.16 - h) < 0.0001 && n.getY(i) > 0.98) lid++
      }
      assert.ok(lid >= 6 && wrap >= 10)
    }
  })
  test(mode + '　棚の前縁・上下の隙間と価格札を実寸で確認', () => {
    for (const [labels, count] of [
      [[12, 17, 21, 20, 13, 23], 14],
      [[9, 8, 6, 11], 12],
    ]) {
      const w = new World(mobile)
      const s = new Store(w, new T.Vector3(), 0.5, 4, 3)
      const span = count === 12 ? 1.4 : 2.15
      fillShelf(s, { x: 0, top: 1.18, front: -0.23, width: span, count, seed: 372, labels })
      for (const batch of [s.goods, s.small]) {
        const { position, surface } = batch.geometry().attributes
        for (let i = 0; i < position.count; i++) {
          if (position.getZ(i) > -0.23 && position.getY(i) < 1.18) continue // continuous price rail
          assert.ok(Math.abs(position.getX(i)) <= span / 2)
          assert.ok(position.getZ(i) <= -0.23)
          assert.ok(position.getY(i) >= 1.1799 && position.getY(i) < 1.42)
        }
        assert.ok(surface.array.includes(batch === s.goods ? shelfPrint : contact))
      }
      const tickets = s.small.geometry().attributes
      assert.equal(tickets.surface.array.filter((k) => k === wrapper).length, (count / 2) * 4)
      assert.ok(tickets.surface.array.length && s.small.labels)
    }
  })
  test(mode + '　コンビニ2区画・比較店・酒場は同一の描画層。営業中も遠景で商品を解放', () => {
    for (const [key, build, width] of [
      ['tea', (s) => metroMarket(s, false), 5.34],
      ['sushi', (s) => metroMarket(s, true), 5.34],
      ['mart', mart, 7.39],
      ['izakaya', tavern, 7.39],
    ]) {
      const w = new World(mobile)
      const camera = new T.PerspectiveCamera()
      const s = new Store(w, new T.Vector3(43, 0.16, -36), -1.57, width, 947)
      build(s)
      const shop = s.finish(key, materials(w, new T.Texture()), camera, [0, 0, 64, 64])
      // The mug uses a small part of the same glass pass as the storefront.
      const [base, glass] = shop.children
      const [goods, small] = shop.children.slice(-2)
      assert.equal(shop.children.length, 4)
      const move = (d) => {
        camera.position.set(43 - d, 1.7, -36)
        w.detail.update(camera.position.x, camera.position.z)
        w.business.step(1120, 15)
        w.frame(1, 0.015)
      }
      move(2)
      const verts = goods.geometry.attributes.position.count
      assert.ok(small.geometry.attributes.surface.array.includes(film))
      assert.ok(goods.geometry.attributes.surface.array.includes(shelfPrint))
      assert.ok(goods.geometry.index.count < small.geometry.index.count * 0.55)
      assert.ok(!base.geometry.attributes.surface.array.includes(film))
      if (key === 'tea' || key === 'sushi') {
        const ids = glass.geometry.attributes.surface.array
        assert.ok(ids.includes(0) && ids.includes(1))
      }
      const a = goods.geometry
      move(110)
      assert.ok(base.visible && !goods.visible && !small.visible)
      assert.ok(!goods.geometry.index)
      move(2)
      assert.notEqual(goods.geometry, a)
      assert.equal(goods.geometry.attributes.position.count, verts)
      assert.deepEqual(goods.geometry.attributes.position.array, a.attributes.position.array)
    }
  })
}

test('4地点で反射の方向を固定し、天候と店の点灯率を連続で共有する', () => {
  const w = new World(false)
  const a = shopLighting('tea'),
    b = shopLighting('sushi')
  assert.equal(a.probe, b.probe)
  assert.equal(shopLighting('books').probe, -1)
  assert.equal(shopLighting('pharmacy', { x: 2.25, z: -71.94 }).probe, -1)
  assert.equal(shopLighting('matsukiyo', { x: 2.25, z: -71.94 }).probe, -1)
  assert.equal(shopLighting('matsukiyo', { x: 123, z: -142 }).probe, 3)
  for (const id of Object.values(shopProbeKeys)) assert.ok(shopProbes[id]?.every(Number.isFinite))
  for (const [x, z, yaw] of shopProbes) {
    if (x < 100) assert.ok(Math.sin(yaw) < -0.98)
    else assert.ok(-Math.cos(yaw) > 0.85 && Math.sin(yaw) < 0 && z < -140)
  }
  w.illumination = 0.76
  w.wetness = 0.63
  w.precipitation = 0.15
  setShopLight(a.phase, w, 0.37)
  assert.deepEqual(a.phase.toArray(), [0.76, 0.37, 0.63, 0.15])
  assert.equal(b.phase.y, 1)
})

test('扉の後退量で屋外ガラスを冷蔵庫と取り違えない', () => {
  const s = new Store(new World(false), new T.Vector3(), 0, 5, 876)
  s.pane(0, 1, -0.421, 1, 2)
  s.casePane(0, 1, 0.318, 1, 1)
  assert.deepEqual(s.panes.surface, [0, 0, 0, 0, 1, 1, 1, 1])
})

test('豊島会館は正面と直交する通路の左右でも最下段の値札が棚に隠れない', () => {
  for (const mobile of [false, true]) {
    let total = 0
    const faces = new Set()
    for (const entry of [false, true]) {
      const s = new Store(new World(mobile), new T.Vector3(43, 0, entry ? -42.42 : -47.76), 0, 5.34, 324)
      metroMarket(s, entry)
      const blockers = [s.base, s.goods].map((b) => b.mesh(new T.MeshBasicMaterial()))
      const { position: p, surface: k, normal } = s.small.geometry().attributes
      for (let i = 0; i < p.count; i++) {
        if (k.getX(i) !== wrapper || p.getY(i) > 0.32) continue
        const start = new T.Vector3().fromBufferAttribute(p, i)
        const opposite = new T.Vector3().fromBufferAttribute(p, i + 3)
        const middle = start.lerp(opposite, 0.5)
        const out = new T.Vector3().fromBufferAttribute(normal, i)
        faces.add(out.x)
        middle.addScaledVector(out, 0.015)
        const ray = new T.Raycaster(middle, out.negate(), 0, 0.0149)
        assert.equal(ray.intersectObjects(blockers, false).length, 0, JSON.stringify([middle, out]))
        total++
        i += 3
      }
    }
    assert.deepEqual(faces, new Set([-1, 0, 1]))
    assert.equal(total, mobile ? 74 : 80)
  }
})
