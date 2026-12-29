import * as T from 'three'
import type { World } from '../world.ts'
import { cafeArc } from './openings.ts'
import { terraceAt, terraceYaw } from '../cafeDeck.ts'
import { pharmacyEdge } from './drugPlan.ts'
import type { StudyGallery } from './studyGallery.ts'
import { coverageMask } from './opticianLevel.ts'
import type { ShopPass } from './optician.ts'

export const studies = ['cafe', 'drug', 'izakaya'] as const
export type Study = (typeof studies)[number]
export const versions = ['old', 'form', 'finish'] as const
export const cafeVersions = ['current', 'counter'] as const
export type ModelVersion = (typeof versions)[number] | (typeof cafeVersions)[number]
export function inCafeStudy(mode?: ModelVersion) {
  return mode === 'current' || mode === 'counter'
}
export function versionOf(value: string | null) {
  return [...versions, ...cafeVersions].find((v) => v === value)
}
export type Site = {
  name: Study
  origin: T.Vector3
  yaw: number
  original: T.Object3D
  opening?: T.Object3D
}
export function siteOf(world: World, name: Study): Site | undefined {
  const original = world.scene.getObjectByName(
    name === 'izakaya' ? 'shop/izakaya' : 'original/' + name,
  )
  if (!original) return
  if (name === 'cafe') {
    const [x, z] = terraceAt(cafeArc.radius, 0)
    return {
      name,
      original,
      origin: new T.Vector3(x, 0, z),
      yaw: terraceYaw - Math.PI / 2,
      opening: world.scene.getObjectByName('closed/cafe'),
    }
  }
  const { origin, yaw } =
    name === 'drug' ? pharmacyEdge(0) : { origin: original.position, yaw: original.rotation.y }
  return { name, origin, yaw, original, opening: original }
}

export function studyRange(distance: number, mobile: boolean) {
  return 1 - T.MathUtils.smoothstep(distance, mobile ? 29 : 37, mobile ? 39 : 48)
}
// Isolate the old shader during the blend. A station wall or a park bench can
// share its material, so never install the dither on the source material.
function legacyFade(root: T.Object3D) {
  const mix = { value: 0 }
  const pairs: { mesh: T.Mesh; base: T.Material; copy: T.Material }[] = []
  let active = false
  let compatible = true
  function unsupported() {
    if (compatible) console.warn('店舗を距離で直接切替', root.name)
    compatible = false
  }
  function init() {
    const duplicates = new Map<T.Material, T.Material>()
    root.traverse((mesh) => {
      if (!(mesh instanceof T.Mesh)) return
      if (Array.isArray(mesh.material)) return unsupported()
      const base: T.Material = mesh.material
      let copy = duplicates.get(base)
      if (!copy) {
        copy = base.clone()
        if (base instanceof T.ShaderMaterial && copy instanceof T.ShaderMaterial)
          copy.uniforms = { ...base.uniforms }
        if ('color' in base && 'color' in copy) copy.color = base.color
        const id = base.customProgramCacheKey()
        copy.customProgramCacheKey = () => id + '-study-fade'
        copy.onBeforeCompile = (shader, renderer) => {
          base.onBeforeCompile(shader, renderer)
          const main = /void\s+main\s*\(\s*(void)?\s*\)\s*\{/
          if (!main.test(shader.fragmentShader)) return unsupported()
          shader.uniforms.studyCoverage = mix
          shader.fragmentShader =
            'uniform float studyCoverage;\n' +
            coverageMask.replace('belSample', 'studySample') +
            shader.fragmentShader.replace(main, '$&\n if(studySample()<studyCoverage) discard;\n')
        }
        duplicates.set(base, copy)
      }
      pairs.push({ mesh, base, copy })
    })
  }
  return (share: number, release = false) => {
    if (compatible && share > 0 && share < 1 && !pairs.length) init()
    // Unexpected material variants must not leave a hole or two overlapping
    // shop fronts. The incoming mesh uses the same effective coverage.
    if (!compatible) share = share >= 0.5 ? 1 : 0
    mix.value = share
    root.visible = share < 1
    const mixed = share > 0 && share < 1
    if (active !== mixed)
      for (const { mesh, base, copy } of pairs) mesh.material = mixed ? copy : base
    if (mixed) for (const { copy, base } of pairs) copy.opacity = base.opacity
    active = mixed
    if (release && pairs.length) {
      for (const copy of new Set(pairs.map((p) => p.copy))) copy.dispose()
      pairs.length = 0
    }
    return share
  }
}

async function requestStudy(world: World, site: Site, counter = false) {
  const { loadStudy } = await import('./studyGallery.ts')
  return loadStudy(world, site, counter)
}
type RecordAtShop = {
  site: Site
  gallery?: StudyGallery
  original: ReturnType<typeof legacyFade>
  status: ShopPass
  distance: number
  loadMs: number
  manualAfter: number
  entered: number
  retry: number
  failures: number
}

// Keep one scene, collision map and clock. Selecting another model never
// recreates the door, actor, wetness, or camera. Near the boundary
// the old street follows the complementary sample mask.
export function mountStudies(
  world: World,
  camera: T.PerspectiveCamera,
  initial: ModelVersion,
  request = requestStudy,
) {
  const stores = new Map<Study, RecordAtShop>()
  for (const name of studies) {
    const site = siteOf(world, name)
    if (site)
      stores.set(name, {
        site,
        original: legacyFade(site.original),
        status: 'outside',
        distance: Infinity,
        loadMs: 0,
        manualAfter: 0,
        entered: 1,
        retry: 0,
        failures: 0,
      })
  }
  // Two GLBs are resident only while comparing near this cafe. Both share
  // the exact same doorway, business hours, collision and fallback model.
  const cafe = stores.get('cafe')
  const counter = cafe && { ...cafe }
  let mode = initial
  let height = 720
  let elapsed = 0
  const mobile = world.mobile
  const load = mobile ? 43 : 53
  const unload = mobile ? 55 : 65
  function selected(r: RecordAtShop) {
    if (r !== cafe || !counter || !inCafeStudy(mode)) return r
    // Leave a complete shop on screen until the requested one is ready.
    const preferred = mode === 'counter' ? counter : r
    return preferred.gallery ? preferred : preferred === r ? counter : r
  }
  function show(base: RecordAtShop) {
    const r = selected(base)
    const g = r.gallery
    const share = base.original(
      g && mode !== 'old' ? r.entered * studyRange(r.distance, mobile) : 0,
    )
    if (base === cafe && counter) {
      const other = r === counter ? cafe : counter
      if (other.gallery) other.gallery.scene.visible = false
    }
    if (!g) return
    g.scene.visible = share > 0
    if (share > 0) g.update(camera, height, share, mode !== 'form')
  }
  async function fetchStore(r: RecordAtShop, manual: boolean) {
    r.status = 'loading'
    // First retry is immediate. Repeated manual failures are throttled
    // independently of the automatic backoff.
    const start = performance.now()
    if (manual && r.failures > 0) r.manualAfter = start + 1000
    const requestedAt = elapsed
    try {
      const next = await request(world, r.site, r === counter)
      r.loadMs = performance.now() - start
      if (r.distance > unload || mode === 'old' || (r === counter && !inCafeStudy(mode))) {
        next.dispose()
        r.status = 'outside'
        return
      }
      r.gallery = next
      next.scene.visible = false
      world.scene.add(next.scene)
      // Fade late arrivals in game time. A slow first boot has no earlier frame.
      r.entered =
        manual ||
        (inCafeStudy(mode) && (r === cafe || r === counter)) ||
        elapsed - requestedAt < 0.28
          ? 1
          : 0
      r.status = 'ready'
      r.failures = 0
      r.retry = 0
      r.manualAfter = 0
      show(r === counter ? cafe! : r)
    } catch (e) {
      r.gallery?.dispose()
      r.gallery = undefined
      show(r === counter ? cafe! : r)
      r.status = 'fallback'
      r.retry = Math.min(90, 5 * 2 ** Math.min(5, r.failures++))
      console.warn('店舗の旧版を表示中', r.site.name, e)
    }
  }
  function advance(r: RecordAtShop, dt: number, manual: boolean, active = true) {
    const p = r.site.origin
    r.distance = Math.hypot(camera.position.x - p.x, camera.position.z - p.z)
    if (!active || r.distance > unload) {
      if (r.gallery) {
        // The current GLB can still be offline when the user exits the
        // comparison. Reveal the street shell if its last replacement leaves.
        if (r !== counter || !cafe?.gallery) r.original(0, true)
        r.gallery.dispose()
        r.gallery = undefined
        r.status = 'outside'
      }
      return
    }
    if (r.gallery) {
      r.entered = manual ? 1 : Math.min(1, r.entered + dt * 2.25)
    } else if (r.status !== 'loading' && mode !== 'old') {
      r.retry -= dt
      if (r.distance < load && (r.retry <= 0 || (manual && performance.now() >= r.manualAfter)))
        void fetchStore(r, manual)
    }
  }
  function update(dt: number, manual = false) {
    elapsed += dt
    for (const r of stores.values()) {
      advance(r, dt, manual)
      if (r === cafe && counter && (inCafeStudy(mode) || counter.gallery))
        advance(counter, dt, manual, inCafeStudy(mode))
      if (r.gallery || (r === cafe && counter?.gallery)) show(r)
    }
  }
  // Shadow maps are normally reused. Invalidate on changes to the actual
  // set of casters, including late loads, evictions and the ends of a fade.
  // Switching from form to finish doesn't move the opaque shell.
  let lastLayout = -1
  world.tick((_, dt) => update(dt))
  return {
    get mode() {
      return mode
    },
    select(next: ModelVersion) {
      mode = next
      update(0, true)
    },
    stores,
    counter,
    shadowsChanged() {
      let layout = counter?.gallery?.scene.visible ? 1 : 0
      for (const r of stores.values()) {
        layout =
          (layout << 2) | (r.site.original.visible ? 1 : 0) | (r.gallery?.scene.visible ? 2 : 0)
      }
      if (layout === lastLayout) return false
      lastLayout = layout
      return true
    },
    setHeight(pixels: number) {
      height = Math.max(1, pixels)
    },
  }
}
