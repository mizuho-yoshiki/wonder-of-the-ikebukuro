import { glazing, driver, wheelTurn } from './coach'
import * as T from 'three'
import { cabGlass, fitTaxiDoor, taxiCab } from './taxiCab.ts'
export { taxiDoor } from './taxiCab.ts'
import { Batch, metal, light } from '../shops/mesh'
import { bus } from '../streetlife'
import type { World } from '../world'
import { actor } from '../avatar/people'
import type { Kind } from './network'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const ink = 0x18212a,
  alloy = 0xadb6b9,
  rubber = 0x16171a,
  glass = 0x40505b
const disc = new T.CylinderGeometry(1, 1, 1, 24).rotateX(Math.PI / 2)
const torus = new T.TorusGeometry(0.334, 0.022, 6, 28)
const matrix = new T.Quaternion()
const black = 0x101218
const fleet = ['TAXI', '27-16', '58-03', '35-02', '41-08', '63-29', '12-71', '80-36']
const status = ['空車', '乗車中', '実車'] as const
const cells = fleet.length + status.length
const plate = new T.CanvasTexture(
  (() => {
    const c = document.createElement('canvas')
    c.width = cells * 170
    c.height = 128
    const p = c.getContext('2d')!
    for (let j = 0; j < fleet.length; j++) {
      p.fillStyle = ['#fff3ca', '#206153', '#f4f0d9'][j > 2 ? 1 : j]
      p.fillRect(j * 170, 0, 170, 128)
      p.fillStyle = ['#1b3846', '#fff', '#26473d'][j > 2 ? 1 : j]
      p.textAlign = 'center'
      p.font = 'bold 54px sans-serif'
      p.fillText(fleet[j], 85 + j * 170, 96)
      if (j) {
        p.font = 'bold 22px sans-serif'
        p.fillText(j !== 2 ? '練馬 500' : '練馬 302', 85 + j * 170, 35)
      }
    }
    for (const [i, label] of status.entries()) {
      const x = (fleet.length + i) * 170
      p.fillStyle = '#141c23'
      p.fillRect(x, 0, 170, 128)
      p.fillStyle = ['#ff5336', '#ffce57', '#8bebbb'][i]
      p.font = 'bold 74px sans-serif'
      p.fillText(label, x + 85, 91, 149)
    }
    return c
  })(),
)
plate.colorSpace = T.SRGBColorSpace
const labels = new T.MeshBasicMaterial({ map: plate })
function markings(taxi: boolean, rankIndex: number) {
  const tag = rankIndex >= 0 ? rankIndex + 3 : taxi ? 1 : 2
  const sheets: T.PlaneGeometry[] = []
  const rank = taxi && rankIndex >= 0
  const map = (uv: T.BufferAttribute, index: number, start = 0) => {
    for (let j = 0; j < 4; j++) uv.setX(start + j, (index + (j % 2 ? 0.973 : 0.025)) / cells)
  }
  for (const s of [-1, 1])
    for (const roof of taxi ? [true, false] : [false]) {
      const g = new T.PlaneGeometry(roof ? (rank ? 0.455 : 0.375) : 0.327, roof ? 0.117 : 0.169)
      map(g.attributes.uv as T.BufferAttribute, roof ? 0 : tag)
      g.rotateY((s * Math.PI) / 2).translate(
        roof ? 0.11 + s * (rank ? 0.16 : 0.094) : s * 2.298,
        roof ? (rank ? 1.952 : 1.659) : 0.497,
        0,
      )
      sheets.push(g)
    }
  // Change only the UVs on the two illuminated sides of the taxi lamp.
  // The front and back read TAXI and the licence plates stay unchanged.
  const first = sheets.length * 4
  if (rank)
    for (const s of [-1, 1]) {
      const g = new T.PlaneGeometry(0.307, 0.147)
      g.rotateY(s < 0 ? Math.PI : 0).translate(0.11, 1.952, s * 0.239)
      sheets.push(g)
    }
  const mesh = new T.Mesh(mergeGeometries(sheets), labels)
  return {
    mesh,
    display(state: (typeof status)[number]) {
      const uv = mesh.geometry.attributes.uv as T.BufferAttribute
      const index = fleet.length + status.indexOf(state)
      map(uv, index, first)
      map(uv, index, first + 4)
      uv.needsUpdate = true
    },
  }
}
// Sweep slightly crowned cross sections from bonnet to boot. Each strip of
// the cabin has independent glazing, with uninterrupted pillars over it.
function shell(rows: number[][], cabin: boolean) {
  const verts: number[] = [],
    idx: number[] = []
  for (const [x, y, w] of rows) {
    const base = cabin ? 0.886 : 0.238,
      edge = w * (cabin ? 0.707 : 0.93)
    const row = [
      [w, base],
      [w * 0.998, base + (y - base) * 0.29],
      [w * 0.954, base + (y - base) * 0.67],
      [edge, y - 0.051],
      [edge * 0.78, y - 0.012],
      [0, y],
      [-edge * 0.78, y - 0.012],
      [-edge, y - 0.051],
      [-w * 0.954, base + (y - base) * 0.67],
      [-w * 0.998, base + (y - base) * 0.29],
      [-w, base],
    ]
    const i = verts.length / 3
    for (const [z, h] of row) verts.push(x, h, z)
    if (i)
      for (let n = i; n < i + row.length - 1; n++) idx.push(n - 11, n, n + 1, n - 11, n + 1, n - 10)
    if (!i || x === rows.at(-1)![0])
      for (let n = i + 1; n < i + row.length - 1; n++)
        if (!i) idx.push(i, n, n + 1)
        else idx.push(i, n + 1, n)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array((verts.length / 3) * 2), 2))
  return g
}
const hull = shell(
  [
    [-2.25, 0.746, 0.77],
    [-2.134, 0.792, 0.86],
    [-1.68, 0.864, 0.896],
    [-1.18, 0.919, 0.899],
    [0.29, 0.959, 0.89],
    [1.47, 0.993, 0.899],
    [2.12, 0.971, 0.864],
    [2.25, 0.935, 0.789],
  ],
  false,
)
const cabin = shell(
  [
    [-1.203, 0.971, 0.859],
    [-0.571, 1.412, 0.83],
    [-0.434, 1.479, 0.812],
    [0.367, 1.491, 0.814],
    [0.803, 1.45, 0.817],
    [1.59, 0.973, 0.851],
  ],
  true,
)
const estate = shell(
  [
    [-1.21, 0.957, 0.854],
    [-0.597, 1.436, 0.821],
    [-0.38, 1.538, 0.822],
    [0.53, 1.558, 0.831],
    [1.374, 1.512, 0.818],
    [1.831, 0.963, 0.845],
  ],
  true,
)
function saloon(b: Batch, taxi: boolean, color: number, wagon: boolean) {
  const box = b.box.bind(b)
  b.add(hull, color, [0, 0, 0], [1, 1, 1])
  const high = wagon ? 0.067 : 0
  const roof = wagon ? 1.42 : 0.765
  driver(b, -0.148, 1.218, -0.373, taxi)
  for (const side of [-1, 1]) {
    for (const x of [0.074, wagon ? 0.96 : 0.872]) {
      b.box(0x222629, x, 1.019, side * 0.388, 0.2, 0.359, 0.509, 0, 0, 0, -0.12)
      b.oval(
        0x1b2024,
        x + 0.037,
        x > 0.5 ? 1.178 : 1.217,
        side * 0.388,
        0.074,
        0.103,
        0.142,
        0,
        0,
        0,
        true,
      )
    }
    b.rod(color, [-0.534, 1.41 + high, side * 0.581], [roof, 1.425 + high, side * 0.573], 0.042)
    if (wagon)
      b.rod(alloy, [-0.311, 1.566, side * 0.462], [1.21, 1.561, side * 0.462], 0.019, metal)
    b.rod(ink, [-1.102, 0.962, side * 0.051], [-1.047, 0.985, side * 0.585], 0.011)

    b.rod(alloy, [-1.713, 0.844, side * 0.85], [1.54, 0.878, side * 0.864], 0.009)
    b.rod(color, [-2.105, 0.782, side * 0.64], [-1.124, 0.926, side * 0.517], 0.014)
  }
  b.box(color, wagon ? 0.424 : 0.104, 1.451 + high, 0, wagon ? 1.819 : 1.196, 0.069, 1.127)
  b.oval(
    color,
    wagon ? 0.456 : 0.12,
    1.475 + high,
    0,
    wagon ? 1.056 : 0.735,
    0.047,
    0.634,
    0,
    0,
    0,
    true,
  )
  b.box(0x161a1d, -0.709, 0.977, 0, 0.296, 0.114, 1.414)
  b.box(0xab221e, 1.53, 0.999, 0, 0.08, 0.043, 0.445, 8)
  for (const s of [-1, 1]) {
    const z = 0.895 * s
    // Follow the curved cross-section of the glass. The windscreen
    // and rear pillars meet the roof without diagonal stubs in the windows.
    const pillar = (c: number, r: number, points: [number, number, number][]) => {
      for (let k = 1; k < points.length; k++) b.rod(c, points[k - 1], points[k], r)
    }
    pillar(color, 0.043, [
      [-1.188, 0.929, s * 0.822],
      [-0.814, 1.221, s * 0.776],
      [-0.543, 1.42 + high, s * 0.587],
    ])
    pillar(ink, 0.042, [
      [0.125, 0.918, s * 0.836],
      [0.121, 1.265 + high, s * 0.781],
      [0.114, 1.435 + high, s * 0.594],
    ])
    pillar(color, 0.078, [
      [wagon ? 1.766 : 1.523, 0.973, s * 0.79],
      [wagon ? 1.559 : 1.143, 1.241 + high, s * 0.757],
      [roof, 1.414 + high, s * 0.58],
    ])
    b.rod(alloy, [-1.262, 0.884, z * 0.98], [1.614, 0.961, z * 0.965], 0.018, metal)
    box(ink, 0, 0.295, z, 4.107, 0.07, 0.027)
    for (const a of [-0.093, 1.031]) {
      box(alloy, a, 0.784, z * 0.991, 0.175, 0.028, 0.044, metal)
      box(ink, a + 0.15, 0.616, z * 0.991, 0.009, 0.574, 0.014)
    }
    box(ink, -0.796, 1.029, z * 0.98, 0.132, 0.049, 0.268)
    b.oval(color, -0.775, 1.084, s * 1.017, 0.105, 0.071, 0.135, 0, 0, 0, true)
    if (taxi) {
      box(
        color === 0x16795b ? 0xf59533 : color === 0xe6e4db ? 0x2097a8 : 0xd5a748,
        0,
        0.654,
        z,
        4.127,
        color === 0x16795b ? 0.174 : 0.051,
        0.022,
      )
      box(0x2c6255, 0, 0.58, z, 4.105, 0.086, 0.022)
      box(0xf7f6ee, -0.514, 0.656, z * 1.013, 0.429, 0.201, 0.025)
      box(0x126d59, -0.514, 0.656, z * 1.032, 0.209, 0.092, 0.009)
    }
  }
  if (taxi) {
    box(ink, 0.11, 1.548, 0, 0.224, 0.046, 0.46)
    box(0xffedc5, 0.11, 1.643, 0, 0.181, 0.171, 0.4, light)
    box(0xff5e31, -0.952, 1.052, -0.352, 0.072, 0.092, 0.258, light)
  }
}
// Common running gear, grille and lamps. All cars retain the same
// wheel pivots and material ids used by the animation shader below.
function chassis(b: Batch, taxi: boolean, color: number, rank: boolean) {
  const box = b.box.bind(b)
  b.box(ink, 2.25, 0.306, 0, 0.075, 0.107, 1.466)
  b.rod(alloy, [2.17, 0.883, -0.723], [2.17, 0.883, 0.723], 0.019, metal)
  b.oval(alloy, -2.292, 0.673, 0, 0.026, 0.057, 0.078, 0, 0, 0, true)
  if (!rank) box(ink, 0, 0.227, 0, 4.26, 0.088, 1.68)
  box(black, -2.255, 0.605, 0, 0.044, 0.252, 0.996)
  for (let j = 0; j < 5; j++)
    box(alloy, -2.281, 0.521 + j * 0.04, 0, 0.01, 0.014, 0.949 - j * 0.02, metal)
  box(black, -2.23, 0.337, 0, 0.068, 0.083, 1.393)
  for (const s of [-1, 1]) {
    const z = 0.895 * s
    for (const x of [-1.387, 1.352])
      for (let j = 0; j < 13; j++) {
        const a = (Math.PI * (j + 0.5)) / 13
        b.box(
          color,
          x + 0.395 * Math.cos(a),
          0.341 + 0.395 * Math.sin(a),
          s * 0.894,
          0.102,
          0.043,
          0.044,
          0,
          0,
          0,
          a - Math.PI / 2,
        )
      }
    for (const a of [-1.387, 1.352]) {
      for (const [r, d, c, k] of [
        [0.369, 0, ink, 0],
        [0.334, 0.016, rubber, 0],
        [0.232, 0.028, alloy, metal],
        [0.191, 0.035, ink, 0],
        [0.067, 0.068, alloy, metal],
      ]) {
        b.add(disc, c, [a, 0.34, z + s * (d - 0.087)], [r, r, 0.179], k, matrix)
      }
      for (let n = 0; n < 5; n++)
        b.add(
          disc,
          ink,
          [a + 0.044 * Math.cos(1.257 * n), 0.34 + 0.044 * Math.sin(1.257 * n), s * 0.968],
          [0.009, 0.009, 0.015],
          a < 0 ? 9 : 10,
          matrix,
        )
      for (let j = 0; j < (taxi ? 10 : 7); j++)
        box(
          alloy,
          a + 0.137 * Math.cos(j * (taxi ? 0.62832 : 0.8976)),
          0.34 + 0.137 * Math.sin(j * (taxi ? 0.62832 : 0.8976)),
          s * 0.949,
          0.181,
          taxi ? 0.024 : 0.034,
          0.021,
          a < 0 ? 9 : 10,
          0,
          0,
          j * (taxi ? 0.62832 : 0.8976),
        )
    }
    box(ink, -2.213, 0.654, s * 0.63, 0.108, 0.15, 0.363, 0, s * 0.24)
    box(0xedf6ff, -2.224, 0.673, s * 0.629, 0.104, 0.089, 0.371, 7, s * 0.24)
    box(0xa79e94, -2.217, 0.445, s * 0.676, 0.097, 0.043, 0.34, metal, s * 0.25)
    b.rod(alloy, [-2.303, 0.752, s * 0.453], [-2.218, 0.751, s * 0.817], 0.012, metal)
    b.rod(ink, [-2.279, 0.607, s * 0.49], [-2.204, 0.607, s * 0.826], 0.009)
    b.oval(alloy, -2.276, 0.666, s * 0.583, 0.027, 0.051, 0.051, 0, 0, metal)
    box(0xdd8a2c, -2.163, 0.651, s * 0.827, 0.142, 0.089, 0.061)
    box(0x982123, 2.222, 0.781, s * 0.57, 0.109, 0.147, 0.448, 8, s * 0.167)
    box(0xfef0df, 2.232, 0.765, s * 0.436, 0.115, 0.028, 0.182)
    box(ink, s * 2.26, 0.491, 0, 0.067, 0.19, 0.362)
  }
}
function cycle(b: Batch) {
  const frame = 0x44625f
  for (const x of [-0.756, 0.407]) {
    b.add(torus, rubber, [x, 0.356, 0], [1, 1, 1])
    b.add(torus, alloy, [x, 0.356, 0], [0.922, 0.922, 0.44], metal)
    for (let j = 0; j < 10; j++) {
      const dx = 0.312 * Math.cos(0.314 * j),
        dy = 0.312 * Math.sin(0.314 * j)
      b.rod(
        alloy,
        [x + dx, 0.356 + dy, 0.014],
        [x - dx, 0.356 - dy, -0.014],
        0.0035,
        x < 0 ? 9 : 10,
      )
    }
    b.rod(ink, [x, 0.356, 0.088], [x, 0.356, -0.088], 0.029)
    for (const s of [-1, 1])
      b.rod(frame, [x, 0.356, s * 0.051], [x < 0 ? -0.586 : 0, 0.814, s * 0.021], 0.016)
  }
  b.rod(frame, [-0.129, 0.329, 0], [0.012, 0.931, 0], 0.024)
  b.rod(frame, [-0.129, 0.329, 0], [0.403, 0.356, 0], 0.021)
  b.rod(frame, [-0.129, 0.329, 0], [-0.597, 0.815, 0], 0.03)
  b.rod(frame, [-0.006, 0.708, 0], [-0.616, 0.752, 0], 0.02)
  b.rod(alloy, [-0.639, 0.664, 0], [-0.639, 1.136, 0], 0.017)
  b.rod(ink, [-0.653, 1.115, -0.273], [-0.653, 1.115, 0.273], 0.024)
  b.oval(0x392e24, 0, 0.911, 0, 0.163, 0.051, 0.101, 0, 0, 0, true)
  b.box(0xffecbf, -0.741, 0.717, 0, 0.107, 0.079, 0.083, 7)
  b.box(0xde3920, 0.458, 0.624, 0, 0.056, 0.058, 0.074, 8)
  b.add(disc, alloy, [-0.128, 0.327, 0], [0.122, 0.122, 0.09], metal)
}
function paint(b: Batch, cycle: boolean) {
  const color = new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: 32,
    specular: 0x292b30,
    side: T.DoubleSide,
  })
  const braking = { value: 0 },
    spin = { value: 0 },
    night = { value: 0 },
    visibility = { value: 1 }
  color.customProgramCacheKey = () => (cycle ? 'spokes' : 'wheels')
  color.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { braking, spin, night, visibility })
    s.vertexShader =
      'attribute float surface;varying float part;uniform float spin;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
   part=surface;
   if(part>8.5){
   vec2 pivot=vec2(part<9.5?${cycle ? '-0.756' : '-1.387'}:${cycle ? '0.407' : '1.352'},${cycle ? '.356' : '.34'});
   float a=cos(spin),b=sin(spin);
   transformed.xy=mat2(a,b,-b,a)*(position.xy-pivot)+pivot;}`,
      )
    s.fragmentShader =
      'varying float part; uniform float braking,night,visibility;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>visibility)discard;
   if(part<.5){
     float ny=inverseTransformDirection(normal,viewMatrix).y;
     float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
     float gleam=pow(max(0.,1.-abs(ny-.29)),14.);
     outgoingLight=outgoingLight*(.83+.22*ny)+(.095*rim+.072*gleam)*vec3(.83,.94,1.)*(1.-night*.65);
   }
   if(abs(part-7.)<.25)outgoingLight+=vec3(1.,.96,.88)*night*1.82;
   if(abs(part-8.)<.25)outgoingLight+=vec3(1.12,.037,.017)*(.38*night+braking);
   if(abs(part-3.)<.25)outgoingLight+=diffuseColor.rgb*.73;
   #include <opaque_fragment>`,
      )
  }
  const mesh = b.mesh(color)
  mesh.geometry.computeVertexNormals()
  return {
    mesh,
    update: (s: number, brake: boolean, light: number, alpha: number) => {
      spin.value = s / (cycle ? 0.356 : 0.34)
      braking.value = Number(brake)
      night.value = light
      visibility.value = alpha
    },
  }
}
const shade = (() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const g = canvas.getContext('2d')!,
    rad = g.createRadialGradient(32, 32, 3, 32, 32, 32)
  rad.addColorStop(0, '#080809ee')
  rad.addColorStop(0.69, '#09090bc6')
  rad.addColorStop(1, '#08080900')
  g.fillStyle = rad
  g.fillRect(0, 0, 64, 64)
  return new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
  })
})()
export function vehicleModel(w: World, kind: Kind, i: number, rankIndex = -1) {
  const bike = kind === 'bike',
    cab = kind === 'cab',
    coach = kind === 'bus'
  const group = coach ? bus(w) : new T.Group()
  group.name = 'traffic/' + kind
  const b = new Batch(0, w.mobile)
  const axles = group.children.filter((o) => o.name.startsWith('bus/axle/'))
  const wagon = kind === 'car' && i % 3 !== 1
  const rank = cab && rankIndex >= 0
  const windows =
    !coach && !bike
      ? new T.Mesh(
          rank ? cabGlass : wagon ? estate : cabin,
          glazing(() => w.illumination, rank),
        )
      : null
  if (windows) group.add(windows)
  let sliding: Batch | undefined
  if (bike) cycle(b)
  else if (!coach) {
    const color = cab
      ? ([0xe6e4db, 0x151d26, 0xe8b426, 0x16795b, 0xecece6][rankIndex] ?? 0x202831)
      : [0x834537, 0xe1e0da, 0x7f919b, 0x394253, 0xcac8bb][i % 5]
    if (rank) sliding = taxiCab(b, color)
    else saloon(b, cab, color, wagon)
    chassis(b, cab, color, rank)
  } else for (const s of [-1, 1]) b.box(0xc02f27, 5.22, 1.124, s * 0.936, 0.098, 0.19, 0.24, 8)
  const painted = paint(b, bike)
  group.add(painted.mesh)
  const signs = !coach && !bike ? markings(cab, rankIndex) : null
  if (signs) group.add(signs.mesh)
  const movingGlass =
    sliding && windows && signs
      ? fitTaxiDoor(group, sliding, painted.mesh.material, windows.material, signs.display)
      : null
  const shadow = new T.Mesh(
    new T.PlaneGeometry(coach ? 13 : bike ? 2.6 : 6.35, coach ? 4 : bike ? 0.95 : 3.25),
    shade,
  )
  shadow.position.y = 0.027
  shadow.rotation.x = -Math.PI / 2
  group.add(shadow)
  const rider = bike ? actor(group, false, w.season, '#354a60', 42 + i) : null
  if (rider) rider.root.rotation.y = Math.PI / 2
  const crank = new T.Group()
  if (bike) {
    const pedal = new Batch(0, w.mobile)
    for (const s of [-1, 1]) {
      pedal.rod(ink, [0, 0, s * 0.086], [-0.146 * s, 0, s * 0.086], 0.014)
      pedal.box(rubber, -0.146 * s, 0, s * 0.125, 0.074, 0.025, 0.103)
    }
    crank.position.set(-0.128, 0.327, 0)
    crank.add(pedal.mesh(new T.MeshBasicMaterial({ vertexColors: true })))
    group.add(crank)
  }
  return {
    group,
    rider,
    move: (d: number, s: number, brake: boolean, t: number, alpha: number) => {
      for (const axle of axles) axle.rotation.z = wheelTurn(s)
      if (windows) windows.visible = alpha > 0.46
      painted.update(s, brake, w.illumination, alpha)
      if (movingGlass) movingGlass.visible = alpha > 0.46
      if (signs) signs.mesh.visible = d < 53
      shadow.visible = alpha > 0.4
      if (rider) {
        crank.rotation.z = -s * 1.64
        rider.pose(-crank.rotation.z, 0, 0, t, d, false, 3, alpha)
      }
    },
  }
}
