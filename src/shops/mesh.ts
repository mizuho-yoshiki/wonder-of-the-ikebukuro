import { byteMaterial, linearTint, materialIds } from '../vertexData.ts'
import { districtAt, extent } from '../detailStream.ts'
import { trading, hours } from '../timetable.ts'
import { nameplates, notice } from './hours.ts'
import * as T from 'three'
import type { World } from '../world'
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
  if (shape instanceof T.CylinderGeometry && radius < 0.12 && kind !== light)
    return shape.groups[0].count + (radius < 0.02 ? 0 : (shape.groups[1]?.count ?? 0))
  return shape.index?.count ?? shape.attributes.position.count
}

export const wood = 1,
  metal = 2,
  light = 3,
  tile = 4,
  print = 5,
  sideTile = 7
// Deferred layers have known sizes. Emit them directly into their final
// typed buffers so walking back through a district needs no transient
// arrays of millions of JS numbers, even on a sudden move from the map.
function buffers(vertices: number, indices: number, byteIds: boolean, tier: number) {
  return {
    next: 0,
    cursor: 0,
    index:
      vertices > 65535
        ? new T.Uint32BufferAttribute(indices, 1)
        : new T.Uint16BufferAttribute(indices, 1),
    position: new T.Float32BufferAttribute(3 * vertices, 3),
    uv: new T.Float32BufferAttribute(2 * vertices, 2),
    color: new T.Float16BufferAttribute(3 * vertices, 3),
    surface: byteIds
      ? new T.Uint8BufferAttribute(vertices, 1)
      : new T.Float32BufferAttribute(vertices, 1),
    pivot: tier ? new T.Float32BufferAttribute(3 * vertices, 3) : undefined,
  }
}

// Local X follows the street, Z points out onto the pavement. Batch opaque
// details by view range, not by colour or product type.
export class Batch {
  position: number[] = []
  color: number[] = []
  uv: number[] = []
  surface: number[] = []
  center: number[] = []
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
  constructor(tier: number, mobile: boolean) {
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
      rotation instanceof T.Quaternion
        ? rotation
        : this.rot.setFromEuler(this.angles.set(...rotation))
    this.transform.compose(v.set(...at), q, n.set(...size))
    this.normals.getNormalMatrix(this.transform)
    const p = shape.attributes.position,
      normal = shape.attributes.normal,
      uv = shape.attributes.uv
    const [x, y, w, h] = label
    const tint = this.tint.setHex(color)
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(this.transform)
      n.fromBufferAttribute(normal, j).applyNormalMatrix(this.normals)
      const u = (x + 2 + (w - 4) * uv.getX(j)) / 2048
      const t = 1 - (y + 2 + (h - 4) * (1 - uv.getY(j))) / 1024
      const id = kind === tile && Math.abs(n.x) > 0.9 ? sideTile : kind
      let b = 0.74 + 0.26 * n.y + 0.1 * n.z - 0.17 * n.x
      if (kind === metal)
        b *=
          0.72 +
          0.25 * Math.sin(n.x * 12) +
          0.68 * Math.abs(n.y * 0.68 - n.x * 0.52 + n.z * 0.45) ** 12
      if (kind === print) b = 1.06
      if (kind === light) b = 1.66
      if (dst) {
        const i = dst.next++
        if (pose) {
          const { x, y, z, c, s } = pose
          dst.position.setXYZ(i, x + v.x * c - v.z * s, y + v.y, z + v.x * s + v.z * c)
        } else dst.position.setXYZ(i, v.x, v.y, v.z)
        dst.uv.setXY(i, u, t)
        dst.surface.setX(i, id)
        dst.pivot?.setXYZ(i, at[0], at[1], at[2])
        dst.color.setXYZ(i, tint.r * b, tint.g * b, tint.b * b)
      } else {
        this.position.push(v.x, v.y, v.z)
        this.uv.push(u, t)
        this.surface.push(id)
        if (this.tier) this.center.push(...at)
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
  sign(label: Label, x: number, y: number, z: number, width: number, h: number, yaw = 0, tilt = 0, finish = print) {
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
  mesh(mat: T.Material) {
    return new T.Mesh(this.geometry(), mat)
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.position, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setAttribute('color', linearTint(this.color))
    g.setAttribute('surface', materialIds(this.surface))
    if (this.tier) g.setAttribute('pivot', new T.Float32BufferAttribute(this.center, 3))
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
        [...label],
      ],
      length,
      order: this.order,
      placement: this.placement,
    })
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
    const dst = buffers(this.vertices, this.count, this.byteIds, this.tier)
    for (const { args, placement } of this.parts) this.emit(dst, placement, ...args)
    const g = new T.BufferGeometry()
    g.setIndex(dst.index)
    g.setAttribute('position', dst.position)
    g.setAttribute('uv', dst.uv)
    g.setAttribute('color', dst.color)
    g.setAttribute('surface', dst.surface)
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

function painted(tex: T.Texture, night: { value: number }, size?: { value: number }) {
  const mat = new T.MeshBasicMaterial({ vertexColors: true, map: tex })
  mat.customProgramCacheKey = () => (size ? 'shop-small' : 'shop-fixed')
  mat.onBeforeCompile = (s) => {
    s.uniforms.night = night
    if (size) s.uniforms.detailSize = size
    s.vertexShader =
      (size ? 'attribute vec3 pivot;uniform float detailSize;\n' : '') +
      'attribute float surface;varying vec4 vShop;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n vShop=vec4(position,surface);' +
          (size ? 'transformed=mix(pivot,position,detailSize);' : ''),
      )
    s.fragmentShader =
      'varying vec4 vShop;uniform float night;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec3 p=vShop.xyz;
    float k=vShop.w;
    float glow=1.-smoothstep(.08,.35,abs(k-3.));
    float label=1.-smoothstep(.08,.35,abs(k-5.));
    float room=1.-smoothstep(-.52,.05,p.z);
    float pool=pow(.5+.5*cos(p.x*4.48),3.);
    float warm=.88+pool*.39+.19*cos(p.y*2.4+1.1);
    float foot=.48+.52*smoothstep(.0,.6,p.y);
    if(abs(k-1.)<.3){
      float grain=sin(p.y*254.+sin(p.x*9.)*2.+p.z*36.);
      diffuseColor.rgb*=.92+.065*grain+.065*cos(p.y*43.+.8*p.x);
    }
    if(abs(k-4.)<.3||abs(k-7.)<.3){
      vec2 section=k>6.5?vec2(p.z*2.8,p.y*5.6):vec2(p.x*2.8,p.y*5.6+p.z*2.8);
      section.x+=mod(floor(section.y),2.)*.5;
      vec2 seam=abs(fract(section)-.5);
      diffuseColor.rgb*=1.-.27*smoothstep(.466,.494,max(seam.x,seam.y));
    }
    vec3 outside=mix(vec3(.95,.98,1.05),vec3(.51,.51,.54),night);
    vec3 inside=vec3(1.09,.94,.8)*warm;
    vec3 light=mix(outside,inside,room)*foot;
    light+=vec3(1.,.66,.37)*night*(.19+.55*pool)*smoothstep(1.35,2.97,p.y);
    light=mix(light,vec3(1.14,1.055,.94),label*.88+glow);
    diffuseColor.rgb*=light;
  `,
      )
  }
  return mat
}
export function materials(w: World, tex = paintedSigns()) {
  const night = { value: 0 }
  w.light((n) => (night.value = +n))
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { night },
    vertexShader: `varying vec3 ray;varying vec3 norm;
  void main(){vec4 world=modelMatrix*vec4(position,1.);ray=world.xyz-cameraPosition;
  norm=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));gl_Position=projectionMatrix*viewMatrix*world;}`,
    fragmentShader: `uniform float night;varying vec3 ray;varying vec3 norm;
  void main(){vec3 d=normalize(ray);float g=pow(1.-abs(dot(norm,d)),3.);
    float shine=.5+.5*cos(19.*d.z-6.*d.y);
    vec3 col=mix(vec3(.36,.55,.74),vec3(.087,.13,.21),night);
    gl_FragColor=vec4(col,.077+.22*g+.076*pow(shine,15.)+.06*max(0.,d.y));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
  })
  return { tex, night, glass, fixed: painted(tex, night) }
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

  constructor(world: World, origin: T.Vector3, yaw: number, width: number, seed: number) {
    this.world = world
    this.origin = origin
    this.yaw = yaw
    this.width = width
    this.seed = seed
    this.base = new Batch(0, world.mobile)
    this.goods = new Recipe(1, world.mobile)
    this.small = new Recipe(2, world.mobile)
    this.panes = new Batch(0, world.mobile)
  }
  random() {
    return (this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0) / 4294967296
  }
  pane(x: number, y: number, z: number, width: number, height: number, yaw = 0, tilt = 0) {
    this.panes.add(sheet, 0xffffff, [x, y, z], [width, height, 1], 0, [tilt, yaw, 0])
  }
  private leaves: { batch: number; from: number; to: number; shift: number }[] = []
  leaf(shift: number) {
    const targets = [this.base, this.panes]
    const starts = targets.map((t) => t.position.length)
    return () =>
      targets.forEach((target, batch) => {
        const from = starts[batch],
          to = target.position.length
        if (from < to) this.leaves.push({ batch, from, to, shift })
      })
  }
  obstacle(x: number, z: number, width: number, depth: number) {
    const pt = new T.Vector3(x, 0, z).applyAxisAngle(axis, this.yaw).add(this.origin)
    this.world.box(pt.x, pt.z, width, depth, this.yaw)
  }
  finish(key: string, assets: ReturnType<typeof materials>, camera: T.Camera, closedSign?: Label) {
    const g = new T.Group()
    g.name = 'shop/' + key
    g.userData.frontageWidth = this.width
    g.position.copy(this.origin)
    g.rotation.y = this.yaw
    const base = this.base.mesh(painted(assets.tex, assets.night))
    const glass = this.panes.mesh(assets.glass)
    g.add(base, glass)
    const near: { mesh: T.Mesh; size: { value: number }; tier: number }[] = []
    for (const batch of [this.goods, this.small]) {
      const size = { value: 1 }
      const mesh = stock(
        this.world,
        batch,
        painted(assets.tex, assets.night, size),
        this.origin,
        batch === this.goods ? this.rainCount : undefined,
      )
      near.push({ mesh, size, tier: batch.tier })
      g.add(mesh)
    }
    const leaves = this.leaves.map(({ batch, from, to, shift }) => {
      const attr = (batch ? glass : base).geometry.getAttribute('position') as T.BufferAttribute
      return { attr, from, to, shift, rest: attr.array.slice(from, to) }
    })
    let previous = 0
    const origin = this.origin,
      mobile = this.world.mobile
    // Avoid capturing source mesh arrays in the update callbacks.
    const world = this.world
    const extra = ['bakery', 'books', 'bottles'].includes(key)
    const openAllDay = hours[key]?.[0] === 0 && hours[key][1] === 24
    const closed = openAllDay ? null : this.shutter(key, closedSign, assets.tex)
    world.tick(() => {
      const phase = world.business?.phase(key) ?? 1
      const slide =
        T.MathUtils.smoothstep(phase, 0.35, 0.433) * (1 - T.MathUtils.smoothstep(phase, 0.58, 0.66))
      if (previous !== slide) {
        previous = slide
        for (const { attr, from, to, shift, rest } of leaves) {
          for (let k = from; k < to; k += 3) attr.array[k] = rest[k - from] + shift * slide
          attr.addUpdateRange(from, to - from)
          attr.needsUpdate = true
        }
      }
      const fraction = world.business?.shutter(key) ?? Number(!trading(key, world.minute ?? 1050))
      const glow = world.business?.light(key) ?? 1 - fraction
      if (closed) {
        closed.visible = fraction > 0
        closed.position.y = origin.y + 2.9 * (1 - fraction)
        closed.userData.coverage = fraction
      }
      // The original cornice and awning stay mounted as the grille travels.
      const dim = 0.133 + 0.867 * glow
      ;(base.material as T.MeshBasicMaterial).color.setScalar(dim)
      for (const l of near) (l.mesh.material as T.MeshBasicMaterial).color.setScalar(dim)
      glass.visible = fraction < 1
      g.visible = !extra || world.detailedShops !== false
      updateDetail(camera, origin, mobile, near)
    })
    this.world.scene.add(g)
    return g
  }
  private shutter(key: string, closedSign: Label | undefined, tex: T.Texture) {
    const b = new Batch(0, this.world.mobile),
      width = this.width,
      base = 0x5b5854
    const frame = key === 'records' || key === 'books' ? 0x33483e : base
    b.box(0x908d87, 0, 1.42, -0.035, width, 3.02, 0.12)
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
    // Translate rigid slats behind the housing, clip above the lintel.
    const mat = mesh.material as T.MeshBasicMaterial
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying float headroom;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n headroom=(modelMatrix*vec4(position,1.)).y;',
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
  camera: T.Camera,
  p: T.Vector3,
  mobile: boolean,
  layers: { mesh: T.Mesh; size: { value: number }; tier: number }[],
) {
  const dist = Math.hypot(camera.position.x - p.x, camera.position.z - p.z)
  for (const layer of layers) {
    layer.size.value = detailScale(dist, mobile, layer.tier)
    layer.mesh.visible = layer.size.value > 0 && !!layer.mesh.geometry.index
  }
}
