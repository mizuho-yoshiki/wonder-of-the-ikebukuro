import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { prepareGallery } from '../src/shops/opticianGallery.ts'
import { mountOptician, shopPose, shopViews } from '../src/shops/optician.ts'
import { glassesParapet } from '../src/shops/eyewear.ts'
import { placeLink, readPose } from '../src/placeLink.ts'

const site = [48.33, 0.17, -61.65]
const model = await readFile('src/models/owndays.glb')
async function decode() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const buffer = model.buffer.slice(model.byteOffset, model.byteOffset + model.length)
  return (await loader.parseAsync(buffer, '')).scene
}
const entity = (root, name) => root.getObjectByName('bel/model/' + name)
const environment = {
  illumination: 0.6,
  business: { light: () => 1 },
  wetness: 0.33,
  precipitation: 0,
}

test('Blender export decodes without external references and sits on the Bel Building footprint', async () => {
  assert.ok(model.length < 550_000)
  const doc = JSON.parse(model.subarray(20, 20 + model.readUInt32LE(12)))
  assert.ok(!doc.images && !doc.cameras)
  assert.ok(doc.buffers.every((b) => !b.uri))
  assert.ok(doc.extensionsRequired.includes('EXT_meshopt_compression'))
  const g = prepareGallery(await decode(), new T.Texture())
  assert.deepEqual(g.scene.position.toArray(), site)
  const city = JSON.parse(await readFile('public/city.json', 'utf8'))
  const lot = city.buildings.find((b) => b.id.startsWith('bldg_cfb5cd6d-'))
  const roof = 7.34 + (glassesParapet - 7.34) / 7
  const bounds = new T.Box3().setFromObject(g.scene, true)
  assert.ok(Math.abs(bounds.max.y - site[1] - roof) < 0.002)
  const panes = entity(g.scene, 'Glazing')
  const pos = panes.geometry.attributes.position
  const points = Array.from({ length: pos.count }, (_, i) =>
    panes.localToWorld(new T.Vector3().fromBufferAttribute(pos, i)),
  )
  for (const corner of [3, 4, 5, 0]) {
    const [x, z] = lot.p[corner]
    assert.ok(
      points.some((v) => Math.hypot(x - v.x, z - v.z) < 0.36),
      'missing glazed return ' + corner,
    )
  }
  const fine = ['Sun', 'RimBlack', 'Tortoise', 'RimGold'].map((s) => entity(g.scene, s))
  assert.ok(fine.every((m) => m.isInstancedMesh))
  const units = fine.reduce((n, o) => n + o.count, 0)
  assert.equal(units, 692)
  for (const role of ['Slip', 'Distant']) assert.equal(entity(g.scene, role).count, units)
  assert.ok(entity(g.scene, 'Distant').geometry.index.count <= 48)
  g.dispose()
})

test('LOD is reproducible at all comparison positions, including split material batches', async () => {
  const scene = await decode()
  const item = scene.children.find((o) => o.material?.name === 'RimBlack')
  const second = item.clone()
  scene.add(second)
  let releasedSource = 0,
    releasedGeometry = 0,
    releasedFinish = 0,
    releasedAtlas = 0
  const atlas = new T.Texture()
  item.material.addEventListener('dispose', () => releasedSource++)
  item.geometry.addEventListener('dispose', () => releasedGeometry++)
  atlas.addEventListener('dispose', () => releasedAtlas++)
  const g = prepareGallery(scene, atlas)
  assert.equal(releasedSource, 1)
  assert.equal(item.material, second.material)
  item.material.addEventListener('dispose', () => releasedFinish++)
  for (const mobile of [false, true]) {
    const distance = (key) => {
      const { x, z } = shopViews[key]
      return Math.hypot(x - site[0], z - site[2])
    }
    for (const [d, near] of [
      [distance('corner'), false],
      [distance('west'), true],
      [distance('close'), true],
      [distance('west'), true],
      [distance('corner'), false],
      [distance('close'), true],
      [45, false],
    ]) {
      g.update({ ...environment, mobile }, d, new T.PerspectiveCamera())
      assert.equal(item.visible, near)
      assert.equal(second.visible, near)
      assert.equal(entity(scene, 'Distant').visible, !near && d < 22)
      assert.equal(entity(scene, 'Slip').visible, near)
    }
  }
  g.dispose()
  assert.deepEqual([releasedGeometry, releasedFinish, releasedAtlas], [1, 1, 1])
})

test('close displays cull by actual transformed bounds and restore every frame in wet reflections', async () => {
  const g = prepareGallery(await decode(), new T.Texture())
  const { x, z, fov, yaw, pitch } = shopViews.close
  const camera = new T.PerspectiveCamera(fov, 390 / 844, 0.05, 180)
  camera.position.set(x, 1.78, z)
  camera.rotation.set(pitch, -yaw, 0, 'YXZ')
  const all = ['Sun', 'RimGold', 'RimBlack', 'Tortoise', 'Slip'].map((s) => entity(g.scene, s))
  const full = all.map((o) => o.instanceMatrix.array.slice())
  const snapshot = () => all.map((o) => o.instanceMatrix.array.slice(0, o.count * 16))
  const update = (wetness = 0) => {
    camera.updateMatrixWorld()
    g.update({ ...environment, mobile: true, wetness }, 3, camera)
  }
  update()
  const narrow = snapshot()
  const version = all.map((o) => o.instanceMatrix.version)
  const count = () => all.slice(0, 4).reduce((n, o) => n + o.count, 0)
  assert.ok(count() > 80 && count() < 350)
  update()
  assert.deepEqual(
    all.map((o) => o.instanceMatrix.version),
    version,
  )
  camera.rotation.y += Math.PI
  update()
  assert.ok(all.every((o) => !o.count))
  update(1)
  assert.deepEqual(snapshot(), full)
  camera.rotation.y -= Math.PI
  update()
  assert.deepEqual(snapshot(), narrow)
  camera.aspect = 1.5
  camera.updateProjectionMatrix()
  update()
  assert.ok(count() > 350 && count() < 600)
  g.dispose()
})

test('an incomplete export releases the atlas and refuses to cover the original', async () => {
  const scene = await decode()
  const fragments = []
  scene.traverse((o) => {
    if (o.material?.name === 'Sign') fragments.push(o)
  })
  assert.ok(fragments.length)
  fragments.forEach((o) => o.removeFromParent())
  const atlas = new T.Texture()
  let disposed = false
  atlas.addEventListener('dispose', () => (disposed = true))
  assert.throws(() => prepareGallery(scene, atlas), /incomplete shop/)
  assert.ok(disposed)
})

function player(old = false, broken = false) {
  const camera = new T.Camera(),
    scene = new T.Scene()
  const sides = ['station', 'park', 'corner'].map((label) => {
    const mesh = new T.Mesh(new T.BoxGeometry())
    mesh.name = 'bel/' + label
    if (!broken) mesh.userData.upperStart = 12
    scene.add(mesh)
    return mesh
  })
  const pending = []
  let frame,
    disposed = 0
  const control = mountOptician(
    { scene, tick: (f) => (frame = f) },
    camera,
    old,
    () =>
      new Promise((resolve, reject) => {
        const group = new T.Group()
        pending.push({
          reject,
          group,
          ready: () =>
            resolve({
              scene: group,
              update: () => {},
              dispose() {
                group.removeFromParent()
                disposed++
              },
            }),
        })
      }),
  )
  function walk(d, dt = 0.04) {
    camera.position.set(site[0] + d, site[1], site[2])
    frame(0, dt)
  }
  return {
    control,
    walk,
    pending,
    sides,
    scene,
    get disposed() {
      return disposed
    },
  }
}

test('original mode is lazy, B changes all sides together and departure restores them', async () => {
  const h = player(true)
  h.walk(2)
  assert.equal(h.pending.length, 0)
  h.control.toggle()
  h.walk(2)
  h.walk(3)
  assert.equal(h.pending.length, 1)
  assert.ok(h.sides.every((o) => o.geometry.drawRange.start === 0))
  await h.pending[0].ready()
  assert.equal(h.control.status, 'ready')
  for (let n = 0; n < 3; n++) {
    assert.ok(
      h.sides.every((o) => o.geometry.drawRange.start === 12 && o.geometry.drawRange.count === 24),
    )
    assert.ok(h.pending[0].group.visible)
    h.control.toggle()
    assert.ok(h.sides.every((o) => o.geometry.drawRange.start === 0))
    assert.equal(h.pending[0].group.visible, false)
    h.control.toggle()
  }
  h.walk(58)
  assert.equal(h.disposed, 0)
  h.walk(73)
  assert.equal(h.control.status, 'outside')
  assert.equal(h.disposed, 1)
  assert.ok(h.sides.every((o) => o.geometry.drawRange.start === 0))
  h.walk(55)
  assert.equal(h.pending.length, 1)
  h.walk(51)
  assert.equal(h.pending.length, 2)
  h.walk(84)
  await h.pending[1].ready()
  assert.equal(h.disposed, 2)
  h.walk(86, 100)
  assert.equal(h.pending.length, 2)
  h.walk(32)
  assert.equal(h.pending.length, 3)
  h.control.toggle()
  await h.pending[2].ready()
  assert.equal(h.disposed, 3)
  assert.equal(h.scene.children.length, 3)
})

test('a failed download backs off and can be retried without a double toggle', async () => {
  const h = player()
  h.walk(24)
  await h.pending[0].reject(Error('offline'))
  h.walk(24, 3)
  assert.equal(h.control.status, 'fallback')
  assert.equal(h.pending.length, 1)
  assert.ok(h.sides.every((o) => o.geometry.drawRange.start === 0))
  h.control.toggle()
  assert.equal(h.control.original, false)
  assert.equal(h.pending.length, 2)
  await h.pending[1].ready()
  assert.equal(h.control.status, 'ready')
  const invalid = player(false, true)
  invalid.walk(2)
  assert.equal(invalid.control.status, 'fallback')
  assert.equal(invalid.pending.length, 0)
})

test('named comparison stops adapt to the receiving screen but never erase a custom camera', () => {
  for (const shopView of Object.keys(shopViews))
    for (const portrait of [false, true]) {
      const pose = shopPose(shopView, portrait)
      const options = {
        shopView,
        spot: 'owndays',
        sky: 'dusk',
        minute: 1054,
        season: 'autumn',
        people: false,
        third: false,
        detail: true,
        oldOptician: true,
      }
      const query = (v) =>
        new URL(placeLink('https://test.invalid/', { ...options, ...v })).searchParams
      const fixed = query({ pose })
      assert.equal(fixed.get('shopview'), shopView)
      assert.equal(fixed.has('here'), false)
      assert.equal(fixed.get('eyewear'), 'old')
      const moved = query({ pose: { ...pose, x: pose.x + 0.05 } })
      assert.equal(moved.get('shopview'), shopView)
      assert.ok(moved.has('here'))
      assert.ok(query({ pose, third: true }).has('here'))
      assert.equal(query({ spot: 'station', pose }).has('shopview'), false)
    }
})

test('share the same viewpoint with or without the older shop selected', () => {
  const pose = { x: 42.45, z: -75.5, yaw: 2.73357, pitch: 0.21613, fov: 42.49102 }
  for (const oldOptician of [true, false]) {
    const u = new URL(
      placeLink('https://test.invalid/?unrelated=1', {
        spot: 'owndays',
        sky: 'dusk',
        minute: 1100,
        season: 'autumn',
        people: false,
        third: false,
        detail: true,
        oldOptician,
        pose,
      }),
    )
    assert.equal(u.searchParams.get('eyewear'), oldOptician ? 'old' : null)
    assert.deepEqual(
      readPose(u.searchParams.get('here'), () => true),
      pose,
    )
    assert.equal(u.searchParams.has('unrelated'), false)
  }
})
