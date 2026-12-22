import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { atrium } from '../src/atrium.ts'
import { lobby, directories, bridgePiers } from '../src/atriumLayout.ts'
import { hall, hallBounds, floorHeight } from '../src/district.ts'
import { elevation } from '../src/pavement.ts'
import { Bounds } from '../src/bounds.ts'
import { westSteps } from '../src/theatreWestFloor.ts'
import { apron } from '../src/theatreEastAccess.ts'
import { Batch } from '../src/shops/mesh.ts'
import { finishTheatreBed, theatreLeaves, theatreShrub } from '../src/theatreGarden.ts'

function testWorld(t, mobile = false) {
  const ctx = new Proxy(
    { measureText: (s) => ({ width: s.length * 15 }) },
    { get: (o, k) => o[k] ?? (() => {}) },
  )
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    delete globalThis.document
  })
  const scene = new T.Scene()
  return {
    scene,
    mobile,
    tick() {},
    batch(group) {
      scene.add(group)
    },
  }
}

test('階段とエスカレーターの左右の通行帯、頭上と上下の踊り場を立体形状で照合', (t) => {
  const w = testWorld(t)
  atrium(w)
  w.scene.updateMatrixWorld(true)
  const pos = w.scene.getObjectByName('Atrium / 1F').geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) <= 30) continue
    const roof = 6.58 + (31.27 - 6.58) * Math.min(1, (pos.getX(i) + pos.getZ(i)) / 41.5)
    assert.ok(pos.getY(i) <= roof + 0.01, '上階の壁がガラス屋根を突き抜けている')
  }
  // Check the final geometry, including both gallery slabs, the drum,
  // rails, columns and the fixed steps. Catch a slab even from its back.
  w.scene.traverse((o) => {
    if (o.isMesh) o.material.side = T.DoubleSide
  })
  const { left, right, upper, lower, wellV, wellU, floor, gallery, concert, radius } = lobby
  assert.ok(wellV - radius - 0.3 - left.high > 0.45)
  assert.ok(wellU - radius - 0.3 > right.high)
  const ray = new T.Raycaster()
  function scan(u, v, y, where) {
    const [x, z] = hall(u, v)
    ray.set(new T.Vector3(x, y + 2.14, z), new T.Vector3(0, -1, 0))
    const hit = ray.intersectObject(w.scene, true)[0]
    assert.ok(
      hit && Math.abs(hit.point.y - y) < 0.24,
      JSON.stringify({ where, u, v, expected: y, hit: hit?.point.y }),
    )
  }
  for (const [label, run, lanes, h1, h2] of [
    ['left', left, [5.13, 6.67], floor, gallery],
    ['right', right, [5.04, 6.42, 7.65], floor, gallery],
    ['upper', upper, [32.91, 34.46], gallery, concert],
    ['lower', lower, [wellV - 0.77, wellV + 0.77], floor, lower.bottom],
  ]) {
    for (const lane of lanes)
      for (let i = -2; i <= 52; i++) {
        const q = i / 50,
          x = run.start + (run.end - run.start) * q
        const y = h1 + (h2 - h1) * Math.min(1, Math.max(0, q))
        if (label === 'right') scan(lane, x, y, label)
        else scan(x, lane, y, label)
      }
  }
})
test('案内塔と回廊の支柱を通り抜けず、両上り口の手前を移動できる', () => {
  const w = new Bounds()
  hallBounds(w)
  for (const { u, v } of directories) assert.ok(!w.clear(...hall(u, v)))
  for (const u of bridgePiers) assert.ok(!w.clear(...hall(u, 31.54)))
  for (const p of [
    [17.4, 6],
    [6.52, 16.38],
    [12.3, 14.2],
  ])
    assert.ok(w.clear(...hall(...p), 0.41))
})
test('東の4段と西の3段、側方スロープに段差の飛びがなく平坦な上端につながる', () => {
  function run(a, b, h) {
    let prev
    for (let j = 0; j <= 250; j++) {
      const [x, z] = hall(a[0] + ((b[0] - a[0]) * j) / 250, a[1] + ((b[1] - a[1]) * j) / 250)
      const height = elevation(x, z) + floorHeight(x, z)
      if (j > 0) assert.ok(Math.abs(height - prev) < 0.011)
      prev = height
    }
    assert.ok(Math.abs(prev - h) < 0.005)
  }
  run([45.55, -20.22], [45.55, -17.92], apron.level)
  const landing = westSteps.riser * westSteps.count
  run([18.8, 50.14], [18.8, 47.67], landing)
  run([6.25, 47.67], [14.02, 47.67], landing)
})
test('劇場の植栽は固定物の座標を引き継ぎ、既存の公園の枝葉へ一度だけ登録する', (t) => {
  for (const mobile of [true, false]) {
    const w = testWorld(t, mobile),
      b = new Batch(0, mobile)
    theatreShrub(b, 1, 0.5, 2, 0, 0)
    finishTheatreBed(w, b, 'bed', [7, 9], Math.PI / 2)
    const leaves = []
    theatreLeaves(w, (p) => leaves.push([p.x, p.z]))
    theatreLeaves(w, () => assert.fail('duplicate planting'))
    assert.equal(leaves.length, mobile ? 3 : 4)
    assert.ok(leaves.every(([x, z]) => Math.hypot(x - 9, z - 8) < 1e-6))
  }
})
