import { AssetError, tracked, type Progress } from './transfer.ts'
import * as T from 'three'
import { streetCompression } from './streetCompression.ts'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

// The two shared JPEGs are immutable HTTP responses. Each GLB still owns
// its decoded bitmap: cancelling/unloading a facade must never affect another.
// Workbench models and older releases are self-contained.
export async function facadeImages(
  url: string,
  data: ArrayBuffer,
  signal: AbortSignal,
  progress?: Progress,
) {
  const urls = new Map<string, string>()
  if (!url.includes('-m2-')) return urls
  const base = new URL(url, globalThis.document?.baseURI ?? globalThis.location?.href)
  if (!/\/f_[a-z]+-m2-[\w-]+\.glb$/.test(base.pathname)) return urls
  // These packages always contain one JSON and one BIN chunk. Reject
  // truncated data before starting either shared material request.
  const header = new DataView(data)
  const word = (at: number) => header.getUint32(at, true)
  if (
    data.byteLength < 28 ||
    word(0) !== 0x46546c67 ||
    word(4) !== 2 ||
    word(8) !== data.byteLength ||
    word(16) !== 0x4e4f534a
  )
    throw Error('Invalid street GLB header')
  const length = word(12)
  const bin = 20 + length
  if (
    !length ||
    length % 4 ||
    bin + 8 > data.byteLength ||
    word(bin + 4) !== 0x004e4942 ||
    word(bin) % 4 ||
    bin + 8 + word(bin) !== data.byteLength
  )
    throw Error('Invalid street GLB chunks')
  const json = new TextDecoder().decode(new Uint8Array(data, 20, length))
  const doc = JSON.parse(json) as { images?: { uri?: string }[] }
  const relative = new Set<string>()
  for (const { uri } of doc.images ?? []) {
    if (uri === undefined) continue
    if (!/^shop-(?:twill|grain)-[a-f0-9]{16}\.jpg$/.test(uri)) throw Error('Unexpected street texture')
    relative.add(uri)
  }
  if (!relative.size) return urls
  // Headers arrive independently, so start both transfers together. A
  // failed request cancels its sibling but never another building's request.
  const controller = new AbortController()
  const stop = () => controller.abort()
  if (signal.aborted) throw signal.reason
  signal.addEventListener('abort', stop, { once: true })
  try {
    const images = await Promise.all(
      [...relative].map(async (name) => {
        const response = await fetch(new URL(name, base), { signal: controller.signal })
        if (!response.ok) throw new AssetError('Street material', response.status)
        const blob = await tracked(response, progress).blob()
        return { name, blob }
      }),
    )
    if (signal.aborted) throw signal.reason
    // No blob URL is allocated before the entire set succeeds.
    for (const { name, blob } of images) urls.set(name, URL.createObjectURL(blob))
    return urls
  } catch (error) {
    stop()
    urls.forEach((value) => URL.revokeObjectURL(value))
    throw error
  } finally {
    signal.removeEventListener('abort', stop)
  }
}

export async function studioModel(url: string, signal?: AbortSignal, progress?: Progress) {
  const manager = new T.LoadingManager()
  const loader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder).register(streetCompression)
  if (!signal) return (await loader.loadAsync(url)).scene
  const response = await fetch(url, { signal })
  if (!response.ok) throw new AssetError('Shop asset', response.status)
  const bytes = await tracked(response, progress).arrayBuffer()
  if (signal.aborted) throw signal.reason
  const urls = await facadeImages(url, bytes, signal, progress)
  try {
    if (signal.aborted) throw signal.reason
    manager.setURLModifier((name) => urls.get(name) ?? name)
    return (await loader.parseAsync(bytes, '')).scene
  } finally {
    urls.forEach((value) => URL.revokeObjectURL(value))
  }
}

// Only collect resources owned by this GLB. Reflection atlases and the
// Cycles distance sheet belong to the neighbourhood, not the loaded model.
// Capture originals before swapping materials, including failed image decodes.
export function studioResources(scene: T.Group) {
  const materials = new Set<T.Material>()
  const meshes: T.Mesh[] = []
  scene.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    meshes.push(o)
    for (const m of [o.material].flat()) materials.add(m)
  })
  function dispose() {
    scene.removeFromParent()
    const geometries = new Set<T.BufferGeometry>()
    const images = new Set<T.Texture>()
    const sources = new Set<ImageBitmap>()
    for (const o of meshes) {
      if (o instanceof T.InstancedMesh) o.dispose()
      geometries.add(o.geometry)
    }
    for (const m of materials) {
      if ('map' in m && m.map instanceof T.Texture) images.add(m.map)
      m.dispose()
    }
    for (const t of images) {
      t.dispose()
      if (t.source.data?.close) sources.add(t.source.data)
    }
    sources.forEach((i) => i.close())
    geometries.forEach((g) => g.dispose())
  }
  return { meshes, materials, dispose }
}

export function studioSurface(mesh: T.Mesh, name: string) {
  const m = mesh.material
  if (!(m instanceof T.MeshStandardMaterial)) throw Error('Expected one PBR material per primitive')
  if (
    (/(^|_)(Print|Tag|Lit|Oak|Twill)$/.test(m.name) ||
      (name === 'cafe' &&
        ['Letter', 'Stone_Lacquer', 'Back_Iron', 'Floor_Wall', 'Paving_Wall'].includes(m.name))) &&
    !m.map
  )
    throw Error('Missing shop texture ' + name + '/' + m.name)
  return m
}
