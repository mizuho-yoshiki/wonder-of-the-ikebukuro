// Widths are independent of stature. The same resident keeps their shape
// when their clothes change. Values refer to the neutral 1.74 m rig.
const builds = [
  // height, shoulder joint distance/2, torso, hips, depth, arm, stoop
  [1.02, 0.206, 0.79, 0.86, 0.9, 0.97, 0.014],
  [0.934, 0.181, 0.692, 0.856, 0.79, 0.85, 0.01],
  [1.041, 0.198, 0.762, 0.79, 0.804, 0.86, 0.024],
  [0.923, 0.183, 0.795, 0.949, 1.06, 0.98, 0.079],
  [0.965, 0.19, 0.74, 0.92, 0.91, 0.92, 0.028],
  [1.075, 0.211, 0.84, 0.91, 1.01, 1.04, 0.016],
  [0.91, 0.176, 0.661, 0.791, 0.747, 0.827, 0.046],
  [0.994, 0.204, 0.859, 1.006, 1.12, 1.065, 0.037],
  [0.982, 0.18, 0.687, 0.884, 0.841, 0.88, 0.011],
  [1, 0.19, 0.774, 0.822, 0.938, 0.941, 0.054],
  [0.956, 0.197, 0.835, 0.943, 1.08, 1.01, 0.03],
  [1.012, 0.193, 0.703, 0.804, 0.783, 0.865, 0],
]
export function physique(id: number, face: number, hero = false) {
  const older = [3, 6, 11, 15].includes(face)
  const [h, joint, torso, hips, depth, arm, bend] =
    builds[hero ? 0 : (id * 7 + face * 3) % builds.length]
  // Stature, shoulder slope and build vary independently. Restrict this
  // variation to a few cm to preserve rail, counter and seat clearances.
  const spread = hero ? 0 : Math.sin(0.918 * id + 1.417 * face)
  const stance = hero ? 0 : Math.cos(5.631 * id - face * 0.43)
  return {
    height: hero ? 1 : h + 0.013 * stance,
    joint: joint + 0.004 * spread,
    torso: torso + 0.027 * spread,
    hips: hips + 0.028 * stance,
    depth: depth - 0.034 * stance,
    arm: arm + 0.028 * spread,
    bend: older ? Math.max(0.069, bend) : bend,
  }
}
