// East pedestrian apron under the covered return. Only the four short
// approach steps are walkable. The upper flights and service door are closed.
export const apron = {
  north: 42.56,
  south: 48.55,
  toe: -19.26,
  top: -17.94,
  door: -4.29,
  level: 0.56,
  count: 4,
}

// The street falls towards the south but the landing is level. Smooth the
// eye path over the steps. The side railings prevent entering from below.
export function eastRise(u: number, v: number, ground: number) {
  const { north, south, toe, top, door, level } = apron
  if (u < north || u > south || v < toe || v > door) return 0
  return (level - ground) * Math.min(1, (v - toe) / (top - toe))
}
