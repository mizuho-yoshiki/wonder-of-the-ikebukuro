// Decode the real meshopt data. Chromium separately tests image decoding.
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { streetCompression } from '../src/shops/streetCompression.ts'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { elevation } from '../src/pavement.ts'
import { prepareFront } from '../src/shops/frontGallery.ts'
import { frontLayout, projection } from '../src/shops/frontSites.ts'
export const { buildings } = JSON.parse(readFileSync('public/city.json'))
export const layout = frontLayout(buildings)
export function fileFor(name) {
  return readFileSync('src/models/fronts/f_' + name + '.glb')
}
export async function unpack(site, missing = false, inspect, data = fileFor(site.name)) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(streetCompression)
  loader.register(() => ({
    // Mock image decoding only. The browser runs the actual extension.
    name: 'EXT_texture_webp',
    loadTexture: () => Promise.resolve(missing ? null : new T.Texture()),
  }))
  const { scene } = await loader.parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
    '',
  )
  inspect?.(scene)
  return prepareFront(scene, site, layout, {
    map: { value: new T.Texture() },
    loaded: { value: 1 },
  })
}

// Horizontal slices at shin, waist, shoulder and eye level. Check the
// exposed perimeter of each GLB triangle, including instanced furniture.
// Test local coordinates in metres, after undoing meshopt quantization.
export function streetClips(scene, street) {
  const checked = new Set(),
    clips = []
  const inv = scene.matrixWorld.clone().invert()
  const w = new T.Matrix4()
  const a = new T.Vector3(),
    b = new T.Vector3(),
    point = new T.Vector3()
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.material.name === 'Shade') return
    const {
      index,
      attributes: { position: p },
    } = o.geometry
    const at = (v, j) => v.fromBufferAttribute(p, index ? index.getX(j) : j).applyMatrix4(w)
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
      if (o.isInstancedMesh) o.getMatrixAt(k, w)
      else w.identity()
      w.premultiply(o.matrixWorld)
      for (let j = 0; j < (index?.count ?? p.count); j += 3) {
        for (let m = 0; m < 3; m++) {
          at(a, j + m)
          at(b, j + ((m + 1) % 3))
          if (Math.min(a.y, b.y) > 2.2 || Math.max(a.y, b.y) < 0) continue
          const length = a.distanceTo(b)
          const steps = Math.max(1, Math.ceil(length / 0.09))
          for (let i = 0; i <= steps; i++) {
            point.lerpVectors(a, b, i / steps)
            const { x, y, z } = point
            const above = y - elevation(x, z)
            if (above < 0.24 || above > 1.85) continue
            const cell = Math.round(30 * x) * 20000 + Math.round(30 * z)
            if (checked.has(cell)) continue
            checked.add(cell)
            if (street.clear(x, z, 0.255)) {
              point.applyMatrix4(inv)
              clips.push({ material: [o.material].flat()[0].name, u: point.x, d: -point.z, h: above })
            }
          }
        }
      }
    }
  })
  return clips
}

// Compare the outermost vertex of each sign, lamp, flag base or compressor
// with the permanent hit box. At overlapping edges the outer box wins.
export function measuredFixtures(scene, site) {
  const rows = (projection[site.name] ?? []).map(([side, start, end, depth]) => {
    const {
      l: [x, z],
      r,
      width,
    } = site.faces[side]
    return {
      side,
      start,
      end,
      depth,
      x,
      z,
      cos: (r[0] - x) / width,
      sin: (r[1] - z) / width,
      actual: 0,
    }
  })
  if (!rows.length) return rows
  const v = new T.Vector3(),
    transform = new T.Matrix4()
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.material.name === 'Shade') return
    const p = o.geometry.attributes.position
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      if (o.isInstancedMesh) o.getMatrixAt(i, transform)
      else transform.identity()
      transform.premultiply(o.matrixWorld)
      for (let j = 0; j < p.count; j++) {
        v.fromBufferAttribute(p, j).applyMatrix4(transform)
        // Compare against the pavement, including the 19 cm rise north of the
        // station. A flush mat must not become an obstacle across the door.
        const above = v.y - elevation(v.x, v.z)
        if (above < 0.016 || above > 1.85) continue
        for (const r of rows) {
          const x = v.x - r.x,
            z = v.z - r.z
          const along = x * r.cos + z * r.sin
          if (along < r.start || along > r.end) continue
          if (
            rows.some((t) => r.side === t.side && t.depth > r.depth && along >= t.start && along <= t.end)
          )
            continue
          r.actual = Math.max(r.actual, z * r.cos - x * r.sin)
        }
      }
    }
  })
  return rows
}

// Work in metres relative to the surveyed left jamb. For each triangle
// recover the actual Blender placement including repeated components.
export function visitFace(scene, site, edge, visit) {
  const {
    at: [x, d],
    angle,
  } = site.faces[edge]
  const toLocal = new T.Matrix4()
    .makeRotationY(-angle)
    .multiply(new T.Matrix4().makeTranslation(-x, 0, d))
    .multiply(scene.matrixWorld.clone().invert())
  const transform = new T.Matrix4(),
    tri = new T.Triangle()
  scene.traverseVisible((o) => {
    if (!o.isMesh || o.material.name === 'Shade') return
    const {
      index,
      attributes: { position },
    } = o.geometry
    const atVertex = (v, idx) =>
      v.fromBufferAttribute(position, index ? index.getX(idx) : idx).applyMatrix4(transform)
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
      if (o.isInstancedMesh) o.getMatrixAt(k, transform)
      else transform.identity()
      transform.premultiply(o.matrixWorld).premultiply(toLocal)
      for (let j = 0; j < (index?.count ?? position.count); j += 3) {
        atVertex(tri.a, j)
        atVertex(tri.b, j + 1)
        atVertex(tri.c, j + 2)
        visit(tri, [o.material].flat()[0].name)
      }
    }
  })
}
