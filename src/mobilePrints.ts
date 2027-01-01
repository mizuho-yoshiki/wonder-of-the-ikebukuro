import * as T from 'three'

// Opt in only static, repeatable print artwork. Never resample live displays,
// shader inputs, photographs, or maps shared by clones with independent UVs.
type Painter = () => HTMLCanvasElement
const painters = new WeakMap<T.Texture, Painter>()
export function streetSheet(draw: Painter) {
  const tex = new T.CanvasTexture(draw())
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  painters.set(tex, draw)
  return tex
}

type Sheet = {
  tex: T.CanvasTexture
  draw: Painter
  areas: T.Box3[]
  retryAfter?: number
  small?: HTMLCanvasElement
}

function resize(row: Sheet, full: boolean) {
  const { tex } = row
  const old = tex.image
  let image = row.small
  // A WebKit canvas allocation can fail independently of WebGL. Preserve
  // the last good image and allow other streets to keep streaming.
  try {
    if (full) {
      image = row.draw()
      if (image.width !== old.width * 2 || image.height !== old.height * 2)
        throw Error('Invalid print dimensions')
    } else if (!image) {
      const copy = document.createElement('canvas')
      copy.width = old.width / 2
      copy.height = old.height / 2
      const ctx = copy.getContext('2d')
      if (!ctx) throw Error('Canvas unavailable')
      ctx.drawImage(old, 0, 0, copy.width, copy.height)
      image = row.small = copy
    }
  } catch {
    row.retryAfter = performance.now() + 30_000
    return
  }
  row.retryAfter = undefined
  // Immutable GL storage has to be freed before a different size is uploaded.
  // Keep the texture object, its colour space and all material references.
  tex.dispose()
  tex.image = image
  tex.needsUpdate = true
  if (!full) old.width = old.height = 1
}

// Index the permanent lettering once, including hidden shutters. A page can
// cover several separate shops. Measuring each footprint avoids turning the
// whole district between the shops into a high-resolution region.
export function mobilePrints(scene: T.Scene) {
  const pages = new Map<T.CanvasTexture, Sheet>()
  scene.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh) || mesh instanceof T.InstancedMesh || mesh instanceof T.SkinnedMesh)
      return
    const tex = mesh.material.map
    const draw = painters.get(tex)
    const geometry: T.BufferGeometry = mesh.geometry
    if (!draw || !geometry.attributes.position?.count) return
    mesh.updateWorldMatrix(true, false)
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    const area = geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld)
    if (!pages.has(tex)) pages.set(tex, { tex, draw, areas: [] })
    pages.get(tex)!.areas.push(area)
  })
  let first = true
  let lastX = 0
  let lastZ = 0
  return ({ x, z }: T.Vector3) => {
    const jump = first || Math.abs(x - lastX) + Math.abs(z - lastZ) > 12
    lastX = x
    lastZ = z
    let closest = Infinity
    let next: Sheet | undefined
    for (const row of pages.values()) {
      if (row.retryAfter && performance.now() < row.retryAfter) continue
      const small = row.tex.image === row.small
      const radius = first ? 32 : small ? 26 : 38
      let d = Infinity
      for (const { min, max } of row.areas) {
        const dx = Math.max(0, x - max.x, min.x - x)
        const dz = Math.max(0, z - max.z, min.z - z)
        d = Math.min(d, dx * dx + dz * dz)
        if (d === 0) break
      }
      const full = d < radius * radius
      if (full !== small) continue
      // Settle before the first upload. Then stagger changes during a walk,
      // restoring the closest signs first after a long jump.
      if (jump && !full) resize(row, false)
      else if (small ? d < closest : !next) {
        next = row
        if (small) closest = d
      }
    }
    first = false
    if (next) resize(next, next.tex.image === next.small)
  }
}
