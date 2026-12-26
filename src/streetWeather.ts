import { cycleAt, type Weather } from './calendar.ts'
import { ramp } from './daylight.ts'
import { preset } from './timetable.ts'

// The sky follows the clock even when the rain preset crosses midnight.
// The keyframes are artistic controls for this map, not a sunrise forecast.
export function twilight(minute: number) {
  const m = minute
  const morning = preset.morning
  if (m < morning) return { from: 'night', to: 'morning', t: ramp(m, 285, morning) } as const
  if (m < 720) return { from: 'morning', to: 'day', t: ramp(m, morning, 665) } as const
  if (m < preset.dusk) return { from: 'day', to: 'dusk', t: ramp(m, 925, preset.dusk) } as const
  // Linear-light interpolation would leave a bright horizon until the last few minutes.
  const t = 1 - (1 - ramp(m, preset.dusk, 1140)) ** 2
  return { from: 'dusk', to: 'night', t } as const
}

// Retain the dim emergency lights and a few occupied rooms overnight.
// Edge values agree on both sides of midnight.
export function officesAt(m: number) {
  return 0.13 + 0.87 * ramp(m, 330, 555) * (1 - ramp(m, 1190, 1420))
}

export const damp = 0.68
export const dryingSeconds = 45
export const waterLeft = (seconds: number) => 1 - ramp(seconds, 0, dryingSeconds)
export function parseDamp(value: string | null) {
  return value && /^(?:0?\.\d{1,3}|1)$/.test(value) && Number(value) > 0 ? Number(value) : damp
}

// Neither umbrellas nor the sound track use the moisture left in the ground.
// In the three-minute loop a shower ends before dawn. Standing water persists
// through the start of the following morning, even when elapsed wraps to zero.
export function cycleWater(origin: Weather, elapsed: number) {
  const { from, to, blend } = cycleAt(origin, elapsed)
  const wet = to === 'rain' ? blend : from === 'rain' ? 1 : 0
  const rain = from === 'rain' ? 1 - ramp(blend, 0.08, 0.46) : wet
  const morningAge = elapsed % 36
  const water =
    from === 'rain'
      ? 1 - 0.19 * ramp(blend, 0.44, 1)
      : from === 'morning' && (origin !== 'morning' || elapsed >= 36)
        ? 0.81 * (1 - ramp(morningAge, 0, 24))
        : wet
  return { rain, water }
}

export function surfaceQuery(q: URLSearchParams, sky: Weather, water = 0) {
  const after = sky !== 'rain' && water > 0.002
  q.set('sky', after ? 'after' : sky)
  if (after && water !== damp) q.set('wet', String(Number(water.toFixed(3))))
  else q.delete('wet')
}
