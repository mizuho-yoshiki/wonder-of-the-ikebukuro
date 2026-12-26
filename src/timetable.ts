import { cycleAt, type SeasonChoice, type Weather } from './calendar.ts'

// Minutes after midnight. The same clock drives both shops and the park.
export const preset: Record<Weather, number> = {
  morning: 7 * 60 + 54,
  day: 12 * 60 + 4,
  dusk: 17 * 60 + 34,
  night: 19 * 60 + 44,
  rain: 21 * 60 + 15,
}
export function formatMinute(value: number) {
  const m = Math.floor(value) % 1440
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
}
export function readMinute(value: string | null) {
  if (!value || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(-2))
}
export function skyAt(m: number, rain = false): Weather {
  return m < 300 || m >= 1140
    ? rain
      ? 'rain'
      : 'night'
    : m < 570
      ? 'morning'
      : m < 1020
        ? 'day'
        : 'dusk'
}
export function clockAt(origin: Weather, elapsed: number) {
  const { from, to, blend } = cycleAt(origin, elapsed)
  const a = preset[from] + Math.min(24, elapsed % 36) * 0.68
  const b = preset[to] + (preset[to] < preset[from] ? 1440 : 0)
  return (a + (b - a) * blend) % 1440
}
// 2026 operating year from https://globalring-theatre.com/news/ (Apr 26,
// Aug 1 and Dec 6 announcements). This is a simulation, not a live feed.
export function parkDate(choice: SeasonChoice, now = new Date()) {
  if (choice !== 'local') return { spring: 515, summer: 818, autumn: 1015, winter: 115 }[choice]
  const jst = new Date(now.getTime() + 9 * 3600000)
  return (jst.getUTCMonth() + 1) * 100 + jst.getUTCDate()
}
export function fountainAt(date: number, m: number) {
  const winter = date < 428 || date >= 1208
  const summer = date >= 803 && date <= 930 && m >= 720 && m < 1020
  const active = !winter && m >= 480 && m < 1200 && (summer || m % 20 < 11)
  return { winter, summer, active }
}
export function fountainLabel(date: number, m: number) {
  const { winter, summer, active } = fountainAt(date, m)
  if (winter) return '冬季休止中（春の設定で運転）'
  if (summer) return '夏季の水盤演出中　17時まで'
  if (active) return '運転中　' + formatMinute(m - (m % 20) + 11) + ' まで'
  const next = m - (m % 20) + 20
  return '休止中　' + (next >= 1200 ? '翌朝 08:00' : formatMinute(Math.max(next, 480))) + ' から'
}
// Fictional tenant hours. A closing time before opening means next day.
export const hours: Record<string, [number, number]> = {
  cycles: [9, 20],
  taiyaki: [10, 20],
  film: [10, 19],
  tantan: [11, 1],
  capsule: [10, 22],
  barber: [10, 20],
  parlor: [9, 21],
  bouquet: [10, 20],
  tsukemen: [11, 2],
  guitar: [10, 20],
  skewers: [16, 1],
  wok: [11, 23],
  patisserie: [10, 20],
  pottery: [10, 19],
  pharmacy: [8, 22],
  // Ikebukuro west station branch, independent of the fictional pharmacy.
  matsukiyo: [0, 24],
  curry: [11, 22],
  // The two legacy bay IDs now form one convenience store.
  tea: [0, 24],
  sushi: [0, 24],
  produce: [8, 19],
  soba: [6, 23],
  cafe: [7, 22],
  desk: [9, 22],
  travel: [9, 19],
  game: [10, 24],
  glasses: [10, 21],
  mart: [0, 24],
  rice: [7, 18],
  flowers: [10, 20],
  izakaya: [16, 1],
  ramen: [11, 2],
  gyoza: [11, 23],
  charcoal: [17, 0],
  records: [9, 21],
  noodles: [11, 3],
  books: [10, 21],
  bakery: [7, 19],
  bottles: [11, 23],
  restaurant: [11, 22],
  shop: [10, 20],
}
export function trading(key: string, m: number) {
  const h = hours[key]
  if (!h) return true
  const [a, b] = h,
    t = m / 60
  return a < b ? t >= a && t < b : t >= a || t < b
}
