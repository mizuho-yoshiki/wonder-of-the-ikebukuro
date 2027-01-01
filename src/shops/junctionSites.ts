import type { Bounds, Point } from '../bounds.ts'

// The 2025 survey contains the construction site. Register the 2026 podium
// separately, so a future PLATEAU update can replace it without changing raw
// tile coordinates. North and south setbacks follow the surveyed pavements.
// The five-sided outline is an estimate, not a boundary survey.
export const itPodium = {
  id: '2026-it-tokyo',
  h: 33.55,
  p: [
    [-91.74, -123.18],
    [-104.22, -149.15],
    [-151.83, -162.51],
    [-159.64, -133.78],
    [-96.55, -112.12],
  ] as Point[],
}

// The subway lift and 12-storey annex (opened Dec 2024) fill what
// the source layer still records as a gap beside the older hotel. Its
// alignment follows the two party walls, not the old rear tower's front.
export const superAnnex = {
  id: '2024-superann',
  h: 37.5,
  p: [
    [-193.05, -204.8],
    [-181.37, -201.63],
    [-176.93, -218.2],
    [-188.55, -221.35],
  ] as Point[],
}
// The Izumi entrance continues across the 65 cm survey seam up to
// the party wall of Umemoto. Keep it closed even on a cold load.
export const izumiPortal: Point[] = [
  [-194.539, -155.632],
  [-195.138, -155.387],
  [-193.926, -152.426],
  [-193.339, -152.667],
]
export const infillBuildings = [itPodium, superAnnex]

// Landing of C1b (west), central mullion, hotel entrance (east).
// Both recesses stay accessible when only the distance plate is present.
const [[ax, az], [bx, bz]] = superAnnex.p
const annexWidth = Math.hypot(bx - ax, bz - az)
const ac = (bx - ax) / annexWidth,
  as = (bz - az) / annexWidth
export const annexYaw = -Math.atan2(as, ac)
export const annexCeiling = 3.012
export const annexShops = [
  { l: 0.16, r: 5.927, depth: 2.78 },
  { l: 6.231, r: annexWidth - 0.411, depth: 2.19 },
]
export const atAnnex = (u: number, d: number): Point => [ax + ac * u + as * d, az + as * u - ac * d]
export function annexLocal(x: number, z: number): Point {
  return [(x - ax) * ac + (z - az) * as, (x - ax) * as - (z - az) * ac]
}
// Trace both pockets from the street. Reuse the returns for collision,
// the distant wall and the projection onto the incoming detailed model.
export function annexFront(): Point[] {
  return [
    superAnnex.p[0],
    ...annexShops.flatMap(({ l, r, depth }) => [
      atAnnex(l, 0),
      atAnnex(l, depth),
      atAnnex(r, depth),
      atAnnex(r, 0),
    ]),
    superAnnex.p[1],
  ]
}
export function annexBounds(bounds: Bounds) {
  // The double handrails extend half a metre in front of the first step.
  // Bounds.box takes the full length. The leading end is d = 2.2715.
  for (const u of [0.259, 3.298]) bounds.box(...atAnnex(u, 2.537), 0.055, 0.531, annexYaw)
  bounds.polygon([...annexFront(), ...superAnnex.p.slice(2)])
}
// The first riser meets the public landing at the collision line. The
// visible flight continues under the building, past the edge of the awning.
export const annexFlight = { left: 0.129, right: 3.419, near: annexShops[0].depth, far: 9.523 }
// The divider beside the lift ends at 7.713 m. Open the return behind it
// too. Overlap the two cutouts under the wall to avoid a sliver of pavement.
export const annexLanding = { ...annexFlight, right: 5.892, near: 7.704 }
const awning = { left: 0, right: annexWidth, near: -0.151, far: annexFlight.near + 0.03 }
export function annexCanopy(x: number, z: number) {
  const [u, d] = annexLocal(x, z)
  return u >= awning.left && u <= awning.right && d >= awning.near && d < awning.far
}
export function annexCoord(pt: string) {
  return `mat2(${[ac, as, as, -ac].map((n) => n.toFixed(8)).join(',')})*(${pt}-vec2(${ax},${az}))`
}
// Generate both fast world-space rejection and exact UV tests from the
// same rectangles. A change to a recess must also move its rain shadow.
function annexRegion(rects: (typeof awning)[], axes: [string, string], open: boolean) {
  const corners = rects.flatMap(({ left, right, near, far }) =>
    [left, right].flatMap((u) => [atAnnex(u, near), atAnnex(u, far)]),
  )
  const limits = (axis: number) => {
    const p = corners.map((v) => v[axis])
    const k = axes[axis]
    return `${k}>${Math.floor(Math.min(...p))}. && ${k}<${Math.ceil(Math.max(...p))}.`
  }
  const eq = open ? '' : '='
  return {
    within: limits(0) + ' && ' + limits(1),
    local: rects
      .map(
        ({ left, right, near, far }) =>
          `(st.x>${eq}${left.toFixed(5)} && st.x<${eq}${right.toFixed(5)} && st.y>${eq}${near.toFixed(5)} && st.y<${far.toFixed(5)})`,
      )
      .join(' || '),
  }
}
const stairs = [annexFlight, annexLanding]
const flight = annexRegion(stairs, ['pt.x', 'pt.y'], true)
// Rain particles also pass behind the playable boundary. Keep the separate
// public canopy test above confined to the pavement and street-level lobby.
const roof = annexRegion([awning, ...stairs], ['world.x', 'world.z'], false)
export const annexCut = `if(${flight.within}){
  vec2 st=${annexCoord('pt')};
  if (${flight.local}) discard;
}`
export const dryAnnex = (
  level: number,
) => `if(!dry && ${roof.within} && world.y<${(annexCeiling + level).toFixed(3)}) {
  vec2 st=${annexCoord('world.xz')};
  dry=${roof.local};
}`

// The first floor has a 4.864 m sheltered forecourt. Match the Blender
// storefront and each individual outside table, including before GLB load.
// Derived only from the footprint, so rainfall and navigation stay aligned.
const [[ox, oz], [nx, nz], [wx, wz], [swx, swz], [sx, sz]] = itPodium.p
const width = Math.hypot(nx - ox, nz - oz)
const c = (nx - ox) / width,
  s = (nz - oz) / width
const northWidth = Math.hypot(wx - nx, wz - nz)
const u = (wx - nx) / northWidth,
  v = (wz - nz) / northWidth
const glass = 4.864
const left = (glass * ((sx - ox) * c + (sz - oz) * s)) / ((sx - ox) * s - (sz - oz) * c)
const back = (wx - nx) * s - (wz - nz) * c
const rate = ((wx - nx) * c + (wz - nz) * s) / back
const right = width + rate * glass - 0.68 * Math.hypot(1, rate)
export function atTower(t: number, d: number): Point {
  return [ox + c * t + s * d, oz + s * t - c * d]
}
export const towerEdge = [atTower(left, glass), atTower(right, glass)] as const
// The lower glass spans a wider opening than the overhanging panels.
// Bake that full width, then project each strip onto this same metre scale.
export const towerProjection = { start: left, span: right - left }
export const towerReturn: Point = [wx + v * 0.68, wz - u * 0.68]
export const towerSetback = glass
export const towerSoffit = 6.224
// Yaw follows Bounds.box. Positive local depth points into the shop.
// Keep one placement for collisions, distant silhouettes and failed loads.
// Eight shafts in front of the recessed window. The geometry and the
// distance shader must agree even at the two shortened end bays.
export const northPiers = {
  start: [nx, nz],
  axis: [u, v],
  inset: 0.3865,
  bays: 7,
  spacing: northWidth / 7,
  offset: 0.306,
  first: 0.471,
  last: northWidth - 0.482,
  shaft: { width: 0.832, depth: 0.923, back: -0.024, base: 0.132, top: 6.797, paint: 0xc9c7c3 },
  foot: { width: 0.838, depth: 0.987, back: 0, base: -0.18, top: 0.136, paint: 0x393739 },
} as const
export type TowerProp = { kind: 'table' | 'chair' | 'pillar'; center: Point; yaw: number }
function forecourt(): TowerProp[] {
  const props: TowerProp[] = [],
    angle = -Math.atan2(s, c)
  for (const [i, t] of [1.42, 4.106, 6.781].entries()) {
    props.push({ kind: 'table', center: atTower(t, 2.718), yaw: angle })
    for (const side of [-1, 1])
      props.push({
        kind: 'chair',
        center: atTower(t + side * 0.689, 2.736 + side * 0.101),
        yaw: angle - (side * Math.PI) / 2 + 0.112 * (i - 1),
      })
  }
  // The dark foot projects 107 mm beyond the upper fascia and ends
  // 200 mm inside the recessed shop window. Keep its own full footprint.
  const { bays, spacing, offset, first, last, inset } = northPiers
  for (let j = 0; j <= bays; j++) {
    const t = Math.max(first, Math.min(last, j * spacing + offset))
    props.push({
      kind: 'pillar',
      center: [nx + t * u + inset * v, nz + t * v - inset * u],
      yaw: -Math.atan2(v, u),
    })
  }
  return props
}
export const towerProps = forecourt()
export function towerBounds(world: Bounds) {
  world.polygon([towerEdge[0], towerEdge[1], towerReturn, itPodium.p[2], itPodium.p[3], itPodium.p[4]])
  for (const { kind, center, yaw } of towerProps) {
    if (kind === 'table') world.disc(...center, 0.35)
    else if (kind === 'chair') world.box(...center, 0.476, 0.54, yaw)
    else world.box(...center, northPiers.foot.width, northPiers.foot.depth, yaw)
  }
}
// A shallow reveal runs the full length of the northern return. Measure
// it perpendicular to that face, in the same local system as the apron.
const along = (wx - nx) * c + (wz - nz) * s
const dx = along / northWidth,
  dy = back / northWidth
// The slim steel hood of the office lobby is much lower than the
// commercial forecourt on the opposite side. Use the actual fourth return
// of the Blender model for both that awning and the paired directory.
const westLength = Math.hypot(swx - wx, swz - wz)
const westX = (swx - wx) / westLength,
  westZ = (swz - wz) / westLength
export const officeYaw = -Math.atan2(westZ, westX)
export const atOffice = (u: number, d: number): Point => [
  wx + westX * u + westZ * d,
  wz + westZ * u - westX * d,
]
// Along the west frontage from the office lobby to the garage. Dimensions
// include the plinths. Stand the equipment against the wall, not the kerb.
export const officeCases = [
  ...[13.574, 14.936, 16.298].map((u) => ({
    u,
    half: 0.537,
    depth: 0.81,
    base: -0.047,
    top: 1.571,
    paint: 0x464951,
  })),
  { u: 17.175, half: 0.257, depth: 0.345, base: 0.326, top: 1.513, paint: 0x888889 },
  { u: 20.629, half: 0.428, depth: 0.75, base: -0.03, top: 0.64, paint: 0x303234 },
]
const hood = { l: 0.044, r: 5.928, d: 1.941, h: 3.371 }
export function officeCanopy(x: number, z: number) {
  const u = (x - wx) * westX + (z - wz) * westZ
  const d = (x - wx) * westZ - (z - wz) * westX
  return u >= hood.l && u <= hood.r && d >= -hood.d && d <= 0
}
// The B1 escalators seen through the lobby point away from the entrance.
// Keep the street slab in front of the comb plates, under the upper pair
// and behind the last riser. Use the same local frame for the rain shadow.
const westMatrix = [westX, westZ, westZ, -westX].map((x) => x.toFixed(8)).join(',')
export const westUV = (p: string) => `mat2(${westMatrix})*(${p}-vec2(${wx},${wz}))`
export const liftWell = { left: 4.118, near: 5.08, right: 8.467, far: 13.184 }
const aperture = [liftWell.left, liftWell.right].flatMap((u) => [
  atOffice(u, liftWell.near),
  atOffice(u, liftWell.far),
])
const windowLimit = (axis: number, key: string) => {
  const points = aperture.map((p) => p[axis])
  return `${key}>${Math.floor(Math.min(...points))}. && ${key}<${Math.ceil(Math.max(...points))}.`
}
export const officeCut = `if(${windowLimit(0, 'pt.x')} && ${windowLimit(1, 'pt.y')}){
   vec2 st=${westUV('pt')};
   if(st.x>${liftWell.left} && st.x<${liftWell.right} && st.y>${liftWell.near} && st.y<${liftWell.far}) discard;
}`
// Rain can be seen through the open lobby doors. The interior of the
// building is not a second walkable rain shelter.
const westHall = { w: 12.948, d: 15.824, h: 8.027 }
export function officeShade(level: number) {
  const points = [
    atOffice(0, westHall.d),
    atOffice(0, 0),
    atOffice(hood.l, -hood.d),
    atOffice(westHall.w, westHall.d),
    atOffice(westHall.w, 0),
    atOffice(hood.r, -hood.d),
  ]
  const [l, r, n, s] = [0, 1]
    .flatMap((i) => [
      Math.min(...points.map((p) => p[i])) - 0.01,
      Math.max(...points.map((p) => p[i])) + 0.01,
    ])
    .map((x) => x.toFixed(4))
  return `if(!dry && world.x > ${l} && world.x < ${r} && world.z > ${n} && world.z < ${s} && world.y < ${(level + westHall.h).toFixed(3)}){
    vec2 uvw=${westUV('world.xz')};
    dry=(world.y < ${(level + hood.h).toFixed(3)} && uvw.x>=${hood.l} && uvw.x<=${hood.r} && uvw.y>=-${hood.d} && uvw.y<=0.)
        || (uvw.x>=0. && uvw.x<=${westHall.w} && uvw.y>=0. && uvw.y<=${westHall.d});
  }`
}
export function towerCanopy(x: number, z: number) {
  const t = (x - ox) * c + (z - oz) * s,
    d = (x - ox) * s - (z - oz) * c
  const across = (t - width) * dx + d * dy
  const inset = -(t - width) * dy + d * dx
  return (
    (d >= 0 && d <= glass && t >= (d * left) / glass && t <= width + rate * d) ||
    (across >= 0 && across <= northWidth && inset >= 0 && inset <= 0.68) ||
    (x < wx && z < wz + 6 && officeCanopy(x, z))
  )
}

// Share the local ground transform with the paving and falling rain.
// In local metres x runs north-west along the glass and y towards it.
export function towerCoord(pt: string) {
  return `mat2(${[c, s, s, -c].map((k) => k.toFixed(8)).join(',')})*(${pt}-vec2(${ox},${oz}))`
}
const northAxis = `vec2(${dx.toFixed(8)},${dy.toFixed(8)})`
const northDelta = `(apr-vec2(${width.toFixed(6)},0.))`
export const belowTower = `((apr.y>=0. && apr.y<=${glass} && apr.x>=apr.y*${(left / glass).toFixed(7)} && apr.x<=${width.toFixed(6)}+${rate.toFixed(7)}*apr.y) ||
 (abs(dot(${northDelta},${northAxis})-${(northWidth / 2).toFixed(6)})<=${(northWidth / 2).toFixed(6)} &&
 abs(dot(${northDelta},vec2(-${dy.toFixed(8)},${dx.toFixed(8)}))-.34)<=.34))`

// West vestibule of the metropolitan joint government building, edge
// zero of 51ffeb23. This coordinate system is also used by the curved
// door, the movable grille pocket and the emergency access (Blender).
const cx = -65.75,
  cz = -89.78
const bearing = Math.atan2(-81.45 - cz, -70.91 - cx)
const cc = Math.cos(bearing),
  cs = Math.sin(bearing)
// Keep all projections at pedestrian height in a single metre-based list.
// The glass drum, sheltered rail pockets and casework remain legible while
// waiting for a network response. Blender's Y points into the facade.
type CivicProp = {
  center: Point
  yaw: number
  w: number
  d: number
  top: number
  base: number
  tint: number
  round: boolean
}
export function civicProps(edge: (i: number) => { l: Point; r: Point }) {
  function prop(
    i: number,
    x: number,
    y: number,
    w: number,
    d: number,
    top: number,
    tint: number,
    base = -0.166,
    round = false,
  ): CivicProp {
    const {
      l: [a, b],
      r: [u, v],
    } = edge(i)
    const yaw = -Math.atan2(v - b, u - a),
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    return { center: [a + c * x - s * y, b - s * x - c * y], yaw, w, d, top, base, tint, round }
  }
  return [
    prop(1, 5.34, -0.666, 4.096, 4.096, 2.763, 0x3c5159, -0.066, true),
    prop(1, 5.34, -0.425, 4.861, 0.89, 2.767, 0x60554c),
    prop(1, 2.077, -3.091, 0.386, 0.326, 2.764, 0x84837e),
    prop(1, 8.451, -3.093, 0.709, 0.396, 2.764, 0x747573),
    prop(2, 4.81, -1.399, 9.313, 2.865, 3.201, 0x735e50),
    prop(8, 12.818, -0.783, 3.328, 1.574, 2.885, 0x787372),
    prop(1, 5.34, -1.843, 7.115, 3.83, 3.086, 0xa9a79f, 2.759),
  ]
}
export function civicCanopy(x: number, z: number) {
  const u = (x - cx) * cc + (z - cz) * cs,
    v = (z - cz) * cc - (x - cx) * cs
  return Math.abs(u - 5.34) < 3.558 && v >= 0 && v < 3.758
}
export const dryCivic = `{
  vec2 d=world.xz-vec2(${cx},${cz});
  vec2 uv=mat2(${[cc, -cs, cs, cc].map((k) => k.toFixed(8)).join(',')})*d;
  dry=abs(uv.x-5.34)<3.558 && uv.y>=0. && uv.y<3.758;
}`

// West Park Building, measured edge 14. Preserve the plumb line of
// the upper storeys while recessing just the shopfront at ground level.
export const parkLot = '69973567'
const px = -111.31,
  pz = -66.39
export const parkYaw = Math.atan2(10.04, 4.11)
const pc = Math.cos(parkYaw),
  ps = Math.sin(parkYaw)
export function atOutfitter(t: number, d: number): Point {
  return [px + pc * t - ps * d, pz - ps * t - pc * d]
}
export function outfitterLocal(x: number, z: number): Point {
  return [(x - px) * pc - (z - pz) * ps, -(x - px) * ps - (z - pz) * pc]
}
export const arcadeLeft = 0.614,
  arcadeRight = 10.271,
  arcadeDepth = 4.28,
  arcadeSoffit = 3.805
export const porchPiers = [
  // u, d, width, depth, height, tone
  [5.63, 1.316, 1.272, 1.272, arcadeSoffit, 0x807973],
  [2.551, 0.806, 0.068, 1.435, 0.808, 0x8b8784],
  [4.667, 0.806, 0.068, 1.435, 0.808, 0x8b8784],
  [1.684, 4.164, 0.827, 0.432, 1.726, 0x173f30],
  [9.366, 4.303, 0.873, 0.224, 2.131, 0xd8d1c3],
  [10.14, 3.766, 0.587, 0.347, arcadeSoffit, 0x84786d],
  [10.117, 1.594, 0.686, 0.451, 0.867, 0x736c65],
  [10.117, 3.509, 0.686, 0.451, 0.867, 0x736c65],
] as const
export function outfitterBounds(world: Bounds, p: Point[]) {
  world.polygon([
    ...p.slice(0, 15),
    atOutfitter(arcadeLeft, 0),
    atOutfitter(arcadeLeft, arcadeDepth),
    atOutfitter(arcadeRight, arcadeDepth),
    atOutfitter(arcadeRight, 0),
    ...p.slice(15),
  ])
  for (const [u, d, w, t] of porchPiers) {
    const a = atOutfitter(u, d)
    if (u === 5.63) world.disc(...a, w / 2)
    else world.box(...a, w, t, parkYaw)
  }
  // The planted relief stands proud of the diamond-panel wall.
  world.box(...atOutfitter(0.766, 1.749), 0.362, 3.17, parkYaw)
}
// W03 timber ceiling. Beyond board 31 it steps back over stair 1b.
// The visible flight is behind the player barrier, but still gets rain.
const soffit = { left: 0.602, step: 11.111, end: 16.536, front: 0.035, return: 1.31, rear: 4.43 }
export function outfitterCover(x: number, z: number) {
  const [u, d] = outfitterLocal(x, z)
  return (
    u >= soffit.left &&
    u <= soffit.end &&
    d >= (u < soffit.step ? soffit.front : soffit.return) &&
    d <= soffit.rear
  )
}
export const nearOutfitter = (x: number, z: number) => x > -116 && x < -104 && z > -85 && z < -66
export function outfitterShade(level: number) {
  return `if(!dry && world.y<${(level + arcadeSoffit).toFixed(4)} && world.x> -116. && world.x< -104. && world.z> -85. && world.z< -66.){
   ${outfitterCoord('world.xz')}
   dry=u.x>=${soffit.left} && u.x<=${soffit.end} && u.y>=(u.x<${soffit.step}?${soffit.front}:${soffit.return}) && u.y<=${soffit.rear};
  }`
}
export function outfitterCoord(point: string) {
  return `vec2 p=${point}-vec2(${px},${pz});
  vec2 n=vec2(${pc.toFixed(9)},${(-ps).toFixed(9)});
  vec2 u=vec2(dot(p,n),dot(p,vec2(n.y,-n.x)));`
}

// Obsolete corner structures on the building site and the generic boxes at
// the lift / stair near Fujikyu. Their replacement footprints are separate.
export const superseded = new Set([
  'a434fb37',
  'f13d7368',
  '5fa54ae1',
  '2308f1fe',
  '31ee7940',
  // Low vestibules are part of the civic building. Do not auto-place a
  // shop at the west portal or a bus shelter beside the main entry.
  '851c4869',
  'da811957',
  '8d1c0565',
  // Street-end returns of the two through lots behind the police box.
  // Keep their surveyed area in facadeOutline so the rear stair is visible.
  'c792c4a4',
  'f95bb87b',
])

// Two adjacent street buildings share one PLATEAU shell. Retain both ends of
// each run, verifying the discarded survey splits are collinear to 1 cm.
export function facadeOutline(lot: string, p: Point[]) {
  // Along Rikkyo-dori two separately recorded infills are parts of
  // the buildings on the opposite street. Keep the ends of the return
  // walls and carry the outer lip at the angle of the footway.
  if (lot === '866a44bb') {
    if (p.length !== 4 || p[0][0] !== -202.31) throw Error('Recheck Fukushin corner')
    return [...p, [-206.62, -163.6] as Point]
  }
  if (lot === '3d41f8b1') {
    if (p.length !== 6 || p[0][0] !== -209.82) throw Error('Recheck Yajima stair')
    return [[-210.17, -162.1] as Point, [-206.74, -163.48] as Point, ...p.slice(2)]
  }
  // Oura, 1-19-3. In the reference the diagonal pane fits a menu placard,
  // an open sign and a second poster side by side. The 1.18 m roof chamfer
  // cannot fit them. Estimate the two jambs *on* the recorded exterior lines,
  // leaving the party walls and the two rear corners untouched. One perimeter
  // for the pavement, all three projection planes, the roof and the GLB.
  if (lot === '0ab57270') {
    const inset = (a: Point, b: Point, metres: number): Point => {
      const x = b[0] - a[0],
        z = b[1] - a[1],
        t = metres / Math.hypot(x, z)
      return [a[0] + x * t, a[1] + z * t]
    }
    if (
      p.length !== 5 ||
      Math.hypot(p[0][0] - 41.26, p[0][1] + 137.81) > 0.02 ||
      Math.hypot(p[1][0] - 40.2, p[1][1] + 137.29) > 0.02
    )
      throw Error('Recheck Oura corner')
    return [inset(p[0], p[4], 1.11), inset(p[1], p[2], 0.985), ...p.slice(2)]
  }
  if (lot !== 'd82c30d8') return p
  if (p.length !== 11) throw Error('Recheck frontage of Ikebukuro 2-1-1')
  for (const [a, b] of [
    [5, 8],
    [8, 11],
  ]) {
    const [x, z] = p[a],
      [u, v] = p[b % p.length]
    const d = Math.hypot(u - x, v - z)
    for (let k = a + 1; k < b; k++) {
      const [xx, zz] = p[k]
      if (Math.abs((xx - x) * (v - z) - (zz - z) * (u - x)) > 0.01 * d)
        throw Error('Survey split is no longer collinear')
    }
  }
  return [...p.slice(0, 6), p[8]]
}

type Tier = { sill: number; top: number; p: Point[]; loop: boolean }
// Distant walls use the same measured ground scale and inset skyline as
// the detailed Blender file, including open sky below the rooftop billboard.
// z heights are world heights. Point coordinates are on the city map.
export function skyline(lot: string, p: Point[], roof: number): Tier[] {
  function frame(i: number) {
    const [x, z] = p[i],
      [u, v] = p[(i + 1) % p.length]
    const w = Math.hypot(u - x, v - z),
      c = (u - x) / w,
      s = (v - z) / w
    const at = (dx: number, depth: number): Point => [x + c * dx + s * depth, z + s * dx - c * depth]
    return { w, at }
  }
  if (lot === '7e8c3f4c') {
    // The tiled shaft breaks the parapet above the two central doors.
    const { at } = frame(4)
    return [
      {
        sill: roof,
        top: roof + 2.46,
        loop: true,
        p: [at(5.88, -0.19), at(8.06, -0.19), at(8.06, 2.25), at(5.88, 2.25)],
      },
    ]
  }
  if (lot === '69973567') {
    const { at } = frame(14)
    // Tile 413. Only the setback block above the shop and the glazed
    // atrium reaches the upper crown. The 1b stair side stays low.
    return [
      {
        sill: roof,
        top: 34.47,
        loop: true,
        p: [
          p[14],
          p[15],
          p[16],
          at(13.3, 3.96),
          at(13.39, 42.23),
          at(11.05, 47.15),
          at(0.28, 46.98),
          at(-5.2, 35.43),
          at(-5.29, 18.93),
          at(-2.2, 10.05),
          p[12],
          p[13],
        ],
      },
    ]
  }
  if (lot === '51ffeb23') {
    // The distinct caps reach 41.17 m (relative to the local datum of
    // tile 412). The two wings remain near 35.7 m.
    return [{ sill: roof, top: 41.4, loop: true, p: p.slice(0, 4) }]
  }
  if (lot === '74fcc1e2') {
    // L-shaped corner sign on the roof, PLATEAU 405.
    const { at } = frame(3)
    return [
      {
        sill: roof,
        top: roof + 10.65,
        loop: false,
        p: [at(0.057, 0.09), at(8.21, 0.09), at(8.16, 9.91)],
      },
    ]
  }
  if (lot === '18bed23d') {
    // Smaller inset plant tower behind the gabled street wall.
    return [
      {
        sill: roof,
        top: roof + 14.08,
        loop: true,
        p: [
          [-120.53, -196.69],
          [-115.25, -196.43],
          [-115.05, -200.18],
          [-120.34, -200.44],
        ],
      },
    ]
  }
  if (lot === 'it-tokyo') {
    const { at } = frame(1)
    // 48 × 19 m office floor + lifts/stairs to the rear. A short opaque
    // service wing steps back from the blue end wall above the roof garden.
    return [
      {
        sill: roof,
        top: 140,
        loop: true,
        p: [
          at(0.49, 20.17),
          at(0.49, 0.52),
          at(48.99, 0.52),
          at(48.99, 29.21),
          at(7.84, 29.21),
          at(7.84, 20.17),
        ],
      },
    ]
  }
  if (lot === 'c8b7bd1b') {
    const { at, w } = frame(4)
    return [
      {
        sill: roof + 1.12,
        top: roof + 7.31,
        loop: false,
        p: [at(0.6, 0.58), at(w - 0.64, 0.58), at(w - 0.64, 6.85)],
      },
    ]
  }
  if (lot === 'ae9441cf') {
    const { at, w } = frame(3)
    return [
      {
        sill: roof + 0.21,
        top: roof + 5.34,
        loop: false,
        p: [at(0.62, 0.9), at(w - 0.73, 0.9), at(w - 0.73, 5.46)],
      },
    ]
  }
  return []
}
