import type { Point } from './bounds.ts'
import { arcadeFloor, span } from './nishiike.ts'

// Coordinates shared by the rendered canopies, walking and rain. The
// park end is cut back at the kerb (PLATEAU building 33ee260d).
export const soyDeck: Point[] = [
  [43.01, 40.34],
  [39.86, 40.66],
  [40.3, 49.55],
  [43.67, 52.14],
  [44.19, 52.09],
]
export const deckHeight = 4.71
export const cellarAwning = {
  center: (span / 2 + 2.9) / 2 + 2.466,
  width: 2.031,
  depth: 1.461,
  setback: 0.015,
  height: arcadeFloor + 2.59 - 0.423 / 2,
}

// The three cloth canopies also shelter pedestrians when the shutters are down.
export const laneFront: [Point, Point] = [
  [56.46, -17.96],
  [75.1875, -18.9275],
]
export const laneAwningDepth = 1.15

const along = -Math.PI / 2 + 0.041
export const extension = {
  yaw: along,
  span: 5.59,
  bays: 20,
  at: (u: number, d: number): Point => [
    98.01 + u * Math.cos(along) + d * Math.sin(along),
    -63.68 - u * Math.sin(along) + d * Math.cos(along),
  ],
}
