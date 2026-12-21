export const seasons = ['spring', 'summer', 'autumn', 'winter'] as const
export type Season = (typeof seasons)[number]
export type SeasonChoice = Season | 'local'
export const japanese = {
  local: '東京の今の季節',
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
}
export function tokyoSeason(now = new Date()): Season {
  const month = Number(
    new Intl.DateTimeFormat('en', { month: 'numeric', timeZone: 'Asia/Tokyo' }).format(now),
  )
  return seasons[Math.floor((month % 12) / 3 + 3) % 4]
}
export function seasonChoice(s: string | null): SeasonChoice {
  return seasons.find((v) => v === s) ?? 'local'
}
export const times = ['morning', 'day', 'dusk', 'night', 'rain'] as const
export type Weather = (typeof times)[number]
const step = 36
export function cycleAt(origin: Weather, elapsed: number) {
  const i = (times.indexOf(origin) + Math.floor(elapsed / step)) % times.length
  const t = Math.max(0, ((elapsed % step) - 24) / 12)
  const blend = t * t * (3 - 2 * t)
  return { from: times[i], to: times[(i + 1) % times.length], blend }
}
