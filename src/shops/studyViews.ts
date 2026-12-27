import { retailPose, retailStop, type RetailView } from './retailViews.ts'
import type { Study } from './study.ts'

// Keep the same seven subjects in the same order for the previous / next
// shop buttons. Existing public stops are referenced by ID. The other
// cameras belong to this comparison and never change the 90-stop tour.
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
export function studyPoint(id?: string | null) {
  return id ? byId.get(id) : undefined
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
const portraits = new Map(
  upright.map(([id, x, z, yaw, pitch, fov]) => [id, { x, z, yaw, pitch, fov }]),
)
export function studyPose(view: RetailView, portrait: boolean) {
  return (portrait ? portraits.get(view.id) : undefined) ?? retailPose(view, portrait)
}
