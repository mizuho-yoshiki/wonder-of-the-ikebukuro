import * as T from 'three'
import { covered } from './district.ts'
import { tactile, warning, refugeTiles } from './tactile.ts'

// Quarter-metre samples in the same (x,z) frame as the city. Ground shading
// needs no roof tests per pixel. Only the roof centres remain completely dry.
// Green marks the guidance line, so reflections don't turn it into a mirror.
const size = 1024,
  extent = 256,
  left = -112,
  top = -176
const metres = extent / size
export const waterUV = `(pt - vec2(${left}.,${top}.))/${extent}.`
// Run at build time. Scan the whole surface so a new shelter requires no
// second list of bounds and phone startup never performs a million queries.
export function pavementRuns() {
  const data = new Uint8Array(size * size * 2)
  for (let j = 0; j < size; j++) {
    const z = top + (j + 0.5) * metres
    for (let i = 0; i < size; i++) {
      const x = left + (i + 0.5) * metres
      if (covered(x, z)) data[2 * (j * size + i)] = 255
    }
  }
  // Round caps meet at turns. Keep the transition within the shoulders of
  // the warning mat and leave paint and raised geometry untouched.
  function stroke(x: number, z: number, u: number, v: number, r: number) {
    const i = (q: number) => Math.max(0, Math.min(size - 1, Math.floor(q / metres)))
    const l = i(Math.min(x, u) - r - left),
      h = i(Math.max(x, u) + r - left)
    const b = i(Math.min(z, v) - r - top),
      t = i(Math.max(z, v) + r - top)
    const dx = u - x,
      dz = v - z,
      len = Math.max(0.00001, dx * dx + dz * dz)
    for (let a = l; a <= h; a++)
      for (let k = b; k <= t; k++) {
        const q = left + (a + 0.5) * metres - x,
          s = top + (k + 0.5) * metres - z
        const f = Math.min(1, Math.max(0, (q * dx + s * dz) / len))
        if ((q - f * dx) ** 2 + (s - f * dz) ** 2 < r * r) data[2 * (k * size + a) + 1] = 255
      }
  }
  for (const line of tactile)
    for (let k = 1; k < line.length; k++) stroke(...line[k - 1], ...line[k], 0.24)
  for (const [x, z] of warning) stroke(x, z, x, z, 0.38)
  for (const { x, z } of refugeTiles) stroke(x, z, x, z, 0.38)
  // One 31-bit integer per run. Low 10 bits encode length minus one.
  const runs: number[] = []
  for (let channel = 0; channel < 2; channel++) {
    for (let start = channel; start < data.length; start += 2) {
      if (!data[start]) continue
      let count = 1
      while (count < size && data[start + 2 * count]) count++
      runs.push((start << 10) | (count - 1))
      start += 2 * (count - 1)
    }
  }
  return runs
}

export function pavingMask(runs: readonly number[]) {
  const data = new Uint8Array(size * size * 2)
  for (const run of runs) {
    const start = run >>> 10
    for (let i = 0; i <= (run & 1023); i++) data[start + 2 * i] = 255
  }
  const mask = new T.DataTexture(data, size, size, T.RGFormat)
  mask.magFilter = mask.minFilter = T.LinearFilter
  mask.needsUpdate = true
  return mask
}

// An oblique near plane in mirror view space keeps the subway under the
// paving out of the image. Three's Reflector uses the same projection trick.
// Use a modest tolerance for sloped kerbs. No per-material clip variants.
const plane = new T.Plane(),
  clip = new T.Vector4(),
  corner = new T.Vector4()
export function clipGround(camera: T.PerspectiveCamera, level: number) {
  plane.setComponents(0, 1, 0, 0.035 - level).applyMatrix4(camera.matrixWorldInverse)
  clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
  const e = camera.projectionMatrix.elements
  corner.set(
    (Math.sign(clip.x) + e[8]) / e[0],
    (Math.sign(clip.y) + e[9]) / e[5],
    -1,
    (1 + e[10]) / e[14],
  )
  const span = clip.dot(corner)
  if (span < 0.01) return
  clip.multiplyScalar(2 / span)
  e[2] = clip.x
  e[6] = clip.y
  e[10] = clip.z + 1
  e[14] = clip.w
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

// Both the renderer and narrow storefronts need the exact reflected field of view.
export function reflectedView(
  mirror: T.PerspectiveCamera,
  cam: T.PerspectiveCamera,
  level: number,
) {
  mirror.copy(cam, false)
  mirror.position.y = 2 * level - cam.position.y
  mirror.rotation.set(-cam.rotation.x, cam.rotation.y, 0, 'YXZ')
  mirror.fov = Math.min(124, cam.fov + 7)
  mirror.updateProjectionMatrix()
  mirror.updateMatrixWorld()
  clipGround(mirror, level)
}

// Reproject the last reflected image during short movements only. A map
// jump or a new camera can leave that image completely outside the view.
export class ReflectionCadence {
  private position = new T.Vector3()
  private rotation = new T.Quaternion()
  private last = -Infinity
  private fov = 0
  private aspect = 0
  invalidate() {
    this.last = -Infinity
  }
  refresh(cam: T.PerspectiveCamera, t: number, mobile: boolean) {
    if (
      t >= this.last &&
      t - this.last < (mobile ? 0.086 : 0.035) &&
      cam.position.distanceToSquared(this.position) < 1 &&
      Math.abs(this.rotation.dot(cam.quaternion)) > 0.995 &&
      Math.abs(this.fov - cam.fov) < 4 &&
      cam.aspect === this.aspect
    )
      return false
    this.position.copy(cam.position)
    this.rotation.copy(cam.quaternion)
    this.fov = cam.fov
    this.aspect = cam.aspect
    this.last = t
    return true
  }
}
