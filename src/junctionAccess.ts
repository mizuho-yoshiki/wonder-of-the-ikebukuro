import { outfitterCoord } from './shops/junctionSites.ts'
import type { Bounds, Point } from './bounds.ts'

// Street-level geometry only. x/z is the centre of the first threshold,
// the outward normal points up the stairs. Aerial roof dimensions are
// approximate. Keep the sign, glass, well, rain cover and collision aligned.
export function head(code: string, x: number, z: number, yaw: number, width: number, run: number) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, d: number): Point => [x + c * u - s * d, z - s * u - c * d]
  const local = (px: number, pz: number): Point => [
    (px - x) * c - (pz - z) * s,
    -(px - x) * s - (pz - z) * c,
  ]
  const outside = at(0, -0.73)
  return { code, x, z, c, s, yaw, width, run, at, local, outside }
}
export type Head = ReturnType<typeof head>
const east = Math.PI / 2
export const escalators = [
  head('C6', -62.05, -185.83, east + 0.26, 4.52, 10.71),
  head('C7', -86.56, -149.01, Math.PI + 0.43, 4.57, 10.27),
  head('C8', -44.86, -129.87, east + 0.293, 4.37, 10.63),
]
// The Theatre-dori approach to the underground passage is a narrower,
// stair-only entrance. Keep it distinct from the C6–8 escalator group.
export const parkStair = head('2a', -77.41, -56.47, 1.163, 3.23, 9.56)
export const hoods = [...escalators, parkStair]
// Metro barrier-free guide. Local u<0 is the left lane from street level.
export function hasStairs(gate: Head) {
  return gate.code === 'C8' || gate.code === '2a'
}
export const c9 = head('C9', -30.91, -151.35, -east, 3.06, 5.46)
export const screens: Point[] = [
  [-29.75, -153.07],
  [-25.19, -153.18],
  [-25.38, -161.12],
  [-29.94, -161.01],
]
// The wall behind the louvres recedes slightly. Use its actual frontage
// and the ends of the fins, not just the rear envelope in the city model.
export const liftWall = { u: -5.701, d: 3.103, width: 7.907, depth: 4.553, angle: 0.025 }
export const liftSlats = Array.from({ length: 50 }, (_, i) => {
  const u = -1.891 - i * 0.153
  return { u, d: 0.907 + liftWall.angle * u, width: 0.032, depth: 0.136 }
})
export const liftFins = Array.from({ length: 5 }, (_, i) => ({
  u: -1.739 - i * 1.93,
  d: 0.549,
  width: 0.123,
  depth: 0.808,
}))
export const liftBridge = -c9.local(...c9.outside)[1] - 0.275
export function accessBounds(w: Bounds) {
  for (const entry of [...hoods, c9]) {
    const { at, width, run, yaw } = entry
    w.box(...at(0, run / 2), width, run, yaw)
  }
  w.polygon(screens)
  const { u, d, width, depth, angle } = liftWall
  w.box(...c9.at(u, d), width, depth, c9.yaw + angle)
  // The closely spaced vertical slats form one continuous obstacle.
  const a = liftSlats[0],
    b = liftSlats.at(-1)!
  w.box(
    ...c9.at((a.u + b.u) * 0.5, (a.d + b.d) * 0.5),
    Math.hypot(a.u - b.u, a.d - b.d) + a.width + 0.004,
    a.depth + 0.002,
    c9.yaw + angle,
  )
  for (const fin of liftFins) w.box(...c9.at(fin.u, fin.d), fin.width, fin.depth, c9.yaw)
}
// Ends of each glass roof are half ellipses. Use their footprint both for
// the moisture canvas and for falling drops. Local d points down the stairs.
export const hoodDepth = 1.14
export const hoodInset = 0.132
export const hoodEnd = 0.15
export const hoodHeight = 3.701

export function shelteredEntrance(x: number, z: number) {
  const [a, b] = c9.local(x, z)
  if (Math.abs(a) < c9.width * 0.5 && b >= -0.061 && b <= c9.run) return true
  return hoods.some(({ local, width, run }) => {
    const [u, d] = local(x, z)
    const v = Math.max(0, hoodEnd - d, d - (run - hoodEnd))
    return (u / (width / 2 - hoodInset)) ** 2 + (v / hoodDepth) ** 2 <= 1
  })
}

export function entranceShade(level: (x: number, z: number) => number) {
  // The park stair is well south of the tower. Cull the rain work
  // against the actual entrances, including both curved ends.
  const entries = [...hoods, c9]
  const corners = entries.flatMap(({ width, run, at }) =>
    [-width / 2, width / 2].flatMap((u) => [at(u, -hoodDepth), at(u, run + hoodDepth)]),
  )
  const x = corners.map((p) => p[0]),
    z = corners.map((p) => p[1])
  const top = Math.max(...entries.map((g) => level(g.x, g.z) + hoodHeight))
  return (
    `if (!dry && world.y < ${(top + 0.001).toFixed(3)}
     && world.x > ${Math.floor(Math.min(...x))}. && world.x < ${Math.ceil(Math.max(...x))}.
     && world.z > ${Math.floor(Math.min(...z))}. && world.z < ${Math.ceil(Math.max(...z))}.) {
    vec2 lift=world.xz-vec2(${c9.x.toFixed(4)},${c9.z.toFixed(4)});
    vec2 along=vec2(${c9.s.toFixed(7)},${c9.c.toFixed(7)});
    float depth=-dot(lift,along);
    dry=world.y<${(level(c9.x, c9.z) + 3.426).toFixed(3)} &&
      abs(dot(lift,vec2(along.y,-along.x)))<${(c9.width / 2).toFixed(4)} &&
      depth>=-0.061 && depth<=${c9.run.toFixed(4)};` +
    hoods
      .map(
        ({ x, z, c, s, width, run }) => `{
    vec2 p=world.xz-vec2(${x.toFixed(4)},${z.toFixed(4)});
    vec2 n=vec2(${s.toFixed(7)},${c.toFixed(7)});
    float d=-dot(p,n);
    vec2 uv=vec2(dot(p,vec2(n.y,-n.x))/${(width / 2 - hoodInset).toFixed(4)},
        max(0.,max(${hoodEnd}-d,d-${(run - hoodEnd).toFixed(4)}))/${hoodDepth});
    dry = dry || (world.y < ${(level(x, z) + hoodHeight).toFixed(4)} && dot(uv,uv)<=1.);
  }`,
      )
      .join('\n') +
    '\n}'
  )
}

// Basement restaurant in WICS. The flight sits inside the blocked lot,
// separate from the Metro entrances. Use the same local metres as W02 in
// gosaro_wics.py, with a small overlap under the landing and both cheeks.
const wicsAngle = Math.atan2(5.92, 19.73)
const wicsAxis = head('WICS', -100.03, -182.76, wicsAngle, 0, 0)
export const wicsFlight = head('B1', ...wicsAxis.at(3.6375, 0.94), wicsAngle, 2.27, 2.62)

// The separate internal stair at Shabu-Yo starts behind the sliding doors.
// Match the gap under the landing in gosaro_center.py, including a small
// overlap into the stair walls so the terrain never clips the nosings.
const centerAngle = Math.atan2(-6.32, -20.93)
const centerAxis = head('Center', -39.87, -124.38, centerAngle, 0, 0)
export const shabuFlight = head('B1-C', ...centerAxis.at(3.691, 1.994), centerAngle, 1.368, 2.376)

export const junctionCut = `if(pt.y< -49.0 && pt.x< -40.0 && pt.x> -97.0) {
  ${hoods
    .map(
      ({ x, z, s, c, width, run }) => `{
    vec2 u=pt-vec2(${x.toFixed(4)},${z.toFixed(4)});
    vec2 n=vec2(${s.toFixed(8)},${c.toFixed(8)});
    float d= -dot(u,n);
    if (d>0.28 && d<${(run - 0.203).toFixed(3)} && abs(dot(u,vec2(n.y,-n.x)))<${(width / 2 - 0.225).toFixed(3)}) discard;
  }`,
    )
    .join('\n')}
}
// WICS. Only cut the inside of the recessed stair, not the public walk.
if(pt.x< -95. && pt.x> -100. && pt.y< -184. && pt.y> -189.){
  vec2 u=pt-vec2(${wicsFlight.x.toFixed(6)},${wicsFlight.z.toFixed(6)});
  vec2 n=vec2(${wicsFlight.s.toFixed(8)},${wicsFlight.c.toFixed(8)});
  float d= -dot(u,n);
  if(d>0.0 && d<${wicsFlight.run} && abs(dot(u,vec2(n.y,-n.x)))<${wicsFlight.width / 2}) discard;
}
// West Exit Center Building. This stair is not a public Metro stair.
if(pt.x< -41. && pt.x> -44. && pt.y< -118. && pt.y> -122.){
  vec2 u=pt-vec2(${shabuFlight.x.toFixed(6)},${shabuFlight.z.toFixed(6)});
  vec2 n=vec2(${shabuFlight.s.toFixed(8)},${shabuFlight.c.toFixed(8)});
  float d= -dot(u,n);
  if(d>0.0 && d<${shabuFlight.run} && abs(dot(u,vec2(n.y,-n.x)))<${shabuFlight.width / 2}) discard;
}
// West Park Building. 1b is within the surveyed lot and has its own
// stone cheeks and covered flight. The well stops beneath the far wall.
if(pt.x< -106. && pt.x> -112. && pt.y< -75. && pt.y> -84.){
  ${outfitterCoord('pt')}
  if (u.x>10.391 && u.x<16.074 && u.y>1.605 && u.y<3.51) discard;
}`
