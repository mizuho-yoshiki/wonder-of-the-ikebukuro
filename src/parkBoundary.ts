import type { Bounds, Point } from './bounds.ts'

// Sheet 1, southeast arc between the monument and the name wall, corroborated
// by Toshima 019. Keep these independent of the long run across the north.
export const southPosts: Point[] = [
  [23.814, 19.631],
  [22.978, 21.156],
  [22.025, 22.612],
  [20.964, 23.991],
  [19.803, 25.288],
  [18.544, 26.492],
  [17.201, 27.595],
  [15.772, 28.594],
]
export const wingPosts: Point[] = [
  [-29.154, 17.904],
  [-28.457, 19.131],
  [-27.76, 20.359],
  [-32.913, 29.214],
]

// The planting beds taper between the circular hall and straight road.
// Each cross section joins the park-facing and street-facing kerb.
type Section = [Point, Point]
export const beds: Section[][] = [
  [
    [
      [24.87, -7.27],
      [27.51, -7.27],
    ],
    [
      [25.57, -2.8],
      [28.02, -2.8],
    ],
    [
      [25.62, 2.7],
      [28.08, 2.7],
    ],
    [
      [25.32, 5.61],
      [27.79, 5.96],
    ],
  ],
  [
    [
      [24.9, 7.14],
      [27.53, 7.51],
    ],
    [
      [23.95, 10.11],
      [26.96, 11.1],
    ],
    [
      [22.02, 14.21],
      [25.5, 15.94],
    ],
    [
      [21.96, 15.95],
      [25.09, 18.31],
    ],
  ],
  [
    [
      [12.04, 23.89],
      [14.91, 28.28],
    ],
    [
      [9.05, 25.03],
      [9.46, 28.46],
    ],
    [
      [5.45, 26.02],
      [5.68, 28.56],
    ],
    [
      [1.1, 26.46],
      [1.13, 28.58],
    ],
    [
      [-2.25, 26.38],
      [-2.64, 28.49],
    ],
  ],
  [
    [
      [11.08, 21.01],
      [11.79, 22.69],
    ],
    [
      [7.92, 22.32],
      [8.24, 24.21],
    ],
    [
      [4.63, 23.19],
      [4.8, 25.01],
    ],
    [
      [1.03, 23.66],
      [1.06, 25.47],
    ],
    [
      [-2, 23.45],
      [-2.16, 25.25],
    ],
  ],
  [
    [
      [-29.69, 20.14],
      [-28.16, 20.93],
    ],
    [
      [-30.25, 24.25],
      [-23.42, 24.72],
    ],
    [
      [-30.22, 28.52],
      [-22.54, 28.55],
    ],
  ],
]
export const boards = {
  south: { x: 23.15, z: 17.43, yaw: -0.647, width: 3.92 },
  north: { x: 26.18, z: -7.54, yaw: Math.PI, width: 2.66 },
}
export const bronze = { x: 12.48, z: 25.04, yaw: 1.14 }
export const casework = { x: 14.13, z: 27.62, yaw: 1.05 }

export function parkBoundaryBounds(w: Bounds) {
  for (const [x, z] of [...southPosts, ...wingPosts]) w.disc(x, z, 0.065)
  for (const { x, z, yaw, width } of Object.values(boards)) w.box(x, z, width, 0.48, yaw)
  w.box(bronze.x, bronze.z, 1.32, 1.23, bronze.yaw)
  w.box(13.18, 26.166, 0.902, 0.869, casework.yaw)
  w.box(casework.x, casework.z, 2.12, 0.64, casework.yaw)
  for (const bed of beds)
    for (let i = 1; i < bed.length; i++) w.polygon([...bed[i - 1], bed[i][1], bed[i][0]])
}
