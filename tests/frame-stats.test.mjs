import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { ReflectionCadence } from '../src/pavementWater.ts'
import { FrameStats, sceneStorage } from '../src/frameStats.ts'

test('停止中の時間を除外し、物理更新より長い実フレームも計測する', () => {
  const m = new FrameStats()
  m.sample(0, 999999, 99)
  assert.equal(m.summary(), undefined)
  m.sample(15, 10, 1)
  m.sample(30, 20, 2)
  m.pause()
  m.sample(4100, 999999, 99)
  m.sample(4420, 30, 3)
  assert.deepEqual(m.summary(), {
    count: 3,
    median: 15,
    slowest: 320,
    p95: 320,
    fps: 3000 / 350,
    triangles: 20,
    calls: 2,
  })
  m.clear()
  assert.equal(m.summary(), undefined)
  for (let i = 0; i <= 140; i++) m.sample(i * 20, i, i)
  assert.deepEqual(m.summary(), {
    count: 120,
    median: 20,
    slowest: 20,
    p95: 20,
    fps: 50,
    triangles: 81,
    calls: 81,
  })
})

test('兄弟メッシュ、遠近で共有する頂点、インターリーブを重複して加算しない', () => {
  const scene = new T.Scene()
  const data = new T.InterleavedBuffer(new Float32Array(36), 6)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.InterleavedBufferAttribute(data, 3, 0))
  g.setAttribute('normal', new T.InterleavedBufferAttribute(data, 3, 3))
  g.setIndex([0, 1, 2, 3, 4, 5])
  const h = new T.BufferGeometry()
  h.setAttribute('position', g.attributes.position)
  h.setIndex([2, 3, 4])
  const mesh = new T.Mesh(h)
  mesh.visible = false
  scene.add(new T.Mesh(g), new T.Mesh(g), mesh, new T.Mesh(new T.BufferGeometry()))
  assert.deepEqual(sceneStorage(scene), { bytes: 36 * 4 + 9 * 2, geometries: 2 })
  scene.remove(mesh)
  assert.deepEqual(sceneStorage(scene), { bytes: 36 * 4 + 6 * 2, geometries: 1 })
})

test('2フレームの中央値と最長値を区別する', () => {
  const m = new FrameStats()
  for (const t of [0, 12, 112]) m.sample(t, 0, 0)
  assert.equal(m.summary().median, 56)
  assert.equal(m.summary().slowest, 100)
})

test('表情差分は形状ごと、繰り返しの行列と色は対象ごとに一度だけ数える', () => {
  const scene = new T.Scene(),
    g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0], 3))
  g.morphAttributes.position = [new T.Float32BufferAttribute([0, 1, 0], 3)]
  const a = new T.InstancedMesh(g, undefined, 3)
  const b = new T.InstancedMesh(g, undefined, 2)
  a.setColorAt(1, new T.Color('red'))
  scene.add(a, b)
  assert.deepEqual(sceneStorage(scene), { bytes: (3 + 3 + 5 * 16 + 3 * 3) * 4, geometries: 1 })
})

test('反射は歩く間は間引き、街区の移動・急な視点変更・雨の再開では即座に更新する', () => {
  for (const mobile of [true, false]) {
    const cam = new T.PerspectiveCamera(68, 1.5),
      pass = new ReflectionCadence()
    assert.ok(pass.refresh(cam, 1, mobile))
    cam.position.x += 0.08
    assert.ok(!pass.refresh(cam, 1.015, mobile))
    assert.equal(pass.refresh(cam, 1.064, mobile), !mobile)
    cam.position.x += 42
    assert.ok(pass.refresh(cam, 1.076, mobile))
    assert.ok(!pass.refresh(cam, 1.081, mobile))
    cam.rotation.y += 1.2
    assert.ok(pass.refresh(cam, 1.092, mobile))
    cam.aspect = 0.63
    assert.ok(pass.refresh(cam, 1.093, mobile))
    cam.fov = 54
    assert.ok(pass.refresh(cam, 1.094, mobile))
    pass.invalidate()
    assert.ok(pass.refresh(cam, 1.095, mobile))
    assert.ok(pass.refresh(cam, 1.195, mobile))
  }
})

test('街区が変わらなくても、衣替えで入れ替わった形状を2秒後に集計し直す', async (t) => {
  const { performanceView } = await import('../src/performanceView.ts')
  const vars = {
    innerWidth: 920,
    innerHeight: 640,
    __GAME_VERSION__: 'test',
    document: { getElementById: () => ({ setAttribute() {} }), addEventListener() {} },
  }
  for (const [k, v] of Object.entries(vars)) {
    const desc = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { configurable: true, value: v })
    t.after(() => {
      if (desc) Object.defineProperty(globalThis, k, desc)
      else delete globalThis[k]
    })
  }
  const scene = new T.Scene()
  const stats = () => ({ active: 1, cells: 1, loaded: 1, total: 1, built: 1, freed: 0 })
  const view = performanceView(
    { scene, detail: { stats } },
    {
      domElement: { width: 920, height: 640 },
      info: { memory: { textures: 2 }, render: { triangles: 12, calls: 1 } },
    },
    true,
  )
  view.update(0, false)
  view.update(16, false)
  assert.match(view.menu, /形状バッファー 0\.0 MiB/)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(3 * 131072, 3))
  scene.add(new T.Mesh(g))
  view.update(2016, false)
  assert.match(view.menu, /形状バッファー 1\.5 MiB/)
})
