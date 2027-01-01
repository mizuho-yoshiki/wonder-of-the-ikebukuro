import { edgeDistance } from './bounds.ts'
import { seasons, times, type SeasonChoice, type Weather } from './calendar.ts'
import type { Pose } from './placeLink.ts'
import { inCabin } from './square.ts'
import { atStation } from './west.ts'

type WalkState = Pose & {
  sky: Weather
  water: number
  at: number
  chosen: SeasonChoice
  third: boolean
  walking: boolean
  lite: boolean
  lowResolution: boolean
}
export type WalkReason = 'interrupted' | 'context' | 'reload'
type Snapshot = WalkState & { entry: number; time: number; reason: WalkReason }
const key = 'ikebukuro.walk.v1'
const lifetime = 5 * 60_000

function valid(s: Snapshot) {
  return (
    [s.x, s.z, s.yaw, s.pitch, s.fov, s.water, s.at].every(Number.isFinite) &&
    edgeDistance(s.x, s.z) >= 0 &&
    !inCabin(...atStation(s.x, s.z)) &&
    Math.abs(s.yaw) <= Math.PI &&
    Math.abs(s.pitch) <= Math.PI / 2 &&
    s.fov >= 16 &&
    s.fov <= 98 &&
    s.water >= 0 &&
    s.water <= 1 &&
    s.at >= 0 &&
    s.at < 1440 &&
    times.includes(s.sky) &&
    (s.chosen === 'local' || seasons.includes(s.chosen)) &&
    [s.third, s.walking, s.lite, s.lowResolution].every((v) => typeof v === 'boolean') &&
    (s.reason === 'interrupted' || s.reason === 'context' || (s.reason === 'reload' && s.walking))
  )
}

function read(raw: string, previous: unknown, args: URLSearchParams, now: number): Snapshot | undefined {
  if (
    !Number.isSafeInteger(previous) ||
    raw.length > 1024 ||
    ['here', 'demo', 'compare', 'journey', 'trial', 'atelier', 'cycle'].some((k) => args.has(k))
  )
    return
  try {
    const s = JSON.parse(raw)
    if (
      s &&
      s.entry === previous &&
      Number.isSafeInteger(s.time) &&
      s.time <= now &&
      now - s.time <= lifetime &&
      valid(s)
    )
      return s
  } catch {
    // Corrupt data must not disable future saves.
  }
}

// Only a boot marker goes in history.state. A new visit, including a link
// opened with a copy of this tab's sessionStorage, starts at its own preset.
export function walkRecovery(
  args: URLSearchParams,
  previous: unknown,
  storage: () => Storage = () => window.sessionStorage,
  entry = Math.trunc(performance.timeOrigin || Date.now()),
  now = Date.now,
) {
  let resume: Snapshot | undefined
  let store: Storage | undefined
  try {
    store = storage()
    const raw = store.getItem(key)
    if (raw) {
      // Consume before building the world so a failed startup cannot keep
      // retrying the position that may have caused it.
      store.removeItem(key)
      resume = read(raw, previous, args, now())
    }
  } catch {
    store = undefined
  }

  let cooldown = resume && resume.reason !== 'reload' ? Infinity : 0
  let saved: Snapshot | undefined
  function clear() {
    if (!saved) return
    try {
      store?.removeItem(key)
    } catch {
      store = undefined
    }
    saved = undefined
  }
  return {
    entry,
    resume,
    // Startup work can take longer than the grace period on a slow device.
    ready() {
      if (cooldown === Infinity) cooldown = now() + 30_000
    },
    get available() {
      return !!store
    },
    get autoReload() {
      // At most one automatic restoration in a chain of WebGL losses.
      return resume?.reason !== 'context' && saved?.reason === 'context' && now() >= cooldown
    },
    clear,
    save(state: WalkState | undefined, reason: WalkReason) {
      if (!store || (reason === 'interrupted' && now() < cooldown)) return
      if (reason === 'reload' && !state?.walking) return clear()
      const time = now()
      let record: Snapshot | undefined
      if (state) {
        // Allowlist scalar game state only. Never persist the page URL or arbitrary parameters.
        const { x, z, yaw, pitch, fov, sky, water, at, chosen, third, walking, lite, lowResolution } =
          state
        record = {
          entry,
          time,
          reason,
          x,
          z,
          yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)),
          pitch,
          fov,
          sky,
          water,
          at,
          chosen,
          third,
          walking,
          lite,
          lowResolution,
        }
      }
      // In the lift use the last safe surface position without extending its lifetime.
      if (!record || !valid(record)) {
        if (!saved || time - saved.time > lifetime || reason !== 'context') return
        record = { ...saved, reason }
      }
      try {
        store.setItem(key, JSON.stringify(record))
        saved = record
      } catch {
        clear()
        store = undefined
      }
    },
  }
}
