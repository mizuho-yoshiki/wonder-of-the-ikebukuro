// Compare repeated guided visits on one device at one output size. Cold / warm
// sessions, software rendering and subjective ratings must never be pooled.
function median(values) {
  const a = values.slice().sort((a, b) => a - b)
  const j = Math.floor(a.length / 2)
  return a.length % 2 ? a[j] : (a[j - 1] + a[j]) / 2
}
function centre(values) {
  const mid = median(values)
  return { mid, mad: median(values.map((v) => Math.abs(v - mid))) }
}
export function trialCost(a, b) {
  if (a.length < 5 || b.length < 3) return { result: 'incomplete' }
  if (
    new Set([...a, ...b].map((q) => q.buffer)).size !== 1 ||
    [...a, ...b].some(
      (q) =>
        !q.buffer ||
        q.truncated ||
        q.resized ||
        q.mixed ||
        q.audio?.interrupted ||
        !q.events?.leave ||
        !q.events?.['walk/end'] ||
        q.simSeconds < 70,
    )
  )
    return { result: 'invalid' }
  const checks = {}
  for (const key of ['p95', 'slowPerMinute', 'readyMs']) {
    if ([...a, ...b].some((s) => !Number.isFinite(s[key]))) return { result: 'invalid' }
    const base = centre(a.map((q) => q[key])),
      candidate = centre(b.map((q) => q[key]))
    const delta = candidate.mid - base.mid
    const width = 2 * Math.max(base.mad, candidate.mad)
    const limit = key === 'p95' ? base.mid * 0.1 : key === 'readyMs' ? 500 : 2
    const tooMuch = (n) => (key === 'slowPerMinute' ? n >= limit : n > limit)
    checks[key] = {
      base,
      candidate,
      delta,
      width,
      limit,
      result: tooMuch(delta - width) ? 'hold' : tooMuch(delta + width) ? 'repeat' : 'within',
    }
  }
  const verdicts = Object.values(checks).map((s) => s.result)
  const result = verdicts.includes('hold')
    ? 'hold'
    : verdicts.includes('repeat')
      ? a.length >= 7 && b.length >= 5
        ? 'hold'
        : 'repeat'
      : 'within'
  return { result, checks }
}
