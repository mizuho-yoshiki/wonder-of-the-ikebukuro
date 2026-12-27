import type { Vector4 } from 'three'
import type { Address } from './frontSites.ts'

// A weekday without holidays. Ramp the fixture levels over six game minutes,
// including tenancies that close the next morning. A zero pair stays on.
function power(from: number, to: number, minute: number) {
  if (from === to) return 1
  const since = (1440 + minute - from) % 1440
  const span = (1440 + to - from) % 1440
  const t = Math.min(1, Math.max(0, Math.min(since, span - since) / 6))
  return t * t * (3 - 2 * t)
}
export function streetHours(site: Address, minute: number) {
  return power(site.hours[0], site.hours[1], minute)
}

// x is the unstaffed entrance light. y/z/w light the independently rented
// units, regardless of the ground floor shutter. Sources in design/sources.md.
export function tenantLights(out: Vector4, name: string, minute: number) {
  if (name === 'stretch') {
    const grove = power(1140, 300, minute)
    const renoir = power(450, 1320, minute)
    return out.set(0.21 + 0.62 * Math.max(grove, renoir), grove, renoir, 0)
  }
  if (name === 'sandwich') {
    const able = power(600, 1080, minute)
    const housecom = power(600, 1080, minute)
    const therapy = power(660, 1320, minute)
    return out.set(0.27 + 0.51 * Math.max(housecom, therapy), able, housecom, therapy)
  }
  return out.set(name === 'donut' ? 0.384 : 0, 0, 0, 0)
}
