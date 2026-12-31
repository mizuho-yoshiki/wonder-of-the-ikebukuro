import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import city from '../public/city.json' with { type: 'json' }
import { annex, annexBase, annexId, annexSteps } from '../src/shops/annex.ts'
import { Bounds } from '../src/bounds.ts'

const { p, h } = city.buildings.find((b) => b.id.slice(5, 13) === annexId)
test('東武アネックスの北東角はPLATEAUの6断面と一致し、1階の後退はガラス面を変えない', () => {
  const points = structuredClone(p)
  const base = annexBase(p)
  assert.deepEqual(p.slice(6, 9), [
    [6.31, 77.96],
    [21.42, 41.41],
    [6.58, 35.28],
  ])
  assert.equal(base.length, p.length + 2)
  assert.deepEqual(base.slice(10), p.slice(8))
  const sections = annexSteps(p)
  assert.deepEqual(p, points)
  assert.deepEqual(
    sections.map(({ height, outline, first }) => [height, ...outline[first + 1]]),
    [
      [13.17, 21.42, 41.41],
      [17.07, 20.59, 43.4],
      [20.77, 19.74, 45.47],
      [24.22, 18.92, 47.46],
      [28.27, 18.05, 49.57],
      [31.13, 16.47, 49.13],
    ],
  )
  for (const [i, { facets, outline, first }] of sections.entries()) {
    assert.deepEqual(outline[first + facets], i === 5 ? p[10] : p[8])
    assert.ok(T.ShapeUtils.isClockWise(outline.map(([x, z]) => new T.Vector2(x, z))))
  }
})

// Local east face. Sweep triangles, including faces whose vertices all
// lie outside the test volume. The signs are 63/65 mm proud of the wall.
function checkEntrance(geometry) {
  const points = geometry.getAttribute('position'),
    index = geometry.index
  const a = new T.Triangle()
  for (const [name, x, y, z, u, v, w] of [
    ['入庫表示の前', 0.14, 2.312, 0.069, 2.219, 2.91, 0.447],
    ['青い自販機の背面内側', 0.16, 1.28, 0.014, 1.028, 1.771, 0.23],
  ]) {
    const space = new T.Box3(new T.Vector3(x, y, z), new T.Vector3(u, v, w))
    for (let i = 0; i < index.count; i += 3) {
      a.a.fromBufferAttribute(points, index.getX(i))
      a.b.fromBufferAttribute(points, index.getX(i + 1))
      a.c.fromBufferAttribute(points, index.getX(i + 2))
      assert.ok(!space.intersectsTriangle(a), name + 'に設備が干渉 ' + i)
    }
  }
}

test('北面と東面の反射用法線、角柱の実寸、軒下の通り抜けと描画負荷を両端末で検査', (t) => {
  const ctx = new Proxy(
    { createLinearGradient: () => ({ addColorStop() {} }) },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    delete globalThis.document
  })
  let desktop
  for (const mobile of [false, true]) {
    const w = Object.assign(new Bounds(), { mobile, scene: new T.Scene(), tick() {} })
    annex(w, { wall() {}, cap() {} }, p, h)
    const skin = w.scene.getObjectByName('TOBU ANNEX / curtain wall')
    const { position, normal } = skin.geometry.attributes
    assert.equal(normal.count, position.count)
    const n = new T.Vector3()
    for (let i = 0; i < normal.count; i++)
      assert.ok(Math.abs(n.fromBufferAttribute(normal, i).length() - 1) < 1e-5)
    assert.ok(n.fromBufferAttribute(normal, 0).x > 0.91)
    assert.ok(n.fromBufferAttribute(normal, 4).z < -0.91)
    const triangles = w.scene.children.reduce((sum, o) => sum + o.geometry.index.count / 3, 0)
    t.diagnostic(
      (mobile ? 'スマホ' : 'PC') +
        ' 専用メッシュ ' +
        w.scene.children.length +
        '個、' +
        triangles +
        '三角形、法線' +
        normal.count +
        '頂点',
    )
    assert.ok(w.scene.children.length <= 5 && triangles < 7500)
    if (mobile) assert.ok(triangles < desktop)
    else desktop = triangles
    for (const side of ['east', 'north']) {
      const face = w.scene.getObjectByName('Service wall/Annex ' + side)
      if (side === 'east') checkEntrance(face.geometry)
      const local = (x, z) => face.localToWorld(new T.Vector3(x, 0, z))
      const width = side === 'north' ? 5 : 34
      const a = local(width, 0),
        b = local(width, -3)
      assert.ok(w.clear(a.x, a.z, 0.39))
      const end = w.move(a.x, a.z, b.x - a.x, b.z - a.z)
      assert.ok(Math.hypot(end[0] - a.x, end[1] - a.z) < 1.32)
      assert.ok(!w.clear(b.x, b.z))
    }
  }
})
