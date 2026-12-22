import type { Bounds, Point } from './bounds.ts'

// Theatre coordinates in metres. +u and +v run SSW and WNW along
// the two glazing lines. The public doors are centred at 4.77 on each.
// Conservative prefilter for the entire theatre, including the eastern deck.
export const theatreEast = -35
export const vestibule = 1.2,
  porchEnd = 7.96
export const pier = 10.45
export const pierInset = 1.31
export const pierRadius = 1.03
export const courtCentre = 4.1
export const pitch = 3.23
export const playbills = Array.from({ length: 4 }, (_, i) => {
  const a = 0.48 - 0.095 * i
  const r = pitch * 4
  return { u: courtCentre - r * Math.sin(a), v: courtCentre + r * Math.cos(a), a }
})
// The low curved wall is a separate PLATEAU feature, 77aafc1c.
// Retain its surveyed arc, return the two ends to the recessed facade.
export const drum: Point[] = [
  [3.17, 23.16],
  [-0.04, 23.16],
  [-1.57, 23.67],
  [-2.99, 24.97],
  [-3.56, 26.15],
  [-3.86, 27.58],
  [-3.77, 29.3],
  [-3.42, 30.14],
  [-2.94, 30.9],
  [-1.96, 31.83],
  [-0.04, 32.79],
  [3.17, 32.79],
]
export const hedges = [{ u: 36.96, v: -2.58, length: 1.42, width: 8.5 }]
export function courtBounds(w: Bounds, hall: (u: number, v: number) => Point, angle: number) {
  w.disc(...hall(pier, pierInset), pierRadius)
  w.disc(...hall(pierInset, pier), pierRadius)
  for (const { u, v, a } of playbills) w.box(...hall(u, v), 1.1, 0.24, angle - a)
  w.polygon(drum.map(([u, v]) => hall(u, v)))
  for (const { u, v, length, width } of hedges) w.box(...hall(u, v), width, length, angle)
  w.box(...hall(25.72, 2.79), 16, 0.62, angle)
  w.box(...hall(2.79, 19.8), 0.62, 6.1, angle)
}

// Outside the glass hall. The west roof is open at street level.
// The irregular canopy on the east has two narrower returns.
export const eastCovers: [number, number, number, number][] = [
  [42.4, 48.9, -18.4, -4.2],
  [48.9, 57.6, -11, -6.5],
  [33, 42.4, -18.6, -13.9],
]
export const sideCovers = [[12.4, 25.2, 46.3, 55], ...eastCovers, [57.6, 78.6, -11.07, -7.06]]
export function theatreCover(u: number, v: number) {
  return (
    (u >= 0 && u < 41.5 && v >= 0 && v < 41.5) ||
    sideCovers.some(([u0, u1, v0, v1]) => u >= u0 && u <= u1 && v >= v0 && v <= v1)
  )
}

// Match the canopy planes rather than suppressing rain high above them.
// The west glass falls towards the street. The return on the east is a stair.
export const canopyRain = sideCovers
  .map(([a, b, c, d], i) => {
    const top =
      i === 0
        ? '(12.39-.65125*(local.y-47.))'
        : i === 3
          ? '(3.62+max(0.,local.x-35.85)*(local.y< -16.25?.444:-.467))'
          : '6.53'
    return (
      '(local.x>=' +
      a.toFixed(3) +
      '&&local.x<=' +
      b.toFixed(3) +
      '&&local.y>=' +
      c.toFixed(3) +
      '&&local.y<=' +
      d.toFixed(3) +
      '&&world.y<' +
      top +
      ')'
    )
  })
  .join('||')
