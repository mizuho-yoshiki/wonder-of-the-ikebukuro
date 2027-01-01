import { avenueU, azaleaYaw, boulevard, northGaps, tubs } from './azaleaPlan.ts'
import type { Bounds, Point } from './bounds.ts'
import { junctionMasts, junctionCrossings, zebraWidths } from './junctionPlan.ts'
import { extendKanameKerbs, forkSetback } from './kanameKerbs.ts'
import { approachMast, kanameMasts } from './kanamePlan.ts'

// Surveyed PLATEAU footway edges, in walking order, with intermediate
// vertices within 24 mm of a straight run suppressed. Offset all stones,
// chains, inlets and lamp bases along their local inward normals.
// 59c76507, 2b5a86c1, cd21e766, 06ea6ff2, 8e9a7ef9, 13f12e6c,
// 921efde6, 133f451f, 11b6c12d and 797a7fd0.

const kerbLines: Record<string, Point[]> = {
  c6: [
    [-75.27, -172.41],
    [-71.62, -172.3],
    [-68.48, -172.88],
    [-64.65, -174.79],
    [-61.39, -176.94],
    [-59.14, -178.85],
    [-57.79, -180.99],
    [-52.91, -193.21],
    [-43.66, -215.67],
  ],
  east: [
    [-30.95, -204.75],
    [-31.36, -204.06],
    [-31.67, -203.36],
    [-35.4, -193.59],
    [-40.21, -181.92],
    [-40.51, -180.9],
    [-40.64, -180.23],
    [-40.7, -179.06],
    [-40.5, -177.92],
    [-40.2, -176.94],
    [-39.82, -176.08],
    [-39.3, -175.32],
    [-38.79, -174.71],
    [-38.06, -174.14],
    [-36.52, -173.35],
    [-35.71, -173.2],
    [-17.55, -172.3],
  ],
  c9: [
    [-18.09, -166.09],
    [-19.18, -166.14],
    [-20.14, -166.08],
    [-39.74, -162.19],
    [-43.12, -161.39],
    [-43.75, -161.17],
    [-44.96, -160.57],
    [-45.55, -160.1],
    [-45.88, -159.75],
    [-46.31, -159.16],
    [-46.6, -158.61],
    [-46.8, -157.93],
    [-46.84, -157.02],
    [-46.75, -156.43],
    [-46.27, -155.55],
    [-45.87, -155.15],
    [-44.5, -153.99],
    [-43.11, -153.06],
    [-27.94, -144.3],
    [-22.97, -142.47],
    [-6.39, -132.54],
    [14.83, -119.96],
    [24.54, -114.13],
    [25.7, -113.48],
  ],
  c8: [
    [-4.76, -110.43],
    [-43.08, -133.04],
    [-47.71, -135.59],
    [-49.21, -136.21],
    [-50.21, -136.5],
    [-51.09, -136.66],
    [-52.04, -136.71],
    [-52.9, -136.68],
    [-54.47, -136.45],
    [-55.42, -136.16],
    [-56.72, -135.62],
    [-57.58, -135.05],
    [-58.71, -134.15],
    [-59.49, -133.35],
    [-59.99, -132.74],
    [-60.55, -131.92],
    [-60.92, -131.24],
    [-65.68, -120.37],
    [-67.38, -116.14],
    [-70.72, -108.22],
    [-77.66, -91.22],
    [-79.67, -86.79],
  ],
  c7: [
    [-93.78, -94.09],
    [-76.65, -135.63],
    [-75.24, -138.93],
    [-74.86, -140.71],
    [-74.83, -141.75],
    [-74.87, -142.64],
    [-75.06, -143.65],
    [-75.4, -144.78],
    [-76.43, -146.95],
    [-76.92, -147.94],
    [-77.52, -148.81],
    [-78.43, -149.82],
    [-79.4, -150.6],
    [-80.54, -151.28],
    [-81.61, -151.68],
    [-104.39, -157.79],
    [-127.29, -164.05],
  ],
  strix: [
    [-127.93, -182.74],
    [-124.01, -181.64],
    [-112.36, -178.35],
    [-110.14, -177.74],
    [-108.46, -177.78],
    [-107.81, -177.97],
    [-107.1, -178.82],
    [-106.33, -180.37],
  ],
  wics: [
    [-102.06, -179.94],
    [-101.97, -178.86],
    [-101.16, -176.97],
    [-100.8, -176.53],
    [-99.71, -175.7],
    [-98.6, -175.06],
    [-96.59, -174.75],
    [-83.93, -172.99],
    [-82.66, -173.53],
    [-81.52, -175.05],
    [-80.88, -177.41],
    [-80.41, -180.39],
    [-80.27, -181.75],
  ],
}

export function setback(x: number, z: number) {
  return (
    forkSetback([x, z]) ||
    junctionCrossings.some((pair, i) =>
      pair.some(([u, v]) => Math.hypot(x - u, z - v) < zebraWidths[i] / 2 + 0.79),
    )
  )
}
function distance(p: Point, q: Point) {
  return Math.hypot(q[0] - p[0], q[1] - p[1])
}
function course(p: Point[]) {
  const stations = [0]
  for (let i = 1; i < p.length; i++) stations.push(stations[i - 1] + distance(p[i - 1], p[i]))
  function at(t: number, inset: number): Point {
    let i = 1
    while (i < p.length - 1 && t > stations[i]) i++
    const [x, z] = p[i - 1],
      [u, v] = p[i]
    const len = stations[i] - stations[i - 1]
    const dx = (u - x) / len,
      dz = (v - z) / len,
      slide = t - stations[i - 1]
    return [x + slide * dx + dz * inset, z + slide * dz - dx * inset]
  }
  return { at, length: stations.at(-1)! }
}
// The survey continues across the recessed lane (13f12e6c), past
// 921efde6, a24f315e and 9de2a7dd, up to the bend by exit 8.
function extendC8(line: Point[], stones: Stone[], fence: Fence[], lamps: Fixture[], inlets: Fixture[]) {
  const start = avenueU(line[0]),
    end = 47.102,
    count = Math.ceil(end - start)
  const at = (i: number) => boulevard(start + ((end - start) * i) / count, 0.109)
  for (let i = 0; i < count; i++) stones.push({ start: at(i + 1), end: at(i), low: false })
  // BCN, November 2025. Two runs of chain flanking the waiting areas.
  for (const [lo, hi] of [
    [5.21, 17.57],
    [30.24, 36.814],
  ]) {
    const count = Math.round((hi - lo) / 1.81)
    let prev = boulevard(lo, 0.438)
    for (let j = 1; j <= count; j++) {
      const end = boulevard(lo + ((hi - lo) * j) / count, 0.438)
      fence.push({ start: prev, end, first: j === 1 })
      prev = end
    }
  }
  const yaw = azaleaYaw + Math.PI
  // Keep the last post between the chain end and the studded row
  // at exit 8. The pole base must stay off the outer tactile module.
  for (const u of [4.198, 18.48, 37.246]) lamps.push({ at: boulevard(u, 0.717), yaw })
  for (const u of [-3.96, 3.914, 12.124, 19.15, 28.92, 39.05])
    inlets.push({ at: boulevard(u, -0.237), yaw })
}
// North kerb follows the shallow deflection towards gate 9. Lay one
// unbroken lowered course across the side lane. The rail resumes with
// traffic/rails at the other lip, not across the pedestrian path.
function extendC9(stones: Stone[], fence: Fence[], inlets: Fixture[]) {
  const at = (u: number, inset: number) => boulevard(u, -18.11 - 0.022 * (u - 19.16) - inset)
  let last = stones.at(-1)!.end
  for (const [to, low] of [
    [23.973, false],
    [30.936, true],
    [32.527, false],
  ] as const) {
    const from = avenueU(last),
      n = Math.round(to - from)
    for (let j = 1; j <= n; j++) {
      const end = at(from + ((to - from) * j) / n, 0.109)
      stones.push({ start: last, end, low })
      last = end
    }
  }
  let post = fence.at(-1)!.end
  const from = avenueU(post)
  for (let j = 1; j <= 3; j++) {
    const end = at(from + ((23.3 - from) * j) / 3, 0.39)
    fence.push({ start: post, end, first: false })
    post = end
  }
  for (const u of [23.747, 31.144]) inlets.push({ at: at(u, -0.237), yaw: azaleaYaw + 0.022 })
}
export type Stone = { start: Point; end: Point; low: boolean }
export type Fence = { start: Point; end: Point; first: boolean }
export type Fixture = { at: Point; yaw: number }
const allMasts = [...junctionMasts.flat(), ...kanameMasts.flat(), approachMast]
export const junctionCourses = Object.entries(kerbLines).map(([id, line]) => {
  const { at, length } = course(line)
  const low = (p: Point) => setback(...p) || (id === 'c8' && avenueU(p) > -10.201)
  const stones = Array.from({ length: Math.round(length) }, (_, i) => {
    const t = length / Math.round(length)
    const start = at(i * t, 0.109),
      end = at((i + 1) * t, 0.109)
    return { start, end, low: low(start) || low(end) }
  })
  const fence: Fence[] = []
  const lamps: Fixture[] = []
  const inlets: Fixture[] = []
  let prev: Point | undefined
  let lastLight = -7
  const step = length / Math.round(length / 1.85)
  // Do not close off the side lane by the end of the showroom.
  const clear = (p: Point) =>
    (id !== 'c9' || !northGaps.some(([lo, hi]) => avenueU(p) > lo && avenueU(p) < hi)) &&
    // Leave the #3 stop and the service lane clear of chains and lamps.
    (id !== 'c8' || avenueU(p) < -28.51 || (avenueU(p) > -15.42 && avenueU(p) < -11.1)) &&
    (id !== 'strix' || p[0] < -108.6) &&
    !low(p) &&
    allMasts.every((q) => distance(q, p) > 1.03)
  for (let t = 0.89; t < length - 0.32; t += step) {
    const base = at(t, 0.39),
      [x, z] = at(t + 0.07, 0.39)
    const yaw = Math.atan2(base[1] - z, x - base[0])
    if (!clear(base)) {
      prev = undefined
      continue
    }
    if (t - lastLight > 19.4) {
      lamps.push({ at: at(t, 0.661), yaw })
      lastLight = t
    } else if (!prev || fence.length % 5 === 2) {
      inlets.push({ at: at(t, -0.237), yaw })
    }
    if (prev && distance(prev, base) < 2.11 && clear(at(t - step / 2, 0.39))) {
      fence.push({ start: prev, end: base, first: fence.at(-1)?.end !== prev })
    }
    prev = base
  }
  if (id === 'c8') extendC8(line, stones, fence, lamps, inlets)
  if (id === 'c9') extendC9(stones, fence, inlets)
  return { id, stones, fence, lamps, inlets }
})
// The two courses continue into the western mesh. Share the same positions
// for collisions and road paint, but keep the original meshes' culling radii.
export const kanameCourses = junctionCourses.flatMap(({ id, fence, stones }) =>
  id === 'c7' || id === 'strix'
    ? [extendKanameKerbs(id, id === 'c7' ? fence.at(-1)!.end : stones[0].start)]
    : [],
)
export const corners = junctionCourses.map((c) => {
  const west = kanameCourses.find(({ id }) => id === c.id)
  if (!west) return c
  return {
    id: c.id,
    stones: c.stones.concat(west.stones),
    fence: c.fence.concat(west.fence),
    lamps: c.lamps.concat(west.lamps),
    inlets: c.inlets.concat(west.inlets),
  }
})
export function junctionRails(w: Bounds) {
  for (const p of tubs) w.box(...p, 0.811, 0.694, azaleaYaw)
  for (const { fence, lamps } of corners) {
    for (const {
      start: [x, z],
      end: [u, v],
    } of fence) {
      w.box((x + u) / 2, (z + v) / 2, Math.hypot(u - x, v - z) + 0.15, 0.146, Math.atan2(z - v, u - x))
    }
    for (const { at } of lamps) w.disc(...at, 0.162)
  }
}

export type Lamp = 'azalea' | 'pair' | 'tall' | 'lantern' | 'triple' | 'frame' | 'folded' | 'hood'
export function lampType(id: string, x: number, z: number): Lamp {
  if (id === 'c7' && x < -171 && z > -172) return 'folded'
  if (id === 'strix' && x < -130 && z < -192 && x > -140) return 'hood'
  if (id === 'strix' && x < -152) return 'frame'
  if ((id === 'c9' || id === 'east') && z < -158 && z > -180) return 'lantern'
  if ((id === 'c9' || id === 'c8') && avenueU([x, z]) > -48.74) return 'azalea'
  if (id === 'strix' || id === 'wics' || (id === 'c7' && z < -149)) return 'triple'
  return id === 'c9' || id === 'c8' ? 'pair' : 'tall'
}
