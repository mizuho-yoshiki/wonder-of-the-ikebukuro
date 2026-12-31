// CPU time for one facade. Run on Node 24 after vite build. Read and parse
// in advance so disk, HTTP, images, scene construction and GPU upload do not
// enter the mesh decoder comparison. No worker configured in either path.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { streetCompression } from '../../src/shops/streetCompression.ts'
const assets = join(process.env.BASE || 'dist', 'assets')
const rounds = Number(process.env.SAMPLES || 11)
assert.ok(Number.isInteger(rounds) && rounds >= 3 && rounds <= 64)
function prepare(path, optimized) {
  const b = readFileSync(path)
  const end = 20 + b.readUInt32LE(12)
  const json = JSON.parse(b.toString('utf8', 20, end))
  const data = Promise.resolve(b.buffer.slice(b.byteOffset + end + 8, b.byteOffset + b.byteLength))
  const plugin = streetCompression({ json, getDependency: () => data })
  const ids = json.bufferViews.map((v, i) => (v.buffer === 0 ? -1 : i)).filter((i) => i >= 0)
  assert.ok(ids.length)
  // The master follows Three r180's EXT loadBufferView path.
  function original(i) {
    const p = json.bufferViews[i].extensions.EXT_meshopt_compression
    return data.then((buf) => {
      const bytes = new Uint8Array(buf, p.byteOffset || 0, p.byteLength)
      return MeshoptDecoder.decodeGltfBufferAsync(p.count, p.byteStride, bytes, p.mode, p.filter).then(
        (result) => result.buffer,
      )
    })
  }
  return () => Promise.all(ids.map(optimized ? (i) => plugin.loadBufferView(i) : original))
}

const files = readdirSync(assets)
  .filter((f) => /^f_[a-z]+-m2-[\w-]+\.glb$/.test(f))
  .sort()
const source = 'src/models/fronts'
const buildings = files.map((f) => {
  const name = f.split('-')[0]
  return {
    name,
    work: [prepare(join(source, name + '.glb'), false), prepare(join(assets, f), true)],
    ms: [[], []],
  }
})
assert.deepEqual(
  buildings.map((x) => x.name + '.glb').sort(),
  readdirSync(source)
    .filter((f) => f.endsWith('.glb'))
    .sort(),
)
assert.ok(buildings.length)
let streams = 0,
  bytes = 0
for (const { work } of buildings) {
  const [a, b] = await Promise.all(work.map((fn) => fn()))
  assert.equal(a.length, b.length)
  a.forEach((x, i) => {
    assert.ok(x.byteLength > 0 && Buffer.from(x).equals(Buffer.from(b[i])))
    bytes += x.byteLength
    streams++
  })
}
// The host CPU timer may advance in 4 ms ticks. Average a full
// batch before taking the median across runs for one building.
const batch = 48
for (let i = 0; i < rounds; i++) {
  for (const { work, ms } of buildings) {
    for (const j of i % 2 ? [1, 0] : [0, 1]) {
      const start = process.threadCpuUsage()
      for (let k = 0; k < batch; k++) await work[j]()
      const elapsed = process.threadCpuUsage(start)
      ms[j].push((elapsed.user + elapsed.system) / (1000 * batch))
    }
  }
}
function q(v, f) {
  const sorted = [...v].sort((a, b) => a - b)
  return sorted[Math.ceil(f * v.length) - 1]
}
function stats(j) {
  const values = buildings.map((g) => ({ name: g.name, ms: q(g.ms[j], 0.5) })).sort((a, b) => b.ms - a.ms)
  const times = values.map((x) => x.ms)
  return { p50: q(times, 0.5), p95: q(times, 0.95), slowest: values[0] }
}
console.log(
  JSON.stringify({
    node: process.version,
    buildings: buildings.length,
    rounds,
    batch,
    streams,
    bytes,
    master: stats(0),
    delivery: stats(1),
  }),
)
