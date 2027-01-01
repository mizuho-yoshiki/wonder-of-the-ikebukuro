// Companion to check_prints.py --glb. Verify each real triangle after
// meshopt dequantization and KHR_texture_transform, not only UV extrema.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Texture, Vector2 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

async function check(name, { width, height, labels }) {
  const file = readFileSync(new URL('../../src/models/fronts/f_' + name + '.glb', import.meta.url))
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loader.register((parser) => ({
    name: 'EXT_texture_webp',
    // Python decodes and compares the WebP pixels. Retain their binding
    // across texture transforms while skipping image loads in Node.
    loadTexture(index) {
      const image = parser.json.textures[index].extensions?.EXT_texture_webp?.source
      const texture = new Texture()
      texture.userData.ink = image !== undefined && parser.json.images[image].mimeType === 'image/webp'
      return Promise.resolve(texture)
    },
  }))
  const { scene } = await loader.parseAsync(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    '',
  )
  const rects = Object.values(labels)
  const point = new Vector2()
  let count = 0
  const seen = new Set()
  scene.traverse(({ material, geometry }) => {
    if (!material?.map?.userData.ink || seen.has(geometry)) return
    seen.add(geometry)
    const map = material.map
    const {
      index,
      attributes: { uv },
    } = geometry
    assert.ok(uv && map.channel === 0, name)
    map.updateMatrix()
    const sample = (i) => {
      point.fromBufferAttribute(uv, index ? index.getX(i) : i).applyMatrix3(map.matrix)
      point.set(point.x * width, point.y * height)
    }
    // A coordinate at the centre of an outer pixel may shift slightly
    // during quantization. No triangle may span two independent labels.
    const total = index?.count ?? uv.count
    for (let i = 0; i < total; i += 3) {
      sample(i)
      const rect = rects.find(
        ([x, y, w, h]) => point.x >= x && point.y >= y && point.x <= x + w && point.y <= y + h,
      )
      assert.ok(rect, [name, material.name, 'gap', point.x, point.y].join(' '))
      const [x, y, w, h] = rect
      for (let j = 1; j < 3; j++) {
        sample(i + j)
        assert.ok(
          point.x >= x && point.y >= y && point.x <= x + w && point.y <= y + h,
          [name, material.name, 'spans labels', point.x, point.y].join(' '),
        )
      }
      count++
    }
  })
  assert.ok(count > 0, name)
  return count
}

let total = 0
for (const [name, atlas] of Object.entries(JSON.parse(readFileSync(0, 'utf8'))))
  total += await check(name, atlas)
console.log('Verified', total, 'textured triangles in the packed GLBs.')
