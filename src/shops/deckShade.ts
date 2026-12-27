import * as T from 'three'
import type { Point } from '../bounds.ts'

// Transparent contact patches share the actual furniture coordinates. They
// darken the existing planks, including their gaps and wood grain. One
// static draw per terrace, no shadow maps or extra texture allocations.
export class DeckShade {
  private xyz: number[] = []
  private rgba: number[] = []
  private triangles: number[] = []

  add(x: number, z: number, rx: number, rz: number, opacity: number) {
    const start = this.xyz.length / 3
    const sides = rx < 0.2 ? 6 : 12
    this.xyz.push(x, 0, z)
    this.rgba.push(0.012, 0.006, 0.009, opacity)
    for (let j = 0; j < sides; j++) {
      const t = (2 * Math.PI * j) / sides
      this.xyz.push(x + rx * Math.cos(t), 0, z - rz * Math.sin(t))
      this.rgba.push(0.012, 0.006, 0.009, 0)
      this.triangles.push(start, start + j + 1, start + ((j + 1) % sides) + 1)
    }
  }

  place(scene: T.Object3D, [x, z]: Point, yaw: number, deck: number) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(this.rgba, 4))
    geo.setIndex(this.triangles)
    const mat = new T.MeshBasicMaterial({
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
    const mesh = new T.Mesh(geo, mat)
    mesh.position.set(x, deck + 0.0015, z)
    mesh.rotation.y = yaw
    // Draw under overlapping windows, not on top of their reflections.
    mesh.renderOrder = -1
    mesh.name = 'Terrace / contact shade'
    scene.add(mesh)
    return mesh
  }
}
