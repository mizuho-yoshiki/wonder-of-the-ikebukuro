import type { Site } from './northSites.ts'

// PLATEAU wall, starting X and bay. These tenants are fictional. Their staff
// take the pavement parallel to each shopfront once they leave the doorway.
export const southSites: Site[] = [
  {
    key: 'cycles',
    edge: ['33ee260d', 39.86, 0],
    door: -3.42,
    worker: [-1.19, -2.36, 8, '#354951'],
  },
  {
    key: 'taiyaki',
    edge: ['24c06550', 47.9, 0],
    door: -2.81,
    worker: [-0.34, -1.82, 17, '#f2dcbf'],
  },
  {
    key: 'film',
    edge: ['418d6d1d', 93.7, 4],
    door: -2.45,
    worker: [-0.74, -2.21, 12, '#dfdee6'],
  },
  {
    key: 'tantan',
    edge: ['24c06550', 47.9, 3],
    door: -2.81,
    worker: [0.54, -2.31, 6, '#ece6d5'],
  },
  {
    key: 'capsule',
    edge: ['24c06550', 47.9, 4],
    door: -2.81,
    worker: [-1.24, -2.21, 11, '#e16352'],
  },
]
