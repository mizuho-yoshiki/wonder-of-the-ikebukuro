import * as T from 'three'
import { reflectedView } from '../pavementWater.ts'
import { elevation } from '../pavement.ts'
import type { World } from '../world.ts'
import { coverageMask } from './opticianLevel.ts'
import { frontLayout, type FrontSite } from './frontSites.ts'
import { shopSight } from './shopSight.ts'
import { streetHours } from './frontHours.ts'
import type { loadFront } from './frontGallery.ts'

type Street = ReturnType<typeof frontLayout>
type Model = Awaited<ReturnType<typeof loadFront>>
type StreetRow = {
  site: FrontSite
  model?: Model
  attempt?: { controller: AbortController; expires: number }
  status: 'outside' | 'loading' | 'ready' | 'fallback'
  distance: number
  exposure: number
  weight: number
  loadMs: number
  failures: number
  retry: number
}
const distanceSheet = new URL('../models/frontStreet.webp', import.meta.url).href
async function getFront(...args: Parameters<typeof loadFront>) {
  const { loadFront } = await import('./frontGallery.ts')
  if (args[3].aborted) throw args[3].reason
  return loadFront(...args)
}

export function streetDistance({ faces }: FrontSite, x: number, z: number) {
  let distance = Infinity
  for (const { l, r, width } of faces) {
    const dx = r[0] - l[0],
      dz = r[1] - l[1]
    const u = x - l[0],
      v = z - l[1]
    const t = T.MathUtils.clamp((dx * u + dz * v) / (width * width), 0, 1)
    distance = Math.min(distance, Math.hypot(u - dx * t, v - dz * t))
  }
  return distance
}

// Lanes behind the perimeter rarely have a clear sightline. The detailed
// models are still used for short views across the boundary.
export function frontRange(mobile: boolean, distant: boolean) {
  const end = distant ? (mobile ? 21 : 28) : mobile ? 37 : 47
  return { full: end - (distant ? 10 : 13), end, load: end + 5, unload: end + 16 }
}
// Maximum outward distance over every return. A side entrance can stay
// visible after the main door passes behind the corner. Keep projecting
// signs in 3D for another two metres, then cross-fade into the same atlas.
export function streetExposure({ faces }: FrontSite, x: number, z: number) {
  let exposure = -Infinity
  for (const { l, r, width } of faces) {
    exposure = Math.max(exposure, ((z - l[1]) * (r[0] - l[0]) - (x - l[0]) * (r[1] - l[1])) / width)
  }
  return exposure
}
// In alleys the nearest storefront is often behind the walker. Prioritise
// the wall in the centre of a short view, then prefetch in distance order.
// Use finite edges, otherwise the extension of a side wall can win.
function priority(row: StreetRow, x: number, z: number, dir: T.Vector3) {
  let score = row.distance
  const reach = 12
  if (score > reach) return score
  for (const { l, r, width } of row.site.faces) {
    const dx = (r[0] - l[0]) / width,
      dz = (r[1] - l[1]) / width
    const rate = dir.x * dz - dir.z * dx
    if (rate < 0.001) continue
    const t = ((z - l[1]) * dx - (x - l[0]) * dz) / rate
    if (t < 0 || t > reach) continue
    const at = (x - l[0] + t * dir.x) * dx + (z - l[1] + t * dir.z) * dz
    if (at >= 0 && at <= width) score = Math.min(score, t - reach)
  }
  return score
}
// A single shadow caster and a single draw for the whole distant layer.
// Discard the exact complementary pixels to the incoming Blender geometry.
// The walls still exist if either the shared texture or a GLB isn't available.
function streetPlanes(layout: Street, states: T.Vector3[]) {
  const xyz: number[] = [],
    uv: number[] = [],
    attr: number[] = [],
    indices: number[] = []
  const { width, height } = layout
  for (const [index, { faces, level, roof }] of layout.sites.entries()) {
    for (const { l, r, u, v, w, h } of faces) {
      const i = xyz.length / 3
      for (const top of [false, true])
        for (const right of [false, true]) {
          const [x, z] = right ? r : l
          const y = top ? roof : level - 0.2
          xyz.push(x, y, z)
          uv.push((u + (right ? w - 0.5 : 0.5)) / width, 1 - (v + (top ? 0.5 : h - 0.5)) / height)
          attr.push(index, y - level)
        }
      indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('front', new T.Float32BufferAttribute(attr, 2))
  geo.setIndex(indices)
  const texture = { map: { value: null as T.Texture | null }, loaded: { value: 0 } }
  const night = { value: 0 }
  const mats = new T.MeshBasicMaterial({ side: T.DoubleSide })
  mats.customProgramCacheKey = () => 'front-street-' + states.length
  mats.onBeforeCompile = (s) => {
    s.uniforms.viewStates = { value: states }
    s.uniforms.plate = texture.map
    s.uniforms.available = texture.loaded
    s.uniforms.night = night
    s.vertexShader =
      'varying vec4 sheet; attribute vec2 front;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n sheet=vec4(uv,front);',
      )
    s.fragmentShader =
      coverageMask +
      `
      varying vec4 sheet;
      uniform vec3 viewStates[${states.length}];
      uniform sampler2D plate;
      uniform float available,night;
    ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      vec3 state=viewStates[int(sheet.z+.5)];
      if(belSample()<state.x)discard;
      vec3 baked=mix(vec3(.324,.304,.27),texture2D(plate,sheet.xy).rgb,available);
      float ground=1.-smoothstep(3.213,4.487,sheet.w);
      float bright=smoothstep(.145,.64,dot(baked,vec3(.25,.64,.11)));
      vec3 outside=mix(vec3(1.28,1.321,1.38),vec3(.172,.192,.284),night);
      float sign=state.y*ground*(.328+.672*bright);
      vec3 lamps=mix(vec3(1.,.628,.358),vec3(1.,.975,.93),state.z);
      diffuseColor.rgb=baked*(outside+lamps*sign*(.251+.884*night));
    `,
      )
  }
  const plane = new T.Mesh(geo, mats)
  plane.name = 'street/distant'
  plane.castShadow = true
  return { plane, night, texture }
}

export function mountFronts(
  world: World,
  camera: T.PerspectiveCamera,
  buildings: Parameters<typeof frontLayout>[0],
  request: typeof getFront = getFront,
  readSheet = () => new T.TextureLoader().loadAsync(distanceSheet),
) {
  const layout = frontLayout(buildings)
  const rows: StreetRow[] = layout.sites.map((site) => ({
    site,
    distance: Infinity,
    exposure: 0,
    status: 'outside',
    weight: 0,
    failures: 0,
    retry: 0,
    loadMs: 0,
  }))
  const states = rows.map((r) => new T.Vector3(0, 1, r.site.tone))
  const { plane, night, texture } = streetPlanes(layout, states)
  world.scene.add(plane)
  const mobile = world.mobile
  const ranges = rows.map((r) => frontRange(mobile, r.site.distant))
  const limit = mobile ? 1 : 2
  let height = 720,
    pending = 0
  const eye = new T.Matrix4()
  const reflection = new T.Matrix4(),
    mirror = new T.PerspectiveCamera()
  let wet = false
  const timeout = 25_000
  let sheetExpiry = Infinity
  let sheetAttempt = 0
  let pageRetry = 0
  function read() {
    const attempt = ++sheetAttempt
    sheetExpiry = performance.now() + timeout
    pageRetry = Infinity
    void readSheet()
      .then((t) => {
        if (attempt !== sheetAttempt) return t.dispose()
        sheetExpiry = Infinity
        t.colorSpace = T.SRGBColorSpace
        t.anisotropy = mobile ? 1 : 4
        texture.map.value = t
        texture.loaded.value = 1
      })
      .catch((e) => {
        if (attempt !== sheetAttempt) return
        sheetExpiry = Infinity
        pageRetry = 25
        console.warn('街路の遠景を再取得します', e)
      })
  }
  read()
  function display(r: StreetRow, i: number) {
    const range = ranges[i]
    const power = streetHours(r.site, world.minute)
    const outward = T.MathUtils.smoothstep(r.exposure, -6, -2)
    const share =
      r.weight * outward * (1 - T.MathUtils.smoothstep(r.distance, range.full, range.end))
    states[i].set(share, power, r.site.tone)
    r.model?.update(
      world,
      camera,
      height,
      share,
      power,
      1 - power,
      eye,
      wet ? reflection : undefined,
    )
  }
  function outside(r: StreetRow, i: number) {
    return r.distance > ranges[i].unload || r.exposure < -17
  }
  function fallback(r: StreetRow, i: number, error: unknown) {
    r.model?.dispose()
    r.model = undefined
    r.weight = 0
    r.status = 'fallback'
    r.retry = Math.min(90, 5 * 2 ** Math.min(5, r.failures++))
    display(r, i)
    console.warn('街路の遠景モデルを維持', r.site.name, error)
  }
  // Return the slot synchronously. A decode already in progress may still
  // resolve after cancellation, even after revisiting the same building.
  function cancel(r: StreetRow, i: number, stalled: boolean) {
    const attempt = r.attempt!
    r.attempt = undefined
    pending--
    attempt.controller.abort()
    if (stalled) fallback(r, i, Error('Shop request timeout'))
    else r.status = 'outside'
  }
  async function load(i: number) {
    const r = rows[i]
    const start = performance.now()
    const attempt = { controller: new AbortController(), expires: start + timeout }
    r.attempt = attempt
    pending++
    r.status = 'loading'
    try {
      const gallery = await request(r.site, layout, texture, attempt.controller.signal)
      if (r.attempt !== attempt) {
        gallery.dispose()
        return
      }
      r.loadMs = performance.now() - start
      r.model = gallery
      r.status = 'ready'
      r.failures = 0
      r.weight = 0
      gallery.scene.visible = false
      world.scene.add(gallery.scene)
      display(r, i)
    } catch (e) {
      if (r.attempt === attempt) fallback(r, i, e)
    } finally {
      if (r.attempt === attempt) {
        r.attempt = undefined
        pending--
      }
    }
  }

  const sight = shopSight(world.scene)
  const family = rows.findIndex((r) => r.site.name === 'family')
  const direction = new T.Vector3()
  function update(_: number, dt: number) {
    const now = performance.now()
    if ((pageRetry -= dt) <= 0 || now >= sheetExpiry) read()
    night.value = world.illumination
    const { x, z } = camera.position
    eye.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    wet = world.wetness > 0.002
    if (wet) {
      reflectedView(mirror, camera, elevation(x, z))
      reflection.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    }
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i]
      r.distance = streetDistance(r.site, x, z)
      r.exposure = streetExposure(r.site, x, z)
      if (r.attempt && outside(r, i)) cancel(r, i, false)
      else if (r.attempt && now >= r.attempt.expires) cancel(r, i, true)
      if (r.model && outside(r, i)) {
        r.model.dispose()
        r.model = undefined
        r.status = 'outside'
        r.weight = 0
      } else if (r.model) {
        r.weight = Math.min(1, r.weight + dt * 2.8)
      }
      r.retry = Math.max(0, r.retry - dt)
      display(r, i)
    }
    // Always restore on rain, fallback or the first frame of a fade.
    sight(camera, family >= 0 && !wet && states[family].x === 1 ? rows[family].model?.scene : undefined)
    // Re-evaluate the nearest requests each frame, never drain an obsolete
    // queue after a jump between the station and the northern lanes.
    direction.set(0, 0, -1).applyQuaternion(camera.quaternion)
    while (pending < limit) {
      let next = -1,
        min = Infinity
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i]
        if (
          r.exposure <= -10 ||
          r.distance >= ranges[i].load ||
          r.model ||
          r.status === 'loading' ||
          r.retry
        )
          continue
        const score = priority(r, x, z, direction)
        if (score < min) {
          next = i
          min = score
        }
      }
      if (next < 0) break
      void load(next)
    }
  }
  world.tick(update)
  return {
    rows,
    states,
    texture,
    setPixels(pixels: number) {
      height = Math.max(1, pixels)
    },
  }
}
