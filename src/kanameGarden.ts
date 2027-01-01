import type { Point } from './bounds.ts'
import { annexYaw, atAnnex, atOffice } from './shops/junctionSites.ts'
import type { Habit } from './treeSeasons.ts'
import { rikkyoKerb } from './kanamePlan.ts'

// x is the east coordinate in metres. Inset is measured perpendicular to
// the kerb. The two sides have slightly different bearings and the road
// narrows where the new hotel meets the crosswalk.
export const towerYaw = -Math.atan(0.273)
export const northYaw = -Math.atan(0.27)
export const collegeYaw = Math.atan(0.402)

export function towerSide(x: number, inset: number): Point {
  return [x, -164.05 + 0.273 * (x + 127.29) + inset / Math.cos(towerYaw)]
}

export function northSide(x: number, inset: number): Point {
  return [x, -186.99 + 0.27 * (x + 148.76) - inset / Math.cos(northYaw)]
}

const northLip = rikkyoKerb([-186.2, -169.52])
const southLip = rikkyoKerb([-183.29, -163.69])
export function collegeSide(x: number, north: boolean, inset: number): Point {
  const [ax, az] = north ? northLip : southLip
  return [x, az - (x - ax) * 0.402 + ((north ? -1 : 1) * inset) / Math.cos(collegeYaw)]
}

type Tree = {
  at: Point
  height: number
  habit: Habit
  spread: number
  well: number
  stakes?: boolean
  lights?: boolean
  office?: boolean
}

// Flush tree surrounds along the return. Their spacing follows
// the office doors and the narrow lane, not the avenue's double row.
export const officeTrees: Tree[] = [
  { at: atOffice(-1.66, -5.93), height: 5.43, habit: 'bronze', spread: 0.387, well: 0.42, office: true },
  { at: atOffice(6.93, -4.43), height: 5.75, habit: 'gold', spread: 0.396, well: 0.42, office: true },
  { at: atOffice(11.73, -3.57), height: 5.21, habit: 'bronze', spread: 0.371, well: 0.42, office: true },
  { at: atOffice(15.51, -2.59), height: 5.36, habit: 'gold', spread: 0.363, well: 0.42, office: true },
  { at: atOffice(19.48, -1.85), height: 5.1, habit: 'bronze', spread: 0.355, well: 0.42, office: true },
]

// March 2026. Two quite different rows at the tower: dark upright trees
// at the window bays and younger, leafless trees held by paired stakes.
// Continue the planted row from junctionGarden without repeating its end.
export const kanameTrees: Tree[] = [
  ...[-128.75, -134.16, -139.48, -144.4, -150.91].map((x, i): Tree => ({
    at: towerSide(x, 3.04),
    height: [6.72, 7.11, 6.33, 6.78, 6.48][i],
    habit: 'green',
    spread: 0.47,
    well: 0.51,
  })),
  ...[-104.95, -114.93, -124.9, -134.71, -144.91].map((x, i): Tree => ({
    at: towerSide(x, x < -126 ? 1.063 : 0.883),
    height: [4.84, 5.27, 4.94, 5.11, 5.35][i],
    habit: 'sapling',
    spread: 0.423,
    well: 0.431,
    stakes: true,
  })),
  officeTrees[0],
  officeTrees[1],
  { at: [-119.77, -181.408], height: 6.87, habit: 'bronze', spread: 0.59, well: 0.393 },
  { at: northSide(-143.28, 0.85), height: 6.59, habit: 'bronze', spread: 0.68, well: 0.43 },
  { at: northSide(-154.85, 0.81), height: 5.57, habit: 'gold', spread: 0.53, well: 0.4 },
  // The two larger circular grates flank the newly paved mouth of
  // Rikkyo-dori. Warm strands here, separate from the park's blue lights.
  { at: [-184.46, -174.36], height: 7.29, habit: 'gold', spread: 0.61, well: 0.871, lights: true },
  { at: [-168.07, -170.4], height: 6.96, habit: 'gold', spread: 0.58, well: 0.712, lights: true },
  ...officeTrees.slice(2),
]

// Discontinuous beds. The short gates, cabinets and openings for bikes
// in the photographs would be lost with a single continuous hedge.
type Bed = {
  at: Point
  yaw: number
  length: number
  width: number
  height: number
  rail: 'green' | 'silver' | 'low' | 'none'
}
export const kanameBeds: Bed[] = [
  {
    at: northSide(-142.15, 0.856),
    yaw: northYaw,
    length: 4.4,
    width: 1.005,
    height: 0.656,
    rail: 'silver',
  },
  {
    at: northSide(-150.99, 0.825),
    yaw: northYaw,
    length: 4.63,
    width: 0.94,
    height: 0.603,
    rail: 'green',
  },
  { at: northSide(-158.52, 0.836), yaw: northYaw, length: 3.91, width: 1, height: 0.66, rail: 'silver' },
  {
    at: northSide(-166.76, 0.848),
    yaw: northYaw,
    length: 4.65,
    width: 1.043,
    height: 0.618,
    rail: 'green',
  },
  // Recess against the side windows north of the clipped corner.
  { at: [-135.65, -197.97], yaw: 1.5, length: 8.39, width: 0.8, height: 0.714, rail: 'none' },
  { at: [-135.04, -206.7], yaw: 1.5, length: 6.586, width: 0.8, height: 0.712, rail: 'none' },
  // November 2026 rain garden, including the access gap between beds.
  {
    at: collegeSide(-188.11, true, 0.449),
    yaw: collegeYaw,
    length: 6.941,
    width: 0.454,
    height: 0.238,
    rail: 'low',
  },
  {
    at: collegeSide(-199.81, true, 0.449),
    yaw: collegeYaw,
    length: 13.72,
    width: 0.454,
    height: 0.221,
    rail: 'low',
  },
  // Under the two projecting café and metro signs. Leave the strip
  // beside the café's service doors clear, as in the west-facing return.
  {
    at: atAnnex(-1.074, 0.53),
    yaw: annexYaw,
    length: 1.816,
    width: 0.876,
    height: 0.579,
    rail: 'none',
  },
]
