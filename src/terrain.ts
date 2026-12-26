import { PlaneGeometry } from 'three'
import { elevation } from './pavement.ts'

// The approach slopes are separable in x and z. Keep every original sampling
// line across their changing sections (and a flat ring for normal averaging).
// In between the function is constant along that axis, so one long strip has
// the same position and gradient as dozens of co-planar ones.
function lines(varies: (s: number) => boolean) {
  const grid = Array.from({ length: 145 }, (_, i) => Math.fround((i - 72) * (560 / 144)))
  return grid.filter((_, i) => i <= 1 || i >= 143 || grid.slice(Math.max(0, i - 2), i + 3).some(varies))
}

export function terrain() {
  const xs = lines((x) => x >= -53 && x <= 32)
  const zs = lines((z) => (z >= -59 && z <= -39) || (z >= 32 && z <= 61))
  const bed = new PlaneGeometry(560, 560, xs.length - 1, zs.length - 1)
  const { position, uv } = bed.attributes
  let n = 0
  // Three weights normals by triangle area. Compute them at the old
  // regular spacing so a very long coplanar face cannot bias its neighbours.
  for (const [row, z] of zs.entries())
    for (const [col, x] of xs.entries()) {
      position.setXYZ(n, col * (560 / 144), -row * (560 / 144), elevation(x, z))
      uv.setXY(n, x / 560 + 0.5, 0.5 - z / 560)
      n++
    }
  bed.computeVertexNormals()
  n = 0
  for (const z of zs) for (const x of xs) position.setXY(n++, x, -z)
  return bed
}
