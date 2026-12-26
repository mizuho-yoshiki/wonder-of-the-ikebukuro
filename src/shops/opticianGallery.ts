import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { World } from '../world.ts'
import { finishGlass, finishShop } from './opticianMaterials.ts'
import { setShopLight } from './retailLight.ts'

const asset = new URL('../models/owndays.glb', import.meta.url).href
const reflection = new URL('../models/belStreet.webp', import.meta.url).href
export const frameStyles = [
  'Sun',
  'RimGold',
  'RimBlack',
  'Tortoise',
  'Brow',
  'Titanium',
  'Tea',
  'NavyFold',
  'RoseFold',
]
const names = [
  'Facade',
  'Upper',
  'Warm',
  'Metal',
  'Sign',
  'Lamp',
  'Glazing',
  'Floor',
  'LED',
  'Wood',
  'Diffuser',
  'Stock',
  'Mirror',
  ...frameStyles,
  'Ivy',
  'Globe',
  'Slip',
]
// Express each range in projected widths of a typical pair of spectacles.
// Keep the actual colour and shape down to a few pixels, even when zoomed
// from across the street. Labels become illegible before the rims do.
function pixelsFor(role: string) {
  if (role === 'Slip') return new T.Vector2(9, 16)
  if (role === 'Ivy') return new T.Vector2(3, 7)
  if (frameStyles.includes(role)) return new T.Vector2(4.5, 9)
  return new T.Vector2(0, 0)
}
export type Gallery = {
  scene: T.Group
  update: (world: World, camera: T.Camera, height: number, share: number) => void
  dispose: () => void
}

export async function loadGallery(): Promise<Gallery> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const [model, reflectionMap] = await Promise.allSettled([
    loader.loadAsync(asset),
    new T.TextureLoader().loadAsync(reflection),
  ])
  if (model.status === 'rejected') {
    if (reflectionMap.status === 'fulfilled') reflectionMap.value.dispose()
    throw model.reason
  }
  const { scene } = model.value
  if (reflectionMap.status === 'rejected') {
    disposeScene(scene)
    throw reflectionMap.reason
  }
  return prepareGallery(scene, reflectionMap.value)
}

function disposeScene(scene: T.Group) {
  scene.removeFromParent()
  const geometries = new Set<T.BufferGeometry>()
  const mats = new Set<T.Material>()
  scene.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    if (o instanceof T.InstancedMesh) o.dispose()
    geometries.add(o.geometry)
    for (const m of [o.material].flat()) mats.add(m)
  })
  geometries.forEach((g) => g.dispose())
  mats.forEach((m) => m.dispose())
}

// The display runs across both windows. At arm's length a narrow screen sees
// just a few trays. Keep the full batch bounds for Three's coarse test, then
// pack only the visible frames into the original draw call. Meshopt may
// quantise the mesh far from its origin, so use its actual bounding sphere.
function windowBatch(mesh: T.InstancedMesh, minPixels: number) {
  mesh.computeBoundingSphere()
  const source = mesh.instanceMatrix.array.slice()
  const active = Uint16Array.from({ length: mesh.count }, (_, i) => i)
  const matrix = new T.Matrix4()
  const bounds = Array.from(active, (i) => {
    mesh.getMatrixAt(i, matrix)
    return mesh.geometry.boundingSphere!.clone().applyMatrix4(matrix.premultiply(mesh.matrixWorld))
  })
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const center = mesh.boundingSphere!.clone().applyMatrix4(mesh.matrixWorld)
  return (camera: T.Camera, projected: number, frustum?: T.Frustum) => {
    const limit = projected / minPixels
    const inRange = (sphere: T.Sphere) =>
      camera.position.distanceToSquared(sphere.center) < (limit + sphere.radius) ** 2 &&
      (!frustum || frustum.intersectsSphere(sphere))
    // Conservative bounds keep the entire fade interval on the GPU. A wet
    // road needs even the off-camera frames, at the same LOD as the window.
    if (!inRange(center)) {
      mesh.count = 0
      mesh.visible = false
      return
    }
    let n = 0
    let first = bounds.length,
      end = 0
    for (let i = 0; i < bounds.length; i++) {
      if (!inRange(bounds[i])) continue
      if (active[n] !== i) {
        active[n] = i
        mesh.instanceMatrix.array.set(source.subarray(i * 16, i * 16 + 16), n * 16)
        first = Math.min(first, n)
        end = n + 1
      }
      n++
    }
    mesh.count = n
    mesh.visible = n !== 0
    if (end) {
      // An off-screen batch may not have reached the GPU yet. Include its
      // pending writes without accumulating ranges while looking away.
      const attr = mesh.instanceMatrix
      const pending = attr.updateRanges[0]
      const start = Math.min(first * 16, pending?.start ?? Infinity)
      const until = Math.max(end * 16, pending ? pending.start + pending.count : 0)
      attr.clearUpdateRanges()
      attr.addUpdateRange(start, until - start)
      attr.needsUpdate = true
    }
  }
}

// Exporters may split a large batch into several primitives and assign them
// the same role or even the same material. Keep all of them in the same LOD.
export function prepareGallery(scene: T.Group, atlas: T.Texture): Gallery {
  atlas.colorSpace = T.SRGBColorSpace
  atlas.name = 'Bel Building / west and north street views'
  const pieces = new Map<string, T.Mesh[]>()
  const phase = new T.Vector4()
  const focus = new T.Vector4()
  const coverage = { value: 1 }
  const batches: ReturnType<typeof windowBatch>[] = []
  const dispose = () => {
    disposeScene(scene)
    atlas.dispose()
  }
  scene.name = 'bel/model'
  scene.position.set(48.33, 0.17, -61.65)
  const originals = new Set<T.Material>()
  try {
    scene.traverse((object) => {
      if (!(object instanceof T.Mesh)) return
      const label = object.material.name
      if (!names.includes(label)) throw Error('unrecognised shop material')
      if (!pieces.has(label)) pieces.set(label, [])
      pieces.get(label)!.push(object)
    })
    if (names.some((n) => !pieces.has(n))) throw Error('incomplete shop model')
    scene.updateMatrixWorld(true)
    for (const [label, group] of pieces) {
      const glass = label === 'Glazing' || label === 'Mirror'
      const pixels = pixelsFor(label)
      const uniforms = { phase, atlas, focus, coverage, pixels }
      const mat = glass ? finishGlass(uniforms, label === 'Mirror') : finishShop(uniforms, label)
      mat.name = label
      for (const object of group) {
        if (Array.isArray(object.material)) throw Error('expected one finish per shop primitive')
        originals.add(object.material)
        object.name = 'bel/model/' + label
        object.material = mat
        if (glass) object.renderOrder = label === 'Glazing' ? 3 : 2
        if (pixels.x && object instanceof T.InstancedMesh)
          batches.push(windowBatch(object, pixels.x))
      }
    }
    const clip = new T.Matrix4()
    const lastClip = new T.Matrix4()
    let lastReflect = false
    const frustum = new T.Frustum()
    return {
      scene,
      update(w, camera, height, share) {
        setShopLight(phase, w, w.business.light('glasses'))
        coverage.value = share
        const projected = 0.134 * 0.5 * height * camera.projectionMatrix.elements[5]
        const reflect = w.wetness > 0.002
        clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        // The lights and the fade still update every tick, even at a fixed stop.
        if (focus.w === projected && lastReflect === reflect && lastClip.equals(clip)) return
        lastReflect = reflect
        lastClip.copy(clip)
        focus.set(camera.position.x, camera.position.y, camera.position.z, projected)
        if (!reflect) frustum.setFromProjectionMatrix(clip)
        for (const batch of batches) batch(camera, projected, reflect ? undefined : frustum)
      },
      dispose,
    }
  } catch (e) {
    dispose()
    throw e
  } finally {
    originals.forEach((m) => m.dispose())
  }
}
