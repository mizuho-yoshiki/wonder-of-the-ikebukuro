import * as T from 'three'
import { surface } from './portrait'
import { rng } from './textures'

const pi = Math.PI,
  tau = pi * 2
const smooth = T.MathUtils.smoothstep
const gauss = (x: number) => Math.exp(-x * x)
type Vertex = [number, number, number, T.Color]

// Azimuth zero faces forward. A guide follows the curvature of the skull,
// then hangs freely past the ear for longer styles. Each strand ribbon uses
// that same guide, so the parting doesn't move when the LOD switches.
export function streetHair(parent: T.Group, tone: T.Color, id: number) {
  const random = rng(4681 + id * 429)
  const style = (id + Math.floor(id / 17) * 3) % 8
  const tied = style === 2 || style === 7
  const crop = style === 3 || style === 6
  const bob = style === 1 || style === 5
  const parted = (id % 3 === 0 ? -1 : 1) * (0.23 + random() * 0.26)
  const grey = id === 6 || id === 11 || id === 17 || id === 21
  const dark = tone.clone().lerp(new T.Color('#2b2626'), 0.26)
  if (grey) dark.lerp(new T.Color('#827f79'), style === 6 ? 0.42 : 0.13)
  const length = style === 1 ? 0.142 + random() * 0.029 : style === 5 ? 0.078 + random() * 0.035 : 0
  const volume = tied ? 0.003 : crop ? 0.006 : 0.011 + random() * 0.007
  const wave = random() * tau
  const fringe = tied ? 0.04 : crop ? 0.015 : style === 5 ? 0.139 : style === 1 ? 0.11 : 0.09
  // The whorl is off-centre. Ease toward the part over the forehead.
  function guide(a: number, v: number, lift = 0, shade = 1): Vertex {
    const d = Math.acos(Math.cos(a))
    const front = 1 - smooth(d, 0.32, 1.58)
    const side = smooth(d, 0.65, 1.21) * (1 - smooth(d, 1.95, 2.51))
    const behind = smooth(d, 1.54, 2.52)
    const tilt = 0.07 * Math.sin(2 * a + wave) * front
    const edge =
      1.16 +
      fringe * front +
      0.393 * side +
      0.23 * gauss((d - 1.2) / 0.174) +
      0.29 * smooth(d, 1.36, 1.95) +
      0.88 * behind +
      tilt -
      0.09 * gauss((a - parted) / 0.244)
    const stop = bob ? T.MathUtils.lerp(edge, 1.85, smooth(d, 0.86, 1.47)) : edge
    const t = v * stop
    const root = 1 - smooth(v, 0.04, 0.93)
    const spread = Math.tanh(4 * (a - parted)) * front
    const theta =
      a +
      root * (0.38 * parted - 0.2 * spread + 0.26 * Math.sin(a)) -
      (parted < 0 ? -0.07 : 0.07) * front * Math.sin(pi * v)
    const drape = length * smooth(d, 0.86, 1.31) * Math.min(v, 1.028) ** 2.45
    const vx = Math.sin(t) * Math.sin(theta) + parted * 0.32 * root ** 2
    const vz = -Math.sin(t) * Math.cos(theta) + (tied ? 0.73 : 0.15) * root
    const vy = Math.cos(t)
    const norm = 1 / Math.hypot(vx, vy, vz)
    const c = vy * norm
    const nape = bob ? 0 : smooth(d, 1.61, 2.24) * smooth(v, 0.54, 1)
    const brow = front * smooth(v, 0.75, 1.03)
    const swell = volume * (0.53 + 0.38 * front + 0.15 * Math.cos(theta * 3 + v * 2)) - 0.019 * nape
    const curl = 0.003 * Math.sin(9 * a + wave + 2 * v) * smooth(v, 0.28, 0.91)
    const x = (0.104 + swell + lift + curl) * vx * norm
    const z = (0.124 + swell + lift + curl) * vz * norm - 0.007 + (0.003 + volume * 0.47) * brow
    const y = 0.697 + (0.142 + volume + lift) * c - drape
    const shine = gauss(
      (Math.acos(T.MathUtils.clamp(c, -1, 1)) - 0.88 + 0.18 * Math.sin(a * 4 + wave)) / 0.205,
    )
    const l =
      (0.81 + 0.74 * shine + 0.19 * Math.sin(7 * a + 2 * v)) * (1 - 0.26 * smooth(v, 0.72, 1))
    const tint = dark.clone().multiplyScalar(l * shade * 2.62)
    tint.addScalar(0.022 * shine * shade)
    return [x + Math.sin(theta) * drape * 0.1, y, z - Math.cos(theta) * drape * 0.17, tint]
  }
  surface(parent, 32, 12, (u, v) => guide((u - 0.5) * tau, v), true)

  // The feathered cards cross the hairline and continue as flyaways. Width
  // stays finite at the tips so their individual tapered strands survive.
  const count = 20
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.15 + 0.62 * random()) * tau) / count - pi
    const front = 1 - smooth(Math.abs(a), 0.5, 1.39)
    const lean = Math.sign(a - parted)
    const fine = i % 5 === 1
    const start = 0.1 + 0.34 * random()
    const end = 1.023 + 0.065 * random() + front * (tied ? 0.06 : crop ? 0.061 : 0.118)
    const drift = (0.36 + random() * 0.23) * (front * lean + 0.28 * Math.sin(i))
    const width = (fine ? 0.22 : 0.315) + random() * 0.05
    const brightness = 0.93 + 0.56 * random()
    const tuft = surface(
      parent,
      2,
      5,
      (u, v) => {
        const arch = Math.sin(v * pi)
        const variable = width * (u * 2 - 1) * (0.97 + 0.15 * arch - 0.38 * v * v * front)
        const sweep = a + variable + drift * (v * v - 0.55)
        const offset = (0.001 + 0.004 * arch + 0.002 * Math.sin(pi * u)) * smooth(v, 0, 0.34)
        // A stray fringe ribbon can travel onto the long section. Keep its
        // tip close to the hem rather than extending the whole drape.
        const hem = bob ? smooth(Math.abs(sweep), 0.71, 1.09) : 0
        const tip = T.MathUtils.lerp(end, 0.99, hem)
        return guide(sweep, start + (tip - start) * v, offset, brightness)
      },
      true,
    )
    tuft.userData.tuft = fine ? 7 + (i % 2) : 1 + (i % 6)
  }
  if (tied) {
    const bun = style === 2
    const tie = surface(
      parent,
      12,
      6,
      (u, v) => {
        const a = tau * u + (bun ? 2.35 : 0.45) * v
        const r = bun ? 0.045 * Math.sin(pi * v) : 0.012 + 0.017 * Math.sin(pi * v) + 0.002 * v
        const x = r * Math.sin(a) + 0.013 * Math.sin(v * 4)
        const y = bun
          ? 0.78 + 0.042 * Math.cos(pi * v)
          : 0.735 - (0.239 + 0.015 * Math.sin(a * 3)) * v
        const z = (bun ? 0.104 : 0.1 + 0.073 * Math.sin(2.31 * v)) + r * Math.cos(a)
        return [x, y, z, dark.clone().multiplyScalar(2.33 + 0.83 * Math.sin(6 * a + v))]
      },
      true,
    )
    tie.userData.knot = bun
  }
}
