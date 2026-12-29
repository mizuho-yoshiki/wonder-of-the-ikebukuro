import { retailPose, retailStop, type RetailView } from './retailViews.ts'
import { inCafeStudy, type ModelVersion, type Study } from './study.ts'
import { terraceAt, takeout, menuBoard } from '../cafeDeck.ts'
import { cafeArc } from './openings.ts'

// Keep the same seven subjects in the same order for the previous / next
// shop buttons. Existing public stops are referenced by ID. The other
// cameras belong to this comparison and never change the regular shop tour.
type Camera = readonly [id: string, x: number, z: number, yaw: number, pitch: number, fov: number]
type Row = readonly [
  name: Study,
  base: string,
  labels: readonly string[],
  stops: readonly (string | Camera)[],
]
const exterior = ['全景', '正面', '左斜め', '右斜め', '入口']
const rows: Row[] = [
  [
    'cafe',
    'terrace',
    [...exterior, 'カウンター', '窓際の席'],
    [
      'terrace',
      ['cafe-1', 4.918, -1.7, 1.864, 0.066, 39.8],
      ['cafe-2', 11.98891, -6.9447, 2.32199, 0.073, 49],
      ['cafe-3', 9.33689, 11.19579, 0.94673, 0.066, 47],
      ['cafe-4', 16.47413, -2.0991, 1.5779, 0.109, 69],
      'order',
      'library',
    ],
  ],
  [
    'drug',
    'drug',
    [...exterior, '商品棚', '階段の奥行き'],
    [
      'drug',
      ['drug-1', 116.8, -132.6, 0.451, 0.145, 42],
      ['drug-2', 105.1, -140.24, 1.313, 0.116, 42],
      ['drug-3', 128.73, -135.92, -0.836, 0.137, 47],
      'medfront',
      'cosme',
      ['drug-6', 123.87476, -140.06418, 0.44811, -0.02, 49],
    ],
  ],
  [
    'izakaya',
    'izakaya',
    [...exterior, '窓越しの席', 'のれんの奥'],
    [
      ['izakaya-1', 38.21, -35.652, 1.55356, 0.098, 56],
      'izakaya',
      ['izakaya-2', 37.79662, -40.9136, 2.31644, 0.046, 49],
      ['izakaya-3', 38.96347, -30.40962, 0.67825, 0.013, 54],
      'inn',
      'table',
      ['izakaya-6', 42.375, -35.735, 1.6697, -0.092, 54],
    ],
  ],
]

export const studyPoints = rows.map(([name, base, labels, stops], shop) => {
  const front = retailStop(base)!
  return stops.map((spec, index) => {
    let stop: RetailView
    if (typeof spec === 'string') stop = retailStop(spec)!
    else {
      const [id, x, z, yaw, pitch, fov] = spec
      stop = { ...front, id, range: index < 4 ? 0 : 1, pose: { x, z, yaw, pitch, fov } }
    }
    return { stop, name, label: labels[index], index, shop }
  })
})
export const allPoints = studyPoints.flat()
const byId = new Map(allPoints.map((p) => [p.stop.id, p]))
// Eye-level positions in the common customer aisle. X is measured along
// the Blender counter, and Y from the tangent of the windows into the shop.
// No camera is placed inside a cabinet or behind the counter.
const counterAngles: [string, string, number, number, number, number, number, number, number][] = [
  // id, label, eye x/y, aim x/y, pitch, horizontal-screen and portrait FOV
  ['serve', '注文台から', -1.36, 0.57, 1.42, 2.54, -0.123, 58, 89],
  ['nuts', '量り売り', -3.66, 0.62, -2.86, 1.78, -0.193, 55, 92],
  ['coffee', 'コーヒー', -1.86, 0.81, -1.45, 3.9, -0.095, 47, 68],
  ['cash', '会計とタップ', 0.94, 0.67, 0.02, 1.96, -0.196, 55, 79],
  ['coldcase', 'ショーケース', 1.27, 0.78, 2.12, 1.71, -0.142, 61, 82],
  ['pass', '受け取り口', 3.78, 0.59, 2.42, 1.65, -0.115, 64, 79],
  // From the door, the metal rail runs between the upper shelf and menu.
  ['shelves', '上段の飾り棚', -3.96, -0.19, -1.48, 2.76, 0.378, 44, 74],
  ['seats', '窓際の客席', 3.61, 0.49, 6.24, 0.46, -0.242, 69, 86],
  ['books', '観光案内', 4.21, 0.63, 6.18, 2.02, 0.055, 63, 81],
]
const counterFront = retailStop('order')!
const cafeViews = counterAngles.map(([id, label, u, v, a, b, pitch, fov]) => {
  const [x, z] = terraceAt(cafeArc.radius + v, u)
  const [aimX, aimZ] = terraceAt(cafeArc.radius + b, a)
  const pose = { x, z, yaw: Math.atan2(aimX - x, z - aimZ), pitch, fov }
  return { label, stop: { ...counterFront, id, pose } }
})
// A short step out onto the square for the side hatch and lunch sign.
// Anchor these to the same survey as the collision map, never to a GLB.
const [bx, bz] = menuBoard
const { start } = cafeArc
const radial = takeout.radius - 0.49
const hatch = [Math.cos(start) * radial, Math.sin(start) * radial]
const outsideAngles: [string, string, number, number, number, number, number, number, number][] = [
  [
    'hatch',
    'テイクアウト',
    hatch[0] + Math.cos(start) * 0.96 + Math.sin(start) * 4.32,
    hatch[1] + Math.sin(start) * 0.96 - Math.cos(start) * 4.32,
    hatch[0],
    hatch[1],
    -0.02,
    48,
    95,
  ],
  ['lunch', '店頭メニュー', bx - 1.35, bz - 1.04, bx, bz, -0.433, 51, 85],
]
const features = outsideAngles.map(([id, label, x, z, aimX, aimZ, pitch, fov]) => ({
  label,
  stop: {
    ...studyPoints[0][4].stop,
    id,
    pose: { x, z, yaw: Math.atan2(aimX - x, z - aimZ), pitch, fov },
  },
}))
export const cafePoints = [...cafeViews, ...features, studyPoints[0][4], studyPoints[0][0]].map(
  ({ label, stop }, index) => ({ label, stop, name: 'cafe' as const, index, shop: 0 }),
)
const byCafeId = new Map(cafePoints.map((p) => [p.stop.id, p]))
export function studyPoint(id?: string | null, mode?: ModelVersion) {
  return id ? (inCafeStudy(mode) ? byCafeId : byId).get(id) : undefined
}

// A shared camera or explicit destination takes precedence over a tour's
// default start. Keep ordinary shop links usable with a stale atelier flag.
export function initialStudyStop(
  args: URLSearchParams,
  mode: ModelVersion | undefined,
  hasSavedCamera: boolean,
) {
  const id = args.get('retail')
  if (id) return (mode && studyPoint(id, mode)?.stop) ?? retailStop(id)
  const spot = args.get('spot')
  if (inCafeStudy(mode) && spot === 'counter') return cafePoints[0].stop
  if (inCafeStudy(mode) && spot === 'cafe') return byCafeId.get('terrace')!.stop
  if (!mode || spot || hasSavedCamera) return
  return inCafeStudy(mode) ? cafePoints[0].stop : studyPoints[0][0].stop
}

// A tall screen sometimes needs another step back on the plaza or the
// opposite pavement. Keep all three versions at the same surveyed stop.
const upright: Camera[] = [
  ['terrace', 2, -4.43, 1.963, 0.072, 96],
  ['cafe-1', 2.73, -1.72, 1.81, 0.062, 97],
  ['drug', 104.227, -135.7215, 1.081, 0.205, 96],
  ['medfront', 121.66, -139.115, 0.606, 0.204, 98],
  ['izakaya-1', 29.4, -28.62, 1.098, 0.045, 62],
  ['izakaya', 37.706, -35.16, 1.476, 0.092, 98],
]
const portraits = new Map(upright.map(([id, x, z, yaw, pitch, fov]) => [id, { x, z, yaw, pitch, fov }]))
// Re-aim at the register, the glass front and the suspended sign on a
// narrow display. Neither the viewpoint nor the framing depends on version.
const portraitTurn: Record<string, number> = {
  nuts: 0.02,
  cash: -0.35,
  coldcase: -0.127,
  pass: 0.26,
}
for (const [id, , , , , , , , fov] of [...counterAngles, ...outsideAngles]) {
  const pose = byCafeId.get(id)!.stop.pose
  portraits.set(id, { ...pose, yaw: pose.yaw + (portraitTurn[id] ?? 0), fov })
}
export function studyPose(view: RetailView, portrait: boolean) {
  return (portrait ? portraits.get(view.id) : undefined) ?? retailPose(view, portrait)
}
