import type { World } from '../world.ts'

// Old walls and new windows share one screen door, including in the second
// camera used by the wet road. No time-dependent noise or alpha sorting.
export const coverageMask = `
float belSample(){
  return fract(52.982 * fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
}
`
const blends = new WeakMap<World, { value: number }>()
export function facadeBlend(world: World) {
  let uniform = blends.get(world)
  if (!uniform) {
    uniform = { value: 0 }
    blends.set(world, uniform)
  }
  return uniform
}

// Load before the fade starts. The coarse facade is complete on both paths
// throughout the cache band, including the first frame after an unload.
export const fullDetail = 41
const streetOnly = 52
export const loadAt = streetOnly + 1
export const unloadAt = streetOnly + 20
export function showroomShare(distance: number) {
  const x = Math.max(0, Math.min(1, (streetOnly - distance) / (streetOnly - fullDetail)))
  return x * x * (3 - 2 * x)
}
