import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { surveyGame, surveyText } from '../design/atelier.mjs'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { mountStudies, studies, siteOf, studyRange, versions, versionOf } from '../src/shops/study.ts'
import { elevation } from '../src/pavement.ts'
import { prepareStudy } from '../src/shops/studyGallery.ts'
import { allPoints, studyPoints, studyPoint, studyPose } from '../src/shops/studyViews.ts'
import { cafeEntry, cafeDoorAngle, slidingTravel, pubDoor, leafTravel } from '../src/shops/openings.ts'
import { polar } from '../src/cafeDeck.ts'
import { BusinessDay } from '../src/daylight.ts'
import { placeLink, studyQuality, resolutionScale } from '../src/placeLink.ts'
import { Bounds } from '../src/bounds.ts'
import { cafeBounds } from '../src/district.ts'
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
async function decode(k, missing = false) {
  const bytes = await readFile('src/models/' + k + 'Study.glb')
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
  return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), ''))
    .scene
}
function rays(scene, x, h, depth, across = false) {
  const local = new T.Vector3(x, h, -depth)
  const vector = new T.Vector3(across ? 1 : 0, 0, across ? 0 : -1).transformDirection(scene.matrixWorld)
  const ray = new T.Raycaster(scene.localToWorld(local), vector, 0.01, 10)
  return ray.intersectObject(scene, true).filter((h) => h.object.visible && !h.object.name.endsWith('/Shade'))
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
    const vertex = (i, v) => v.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(world)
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
  const centre = ring ? new T.Vector3(x, 0, z) : model.localToWorld(new T.Vector3(pubDoor.centre, 0, 0.02))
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
  test('compressed master · ' + name + ' · openings, operating hours and resource lifetime', async (t) => {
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
  })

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
