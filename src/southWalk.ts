import type { Point } from './bounds.ts'

// The guide strip is inferred, not a survey of tactile tiles. The west and
// east ends of the café zebra are separate so the road stays unpainted.
export const cafeWest: Point = [27.89, 24.83]
export const cafeEast: Point = [33.8, 25.91]
export const cafeFork: Point = [36.24, 26.35]
export const shopTurn: Point = [35.25, 41.92]
export const shopDoor: Point = [38.1, 41.78]

// Turn within the public pavement, facing the fictional cycle shop's
// doorway on bldg_33ee260d. Keep the line away from the shop display.
export const southWalk: Point[] = [
  [40, -25],
  [40, -10.3],
  [38.88, 8.96],
  cafeFork,
  [34.86, 34.1],
  shopTurn,
  shopDoor,
]

// Centre of kerbstones just inside the PLATEAU sidewalk edges. The narrow
// runs leave room for the posts at the two tightest points.
// From north to south: traf_81d96596, 3f46ca56, 3bfb975e, 24474d5f,
// 86e9f57e, f210a8a8 and bbdcd7ce. Flush across the two side streets,
// zebra and driveways. Nothing here changes the railings or traffic.
type Run = { low: boolean; path: Point[]; width?: number }
export const southKerbs: Run[] = [
  {
    low: false,
    path: [
      [37.22, -25.99],
      [37.57, -18.35],
    ],
  },
  {
    low: true,
    path: [
      [37.57, -18.35],
      [37.82, -12.96],
    ],
  },
  {
    low: false,
    width: 0.132,
    path: [
      [37.82, -12.96],
      [37.91, -10.14],
      [37.65, -4.83],
      [37.44, -2.55],
    ],
  },
  {
    low: true,
    path: [
      [37.44, -2.55],
      [37.28, -0.84],
    ],
  },
  {
    low: false,
    path: [
      [37.28, -0.84],
      [37.12, 0.98],
      [36.92, 5.32],
      [36.68, 8.08],
    ],
  },
  {
    low: true,
    path: [
      [36.68, 8.08],
      [36.64, 8.5],
      [36.43, 9.64],
    ],
  },
  {
    low: false,
    path: [
      [36.43, 9.64],
      [33.73, 23.43],
    ],
  },
  {
    low: true,
    path: [
      [33.73, 23.43],
      [32.67, 28.85],
    ],
  },
  {
    low: false,
    width: 0.132,
    path: [
      [32.67, 28.85],
      [31.96, 32.31],
      [31.43, 34.34],
      [30.2, 38.77],
      [29.33, 41.5],
    ],
  },
  {
    low: true,
    path: [
      [29.33, 41.5],
      [28.85, 43.02],
    ],
  },
  {
    low: false,
    path: [
      [28.85, 43.02],
      [28.21, 44.9],
    ],
  },
  {
    low: true,
    path: [
      [28.21, 44.9],
      [26.9, 48.7],
      [26.84, 49.62],
      [26.87, 50.41],
    ],
  },
  {
    low: false,
    path: [
      [26.87, 50.41],
      [27.23, 51.79],
      [27.69, 52.78],
      [28.25, 53.61],
      [29.45, 54.74],
      [30.8, 55.51],
      [31.9, 55.87],
      [33.35, 56],
      [34.24, 55.86],
    ],
  },
  {
    low: true,
    path: [
      [34.24, 55.86],
      [38.86, 55.16],
    ],
  },
  {
    low: false,
    path: [
      [38.86, 55.16],
      [42.89, 54.54],
    ],
  },
  {
    low: true,
    path: [
      [34.76, 61.73],
      [39.65, 61.29],
    ],
  },
  {
    low: false,
    path: [
      [23.45, 41.5],
      [22.99, 42.67],
    ],
  },
  {
    low: true,
    path: [
      [22.99, 42.67],
      [21.16, 47.09],
    ],
  },
  {
    low: false,
    path: [
      [21.16, 47.09],
      [18.13, 54.37],
      [16.4, 58.64],
    ],
  },
  // Across the café mouth, then follow the turn at the end of the chain.
  {
    low: true,
    path: [
      [29.03, 22.05],
      [28.19, 26.2],
      [27.82, 27.22],
    ],
  },
  {
    low: false,
    path: [
      [27.82, 27.22],
      [27.26, 28.08],
      [26.64, 28.7],
    ],
  },
]
