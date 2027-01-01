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
  if (name === 'kishino') return out.set(power(570, 1080, minute), 0.39, 0, 0)
  if (name === 'kaneko') return out.set(0.34 + 0.51 * power(480, 1260, minute), 0, 0, 0)
  if (name === 'sato') {
    // A break in the curry counter's service. The stair on the right
    // closes independently, even while the ramen counter is still lit.
    const curry = Math.max(power(720, 930, minute), power(1080, 0, minute))
    return out.set(curry, power(660, 180, minute), power(630, 1200, minute), 0.18)
  }
  if (name === 'kandaya') return out.set(power(1020, 1425, minute), 0.29, 0, 0)
  if (name === 'rikkyo') {
    // Clinic shutter, basement bar, Aitori shutter, takeout window.
    // Day care keeps the clinic open between weekday consultations.
    return out.set(
      power(600, 1170, minute),
      power(1050, 60, minute),
      power(1020, 1370, minute),
      power(960, 1410, minute),
    )
  }
  if (name === 'yajima') return out.set(power(1050, 1350, minute), 0.26, 0, 0)
  if (name === 'veloce') return out.set(0.31 + 0.54 * power(465, 1260, minute), 0, 0, 0)
  if (name === 'katsu') {
    // The dining room and vestibule keep site.hours in shopPhase.y (07–23).
    // x: LED through midnight. y: rental office. z: basement. w: vending machines.
    return out.set(power(420, 0, minute), power(600, 1080, minute), power(600, 0, minute), 1)
  }
  if (name === 'goko') {
    // Dental clinic, Yanagi Sushi, boxing gym, model railway shop.
    // Lighting hours are continuous through the clinic's midday break.
    return out.set(
      power(600, 1200, minute),
      power(1020, 1380, minute),
      power(720, 1320, minute),
      power(600, 1230, minute),
    )
  }
  if (name === 'milano') {
    const izakaya = power(960, 0, minute)
    const malatang = power(660, 1320, minute)
    return out.set(
      0.25 + 0.63 * Math.max(izakaya, malatang, power(900, 0, minute)),
      izakaya,
      malatang,
      0,
    )
  }
  if (name === 'arcade') {
    // Ikkenme opens in the morning. The dining room upstairs opens later.
    return out.set(power(960, 0, minute), 0.32 + 0.42 * power(480, 0, minute), 0, 0)
  }
  if (name === 'lanes') return out.set(power(1080, 480, minute), power(1050, 300, minute), 0, 0)
  if (name === 'bank') {
    // The consultation counter upstairs closes long before street level:
    // ATM (24 h), cafe and soba restaurant have separate entrances.
    return out.set(1, power(420, 1350, minute), power(660, 1410, minute), 0.46)
  }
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
