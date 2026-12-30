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
