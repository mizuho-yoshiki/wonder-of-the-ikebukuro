import * as T from 'three'
import { mirrorOnly } from './pavementWater.ts'
import type { Point } from './bounds.ts'
import type { World } from './world.ts'

// Internal partitions in the service cores behind (not across) the shops.
// These are part of the permanent, opaque street geometry. Never use a
// window, a shop's LOD, or the outer footprint as proof of invisibility.
type Core = [string, Point, Point, number]
export const partitions: Core[] = [
  ['c8b7bd1b', [-58.941, -111.771], [-41.5, -114.993], 29.4],
  ['51ffeb23', [-62.31, -102.85], [-31.47, -84.37], 34],
  ['51ffeb23', [-67.12, -91.93], [-62.31, -102.85], 34],
  ['ef883f98', [-20.44, -76.63], [9.77, -85.75], 26.5],
]
export const foundation = -0.57

// The half-spaces through the eye and the four sides of the rectangle,
// plus the wall itself, form a convex volume behind the wall. A box is
// hidden only if it lies *entirely* inside a single such volume.
export function partitionVolume([, [x, z], [u, v], h]: Core) {
  const a = new T.Vector3(x, foundation, z),
    b = new T.Vector3(u, foundation, v)
  const points = [a, b, b.clone().setY(h), a.clone().setY(h)]
  const centre = new T.Vector3().lerpVectors(a, points[2], 0.5)
  const wall = new T.Plane().setFromCoplanarPoints(a, b, points[2])
  const planes = [wall, ...points.map(() => new T.Plane())]
  let active = false
  function update(eye: T.Vector3) {
    const d = wall.distanceToPoint(eye)
    active = Math.abs(d) > 1.5
    if (!active) return
    if (d > 0) wall.negate()
    for (let i = 0; i < 4; i++) {
      const p = planes[i + 1].setFromCoplanarPoints(eye, points[i], points[(i + 1) % 4])
      if (p.distanceToPoint(centre) < 0) p.negate()
    }
  }
  function contains(box: T.Box3) {
    if (!active || box.isEmpty()) return false
    for (const {
      normal: { x, y, z },
      constant,
    } of planes) {
      const d =
        constant +
        x * (x > 0 ? box.min.x : box.max.x) +
        y * (y > 0 ? box.min.y : box.max.y) +
        z * (z > 0 ? box.min.z : box.max.z)
      if (!(d > 0.14)) return false
    }
    return true
  }
  return { update, contains }
}

// Restrict this pass to surface views near the junction. It owns no
// resources. Read current matrices and geometry, and never touch actors,
// instance fields, shadow casters, or the wet street's reflection pass.
const fixed =
  /^(?:signals\/|shop\/|original\/|Esola |東武 |station\/|automatic door|Facade returns|West corner |shutter|First Nishiike |Bus stop |Theatre |Service wall\/|Atrium |North street |South street |第一西池ビル|三仲ビル|Park avenue |TOBU ANNEX )/
// The brasserie has rigid tables, an opaque frame and floor contact
// shade. No shutter, skin or vertex displacement below these roots.
const staticDining = /^(?:BELG AUBE \/ (?:dining room|terrace)|Terrace \/ contact shade)$/
export function junctionSight(w: World, camera: T.Camera, cores: Core[]) {
  const walls = cores.map(partitionVolume)
  const hidden: T.Mesh[] = []
  const box = new T.Box3()
  let padding = 1.84
  function inspect(m: T.Object3D) {
    if (
      !(m instanceof T.Mesh) ||
      m instanceof T.InstancedMesh ||
      m instanceof T.SkinnedMesh ||
      m.castShadow ||
      m.layers.mask !== 1 ||
      m.morphTargetInfluences ||
      !m.geometry.attributes.position
    )
      return
    const geometry = m.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    m.updateWorldMatrix(true, false)
    // Allow for any animated shutter or panel in the shop batch.
    box.copy(geometry.boundingBox!).applyMatrix4(m.matrixWorld).expandByScalar(padding)
    for (const wall of walls)
      if (wall.contains(box)) {
        // The reflected camera sits on the other side of the pavement.
        // Leave it the whole scene, including objects unseen by the eye.
        if (w.wetness > 0.002) m.layers.set(mirrorOnly)
        else m.layers.disable(0)
        hidden.push(m)
        return
      }
  }
  function update() {
    for (const m of hidden) m.layers.set(0)
    hidden.length = 0
    const eye = camera.position
    if (eye.z > -110 || eye.x > -6 || eye.y < 0.71 || eye.y > 6.3) return
    for (const wall of walls) wall.update(eye)
    for (const group of w.scene.children) {
      if (!group.visible) continue
      if (staticDining.test(group.name)) padding = 0.21
      else if (fixed.test(group.name)) padding = 1.84
      else continue
      group.traverseVisible(inspect)
    }
  }
  return update
}
