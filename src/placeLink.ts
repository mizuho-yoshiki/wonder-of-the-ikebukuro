import { surfaceQuery } from './streetWeather.ts'
import type { Season, Weather } from './calendar.ts'
import { formatMinute } from './timetable.ts'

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
  pose?: Pose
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
  if (v.pose) {
    const { x, z, yaw, pitch, fov } = v.pose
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
