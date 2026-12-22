import type { Point } from '../bounds.ts'

// PLATEAU 13116 LOD2 data414, fb241b42. The station and Metropolitan
// Plaza share a single footprint. Slice the southern end separately so
// that the office roofs cannot turn the entire station into a tower.
type Surface = {
  wall: (
    a: Point,
    b: Point,
    lo: number,
    hi: number,
    region?: [number, number, number, number],
    tint?: number,
    shade?: number,
  ) => void
  cap: (p: Point[], y: number, tint: number) => void
}
const south: Point[] = [
  [50.63, 171.4],
  [51.82, 168.48],
  [54.79, 169.7],
  [55.89, 167],
  [58.66, 168.13],
]
const east: Point[] = [
  [59.75, 165.45],
  [70.89, 170],
  [72.01, 167.26],
  [74.76, 168.38],
  [75.93, 165.51],
  [78.86, 166.71],
  [97.67, 121.12],
  [85.25, 116.06],
  [84.17, 118.7],
  [81.27, 117.52],
  [80.2, 120.14],
  [77.38, 118.99],
]
const middle: Point[] = [
  [76.24, 121.77],
  [65.22, 117.28],
  [64.09, 120.06],
  [61.21, 118.89],
  [60.04, 121.77],
  [57.22, 120.62],
]
// Three nested sections at heights of 61, 85 and 88 m. Omit the enclosed
// light well and roof service units hidden behind the street-facing parapets.
export const plazaTiers: { top: number; outline: Point[] }[] = [
  {
    top: 82.97,
    outline: [
      [30.98, 171.93],
      [31.71, 170.13],
      [34.63, 171.33],
      [35.83, 168.38],
      [38.6, 169.5],
      [39.66, 166.94],
      ...south,
      ...east,
      ...middle,
      [56.19, 123.14],
      [45.04, 118.59],
      [43.89, 121.42],
      [41.22, 120.33],
      [40.12, 123.03],
      [36.98, 121.75],
      [18.58, 166.87],
    ],
  },
  {
    top: 86.56,
    outline: [
      ...south,
      ...east,
      ...middle,
      [52.24, 132.82],
      [67.16, 138.9],
      [62.68, 149.9],
      [58.67, 151.45],
      [46.49, 146.48],
      [38.4, 166.44],
    ],
  },
  { top: 90.59, outline: [...south, ...east, [62.64, 155.12], [45.8, 148.25], [38.4, 166.44]] },
  { top: 98.49, outline: [...south, [63.78, 155.59], [45.8, 148.25], [38.4, 166.44]] },
]

// Reserved horizontal band on the shared building atlas. Eight panes
// repeat in pairs on the folded glass corners seen in Toshima photo 045.
export function skyWindows(
  rect: (x: number, y: number, w: number, h: number, c: string, lit?: string) => void,
) {
  for (let k = 0; k < 2; k++) {
    const u = 988 + 320 * k
    rect(u, 1990, 320, 54, '#a5b6c4')
    for (let i = 0; i < 8; i++) {
      const x = u + i * 40
      const blue = ['#304d68', '#4a6684', '#577591', '#436381'][(i * 3 + k + (i >> 1)) % 4]
      rect(x, 1992, 40, 49, '#253a55')
      rect(x + 1, 1995, 38, 30, blue, (i * 5 + k * 2) % 7 < 2 ? '#8f876e' : '#0b1828')
      rect(x + 1, 1994, 38, 3, '#768ca4')
      rect(x + 1, 2024, 38, 3, '#637e97')
      rect(x + 1, 2028, 38, 11, '#395571')
    }
  }
}
function panels(out: Surface, a: Point, b: Point, lo: number, hi: number, rows: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const n = Math.ceil(len / 13)
  const panes = Math.min(8, Math.max(1, Math.round(len / n / 1.52)))
  const at = (j: number): Point => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]
  const shaded = b[0] > a[0] || b[1] > a[1]
  for (let j = 0; j < n; j++)
    for (let r = 0; r < rows; r++) {
      const y = lo + ((hi - lo) * r) / rows
      const top = lo + ((hi - lo) * (r + 1)) / rows
      // Break up identical reflection bands without adding atlas space or draw calls.
      const variation = Math.abs(13 * j + 7 * r + Math.round(a[0] * 3))
      const tints = shaded ? [0xb4c8e6, 0xa4bfd4, 0xb4c6df] : [0xffffff, 0xe5edf5, 0xf4f6ff]
      out.wall(
        at(j),
        at(j + 1),
        y,
        top,
        [
          988 + 320 * (Math.floor(variation / 3) % 2) + 40 * (variation % (9 - panes)),
          1990,
          40 * panes,
          54,
        ],
        tints[variation % 3],
        0.79 + 0.022 * (variation % 5),
      )
    }
}
// From the clock the zigzag sides flank a pale solid wall. Preserve the
// model's street edge and its existing collision shape throughout.
function plazaFront(out: Surface, a: Point, b: Point, top: number) {
  const low = 2.95
  out.wall(a, b, -0.08, low, undefined, 0x817e81, 0.55)
  if (a[0] === 61.73 && b[0] === 41.61) {
    for (let i = 0; i < 9; i++) {
      const y = low + ((top - low) * i) / 9
      const end = low + ((top - low) * (i + 1)) / 9
      out.wall(a, b, y, end - 1.32, undefined, 0xdddade, 0.88)
      out.wall(a, b, end - 1.32, end, undefined, 0xbcb9be, 0.82)
    }
  } else {
    panels(out, a, b, low, top, 10)
  }
}
export function plazaSkyline(out: Surface, p: Point[], base: number) {
  const from = p.findIndex(([x, z]) => x === 90.96 && z === 78.08)
  const to = p.findIndex(([x, z]) => x === 3.29 && z === 138.14)
  if (from < 0 || to < 0) return
  const rim = [...p.slice(from), ...p.slice(0, to + 1)]
  const roof: Point[] = [
    ...rim,
    [10.28, 163.49],
    [30.98, 171.93],
    [75.73, 190.19],
    [109.92, 114.41],
  ]
  const top = 39.63
  out.cap(roof, top, 0x8c929b)
  for (let i = 0; i < roof.length; i++) {
    const a = roof[i],
      b = roof[(i + 1) % roof.length]
    if (i < rim.length - 1) {
      plazaFront(out, a, b, top - 0.58)
      out.wall(a, b, top - 0.58, top - 0.19, undefined, 0x495466, 0.76)
      out.wall(a, b, top - 0.19, top, undefined, 0xe0e3e5, 0.9)
    } else out.wall(a, b, base, top, undefined, 0x687081)
  }
  function band(p: Point[], from: number, to: number, rows = 0) {
    out.cap(p, to, 0x858d96)
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length]
      if (rows) panels(out, a, b, from, to, rows)
      else out.wall(a, b, from, to, undefined, 0xc7c9cd, 0.75)
    }
  }
  // The light-coloured stair core projects just above the blue podium.
  band(
    [
      [40.03, 92.47],
      [53.48, 94.48],
      [57.19, 84.68],
      [44.74, 79.86],
    ],
    top,
    46.32,
  )
  band(
    [
      [68.93, 100.84],
      [91.12, 110.16],
      [102.33, 82.39],
      [82.42, 75.56],
    ],
    top,
    42.4,
  )
  let floor = top
  for (const { outline, top } of plazaTiers) {
    band(outline, floor, top, Math.round((top - floor) / 3.9))
    floor = top
  }
  band(
    [
      [78.82, 151.5],
      [87.26, 131.4],
      [84.56, 130.26],
      [76.11, 150.36],
    ],
    90.59,
    94.14,
  )
  // 105.11 m is only a small rooftop projection above the 98.49 m core.
  band(
    [
      [49.63, 162.9],
      [51.48, 163.56],
      [52.13, 161.94],
      [50.16, 161.2],
    ],
    floor,
    105.11,
  )
  return new Set(rim.slice(0, -1))
}
