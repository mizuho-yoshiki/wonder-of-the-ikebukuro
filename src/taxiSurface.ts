import type { Point } from './bounds.ts'
import type { Batch } from './shops/mesh.ts'

// taxi24, looking north. The gutter falls with the long, slightly skewed
// run of kerbstones. Grate spacing and the extent of the saw cuts are estimates.
export const taxiKerb = [1, 25.42, 19.72, 25.09] as const
const [start, lip, end, tip] = taxiKerb
const slope = (tip - lip) / (end - start)
export const drainD = (u: number) => lip + (u - start) * slope + 0.296
const yaw = Math.atan(-slope)
export const grates = [3.14, 10.34, 17.54]

// Local road metres. Lay the resurfaced areas first so the bay markings
// and the red loading zone always remain on top of the asphalt.
export const repairs: Point[][] = [
  [
    [1.8, 26.87],
    [1.84, 26.23],
    [4.27, 26.17],
    [4.21, 26.88],
    [3.92, 26.86],
    [3.9, 26.94],
  ],
  [
    [9.55, 25.83],
    [11.27, 25.81],
    [11.33, 27.64],
    [10.12, 27.65],
    [10.1, 27.36],
    [9.57, 27.33],
  ],
]
// Short, irregular edges in metres. Do not jitter independently on each
// canvas or the cut will move as the map resolution changes.
export function cutEdge(shape: Point[]): Point[] {
  const outline: Point[] = []
  for (const [i, [x, z]] of shape.entries()) {
    const [a, b] = shape[(i + 1) % shape.length]
    const n = Math.ceil(Math.hypot(a - x, b - z) / 0.105)
    for (let j = 0; j < n; j++) {
      const t = j / n
      const jitter = j ? Math.sin(86.31 * x + j * 9.1 + z) * 0.028 : 0
      outline.push([x + (a - x) * t + jitter, z + (b - z) * t - jitter])
    }
  }
  return outline
}

export function taxiApron(p: CanvasRenderingContext2D) {
  for (const [i, shape] of repairs.entries()) {
    p.beginPath()
    for (const [x, y] of cutEdge(shape)) p.lineTo(x, y)
    p.closePath()
    p.fillStyle = i ? '#4a4b4e' : '#605f60'
    p.fill()
    p.lineWidth = 0.092
    p.strokeStyle = '#39383651'
    p.stroke()
    p.lineWidth = 0.031
    p.strokeStyle = '#353437dc'
    p.stroke()
  }
  const channel = (offset: number, width: number, color: string) => {
    p.beginPath()
    p.moveTo(start, drainD(start) + offset)
    p.lineTo(end, drainD(end) + offset)
    p.strokeStyle = color
    p.lineWidth = width
    p.stroke()
  }
  channel(0, 0.385, '#88837d')
  channel(-0.15, 0.096, '#5d5853')
  channel(0.185, 0.043, '#373739')
  for (let u = start + 0.3; u < end; u += 1.2) {
    p.beginPath()
    p.moveTo(u, drainD(u) - 0.16)
    p.lineTo(u, drainD(u) + 0.18)
    p.lineWidth = 0.021
    p.strokeStyle = '#534e48'
    p.stroke()
  }
}

// Flush slotted covers in the existing rotary mesh. No collision or extra
// transparent surfaces over the reflected road.
export function taxiGrates(batch: Batch) {
  for (const u of grates) {
    const bar = (color: number, offset: number, top: number, width: number, depth: number) =>
      batch.box(color, u + offset, top - 0.004, drainD(u + offset), width, 0.008, depth, 0, yaw)
    bar(0x555353, 0, 0.009, 0.69, 0.332)
    bar(0x232429, 0, 0.013, 0.615, 0.276)
    const count = batch.mobile ? 10 : 15
    for (let j = 0; j < count; j++)
      bar(0x828185, 0.61 * ((j + 0.5) / count - 0.5), 0.019, 0.246 / count, 0.284)
    bar(0x747477, 0, 0.022, 0.627, 0.019)
  }
}
