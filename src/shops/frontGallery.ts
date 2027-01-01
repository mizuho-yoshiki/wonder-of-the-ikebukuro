import type { Progress } from './transfer.ts'
import * as T from 'three'
import { studioModel, studioResources, studioSurface } from './studioAsset.ts'
import { studyUniforms, studyMaterial, lampGlow } from './studyMaterial.ts'
import { batchFront } from './frontBatch.ts'
import { tenantLights } from './frontHours.ts'
import { storeIndex } from './frontMatch.ts'
import { setShopLight } from './retailLight.ts'
import { junction, type FrontSite, type frontLayout } from './frontSites.ts'
import type { World } from '../world.ts'

type Street = ReturnType<typeof frontLayout>
type Texture = {
  develop?: { value: number }
  sheets?: Map<string, Float32Array<ArrayBuffer>>
  map: { value: T.Texture | null }
  loaded: { value: number }
}

// At a broad crossing the nearest return is often on the same pavement.
// Rank the walls actually visible from each display bay by angular coverage.
// This is a two-plane approximation. Never fetch the neighbours' meshes.
function openStreet(site: FrontSite, layout: Street) {
  type Face = FrontSite['faces'][number]
  const candidates: { face: Face; level: number; score: number }[] = []
  for (const other of layout.sites) {
    if (site === other) continue
    for (const face of other.faces)
      if (!face.tier && face.width > 2.5) candidates.push({ face, level: other.level, score: 0 })
  }
  const faces = site.faces.filter((f) => !f.tier)
  const returns: Record<string, number> = {
    sugiyama: 1,
    tower: 1,
    azalea: 3,
    strix: 5,
    notoya: 1,
    goko: 1,
    katsu: 2,
    kandaya: 1,
    ezawa: 3,
    rikkyo: 1,
    koban: 1,
    kishino: 1,
    fukushin: 1,
    yajima: 1,
  }
  const side = returns[site.name]
  const bays = side ? [faces[0], faces[side]] : [faces[0]]
  for (const [i, bay] of bays.entries()) {
    const ax = (bay.r[0] - bay.l[0]) / bay.width,
      az = (bay.r[1] - bay.l[1]) / bay.width
    for (const f of [0.23, 0.5, 0.77]) {
      const x = bay.l[0] + f * bay.width * ax,
        z = bay.l[1] + f * bay.width * az
      for (let j = -12; j <= 12; j++) {
        const c = Math.cos(j * 0.103),
          s = Math.sin(j * 0.103)
        const dx = s * ax - c * az,
          dz = c * ax + s * az
        let nearest = 63,
          hit
        for (const item of candidates) {
          const { l, r, width } = item.face
          const u = (r[0] - l[0]) / width,
            v = (r[1] - l[1]) / width
          const denominator = dx * v - dz * u
          if (denominator <= 0.01) continue
          const t = ((z - l[1]) * u - (x - l[0]) * v) / denominator
          if (t < 0.1 || t >= nearest) continue
          const along = (x + dx * t - l[0]) * u + (z + dz * t - l[1]) * v
          if (along < 0.0 || along > width) continue
          nearest = t
          hit = item
        }
        if (hit) hit.score += c * (i ? 0.59 : 1)
      }
    }
  }
  return candidates
    .filter((a) => a.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
}

// For the moving highlight, select two actual walls facing this lot across
// the lane. Use their original planes and the small shared distance map.
export function reflected(site: FrontSite, layout: Street) {
  if (junction.has(site.name)) return openStreet(site, layout)
  const first = site.faces[0]
  const x = (first.l[0] + first.r[0]) * 0.5,
    z = (first.l[1] + first.r[1]) * 0.5
  const candidates = []
  for (const other of layout.sites) {
    if (site === other) continue
    for (const face of other.faces) {
      if (face.tier || face.width < 2.5) continue
      const { l, r, width } = face
      const u = (r[0] - l[0]) / width,
        v = (r[1] - l[1]) / width
      const depth = (z - l[1]) * u - (x - l[0]) * v
      const projection = (x - l[0]) * u + (z - l[1]) * v
      const side = Math.max(0, -projection, projection - width)
      const distance = Math.hypot(side, depth)
      if (depth > 0 && distance < 60) candidates.push({ face, distance, level: other.level })
    }
  }
  return candidates.sort((a, b) => a.distance - b.distance).slice(0, 2)
}

// A single draw for the exposed filament lamps in a façade. In model space,
// the third axis points out into the road. Only these lights get a halo.
function lightPoints(name: string) {
  const coords: number[] = []
  if (name === 'grill') for (const x of [2.913, 3.817, 4.666, 5.477, 6.218]) coords.push(x, 2.661, 0.341)
  if (name === 'sandwich') for (const x of [1.821, 2.305, 2.963, 4.002]) coords.push(x, 2.339, -0.123)
  if (name === 'donut') {
    for (let j = 0; j < 6; j++) coords.push(0.999 + j * 1.61, 5.557, -0.424)
    for (const x of [2.67, 3.87, 6.54]) for (const y of [0.781, 2.243, 3.53]) coords.push(x, 2.828, -y)
  }
  if (name === 'sugiyama') {
    for (const [l, r] of [
      [0.255, 3.661],
      [5.465, 8.593],
    ])
      for (let i = 0; i < 3; i++) coords.push(l + ((r - l) * (i + 0.5)) / 3, 2.142, -0.788)
  }
  if (name === 'tower') for (const x of [1.172, 4.433, 7.909]) coords.push(x, 2.486, -6.327)
  return coords
}

export async function loadFront(
  site: FrontSite,
  layout: Street,
  texture: Texture,
  signal: AbortSignal,
  progress?: Progress,
) {
  const url = new URL(`../models/fronts/f_${site.name}.glb`, import.meta.url).href
  const scene = await studioModel(url, signal, progress)
  return prepareFront(scene, site, layout, texture)
}

export function prepareFront(scene: T.Group, site: FrontSite, layout: Street, texture: Texture) {
  const { materials, meshes, dispose } = studioResources(scene)
  try {
    const {
      name,
      level,
      origin: [x, z],
      yaw,
    } = site
    const at = new T.Vector3(x, level, z)
    const u = studyUniforms({ origin: at, yaw, name: 'street' }, texture)
    const rects = texture.sheets?.get(name)
    if (rects) u.streetRects.value = rects
    u.mapped = texture.develop ?? texture.loaded
    u.sheetPixels.value.set(layout.width, layout.height)
    // Signed distance from the two optional side walls at each pixel.
    for (let j = 1; j < Math.min(3, site.edges.length); j++) {
      const {
        angle,
        at: [a, b],
      } = site.faces[j]
      const s = Math.sin(angle),
        c = Math.cos(angle)
      u.returns.value[j - 1].set(-s, c, s * a - c * b)
    }
    for (const q of u.probes.value) q.set(0, 0, 0, 0)
    reflected(site, layout).forEach(({ level, face: { l, r, width, u: ox, v: oy, w, h, plate } }, i) => {
      const x = (r[0] - l[0]) / width,
        z = (r[1] - l[1]) / width
      // The same plate origin as the distant shell, including IT tower's
      // wider glazed base. Vertical zero is 20 cm below the local pavement.
      const start = plate?.start ?? 0
      u.probes.value[2 * i].set(l[0] + x * start, l[1] + z * start, x, z)
      u.probes.value[2 * i + 1].set(ox, layout.height - oy - h, w, h)
      u.wallLevels.value.setComponent(i, level - 0.2)
    })
    scene.name = 'street/' + name
    const roller = new T.Group()
    roller.name = 'roller/' + name
    scene.add(roller)
    const basement = name === 'rikkyo' ? new T.Group() : undefined
    if (basement) {
      basement.name = 'roller/aitori'
      scene.add(basement)
    }
    scene.updateMatrixWorld(true)
    const batches = new Map<string, ReturnType<typeof studyMaterial>>()
    const fixed: { mesh: T.Mesh; threshold: number }[] = []
    const shell = meshes.some((mesh) => studioSurface(mesh, name).name === 'Wall')
    if (!shell) throw new Error('Missing building envelope ' + name)
    const palettes = batchFront(meshes)
    for (const mesh of meshes) {
      const m = studioSurface(mesh, name)
      const label = m.name
      const palette = palettes.get(mesh)
      if (label.startsWith('Shut_')) {
        const track = label.startsWith('Shut_Aitori_') ? basement : roller
        if (!track) throw new Error('Unexpected roller at ' + name)
        track.attach(mesh)
      }
      const tinted = !!mesh.geometry.getAttribute('color')
      const key = label + Number(tinted)
      const batch = palette
        ? studyMaterial('Fixed', m, u, true, palette.finishes)
        : (batches.get(key) ?? studyMaterial(label, m, u, tinted))
      if (!palette) batches.set(key, batch)
      materials.add(batch.material)
      mesh.material = palette ? [batch.material] : batch.material
      mesh.name = scene.name + '/' + label
      if (label.endsWith('Glass')) mesh.renderOrder = 3
      if (label.endsWith('Case')) mesh.renderOrder = 2
      if (label === 'Shade') mesh.renderOrder = -1
      if (!label.startsWith('Shut_')) fixed.push({ mesh, threshold: batch.threshold })
    }
    // Recover the actual head of the roller from the unposed GLB. Its
    // slats scale towards that point even when different shops have taller doors.
    function guide(track: T.Group) {
      const head = track.children.length ? new T.Box3().setFromObject(track, true).max.y : 0
      return (down: number) => {
        track.visible = down > 0.001
        track.position.y = head * (1 - down)
        track.scale.y = Math.max(0.001, down)
      }
    }
    const shutter = guide(roller)
    const aitori = basement && guide(basement)
    scene.position.copy(at)
    scene.rotation.y = yaw
    scene.updateMatrixWorld(true)
    // Long, narrow shop interiors produce loose world-space spheres. Keep
    // tight boxes in the authored frame. Animated roller slats are excluded.
    const inv = scene.matrixWorld.clone().invert()
    const matrix = new T.Matrix4()
    const main = new T.Frustum(),
      wet = new T.Frustum()
    const bounds = fixed.map(({ mesh, threshold }) => {
      const shape = mesh instanceof T.InstancedMesh ? mesh : mesh.geometry
      if (!shape.boundingBox) shape.computeBoundingBox()
      if (threshold && !shape.boundingSphere) shape.computeBoundingSphere()
      const ranges = palettes.get(mesh)?.ranges
      if (ranges) {
        matrix.multiplyMatrices(inv, mesh.matrixWorld)
        for (const { box } of ranges.parts) box.applyMatrix4(matrix).expandByScalar(0.08)
      }
      return {
        ranges,
        mesh,
        threshold,
        sphere: threshold ? shape.boundingSphere!.clone().applyMatrix4(mesh.matrixWorld) : null,
        box: shape
          .boundingBox!.clone()
          .applyMatrix4(matrix.multiplyMatrices(inv, mesh.matrixWorld))
          .expandByScalar(0.08),
      }
    })
    u.look.value.set(1, 1, site.tone, storeIndex[name] ?? 0)
    const coords = lightPoints(name)
    const glow = coords.length ? lampGlow(u, coords) : null
    if (glow) {
      glow.name = scene.name + '/lamps'
      scene.add(glow)
      materials.add(glow.material)
    }
    return {
      scene,
      dispose() {
        glow?.geometry.dispose()
        dispose()
      },
      update(
        world: World,
        camera: T.PerspectiveCamera,
        height: number,
        share: number,
        power: number,
        closed: number,
        eye?: T.Matrix4,
        reflection?: T.Matrix4,
        detail = 1,
      ) {
        scene.visible = share > 0
        if (!scene.visible) return
        const p = camera.position
        setShopLight(u.shopPhase.value, world, power)
        tenantLights(u.tenants.value, site.name, world.minute)
        u.look.value.x = share
        u.streetDetail.value = rects ? detail : 1
        if (glow) {
          const energy = name === 'tower' ? u.tenants.value.y : power
          glow.visible = energy > 0
        }
        const scale = height * 0.5 * camera.projectionMatrix.elements[5]
        u.viewScale.value.set(p.x, p.y, p.z, scale)
        if (eye) main.setFromProjectionMatrix(matrix.multiplyMatrices(eye, scene.matrixWorld))
        if (reflection)
          wet.setFromProjectionMatrix(matrix.multiplyMatrices(reflection, scene.matrixWorld))
        for (const { mesh, box, sphere, threshold, ranges } of bounds)
          mesh.visible = ranges
            ? ranges.apply(mesh.geometry, eye ? main : undefined, reflection ? wet : undefined)
            : (!sphere || sphere.distanceToPoint(p) < scale / threshold) &&
              (!eye || main.intersectsBox(box) || (!!reflection && wet.intersectsBox(box)))
        // Top stays in the hood. Transform a wrapper, never the decoded
        // children which still carry meshopt's quantised transforms.
        shutter(
          name === 'sato' ? 1 - u.tenants.value.z : name === 'rikkyo' ? 1 - u.tenants.value.x : closed,
        )
        aitori?.(1 - u.tenants.value.z)
      },
    }
  } catch (error) {
    dispose()
    throw error
  }
}
