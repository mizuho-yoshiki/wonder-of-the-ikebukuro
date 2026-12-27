import type { Point } from './bounds.ts'

// PLATEAU traf_9598a9a1. The street clock, the bell and the planting
// share the inside of the arc. The two short zebras meet different streets.
export const timepiece: Point = [29.47, 52.72]
export const dialYaw = 1.075
// Local tips of the shrub by the left end of the trough. Both the
// permanent branches and the seasonal sprays meet at these points.
export const dialShrub = [
  [0.736, 1.067, -0.083],
  [0.868, 1.19, 0.121],
  [1.049, 1.068, 0.063],
  [1.09, 1.222, -0.128],
  [0.967, 0.971, -0.186],
] as const
export const planeTrees: Point[] = [
  [33.57, 31.52],
  [31.19, 39.27],
  [24.38, 63.98],
  [17.24, 75.12],
]
export const glassDoor: Point = [20.81, 44.38]
export const dialLanding: Point = [28.5, 47.54]
export const dialFork: Point = [34.38, 49.96]
export const laneLanding: Point = [36.45, 54.89]
export const plazaEnd: Point = [37.47, 62.34]
export const clockCrossings: [Point, Point][] = [
  [glassDoor, dialLanding],
  [laneLanding, plazaEnd],
]
export const clockBollards: Point[] = [
  [27.19, 50.65],
  [27.64, 52.04],
  [28.5, 53.32],
  [29.75, 54.45],
  [31.13, 55.17],
  [32.82, 55.58],
  [34.04, 55.54],
]

export const clockAxis = [...clockCrossings[0], dialFork, ...clockCrossings[1]]
export const atDial = (u: number, v = 0): Point => [
  timepiece[0] + u * Math.cos(dialYaw) + v * Math.sin(dialYaw),
  timepiece[1] - u * Math.sin(dialYaw) + v * Math.cos(dialYaw),
]
