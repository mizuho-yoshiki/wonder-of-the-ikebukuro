import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { streetBundle } from '../tools/street-materials.mjs'
import { studioModel, studioResources } from '../src/shops/studioAsset.ts'
import { fileFor } from './fronts.check.mjs'

const bank = streetBundle(fileFor('bank'))
const family = streetBundle(fileFor('family'))
const root = 'https://shop.invalid/assets/'

// Use the real packaged GLBs, GLTFLoader and texture transforms. Only
// substitute pixels for the browser's JPEG/WebP decoder.
function browser(t, { transfer, decode, beforeRead } = {}) {
  const requests = []
  const images = []
  const sizes = new Map([...bank.files].map(([name, bytes]) => [bytes.length, name.split('-')[1]]))
  const fetch = globalThis.fetch
  globalThis.self = globalThis
  globalThis.createImageBitmap = async (blob, options) => {
    assert.equal(options.colorSpaceConversion, 'none')
    assert.equal(options.premultiplyAlpha, 'none')
    const name = sizes.get(blob.size) ?? 'sign'
    await decode?.(name)
    const image = {
      name,
      closed: 0,
      close() {
        this.closed++
      },
    }
    images.push(image)
    return image
  }
  t.after(() => {
    delete globalThis.createImageBitmap
    delete globalThis.self
  })
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (String(url).startsWith('blob:')) {
      if (beforeRead) await beforeRead(String(url))
      return fetch(url, options)
    }
    const name = String(url).split('/').pop()
    if (name.endsWith('.glb')) return new Response(name.startsWith('f_bank') ? bank.model : family.model)
    const data = bank.files.get(name)
    assert.ok(data)
    requests.push({ name, signal: options.signal })
    await transfer?.(options.signal)
    return new Response(data, { headers: { 'Content-Type': 'image/jpeg' } })
  })
  const load = async (name, controller = new AbortController(), progress, origin = root) => {
    const scene = await studioModel(origin + 'f_' + name + '-m2-hash.glb', controller.signal, progress)
    const { materials, dispose } = studioResources(scene)
    const maps = {}
    for (const m of materials) if (m.map) maps[m.map.image.name] = m.map
    return { ...maps, dispose }
  }
  return { images, requests, load }
}

test('隣接棟で木と布の取得・復号・GPU用ソースを共有し、看板とUVは棟別に保つ', async (t) => {
  const { images, requests, load } = browser(t)
  const [a, b] = await Promise.all([load('bank'), load('family')])
  assert.equal(requests.length, 2)
  assert.equal(images.length, 4)
  assert.notEqual(a.sign.image, b.sign.image)
  for (const key of ['grain', 'twill']) {
    assert.notEqual(a[key], b[key])
    assert.equal(a[key].source, b[key].source)
    assert.notDeepEqual(a[key].offset, b[key].offset)
    assert.equal(a[key].colorSpace, T.SRGBColorSpace)
    assert.equal(a[key].minFilter, T.LinearMipmapLinearFilter)
    assert.equal(a[key].flipY, false)
    assert.equal(a[key].wrapS, T.RepeatWrapping)
  }
  const version = b.grain.source.version
  const released = t.mock.fn()
  a.grain.addEventListener('dispose', released)
  a.dispose()
  a.dispose()
  assert.equal(released.mock.callCount(), 1)
  assert.equal(a.sign.image.closed, 1)
  assert.equal(b.sign.image.closed, 0)
  assert.equal(b.grain.image.closed, 0)
  const c = await load('bank')
  assert.equal(requests.length, 2)
  assert.equal(c.grain.source, b.grain.source)
  assert.equal(c.grain.source.version, version)
  c.dispose()
  b.dispose()
  await Promise.resolve()
  assert.ok(images.every((i) => i.closed === 1))
  const d = await load('bank')
  assert.equal(requests.length, 4)
  assert.notEqual(d.grain.source, a.grain.source)
  d.dispose()
})

test('通信中の一棟だけを取り消しても他棟は進捗を受け取る。全棟を取り消せば通信を止める', async (t) => {
  let gate = Promise.withResolvers()
  const { requests, load } = browser(t, { transfer: () => gate.promise })
  const ctrl = new AbortController()
  const first = load('bank', ctrl)
  const progress = t.mock.fn()
  const second = load('family', undefined, progress)
  await new Promise(setImmediate)
  assert.equal(requests.length, 2)
  ctrl.abort()
  await assert.rejects(first, { name: 'AbortError' })
  assert.ok(requests.every((r) => !r.signal.aborted))
  const before = progress.mock.callCount()
  gate.resolve()
  const other = await second
  assert.ok(progress.mock.callCount() >= before + 4)
  other.dispose()
  gate = Promise.withResolvers()
  const last = new AbortController()
  const future = load('bank', last)
  await new Promise(setImmediate)
  last.abort()
  await assert.rejects(future, { name: 'AbortError' })
  assert.equal(requests.length, 4)
  assert.ok(requests.every((r) => r.signal.aborted))
  gate.resolve()
})

test('復号に失敗した棟では残りの画像も一度だけ閉じ、再訪で取得し直す', async (t) => {
  let failing = true
  const { images, requests, load } = browser(t, {
    decode: (name) => {
      if (failing && name === 'grain') throw Error('damaged JPEG')
    },
  })
  t.mock.method(console, 'error', () => {})
  const created = t.mock.method(URL, 'createObjectURL')
  const revoked = t.mock.method(URL, 'revokeObjectURL')
  await assert.rejects(load('bank'), /damaged JPEG/)
  assert.equal(images.length, 2)
  assert.ok(images.every((i) => i.closed === 1))
  assert.equal(created.mock.callCount(), revoked.mock.callCount())
  failing = false
  const loaded = await load('bank')
  assert.equal(requests.length, 4)
  loaded.dispose()
})

test('配信元が異なる場合は同じファイル名でも共有しない', async (t) => {
  const { requests, load } = browser(t)
  const a = await load('bank')
  const b = await load('family', undefined, undefined, 'https://other.invalid/assets/')
  assert.equal(requests.length, 4)
  assert.notEqual(a.twill.source, b.twill.source)
  b.dispose()
  a.dispose()
})

test('復号中の最終棟を中断した後の画像は、再訪した棟に渡さず一度だけ閉じる', async (t) => {
  const started = Promise.withResolvers()
  const gate = Promise.withResolvers()
  let hold = true
  const { images, requests, load } = browser(t, {
    decode: (name) => {
      if (name !== 'grain' || !hold) return
      started.resolve()
      return gate.promise
    },
  })
  const ctrl = new AbortController()
  const stale = load('bank', ctrl)
  await started.promise
  ctrl.abort()
  hold = false
  const current = await load('family')
  assert.equal(requests.length, 4)
  gate.resolve()
  await assert.rejects(stale, { name: 'AbortError' })
  assert.equal(images.filter((i) => i.closed === 1).length, 3)
  assert.equal(current.grain.image.closed, 0)
  current.dispose()
  assert.ok(images.every((i) => i.closed === 1))
})

test('先の棟が他の画像を待っている間でも次の棟が復号をやり直せる', async (t) => {
  const waiting = Promise.withResolvers()
  const failed = Promise.withResolvers()
  let first = true
  let sign = true
  const { load, requests, images } = browser(t, {
    decode: (name) => {
      if (first && name === 'grain') {
        first = false
        failed.resolve()
        throw Error('temporary')
      }
      if (sign && name === 'sign') {
        sign = false
        return waiting.promise
      }
    },
  })
  t.mock.method(console, 'error', () => {})
  const initial = assert.rejects(load('bank'), /temporary/)
  await failed.promise
  await new Promise(setImmediate)
  try {
    const next = await load('family')
    assert.equal(next.grain.image.closed, 0)
    assert.equal(requests.length, 2)
    next.dispose()
  } finally {
    waiting.resolve()
    await initial
  }
  assert.ok(images.every((i) => i.closed === 1))
})

test('閉じた棟の画像をブラウザがまだ開いていなくても、解放時に復号を壊さない', async (t) => {
  // WebKit may start reading the blob one task later than GLTFLoader.
  // Suspend exactly that handoff for one JPEG, before fetch opens the URL.
  const pause = Promise.withResolvers(),
    reading = Promise.withResolvers()
  const create = URL.createObjectURL,
    jpg = new Set()
  const created = t.mock.method(URL, 'createObjectURL', (blob) => {
    const url = create(blob)
    if (blob.type === 'image/jpeg') jpg.add(url)
    return url
  })
  const revoked = t.mock.method(URL, 'revokeObjectURL')
  const consoleError = t.mock.method(console, 'error', () => {})
  let first = true
  const { images, requests, load } = browser(t, {
    beforeRead(url) {
      if (!first || !jpg.has(url)) return
      first = false
      reading.resolve(url)
      return pause.promise
    },
  })
  const ctl = new AbortController()
  const previous = load('bank', ctl)
  const held = await reading.promise
  ctl.abort()
  const early = revoked.mock.calls.some((c) => c.arguments[0] === held)
  const current = await load('family')
  pause.resolve()
  await assert.rejects(previous, { name: 'AbortError' })
  assert.equal(requests.length, 4)
  assert.equal(current.twill.image.closed, 0)
  current.dispose()
  assert.equal(early, false, 'JPEG URL was revoked before WebKit could read it')
  assert.equal(consoleError.mock.callCount(), 0)
  assert.equal(revoked.mock.calls.filter((c) => c.arguments[0] === held).length, 1)
  assert.equal(created.mock.callCount(), revoked.mock.callCount())
  assert.ok(images.every((i) => i.closed === 1))
})

test('最後の店舗が離れても復号が停止したままなら旧URLを回収し、遅れて完了しても二重に解放しない', async (t) => {
  const started = Promise.withResolvers(),
    resume = Promise.withResolvers()
  const { images, load } = browser(t, {
    decode(name) {
      if (name === 'grain') {
        started.resolve()
        return resume.promise
      }
    },
  })
  const created = t.mock.method(URL, 'createObjectURL')
  const revoked = t.mock.method(URL, 'revokeObjectURL')
  const controller = new AbortController()
  const stale = load('bank', controller)
  await started.promise
  await new Promise(setImmediate)
  t.mock.timers.enable({ apis: ['setTimeout'] })
  controller.abort()
  const grain = created.mock.calls.find(
    (c) => c.arguments[0].size === [...bank.files].find(([n]) => n.startsWith('shop-grain'))[1].length,
  ).result
  const calls = () => revoked.mock.calls.filter((c) => c.arguments[0] === grain).length
  try {
    t.mock.timers.tick(119999)
    assert.equal(calls(), 0)
    t.mock.timers.tick(1)
    assert.equal(calls(), 1)
  } finally {
    resume.resolve()
    await assert.rejects(stale, { name: 'AbortError' })
  }
  assert.equal(calls(), 1)
  assert.ok(images.every((i) => i.closed === 1))
})
