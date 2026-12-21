import type { Point } from '../bounds.ts'
import type { Site } from './northSites.ts'

// Keep the original tenant order for the shop models, sign atlas and staff.
// Four tenants now use former flat shopfronts north-west of the park. Each
// pair shares the two ends of its pavement, 1.45 m out from the PLATEAU wall.
type Pavement = [Point, Point]
const cycleWalk: Pavement = [
  [-79.38, -84.4],
  [-50.2, -68.54],
]
const sweetWalk: Pavement = [
  [-35.22, -127.3],
  [-65.53, -118.15],
]
export const southSites: (Site & { pavement: Pavement })[] = [
  {
    key: 'cycles',
    edge: ['51ffeb23', -70.91, 0],
    pavement: cycleWalk,
    door: -3.1,
    worker: [-1.19, -2.36, 8, '#354951'],
  },
  {
    key: 'taiyaki',
    edge: ['c8b7bd1b', -39.87, 0],
    pavement: sweetWalk,
    door: -2.67,
    worker: [-0.34, -1.82, 17, '#f2dcbf'],
  },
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
  {
    key: 'tantan',
    edge: ['51ffeb23', -70.91, 1],
    pavement: cycleWalk,
    door: -2.81,
    worker: [0.54, -2.31, 6, '#ece6d5'],
  },
  {
    key: 'capsule',
    edge: ['c8b7bd1b', -39.87, 2],
    pavement: sweetWalk,
    door: -2.67,
    worker: [-1.24, -2.21, 11, '#e16352'],
  },
]
