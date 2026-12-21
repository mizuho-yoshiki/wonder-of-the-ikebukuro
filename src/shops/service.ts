import * as T from 'three'
import type { World } from '../world'
import type { Point } from '../bounds'
import { collection, freight, meter } from './collection.ts'
import { lettering, waste } from './lettering.ts'
import { vending } from './vending.ts'
import { Batch, metal } from './mesh.ts'
import { finish } from '../fixtures.ts'
import { elevation } from '../pavement.ts'
const types = ['wall', 'plant', 'bins', 'drinks'] as const
type Service = (typeof types)[number]
export function useBay(id: string, x: number, j: number): Service | undefined {
  if (id === '294e5da5' && x === 62.64) return (['drinks', 'plant', 'wall'] as const)[j]
  if (id === '9ca138c3' && x === 45.6) return 'bins'
  if (id === 'd3cfe29c' && x === 51.19) return 'wall'
  if (id === '151d0830' && x === 54.58) return 'plant'
  if (id === 'ef883f98' && x === -20.81 && j === 0) return 'drinks'
  const seed = (parseInt(id, 16) ^ Math.floor(x * 10)) >>> 0
  if ((seed + j * 3) % 11 >= 4) return
  return types[((seed % 7) + j) % 4]
}
export function utilities(w: World) {
  const shadow: number[] = [],
    rgba: number[] = [],
    indices: number[] = []
  const chunks = new Map<string, Batch>()
  const counts = { wall: 0, plant: 0, bins: 0, drinks: 0 }
  const steel = 0x605d56,
    cream = 0xdcd7c9,
    dark = 0x22272b
  const fan = new T.CylinderGeometry(1, 1, 1, 18).rotateX(Math.PI / 2)
  function add(kind: Service, a: Point, b: Point) {
    counts[kind]++

    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    if (x < -100 || x > 130 || z < -147 || z > 64) return
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    const c = (b[0] - a[0]) / length,
      s = (b[1] - a[1]) / length
    const seed = Math.abs(Math.round(x * 23 + z * 37))
    if (kind === 'wall' && seed % 3 !== 0) return
    const cell = Math.floor(x / 35) + '/' + Math.floor(z / 35)
    if (!chunks.has(cell)) chunks.set(cell, new Batch(0, w.mobile))
    const m = chunks.get(cell)!,
      start = m.position.length
    const box = m.box.bind(m),
      height = elevation(x, z)
    const block = (u: number, d: number, l: number, r: number) => {
      w.box(x + c * u - s * d, z + s * u + c * d, l, r, -Math.atan2(s, c))
      // Contact shade spills just beyond the feet. One draw for the whole district.
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const a = u + [-l * 0.53 - 0.114, -l * 0.38, l * 0.38, l * 0.53 + 0.114][i]
          const b = d + [-r * 0.54 - 0.086, -r * 0.38, r * 0.38, r * 0.54 + 0.086][j]
          const X = x + c * a - s * b,
            Z = z + s * a + c * b
          const n = shadow.length / 3
          shadow.push(X, elevation(X, Z) + 0.012, Z)
          rgba.push(0.015, 0.014, 0.022, i === 0 || i === 3 || j === 0 || j === 3 ? 0 : 0.62)
          if (i && j) indices.push(n - 5, n - 1, n, n - 5, n, n - 4)
        }
    }
    const bins = (u: number) => {
      for (const side of [1, -1]) {
        const t = u + side * 0.286
        box(side > 0 ? 0x536468 : 0x8b8576, t, 0.464, 0.367, 0.521, 0.778, 0.493)
        box(dark, t, 0.881, 0.376, 0.519, 0.126, 0.523)
        box(side > 0 ? 0x4b7278 : 0x776958, t, 0.949, 0.349, 0.551, 0.089, 0.562, 0, 0, 0.072)
        box(0xc8c3b0, t, 0.601, 0.619, 0.294, 0.121, 0.018)
        m.sign(waste(side > 0 ? 1 : 0), t, 0.591, 0.637, 0.226, 0.189)
        for (const n of [-1, 1]) {
          box(steel, t + n * 0.19, 0.172, 0.613, 0.036, 0.178, 0.046)
          m.add(fan, dark, [t + n * 0.19, 0.101, 0.583], [0.061, 0.061, 0.052])
        }
        box(0x131315, t, 0.099, 0.373, 0.451, 0.123, 0.454)
      }
      block(u, 0.362, 1.14, 0.58)
    }
    if (kind === 'wall') meter(m, -0.64)
    if (kind === 'bins') {
      bins(0.06)
      if (length > 3.3 && seed % 4 !== 1) {
        collection(m, -1.024, seed)
        block(-1.024, 0.401, 1.113, 0.712)
      }
      if (length > 3.6 && seed % 3 === 1) {
        freight(m, 1.173, seed)
        block(1.173, 0.34, 0.873, 0.589)
      }
    }
    if (kind === 'plant') {
      const q = length > 4.8 ? 2 : 1
      for (let j = 0; j < q; j++) {
        const t = j * 1.21 - 0.6 * (q - 1)
        box(cream, t, 0.528, 0.351, 1.035, 0.796, 0.419)
        box(0xbab7a8, t, 0.93, 0.352, 1.067, 0.051, 0.446, metal)
        m.add(fan, dark, [t - 0.116, 0.537, 0.578], [0.321, 0.321, 0.039])
        for (let i = 0; i < 7; i++) {
          const a = (i * Math.PI * 2) / 7
          box(
            0x636362,
            t - 0.116 + Math.cos(a) * 0.145,
            0.537 + Math.sin(a) * 0.145,
            0.608,
            0.238,
            0.109,
            0.019,
            0,
            0,
            0,
            a + 0.46,
          )
        }
        m.add(fan, steel, [t - 0.116, 0.537, 0.625], [0.08, 0.08, 0.032])
        for (let i = -6; i <= 6; i++)
          box(0xb6b7ad, t - 0.117, 0.537 + i * 0.051, 0.65, 0.658, 0.015, 0.014, metal)
        for (let i = -2; i <= 2; i++)
          box(0x8b8a81, t - 0.116 + i * 0.154, 0.537, 0.659, 0.015, 0.651, 0.023)
        box(0x265277, t + 0.341, 0.747, 0.571, 0.172, 0.067, 0.017)
        for (const side of [-1, 1]) box(steel, t + 0.359 * side, 0.071, 0.336, 0.113, 0.146, 0.534)
        block(t, 0.356, 1.095, 0.625)
      }
      if (length > 4.25 && seed % 2 === 0) meter(m, -1.54)
      const u = q * 0.635
      for (let j = 0; j < 2; j++)
        box(j ? 0x756f61 : cream, u - 0.035 + 0.07 * j, 1.791, 0.135, 0.056, 3.557, 0.07)
    }
    if (kind === 'drinks') {
      const u = -0.565
      const featured = a[0] === 62.64
      vending(m, u, featured ? 0 : seed % 3)
      if (length > 4.95 && (featured || seed % 2 === 0)) {
        collection(m, 1.882, seed)
        block(1.885, 0.391, 1.119, 0.728)
        freight(m, -1.839, seed)
        block(-1.839, 0.352, 0.859, 0.561)
      }
      block(u, 0.491, 1.262, 0.939)
      bins(0.684)
    }
    for (let i = start; i < m.position.length; i += 3) {
      const u = m.position[i],
        d = m.position[i + 2]
      m.position[i] = x + u * c - d * s
      m.position[i + 1] += height
      m.position[i + 2] = z + u * s + d * c
    }
  }
  return {
    add,
    counts,
    finish: () => {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(shadow, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(rgba, 4))
      g.setIndex(indices)
      const contact = new T.Mesh(
        g,
        new T.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false }),
      )
      contact.name = 'Service / contact shadows'
      w.scene.add(contact)
      for (const [key, b] of chunks) finish(w, b, 'Service wall/' + key, [0, 0], 0, 0, lettering(w))
    },
  }
}
