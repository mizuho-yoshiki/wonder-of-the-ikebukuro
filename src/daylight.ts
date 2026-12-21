import { inTravel, inRoastery } from './west.ts'
import { hours, trading } from './timetable.ts'
import { inCafe, inHall } from './district.ts'
import { insideGame } from './nishiike.ts'
export const ramp = (x: number, a: number, b: number) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export const shiftSeconds = 12
export class BusinessDay {
  private progress: Record<string, number> = {}
  private advance = 0
  private keys = Object.keys(hours)
  step(minute: number, dt: number) {
    this.advance = dt / shiftSeconds
    for (const k of this.keys) {
      const to = Number(trading(k, minute)),
        from = this.progress[k] ?? to
      this.progress[k] =
        from + Math.sign(to - from) * Math.min(Math.abs(to - from), dt / shiftSeconds)
    }
  }
  holdForArrival(key: string) {
    // The employee must reach the door before the shutter is raised.
    this.progress[key] = Math.max(0, this.progress[key] - this.advance)
  }
  replay(k: string, opening: boolean) {
    this.progress[k] = opening ? 0 : 1
  }
  phase(k: string) {
    return this.progress[k] ?? 1
  }
  light(k: string) {
    return ramp(this.phase(k), 0.78, 0.975)
  }
  shutter(k: string) {
    return 1 - ramp(this.phase(k), 0.018, 0.37)
  }
}
export type Facility = 'desk' | 'cafe'
export const facilities: Facility[] = ['desk', 'cafe']
export const inside = (k: Facility, x: number, z: number) =>
  k === 'desk' ? inHall(x, z, 3.1) : inCafe(x, z)
export function closedEntry(minute: number, x: number, z: number, nx: number, nz: number) {
  if (!trading('game', minute) && !insideGame(x, z) && insideGame(nx, nz)) return 'game'
  if (!trading('travel', minute) && !inTravel(x, z) && inTravel(nx, nz)) return 'travel'
  if (!trading('cafe', minute) && !inRoastery(x, z) && inRoastery(nx, nz)) return 'cafe'
  return facilities.find((k) => !trading(k, minute) && !inside(k, x, z) && inside(k, nx, nz))
}
export const closedText = {
  game: 'タイトーステーションは営業時間外です　10時〜24時',
  travel: 'びゅうプラザは営業終了です　9時〜19時',
  desk: '東京芸術劇場は閉館中です　9時〜22時',
  cafe: 'カフェは閉店中です　7時〜22時',
}
