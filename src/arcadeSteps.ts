import type { Bounds, Point } from './bounds.ts'

// PLATEAU 713c2da5. The midpoints of the two short roof edges give a
// slightly different bearing from the Nishiike frontage. +u walks downhill.
const x0 = 63.63,
  z0 = -66.455,
  dx = 56.165 - x0,
  dz = -69.435 - z0
export const arcadeLength = Math.hypot(dx, dz)
export const arcadeYaw = Math.atan2(-dz, dx)
const c = dx / arcadeLength,
  s = -dz / arcadeLength
export const arcadeAt = (u: number, v: number): Point => [x0 + c * u + s * v, z0 - s * u + c * v]
export const arcadeLocal = (x: number, z: number): Point => [
  (x - x0) * c - (z - z0) * s,
  (x - x0) * s + (z - z0) * c,
]

// The roof is surveyed. The opening, 21 risers and closed landing are estimates.
export const arcadeLip = 0.58,
  arcadeRun = 5.88,
  arcadeDepth = 3.36,
  arcadeCount = 21,
  arcadeEnd = 7.7,
  arcadeHalf = 1.37,
  roofHalf = 1.804

export function underArcadeRoof(x: number, z: number) {
  if (x < 55 || x > 65 || z < -72 || z > -64) return false
  const [u, v] = arcadeLocal(x, z)
  // Source corners are rounded to centimetres. Allow half a unit of rounding.
  return u >= -0.005 && u <= arcadeLength + 0.005 && Math.abs(v) <= roofHalf + 0.005
}

// The small flat approach returns a negative distance so the camera can
// follow the start of the descent. Outside the cheek walls stay at grade.
export function arcadeStair(x: number, z: number) {
  if (x < 55 || x > 65 || z < -72 || z > -64) return
  const [u, v] = arcadeLocal(x, z)
  if (u >= -0.001 && u <= arcadeEnd + 0.001 && Math.abs(v) < arcadeHalf) return u - arcadeLip
}

export function arcadeHeight(x: number, z: number) {
  const t = arcadeStair(x, z)
  return t !== undefined && t > 1e-8 ? -arcadeDepth * Math.min(1, t / arcadeRun) : 0
}

export function arcadeBounds(w: Bounds) {
  // Include the two side handrails. There is no obstruction on the centreline.
  for (const side of [-1, 1]) w.box(...arcadeAt(4.04, side * 1.42), 7.68, 0.38, arcadeYaw)
  w.box(...arcadeAt(arcadeEnd + 0.04, 0), 0.29, 3.22, arcadeYaw)
}

// The cut overlaps the inside wall linings slightly to prevent hairline gaps.
export const arcadeCut = `
   if(pt.x>55. && pt.x<65. && pt.y> -72. && pt.y< -64.) {
      vec2 p=pt-vec2(${x0},${z0});
      vec2 a=vec2(${c.toFixed(9)},${(-s).toFixed(9)});
      float u=dot(p,a);
      if(u>${arcadeLip} && u<${arcadeEnd + 0.04} &&
         abs(dot(p,vec2(-a.y,a.x)))<${(arcadeHalf + 0.02).toFixed(2)}) discard;
   }`
