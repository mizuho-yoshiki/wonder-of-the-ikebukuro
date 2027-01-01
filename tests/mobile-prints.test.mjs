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
  assert.deepEqual([a.image.width, b.image.width], [512, 512])
  step(here)
  assert.deepEqual([a.image.width, b.image.width], [512, 2048])
  step(here)
  assert.deepEqual([a.image.width, b.image.width], [2048, 2048])
})

test('Canvas不足でも前の画像を残し、再試行を遅らせて別の店舗の表示を続ける', (t) => {
  const { scene, sign, canvas } = town(t)
  let attempts = 0
  const a = sign(
    45,
    streetSheet(() => {
      if (++attempts === 2) throw Error('canvas pressure')
      return canvas()
    }),
  )
  const b = sign(55),
    c = sign(65)
  const step = mobilePrints(scene)
  let allocations = 0
  document.createElement = () => (++allocations === 3 ? { getContext: () => null } : canvas())
  let clock = 1
  t.mock.method(performance, 'now', () => clock)
  step(new T.Vector3())
  assert.deepEqual([a.image.width, b.image.width, c.image.width], [1024, 1024, 2048])
  for (let i = 0; i < 10; i++) step(new T.Vector3(45, 1.6, 10))
  assert.deepEqual([a.image.width, b.image.width, c.image.width], [1024, 2048, 2048])
  assert.equal(attempts, 2)
  assert.equal(allocations, 3)
  clock += 30001
  step(new T.Vector3(45, 1.6, 10))
  assert.equal(a.image.width, 2048)
})

test('遠景から接近して原寸を再生成できないときは、保存した中距離の画像に戻す', (t) => {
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
  assert.equal(low.width, 1)
  assert.equal(a.image.width, 1024)
  const medium = a.image
  step(new T.Vector3(1, 0, 10))
  assert.equal(a.image, medium)
})

test('遠景だけを四分の一にし、半分の原稿を再利用。境界で往復しても余分な描き直しなし', (t) => {
  const { scene, sign, canvas } = town(t)
  let draws = 0
  const a = sign(
    0,
    streetSheet(() => {
      draws++
      return canvas()
    }),
  )
  const step = mobilePrints(scene)
  const check = (x, w) => {
    step(new T.Vector3(x, 1.6, 10))
    assert.equal(a.image.width, w, x + 'm')
    assert.equal(a.image.height, w / 2)
  }
  check(90, 512)
  const far = a.image
  for (const x of [81, 72, 65, 62, 64]) check(x, 512)
  check(60, 1024)
  assert.equal(far.width, 1)
  const mid = a.image
  for (const x of [62, 73, 79, 83, 84]) check(x, 1024)
  check(86, 512)
  check(58, 1024)
  assert.equal(a.image, mid)
  check(31, 1024)
  assert.equal(draws, 1)
  check(26, 2048)
  assert.equal(draws, 2)
  check(40, 1024)
  assert.equal(a.image, mid)
  check(104, 512)
  check(1, 2048)
  assert.equal(draws, 3)
})
test('遠景の追加縮小でCanvas不足になったら、描けた中距離の原稿を残す', (t) => {
  const { scene, sign, canvas } = town(t)
  const a = sign(0)
  let allocations = 0
  document.createElement = () => (++allocations === 2 ? { getContext: () => null } : canvas())
  const step = mobilePrints(scene)
  step(new T.Vector3(120, 1.6, 10))
  assert.equal(a.image.width, 1024)
  for (let i = 0; i < 5; i++) step(new T.Vector3(120, 1.6, 10))
  assert.equal(allocations, 2)
  step(new T.Vector3(0, 1.6, 10))
  assert.equal(a.image.width, 2048)
})
