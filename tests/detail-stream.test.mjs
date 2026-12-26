import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { DistrictStream, districtAt, extent, include } from '../src/detailStream.ts'
import { StreetDetail } from '../src/streetDetail.ts'
import { World } from '../src/world.ts'
import { Batch, Recipe, Store, materials, light, metal } from '../src/shops/mesh.ts'
import { linearTint, materialIds } from '../src/vertexData.ts'
import { mart } from '../src/shops/interiors.ts'
import { sceneStorage } from '../src/frameStats.ts'

test('負座標の境界も同じ距離で判定。隣の区画や長い壁の端に抜けがない', () => {
  assert.equal(districtAt(0, -0.1), '0/-1')
  assert.equal(districtAt(-32, -32.01), '-1/-2')
  const d = new DistrictStream(),
    mat = new T.MeshBasicMaterial()
  const boxes = []
  const register = (x, z, x2) => {
    const mesh = new T.Mesh(undefined, mat)
    const box = extent(x, z)
    include(box, x2, z)
    d.register(districtAt(x, z), box, 25, { mesh, build: () => new T.BoxGeometry() })
    boxes.push(mesh)
  }
  register(0, 2, 31.9)
  register(32, 2, 63)
  register(-32.1, 1, -32)
  for (const x of [54, 32, 31, 20, 31.9, 32]) {
    d.update(x, 2)
    for (const m of boxes.slice(0, 2)) {
      assert.ok(m.visible)
      assert.equal(m.geometry.index.count, 36)
    }
  }
  assert.equal(d.stats().loaded, 2)
  d.update(NaN, 0)
  assert.equal(d.stats().freed, 0)
  d.update(-31, 1)
  assert.ok(boxes[2].visible)
  assert.ok(!boxes[0].visible && boxes[0].geometry.index)
  assert.ok(!boxes[1].visible && !boxes[1].geometry.index)
  assert.equal(d.stats().cells, 3)
})

test('先読みをフレームに分け、表示距離に入ったら地図ジャンプでも即時に揃う', () => {
  const d = new DistrictStream()
  const layers = Array.from({ length: 4 }, () => new T.Mesh())
  for (const mesh of layers)
    d.register('0/0', extent(0, 0), 50, { mesh, build: () => new T.BoxGeometry() })
  d.update(62, 0)
  assert.equal(d.stats().built, 0)
  d.update(57, 0)
  assert.equal(d.stats().built, 1)
  d.update(57, 0)
  assert.equal(d.stats().built, 2)
  assert.ok(layers.every((m) => !m.visible))
  d.update(-1, 0)
  assert.ok(layers.every((m) => m.visible && m.geometry.boundingSphere))
  assert.equal(d.stats().loaded, 4)
  assert.equal(d.stats().pending, false)
})

test('境目を200回往復しても再生成せず、離れたら形状だけを一回解放する', () => {
  const d = new DistrictStream(),
    mesh = new T.Mesh()
  let freed = 0,
    materials = 0
  mesh.material.addEventListener('dispose', () => materials++)
  d.register('0/0', extent(1, 1), 50, {
    mesh,
    build: () => {
      const g = new T.BoxGeometry()
      g.addEventListener('dispose', () => freed++)
      return g
    },
  })
  d.update(0, 0)
  const first = mesh.geometry
  for (let i = 0; i < 200; i++) {
    d.update(51.02, 1)
    assert.ok(!mesh.visible)
    d.update(50.98, 1)
    assert.ok(mesh.visible)
    assert.equal(mesh.geometry, first)
  }
  d.update(70.99, 1)
  assert.equal(freed, 0)
  d.update(71, 1)
  d.update(80, 1)
  assert.equal(freed, 1)
  assert.equal(materials, 0)
  assert.equal(sceneStorage(mesh).bytes, 0)
  d.update(0, 0)
  assert.notEqual(mesh.geometry, first)
  assert.deepEqual(mesh.geometry.index.array, first.index.array)
  assert.equal(d.stats().built - d.stats().freed, 1)
})

test('細い棒の円柱キャップ、傾斜、材質、輪郭と面数を遅延生成後も維持する', () => {
  const deferred = new Recipe(1, false)
  const eager = new Batch(1, false)
  for (const b of [deferred, eager]) {
    b.box(0x3355cc, 1, 2, 3, 2, 1.25, 1.25, light, 0.31)
    b.rod(0x668888, [1, 3, -1], [-2, 5, 0], 0.011, metal)
    b.pot(0xbbcc44, 1, 2, 3, 0.05, 0.7, 1, metal)
    b.oval(0x224477, 1, 2, 3, 0.51, 0.73, 0.91, 0, 0, 0, true)
  }
  const a = eager.geometry(),
    b = deferred.geometry()
  assert.equal(deferred.indexCount, a.index.count)
  assert.deepEqual(a.index.array, b.index.array)
  for (const key of Object.keys(a.attributes))
    assert.deepEqual(a.attributes[key].array, b.attributes[key].array)
})

for (const mobile of [false, true])
  test('店を離れている間の雨と再訪時の在庫、障害物と棚の再利用 ' + (mobile ? '軽量' : '通常'), () => {
    const world = new World(mobile)
    const camera = new T.PerspectiveCamera()
    const store = new Store(world, new T.Vector3(11, 0, 22), 0.35, 7.4, 2355)
    mart(store)
    const shop = store.finish('mart', materials(world, new T.Texture()), camera)
    const [base, glass, goods, small] = shop.children
    const masks = world.lots.length
    const move = (x) => {
      camera.position.set(x, 1.6, 22)
      world.detail.update(x, 22)
      world.frame(1, 0.06)
    }
    move(143)
    const shell = base.geometry
    const empty = sceneStorage(shop)
    assert.equal(world.detail.stats().loaded, 0)
    assert.ok(base.visible && glass.visible && !goods.visible && !small.visible)
    move(11)
    const filled = sceneStorage(shop)
    assert.ok(filled.bytes > empty.bytes)
    assert.deepEqual([goods.visible, small.visible], [true, true])
    const original = goods.geometry
    assert.equal(original.drawRange.count, Infinity)
    for (let k = 0; k < 4; k++) {
      move(-90)
      world.set(k % 2 === 0, k % 2 === 0)
      assert.equal(world.detail.stats().loaded, 0)
      assert.deepEqual(sceneStorage(shop), empty)
      move(11)
      assert.deepEqual(sceneStorage(shop), filled)
      assert.notEqual(goods.geometry, original)
      assert.deepEqual(goods.geometry.index.array, original.index.array)
      assert.equal(goods.geometry.drawRange.count, k % 2 === 0 ? store.rainCount : Infinity)
      assert.ok(store.rainCount < original.index.count)
      assert.equal(world.lots.length, masks)
      assert.equal(base.geometry, shell)
    }
    assert.equal(world.detail.stats().freed, 8)
  })

test('回転した自販機の目盛りに同じ変換を使い、遠景の面数を連続的に減らす', () => {
  const world = new World(false)
  const b = new StreetDetail(false, (_, size) => size[0] < 0.3)
  b.placement = { x: 22, y: 0.11, z: -14, c: 0, s: 1 }
  b.box(0xb71b2b, 0, 1, 0, 1.3, 2, 1)
  for (let i = 0; i < 70; i++)
    b.box(0x777777, (i % 10) * 0.1, 0.1 * Math.floor(i / 10), 0.51, 0.07, 0.06, 0.025)
  const base = b.mesh(new T.MeshBasicMaterial())
  b.mount(world, base, 40)
  const [details] = base.children
  let previous = Infinity
  for (let d = 0; d <= 40; d++) {
    world.detail.update(21.49 + d, -14)
    const n = details.geometry.drawRange.count
    assert.equal(n % 36, 0)
    assert.ok(n <= previous)
    if (d === 0) assert.equal(n, 70 * 36)
    if (d === 40) assert.equal(n, 0)
    previous = n
  }
  const g = details.geometry
  g.computeBoundingBox()
  assert.ok(Math.abs(g.boundingBox.min.x - 21.4775) < 0.0001)
  assert.ok(Math.abs(g.boundingBox.max.z + 13.065) < 0.0001)
  assert.equal(base.geometry.index.count, 36)
})

test('発光色は1を超えても白飛びさせず、非整数の材質は丸めない', () => {
  const tint = linearTint([1.66, 0.0025, 0.8533])
  assert.ok(Math.abs(tint.getX(0) - 1.66) < 0.001)
  assert.ok(Math.abs(tint.getY(0) - 0.0025) < 0.00001)
  assert.ok(Math.abs(tint.getZ(0) - 0.8533) < 0.001)
  assert.ok(materialIds([0, 1, 45]).array instanceof Uint8Array)
  assert.ok(materialIds([0, 2.25, -1]).array instanceof Float32Array)
})

test('大きい花壇でも頂点番号を16ビットで巻き戻さず、非整数の材質と配置を保つ', () => {
  const recipe = new Recipe(0, false)
  recipe.placement = { x: 110.3, y: 0.125, z: -95.75, c: 0, s: 1 }
  for (let i = 0; i < 2800; i++)
    recipe.box(0xc8b39e, i / 100, 1, 2, 0.42, 0.91, 0.66, i === 2799 ? 4.625 : 1)
  const g = recipe.geometry()
  assert.ok(g.index.array instanceof Uint32Array)
  const v = 2799 * 24
  assert.ok(g.index.array.slice(-36).every((i) => i >= v && i < v + 24))
  assert.equal(g.attributes.surface.getX(v), 4.625)
  assert.ok(Math.abs(g.attributes.position.getX(v) - (110.3 - 2 - 0.33)) < 0.0001)
  assert.ok(Math.abs(g.attributes.position.getZ(v) - (-95.75 + 27.99 + 0.21)) < 0.0001)
  assert.equal(g.attributes.pivot, undefined)
})
