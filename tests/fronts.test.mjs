import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { setImmediate as settle } from 'node:timers/promises'
import * as T from 'three'
import {
  frontRange,
  mountFronts,
  streetExposure,
  streetDistance,
} from '../src/shops/frontStreet.ts'
import { streetHours, tenantLights } from '../src/shops/frontHours.ts'
import { byLot, streetCap, clockwise, frontLayout } from '../src/shops/frontSites.ts'
import { Bounds } from '../src/bounds.ts'
import { retailStop, retailViews } from '../src/shops/retailViews.ts'
import { catalogue, surveyRetail } from '../design/retail.mjs'
import {
  buildings,
  layout,
  unpack,
  fileFor,
  streetClips,
  measuredFixtures,
} from './fronts.check.mjs'

const { sites, width, height, gap } = layout
const site = (k) => sites.find((r) => r.name === k)
const { w: street } = surveyRetail()
const camera = new T.PerspectiveCamera(54, 1.6, 0.055, 515)
const setPose = (id, c = camera) => {
  const pose = retailStop(id).pose
  c.position.set(pose.x, 1.61, pose.z)
  c.rotation.set(pose.pitch, -pose.yaw, 0, 'YXZ')
}
const filePath = 'workbench/fronts/'
test('実測の間口を変えずに旧31区画を23棟へ戻す。品質と入店範囲は独立', async () => {
  const rows = catalogue().filter((r) => r.building)
  assert.equal(sites.length, 23)
  assert.equal(new Set(sites.map((r) => r.name)).size, sites.length)
  assert.equal(byLot.size, sites.length)
  assert.equal(rows.length, 31)
  assert.deepEqual(
    rows.map((r) => r.key).sort(),
    sites.flatMap((s) => s.bays.map((j) => s.lot + '-' + j)).sort(),
  )
  for (const s of sites) {
    const facade = rows.filter((r) => r.building === s.name)
    const lot = buildings.filter((b) => b.id.slice(5, 13) === s.lot)
    assert.equal(lot.length, 1)
    assert.ok(T.ShapeUtils.isClockWise(lot[0].p.map((v) => new T.Vector2(...v))), s.name)
    assert.deepEqual(lot[0].p[s.edges[0]], s.origin)
    for (const face of s.faces) {
      const p = lot[0].p
      const [x, z] = p[face.edge],
        [u, v] = p[(face.edge + 1) % p.length]
      assert.ok(Math.abs(face.width - Math.hypot(u - x, v - z)) < 1e-6, s.name)
    }
    assert.ok(s.faces.length <= 3 && new Set(s.edges).size === s.faces.length)
    assert.ok(s.height > 3.5)
    assert.ok(facade.length > 0 && facade.every((r) => r.level === 1 || r.level === 2))
    const target = s.distant ? 2 : ['donut', 'grill', 'family', 'sandwich'].includes(s.name) ? 4 : 3
    assert.ok(facade.every((r) => r.graphics.level === target))
    assert.ok(facade.every((r) => Boolean(r.here) !== s.distant))
    for (const r of facade.filter((r) => r.here)) {
      assert.ok(street.clear(r.here[0], r.here[1]), r.key)
    }
  }
  // Vercel can leave an empty directory after .vercelignore strips the
  // workbench. A partial local set must still fail the source checks.
  const sources = ['survey.mjs', 'survey.json', ...sites.map(({ name }) => name + '.blend')]
  if (sources.some((name) => existsSync(filePath + name))) {
    const { surveyText } = await import('../workbench/fronts/survey.mjs')
    assert.equal(readFileSync(filePath + 'survey.json', 'utf8'), surveyText())
    for (const { name } of sites) assert.ok(readFileSync(filePath + name + '.blend').length > 20000)
  }
})
test('藤久ビルの確認リンクは旧等分区画を離れて実際の車路・シャッター・玄関を向く', () => {
  const rows = catalogue()
  for (const [key, target] of [
    ['cd3d456d-1', 6.722],
    ['cd3d456d-2', 16.1195],
    ['eea67645-1', 12.327],
  ]) {
    const row = rows.find((r) => r.key === key)
    const [x, z, yaw] = row.here
    const s = site(row.building)
    const u = (x - s.origin[0]) * Math.cos(s.yaw) - (z - s.origin[1]) * Math.sin(s.yaw)
    assert.ok(Math.abs(u - target) < 0.002, key)
    assert.ok(Math.abs(yaw + s.yaw) < 0.002)
  }
  assert.deepEqual(
    rows.find((r) => r.key === 'eea67645-0').here,
    Object.values(retailStop('printshop').pose),
  )
})
test('角の上階セットバックと遠景の余白、各面と近景モデルの方位を照合', () => {
  const b = site('family')
  const p = buildings.find((k) => k.id.slice(5, 13) === b.lot).p
  const outline = streetCap(b, p),
    cap = new Bounds()
  assert.equal(outline.length, 6)
  cap.polygon(outline)
  const at = (x, d) => [
    p[4][0] + Math.cos(b.yaw) * x - Math.sin(b.yaw) * d,
    p[4][1] - Math.sin(b.yaw) * x - Math.cos(b.yaw) * d,
  ]
  assert.equal(cap.clear(...at(4, 0.7), 0.01), true)
  for (const q of [
    [10, 2.1],
    [16, 0.45],
  ])
    assert.equal(cap.clear(...at(...q), 0.01), false)
  const plate = readFileSync('src/models/frontStreet.webp')
  assert.equal(plate.toString('ascii', 8, 12), 'WEBP')
  assert.equal(plate.readUInt16LE(26) & 16383, width)
  assert.equal(plate.readUInt16LE(28) & 16383, height)
  assert.ok(plate.length < 490000)
  const taken = []
  for (const s of sites) {
    for (const f of s.faces) {
      const box = [f.u - gap, f.v - gap, f.u + f.w + gap, f.v + f.h + gap]
      assert.ok(box[0] >= 0 && box[1] >= 0 && box[2] <= width && box[3] <= height)
      for (const a of taken)
        assert.ok(a[0] >= box[2] || a[1] >= box[3] || a[2] <= box[0] || a[3] <= box[1])
      taken.push(box)
      assert.equal(Math.round(f.width * 12), f.w)
      const [x, z] = s.origin,
        c = Math.cos(s.yaw),
        v = Math.sin(s.yaw)
      const X = f.at[0] + f.width * Math.cos(f.angle),
        D = f.at[1] + f.width * Math.sin(f.angle)
      assert.ok(Math.hypot(x + c * X - v * D - f.r[0], z - v * X - c * D - f.r[1]) < 1e-6, s.name)
      for (const q of [f.r, f.l]) assert.ok(streetDistance(s, ...q) < 1e-5)
    }
  }
  const hall = site('azalea')
  assert.equal(streetDistance(hall, ...hall.origin), 0)
  // A point on the extension of a wall must be measured to its end.
  const { l, r, width: w } = hall.faces[0]
  const beyond = r.map((u, i) => u + (10 * (u - l[i])) / w)
  assert.ok(Math.abs(streetDistance(hall, ...beyond) - 10) < 0.001)
  const { x, z } = retailStop('kogumaya').pose
  assert.ok(streetExposure(site('grill'), x, z) > 4)
  assert.ok(streetExposure(site('quick'), x, z) < -17)
})
test('23棟の実ファイルを展開。陳列・立て看板・機器が歩行者の中心に入らず、GLB解放に共有遠景を巻き込まない', async () => {
  const names = readdirSync('src/models/fronts').sort()
  assert.deepEqual(names, sites.map((s) => 'f_' + s.name + '.glb').sort())
  let sum = 0
  for (const s of sites) {
    const data = fileFor(s.name)
    sum += data.length
    assert.ok(data.length < 1550000, s.name)
    const gltf = JSON.parse(data.toString('utf8', 20, 20 + data.readUInt32LE(12)))
    assert.ok(gltf.extensionsRequired.includes('EXT_meshopt_compression'))
    assert.ok(gltf.buffers.every((b) => !b.uri))
    // Printed labels must survive without JPEG ringing or a second encode.
    if (gltf.materials.some((m) => /(Print|Lit|Tag)$/.test(m.name))) {
      assert.ok(
        gltf.images.some((i) => i.mimeType === 'image/png'),
        s.name,
      )
    }
    assert.ok(!gltf.images || gltf.images.every((i) => !i.uri && i.bufferView !== undefined))
    const model = await unpack(s)
    const { scene } = model
    const disposable = new Set()
    const disposed = new Set()
    const watch = (o) => {
      if (disposable.has(o)) return
      disposable.add(o)
      o.addEventListener('dispose', () => disposed.add(o))
    }
    let count = 0,
      triangles = 0
    scene.traverse((o) => {
      if (o.isPoints) {
        watch(o.geometry)
        watch(o.material)
        return
      }
      if (!o.isMesh) return
      const [mat] = [o.material].flat()
      assert.ok(mat.isMeshBasicMaterial)
      if (Array.isArray(o.material)) {
        assert.equal(o.material.length, 1)
        assert.equal(mat.name, 'Fixed')
        assert.deepEqual(o.geometry.groups, [
          { start: 0, count: o.geometry.index.count, materialIndex: 0 },
        ])
      }
      watch(o.geometry)
      watch(mat)
      if (mat.map) watch(mat.map)
      if (o.isInstancedMesh) watch(o)
      triangles +=
        ((o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3) * (o.count || 1)
      count++
    })
    assert.ok(count <= 32 && triangles < 155000, s.name + ' ' + count + ' / ' + triangles)
    const layer = new T.Scene()
    layer.add(scene)
    const shutter = scene.getObjectByName('roller/' + s.name)
    for (const on of [1, 0]) {
      model.update({ illumination: 0.7, wetness: 0 }, camera, 760, 1, on, 1 - on)
      scene.updateMatrixWorld(true)
      const clips = streetClips(scene, street)
      assert.equal(clips.length, 0, s.name + ' ' + JSON.stringify(clips[0]))
      if (on) {
        for (const box of measuredFixtures(scene, s)) {
          // Up to six centimetres for the sill or bevel. Quantised
          // vertices may protrude by less than two millimetres.
          const margin = box.depth - box.actual
          assert.ok(margin >= -0.002 && margin < 0.06, s.name + ' ' + JSON.stringify(box))
        }
      }
      if (!shutter.children.length) break
      assert.equal(shutter.visible, !on)
    }
    model.dispose()
    assert.equal(layer.children.length, 0)
    assert.equal(disposed.size, disposable.size, s.name)
  }
  assert.ok(sum < 9.5e6)
  await assert.rejects(() => unpack(site('family'), true), /Missing shop texture/)
})
test('日付を越える飲食店、24時間、営業中と消灯、シャッターの開閉幅', () => {
  const s = site('supper')
  assert.equal(streetHours(s, 0), 1)
  assert.equal(streetHours(s, 27), 0.5)
  assert.equal(streetHours(s, 30), 0)
  assert.equal(streetHours(s, 900), 0)
  assert.equal(streetHours(s, 993), 0.5)
  assert.equal(streetHours(s, 1054), 1)
  for (const m of [1, 360, 720, 1080, 1439]) {
    assert.equal(streetHours(site('family'), m), 1)
  }
  assert.equal(streetHours(site('sandwich'), 1260), 0)
  assert.equal(streetHours(site('donut'), 1340), 0)
  assert.equal(streetHours(site('donut'), 590), 1)
  assert.equal(streetHours(site('print'), 1259), 1)
  assert.equal(streetHours(site('print'), 1320), 0)
})

function harness(mobile, request, read) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera()
  const callbacks = []
  const world = { mobile, scene, minute: 1054, illumination: 0.75, tick: (f) => callbacks.push(f) }
  const layer = mountFronts(world, cam, buildings, request, read)
  function frame(dt = 0.05) {
    callbacks.forEach((f) => f(0, dt))
  }
  return { scene, cam, layer, frame }
}
test('狭い路地で背後の壁が近くても、軽量画質の最初の1件はカメラ正面にする', () => {
  const shops = [
    'donut',
    'grill',
    'supper',
    'sandwich',
    'stretch',
    'print',
    'passage',
    'media',
    'family',
  ]
  const start = retailViews.findIndex((v) => v.id === 'donut')
  for (const [i, view] of retailViews.slice(start, start + shops.length * 3).entries()) {
    const requests = []
    const { cam, frame } = harness(
      true,
      (site) => new Promise(() => requests.push(site.name)),
      async () => new T.Texture(),
    )
    setPose(view.id, cam)
    frame()
    assert.deepEqual(requests, [shops[Math.floor(i / 3)]], view.id)
  }
})
test('距離切替、最大同時取得数と、移動後に遅れて到着したモデルの解放', async () => {
  for (const mobile of [false, true]) {
    const requested = [],
      disposed = []
    const { scene, cam, layer, frame } = harness(
      mobile,
      (s, _layout, _texture, signal) =>
        new Promise((resolve) => requested.push({ s, resolve, signal })),
      async () => new T.Texture(),
    )
    const plane = scene.getObjectByName('street/distant')
    assert.ok(plane.castShadow)
    assert.equal(plane.geometry.index.count, 6 * sites.reduce((n, s) => n + s.faces.length, 0))
    const shader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>',
    }
    plane.material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.viewStates.value, layer.states)
    setPose('kogumaya', cam)
    frame()
    frame()
    assert.equal(requested.length, mobile ? 1 : 2)
    const queued = layer.rows.filter((r) => r.status === 'loading')
    assert.equal(queued.length, requested.length)
    assert.equal(requested[0].s.name, 'grill')
    if (!mobile) assert.equal(requested[1].s.name, 'sandwich')
    const stale = requested.slice()
    setPose('family', cam)
    frame()
    assert.ok(stale.every((r) => r.signal.aborted))
    assert.equal(requested.length, stale.length * 2)
    assert.equal(requested[stale.length].s.name, 'family')
    for (const { s, resolve } of stale)
      resolve({ scene: new T.Group(), dispose: () => disposed.push(s.name) })
    await settle()
    assert.equal(disposed.length, stale.length)
    assert.equal(scene.children.length, 1)
    assert.ok(queued.every((r) => r.status === 'outside' && !r.model))
    assert.equal(layer.texture.loaded.value, 1)
    frame()
    assert.equal(layer.rows.find((r) => r.site.name === 'family').status, 'loading')
    assert.equal(requested.length, stale.length * 2, 'late callback must not free a new slot')
  }
})
test('停止した軽量画質の1枠を解放。再訪後の遅着や古い画像で表示を戻さない', async (t) => {
  let clock = 1000
  t.mock.method(performance, 'now', () => clock)
  t.mock.method(console, 'warn', () => {})
  const attempts = [],
    images = []
  const { cam, layer, frame, scene } = harness(
    true,
    (site, _l, _t, signal) =>
      new Promise((resolve, reject) => attempts.push({ site, signal, resolve, reject })),
    () => new Promise((resolve) => images.push(resolve)),
  )
  const oldTexture = new T.Texture(),
    newTexture = new T.Texture()
  let oldReleased = false
  oldTexture.addEventListener('dispose', () => (oldReleased = true))
  setPose('kogumaya', cam)
  frame()
  clock += 26000
  frame()
  const old = attempts[0]
  const row = layer.rows.find((r) => r.site.name === 'grill')
  assert.equal(old.site.name, 'grill')
  assert.equal(row.status, 'fallback')
  assert(old.signal.aborted)
  assert.equal(attempts.length, 2)
  assert.notEqual(attempts[1].site.name, 'grill')
  assert.equal(images.length, 2)
  images[1](newTexture)
  await settle()
  images[0](oldTexture)
  await settle()
  assert(oldReleased)
  assert.equal(layer.texture.map.value, newTexture)
  setPose('family', cam)
  frame(6)
  assert.equal(attempts.at(-1).site.name, 'family')
  setPose('kogumaya', cam)
  frame()
  const fresh = attempts.at(-1)
  assert.equal(fresh.site.name, 'grill')
  assert.notEqual(fresh, old)
  let released = 0
  const model = {
    scene: new T.Group(),
    update() {},
    dispose() {
      throw Error('fresh model disposed')
    },
  }
  fresh.resolve(model)
  await settle()
  old.resolve({
    scene: new T.Group(),
    dispose() {
      released++
    },
  })
  attempts[1].reject(new Error('delayed cancellation'))
  await settle()
  frame()
  assert.equal(released, 1)
  assert.equal(row.status, 'ready')
  assert.equal(row.model, model)
  assert.equal(row.failures, 0)
  assert.equal(model.scene.parent, scene)
  assert.equal(layer.rows.filter((r) => r.status === 'loading').length, 1)
})
test('看板画像とGLBの取得に失敗しても遠景を残し、再取得後に重なりなく交代する', async (t) => {
  const warnings = []
  t.mock.method(console, 'warn', (...args) => warnings.push(args[0]))
  const queue = []
  let sheet = 0,
    disposed = 0,
    tries = 0
  const { scene, cam, layer, frame } = harness(
    false,
    async (s) => {
      if (s.name === 'donut' && ++tries === 1) throw Error('Temporary GLB failure')
      const group = new T.Group()
      return {
        scene: group,
        update(w, c, h, share) {
          if (s.name === 'donut') queue.push([share, h])
          group.visible = share > 0
        },
        dispose() {
          if (s.name === 'donut') disposed++
          group.removeFromParent()
        },
      }
    },
    async () => {
      if (++sheet === 1) throw Error('Offline')
      return new T.Texture()
    },
  )
  layer.setPixels(777)
  assert.equal(layer.texture.loaded.value, 0)
  const i = sites.indexOf(site('donut')),
    r = layer.rows[i]
  setPose('glaze', cam)
  for (let j = 0; j < 14; j++) {
    frame()
    await settle()
  }
  assert.equal(tries, 1)
  assert.equal(r.status, 'fallback')
  assert.equal(layer.states[i].x, 0)
  assert.equal(warnings.length, 2)
  assert.equal(layer.texture.loaded.value, 0)
  frame(5)
  await settle()
  assert.equal(r.status, 'ready')
  assert.equal(tries, 2)
  frame(0.15)
  assert.ok(queue.at(-1)[0] > 0 && queue.at(-1)[0] < 1)
  assert.equal(queue.at(-1)[1], 777)
  frame(0.3)
  assert.equal(layer.states[i].x, 1)
  frame(21)
  await settle()
  assert.equal(layer.texture.loaded.value, 1)
  assert.equal(sheet, 2)
  const { full, end, unload } = frontRange(false, false)
  const edge = r.site.faces[0],
    mid = edge.l.map((u, j) => (u + edge.r[j]) * 0.5)
  function step(d) {
    cam.position.set(mid[0] + d * Math.sin(r.site.yaw), 1.61, mid[1] + d * Math.cos(r.site.yaw))
    frame()
    return layer.states[i].x
  }
  assert.equal(step(full - 0.001), 1)
  assert.ok(Math.abs(step((full + end) * 0.5) - 0.5) < 1e-5)
  assert.ok(step(end - 0.01) < 1e-4)
  assert.equal(step(end + 0.01), 0)
  assert.equal(r.status, 'ready')
  assert.equal(step(unload + 1), 0)
  assert.equal(r.status, 'outside')
  assert.equal(disposed, 1)
  assert.ok(scene.getObjectByName('street/distant').visible)
})

test('街路の辺番号は輪郭を反転しても変わらず、角の切欠きが変われば検出する', () => {
  const reversed = buildings.map((b) => ({ ...b, p: [...b.p].reverse() }))
  assert.deepEqual(frontLayout(reversed), layout)
  for (const s of sites) {
    const polygon = reversed.find((b) => b.id.slice(5, 13) === s.lot).p
    assert.deepEqual(clockwise(polygon)[s.edges[0]], s.origin)
  }
  const corner = reversed.find((b) => b.id.slice(5, 13) === site('family').lot)
  corner.p.push([0, 0])
  assert.throws(() => frontLayout(reversed), /6ab42d76/)
})
test('テナントごとの閉店と日跨ぎ。共用玄関、地階、上階の灯りは独立', () => {
  const at = (name, m) => tenantLights(new T.Vector4(), name, m).toArray()
  assert.equal(site('stretch').hoursSource, 'official')
  assert.equal(site('quick').hoursSource, 'assumed')
  assert.equal(streetHours(site('quick'), 1415), 0)
  assert.equal(streetHours(site('stretch'), 1290), 0)
  assert.deepEqual(at('stretch', 1290).slice(1), [1, 1, 0])
  for (const m of [1415, 180]) {
    const [lobby, bar, coffee] = at('stretch', m)
    assert.ok(lobby > 0.8 && bar === 1 && coffee === 0)
  }
  assert.deepEqual(at('stretch', 360).slice(1), [0, 0, 0])
  assert.deepEqual(at('stretch', 490).slice(1), [0, 1, 0])
  assert.deepEqual(at('sandwich', 850).slice(1), [1, 1, 1])
  assert.equal(streetHours(site('sandwich'), 1165), 1)
  assert.deepEqual(at('sandwich', 1165).slice(1), [0, 0, 1])
  assert.equal(at('donut', 1415)[0], 0.384)
})
