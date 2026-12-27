import assert from 'node:assert/strict'
import { test } from 'node:test'
import city from '../public/city.json' with { type: 'json' }
import { cellarAwning, extension, soyDeck } from '../src/shopRoofs.ts'
import { retailStop } from '../src/shops/retailViews.ts'
import { front } from '../src/nishiike.ts'
import { covered } from '../src/district.ts'
import { rainStops } from '../src/rainStops.ts'
import { extraRoof, extraRoofGLSL } from '../src/shelterRoofs.ts'

test('雨宿りの候補地点は立ち位置が少しずれても屋根の内側に収まる', () => {
  for (const [actor, { places }] of Object.entries(rainStops))
    for (const [x, z] of places) {
      assert.ok(covered(x, z), actor)
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * i) / 8
        assert.ok(covered(x + Math.cos(a) * 0.28, z + Math.sin(a) * 0.28), actor)
      }
    }
})

test('公園沿いのバス停は各屋根の傾きと端部に合わせ、屋根の切れ目は雨に当たる', () => {
  for (const id of ['4dbce832', 'edfb66d6', '1cf8da8e', '6aceae3e']) {
    const { p, h } = city.buildings.find((b) => b.id.startsWith('bldg_' + id))
    const cx = p.reduce((n, [x]) => n + x, 0) / 4
    const cz = p.reduce((n, [, z]) => n + z, 0) / 4
    assert.ok(extraRoof(cx, cz))
    for (const [x, z] of p) {
      assert.ok(extraRoof(cx + (x - cx) * 0.94, cz + (z - cz) * 0.94), id)
      assert.ok(!extraRoof(cx + (x - cx) * 1.06, cz + (z - cz) * 1.06), id)
    }
    assert.ok(extraRoofGLSL.includes(h.toFixed(3)))
  }
  for (const x of [-45, -28, -13.5]) assert.ok(!extraRoof(x, -39.1))
  assert.ok(!extraRoof(-29.2, -14.8))
})

test('飲食店やコンビニの庇の下と歩道中央を区別し、横道へは延ばさない', () => {
  for (const p of [
    [42.48, -34.62],
    [42.49, -27.51],
    [42.53, -20.81],
    [42.85, -8.42],
    [42.88, -2.67],
    [41.09, 10.87],
  ]) {
    assert.ok(extraRoof(...p), String(p))
    assert.ok(!extraRoof(p[0] - 1, p[1]))
  }
  assert.ok(!extraRoof(42.7, -12.4))
  assert.ok(!extraRoof(42.6, -16.4))
  for (const [x, z] of [
    [60.28, -17.59],
    [66.28, -17.9],
    [73.58, -18.12],
  ]) {
    assert.ok(extraRoof(x, z))
    assert.ok(!extraRoof(x, z + 0.75))
  }
  assert.ok(!extraRoof(77, -18.3))
})

test('路地の両側と連絡橋直下の歩道には屋根があり、屋根を抜けると濡れる', () => {
  for (const p of [
    [58, 7.15],
    [53.8, -17.42],
    [56, -13.68],
    [81.4, -38.45],
    [95.4, -40.4],
  ])
    assert.ok(extraRoof(...p), String(p))
  assert.ok(!extraRoof(56, -15.42))
  assert.ok(!extraRoof(95.4, -35.5))
  assert.ok(!extraRoof(95.4, -45.5))
  assert.doesNotMatch(extraRoofGLSL, /NaN|undefined|Infinity/)
})

test('エソラ3番の庇は南の切り欠きだけ雨が通り、三仲ビルと連絡橋側は庇の端で切り替わる', () => {
  const canopy = city.buildings.find(({ id }) => id.startsWith('bldg_33ee260d')).p
  assert.deepEqual(soyDeck.slice(1, 4), canopy.slice(1, 4))
  const { x, z } = retailStop('soymilk').pose
  assert.ok(covered(x, z))
  for (const p of [
    [40.55, 49.54],
    [41.91, 50.58],
    [43.14, 51.6],
    [40.75, 42.51],
  ])
    assert.ok(extraRoof(...p), String(p))
  for (const p of [
    [40.55, 50.14],
    [41.91, 51.12],
    [43.14, 52.09],
    [39.74, 42.51],
  ])
    assert.ok(!extraRoof(...p), String(p))
  const lip = cellarAwning.depth / 2 - cellarAwning.setback
  for (const u of [-0.94, 0, 0.94]) {
    assert.ok(covered(...front(cellarAwning.center + u, lip - 0.05)))
    assert.ok(!covered(...front(cellarAwning.center + u, lip + 0.05)))
  }
  for (const i of [0, 1, 2, 3]) {
    assert.ok(covered(...extension.at(extension.span * i, 1.44)))
    assert.ok(!covered(...extension.at(extension.span * i, 1.82)))
  }
  assert.ok(extraRoofGLSL.includes('4.710'))
  assert.ok(extraRoofGLSL.includes(cellarAwning.height.toFixed(3)))
})
