import { head, type Head } from './junctionAccess.ts'
import type { Bounds, Point } from './bounds.ts'

// Midpoints of the two short edges of each PLATEAU roof. The first
// one faces the street approach. Use those same extents for rain,
// pavement, geometry and collision. Never place a bus pole in a well.
function stair(parcel: string, number: number, a: Point, b: Point, width: number, height: number) {
  const yaw = Math.atan2(a[0] - b[0], a[1] - b[1])
  const run = Math.hypot(a[0] - b[0], a[1] - b[1])
  return { ...head(String(number), ...a, yaw, width, run), a, b, parcel, height }
}
// On the two restaurant streets the lantern pairs hang from wall brackets,
// not from posts in the clear walking strip. The semicircle and both lenses
// turn with each elevation, including the north return of the Oura building.
export const lanternReach = 0.986
export const lanternBrackets = [
  [32.65, -157.24, 1, 0, 3.79],
  [40.24, -148.44, -1, 0, 3.92],
  [32.673, -143.816, 1, 0, 3.81],
  [47.897, -137.79, 0, -1, 3.965],
  [40.19, -134.474, -1, 0, 4.014],
  [33.013, -125.142, 1, 0, 4.26],
] as const

export const avenueStairs = [
  stair('a267374d', 8, [32.61, -86.73], [39.36, -82.46], 2.392, 3.46),
  stair('000094ef', 9, [44.77, -105.805], [51.33, -102.005], 3.71, 3.3),
  // Walking down 10, the red awning is on the left. Down 11 and 12,
  // Subway and the doughnut shop are on the right, the road on the left.
  // The bronze owl sits against the back (south) wall of 12.
  stair('2ea6b5ea', 10, [63.73, -108.78], [66.585, -116.145], 3.546, 3.27),
  stair('a28331bd', 11, [74.745, -136.375], [71.915, -129.115], 3.464, 3.2),
  stair('4b173dcb', 12, [80.535, -151.82], [77.65, -144.655], 2.538, 3.1),
]
export const avenueByLot = new Map(avenueStairs.map((stair) => [stair.parcel, stair]))
export type AvenueStair = (typeof avenueStairs)[number]

// The front cheek starts 26 cm behind the roof. The top tread
// abuts the first step, and the wall hides the cut at the back.
export const cheek = 0.235
export const sill = 0.64
export const stepRun = 0.292
export const stepRise = 0.157
export function stairBounds(w: Bounds, { at, run, width, yaw }: Head) {
  w.box(...at(0, run / 2), width - 0.132, run - 0.5, yaw)
}
export const avenueCut = `if(pt.x>29. && pt.x<84. && pt.y< -79. && pt.y> -155.){
 ${avenueStairs
   .map(
     ({ x, z, s, c, width, run }) => `{
    vec2 u=pt-vec2(${x.toFixed(4)},${z.toFixed(4)});
    vec2 n=vec2(${s.toFixed(8)},${c.toFixed(8)});
    float d= -dot(u,n);
    if (d>${sill - 0.012} && d<${(run - 0.355).toFixed(3)} && abs(dot(u,vec2(n.y,-n.x)))<${(width / 2 - cheek + 0.03).toFixed(3)}) discard;
 }`,
   )
   .join('\n')}
}`
// Station end of Azalea-dori. Existing arms 3 and 5, the missing west
// arm and the north–south diagonal (aerial and Toshima 043). At the
// taxi exit beyond them arm 4 keeps its own short-cycle commuter light.
export const busArm = 15,
  diagonal = 16
export const stationArms = (i: number) => i === 3 || i === 5 || i === busArm || i === diagonal
// At the station this is a single junction. Each crossing spans an arm,
// so only the half serving vehicles *entering* the junction gets a signal.
// A car that has already turned out must never face a second red light.
export function stationVehicleHead(i: number, end: number) {
  if (!stationArms(i)) return true
  if (i === diagonal) return false
  return end === (i === 3 ? 0 : 1)
}
export const avenueWidths = [4.42, 4.04]
export const avenueCrossings: [Point, Point][] = [
  [
    [40.59, -82.21],
    [52.76, -100.19],
  ],
  [
    [55.65, -100.13],
    [56.61, -74.56],
  ],
]
export const avenueMasts: [Point, Point][] = [
  [
    [41.96, -81.23],
    [50.76, -100.06],
  ],
  [
    [57.75, -99.99],
    [58.86, -75.4],
  ],
]
