// A saved camera changes the viewpoint but keeps the location title and
// navigation of the selected retail stop or street. Never invent a default.
import assert from 'node:assert/strict'
import { nearby } from '../../src/shots.ts'
import { retailStop } from '../../src/shops/retailViews.ts'

export function guideTarget(place) {
  if (typeof place === 'string') {
    assert(
      nearby.some((s) => s.slug === place),
      'Unknown area in guide: ' + place,
    )
    return { spot: place }
  }
  const retail = place?.retail
  assert(typeof retail === 'string' && retailStop(retail), 'Missing or unknown shop in guide: ' + retail)
  return { retail }
}
