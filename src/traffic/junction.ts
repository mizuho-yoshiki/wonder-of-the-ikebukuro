import { forkArms } from '../kanamePlan.ts'
import { stationArms } from '../avenuePlan.ts'
import { fiveArms, parkArms } from '../junctionPlan.ts'
import type { Point } from '../bounds.ts'
import type { signal } from './network.ts'

type Gate = ReturnType<typeof signal>
// One clock for the five arms, including the short Mizuki entrance.
// Timings are a simulation. The visual geometry is based on the aerial,
// which has five separate crossings and no diagonal zebra.
export function fiveWay(all: Gate[]) {
  return cycle(
    all.filter((g) => fiveArms(g.i)),
    [0, 1, 2, 0, 1],
  )
}
// The theatre and park crossing is a separate clock, with through
// traffic on the north/south axis and a shorter pair of side arms.
export function fourWay(all: Gate[]) {
  return cycle(
    all.filter((g) => parkArms(g.i)),
    [1, 0, 0, 1],
  )
}
// The diagonal crosses both through movements. All pedestrians
// start together once both the turning and through traffic are clear.
export function stationWay(all: Gate[]) {
  return cycle(
    all.filter((g) => stationArms(g.i)),
    [0, 0, 1, 1],
  )
}
export function forkWay(all: Gate[]) {
  return cycle(
    all.filter((g) => forkArms(g.i)),
    [0, 1, 0],
  )
}
function cycle(gates: Gate[], direction: number[]) {
  const lastAxis = Math.max(...direction)
  const longest = Math.max(...gates.map((g) => g.walkDuration))
  // Flash the last three seconds together, even at the short arm.
  for (const g of gates) g.walkDuration = longest
  let axis = 0,
    stage = 0,
    t = 0
  function show() {
    for (const [i, g] of gates.entries()) {
      g.stage = stage < 2 && direction[i] !== axis ? 2 : stage
      g.elapsed = t
    }
  }
  show()
  return (dt: number, occupied: boolean, crossing: boolean) => {
    t += dt
    const duration = [axis === 2 ? 6 : 10, 2.5, 1.5, longest, 1.8][stage]
    if (t >= duration && !(stage === 2 && occupied) && !(stage === 4 && crossing)) {
      t = 0
      if (stage === 2 && axis < lastAxis) {
        axis++
        stage = 0
      } else {
        stage = (stage + 1) % 5
        if (!stage) axis = 0
      }
    }
    show()
  }
}

// Left-hand traffic. A separate outside lane joins the northbound road
// at the curve before the station. It never spawns on the playable street.
export const azaleaToStation: Point[] = [
  [-248, -211.42],
  [-222, -204.39],
  [-194, -196.21],
  [-173, -188.86],
  [-138, -179.6],
  [-104, -172.1],
  [-83, -166.5],
  [-72, -163.55],
  [-59, -157.8],
  [-44, -149.2],
  [-19, -134.15],
  [11, -116.58],
  [31, -104.76],
  [43, -98.12],
  [51, -95.71],
  [57.2, -96.38],
  [63.47, -100.77],
  [68.44, -110.15],
  [72.68, -121.47],
  [80.52, -140.5],
  [91.3, -166.6],
]
export const theatreAxis: Point[] = [
  [-8.74, -277],
  [-15.91, -259.39],
  [-24.03, -238.45],
  [-25.41, -234.43],
  [-31.2, -222],
  [-41.3, -200],
  [-47.56, -185.82],
  [-57.36, -161.56],
  [-67.28, -136.68],
  [-78.52, -110.45],
  [-89.95, -83.52],
  [-100.21, -55.52],
  [-111.3, -30],
  [-127, 6],
  [-136, 32],
]
export function theatreRoute(d: number): Point[] {
  const points = theatreAxis.map(([x, z]): Point => [x + d * 2.49, z + d * 0.93])
  return d === 1 ? points : points.reverse()
}

// Outside northbound lane along the theatre. Make a left turn on
// the C7 side of the five-way and take the near lane towards Kaname.
export const toKaname: Point[] = [
  ...theatreRoute(-2.04).slice(0, 7),
  [-70.39, -143.232],
  [-70.49, -147.059],
  [-72.683, -151.642],
  [-77.384, -154.658],
  [-91.157, -158.628],
  [-110, -163.045],
  [-135.57, -169.85],
  [-149.6, -173.49],
  [-161.02, -176.028],
  [-175.23, -182.41],
  [-189.87, -188.08],
  [-203.71, -192.061],
  [-237, -201.73],
]
