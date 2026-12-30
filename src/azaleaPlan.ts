import type { Bounds, Point } from './bounds.ts'

// Azalea-dori. Metres along the southern kerb towards the station, and
// inwards towards the shopfronts. Origin on PLATEAU traf_921efde6.
export const azaleaYaw = Math.atan2(-22.61, 38.32)
const c = Math.cos(azaleaYaw),
  s = Math.sin(azaleaYaw),
  z0 = -110.43 + (4.76 * 22.61) / 38.32
export function boulevard(u: number, d: number): Point {
  return [u * c + s * d, z0 - u * s + c * d]
}
export function avenueU([x, z]: Point) {
  return x * c - (z - z0) * s
}

function stop(
  id: string,
  no: string,
  a: Point,
  b: Point,
  r: number,
  height: number,
  boarding: number,
  routes: string[][],
) {
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  const span = Math.hypot(a[0] - b[0], a[1] - b[1])
  const at = (u: number, d: number): Point => [
    a[0] + Math.cos(yaw) * u + Math.sin(yaw) * d,
    a[1] - Math.sin(yaw) * u + Math.cos(yaw) * d,
  ]
  // The poles stand inside the rear fascia. Keep the front edge completely open.
  return {
    id,
    no,
    a,
    b,
    r,
    height,
    span,
    at,
    yaw,
    boarding,
    routes,
    uprights: [0.266, span / 2, span - 0.266],
    drain: span - 0.143,
    back: r - 0.205,
    bench: span * 0.711,
    flag: at(-0.494, -r + 0.348),
  }
}
// Plan from bldg footprints. Numbers and service groups from Kokusai
// Kogyo's bus map 1006_ext_03_0. Exact post positions are estimates.
export const southStops = [
  stop('9e390d9d', '1', [18.24, -95.725], [22.09, -93.28], 0.807, 3.23, 20.36, [
    ['池02', '熊野町循環', '#bd6524'],
    ['池82', '池袋車庫（熊野町循環経由）', '#bd6524'],
    ['池04', '中丸町循環', '#1667a3'],
    ['池84', '池袋車庫（中丸町循環経由）', '#1667a3'],
  ]),
  stop('86546427', '2', [-1.99, -107.575], [1.9, -105.21], 0.85, 2.81, -3.15, [
    ['池03', '要町循環', '#00754a'],
    ['池83', '池袋車庫（要町循環経由）', '#00754a'],
  ]),
  stop('ae92fa19', '3', [-22.255, -119.56], [-18.375, -117.35], 0.898, 2.81, -26.74, [
    ['池11', '中野駅北口', '#8d2378'],
  ]),
]
// Small slatted tubs behind the chains in front of Suit Select and Bic.
export const tubs = [8.28, 10.69, 16.204].map((u) => boulevard(u, 1.048))
export type Stop = (typeof southStops)[number]
export const stopsByLot = new Map(southStops.map((stop) => [stop.id, stop]))
export function stopBounds(w: Bounds, { back, drain, uprights, at, bench, yaw, flag }: Stop) {
  for (const u of uprights) w.box(...at(u, back), 0.185, 0.207, yaw)
  w.box(...at((uprights[0] + uprights[1]) / 2, back), uprights[1] - uprights[0], 0.123, yaw)
  w.box(...at(bench, back - 0.26), 1.54, 0.55, yaw)
  w.disc(...at(drain, back), 0.059)
  w.box(...flag, 0.134, 0.542, yaw)
  w.disc(...flag, 0.218)
}
// From the bank turn towards exit 8. The wide warning tiles and all
// branches share the same Point instances with tactile.ts.
export const rideNodes = southStops.map(({ boarding }) => [
  boulevard(boarding, 3.48),
  boulevard(boarding, 0.78),
])
export const bankBend = boulevard(-43, 3.48)
export function stopWalk(west: Point, east: Point) {
  const points = [west, bankBend, ...rideNodes.map((pair) => pair[0]).reverse(), east]
  return [...points.slice(1).map((p, i) => [points[i], p]), ...rideNodes]
}

// The two north-side roofs run in the other direction. Local +z always
// points inland and the first end is the one nearest the station.
// The airport pole shares the stop with arriving Kokusai Kogyo buses.
function northBay(id: string, a: Point, b: Point, r: number, height: number, airport: boolean) {
  const { at, yaw, span } = stop(id, '', a, b, r, height, 0, [])
  const back = r - 0.264
  // The larger 9.62 m shelter has two alighting bays. A suitcase
  // must be able to get out without passing through a bench or flag.
  const uprights = airport ? [0.262, span - 0.289] : [0.284, span * 0.5, span - 0.284]
  const post = airport ? -0.452 : span * 0.5
  const inset = airport ? -r + 0.384 : back - 0.112
  return {
    id,
    a,
    b,
    span,
    yaw,
    r,
    height,
    airport,
    at,
    back,
    uprights,
    post,
    inset,
    flag: at(post, inset),
    drain: span - 0.176,
  }
}
export const northBays = [
  northBay('1b146d10', [18.18, -119.58], [13.64, -122.385], 1.066, 3.55, true),
  northBay('18412284', [5.42, -127.48], [-2.84, -132.42], 1.247, 2.71, false),
]
export type NorthBay = (typeof northBays)[number]
export const northByLot = new Map(northBays.map((s) => [s.id, s]))
export function northBounds(w: Bounds, s: NorthBay) {
  for (const u of s.uprights) w.disc(...s.at(u, s.back), 0.127)
  w.disc(...s.at(s.drain, s.back), 0.047)
  if (s.airport) {
    w.disc(...s.flag, 0.196)
    w.box(...s.flag, 0.181, 0.632, s.yaw)
  } else w.box(...s.flag, 0.762, 0.161, s.yaw)
}
// Omit a kerbside chain across each boarding/alighting area. Preserve
// the break for the side lane and the bend at the C9 exit.
export const northGaps = [
  [-16.03, -4.28],
  [3.26, 11.21],
  [23.43, 30.96],
]
export const avenueTrees = [-18.986, 1.155, 14.508, 34.632].map((u, i) =>
  boulevard(u, i === 3 ? -19.954 : -19.65),
)
export const airJunction = boulevard(8.347, -22.447)
export const airBoarding = boulevard(8.347, -18.949)
export const arrivalsPath = boulevard(-26.88, -22.447)
export const nearLane = boulevard(24.166, -22.447)
export const farLane = boulevard(30.594, -22.447)
export const northLandings = [airJunction, airBoarding, nearLane, farLane, arrivalsPath]
