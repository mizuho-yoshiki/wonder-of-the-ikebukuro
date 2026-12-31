import { gokoBoards } from './gokoBoards.ts'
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
    'arcade', // Ikkenme Sakaba, regular hours on the operator's site
    'supper', // Oura building, Curry no Ie (regular weekday hours)
    'noodle', // Miharado. Old keys retain asset and test continuity across tenant changes.
    'steps', // Shinanoya, Monday through Thursday.
    'natori', // New Tomochin Ramen, regular 24h operation
    'milano', // Yaichattei, Mon/Tue
    'daio', // Yakiton Daio, Mon–Thu
    'en', // Yakiniku En, Mon–Thu
    'post', // KAITORI DAIKICHI
    'quick', // Brandear
    'lanes', // Ichikakudo
    'bank',
    'bic',
    'goko',
    'katsu',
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
  address('noodle', '6b6be0fe', [0], [0], 16.7, 0.65, 600, 1080, true),
  address('steps', '0327b84f', [0], [0], 13.7, 0.62, 720, 1260, true),
  address('quick', '0e70d2eb', [5, 4, 6], [0], 32.8, 0.54, 600, 1140),
  address('lanes', '4896be16', [0, 5], [0, 1], 18.4, 0.55, 0, 0),
  address('phone', 'ba7786af', [0, 1], [0], 16.7, 0.89, 600, 1290),
  address('donut', 'db74685c', [4, 3], [0], 37.9, 0.48, 480, 1320),
  address('azalea', 'cd3d456d', [0, 8, 7, 6], [1, 2, 4, 5], 29.2, 0.7, 450, 1320),
  address('grill', '4d4b4fb9', [4], [0], 12.6, 0.08, 900, 1380),
  address('sandwich', 'e6d94105', [1, 2], [0], 24.7, 0.62, 510, 1260),
  address('supper', '0ab57270', [4, 0, 1], [0], 11.8, 0.76, 660, 1320),
  address('stretch', 'a9c6b538', [4], [0], 29.8, 0.68, 660, 1260),
  address('post', 'f8f7157c', [2], [0], 16.2, 0.67, 600, 1140),
  address('print', 'eea67645', [3, 2, 1], [0, 1], 31.2, 0.93, 540, 1320),
  address('bank', 'f32b2fc9', [4, 5], [0, 1], 29.1, 0.83, 540, 1020),
  address('passage', '2c98e62f', [3, 2], [1], 19.1, 0.36, 660, 1380),
  address('media', 'bb03e954', [0, 4, 3], [0], 16.7, 0.6, 660, 1320),
  address('family', '6ab42d76', [4, 0, 1], [1, 2, 3], 10.6, 0.98),
  address('parking', 'b8d875a0', [2, 3, 1], [1], 5.7, 0.73),
  address('hotel', '17ab934b', [3], [0], 22.5, 0.3),
  address('arcade', '4881a7d7', [3], [1], 27.5, 0.62, 480, 0, true),
  address('lodge', '77eed759', [8], [0], 23.5, 0.34, 0, 0, true),
  address('offices', '05d98647', [5], [0], 17.3, 0.35, 1020, 1380, true),
  address('delivery', 'efecebd0', [6, 5, 4], [0], 27.3, 0.67, 420, 1320, true),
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
  // Four short frontages between the side street and the turning point
  // of the existing walk. Only the chamfer at 1-20-2 turns the corner.
  address('milano', 'c8e55262', [2], [0], 17.3, 0.36, 900, 0),
  address('daio', 'd1639977', [4], [0], 12.2, 0.32, 780, 1410),
  address('en', 'd4c2b73a', [2], [0], 9.5, 0.34, 690, 1410),
  address('natori', 'd9f6e803', [1, 2, 3], [0], 9.4, 0.81),
  address('bic', 'ef883f98', [0], [0, 2], 26.98, 0.76, 600, 1260),
  // Bus stop 91. The lower two bays at the back of edge 5 stay in northSites.
  address('goko', '7e8c3f4c', [4, 5], [0, 1, 2], 20.8, 0.64, 600, 1140),
  // One through restaurant, two entrances, a separate basement stair at the chamfer.
  address('katsu', '92ab0403', [3, 2, 1], [0], 27.12, 0.76, 420, 1380),
]
export const junction = new Set([
  'notoya',
  'bic',
  'goko',
  'katsu',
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
      ...edges
        .flatMap((i) => [polygon[i], polygon[(i + 1) % polygon.length]])
        .map((p) => elevation(...p)),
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
    return {
      ...address,
      origin: a,
      yaw: -angle,
      level,
      height,
      faces,
      outline: polygon.map(local),
      ...(address.name === 'goko' ? { boards: gokoBoards() } : {}),
    }
  })
  // Pack tall elevations first. Only sort a list of references, never
  // parcels, rooms or Blender frames: each keeps its source face index.
  const rows: { used: number; y: number; h: number }[] = []
  let height = 0
  const panels = sites.flatMap((s) => s.faces).sort((a, b) => b.h - a.h)
  // Reuse space at the end of the sheet. A pair of sign faces shares
  // one print. Leave the UVs of all masonry and window strips intact.
  const labels = new Set(sites.flatMap((s) => s.boards?.map((b) => b.label) ?? []))
  const lettering = [...labels].map((label) => ({ label, w: 17, h: 60, u: 0, v: 0 }))
  for (const face of [...panels, ...lettering]) {
    const width = face.w + 2 * plateGap
    if (width > plateWidth) throw new Error('Elevation wider than the street atlas')
    let row = rows.find((r) => r.h >= face.h && r.used + width <= plateWidth)
    if (!row) {
      row = { used: 0, y: height, h: face.h }
      rows.push(row)
      height += face.h + 2 * plateGap
    }
    face.u = row.used + plateGap
    face.v = row.y + plateGap
    row.used += width
  }
  return { sites, width: plateWidth, height, gap: plateGap, lettering }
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
  milano: [
    [0, 1.42, 2.067, 0.474],
    [0, 4.127, 4.963, 0.59],
  ],
  daio: [
    [0, 0.094, 1.491, 0.49],
    [0, 2.249, 2.697, 0.49],
  ],
  en: [
    [0, 0.081, 0.979, 0.632],
    [0, 2.142, 3.098, 0.491],
  ],
  natori: [
    [0, 2.454, 2.953, 0.396],
    [2, 0.081, 0.472, 0.28],
    [1, 1.197, 1.693, 0.337],
  ],
  post: [
    [0, 0, 0.406, 0.788],
    [0, 3.492, 4.567, 0.87],
  ],
  phone: [
    [1, 0.413, 1.013, 0.412],
    [1, 4.037, 4.644, 0.412],
  ],
  lanes: [
    [0, 3.974, 4.399, 0.303],
    [1, 0.891, 1.514, 0.428],
  ],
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
    [0, 4.93, 5.51, 0.388],
    [1, 0.207, 1.614, 0.474],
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
