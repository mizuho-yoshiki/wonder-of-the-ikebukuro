import { civicProps, facadeOutline, itPodium, skyline, towerProjection } from './junctionSites.ts'
import { elevation } from '../pavement.ts'
import type { Bounds, Point } from '../bounds.ts'

// PLATEAU edge numbers are clockwise in public/city.json. The first edge
// supplies the Blender datum, the others turn the corner in the same file.
// "bays" preserves the survey IDs even when several old signs were one room.
// Roof equipment and isolated sign towers are not additional retail floors.
export type Address = {
  name: string
  lot: string
  edges: number[]
  bays: number[]
  roof: number
  tone: number
  hours: [number, number]
  hoursSource: 'official' | 'assumed' | 'always-lit'
  distant: boolean
}
function address(
  name: string,
  lot: string,
  edges: number[],
  bays: number[],
  roof: number,
  tone: number,
  from = 0,
  to = 0,
  distant = false,
): Address {
  // Weekday references with identifiable published times are listed in design/sources.md.
  const hoursSource = [
    'bic',
    'donut',
    'stretch',
    'sandwich',
    'print',
    'sugiyama',
    'center',
    'wics',
    'tower',
    'stone',
    'westpark',
  ].includes(name)
    ? 'official'
    : from === to && name !== 'family'
      ? 'always-lit'
      : 'assumed'
  return { name, lot, edges, bays, roof, tone, hours: [from, to], hoursSource, distant }
}

// Opening hours drive local light, shades and blinds only. Access stays on
// the pavement. A zero pair is a permanent service light or a 24-hour shop.
export const addresses = [
  address('noodle', '6b6be0fe', [0], [0], 16.7, 0.24, 660, 120, true),
  address('steps', '0327b84f', [0], [0], 13.7, 0.62, 600, 1260, true),
  address('quick', '0e70d2eb', [5], [0], 32.8, 0.78, 420, 1380, true),
  address('lanes', '4896be16', [0], [0, 1], 18.4, 0.38, 1020, 60, true),
  address('phone', 'ba7786af', [0], [0], 16.7, 0.89, 600, 1200, true),
  address('donut', 'db74685c', [4, 3], [0], 37.9, 0.48, 480, 1320),
  address('azalea', 'cd3d456d', [0, 8, 7, 6], [1, 2, 4, 5], 29.2, 0.7, 450, 1320),
  address('grill', '4d4b4fb9', [4], [0], 12.6, 0.08, 900, 1380),
  address('sandwich', 'e6d94105', [1, 2], [0], 24.7, 0.62, 510, 1260),
  address('supper', '0ab57270', [4], [0], 11.8, 0.14, 990, 30),
  address('stretch', 'a9c6b538', [4], [0], 29.8, 0.68, 660, 1260),
  address('post', 'f8f7157c', [2], [0], 16.2, 0.67, 510, 1170),
  address('print', 'eea67645', [3, 2, 1], [0, 1], 31.2, 0.93, 540, 1320),
  address('bank', 'f32b2fc9', [4, 5], [0, 1], 29.1, 0.83, 540, 1020),
  address('passage', '2c98e62f', [3, 2], [1], 19.1, 0.36, 660, 1380),
  address('media', 'bb03e954', [0, 4, 3], [0], 16.7, 0.6, 660, 1320),
  address('family', '6ab42d76', [4, 0, 1], [1, 2, 3], 10.6, 0.98),
  address('parking', 'b8d875a0', [2, 3, 1], [1], 5.7, 0.73),
  address('hotel', '17ab934b', [3], [0], 22.5, 0.3),
  address('arcade', '4881a7d7', [3], [1], 27.5, 0.62, 540, 1320, true),
  address('lodge', '77eed759', [8], [0], 23.5, 0.34, 0, 0, true),
  address('offices', '05d98647', [5], [0], 17.3, 0.77, 510, 1155, true),
  address('delivery', 'efecebd0', [6], [0], 27.3, 0.67, 390, 1080, true),
  // The five radiating streets. Bay IDs denote distinct functions, not
  // extra equal-width stores. A shared survey shell can contain two addresses.
  address('center', 'c8b7bd1b', [4, 3, 5, 6], [0, 1, 2], 29.88, 0.54, 660, 1200),
  address('wics', 'ae9441cf', [3, 4, 2], [0, 2], 35.33, 0.87),
  address('sugiyama', 'd82c30d8', [5, 6, 4], [0, 1, 2], 16.95, 0.4, 405, 1320),
  address('sumitomo', '4c87d14d', [11, 1, 6, 2, 3, 4, 5, 7, 8, 9, 10], [1], 39.82, 0.72, 450, 1215),
  address('tower', 'it-tokyo', [0, 1, 4, 3, 2], [0, 2], itPodium.h, 0.49, 480, 1320),
  address('stone', '74fcc1e2', [3, 0, 2], [0], 32.96, 0.53, 540, 1050),
  address('strix', '18bed23d', [7, 0, 2, 5, 6], [0], 36.06, 0.25),
  // Service counter on the park approach, Nishi-Ikebukuro 1-17-1. The
  // two tall piers, not the drum window to their east, set the primary face.
  address('civic', '51ffeb23', [1, 0, 2, 3, 4, 5, 6, 7, 8, 9, 11, 10], [1], 35.89, 0.57, 540, 1020),
  address('westpark', '69973567', [14, 15, 16, 0, 1, 13, 12, 11, 10], [0, 1], 12.78, 0.72, 660, 1200),
  // Notoya's two street fronts meet by the station. The 29.1 m
  // PLATEAU peak is a rooftop plant, not another three shop floors.
  address('notoya', 'e809d906', [0, 1], [0], 21, 0.91),
  // Edge 0 of 1-16-3 faces Azalea. The skyline and park-side delivery face
  // belong to northRow. Don't replace its roof sign with a second billboard.
  address('bic', 'ef883f98', [0], [0, 2], 26.98, 0.76, 600, 1260),
]
export const junction = new Set([
  'notoya',
  'bic',
  'tower',
  'sumitomo',
  'center',
  'sugiyama',
  'wics',
  'azalea',
  'stone',
  'strix',
  'civic',
  'westpark',
])
export const byLot = new Map(addresses.map((a) => [a.lot, a]))
export const plateWidth = 2048
export const plateGap = 6
// The model origin, permanent street fixtures, cap and generated walls must
// see the same vertex order. Never reverse the source polygon in place.
export function clockwise(p: Point[]): Point[] {
  let twiceArea = 0
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    twiceArea += p[j][0] * p[i][1] - p[i][0] * p[j][1]
  return twiceArea < 0 ? p : p.slice().reverse()
}
export function frontLayout(buildings: { id: string; p: Point[] }[]) {
  const lots = new Map([...buildings, itPodium].map((b) => [b.id.slice(5, 13), b.p]))
  const sites = addresses.map((address) => {
    const { edges, lot, roof } = address
    const raw = lots.get(lot)
    if (
      !raw ||
      !edges.length ||
      new Set(edges).size !== edges.length ||
      edges.some((i) => !raw[i]) ||
      (address.name === 'family' && raw.length !== 5)
    )
      throw new Error('Street model and parcel disagree: ' + lot)
    const polygon = facadeOutline(lot, clockwise(raw))
    const a = polygon[edges[0]],
      b = polygon[(edges[0] + 1) % polygon.length]
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const level = Math.max(
      ...edges.flatMap((i) => [polygon[i], polygon[(i + 1) % polygon.length]]).map((p) => elevation(...p)),
    )
    const height = roof - level
    const local = ([u, v]: Point): Point => [
      (u - a[0]) * c + (v - a[1]) * s,
      (u - a[0]) * s - (v - a[1]) * c,
    ]
    function project(edge: number, l: Point, r: Point, sill = level - 0.2, top = roof) {
      const p = local(l),
        q = local(r)
      const width = Math.hypot(q[0] - p[0], q[1] - p[1])
      // Fit the very same metres onto the distant image. Six replicated
      // pixels on every edge keep the first mip levels inside the panel.
      // Fewer texels high above the observer. No change in the density
      // of street-level previews. The far projection never samples a photo.
      const pixels = top > 80 ? 5 : 12
      const plate = lot === 'it-tokyo' && edge === 0 ? towerProjection : undefined
      const w = Math.round((plate?.span ?? width) * pixels),
        h = Math.round((top - sill) * pixels)
      const tier = edge < 0 ? { sill: sill - level, top: top - level } : undefined
      return {
        edge,
        l,
        r,
        at: p,
        angle: Math.atan2(q[1] - p[1], q[0] - p[0]),
        width,
        u: 0,
        v: 0,
        w,
        h,
        tier,
        plate,
      }
    }
    const faces = edges.map((edge) => project(edge, polygon[edge], polygon[(edge + 1) % polygon.length]))
    for (const { sill, top, p, loop } of skyline(lot, polygon, roof))
      for (let i = 0; i < (loop ? p.length : p.length - 1); i++)
        faces.push(project(-i - 1, p[i], p[(i + 1) % p.length], sill, top))
    return { ...address, origin: a, yaw: -angle, level, height, faces, outline: polygon.map(local) }
  })
  // Pack tall elevations first. Only sort a list of references, never
  // parcels, rooms or Blender frames: each keeps its source face index.
  const rows: { used: number; y: number }[] = []
  let height = 0
  const panels = sites.flatMap((s) => s.faces).sort((a, b) => b.h - a.h)
  for (const face of panels) {
    const width = face.w + 2 * plateGap
    if (width > plateWidth) throw new Error('Elevation wider than the street atlas')
    let row = rows.find((r) => r.used + width <= plateWidth)
    if (!row) {
      row = { used: 0, y: height }
      rows.push(row)
      height += face.h + 2 * plateGap
    }
    face.u = row.used + plateGap
    face.v = row.y + plateGap
    row.used += width
  }
  return { sites, width: plateWidth, height, gap: plateGap }
}
export type FrontSite = ReturnType<typeof frontLayout>['sites'][number]

// West end of Tagreet. A 1.79 m setback above the second-floor
// parapet must also be cut out of the city's otherwise flat roof.
export function streetCap(site: Address | undefined, p: Point[]) {
  // The silver cylinder only projects below the seventh storey.
  if (site?.name === 'civic') return p.filter((_, i) => i !== 5 && i !== 6)
  if (site?.name !== 'family') return p
  const [a, b, c, d, e] = p
  const len = Math.hypot(a[0] - e[0], a[1] - e[1])
  const u = (a[0] - e[0]) / len,
    v = (a[1] - e[1]) / len
  const point = (x: number, y: number): Point => [e[0] + u * x + v * y, e[1] + v * x - u * y]
  const side = [d[0] - e[0], d[1] - e[1]]
  const x = ((u * side[0] + v * side[1]) * 1.791) / (v * side[0] - u * side[1])
  return [a, b, c, point(x, 1.791), point(13.52, 1.791), point(13.52, 0)]
}

// Measurements from the outward faces of the Blender masters, in metres.
// Kept in the permanent collision layer: doors, queues and NPCs see them
// even while the nearest file is loading or is no longer resident.
export const projection: Record<string, [side: number, start: number, end: number, depth: number][]> = {
  bic: [
    [0, 10.318, 11.01, 0.31],
    [0, 20.437, 21.13, 0.31],
  ], // two jambs on the shopfront line, including their stone feet
  notoya: [
    [0, 6.715, 7.183, 0.266],
    [1, -0.06, 0.406, 0.266],
  ], // two angled menus on the black post wrap past the corner
  westpark: [[0, -0.176, 0.711, 0.47]],
  sugiyama: [[0, 6.203, 7.428, 0.722]],
  grill: [
    [0, 2.447, 4.696, 0.198],
    [0, 6.266, 6.785, 0.541],
    [0, 6.427, 7.249, 0.456],
  ], // returns along the raised sill, lantern and weighted sign
  supper: [
    [0, 0.108, 0.951, 0.384],
    [0, 1.361, 1.801, 0.597],
  ],
  sandwich: [
    [0, 0, 0.894, 0.438],
    [0, 3.676, 4.578, 0.457],
    [1, 7.576, 9.356, 0.313],
  ],
  passage: [[1, 3.265, 4.118, 0.393]],
  family: [
    [0, 8.992, 9.852, 0.356],
    [0, 19.196, 19.846, 0.324],
  ],
}
export function frontFixtures(bounds: Bounds, site: Address, p: Point[]) {
  if (site.name === 'civic') {
    const props = civicProps((side) => {
      const i = site.edges[side]
      return { l: p[i], r: p[(i + 1) % p.length] }
    })
    for (const { center, yaw, w, d, base, round } of props) {
      if (base > 1.85) continue
      if (round) bounds.disc(...center, w / 2)
      else bounds.box(...center, w, d, yaw)
    }
  }
  for (const [side, start, stop, d] of projection[site.name] ?? []) {
    const edge = site.edges[side]
    const [x, z] = p[edge],
      [u, v] = p[(edge + 1) % p.length]
    const yaw = -Math.atan2(v - z, u - x),
      t = (start + stop) * 0.5
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    bounds.box(x + t * c + s * d * 0.5, z - t * s + c * d * 0.5, stop - start, d, yaw)
  }
}
