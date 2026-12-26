// Ease into a walk in about half a second. Braking is faster than setting
// off, especially when giving way. Bound each step even on a slow phone.
export function walkSpeed(speed: number, target: number, dt: number) {
  const change = target - speed
  const rate = change > 0 ? 2.28 : 4.2
  return speed + Math.sign(change) * Math.min(rate * dt, Math.abs(change) * (1 - Math.exp(-dt * 8)))
}

export const turnAngle = (v: number) => Math.atan2(Math.sin(v), Math.cos(v))
// Guide the gaze into a turn before the shoulders and hips have followed.
export function lookAhead(current: number, angle: number, dt: number) {
  const target = Math.max(-1, Math.min(1, turnAngle(angle) * 1.45))
  return current + (target - current) * (1 - Math.exp(-dt * 7))
}
