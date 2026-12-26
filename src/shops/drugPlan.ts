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

export const shopDepth = 2.36,
  shopHalfWidth = 3.938
// The ends of the three runs step with the northern limit of the playable
// street. Low bins sit before that limit and leave a view of the stair.
export const drugRuns = [
  [-2.97, -2.01, 2.805],
  [-1.03, 0.414, 3.462],
  [1.41, 2.816, 4.493],
] as const
const front = pharmacyEdge(0)
const cosine = Math.cos(front.yaw),
  sine = Math.sin(front.yaw)
export const shopPoint = (x: number, z: number): Point => [
  front.origin.x + cosine * x + sine * z,
  front.origin.z - sine * x + cosine * z,
]
export function inDrugstore(x: number, z: number, overhang = 0) {
  const dx = x - front.origin.x,
    dz = z - front.origin.z
  const depth = sine * dx + cosine * dz
  const u = dx * cosine - dz * sine
  if (Math.abs(u) >= shopHalfWidth || depth >= overhang) return false
  return depth >= -shopDepth || drugRuns.some(([l, r, d]) => u > l && u < r && depth >= -d)
}

// Only recess the long station-facing edge, keeping the old returns and
// the map boundary. The rear of the cut meets the front of the stock run.
export function drugstoreFootprint(p: Point[]) {
  // Use the same local tolerance as the storefront. The polygon can be
  // serialized starting at any vertex and in either winding order.
  const k = p.findIndex((pt) => cornerIndex(pt) === 1)
  if (k < 0) return p
  const forward = cornerIndex(p[(k + 1) % p.length]) === 0
  if (!forward && cornerIndex(p[(k + p.length - 1) % p.length]) !== 0) return p
  const cut = [
    shopPoint(-shopHalfWidth, -0.508),
    shopPoint(-shopHalfWidth, -shopDepth),
    ...drugRuns.flatMap(([l, r, d]) => [
      shopPoint(l, -shopDepth),
      shopPoint(l, -d),
      shopPoint(r, -d),
      shopPoint(r, -shopDepth),
    ]),
    shopPoint(shopHalfWidth, -shopDepth),
    shopPoint(shopHalfWidth, -0.508),
  ]
  // Keep the surveyed vertex at the bevel on both windings.
  const at = forward ? k + 1 : k
  return [...p.slice(0, at), ...(forward ? cut : cut.reverse()), ...p.slice(at)]
}

// Centre, width and height of each independent wheeled fixture. Used by
// both collision and geometry. Gaps remain navigable on foot across the mat.
export const drugCarts = [
  [-3.467, 0.847, 1.763],
  [-1.518, 0.852, 1.915],
  [0.912, 0.918, 1.682],
  [3.311, 0.937, 1.846],
] as const
export const cartClearance = 0.026
export function pharmacyObstacles(w: Bounds) {
  for (const [x, width] of drugCarts)
    w.box(...shopPoint(x, -0.34), width + cartClearance, 0.707, front.yaw)
  for (const sign of [-1, 1]) w.box(...shopPoint(sign * 4.13, -0.302), 0.391, 0.673, front.yaw)
}
