import { atOffice, officeYaw } from './shops/junctionSites.ts'
import type { Bounds, Point } from './bounds.ts'
import type { Fence, Fixture, Stone } from './junctionKerbs.ts'
import { approachMast, kanameCrossings, kanameMasts, kanameWidths, rikkyoKerb } from './kanamePlan.ts'
import {
  collegeSide,
  collegeYaw,
  kanameBeds,
  kanameTrees,
  northSide,
  northYaw,
  towerSide,
  towerYaw,
} from './kanameGarden.ts'

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const masts = [...kanameMasts.flat(), approachMast]
export const parkingLights: Point[] = [northSide(-172.16, 0.724), [-190.24, -198.97]]

export function forkSetback(p: Point) {
  return kanameCrossings.some((pair, i) => pair.some((q) => distance(p, q) < kanameWidths[i] / 2 + 0.79))
}

// PLATEAU 11b6, 3950 and b042, continuing the two existing corner
// courses. Follow the private paving in front of the IT office doors
// down the east edge of lane 474a. Stop at the garage ramp.
const towerLip: Point[] = [
  [-127.29, -164.05],
  [-146.16, -169.2],
  [-155.06, -171.63],
  [-156.74, -171.63],
  [-157.98, -171.01],
  [-158.87, -169.58],
  [-159.19, -162.81],
  [-159.8171, -142.8777],
]
const hotelLip: Point[] = [
  [-126.56, -211.79],
  [-127.13, -203.48],
  [-128.19, -193.46],
  [-128.76, -185.03],
  [-128.72, -184.44],
  [-128.51, -183.66],
  [-127.93, -182.74],
]
const kishinoLip: Point[] = [
  [-176.84, -199.25],
  [-176.88, -198.01],
  [-176.61, -196.54],
  [-176.41, -196.02],
  [-176.1, -195.48],
  [-175.47, -194.66],
  [-174.75, -194.02],
  [-155.15, -188.7],
  [-148.76, -186.99],
  [-141.18, -184.96],
  [-139.11, -184.4],
  [-137.99, -184.61],
  [-136.65, -185.33],
  [-135.5, -186.55],
  [-134.61, -187.95],
  [-134.21, -188.81],
  [-133.79, -193.45],
  [-132.41, -208.68],
  [-132.18, -212.04],
]
const annexLip: Point[] = [
  [-208.36, -203.42],
  [-186.7, -197.23],
  [-185.31, -197],
  [-184.43, -197.07],
  [-183.44, -197.41],
  [-182.8, -197.74],
  [-182.08, -198.36],
  [-181.3, -199.37],
  [-180.9, -200.34],
]
const kandayaLip: Point[] = [
  [-164.72, -161.46],
  [-164.33, -170.91],
  [-164.42, -171.38],
  [-164.65, -171.83],
  [-165.11, -172.24],
  [-165.73, -172.37],
  [-166.33, -172.38],
  [-167.09, -172.25],
  [-168.27, -171.69],
  [-171.55, -169.27],
  [-174.1, -167.38],
  [-175.33, -166.89],
  [-183.29, -163.69],
  [-187.21, -162.11],
  [-207.89, -153.8],
]
const policeLip: Point[] = [
  [-208.97, -160.37],
  [-186.2, -169.52],
  [-184.46, -170.22],
  [-181.95, -171.22],
  [-181.16, -172.07],
  [-180.86, -172.95],
  [-180.59, -173.82],
  [-180.36, -175.03],
  [-180.52, -176.17],
  [-180.81, -177.38],
  [-181.38, -178.48],
  [-181.99, -179.41],
  [-182.93, -180.54],
  [-184.2, -181.48],
  [-186.92, -182.96],
  [-208.46, -188.99],
]

function lay(line: Point[], stones: Stone[], inlets: Fixture[], join?: Point) {
  // Intersect adjacent inset edges at each turn, then subdivide. This
  // preserves the tight turn around the Koban without cutting the corner.
  const inset = line.map(([x, z], i): Point => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)]
    const prev = Math.atan2(z - a[1], x - a[0]),
      next = Math.atan2(b[1] - z, b[0] - x)
    const p = i ? prev : next,
      q = i === line.length - 1 ? prev : next
    const k = 0.109 / (1 + Math.cos(p - q))
    return [x + k * (Math.sin(p) + Math.sin(q)), z - k * (Math.cos(p) + Math.cos(q))]
  })
  if (join) inset[inset.length - 1] = join
  let nextDrain = 3.7
  for (let i = 1; i < inset.length; i++) {
    const a = inset[i - 1],
      b = inset[i]
    const length = distance(a, b),
      n = Math.ceil(length / 1.085)
    const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
    let start = a
    for (let j = 1; j <= n; j++) {
      const t = j / n
      const end: Point = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
      const x = (start[0] + end[0]) / 2,
        z = (start[1] + end[1]) / 2
      const alley = x < -174.5 && x > -183.2 && z < -193
      const low = alley || forkSetback(start) || forkSetback(end)
      stones.push({ start, end, low })
      nextDrain -= length / n
      if (nextDrain < 0 && !low && length / n > 0.8) {
        inlets.push({ at: [x + Math.sin(yaw) * 0.346, z + Math.cos(yaw) * 0.346], yaw })
        nextDrain = 8.25
      }
      start = end
    }
  }
}

export function extendKanameKerbs(id: 'c7' | 'strix', join: Point) {
  const stones: Stone[] = [],
    fence: Fence[] = [],
    lamps: Fixture[] = [],
    inlets: Fixture[] = []
  const course = { id, stones, fence, lamps, inlets }
  const free = (p: Point) => !forkSetback(p) && masts.every((q) => distance(p, q) > 0.83)
  const light = (at: Point, yaw: number) => {
    if (free(at)) lamps.push({ at, yaw })
  }
  function chain(a: Point, b: Point, continuation = false) {
    const n = Math.max(1, Math.round(distance(a, b) / 1.84))
    let start = a,
      first = !continuation
    for (let i = 1; i <= n; i++) {
      const t = i / n
      const end: Point = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
      if (free(start) && free(end)) {
        fence.push({ start, end, first })
        first = false
      } else first = true
      start = end
    }
  }
  if (id === 'c7') {
    lay(towerLip, stones, inlets)
    lay(kandayaLip.map(rikkyoKerb), stones, inlets)
    lay(policeLip.map(rikkyoKerb), stones, inlets)
    chain(join, towerSide(-154.73, 0.39), true)
    chain([-182.49, -179.16], [-185.64, -181.54])
    chain([-193.1, -184.23], [-202.84, -186.97])
    light(towerSide(-131.56, 0.675), towerYaw + Math.PI)
    light(towerSide(-150.12, 0.675), towerYaw + Math.PI)
    for (const x of [-178.75, -194.62, -210.4, -226.22, -241.8])
      light(collegeSide(x, false, 0.382), collegeYaw + Math.PI)
    return course
  }
  lay(hotelLip, stones, inlets, join)
  lay(kishinoLip, stones, inlets)
  lay(annexLip, stones, inlets)
  chain([-138.03, -185.08], [-139.77, -184.98])
  chain(northSide(-160.96, 0.384), northSide(-163.88, 0.384))
  light(northSide(-157.21, 0.723), northYaw)
  for (const p of parkingLights) light(p, northYaw)
  light([-134.33, -193.78], 1.5)
  light([-133.32, -206.92], 1.5)
  return course
}

// Two different offsets from the double sign, aligned with the
// west facade. The inset lids are flush and have no collision.
export const officeCovers: Point[] = [atOffice(0.28, -3.48), atOffice(1.92, -4.11)]
// Only the western tower entrance has this two-panel wayfinding totem.
// The stairs to C4 are inside the building.
export const itDirectory = {
  at: atOffice(0.537, -0.819),
  width: 1.838,
  depth: 0.224,
  yaw: officeYaw,
}
export const cabinets = [
  { at: towerSide(-146.81, 1.036), yaw: towerYaw, width: 1.153, depth: 0.606, height: 1.482 },
  { at: northSide(-145.65, 0.858), yaw: northYaw + Math.PI, width: 1.184, depth: 0.657, height: 1.611 },
  { at: northSide(-153.875, 0.784), yaw: northYaw + Math.PI, width: 0.731, depth: 0.616, height: 1.404 },
  { at: northSide(-162.53, 0.953), yaw: northYaw + Math.PI, width: 1.106, depth: 0.708, height: 1.422 },
  { at: northSide(-170.262, 0.814), yaw: northYaw + Math.PI, width: 0.976, depth: 0.689, height: 1.511 },
]

// Utility lines survive in the side streets. These do not cross over
// the rebuilt Rikkyo footways or the office block.
export const powerLines: [Point, Point][] = [
  [
    [-134.917, -199.08],
    [-133.504, -215.271],
  ],
  [
    [-176.327, -200.192],
    [-172.166, -214.382],
  ],
  [
    [-165.304, -157.543],
    [-165.876, -143.26],
  ],
]
export const stay: Point = [-135.206, -195.294]
export const posts = {
  docomo: [-134.784, -188.962],
  strix: [-127.757, -188.797],
  oneWay: [-158.152, -165.814],
  noEntry: [-171.387, -168.715],
  priority: [-184.123, -170.017],
  hydrant: towerSide(-148.148, 0.996),
  route: [-117.328, -180.507],
} satisfies Record<string, Point>
export const collegePosts: Point[] = [
  [-172.206, -168.438],
  [-173.422, -167.682],
  [-174.663, -167.124],
]

// The tower photos locate the ranks beside the chain. The number and
// exact positions of parked bicycles are estimated from the March views.
export const parked = [
  { at: towerSide(-106.84, 0.923), yaw: towerYaw + 0.029, color: 0x413633, basket: true },
  { at: towerSide(-109.08, 0.891), yaw: towerYaw + 3.15, color: 0x354144, basket: false },
  { at: towerSide(-117.43, 0.924), yaw: towerYaw - 0.186, color: 0x233357, basket: true },
  { at: towerSide(-119.7, 0.899), yaw: towerYaw + 3.174, color: 0x827665, basket: true },
  { at: towerSide(-122.457, 0.949), yaw: towerYaw + 0.097, color: 0x645759, basket: false },
  { at: towerSide(-129.18, 0.96), yaw: towerYaw + 3.111, color: 0x3e333c, basket: true },
  { at: towerSide(-137.323, 1.04), yaw: towerYaw - 0.233, color: 0x43484a, basket: true },
  { at: towerSide(-139.56, 0.917), yaw: towerYaw - 0.073, color: 0x783938, basket: false },
  { at: northSide(-138.812, 1.261), yaw: northYaw + 0.156, color: 0xafb9b7, basket: true },
  { at: northSide(-147.555, 1.341), yaw: northYaw + 3.267, color: 0x52413b, basket: true },
]
export function kanameBounds(w: Bounds) {
  for (const { at, well, stakes } of kanameTrees) w.disc(...at, stakes ? 0.434 : Math.min(well, 0.56))
  for (const { at, length, width, yaw } of kanameBeds) w.box(...at, length, width, yaw)
  for (const { at, width, depth, yaw } of [itDirectory, ...cabinets]) w.box(...at, width, depth, yaw)
  for (const { at, yaw } of parked) w.box(...at, 1.749, 0.526, yaw)
  for (const post of powerLines.flat()) w.disc(...post, 0.214)
  w.disc(...stay, 0.133)
  for (const p of Object.values(posts)) {
    const radius = p === posts.route ? 0.222 : p === posts.docomo || p === posts.strix ? 0.137 : 0.087
    w.disc(p[0], p[1], radius)
  }
  for (let j = 1; j < collegePosts.length; j++) {
    const [a, b] = collegePosts[j - 1],
      [x, z] = collegePosts[j]
    w.box((a + x) / 2, (b + z) / 2, Math.hypot(a - x, b - z) + 0.104, 0.104, Math.atan2(b - z, x - a))
  }
}
