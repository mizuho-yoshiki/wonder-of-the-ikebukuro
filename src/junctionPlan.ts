import { airJunction, arrivalsPath, nearLane, farLane } from './azaleaPlan.ts'
import { theatreTurn } from './west.ts'
import { c9, escalators, parkStair } from './junctionAccess.ts'
import type { Point } from './bounds.ts'

// Clockwise from the west arm of Azalea-dori. Each point is on the
// pavement, 0.94 m back from PLATEAU's kerb, on the photographed axis.
// Centre paint is clipped separately to the actual carriageway.
type Pair = [Point, Point]
export const firstArm = 6
// Four crossings at the park entrance in east, north, south, west order.
// The shorter west crossing is set in towards the corner: an extra metre
// out would put the waiting area against West Park Building's side wall.
export const courtCrossings: Pair[] = [
  [
    [-81.95, -66.7],
    [-77.26, -78.76],
  ],
  [
    [-94.67, -94.41],
    [-78.45, -87.2],
  ],
  [
    [-86.32, -65.14],
    [-103.7, -72.61],
  ],
  [
    [-103.49, -81.9],
    [-99.24, -91.46],
  ],
]
export const firstCourt = firstArm + 5
export const junctionCrossings: Pair[] = [
  [
    [-73.18, -173.29],
    [-80.48, -150.16],
  ],
  [
    [-55.61, -188.96],
    [-39.23, -181.83],
  ],
  [
    [-35.99, -174.21],
    [-35.81, -162],
  ],
  [
    [-38.28, -151.35],
    [-46.01, -133.59],
  ],
  [
    [-59.01, -132.45],
    [-75.96, -140.06],
  ],
  ...courtCrossings,
]
export const junctionMasts: Pair[] = [
  [
    [-70.39, -173.25],
    [-83.03, -150.96],
  ],
  [
    [-54.55, -191.41],
    [-39.92, -179.22],
  ],
  [
    [-33.32, -174.24],
    [-38.48, -161.57],
  ],
  [
    [-35.83, -150.29],
    [-48.46, -134.65],
  ],
  [
    [-60.11, -130.02],
    [-75.59, -142.82],
  ],
  [
    [-84.73, -66.93],
    [-74.77, -77.8],
  ],
  [
    [-93.58, -96.85],
    [-79.54, -84.76],
  ],
  [
    [-87.37, -62.68],
    [-102.64, -75.06],
  ],
  [
    [-101.98, -80.27],
    [-96.11, -91.93],
  ],
]
export const zebraWidths = [5.92, 5.44, 4.16, 5.82, 5.63, 4.12, 4.34, 5.24, 4.12]
export const fiveArms = (i: number) => i >= firstArm && i < firstCourt
export const parkArms = (i: number) => i >= firstCourt && i < firstCourt + courtCrossings.length
export const linkedArm = (i: number) => fiveArms(i) || parkArms(i)

// Shop side approaches are estimated between photographed joints.
// The landing endpoints are shared with the signals and studs.
const [[c6w, c7w], [c6n, officeN], [officeE, c9e], [c9s, c8s], [c8w, c7s]] = junctionCrossings
const a: Point = [-72.15, -176.64]
const b: Point = [-58.05, -190.02]
const c: Point = [-36.57, -180.67]
const d: Point = [-36.02, -176.35]
const e: Point = [-35.78, -159.19]
const f: Point = [-36.97, -154.35]
const g: Point = [-45.12, -132.94]
const h: Point = [-57.15, -129.68]
const j: Point = [-78.05, -140.98]
const k: Point = [-81.05, -148.01]
const [exit6, exit7, exit8] = escalators
const arm6 = exit6.at(0, -2.16),
  arm7 = exit7.at(0, -2.03),
  arm8 = exit8.at(0, -1.57)
const elbow9: Point = [-33.49, -151.35]
export const bankTurn: Point = [-42.92, -127.12]
const midEast: Point = [-65.37, -115.61]
const [[seEast, neEast], [nwNorth, neNorth], [seSouth, swSouth], [swWest, nwWest]] = courtCrossings
const seFork: Point = [-82.59, -65.08],
  seBend: Point = [-78.39, -63.452]
const neFork: Point = [-76.51, -80.781],
  neBend: Point = [-76.36, -86.36]
const nwFork: Point = [-96.04, -94.88],
  swFork: Point = [-104.68, -73.049]
const parkBend = parkStair.at(0, -1.58)
// A public paved apron crosses the property boundary of the theatre.
// The traffic layer stops at the kerb; it omits paving inside the lot.
export const theatreApron: Point[] = [
  [-86.84, -66.26],
  [-78.72, -65.014],
  [-75.317, -63.405],
  [-74.942, -54.23],
  [-72.54, -47.58],
  [-70.4, -45.92],
  [-64.47, -42.87],
  [-58.72, -41.563],
  [-29.139, -41.063],
  [-29.1, -33.14],
  [-76.48, -33.811],
  [-88.21, -54.58],
  [-87.25, -62.57],
]
export const parkPath: Point[] = [
  theatreTurn,
  [-46.921, -34.35],
  [-57.81, -37.42],
  [-65.41, -39.56],
  [-72.66, -43.45],
  [-76.364, -48.187],
  parkBend,
]
export const toCrossing: Point[] = [
  parkBend,
  [-75.939, -60.123],
  [-76.214, -62.516],
  seBend,
  seFork,
  seEast,
]
export const eastPavement: Point[] = [
  neEast,
  neFork,
  [-77.51, -83.97],
  neBend,
  [-72.23, -96.29],
  [-69.16, -104.08],
  midEast,
]
export const courtRibs: Point[][] = [
  parkPath,
  [parkBend, parkStair.outside],
  toCrossing,
  [seSouth, [-84.55, -64.395], seFork],
  eastPavement,
  [neNorth, neBend],
  [nwNorth, nwFork, [-98.347, -93.11], nwWest],
  [
    nwFork,
    [-89.21, -112.28],
    [-84.054, -124.513],
    [-83.52, -129.34],
    [-83.47, -131.83],
    [-81.51, -135.15],
    j,
  ],
  [swSouth, swFork, [-103.81, -79.13], swWest],
]
export const junctionRibs: Point[][] = [
  [c6w, a, [-65.3, -179.78], [-60.03, -182.87], arm6, b, c6n],
  [arm6, exit6.outside],
  [b, [-62.28, -191.53], [-73.64, -188.52]],
  [c7w, k, [-78.21, -144.55], j, c7s],
  [k, [-82.42, -149.17], [-84.03, -150.59], arm7, exit7.outside],
  [arm7, [-91.45, -151.95], [-99.04, -153.91], [-99.58, -151.93]],
  [officeN, c, d, officeE],
  [d, [-19.67, -175.39], [-19.63, -176.56]],
  [c9e, e, f, c9s],
  [f, [-34.21, -152.28], elbow9, c9.outside],
  [
    elbow9,
    [-30.42, -147.68],
    [-24.61, -146.21],
    [-20.52, -146.76],
    arrivalsPath,
    airJunction,
    nearLane,
    farLane,
  ],
  [c8s, g, [-52.14, -134.61], [-56.49, -132.98], h, c8w],
  [g, arm8, exit8.outside],
  [arm8, bankTurn, [-42.38, -125.03]],
  [h, [-59.92, -127.87], midEast, [-63.02, -114.25]],
  ...courtRibs,
]
