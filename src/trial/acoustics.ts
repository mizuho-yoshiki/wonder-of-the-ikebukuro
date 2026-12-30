import { covered, floorHeight, inCafe } from '../district.ts'
import { polar } from '../cafeDeck.ts'
import { cafeDoorAngle, cafeEntry } from '../shops/openings.ts'

const [doorX, doorZ] = polar(cafeEntry.radius, cafeDoorAngle)
const toDoor = (x: number, z: number) => Math.hypot(doorX - x, doorZ - z)

export type Listener = { x: number; z: number; yaw: number; aperture: number }

// A single energy budget for sound transmitted through glass and the opening.
// The detour via the door costs more at the far window. At the open threshold
// the direct bearing takes over, avoiding a pan reversal as we cross the sill.
export function path(ear: Listener, sx: number, sz: number, height = 0) {
  const { x, z, yaw, aperture } = ear
  const dx = sx - x,
    dz = sz - z
  const dy = floorHeight(sx, sz, false) + height - floorHeight(x, z, false) - 1.61
  const distance = Math.hypot(dx, dz, dy)
  const pan = (u: number, v: number, d: number) =>
    Math.max(-0.88, Math.min(0.88, (u * Math.cos(yaw) + v * Math.sin(yaw)) / Math.max(1, d)))
  const direct = pan(dx, dz, distance)
  if (inCafe(x, z) === inCafe(sx, sz)) return { distance, pan: direct, gain: 1, cutoff: 18000 }
  const near = toDoor(x, z),
    far = toDoor(sx, sz)
  const detour = Math.max(0, near + far - Math.hypot(dx, dz))
  const opening = aperture * aperture * (3 - 2 * aperture)
  const through = opening / (1 + 0.19 * detour + 0.065 * Math.min(near, far))
  const direction = pan(doorX - x, doorZ - z, near)
  return {
    distance,
    pan: direct + (direction - direct) * opening * Math.min(1, near / cafeEntry.span),
    gain: 0.31 + 0.69 * through,
    cutoff: 870 + 14600 * through,
  }
}

// Follow the same deck edge and ramp as the avatar. The residual film on
// shoes quickly thins after coming inside, even while it still rains outside.
export function contact(x: number, z: number, wet: number) {
  if (inCafe(x, z)) return { floor: 'oak', water: wet * 0.28 * Math.exp(-toDoor(x, z) / 2) } as const
  const deck = x > 12 && x < 19 && floorHeight(x, z, false) > 0
  return {
    floor: deck ? 'timber' : 'stone',
    water: wet * (covered(x, z) ? 0.24 : deck ? 0.77 : 1),
  } as const
}
