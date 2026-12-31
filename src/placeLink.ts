import { studyPoint, studyPose } from './shops/studyViews.ts'
import { versionOf, type ModelVersion } from './shops/study.ts'
import { retailStop, retailPose } from './shops/retailViews.ts'
import { surfaceQuery } from './streetWeather.ts'
import type { Season, Weather } from './calendar.ts'
import { formatMinute } from './timetable.ts'
import { shopPose, type ShopView } from './shops/optician.ts'

export type Pose = { x: number; z: number; yaw: number; pitch: number; fov: number }
type View = {
  spot: string
  sky: Weather
  water?: number
  season: Season
  minute: number
  people: boolean
  third: boolean
  detail: boolean
  oldOptician?: boolean
  shopView?: ShopView
  retail?: string
  atelier?: ModelVersion
  lite?: boolean
  lowResolution?: boolean
  pose?: Pose
  aspect?: number
}
// The low-detail startup profile also changes the renderer and draw distance.
// A live resolution change must not silently switch that profile on reload.
export function studyQuality(q: URLSearchParams, reduced: boolean, low = reduced) {
  if (reduced) q.set('lite', '1')
  else q.delete('lite')
  if (low !== reduced) q.set('scale', low ? '68' : '100')
  else q.delete('scale')
}
export function resolutionScale(value: string | null, reduced: boolean) {
  return value === '100' ? 1 : value === '68' || reduced ? 0.68 : 1
}
// Only allow game state into the link. Do not forward unrelated query or hash values.
export function placeLink(url: string, v: View) {
  const target = new URL(url)
  target.hash = ''
  target.search = ''
  const q = target.searchParams
  q.set('spot', v.spot)
  surfaceQuery(q, v.sky, v.water)
  q.set('season', v.season)
  q.set('at', formatMinute(v.minute))
  if (!v.people) q.set('people', 'off')
  if (v.third) q.set('view', 'third')
  if (!v.detail) q.set('detail', 'flat')
  if (v.oldOptician) q.set('eyewear', 'old')
  // A named stop is re-framed for the receiving screen. Retain the literal
  // camera as well when the player has moved, turned or zoomed.
  const stop = v.spot === 'owndays' ? v.shopView : undefined
  if (stop) q.set('shopview', stop)
  const mode = versionOf(v.atelier ?? null)
  const point = mode ? studyPoint(v.retail, mode) : undefined
  const retail = point?.stop ?? retailStop(v.retail)
  const tour = !stop && retail?.spot === v.spot ? retail : undefined
  if (tour) q.set('retail', tour.id)
  if (tour && point && mode) {
    q.set('atelier', mode)
    studyQuality(q, !!v.lite, v.lowResolution)
  }
  if (v.pose) {
    const { x, z, yaw, pitch, fov } = v.pose
    if ((stop || tour) && !v.third) {
      // A manual zoom can coincide with a different screen's preset. Check
      // only the source screen for live shares. Older offline callers omit it.
      const aspects = v.aspect === undefined ? [1.6, 0.5] : [v.aspect]
      for (const aspect of aspects) {
        const portrait = aspect < 1
        const fixed = stop
          ? shopPose(stop, portrait)
          : (point ? studyPose : retailPose)(tour!, portrait, aspect)
        if (
          Math.hypot(
            x - fixed.x,
            z - fixed.z,
            yaw - fixed.yaw,
            pitch - fixed.pitch,
            fov - fixed.fov,
          ) < 0.00001
        )
          return target.href
      }
    }
    const a = Math.atan2(Math.sin(yaw), Math.cos(yaw))
    q.set('here', [x, z, a, pitch, fov].map((n) => Number(n.toFixed(5))).join(','))
  }
  return target.href
}

export function readPose(
  value: string | null,
  clear: (x: number, z: number) => boolean,
): Pose | undefined {
  if (!value || value.length > 96) return
  const fields = value.split(',')
  if (fields.length !== 5 || !fields.every((s) => /^-?\d+(\.\d+)?$/.test(s))) return
  const [x, z, yaw, pitch, fov] = fields.map(Number)
  if (
    Math.abs(yaw) > 3.142 ||
    Math.abs(pitch) > Math.PI / 2 ||
    fov < 16 ||
    fov > 98 ||
    !clear(x, z)
  )
    return
  return { x, z, yaw, pitch, fov }
}
