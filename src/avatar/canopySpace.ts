import * as T from 'three'

// Both the shaft and its fabric are joints on the existing pedestrian skin.
// Store their references at dressing time, including seasonal outfit changes.
class Canopy {
  grip: T.Object3D
  ribs: T.Object3D
  center = new T.Vector3()
  dx = 0
  dz = 0
  x = 0
  z = 0
  frame = -1
  width = 0
  constructor(ribs: T.Object3D) {
    this.grip = ribs.parent!
    this.ribs = ribs
  }
}
const rigs = new WeakMap<T.Object3D, Canopy>()
export function registerCanopy(root: T.Object3D, ribs: T.Object3D) {
  rigs.set(root, new Canopy(ribs))
}

// Foot traffic can give way, but a crossing queue or a narrow shopfront
// leaves little lateral room. Tip from the fist toward free space after
// the base pose has placed every wrist, including the player's.
export class CanopySpace {
  private open: Canopy[] = []
  private frame = 0
  private from = new T.Vector3()
  private to = new T.Vector3()
  private q = new T.Quaternion()
  private inv = new T.Matrix4()
  private sample(root: T.Object3D, eye: T.Vector3) {
    if (
      !root.visible ||
      !(root.userData.umbrella > 0.48) ||
      root.position.distanceToSquared(eye) > 34 * 34
    )
      return
    const a = rigs.get(root)
    if (!a) return
    a.ribs.localToWorld(a.center.set(0, 0.742, 0))
    a.width = root.userData.umbrella * 0.655
    if (a.frame !== this.frame - 1) a.x = a.z = 0
    a.frame = this.frame
    a.dx = a.dz = 0
    this.open.push(a)
  }
  update(people: T.Object3D[], player: T.Object3D, eye: T.Vector3, dt: number) {
    this.frame++
    const open = this.open
    open.length = 0
    for (const root of people) this.sample(root, eye)
    this.sample(player, eye)
    // Relax the whole cluster. Clamp total travel even with neighbours
    // on three sides so the shaft never folds down across the face.
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < open.length; i++) {
        const a = open[i]
        for (let j = i + 1; j < open.length; j++) {
          const b = open[j]
          const x = a.center.x - b.center.x + a.dx - b.dx
          if (Math.abs(x) > 1.32 || Math.abs(a.center.y - b.center.y) > 0.43) continue
          const z = a.center.z - b.center.z + a.dz - b.dz
          const dist = x * x + z * z,
            gap = a.width + b.width
          if (dist >= gap * gap) continue
          const d = Math.sqrt(dist),
            move = (gap - d) * 0.5
          const dx = d < 0.001 ? move : (move * x) / d,
            dz = d < 0.001 ? 0 : (move * z) / d
          a.dx += dx
          a.dz += dz
          b.dx -= dx
          b.dz -= dz
        }
      }
      for (const a of open) {
        const d = a.dx * a.dx + a.dz * a.dz
        if (d > 0.29 * 0.29) {
          const limit = 0.29 / Math.sqrt(d)
          a.dx *= limit
          a.dz *= limit
        }
      }
    }
    const blend = 1 - Math.exp(-dt * 13)
    for (const a of open) {
      a.x += (a.dx - a.x) * blend
      a.z += (a.dz - a.z) * blend
      if (Math.abs(a.x) + Math.abs(a.z) < 0.001) continue
      const grip = a.grip
      this.from.set(0, 1, 0).applyQuaternion(grip.quaternion)
      this.to.copy(a.center)
      this.to.x += a.x
      this.to.z += a.z
      this.to
        .applyMatrix4(this.inv.copy(grip.parent!.matrixWorld).invert())
        .sub(grip.position)
        .normalize()
      grip.quaternion.premultiply(this.q.setFromUnitVectors(this.from, this.to))
    }
  }
}
