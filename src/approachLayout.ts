import type { Bounds, Point } from './bounds.ts'

// Metropolitan Hotel walking guide, looking from the optician towards the
// park. Group the movable planters, leaving the dropped kerb in front free.
export const troughs: Point[] = Array.from({ length: 8 }, (_, i) => [
  37.34 - i * 0.018,
  -43.61 - i * 1.126,
])
export const banners: Point[] = [
  [37.55, -42.65],
  [37.48, -52.51],
]
export const poles: Point[] = [
  [37.72, -35.83],
  [37.89, -54.75],
  [44.83, -63.42],
  [60.38, -74.97],
  [31.09, -3.57],
  [-18.34, 25.86],
]
export const notices: [number, number, number][] = [
  [79.946, -77.437, 1.976],
  [-17.75, 26.34, -0.56],
]
export function approachBounds(w: Bounds) {
  for (const [x, z] of troughs) w.box(x, z, 0.57, 1.053, 0)
  for (const [x, z] of banners) w.disc(x, z, 0.224)
  for (const [x, z] of poles) w.disc(x, z, 0.158)
  for (const [x, z, a] of notices) w.box(x, z, 0.565, 0.1, a)
}
