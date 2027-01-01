import { boardLight, circuits, projectBoards } from './gokoBoards.ts'
import {
  izumiPortal,
  atOutfitter,
  atOffice,
  officeCases,
  annexShops,
  annexCeiling,
  annexFront,
  annexYaw,
  parkYaw,
  arcadeLeft,
  arcadeRight,
  arcadeDepth,
  arcadeSoffit,
  porchPiers,
  civicProps,
  northPiers,
  towerEdge,
  towerSetback,
  towerSoffit,
  towerProps,
  towerReturn,
} from './junctionSites.ts'
import { AssetError, tracked, onReturn, retrySeconds, type Progress } from './transfer.ts'
import * as T from 'three'
import { maxStrips, plateLight, storeIndex } from './frontMatch.ts'
import { reflectedView } from '../pavementWater.ts'
import { elevation } from '../pavement.ts'
import type { World } from '../world.ts'
import { coverageMask } from './opticianLevel.ts'
import { bookshopRoof, bookshopEaves, frontLayout, type FrontSite, junction } from './frontSites.ts'
import { shopSight } from './shopSight.ts'
import { streetHours, tenantLights } from './frontHours.ts'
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
  close: boolean
  blend: number
  arrival: number
  detail: number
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
  for (const { l, r, width, tier } of faces) {
    if (tier) continue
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
export function frontRange(mobile: boolean, distant: boolean, name = '') {
  // Exchange depth where both layers still carry identical print. A
  // separate, longer approach reveals true materials and working lights.
  if (junction.has(name)) {
    // The transfer and eviction radii stay at the original distances.
    // Reuse four metres of the preloaded band instead of fetching neighbours.
    const ramp =
      name === 'tower' ? (mobile ? 68 : 74) : name === 'civic' ? (mobile ? 51 : 57) : mobile ? 37 : 47
    return {
      full: ramp - 15,
      end: ramp + 4,
      load: ramp + (name === 'tower' ? 6 : 5),
      unload: ramp + (name === 'tower' ? 17 : 16),
    }
  }
  const end = distant ? (mobile ? 21 : 28) : mobile ? 37 : 47
  return { full: end - (distant ? 10 : 13), end, load: end + 5, unload: end + 16 }
}
// Maximum outward distance over every return. A side entrance can stay
// visible after the main door passes behind the corner. Keep projecting
// signs in 3D for another two metres, then cross-fade into the same atlas.
const annexSetback = Math.max(...annexShops.map((b) => b.depth))
export function streetExposure({ name, faces }: FrontSite, x: number, z: number) {
  let exposure = -Infinity
  for (const { l, r, width, tier, edge } of faces) {
    if (tier) continue
    // The camera can cross the old building line in either C1b lobby.
    // Do not fade the stairs or the lift while standing under their hood.
    const setback =
      edge !== 0 ? 0 : name === 'tower' ? towerSetback : name === 'superhotel' ? annexSetback : 0
    exposure = Math.max(
      exposure,
      setback + ((z - l[1]) * (r[0] - l[0]) - (x - l[0]) * (r[1] - l[1])) / width,
    )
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
  for (const { l, r, width, tier } of row.site.faces) {
    if (tier) continue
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
function streetPlanes(layout: Street, states: T.Vector4[]) {
  const xyz: number[] = [],
    uv: number[] = [],
    attr: number[] = [],
    indices: number[] = []
  const { width, height } = layout
  const sheets = new Map<string, Float32Array<ArrayBuffer>>()
  for (const [index, { name, faces, level, roof }] of layout.sites.entries()) {
    const strips = new Float32Array(maxStrips * 12)
    let used = 0
    sheets.set(name, strips)
    for (const { edge, l, r, u, v, w, h, tier, plate, width: span } of faces) {
      const bottom = tier ? level + tier.sill : level - 0.2
      const high = tier ? level + tier.top : roof
      // Orthographic Cycles plates. Preserve each mullion's horizontal
      // coordinate across a setback. Do not squeeze an entire side panel
      // between a recessed window and the next corner.
      function project(x: number, z: number) {
        const along = ((x - l[0]) * (r[0] - l[0]) + (z - l[1]) * (r[1] - l[1])) / span
        return T.MathUtils.clamp((along - (plate?.start ?? 0)) / (plate?.span ?? span), 0, 1)
      }
      function strip(a: number[], b: number[], low: number, top: number) {
        const i = xyz.length / 3
        for (const y of [low, top])
          for (const right of [false, true]) {
            const [x, z] = right ? b : a
            xyz.push(x, y, z)
            const t = (high - y) / (high - bottom)
            uv.push((u + 0.5 + project(x, z) * (w - 1)) / width, 1 - (v + 0.5 + t * (h - 1)) / height)
            attr.push(index, y - level)
          }
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          q = i * 2
        if (top > low && dx * dx + dz * dz > 1e-6) {
          // An oversized future site can still use the regular depth
          // transition. Never truncate walls or fail the rest of the map.
          if (used >= strips.length) sheets.delete(name)
          else
            strips.set(
              [
                a[0],
                a[1],
                dx,
                dz,
                low,
                top,
                1 / (dx * dx + dz * dz),
                1 / (top - low),
                uv[q],
                uv[q + 1],
                uv[q + 2] - uv[q],
                uv[q + 5] - uv[q + 1],
              ],
              used,
            )
          used += 12
        }
        indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
      }
      // Even during a failed fetch, the distance layer must leave the
      // sheltered forecourt open. The return is set back behind the columns.
      if (name === 'tower' && !tier && [0, 1, 4].includes(edge)) {
        const seam = level + towerSoffit
        strip(l, r, seam, high)
        strip(
          edge === 4 ? l : towerEdge[edge === 0 ? 0 : 1],
          edge === 1 ? towerReturn : towerEdge[edge === 4 ? 0 : 1],
          bottom,
          seam,
        )
        if (edge === 1) strip(towerReturn, r, bottom, seam)
      } else if (name === 'rikkyo' && !tier) {
        // Kaname_rikkyo.py: the survey folds between the white facade
        // and the bookseller. The upper masses don't meet at this crease.
        const parapet = level + bookshopEaves
        strip(l, r, bottom, parapet)
        const c = (r[0] - l[0]) / span,
          s = (r[1] - l[1]) / span
        const at = (x: number, d: number) => [l[0] + x * c + d * s, l[1] + x * s - d * c]
        if (edge === 13) {
          // The Life Support sign is on legs. Keep the slit of sky below it.
          strip(at(0.196, 0.049), at(8.398, 0.049), level + 17.3145, level + 19.5495)
        } else if (edge === 0) {
          // Move only the penthouse back 3.49 m. Its two cheeks sample
          // the same plate at their outer edges when seen up the avenue.
          const [a, b, backB, backA] = bookshopRoof(l, r)
          strip(a, b, parapet, high)
          strip(backA, a, parapet, high)
          strip(b, backB, parapet, high)
        }
      } else if (name === 'superhotel' && !tier && edge === 0) {
        strip(l, r, level + annexCeiling, high)
        // The face of a jamb is bronze but the wall behind it is tiled.
        // Keep the turns in the ray table as well as the distance mesh.
        // Otherwise the image seen through the lift replaces half the
        // central mullion when approaching from the opposite pavement.
        const profile = annexFront()
        for (let j = 1; j < profile.length; j++)
          strip(profile[j - 1], profile[j], bottom, level + annexCeiling)
        // The outer face along Veloce is the permanent hotelReturn in
        // blocks.ts. A second strip there is nearly coplanar at the corner.
      } else if (name === 'goko' && !tier && edge === 5) {
        // Leave both independent ground-floor shopfronts exposed even
        // during a cold start or retry. Match the sill in goko.py.
        const corner = [l[0] + (r[0] - l[0]) / 3, l[1] + (r[1] - l[1]) / 3]
        strip(l, corner, bottom, high)
        strip(corner, r, level + 3.755, high)
      } else if (name === 'westpark' && !tier && edge === 14) {
        const ceiling = level + arcadeSoffit
        strip(l, r, ceiling, high)
        strip(l, atOutfitter(arcadeLeft, 0), bottom, ceiling)
        strip(
          atOutfitter(arcadeLeft, arcadeDepth),
          atOutfitter(arcadeRight, arcadeDepth),
          bottom,
          ceiling,
        )
        strip(atOutfitter(arcadeRight, 0), r, bottom, ceiling)
      } else strip(l, r, bottom, high)
    }
    const site = layout.sites[index]
    if (
      name !== 'tower' &&
      name !== 'civic' &&
      name !== 'westpark' &&
      name !== 'superhotel' &&
      name !== 'rikkyo' &&
      !site.boards
    )
      continue
    // Short prisms in the same indexed batch remain available even without
    // a network connection. Normals and paint are constant per face. Negative
    // heights below the foundations distinguish linear RGB from sign prints.
    function face(points: number[][], color: number, shade: number) {
      const i = xyz.length / 3
      const tint = new T.Color(color).multiplyScalar(shade)
      for (const p of points) {
        xyz.push(p[0], p[1] + level, p[2])
        uv.push(tint.r, tint.g)
        attr.push(index, -2 - tint.b)
      }
      for (let n = 2; n < points.length; n++) indices.push(i, i + n - 1, i + n)
    }
    function prism(x: number, z: number, yaw: number) {
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      return function piece(
        w: number,
        d: number,
        b: number,
        t: number,
        rgb: number,
        side = 0,
        back = 0,
        sides = 4,
      ) {
        const outline = Array.from({ length: sides }, (_, i) => {
          const a = ((i + 0.5) * 2 * Math.PI) / sides,
            scale = sides === 4 ? Math.SQRT1_2 : 0.5
          const u = side + w * scale * Math.cos(a),
            v = back + d * scale * Math.sin(a)
          return [x + u * c - v * s, z - u * s - v * c]
        })
        const ring = (h: number) => outline.map(([a, b]) => [a, h, b])
        const hi = ring(t),
          lo = ring(b)
        face(hi, rgb, 1)
        if (b > 0) face(lo, rgb, 0.41)
        for (let j = 0; j < sides; j++) {
          const next = (j + 1) % sides
          face(
            [lo[j], lo[next], hi[next], hi[j]],
            rgb,
            0.61 + 0.179 * Math.sin((2 * Math.PI * (j + 1)) / sides),
          )
        }
      }
    }
    if (site.boards) {
      projectBoards(site, face, (points, label) => {
        const print = layout.lettering.find((entry) => entry.label === label)
        if (!print || circuits[label] === undefined) throw new Error('Missing projecting sign: ' + label)
        const i = xyz.length / 3
        points.forEach(([x, y, z], j) => {
          xyz.push(x, y + level, z)
          const u = print.u + 0.5 + (j === 1 || j === 2 ? print.w - 1 : 0)
          const v = print.v + 0.5 + (j < 2 ? print.h - 1 : 0)
          uv.push(u / width, 1 - v / height)
          attr.push(index, circuits[label])
        })
        indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
      })
      if (name === 'goko') continue
    }
    if (name === 'rikkyo') {
      const lo = izumiPortal.map(([x, z]) => [x, -0.18, z]),
        hi = izumiPortal.map(([x, z]) => [x, 16.05, z])
      face(hi, 0x847d71, 1)
      for (let i = 0; i < lo.length; i++) {
        const next = (i + 1) % lo.length
        face([lo[i], lo[next], hi[next], hi[i]], 0x847d71, i === 0 ? 0.96 : 0.75)
      }
      continue
    }
    if (name === 'superhotel') {
      const piece = prism(...site.origin, annexYaw)
      for (const { l, r, depth } of annexShops)
        piece(
          r - l,
          depth,
          annexCeiling,
          annexCeiling + 0.04,
          l < 1 ? 0xcac7c2 : 0xa88247,
          (l + r) / 2,
          depth / 2,
        )
      continue
    }
    if (name === 'westpark') {
      const inside = [
        atOutfitter(arcadeLeft, 0),
        atOutfitter(arcadeRight, 0),
        atOutfitter(arcadeRight, arcadeDepth),
        atOutfitter(arcadeLeft, arcadeDepth),
      ]
      face(
        inside.map(([x, z]) => [x, arcadeSoffit, z]),
        0xb48157,
        0.84,
      )
      for (const u of [arcadeLeft, arcadeRight]) {
        // Both sides of the lining are visible. Meet the ceiling and
        // outer frame exactly instead of boxing in the narrow reveal.
        const [x, z] = atOutfitter(u, 0),
          [u1, v1] = atOutfitter(u, arcadeDepth)
        face(
          [
            [x, -0.16, z],
            [u1, -0.16, v1],
            [u1, arcadeSoffit, v1],
            [x, arcadeSoffit, z],
          ],
          0x987251,
          0.74,
        )
      }
      for (const [u, d, w, t, top, tint] of porchPiers) {
        const piece = prism(...atOutfitter(u, d), parkYaw)
        if (top < 0.85) {
          piece(w, t, top - 0.063, top, tint)
          for (const side of [-0.682, 0.682]) piece(w, 0.068, -0.008, top, tint, 0, side)
        } else
          piece(w, t, top < 1.8 ? 0.104 : top < 3 ? 0.619 : -0.14, top, tint, 0, 0, u === 5.63 ? 8 : 4)
      }
      continue
    }
    if (name === 'civic') {
      for (const {
        center: [x, z],
        yaw,
        w,
        d,
        tint,
        base,
        top,
        round,
      } of civicProps((i) => faces[i])) {
        const piece = prism(x, z, yaw)
        piece(w, d, base, top, tint, 0, 0, round ? 20 : 4)
        if (round) {
          for (const u of [-0.547, 0.547]) piece(0.042, 0.042, 0.117, 2.55, 0xaaa6a1, u, 1.982)
        }
      }
      continue
    }
    // Three sides and a lid on the visible part of each case. The back is
    // buried in the wall. Stay in the existing 800-triangle distance budget.
    for (const { u, half, depth, base, top, paint } of officeCases) {
      const corner = (side: number, d: number, h: number) => {
        const [x, z] = atOffice(u + side * half, d)
        return [x, h, z]
      }
      const rim = (h: number) => [
        corner(-1, 0, h),
        corner(-1, -depth, h),
        corner(1, -depth, h),
        corner(1, 0, h),
      ]
      const lo = rim(base),
        hi = rim(top)
      for (let n = 0; n < 3; n++)
        face([lo[n], lo[n + 1], hi[n + 1], hi[n]], paint, n === 1 ? 0.88 : 0.62)
      face(hi, paint, 1)
    }
    const frontage = faces.find((f) => !f.tier && f.edge === 0)!
    face(
      [frontage.l, frontage.r, towerEdge[1], towerEdge[0]].map(([x, z]) => [x, towerSoffit, z]),
      0x77726a,
      0.74,
    )
    const side = faces.find((f) => !f.tier && f.edge === 1)!
    face(
      [side.l, side.r, towerReturn, towerEdge[1]].map(([x, z]) => [x, towerSoffit, z]),
      0x74716c,
      0.71,
    )
    for (const {
      kind,
      center: [x, z],
      yaw,
    } of towerProps) {
      const piece = prism(x, z, yaw)
      if (kind === 'pillar') {
        for (const part of [northPiers.shaft, northPiers.foot])
          piece(part.width, part.depth, part.base, part.top, part.paint, 0, part.back)
      } else if (kind === 'table') {
        piece(0.426, 0.426, -0.16, 0.039, 0x282322, 0, 0, 6)
        piece(0.09, 0.09, 0.033, 0.709, 0x282322)
        piece(0.684, 0.684, 0.703, 0.757, 0x594338, 0, 0, 10)
      } else {
        piece(0.424, 0.425, 0.444, 0.492, 0x754528)
        piece(0.431, 0.052, 0.676, 0.832, 0x573426, 0, 0.232)
        for (const u of [-0.17, 0.17])
          for (const v of [-0.182, 0.21])
            piece(0.034, 0.035, -0.098, v > 0 ? 0.777 : 0.45, 0x292426, u, v)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('front', new T.Float32BufferAttribute(attr, 2))
  geo.setIndex(indices)
  const texture = {
    sheets,
    develop: { value: 0 },
    map: { value: null as T.Texture | null },
    loaded: { value: 0 },
  }
  const night = { value: 0 }
  const broadcast = { value: new T.Vector4() }
  const upstairs = { value: new T.Vector4() }
  const mats = new T.MeshBasicMaterial({ side: T.DoubleSide })
  mats.customProgramCacheKey = () => 'front-street-v5-' + states.length
  mats.onBeforeCompile = (s) => {
    s.uniforms.viewStates = { value: states }
    s.uniforms.plate = texture.map
    s.uniforms.available = texture.develop
    s.uniforms.night = night
    s.uniforms.broadcast = broadcast
    s.uniforms.upstairs = upstairs
    s.uniforms.screenStrip = {
      value: new T.Vector4().fromArray(sheets.get('katsu') ?? new Float32Array(12), 8),
    }
    s.vertexShader =
      'varying vec4 sheet; attribute vec2 front;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n sheet=vec4(uv,front);',
      )
    s.fragmentShader =
      coverageMask +
      plateLight +
      `
      varying vec4 sheet;
      uniform vec4 viewStates[${states.length}];
      uniform sampler2D plate;
      uniform float available,night;
      uniform vec4 broadcast,screenStrip,upstairs;
    ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      vec4 state=viewStates[int(sheet.z+.5)];
      // Both sides of the exchange need valid gradients before the mask.
      vec2 sheetDx=dFdx(sheet.xy), sheetDy=dFdy(sheet.xy);
      if(belSample()<state.x)discard;
      vec3 baked=mix(vec3(.324,.304,.27),textureGrad(plate,sheet.xy,sheetDx,sheetDy).rgb,available);
      if(sheet.w < -1. && sheet.w > -3.5) baked=vec3(sheet.xy,-2.-sheet.w);
      diffuseColor.rgb=streetPrint(baked,sheet.w,night,state.y,state.z,state.w,available);
      ${boardLight}
      if(state.w==${storeIndex.katsu}.)
        diffuseColor.rgb=stationScreen(diffuseColor.rgb,baked,sheet.xy,screenStrip,sheet.w,broadcast.x);
    `,
      )
  }
  const plane = new T.Mesh(geo, mats)
  plane.name = 'street/distant'
  // The opaque distance shell is the one permanent shadow caster.
  // Front GLB meshes do not cast; fading this silhouette too would lose
  // shadows after a streaming update or require rebaking every transition.
  plane.castShadow = true
  return { plane, night, texture, broadcast, upstairs }
}

// Fetch the sheet separately from local decoding so a stalled transfer
// can be aborted. The Blob URL keeps the same WebP and flipY handling on
// mobile Safari as the normal TextureLoader.
async function getSheet(signal: AbortSignal, progress: Progress) {
  const response = await fetch(distanceSheet, { signal })
  if (!response.ok) throw new AssetError('Street atlas', response.status)
  const blob = await tracked(response, progress).blob()
  const url = URL.createObjectURL(blob)
  try {
    return await new T.TextureLoader().loadAsync(url)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function mountFronts(
  world: World,
  camera: T.PerspectiveCamera,
  buildings: Parameters<typeof frontLayout>[0],
  request: typeof getFront = getFront,
  readSheet = getSheet,
) {
  const layout = frontLayout(buildings)
  const rows: StreetRow[] = layout.sites.map((site) => ({
    site,
    distance: Infinity,
    exposure: 0,
    status: 'outside',
    weight: 0,
    close: false,
    blend: 0,
    arrival: 0,
    detail: 0,
    failures: 0,
    retry: 0,
    loadMs: 0,
  }))
  // Coverage, opening light, lamp tone, lighting key. Only x and y vary over time.
  const states = rows.map(({ site }) => new T.Vector4(0, 1, site.tone, storeIndex[site.name] ?? 0))
  const { plane, night, texture, broadcast, upstairs } = streetPlanes(layout, states)
  world.scene.add(plane)
  const mobile = world.mobile
  const ranges = rows.map((r) => frontRange(mobile, r.site.distant, r.site.name))
  const limit = mobile ? 1 : 2
  let height = 720,
    pending = 0
  const eye = new T.Matrix4()
  const reflection = new T.Matrix4(),
    mirror = new T.PerspectiveCamera()
  let wet = false
  const timeout = 25_000
  let sheetExpiry = Infinity
  let sheetController: AbortController | undefined
  let pageFailures = 0
  let pageRetry = 0
  function read() {
    if (sheetController) {
      sheetController.abort()
      pageFailures++
    }
    const request = new AbortController()
    sheetController = request
    let grace = Math.min(4, 2 ** pageFailures)
    const progress: Progress = (bodyWithoutStream) => {
      if (bodyWithoutStream) grace = 4
      if (sheetController === request) sheetExpiry = performance.now() + timeout * grace
    }
    progress()
    const stop = onReturn(request.signal, progress)
    pageRetry = Infinity
    void readSheet(request.signal, progress)
      .then((t) => {
        if (request.signal.aborted) return t.dispose()
        sheetController = undefined
        pageFailures = 0
        sheetExpiry = Infinity
        t.colorSpace = T.SRGBColorSpace
        t.anisotropy = mobile ? 1 : 4
        texture.map.value = t
        texture.loaded.value = 1
      })
      .catch((e) => {
        if (request.signal.aborted) return
        sheetController = undefined
        sheetExpiry = Infinity
        pageRetry = retrySeconds(e, 25, pageFailures++)
        console.warn('街路の遠景を再取得します', e)
      })
      .finally(stop)
  }
  read()
  function display(r: StreetRow, i: number) {
    const range = ranges[i]
    const power = streetHours(r.site, world.minute)
    const outward = T.MathUtils.smoothstep(r.exposure, -6, -2)
    const crossing = junction.has(r.site.name)
    const share = crossing
      ? Math.min(r.weight, r.blend)
      : r.weight * outward * (1 - T.MathUtils.smoothstep(r.distance, range.full, range.end))
    // Keep tones spatial, independently of depth coverage. Backtracking
    // over the hysteresis zone cannot reset the colour or lamp balance.
    r.detail = Math.min(
      r.arrival,
      crossing ? T.MathUtils.smoothstep(r.exposure, -3.15, 0) : outward,
      1 - T.MathUtils.smoothstep(r.distance, range.full, range.end - (crossing ? 4 : 0)),
    )
    states[i].x = share
    states[i].y = power
    r.model?.update(
      world,
      camera,
      height,
      share,
      power,
      1 - power,
      eye,
      wet ? reflection : undefined,
      r.detail,
    )
  }
  function outside(r: StreetRow, i: number) {
    return r.distance > ranges[i].unload || r.exposure < -17
  }
  function fallback(r: StreetRow, i: number, error: unknown) {
    r.model?.dispose()
    r.model = undefined
    r.weight = 0
    r.arrival = 0
    r.status = 'fallback'
    r.retry = retrySeconds(error, 5, r.failures++)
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
    // A browser with no readable response stream reports headers only.
    // Allow a longer bounded transfer there, even across a background tab.
    let grace = 1
    const touch: Progress = (bodyWithoutStream) => {
      if (bodyWithoutStream) grace = 4
      attempt.expires = performance.now() + timeout * grace
    }
    const stop = onReturn(attempt.controller.signal, touch)
    try {
      const gallery = await request(r.site, layout, texture, attempt.controller.signal, touch)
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
      stop()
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
    const paused = globalThis.document?.hidden === true
    // navigator.onLine can be wrong. Never block an initial cache hit
    // or interrupt a healthy stream. Defer retries only.
    const offline = globalThis.navigator?.onLine === false
    if (!paused && ((pageRetry -= dt) <= 0 || now >= sheetExpiry)) {
      if (!offline) read()
      else if (sheetController) {
        sheetController.abort()
        sheetController = undefined
        sheetExpiry = Infinity
        pageRetry = 0
      }
    }
    night.value = world.illumination
    tenantLights(broadcast.value, 'katsu', world.minute)
    tenantLights(upstairs.value, 'goko', world.minute)
    // Transport readiness and on-screen intensity are independent, also on retry.
    texture.develop.value = Math.min(texture.loaded.value, texture.develop.value + dt * 1.4)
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
      // Space decides when to change; time completes the exchange even
      // if the player stops halfway. Reversing a few steps cannot flicker.
      if (junction.has(r.site.name)) {
        const edge = ranges[i].end
        r.close = r.close
          ? r.distance < edge && r.exposure > -5.75
          : r.distance < edge - 4 && r.exposure > -3.15
        r.blend = T.MathUtils.clamp(r.blend + (r.close ? 1 : -1) * dt * 2.8, 0, 1)
      }
      if (r.attempt && outside(r, i)) cancel(r, i, false)
      else if (!paused && r.attempt && now >= r.attempt.expires) cancel(r, i, true)
      if (r.model && outside(r, i)) {
        r.model.dispose()
        r.model = undefined
        r.status = 'outside'
        r.weight = 0
        r.arrival = 0
      } else if (r.model) {
        r.arrival = Math.min(1, r.arrival + dt * 1.25)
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
          (offline && r.failures > 0) ||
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
