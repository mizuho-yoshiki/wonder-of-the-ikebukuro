// Keep editable street GLBs self-contained. On the web only, lift two
// byte-identical JPEGs into the cache shared by consecutive storefronts.
// Never externalise signs, author-supplied images, buffers, or arbitrary URLs.
import { createHash } from 'node:crypto'

import { MeshoptDecoder as decoder } from 'meshoptimizer-street/decoder'
import { MeshoptEncoder as encoder } from 'meshoptimizer-street/encoder'
import { MeshoptDecoder as shipped } from 'three/addons/libs/meshopt_decoder.module.js'
await Promise.all([decoder.ready, encoder.ready, shipped.ready])
const surfaces = {
  grain: '6af83764c1660b70144e54194e3617f5e8955b23d224ea5b5200a6bf5825461f',
  twill: '9ed2b1990e7be5d591eed2674b7cdf77b41fea59d6a3a15161a77bbde20904c7',
}
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
function nameFor(key) {
  return 'shop-' + key + '-' + surfaces[key].slice(0, 16) + '.jpg'
}
export const sharedSurfaces = Object.keys(surfaces).map(nameFor)
export function validSurface(name, bytes) {
  const key = Object.keys(surfaces).find((k) => nameFor(k) === name)
  return key !== undefined && digest(bytes) === surfaces[key]
}

function requireStreet(condition) {
  if (!condition) throw new Error('街路GLBの構成が変わりました。画像と圧縮範囲を再確認してください')
}

function encode(doc, payload) {
  const body = Buffer.from(JSON.stringify(doc))
  const n = (body.length + 3) & ~3
  const bin = 20 + n
  const out = Buffer.alloc(bin + 8 + payload.length)
  out.write('glTF')
  out.writeUInt32LE(2, 4)
  out.writeUInt32LE(out.length, 8)
  out.writeUInt32LE(n, 12)
  out.write('JSON', 16)
  body.copy(out, 20)
  out.fill(32, 20 + body.length, bin)
  out.writeUInt32LE(payload.length, bin)
  out.write('BIN', bin + 4)
  payload.copy(out, bin + 8)
  return out
}

// Vite only. Preserve Blender's standalone EXT files for every authoring tool.
// KHR accepts both vertex bitstreams. Recompress the already quantised octahedral
// input BEFORE filtering and only keep a smaller result. No geometry simplification.
const ext = 'EXT_meshopt_compression',
  khr = 'KHR_meshopt_compression'
function repack(view, bytes) {
  if (view.mode !== 'ATTRIBUTES') return bytes
  const { count, byteStride: stride } = view
  const raw = new Uint8Array(count * stride)
  decoder.decodeVertexBuffer(raw, count, stride, bytes)
  const packed = encoder.encodeVertexBufferLevel(raw, count, stride, 3, 1)
  if (packed.length >= bytes.length) return bytes
  const check = new Uint8Array(raw.length)
  decoder.decodeVertexBuffer(check, count, stride, packed)
  requireStreet(Buffer.from(raw.buffer).equals(check))
  // A one-unit difference in a normal can move a specular highlight.
  // Accept a filtered v1 stream only after comparing both *final* ranges.
  // Retained v0 streams continue through the original decoder.
  if (view.filter && view.filter !== 'NONE') {
    shipped.decodeVertexBuffer(raw, count, stride, bytes, view.filter)
    decoder.decodeVertexBuffer(check, count, stride, packed, view.filter)
    if (!Buffer.from(raw.buffer).equals(check)) return bytes
  }
  return packed
}
function promote(o) {
  if (!o.extensions?.[ext]) return
  requireStreet(!o.extensions[khr])
  o.extensions[khr] = o.extensions[ext]
  delete o.extensions[ext]
}

export function streetBundle(input) {
  const data = Buffer.from(input.buffer, input.byteOffset, input.byteLength)
  const end = 20 + data.readUInt32LE(12)
  requireStreet(
    data.toString('ascii', 0, 4) === 'glTF' &&
      data.readUInt32LE(4) === 2 &&
      data.readUInt32LE(8) === data.length &&
      data.toString('ascii', 16, 20) === 'JSON' &&
      data.readUInt32LE(end) === data.length - end - 8 &&
      data.toString('ascii', end + 4, end + 7) === 'BIN',
  )
  const doc = JSON.parse(data.toString('utf8', 20, end))
  requireStreet(
    doc.buffers.every((b) => !b.uri) && doc.extensionsRequired.includes('EXT_meshopt_compression'),
  )
  const source = data.subarray(end + 8)
  const files = new Map(),
    remove = new Map()
  for (const image of doc.images ?? []) {
    requireStreet(image.uri === undefined && Number.isInteger(image.bufferView))
    if (image.mimeType !== 'image/jpeg' || !Object.hasOwn(surfaces, image.name)) continue
    const v = doc.bufferViews[image.bufferView]
    const start = v.byteOffset ?? 0,
      stop = (start + v.byteLength + 3) & ~3
    requireStreet(v.buffer === 0 && start % 4 === 0 && stop <= source.length && !v.extensions)
    const bytes = source.subarray(start, start + v.byteLength)
    const name = nameFor(image.name)
    // A different grain in a single shop must remain that shop's own texture.
    if (!validSurface(name, bytes)) continue
    files.set(name, bytes)
    remove.set(image.bufferView, { start, stop })
    image.uri = name
    delete image.bufferView
  }
  // The workbench produces standalone, non-overlapping gltfpack views.
  // Keep images and index streams byte for byte. Align every rewritten range.
  let offset = 0
  const chunks = [],
    remap = new Map(),
    keep = []
  const spans = []
  for (const [i, view] of doc.bufferViews.entries()) {
    if (remove.has(i)) continue
    const compressed = view.extensions?.[ext]
    const range = compressed ?? view
    requireStreet(
      range.buffer === 0 &&
        (!compressed || (view.buffer !== 0 && view.byteLength === range.byteStride * range.count)),
    )
    const start = range.byteOffset ?? 0,
      end = start + range.byteLength
    requireStreet(start >= 0 && start % 4 === 0 && end <= source.length)
    spans.push({ start, end })
    const bytes = source.subarray(start, end)
    const stored = compressed ? repack(compressed, bytes) : bytes
    range.byteOffset = offset
    range.byteLength = stored.byteLength
    chunks.push(stored)
    const pad = (4 - (stored.byteLength % 4)) % 4
    if (pad) chunks.push(Buffer.alloc(pad))
    offset += stored.byteLength + pad
    promote(view)
    remap.set(i, keep.length)
    keep.push(view)
  }
  let prev = 0
  for (const { start, end } of spans
    .concat([...remove.values()].map(({ start, stop }) => ({ start, end: stop })))
    .sort((a, b) => a.start - b.start)) {
    requireStreet(start >= prev && start - prev <= 3)
    prev = end
  }
  requireStreet(source.length - prev <= 3)
  const payload = Buffer.concat(chunks)
  doc.buffers[0].byteLength = payload.length
  for (const b of doc.buffers) promote(b)
  for (const list of ['extensionsUsed', 'extensionsRequired'])
    doc[list] = doc[list].map((key) => (key === ext ? khr : key))
  doc.bufferViews = keep
  for (const v of [...doc.images, ...doc.accessors]) {
    requireStreet(!v.sparse)
    if (v.bufferView === undefined) continue
    requireStreet(remap.has(v.bufferView))
    v.bufferView = remap.get(v.bufferView)
  }
  return { model: encode(doc, payload), files }
}

export function streetMaterials() {
  return {
    name: 'street-materials',
    apply: 'build',
    generateBundle(_, bundle) {
      const sheets = new Map()
      for (const [file, asset] of Object.entries(bundle)) {
        if (asset.type !== 'asset' || !/^assets\/f_[a-z]+-m2-[\w-]+\.glb$/.test(file)) continue
        const { model, files } = streetBundle(asset.source)
        for (const [k, v] of files) sheets.set(k, v)
        asset.source = model
      }
      for (const [name, source] of sheets)
        this.emitFile({ type: 'asset', fileName: 'assets/' + name, source })
    },
  }
}
