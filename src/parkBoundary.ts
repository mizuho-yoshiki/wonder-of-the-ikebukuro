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
  // Roadside planting stands clear of the doors. The break runs
  // diagonally across the strip towards the southern pair of openings.
  [
    [
      [25.73, -7.27],
      [27.51, -7.27],
    ],
    [
      [26.53, -2.8],
      [28.02, -2.8],
    ],
    [
      [26.54, 2.7],
      [28.08, 2.7],
    ],
    [
      [26.08, 5.51],
      [27.79, 5.9],
    ],
  ],
  [
    [
      [25.63, 7.49],
      [27.53, 7.95],
    ],
    [
      [24.6, 10.41],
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
      [10.66, 26.06],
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
      [11.79, 22.51],
    ],
    [
      [7.92, 22.32],
      [8.24, 23.95],
    ],
    [
      [4.63, 23.19],
      [4.8, 24.78],
    ],
    [
      [1.03, 23.66],
      [1.06, 25.2],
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
  // Shallow hedge in the wedge between the curved backstage wall and road.
  Array.from({ length: 9 }, (_, i) => {
    const a = -0.875 + i * 0.049
    const at = (r: number): Point => [r * Math.sin(a), r * Math.cos(a)]
    return [at(30.28), at(31.51)] as Section
  }),
]
export const boards = {
  south: { x: 23.15, z: 17.43, yaw: -0.647, width: 3.92 },
  north: { x: 26.18, z: -7.54, yaw: Math.PI, width: 2.66 },
}
export const bronze = { x: 12.48, z: 25.04, yaw: 1.14 }
export const tablet = { x: 12.05, z: 26.13, yaw: bronze.yaw }
export const casework = { x: 11.42, z: 27.67, yaw: bronze.yaw }

export function parkBoundaryBounds(w: Bounds) {
  for (const [x, z] of [...southPosts, ...wingPosts]) w.disc(x, z, 0.065)
  for (const { x, z, yaw, width } of Object.values(boards)) w.box(x, z, width, 0.48, yaw)
  w.box(bronze.x, bronze.z, 1.32, 1.23, bronze.yaw)
  w.box(tablet.x, tablet.z, 0.902, 0.869, casework.yaw)
  w.box(casework.x, casework.z, 2.12, 0.64, casework.yaw)
  for (const bed of beds)
    for (let i = 1; i < bed.length; i++) w.polygon([...bed[i - 1], bed[i][1], bed[i][0]])
}
