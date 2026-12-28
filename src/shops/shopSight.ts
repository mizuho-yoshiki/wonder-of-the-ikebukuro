import * as T from 'three'

// The continuous floor, two party walls, ceiling and rear slab in
// workbench/fronts/family.py, room(12.78, 25.768, 5.347, 2.491, ...).
// Test a smaller rectangle slightly inside the open face. In this frame +z
// points out towards the pavement. Fittings and glass are NOT occluders.
export function behindStore(eye: T.Vector3, box: T.Box3) {
  if (eye.z < 0.35 || box.max.z >= -5.45) return false
  // Every corner projects through the opening and is beyond the rear
  // slab. The projection is convex, so this also holds for every point
  // inside the box. A ray entering the room must hit one of its five sides.
  for (const z of [box.min.z, box.max.z]) {
    const t = (eye.z + 0.1) / (eye.z - z)
    if (
      eye.x + (box.min.x - eye.x) * t < 12.97 ||
      eye.x + (box.max.x - eye.x) * t > 25.57 ||
      eye.y + (box.min.y - eye.y) * t < 0.14 ||
      eye.y + (box.max.y - eye.y) * t > 2.39
    )
      return false
  }
  return true
}

// Do not change simulation, visibility, loading or the shadow pass. Only
// fixed displays and signal parts on the default layer are eligible. Check
// the live geometry, which can be replaced as a district loads or unloads.
export function shopSight(scene: T.Scene) {
  const hidden: T.Mesh[] = []
  const eye = new T.Vector3(),
    box = new T.Box3()
  const inv = new T.Matrix4(),
    matrix = new T.Matrix4()
  function restore() {
    for (const mesh of hidden) mesh.layers.enable(0)
    hidden.length = 0
  }
  function update(camera: T.PerspectiveCamera, room?: T.Group) {
    restore()
    if (!room || !room.visible) return
    inv.copy(room.matrixWorld).invert()
    eye.copy(camera.position).applyMatrix4(inv)
    if (eye.z < 0.35 || eye.z > 15) return
    // Walk the live groups only while in front of this store. Do not pin an
    // unloaded shop or overlook geometry streamed in after the first visit.
    for (const group of scene.children) {
      if (!group.visible || !/^(?:shop|signals)\//.test(group.name)) continue
      for (const mesh of group.children) {
        if (
          !(mesh instanceof T.Mesh) ||
          mesh instanceof T.InstancedMesh ||
          mesh.castShadow ||
          mesh.layers.mask !== 1 ||
          !mesh.visible
        )
          continue
        const g = mesh.geometry
        if (!g.attributes.position) continue
        if (!g.boundingBox) g.computeBoundingBox()
        mesh.updateWorldMatrix(true, false)
        box.copy(g.boundingBox!).applyMatrix4(matrix.multiplyMatrices(inv, mesh.matrixWorld))
        // Allow for sliding panels whose original box was computed closed.
        if (group.name.startsWith('shop/')) box.expandByScalar(1.6)
        if (behindStore(eye, box)) {
          mesh.layers.disable(0)
          hidden.push(mesh)
        }
      }
    }
  }
  return update
}
