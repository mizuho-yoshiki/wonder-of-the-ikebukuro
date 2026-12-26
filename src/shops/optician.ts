import type * as T from 'three'
import type { World } from '../world.ts'
import type { Gallery } from './opticianGallery.ts'

export type ShopPass = 'outside' | 'loading' | 'ready' | 'fallback'
export const shopViews = {
  corner: { x: 42.45, z: -75.5, yaw: 2.73357, pitch: 0.21613, fov: 42.49102 },
  west: { x: 40.03, z: -61.57, yaw: 2.10951, pitch: 0.08282, fov: 66.46014 },
  close: { x: 50.52, z: -63.44, yaw: 2.77639, pitch: -0.20759, fov: 55.02615 },
}
export type ShopView = keyof typeof shopViews
export function shopPose(key: ShopView, portrait: boolean) {
  const pose = shopViews[key]
  if (portrait && key !== 'close') return { ...pose, fov: key === 'corner' ? 77 : 91 }
  return pose
}
const enter = 53
const leave = 72

async function requestGallery() {
  const { loadGallery } = await import('./opticianGallery.ts')
  return loadGallery()
}

// Start preparing the new windows before they are legible. The roof,
// neighbours and the surveyed collision polygon never depend on a download.
export function mountOptician(
  w: World,
  camera: T.Camera,
  original: boolean,
  request = requestGallery,
) {
  const sides = ['station', 'park', 'corner'].map(
    (side) => w.scene.getObjectByName('bel/' + side) as T.Mesh,
  )
  let state: ShopPass = 'outside'
  let gallery: Gallery | undefined
  let applied = false
  let distance = Infinity
  let legacy = original
  let retry = 0
  let failure = 0
  const valid = sides.every((side) => {
    const start = side?.userData.upperStart
    return (
      Number.isInteger(start) &&
      start > 0 &&
      start % 3 === 0 &&
      start < (side.geometry.index?.count ?? 0)
    )
  })
  function switchMesh() {
    const next = !legacy && !!gallery
    if (applied === next) return
    for (const side of sides) {
      const first = next ? side.userData.upperStart : 0
      side.geometry.setDrawRange(first, side.geometry.index!.count - first)
    }
    if (gallery) {
      if (next) gallery.update(w, distance, camera)
      gallery.scene.visible = next
    }
    applied = next
  }
  async function load() {
    state = 'loading'
    try {
      const model = await request()
      if (distance > leave || legacy) {
        model.dispose()
        state = 'outside'
        return
      }
      model.scene.visible = false
      gallery = model
      w.scene.add(model.scene)
      switchMesh()
      state = 'ready'
      failure = 0
    } catch {
      // A lost connection, unsupported decoder or corrupt asset should
      // leave the old three sides intact. Back off after repeated failures.
      gallery?.dispose()
      gallery = undefined
      applied = true
      switchMesh()
      state = 'fallback'
      retry = Math.min(90, 5 * 2 ** Math.min(5, failure++))
    }
  }
  w.tick((_, dt) => {
    const p = camera.position
    distance = Math.hypot(p.x - 48.33, p.z + 61.65)
    if (gallery && distance > leave) {
      const stale = gallery
      gallery = undefined
      switchMesh()
      stale.dispose()
      state = 'outside'
    }
    if (!gallery && state !== 'loading') {
      retry -= dt
      if (!legacy && distance < enter && retry <= 0) {
        if (valid) void load()
        else state = 'fallback'
      }
    } else if (applied) {
      gallery?.update(w, distance, camera)
    }
  })
  return {
    get original() {
      return legacy
    },
    get status() {
      return state
    },
    toggle() {
      // The fallback already displays the old shop. A single click retries.
      if (state !== 'fallback' || legacy) legacy = !legacy
      retry = 0
      switchMesh()
      if (legacy) return 'OWNDAYS　旧版（v1.5.1）'
      if (!valid) return 'OWNDAYS　この地図では旧版を表示'
      if (distance >= enter && !gallery) return 'OWNDAYS　接近時に試作を表示'
      if (state === 'fallback') void load()
      return gallery ? 'OWNDAYS　Blender試作' : 'OWNDAYS　試作の読み込み中'
    },
  }
}
