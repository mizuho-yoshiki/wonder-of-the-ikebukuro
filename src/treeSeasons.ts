import * as T from 'three'
import type { Season } from './calendar.ts'

// Visual families, not a botanical survey. The November views show a green
// screen at the service doors, bronze crowns facing the ring, and much more
// upright, still yellow-green trees above the west theatre entrance.
export type Habit = 'bronze' | 'gold' | 'green' | 'hedge' | 'sapling'
export interface TreeSite {
  x: number
  z: number
  radius: number
  habit: Habit
}

export const sprayVertices = 5
export const sprayTriangles = [0, 1, 4, 1, 3, 4, 3, 2, 4, 2, 0, 4]

type Stage = [number, number, number, number] // inner tone, outer tone, coverage, spray size
const stages: Record<Habit, Record<Season, Stage>> = {
  bronze: {
    spring: [0x508942, 0xb6d972, 0.84, 0.88],
    summer: [0x2d5934, 0x82ae4b, 1, 1],
    autumn: [0x88421e, 0xe09036, 0.81, 0.86],
    winter: [0x855c39, 0xb5834c, 0.13, 0.155],
  },
  gold: {
    spring: [0x68a34d, 0xc5df77, 0.77, 0.84],
    summer: [0x367344, 0x90b84c, 1, 1],
    autumn: [0x839b38, 0xeed454, 0.92, 0.94],
    winter: [0x94703a, 0xd09430, 0.06, 0.125],
  },
  green: {
    spring: [0x315f45, 0x86ba61, 1, 1],
    summer: [0x295441, 0x629548, 1, 1],
    autumn: [0x305b42, 0x82a44e, 0.946, 0.975],
    winter: [0x2f5540, 0x65804c, 0.95, 0.94],
  },
  hedge: {
    spring: [0x345d32, 0x94ba54, 1, 1],
    summer: [0x234934, 0x64964a, 1, 1],
    autumn: [0x304f34, 0x748e44, 1, 1],
    winter: [0x244634, 0x607a45, 1, 1],
  },
  sapling: {
    spring: [0x659042, 0xb9d377, 0.86, 0.95],
    summer: [0x38643a, 0x84af4e, 1, 1],
    autumn: [0x916024, 0xdd993b, 0.79, 0.85],
    winter: [0x80643c, 0xb8854b, 0.1, 0.22],
  },
}

// Tree-level ripening plus a smaller shift between adjacent branches. The
// planting pattern stays fixed when seasons or graphics presets change.
export function ripeness(x: number, z: number) {
  return Math.abs(Math.sin(x * 18.71 + z * 27.3) * 451.38) % 1
}

export interface Spray {
  habit: Habit
  tree: number
  seed: number
  light: number
  centre: T.Vector3
}

// Apply from an immutable copy so even repeated winter/summer transitions
// never shrink the geometry permanently. Only runs on a season change.
export function canopySeasons(g: T.BufferGeometry, sprays: Spray[]) {
  const pos = g.getAttribute('position')
  const color = g.getAttribute('color')
  const index = g.getIndex()!
  const stride = sprayTriangles.length
  if (
    pos.count !== sprays.length * sprayVertices ||
    color.count !== pos.count ||
    index.count !== sprays.length * stride
  )
    throw new Error('Unexpected tree spray mesh layout')
  // Cull against the full summer crown even after a winter start.
  g.computeBoundingSphere()
  const faces = index.array.slice()
  const rest = pos.array.slice()
  const levels = Float32Array.from({ length: color.count }, (_, i) => color.getY(i))
  const tint = new T.Color(),
    outer = new T.Color()
  return (season: Season) => {
    let used = 0
    for (const [i, { habit, tree, seed, light, centre }] of sprays.entries()) {
      const [base, edge, coverage, scale] = stages[habit][season]
      const retention =
        habit === 'bronze' && season === 'winter' ? coverage * (0.32 + tree * 1.66) : coverage
      if (seed >= retention) continue
      const v = i * sprayVertices
      const first = i * stride
      for (let t = 0; t < stride; t++) index.array[used++] = faces[first + t]
      tint.setHex(base).lerp(outer.setHex(edge), Math.min(1, 0.62 * light + 0.38 * seed))
      if (season === 'autumn' && habit === 'bronze') {
        const late = tree > 0.6
        tint.lerp(outer.setHex(late ? 0xb5331d : 0xe3bb3d), Math.abs(tree - 0.6) * 1.18)
      }
      // Red and green use the same small variations in the original crown,
      // keeping the tips brighter than the interior in every season.
      for (let j = v; j < v + sprayVertices; j++) {
        const a = j * 3
        const level = Math.min(
          1.52,
          habit === 'hedge' ? 0.43 + levels[j] * 4 : 0.34 + levels[j] * 1.76 + light * 0.096,
        )
        color.setXYZ(j, tint.r * level, tint.g * level, tint.b * level)
        pos.setXYZ(
          j,
          centre.x + (rest[a] - centre.x) * scale,
          centre.y + (rest[a + 1] - centre.y) * scale,
          centre.z + (rest[a + 2] - centre.z) * scale,
        )
      }
    }
    index.needsUpdate = color.needsUpdate = pos.needsUpdate = true
    g.setDrawRange(0, used)
  }
}
