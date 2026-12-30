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
  if (name === 'bic') return out.set(power(660, 1200, minute), 0, 0, 0)
  if (name === 'azalea') {
    return out.set(0.23 + 0.67 * power(438, 1290, minute), power(660, 1200, minute), 0, 0)
  }
  if (name === 'tower') {
    const seijo = power(480, 1320, minute)
    return out.set(0.29 + 0.71 * power(420, 1380, minute), power(480, 1260, minute), seijo, 0)
  }
  // Physical retail runs all day. On a weekday 2F prescriptions end
  // at 21:00. The sign lighting is an estimate from these opening hours.
  if (name === 'wics') return out.set(0.42, power(1020, 1410, minute), power(600, 1260, minute), 0)
  if (name === 'center')
    return out.set(power(660, 1380, minute), power(600, 1140, minute), power(600, 1380, minute), 1)
  if (name === 'sugiyama')
    return out.set(0.29, power(960, 300, minute), power(660, 1320, minute), power(660, 1320, minute))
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
