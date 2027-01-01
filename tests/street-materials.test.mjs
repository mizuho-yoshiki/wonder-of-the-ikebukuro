// Compare the decoded attribute/index bytes and embedded artwork, including unchanged sign faces.
// The runtime entry still loads from the ordinary GLTFLoader, verified independently in a browser.
import test from 'node:test'
import { MeshoptDecoder as newer } from 'meshoptimizer-street/decoder'
import { MeshoptDecoder as shipped } from 'three/addons/libs/meshopt_decoder.module.js'
await Promise.all([newer.ready, shipped.ready])
import assert from 'node:assert/strict'
import { sharedSurfaces, streetBundle, validSurface } from '../tools/street-materials.mjs'
import { fileFor, layout, unpack } from './fronts.check.mjs'

function inspect(bytes, files = new Map()) {
  assert.equal(bytes.readUInt32LE(8), bytes.length)
  const end = 20 + bytes.readUInt32LE(12)
  const data = JSON.parse(bytes.toString('utf8', 20, end))
  const body = bytes.subarray(end + 8)
  assert.ok(data.buffers[0].byteLength <= body.length && body.length - data.buffers[0].byteLength < 4)
  function read(view) {
    assert.equal(view.buffer, 0)
    const start = view.byteOffset ?? 0
    const value = body.subarray(start, start + view.byteLength)
    assert.equal(value.length, view.byteLength)
    return value
  }
  const maps = data.images.map((v) => {
    assert.notEqual(v.uri === undefined, v.bufferView === undefined)
    if (v.uri === undefined) return read(data.bufferViews[v.bufferView])
    assert.ok(files.has(v.uri))
    assert.ok(validSurface(v.uri, files.get(v.uri)))
    return files.get(v.uri)
  })
  const khr = 'KHR_meshopt_compression',
    ext = 'EXT_meshopt_compression'
  const publicBuild = data.extensionsRequired.includes(khr)
  const type = publicBuild ? khr : ext
  assert.ok(data.extensionsUsed.includes(type))
  const bad = publicBuild ? ext : khr
  assert.ok(!data.extensionsUsed.includes(bad) && !data.extensionsRequired.includes(bad))
  for (const b of data.buffers) assert.ok(!b.extensions?.[bad])
  const decoder = publicBuild ? newer : shipped
  const streams = data.bufferViews
    .filter((v) => v.buffer !== 0)
    .map((v) => {
      const p = v.extensions[type]
      assert.ok(p && !v.extensions[bad])
      assert.equal(p.byteStride * p.count, v.byteLength)
      const decoded = new Uint8Array(v.byteLength)
      const codec = p.mode === 'ATTRIBUTES' && read(p)[0] === 0xa0 ? shipped : decoder
      codec.decodeGltfBuffer(decoded, p.count, p.byteStride, read(p), p.mode, p.filter)
      return { decoded, filter: p.filter, mode: p.mode, stride: p.byteStride, count: p.count }
    })
  const refs = data.accessors.map((a) => {
    const { bufferView, ...rest } = a
    return {
      ...rest,
      index: data.bufferViews.filter((v) => v.buffer !== 0).indexOf(data.bufferViews[bufferView]),
    }
  })
  return {
    maps,
    streams,
    refs,
    materials: data.materials,
    textures: data.textures,
    meshes: data.meshes,
    nodes: data.nodes,
  }
}

test('街路52棟の配信形で全画像と圧縮データを照合。看板や地形を変えず、素材を先読みしない', async () => {
  let before = 0,
    after = 0
  const shipped = new Map()
  for (const site of layout.sites) {
    const raw = fileFor(site.name)
    const { model, files } = streetBundle(raw)
    for (const [name, bytes] of files) {
      if (shipped.has(name)) assert.deepEqual(bytes, shipped.get(name))
      shipped.set(name, bytes)
    }
    before += raw.length
    after += model.length
    assert.deepEqual(inspect(model, files), inspect(raw), site.name)
    const { scene, dispose } = await unpack(site, false, undefined, model)
    assert.ok(scene.children.length > 0)
    dispose()
  }
  assert.deepEqual([...shipped.keys()].sort(), [...sharedSurfaces].sort())
  after += [...shipped.values()].reduce((sum, k) => sum + k.length, 0)
  assert.ok(before - after > 2000000)
})
test('店固有の木目は同名でも共通化しない。未登録の外部参照・欠損画像は配信しない', () => {
  const source = fileFor('bank')
  const { files, model } = streetBundle(source)
  const name = sharedSurfaces.find((k) => k.includes('grain'))
  const image = files.get(name)
  assert.ok(image)
  assert.ok(!validSurface('wood.jpg', image))
  assert.ok(!validSurface(name, image.subarray(2)))
  const copy = Buffer.from(source)
  const pos = copy.indexOf(image)
  assert.ok(pos > 0)
  copy[pos + 71] ^= 1
  const single = streetBundle(copy)
  assert.equal(single.files.has(name), false)
  assert.deepEqual(inspect(single.model, single.files), inspect(copy))
  assert.throws(() => streetBundle(source.subarray(0, -4)), /街路GLB/)
  assert.throws(() => streetBundle(model), /街路GLB/)
})

import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { writeRouting } from '../tools/bundle.mjs'
import { facadeImages, studioModel } from '../src/shops/studioAsset.ts'

test('棟別の画像通信を中断でき、同時表示の別棟は両素材の進捗を受け取る', async (t) => {
  const { model, files } = streetBundle(fileFor('bank'))
  const body = model.buffer.slice(model.byteOffset, model.byteOffset + model.byteLength)
  const base = 'https://game.invalid/west/1/assets/f_bank-m2-abcde.glb'
  const urls = []
  let progress = 0,
    stops = 0
  t.mock.method(globalThis, 'fetch', async (url, { signal }) => {
    const name = String(url).split('/').at(-1)
    assert.ok(files.has(name))
    assert.equal(String(url), 'https://game.invalid/west/1/assets/' + name)
    urls.push(name)
    if (urls.length <= 2)
      return new Promise((resolve, reject) =>
        signal.addEventListener(
          'abort',
          () => {
            stops++
            reject(signal.reason)
          },
          { once: true },
        ),
      )
    const bytes = files.get(name)
    return new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(bytes.slice(0, 8))
          controller.enqueue(bytes.slice(8))
          controller.close()
        },
      }),
      { headers: { 'Content-Type': 'image/jpeg' } },
    )
  })
  const first = new AbortController()
  const second = new AbortController()
  const cancelled = facadeImages(base, body, first.signal)
  const loaded = facadeImages(base, body, second.signal, () => progress++)
  first.abort()
  await assert.rejects(cancelled, { name: 'AbortError' })
  assert.equal(stops, 2)
  const objects = await loaded
  assert.equal(progress, 6)
  assert.deepEqual([...objects.keys()].sort(), [...sharedSurfaces].sort())
  objects.forEach((v) => {
    assert.ok(v.startsWith('blob:'))
    URL.revokeObjectURL(v)
  })
  assert.equal(urls.length, 4)
  assert.equal((await facadeImages(base.replace('-m2', ''), body, second.signal)).size, 0)
  assert.equal(urls.length, 4)
})

test('街路の共通画像が欠けたら棟を成立させず、再訪では再取得。2枚とも失敗経路で解放する', async (t) => {
  const { model, files } = streetBundle(fileFor('bank'))
  const root = 'https://game.invalid/assets/'
  const base = root + 'f_bank-m2-xy3.glb'
  const ctrl = new AbortController()
  let missing = true
  const created = t.mock.method(URL, 'createObjectURL')
  const done = t.mock.method(URL, 'revokeObjectURL')
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (String(url) === base) return new Response(model)
    const name = String(url).slice(root.length)
    if (missing && name === sharedSurfaces[0]) return new Response(null, { status: 404 })
    return new Response(files.get(name), { headers: { 'Content-Type': 'image/jpeg' } })
  })
  await assert.rejects(studioModel(base, ctrl.signal), { status: 404 })
  assert.equal(created.mock.callCount(), 0)
  missing = false
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  t.mock.method(GLTFLoader.prototype, 'parseAsync', async function () {
    assert.ok(sharedSurfaces.every((name) => this.manager.resolveURL(name).startsWith('blob:')))
    assert.equal(this.manager.resolveURL('blob:x'), 'blob:x')
    throw Error('decode')
  })
  await assert.rejects(studioModel(base, ctrl.signal), /decode/)
  assert.equal(created.mock.callCount(), 2)
  assert.deepEqual(
    done.mock.calls.map((c) => c.arguments[0]),
    created.mock.calls.map((c) => c.result),
  )
})

test('長期キャッシュは内容ハッシュが一致する木・布の2枚のみ', () => {
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8'))
  assert.deepEqual(
    headers
      .filter((row) => row.headers.some((h) => h.value.includes('immutable')))
      .map((row) => row.source)
      .sort(),
    sharedSurfaces.map((name) => '/assets/' + name).sort(),
  )
})

test('共通画像の相対参照は現在のページを基準にモデルの隣へ解決する', async (t) => {
  const { model, files } = streetBundle(fileFor('bank'))
  const body = model.buffer.slice(model.byteOffset, model.byteOffset + model.byteLength)
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document')
  Object.defineProperty(globalThis, 'document', {
    value: { baseURI: 'https://game.invalid/west/walk/' },
    configurable: true,
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'document', original)
    else delete globalThis.document
  })
  const seen = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    seen.push(url.href)
    return new Response(files.get(url.pathname.split('/').at(-1)))
  })
  for (const [path, suffix] of [
    ['/assets/', ''],
    ['../assets/', '?v=3'],
    ['./', '#bank'],
    ['/assets/', '?v=3#bank'],
  ]) {
    const urls = await facadeImages(
      path + 'f_bank-m2-xy3.glb' + suffix,
      body,
      new AbortController().signal,
    )
    urls.forEach((v) => URL.revokeObjectURL(v))
    assert.deepEqual(
      seen.splice(0).sort(),
      sharedSurfaces.map((k) => new URL(path + k, document.baseURI).href).sort(),
    )
  }
})

test('GLBのヘッダー・チャンク境界の不整合や途中切断では共通画像を取りに行かない', async (t) => {
  const { model } = streetBundle(fileFor('bank'))
  const url = 'https://game.invalid/assets/f_bank-m2-xy3.glb?v=3'
  const signal = new AbortController().signal
  const fetch = t.mock.method(globalThis, 'fetch', async () => assert.fail('unexpected texture request'))
  const pristine = Uint8Array.from(model).buffer
  const bin = 20 + new DataView(pristine).getUint32(12, true)
  for (const at of [0, 4, 8, 12, 16, bin, bin + 4]) {
    const body = pristine.slice(0)
    new DataView(body).setUint32(at, 0xffffffff, true)
    await assert.rejects(facadeImages(url, body, signal), /Invalid street GLB/)
  }
  for (const size of [0, 16, 28, pristine.byteLength - 4])
    await assert.rejects(facadeImages(url, pristine.slice(0, size), signal), /Invalid street GLB/)
  assert.equal(fetch.mock.callCount(), 0)
})

test('事前ビルドされたconfig.jsonでも木と布だけを長期保存し、更新判定を妨げない', async (t) => {
  const output = mkdtempSync(join(tmpdir(), 'street-routing-'))
  t.after(() => rmSync(output, { recursive: true, force: true }))
  await writeRouting(output)
  const { version, routes } = JSON.parse(readFileSync(join(output, 'config.json'), 'utf8'))
  assert.equal(version, 3)
  const cache = (url) =>
    routes
      .filter((row) => row.src && row.headers && new RegExp(row.src).test(url))
      .map((row) => {
        assert.equal(row.continue, true)
        return row.headers['Cache-Control']
      })
  for (const file of sharedSurfaces) {
    const url = '/assets/' + file
    assert.deepEqual(cache(url), ['public, max-age=31536000, immutable'])
    for (const stale of [url + '-old', url.replace('.jpg', '_jpg'), url.replace('shop-', 'shop-v2-')])
      assert.deepEqual(cache(stale), [])
  }
  for (const s of ['/', '/index.html', '/version.json', '/city.json'])
    assert.deepEqual(cache(s), ['no-cache'])
})
