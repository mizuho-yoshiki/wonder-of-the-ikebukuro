// The original survey, materials, footprints and even the closed backs of
// shelves can be inspected in Blender before designing the replacement parts.
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { sampleBouquet, surveyRetail } from '../../design/retail.mjs'
import { Store } from '../../src/shops/mesh.ts'
import { fitout } from '../../src/shops/fitout.ts'
import { brasserie, terraceSkin } from '../../src/brasserie.ts'
import { DeckShade } from '../../src/shops/deckShade.ts'
import { wingFeatures, stationStores, wingStore } from '../../src/shops/department.ts'
import { extension } from '../../src/shopRoofs.ts'
import { elevation } from '../../src/pavement.ts'
const output = process.env.BAYS || 'workbench/bays/output'
mkdirSync(output, { recursive: true })
const keys = new Set(process.argv.slice(2))
assert(keys.size)
// Avoid baking the replacement into its own reference mesh.
for (const key of keys) delete fitout[key]
let wing = 0
const displays = Store.prototype.display
Store.prototype.display = function (key, image) {
  const result = displays.call(this, key, image)
  const ref = key === 'accessories' ? wingFeatures[wing++] : key
  if (keys.delete(ref)) capture.call(this, ref)
  return result
}
function capture(key) {
  const meta = { key, origin: this.origin.toArray(), yaw: this.yaw, width: this.width, parts: [] }
  const file = []
  if (key === 'belgaube') this.fixture(0, 3.16, 0, () => terraceSkin(this.base, new DeckShade()))
  const group = ['base', 'goods', 'small', 'panes']
  for (const name of group) {
    const batch = this[name]
    if (!batch.indexCount) continue
    const g = batch.geometry()
    const { position, uv, surface, color, normal } = g.attributes
    const n = position.count
    const colors = new Uint8Array(n * 4)
    const normals = new Int8Array(n * 3)
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < 3; c++) {
        const v = [color.getX(i), color.getY(i), color.getZ(i)][c]
        colors[4 * i + c] = Math.min(255, Math.round(255 * Math.max(v, 0) ** (1 / 2.2)))
        normals[3 * i + c] = normal ? Math.round(normal.getComponent(i, c) * 127) : 0
      }
      colors[4 * i + 3] = Math.round(surface.getX(i))
    }
    const faces = Uint32Array.from(g.index.array)
    const chunks = [position.array, uv.array, colors, normals, faces]
    file.push(...chunks.map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength)))
    meta.parts.push({ name, n, indices: faces.length })
    g.dispose()
  }
  console.log(
    key,
    meta.origin,
    meta.yaw,
    meta.width,
    meta.parts.map((x) => x.indices / 3),
  )
  assert(/^[a-z0-9_-]+$/i.test(key))
  writeFileSync(join(output, key + '.json'), JSON.stringify(meta))
  writeFileSync(join(output, key + '.bin'), Buffer.concat(file))
}
try {
  const { w } = surveyRetail()
  if (keys.has('bouquet')) sampleBouquet(w)
  if (keys.size) {
    const ctx = new Proxy(
      {
        measureText: (t) => ({ width: String(t).length * 12 }),
        createLinearGradient: () => ({ addColorStop() {} }),
      },
      { get: (o, k) => o[k] ?? (() => {}) },
    )
    const old = globalThis.document
    globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
    try {
      if (keys.has('belgaube')) brasserie(w)
      if (['northGate', 'tobu', ...wingFeatures].some((k) => keys.has(k))) {
        stationStores(w)
        const datum = elevation(...extension.at(0, 0))
        for (let i = 0; i < wingFeatures.length; i++) wingStore(w, i, datum)
      }
      if (keys.has('stationBar') || keys.has('railDesk')) {
        const { stationReferences } = await import('./station.mjs')
        await stationReferences(w, keys, capture)
      }
    } finally {
      if (old === undefined) delete globalThis.document
      else globalThis.document = old
    }
  }
} finally {
  Store.prototype.display = displays
}
assert(!keys.size, 'Missing: ' + [...keys])
