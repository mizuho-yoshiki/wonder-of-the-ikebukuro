import type { Bounds, Point } from './bounds.ts'
import type { Habit } from './treeSeasons.ts'
import { c9, escalators, parkStair } from './junctionAccess.ts'

// Origin at the south jamb of Shinko (f8f7157c). u runs towards the
// theatre, d goes into the setback, positive on the building side.
// The cropped hedge turns back to the civic wall. The tree on the kerb
// is independent: the tactile strip runs between it and the shop.
const angle = -Math.atan2(4, -2.3)
export const shinkoGarden = {
  yaw: angle,
  at(u: number, d: number): Point {
    return [
      -65 + u * Math.cos(angle) - d * Math.sin(angle),
      -108.3 - u * Math.sin(angle) - d * Math.cos(angle),
    ]
  },
  beds: [
    { u: 2.44, d: 0.55, width: 4.8, length: 0.94 },
    { u: 4.45, d: 2.003, width: 0.78, length: 1.966 },
  ],
}

// Tree sizes and locations are estimates. The short row at the foot of IT
// tower follows the regular window bays. The evergreen at Fujikyu and the
// low bed along C6 leave the landing and the approach from the zebra clear.
export const junctionTrees: [number, number, number, Habit, number][] = [
  [-122.23, -159.65, 6.18, 'green', 0.526],
  [-117.01, -158.22, 6.59, 'green', 0.58],
  [-112.14, -156.84, 6.96, 'green', 0.52],
  [-108.12, -155.96, 6.36, 'green', 0.57],
  [-103.26, -154.14, 6.78, 'green', 0.55],
  [-98.01, -152.11, 7.24, 'green', 0.56],
  [-93.2, -150.9, 6.93, 'green', 0.55],
  [-87, -140.99, 7.62, 'green', 0.61],
  [-80.21, -144.44, 6.53, 'green', 0.68],
  [-82.18, -130.75, 7.493, 'bronze', 0.87],
  [-26.24, -174.34, 6.3, 'gold', 0.87],
  [-16.58, -175.02, 6.23, 'gold', 0.87],
  [-34.95, -155.66, 9.71, 'green', 1.13],
  [-25.56, -148.09, 7.13, 'gold', 0.87],
  [-19.09, -141.71, 7.15, 'gold', 0.87],
  [-10.82, -137.44, 7.48, 'gold', 0.87],
]
// Separate grove to keep the distant crossing from loading the park trees.
export const courtTrees: typeof junctionTrees = [
  [-70.14, -75.7, 10.72, 'green', 0.378],
  [-61.45, -72.08, 10.873, 'green', 0.37],
  [-52.49, -69, 10.52, 'green', 0.367],
  [-43.75, -68.8, 10.23, 'green', 0.381],
  [-34.92, -68.74, 9.43, 'green', 0.372],
  [...shinkoGarden.at(-0.74, -3.988), 5.63, 'green', 0.382],
]
export const courtLamps: Point[] = [
  [-65.6, -73.65],
  [-56.8, -70],
  [-47.94, -68.8],
  [-39.36, -68.65],
]
// Slender reflective posts protect the road edge in front of the two
// doors. They are separated, with no virtual fence spanning the gaps.
export const courtPosts: Point[] = [
  [-69.03, -74.3],
  [-67.36, -73.61],
  [-63.71, -72.104],
  [-62.02, -71.407],
  [-60.24, -70.672],
  [-58.38, -69.904],
  [-54.65, -68.37],
  [-51.79, -68.187],
  [-49.98, -68.16],
  [-46.05, -68.093],
  [-44.23, -68.062],
  [-42.37, -68.031],
  [-40.54, -68.0],
]
// Theatre forecourt. The crowns follow the planted path behind the
// glazed stair, clear of its roof and the turn in the tactile strip.
export const apronTrees: typeof junctionTrees = [
  [...parkStair.at(-4.146, 3.471), 10.19, 'green', 0.824],
  [-81.49, -49.395, 8.631, 'green', 0.84],
  [-77.916, -44.251, 9.114, 'green', 0.738],
  [-74.178, -39.973, 8.298, 'green', 0.891],
  [-68.841, -36.724, 8.913, 'green', 0.725],
  [-63.746, -35.519, 7.521, 'bronze', 0.722],
]
export const apronLamps: Point[] = [
  parkStair.at(2.514, 7.76),
  parkStair.at(-3.794, 8.02),
  parkStair.at(-2.13, -0.212),
]
export const apronBeds = [
  { u: -2.548, d: 4.648, width: 1.237, length: 7.867 },
  { u: -3.459, d: 8.992, width: 3.196, length: 0.821 },
]
export const wardPanel = { u: -2.746, d: 9.048 }
// The bus bay bends away from the footpath. Break the rail before the
// crossing, then follow the measured kerb, with a gap to the tactile path.
export const busEdge: Point[] = [
  [-74.823, -59.089],
  [-75.025, -57.354],
  [-75.003, -55.28],
  [-74.722, -53.252],
  [-74.215, -51.213],
  [-73.154, -49.289],
  [-72.239, -47.738],
]
export function apronBounds(w: Bounds) {
  for (const p of apronLamps) w.disc(...p, 0.112)
  for (let i = 1; i < busEdge.length; i++) {
    const [x, z] = busEdge[i - 1],
      [u, v] = busEdge[i]
    w.box((x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z) + 0.08, 0.19, Math.atan2(z - v, u - x))
  }
}
const gate = escalators[0]
export const exitHedge = {
  centre: gate.at(-2.845, 5.69),
  width: 1.065,
  length: 8.84,
  yaw: gate.yaw,
  at: (u: number, d: number): Point => gate.at(-2.845 + u, 5.69 + d),
}
export function hedgeBounds(w: Bounds) {
  // Closed recess. Its far edge meets the projecting masonry pier.
  w.box(...shinkoGarden.at(2.44, 1.533), 4.8, 2.906, shinkoGarden.yaw)
  const { centre, width, length, yaw } = exitHedge
  w.box(...centre, width, length, yaw)
  for (const p of apronBeds) w.box(...parkStair.at(p.u, p.d), p.width, p.length, parkStair.yaw)
}

// Trailing ivy above the lift grille. Coordinates are measured from
// the pavement below the parapet, at the centre of each leaf spray.
export function liftIvy(
  random: () => number,
  emit: (
    x: number,
    y: number,
    z: number,
    span: number,
    angle: number,
    pitch: number,
    colour: number,
  ) => void,
) {
  const delta = () => random() * 2 - 1
  for (let j = 0; j < 115; j++) {
    const u = -9.44 + j * 0.094 + delta() * 0.045
    const tip = 4.047 + 0.105 * Math.sin(3.47 * u) + delta() * 0.087
    const shade = [0x325224, 0x61783b, 0x506e31, 0x57742e, 0x304e26, 0x4e6233]
    const colour = shade[j % shade.length]
    const strand =
      Math.abs(u) > 1.29 ? 2 + Math.floor(8 * random() ** 3) : 1 + Math.floor(3 * random() ** 3)
    for (let k = -1; k < strand; k++) {
      const [x, z] = c9.at(u + 0.074 * Math.cos(k * 0.866 + j), -0.212 + delta() * 0.123)
      const span = (k < 1 ? 0.606 : 0.473) + delta() * 0.127
      emit(x, tip - k * 0.139, z, span, 1.57 + delta() * 0.76, delta() * 0.641, colour)
    }
  }
}
