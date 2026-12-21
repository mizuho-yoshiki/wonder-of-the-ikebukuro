import { CatmullRomCurve3, Vector3 } from 'three'
import type { Point } from './bounds.ts'
import { door, hall } from './district.ts'

// Carry the tangent through each opening before turning towards the park.
const park = [hall(5.3, 4.3), hall(door, 1.2), hall(5.46, -1.74)]
const north = [hall(4.3, 5.3), hall(1.2, door), hall(-1.74, 5.46)]

// Sample once at half-metre intervals. Both directions use the same polyline.
function path(...points: Point[]): Point[] {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)))
  return curve.getSpacedPoints(Math.ceil(curve.getLength() / 0.5)).map(({ x, z }) => [x, z])
}

export const audiencePaths: Point[][] = [
  // Café approach, skirting the north side of the fountain.
  path(
    hall(7.4, 10.18),
    hall(6.4, 7.7),
    ...park,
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
    hall(8.52, 7.4),
    ...north,
    [-41.5, -25.54],
    [-27.1, -31.15],
    [-22.5, -34.4],
    [-15.5, -34.4],
    [-4.68, -33.78],
    [0.2, -32.63],
  ),
  // South side of the fountain, between the stage and the water.
  path(
    hall(10.3, 15.35),
    hall(9.22, 12.12),
    hall(7, 8.78),
    ...park,
    [-32.85, 1.46],
    [-22.79, 2.76],
    [-13.5, 4.8],
    [-3.6, 8.1],
    [4.18, 10.24],
  ),
  // Trees outside the north arc of the ring.
  path(
    hall(14.3, 10.56),
    hall(9.64, 8.44),
    ...north,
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
    hall(7.14, 7.71),
    ...park,
    [-37.49, 8.2],
    [-32.56, 17.08],
    [-24.9, 25.16],
  ),
  // Enter the ring through its northwest opening.
  path(
    hall(13.4, 17.9),
    hall(10.51, 13.2),
    hall(7.64, 8.09),
    ...north,
    [-44.7, -17.96],
    [-39.2, -18.63],
    [-30.1, -15.25],
    [-22.72, -14.4],
    [-15.64, -14.1],
    [-9.6, -11.09],
    [-5.44, -8.69],
  ),
]
