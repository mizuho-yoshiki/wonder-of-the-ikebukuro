// Compile linked GLB objects into the game's existing shop batches. No
// GLTFLoader or per-object draw call at runtime, even for individual bottles.
import {unitTemplate} from './template.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Vector3, Quaternion } from 'three'
import assert from 'node:assert/strict'

const root = process.env.BAYS || 'workbench/bays/output'
const batches = new Map(),
  shapes = new Map()
const plan = process.argv.slice(2)
const owners = new Map()
assert(plan.length)
assert.equal(new Set(plan).size, plan.length, "Duplicate shop master")
assert(plan.every((f) => /^[a-z0-9_-]+$/.test(f)), 'Use the master name only')
function packShape(g) {
  const { position: p, normal: n } = g.attributes
  const count = p.count
  assert(count < 65536 && n.count === count && g.index.count % 3 === 0)
  const bytes = Buffer.alloc(2 + 9 * count + 2 * g.index.count)
  bytes.writeUInt16LE(count)
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < 3; j++) {
      bytes.writeInt16LE(Math.round(p.getComponent(i, j) * 65500), 2 + i * 9 + j * 2)
      bytes.writeInt8(Math.round(n.getComponent(i, j) * 127), 2 + i * 9 + 6 + j)
    }
  }
  for (let i = 0; i < g.index.count; i++) bytes.writeUInt16LE(g.index.getX(i), 2 + count * 9 + i * 2)
  return bytes.toString('base64')
}
for (const file of plan) {
  const src = Uint8Array.from(readFileSync(join(root, file + '.glb')))
  const { scene } = await new GLTFLoader().parseAsync(src.buffer, '')
  scene.updateMatrixWorld(true)
  const seen = new Set()
  scene.traverse((o) => {
    if (!o.isMesh) return
    const { key, level, shape, tint, finish, ink, offset } = o.userData
    assert(/^[a-z0-9_-]+$/i.test(key) && [0, 1, 2].includes(level) && Number.isFinite(offset), o.name)
    const p = new Vector3(),
      q = new Quaternion(),
      size = new Vector3()
    o.matrixWorld.decompose(p, q, size)
    p.x -= offset
    assert([...p, ...q, ...size].every(Number.isFinite) && [...size].every((s) => s > 0.000125))
    unitTemplate(o.geometry,shape,o.name)
    if(!owners.has(key))owners.set(key,file)
    assert.equal(owners.get(key),file,'Duplicate bay '+key)
    const value =
      shape === 'label' || shape === 'shadow' ? 'plate' : shape === 'box' ? 'cube' : packShape(o.geometry)
    if (!shapes.has(value)) shapes.set(value, shapes.size)
    const record = Buffer.alloc(26 + (ink ? 8 : 0))
    record[0] = shapes.get(value)
    record[1] = level + (ink ? 4 : 0)
    record.writeUIntLE(tint, 2, 3)
    record.writeUInt8(finish, 5)
    for (let j = 0; j < 3; j++) {
      record.writeInt16LE(Math.round(p.getComponent(j) * 2000), 6 + 2 * j)
      record.writeUInt16LE(Math.round(size.getComponent(j) * 4000), 12 + 2 * j)
    }
    q.normalize()
      .toArray()
      .forEach((v, j) => record.writeInt16LE(Math.round(v * 32767), 18 + 2 * j))
    if (ink) {
      assert(ink.length === 4 && ink[0] + ink[2] <= 2048 && ink[1] + ink[3] <= 1024)
      ink.forEach((v, j) => record.writeUInt16LE(v, 26 + 2 * j))
    }
    if (!batches.has(key)) batches.set(key, [])
    assert(!seen.has(key + record.toString('base64')), 'Duplicate ' + o.name)
    seen.add(key + record.toString('base64'))
    batches.get(key).push(record)
  })
}
assert(shapes.size > 0 && shapes.size <= 256)
const lines = [
  '// Generated from Blender GLBs by workbench/bays/pack.mjs.',
  'export const cutwork: string[] = [',
]
for (const data of shapes.keys()) lines.push("  '" + data + "',")
lines.push(']', 'export const fitout: Readonly<Record<string,string>> = {')
for (const [key, rows] of batches) {
  console.log(key, rows.length, 'parts')
  lines.push("  '" + key + "': '" + Buffer.concat(rows).toString('base64') + "',")
}
lines.push('}')
writeFileSync(join(root, 'fitout.ts'), lines.join('\n') + '\n')
console.log('shapes', shapes.size, 'chars', lines.join('').length)
