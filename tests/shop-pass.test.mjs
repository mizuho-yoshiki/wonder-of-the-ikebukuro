import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { layout, unpack, streetClips } from './fronts.check.mjs'
import { batchFront, FrontRanges } from '../src/shops/frontBatch.ts'
import { streetHours } from '../src/shops/frontHours.ts'
import { frontRange, streetDistance, streetExposure } from '../src/shops/frontStreet.ts'
import { behindStore, shopSight } from '../src/shops/shopSight.ts'

test('歩道の高さから測る。北側の袖看板と低い敷物を区別する', () => {
  const scene = new T.Group()
  const sign = new T.Mesh(new T.BoxGeometry(0.3, 0.11, 0.24), new T.MeshBasicMaterial())
  scene.add(sign)
  sign.position.set(55, 0.19 + 1.78, -142)
  scene.updateMatrixWorld(true)
  const w = { clear: () => true }
  assert.ok(streetClips(scene, w).length > 0)
  for (const h of [0.08, 2.17]) {
    sign.position.y = 0.19 + h
    scene.updateMatrixWorld(true)
    assert.equal(streetClips(scene, w).length, 0)
  }
})

test('部材の描画は視野と鏡像の和。離れた面の隙間を埋めない', () => {
  const ranges = new FrontRanges(),
    geometry = new T.BufferGeometry()
  for (const x of [0, 5, 1, 1.5]) {
    ranges.parts.push({
      count: 6,
      box: new T.Box3(new T.Vector3(x, 0, 0), new T.Vector3(x + 0.1, 0.1, 0.1)),
    })
  }
  const frustum = (x) => ({ intersectsBox: (box) => Math.abs(box.min.x - x) < 2 })
  const groups = () => geometry.groups.map(({ start, count }) => [start, count])
  assert.ok(ranges.apply(geometry, frustum(0)))
  assert.deepEqual(groups(), [
    [0, 6],
    [12, 12],
  ])
  assert.ok(ranges.apply(geometry, frustum(0), frustum(5)))
  assert.deepEqual(groups(), [[0, 24]])
  assert.equal(ranges.apply(geometry, frustum(-10)), false)
  assert.deepEqual(groups(), [])
  assert.ok(ranges.apply(geometry))
  assert.deepEqual(groups(), [[0, 24]])
})

test('コンビニ背後だけを省く。手前・隅・屋根・ビルの横から見えるものを残す', () => {
  const eye = new T.Vector3(21, 1.61, 3)
  const box = (x, y, z) => new T.Box3(new T.Vector3(x, 0, z), new T.Vector3(x + 2, y, z + 2))
  assert.equal(behindStore(eye, box(20, 4, -30)), true)
  for (const p of [box(20, 2, -7), box(19, 14, -12), box(44, 3, -9), box(-20, 2, -8)])
    assert.equal(behindStore(eye, p), false)
  assert.equal(behindStore(new T.Vector3(20, 1, 0), box(20, 4, -30)), false)
})

test('読み込みの後から現れた対象にも視線判定。非表示と解放をまたいでレイヤーを戻す', () => {
  const scene = new T.Scene()
  const frame = new T.Group()
  const camera = new T.PerspectiveCamera()
  camera.position.set(21, 1.61, 3)
  const refresh = shopSight(scene)
  const objects = () => {
    const group = new T.Group()
    group.name = 'signals/probe'
    const mesh = new T.Mesh(new T.BoxGeometry(0.2, 0.2, 0.2))
    mesh.position.set(21, 1, -12)
    group.add(mesh)
    scene.add(group)
    return mesh
  }
  const old = objects()
  refresh(camera, frame)
  assert.equal(old.layers.mask, 0)
  old.parent.removeFromParent()
  const later = objects()
  refresh(camera, frame)
  assert.equal(old.layers.mask, 1)
  assert.equal(later.layers.mask, 0)
  later.parent.visible = false
  refresh(camera, frame)
  assert.equal(later.layers.mask, 1)
  later.parent.visible = true
  refresh(camera, frame)
  assert.equal(later.layers.mask, 0)
  refresh(camera)
  assert.equal(later.layers.mask, 1)
})

test('付加情報や影、描画順、部分描画、専用レイヤーを持つ面はまとめない', () => {
  function face() {
    const g = new T.BufferGeometry()
    g.setIndex([0, 1, 2])
    g.setAttribute('position', new T.Uint16BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0], 3))
    g.setAttribute('normal', new T.Int16BufferAttribute(new Int16Array(9), 3, true))
    g.setAttribute('color', new T.Uint8BufferAttribute(new Uint8Array(12).fill(255), 4, true))
    const m = new T.MeshStandardMaterial()
    m.name = 'Wall'
    return new T.Mesh(g, m)
  }
  assert.equal(batchFront([face(), face()]).size, 1)
  for (const change of [
    (o) => (o.castShadow = true),
    (o) => (o.receiveShadow = true),
    (o) => (o.visible = false),
    (o) => o.layers.enable(1),
    (o) => (o.renderOrder = 2),
    (o) => (o.userData.hasDetail = true),
    (o) => o.geometry.setDrawRange(1, 2),
    (o) => o.add(new T.Group()),
  ]) {
    const m = face()
    change(m)
    assert.equal(batchFront([m, face()]).size, 0)
  }
})

// Check the actual decoded GLB, independent of the Blender room() arguments.
// Rebuilding the store with a moved or incomplete wall must disable culling
// until the opening and rear clearance in behindStore have been re-surveyed.
test('コンビニの遮蔽に使う床・天井・両脇・背面を実際のGLBの面で確認', async () => {
  const site = layout.sites.find((s) => s.name === 'family')
  const model = await unpack(site, false, (scene) => {
    scene.updateMatrixWorld(true)
    const fixed = []
    scene.traverse((o) => {
      if (o.isMesh && !o.isInstancedMesh && o.material.name === 'Wall') fixed.push(o)
    })
    const line = new T.Raycaster()
    const v = new T.Vector3()
    for (const [axis, plane, from, sign] of [
      [0, 12.876, 13.03, -1],
      [0, 25.672, 25.45, 1],
      [1, 0.047, 0.25, -1],
      [1, 2.491, 2.24, 1],
      [2, -5.267, -5.04, -1],
    ]) {
      for (const x of axis === 0 ? [from] : [13.017, 19.103, 25.524])
        for (const y of axis === 1 ? [from] : [0.167, 1.415, 2.352])
          for (const z of axis === 2 ? [from] : [-0.129, -2.843, -5.21]) {
            line.set(v.set(x, y, z), new T.Vector3().setComponent(axis, sign))
            line.far = 0.31
            const hits = line.intersectObjects(fixed, false)
            assert.ok(
              hits.some((hit) => Math.abs(hit.point.getComponent(axis) - plane) < 0.006),
              JSON.stringify({
                axis,
                plane,
                x,
                y,
                z,
                intersections: hits.slice(0, 4).map((h) => h.point.toArray()),
              }),
            )
          }
    }
  })
  model.dispose()
})

// Check the palette against the actual source primitives. Finite values
// alone would not catch a material being assigned to the wrong vertex run.
function sameVectors(a, b, head) {
  // Meshopt can store xyz with a fourth padding component.
  for (let i = 0; i < a.count; i++)
    if (a.getX(i) !== b.getX(i + head) || a.getY(i) !== b.getY(i + head) || a.getZ(i) !== b.getZ(i + head))
      return false
  return true
}
function verifyRuns(originals, mesh, finishes) {
  const { attributes: joined, index } = mesh.geometry
  const bins = joined.color.array
  let head = 0,
    firstIndex = 0
  while (head < joined.position.count) {
    const slot = bins[4 * head + 3]
    let end = head + 1
    while (end < joined.position.count && bins[4 * end + 3] === slot) end++
    const matches = originals.filter(
      ({ geometry: g }) =>
        g.attributes.position.count === end - head &&
        sameVectors(g.attributes.position, joined.position, head),
    )
    assert.equal(matches.length, 1)
    const [{ geometry: g, material: m }] = matches
    assert.ok(sameVectors(g.attributes.normal, joined.normal, head))
    assert.ok(
      g.attributes.color.array.every((v, j) => (j % 4 === 3 ? v === 255 : v === bins[head * 4 + j])),
    )
    assert.ok(g.index.array.every((v, j) => v + head === index.array[firstIndex + j]))
    const strength = { Upper_Wall: -1, Letter: 1, Glow: 1.7 }[m.name] ?? 0
    assert.deepEqual(finishes[slot].toArray(), [m.roughness, m.metalness, strength, 0], m.name)
    head = end
    firstIndex += g.index.count
  }
  assert.equal(firstIndex, index.count)
}

test('棟ごとに開閉の6分間と遠近の往復を計測。消灯中も壁を消さず、個々の材質を引き継ぐ', async () => {
  const camera = new T.PerspectiveCamera(60, 1.5, 0.055, 500)
  for (const s of layout.sites) {
    const [open, close] = s.hours
    const sequence = (t) => Array.from({ length: 7 }, (_, j) => streetHours(s, (t + j + 1440) % 1440))
    if (open === close) {
      assert.ok(sequence(open).every((x) => x === 1))
    } else {
      const rise = sequence(open),
        fall = sequence(close - 6)
      assert.equal(rise[0], 0)
      assert.equal(rise[6], 1)
      assert.equal(fall[0], 1)
      assert.equal(fall[6], 0)
      assert.ok(rise.every((q, i) => !i || q > rise[i - 1]))
      assert.ok(fall.every((q, i) => !i || q < fall[i - 1]))
    }
    const f = s.faces[0]
    const originals = []
    const model = await unpack(s, false, (scene) => {
      scene.traverse((o) => {
        if (o.isMesh && !o.isInstancedMesh) originals.push({ geometry: o.geometry, material: o.material })
      })
    })
    try {
      const fixed = []
      model.scene.traverse((o) => {
        if (o.isMesh) assert.equal(o.castShadow, false, s.name)
        if (o.isMesh && Array.isArray(o.material)) fixed.push(o)
      })
      if (['family', 'donut', 'sandwich'].includes(s.name)) assert.ok(fixed.length, s.name)
      for (const mesh of fixed) {
        const bins = new Set()
        const alphas = mesh.geometry.attributes.color.array
        for (let i = 3; i < alphas.length; i += 4) bins.add(alphas[i])
        assert.ok(bins.size >= 2 && bins.size <= 8, s.name)
        const shader = {
          uniforms: {},
          vertexShader: '#include <color_vertex>',
          fragmentShader: '#include <color_fragment>',
        }
        mesh.material[0].onBeforeCompile(shader)
        const values = shader.uniforms.finishes.value
        verifyRuns(originals, mesh, values)
        for (const index of bins) {
          const finish = values[index]
          assert.ok(finish && finish.toArray().every(Number.isFinite))
          assert.equal(finish.w, 0)
        }
        if (s.name === 'family') assert.ok(values.some((t) => t.z === 1.7))
      }
      for (const phone of [false, true]) {
        const { end, full } = frontRange(phone, s.distant)
        const fade = []
        for (const direction of [1, -1]) {
          for (let i = 0; i <= 64; i++) {
            const d = full + ((end - full) * (direction > 0 ? i : 64 - i)) / 64
            const x = (f.l[0] + f.r[0]) * 0.5 - ((f.r[1] - f.l[1]) * d) / f.width
            const z = (f.l[1] + f.r[1]) * 0.5 + ((f.r[0] - f.l[0]) * d) / f.width
            assert.ok(streetExposure(s, x, z) >= d - 0.001)
            const share = 1 - T.MathUtils.smoothstep(streetDistance(s, x, z), full, end)
            camera.position.set(x, 1.61, z)
            model.update({ minute: close, illumination: 1, wetness: 0 }, camera, 560, share, 0, 1)
            assert.equal(model.scene.visible, share > 0)
            if (direction > 0) fade.push(share)
            else assert.equal(share, fade[64 - i])
          }
        }
        assert.equal(fade[0], 1)
        assert.ok(fade.every((q, i) => !i || Math.abs(q - fade[i - 1]) < 0.024))
      }
    } finally {
      model.dispose()
    }
  }
})
