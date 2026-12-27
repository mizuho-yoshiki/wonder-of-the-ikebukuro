import { type Store, bamboo, wood, metal, reeded } from './mesh.ts'

// Clear dimensions, in the shop's local frame. Positive z faces the
// pavement. All dimensions below are in metres, with z at the outer face.
export type Bay = readonly [left: number, right: number, sill: number, head: number]

export function panel(s: Store, [l, r, y, t]: Bay, tint: number, finish = wood, z = 0.078, d = 0.042) {
  s.base.box(tint, (l + r) / 2, (t + y) / 2, z - d / 2, r - l, t - y, d, finish)
}

// A boarded wall with an unbroken dark backing. Both the wall and the
// reveals stay in the base mesh all the way out to the district boundary.
export function boards(s: Store, bay: Bay, tint: number, pitch = 0.156, z = 0.078) {
  const [l, r, y, t] = bay
  panel(s, bay, 0x261b18, wood, z - 0.014, 0.022)
  const count = Math.max(1, Math.round((r - l) / pitch)),
    step = (r - l) / count
  for (let j = 0; j < count; j++) {
    const u = l + step * j
    panel(
      s,
      [u + 0.002, u + step - 0.002, y, t],
      tint - (j % 4 === 1 ? 0x090705 : j % 4 === 3 ? 0x050302 : 0),
      wood,
      z,
      0.014,
    )
  }
}

export function lattice(
  s: Store,
  [l, r, y, t]: Bay,
  tint: number,
  pitch = 0.108,
  bar = 0.032,
  z?: number,
) {
  // Seat the back of the bars in the rebate, including the thin ones.
  // On moving leaves the outer face is instead limited by the track.
  const depth = Math.min(0.045, bar * 1.24)
  const face = z ?? 0.076 + depth
  const count = Math.max(1, Math.round((r - l) / pitch))
  for (let i = 0; i < count; i++) {
    const x = l + ((i + 0.5) * (r - l)) / count
    panel(s, [x - bar / 2, x + bar / 2, y, t], tint, wood, face, depth)
  }
}

// A fitted light. The fluted, light-diffusing glass replaces clear glass
// in this opening, so there is no second sheet competing for reflections.
export function sash(s: Store, bay: Bay, trim: number, obscure = 0, z = 0.085, rim = 0.04) {
  const [l, r, b, t] = bay
  for (const x of [l, r - rim]) panel(s, [x, x + rim, b, t], trim, wood, z, 0.046)
  for (const y of [b, t - rim]) panel(s, [l + rim, r - rim, y, y + rim], trim, wood, z, 0.046)
  const inside: Bay = [l + rim, r - rim, b + rim, t - rim]
  if (obscure) panel(s, inside, obscure, reeded, z - 0.022, 0.012)
  else s.pane((l + r) * 0.5, (b + t) * 0.5, z - 0.029, r - l - 2 * rim, t - b - 2 * rim)
}

// Cut an opening in the substrate instead of adding a tinted plane over
// the whole shop. The frame is set behind a projecting sill.
export function reveal(
  s: Store,
  outer: Bay,
  hole: Bay,
  tint: number,
  finish: number,
  trim: number,
  z = 0.081,
) {
  const [l, r, b, t] = outer,
    [a, d, y, h] = hole
  if (a > l) panel(s, [l, a, b, t], tint, finish, z)
  if (r > d) panel(s, [d, r, b, t], tint, finish, z)
  if (y > b) panel(s, [a, d, b, y], tint, finish, z)
  if (t > h) panel(s, [a, d, h, t], tint, finish, z)
  sash(s, hole, trim, 0, z + 0.009, 0.046)
  panel(
    s,
    [Math.max(l, a - 0.037), Math.min(r, d + 0.037), y - 0.016, y + 0.025],
    trim,
    wood,
    z + 0.058,
    0.056,
  )
}

export function reedBlind(s: Store, bay: Bay, z = 0.102) {
  const [l, r, b, t] = bay
  panel(s, bay, 0xc7975f, bamboo, z, 0.012)
  const n = Math.max(2, Math.round((r - l) / 0.37))
  for (let i = 0; i < n; i++) {
    const x = l + ((0.5 + i) * (r - l)) / n
    panel(s, [x - 0.005, x + 0.005, b, t], 0x4e3524, wood, z + 0.005, 0.005)
  }
  panel(s, [l, r, t - 0.039, t], 0x5b3721, wood, z + 0.012, 0.032)
  s.base.rod(0x926337, [l, b, z - 0.006], [r, b, z - 0.006], 0.029, wood, 9)
  for (const x of [l + 0.062, r - 0.062])
    s.goods.rod(0x452d23, [x - 0.011, b, z - 0.006], [x + 0.011, b, z - 0.006], 0.031, metal, 9)
}

// Keep the entire triangular support on the street side of the roller.
export function brace(s: Store, tint: number, x: number, rear: number, front: number) {
  s.base.rod(tint, [x, rear, 0.51], [x, 2.269, 0.51], 0.019, metal)
  s.base.rod(tint, [x, 2.269, 0.51], [x, front, 1.13], 0.019, metal)
}

// Sliding panels extend into the pocket behind the jamb. Without this
// rebate, a sightline appears between the frame and the door when walking
// past, even when they line up perfectly in the front elevation.
export function overlap(
  s: Store,
  axis: number,
  half: number,
  top: number,
  front: number,
  tint: number,
  extension = 0.166,
  side = 0,
) {
  for (const dir of [-1, 1]) {
    if (side && dir !== side) continue
    const x = axis + dir * (half + extension / 2 - 0.006)
    s.base.box(tint, x, (top + 0.112) / 2, front - 0.021, extension, top - 0.112, 0.042, wood)
  }
}
