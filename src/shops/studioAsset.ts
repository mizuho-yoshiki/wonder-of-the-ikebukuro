import { AssetError, tracked, type Progress } from './transfer.ts'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

export async function studioModel(url: string, signal?: AbortSignal, progress?: Progress) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  if (!signal) return (await loader.loadAsync(url)).scene
  // Street GLBs embed every image and buffer. Give each flight its own
  // fetch so cancelling one never terminates another loader's shared URL.
  const response = await fetch(url, { signal })
  if (!response.ok) throw new AssetError('Shop asset', response.status)
  const bytes = await tracked(response, progress).arrayBuffer()
  if (signal.aborted) throw signal.reason
  return (await loader.parseAsync(bytes, '')).scene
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
