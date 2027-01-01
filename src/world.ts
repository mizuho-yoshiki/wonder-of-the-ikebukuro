import { mobilePrints } from './mobilePrints.ts'
import { DistrictStream } from './detailStream.ts'
import { BusinessDay } from './daylight.ts'
import type { Season } from './calendar'
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Bounds } from './bounds.ts'
export class World extends Bounds {
  cafeTrial?: ReturnType<typeof import('./trial/light.ts').trialLighting>
  // The visible café surface under pedestrians. The archived GLB and
  // low-detail shell have a narrower timber deck than the adopted paving.
  pavedCafe = false
  readonly detail = new DistrictStream()
  readonly business = new BusinessDay()
  gameOccupied = false
  gameApproach = [false, false]
  gameShutter = 0
  gamePlay = 0
  winterView = false
  detailedShops = true
  minute = 726
  flow = 0
  flood = 0
  season: Season = 'spring'
  residents?: T.Group
  walker = new T.Vector3()
  scene = new T.Scene()
  illumination = 0
  precipitation = 0
  wetness = 0
  offices = 1
  private moods: ((night: boolean, rain: boolean) => void)[] = []
  private steps: ((seconds: number, dt: number) => void)[] = []
  readonly mobile: boolean
  constructor(mobile: boolean) {
    super()
    this.mobile = mobile
  }
  light(f: (night: boolean, rain: boolean) => void) {
    this.moods.push(f)
  }
  tick(f: (seconds: number, dt: number) => void) {
    this.steps.push(f)
  }
  set(night: boolean, rain: boolean) {
    for (const f of this.moods) f(night, rain)
  }
  private prints?: ReturnType<typeof mobilePrints>
  frame(t: number, dt: number) {
    for (const f of this.steps) f(t, dt)
    if (this.mobile) {
      this.prints ??= mobilePrints(this.scene)
      this.prints(this.walker)
    }
  }
  // Fold static primitives using shared materials. Preserve object-space UVs,
  // vertex colors, mirrored winding, and material references for lighting.
  batch(g: T.Group, target: T.Object3D = this.scene) {
    const meshes = new Map<string, { mat: T.Material; geo: T.BufferGeometry[] }>()
    g.updateWorldMatrix(true, true)
    const special: T.Object3D[] = []
    g.traverseVisible((o) => {
      if (!(o instanceof T.Mesh) || o instanceof T.InstancedMesh || Array.isArray(o.material)) {
        if (!(o instanceof T.Group)) special.push(o)
        return
      }
      const k =
        o.material.uuid +
        '#' +
        Object.keys(o.geometry.attributes).sort().join('.') +
        (o.geometry.index ? 'i' : 'a')
      if (!meshes.has(k)) meshes.set(k, { mat: o.material, geo: [] })
      const geo: T.BufferGeometry = o.geometry.clone().applyMatrix4(o.matrixWorld)
      if (o.matrixWorld.determinant() < 0) {
        const a = geo.index?.array
        if (a) {
          for (let i = 0; i < a.length; i += 3) {
            const b = a[i]
            a[i] = a[i + 1]
            a[i + 1] = b
          }
        } else
          for (const attr of Object.values(geo.attributes)) {
            const a = attr.array
            for (let i = 0; i < a.length; i += 3 * attr.itemSize)
              for (let j = 0; j < attr.itemSize; j++) {
                const t = a[i + j]
                a[i + j] = a[i + j + attr.itemSize]
                a[i + j + attr.itemSize] = t
              }
          }
      }
      meshes.get(k)!.geo.push(geo)
    })
    for (const o of special) target.attach(o)
    for (const { mat, geo } of meshes.values()) {
      const mesh = new T.Mesh(geo.length === 1 ? geo[0] : mergeGeometries(geo), mat)
      mesh.castShadow = !mat.transparent && !(mat instanceof T.MeshBasicMaterial)
      mesh.receiveShadow = mesh.castShadow
      target.add(mesh)
    }
    g.removeFromParent()
  }
}
