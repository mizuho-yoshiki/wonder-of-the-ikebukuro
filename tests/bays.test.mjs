import test from 'node:test'
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { BoxGeometry, PlaneGeometry } from 'three'
import { furnish } from '../src/shops/fittings.ts'
import { cutwork, fitout } from '../src/shops/fitout.ts'
import { Store } from '../src/shops/mesh.ts'

function furniture(key) {
  const rows = []
  function batch(tier) {
    return {
      add(mesh, colour, xyz, scale, kind, q, uv) {
        rows.push({ mesh, colour, xyz, scale, kind, tier, rotation: q.clone(), uv })
      },
    }
  }
  const store = { base: batch(0), goods: batch(1), small: batch(2) }
  furnish(store, key)
  return rows
}

test('Blender陳列品は各店の三段階に合流し、別店舗と二重設置を避ける', () => {
  for (const key of ['tea', 'sushi', 'mart']) {
    assert(furniture(key).length > 90, key)
  }
  for (const key of ['constructor', 'toString', '']) assert.deepEqual(furniture(key), [])
  let count = 0
  const b = { add: () => count++ }
  const display = { base: b, goods: b, small: b, fit: Store.prototype.fit }
  display.fit('mart')
  const once = count
  display.fit('mart')
  assert.equal(once, furniture('mart').length)
  assert.equal(count, once)
})

test('店舗GLBの変換で単位、姿勢、印刷範囲、法線と三角形が壊れない', () => {
  const seen = new Set()
  for (const key of Object.keys(fitout)) {
    const rows = furniture(key)
    const unique = new Set()
    for (const row of rows) {
      const { mesh, colour, xyz, scale, kind, tier, rotation, uv } = row
      assert(tier >= 0 && tier < 3)
      assert(Number.isInteger(kind) && colour <= 0xffffff)
      assert(xyz.every(Number.isFinite) && scale.every((s) => s > 0 && s <= 16))
      assert(Math.abs(rotation.length() - 1) < 1e-6)
      if (uv) {
        const [x, y, w, h] = uv
        assert(x >= 0 && y >= 0 && x + w <= 2048 && y + h <= 1024 && w > 4 && h > 4)
      }
      const id = JSON.stringify([mesh.id, xyz, scale, rotation, kind, uv, colour])
      assert(!unique.has(id), key + ': duplicate at ' + xyz)
      unique.add(id)
      if (seen.has(mesh)) continue
      seen.add(mesh)
      const { position, normal } = mesh.attributes
      assert.equal(normal.count, position.count)
      for (let i = 0; i < normal.count; i++) {
        assert(Math.abs(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) - 1) < 0.02)
        for (let j = 0; j < 3; j++) assert(Math.abs(position.getComponent(i, j)) <= 0.501)
      }
      assert.equal(mesh.index.count % 3, 0)
      for (const n of mesh.index.array) assert(n < position.count)
    }
  }
  assert.equal(seen.size, cutwork.length)
})

// Vercel excludes workbench/ from the build (it may leave empty directories).
// Always expand every shipped batch above. If any authoring source exists,
// validate the complete set below, including both sides of the corner store.
const authoring = [
  'README.md',
  'bays/template.mjs',
  'bays/pack.mjs',
  'bays/bench.py',
  'bays/shell.py',
  'bays/studio.py',
  'bays/paper.mjs',
  'bays/survey.mjs',
  'bays/masters/sign.png',
  'bays/masters/west.png',
  'bays/masters/prices.png',
  'bays/seven.py',
  'bays/mart.py',
  'bays/masters/seven.blend',
  'bays/masters/mart.blend',
]
if (authoring.some((name) => existsSync(new URL('../workbench/' + name, import.meta.url)))) {
  const { unitTemplate } = await import('../workbench/bays/template.mjs')
  test('セブンの左右区画とパークマートの編集原本を保存', () => {
    for (const path of authoring) {
      assert.ok(readFileSync(new URL('../workbench/' + path, import.meta.url)).length > 0, path)
    }
    for (const name of ['seven', 'mart']) {
      const file = readFileSync(new URL('../workbench/bays/masters/' + name + '.blend', import.meta.url))
      assert(file.length > 300000)
    }
  })

  test('箱と札の頂点編集を定型の箱や平面で上書きしない', () => {
    for (const [shape, g] of [
      ['box', new BoxGeometry()],
      ['label', new PlaneGeometry()],
      ['shadow', new PlaneGeometry()],
    ]) {
      unitTemplate(g, shape, shape)
      const p = g.getAttribute('position')
      p.setX(0, 0.15)
      assert.throws(() => unitTemplate(g, shape, shape), /changed the/)
      g.dispose()
    }
  })

  test('同じ原本を二重に入れると読み込み前に停止する', () => {
    const result = spawnSync(process.execPath, ['workbench/bays/pack.mjs', 'mart', 'mart'], {
      encoding: 'utf8',
    })
    assert.notEqual(result.status, 0)
    assert.match(result.stderr, /Duplicate shop master/)
  })
}
