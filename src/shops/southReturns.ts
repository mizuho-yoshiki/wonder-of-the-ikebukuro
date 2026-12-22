import type { Point } from '../bounds.ts'

type Region = [number, number, number, number]
type Tier = { p: Point[]; top: number; rows: number }
type Edge = {
  len: number
  at: (u: number, depth?: number) => Point
  block: (
    u: number,
    y: number,
    w: number,
    h: number,
    d: number,
    depth: number,
    c: number,
    uv?: Region,
  ) => void
}
type Surface = {
  wall: (a: Point, b: Point, y: number, top: number, uv?: Region, color?: number, shade?: number) => void
  cap: (p: Point[], y: number, color: number) => void
}
const tower = '24c06550',
  corner = '33ee260d',
  terraces = '418d6d1d'

// PLATEAU 豊島区 2025 LOD2 data414. Approximate horizontal sections in the
// same local frame as city.json. Keep the measured street line for collisions.
// Omit sub-metre roof notches and reduce the rooftop plant to its main shaft.
export function southTiers(id: string, p: Point[], h: number): Tier[] | undefined {
  if (id === corner)
    return [
      { p, top: 4.91, rows: 0 },
      { p: [[44.19, 52.09], p[4], p[5], p[6], p[0], [43.01, 40.34]], top: h, rows: 1 },
    ]
  if (id === tower) {
    const back: Point[] = [
      [84.89, 40.05],
      [84.15, 31.71],
      [73.87, 32.74],
      [73.29, 26.62],
      p[6],
      p[0],
      p[1],
    ]
    return [
      { p, top: 15.12, rows: 3 },
      { p: [p[2], [73.14, 47.49], [74.02, 46.21], [73.56, 41.04], ...back], top: 36.69, rows: 6 },
      { p: [[47.82, 49.62], [74.02, 46.21], [73.56, 41.04], ...back], top: 40.91, rows: 1 },
      {
        p: [
          [53.63, 46.31],
          [55.26, 46.16],
          [55.16, 45.06],
          [53.53, 45.2],
        ],
        top: h,
        rows: 0,
      },
    ]
  }
  if (id === terraces) {
    const end: Point = [44.11, 79.34]
    return [
      { p, top: 7.92, rows: 1 },
      {
        p: [
          ...p.slice(0, 15),
          [93.11, 72.58],
          [61.89, 59.71],
          [60.73, 62.53],
          [57.9, 61.36],
          [56.73, 64.15],
          [53.9, 62.98],
          [52.8, 65.63],
          [50.08, 64.51],
          end,
        ],
        top: 10.02,
        rows: 1,
      },
      {
        p: [
          ...p.slice(0, 15),
          [91.98, 75.4],
          [60.73, 62.53],
          [59.57, 65.32],
          [56.73, 64.15],
          [55.63, 66.8],
          [52.8, 65.63],
          [51.62, 68.5],
          [48.92, 67.39],
          end,
        ],
        top: 12.66,
        rows: 1,
      },
      {
        p: [
          ...p.slice(0, 12),
          [84.27, 75.48],
          [59.57, 65.32],
          [58.48, 67.97],
          [55.63, 66.8],
          [54.45, 69.67],
          [51.37, 68.4],
          [50.22, 71.19],
          [47.79, 70.19],
          end,
        ],
        top: 14.56,
        rows: 1,
      },
      {
        p: [
          ...p.slice(0, 10),
          [81.59, 77.43],
          [58.48, 67.97],
          [57.3, 70.85],
          [54.45, 69.67],
          [53.29, 72.46],
          [50.22, 71.19],
          [49.15, 73.8],
          [46.75, 72.79],
          end,
        ],
        top: 16.5,
        rows: 1,
      },
      {
        p: [
          ...p.slice(0, 8),
          [77.61, 79.2],
          [57.3, 70.85],
          [56.15, 73.64],
          [52.79, 72.26],
          [51.72, 74.87],
          [49.15, 73.8],
          [47.95, 76.66],
          [45.58, 75.69],
          end,
        ],
        top: 18.87,
        rows: 1,
      },
      {
        p: [
          ...p.slice(0, 6),
          [73.59, 80.81],
          [56.15, 73.64],
          [55.05, 76.31],
          [52.49, 75.25],
          [51.33, 78.06],
          [47.95, 76.66],
          [46.47, 80.25],
        ],
        top: h,
        rows: 1,
      },
    ]
  }
}

export function southUpper(
  id: string,
  tiers: Tier[],
  base: number,
  out: Surface,
  edge: (a: Point, b: Point) => Edge,
) {
  let bottom = base
  for (const { p, top, rows } of tiers) {
    if (id === corner && bottom === base) out.cap(tiers[1].p, top, 0x2e2e36)
    else out.cap(p, top, 0x858485)
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length]
      const { len, at, block } = edge(a, b)
      // Toshima album 045: horizontal slots around the dark north return,
      // blue-grey panels over the solid base and a vertical strip of lights.
      const west = id === tower && a[0] === 46.34 && b[0] < 49
      // The lower projecting tier is a glass canopy. Its three open
      // edges are built with the shop below; the upper wall sits back.
      if (id === corner && bottom === base && [1, 2, 3].includes(i)) continue
      if (id === tower && i === 2 && bottom === base) {
        out.wall(a, b, bottom, top, undefined, 0x22232d, 0.82)
        for (let j = 1; j < 28; j++) {
          const x = (len * j) / 28
          block(x, bottom, 0.019, top - bottom, 0, 0.022, 0x43434c)
          if (j % 4 === 0) block(x + 0.06, bottom + 2.19, 0.25, top - bottom - 2.19, 0, 0.046, 0x818e9b)
        }
        block(0.08, bottom + 3.57, 7.64, 2.45, 0, 0.036, 0x667d88)
        for (let i = 1; i <= 6; i++) block(i * 1.114, bottom + 3.57, 0.038, 2.45, 0.036, 0.036, 0x262732)
        continue
      }
      if (west || id === corner) {
        out.wall(a, b, bottom, top, undefined, 0x282935, 0.78)
        if (west && bottom > 10) {
          const columns = 11,
            high = top - bottom
          const bands = Math.max(2, rows * 2)
          for (let j = 0; j < bands; j++) {
            const y = bottom + (high * j) / bands
            for (let col = 0; col < columns; col++) {
              const pitch = len / columns,
                x = col * pitch
              const tone = (col * 2 + j * 3 + (col >> 2)) % 5
              const colour =
                j % 2 === 0
                  ? [0x9eb6bb, 0xb2c3c9, 0x96afbc, 0xa4c0c7, 0x91aaba][tone]
                  : [0x70939e, 0x6690a6, 0x84a6b9, 0x648999, 0x8babc0][tone]
              out.wall(
                at(x + 0.018, 0.036),
                at(x + pitch - 0.018, 0.036),
                y + 0.022,
                y + high / bands - 0.022,
                undefined,
                colour,
                0.88,
              )
            }
          }
          // The west elevation has a dark ventilation band at mid-height
          // and a silver return at the upper setback (Takenaka facade photo).
          if (bottom < 20) {
            for (let j = 0; j < columns; j++)
              block((j * len) / columns + 0.055, 25.49, len / columns - 0.11, 1.28, 0.05, 0.047, 0x515960)
            for (let j = 1; j < 7; j++)
              block(0, 25.49 + 0.17 * j, len, 0.025, 0.097, 0.032, 0x98a2a7)
          } else {
            block(0, top - 1.79, len, 1.79, 0.05, 0.13, 0xc5cccd)
            block(len * 0.42, top - 1.63, len * 0.46, 1.45, 0.18, 0.04, 0xffffff, [1634, 1991, 312, 51])
          }
        } else if (west) {
          for (let j = 1; j < 6; j++) {
            const x = (j * len) / 6
            block(x - 0.04, 7.31, 0.38, 7.78, 0, 0.046, 0x0e141c)
            block(x, 7.4, 0.28, 7.6, 0.046, 0.034, 0x9bb2b9)
            block(x, 10.87, 0.28, 0.07, 0.08, 0.03, 0x333338)
          }
        }
        continue
      }
      if (id === tower && a[0] === 52.09 && b[0] === 52.63) {
        out.wall(a, b, bottom, top, undefined, 0x171922, 0.56)
        for (let y = bottom; y + 0.73 < top; y += 1.78)
          block(0, y, len, 0.73, 0, 0.17, 0x464956)
        for (const x of [0, len - 0.36])
          block(x, bottom, 0.36, top - bottom, 0, 0.21, 0x454858)
        continue
      }
      if (id === tower && a[0] === 52.63 && b[0] === 46.34) {
        out.wall(a, b, bottom, top, undefined, 0x151723)
        for (let y = bottom; y + 0.84 < top; y += 1.78) block(0, y, len, 0.84, 0, 0.12, 0x50515c)
        continue
      }
      // The north-west side of the stepped Metropolitan Plaza atrium
      // has a steel grid running up the returns, not apartment windows.
      if (id === terraces && a[0] < 64 && b[0] < 64 && Math.min(a[1], b[1]) < 80 && len > 1.2) {
        const bays = Math.ceil(len / 1.38),
          levels = Math.ceil((top - bottom) / 1.52)
        out.wall(a, b, bottom, top, undefined, 0x435259, 0.7)
        for (let j = 0; j < bays; j++) {
          const u = (j * len) / bays
          for (let r = 0; r < levels; r++) {
            const y = bottom + (r * (top - bottom)) / levels
            const tone = [0x63757d, 0x647978, 0x415961, 0x788782, 0x485959][(r + j * 3 + i) % 5]
            out.wall(
              at(u, 0.019),
              at(u + len / bays, 0.019),
              y,
              y + (top - bottom) / levels,
              undefined,
              tone,
              0.74,
            )
          }
          block(u, bottom, 0.065, top - bottom, 0, 0.091, 0xdedcd2)
        }
        for (let r = 0; r < levels; r++)
          block(0, bottom + ((top - bottom) * r) / levels, len, 0.065, 0, 0.088, 0xc8cbc9)
        block(0, top - 0.115, len, 0.115, 0, 0.145, 0xcbcbc7)
        continue
      }
      // PLATEAU shows continuous pale bands along the long southern wall.
      const glazed = id === tower && len > 7
      if (!rows || len < 1.6) {
        out.wall(a, b, bottom, top, undefined, 0x888b88, 0.64)
        continue
      }
      const count = Math.ceil(len / (glazed ? 16 : 12))
      const width = len / count
      const uv: Region = glazed
        ? [1536, 512, 512, 128]
        : id === terraces
          ? [0, 512, 512, 128]
          : [0, 0, 512, 128]
      const cols = glazed ? 6 : 5
      uv[2] *= Math.min(cols, Math.max(1, Math.round(width / (glazed ? 2 : 2.6)))) / cols
      for (let row = 0; row < rows; row++) {
        const y = bottom + ((top - bottom) * row) / rows
        const next = bottom + ((top - bottom) * (row + 1)) / rows
        for (let j = 0; j < count; j++)
          out.wall(
            at(j * width),
            at((j + 1) * width),
            y,
            next,
            uv,
            glazed ? [0xffffff, 0xc4dfdf, 0xedeae1][(j + row) % 3] : 0xedecea,
            0.77,
          )
        if (glazed || len > 7) {
          block(0, next - 0.144, len, 0.144, 0, glazed ? 0.094 : 0.14, glazed ? 0xdcdacb : 0xa9a7a1)
          if (glazed) block(0, next - 0.43, len, 0.068, 0, 0.053, 0xcdd1ca)
        }
      }
      if (glazed) {
        for (let k = 0; k <= count; k++)
          block(0.02 + ((len - 0.14) * k) / count, bottom, 0.1, top - bottom, 0, 0.05, 0xbebead)
      }
    }
    bottom = top
  }
}

// Return walls only. Door and mechanical details are inferred, not additional
// tenants. Project no more than 17cm at shoulder height. Keep the central
// part of each service bay clear of the existing condenser and refuse boxes.
export function southReturn(id: string, i: number, j: number, e: Edge) {
  const { len: w, block } = e
  if (id !== terraces) return false
  const folded = id === terraces && i >= 16 && i <= 21
  const film = id === terraces && i === 15 && (j === 2 || j === 3)
  // Steel-and-glass porch facing the park. This face ends just beyond the map.
  if (id === terraces && i === 22) {
    block(0, -0.18, w, 4, 0, 0.04, 0x22282d)
    for (let n = 0; n < 4; n++) {
      const pitch = w / 4
      block(n * pitch, 0.12, pitch - 0.05, 2.91, 0.04, 0.012, n % 3 ? 0x40505c : 0x888374)
      block(n * pitch, 0, 0.078, 3.2, 0.06, 0.082, 0xc3bba7)
      block(n * pitch, 2.67, pitch, 0.038, 0.06, 0.043, 0x978870)
    }
    block(0, 3.36, w, 0.42, 0.032, 1.27, 0xbcc3c1)
    block(0, 3.3, w, 0.061, 0.05, 1.17, 0x55595b)
    for (const x of [0.19, w - 0.66]) block(x, -0.14, 0.47, 3.43, 0.06, 0.104, 0xd9dcd7)
    return true
  }
  if (!folded && !film) return false
  const charcoal = 0x353b3b,
    trim = 0xc1b9aa
  block(0, -0.16, w, 3.98, 0, 0.019, 0xbdbab1)
  block(0, -0.05, w, 0.28, 0.019, 0.048, charcoal)
  block(0, 0.23, w, 0.04, 0.019, 0.06, trim)
  block(0, 3.27, w, 0.08, 0.019, 0.158, charcoal)
  block(0, 3.35, w, 0.11, 0.019, 0.245, 0xb4afa4)
  block(0, 3.46, w, 0.043, 0.019, 0.264, trim)
  for (let k = 1; k < Math.round(w); k++)
    block((k * w) / Math.round(w), 0.28, 0.014, 2.98, 0.019, 0.012, 0x665f5a)
  const pipe = (x: number) => {
    block(x, 0.05, 0.085, 3.21, 0.034, 0.095, 0x656b6d)
    for (const y of [0.39, 1.48, 2.93]) block(x - 0.025, y, 0.135, 0.054, 0.019, 0.133, trim)
  }
  const door = (x: number) => {
    block(x, 0, 1.17, 2.47, 0.02, 0.065, charcoal)
    block(x + 0.055, 0.055, 1.06, 2.366, 0.085, 0.012, 0x787b76)
    block(x + 0.19, 1.35, 0.68, 0.86, 0.097, 0.022, 0x363f40)
    block(x + 0.23, 1.39, 0.6, 0.78, 0.119, 0.009, 0xb4bfc0, [1539, 528, 74, 94])
    block(x + 0.98, 0.85, 0.075, 0.36, 0.097, 0.025, charcoal)
    block(x + 0.87, 1, 0.16, 0.033, 0.12, 0.048, trim)
    block(x - 0.08, 2.53, 1.33, 0.09, 0.02, 0.42, 0x565854)
    block(x + 0.33, 2.62, 0.51, 0.135, 0.019, 0.094, 0xf0e1d2, [2020, 2020, 16, 16])
  }
  const vent = (x: number, l: number) => {
    block(x, 1.92, l, 0.87, 0.019, 0.042, charcoal)
    for (let k = 0; k < 10; k++)
      block(x + 0.029, 1.96 + 0.082 * k, l - 0.058, 0.04, 0.061, 0.035, 0x92938e)
    block(x - 0.045, 2.79, l + 0.09, 0.081, 0.019, 0.151, 0xb7b5a8)
  }
  if (folded) {
    if (i % 2 === 0) {
      pipe(0.22)
      if (i === 18) door(0.96)
      else vent(0.73, w - 1.1)
    } else {
      block(0.17, 0.54, w - 0.34, 2.24, 0.022, 0.068, charcoal)
      block(0.24, 0.63, w - 0.48, 2.06, 0.09, 0.021, 0xc0c6c5, [1536, 512, 172, 128])
      block(0.12, 0.5, w - 0.24, 0.081, 0.02, 0.148, trim)
      block(w / 2 - 0.03, 0.62, 0.06, 2.11, 0.11, 0.024, trim)
    }
  } else {
    pipe(0.14)
    door(w - 1.48)
    if (w > 5) {
      vent(0.65, 1.04)
      block(2.09, 1.67, w - 4.6, 1.17, 0.019, 0.05, charcoal)
      block(2.15, 1.74, w - 4.72, 1.04, 0.069, 0.018, 0xbfc6bf, [0, 0, 232, 128])
      block(2.04, 1.62, w - 4.5, 0.062, 0.019, 0.075, trim)
    } else vent(0.81, 1.32)
  }
  return true
}
