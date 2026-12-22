import type { Point } from './bounds.ts'

// Park plan, north-east corner. The walking path extends to the waiting
// areas behind the two kerbs. PLATEAU road edges here are x=30.82 and 36.51.
export const parkZ = -39.8
export const parkCrossing: [Point, Point] = [
  [29.65, parkZ],
  [37.5, parkZ],
]

// West square metres. The red strips follow the paving grid rather than
// fanning out towards individual roads and building entrances.
export const plazaOutline: Point[] = [
  // Continue past the third column to the angled PLATEAU sidewalk.
  [-20.45, 1.06],
  [57.85, 1.06],
  [58.74, 3.28],
  [53.02, 8.11],
  [50.14, 10.64],
  [48.46, 12.17],
  [47.12, 13.72],
  [45.09, 16.43],
  [45.04, 18.4],
  [44.88, 20.72],
  [43.67, 26.14],
  [42.91, 28.43],
  [42.03, 29.95],
  [39.69, 31.08],
  [37.1, 31.58],
  [34.27, 31.18],
  [22.12, 25.09],
  [19.72, 24.71],
  [1, 25.03],
  [-1, 25.75],
  [-12, 25.76],
  [-14, 25.22],
  [-20.45, 25.28],
]
type Band = [number, number, number, number, number]
export const plazaBands: Band[] = [
  // Wider brick courses flanking the central guidance strip and running
  // past the outside of the lift. Spacing is inferred from the two high views.
  ...[-18.62, -12.31, -6, 0.31, 6.62, 12.93, 19.24, 25.55, 31.86, 38.87, 45.18, 51.49, 57.8].map(
    (u): Band => [u, 1, u, 32, 0.82],
  ),
  ...[1.97, 6.94, 11.91, 16.88, 22.98, 27.95].map((d): Band => [-21, d, 60, d, 0.76]),
]
