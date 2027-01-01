import { tubs } from './azaleaPlan.ts'
import { c9 } from './junctionAccess.ts'
import { parkStair } from './junctionAccess.ts'
import {
  apronLamps,
  apronTrees,
  apronBeds,
  courtLamps,
  courtTrees,
  shinkoGarden,
  exitHedge,
  junctionTrees,
  liftIvy,
} from './junctionGarden.ts'
import { hall } from './district'
import {
  canopySeasons,
  sprayVertices,
  sprayTriangles,
  ripeness,
  type Spray,
  type TreeSite,
  type Habit,
} from './treeSeasons.ts'
import { fallenLeaves } from './fallenLeaves.ts'
import { theatreLeaves } from './theatreGarden.ts'
import { avenueTrees } from './azaleaPlan.ts'
import { northTrees } from './northStreet.ts'
import { kanameBeds, kanameTrees } from './kanameGarden.ts'
import { crates, counterX, terraceAt } from './cafeDeck.ts'
import { atDial, planeTrees, timepiece, dialShrub } from './clockWalk.ts'
import { troughs } from './approachLayout.ts'
import { elevation } from './pavement.ts'
import { parkFittings } from './parkFittings.ts'
import { beds, bronze, tablet, casework, southPosts, wingPosts } from './parkBoundary.ts'
import { west, winterLights } from './west'
import { parkAccessBounds, parkPosts, parkStands } from './parkAccess.ts'
import * as T from 'three'
import type { Season } from './calendar'
import type { World } from './world'

// Ikebukuro West Gate Park, 2019 layout plan, sheet 1, sampled at 1420 px.
// The water basin is the local origin. Heights and species are estimates
// from Toshima's 2021–22 street photographs, not part of the survey.
const planting: [number, number, number, Habit?][] = [
  [616, 454, 8.4],
  [612, 553, 7.5],
  [587, 611, 7.9],
  [694, 249, 8.6],
  [717, 204, 8.0],
  [762, 208, 7.4],
  [816, 197, 7.6],
  [1094, 347, 7.8],
  [1140, 321, 8.1],
  [1163, 423, 7.6, 'green'],
  [1169, 477, 7.4, 'green'],
  [1168, 523, 7.2, 'green'],
  [1151, 590, 7.3, 'green'],
  [1144, 622, 7.6, 'green'],
  [1136, 659, 7.0],
  [861, 750, 7.9],
  [914, 748, 8.4],
  [959, 727, 7.8],
  [979, 775, 7.8],
  [965, 787, 7.5, 'green'],
  [916, 795, 7.4],
  [881, 800, 7.0, 'green'],
  [850, 792, 6.9],
  [537, 805, 6.6],
  [601, 802, 7.5, 'green'],
]
const edge: [number, number][] = [
  [400, 73],
  [498, 73],
  [581, 80],
  [664, 80],
  [762, 80],
  [849, 86],
  [444, 123],
  [536, 125],
  [626, 124],
  [716, 125],
  [807, 122],
]
const X = (n: number) => (n - 860.5) / 11.27
const Z = (n: number) => (n - 486.5) / 11.27
const { sin, cos, PI } = Math
const tau = 2 * PI
const V = T.Vector3
const up = new V(0, 1, 0)

function texture(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  return t
}

// Within each district, the trunks and sprays take two calls.
// Every branch fork is deterministic across device sizes.
class Surface {
  xyz: number[] = []
  normals: number[] = []
  rgb: number[] = []
  uv: number[] = []
  tri: number[] = []
  vertex(p: T.Vector3, n: T.Vector3, col: T.Color, u: number, v: number) {
    this.xyz.push(p.x, p.y, p.z)
    this.normals.push(n.x, n.y, n.z)
    this.rgb.push(col.r, col.g, col.b)
    this.uv.push(u, v)
  }
  strip(i: number, j: number) {
    this.tri.push(i, i + 1, j, j, i + 1, j + 1)
  }
  build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.tri)
    return g
  }
}

export function park(w: World) {
  let seed = 5831
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const delta = () => random() * 2 - 1
  // Bark ridges taper towards the thin limbs. The same ridges on a fork
  // meet at the same height, helping its texture read as one tree.
  const bark = texture(256, (c) => {
    c.fillStyle = '#bbafa2'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 4700; i++) {
      const x = random() * 256,
        y = random() * 256,
        h = random() ** 2 * 23 + 1
      c.fillStyle = random() > 0.6 ? 'rgba(250,240,228,.34)' : 'rgba(53,39,30,.34)'
      const dx = delta() * 1.7
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + dx, y + h)
      c.lineTo(x + 1 + random() * 2, y + h * 0.3)
      c.fill()
    }
  })
  bark.wrapS = bark.wrapT = T.RepeatWrapping
  // Four cutouts drawn from the centre of each twig to its buds. A dense
  // core retains coverage under minification. Sparse tips break the silhouette.
  const foliage = texture(1024, (c) => {
    for (let k = 0; k < 4; k++) {
      c.save()
      c.translate(256 + 512 * (k % 2), 256 + 512 * Math.floor(k / 2))
      c.beginPath()
      c.rect(-253, -253, 506, 506)
      c.clip()
      const leaf = (x: number, y: number, a: number, l: number) => {
        c.save()
        c.translate(x, y)
        c.rotate(a)
        c.fillStyle = ['#b9c69a', '#e4dfae', '#c9dca7', '#dfe5bb', '#859674', '#a2b187', '#a2b98c'][
          Math.floor(random() * 7)
        ]
        const width = l * (0.31 + random() * 0.21)
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(l * 0.35, -width, l, 0)
        c.quadraticCurveTo(l * 0.43, width, 0, 0)
        c.fill()
        c.fillStyle = 'rgba(255,252,180,.26)'
        c.beginPath()
        c.moveTo(0, 0)
        c.quadraticCurveTo(l * 0.35, -width, l, 0)
        c.fill()
        c.lineWidth = 0.72
        c.strokeStyle = 'rgba(248,244,195,.52)'
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(l * 0.85, 0)
        c.stroke()
        c.restore()
      }
      const twig = (x: number, y: number, a: number, len: number, level: number) => {
        const n = level === 2 ? 5 : 4
        for (let j = 0; j < n; j++) {
          a += delta() * 0.26
          const nx = x + (len / n) * cos(a),
            ny = y + (len / n) * sin(a)
          c.lineWidth = level === 2 ? 2.1 : 1.2
          c.strokeStyle = '#786846'
          c.beginPath()
          c.moveTo(x, y)
          c.lineTo(nx, ny)
          c.stroke()
          const turn = j % 2 === 1 ? 1 : -1
          if (level > 0)
            twig(nx, ny, a + turn * (0.42 + random() * 0.62), len * (0.47 + random() * 0.17), level - 1)
          else {
            leaf(x, y, a + turn * (0.44 + random() * 0.82), 14 + random() * 14)
            if (j === n - 1) leaf(nx, ny, a, 18 + random() * 11)
          }
          x = nx
          y = ny
        }
      }
      for (let i = 0; i < 9; i++) twig(0, 0, (i * tau) / 9 + delta() * 0.14, 80 + random() * 53, 2)
      c.restore()
    }
  })
  const diodes: number[] = [],
    forkLights: number[] = []
  // Keep the rear streets out of the station view and vice versa. Batch
  // per neighbourhood so the renderer can cull the unseen crowns and wood.
  const grove = (name: string) => ({
    name,
    trunk: new Surface(),
    leaves: new Surface(),
    sprays: [] as Spray[],
  })
  const parkTrees = grove('Zelkova'),
    avenue = grove('Park avenue'),
    north = grove('North street'),
    station = grove('Station'),
    south = grove('South street'),
    theatre = grove('Theatre'),
    junction = grove('Gosaro'),
    fork = grove('Futamata')
  let section = parkTrees
  const group = new T.Group()
  // A contiguous tapered tube follows each leader and its offshoots.
  function limb(knots: T.Vector3[], radii: number[], tone: T.Color, sides: number) {
    const ref = new V(0, 0, 1)
    const { trunk } = section
    const start = trunk.xyz.length / 3
    for (let j = 0; j < knots.length; j++) {
      const p = knots[j]
      const tangent = knots[Math.min(j + 1, knots.length - 1)]
        .clone()
        .sub(knots[Math.max(0, j - 1)])
        .normalize()
      const dx = tangent.clone().cross(ref).normalize()
      const dz = tangent.clone().cross(dx)
      const col = tone.clone().multiplyScalar(j === 0 ? 0.68 : 1)
      for (let i = 0; i <= sides; i++) {
        const a = (i * tau) / sides
        const n = dx.clone().multiplyScalar(cos(a)).addScaledVector(dz, sin(a))
        trunk.vertex(p.clone().addScaledVector(n, radii[j]), n, col, i / sides, p.y * 1.42)
        if (j && i < sides) {
          const vi = start + (j - 1) * (sides + 1) + i
          trunk.strip(vi, vi + sides + 1)
        }
      }
    }
  }
  const sites: TreeSite[] = []
  // The same four painted twig patterns serve the crowns and low shrubs.
  // Keep the layout RNG independent of the number of secondary sprays.
  function frond(
    p: T.Vector3,
    size: number,
    angle: number,
    lift: number,
    tone: T.Color,
    habit: Habit = 'hedge',
    tree = 0,
    exposure = 0.48,
  ) {
    const phase = random()
    function cluster(at: T.Vector3, span: number, yaw: number, pitch: number, v: number) {
      const dx = new V(cos(yaw), 0, sin(yaw)).multiplyScalar(span * 0.51)
      const dy = new V(-sin(yaw) * sin(pitch), cos(pitch), cos(yaw) * sin(pitch)).multiplyScalar(
        span * 0.49,
      )
      const normal = new V(-sin(yaw), 0.74, cos(yaw)).normalize()
      const uv = Math.floor(v * 4)
      const { leaves, sprays } = section
      const index = leaves.xyz.length / 3
      const light = Math.max(0, Math.min(1, exposure + 0.19 * sin(2.9 * p.x + p.z * 1.67)))
      sprays.push({ habit, tree, seed: v, light, centre: p.clone() })
      for (let i = 0; i < sprayVertices; i++) {
        const x = i === 4 ? 0.5 : i % 2,
          y = i === 4 ? 0.5 : Math.floor(i / 2)
        const pt = at
          .clone()
          .addScaledVector(dx, x * 2 - 1)
          .addScaledVector(dy, y * 2 - 1)
        if (i === 4) pt.y += span * 0.105
        leaves.vertex(
          pt,
          normal
            .clone()
            .addScaledVector(up, y * 0.8)
            .normalize(),
          tone.clone().multiplyScalar(0.61 + y * 0.64),
          ((uv % 2) + x * 0.985 + 0.0075) * 0.5,
          (Math.floor(uv / 2) + y * 0.985 + 0.0075) * 0.5,
        )
      }
      for (const j of sprayTriangles) leaves.tri.push(index + j)
    }
    if (habit === 'hedge' || habit === 'sapling') {
      cluster(p, size, angle, lift, phase)
      return
    }
    // Break the old 3 m sheets into smaller fans crossing the same twig.
    const span = size * (habit === 'green' ? 0.76 : 0.694)
    cluster(p, span, angle, lift, phase)
    const offset = new V(cos(angle), 0.19, sin(angle)).multiplyScalar(0.125 * size)
    cluster(p.clone().add(offset), span * 0.83, angle + 1.42, lift - 0.78, (phase + 0.381) % 1)
    if (!w.mobile && (phase < 0.58 || habit === 'green'))
      cluster(p.clone().sub(offset), span * 0.81, angle - 1.13, lift + 0.83, (phase + 0.712) % 1)
  }
  const circle = new T.CircleGeometry(1, 20).rotateX(-PI / 2)
  const steel = new T.MeshStandardMaterial({ color: 0x464844, metalness: 0.64, roughness: 0.69 })
  const soil = new T.MeshStandardMaterial({ color: 0x423932, roughness: 1 })
  const shadow = texture(64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(30,23,16,.64)')
    g.addColorStop(0.47, 'rgba(35,30,20,.32)')
    g.addColorStop(1, 'rgba(35,29,20,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false })
  const shadows = new T.Group()
  function contact(x: number, z: number, rx: number, rz: number, yaw = 0) {
    const s = new T.Mesh(circle, shade)
    s.position.set(x, elevation(x, z) + 0.013, z)
    s.scale.set(rx, 1, rz)
    s.rotation.y = yaw
    shadows.add(s)
  }
  function disc(x: number, y: number, z: number, r: number, m: T.Material) {
    const s = new T.Mesh(circle, m)
    s.position.set(x, y, z)
    s.scale.setScalar(r)
    group.add(s)
  }
  const grate = new T.MeshStandardMaterial({
    map: texture(384, (c) => {
      c.fillStyle = '#282723'
      c.fillRect(0, 0, 384, 384)
      c.translate(192, 192)
      for (let r = 86; r < 192; r += 6) {
        c.beginPath()
        c.arc(0, 0, r, 0, tau)
        c.lineWidth = 3.3
        c.strokeStyle = '#504d47'
        c.stroke()
        c.beginPath()
        c.arc(0, 0, r - 0.86, 0, tau)
        c.strokeStyle = '#79766e'
        c.lineWidth = 0.75
        c.stroke()
      }
      for (let i = 0; i < 60; i++) {
        c.rotate(tau / 60)
        c.fillStyle = i % 15 === 0 ? '#191c1d' : '#635f59'
        c.fillRect(85, -1.5, 106, i % 15 === 0 ? 5 : 3)
      }
    }),
    roughness: 0.74,
    metalness: 0.12,
  })
  const gravel = new T.MeshStandardMaterial({
    map: texture(192, (c) => {
      c.fillStyle = '#907d64'
      c.fillRect(0, 0, 192, 192)
      for (let i = 0; i < 12500; i++) {
        c.fillStyle = ['#605545', '#c8b293', '#726555', '#b69f83'][i % 4]
        c.fillRect(96 + 96 * sin(i * 58.11), 96 + 96 * sin(i * 7.47), 1.5, 1.5)
      }
    }),
  })
  // Wind a string of points around the actual tapered limb, not the tree's
  // bounding cylinder. Rendering the whole winter avenue takes a single call.
  function garland(bulbs: number[], knots: T.Vector3[], rr: number[], pitch: number) {
    let phase = 0
    for (let j = 1; j < knots.length; j++) {
      const a = knots[j - 1],
        b = knots[j],
        distance = b.distanceTo(a)
      const n = Math.ceil(distance / (pitch * (w.mobile ? 1.31 : 1)))
      for (let i = 0; i < n; i++) {
        const f = i / n,
          r = rr[j - 1] * (1 - f) + rr[j] * f + 0.024
        phase += 0.82
        bulbs.push(
          a.x + (b.x - a.x) * f + cos(phase) * r,
          a.y + (b.y - a.y) * f,
          a.z + (b.z - a.z) * f + sin(phase) * r,
        )
      }
    }
  }
  function tree(
    px: number,
    pz: number,
    height: number,
    road = false,
    habit: Habit = 'bronze',
    spread = 1,
    pruned = false,
    streetTree?: (typeof kanameTrees)[number],
  ) {
    const x = X(px),
      z = Z(pz)
    const radius = height * (0.014 + random() * 0.006)
    // At the fork the smaller pits and stakes use kanameBounds together
    // with the other obstructions, even in the route tests without foliage.
    if (!streetTree) w.disc(x, z, 0.61)
    const bulbs = streetTree?.lights ? forkLights : road ? undefined : diodes
    const well = !road && pz < 700 && !(px > 1120 && pz > 395)
    const planter = !road && !well
    const roadBase = elevation(x, z)
    const ripening = ripeness(x, z)
    const pit = streetTree?.well ?? (well ? 1.04 : planter ? 0.64 : 0.824)
    sites.push({ x, z, habit, radius: pit })
    contact(x, z, 1.42, 1.42)
    const spray = (pt: T.Vector3, size: number, yaw: number, lift: number, color: T.Color) =>
      frond(
        pt,
        size * Math.sqrt(spread),
        yaw,
        lift,
        color,
        habit,
        ripening,
        (pt.y / height - 0.37) * 1.59,
      )

    if (streetTree?.office) {
      // The flush square collar and removable panels are in kanameFixtures.
      disc(x, roadBase + 0.018, z, 0.212, gravel)
    } else if (!planter) {
      disc(x, roadBase + 0.018, z, pit, steel)
      disc(
        x,
        roadBase + 0.022,
        z,
        streetTree ? pit - 0.024 : well ? 1.013 : 0.799,
        well || streetTree ? grate : gravel,
      )
      if (streetTree) disc(x, roadBase + 0.024, z, pit * 0.449, soil)
      if (well) disc(x, 0.025, z, 0.461, soil)
    }
    const barkTone = new T.Color(habit === 'green' ? 0x918679 : 0xb4a495).multiplyScalar(
      0.73 + random() * 0.38,
    )
    const green = new T.Color().setHSL(
      0.227 + delta() * 0.031,
      0.315 + delta() * 0.095,
      0.55 + delta() * 0.04,
      T.SRGBColorSpace,
    )
    const base = new V(x, road ? roadBase : 0, z)
    const crotch = base.clone().add(new V(delta() * 0.14, 1.75 + random() * 0.55, delta() * 0.14))
    const mid = crotch
      .clone()
      .lerp(base, 0.53)
      .add(new V(delta() * 0.08, 0, delta() * 0.08))
    const stemPoints = [
      base,
      base.clone().setY(base.y + 0.3),
      mid,
      crotch,
      crotch.clone().add(new V(0.1, 1.2, -0.1)),
    ]
    const stemRadii = [radius * 1.52, radius * 1.09, radius, radius * 0.84, radius * 0.46]
    limb(stemPoints, stemRadii, barkTone, road ? 6 : 10)
    if (bulbs) garland(bulbs, stemPoints, stemRadii, 0.018)
    const count = road ? 5 : 7
    const first = random() * tau
    for (let k = 0; k < count; k++) {
      const a = first + (k * tau) / count + delta() * 0.18
      const stem = k === 0
      const lean = stem ? 0.4 : spread * height * ((habit === 'gold' ? 0.143 : 0.21) + random() * 0.108)
      const tip = new V(
        x + cos(a) * lean,
        roadBase + height * (stem ? 0.98 : (habit === 'gold' ? 0.61 : 0.57) + random() * 0.31),
        z + sin(a) * lean,
      )
      const root = crotch.clone().add(new V(0, random() * 0.64, 0))
      const fork = root
        .clone()
        .lerp(tip, 0.47)
        .add(new V(-cos(a) * 0.36, delta() * 0.18, -sin(a) * 0.36))
      const elbow = fork
        .clone()
        .lerp(tip, 0.55)
        .add(new V(delta() * 0.22, 0.16, delta() * 0.22))
      limb(
        [root, fork, elbow, tip],
        [radius * (stem ? 0.84 : 0.43), radius * 0.32, 0.026, 0.009],
        barkTone,
        road ? 4 : 5,
      )
      if (bulbs)
        garland(bulbs, [root, fork, elbow], [radius * (stem ? 0.84 : 0.43), radius * 0.32, 0.026], 0.036)
      for (let i = 0; i < 3; i++) {
        const from = i === 2 ? elbow : fork
        const b = a + (i === 1 ? -1 : 1) * (0.62 + random() * 0.9)
        const peak = from
          .clone()
          .lerp(tip, 0.56)
          .add(new V(cos(b) * 1.02 * spread, 0.48 + delta() * 0.78, sin(b) * 1.02 * spread))
        const knot = from
          .clone()
          .lerp(peak, 0.48)
          .add(new V(delta() * 0.17, 0.22, delta() * 0.17))
        limb([from, knot, peak], [0.033, 0.02, 0.004], barkTone, 3)
        if (bulbs && i !== 1) garland(bulbs, [from, knot, peak], [0.033, 0.02, 0.004], 0.064)
        // Fine woody tips remain connected when the deciduous trees are bare.
        // No layout RNG here: winter garlands must follow the same forks.
        const split = knot.clone().lerp(peak, 0.46)
        for (const side of [-1, 1]) {
          const az = b + side * (0.7 + 0.44 * sin(k + 7 * i))
          const end = peak.clone().add(new V(0.56 * cos(az), 0.32 + 0.22 * cos(i + a), 0.56 * sin(az)))
          const join = side < 0 ? split : peak
          limb([join, end], [0.012, 0.0025], barkTone, 3)
          if (!w.mobile && side > 0) {
            const bud = join.clone().lerp(end, 0.52)
            limb(
              [bud, bud.clone().add(new V(-side * 0.21 * sin(az), 0.24, side * 0.21 * cos(az)))],
              [0.007, 0.001],
              barkTone,
              3,
            )
          }
        }
        const tint = green.clone().multiplyScalar(0.58 + random() * 0.7)
        spray(peak, 2.16 + random() * 0.94, b + 1.5, 0.22 + delta() * 0.75, tint)
        spray(peak.clone().lerp(knot, 0.55), 1.84 + random() * 0.71, b, 1.25 + delta() * 0.35, tint)
      }
      spray(tip, 2.25 + random() * 0.9, a, delta() * 0.6, green)
      spray(
        tip.clone().lerp(elbow, 0.16),
        2.23 + random() * 0.9,
        a + 1.57,
        0.48 + random() * 0.77,
        green,
      )
      spray(
        elbow,
        2.61 + random() * 0.5,
        a + 0.71,
        0.9 + delta() * 0.8,
        green.clone().multiplyScalar(0.59),
      )
    }
    if (pruned) {
      // The civic frontage has slim, column-shaped crowns. Carry foliage
      // down along the main leader with dappled gaps between the layers.
      for (let row = 0; row < 11; row++) {
        const t = row / 10,
          // Even a short, pruned tree starts above the shoulders of
          // pedestrians. Do not scale the bottom tier down to eye level.
          h = height * (0.311 + 0.62 * t) + Math.max(0, 2.89 - 0.311 * height) * (1 - t)
        const radius = 0.533 + 0.339 * Math.sin(t * 3.39)
        for (let j = 0; j < 5; j++) {
          const yaw = first + 2.395 * row + (tau * j) / 5
          const at = new V(
            x + radius * cos(yaw),
            roadBase + h + 0.28 * Math.sin(yaw * 3.1),
            z + radius * sin(yaw),
          )
          const tint = green
            .clone()
            .multiplyScalar(0.529 + 0.298 * t + 0.138 * Math.cos(1.2 * row + yaw))
          spray(
            at,
            3.16 + 0.38 * cos(1.317 * row + yaw),
            yaw + 1.278,
            0.18 + 0.481 * Math.sin(1.6 * yaw),
            tint,
          )
        }
      }
    }
    if (streetTree) return
    // Low, warm-coloured planting in the round tree wells.
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12,
        h = (0.28 + random() * 0.14) * (well ? 0.74 : 1)
      const col = new T.Color().setHSL(
        0.166 + delta() * 0.035,
        0.42,
        0.54 + delta() * 0.09,
        T.SRGBColorSpace,
      )
      const ring = well ? 0.33 : 0.39
      const t = new V(x + cos(a) * ring, h - 0.1 + roadBase, z + sin(a) * ring)
      // Keep random draws stable for the rest of the avenue. The exposed
      // tree wells along the theatre promenade have a bare soil ring.
      if (road && pz < 130 && pz > 50) {
        for (let i = 0; i < 4; i++) random()
        continue
      }
      frond(t, h * 1.82, a + 1.41, delta() * 0.6, col)
      frond(t, h * 1.75, a, delta() * 0.8, col)
    }
  }
  for (const [x, z, h, habit] of planting) tree(x, z, h, false, habit)
  section = avenue
  for (const [x, z] of edge) tree(x, z, 8.7 + random() * 1.8, true)
  section = station
  // The three provisional street trees here crossed the surveyed Hope
  // Center stairs, booths and lamp. The tree by the taxi rank stays.
  {
    const [x, z] = west(-16.17, 18.04)
    tree(x * 11.27 + 860.5, z * 11.27 + 486.5, 7.32 + random() * 1.43, true)
  }
  // Restart at the established seed for the clock walk. Moving station
  // furniture must not rearrange established canopies in other blocks.
  seed = 4269244038
  section = south
  for (const [x, z] of planeTrees)
    tree(x * 11.27 + 860.5, z * 11.27 + 486.5, 5.46 + random() * 0.9, true)
  section = north
  for (const [x, z] of northTrees)
    tree(x * 11.27 + 860.5, z * 11.27 + 486.5, 6.34 + random() * 1.45, true)
  section = theatre
  // Beyond the park drawing, rows framing the west drop-off and the
  // east gallery. These are estimates from ground-level street views.
  for (const [u, v, h] of [
    [9.1, 56.05, 7.45],
    [22.25, 56.05, 7.66],
    [26, 56.05, 7.8],
    [35, -5.85, 8.24],
    [39.82, -9.75, 7.18],
    [55.62, -15.69, 8.3],
  ]) {
    const [x, z] = hall(u, v)
    tree(x * 11.27 + 860.5, z * 11.27 + 486.5, h, true, v > 50 ? 'gold' : 'green')
  }
  // Cool blue in the park (winter photographs 019/020), warm white at
  // the two Rikkyo-dori corners (December 2026).
  function stringLights(points: number[], warm: boolean) {
    const stringGeo = new T.BufferGeometry()
    stringGeo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    const glow = new T.PointsMaterial({
      map: texture(32, (c) => {
        const g = c.createRadialGradient(16, 16, 0, 16, 16, 16)
        g.addColorStop(0, '#fff')
        g.addColorStop(0.16, warm ? '#fff5d9' : '#d0ffff')
        g.addColorStop(0.29, warm ? '#ffd377' : '#38deff')
        g.addColorStop(0.56, warm ? '#ffaa3766' : '#2676bb66')
        g.addColorStop(1, warm ? '#ba5c1200' : '#003b7400')
        c.fillStyle = g
        c.fillRect(0, 0, 32, 32)
      }),
      size: 0.246,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    // Preserve the white pinprick when a bulb is smaller than one pixel at
    // mobile resolution. Attenuate the far side of the plaza to avoid a solid stripe.
    glow.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying float falloff;\n' +
        shader.vertexShader
          .replace(
            '#include <project_vertex>',
            '#include <project_vertex>\nfalloff=1.-smoothstep(25.,75.,-mvPosition.z);',
          )
          .replace(
            '#include <worldpos_vertex>',
            'gl_PointSize = clamp(gl_PointSize, 3.6, 14.);\n#include <worldpos_vertex>',
          )
      shader.fragmentShader =
        'varying float falloff;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          'diffuseColor.a *= falloff;\n#include <opaque_fragment>',
        )
    }
    const strings = new T.Points(stringGeo, glow)
    strings.name = warm ? 'Futamata / winter tree lights' : 'Park / winter tree lights'
    w.scene.add(strings)
    w.tick(() => {
      strings.visible = w.winterView || winterLights(w.season, w.minute)
      glow.opacity = w.winterView ? 0.93 : 0.45 + 0.45 * w.illumination
    })
  }
  stringLights(diodes, false)
  section = parkTrees
  for (const bed of beds) {
    for (let i = 1; i < bed.length; i++) {
      const [a, b] = bed[i - 1],
        [c, d] = bed[i]
      const dist = (u: number[], v: number[]) => Math.hypot(v[0] - u[0], v[1] - u[1])
      const n = Math.ceil(Math.max(dist(a, c), dist(b, d)) / 0.34)
      for (let k = 0; k < n; k++) {
        const q = (k + 0.2 + random() * 0.6) / n
        const x = a[0] + (c[0] - a[0]) * q,
          z = a[1] + (c[1] - a[1]) * q
        const dx = b[0] + (d[0] - b[0]) * q - x,
          dz = b[1] + (d[1] - b[1]) * q - z
        const m = Math.ceil(Math.hypot(dx, dz) / 0.34)
        for (let j = 0; j < m; j++) {
          const f = (j + 0.28 + random() * 0.44) / m
          const h = 0.31 + random() * 0.18 + 0.056 * sin(x * 2.17 + z)
          const p = new V(x + dx * f, h, z + dz * f)
          const t = new T.Color().setHSL(
            0.19 + delta() * 0.043,
            0.4,
            0.315 + delta() * 0.102,
            T.SRGBColorSpace,
          )
          const az = random() * tau
          if (
            Math.hypot(p.x - bronze.x, p.z - bronze.z) < 1.01 ||
            Math.hypot(p.x - tablet.x, p.z - tablet.z) < 0.77 ||
            Math.hypot(p.x - casework.x, p.z - casework.z) < 1.1
          )
            continue
          frond(p, h * 2.54, az, 0.12 + delta() * 0.39, t)
          frond(p, h * 2.48, az + 1.56, 0.62 + delta() * 0.83, t)
          if (!w.mobile || j % 2 === 0)
            frond(p.clone().addScaledVector(up, 0.148), h * 2.36, az + 1.12, 1.42, t)
        }
      }
    }
  }
  section = station
  for (const [x, z] of troughs) {
    const y = elevation(x, z)
    for (let j = 0; j < (w.mobile ? 22 : 32); j++) {
      const p = new V(x + delta() * 0.178, y + 0.65 + delta() * 0.108, z + delta() * 0.439)
      const tint = new T.Color().setHSL(
        0.247 + delta() * 0.036,
        0.468,
        0.298 + delta() * 0.086,
        T.SRGBColorSpace,
      )
      frond(p, 0.77 + random() * 0.245, random() * tau, delta() * 0.43, tint)
      if (j % 2 === 0) frond(p, 0.74, random() * tau, 1.32, tint)
    }
  }
  // Adding theatre beds must not move the park's seeded scenery.
  const beforeGarden = seed
  section = theatre
  theatreLeaves(w, frond)
  // Keep the clock bed in the same seasonal batch as the plane trees.
  // Crossed sprays hide the low core, not the opening under the stone bird.
  section = south
  const plinth = elevation(...timepiece)
  for (let j = 0; j < 9; j++) {
    for (const k of [-1, 1]) {
      const [x, z] = atDial(0.77 + 0.204 * j, 0.202 * k)
      const size = j === 6 ? 0.68 : 0.51 + 0.054 * cos(3.65 * j + k)
      const pt = new V(x, plinth + 0.342 + size * 0.479, z)
      const tone = new T.Color([0x708439, 0x446537, 0x537a39, 0x82914a][(j + k + 2) % 4])
      const a = j * 2.4 + k
      frond(pt, size, a, 0.14, tone)
      frond(pt, size, a + 1.57, -0.37, tone)
      const [lipX, lipZ] = atDial(0.765 + 0.204 * j, 0.308 * k)
      frond(new V(lipX, plinth + 0.552 + 0.048 * sin(j * 1.6), lipZ), 0.425, a + 0.553, 0.243, tone)
      pt.y += size * 0.29
      frond(pt, size, a + 0.7, 1.18, tone)
    }
  }
  for (const [i, [u, y, v]] of dialShrub.entries()) {
    const [x, z] = atDial(u, v)
    const pt = new V(x, plinth + y - 0.047, z)
    const tone = new T.Color(i % 2 ? 0x67994e : 0x537638)
    for (const a of [0, 1.61, 3.37]) frond(pt, 0.476, i * 2.3 + a, 0.39 * cos(a), tone)
  }
  // A narrow verge grows between the steel foot and the paving.
  for (let i = 0; i < 13; i++) {
    const a = (i * tau) / 13
    const [x, z] = atDial(0.352 * cos(a), 0.352 * sin(a))
    frond(
      new V(x, plinth + 0.062, z),
      0.255 + 0.048 * sin(i * 7),
      a,
      0.136,
      new T.Color(i % 2 ? 0x6d832e : 0x788b3d),
    )
  }
  // Individual trailing twigs on the movable timber planters. The same
  // cart coordinates place the canopy, stems, castors and collision boxes.
  section = parkTrees
  for (const [n, mid] of crates.entries()) {
    for (let j = 0; j < 12; j++) {
      const [x, z] = terraceAt(counterX + (j % 2 ? 0.139 : -0.129), mid + 0.137 * ((j >> 1) - 2.5))
      const size = 0.719 + 0.136 * sin(17 * j + n)
      const p = new V(x, 0.772 + 0.117 * cos(j) + 0.106 * n, z)
      const tone = new T.Color([0x557642, 0x76945a, 0x496248, 0x7e8d5d][(j + n) % 4])
      frond(p, size, j * 2.39, 0.16, tone)
      frond(p, size, j * 2.39 + 1.529, -0.425, tone)
      p.y += 0.211
      frond(p, size * 0.837, j * 2.39 + 1.032, 1.1, tone)
    }
  }
  section = north
  seed = 7152
  for (const [x, z, height, habit, spread] of courtTrees)
    tree(x * 11.27 + 860.5, z * 11.27 + 486.5, height, true, habit, spread, true)
  seed = 38745
  for (const [x, z, h, habit, spread] of apronTrees)
    tree(x * 11.27 + 860.5, z * 11.27 + 486.5, h, true, habit, spread)
  // Dense, clipped evergreen hedge below the district sign. Let a few
  // sprays extend past the soil, leaving the edge of the kerb visible.
  for (const boundary of [{ ...parkStair, beds: apronBeds }, shinkoGarden])
    for (const bed of boundary.beds) {
      const n = Math.ceil((bed.width - 0.31) / 0.226),
        m = Math.ceil((bed.length - 0.31) / 0.226)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const u = bed.u + (i - (n - 1) * 0.5) * 0.226 + delta() * 0.051,
            d = bed.d + (j - (m - 1) * 0.5) * 0.226 + delta() * 0.051
          const [x, z] = boundary.at(u, d)
          const y = elevation(x, z) + 0.487 + 0.066 * delta(),
            a = 3.731 * j + 1.117 * i
          const tone = new T.Color([0x2c4721, 0x455924, 0x50652d, 0x49612c, 0x687532][(i + j * 3) % 5])
          const pt = new V(x, y, z)
          frond(pt, 0.725, a, 0.087, tone)
          frond(pt, 0.707, a + 1.6, -0.236, tone)
          frond(pt.add(new V(0, 0.131, 0)), 0.674, a + 1.31, 1.216, tone)
        }
    }
  section = junction
  seed = 25117
  for (const [i, [x, z]] of avenueTrees.entries())
    tree(
      x * 11.27 + 860.5,
      z * 11.27 + 486.5,
      [6.91, 6.27, 6.534, 6.864][i],
      true,
      i === 1 ? 'bronze' : 'green',
      0.61,
      true,
    )
  seed = 12026
  for (const [x, z, height, habit, spread] of junctionTrees)
    tree(x * 11.27 + 860.5, z * 11.27 + 486.5, height, true, habit, spread)
  for (let j = 0; j < 44; j++) {
    const d = (j - 21.5) * 0.193,
      a = j * 1.627
    const tone = new T.Color([0x58742f, 0x829b41, 0x9c9b4e, 0x457329, 0x617b32][j % 5])
    for (const s of [-1, 1]) {
      const [x, z] = exitHedge.at(s * 0.198 + delta() * 0.076, d)
      const y = elevation(x, z) + 0.251 + 0.076 * Math.sin(a * 0.38) + random() * 0.105
      const pt = new V(x, y, z)
      frond(pt, 0.719, a, 0.47, tone)
      frond(pt, 0.646, a + 1.52, -0.184, tone)
      frond(pt.add(new V(0, 0.07, 0)), 0.634, a + 1.36, 1.113, tone)
    }
  }
  // The dark screen over the C9 lift carries dense clusters in summer
  // and winter. Keep occasional trailing shoots clear of the lettering.
  const parapet = elevation(c9.x, c9.z)
  liftIvy(random, (x, y, z, span, angle, pitch, colour) => {
    frond(new V(x, parapet + y, z), span, angle, pitch, new T.Color(colour))
  })
  // Keep the same leaf cards as the C9 hedge. Separate, seeded crowns
  // leave the lower slats visible and clear the lamp bases.
  seed = 742136
  for (const [j, [x, z]] of tubs.entries()) {
    const y = elevation(x, z) + 0.396
    for (let i = 0; i < 15; i++) {
      const a = i * 2.39 + j * 0.7,
        d = 0.174 + 0.046 * delta()
      const pt = new V(x + d * Math.cos(a), y + 0.236 + 0.11 * delta(), z + d * Math.sin(a))
      const tint = new T.Color([0x43662a, 0x354f21, 0x4c6129, 0x536529, 0x687834][(i + j * 2) % 5])
      frond(pt, 0.569, a, 0.171, tint)
      pt.y += 0.126
      frond(pt, 0.513, a + 0.921, 1.027, tint)
      if (j !== 2 || i % 2 === 1)
        frond(
          new V(x + d * 0.614 * Math.cos(a), pt.y + 0.142, z + d * 0.614 * Math.sin(a)),
          0.413,
          a,
          0.983,
          tint,
        )
    }
  }
  section = fork
  seed = 70428
  for (const site of kanameTrees) {
    const {
      at: [x, z],
      height,
      habit,
      spread,
    } = site
    tree(x * 11.27 + 860.5, z * 11.27 + 486.5, height, true, habit, spread, false, site)
  }
  stringLights(forkLights, true)
  for (const {
    at: [cx, cz],
    yaw,
    length,
    width,
    height,
    rail,
  } of kanameBeds) {
    const low = rail === 'low'
    const n = Math.ceil(length / (low ? 0.27 : 0.215))
    const m = low ? 1 : 3
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const u = length * ((i + 0.5) / n - 0.5) + delta() * 0.044
        const d = width * ((j + 0.5) / m - 0.5) * 0.83 + delta() * 0.05
        const x = cx + u * cos(yaw) + d * sin(yaw)
        const z = cz - u * sin(yaw) + d * cos(yaw)
        const a = 2.37 * i + 1.21 * j
        const shade = new T.Color([0x4c6c24, 0x314921, 0x5c7824, 0x536633][(i + 3 * j) % 4])
        const base = elevation(x, z) + height * (0.7 + 0.12 * delta())
        const p = new V(x, base, z)
        frond(p, height * 1.09, a, 0.37, shade)
        frond(p, height * 1.17, a + 1.32, -0.26, shade)
        if (!low) frond(p.add(new V(0, 0.105, 0)), height, a + 1.21, 1.07, shade)
      }
    }
  }
  seed = beforeGarden
  const wood = new T.MeshPhongMaterial({ map: bark, vertexColors: true, shininess: 3 })
  const leafMat = new T.MeshLambertMaterial({
    map: foliage,
    alphaTest: 0.395,
    vertexColors: true,
    side: T.DoubleSide,
  })
  // A small coherent breeze at the crown tips. Keep the centre of each
  // cluster attached to the fork and the baked shadow close to its rest pose.
  const breeze = { value: 0 },
    rain = { value: 0 },
    apronLight = { value: 0 }
  // Interpolate the low shrubs' light from the nearby globes. Evaluate
  // reach on the crown vertices so both profiles share one material.
  const reach = [...apronLamps, ...courtLamps]
    .map(
      ([x, z]) => `
     d=position.xz-vec2(${x.toFixed(4)},${z.toFixed(4)});
     illum=max(illum,1.-smoothstep(.5,51.,dot(d,d)));`,
    )
    .join('')
  w.tick((seconds) => {
    breeze.value = seconds % (Math.PI * 200)
    rain.value = w.wetness
    apronLight.value = w.illumination
  })
  leafMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { breeze, rain, apronLight })
    shader.vertexShader =
      'uniform float breeze,rain,apronLight; varying float lamplight;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      lamplight=.0;
      if(position.y<3.4 && position.x< -31. && position.x> -97. && position.z< -44. && position.z> -82.){
        float illum=.0;
        vec2 d;
        ${reach}
        lamplight=apronLight*illum*(1.-smoothstep(1.3,3.4,position.y));
      }
      vec2 tip = fract(uv*2.)-.5;
      float gust = sin(position.x*.87 + position.z*.34 + 1.6*breeze) + .34*sin(3.1*breeze+position.y*2.43);
      transformed.xz += vec2(.024,-.009) * dot(tip,tip) * gust * (.34+smoothstep(1.5,5.,position.y)) * (1.+rain);
    `,
      )
    shader.fragmentShader =
      'uniform float rain; varying float lamplight;\n' +
      shader.fragmentShader
        .replace(
          '#include <emissivemap_fragment>',
          `
       #include <emissivemap_fragment>
       totalEmissiveRadiance+=lamplight*(diffuseColor.rgb*vec3(.25,.215,.138)+vec3(.0038,.0047,.0023));
      `,
        )
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      diffuseColor.rgb *= vec3(.94,1.,1.12) * (1. - .13*rain);
    `,
        )
  }
  const dress = [parkTrees, avenue, north, station, south, theatre, junction, fork].map(
    ({ name, trunk, leaves, sprays }) => {
      const limbs = new T.Mesh(trunk.build(), wood)
      const crown = new T.Mesh(leaves.build(), leafMat)
      limbs.name = name + ' / stems'
      crown.name = name + ' / crowns'
      limbs.castShadow = limbs.receiveShadow = crown.castShadow = true
      crown.receiveShadow = !w.mobile
      w.scene.add(limbs, crown)
      return canopySeasons(crown.geometry, sprays)
    },
  )

  // Public furniture. The curved benches are made of short timber sleepers
  // on paired steel feet with small enamel plates facing away from the ring.
  const beam = texture(256, (c) => {
    c.fillStyle = '#cda97e'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 850; i++) {
      const x = delta() * 220,
        y = random() * 256
      c.strokeStyle = random() < 0.54 ? 'rgba(105,73,36,.22)' : 'rgba(255,233,189,.27)'
      c.lineWidth = 0.5 + random() * 0.68
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + 39, y + delta() * 3, x + 76, y + delta() * 4, x + 183, y + delta() * 1.7)
      c.stroke()
    }
    for (let i = 0; i < 9; i++) {
      c.lineWidth = 1.8
      c.strokeStyle = 'rgba(97,50,15,.26)'
      c.beginPath()
      c.ellipse(random() * 256, random() * 256, 3 + random() * 5, 1.2 + random() * 1.75, 0, 0, tau)
      c.stroke()
    }
  })
  const lineLight = new T.MeshBasicMaterial({ color: 0xffefd3 })
  const wash = new T.MeshBasicMaterial({
    map: texture(128, (c) => {
      const gradient = c.createLinearGradient(0, 0, 0, 128)
      for (const [i, col] of [
        [0, '#d56c0400'],
        [0.32, '#ff990c38'],
        [0.5, '#ffc367fe'],
        [0.68, '#ff990c38'],
        [1, '#d56c0400'],
      ] as const)
        gradient.addColorStop(i, col)
      c.fillStyle = gradient
      c.fillRect(0, 0, 128, 128)
    }),
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const plane = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  w.light((night) => {
    wash.visible = night
    lineLight.color.setHex(night ? 0xffe9b6 : 0x5c534a)
  })
  const seat = new T.MeshStandardMaterial({ map: beam, roughness: 0.8 })
  const dark = new T.MeshPhongMaterial({ color: 0x2b2c2d, shininess: 19 })
  const enamel = texture(128, (c) => {
    c.fillStyle = '#212528'
    c.fillRect(0, 0, 128, 128)
    c.fillStyle = '#fef6e9'
    c.font = 'bold 13px sans-serif'
    c.textAlign = 'center'
    c.fillText('池袋西口公園', 64, 44)
    c.font = '11px sans-serif'
    c.fillText('GLOBAL RING', 64, 76)
    c.fillRect(12, 54, 104, 2)
    c.font = '8px sans-serif'
    c.fillText('TOSHIMA CITY', 64, 105)
  })
  const plate = new T.MeshStandardMaterial({ map: enamel })
  const cube = new T.BoxGeometry()
  const unit = new T.CylinderGeometry(0.5, 0.5, 1, 10)
  function put(
    g: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    geo: T.BufferGeometry = cube,
  ) {
    const o = new T.Mesh(geo, m)
    o.position.set(x, y, z)
    o.scale.set(sx, sy, sz)
    g.add(o)
    return o
  }
  function arc(radius: number, start: number, end: number, count: number) {
    const step = ((end - start) * PI) / 180 / count
    const length = radius * step - 0.037
    for (let k = 0; k < count; k++) {
      const a = (start * PI) / 180 + (k + 0.5) * step
      const x = radius * cos(a),
        z = radius * sin(a),
        yaw = PI * 0.5 - a
      const g = new T.Group()
      g.position.set(x, 0, z)
      g.rotation.y = yaw
      group.add(g)
      w.box(x, z, length, 0.37, yaw)
      contact(x, z, length * 0.79, 0.58, yaw)
      for (const sign of [-1, 1]) {
        const leg = length * 0.38 * sign
        put(g, dark, leg, 0.106, 0, 0.072, 0.212, 0.204)
        put(g, steel, leg, 0.027, 0, 0.136, 0.04, 0.245)
        put(g, steel, leg, 0.201, 0, 0.164, 0.042, 0.295)
      }
      put(g, seat, 0, 0.322, 0, length, 0.222, 0.335)
      put(g, seat, 0, 0.437, 0, length - 0.008, 0.013, 0.322)
      put(g, lineLight, 0, 0.198, 0, length - 0.14, 0.024, 0.275)
      put(g, wash, 0, 0.017, 0, length + 0.031, 1, 1.18, plane)
      for (const side of [-1, 1])
        for (const t of [-0.38, 0.38]) {
          put(g, steel, length * t, 0.348, side * 0.17, 0.018, 0.018, 0.009, unit).rotation.x = PI / 2
        }
      if (k % 3 === 1) put(g, plate, length * 0.14, 0.317, 0.17, 0.196, 0.136, 0.009)
    }
  }
  arc(20.48, 187, 211, 4)
  arc(20.48, 235, 270, 6)
  arc(22.1, 223, 262, 7)
  arc(21.2, 58, 73, 3)

  const band = new T.MeshStandardMaterial({ color: 0xbcb39f, metalness: 0.45, roughness: 0.45 })
  const light = new T.MeshBasicMaterial({ color: 0xffe5b7 })
  const pool = texture(128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,226,165,.56)')
    g.addColorStop(0.36, 'rgba(238,207,141,.22)')
    g.addColorStop(1, 'rgba(249,195,129,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const pools = new T.MeshBasicMaterial({
    map: pool,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const halo = new T.SpriteMaterial({
    map: pool,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const flares = new T.Group()
  for (const [px, pz] of [
    [465, 108],
    [659, 109],
    [904, 121],
    [1181, 290],
    [1173, 643],
  ]) {
    const x = X(px),
      z = Z(pz)
    const pole = new T.Group()
    pole.position.set(x, 0, z)
    pole.rotation.y = Math.atan2(-x, -z)
    group.add(pole)
    w.disc(x, z, 0.1)
    contact(x, z, 0.62, 0.62)
    put(pole, dark, 0, 2.88, 0, 0.121, 5.76, 0.121, unit)
    put(pole, steel, 0, 0.43, 0, 0.18, 0.86, 0.18, unit)
    put(pole, band, 0, 0.83, 0, 0.193, 0.039, 0.193, unit)
    put(pole, dark, 0, 5.66, 0.31, 0.115, 0.095, 0.73)
    put(pole, steel, 0, 5.7, 0.79, 0.46, 0.126, 0.68)
    put(pole, light, 0, 5.624, 0.82, 0.395, 0.036, 0.52)
    const bulb = new T.Sprite(halo)
    bulb.scale.set(1.96, 1.96, 1)
    bulb.position.set(x + 0.82 * sin(pole.rotation.y), 5.59, z + 0.82 * cos(pole.rotation.y))
    flares.add(bulb)
    disc(x + 1.52 * sin(pole.rotation.y), 0.026, z + 1.52 * cos(pole.rotation.y), 3.84, pools)
  }
  w.scene.add(flares)
  w.light((night) => {
    light.color.set(night ? 0xffedc1 : 0xc3c4bd)
    pools.visible = flares.visible = night
  })
  const dampWood = new T.Color(0xc4b3ac)
  w.tick(() => {
    const water = w.wetness
    wash.opacity = 0.86 + 0.11 * water
    pools.opacity = 0.59 + 0.25 * water
    seat.roughness = 0.8 - 0.44 * water
    seat.color.setHex(0xffffff).lerp(dampWood, water)
  })

  function bollard(x: number, z: number) {
    contact(x, z, 0.25, 0.25)
    put(group, dark, x, 0.4, z, 0.103, 0.8, 0.103, unit)
    put(group, steel, x, 0.027, z, 0.156, 0.05, 0.156, unit)
    put(group, band, x, 0.768, z, 0.105, 0.014, 0.105, unit)
  }
  parkFittings(w)
  for (const [x, z] of [...southPosts, ...wingPosts]) bollard(x, z)
  parkAccessBounds(w)
  for (const [x, z] of parkPosts) bollard(x, z)
  // Freestanding folding barriers. The small label is an original, generic
  // warning on the right as seen from the bus loop.
  const yellow = new T.MeshPhongMaterial({ color: 0xf9c315, shininess: 22 })
  const grey = new T.MeshPhongMaterial({ color: 0x909397, shininess: 12 })
  const decal = new T.PlaneGeometry()
  const notice = new T.MeshLambertMaterial({
    map: texture(256, (c) => {
      c.scale(1, 3)
      c.fillStyle = '#faf9ef'
      c.fillRect(0, 0, 256, 86)
      c.fillStyle = '#bf3024'
      c.beginPath()
      c.arc(40, 43, 28, 0, tau)
      c.fill()
      c.fillStyle = 'white'
      c.fillRect(18, 38, 44, 10)
      c.fillStyle = '#282728'
      c.font = 'bold 27px sans-serif'
      c.fillText('車両進入禁止', 79, 42)
      c.font = '17px sans-serif'
      c.fillText('池袋西口公園', 106, 68)
    }),
  })
  for (const { x, z, yaw, width } of parkStands) {
    const frame = new T.Group()
    frame.position.set(x, 0, z)
    frame.rotation.y = yaw
    group.add(frame)
    contact(x, z, width * 0.78, 0.48, yaw)
    put(frame, yellow, 0, 0.553, 0, width, 0.219, 0.088)
    put(frame, yellow, 0, 0.67, 0, width * 0.83, 0.041, 0.086)
    for (const side of [-1, 1]) {
      const u = side * (width / 2 - 0.155)
      for (const face of [-1, 1]) {
        put(frame, grey, u, 0.302, face * 0.1, 0.049, 0.567, 0.043).rotation.set(
          -face * 0.296,
          0,
          side * 0.133,
        )
        put(frame, dark, u + side * 0.038, 0.026, face * 0.181, 0.077, 0.052, 0.087)
        put(frame, steel, u - side * 0.038, 0.584, face * 0.041, 0.025, 0.009, 0.025, unit).rotation.x =
          PI / 2
      }
      put(frame, grey, u + side * 0.014, 0.2, 0, 0.022, 0.027, 0.26)
      put(frame, notice, 0, 0.555, side * 0.045, 0.639, 0.206, 1, decal).rotation.y = side < 0 ? PI : 0
    }
  }
  const scatter = fallenLeaves(w, sites)
  w.batch(shadows)
  w.batch(group)
  return (season: Season) => {
    for (const update of dress) update(season)
    scatter(season)
  }
}
