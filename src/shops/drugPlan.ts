import * as T from 'three'
import { gateYaw, west, localWest } from '../west.ts'
import type { Point, Bounds } from '../bounds.ts'

// PLATEAU ceb28e30 in the west exit frame. The three folded frontages
// share one datum, with their own offsets to the outside of the canopy.
export const pharmacyCorners: Point[] = [
  [-35.6, 2.2],
  [-35.5, 10.7],
  [-37.6, 13.6],
  [-40.6, 15.4],
]
// Rear and party walls use the map's original world coordinates, in the
// same order as a walk around the three front edges and back to the east.
export const pharmacyRear: Point[] = [
  [131.63, -151.8],
  [129.21, -147.64],
  [130.4, -147.15],
  [126.87, -140.98],
]
// Centre of the yellow fascia and the clear frontage are measured from
// the three edge origins, positive depth into the store in Blender.
export const pharmacyBelt = { height: 3.193, depth: -0.14, thickness: 0.173, width: 0.549 }
export const entranceLip = 0.046
export const pharmacyId = 'ceb28e30'
function cornerIndex([x, z]: Point) {
  const [u, d] = localWest(x, z)
  return pharmacyCorners.findIndex(([mu, md]) => Math.hypot(mu - u, md - d) < 0.07)
}
export function drugstoreEdge(a: Point, b: Point) {
  const i = cornerIndex(a),
    j = cornerIndex(b)
  return i >= 0 && j >= 0 && Math.abs(i - j) === 1
}
const projection = 0.529
const angles = pharmacyCorners
  .slice(1)
  .map(([u, d], i) => Math.atan2(d - pharmacyCorners[i][1], pharmacyCorners[i][0] - u))
export function pharmacyEdge(j: number) {
  const [u, d] = pharmacyCorners[j],
    [v, e] = pharmacyCorners[j + 1]
  const angle = angles[j]
  // Extend each front to the intersection of the two offset lines. Do not
  // leave wedge-shaped holes or a row of overlapping frames at the corners.
  const left = projection * Math.tan(((angles[j - 1] ?? angle) - angle) * 0.5)
  const right = projection * Math.tan((angle - (angles[j + 1] ?? angle)) * 0.5)
  const centre = (left - right) * 0.5
  const [x, z] = west(
    (u + v) * 0.5 + Math.cos(angle) * centre + Math.sin(angle) * projection,
    (d + e) * 0.5 - Math.sin(angle) * centre + Math.cos(angle) * projection,
  )
  return {
    origin: new T.Vector3(x, 0.19, z),
    yaw: angle + gateYaw,
    width: Math.hypot(v - u, e - d) + left + right,
  }
}

// Stations along the long face use x across the shop and -z into the shop.
const faces = pharmacyCorners.slice(1).map((_, i) => {
  const { origin, yaw, width } = pharmacyEdge(i)
  return { origin, yaw, width, c: Math.cos(yaw), s: Math.sin(yaw) }
})
export function shopPoint(x: number, z: number, face = 0): Point {
  const { origin, c, s } = faces[face]
  return [origin.x + c * x + s * z, origin.z - s * x + c * z]
}

// The building lot remains solid. Fill the space out to the lip of each
// display, including the open mat between carts. No glass or door is drawn.
export function pharmacyObstacles(w: Bounds) {
  const lip = entranceLip,
    back = projection + 0.1
  faces.forEach(({ width, yaw }, i) => {
    w.box(...shopPoint(0, (lip - back) / 2, i), width + 0.04, lip + back, yaw)
  })
}

export function atPharmacy(x: number, z: number, reach = 1.55) {
  // Distance to a finite segment includes the wedge at a folded corner,
  // where perpendicular projections miss both of the adjacent faces.
  for (const { origin, width, c, s } of faces) {
    const dx = x - origin.x,
      dz = z - origin.z
    const depth = s * dx + c * dz
    if (depth < 0 || depth > reach) continue
    const pastEnd = Math.max(0, Math.abs(dx * c - dz * s) - width / 2)
    if (depth * depth + pastEnd * pastEnd <= reach * reach) return true
  }
  return false
}

// The four front carts stay on the original line. Three double-sided islands
// and one wall rack leave all three sightlines and a rear cross-aisle.
export const drugCarts = [
  [-3.467, 0.847, 1.763],
  [-1.518, 0.852, 1.915],
  [0.912, 0.918, 1.682],
  [3.311, 0.937, 1.846],
] as const
export const islandFront = 2.11,
  islandBack = 4.04,
  islandWidth = 0.8
export const pharmacyStair = {
  foot: 2.56,
  front: 5.43,
  width: 1.32,
  steps: 16,
  tread: 0.268,
  rise: 0.19,
} as const
