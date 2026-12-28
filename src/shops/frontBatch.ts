import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Only these solid, fixed finishes share the same lighting, visibility and
// depth passes. No shutter, thresholded detail, glazing, texture or instance.
const solid = /^(?:Wall|Upper_Wall|Iron|Lacquer|Cotton|Glow|Letter|Object)$/
const slots = 8

// The same part bounds used before batching, transformed into the authored
// frame by prepareFront. Join only adjacent visible ranges. Turning round or
// getting a new reflection may change the mask, never the vertex buffers.
export class FrontRanges {
  readonly parts: { box: T.Box3; count: number }[] = []
  private last = -1

  apply(g: T.BufferGeometry, main?: T.Frustum, wet?: T.Frustum) {
    let mask = 0
    for (let i = 0; i < this.parts.length; i++) {
      const box = this.parts[i].box
      if (!main || main.intersectsBox(box) || wet?.intersectsBox(box)) mask |= 1 << i
    }
    if (mask !== this.last) {
      this.last = mask
      g.clearGroups()
      let at = 0,
        start = 0
      for (let i = 0; i < this.parts.length; i++) {
        if (!(mask & (1 << i))) {
          if (start < at) g.addGroup(start, at - start, 0)
          start = at + this.parts[i].count
        }
        at += this.parts[i].count
      }
      if (start < at) g.addGroup(start, at - start, 0)
    }
    return mask !== 0
  }
}

function compatible(mesh: T.Mesh) {
  if (mesh instanceof T.InstancedMesh || !(mesh.material instanceof T.MeshStandardMaterial)) return false
  const { geometry: g, material: m } = mesh
  // Only the static, opaque GLB primitives. Non-default render state,
  // attachment points or extra metadata may require individual draws.
  if (
    !mesh.visible ||
    mesh.castShadow ||
    mesh.receiveShadow ||
    mesh.layers.mask !== 1 ||
    mesh.renderOrder !== 0 ||
    !mesh.frustumCulled ||
    mesh.children.length ||
    Object.keys(mesh.userData).some((k) => k !== 'name') ||
    g.drawRange.start ||
    g.drawRange.count !== Infinity
  )
    return false
  if (!solid.test(m.name) || m.map || m.transparent || !g.index || g.groups.length) return false
  const { color, position, normal } = g.attributes
  // Preserve separate culling of expensive shelving or large curtain walls.
  if (!position || position.count > 20000 || Object.keys(g.attributes).length !== 3) return false
  if (
    !(position.array instanceof Uint16Array) ||
    position.itemSize !== 3 ||
    position.normalized ||
    !normal ||
    !(normal.array instanceof Int16Array) ||
    normal.itemSize !== 3 ||
    !normal.normalized ||
    !(color instanceof T.BufferAttribute) ||
    color.itemSize !== 4 ||
    !color.normalized ||
    !(color.array instanceof Uint8Array) ||
    color.count !== position.count
  )
    return false
  for (let i = 3; i < color.array.length; i += 4) if (color.array[i] !== 255) return false
  return true
}

// After meshopt decoding, not before. The shared model-space transform keeps
// positions and normals in their original quantised units. No per-frame copy.
// The fourth, unused byte of *opaque* colours indexes the original PBR finish.
export function batchFront(meshes: T.Mesh[]) {
  const groups: T.Mesh[][] = []
  const palettes = new Map<T.Mesh, { finishes: T.MeshStandardMaterial[]; ranges: FrontRanges }>()
  for (const mesh of meshes) {
    if (!compatible(mesh)) continue
    const group = groups.find(
      (g) =>
        g[0].parent === mesh.parent &&
        g[0].matrix.equals(mesh.matrix) &&
        g.length < slots &&
        g.reduce(
          (n, m) => n + m.geometry.attributes.position.count,
          mesh.geometry.attributes.position.count,
        ) < 65535,
    )
    if (group) group.push(mesh)
    else groups.push([mesh])
  }
  for (const group of groups) {
    if (group.length < 2) continue
    const joined = mergeGeometries(group.map((mesh) => mesh.geometry))
    if (!joined) continue
    const colors = joined.attributes.color.array
    const finishes: T.MeshStandardMaterial[] = []
    const ranges = new FrontRanges()
    let start = 3
    for (const mesh of group) {
      const end = start + 4 * mesh.geometry.attributes.position.count
      for (; start < end; start += 4) colors[start] = finishes.length
      finishes.push(mesh.material as T.MeshStandardMaterial)
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
      ranges.parts.push({ box: mesh.geometry.boundingBox!.clone(), count: mesh.geometry.index!.count })
    }
    const first = group[0]
    // These primitives were never uploaded. Keep only the new buffers in
    // the owning resource list. Materials stay in studioResources' set.
    first.geometry = joined
    for (const other of group.slice(1)) {
      other.removeFromParent()
      meshes.splice(meshes.indexOf(other), 1)
    }
    while (finishes.length < slots) finishes.push(finishes[0])
    ranges.apply(joined)
    palettes.set(first, { finishes, ranges })
  }
  return palettes
}
