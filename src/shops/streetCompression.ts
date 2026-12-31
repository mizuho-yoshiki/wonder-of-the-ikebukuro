// Studio masters stay on the built-in EXT route. Three r180 registers
// only EXT_meshopt_compression. The KHR plugin reads Vite's lossless
// version-1 streams with the same filter, count and stride as the master.
import type { GLTFLoaderPlugin, GLTFParser } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder as master } from 'three/addons/libs/meshopt_decoder.module.js'
import { MeshoptDecoder as decoder } from 'meshoptimizer-street/decoder'

export function streetCompression(parser: GLTFParser): GLTFLoaderPlugin {
  const name = 'KHR_meshopt_compression'
  return {
    name,
    loadBufferView(index) {
      const view = parser.json.bufferViews[index]
      const stream = view.extensions?.[name]
      if (!stream) return null
      return parser.getDependency('buffer', stream.buffer).then(async (data: ArrayBuffer) => {
        const { byteOffset = 0, byteLength, count, byteStride, mode, filter } = stream
        if (!decoder.supported || byteStride * count !== view.byteLength)
          throw Error('Unsupported street buffer')
        const bytes = new Uint8Array(data, byteOffset, byteLength)
        const codec = mode === 'ATTRIBUTES' && bytes[0] === 0xa0 ? master : decoder
        await codec.ready
        const raw = new ArrayBuffer(view.byteLength)
        codec.decodeGltfBuffer(new Uint8Array(raw), count, byteStride, bytes, mode, filter)
        return raw
      })
    },
  }
}
