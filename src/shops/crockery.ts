import { type Store, type Batch, type V, enamel, metal, light, satin, wood } from './mesh.ts'
import { prototypeMesh as part, footShade } from './fixtures.ts'
import { bow } from './windows.ts'

const steel = 0xb7b5b0,
  dark = 0x282529,
  coffee = 0x653d2b

// Handles, spouts and switches know which way the customer is looking.
// Empty, dry vessels are the default on an idle worktop.
export function kettle(
  s: Store,
  x: number,
  y: number,
  z: number,
  scale = 1,
  finish = 0xc68b4a,
  yaw = 0,
) {
  s.fixture(x, z, yaw, () => {
    const b = s.goods
    const p = (u: number, h: number, v = 0): V => [u * scale, y + h * scale, v * scale]
    b.add(part('Kettle'), finish, p(0, 0), [scale, scale, scale], metal)
    b.pot(finish, ...p(0, 0.151), 0.06 * scale, 0.013 * scale, 0.845, metal)
    b.pot(dark, ...p(0, 0.167), 0.017 * scale, 0.022 * scale, 1.2)
    bow(b, dark, p(0.06, 0.12), p(0.18, 0.159), p(0.083, 0.021), 0.009 * scale, metal)
    bow(b, finish, p(-0.072, 0.024), p(-0.142, 0.045), p(-0.14, 0.137), 0.008 * scale)
    bow(b, finish, p(-0.14, 0.137), p(-0.145, 0.203), p(-0.185, 0.15), 0.008 * scale, metal, 4)
  })
}
export function cups(b: Batch, x: number, y: number, z: number, n: number, tone = 0xf4ead8) {
  for (let k = 0; k < n; k++) {
    const h = y + k * 0.049
    const flip = k % 2 ? 1 : -1
    b.add(part('Demitasse'), tone, [x, h, z], [1, 1, 1], enamel)
    bow(
      b,
      tone,
      [x + 0.04 * flip, h + 0.062, z],
      [x + 0.082 * flip, h + 0.06, z],
      [x + 0.034 * flip, h + 0.026, z],
      0.0045,
      enamel,
      5,
    )
  }
}

export function plates(s: Store, x: number, y: number, z: number, n: number, tone: number) {
  for (let i = 0; i < n; i++) {
    const u = x + 0.002 * Math.sin(i * 3)
    s.goods.add(part('Sideplate'), tone, [u, y + i * 0.012, z], [1, 1, 1], enamel)
  }
}

export function paperStack(s: Store, x: number, y: number, z: number, n: number, color = 0xfff6eb) {
  const h = 0.107 + 0.007 * (n - 1)
  s.goods.pot(color, x, y + h / 2, z, 0.034, h, 1.31, satin)
  for (let j = 0; j < n; j++) s.small.pot(color, x, y + 0.104 + j * 0.007, z, 0.046, 0.0035, 1, enamel)
}

// Hopper is translucent. The bean level varies independently of the height
// of the grinder body, and the feed chute runs all the way to the stand.
export function grinder(s: Store, x: number, y: number, z: number, tone: number, fill = 0.64) {
  const b = s.goods,
    d = s.small
  b.box(dark, x, y + 0.02, z, 0.226, 0.041, 0.314, metal)
  b.pot(tone, x, y + 0.218, z - 0.037, 0.094, 0.392, 0.98, metal)
  b.pot(steel, x, y + 0.419, z - 0.037, 0.105, 0.032, 1, metal)
  b.box(dark, x, y + 0.298, z + 0.067, 0.127, 0.175, 0.113, satin)
  b.pot(steel, x, y + 0.206, z + 0.096, 0.036, 0.07, 0.72, metal)
  b.pot(dark, x, y + 0.085, z + 0.094, 0.052, 0.107, 1.05, metal)
  const beanH = 0.202 * fill
  b.pot(coffee, x, y + 0.44 + beanH / 2, z - 0.037, 0.056, beanH, 1 + fill * 1.23, satin)
  const hopper = 0.435
  s.panes.pot(0xf0f4f3, x, y + hopper + 0.103, z - 0.037, 0.064, 0.206, 2, 1, 14)
  b.pot(dark, x, y + hopper + 0.21, z - 0.037, 0.13, 0.016, 1, metal)
  for (let j = 0; j < 12; j++) {
    const r = (0.025 + j * 0.0034) * fill
    d.oval(
      j % 2 ? 0x47241b : 0x79462d,
      x + Math.sin(j * 2.4) * r,
      y + 0.437 + beanH,
      z - 0.037 + Math.cos(j * 2.4) * r,
      0.011,
      0.008,
      0.008,
      j,
    )
  }
  d.box(0xffcd84, x, y + 0.337, z + 0.126, 0.063, 0.019, 0.004, light)
}

export function brewer(s: Store, x: number, y: number, z: number, tint: number) {
  const b = s.goods,
    d = s.small
  s.fixture(x, z, 0, () => {
    const side = 0x444241
    b.box(side, 0, y + 0.031, 0, 0.696, 0.058, 0.43, metal)
    b.box(tint, 0, y + 0.229, -0.143, 0.678, 0.38, 0.115, satin)
    b.box(tint, 0, y + 0.393, 0, 0.69, 0.176, 0.435, satin)
    b.box(0xafa697, 0, y + 0.41, 0.22, 0.654, 0.111, 0.012, metal)
    b.box(0x232026, 0, y + 0.488, 0, 0.693, 0.017, 0.42, metal)
    for (const u of [-0.166, 0.166]) {
      b.pot(steel, u, y + 0.297, 0.087, 0.072, 0.067, 1.1, metal)
      b.pot(dark, u, y + 0.25, 0.087, 0.048, 0.026, 1, metal)
      d.rod(dark, [u, y + 0.26, 0.12], [u + 0.044, y + 0.25, 0.274], 0.016)
      for (const h of [-1, 1])
        d.rod(steel, [u, y + 0.245, 0.082], [u + h * 0.025, y + 0.213, 0.098], 0.005, metal)
      for (let j = -2; j <= 2; j++)
        d.rod(
          j === -1 ? 0xfdf8dd : dark,
          [u + j * 0.038, y + 0.409, 0.222],
          [u + j * 0.038, y + 0.409, 0.236],
          0.011,
          j === -1 ? light : metal,
          8,
        )
      d.rod(steel, [u * 1.73, y + 0.323, 0.134], [u * 1.97, y + 0.128, 0.17], 0.008, metal)
    }
    for (let j = 0; j < 16; j++)
      d.box(steel, (j - 7.5) * 0.035, y + 0.062, 0.053, 0.014, 0.009, 0.265, metal)
    for (const u of [-0.217, -0.071, 0.071, 0.217]) cups(d, u, y + 0.497, -0.067, 1 + (u > 0.2 ? 0 : 1))
    d.box(0x9b866d, 0, y + 0.534, -0.185, 0.655, 0.057, 0.014, metal)
  })
}
export function dripStand(s: Store, x: number, y: number, z: number, n: number) {
  const b = s.goods,
    d = s.small,
    w = n * 0.198 + 0.063
  b.box(0x654631, x, y + 0.016, z, w, 0.031, 0.206, wood)
  b.box(0xb1976c, x, y + 0.169, z, w, 0.019, 0.138, metal)
  for (const sign of [-1, 1])
    b.pot(0x896d4a, x + sign * (w / 2 - 0.018), y + 0.098, z, 0.011, 0.144, 1, metal)
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) * 0.5) * 0.198
    b.add(part('Dripper'), i % 2 ? 0x47706d : 0xe8dfcd, [u, y + 0.179, z], [1, 1, 1], enamel)
    d.pot(coffee, u, y + 0.253, z, 0.035, 0.018, 1.48)
    b.pot(0x8e7366, u, y + 0.091, z, 0.064, 0.112, 0.62, enamel)
    b.pot(steel, u, y + 0.141, z, 0.042, 0.012, 1, metal)
    bow(d, dark, [u + 0.036, y + 0.132, z], [u + 0.122, y + 0.126, z], [u + 0.055, y + 0.067, z], 0.008)
    footShade(d, 0x654631, [u, y + 0.0315, z], 0.18, 0.164, wood)
  }
}
