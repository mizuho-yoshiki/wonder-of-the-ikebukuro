import type { Point } from '../bounds.ts'
import type { Site } from './northSites.ts'

// Nishi-Ikebukuro 1-17-1 now uses its surveyed civic building.
// Preserve the single remaining studio's approach and worker.
type Pavement = [Point, Point]
export const southSites: (Site & { pavement: Pavement })[] = [
  {
    key: 'film',
    edge: ['418d6d1d', 93.7, 4],
    pavement: [
      [54.35, 55.5],
      [85, 57.3],
    ],
    door: -2.45,
    worker: [-0.74, -2.21, 12, '#dfdee6'],
  },
]
