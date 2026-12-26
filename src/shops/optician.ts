import type * as T from 'three'
import type { World } from '../world.ts'
import type { Gallery } from './opticianGallery.ts'
import { facadeBlend, fullDetail, loadAt, showroomShare, unloadAt } from './opticianLevel.ts'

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
  const blend = facadeBlend(w)
  let arrival = 1
  let waiting = 0
  let bufferHeight = 800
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
  function switchMesh(dt = 0) {
    arrival = Math.min(1, arrival + dt * 2)
    const next = !legacy && gallery ? showroomShare(distance) * arrival : 0
    if ((blend.value === 1) !== (next === 1)) {
      for (const side of sides) {
        const first = next === 1 ? side.userData.upperStart : 0
        side.geometry.setDrawRange(first, side.geometry.index!.count - first)
      }
    }
    blend.value = next
    if (gallery) {
      if (next > 0) gallery.update(w, camera, bufferHeight, next)
      gallery.scene.visible = next > 0
    }
  }
  async function load(manual = false) {
    state = 'loading'
    waiting = 0
    const approaching = distance > fullDetail || failure > 0
    try {
      const model = await request()
      if (distance > unloadAt || legacy) {
        model.dispose()
        state = 'outside'
        return
      }
      model.scene.visible = false
      gallery = model
      w.scene.add(model.scene)
      // Fade after a visible wait, including an automatic retry nearby.
      // An explicit comparison always selects the requested version immediately.
      arrival = !manual && (approaching || waiting > 0.25) ? 0 : 1
      switchMesh()
      state = 'ready'
      failure = 0
    } catch {
      // A lost connection, unsupported decoder or corrupt asset should
      // leave the old three sides intact. Back off after repeated failures.
      gallery?.dispose()
      gallery = undefined
      switchMesh()
      state = 'fallback'
      retry = Math.min(90, 5 * 2 ** Math.min(5, failure++))
    }
  }
  w.tick((_, dt) => {
    if (state === 'loading') waiting += dt
    const p = camera.position
    distance = Math.hypot(p.x - 48.33, p.z + 61.65)
    if (gallery && distance > unloadAt) {
      const stale = gallery
      gallery = undefined
      switchMesh()
      stale.dispose()
      state = 'outside'
    }
    if (!gallery && state !== 'loading') {
      retry -= dt
      if (!legacy && distance < loadAt && retry <= 0) {
        if (valid) void load()
        else state = 'fallback'
      }
    } else if (gallery && !legacy) {
      switchMesh(dt)
    }
  })
  return {
    setBufferHeight(pixels: number) {
      bufferHeight = Math.max(1, pixels)
    },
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
      arrival = 1
      switchMesh()
      if (legacy) return 'OWNDAYS　旧版（v1.5.1）'
      if (!valid) return 'OWNDAYS　この地図では旧版を表示'
      if (distance >= loadAt && !gallery) return 'OWNDAYS　接近時に試作を表示'
      if (!gallery && state !== 'loading') void load(true)
      return gallery ? 'OWNDAYS　Blender試作' : 'OWNDAYS　試作の読み込み中'
    },
  }
}
