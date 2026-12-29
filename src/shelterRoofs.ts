import { front } from './nishiike.ts'
import {
  cellarAwning,
  deckHeight,
  soyDeck,
  extension,
  laneAwningDepth,
  laneFront,
} from './shopRoofs.ts'
import type { Point } from './bounds.ts'

// Metres in the park frame. A and B are the centres of the short ends.
// Only use the opaque span, not the footprint of the posts or a nearby road.
function roof([ax, az]: Point, [bx, bz]: Point, half: number, height: number) {
  const length = Math.hypot(bx - ax, bz - az)
  return {
    x: (ax + bx) / 2,
    z: (az + bz) / 2,
    c: (bx - ax) / length,
    s: (bz - az) / length,
    radius: length / 2,
    half,
    height,
  }
}

// Like blocks.edge: follow the ordered PLATEAU wall and project out into
// the pavement. These fixed awnings remain in place after the shop shuts.
function awning(a: Point, b: Point, depth: number, height: number) {
  const r = roof(a, b, depth / 2, height)
  r.x -= r.s * r.half
  r.z += r.c * r.half
  return r
}

const park = [
  // Four separate roofs along the northern kerb. The westernmost one
  // follows the bend; the gaps in between are open to the sky.
  roof([-61.025, -40.96], [-51.28, -39.4], 0.932, 3.28), // 4dbce832
  roof([-42.135, -39.265], [-32.16, -39.3], 0.953, 3.23), // edfb66d6
  roof([-26.195, -39.22], [-16.185, -39.035], 0.848, 3.19), // 1cf8da8e
  roof([-9.94, -39.06], [-0.23, -38.82], 0.78, 3.23), // 6aceae3e
]

const shops = [
  // shops/street + shops/market. Split the tavern and convenience store
  // at their shared wall, keeping the different eave depths.
  awning([43.13, -39.43], [43.21, -32.045], 1.09, 2.77),
  awning([43.21, -32.045], [43.29, -24.66], 1.18, 2.72),
  awning([43.18, -23.62], [43.28, -18.97], 1.09, 2.77),
  awning([43.42, -11.25], [43.76, -4.95], 1.18, 2.73),
  awning([43.59, -3.93], [43.73, 0.31], 1.18, 2.73),
  awning([42.56, 8.37], [40.61, 15.44], 1.18, 2.73),
  // Only the first three bays on Nishiike's back lane carry cloth awnings.
  awning(...laneFront, laneAwningDepth, 2.7),
]

// In shops/neighbours the overhangs rotate about their own centres. Use
// their actual panels, not the narrow projecting signs beyond the ends.
function sideShop(a: Point, b: Point, depth: number, height = 2.78, yaw = 0.21) {
  const r = roof(a, b, depth / 2, height)
  r.x -= r.s * (r.half + 0.18)
  r.z += r.c * (r.half + 0.18)
  const angle = Math.atan2(r.s, r.c) - yaw
  r.c = Math.cos(angle)
  r.s = Math.sin(angle)
  return r
}

const sideStreets = [
  sideShop([58.21, -13.18], [53.87, -12.98], 0.81),
  sideShop([51.51, -18.02], [55.99, -18.13], 0.81),
  sideShop([61.37, 7.72], [55.55, 8.02], 1.01),
  sideShop([46.9367, 23.2133], [52.9333, 22.6467], 1.01),
  sideShop([-0.995, -71.955], [5.61, -72.06], 0.59, 2.97, 0),
  sideShop([49.42, -112.95], [56.53, -113.1], 0.81, 2.97),
]

const north = [
  // Small freestanding canopies made by blocks.shelter. The arcade stair,
  // taxi rank and station rooflets have separate, purpose-built predicates.
  roof([8.205, -67.99], [13.395, -67.91], 0.86, 3.03),
  roof([-55.065, -73.005], [-50.28, -80.985], 1.395, 2.96),
  roof([-29.615, -81.61], [-27.915, -84.45], 0.762, 2.92),
  roof([32.61, -86.73], [39.36, -82.46], 1.196, 3.46),
  roof([18.24, -95.725], [22.09, -93.28], 0.807, 3.23),
  roof([44.77, -105.805], [51.33, -102.005], 1.855, 3.3),
  roof([-1.99, -107.575], [1.9, -105.21], 0.85, 2.81),
  roof([63.73, -108.78], [66.585, -116.145], 1.773, 3.27),
  roof([-92.7, -108.205], [-90.525, -113.625], 0.574, 3),
  // The west edge of 5fa54ae1 is recessed; leave its notch exposed.
  roof([-97.21, -113.725], [-93.41, -112.215], 1.544, 3),
  roof([-98.905, -114.01], [-97.34, -113.39], 1.183, 3),
  roof([-97.08, -117.41], [-91.555, -115.12], 1.256, 3),
  roof([-22.255, -119.56], [-18.375, -117.35], 0.898, 2.81),
  roof([13.64, -122.385], [18.18, -119.58], 1.066, 3.55),
  roof([-2.84, -132.42], [5.42, -127.48], 1.247, 2.71),
  roof([71.915, -129.115], [74.745, -136.375], 1.732, 3.2),
  roof([77.65, -144.655], [80.535, -151.82], 1.269, 3.1),
  roof([-27.66, -161.065], [-27.47, -153.125], 2.281, 3),
]

// The high connecting bridge also covers the two pavements below it.
const bridge = roof([80.67, -37.81], [98.765, -40.865], 2.95, 9.24)
// Back up to the display walls so rain cannot pass behind a glass pane.
// The rectangles use the same local axes as the fascias.
const tobuStart = -extension.span / 2
const shopFronts = [
  roof(
    front(cellarAwning.center - cellarAwning.width / 2, -cellarAwning.setback),
    front(cellarAwning.center + cellarAwning.width / 2, -cellarAwning.setback),
    cellarAwning.depth / 2,
    cellarAwning.height,
  ),
  roof(front(3.3, -1.89), front(11.25, -1.89), 1.89, 3.08),
  roof(front(-11.28, -2.22), front(-5.4, -2.22), 2.22, 3.28),
  roof(
    extension.at(tobuStart, -1.46),
    extension.at(tobuStart + extension.span * extension.bays, -1.46),
    3.062,
    3.48,
  ),
  roof([47.69, 48.7], [85.2, 44.27], 2.152, 3.76),
  roof([43.17, 35.18], [43.704, 40.279], 3.251, 4.64),
  roof([44.838, 40.151], [46.026, 51.875], 1.842, 4.64),
]

// Half planes of the clockwise deck. Use the same signs in JS and GLSL.
// A screen-aligned rectangle would cover part of the street at the cut.
const deckEdges = soyDeck.map(([x, z], i) => {
  const [x1, z1] = soyDeck[(i + 1) % soyDeck.length]
  return { x, z, nx: z1 - z, nz: x - x1 }
})
function underDeck(x: number, z: number) {
  if (x < 39 || x > 45 || z < 40 || z > 53) return false
  for (const e of deckEdges) if ((x - e.x) * e.nx + (z - e.z) * e.nz < 0) return false
  return true
}
const deckMask = `(world.y<${deckHeight.toFixed(3)}&&world.x<45.&&world.z>40.&&${deckEdges
  .map(
    ({ x, z, nx, nz }) =>
      `dot(world.xz-vec2(${x.toFixed(4)},${z.toFixed(4)}),vec2(${nx.toFixed(4)},${nz.toFixed(4)}))>=0.`,
  )
  .join('&&')})`
const roofs = [...park, ...shops, ...sideStreets, ...north, ...shopFronts, bridge]

// Each resident asks every frame. Index the projected rectangles once,
// then look up only the roofs overlapping the current eight-metre cell.
const cells = new Map<number, typeof roofs>()
const key = (i: number, j: number) => i + j * 64
for (const r of roofs) {
  const dx = Math.abs(r.c) * r.radius + Math.abs(r.s) * r.half
  const dz = Math.abs(r.s) * r.radius + Math.abs(r.c) * r.half
  for (let i = Math.floor((r.x - dx) / 8); i <= (r.x + dx) / 8; i++)
    for (let j = Math.floor((r.z - dz) / 8); j <= (r.z + dz) / 8; j++) {
      const k = key(i, j)
      const list = cells.get(k)
      if (list) list.push(r)
      else cells.set(k, [r])
    }
}

export function extraRoof(x: number, z: number): boolean {
  if (underDeck(x, z)) return true
  const list = cells.get(key(Math.floor(x / 8), Math.floor(z / 8)))
  if (!list) return false
  for (const r of list) {
    const dx = x - r.x,
      dz = z - r.z
    if (Math.abs(dx * r.c + dz * r.s) <= r.radius && Math.abs(dz * r.c - dx * r.s) <= r.half)
      return true
  }
  return false
}

// Share the same footprints with the rain vertex shader. Keep drops
// visible above the roofs and skip the low canopies for most high drops.
function mask(r: (typeof roofs)[number]) {
  const axis = [r.c, -r.s, r.s, r.c].map((v) => v.toFixed(7)).join(',')
  const origin = [r.x, r.z].map((v) => v.toFixed(5)).join(',')
  return `(world.y<${r.height.toFixed(3)} && all(lessThanEqual(abs(mat2(${axis})*(world.xz-vec2(${origin}))),vec2(${r.radius.toFixed(5)},${r.half.toFixed(5)}))))`
}

const lowRoofHeight = Math.max(...roofs.filter((r) => r !== bridge).map((r) => r.height))
export const extraRoofGLSL = `(${mask(bridge)} || ${deckMask} || (world.y<${lowRoofHeight.toFixed(3)} && (
    (abs(world.z+40.)<2. && (${park.map(mask).join('||')})) ||
    (world.z< -65. && (${north.map(mask).join('||')})) ||
    (world.x>39. && world.z> -40. && (${shops.map(mask).join('||')})) ||
    (world.x>39. && (${shopFronts.map(mask).join('||')})) ||
    (${sideStreets.map(mask).join('||')})
  )))`
