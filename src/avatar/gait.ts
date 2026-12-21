// One cycle goes from right heel strike to the next right heel strike.
// Coordinates are in the traveler's frame, facing -Z. The samples follow the
// ankle, not the end of the leg. The toe pivots down just before it takes off.
const walk = {
  z: [
    -0.34, -0.268, -0.17, -0.072, 0.026, 0.124, 0.222, 0.297, 0.348, 0.373, 0.355, 0.246, 0.098, -0.075,
    -0.234, -0.334,
  ],
  lift: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.026, 0.046, 0.04, 0.018, 0.014, 0.012],
  pitch: [
    0.225, 0.06, 0, 0, 0, -0.024, -0.092, -0.198, -0.372, -0.78, -0.985, -0.83, -0.489, -0.18, 0.06,
    0.202,
  ],
}
const run = {
  z: [
    -0.288, -0.13, 0.05, 0.23, 0.365, 0.469, 0.545, 0.574, 0.53, 0.435, 0.284, 0.117, -0.062, -0.23,
    -0.324, -0.348,
  ],
  lift: [0, 0, 0, 0, 0, 0.05, 0.147, 0.252, 0.331, 0.355, 0.303, 0.218, 0.15, 0.099, 0.075, 0.054],
  pitch: [
    0.09, 0, 0, -0.18, -0.51, -0.929, -1.21, -1.375, -1.46, -1.412, -1.16, -0.88, -0.503, -0.21, -0.05,
    0.066,
  ],
}
function curve(track: number[], i: number, f: number) {
  const a = track[(i + 15) & 15],
    b = track[i],
    c = track[(i + 1) & 15],
    d = track[(i + 2) & 15]
  return b + f * 0.5 * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
}
function blend(a: number, b: number, t: number) {
  return a + t * (b - a)
}

const thigh = 0.421,
  shin = 0.388,
  length = thigh + shin - 0.001,
  sole = 0.1145
// Reuse both leg solutions. Solve the common hip height before either leg, so
// extending the trailing leg never yanks the planted foot out of the ground.
export function ankle() {
  let z = 0,
    y = 0,
    pitch = 0
  return {
    thigh: 0,
    knee: 0,
    ankle: 0,
    track(stride: number, sign: number, power: number, sprint: number, slope = 0, grade = 0) {
      const step = stride * (8 / Math.PI) + (sign > 0 ? 0 : 8)
      const base = Math.floor(step),
        i = base & 15,
        f = step - base
      z = blend(-0.013 - sign * 0.065, blend(curve(walk.z, i, f), curve(run.z, i, f), sprint), power)
      pitch = power * blend(curve(walk.pitch, i, f), curve(run.pitch, i, f), sprint)
      const lift = power * Math.max(0, blend(curve(walk.lift, i, f), curve(run.lift, i, f), sprint))
      y = sole * Math.cos(pitch) + (pitch > 0 ? 0.094 : -0.187) * Math.sin(pitch) + lift
      if (grade > 0) {
        // Shorter steps. Account for the height under each shoe before
        // solving the knees, with extra clearance during the swing phase.
        z *= 1 - grade
        y += slope * z + grade * (2.19 * lift - 0.113)
      }
      return y + Math.sqrt(length * length - z * z)
    },
    solve(hip: number) {
      const dy = hip - y
      const k = Math.acos(
        Math.max(-1, Math.min(1, (dy * dy + z * z - thigh * thigh - shin * shin) / (2 * thigh * shin))),
      )
      this.thigh = Math.atan2(-z, dy) + Math.atan2(shin * Math.sin(k), thigh + shin * Math.cos(k))
      this.knee = -k
      this.ankle = pitch - this.thigh + k
    },
  }
}
