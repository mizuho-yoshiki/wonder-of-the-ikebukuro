// Fictional performances. Keep the doors, poster and the park on the same
// game clock, including times chosen manually and the accelerated day.
export const shows = [
  { start: 14 * 60, end: 16 * 60 },
  { start: 19 * 60, end: 21 * 60 },
]
export type Flow = 'arriving' | 'leaving'
export function playbill(minute: number) {
  const show = minute < shows[0].end + 30 ? shows[0] : shows[1]
  const { start, end } = show
  const closed = minute < 540 || minute >= 1320
  const flow: Flow | undefined =
    minute >= start - 40 && minute < start
      ? 'arriving'
      : minute >= end && minute < end + 30
        ? 'leaving'
        : undefined
  const label = closed
    ? '閉館中'
    : flow === 'arriving'
      ? 'まもなく開演'
      : minute < start
        ? '本日の公演'
        : minute < end
          ? '上演中'
          : '終演'
  return { start, end, label, flow }
}
