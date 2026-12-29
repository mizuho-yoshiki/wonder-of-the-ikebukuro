import { parkDate } from '../timetable.ts'
import type { Season } from '../calendar.ts'

// NOAA fractional year approximation. The representative park dates are
// all in 2026. Tokyo (JST) has no DST. +X east, -Z true north.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export function parkSun(season: Season, minute: number) {
  const md = parkDate(season)
  const days = (Date.UTC(2026, Math.floor(md / 100) - 1, md % 100) - Date.UTC(2026, 0, 1)) / 86400000
  const { sin, cos, PI } = Math
  const lat = (35.73009 * PI) / 180
  const gamma = ((2 * PI) / 365) * (days + minute / 1440 - 0.5)
  const equation =
    229.18 *
    (0.000075 +
      0.001868 * cos(gamma) -
      0.032077 * sin(gamma) -
      0.014615 * cos(2 * gamma) -
      0.040849 * sin(2 * gamma))
  const dec =
    0.006918 -
    0.399912 * cos(gamma) +
    0.070257 * sin(gamma) -
    0.006758 * cos(2 * gamma) +
    0.000907 * sin(2 * gamma) -
    0.002697 * cos(3 * gamma) +
    0.00148 * sin(3 * gamma)
  const hour = (((minute + equation + 4 * 139.70897 - 9 * 60) / 4 - 180) * PI) / 180
  const x = -cos(dec) * sin(hour)
  const z = sin(lat) * cos(dec) * cos(hour) - cos(lat) * sin(dec)
  const y = sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(hour)
  return { x, y, z }
}
