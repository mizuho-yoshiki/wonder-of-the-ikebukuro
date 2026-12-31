import { steam } from './steam.ts'
import { furnish } from './fittings.ts'
import { byteMaterial, linearTint, materialIds } from '../vertexData.ts'
import { districtAt, extent } from '../detailStream.ts'
import { trading, hours } from '../timetable.ts'
import { nameplates, notice } from './hours.ts'
import * as T from 'three'
import type { World } from '../world'
import { retailGlass, retailOpaque, shopLighting } from './retailMaterial.ts'
import { setShopLight } from './retailLight.ts'
import { blank, paintedSigns, type Label } from './signs.ts'

export type V = [number, number, number]
const cube = new T.BoxGeometry()
const sheet = new T.PlaneGeometry()
const low = new T.IcosahedronGeometry(1, 0)
const round = new T.SphereGeometry(1, 9, 5)
const axis = new T.Vector3(0, 1, 0)
const cylinders = new Map<string, T.CylinderGeometry>()
function cylinder(ratio: number, sides: number) {
  const key = ratio + ':' + sides
  if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(ratio, 1, 1, sides))
  return cylinders.get(key)!
}

// Both the deferred and immediate paths use this count. In particular, thin
// cylinders omit caps. Sold stock must always start on the same triangle.
function elementCount(shape: T.BufferGeometry, radius: number, kind: number) {
  if (shape instanceof T.CylinderGeometry && radius < 0.12 && kind !== light && kind !== streetLens)
    return shape.groups[0].count + (radius < 0.02 ? 0 : (shape.groups[1]?.count ?? 0))
  return shape.index?.count ?? shape.attributes.position.count
}

export const wood = 1,
  metal = 2,
  light = 3,
  tile = 4,
  print = 5,
  sideTile = 7,
  enamel = 8,
  satin = 9,
  backlit = 10,
  fabric = 11,
  brick = 12,
  lanternPaper = 13,
  vinyl = 14,
  linen = 15,
  plaid = 16,
  // Dedicated restaurant sheet. Reuse the usual print, cloth and
  // backlight response without offsetting labels on the parent fascia.
  menuInk = 17,
  menuCloth = 18,
  menuLamp = 19,
  stainless = 20,
  polished = 21,
  reeded = 22,
  bamboo = 23,
  streetLens = 24,
  wrapper = 32,
  film = 33,
  contact = 64,
  shelfPrint = 96
const usesPackaging = (kind: number) => (kind >= wrapper && kind < contact) || kind === shelfPrint
// Deferred layers have known sizes. Emit them directly into their final
// typed buffers so walking back through a district needs no transient
// arrays of millions of JS numbers, even on a sudden move from the map.
function buffers(vertices: number, indices: number, byteIds: boolean, tier: number, lit: boolean) {
  return {
    next: 0,
    cursor: 0,
    index:
      vertices > 65535 ? new T.Uint32BufferAttribute(indices, 1) : new T.Uint16BufferAttribute(indices, 1),
    position: new T.Float32BufferAttribute(3 * vertices, 3),
    uv: new T.Float32BufferAttribute(2 * vertices, 2),
    color: new T.Float16BufferAttribute(3 * vertices, 3),
    surface: byteIds ? new T.Uint8BufferAttribute(vertices, 1) : new T.Float32BufferAttribute(vertices, 1),
    normal: lit ? new T.Int8BufferAttribute(3 * vertices, 3, true) : undefined,
    pivot: tier && !lit ? new T.Float32BufferAttribute(3 * vertices, 3) : undefined,
  }
}

// A printed lantern stretches the blank paper outside the lettering.
// On a clamped corner both axes can be constant across a whole triangle.
// Retain a small part of the original lathe unwrap so the anisotropic
// sampler still has a footprint there. Do not modify the shared geometry.
function paperUV(shape: T.LatheGeometry) {
  const uv = shape.attributes.uv.clone()
  const rows = shape.parameters.points.length
  const slices = uv.count / rows - 1
  for (let j = 0; j < uv.count; j++) {
    const u = Math.floor(j / rows) / slices
    const v = (j % rows) / (rows - 1)
    uv.setXY(j, 0.97 * uv.getX(j) + 0.03 * u, 0.97 * uv.getY(j) + 0.03 * v)
  }
  return uv
}

// Local X follows the street, Z points out onto the pavement. Batch opaque
// details by view range, not by colour or product type.
export class Batch {
  position: number[] = []
  color: number[] = []
  uv: number[] = []
  surface: number[] = []
  center: number[] = []
  private directions: number[] = []
  readonly lit: boolean
  labels = false
  menus = false
  indices: number[] = []
  private point = new T.Vector3()
  private normal = new T.Vector3()
  private transform = new T.Matrix4()
  private normals = new T.Matrix3()
  private tint = new T.Color()
  private rot = new T.Quaternion()
  private angles = new T.Euler()
  readonly tier: number
  readonly mobile: boolean
  constructor(tier: number, mobile: boolean, lit = false) {
    this.lit = lit
    this.tier = tier
    this.mobile = mobile
  }
  add(
    shape: T.BufferGeometry,
    color: number,
    at: V,
    size: V,
    kind = 0,
    rotation: V | T.Quaternion = [0, 0, 0],
    label = blank,
  ) {
    this.labels ||= usesPackaging(kind)
    this.menus ||= kind >= menuInk && kind <= menuLamp
    this.emit(undefined, undefined, shape, color, at, size, kind, rotation, label)
  }
  protected emit(
    dst: ReturnType<typeof buffers> | undefined,
    pose: Placement | undefined,
    shape: T.BufferGeometry,
    color: number,
    at: V,
    size: V,
    kind: number,
    rotation: V | T.Quaternion,
    label: Label,
  ) {
    const first = dst ? dst.next : this.position.length / 3,
      v = this.point,
      n = this.normal
    const q =
      rotation instanceof T.Quaternion ? rotation : this.rot.setFromEuler(this.angles.set(...rotation))
    this.transform.compose(v.set(...at), q, n.set(...size))
    this.normals.getNormalMatrix(this.transform)
    const p = shape.attributes.position,
      normal = shape.attributes.normal,
      uv =
        kind === lanternPaper && label !== blank && shape instanceof T.LatheGeometry
          ? paperUV(shape)
          : shape.attributes.uv
    const [x, y, w, h] = label
    // Reserve (0,0) for plain, unwrapped solids. Every actual label has
    // a two-pixel inset and the shadow planes retain their full UV range.
    const solid = label === blank && shape.userData.solidFitting === true
    const tint = this.tint.setHex(color)
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(this.transform)
      n.fromBufferAttribute(normal, j).applyNormalMatrix(this.normals)
      // Reeds use the resting pane as their coordinate frame, so they
      // slide with the leaf. Map the eight-metre span to a unit UV.
      const u = solid
        ? 0
        : kind === reeded
          ? 0.5 + (v.x - at[0]) / 8
          : (x + 2 + (w - 4) * uv.getX(j)) / 2048
      const t = solid ? 0 : 1 - (y + 2 + (h - 4) * (1 - uv.getY(j))) / 1024
      const id = kind === tile && Math.abs(n.x) > 0.9 ? sideTile : kind
      let b = 0.74 + 0.26 * n.y + 0.1 * n.z - 0.17 * n.x
      if (!this.lit && kind === metal)
        b *= 0.72 + 0.25 * Math.sin(n.x * 12) + 0.68 * Math.abs(n.y * 0.68 - n.x * 0.52 + n.z * 0.45) ** 12
      if (kind === print) b = 1.06
      if (kind === light) b = 1.66
      if (this.lit) b = 1
      if (dst) {
        const i = dst.next++
        if (pose) {
          const { x, y, z, c, s } = pose
          dst.position.setXYZ(i, x + v.x * c - v.z * s, y + v.y, z + v.x * s + v.z * c)
        } else dst.position.setXYZ(i, v.x, v.y, v.z)
        if (dst.normal) {
          if (pose) dst.normal.setXYZ(i, n.x * pose.c - n.z * pose.s, n.y, n.x * pose.s + n.z * pose.c)
          else dst.normal.setXYZ(i, n.x, n.y, n.z)
        }
        dst.uv.setXY(i, u, t)
        dst.surface.setX(i, id)
        dst.pivot?.setXYZ(i, at[0], at[1], at[2])
        dst.color.setXYZ(i, tint.r * b, tint.g * b, tint.b * b)
      } else {
        this.position.push(v.x, v.y, v.z)
        this.uv.push(u, t)
        this.surface.push(id)
        if (this.lit)
          this.directions.push(Math.round(127 * n.x), Math.round(127 * n.y), Math.round(127 * n.z))
        else if (this.tier) this.center.push(...at)
        this.color.push(tint.r * b, tint.g * b, tint.b * b)
      }
    }
    const count = elementCount(shape, size[0], kind)
    const source = shape.index?.array
    for (let i = 0; i < count; i++) {
      const index = first + (source ? source[i] : i)
      if (dst) dst.index.array[dst.cursor++] = index
      else this.indices.push(index)
    }
  }
  box(
    c: number,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    d: number,
    k = 0,
    yaw = 0,
    tilt = 0,
    roll = 0,
  ) {
    this.add(cube, c, [x, y, z], [width, height, d], k, [tilt, yaw, roll])
  }
  sign(
    label: Label,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    yaw = 0,
    tilt = 0,
    finish = print,
  ) {
    this.add(sheet, 0xffffff, [x, y, z], [width, h, 1], finish, [tilt, yaw, 0], label)
  }
  pot(
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    ratio = 1,
    k = 0,
    sides = this.mobile ? 8 : 12,
  ) {
    this.add(cylinder(ratio, sides), c, [x, y, z], [r, h, r], k)
  }
  rod(c: number, a: V, b: V, r: number, k = 0, sides = 5) {
    const v = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(v),
      l = d.length()
    this.add(
      cylinder(1, sides),
      c,
      v.addScaledVector(d, 0.5).toArray(),
      [r, l, r],
      k,
      new T.Quaternion().setFromUnitVectors(axis, d.normalize()),
    )
  }
  oval(
    c: number,
    x: number,
    y: number,
    z: number,
    rx: number,
    ry: number,
    rz: number,
    roll = 0,
    yaw = 0,
    k = 0,
    full = false,
  ) {
    this.add(full && !this.mobile ? round : low, c, [x, y, z], [rx, ry, rz], k, [0, yaw, roll])
  }
  get indexCount() {
    return this.indices.length
  }
  // Rotate the freshly built fixture's normals along with its positions.
  // The deferred recipes perform the same transform in emit().
  place(from: number, pose: Placement) {
    placePart(this, from, pose)
    const v = this.directions
    for (let i = from; i < v.length; i += 3) {
      const x = v[i],
        z = v[i + 2]
      v[i] = Math.round(x * pose.c - z * pose.s)
      v[i + 2] = Math.round(x * pose.s + z * pose.c)
    }
  }
  mesh(mat: T.Material) {
    return new T.Mesh(this.geometry(), mat)
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.position, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('color', linearTint(this.color))
    g.setAttribute('surface', materialIds(this.surface))
    if (this.lit) g.setAttribute('normal', new T.Int8BufferAttribute(this.directions, 3, true))
    else if (this.tier) g.setAttribute('pivot', new T.Float32BufferAttribute(this.center, 3))
    g.setIndex(this.indices)
    return g
  }
}

export type Placement = { x: number; y: number; z: number; c: number; s: number }
// Bake the coordinates into a street-facing batch only after lighting has
// been computed in store-local coordinates. The detailed and coarse levels
// share this operation so a sticker cannot drift off a vending machine.
export function placePart(b: Batch, from: number, { x, y, z, c, s }: Placement) {
  for (let i = from; i < b.position.length; i += 3) {
    const u = b.position[i],
      d = b.position[i + 2]
    b.position[i] = x + u * c - d * s
    b.position[i + 1] += y
    b.position[i + 2] = z + u * s + d * c
  }
}
type Shape = [T.BufferGeometry, number, V, V, number, V | T.Quaternion, Label]
type Part = { args: Shape; placement?: Placement; order: number; length: number }
// Compact source for a single detail layer. Keep transforms and shared source
// shapes, not expanded attributes or the geometry from the last visit.
export class Recipe extends Batch {
  private parts: Part[] = []
  private count = 0
  private vertices = 0
  private byteIds = true
  placement?: Placement
  order = 0
  override get indexCount() {
    return this.count
  }
  override add(
    shape: T.BufferGeometry,
    color: number,
    at: V,
    size: V,
    kind = 0,
    rotation: V | T.Quaternion = [0, 0, 0],
    label = blank,
  ) {
    const length = elementCount(shape, size[0], kind)
    this.parts.push({
      args: [
        shape,
        color,
        [...at],
        [...size],
        kind,
        rotation instanceof T.Quaternion ? rotation.clone() : [...rotation],
        label === blank ? blank : [...label],
      ],
      length,
      order: this.order,
      placement: this.placement,
    })
    this.labels ||= usesPackaging(kind)
    this.menus ||= kind >= menuInk && kind <= menuLamp
    this.count += length
    this.vertices += shape.attributes.position.count
    this.byteIds &&= byteMaterial(kind)
  }
  // Prepare cut points once. Keep whole parts together, including the pollen
  // and petals of one flower. Shelf recipes retain their original sales order.
  levels() {
    this.parts.sort((a, b) => a.order - b.order)
    const result = new Uint32Array(65)
    for (const p of this.parts) result[p.order + 1] += p.length
    for (let i = 1; i < result.length; i++) result[i] += result[i - 1]
    return result
  }
  override geometry() {
    const dst = buffers(this.vertices, this.count, this.byteIds, this.tier, this.lit)
    for (const { args, placement } of this.parts) this.emit(dst, placement, ...args)
    const g = new T.BufferGeometry()
    g.setIndex(dst.index)
    g.setAttribute('position', dst.position)
    g.setAttribute('uv', dst.uv)
    g.setAttribute('color', dst.color)
    g.setAttribute('surface', dst.surface)
    if (dst.normal) g.setAttribute('normal', dst.normal)
    if (dst.pivot) g.setAttribute('pivot', dst.pivot)
    return g
  }
}

function displayRange(mobile: boolean, tier: number) {
  return (tier === 2 ? 25 : 50) * (mobile ? 0.84 : 1)
}
function stock(
  w: World,
  recipe: Recipe,
  material: T.Material,
  origin: T.Vector3,
  limit: number | undefined,
) {
  let sold = false
  const build = () => {
    const g = recipe.geometry()
    if (sold && limit !== undefined) g.setDrawRange(0, limit)
    return g
  }
  const mesh = new T.Mesh(w.detail ? undefined : build(), material)
  if (w.detail) {
    const { x, z } = origin
    w.detail.register(districtAt(x, z), extent(x, z), displayRange(w.mobile, recipe.tier), {
      mesh,
      build,
    })
  }
  if (limit !== undefined)
    w.light((_, rain) => {
      sold = rain
      if (mesh.geometry.index) mesh.geometry.setDrawRange(0, rain ? limit : Infinity)
    })
  return mesh
}

export function materials(_w: World, tex = paintedSigns()) {
  return { tex }
}
export function detailScale(distance: number, mobile: boolean, tier: number) {
  const finish = displayRange(mobile, tier)
  return 1 - T.MathUtils.smoothstep(distance, 0.66 * finish, finish)
}
export class Store {
  base: Batch
  goods: Recipe
  small: Recipe
  panes: Batch
  private seed: number
  readonly world: World
  readonly origin: T.Vector3
  readonly yaw: number
  readonly width: number
  rainCount?: number
  // Append the interior last in a shop without clear windows. Keep its
  // geometry in the same batches, ready before the door starts to move.
  private screened?: { base: number; glass: number; stock: number; fine: number }
  behindDoor(build: () => void) {
    this.screened = {
      base: this.base.indexCount,
      glass: this.panes.indexCount,
      stock: this.goods.indexCount,
      fine: this.small.indexCount,
    }
    build()
  }
  // Append the time-limited geometry only once the entire shop has been
  // built. Even later window panes and small fixtures must stay permanent.
  private timedDetail?: { visible: (minute: number) => boolean } & (
    { build: () => void } | { fine: number; glass: number }
  )
  scheduleDetail(visible: (minute: number) => boolean, build: () => void) {
    this.timedDetail = { visible, build }
  }

  constructor(world: World, origin: T.Vector3, yaw: number, width: number, seed: number) {
    this.world = world
    this.origin = origin
    this.yaw = yaw
    this.width = width
    this.seed = seed
    this.base = new Batch(0, world.mobile, true)
    this.goods = new Recipe(1, world.mobile, true)
    this.small = new Recipe(2, world.mobile, true)
    this.panes = new Batch(0, world.mobile, true)
  }
  random() {
    return (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  // Build along local +Z, then face the whole unit into the aisle. Avoid
  // a scene node or material per bay, even for glass and tiny price cards.
  fixture(x: number, z: number, yaw: number, make: () => void) {
    const pose = { x, y: 0, z, c: Math.cos(yaw), s: -Math.sin(yaw) }
    const base = this.base.position.length,
      panes = this.panes.position.length
    const outer = this.goods.placement
    this.goods.placement = this.small.placement = outer
      ? {
          x: outer.x + x * outer.c - z * outer.s,
          y: outer.y,
          z: outer.z + x * outer.s + z * outer.c,
          c: outer.c * pose.c - outer.s * pose.s,
          s: outer.s * pose.c + outer.c * pose.s,
        }
      : pose
    try {
      make()
      this.base.place(base, pose)
      this.panes.place(panes, pose)
    } finally {
      this.goods.placement = this.small.placement = outer
    }
  }
  pane(x: number, y: number, z: number, width: number, height: number, yaw = 0, tilt = 0) {
    this.panes.add(sheet, 0xffffff, [x, y, z], [width, height, 1], 0, [tilt, yaw, 0])
  }
  // A recessed front door still faces the weather. Specify cabinet glass
  // explicitly even when the showcase projects out onto the pavement.
  casePane(x: number, y: number, z: number, width: number, height: number, yaw = 0, tilt = 0) {
    this.panes.add(sheet, 0xffffff, [x, y, z], [width, height, 1], 1, [tilt, yaw, 0])
  }
  private leaves: { batch: number; from: number; to: number; shift: number; gate: number }[] = []
  leaf(shift: number, gate = 0) {
    const targets = [this.base, this.panes]
    const starts = targets.map((t) => t.position.length)
    return () =>
      targets.forEach((target, batch) => {
        const from = starts[batch],
          to = target.position.length
        if (from < to) this.leaves.push({ batch, from, to, shift, gate })
      })
  }
  obstacle(x: number, z: number, width: number, depth: number) {
    const pt = new T.Vector3(x, 0, z).applyAxisAngle(axis, this.yaw).add(this.origin)
    this.world.box(pt.x, pt.z, width, depth, this.yaw)
  }
  // Reuse the same lighting and streamed detail for shop-in-shop displays.
  // Their outer building still owns the collision volumes and the schedule.
  private furnished = false
  fit(key: string) {
    if (!this.furnished) {
      furnish(this, key)
      this.furnished = true
    }
  }
  display(key: string, tex: T.Texture) {
    this.fit(key)
    if (this.timedDetail && 'build' in this.timedDetail) {
      const { visible, build } = this.timedDetail
      this.timedDetail = { visible, fine: this.small.indexCount, glass: this.panes.indexCount }
      build()
    }
    const g = new T.Group()
    g.name = 'shop/' + key
    g.userData.frontageWidth = this.width
    g.position.copy(this.origin)
    g.rotation.y = this.yaw
    const rig = shopLighting(key, this.origin, this.width)
    const base = this.base.mesh(
      retailOpaque(tex, rig, undefined, this.base.labels, this.world.mobile, undefined, this.base.menus),
    )
    const glass = this.panes.mesh(retailGlass(this.world, rig))
    g.add(base)
    if (this.panes.indexCount) g.add(glass)
    const near: { mesh: T.Mesh; size: { value: number }; tier: number }[] = []
    const fineShare = { value: 1 }
    for (const batch of [this.goods, this.small]) {
      if (!batch.indexCount) continue
      const size = batch === this.small ? fineShare : { value: 1 }
      const mesh = stock(
        this.world,
        batch,
        retailOpaque(
          tex,
          rig,
          size,
          batch.labels,
          this.world.mobile,
          batch === this.goods && batch.labels ? fineShare : undefined,
          batch.menus,
        ),
        this.origin,
        batch === this.goods ? this.rainCount : undefined,
      )
      near.push({ mesh, size, tier: batch.tier })
      g.add(mesh)
    }
    const world = this.world,
      mobile = world.mobile,
      origin = this.origin,
      timed = this.timedDetail,
      room = this.screened,
      detail = timed && near.find((layer) => layer.tier === 2)?.mesh
    const cooking = steam(world, base, key, origin)
    return {
      g,
      base,
      glass,
      rig,
      update: (eye: { x: number; z: number }, doorOpen = true) => {
        updateDetail(eye, origin, mobile, near)
        // The base persists when stock geometry is released. Only show
        // steam with its equipment, including the first frame on return.
        cooking?.(eye, (!room || doorOpen) && near.every((layer) => layer.mesh.visible))
        if (room) {
          base.geometry.setDrawRange(0, doorOpen ? Infinity : room.base)
          glass.geometry.setDrawRange(0, doorOpen ? Infinity : room.glass)
          // Use the current geometry after the player returns to this block.
          for (const { mesh, tier } of near) {
            const count = tier === 1 ? room.stock : room.fine
            if (mesh.geometry.index) mesh.geometry.setDrawRange(0, doorOpen ? Infinity : count)
          }
        }
        if (timed && detail) {
          const present = detail.visible && timed.visible(world.minute)
          // The streamed geometry may have been unloaded and rebuilt since the last frame.
          if (detail.geometry.index) detail.geometry.setDrawRange(0, present ? Infinity : timed.fine)
          glass.geometry.setDrawRange(0, present ? Infinity : timed.glass)
        }
      },
    }
  }
  // Keep frames, stickers and glass locked together, with no per-door draw.
  slider(base: T.Mesh, glass: T.Mesh, gate = 0) {
    const leaves = this.leaves
      .filter((leaf) => leaf.gate === gate)
      .map(({ batch, from, to, shift }) => {
        const attr = (batch ? glass : base).geometry.getAttribute('position') as T.BufferAttribute
        return { attr, from, to, shift, rest: attr.array.slice(from, to) }
      })
    let previous = 0
    return (slide: number) => {
      if (previous === slide) return
      previous = slide
      for (const { attr, from, to, shift, rest } of leaves) {
        for (let k = from; k < to; k += 3) attr.array[k] = rest[k - from] + shift * slide
        attr.addUpdateRange(from, to - from)
        attr.needsUpdate = true
      }
    }
  }
  finish(key: string, assets: ReturnType<typeof materials>, camera: T.Camera, closedSign?: Label) {
    const { g, base, glass, rig, update } = this.display(key, assets.tex)
    const moveLeaf = this.slider(base, glass)
    const origin = this.origin
    // Avoid capturing source mesh arrays in the update callbacks.
    const world = this.world
    const extra = ['bakery', 'books', 'bottles'].includes(key)
    const openAllDay = hours[key]?.[0] === 0 && hours[key][1] === 24
    const closed = openAllDay ? null : this.shutter(key, closedSign, assets.tex)
    world.tick(() => {
      const phase = world.business?.phase(key) ?? 1
      const slide =
        T.MathUtils.smoothstep(phase, 0.35, 0.433) * (1 - T.MathUtils.smoothstep(phase, 0.58, 0.66))
      moveLeaf(slide)
      const fraction = world.business?.shutter(key) ?? Number(!trading(key, world.minute ?? 1054))
      const glow = world.business?.light(key) ?? 1 - fraction
      if (closed) {
        closed.visible = fraction > 0
        closed.position.y = origin.y + 2.9 * (1 - fraction)
        closed.userData.coverage = fraction
      }
      // The original cornice and awning stay mounted as the grille travels.
      setShopLight(rig.phase, world, glow)
      glass.visible = fraction < 1
      if (key !== 'izakaya') g.visible = !extra || world.detailedShops !== false
      if (key === 'izakaya') g.userData.slide = slide
      update(camera.position, slide > 0)
    })
    this.world.scene.add(g)
    return g
  }
  private shutter(key: string, closedSign: Label | undefined, tex: T.Texture) {
    const b = new Batch(0, this.world.mobile),
      width = this.width,
      base = 0x5b5854
    const frame = key === 'records' || key === 'books' ? 0x33483e : base
    // Keep the front face and guide rails fixed. The thinner backing
    // clears the mouldings and wall lights behind the shutter (z=.245).
    b.box(0x908d87, 0, 1.42, 0.005, width, 3.02, 0.04)
    for (let k = 0; k < 29; k++) {
      const y = 0.085 + k * 0.095
      b.box(0xaeaba6, 0, y, 0.033, width, 0.075, 0.057, metal)
      b.box(0x706d6a, 0, y - 0.036, 0.056, width, 0.015, 0.047)
    }
    for (const x of [0, -width / 2 + 0.08, width / 2 - 0.08])
      b.box(frame, x, 1.434, 0.089, 0.15, 2.891, 0.19, metal)
    b.box(0x434347, 0, 0.044, 0.065, width, 0.102, 0.163)
    b.box(0x514132, 0.75, 1.489, 0.09, 0.65, 0.421, 0.058)
    b.sign(closedSign ?? notice(key), 0.75, 1.489, 0.123, 0.61, 0.376)
    const mesh = b.mesh(
      new T.MeshBasicMaterial({
        map: closedSign ? tex : nameplates(this.world),
        vertexColors: true,
      }),
    )
    // Keep the entire travel of the slats and reinforcing bars free
    // even when someone waits at a closed window until it opens.
    this.obstacle(0, 0.2225, width, 0.445)
    // Translate rigid slats behind the housing. Clip relative to this
    // shop's floor, including the higher pavements south of the park.
    const mat = mesh.material as T.MeshBasicMaterial
    const floor = this.origin.y
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.shopFloor = { value: floor }
      shader.vertexShader =
        'uniform float shopFloor; varying float headroom;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n headroom=(modelMatrix*vec4(position,1.)).y-shopFloor;',
        )
      shader.fragmentShader =
        'varying float headroom;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n if(headroom>2.86) discard;',
        )
    }
    mesh.name = 'shutter/' + key
    mesh.rotation.y = this.yaw
    mesh.position.copy(this.origin).add(new T.Vector3(0, 0, 0.26).applyAxisAngle(axis, this.yaw))
    this.world.scene.add(mesh)
    this.world.light((n) => {
      ;(mesh.material as T.MeshBasicMaterial).color.set(n ? 0x9696a0 : 0xf6f2ec)
    })
    return mesh
  }
}
function updateDetail(
  eye: { x: number; z: number },
  p: T.Vector3,
  mobile: boolean,
  layers: { mesh: T.Mesh; size: { value: number }; tier: number }[],
) {
  const dist = Math.hypot(eye.x - p.x, eye.z - p.z)
  for (const layer of layers) {
    layer.size.value = layer.mesh.geometry.index ? detailScale(dist, mobile, layer.tier) : 0
    layer.mesh.visible = layer.size.value > 0
  }
}
