import type { Bounds, Point } from './bounds.ts'
import { avenueStairs, type AvenueStair } from './avenuePlan.ts'

// Local x goes right across the head, d follows the descent. The south
// sides of 11 & 12 are the back of the shelter. The lamp is in front of
// 10 on the kerb side of the warning strip (shop side remains clear).
export function hopeFixture(a: AvenueStair) {
  switch (a.code) {
    case '10':
      return { type: 'lamp', x: 1.425, d: -0.694, w: 1.058, l: 1.183, turn: 0 } as const
    case '11':
      return { type: 'phones', x: 0.124, d: a.run + 0.843, w: 2.248, l: 1.089, turn: Math.PI } as const
    case '12':
      return { type: 'owl', x: -0.233, d: a.run + 0.958, w: 2.346, l: 1.631, turn: Math.PI } as const
  }
}
export function hopeBounds(w: Bounds, a: AvenueStair) {
  const area = hopeFixture(a)
  if (area) w.box(...a.at(area.x, area.d), area.w, area.l, a.yaw)
}

// Brick ribbons run along the shops, with a return across the width of
// the footway at the entrances. Stay within the mapped kerb and frontage.
const [ten, eleven, twelve] = avenueStairs.slice(2)
export const hopePaving: { path: Point[]; width: number }[] = [
  {
    path: [
      ten.at(-6.735, -0.491),
      ten.at(-6.735, 10.67),
      eleven.at(6.685, 10.881),
      eleven.at(6.526, 1.026),
      twelve.at(5.811, 10.01),
      twelve.at(5.811, -0.85),
    ],
    width: 0.48,
  },
  { path: [ten.at(-6.735, -0.491), ten.at(-1.91, -0.491)], width: 0.464 },
  { path: [eleven.at(6.525, 1.026), eleven.at(1.837, 1.026)], width: 0.423 },
  { path: [twelve.at(5.81, 10.01), twelve.at(1.477, 10.01)], width: 0.414 },
]
