import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const pi = Math.PI
// Index shared primitives once; never weld the fully transformed city.
const cube = new T.BoxGeometry(),
  cyl = mergeVertices(new T.CylinderGeometry(0.5, 0.5, 1, 10), 1e-8),
  sphere = new T.SphereGeometry(0.5, 9, 6),
  soft = mergeVertices(new RoundedBoxGeometry(1, 1, 1, 1, 0.19), 1e-8),
  low = new T.IcosahedronGeometry(0.5, 0)
const mats = new Map<string, T.Material>()
function material(col: string) {
  if (!mats.has(col))
    mats.set(
      col,
      col.startsWith('!')
        ? new T.MeshBasicMaterial({ color: col.slice(1) })
        : new T.MeshLambertMaterial({ color: col }),
    )
  return mats.get(col)!
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
export function part(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  col: string | T.Material,
  x: number,
  y: number,
  z: number,
  w = 1,
  h = 1,
  d = 1,
) {
  const o = new T.Mesh(geo, typeof col === 'string' ? material(col) : col)
  parent.add(o)
  o.position.set(x, y, z)
  o.scale.set(w, h, d)
  return o
}
type Args = [T.Object3D, string | T.Material, number, number, number, number, number, number]
export const box = ([p, ...a]: Args) => part(p, cube, ...a)
export const round = ([p, ...a]: Args) => part(p, soft, ...a)
export const ball = ([p, ...a]: Args) => part(p, sphere, ...a)
export const tube = ([p, ...a]: Args) => part(p, cyl, ...a)
export const rock = ([p, ...a]: Args) => part(p, low, ...a)
export function rod(p: T.Object3D, col: string, a: number[], b: number[], r: number) {
  const u = new T.Vector3(...a),
    v = new T.Vector3(...b),
    mid = u.clone().lerp(v, 0.5)
  const o = tube([p, col, mid.x, mid.y, mid.z, r, u.distanceTo(v), r])
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.sub(u).normalize())
  return o
}
const flat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  lit = new T.MeshLambertMaterial({ vertexColors: true })
type Decoration = T.Mesh<T.BufferGeometry, T.Material & { color: T.Color }>
// Bake the static meshes of one material directly into their final buffers.
// Each child keeps its own vertices (including normal and UV seams). Mixed
// indexed/unindexed input is common, e.g. cylinders and low-poly branches.
function batch(meshes: Decoration[], material: T.Material, inv: T.Matrix4) {
  let count = 0,
    corners = 0
  for (const { geometry } of meshes) {
    const n = geometry.attributes.position.count
    count += n
    corners += geometry.index?.count ?? n
  }
  const positions = new Float32Array(count * 3),
    normals = new Float32Array(count * 3),
    uv = new Float32Array(count * 2),
    uv1 = meshes.some(({ geometry }) => geometry.attributes.uv1) ? new Float32Array(count * 2) : null,
    colors = material.vertexColors ? new Float32Array(count * 3) : null
  // 0xffff is reserved for primitive restart with UNSIGNED_SHORT in WebGL2.
  const IndexArray = count <= 65535 ? Uint16Array : Uint32Array
  const indices = meshes.some(({ geometry }) => geometry.index) ? new IndexArray(corners) : null
  const model = new T.Matrix4(),
    normal = new T.Matrix3(),
    v = new T.Vector3()
  let start = 0,
    corner = 0
  for (const mesh of meshes) {
    const { attributes: a, index } = mesh.geometry
    const src = mesh.material
    const vertexColor = src.vertexColors && a.color
    // Textured materials retain their own tint; plain ones share lit/flat.
    const tint = material === lit || material === flat ? src.color : null
    const n = a.position.count
    model.multiplyMatrices(inv, mesh.matrixWorld)
    normal.getNormalMatrix(model)
    for (let i = 0; i < n; i++) {
      const ofs = 3 * (start + i)
      v.fromBufferAttribute(a.position, i).applyMatrix4(model).toArray(positions, ofs)
      if (a.normal) v.fromBufferAttribute(a.normal, i).applyNormalMatrix(normal).toArray(normals, ofs)
      if (a.uv) {
        uv[2 * (start + i)] = a.uv.getX(i)
        uv[2 * (start + i) + 1] = a.uv.getY(i)
      }
      if (uv1 && a.uv1) {
        uv1[2 * (start + i)] = a.uv1.getX(i)
        uv1[2 * (start + i) + 1] = a.uv1.getY(i)
      }
      if (colors) {
        if (tint) v.set(tint.r, tint.g, tint.b)
        else v.set(1, 1, 1)
        if (vertexColor) {
          v.x *= vertexColor.getX(i)
          v.y *= vertexColor.getY(i)
          v.z *= vertexColor.getZ(i)
        }
        v.toArray(colors, ofs)
      }
    }
    if (indices) {
      if (index) {
        for (let i = 0; i < index.count; i++) indices[corner++] = start + index.getX(i)
      } else {
        for (let i = 0; i < n; i++) indices[corner++] = start + i
      }
    }
    start += n
  }
  const packed = new T.BufferGeometry()
  packed.setAttribute('position', new T.BufferAttribute(positions, 3))
  packed.setAttribute('normal', new T.BufferAttribute(normals, 3))
  packed.setAttribute('uv', new T.BufferAttribute(uv, 2))
  if (uv1) packed.setAttribute('uv1', new T.BufferAttribute(uv1, 2))
  if (colors) packed.setAttribute('color', new T.BufferAttribute(colors, 3))
  // Do not add an index buffer when it would only contain 0, 1, ..., n-1.
  if (indices) packed.setIndex(new T.BufferAttribute(indices, 1))
  return new T.Mesh(packed, material)
}

// Bake decorative geometry once. Retain independently animated joints.
export function bake(root: T.Group) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  const bins = new Map<T.Material, Decoration[]>()
  root.traverse((child) => {
    if (!(child instanceof T.Mesh)) return
    const mat = child.material
    const target = mat.map ? mat : mat.isMeshBasicMaterial ? flat : lit
    if (!bins.has(target)) bins.set(target, [])
    bins.get(target)!.push(child)
  })
  root.clear()
  for (const [mat, meshes] of bins) root.add(batch(meshes, mat, inv))
  return root
}
export function sign(
  parent: T.Object3D,
  tex: T.Texture,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  yaw = 0,
) {
  const p = part(
    parent,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }),
    x,
    y,
    z,
  )
  p.rotation.y = yaw
  return p
}
