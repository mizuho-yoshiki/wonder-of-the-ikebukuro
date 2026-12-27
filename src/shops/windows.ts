import * as T from 'three'
import type { Point } from '../bounds.ts'
import type { World } from '../world.ts'
import { Store, type Batch, type V, metal, light, fabric, wood } from './mesh.ts'
import { setShopLight } from './retailLight.ts'

// A closed display, in the wall's local frame. Doors used by the walker
// keep their existing collision and daylight logic in the parent building.
export function windowAt(w: World, [x, z]: Point, yaw: number, width: number, y = 0) {
  return new Store(w, new T.Vector3(x, y, z), yaw, width, Math.round(1021 * x + 877 * z))
}
export function displayPower(minute: number, start: number, end: number) {
  return (
    T.MathUtils.smoothstep(minute, start - 10, start) *
    (1 - T.MathUtils.smoothstep(minute, end, end + 10))
  )
}
export function showWindow(
  s: Store,
  key: string,
  tex: T.Texture,
  clock: (minute: number) => number,
  name: string,
) {
  const w = s.world
  const { g, rig, base, update } = s.display(key, tex)
  for (const layer of g.children) {
    const mat = (layer as T.Mesh).material
    if (mat instanceof T.MeshBasicMaterial) mat.alphaTest = 0.42
  }
  g.name = name
  base.name = name + ' / frame'
  w.scene.add(g)
  const illuminate = () => {
    setShopLight(rig.phase, w, clock(w.minute))
    update(w.walker)
  }
  w.tick(illuminate)
  // Standalone street and collision surveys do not run a camera or clock.
  if (w.walker && Number.isFinite(w.minute)) illuminate()
  return { g, base, rig }
}

// A real sill and shallow rebate. Keep the opaque floor, sheet of glass,
// clips and perimeter seal at distinct depths, including the return panes.
export function glazing(
  s: Store,
  x: number,
  z: number,
  width: number,
  top: number,
  pieces: number,
  threshold: number,
  trim = 0x464044,
  clip = false,
) {
  const b = s.base
  // Stop posts at the underside of the header. At shallow angles even
  // an offset of 0.5 mm between overlapping metal faces caused shimmer.
  const y = (top + threshold) / 2
  b.box(trim, x, threshold * 0.5 - 0.06, z - 0.029, width, threshold + 0.12, 0.117, metal)
  b.box(trim, x, top - 0.028, z - 0.015, width, 0.056, 0.09, metal)
  s.pane(x, y, z - 0.026, width, top - threshold)
  for (let i = 0; i <= pieces; i++) {
    const u = x + width * (i / pieces - 0.5)
    const joint = i > 0 && i < pieces
    b.box(
      joint && clip ? 0xb5c2be : trim,
      u,
      y - 0.028,
      joint && clip ? z - 0.006 : z - 0.014,
      joint ? (clip ? 0.012 : 0.034) : 0.065,
      top - threshold - 0.056,
      joint && clip ? 0.024 : 0.089,
      metal,
    )
    if (joint && clip)
      for (const h of [threshold + 0.079, top - 0.104]) {
        s.goods.rod(0xcbc9c3, [u, h, z - 0.04], [u, h, z + 0.012], 0.041, metal, 10)
        s.small.rod(0x585955, [u, h, z + 0.012], [u, h, z + 0.02], 0.012, metal, 8)
      }
  }
}

export function frame(
  b: Batch,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  t: number,
  finish: number,
) {
  for (const a of [-1, 1]) {
    b.box(finish, x + (a * (w - t)) / 2, y, z, t, h, t, metal)
    b.box(finish, x, y + (a * (h - t)) / 2, z, w - 2 * t, t, t, metal)
  }
}
export function spots(
  s: Store,
  y: number,
  z: number,
  span: number,
  n: number,
  centre = 0,
  track = false,
) {
  const b = s.base
  if (track) b.box(0x302c2b, centre, y, z, span, 0.046, 0.058, metal)
  for (let i = 0; i < n; i++) {
    const x = centre + span * ((i + 0.5) / n - 0.5)
    const drop = track ? 0.135 : 0.019
    b.pot(track ? 0x292525 : 0x988374, x, y - drop / 2, z, 0.08, drop, 1, metal)
    b.pot(0xffefcb, x, y - drop - 0.006, z, 0.065, 0.012, 1, light)
  }
}
export function runner(s: Store, x: number, y: number, z: number, w: number, d: number) {
  s.base.box(0x282932, x, y + 0.007, z, w, 0.014, d, fabric)
  for (let i = 0; i < 15; i++)
    s.small.box(0x534f4e, x, y + 0.015, z + d * ((i + 0.5) / 15 - 0.5), w - 0.064, 0.003, 0.007, metal)
}

// A curved strap, curled metal leg, or flex cable. The arc is tessellated
// once when the recipe is recorded, before a cell is brought into view.
export function bow(b: Batch, tint: number, a: V, control: V, c: V, r: number, kind = metal, steps = 6) {
  let last = a
  for (let i = 1; i <= steps; i++) {
    const t = i / steps,
      u = 1 - t
    const p: V = [0, 0, 0]
    for (let j = 0; j < 3; j++) p[j] = u * u * a[j] + 2 * t * u * control[j] + t * t * c[j]
    b.rod(tint, last, p, r, kind)
    last = p
  }
}

export function cabinet(
  s: Store,
  x: number,
  ground: number,
  z: number,
  w: number,
  h: number,
  d: number,
  n: number,
  color: number,
  trim: number,
) {
  const { base: b, goods: g } = s
  b.box(color, x, ground + h * 0.5, z, w, h, d, wood)
  b.box(trim, x, ground + h - 0.021, z, w + 0.022, 0.042, d + 0.031, metal)
  const face = z + d / 2 + 0.011
  for (let i = 0; i < n; i++) {
    const u = x + w * ((i + 0.5) / n - 0.5)
    frame(g, u, ground + h / 2, face, w / n - 0.063, h - 0.125, 0.012, trim)
    g.box(trim, u, ground + h - 0.142, face + 0.013, 0.085, 0.015, 0.028, metal)
  }
}
