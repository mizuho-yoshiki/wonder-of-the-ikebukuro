import type { Bounds, Point } from './bounds.ts'

// One metre frame for the furniture, the collision map, residents and rain.
// Terrace edge from sheet 1 and the three awnings on the official night view
// (globalring-theatre.com/images/top/top_slide3.jpg). Furniture is movable.
export const terraceYaw = -0.13
export const salonAngle = 0.305
const c = Math.cos(terraceYaw),
  s = Math.sin(terraceYaw)
export const terraceAt = (x: number, z: number): Point => [x * c + z * s, z * c - x * s]
export const parasolX = 14.29
export const parasols = [-2.54, 0, 2.54]
export const deckBulb = { offset: 0.732, height: 2.132 }
export const crates = [-0.77, 1.41, 3.74]
export const counterX = 13.41
export const counters = [
  [0.32, 1.18],
  [2.575, 1.34],
]
export const polar = (r: number, a: number): Point => [r * Math.cos(a), r * Math.sin(a)]
export const menuBoard = polar(18.17, -0.044)
export const cone = polar(18.1, -0.27)
export const shadeWidth = 1.25
export const cafeRoof = 4.85
// Trial hand-off on the lacquer slab between the cash tray and napkin holder.
export const cafePickup = { x: 20.73, z: 0.59, y: 1.154 }

// Coordinates at the north end are relative to the window, with positive
// depth towards the shop. Both the projection survey and Bounds use them.
export const takeout = {
  radius: 20.545,
  counter: { x: -0.482, depth: 0.161, width: 2.108, thickness: 0.724 },
  back: { x: 0, depth: 1.221, width: 1.81, thickness: 0.159 },
  shelves: { x: 0, depth: 0.828, width: 1.497, thickness: 0.406 },
}

// Square canvas, aligned with the terrace. Round to the nearest of the three
// poles for a single containment check, even in the rain vertex shader.
export function parasolCover(x: number, z: number) {
  if (x < 12 || x > 17 || z < -2.9 || z > 6.5) return false
  const u = x * c - z * s - parasolX
  const v = Math.abs(z * c + x * s)
  return Math.abs(u) < shadeWidth && Math.min(v, Math.abs(v - parasols[2])) < shadeWidth
}
export const parasolGLSL = `(world.y<2.44 &&
 abs(dot(world.xz,vec2(${c},${-s}))-${parasolX})<${shadeWidth} &&
 min(abs(dot(world.xz,vec2(${s},${c}))),abs(abs(dot(world.xz,vec2(${s},${c})))-${parasols[2]}))<${shadeWidth})`

export function deckBounds(w: Bounds) {
  const rect = (x: number, z: number, width: number, depth: number) =>
    w.box(...terraceAt(x, z), width, depth, terraceYaw)
  for (const z of parasols) {
    rect(parasolX, z, 0.89, 1.92)
    if (z) rect(17, z, 0.89, 1.92)
  }
  for (const z of crates) rect(counterX, z, 0.63, 0.93)
  for (const [z, width] of counters) rect(counterX, z, 0.385, width)
  w.disc(...menuBoard, 0.386)
  w.disc(...cone, 0.193)
}
