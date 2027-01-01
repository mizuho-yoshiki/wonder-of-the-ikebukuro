import { circuits } from '../src/shops/gokoBoards.ts'
import {
  atOutfitter,
  atAnnex,
  annexLocal,
  annexCeiling,
  annexFront,
  annexShops,
  izumiPortal,
  outfitterLocal,
  arcadeLeft,
  arcadeRight,
  arcadeDepth,
  arcadeSoffit,
  porchPiers,
  civicProps,
} from '../src/shops/junctionSites.ts'
import { towerProps, infillBuildings, facadeOutline, skyline } from '../src/shops/junctionSites.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { setImmediate as settle } from 'node:timers/promises'
import * as T from 'three'
import { frontRange, mountFronts, streetExposure, streetDistance } from '../src/shops/frontStreet.ts'
import { matchUniforms, storeIndex } from '../src/shops/frontMatch.ts'
import { streetBundle } from '../tools/street-materials.mjs'
import { reflected } from '../src/shops/frontGallery.ts'
import { streetHours, tenantLights } from '../src/shops/frontHours.ts'
import {
  kanameStores,
  byLot,
  streetCap,
  clockwise,
  frontLayout,
  shellHeight,
  bookshopRoof,
} from '../src/shops/frontSites.ts'
import { Bounds } from '../src/bounds.ts'
import { retailStop, retailViews } from '../src/shops/retailViews.ts'
import { catalogue, surveyRetail } from '../design/retail.mjs'
import {
  buildings,
  layout,
  unpack,
  visitFace,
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
const parcels = [...buildings, ...infillBuildings]
const corners = [
  'center',
  'sugiyama',
  'wics',
  'sumitomo',
  'tower',
  'stone',
  'strix',
  'civic',
  'westpark',
]
test('西口73区画を52棟の実際の間口に対応付ける。品質と入店範囲は独立', async () => {
  const rows = catalogue().filter((r) => r.building)
  assert.equal(sites.length, 52)
  assert.equal(new Set(sites.map((r) => r.name)).size, sites.length)
  assert.equal(byLot.size, sites.length)
  assert.equal(rows.length, 73)
  assert.deepEqual(
    rows.map((r) => r.key).sort(),
    sites.flatMap((s) => s.bays.map((j) => s.lot + '-' + j)).sort(),
  )
  for (const s of sites) {
    const facade = rows.filter((r) => r.building === s.name)
    const lot = parcels.filter((b) => b.id.slice(5, 13) === s.lot)
    assert.equal(lot.length, 1)
    assert.ok(T.ShapeUtils.isClockWise(lot[0].p.map((v) => new T.Vector2(...v))), s.name)
    const p = facadeOutline(s.lot, lot[0].p)
    assert.deepEqual(p[s.edges[0]], s.origin)
    assert.deepEqual(
      s.faces.filter((f) => !f.tier).map((f) => f.edge),
      s.edges,
    )
    const tiers = skyline(s.lot, p, s.roof)
    assert.equal(
      s.faces.length - s.edges.length,
      tiers.reduce((n, t) => n + t.p.length - (t.loop ? 0 : 1), 0),
    )
    for (const face of s.faces) {
      if (face.tier) {
        const t = tiers.find((q) => q.sill === s.level + face.tier.sill)
        const i = -1 - face.edge
        assert.ok(i >= 0 && i < t.p.length)
        assert.deepEqual(face.l, t.p[i])
        assert.deepEqual(face.r, t.p[(i + 1) % t.p.length])
        assert.equal(t.top, face.tier.top + s.level)
        assert.ok(t.sill >= s.roof && t.top > t.sill)
        continue
      }
      const [x, z] = p[face.edge],
        [u, v] = p[(face.edge + 1) % p.length]
      assert.ok(Math.abs(face.width - Math.hypot(u - x, v - z)) < 1e-6, s.name)
    }
    assert.ok(
      s.edges.length <=
        ({
          azalea: 4,
          center: 4,
          tower: 5,
          sumitomo: 11,
          strix: 6,
          koban: 10,
          ezawa: 5,
          civic: 12,
          westpark: 21,
        }[s.name] ?? 3) && new Set(s.edges).size === s.edges.length,
    )
    assert.ok(s.height > 3.5)
    assert.ok(facade.length > 0 && facade.every((r) => r.level === 1 || r.level === 2))
    const target = s.distant
      ? 2
      : [
            ...kanameStores,
            'strix',
            'donut',
            'grill',
            'family',
            'sandwich',
            'center',
            'sugiyama',
            'wics',
            'tower',
            'stone',
            'civic',
            'westpark',
            'notoya',
            'bic',
            'goko',
            'katsu',
            'bank',
            'post',
            'supper',
          ].includes(s.name)
        ? 4
        : 3
    assert.ok(facade.every((r) => r.graphics.level === target))
    assert.ok(
      facade.every((r) => Boolean(r.here) !== s.distant),
      s.name,
    )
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
test('藤久ビルの確認リンクは旧等分区画を離れて実際のau店頭・シャッター・玄関を向く', () => {
  const rows = catalogue()
  for (const [key, target] of [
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
  assert.deepEqual(rows.find((r) => r.key === 'cd3d456d-1').here, Object.values(retailStop('au').pose))
  assert.deepEqual(
    rows.find((r) => r.key === 'eea67645-0').here,
    Object.values(retailStop('printshop').pose),
  )
})
test('IT towerの柱の割り付けをGLSLの浮動小数点式として出力する', () => {
  // Building dimensions are interpolated directly into float arithmetic.
  // A new survey could yield an exact integer spacing, which JS prints
  // without the decimal point. Catch a mixed GLSL expression before WebGL.
  const projection = matchUniforms.split('float h=storePoint.y-datum;')[1].split('return mix')[0]
  assert.match(projection, /float bay=/)
  assert.doesNotMatch(projection, /NaN|Infinity|undefined/)
  const formula = projection.replace(/\/\/.*/g, '')
  const literals = formula.match(/(?<![\w.])(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)
  for (const literal of literals) assert.match(literal, /[.e]/i, projection)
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
  assert.ok(width <= 4096 && height <= 4096)
  // Keep the 12 px/m plates and the same Q87 encoder. Growth since
  // 151 faces (663,752 bytes) must stay below 1.25 times that budget.
  assert.equal(
    sites.reduce((n, s) => n + s.faces.length, 0),
    190,
  )
  assert.ok(plate.length < 830000)
  const taken = []
  for (const s of sites) {
    for (const f of s.faces) {
      const box = [f.u - gap, f.v - gap, f.u + f.w + gap, f.v + f.h + gap]
      assert.ok(box[0] >= 0 && box[1] >= 0 && box[2] <= width && box[3] <= height)
      for (const a of taken)
        assert.ok(a[0] >= box[2] || a[1] >= box[3] || a[2] <= box[0] || a[3] <= box[1])
      taken.push(box)
      const px = s.level + (f.tier?.top ?? s.height) > 80 ? 5 : 12
      assert.equal(Math.round((f.plate?.span ?? f.width) * px), f.w)
      assert.equal(Math.round((f.tier ? f.tier.top - f.tier.sill : s.height + 0.2) * px), f.h)
      const [x, z] = s.origin,
        c = Math.cos(s.yaw),
        v = Math.sin(s.yaw)
      const X = f.at[0] + f.width * Math.cos(f.angle),
        D = f.at[1] + f.width * Math.sin(f.angle)
      assert.ok(Math.hypot(x + c * X - v * D - f.r[0], z - v * X - c * D - f.r[1]) < 1e-6, s.name)
      if (!f.tier) for (const q of [f.r, f.l]) assert.ok(streetDistance(s, ...q) < 1e-5)
    }
  }
  assert.deepEqual(new Set(layout.lettering.map((x) => x.label)), new Set(Object.keys(circuits)))
  for (const p of layout.lettering) {
    const box = [p.u - gap, p.v - gap, p.u + p.w + gap, p.v + p.h + gap]
    assert.ok(box[0] >= 0 && box[1] >= 0 && box[2] <= width && box[3] <= height)
    for (const a of taken)
      assert.ok(a[0] >= box[2] || a[1] >= box[3] || a[2] <= box[0] || a[3] <= box[1])
    taken.push(box)
  }
  const hall = site('azalea')
  assert.equal(streetDistance(hall, ...hall.origin), 0)
  // A point on the extension of a wall must be measured to its end.
  const { l, r, width: w } = hall.faces[0]
  const beyond = r.map((u, i) => u + (10 * (u - l[i])) / w)
  assert.ok(Math.abs(streetDistance(hall, ...beyond) - 10) < 0.001)
  const { x, z } = retailStop('kogumaya').pose
  assert.ok(streetExposure(site('grill'), x, z) > 4)
  // The two shorter sides of Brandear face us obliquely.
  assert.ok(Math.abs(streetExposure(site('quick'), x, z) + 13.259) < 0.002)
  assert.ok(streetExposure(site('noodle'), x, z) < -21)
})
test('C1bの階段・エレベーター・ホテルの庇下へ歩き込んでも遠景に戻らない', () => {
  for (const { l, r, depth } of annexShops)
    for (const x of [l + 0.31, (l + r) / 2, r - 0.31])
      for (let i = 0; i <= 48; i++)
        assert.ok(streetExposure(site('superhotel'), ...atAnnex(x, (depth * i) / 48)) >= -1e-6)
})
test('52棟の実ファイルを展開。陳列・立て看板・機器が歩行者の中心に入らず、GLB解放に共有遠景を巻き込まない', async () => {
  const names = readdirSync('src/models/fronts').sort()
  assert.deepEqual(names, sites.map((s) => 'f_' + s.name + '.glb').sort())
  // Include the full cost of a cold HTTP cache in *each* district.
  // A walk through all four can reuse the same pair of immutable JPEGs.
  const base = new Map(),
    junction = new Map(),
    fork = new Map(),
    alley = new Map()
  const infill = ['milano', 'daio', 'en', 'natori']
  function charge(files, key, bytes) {
    for (const [k, v] of bytes.files) files.set(k, v.length)
    files.set(key, bytes.model.length)
  }
  const total = (files) => [...files.values()].reduce((a, b) => a + b, 0)
  for (const s of sites) {
    const data = fileFor(s.name)
    if (['notoya', 'bic', 'goko', 'katsu'].includes(s.name)) assert.ok(data.length < 775000)
    else
      charge(
        kanameStores.has(s.name)
          ? fork
          : corners.includes(s.name)
            ? junction
            : infill.includes(s.name)
              ? alley
              : base,
        s.name,
        streetBundle(data),
      )
    assert.ok(data.length < 1550000, s.name)
    const gltf = JSON.parse(data.toString('utf8', 20, 20 + data.readUInt32LE(12)))
    assert.ok(gltf.extensionsRequired.includes('EXT_meshopt_compression'))
    assert.ok(gltf.buffers.every((b) => !b.uri))
    // Never accept lossy WebP (VP8) on signs. A lossless sheet must be
    // required and referenced by the actual material, or remain PNG.
    if (gltf.materials.some((m) => /(Print|Lit|Tag)$/.test(m.name))) {
      const pixels = (i) => {
        const view = gltf.bufferViews[gltf.images[i].bufferView]
        const offset = 28 + data.readUInt32LE(12) + (view.byteOffset ?? 0)
        return data.subarray(offset, offset + view.byteLength)
      }
      for (const mat of gltf.materials.filter((m) => /(Print|Lit|Tag)$/.test(m.name))) {
        const texture = gltf.textures[mat.pbrMetallicRoughness.baseColorTexture.index]
        const packed = texture.extensions?.EXT_texture_webp
        if (packed) {
          assert.equal(texture.source, undefined)
          assert.ok(
            gltf.extensionsRequired.includes('EXT_texture_webp') &&
              gltf.extensionsUsed.includes('EXT_texture_webp'),
          )
          assert.equal(gltf.images[packed.source].mimeType, 'image/webp')
          assert.equal(pixels(packed.source).toString('ascii', 8, 16), 'WEBPVP8L', s.name)
        } else {
          assert.equal(gltf.images[texture.source].mimeType, 'image/png', s.name)
          assert.equal(pixels(texture.source).toString('hex', 0, 8), '89504e470d0a1a0a')
        }
      }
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
      // On anisotropic hardware the sample itself must precede the first
      // mask discard. Computing only its gradients early is insufficient.
      const shader = {
        uniforms: {},
        vertexShader: '#include <begin_vertex>',
        fragmentShader: '#include <color_fragment>',
      }
      mat.onBeforeCompile(shader)
      const code = shader.fragmentShader
      const mask = code.indexOf('discard;')
      const match = code.indexOf('=streetMatch(')
      assert.ok(mask >= 0, mat.name)
      const label = s.name + '/' + mat.name
      const contact = mat.name.split('_').at(-1) === 'Shade'
      assert.equal(mat.customProgramCacheKey().endsWith('-foot'), contact, label)
      if (contact) assert.equal(match, -1, label)
      else assert.ok(match > 0 && match < mask, label)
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
      model.update(
        { minute: on ? 1095 : 230, illumination: 0.7, wetness: 0 },
        camera,
        760,
        1,
        on,
        1 - on,
      )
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
  assert.ok(total(base) < 9.5e6, total(base))
  // Four new, separately streamed addresses. Never draw on the allowance for the original 23.
  assert.ok(total(alley) < 1.35e6, total(alley))
  // Five corners, two western neighbours and the two sides of Theatre-dori, all streamed.
  assert.ok(total(junction) < 7.32e6 + 1.28e6, total(junction))
  // Twelve independently streamed lots, including both sides of the fork.
  assert.ok(total(fork) < 10e6, total(fork))
  await assert.rejects(() => unpack(site('family'), true), /Missing shop texture/)
})
test('日付を越える飲食店、24時間、営業中と消灯、シャッターの開閉幅', () => {
  // Preserve the overnight regression independently of leases.
  const s = { ...site('supper'), hours: [990, 30] }
  const curry = site('supper')
  assert.deepEqual(curry.hours, [660, 1320])
  assert.equal(streetHours(curry, 720), 1)
  assert.equal(streetHours(curry, 1320), 0)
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
test('遠景も店舗の詳細モデルと同じ照明番号を持ち、移動中も番号と色温度が変わらない', async () => {
  const { cam, frame, layer } = harness(
    false,
    () => new Promise(() => {}),
    async () => new T.Texture(),
  )
  assert.equal(new Set(Object.values(storeIndex)).size, Object.keys(storeIndex).length)
  assert.deepEqual(
    ['sumitomo', 'tower', 'goko', 'katsu'].map((k) => storeIndex[k]),
    [14, 15, 35, 36],
  )
  for (const view of ['curry', 'seims', 'cosme']) {
    setPose(view, cam)
    frame()
    await settle()
    for (const [i, { site }] of layer.rows.entries()) {
      const state = layer.states[i]
      assert.equal(state.z, site.tone, site.name)
      assert.equal(state.w, storeIndex[site.name] ?? 0, site.name)
    }
  }
})
test('五光ビル9基・ホテルとC1bの2基は遠景でも同じ高さ・向きに立ち、両面の印刷と消灯系統を保つ', async () => {
  const { scene } = harness(
    false,
    () => assert.fail('unexpected model request'),
    async () => new T.Texture(),
  )
  const { position, front, uv } = scene.getObjectByName('street/distant').geometry.attributes
  const applicable = sites.filter((s) => s.boards)
  assert.deepEqual(
    applicable.map((s) => s.name),
    ['goko', 'superhotel'],
  )
  for (const shop of applicable) {
    const boards = shop.boards
    assert.equal(boards.length, shop.name === 'goko' ? 9 : 2)
    // Match 22 directed quads against the actual compressed GLB. Blender
    // uses +y inwards, mesh coordinates -z and an outward-facing +z.
    const actual = []
    await unpack(shop, false, (mesh) => {
      mesh.updateMatrixWorld(true)
      for (const face of [0, 1])
        visitFace(mesh, shop, face, ({ a, b, c }, mat) => {
          if (mat !== 'Lit' && mat !== 'Print') return
          if (
            Math.abs(b.x - a.x) > 0.002 ||
            Math.abs(c.x - a.x) > 0.002 ||
            Math.abs(b.z - a.z) < 0.5 ||
            Math.abs(b.y - a.y) > 0.002 ||
            c.y - a.y < (shop.name === 'goko' ? 2.38 : 0.98)
          )
            return
          actual.push({
            face,
            mat,
            x: a.x,
            y: -(a.z + b.z) / 2,
            z: (a.y + c.y) / 2,
            side: Math.sign(a.z - b.z),
            width: Math.abs(a.z - b.z),
            height: c.y - a.y,
          })
        })
    })
    const seen = new Set()
    for (let i = 0; i < front.count; i++) {
      const tag = front.getY(i)
      if (tag >= -3.5 || front.getX(i) !== sites.indexOf(shop)) continue
      assert.ok(Array.from({ length: 4 }, (_, j) => front.getY(i + j) === tag).every(Boolean))
      const a = new T.Vector3().fromBufferAttribute(position, i)
      const b = new T.Vector3().fromBufferAttribute(position, i + 1)
      const c = new T.Vector3().fromBufferAttribute(position, i + 2)
      const center = a.clone().lerp(c, 0.5)
      const matches = boards.filter((o) => {
        if (circuits[o.label] !== tag) return false
        const { l, r, width } = shop.faces[o.face]
        const axis = new T.Vector3(r[0] - l[0], 0, r[1] - l[1]).divideScalar(width)
        const local = center.clone().sub(new T.Vector3(l[0], shop.level, l[1]))
        const x = axis.dot(local)
        const out = new T.Vector3(-axis.z, 0, axis.x)
        const side = Math.sign(x - o.x)
        if (
          Math.abs(Math.abs(x - o.x) - 0.098) > 0.001 ||
          Math.abs(local.y - o.z) > 0.001 ||
          Math.abs(local.dot(out) + o.y) > 0.001
        )
          return false
        assert.ok(Math.abs(b.clone().sub(a).dot(out) + side * o.width) < 0.001)
        assert.ok(Math.abs(c.y - a.y - o.height) < 0.001)
        const print = layout.lettering.find((t) => t.label === o.label)
        assert.equal(print.source, shop.name)
        assert.ok(Math.abs(uv.getX(i) * layout.width - print.u - 0.5) < 0.001)
        assert.ok(Math.abs((1 - uv.getY(i + 2)) * layout.height - print.v - 0.5) < 0.001)
        assert.ok(uv.getY(i + 2) > uv.getY(i) && uv.getX(i + 1) > uv.getX(i))
        const near = actual.filter(
          (f) =>
            f.face === o.face &&
            Math.abs(f.x - x) < 0.002 &&
            f.side === side &&
            Math.abs(f.y - o.y) < 0.002 &&
            Math.abs(f.z - o.z) < 0.002,
        )
        assert.equal(near.length, 1, o.label)
        assert.equal(near[0].mat, o.label === 'japan' ? 'Print' : 'Lit')
        assert.ok(Math.abs(near[0].width - o.width + 0.05) < 0.002)
        assert.ok(Math.abs(near[0].height - o.height + 0.056) < 0.002)
        seen.add(boards.indexOf(o) + '/' + side)
        return true
      })
      assert.equal(matches.length, 1, String(tag))
      i += 3
    }
    assert.equal(seen.size, boards.length * 2)
  }
  assert.equal(
    Array.from({ length: front.count }, (_, i) => front.getY(i)).filter((y) => y < -3.5).length,
    22 * 4,
  )
})
test('立教通りの遠景は屋上看板の両脇を空け、隣の塔屋を本屋の3.487m奥に納める', async () => {
  const { scene } = harness(
    false,
    () => assert.fail('unexpected model request'),
    async () => new T.Texture(),
  )
  const { position, front } = scene.getObjectByName('street/distant').geometry.attributes
  const shop = site('rikkyo')
  const footprint = clockwise(buildings.find((b) => b.id.slice(5, 13) === shop.lot).p)
  assert.equal(shop.roof, 20)
  const roof = shellHeight(shop, footprint)
  assert.ok(Math.abs(roof - 17.106) < 0.0001)
  const cap = bookshopRoof(footprint[0], footprint[1])
  const top = []
  for (let i = 0; i < front.count; i++) {
    if (front.getX(i) !== sites.indexOf(shop) || front.getY(i) < -1) continue
    if (front.getY(i) < 17) {
      assert.ok(position.getY(i) <= roof + 0.0001)
      continue
    }
    const y = position.getY(i) - shop.level
    if (y > 19.6)
      assert.ok(cap.some(([x, z]) => Math.hypot(x - position.getX(i), z - position.getZ(i)) < 0.0001))
    const { l, r, width } = shop.faces[y < 19.6 ? 0 : 1]
    const x = position.getX(i) - l[0],
      z = position.getZ(i) - l[1]
    const c = (r[0] - l[0]) / width,
      s = (r[1] - l[1]) / width
    top.push([x * c + z * s, x * s - z * c, y])
  }
  // Recover both roof shapes from the compressed asset. The top flashing
  // rises slightly above the block, and the board has a separate metal rim.
  const board = [],
    block = []
  await unpack(shop, false, (mesh) => {
    mesh.updateMatrixWorld(true)
    for (const face of [0, 1])
      visitFace(mesh, shop, face, ({ a, b, c }, mat) => {
        for (const v of [a, b, c]) {
          if (!face && mat === 'Lit' && v.y > 17) board.push([v.x, -v.z, v.y])
          if (face && mat === 'Wall' && v.y > 19.5) block.push([v.x, -v.z, v.y])
        }
      })
  })
  assert.equal(top.length, 10)
  const close = ([x, d, h], points) =>
    points.some(([u, v, y]) => Math.hypot(x - u, d - v, h - y) < 0.002)
  for (const corner of top.slice(0, 4)) assert.ok(close(corner, board), String(corner))
  for (const [x, d, h] of top.slice(4)) {
    assert.ok(close([x, d, h - 0.057], block), String([x, d, h]))
  }
  for (const [x, d, h] of block) assert.ok(close([x, d, h + 0.057], top.slice(4)), String([x, d, h]))
})
test('C1bの遠景は左右のくぼみに沿い、カフェ側の常駐壁を二重に覆わない', () => {
  const { scene } = harness(
    false,
    () => assert.fail('unexpected model request'),
    async () => new T.Texture(),
  )
  const { index, attributes } = scene.getObjectByName('street/distant').geometry
  const { front, position } = attributes
  const shape = annexFront().map((p) => annexLocal(...p))
  const visits = new Array(shape.length - 1).fill(0)
  const backEast = annexLocal(...site('superhotel').faces.find((f) => f.edge === 1).r)
  for (let j = 0; j < index.count; j += 3) {
    const ids = [0, 1, 2].map((k) => index.getX(j + k))
    if (sites[front.getX(ids[0])].name !== 'superhotel' || front.getY(ids[0]) < -1) continue
    if (ids.every((i) => front.getY(i) >= annexCeiling - 0.001)) continue
    const pts = ids.map((i) => annexLocal(position.getX(i), position.getZ(i)))
    const has = ([a, b]) => pts.some(([x, z]) => Math.hypot(x - a, z - b) < 0.001)
    if (has(backEast)) continue // The projecting east elevation.
    const edge = shape.findIndex((p, i) => i + 1 < shape.length && has(p) && has(shape[i + 1]))
    assert.ok(edge >= 0, JSON.stringify(pts))
    visits[edge]++
  }
  assert.deepEqual(visits, Array(shape.length - 1).fill(2))
})
test('五光ビルは初回読込・再試行中も小町通りのつけ麺店と弦楽器店を覆わない', () => {
  const { scene } = harness(
    false,
    () => assert.fail('unexpected model request'),
    async () => new T.Texture(),
  )
  const { index, attributes } = scene.getObjectByName('street/distant').geometry
  const { front, position } = attributes
  const { level, roof, faces } = site('goko')
  const { l, r, width } = faces.find((f) => f.edge === 5)
  const dx = (r[0] - l[0]) / width
  const dz = (r[1] - l[1]) / width
  const spans = []
  for (let j = 0; j < index.count; j += 3) {
    const ids = [0, 1, 2].map((k) => index.getX(j + k))
    if (sites[front.getX(ids[0])].name !== 'goko') continue
    const x = ids.map((i) => position.getX(i) - l[0])
    const z = ids.map((i) => position.getZ(i) - l[1])
    if (x.some((q, k) => Math.abs(q * dz - z[k] * dx) > 0.001)) continue
    const u = x.map((q, k) => q * dx + z[k] * dz)
    const h = ids.map((i) => position.getY(i) - level)
    spans.push([Math.min(...u), Math.max(...u), Math.min(...h), Math.max(...h)])
  }
  // Four triangles. Every edge of a triangle stays in its strip, including
  // the diagonal. Check coverage above the shopfronts as well as the gap.
  const panel = (a, b, low) => [a, b, low, roof - level]
  const first = panel(0, width / 3, -0.2)
  const upper = panel(width / 3, width, 3.755)
  const mm = (rows) => rows.map((values) => values.map((v) => Math.round(v * 1000) || 0))
  assert.deepEqual(mm(spans), mm([first, first, upper, upper]))
})
test('距離切替、最大同時取得数と、移動後に遅れて到着したモデルの解放', async () => {
  for (const mobile of [false, true]) {
    const requested = [],
      disposed = []
    const { scene, cam, layer, frame } = harness(
      mobile,
      (s, _layout, _texture, signal) => new Promise((resolve) => requested.push({ s, resolve, signal })),
      async () => new T.Texture(),
    )
    const plane = scene.getObjectByName('street/distant')
    assert.ok(plane.castShadow)
    const paint = plane.geometry.attributes.front
    const index = plane.geometry.index
    const walls = Array.from(index.array).filter((i) => paint.getY(i) > -1)
    // Four extra strips at IT, three at West Park and one over the two Komachi Street shops,
    // nine around C1b, one billboard and three penthouse walls at Rikkyo.
    assert.equal(walls.length, 6 * (4 + 3 + 1 + 9 + 4 + sites.reduce((n, s) => n + s.faces.length, 0)))
    const perSite = new Map()
    for (const i of index.array)
      if (paint.getY(i) < -1) {
        const key = sites[paint.getX(i)].name
        perSite.set(key, (perSite.get(key) ?? 0) + 1)
      }
    // Projection budget (triangles, both profiles) by covered entrance.
    // Do not spend an unused building's allowance on another site.
    const limit = new Map([
      ['tower', 800],
      ['civic', 150],
      ['westpark', 180],
      ['rikkyo', 10], // Izumi end wall and cap
      ['superhotel', 90], // Projecting signs and two ceilings above the recessed thresholds
      ['goko', 180], // Nine sign boxes including the two mounting arms
    ])
    assert.deepEqual(new Set(perSite.keys()), new Set(limit.keys()))
    for (const [key, count] of perSite) assert.ok(count <= 3 * limit.get(key), key + ' ' + count / 3)
    const shader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>',
    }
    plane.material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.viewStates.value, layer.states)
    const far = shader.fragmentShader
    assert.match(far, /dFdx\(sheet.xy\).*dFdy\(sheet.xy\)[^]*?discard;[^]*?textureGrad\(plate,/)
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
    (signal) => new Promise((resolve) => images.push({ signal, resolve })),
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
  assert.ok(images[0].signal.aborted && !images[1].signal.aborted)
  images[1].resolve(newTexture)
  await settle()
  images[0].resolve(oldTexture)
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
    const polygon = [...reversed, ...infillBuildings].find((b) => b.id.slice(5, 13) === s.lot).p
    assert.deepEqual(facadeOutline(s.lot, clockwise(polygon))[s.edges[0]], s.origin)
  }
  const corner = reversed.find((b) => b.id.slice(5, 13) === site('family').lot)
  corner.p.push([0, 0])
  assert.throws(() => frontLayout(reversed), /6ab42d76/)
})
test('テナントごとの閉店と日跨ぎ。共用玄関、地階、上階の灯りは独立', () => {
  const at = (name, m) => tenantLights(new T.Vector4(), name, m).toArray()
  assert.equal(site('stretch').hoursSource, 'official')
  assert.equal(site('quick').hoursSource, 'official')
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

test('五差路で足を止めたら斑点は残らない。IT towerの待機中も柱とテラスの当たりを見せる', async () => {
  for (const mobile of [true, false]) {
    const { scene, layer, cam, frame } = harness(
      mobile,
      async () => {
        const root = new T.Group()
        return {
          scene: root,
          update() {},
          dispose() {
            root.removeFromParent()
          },
        }
      },
      async () => new T.Texture(),
    )
    const i = sites.indexOf(site('tower')),
      r = layer.rows[i]
    const { end } = frontRange(mobile, false, 'tower')
    const plane = scene.getObjectByName('street/distant'),
      pos = plane.geometry.attributes.position,
      tag = plane.geometry.attributes.front
    const props = [],
      hall = [],
      arcade = [],
      portal = sites.indexOf(site('westpark')),
      civic = site('civic'),
      k = sites.indexOf(civic)
    for (let j = 0; j < pos.count; j++)
      if (tag.getY(j) < -1) {
        const id = tag.getX(j)
        if (id === sites.indexOf(site('rikkyo'))) {
          const izumi = [pos.getX(j), pos.getZ(j)]
          assert.ok(izumiPortal.some(([x, z]) => Math.hypot(x - izumi[0], z - izumi[1]) < 0.001))
          const h = pos.getY(j) - sites[id].level
          assert.ok(Math.abs(h + 0.18) < 0.001 || Math.abs(h - 16.05) < 0.001)
          continue
        }
        // Sign boxes above Komachi-dori have their own placement test.
        if (id === sites.indexOf(site('goko')) || id === sites.indexOf(site('superhotel'))) continue
        assert.ok(id === i || id === k || id === portal)
        const points = id === i ? props : id === portal ? arcade : hall
        points.push([pos.getX(j), pos.getY(j) - sites[id].level, pos.getZ(j)])
      }
    const porch = arcade.map(([x, y, z]) => [...outfitterLocal(x, z), y])
    for (const u of [arcadeLeft, arcadeRight])
      for (const d of [0, arcadeDepth])
        assert.ok(porch.some(([s, t, h]) => Math.hypot(s - u, t - d, h - arcadeSoffit) < 0.001))
    for (const [u, d, w, len, height] of porchPiers) {
      const corners = porch.filter(
        ([s, t, y]) =>
          Math.abs(s - u) <= w * 0.5 + 0.001 &&
          Math.abs(t - d) <= len * 0.5 + 0.001 &&
          Math.abs(y - height) < 0.001,
      )
      for (const sign of [1, -1])
        for (const axis of [0, 1]) {
          const half = (axis === 0 ? w : len) * 0.5
          assert.ok(
            corners.some((p) => sign * (p[axis] - [u, d][axis]) > half * 0.88),
            `1b ${u} ${d}${axis}`,
          )
        }
      assert.ok(!street.clear(...atOutfitter(u, d), 0.012))
    }
    assert.ok(street.clear(...atOutfitter(7.91, 1.82), 0.42))
    const projections = civicProps((i) => civic.faces[i])
    assert.equal(projections.length, 7)
    for (const {
      center: [x, z],
      w,
      d,
      yaw,
      top,
      base,
      round,
    } of projections) {
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      for (const a of [-0.5, 0.5])
        for (const b of [-0.5, 0.5]) {
          const xx = round ? x + a * w * Math.SQRT1_2 : x + a * w * c - b * d * s
          const zz = round ? z + b * w * Math.SQRT1_2 : z - a * w * s - b * d * c
          assert.ok(
            hall.some(
              ([u, h, v]) =>
                Math.hypot(xx - u, zz - v) < (round ? 0.345 : 0.002) && Math.abs(h - top) < 0.003,
            ),
            '庁舎の庇と玄関',
          )
        }
      if (base < 1.85) assert.ok(!street.clear(x, z, 0.01))
    }
    assert.equal(towerProps.length, 17)
    for (const {
      kind,
      center: [x, z],
      yaw,
    } of towerProps) {
      if (kind === 'pillar') {
        const c = Math.cos(yaw),
          s = Math.sin(yaw)
        for (const [width, depth, offset, top] of [
          [0.838, 0.987, 0, 0.136],
          [0.832, 0.923, -0.024, 6.797],
        ]) {
          for (const a of [-0.5, 0.5])
            for (const b of [-0.5, 0.5]) {
              const xx = x + c * width * a - s * (depth * b + offset),
                zz = z - s * width * a - c * (depth * b + offset)
              assert.ok(
                props.some(
                  ([u, h, v]) => Math.hypot(u - xx, v - zz) < 0.002 && Math.abs(h - top) < 0.002,
                ),
              )
              assert.ok(!street.clear(xx, zz, 0.005))
            }
        }
      }
      const ceiling = kind === 'pillar' ? 6.797 : kind === 'chair' ? 0.832 : 0.757
      assert.ok(
        props.some(([u, h, v]) => Math.hypot(x - u, z - v) < 0.67 && Math.abs(h - ceiling) < 0.01),
        kind,
      )
    }
    const f = r.site.faces[0]
    const { l, r: right } = f
    // The ground floor is wider than the overhang. UVs on the upper
    // strip must still cross the same metre marks on the lower glass.
    const first = Array.from(tag.array).findIndex((v, k) => k % 2 === 0 && v === i) / 2
    assert.ok(first >= 0)
    const uv = plane.geometry.attributes.uv
    const px = (j) => (uv.getX(first + j) * width - f.u - 0.5) / (f.w - 1)
    const distance = (a, b) =>
      Math.hypot(pos.getX(first + a) - pos.getX(first + b), pos.getZ(first + a) - pos.getZ(first + b))
    assert.ok(Math.abs(px(4)) < 1e-5 && Math.abs(px(5) - 1) < 1e-5)
    assert.ok(px(0) > 0.11 && px(1) < 0.91)
    assert.ok(Math.abs((px(1) - px(0)) * distance(4, 5) - distance(0, 1)) < 0.001)
    assert.equal(uv.getY(first), uv.getY(first + 6))
    function step(d) {
      cam.position.set(
        (l[0] + right[0]) / 2 + d * Math.sin(r.site.yaw),
        1.61,
        (l[1] + right[1]) / 2 + d * Math.cos(r.site.yaw),
      )
      frame()
      assert.ok(Math.abs(r.distance - d) < 0.01)
      return layer.states[i].x
    }
    for (let j = 0; j < 40; j++) {
      step(39.3)
      await settle()
    }
    assert.equal(layer.states[i].x, 1)
    assert.equal(step(end - 1), 1)
    assert.ok(step(end + 0.1) < 1 && layer.states[i].x > 0)
    for (let j = 0; j < 11; j++) step(end - 0.8)
    assert.equal(layer.states[i].x, 0)
    assert.ok(step(end - 4.1) > 0 && layer.states[i].x < 1)
    for (let j = 0; j < 11; j++) step(end - 3.5)
    assert.equal(layer.states[i].x, 1)
  }
})

test('五差路の映り込みには窓の向こうの建物を使い、真横の同じ歩道の壁を優先しない', () => {
  const faces = (name) =>
    reflected(site(name), layout).map(({ face, level, score }) => {
      const side = layout.sites.find((s) => s.faces.includes(face))
      assert.equal(level, side.level)
      assert.ok(!face.tier && score > 0 && side.name !== name)
      return side.name
    })
  assert.ok(faces('wics').includes('tower'))
  assert.ok(faces('tower').includes('wics'))
  assert.ok(faces('sugiyama').includes('sumitomo'))
  // The long shop window now sees the two nearest façades across Azalea
  // Street. The short return still sees SMBC without that new frontage.
  assert.deepEqual(faces('azalea').sort(), ['bank', 'bic'])
  assert.ok(faces('bic').includes('azalea'))
  const previous = { ...layout, sites: layout.sites.filter((s) => s.name !== 'bic') }
  assert.ok(
    reflected(site('azalea'), previous).some(({ face }) => site('sumitomo').faces.includes(face)),
  )
  assert.ok(faces('sumitomo').includes('azalea'))
  for (const name of corners) assert.ok(faces(name).length <= 2)
})

import { tracked, onReturn, AssetError, retrySeconds } from '../src/shops/transfer.ts'
test('低速回線とバックグラウンド復帰。進捗中のGLB・遠景をやり直さず停止時だけ中断', async (t) => {
  let clock = 1000
  t.mock.method(performance, 'now', () => clock)
  t.mock.method(console, 'warn', () => {})
  const images = [],
    looks = []
  const { cam, frame } = harness(
    true,
    (site, layout, tex, signal, touch) =>
      new Promise((resolve) => looks.push({ site, signal, touch, resolve })),
    (signal, touch) => new Promise((resolve) => images.push({ signal, touch, resolve })),
  )
  setPose('kogumaya', cam)
  frame()
  const initial = [looks[0], images[0]]
  for (let k = 0; k < 5; k++) {
    clock += 24000
    frame()
    for (const a of initial) {
      assert.equal(a.signal.aborted, false)
      a.touch()
    }
  }
  assert.equal(looks.length, 1)
  assert.equal(images.length, 1)
  clock += 25001
  frame()
  for (const a of initial) assert.equal(a.signal.aborted, true)
  assert.equal(images.length, 2)
  const old = globalThis.document
  const page = new EventTarget()
  const request = new AbortController()
  let events = 0
  try {
    globalThis.document = page
    const stop = onReturn(request.signal, () => events++)
    page.hidden = true
    page.dispatchEvent(new Event('visibilitychange'))
    assert.equal(events, 0)
    page.hidden = false
    page.dispatchEvent(new Event('visibilitychange'))
    assert.equal(events, 1)
    request.abort()
    page.dispatchEvent(new Event('visibilitychange'))
    stop()
    assert.equal(events, 1)
  } finally {
    if (old === undefined) delete globalThis.document
    else globalThis.document = old
  }
  const stream = new ReadableStream({
    start(c) {
      c.enqueue(Uint8Array.from([12, 8]))
      c.enqueue(new Uint8Array(0))
      c.enqueue(Uint8Array.from([64, 9]))
      c.close()
    },
  })
  let beats = 0
  const res = tracked(new Response(stream, { headers: { 'Content-Type': 'image/webp' } }), () => beats++)
  const blob = await res.blob()
  assert.equal(blob.type, 'image/webp')
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer())], [12, 8, 64, 9])
  assert.equal(beats, 3)
  assert.equal(stream.locked, false)
})
test('転送元の切断・中断に追従してGLBのストリームを解放する', async () => {
  const aborted = new ReadableStream({
    pull(c) {
      c.error(new Error('lost connection'))
    },
  })
  await assert.rejects(tracked(new Response(aborted), () => {}).arrayBuffer(), /lost connection/)
  assert.equal(aborted.locked, false)
  let cause
  const source = new ReadableStream({
    cancel(reason) {
      cause = reason
    },
  })
  const res = tracked(new Response(source), () => {})
  const reader = res.body.getReader()
  const pending = reader.read()
  await reader.cancel('left area')
  assert.equal((await pending).done, true)
  assert.equal(cause, 'left area')
  assert.equal(source.locked, false)
  const empty = new Response(null)
  assert.equal(
    tracked(empty, () => {}),
    empty,
  )
})

test('通信断と復帰。初回のキャッシュ取得を妨げず、再取得の間隔に上限を設ける', async (t) => {
  t.mock.method(console, 'warn', () => {})
  for (const code of [403, 404, 429])
    assert.equal(retrySeconds(new AssetError('atlas', code), 25, 0), 90)
  for (const code of [408, 500, 502]) assert.equal(retrySeconds(new AssetError('GLB', code), 5, 0), 5)
  const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  const connection = { onLine: false }
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: connection })
  try {
    let sheet = 0,
      looks = 0
    const { cam, frame, layer } = harness(
      true,
      async (site) => {
        if (site.name === 'donut' && ++looks <= 6) throw Error('offline')
        return { scene: new T.Group(), update() {}, dispose() {} }
      },
      async () => {
        if (++sheet <= 3) throw Error('offline')
        return new T.Texture()
      },
    )
    const row = layer.rows.find((r) => r.site.name === 'donut')
    setPose('glaze', cam)
    frame()
    await settle()
    assert.equal(row.retry, 5)
    for (let i = 0; i < 3; i++) {
      frame(100)
      await settle()
    }
    assert.deepEqual([looks, sheet], [1, 1])
    connection.onLine = true
    frame()
    await settle()
    assert.deepEqual([looks, sheet], [2, 2])
    let elapsed = 0
    for (const delay of [10, 20, 40, 80, 90]) {
      assert.equal(row.retry, delay)
      const count = looks
      frame(delay - 0.5)
      await settle()
      assert.equal(looks, count)
      frame(0.5)
      await settle()
      assert.equal(looks, count + 1)
      elapsed += delay
      assert.equal(sheet, elapsed < 50 ? 2 : elapsed < 160 ? 3 : 4)
    }
    assert.equal(row.status, 'ready')
    assert.equal(row.failures, 0)
    assert.equal(layer.texture.loaded.value, 1)
  } finally {
    if (before) Object.defineProperty(globalThis, 'navigator', before)
    else delete globalThis.navigator
  }
})

test('本文を分割して読めない環境では、応答後の残り時間を確保して延々待つのを防ぐ', async (t) => {
  let clock = 1000
  t.mock.method(performance, 'now', () => clock)
  t.mock.method(console, 'warn', () => {})
  const initial = []
  const wait = (signal, touch) => {
    initial.push(signal)
    const blob = new Response(null)
    assert.equal(tracked(blob, touch), blob)
    return new Promise(() => {})
  }
  const { cam, frame } = harness(true, (s, l, texture, signal, touch) => wait(signal, touch), wait)
  setPose('glaze', cam)
  frame()
  assert.equal(initial.length, 2)
  clock += 99999
  frame()
  assert.deepEqual(
    initial.map((s) => s.aborted),
    [false, false],
  )
  clock += 2
  frame()
  assert.ok(initial[0].aborted && initial[1].aborted)
})

test('遠景の色を52棟の各面から引き継ぎ、角を曲がっても距離に沿って立体の素材が見える', async () => {
  for (const mobile of [true, false]) {
    const { scene, layer, cam, frame } = harness(
      mobile,
      async () => ({
        scene: new T.Group(),
        dispose() {},
        update() {},
      }),
      async () => new T.Texture(),
    )
    const attrs = scene.getObjectByName('street/distant').geometry.attributes
    for (const [index, s] of sites.entries()) {
      const rects = layer.texture.sheets.get(s.name)
      let count = 0
      for (let j = 0; j < attrs.front.count; j++) {
        if (attrs.front.getX(j) !== index || attrs.front.getY(j) < -1) continue
        const [x, z, dx, dz, bottom, top, inverse, hScale, u, v, du, dv] = rects.subarray(
          count * 12,
          count * 12 + 12,
        )
        const near = (l, r) =>
          assert.ok(Math.abs(l - r) < 0.0001, s.name + ' face ' + count + ' ' + [l, r])
        near(hScale * (top - bottom), 1)
        near(inverse * (dx * dx + dz * dz), 1)
        for (let k = 0; k < 4; k++) {
          const right = k % 2,
            high = +(k > 1)
          near(attrs.position.getX(j + k), x + right * dx)
          near(attrs.position.getY(j + k), high ? top : bottom)
          near(attrs.position.getZ(j + k), z + right * dz)
          near(attrs.uv.getX(j + k), u + du * right)
          near(attrs.uv.getY(j + k), v + dv * high)
        }
        count++
        j += 3
      }
      assert.ok(count >= s.faces.length)
      assert.ok(rects.slice(count * 12).every((v) => v === 0))
    }
    await settle()
    assert.equal(layer.texture.loaded.value, 1)
    assert.equal(layer.texture.develop.value, 0)
    frame(0.05)
    assert.ok(layer.texture.develop.value > 0 && layer.texture.develop.value < 0.09)
    for (let j = 0; j < 16; j++) frame(0.05)
    assert.equal(layer.texture.develop.value, 1)
    const bank = layer.rows.find((r) => r.site.name === 'sumitomo')
    const { full, end } = frontRange(mobile, false, bank.site.name)
    const visit = (d) => {
      const [x, z] = bank.site.faces[0].l
      cam.position.set(x - 0.383 * d, 1.61, z + 0.924 * d)
      frame(0.05)
    }
    for (let j = 0; j < 60; j++) {
      visit(end - 4)
      await settle()
    }
    assert.equal(bank.status, 'ready')
    const fade = []
    for (let d = end; d > full - 2; d -= 0.12) {
      visit(d)
      fade.push(bank.detail)
    }
    assert.equal(fade[0], 0)
    assert.equal(fade.at(-1), 1)
    assert.ok(fade.every((v, j) => !j || (v >= fade[j - 1] && v - fade[j - 1] < 0.014)))
    visit(full + 7)
    const held = bank.detail
    assert.ok(held > 0.35 && held < 0.75)
    for (let j = 0; j < 24; j++) frame(0.05)
    assert.equal(bank.detail, held)
    visit(end + 20)
    assert.equal(bank.arrival, 0)
    assert.equal(bank.status, 'outside')
  }
})
