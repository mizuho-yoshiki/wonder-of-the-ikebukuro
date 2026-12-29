import type { Point } from './bounds.ts'
import { hall } from './district.ts'

// Places are set back from door centrelines. People without rain gear
// wait out the shower, others take a short break and continue their errand.
export const rainStops: Record<
  number,
  { places: Point[]; seconds: number; gaze: number; range: number }
> = {
  4: { places: [[42.75, -8.42]], seconds: Infinity, gaze: -1.47, range: 42 },
  12: { places: [[42.49, -27.51]], seconds: Infinity, gaze: -1.86, range: 38 },
  17: {
    places: [
      [-19.19, -39.13],
      [-35.15, -39.28],
    ],
    seconds: Infinity,
    gaze: 2.87,
    range: 55,
  },
  27: {
    places: [
      [-3.08, -38.94],
      [-19.19, -39.13],
    ],
    seconds: 10.4,
    gaze: 3.06,
    range: 13,
  },
  10: { places: [hall(14, 1.4)], seconds: 12.5, gaze: 1.27, range: 29 },
  52: {
    places: [
      [66.28, -17.65],
      [70.85, -17.86],
    ],
    seconds: 8.6,
    gaze: -2.87,
    range: 16,
  },
  54: {
    places: [
      [42.45, -20.81],
      [42.39, -34.62],
    ],
    seconds: 7.25,
    gaze: -1.28,
    range: 13,
  },
}
export type RainScene = 'awning' | 'narrow' | 'busroof'
export const rainScene = (slug: string): slug is RainScene =>
  ['awning', 'narrow', 'busroof'].includes(slug)

// A replay only resets this small group. Both ordinary walking and the
// replay use the same stops, path finder, weather response and avoidance.
export const rainViews: Record<RainScene, [number, Point, number][]> = {
  awning: [
    [12, [40.5, -23.17], 2],
    [54, [39.35, -25.91], 1],
    [13, [40.12, -15.05], 0],
  ],
  narrow: [
    [28, [58.72, -16.35], 2],
    [31, [69.28, -16.05], 4],
    [52, [63.56, -16.82], 3],
    [53, [73.1, -16.66], 1],
    // Include the two PC-only shoppers so that revisiting the scene
    // cannot place anyone on top of someone already reading a menu.
    [56, [55.76, -15.98], 0],
    [58, [76.59, -16.91], 1],
  ],
  busroof: [[27, [-8.45, -35.25], 1]],
}
