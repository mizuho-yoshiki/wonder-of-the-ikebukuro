// The west landing is visible in the two November 2025 street views.
// Its height and the side runs of the ramp are estimated, in hall metres.
export const westSteps = {
  left: 13.4,
  right: 24.2,
  run: 6.55,
  edge: 48.36,
  tread: 0.35,
  riser: 0.13,
  count: 3,
}
export function westFloor(u: number, v: number) {
  const { left, right, run, edge, tread, riser, count } = westSteps
  // Follow tread centres. Smoothing through the leading edges alone
  // would bury feet by a full riser just above each nosing.
  const start = edge + tread / 2
  if (v < 46.3 || u < left - run || u > right + run || v >= start + tread * count) return 0
  if (u >= left && u <= right) return riser * (count - Math.max(0, (v - start) / tread))
  if (v > edge) return 0
  return riser * count * (1 - Math.max(left - u, u - right) / run)
}
