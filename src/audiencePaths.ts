import { CatmullRomCurve3, Vector3 } from 'three'
import type { Point } from './bounds.ts'
import { door, hall } from './district.ts'

// Angle through the openings to clear the round canopy columns at (8, 1.3)
// and (1.3, 8). The audience can then fan out without a turn on the sill.
const park = [hall(8.92, 5.1), hall(door + 0.12, 3.2), hall(door + 0.82, 0.65)]
const north = [hall(5.1, 8.92), hall(3.2, door + 0.12), hall(1.1, door + 0.66)]

// Sample once at half-metre intervals. Both directions use the same polyline.
function path(...points: Point[]): Point[] {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)))
  return curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.5)).map(({ x, z }) => [x, z])
}

export const audiencePaths: Point[][] = [
  // Café approach, skirting the north side of the fountain.
  path(
    hall(7.4, 10.18),
    hall(8.55, 7.7),
    ...park,
    [-42.5, -1.8],
    [-32.1, -0.7],
    [-22.1, 0.85],
    [-15.8, -1.5],
    [-7.4, -6.1],
    [-0.8, -7.63],
    [6.5, -7.05],
    [11.25, -5.82],
  ),
  // Station-bound, along the north promenade.
  path(
    hall(11.4, 9.8),
    hall(8.52, 8.9),
    ...north,
    [-49.52, -18.42],
    [-41.5, -25.54],
    [-27.1, -31.15],
    [-22.5, -34.4],
    [-15.5, -34.4],
    [-4.68, -33.78],
    [0.2, -32.63],
  ),
  // South side of the fountain, between the stage and the water.
  path(
    hall(10.3, 17.75),
    hall(10.36, 13.72),
    hall(9, 8.78),
    ...park,
    [-42.75, -1.43],
    [-32.85, 1.46],
    [-22.79, 2.76],
    [-13.5, 4.8],
    [-3.6, 8.1],
    [4.18, 10.24],
  ),
  // Trees outside the north arc of the ring.
  path(
    hall(14.3, 10.56),
    hall(9.64, 9.44),
    ...north,
    [-50.22, -17.4],
    [-44.47, -23.08],
    [-33.4, -25.08],
    [-24.56, -24.12],
    [-19.4, -22.36],
    [-14.3, -24],
    [-9, -22.75],
  ),
  // South plaza, staying west of the outdoor stage.
  path(
    hall(13.9, 13.02),
    hall(10.85, 10.61),
    hall(9.14, 7.71),
    ...park,
    [-43.31, -0.58],
    [-37.49, 8.2],
    [-32.56, 17.08],
    [-24.9, 25.16],
  ),
  // Enter the ring through its northwest opening.
  path(
    hall(13.4, 17.9),
    hall(10.51, 13.2),
    hall(7.54, 9.49),
    ...north,
    [-50.4, -16.9],
    [-47.92, -18.89],
    [-42.3, -19.15],
    [-30.1, -15.25],
    [-22.72, -14.4],
    [-15.64, -14.1],
    [-9.6, -11.09],
    [-5.44, -8.69],
  ),
]
