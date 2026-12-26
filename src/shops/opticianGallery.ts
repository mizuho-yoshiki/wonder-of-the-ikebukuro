import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { World } from '../world.ts'
import { finishGlass, finishShop } from './opticianMaterials.ts'

const asset = new URL('../models/owndays.glb', import.meta.url).href
const reflection = new URL('../models/belStreet.webp', import.meta.url).href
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
  'Sun',
  'RimGold',
  'RimBlack',
  'Tortoise',
  'Ivy',
  'Globe',
  'Slip',
  'Distant',
]
const spectacles = new Set(['RimGold', 'RimBlack', 'Tortoise', 'Sun'])
export type Gallery = {
  scene: T.Group
  update: (world: World, distance: number, camera: T.Camera) => void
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
function windowBatch(mesh: T.InstancedMesh) {
  mesh.computeBoundingSphere()
  const source = mesh.instanceMatrix.array.slice()
  const active = Uint16Array.from({ length: mesh.count }, (_, i) => i)
  const matrix = new T.Matrix4()
  const bounds = Array.from(active, (i) => {
    mesh.getMatrixAt(i, matrix)
    return mesh.geometry.boundingSphere!.clone().applyMatrix4(matrix.premultiply(mesh.matrixWorld))
  })
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return (frustum?: T.Frustum) => {
    if (!mesh.visible) return
    let n = 0
    let changed = false
    for (let i = 0; i < bounds.length; i++) {
      if (frustum && !frustum.intersectsSphere(bounds[i])) continue
      if (active[n] !== i) {
        active[n] = i
        mesh.instanceMatrix.array.set(source.subarray(i * 16, i * 16 + 16), n * 16)
        changed = true
      }
      n++
    }
    mesh.count = n
    if (changed) mesh.instanceMatrix.needsUpdate = true
  }
}

// Exporters may split a large batch into several primitives and assign them
// the same role or even the same material. Keep all of them in the same LOD.
export function prepareGallery(scene: T.Group, atlas: T.Texture): Gallery {
  atlas.colorSpace = T.SRGBColorSpace
  atlas.name = 'Bel Building / west and north street views'
  const pieces = new Map<string, T.Mesh[]>()
  const phase = new T.Vector4()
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
    for (const [label, group] of pieces) {
      const glass = label === 'Glazing' || label === 'Mirror'
      const mat = glass
        ? finishGlass(phase, label === 'Mirror', atlas)
        : finishShop(phase, label, atlas)
      mat.name = label
      for (const object of group) {
        if (Array.isArray(object.material)) throw Error('expected one finish per shop primitive')
        originals.add(object.material)
        object.name = 'bel/model/' + label
        object.material = mat
        if (glass) object.renderOrder = label === 'Glazing' ? 3 : 2
      }
    }
    const fine = [...spectacles, 'Slip'].flatMap((s) => pieces.get(s)!)
    scene.updateMatrixWorld(true)
    const batches = fine.filter((m) => m instanceof T.InstancedMesh).map(windowBatch)
    const clip = new T.Matrix4()
    const frustum = new T.Frustum()
    const show = (key: string, visible: boolean) => {
      for (const part of pieces.get(key)!) part.visible = visible
    }
    let near = false
    return {
      scene,
      update(w, distance, camera) {
        phase.set(w.illumination, w.business.light('glasses'), w.wetness, w.precipitation)
        // All three comparison cameras lie outside the hysteresis band. The view at
        // the crossing (15.05 m) must not depend on which way we approached.
        near = distance < (w.mobile ? 8.5 : 12) + (near ? 1.6 : 0)
        for (const part of fine) part.visible = near
        show('Distant', !near && distance < (w.mobile ? 22 : 32))
        show('Stock', distance < (w.mobile ? 23 : 34))
        show('Ivy', distance < (w.mobile ? 24 : 38))
        if (near) {
          // Wet ground has a second, wider reflected view. A frame outside
          // the main camera can still appear in that view.
          const reflect = w.wetness > 0.002
          if (!reflect)
            frustum.setFromProjectionMatrix(
              clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
            )
          for (const batch of batches) batch(reflect ? undefined : frustum)
        }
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
