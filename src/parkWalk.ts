import type { Point } from './bounds.ts'

// The reader uses the first canopy west of the map. At midday there
// is time to walk by the fountain before returning along the bus lane.
export const readerId = 59
export const boardStop = 1
const direct = 2,
  shelter = 5,
  detour = 7
export const parkWalk: {
  actor: number
  coat: string
  stops: [number, number, number?, number?][]
} = {
  actor: readerId,
  coat: '#be8251',
  stops: [
    [25.2, -34.3],
    [26.73, -40.98, 6, 0.14],
    [21.2, -37.32],
    [11.2, -37.32],
    [-1.51, -37.39],
    [-1.51, -38.85, 29, -0.27],
    [8.43, -34.9],
    [21.71, -29.63],
    [9.48, -13.77],
    [5.36, -5.78, 16, -0.74],
    [-1.24, -21.04],
  ],
}
export function afterParkStop(index: number, minute: number, raining: boolean) {
  if (index === boardStop) return !raining && minute >= 600 && minute < 960 ? detour : direct
  if (index === shelter + 1) return 0
  if (index === parkWalk.stops.length - 1) return shelter - 1
  return index + 1
}
export function shelterInRain(index: number, p: Point) {
  // Rejoin the bus path on this side of the park, even if the shower
  // starts during the stop at the fountain.
  if (index < detour) return index
  return p[0] > 16 ? direct : p[0] > 7 ? direct + 1 : shelter - 1
}
