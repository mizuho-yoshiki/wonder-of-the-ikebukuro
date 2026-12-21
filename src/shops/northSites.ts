// Surveyed block, first X of the street edge, bay. The tenants are fictional.
// Each staff member walks behind the counter to the same door as the moving leaf.
export type Site = {
  key: string
  edge: [string, number, number]
  door: number
  worker: [number, number, number, string]
}
export const northSites: Site[] = [
  {
    key: 'barber',
    edge: ['939dfd55', 39.86, 0],
    door: -1.46,
    worker: [0.66, -2.16, 11, '#d8e3e7'],
  },
  {
    key: 'parlor',
    edge: ['159fda56', 39.57, 0],
    door: -1.74,
    worker: [-0.41, -2.4, 17, '#594236'],
  },
  {
    key: 'bouquet',
    edge: ['92ab0403', 39.83, 0],
    door: -3.05,
    worker: [-0.71, -2.41, 5, '#626941'],
  },
  {
    key: 'tsukemen',
    edge: ['7e8c3f4c', 32.85, 1],
    door: -2.85,
    worker: [0.28, -2.42, 6, '#e8d9c5'],
  },
  {
    key: 'guitar',
    edge: ['7e8c3f4c', 32.85, 2],
    door: -2.85,
    worker: [-0.76, -2.36, 12, '#4a5660'],
  },
]
