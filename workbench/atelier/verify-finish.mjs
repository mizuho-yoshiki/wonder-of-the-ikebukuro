// Round-trip a *small* calibrated sample. Vertex order and UV transforms can
// change in gltfpack. Compare the interpolants seen by the game at each point.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Texture, Vector2, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

async function sample(file) {
  const bytes = await readFile(file)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  // Only the coordinates matter here. Chromium checks actual texture loading.
  loader.register(() => ({ name: 'fixture', loadTexture: async () => new Texture() }))
  const { scene } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
    '',
  )
  scene.updateMatrixWorld(true)
  const vertices = []
  const faces = []
  scene.traverse((mesh) => {
    if (!mesh.isMesh || mesh.material.name !== 'Oak') return
    const { position, color, uv } = mesh.geometry.attributes
    const { map } = mesh.material
    assert(position && color && uv && map, 'missing wood surface data')
    const base = vertices.length
    map.updateMatrix()
    for (let i = 0; i < position.count; i++) {
      vertices.push({
        p: new Vector3().fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld),
        c: new Vector3().fromBufferAttribute(color, i),
        uv: new Vector2().fromBufferAttribute(uv, i).applyMatrix3(map.matrix),
      })
    }
    const index = mesh.geometry.index
    const point = (i) => vertices[base + (index ? index.getX(i) : i)]
    for (let i = 0; i < (index?.count ?? position.count); i += 3) {
      faces.push([point(i), point(i + 1), point(i + 2)])
    }
  })
  assert(vertices.length > 8, 'missing bevel')
  return { vertices, faces }
}

const before = await sample(process.argv[2])
const after = await sample(process.argv[3])
// 16-bit positions and UVs, 8-bit RGB. Match each triangle once. A cyclic
// permutation is harmless, but reversed winding can hide a face in the game.
function close(v, w) {
  return (
    v.p.distanceTo(w.p) <= 0.0001 &&
    v.uv.distanceTo(w.uv) <= 0.0001 &&
    v.c.distanceTo(w.c) <= 1 / 255
  )
}
const remaining = after.faces.slice()
assert.equal(remaining.length, before.faces.length, 'changed face count')
for (const triangle of before.faces) {
  const i = remaining.findIndex((other) =>
    other.some((_, k) => triangle.every((v, j) => close(v, other[(j + k) % 3]))),
  )
  assert(i >= 0, 'wood triangle changed ' + JSON.stringify(triangle))
  remaining.splice(i, 1)
}
console.log(
  'PASS meshopt position/UV/RGB',
  before.vertices.length,
  after.vertices.length,
  'faces',
  before.faces.length,
)
