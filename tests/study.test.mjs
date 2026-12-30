import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { surveyGame, surveyText } from '../design/atelier.mjs'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import {
  mountStudies,
  studies,
  siteOf,
  studyRange,
  versions,
  cafeVersions,
  versionOf,
} from '../src/shops/study.ts'
import { elevation } from '../src/pavement.ts'
import { studyUniforms, studyMaterial } from '../src/shops/studyMaterial.ts'
import { prepareStudy, cafeReflection } from '../src/shops/studyGallery.ts'
import {
  allPoints,
  cafePoints,
  initialStudyStop,
  studyPoints,
  studyPoint,
  studyPose,
} from '../src/shops/studyViews.ts'
import {
  cafeArc,
  cafeEntry,
  cafeDoorAngle,
  slidingTravel,
  pubDoor,
  leafTravel,
} from '../src/shops/openings.ts'
import { cafePickup, polar, terraceAt, terraceYaw } from '../src/cafeDeck.ts'
import { retailStop, retailViews, retailPose, tourStop } from '../src/shops/retailViews.ts'
import { BusinessDay } from '../src/daylight.ts'
import { placeLink, studyQuality, resolutionScale } from '../src/placeLink.ts'
import { Bounds } from '../src/bounds.ts'
import { cafeBounds, floorHeight } from '../src/district.ts'
import { catalogue, surveyRetail } from '../design/retail.mjs'
import {
  pharmacyStair,
  pharmacyObstacles,
  pharmacyEdge,
  pharmacyBelt,
  entranceLip,
  shopPoint,
} from '../src/shops/drugPlan.ts'

const sites = surveyGame()
function environment(k, mobile = false) {
  const scene = new T.Scene(),
    original = new T.Group(),
    door = new T.Group()
  original.name = k === 'izakaya' ? 'shop/izakaya' : 'original/' + k
  if (k === 'izakaya') {
    original.position.fromArray(sites.izakaya.origin)
    original.rotation.y = sites.izakaya.yaw
  }
  door.name = 'closed/cafe'
  scene.add(original, door)
  const w = {
    scene,
    mobile,
    business: new BusinessDay(),
    minute: 1054,
    tick(fn) {
      this.frame = fn
    },
  }
  w.business.step(w.minute, 1)
  return w
}
test('shop origin, return angles and apertures match the street survey', () => {
  const authored = 'workbench/atelier/survey.json'
  // Vercel omits editing files. The runtime survey and GLBs remain testable.
  if (existsSync(authored)) assert.equal(surveyText(sites), readFileSync(authored, 'utf8'))
  for (const k of studies) {
    const site = siteOf(environment(k), k)
    assert.ok(site.origin.distanceTo(new T.Vector3(...sites[k].origin)) < 1e-6)
    assert.ok(Math.abs(site.yaw - sites[k].yaw) < 1e-6)
  }
  const ledger = catalogue()
  for (const [k, rank, level, graphics] of [
    ['cafe', 'A', 3, 4],
    ['owndays', 'A', 2, 4],
    ['gatefront', 'B', 2, 4],
    ['izakaya', 'C', 2, 4],
  ]) {
    const entry = ledger.find((e) => e.key === k)
    assert.deepEqual([entry.rank, entry.level, entry.graphics.level], [rank, level, graphics])
  }
})

test('21 stops keep their framing and finish when copied, including rotated screens', () => {
  assert.equal(studyPoints.length, 3)
  assert.equal(new Set(allPoints.map((p) => p.stop.id)).size, 21)
  for (const row of studyPoints) {
    assert.equal(row.length, 7)
    assert.deepEqual(
      row.slice(0, 5).map((p) => p.label),
      ['全景', '正面', '左斜め', '右斜め', '入口'],
    )
    for (const point of row)
      for (const mode of versions)
        for (const portrait of [false, true]) {
          const { stop } = point
          const pose = studyPose(stop, portrait)
          const state = {
            sky: 'dusk',
            minute: 1054,
            season: 'autumn',
            people: false,
            third: false,
            detail: true,
            spot: stop.spot,
            retail: stop.id,
            atelier: mode,
            lite: portrait,
            pose,
          }
          const url = new URL(placeLink('https://game.invalid/?private=1#draft', state))
          const q = url.searchParams
          assert.equal(studyPoint(q.get('retail')), point)
          assert.equal(versionOf(q.get('atelier')), mode)
          assert.equal(q.has('lite'), portrait)
          assert.equal(q.get('at'), '17:34')
          assert.equal(q.has('here') || q.has('private') || !!url.hash, false)
          const moved = placeLink(url.href, { ...state, pose: { ...pose, x: pose.x + 0.15 } })
          assert.equal(new URL(moved).searchParams.has('here'), true)
        }
  }
  assert.equal(versionOf('unknown'), undefined)
  assert.equal(studyPoint('constructor'), undefined)
})

// Keep the real GLB, quantization, GPU instances and embedded image metadata.
// The browser suite decodes the JPEGs. Node substitutes just the image pixels.
async function decode(k, missing = false, variant = 'Study') {
  const bytes = await readFile('src/models/' + k + variant + '.glb')
  assert.ok(bytes.length < 2.4e6, k + ' check the compressed size')
  const json = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)))
  assert.ok(json.extensionsRequired.includes('EXT_meshopt_compression'))
  assert.ok(json.extensionsUsed.includes('EXT_mesh_gpu_instancing'))
  assert.ok(json.images.every((i) => i.bufferView !== undefined && !i.uri))
  assert.ok(json.buffers.every((b) => !b.uri))
  if (k === 'cafe') {
    const sign = json.materials.find(({ name }) => name === 'Letter')
    assert.equal(sign.alphaMode, 'BLEND')
    assert.equal(sign.pbrMetallicRoughness.baseColorTexture.index, sign.emissiveTexture.index)
  }
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loader.register(() => ({
    name: 'mock-embedded-images',
    loadTexture: () => Promise.resolve(missing ? null : new T.Texture()),
  }))
  return (
    await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
  ).scene
}
function rays(scene, x, h, depth, across = false) {
  const local = new T.Vector3(x, h, -depth)
  const vector = new T.Vector3(across ? 1 : 0, 0, across ? 0 : -1).transformDirection(scene.matrixWorld)
  const ray = new T.Raycaster(scene.localToWorld(local), vector, 0.01, 10)
  return ray
    .intersectObject(scene, true)
    .filter((h) => h.object.visible && !h.object.name.endsWith('/Shade'))
}
// Sample actual triangles, including GPU instances. A clear point means
// the centre of the player's capsule could intersect physical furniture.
// Test from shin height to eye level, not the floor, handles or the roof.
const { w: street } = surveyRetail()
cafeBounds(street)
pharmacyObstacles(street)
function checkWalkableSpace(root) {
  const checked = new Set()
  const point = new T.Vector3()
  root.traverseVisible((mesh) => {
    if (!mesh.isMesh || mesh.material.name === 'Shade') return
    const {
      index,
      attributes: { position },
    } = mesh.geometry
    const n = mesh.isInstancedMesh ? mesh.count : 1
    const world = new T.Matrix4()
    const vertex = (i, v) =>
      v.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(world)
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3()
    for (let k = 0; k < n; k++) {
      if (mesh.isInstancedMesh) mesh.getMatrixAt(k, world)
      world.premultiply(mesh.matrixWorld)
      for (let j = 0; j < (index?.count ?? position.count); j += 3) {
        vertex(j, a)
        vertex(j + 1, b)
        vertex(j + 2, c)
        if (Math.max(a.y, b.y, c.y) < 0 || Math.min(a.y, b.y, c.y) > 2.2) continue
        const rows = Math.max(
          1,
          Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.08),
        )
        for (let u = 0; u <= rows; u++)
          for (let v = 0; v <= rows - u; v++) {
            point
              .copy(a)
              .multiplyScalar(u / rows)
              .addScaledVector(b, v / rows)
              .addScaledVector(c, 1 - (u + v) / rows)
            const { x, y, z } = point
            const above = y - elevation(x, z)
            if (above < 0.24 || above > 1.85) continue
            const cell = Math.round(20 * x) * 10000 + Math.round(20 * z)
            if (checked.has(cell)) continue
            checked.add(cell)
            if (street.clear(x, z, 0.255)) assert.fail(mesh.name + ' clips walk at ' + [x, y, z])
          }
      }
    }
  })
  assert.ok(checked.size > 100)
}

// Test in game space after meshopt decoding and attachment. Measuring the
// handles or the world AABB includes the overhang of the sash.
function closeTo(actual, expected, subject) {
  assert(Math.abs(actual - expected) < 0.02, subject + ' ' + actual + ' expected ' + expected)
}
function checkLeaves(model, name, progress) {
  const ring = name === 'cafe'
  const [x, z] = polar(cafeEntry.radius, cafeDoorAngle)
  const centre = ring
    ? new T.Vector3(x, 0, z)
    : model.localToWorld(new T.Vector3(pubDoor.centre, 0, 0.02))
  const side = ring
    ? new T.Vector3(-Math.sin(cafeDoorAngle), 0, Math.cos(cafeDoorAngle))
    : new T.Vector3(1, 0, 0).transformDirection(model.matrixWorld)
  const normal = new T.Vector3(side.z, 0, -side.x)
  const span = ring ? cafeEntry.span : pubDoor.span
  const travel = ring ? slidingTravel : pubDoor.span * leafTravel
  for (const [label, dir] of [
    ['Left_Glass', -1],
    ['Right_Glass', 1],
  ]) {
    const pane = model.getObjectByName('study/' + name + '/' + label)
    const v = new T.Vector3()
    const attribute = pane.geometry.attributes.position
    let min = Infinity,
      max = -Infinity
    for (let j = 0; j < attribute.count; j++) {
      v.fromBufferAttribute(attribute, j).applyMatrix4(pane.matrixWorld).sub(centre)
      closeTo(v.dot(normal), 0, label + ' plane')
      const u = v.dot(side)
      min = Math.min(min, u)
      max = Math.max(max, u)
    }
    closeTo((max + min) / 2, dir * (span / 4 + progress * travel), label + ' offset')
    closeTo(max - min, ring ? 1.133 : 0.639, label + ' pane width')
  }
}
function checkDrugFront(model) {
  // The northmost portion lies beyond the playable boundary. Also check
  // its local collision envelope in isolation, translated clear of that edge.
  const barriers = new Bounds()
  pharmacyObstacles({
    box(x, z, ...args) {
      barriers.box(x - 100, z + 100, ...args)
    },
  })
  const clear = (u, v) => barriers.clear(u - 100, v + 100, 0.001)
  for (let j = 0; j < 3; j++) {
    const { origin, yaw, width } = pharmacyEdge(j)
    for (const x of [-0.32 * width, 0, 0.32 * width]) {
      const [u, v] = shopPoint(x, 1, j)
      const ray = new T.Raycaster(
        new T.Vector3(u, origin.y + pharmacyBelt.height, v),
        new T.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)),
        0,
        1,
      )
      const face = ray.intersectObject(model, true).find((hit) => hit.object.name === 'study/drug/Iron')
      assert(face, 'fascia ' + [x, j])
      closeTo(face.distance, 1 + pharmacyBelt.depth - pharmacyBelt.width / 2, 'pharmacy face ' + j)
      assert(!clear(...shopPoint(x, entranceLip - 0.01, j)))
      assert(!street.clear(...shopPoint(x, 0, j), 0.001))
      assert(clear(...shopPoint(x, entranceLip + 0.01, j)))
    }
  }
}
for (const name of studies)
  test(
    'compressed master · ' + name + ' · openings, operating hours and resource lifetime',
    async (t) => {
      const w = environment(name)
      const cam = new T.PerspectiveCamera(59, 1, 0.055, 500)
      const site = siteOf(w, name)
      let released = 0,
        shared = 0,
        draws = 0
      t.mock.method(T.TextureLoader.prototype, 'load', (_url, onLoad) => {
        const tex = new T.Texture()
        tex.addEventListener('dispose', () => shared++)
        onLoad(tex)
        return tex
      })
      const model = await decode(name)
      const images = new Set()
      const geometries = new Set()
      model.traverse((o) => {
        if (!o.isMesh) return
        draws++
        if (name === 'cafe' && o.material.name === 'Letter') {
          assert.equal(o.material.side, T.FrontSide)
          assert.ok(o.material.map)
          assert.ok(o.material.emissiveMap)
        }
        if (o.material.map) images.add(o.material.map)
        geometries.add(o.geometry)
      })
      assert.ok(draws <= 45)
      assert.ok(images.size >= 1)
      let freed = 0
      for (const geometry of geometries) geometry.addEventListener('dispose', () => freed++)
      for (const image of images) image.addEventListener('dispose', () => released++)
      const privateMap = name === 'cafe' ? new T.Texture() : null
      privateMap?.addEventListener('dispose', () => released++)
      const gallery = prepareStudy(w, site, model, privateMap)
      w.scene.add(gallery.scene)
      cam.position.copy(site.origin)
      function draw() {
        gallery.update(cam, 750, 1, true)
        model.updateMatrixWorld(true)
      }
      draw()
      assert.ok(!new T.Box3().setFromObject(model).isEmpty())
      if (name === 'cafe') {
        const front = model.getObjectByName('study/cafe/Letter')
        assert.ok(images.has(front.material.map))
        assert.ok(front.material.transparent && !front.material.depthWrite)
        assert.equal(front.material.side, T.FrontSide)
        const diffuser = {
          uniforms: {},
          vertexShader: '#include <begin_vertex>',
          fragmentShader: '#include <map_fragment>\n#include <color_fragment>',
        }
        front.material.onBeforeCompile(diffuser)
        assert.match(diffuser.fragmentShader, /dFdx\(vMapUv\.y\)/)
        assert.notEqual(
          front.material.customProgramCacheKey(),
          model.getObjectByName('study/cafe/Wall').material.customProgramCacheKey(),
        )
        assert.ok(front.renderOrder > model.getObjectByName('study/cafe/Glass').renderOrder)
      }
      const fragment = {
        uniforms: {},
        vertexShader: '#include <begin_vertex>',
        fragmentShader: '#include <color_fragment>',
      }
      model.getObjectByName('study/' + name + '/Wall').material.onBeforeCompile(fragment)
      assert.match(fragment.fragmentShader, /belSample\(\)>=look.x\) discard;/)
      gallery.update(cam, 750, 0.462, true)
      assert.equal(fragment.uniforms.look.value.x, 0.462)
      draw()
      if (name === 'cafe' || name === 'izakaya') {
        if (name === 'izakaya') checkWalkableSpace(model)
        const a = model.getObjectByName('door/left')
        const b = model.getObjectByName('door/right')
        const midpoint = () => {
          const points = [a, b].map((o) => new T.Box3().setFromObject(o).getCenter(new T.Vector3()))
          return points[0].lerp(points[1], 0.5)
        }
        checkLeaves(model, name, 0)
        const before = midpoint()
        const centre =
          name === 'cafe'
            ? polar(cafeEntry.radius, cafeDoorAngle)
            : model
                .localToWorld(new T.Vector3(pubDoor.centre, 0, 0.05))
                .toArray()
                .filter((_, i) => i !== 1)
        assert.ok(Math.hypot(before.x - centre[0], before.z - centre[1]) < 0.13)
        const travel = name === 'cafe' ? slidingTravel : pubDoor.span * leafTravel
        site.opening.userData[name === 'cafe' ? 'aperture' : 'slide'] = 1
        draw()
        checkLeaves(model, name, 1)
        assert.ok(midpoint().distanceTo(before) < 0.004)
        assert.ok(Math.abs(a.position.length() - travel) < 0.0001)
        assert.ok(a.position.clone().add(b.position).length() < 0.00001)
        if (name === 'cafe') {
          checkWalkableSpace(model)
          const glow = model.getObjectByName('study/cafe/terraceLight')
          assert.equal(glow.geometry.attributes.position.count, 12)
          assert.equal(glow.visible, false)
          w.season = 'winter'
          draw()
          assert.equal(glow.visible, true)
          gallery.update(cam, 750, 1, false)
          assert.equal(glow.visible, false)
          w.minute = 22 * 60 + 19
          w.business.step(w.minute, 18)
          draw()
          assert.equal(glow.visible, false)
          w.minute = 12 * 60
          w.business.step(w.minute, 18)
          draw()
          assert.equal(glow.visible, false)
          // Back and shelves under the north side takeout sign.
          assert.ok(!street.clear(19.452, -3.733, 0.255))
          assert.ok(!street.clear(19.435, -3.92, 0.255))
          const [x, z] = centre
          const local = model.worldToLocal(new T.Vector3(x, 1.51, z))
          assert.ok(
            rays(model, local.x, 1.51, -local.z - 0.175).every((hit) => hit.distance > 0.32),
            'open entrance',
          )
        } else {
          const clearing = model.getObjectByName('study/izakaya/Clearing_Object')
          const curtain = model.getObjectByName('study/izakaya/Noren_Print')
          assert.ok(clearing.visible && curtain.visible)
          w.minute += 16
          draw()
          assert.ok(!clearing.visible && curtain.visible)
          w.minute = 724
          w.business.step(w.minute, 20)
          draw()
          assert.ok(!curtain.visible)
        }
      } else {
        checkWalkableSpace(model)
        checkDrugFront(model)
        // Three walkable sightlines between the carts, a free rear cross aisle,
        // and a real opening in the ceiling above the stairs.
        for (const h of [0.32, 0.98, 1.52]) {
          for (const x of [-2.48, -0.302, 2.121]) {
            const hit = rays(model, x, h, -0.3).at(0)
            assert.ok(!hit || hit.distance > 4.28, 'aisle ' + [x, h, hit?.distance])
          }
          const wall = rays(model, -3.88, h, 4.76, true)[0]
          assert.ok(!wall || wall.distance > 7.6, 'rear cross aisle')
        }
        // Test the exported scene, including instancing and quantisation.
        // The cashier and stock must stand behind real surfaces, never in the passage.
        for (const h of [0.29, 0.71]) {
          const pay = rays(model, -3.565, h, 5.11)[0]
          assert.ok(pay && pay.distance > 0.29 && pay.distance < 0.46, 'checkout plinth ' + h)
        }
        for (const h of [0.28, 0.83, 1.42]) {
          const staff = rays(model, -4.71, h, 6.38, true)[0]
          assert.ok(!staff || staff.distance > 2.3, 'staff gap at ' + h)
        }
        const handle = rays(model, 3.534, 0.443, 0.826)[0]
        assert.ok(handle && handle.distance < 0.65, 'basket at the entrance')
        const st = pharmacyStair
        const y = st.front + st.width / 2
        const ray = new T.Raycaster(
          model.localToWorld(new T.Vector3(st.foot - 8 * st.tread, 1.92, -y)),
          new T.Vector3(0, 1, 0),
          0,
          1.76,
        )
        assert.equal(ray.intersectObject(model, true).length, 0, 'ceiling')
      }
      gallery.dispose()
      assert.equal(freed, geometries.size)
      assert.equal(released, images.size + Number(!!privateMap))
      assert.equal(shared, 0)
      assert.equal(model.parent, null)
    },
  )

test('missing café coverage map keeps the previous sign intact', async () => {
  const w = environment('cafe')
  const site = siteOf(w, 'cafe')
  const scene = await decode('cafe')
  scene.traverse((o) => {
    if (o.isMesh && o.material.name === 'Letter') o.material.map = null
  })
  assert.throws(() => prepareStudy(w, site, scene, null), /Missing shop texture cafe\/Letter/)
  assert.ok(site.original.visible)
})

test('missing embedded JPEGs do not replace the original with blank signs', async () => {
  const w = environment('cafe'),
    site = siteOf(w, 'cafe')
  const scene = await decode('cafe', true)
  assert.throws(() => prepareStudy(w, site, scene, null), /Missing shop texture/)
  assert.ok(site.original.visible)
})

test('a partially delivered store cannot replace a complete original', () => {
  const w = environment('cafe'),
    site = siteOf(w, 'cafe')
  assert.throws(() => prepareStudy(w, site, new T.Group(), null), /Incomplete/)
  assert.equal(site.original.visible, true)
})

test('reversible distance blending, late arrival and eviction', async () => {
  const flush = () => new Promise((resolve) => setImmediate(resolve))
  for (const mobile of [true, false]) {
    const w = environment('cafe', mobile)
    const cam = new T.PerspectiveCamera()
    const root = siteOf(w, 'cafe').original
    const material = new T.MeshBasicMaterial()
    const mesh = new T.Mesh(new T.BoxGeometry(), material)
    root.add(mesh)
    const distant = new T.Mesh(mesh.geometry, material)
    let dispose = 0,
      requests = 0,
      done
    const control = mountStudies(w, cam, 'old', async () => {
      requests++
      return new Promise((resolve) => (done = resolve))
    })
    const site = control.stores.get('cafe')
    const move = (d) => {
      cam.position.copy(site.site.origin)
      cam.position.x += d
      w.frame(1, 0.1)
    }
    const complete = () =>
      done({
        scene: new T.Group(),
        dispose() {
          this.scene.removeFromParent()
          dispose++
        },
        update() {},
      })
    move(2)
    assert.equal(requests, 0)
    assert.ok(control.shadowsChanged())
    assert.ok(!control.shadowsChanged())
    control.select('finish')
    control.select('form')
    assert.equal(requests, 1)
    assert.ok(root.visible)
    move(85)
    complete()
    await flush()
    assert.equal(dispose, 1)
    assert.equal(site.status, 'outside')
    move(2)
    complete()
    await flush()
    assert.equal(site.status, 'ready')
    assert.ok(control.shadowsChanged())
    control.select('finish')
    assert.ok(!control.shadowsChanged())
    assert.ok(!root.visible)
    for (const d of [mobile ? 34 : 42.5, mobile ? 34 : 42.5]) {
      move(d)
      assert.ok(root.visible && site.gallery.scene.visible)
      assert.ok(Math.abs(studyRange(d, mobile) - 0.5) < 0.001)
      assert.notEqual(mesh.material, material)
      assert.equal(distant.material, material)
    }
    const pass = { uniforms: {}, fragmentShader: 'void main(void) { gl_FragColor = vec4(1.); }' }
    mesh.material.onBeforeCompile(pass)
    assert.match(pass.fragmentShader, /if\(studySample\(\)<studyCoverage\) discard;/)
    assert(Math.abs(pass.uniforms.studyCoverage.value - 0.5) < 0.00001)
    let copies = 0
    mesh.material.addEventListener('dispose', () => copies++)
    control.select('old')
    assert.ok(control.shadowsChanged())
    assert.equal(mesh.material, material)
    assert.ok(root.visible && !site.gallery.scene.visible)
    control.select('form')
    move(86)
    assert.equal(dispose, 2)
    assert.equal(copies, 1)
    assert.equal(w.scene.getObjectByName('study/cafe'), undefined)
    assert.ok(root.visible)
  }
})

test('a failed request keeps the old shop until a manual retry or a bounded backoff', async (t) => {
  const w = environment('drug')
  const cam = new T.PerspectiveCamera()
  const root = siteOf(w, 'drug').original
  cam.position.copy(siteOf(w, 'drug').origin)
  let count = 0
  const warn = t.mock.method(console, 'warn', () => {})
  const c = mountStudies(w, cam, 'finish', async () => {
    if (++count <= 2) throw new Error('offline')
    return {
      scene: new T.Group(),
      update() {},
      dispose() {
        this.scene.removeFromParent()
      },
    }
  })
  const r = c.stores.get('drug')
  const frame = async (dt) => {
    w.frame(0, dt)
    await new Promise((done) => setImmediate(done))
  }
  await frame(0.1)
  assert.equal(r.status, 'fallback')
  assert.equal(count, 1)
  await frame(4.8)
  assert.equal(count, 1)
  await frame(0.3)
  assert.equal(count, 2)
  assert.equal(warn.mock.callCount(), 2)
  assert.equal(r.retry, 10)
  assert.ok(root.visible)
  c.select('finish')
  await frame(0.1)
  assert.equal(r.status, 'ready')
  assert.ok(r.gallery.scene.visible)
  assert.ok(!root.visible)
  assert.equal(r.failures, 0)
})

test('changing resolution never changes the startup profile when a comparison is shared', () => {
  for (const lite of [true, false])
    for (const low of [false, true]) {
      const q = new URLSearchParams('scale=ignore&lite=1')
      studyQuality(q, lite, low)
      assert.equal(q.has('lite'), lite)
      assert.equal(resolutionScale(q.get('scale'), lite), low ? 0.68 : 1)
      assert.equal(q.has('scale'), low !== lite)
    }
})

test('comparison stops stay off live carriageways and junctions in both orientations', () => {
  const { roads } = JSON.parse(readFileSync('public/city.json'))
  const traffic = new Bounds()
  const vehicleAreas = roads.filter((r) => r.type === '車道交差部' || r.type === '車道部')
  assert(vehicleAreas.length)
  for (const r of vehicleAreas) traffic.polygon(r.p)
  for (const { stop } of allPoints)
    for (const portrait of [false, true]) {
      const { x, z } = studyPose(stop, portrait)
      assert(traffic.clear(x, z, 0.12), stop.id + ' ' + x + ' ' + z)
    }
})

test('repeated offline button presses cannot hammer the GLB URL', async (t) => {
  const w = environment('drug')
  const cam = new T.PerspectiveCamera()
  cam.position.copy(siteOf(w, 'drug').origin)
  const warn = t.mock.method(console, 'warn', () => {})
  const c = mountStudies(w, cam, 'finish', async () => {
    throw new Error('offline')
  })
  w.frame(0, 0.1)
  for (let i = 0; i < 6; i++) {
    await new Promise((resolve) => setImmediate(resolve))
    c.select('finish')
  }
  assert.equal(warn.mock.callCount(), 2)
  assert.equal(c.stores.get('drug').status, 'fallback')
})
test('unsupported fragment hook keeps exactly one shop on the next frame', async (t) => {
  const w = environment('cafe')
  const cam = new T.PerspectiveCamera()
  const root = siteOf(w, 'cafe').original
  const mesh = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial())
  root.add(mesh)
  const warn = t.mock.method(console, 'warn', () => {})
  const gallery = { scene: new T.Group(), update() {}, dispose() {} }
  const c = mountStudies(w, cam, 'finish', async () => gallery)
  const store = c.stores.get('cafe')
  const move = (d) => {
    cam.position.copy(store.site.origin)
    cam.position.x += d
    w.frame(1, 0.2)
  }
  move(41)
  await new Promise((resolve) => setImmediate(resolve))
  const shader = { uniforms: {}, fragmentShader: 'void fallbackFragment() {}' }
  mesh.material.onBeforeCompile(shader)
  assert(!('studyCoverage' in shader.uniforms))
  for (const d of [38, 42, 43, 46]) {
    move(d)
    assert.equal(Number(root.visible) + Number(gallery.scene.visible), 1)
    assert.equal(gallery.scene.visible, d < 42.5)
  }
  assert.equal(warn.mock.callCount(), 1)
})

test('one and only one coverage mask survives each pixel along a fade', () => {
  // The original discards samples below share. The full mesh discards
  // from share (inclusive) upward. Include exact equality at the cut.
  for (const mobile of [false, true]) {
    let last = 1
    for (let d = 25; d <= 52; d += 0.25) {
      const share = studyRange(d, mobile)
      assert(share <= last && share >= 0)
      last = share
      for (const sample of [0, 0.033, 0.444, 0.5, 0.799, 0.99999, ...(share < 1 ? [share] : [])]) {
        const original = share < 1 && !(sample < share)
        const full = share > 0 && !(share < 1 && sample >= share)
        assert.equal(+original + +full, 1)
      }
    }
    assert.equal(last, 0)
  }
})

test('café comparison · explicit locations win over implicit comparison bookmarks', () => {
  for (const mode of cafeVersions) {
    const start = (query, saved = false) => initialStudyStop(new URLSearchParams(query), mode, saved)
    assert.equal(start(''), cafePoints[0].stop)
    assert.equal(start('spot=station'), undefined)
    assert.equal(start('spot=cafe'), retailStop('terrace'))
    assert.equal(start('spot=counter'), cafePoints[0].stop)
    assert.equal(start('here=valid', true), undefined)
    assert.equal(start('retail=seats&spot=counter', true), studyPoint('seats', mode).stop)
    assert.equal(start('retail=not-a-view'), undefined)
    for (const id of ['bottles', 'takeout']) assert.equal(start('retail=' + id), retailStop(id))
  }
  assert.equal(initialStudyStop(new URLSearchParams(), 'form', false), studyPoints[0][0].stop)
  assert.equal(initialStudyStop(new URLSearchParams(), undefined, false), undefined)
})

test('café comparison · polished surfaces belong only to the new café, even for a repeated material name', () => {
  const base = new T.MeshStandardMaterial()
  for (const name of ['cafe', 'drug', 'izakaya', 'street']) {
    const u = studyUniforms(
      { name, origin: new T.Vector3(), yaw: 0 },
      { map: { value: null }, loaded: { value: 0 } },
    )
    for (const prototype of [false, true])
      for (const label of ['Stone_Lacquer', 'Spun_Iron', 'Bottle_Lacquer', 'Oak']) {
        const { material } = studyMaterial(label, base, u, false, undefined, undefined, prototype)
        const key = material.customProgramCacheKey()
        assert.equal(/(polish|bar)$/.test(key), prototype && name === 'cafe', name + ' ' + key)
        material.dispose()
      }
  }
  base.dispose()
})

test('café comparison · deck and interior match walking heights in both exported models', async () => {
  for (const variant of ['Study', 'Counter']) {
    const scene = await decode('cafe', false, variant)
    scene.updateMatrixWorld(true)
    for (const [x, depth] of [
      [0.35, -3.25],
      [-0.69, -1.39],
      [-1.14, 0.71],
      [1.21, 0.8],
    ]) {
      const ray = new T.Raycaster(new T.Vector3(x, 0.36, -depth), new T.Vector3(0, -1, 0), 0, 0.5)
      const floor = ray
        .intersectObject(scene, true)
        .find((hit) => !hit.object.material.name.endsWith('Shade'))
      const expected = floorHeight(...terraceAt(19 + depth, x))
      assert(
        floor && Math.abs(floor.point.y - expected) < 0.002,
        variant + ' at ' + [x, depth] + ' floor ' + floor?.point.y + ' expected ' + expected,
      )
    }
    scene.traverse((node) => {
      if (node.isMesh) {
        node.geometry.dispose()
        node.material.dispose()
      }
    })
  }
})

test('café comparison · floor height stays continuous across both ends of the threshold', () => {
  const rise = (radius, offset) =>
    floorHeight(...polar(radius, cafeDoorAngle + offset / cafeArc.radius), true)
  const corner = polar(18.4, -0.185)
  assert.equal(floorHeight(...corner, false), 0) // Historical timber deck.
  assert.equal(floorHeight(...corner), 0.066) // Street and indoor comparisons.
  for (let across = -120; across <= 120; across++) {
    for (let step = 0; step <= 90; step++) {
      const offset = across / 100
      const radius = 18.2 + step / 100
      const level = rise(radius, offset)
      assert(Math.abs(level - rise(radius - 0.01, offset)) < 0.003)
      assert(Math.abs(level - rise(radius, offset + 0.01)) < 0.003)
    }
  }
})

test('café comparison · open door ramp follows the walk up to both window jambs', async () => {
  const scene = await decode('cafe', false, 'Counter')
  scene.updateMatrixWorld(true)
  // Opening the two sliding leaves vacates the threshold. Keep the static
  // metal rails, the little anti-slip ribs and the floor panels in this test.
  const floor = []
  scene.traverse((m) => {
    if (m.isMesh && /^(?:Iron|Wall|Rib|Floor_Wall|Paving_Wall)$/.test(m.material.name)) floor.push(m)
  })
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.37)
  try {
    // The outer two lines approach the fixed metal jambs. They check
    // the surface up to the door, not passage through solid frames.
    for (const tangent of [-1.17, -0.86, -0.42, 0, 0.42, 0.86, 1.17]) {
      const jamb = Math.abs(tangent) > 1
      const a = cafeDoorAngle + tangent / cafeArc.radius
      for (let step = 0; step <= (jamb ? 8 : 14); step++) {
        const radius = 18.4 + step * 0.05
        const theta = a + terraceYaw
        ray.ray.origin.set(radius * Math.sin(theta), 0.36, cafeArc.radius - radius * Math.cos(theta))
        const [x, z] = polar(radius, a)
        const surface = ray.intersectObjects(floor, false)[0]?.point.y
        if (!jamb) assert(street.clear(x, z, 0.255), 'blocked at ' + [tangent, radius])
        assert(
          Math.abs(surface - floorHeight(x, z, true)) < 0.014,
          'sill ' + [tangent, radius] + ' at ' + surface + ' vs ' + floorHeight(x, z, true),
        )
      }
    }
    for (const side of [-1, 1]) {
      const jamb = cafeDoorAngle + (side * cafeEntry.span) / (2 * cafeArc.radius)
      assert(!street.clear(...polar(cafeArc.radius, jamb), 0.255), 'walk through the fixed glass')
    }
  } finally {
    scene.traverse((node) => {
      if (node.isMesh) {
        node.geometry.dispose()
        node.material.dispose()
      }
    })
  }
})

// The panels slide along a chord, in front of two curved window bays.
// Check the actual compressed geometry against the entire travel, not
// just the centre of the pane at one position.
test('café comparison · both sliding leaves clear the adjacent windows and the header', async () => {
  const scene = await decode('cafe', false, 'Counter')
  scene.updateMatrixWorld(true)
  const a = cafeDoorAngle + terraceYaw
  const c = Math.cos(a),
    s = Math.sin(a)
  const r = cafeArc.radius
  // prettier-ignore
  const door = new T.Matrix4().set(
    c, 0, s, -r * s,
    0, 1, 0, 0,
    s, 0, -c, r * c - cafeEntry.radius,
    0, 0, 0, 1,
  )
  const track = new T.Box3()
  const tri = new T.Triangle()
  const matrix = new T.Matrix4()
  function read(mesh, fn) {
    const { index, attributes } = mesh.geometry
    const count = mesh.isInstancedMesh ? mesh.count : 1
    const v = (i, out) =>
      out.fromBufferAttribute(attributes.position, index ? index.getX(i) : i).applyMatrix4(matrix)
    for (let k = 0; k < count; k++) {
      if (mesh.isInstancedMesh) mesh.getMatrixAt(k, matrix)
      else matrix.identity()
      matrix.premultiply(mesh.matrixWorld).premultiply(door)
      for (let j = 0; j < (index?.count ?? attributes.position.count); j += 3) {
        v(j, tri.a)
        v(j + 1, tri.b)
        v(j + 2, tri.c)
        fn(tri)
      }
    }
  }
  const moving = (mesh) => /^(Left|Right)_/.test(mesh.material.name)
  try {
    scene.traverse((m) => {
      if (m.isMesh && moving(m))
        read(m, ({ a, b, c }) => track.expandByPoint(a).expandByPoint(b).expandByPoint(c))
    })
    assert(!track.isEmpty() && track.max.x > 1.16 && track.min.x < -1.16)
    track.expandByVector(new T.Vector3(slidingTravel, 0, 0))
    const hits = new Map()
    scene.traverse((m) => {
      if (m.isMesh && !moving(m))
        read(m, (t) => {
          if (track.intersectsTriangle(t)) {
            const name = m.material.name
            const occupied = hits.get(name) ?? new T.Box3()
            occupied.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c)
            hits.set(name, occupied)
          }
        })
    })
    assert.equal(hits.size, 0, 'sliding track ' + JSON.stringify([track, ...hits.entries()]))
  } finally {
    scene.traverse((m) => {
      if (m.isMesh) {
        m.geometry.dispose()
        m.material.dispose()
      }
    })
  }
})

test('café comparison · no aliasing of existing shop ids or portrait cameras', () => {
  for (const { stop } of cafePoints) {
    const tour = retailStop(stop.id)
    if (tour) assert.equal(stop, tour, 'stop id already in the shop tour: ' + stop.id)
    const legacy = studyPoint(stop.id)
    if (legacy) assert.equal(legacy.stop, stop)
  }
  for (const id of ['bottles', 'takeout']) {
    const shop = retailStop(id)
    assert(shop && retailViews.includes(shop))
    assert.equal(studyPoint(id, 'counter'), undefined)
    for (const portrait of [false, true])
      assert.deepEqual(studyPose(shop, portrait), retailPose(shop, portrait))
  }
})

test('café comparison · every indoor and three-shop camera can rejoin the street tour', () => {
  const stops = [...cafePoints, ...studyPoints.flat()]
  assert.equal(stops.length, 34)
  for (const { stop } of stops) {
    const destination = tourStop(stop)
    assert(destination, stop.id)
    assert.equal(destination.store, stop.store)
    assert.equal(destination.range, stop.range)
    assert.equal(retailStop(destination.id), destination)
  }
  for (const view of retailViews) assert.equal(tourStop(view), view)
  assert.equal(tourStop(cafePoints[0].stop, -1), undefined)
})

test('café comparison · thirteen shared views, profile and pose after walking', () => {
  assert.equal(new Set(cafePoints.map((p) => p.stop.id)).size, 13)
  assert.equal(studyPoint('nuts', 'finish'), undefined)
  assert.equal(studyPoint('cosme', 'counter'), undefined)
  for (const { stop, index } of cafePoints)
    for (const mode of cafeVersions)
      for (const portrait of [true, false]) {
        const pose = studyPose(stop, portrait)
        assert.ok(street.clear(pose.x, pose.z, 0.255), stop.id)
        const options = {
          spot: stop.spot,
          retail: stop.id,
          atelier: mode,
          pose,
          people: false,
          third: false,
          sky: 'rain',
          minute: 1275,
          season: 'spring',
          lite: portrait,
        }
        const q = new URL(placeLink('https://game.invalid/?leak=1', options)).searchParams
        assert.equal(q.get('atelier'), mode)
        assert.equal(studyPoint(q.get('retail'), mode), cafePoints[index])
        assert.equal(q.has('here') || q.has('leak'), false)
        const turned = new URL(
          placeLink('https://game.invalid/', {
            ...options,
            pose: { ...pose, yaw: pose.yaw + 0.3 },
          }),
        )
        assert.equal(turned.searchParams.has('here'), true)
        assert.equal(turned.searchParams.get('at'), '21:15')
        assert.equal(turned.searchParams.get('atelier'), mode)
      }
})

test('café comparison · continuous customer route through the open door past the displays', () => {
  const point = (id) => {
    const { x, z } = studyPoint(id, 'counter').stop.pose
    return [x, z]
  }
  const route = [
    point('cafe-4'),
    polar(cafeEntry.radius, cafeDoorAngle),
    polar(19.86, cafeDoorAngle),
    ...['nuts', 'coffee', 'serve', 'cash', 'coldcase', 'pass', 'seats', 'books'].map(point),
  ]
  for (let i = 1; i < route.length; i++) {
    const [x, z] = route[i - 1],
      [a, b] = route[i]
    const steps = Math.ceil(Math.hypot(x - a, z - b) / 0.02)
    for (let j = 0; j <= steps; j++) {
      const s = j / steps
      assert(
        street.clear(x * (1 - s) + a * s, z * (1 - s) + b * s, 0.255),
        'blocked on segment ' + i + ' at ' + s,
      )
    }
  }
})

test('café comparison · park reflection shared until the last shop is evicted', async (t) => {
  let freed = 0,
    fetched = 0
  t.mock.method(T.TextureLoader.prototype, 'loadAsync', async () => {
    fetched++
    const map = new T.Texture()
    map.addEventListener('dispose', () => freed++)
    return map
  })
  const w = environment('cafe')
  const [a, b] = await Promise.all([cafeReflection(w), cafeReflection(w)])
  assert.equal(a.atlas, b.atlas)
  assert.equal(fetched, 1)
  a.release()
  a.release()
  assert.equal(freed, 0)
  b.release()
  assert.equal(freed, 1)
  const next = await cafeReflection(w)
  assert.notEqual(a.atlas, next.atlas)
  next.release()
  assert.equal(freed, 2)
})

test('café comparison · compressed prototype, service aisle, door leaves and walkable space', async () => {
  const w = environment('cafe')
  const site = siteOf(w, 'cafe')
  const scene = await decode('cafe', false, 'Counter')
  const cam = new T.PerspectiveCamera(60, 1, 0.055, 490)
  cam.position.copy(site.origin)
  let triangles = 0,
    draws = 0
  scene.traverse((m) => {
    if (!m.isMesh) return
    draws++
    triangles +=
      ((m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3) *
      (m.isInstancedMesh ? m.count : 1)
  })
  assert(draws <= 52, 'draws ' + draws)
  assert(triangles < 220000, 'triangles ' + triangles)
  const g = prepareStudy(w, site, scene, new T.Texture(), undefined, true)
  w.scene.add(scene)
  try {
    for (const opening of [0, 0.42, 1]) {
      site.opening.userData.aperture = opening
      g.update(cam, 810, 1, true)
      scene.updateMatrixWorld(true)
      checkLeaves(scene, 'cafe', opening)
    }
    const counter = scene.getObjectByName('study/cafe/Stone_Lacquer')
    assert.ok(counter.material.map)
    assert.match(scene.getObjectByName('study/cafe/Oak').material.customProgramCacheKey(), /bar$/)
    for (const k of ['Spun_Iron', 'Bottle_Lacquer']) {
      const material = scene.getObjectByName('study/cafe/' + k).material
      assert.notEqual(
        material.customProgramCacheKey(),
        scene.getObjectByName('study/cafe/Iron').material.customProgramCacheKey(),
      )
      const shader = {
        uniforms: {},
        vertexShader: '#include <begin_vertex>',
        fragmentShader: '#include <color_fragment>',
      }
      material.onBeforeCompile(shader)
      assert.match(shader.fragmentShader, /vec3 reflectStreet\(/)
    }
    // The spill band of the bar light must land on the actual rear veneer
    // and projecting battens, and stay off the customer floor.
    for (let i = 0; i < 8; i++) {
      const x = -0.048 + (i - 3.5) * 0.866
      const fascia = rays(scene, x, 0.81, 1).find((hit) => hit.object.name.endsWith('/Oak'))
      assert(fascia && Math.abs(1 + fascia.distance - 1.474) < 0.019, 'front panel ' + i)
    }
    // Probe the actual service route: behind the stone, across to the
    // service exit. No counter, taps or wall cabinet across this strip.
    for (const h of [0.35, 0.85, 1.15, 1.47, 1.88])
      for (const depth of [2.78, 3.04, 3.3]) {
        const first = rays(scene, -4.47, h, depth, true)[0]
        assert(
          !first || first.distance > 7.8,
          `staff at ${depth}m, obstruction at x=${first?.distance - 4.47} h=${h} ${first?.object.name}`,
        )
      }
    // Measure stocking space on the staff side of the glass. Allow the
    // sliding panels, never a permanent baffle. 258 mm for a tall bottle.
    for (const dx of [-0.507, -0.26, -0.064, 0.064, 0.26, 0.507])
      for (const h of [0.063, 0.12, 0.19, 0.26, 0.322]) {
        const behind = rays(scene, 2.046 + dx, 1.154 + h, 1.909).filter(
          (hit) => !hit.object.name.endsWith('/Case') && hit.distance < 0.225,
        )
        assert(!behind.length, `back of cooler blocked at ${dx},${h} by ${behind[0]?.object.name}`)
      }
    // Probe the lips of the front dishes and the rear side plates. The
    // usable pitch follows the two profiles at contact, not the dish height.
    for (const [x, z, start, base, height, pitch, count] of [
      [2.046 - 0.4 + 0.118, 1.82, 1.77, 1.5275, 0.031, 0.017683, 9],
      [2.046 - 0.111 + 0.118, 1.82, 1.77, 1.5275, 0.031, 0.017683, 7],
      [2.046 - 0.017 + 0.1, 1.823, 2.14, 1.833, 0.043, 0.019118, 7],
      [-3.309 + 0.099, 4.399, 1.42, 1.14, 0.021, 0.008567, 6],
    ]) {
      const from = scene.localToWorld(new T.Vector3(x, start, -z))
      const down = new T.Vector3(0, -1, 0).transformDirection(scene.matrixWorld)
      const [hit] = new T.Raycaster(from, down, 0, 0.3).intersectObject(scene, true)
      const top = start - hit?.distance
      assert(
        Math.abs(top - (base + height + (count - 1) * pitch)) < 0.001,
        'nested plates at ' + [x, z, top, hit?.object.name],
      )
    }
    // The bowl is pressed into the steel worktop. A dark sticker, a shadow
    // card or an uncut cabinet hidden inside it would fail at the first hit.
    const basin = (x, depth) => {
      const start = scene.localToWorld(new T.Vector3(x, 1.35, -depth))
      const down = new T.Vector3(0, -1, 0).transformDirection(scene.matrixWorld)
      const [hit] = new T.Raycaster(start, down, 0, 0.6).intersectObject(scene, true)
      assert(hit, 'missing drain or rim')
      return 1.35 - hit.distance
    }
    for (const x of [2.81, 2.985, 3.16]) {
      const rim = basin(x, 4.052)
      assert(rim > 1.178 && rim < 1.19, 'sink apron ' + rim)
      for (const y of [4.245, 4.31, 4.421]) {
        const base = basin(x, y)
        assert(base > 0.939 && base < 0.99 && rim - base > 0.19, 'shallow basin at ' + [x, y, base])
      }
    }
    // Four stacks beside the appliance, clear of the steel grid even at
    // their widest. Never shorten the cups to hide a clash under the worktop.
    for (let k = 0; k < 4; k++) {
      const x = -2.274 + k * 0.13
      for (const h of [1.166, 1.187, 1.213]) {
        const cross = rays(scene, x, h, 3.94).filter((hit) => hit.distance < 0.22)
        assert(
          cross.some((hit) => hit.object.name.endsWith('/Object')),
          'missing stack ' + k,
        )
        assert(!cross.some((hit) => hit.object.name.endsWith('_Iron')), 'stack meets machine ' + k)
      }
    }
    // Reserve the same handover position as in the other experiment. Both
    // scenes can keep this common anchor even when used independently.
    const hand = scene.worldToLocal(
      new T.Vector3(
        terraceAt(cafePickup.x, cafePickup.z)[0],
        cafePickup.y,
        terraceAt(cafePickup.x, cafePickup.z)[1],
      ),
    )
    for (const dx of [-0.058, 0, 0.058])
      for (const dy of [0.023, 0.07, 0.12, 0.169]) {
        const hits = rays(scene, hand.x + dx, hand.y + dy, -hand.z - 0.088)
        assert(!hits.length || hits[0].distance > 0.69, 'service cup meets ' + hits[0]?.object.name)
      }
    checkWalkableSpace(scene)
  } finally {
    g.dispose()
  }
})

test('café comparison · during slow recovery the visible floor wins halfway through the fade', async (t) => {
  t.mock.method(console, 'warn', () => {})
  const w = environment('cafe')
  const cam = new T.PerspectiveCamera()
  const room = new T.Group()
  const attempts = []
  let finish
  const c = mountStudies(w, cam, undefined, async (_, site, counter) => {
    attempts.push(counter)
    if (attempts.length <= 2) throw Error('unavailable')
    return new Promise((resolve) => {
      finish = () => resolve({ scene: room, update() {}, dispose: () => room.removeFromParent() })
    })
  })
  const { original, origin } = c.counter.site
  cam.position.copy(origin)
  const frame = async (dt) => {
    w.frame(0, dt)
    await new Promise((resolve) => setImmediate(resolve))
  }
  await frame(0.05)
  for (const delay of [5, 10]) {
    assert.equal(c.counter.status, 'fallback')
    assert(original.visible && !w.pavedCafe)
    assert.equal(c.counter.retry, delay)
    await frame(delay)
  }
  assert.deepEqual(attempts, [true, true, true])
  await frame(0.5) // Decode is still in progress.
  finish()
  await frame(0)
  assert(original.visible && !room.visible && !w.pavedCafe)
  await frame(0.2)
  assert(original.visible && room.visible && !w.pavedCafe)
  c.prepareFloor(0.05)
  assert(w.pavedCafe) // Camera and walkers see the same transition as this render.
  await frame(0.05)
  assert(original.visible && room.visible && w.pavedCafe)
  await frame(0.2)
  assert(!original.visible && room.visible && w.pavedCafe)
})

test('café comparison · ordinary walks only load the accepted room and reuse it when leaving the pair', async (t) => {
  t.mock.method(console, 'warn', () => {})
  for (const mobile of [true, false]) {
    const w = environment('cafe', mobile)
    const cam = new T.PerspectiveCamera()
    const calls = []
    const c = mountStudies(
      w,
      cam,
      undefined,
      (_, site, counter) =>
        new Promise((resolve, reject) => {
          const scene = new T.Group()
          const dispose = t.mock.fn(() => scene.removeFromParent())
          calls.push({
            counter,
            reject,
            dispose,
            load: () => resolve({ scene, update() {}, dispose }),
          })
        }),
    )
    const adopted = c.stores.get('cafe')
    const shell = adopted.site.original
    const settle = () => new Promise((resolve) => setImmediate(resolve))
    const move = (d, dt = 0.02) => {
      cam.position.copy(adopted.site.origin)
      cam.position.x -= d
      w.frame(0, dt)
    }
    assert.equal(c.mode, undefined)
    assert.equal(adopted, c.counter)
    c.select('counter')
    c.select() // stale comparison discarded before the saved camera is placed
    assert.equal(calls.length, 0)
    move(mobile ? 44 : 54)
    assert.equal(calls.length, 0)
    move(2)
    assert.deepEqual(
      calls.map((r) => r.counter),
      [true],
    )
    calls[0].reject(Error('offline'))
    await settle()
    assert.equal(adopted.status, 'fallback')
    assert(shell.visible)
    move(2, 4.8)
    assert.equal(calls.length, 1)
    move(2, 0.3)
    assert.deepEqual(
      calls.map((r) => r.counter),
      [true, true],
    )
    calls[1].load()
    await settle()
    const room = adopted.gallery.scene
    // At the approach shared by the daily shopper and the appointment
    // route, the archived deck ends 66 mm below the adopted paving.
    const crossing = () => floorHeight(...terraceAt(17.31, -5.5), w.pavedCafe)
    const street = () => {
      assert.equal(c.stores.get('cafe'), adopted)
      assert.equal(crossing(), 0.066)
      assert.equal(adopted.gallery.scene, room)
      assert.equal(room.name, 'study/cafe')
      assert.equal(room.parent, w.scene)
      assert(room.visible && !shell.visible)
    }
    street()
    c.select('current')
    assert.equal(calls[2].counter, false)
    assert(room.visible && !shell.visible)
    c.select()
    calls[2].load() // late v1.6.1 download after the pair has closed
    await settle()
    assert.equal(calls[2].dispose.mock.callCount(), 1)
    street()
    c.select('current')
    const prior = c.stores.get('cafe')
    calls[3].load()
    await settle()
    assert(prior.gallery.scene.visible && !room.visible)
    assert.equal(crossing(), 0)
    c.select()
    street()
    assert.equal(calls[3].dispose.mock.callCount(), 1)
    assert.equal(calls[1].dispose.mock.callCount(), 0)
    assert.equal(prior.gallery, undefined)
    move(mobile ? 34 : 42.5)
    assert(room.visible && shell.visible)
    move(mobile ? 54 : 64)
    assert(!room.visible && shell.visible)
    assert.equal(crossing(), 0)
    move(mobile ? 56 : 66)
    assert.equal(calls[1].dispose.mock.callCount(), 1)
    assert.equal(adopted.status, 'outside')
    move(2)
    c.select('finish')
    calls[4].load() // a street request cannot replace a historical comparison
    await settle()
    assert.equal(calls[4].dispose.mock.callCount(), 1)
    assert.equal(c.stores.get('cafe'), prior)
    assert(shell.visible)
    calls[5].load()
    await settle()
    assert(prior.gallery.scene.visible && !shell.visible)
    assert.equal(crossing(), 0)
    c.select()
    assert.equal(calls[5].dispose.mock.callCount(), 1)
    assert(shell.visible)
    move(72)
    calls[6].load()
    await settle()
    assert.equal(calls[6].dispose.mock.callCount(), 1)
    assert.equal(adopted.gallery, undefined)
    assert(shell.visible)
    assert.deepEqual(
      calls.map((r) => r.counter),
      [true, true, false, false, true, false, true],
    )
  }
})

test('café comparison · archived three-shop walk keeps its GLB, delayed and failed swaps leave exactly one café', async (t) => {
  t.mock.method(console, 'warn', () => {})
  for (const phone of [false, true]) {
    const w = environment('cafe', phone)
    const cam = new T.PerspectiveCamera()
    const pending = [],
      live = new Set()
    const c = mountStudies(
      w,
      cam,
      'finish',
      (_, site, counter) =>
        new Promise((resolve, reject) => {
          pending.push({
            counter,
            reject,
            load() {
              const scene = new T.Group()
              live.add(scene)
              resolve({
                scene,
                update() {},
                dispose() {
                  assert(live.delete(scene))
                  scene.removeFromParent()
                },
              })
            },
          })
        }),
    )
    const base = c.stores.get('cafe'),
      root = base.site.original
    const instant = () => new Promise((resolve) => setImmediate(resolve))
    const shown = (want) => {
      const visible = [root, ...live].filter((s) => s.visible)
      assert.equal(visible.length, 1)
      assert.equal(visible[0], want)
    }
    cam.position.copy(base.site.origin)
    w.frame(0, 0.016)
    assert.deepEqual(
      pending.map((x) => x.counter),
      [false],
    )
    pending.shift().load()
    await instant()
    const current = base.gallery.scene
    shown(current)
    assert(c.shadowsChanged())
    assert(!c.shadowsChanged())
    c.select('counter')
    c.select('current')
    assert.deepEqual(
      pending.map((x) => x.counter),
      [true],
    )
    pending.shift().reject(Error('pilot offline'))
    await instant()
    shown(current)
    assert.equal(c.counter.status, 'fallback')
    c.select('counter')
    shown(current)
    pending.shift().load()
    await instant()
    const pilot = c.counter.gallery.scene
    shown(pilot)
    assert(c.shadowsChanged())
    for (let j = 0; j < 6; j++) {
      c.select('current')
      shown(current)
      c.select('counter')
      shown(pilot)
      assert.equal(pending.length, 0)
    }
    c.select('finish')
    shown(current)
    assert(!live.has(pilot))
    c.select('counter')
    const late = pending.shift()
    cam.position.x += 71
    w.frame(0, 0.1)
    late.load()
    await instant()
    assert.equal(live.size, 0)
    shown(root)
    cam.position.copy(base.site.origin)
    w.frame(0, 0.016)
    assert.deepEqual(
      pending.map((x) => x.counter),
      [false, true],
    )
    pending.pop().load()
    await instant()
    shown(c.counter.gallery.scene)
    pending.pop().reject(Error('baseline offline'))
    await instant()
    c.select('current')
    shown(c.counter.gallery.scene)
    assert.equal(pending.length, 1)
    c.select('old')
    pending.pop().load()
    await instant()
    shown(root)
    c.select('finish')
    assert.equal(c.counter.gallery, undefined)
  }
})
