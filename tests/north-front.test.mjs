import { test } from 'node:test'
import assert from 'node:assert/strict'
import { World } from '../src/world.ts'
import { light, print, Batch } from '../src/shops/mesh.ts'
import { west } from '../src/west.ts'
import { northFront, northGraphics, pharmacyLight } from '../src/northFront.ts'
import { board, rotaryArt } from '../src/rotaryArt.ts'
import { blank } from '../src/shops/signs.ts'
import city from '../public/city.json' with { type: 'json' }

for (const compact of [false, true])
  test('駅北側の店先と交番の照明を分け、薬局前の歩道を残す ' + (compact ? '軽量' : '通常'), () => {
    const w = new World(compact)
    const b = new Batch(0, compact)
    northFront(b, w, city.buildings)
    const g = b.geometry()
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    assert.ok(g.attributes.uv.array.every((n) => n >= 0 && n <= 1))
    // In the station frame the police sign is beyond the north crossing.
    // The other row of shops ends before the drugstore awning starts.
    const z = (kind) => b.surface.flatMap((k, i) => (k === kind ? [b.position[3 * i + 2]] : []))
    assert.ok(z(print).length > 0 && Math.min(...z(print)) > 30)
    assert.ok(z(light).length > 0 && Math.max(...z(light)) < 1.5)
    const signs = z(pharmacyLight)
    assert.ok(signs.length > 0 && Math.min(...signs) > 2 && Math.max(...signs) < 17)
    for (let d = 2.5; d < 10.64; d += 0.1) {
      assert.ok(w.clear(...west(-34.3, d), 0.36))
    }
    const baseline = w.lots.length
    // A missing distant parcel never moves the walkable boundary.
    const empty = new Batch(0, compact)
    const other = new World(compact)
    northFront(empty, other, [])
    assert.ok(!empty.surface.includes(print))
    assert.equal(other.lots.length, baseline)
    assert.ok(empty.indices.length < b.indices.length)
  })

test('薬局・交番と、乗り場南側と駐車場の別々の案内。掲示の裏面や白地に上書きしない', (t) => {
  const texts = []
  const stack = []
  let panel
  const ctx = new Proxy(
    {
      save() {
        stack.push(panel)
      },
      restore() {
        panel = stack.pop()
      },
      translate(x, y) {
        panel = Object.entries(board).find(([, b]) => b[0] === x && b[1] === y)?.[0]
      },
      fillText(value) {
        texts.push([panel, value])
      },
    },
    { get: (obj, key) => obj[key] ?? (() => {}) },
  )
  northGraphics(ctx)
  for (const name of ['マ', 'マツモトキヨシ', 'matsukiyo', '池袋駅西口交番'])
    assert.ok(texts.some(([, s]) => s === name))
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    delete globalThis.document
  })
  const map = rotaryArt()
  assert.deepEqual([map.image.width, map.image.height], [2048, 1024])
  const labels = (k) => texts.filter(([id]) => id === k).map(([, v]) => v)
  assert.deepEqual(labels('vertical'), ['TAXI', 'タ', 'ク', 'シ', 'の', 'り', 'ば'])
  assert.ok(labels('info').includes('TAXI'))
  assert.ok(labels('garage').includes('提携駐車場'))
  const [x, y, w, h] = board.vertical
  assert.ok(x + w <= 2048 && y + h <= 1024)
  for (const [key, [u, v, a, b]] of Object.entries({ ...board, blank })) {
    if (key !== 'vertical') assert.ok(x + w <= u || u + a <= x || y + h <= v || v + b <= y, key)
  }
})

test('24時間の駅前店と一般薬局を分け、写真比較を解除しても営業を維持する', async () => {
  const { northMaterial } = await import('../src/northFront.ts')
  const w = new World(false)
  const lookup = {
    uniforms: {},
    vertexShader: '#include <begin_vertex>',
    fragmentShader: '#include <color_fragment>',
  }
  const m = northMaterial(w, null)
  m.onBeforeCompile(lookup)
  const { shop, dusk, wet } = lookup.uniforms
  w.illumination = 0.99
  w.wetness = 0.8
  w.business.step(1319, 0)
  w.frame(2, 0.016)
  assert.deepEqual([shop.value, dusk.value, wet.value], [1, 0.99, 0.8])
  w.business.step(1320, 12)
  w.frame(14, 0.016)
  assert.equal(shop.value, 1)
  assert.equal(w.business.light('pharmacy'), 0)
  w.business.compare(724)
  w.frame(15, 0.016)
  assert.equal(shop.value, 1)
  w.business.compare(null)
  w.frame(16, 0.016)
  assert.equal(shop.value, 1)
  assert.equal(w.business.light('pharmacy'), 0)
})
