import * as T from 'three'
import { studioModel, studioResources, studioSurface } from './studioAsset.ts'
import type { World } from '../world.ts'
import type { Site } from './study.ts'
import { winterLights } from '../west.ts'
import { terraceYaw } from '../cafeDeck.ts'
import { cafeDoorAngle, slidingTravel, pubDoor, leafTravel } from './openings.ts'
import { studyUniforms, studyMaterial, terraceLights } from './studyMaterial.ts'
import { setShopLight } from './retailLight.ts'
import { streetImage } from './retailMaterial.ts'
import { awaitingClearance } from './dining.ts'

const files = {
  cafe: new URL('../models/cafeStudy.glb', import.meta.url).href,
  drug: new URL('../models/drugStudy.glb', import.meta.url).href,
  izakaya: new URL('../models/izakayaStudy.glb', import.meta.url).href,
}
const reflection = new URL('../models/ringStreet.webp', import.meta.url).href
export type StudyGallery = {
  scene: T.Group
  update: (camera: T.PerspectiveCamera, height: number, share: number, finish: boolean) => void
  dispose: () => void
}

// A comparison holds two independent interiors but needs only one image
// of the square. Keep the texture until both users, including late arrivals,
// are gone. A failed download still has the existing sky fallback.
const plazaMaps = new WeakMap<World, { texture: Promise<T.Texture | null>; users: number }>()
export async function cafeReflection(w: World) {
  const shared = plazaMaps.get(w) ?? {
    texture: new T.TextureLoader().loadAsync(reflection).catch(() => null),
    users: 0,
  }
  plazaMaps.set(w, shared)
  shared.users++
  const atlas = await shared.texture
  if (atlas) atlas.colorSpace = T.SRGBColorSpace
  let released = false
  return {
    atlas,
    release() {
      if (released) return
      released = true
      if (--shared.users === 0) {
        atlas?.dispose()
        plazaMaps.delete(w)
      }
    },
  }
}

export async function loadStudy(w: World, site: Site, counter = false): Promise<StudyGallery> {
  const prototype = counter && site.name === 'cafe'
  const url = prototype
    ? new URL('../models/cafeCounter.glb', import.meta.url).href
    : files[site.name]
  const scene = await studioModel(url)
  const ring = site.name === 'cafe'
  const probe = ring ? await cafeReflection(w) : undefined
  const gallery = prepareStudy(w, site, scene, probe?.atlas ?? null, probe?.release, prototype)
  if (prototype) gallery.scene.name = 'study/cafeCounter'
  return gallery
}

// The map of the plaza is owned by the café. The two street views are
// already used by adjacent stores and belong to their world cache.
export function prepareStudy(
  w: World,
  site: Site,
  scene: T.Group,
  atlas: T.Texture | null,
  releaseProbe = () => atlas?.dispose(),
  counter = false,
): StudyGallery {
  const { name } = site
  const ring = name === 'cafe'
  const probe = ring
    ? { map: { value: atlas }, loaded: { value: Number(!!atlas) } }
    : streetImage(w, false, false)
  const u = studyUniforms(site, probe)
  const bulbs = ring ? terraceLights(u) : undefined
  const finishByKey = new Map<string, ReturnType<typeof studyMaterial>>()
  const { materials, meshes, dispose: release } = studioResources(scene)
  const labels = new Set<string>()
  const left = new T.Group(),
    right = new T.Group()
  const clearing: T.Mesh[] = []
  const noren: T.Mesh[] = []
  const detail: { mesh: T.Mesh; bounds: T.Sphere; threshold: number }[] = []
  const dispose = () => {
    release()
    bulbs?.geometry.dispose()
    bulbs?.material.dispose()
    releaseProbe()
  }
  try {
    if (ring && w.cafeTrial && !atlas) throw Error('Missing cafe reflection for comparison')
    scene.name = 'study/' + name
    left.name = 'door/left'
    right.name = 'door/right'
    scene.add(left, right)
    scene.updateMatrixWorld(true)
    for (const mesh of meshes) {
      const m = studioSurface(mesh, name)
      const label = m.name
      labels.add(label)
      // Reparent in model space; quantization lives on the original parents.
      if (label.startsWith('Left_')) left.attach(mesh)
      if (label.startsWith('Right_')) right.attach(mesh)
      if (label.startsWith('Clearing_')) clearing.push(mesh)
      if (label.startsWith('Noren_')) noren.push(mesh)
      const hasColor = !!mesh.geometry.getAttribute('color')
      const key = label + '/' + Number(hasColor)
      const batch =
        finishByKey.get(key) ??
        studyMaterial(
          label,
          m,
          u,
          hasColor,
          undefined,
          ring ? w.cafeTrial : undefined,
          ring && counter,
        )
      finishByKey.set(key, batch)
      materials.add(batch.material)
      mesh.material = batch.material
      mesh.name = scene.name + '/' + label
      // The roof, frame and solid walls cast into the existing daylight map.
      // Glass, price tags, movable leaves and repeated goods don't need a pass.
      mesh.castShadow =
        !(mesh instanceof T.InstancedMesh) &&
        (label === 'Wall' || label === 'Iron' || label === 'Oak' || label === 'Cotton')
      if (label.endsWith('Glass')) mesh.renderOrder = 3
      if (label.endsWith('Case')) mesh.renderOrder = 2
      if (label === 'Shade') mesh.renderOrder = -1
      if (ring && label === 'Letter') mesh.renderOrder = 4
    }
    const required = ['Wall', 'Iron', 'Glass', 'Glow', 'Object', 'Letter', 'Print', 'Tag', 'Shade']
    if (name !== 'drug') required.push('Left_Glass', 'Right_Glass')
    if (name === 'izakaya')
      required.push('Clearing_Object', 'Clearing_Case', 'Noren_Print', 'Noren_Cotton')
    if (required.some((k) => !labels.has(k))) throw Error('Incomplete store ' + name)
    if (bulbs) scene.add(bulbs)
    scene.position.copy(site.origin)
    scene.rotation.y = site.yaw
    scene.updateMatrixWorld(true)
    for (const mesh of meshes) {
      if (Array.isArray(mesh.material)) continue
      const key = mesh.material.name + '/' + Number(!!mesh.geometry.getAttribute('color'))
      const threshold = finishByKey.get(key)!.threshold
      if (!threshold) continue
      const shape = mesh instanceof T.InstancedMesh ? mesh : mesh.geometry
      if (!shape.boundingSphere) shape.computeBoundingSphere()
      detail.push({
        mesh,
        threshold,
        bounds: shape.boundingSphere!.clone().applyMatrix4(mesh.matrixWorld),
      })
    }
    // Same opening, latch and travel as the collision and opening-hours logic.
    const angle = ring ? cafeDoorAngle + terraceYaw : 0
    const travel = new T.Vector3(Math.cos(angle), 0, Math.sin(angle)).multiplyScalar(
      ring ? slidingTravel : pubDoor.span * leafTravel,
    )
    return {
      scene,
      dispose,
      update(camera, height, share, finish) {
        setShopLight(u.shopPhase.value, w, w.business.light(name === 'drug' ? 'matsukiyo' : name))
        const winter = !!bulbs && finish && (w.winterView || winterLights(w.season, w.minute))
        if (bulbs) bulbs.visible = winter && u.shopPhase.value.y > 0
        u.look.value.set(share, Number(finish), Number(winter), 0)
        const p = camera.position
        const scale = height * 0.5 * camera.projectionMatrix.elements[5]
        u.viewScale.value.set(p.x, p.y, p.z, scale)
        for (const { mesh, bounds, threshold } of detail)
          mesh.visible = bounds.distanceToPoint(p) < scale / threshold
        const slide = site.opening?.userData[ring ? 'aperture' : 'slide'] ?? 0
        left.position.copy(travel).multiplyScalar(-slide)
        right.position.copy(travel).multiplyScalar(slide)
        if (noren.length) {
          const open = w.business.shutter('izakaya') < 0.05
          for (const o of noren) o.visible = open
        }
        if (clearing.length) {
          const used = awaitingClearance(w.minute)
          for (const o of clearing) o.visible = used
        }
      },
    }
  } catch (e) {
    dispose()
    throw e
  }
}
