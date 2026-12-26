import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { frameStyles, prepareGallery } from '../src/shops/opticianGallery.ts'
import { facadeBlend } from '../src/shops/opticianLevel.ts'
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
  const fine = frameStyles.map((s) => entity(g.scene, s))
  assert.ok(fine.length >= 9 && fine.every((m) => m.isInstancedMesh && m.count > 0))
  const units = fine.reduce((n, o) => n + o.count, 0)
  assert.equal(units, 507)
  assert.equal(entity(g.scene, 'Slip').count, units)
  assert.ok(fine.every((o) => o.count < units / 4))
  assert.ok(!entity(g.scene, 'Distant'))
  g.dispose()
})

// Measure the decoded world geometry, including all the GLB node transforms,
// relative to each of the three surveyed sides. Depth is positive indoors.
function storefront(scene, lot, i) {
  const [x, z] = lot.p[i],
    [x2, z2] = lot.p[(i + 1) % lot.p.length]
  const length = Math.hypot(x2 - x, z2 - z)
  const cos = (x2 - x) / length,
    sin = (z2 - z) / length
  return (role) => {
    const result = []
    scene.traverse((mesh) => {
      if (mesh.material?.name !== role) return
      const p = mesh.geometry.attributes.position
      for (let j = 0; j < p.count; j++) {
        const v = new T.Vector3().fromBufferAttribute(p, j).applyMatrix4(mesh.matrixWorld)
        const u = (v.x - x) * cos + (v.z - z) * sin
        const d = (v.x - x) * sin - (v.z - z) * cos
        if (u >= 0 && u <= length) result.push({ u, d, h: v.y - site[1] })
      }
    })
    return result
  }
}

test('the side shelves clear the station tray, and all three window sills stay behind the posts', async () => {
  const g = prepareGallery(await decode(), new T.Texture())
  const city = JSON.parse(await readFile('public/city.json', 'utf8'))
  const lot = city.buildings.find((b) => b.id.startsWith('bldg_cfb5cd6d-'))
  const [station, corner, park] = [3, 4, 5].map((i) => storefront(g.scene, lot, i))
  const left = station('Wood').filter(({ u, d }) => u > 0.3 && u < 0.9 && d > 0)
  const shelves = left.filter(({ h }) => h > 1.2 && h < 2.48)
  const tray = left.filter(({ h, d }) => h < 1.2 && h > 0.02 && d < 1.34)
  assert.ok(shelves.length && tray.length)
  assert.ok(Math.min(...shelves.map((p) => p.d)) - Math.max(...tray.map((p) => p.d)) >= 0.18)
  for (const face of [station, corner, park]) {
    const sill = face('Metal').filter(({ d, h }) => d < 0.17 && h < 0.22 && h > -0.03)
    assert.ok(sill.length && sill.every(({ d, h }) => d >= -0.005 && h < 0.071))
    const bottom = face('Glazing').filter(({ d, h }) => d < 0.17 && h < 0.22)
    assert.ok(bottom.length && bottom.every(({ h }) => h >= 0.05 && h < 0.076))
  }
  const threshold = park('Floor').filter(
    ({ u, d, h }) => u > 2.2 && u < 4.6 && h > 0.02 && d < 0.17,
  )
  assert.ok(threshold.length && threshold.every(({ h }) => Math.abs(h - 0.038) < 0.001))
  g.dispose()
})

test('temples on the tilted trays clear the metal shelf in front of both mirrors', async () => {
  const g = prepareGallery(await decode(), new T.Texture())
  const metal = entity(g.scene, 'Metal')
  const { index, attributes } = metal.geometry
  const vertex = (i) =>
    new T.Vector3()
      .fromBufferAttribute(attributes.position, index.getX(i))
      .applyMatrix4(metal.matrixWorld)
  // Find the two wide, horizontal shelves using the actual triangles in
  // the export. Other pieces of trim at this height are much smaller.
  const shelf = []
  for (let i = 0; i < index.count; i += 3) {
    const a = vertex(i)
    if (a.y < site[1] + 1.1 || a.y > site[1] + 1.16) continue
    const tri = new T.Triangle(a, vertex(i + 1), vertex(i + 2))
    if (tri.getArea() > 0.12 && Math.abs(tri.getNormal(new T.Vector3()).y) > 0.999) shelf.push(tri)
  }
  assert.equal(shelf.length, 8)
  const underside = Math.min(...shelf.map((t) => t.a.y))
  const top = Math.max(...shelf.map((t) => t.a.y))
  const transform = new T.Matrix4(),
    v = new T.Vector3()
  for (const role of frameStyles) {
    const mesh = entity(g.scene, role)
    const points = mesh.geometry.attributes.position
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, transform)
      transform.premultiply(mesh.matrixWorld)
      for (let j = 0; j < points.count; j++) {
        v.fromBufferAttribute(points, j).applyMatrix4(transform)
        if (v.y < underside - 0.012 || v.y >= top - 0.001) continue
        // Triangle.containsPoint checks the projection on the shelf plane.
        assert.ok(!shelf.some((t) => t.containsPoint(v)), role + ' catches the mirror shelf')
      }
    }
  }
  g.dispose()
})

function observe(g, phone) {
  const height = phone ? 844 : 800
  const camera = new T.PerspectiveCamera(65, (phone ? 390 : 1200) / height, 0.055, 515)
  return ({ x, z, yaw, pitch, fov }) => {
    camera.position.set(x, 1.78, z)
    camera.rotation.set(pitch, -yaw, 0, 'YXZ')
    camera.fov = fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    g.update({ ...environment, mobile: phone, wetness: 0 }, camera, height, 1)
    return frameStyles.reduce((n, name) => n + entity(g.scene, name).count, 0)
  }
}

test('a two centimetre step across the former LOD edges does not swap the stock, and zoom recovers fine detail', async () => {
  const g = prepareGallery(await decode(), new T.Texture())
  for (const phone of [true, false]) {
    const show = observe(g, phone)
    function approach(r, fov = phone ? 77 : 64) {
      const x = site[0] - Math.sin(2.75) * r,
        z = site[2] + Math.cos(2.75) * r
      return show({ x, z, yaw: Math.atan2(50.3 - x, z + 62.1), pitch: -0.6 / r, fov })
    }
    const edge = phone ? 8.5 : 12
    const far = approach(edge + 0.01)
    const near = approach(edge - 0.01)
    assert.ok(near > 150 && Math.abs(near - far) < 10)
    assert.equal(approach(22), 0)
    assert.ok(approach(22, 26) > 180)
    assert.equal(approach(edge - 0.01), near)
    const sweep = Array.from({ length: 141 }, (_, i) => approach(7 + i * 0.1))
    assert.ok(sweep.slice(1).every((count, i) => Math.abs(count - sweep[i]) < 60))
  }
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
    const show = observe(g, mobile)
    const snapshots = new Map()
    for (const key of ['corner', 'west', 'close', 'west', 'corner', 'close']) {
      const frames = show(shopPose(key, mobile))
      assert.equal(item.visible, second.visible)
      assert.equal(item.count, second.count)
      const tags = entity(scene, 'Slip').count
      if (key === 'corner') assert.equal(tags, 0)
      if (key === 'close') assert.ok(frames > 100 && tags > 100)
      if (snapshots.has(key)) assert.deepEqual([frames, tags], snapshots.get(key))
      snapshots.set(key, [frames, tags])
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
  const all = [...frameStyles, 'Slip'].map((s) => entity(g.scene, s))
  const full = all.map((o) => o.instanceMatrix.array.slice())
  const snapshot = () => all.map((o) => o.instanceMatrix.array.slice(0, o.count * 16))
  const update = (wetness = 0) => {
    camera.updateMatrixWorld()
    g.update({ ...environment, mobile: true, wetness }, camera, 844, 1)
  }
  update()
  const narrow = snapshot()
  const version = all.map((o) => o.instanceMatrix.version)
  const count = () => all.slice(0, -1).reduce((n, o) => n + o.count, 0)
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
  assert.ok(count() > 260 && count() < 540)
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
  const world = { scene, tick: (f) => (frame = f) }
  const control = mountOptician(
    world,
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
    get share() {
      return facadeBlend(world).value
    },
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

test('the lower walls and shop share a continuous fade, also on a late download', async () => {
  const h = player()
  h.walk(51)
  await h.pending[0].ready()
  assert.equal(h.share, 0)
  h.walk(46.5, 0.5)
  assert.equal(h.share, 0.5)
  assert.ok(h.pending[0].group.visible && h.sides.every((o) => o.geometry.drawRange.start === 0))
  h.walk(41)
  assert.equal(h.share, 1)
  assert.ok(h.sides.every((o) => o.geometry.drawRange.start === 12))
  h.walk(46.5)
  assert.equal(h.share, 0.5)
  h.walk(52)
  assert.ok(!h.pending[0].group.visible && h.sides.every((o) => o.geometry.drawRange.start === 0))
  assert.equal(h.share, 0)
  h.walk(73)
  assert.equal(h.disposed, 1)
  h.walk(51)
  h.walk(10)
  await h.pending[1].ready()
  assert.equal(h.share, 0)
  h.walk(10, 0.125)
  assert.equal(h.share, 0.25)
  h.walk(10, 0.375)
  assert.equal(h.share, 1)
})

test('a delayed nearby start or automatic retry fades in without delaying manual comparisons', async () => {
  const h = player()
  h.walk(10)
  h.walk(10, 0.33)
  await h.pending[0].ready()
  assert.equal(h.share, 0)
  h.walk(10, 0.125)
  assert.equal(h.share, 0.25)
  h.control.toggle()
  h.control.toggle()
  assert.equal(h.share, 1)
  const offline = player()
  offline.walk(10)
  await offline.pending[0].reject(Error('offline'))
  offline.walk(10, 6)
  await offline.pending[1].ready()
  assert.equal(offline.share, 0)
  offline.walk(10, 0.5)
  assert.equal(offline.share, 1)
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
  assert.equal(h.share, 1)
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
