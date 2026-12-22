import type { Point } from './bounds.ts'
import { parkCrossing, parkZ } from './pavingPlan.ts'
import { stationCrossing, streetLanding } from './west.ts'

// Metropolitan-dori past the optician, then the shopping side of the
// subway stairs. Join the original route at the last crossing's centreline.
export const metroWalk: Point[] = [
  [26.8, parkZ],
  ...parkCrossing,
  [40, parkZ],
  [40.42, -54.9],
  [41.2, -57.25],
  [46.85, -64.65],
  [49, -65.57],
  [54.11, -65.57],
  [64.75, -62.5],
  [68.32, -65.5],
  [69.44, -69.62],
  streetLanding,
  stationCrossing[0],
]
