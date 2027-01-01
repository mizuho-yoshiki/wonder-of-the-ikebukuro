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

type Scale = 1 | 2 | 4
type Sheet = {
  scale: Scale
  tex: T.CanvasTexture
  draw: Painter
  areas: T.Box3[]
  retryAfter?: number
  retryScale?: Scale
  small?: HTMLCanvasElement
}

// Derive each tier from the previous one. Retain the half-size master,
// so approaching a distant block doesn't rerun the lettering painter.
// A quarter-size page exists only while that texture is actually in use.
function half(src: HTMLCanvasElement) {
  const copy = document.createElement('canvas')
  try {
    copy.width = src.width / 2
    copy.height = src.height / 2
    const ctx = copy.getContext('2d')
    if (!ctx) throw Error('Canvas unavailable')
    ctx.drawImage(src, 0, 0, copy.width, copy.height)
    return copy
  } catch (error) {
    copy.width = copy.height = 1
    throw error
  }
}

function resize(row: Sheet, scale: Scale) {
  const { tex } = row
  const old = tex.image
  let image: HTMLCanvasElement
  // A WebKit canvas allocation can fail independently of WebGL. Preserve
  // the last good image and allow other streets to keep streaming.
  try {
    if (scale === 1) {
      image = row.draw()
      if (image.width !== old.width * row.scale || image.height !== old.height * row.scale)
        throw Error('Invalid print dimensions')
    } else {
      row.small ??= half(old)
      image = scale === 2 ? row.small : half(row.small)
    }
    row.retryAfter = undefined
  } catch {
    row.retryScale = scale
    row.retryAfter = performance.now() + 30_000
    // A failed jump from either extreme can still use the cached
    // half-size page without another Canvas allocation. Don't leave
    // a player at the window reading the distant version for 30 s.
    if (row.scale === 2 || !row.small) return
    scale = 2
    image = row.small
  }
  tex.dispose()
  tex.image = image
  tex.needsUpdate = true
  if (old !== row.small) old.width = old.height = 1
  row.scale = scale
}

function desired(row: Sheet, distanceSquared: number, initial: boolean): Scale {
  const near = initial ? 32 : row.scale === 1 ? 38 : 26
  if (distanceSquared < near * near) return 1
  // Only distant static lettering gets the extra mip. A wide return
  // band avoids churn when turning back at the same intersection.
  const far = initial ? 72 : row.scale === 4 ? 60 : 84
  return distanceSquared < far * far ? 2 : 4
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
    if (!pages.has(tex)) pages.set(tex, { tex, draw, areas: [], scale: 1 })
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
    let scale: Scale = 1
    for (const row of pages.values()) {
      let d = Infinity
      for (const { min, max } of row.areas) {
        const dx = Math.max(0, x - max.x, min.x - x)
        const dz = Math.max(0, z - max.z, min.z - z)
        d = Math.min(d, dx * dx + dz * dz)
        if (d === 0) break
      }
      const target = desired(row, d, first)
      if (
        target === row.scale ||
        (target === row.retryScale && row.retryAfter && performance.now() < row.retryAfter)
      )
        continue
      // Settle before the first upload. Then stagger changes during a walk,
      // restoring the closest signs first after a long jump.
      if (jump && target > row.scale) resize(row, target)
      else if (target < row.scale ? d < closest : !next) {
        next = row
        scale = target
        if (target < row.scale) closest = d
      }
    }
    first = false
    if (next) resize(next, scale)
  }
}
