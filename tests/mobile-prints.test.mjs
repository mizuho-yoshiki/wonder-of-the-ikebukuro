import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { streetSheet, mobilePrints } from '../src/mobilePrints.ts'

function town(t) {
  const scene = new T.Scene()
  const canvas = () => ({ width: 2048, height: 1024, getContext: () => ({ drawImage() {} }) })
  globalThis.document = { createElement: canvas }
  t.after(() => delete globalThis.document)
  function sign(x, tex = streetSheet(canvas)) {
    const g = new T.Group()
    g.position.set(x, 0, 10)
    const mesh = new T.Mesh(new T.BoxGeometry(2, 2, 1), new T.MeshBasicMaterial({ map: tex }))
    g.add(mesh)
    scene.add(g)
    return tex
  }
  return { scene, canvas, sign }
}

test('原稿を使う全店の実位置を基準にし、近くと遠くで同じ材質を維持', (t) => {
  const { scene, sign, canvas } = town(t)
  const a = sign(0)
  sign(160, a)
  const live = sign(0, new T.CanvasTexture(canvas()))
  const step = mobilePrints(scene)
  let disposals = 0
  a.addEventListener('dispose', () => disposals++)
  const check = (x, width) => {
    step(new T.Vector3(x, 1.6, 10))
    assert.equal(a.image.width, width)
    assert.equal(live.image.width, 2048)
    assert.equal(scene.children[0].children[0].material.map, a)
  }
  const original = a.image
  check(0, 2048)
  check(34, 2048)
  check(80, 1024)
  const low = a.image
  assert.equal(original.width, 1)
  for (const x of [126, 130, 128, 129]) check(x, 1024)
  check(138, 2048)
  assert.notEqual(a.image, original)
  check(127, 2048)
  check(80, 1024)
  assert.equal(a.image, low)
  assert.equal(disposals, 3)
  assert.equal(a.colorSpace, T.SRGBColorSpace)
  assert.equal(a.anisotropy, 4)
})

test('移動時は一度に1枚、近い原稿から復元', (t) => {
  const { scene, sign } = town(t)
  const a = sign(106),
    b = sign(100)
  const step = mobilePrints(scene)
  const here = new T.Vector3(100, 1.6, 10)
  step(new T.Vector3())
  assert.deepEqual([a.image.width, b.image.width], [1024, 1024])
  step(here)
  assert.deepEqual([a.image.width, b.image.width], [1024, 2048])
  step(here)
  assert.deepEqual([a.image.width, b.image.width], [2048, 2048])
})

test('Canvas不足でも前の画像を残し、再試行を遅らせて別の店舗の表示を続ける', (t) => {
  const { scene, sign, canvas } = town(t)
  let attempts = 0
  const a = sign(
    100,
    streetSheet(() => {
      if (++attempts === 2) throw Error('canvas pressure')
      return canvas()
    }),
  )
  const b = sign(110),
    c = sign(120)
  const step = mobilePrints(scene)
  let allocations = 0
  document.createElement = () => (++allocations === 3 ? { getContext: () => null } : canvas())
  let clock = 1
  t.mock.method(performance, 'now', () => clock)
  step(new T.Vector3())
  assert.deepEqual([a.image.width, b.image.width, c.image.width], [1024, 1024, 2048])
  for (let i = 0; i < 10; i++) step(new T.Vector3(100, 1.6, 10))
  assert.deepEqual([a.image.width, b.image.width, c.image.width], [1024, 2048, 2048])
  assert.equal(attempts, 2)
  assert.equal(allocations, 3)
  clock += 30001
  step(new T.Vector3(100, 1.6, 10))
  assert.equal(a.image.width, 2048)
})

test('原寸を再生成できない原稿は低解像度の画像を保持', (t) => {
  const { scene, sign, canvas } = town(t)
  const stale = canvas()
  const a = sign(
    0,
    streetSheet(() => stale),
  )
  const step = mobilePrints(scene)
  step(new T.Vector3(100, 0, 10))
  const low = a.image
  step(new T.Vector3(0, 0, 10))
  assert.equal(a.image, low)
  assert.equal(a.image.width, 1024)
})
