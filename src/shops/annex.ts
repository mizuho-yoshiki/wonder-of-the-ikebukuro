import * as T from 'three'
import { elevation } from '../pavement.ts'
import { Batch, light, metal } from './mesh.ts'
import { blank, type Label } from './signs.ts'
import { finish } from '../fixtures.ts'
import type { World } from '../world'
import type { Point } from '../bounds'

export const annexId = '02711809'
// Horizontal sections of the PLATEAU 2025 LOD2 solid. Keep the park-side
// drum and simplify only the rear plant, beyond the playable street.
export function annexSteps(p: Point[]) {
  const shaft = p.slice(12).concat(p.slice(0, 6))
  const back = [p[6]],
    nose = p.slice(8, 12)
  const topBack: Point[] = [
    [2.67, 76.46],
    [2.95, 75.78],
    [5.09, 76.67],
  ]
  const level = (height: number, face: Point[], rear = back, notch = nose) => ({
    height,
    outline: [...rear, ...face, ...notch, ...shaft],
    first: rear.length - 1, // Last rear vertex starts the street-facing span.
    facets: face.length + 1,
  })
  return [
    level(13.17, [p[7]]),
    level(17.07, [
      [20.59, 43.4],
      [19.14, 42.8],
      [19.96, 40.81],
    ]),
    level(20.77, [
      [19.74, 45.47],
      [18.26, 44.88],
      [19.14, 42.8],
      [17.02, 41.95],
      [17.87, 39.95],
    ]),
    level(24.22, [
      [18.92, 47.46],
      [17.43, 46.84],
      [18.25, 44.88],
      [16.15, 44.04],
      [17.02, 41.95],
      [14.96, 41.12],
      [15.77, 39.08],
    ]),
    level(
      28.27,
      [
        [18.05, 49.57],
        [16.55, 48.94],
        [17.43, 46.84],
        [15.39, 45.98],
        [16.15, 44.04],
        [14.12, 43.19],
        [14.96, 41.11],
        [12.99, 40.29],
        [13.84, 38.28],
      ],
      topBack,
    ),
    level(
      31.13,
      [
        [16.47, 49.13],
        [14.35, 48.26],
        [15.23, 46.12],
        [13.13, 45.25],
        [14.02, 43.09],
        [11.89, 42.21],
        [12.86, 39.85],
      ],
      topBack,
      nose.slice(2),
    ),
  ]
}

type Masonry = {
  wall: (a: Point, b: Point, y: number, top: number, uv?: Label, tint?: number, shade?: number) => void
  cap: (p: Point[], y: number, tint: number) => void
}
// One opaque skin for all the folds. Approximate the park canopy, ring,
// skyline and blue sky in the reflection direction. No extra scene passes.
// A filtered panorama with silhouettes at different depths. Draw it once,
// so distant window bars and leaves are mip-filtered on narrow screens.
function reflectedStreet() {
  const sky = document.createElement('canvas')
  sky.width = 1024
  sky.height = 256
  const c = sky.getContext('2d')!
  let seed = 71809
  const next = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const grad = c.createLinearGradient(0, 0, 0, 232)
  grad.addColorStop(0, '#80a6bc')
  grad.addColorStop(0.48, '#b1c0b3')
  grad.addColorStop(1, '#d7ce8b')
  c.fillStyle = grad
  c.fillRect(0, 0, 1024, 256)
  for (let i = 0; i < 26; i++) {
    const x = 41 * i - 12,
      y = 107 + next() * 72
    const color = ['#667b74', '#3d615f', '#516763', '#657779'][i % 4]
    c.fillStyle = color
    c.fillRect(x + 4, y - 6, 17, 9)
    c.fillRect(x, y, 43, 256 - y)
    for (let h = y + 3; h < 244; h += 7) {
      for (let j = 0; j < 7; j++) {
        c.fillStyle = next() < 0.15 ? '#b6b07e' : next() < 0.5 ? '#324443' : '#3d5557'
        c.fillRect(x + j * 6, h, 5, 5)
      }
      c.fillStyle = '#a1a995'
      c.fillRect(x, h + 5, 42, 1)
    }
  }
  for (let i = 0; i < 41; i++) {
    const x = i * 26 + 12,
      y = 157 + next() * 35
    c.fillStyle = '#312e24'
    c.fillRect(x, y, 3, 247 - y)
    for (let j = 0; j < 140; j++) {
      const angle = next() * 6.283,
        r = Math.sqrt(next())
      c.fillStyle = ['#435025', '#1b2e21', '#263424', '#343c21', '#536032'][j % 5]
      c.beginPath()
      c.arc(x + r * 22 * Math.cos(angle), y + r * 28 * Math.sin(angle), 0.7 + next() * 4.6, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.fillStyle = '#333b32'
  c.fillRect(0, 217, 1024, 39)
  const t = new T.CanvasTexture(sky)
  t.wrapS = T.RepeatWrapping
  t.colorSpace = T.SRGBColorSpace
  return t
}

function mirror(w: World) {
  const night = { value: 0 }
  const panorama = reflectedStreet()
  const m = new T.MeshPhongMaterial({ color: 0x7f9691, shininess: 74, specular: 0x93968a })
  m.onBeforeRender = () => {
    night.value = w.illumination
  }
  m.onBeforeCompile = (s) => {
    s.uniforms.annexNight = night
    s.uniforms.annexSky = { value: panorama }
    s.fragmentShader =
      'uniform float annexNight; uniform sampler2D annexSky;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec2 pane=fract(vMapPane);
      vec2 sampleUV=vec2(.5+atan(r.x,r.z)*.159155,.16+.88*r.y);
      vec3 city=texture2D(annexSky,sampleUV).rgb;
      float high=smoothstep(.28,.59,r.y);
      float clouds=.46*sin(r.x*17.+r.y*26.)+.28*cos(r.y*38.-r.x*13.);
      vec3 day=city*(.95+.15*clouds*high);
      float widthY=max(fwidth(vMapPane.y),.0001);
      float strip=1.-smoothstep(.012,.027+widthY,abs(pane.y-.72));
      float warm=smoothstep(.11,.39,city.r-city.b+.52*city.r);
      vec3 dusk=vec3(.005,.013,.024)+city*vec3(.072,.085,.15);
      dusk+=vec3(.49,.254,.09)*warm*(.7+.28*strip)*(1.-high);
      dusk+=vec3(.15,.074,.022)*strip*(1.-smoothstep(.015,.13,widthY))*(1.-high);
      vec2 edge=min(pane,1.-pane);
      vec2 aa=max(fwidth(vMapPane),vec2(.0002));
      vec2 joint=mix(smoothstep(vec2(.004),vec2(.009)+aa*.6,edge),vec2(1.),smoothstep(vec2(.025),vec2(.14),aa));
      outgoingLight=(.11*outgoingLight+mix(day,dusk,annexNight))*(.48+.52*joint.x*joint.y);
      #include <opaque_fragment>`,
      )
    s.vertexShader =
      'varying vec2 vMapPane;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMapPane=uv;')
    s.fragmentShader = 'varying vec2 vMapPane;\n' + s.fragmentShader
  }
  return m
}

export function annex(w: World, out: Masonry, p: Point[], height: number) {
  const frames = new Batch(0, w.mobile)
  const glass = new Batch(0, w.mobile)
  const plane = new T.PlaneGeometry()
  let bottom = 0
  for (const { height: top, outline, first, facets } of annexSteps(p)) {
    out.cap(outline, top, 0x999995)
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i],
        b = outline[(i + 1) % outline.length]
      const x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2,
        dx = b[0] - a[0],
        dz = b[1] - a[1]
      const yaw = Math.atan2(-dz, dx),
        len = Math.hypot(dx, dz)
      if (i < first || i >= first + facets) {
        const drum = z < 38.95 && x < 2
        const color = drum
          ? new T.Color(0xbcc2c6).multiplyScalar(0.54 + 0.46 * Math.exp(-5 * ((x + 1.5) / 4) ** 2)).getHex()
          : 0x818283
        out.wall(a, b, bottom || -0.27, top, undefined, color, 0.84)
        if (drum)
          for (let y = bottom || 0.09; y < top; y += 3.5)
            frames.box(0x6c737a, x, y, z, len, 0.07, 0.053, 0, yaw)
        continue
      }
      const base = bottom || 3.1
      const rows = bottom ? 1 : 3
      const h = (top - base) / rows
      // Plane UVs are in panel units. Keep a shared corner across tiers.
      glass.add(
        plane,
        0xffffff,
        [x, (base + top) / 2, z],
        [len, top - base, 1],
        0,
        [0, yaw, 0],
        [-2, -2, Math.round(len / 2.12) * 2048 + 4, rows * 1024 + 4],
      )
      for (let k = 1; k <= rows; k++) {
        const y = base + h * k
        frames.box(0x4a4540, x, y - 0.09, z, len, 0.18, 0.057, 0, yaw)
        for (const dy of [-0.14, 0]) frames.box(0xe1decf, x, y + dy, z, len, 0.055, 0.109, 0, yaw)
      }
    }
    bottom = top
  }
  frames.box(0xc2c4be, 5.14, 33.7, 46.37, 12.4, 5.18, 11.4, 0, -0.392)
  frames.box(0x8c9598, -3.4, (36.2 + height) / 2, 45.4, 1.25, height - 36.2, 2.34, 0, -0.392)
  frames.box(0x909697, -3.4, 33.65, 45.4, 2.3, 5.2, 4.4, 0, -0.392)
  plane.dispose()
  const skin = glass.mesh(mirror(w))
  // Batch normally renders unlit signs. Reflections need one normal per facet.
  skin.geometry.computeVertexNormals()
  skin.name = 'TOBU ANNEX / curtain wall'
  w.scene.add(skin)
  // The white parapet above the stair profile is distinct from the glass.
  const head: Point[] = [
    [4.82, 36.96],
    [12.69, 40.2],
    [11.85, 42.23],
    [13.98, 43.1],
    [13.08, 45.26],
    [15.19, 46.14],
    [14.31, 48.3],
    [16.43, 49.17],
    [12.27, 59.22],
  ]
  for (let i = 1; i < head.length; i++) {
    const [x, z] = head[i - 1],
      [u, v] = head[i]
    const a = Math.atan2(v - z, x - u)
    frames.box(
      0xe2e4e3,
      (x + u) / 2,
      33.72,
      (z + v) / 2,
      Math.hypot(x - u, z - v) + 0.079,
      5.25,
      0.182,
      0,
      a,
    )
    if (i === 1)
      frames.sign(
        roofName,
        (x + u) / 2 + 0.12 * Math.sin(a),
        34.41,
        (z + v) / 2 + 0.12 * Math.cos(a),
        8.18,
        2.84,
        a,
      )
  }
  const texture = annexBoards(w.mobile)
  finish(w, frames, 'Service wall/Annex rails', [0, 0], 0, 0, texture)
  arcade(w, p, texture)
  postBox(w, texture)
}

const tenants: Label = [0, 0, 1344, 320],
  east: Label = [0, 325, 1344, 176],
  directory: Label = [1360, 0, 352, 720],
  optics: Label = [1350, 737, 680, 175]
const basement: Label = [1024, 512, 300, 130],
  roofName: Label = [0, 510, 938, 133],
  title: Label = [1350, 920, 680, 98],
  garage: Label = [1105, 660, 216, 76],
  parking: Label = [1105, 744, 83, 122],
  availability: Label = [1198, 744, 54, 122],
  safety: Label = [1105, 874, 156, 137],
  entrance: Label = [0, 652, 1096, 360],
  menu: Label = [1724, 0, 318, 700]
function annexBoards(mobile: boolean) {
  const sheet = document.createElement('canvas')
  sheet.width = mobile ? 1024 : 2048
  sheet.height = sheet.width / 2
  const c = sheet.getContext('2d')!
  c.scale(sheet.width / 2048, sheet.width / 2048)
  const rect = (x: number, y: number, a: number, b: number, col: string) => {
    c.fillStyle = col
    c.fillRect(x, y, a, b)
  }
  function text(s: string, x: number, y: number, h: number, max: number, col: string) {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold ' + h + 'px sans-serif'
    c.fillStyle = col
    c.fillText(s, x, y, max)
  }

  const steel = '#21232a',
    ivory = '#f6f4e5'
  // Lettering only. The building name wraps the outside corner.
  const names = ['くら寿司', 'mister Donut', 'Miami Villa', 'ITALIAN']
  for (const side of [0, 1]) {
    const y = 325 * side
    c.save()
    if (side) {
      c.translate(0, 325)
      c.scale(1, 0.55)
      c.translate(0, -325)
    }
    const at = (x: number) => (side ? 1344 - x : x)
    rect(0, y, 1344, 320, steel)
    rect(16, y + 153, 1312, 5, '#999b91')
    text('TOBU', at(128), y + 66, 56, 207, ivory)
    text('ANNEX', at(128), y + 120, 54, 207, ivory)
    for (const [i, s] of names.entries()) {
      const x = at([513, 972, 430, 927][i]),
        cy = y + (i < 2 ? 80 : 236)
      rect(x - 217, cy - 63, 434, 132, '#74746f')
      rect(x - 215, cy - 65, 430, 124, ivory)
      text(s, x, cy, 63, 373, ['#1a1a1c', '#9a1736', '#973f31', '#315139'][i])
    }
    c.restore()
  }
  // Reserve white for untextured parts. Keep it off both directories.
  rect(...blank, 'white')
  rect(...optics, '#ffdd58')
  text('メガネドラッグ', 1690, 824, 77, 580, '#153372')
  rect(...title, steel)
  text('T O B U   A N N E X', 1690, 970, 59, 586, ivory)
  rect(...directory, steel)
  text('TOBU ANNEX', 1536, 48, 39, 312, ivory)
  for (let i = 0; i < 9; i++) {
    rect(1374, 94 + i * 67, 324, 1, '#b3ad9d')
    text(['8F', '7F', '6F', '5F', '4F', '3F', '2F', '1F', 'B1'][i], 1409, 128 + i * 67, 23, 58, ivory)
    for (let j = 0; j < 2; j++)
      rect(1463, 119 + i * 67 + j * 15, 151 + 43 * Math.sin(i + j * 21), 6, '#9b9d9a')
  }
  rect(...menu, '#353530')
  text('ご案内', 1883, 61, 42, 255, ivory)
  for (let i = 0; i < 5; i++) {
    rect(1744, 111 + 115 * i, 277, 104, ivory)
    text([...names, 'メガネドラッグ'][i], 1882, 164 + 115 * i, 37, 236, i % 2 ? '#9d4239' : '#2d3131')
  }
  rect(...basement, ivory)
  text('くら寿司', 1174, 554, 59, 247, steel)
  rect(1027, 595, 294, 41, '#ae2223')
  text('B1F', 1174, 617, 38, 220, ivory)
  rect(...roofName, '#c1c3c2')
  text('住 宅 設 備 の 総 合 商 社', 468, 538, 32, 730, steel)
  text('小　泉', 468, 600, 88, 602, '#30364a')
  rect(...garage, steel)
  text('TOBU ANNEX', 1198, 671, 13, 179, ivory)
  rect(1116, 684, 195, 1, ivory)
  text('東武アネックスビル駐車場', 1213, 698, 18, 199, ivory)
  text('東武百貨店 契約駐車場', 1213, 722, 18, 199, ivory)
  rect(...parking, ivory)
  text('高さ制限', 1147, 757, 14, 77, steel)
  text('1.6 M', 1147, 778, 18, 77, steel)
  text('P', 1147, 825, 66, 69, '#163e7c')
  rect(...availability, ivory)
  rect(1198, 744, 54, 61, '#982821')
  text('満', 1225, 774, 41, 51, ivory)
  text('空', 1225, 836, 41, 51, '#222734')
  rect(...safety, ivory)
  rect(1110, 880, 146, 36, '#ae2223')
  text('止まれ', 1183, 899, 28, 134, ivory)
  text('車高制限', 1183, 942, 21, 132, steel)
  text('1.6M', 1183, 983, 39, 129, steel)
  rect(...entrance, '#11191a')
  for (let i = 0; i < 10; i++) {
    const x = i * 110
    rect(x, 660, 105, 337, ['#29353a', '#2d2e2c', '#34433a'][i % 3])
    for (let j = 0; j < 4; j++) {
      rect(x, 778 + j * 47, 105, 7, '#695537')
      for (let k = 0; k < 6; k++)
        rect(
          x + k * 17,
          754 + j * 47,
          14,
          18 + 6 * Math.sin(k + j),
          ['#987853', '#967045', '#d6bf87', '#e7e2c8', '#58463e'][(j * k + i) % 5],
        )
    }
    rect(x + 11, 705 + Math.sin(i) * 14, 84, 6, '#fcdf9f')
    rect(x, 660, 105, 350, 'rgba(15,25,29,.36)')
    rect(x, 660, 32, 350, 'rgba(157,198,193,.135)')
  }
  const t = new T.CanvasTexture(sheet)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// Arcade glass sits behind the overhead outline. Shift both street
// faces inwards and keep the free-standing pier as its own obstacle.
const recess = 1.63
export function annexBase(p: Point[]) {
  const [x, z] = p[7]
  const angle = Math.atan2(z - p[8][1], p[8][0] - x)
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const inside = (i: number, a: number, b: number): Point => [
    p[i][0] + a * c + b * s,
    p[i][1] - a * s + b * c,
  ]
  return [
    ...p.slice(0, 7),
    inside(6, recess, 0),
    inside(7, recess, -recess),
    inside(8, 0, -recess),
    ...p.slice(8),
  ]
}

// Channel sections are bedded into the door and terminate in rails or
// jambs. Keep the relief, side bevels and sightlines, omit buried faces.
function channel(axis: 'x' | 'y') {
  const section = new T.BoxGeometry()
  const indices = section.index!.array
  const first = axis === 'x' ? 12 : 0
  section.setIndex([...indices.slice(first, first + 12), ...indices.slice(24, 30)])
  return section
}

const jamb = channel('y')
const bead = channel('x')
const edging = new T.PlaneGeometry()
// Countersunk iron discs, flush with the cement and viewed from above.
const grip = new T.CircleGeometry(1, 8).rotateX(-Math.PI / 2)
// The back of each sample drink is behind the opaque display panel.
const sample = new T.CylinderGeometry(0.905, 1, 1, 4, 1, false, -Math.PI / 2, Math.PI)

// Southern end of the existing Annex. One recessed parking lift, directly
// north of Yoro. All fixtures stay in the existing static batch. The limit
// of the current walk is 9 m before this bay. There is no new player route.
function annexGarage(b: Batch, pitch: number) {
  const zinc = 0x93928e,
    rail = 0x524e48,
    dark = 0x383639,
    cream = 0xe4dbce
  const z = -5.78
  b.box(0x696960, pitch / 2, -0.139, -2.913, pitch, 0.179, 5.891)
  b.box(0x4a4848, pitch / 2, 3.044, (z - recess) / 2, pitch, 0.228, -z - recess + 0.025)
  b.box(0x736e67, pitch / 2, 1.44, z - 0.09, pitch, 3.075, 0.16)
  for (const x of [0.084, pitch - 0.074]) b.box(0x736e67, x, 1.441, z / 2, 0.154, 3.023, -z)
  for (const x of [1.122, 2.018, 2.912, 3.807, 4.696])
    for (const d of [-0.32, -1.202, -2.084, -2.966, -3.848, -4.73, -5.612])
      b.add(grip, 0x53524e, [x, -0.0405, d], [0.091, 1, 0.091])
  for (const x of [0.926, 2.752, 4.587]) {
    b.box(rail, x, 2.909, -3.368, 0.112, 0.05, 1.073)
    b.box(0xf1eadb, x, 2.872, -3.368, 0.071, 0.037, 1.037, light)
  }
  // Sliding leaf, inspection window, stop signal, control and staff door.
  b.box(0x4d4a48, 2.051, 1.139, z + 0.063, 3.091, 2.373, 0.163)
  b.box(0x96918d, 2.051, 1.066, z + 0.179, 2.899, 2.24, 0.092, metal)
  b.box(0x797770, 2.051, 0.883, z + 0.231, 2.888, 0.021, 0.022)
  b.box(0x413e3d, 2.878, 1.209, z + 0.238, 0.515, 0.283, 0.047)
  b.sign(safety, 1.804, 1.442, z + 0.236, 0.834, 0.756)
  b.box(dark, 2.063, 2.578, z + 0.102, 0.521, 0.277, 0.265)
  b.box(0xc22c21, 2.063, 2.578, z + 0.237, 0.398, 0.164, 0.012, light)
  b.box(0xb7ab9d, 4.563, 1.014, z + 0.064, 0.803, 2.14, 0.109)
  b.box(0x292426, 4.819, 1.063, z + 0.168, 0.178, 0.047, 0.089)
  b.box(zinc, 3.853, 1.244, z + 0.143, 0.394, 0.973, 0.316)
  b.box(dark, 3.853, 1.413, z + 0.309, 0.311, 0.509, 0.035)
  for (let i = 0; i < 3; i++)
    b.box(i === 0 ? 0xd84b39 : cream, 3.861, 1.519 - i * 0.134, z + 0.335, 0.119, 0.038, 0.021)
  // Small empty/full lightbox at the left of the clear driver view.
  b.box(0x1d2124, 1.173, 2.604, -0.032, 2.112, 0.662, 0.184)
  b.sign(garage, 1.314, 2.605, 0.065, 1.822, 0.619)
  b.sign(availability, 0.262, 2.607, 0.063, 0.262, 0.613)
  b.box(rail, 0.303, 1.179, -0.164, 0.332, 2.561, 0.333)
  b.box(zinc, 0.307, 2.024, 0.053, 0.267, 0.412, 0.147, metal)
  b.rod(zinc, [0.302, 2.176, 0.039], [0.302, 2.305, 0.039], 0.016, metal)
  // Blue drinks machine against the left reveal. Lettering is on the side
  // facing traffic. Rows, selection keys and the recessed flap have depth.
  const x = 0.591
  b.box(dark, x, 0.009, 0.358, 0.877, 0.166, 0.596)
  b.box(0x1b4278, x, 0.919, 0.354, 0.898, 1.712, 0.686)
  b.box(0xcaced1, x, 1.259, 0.704, 0.796, 0.853, 0.041)
  b.sign(parking, x, 0.421, 0.718, 0.31, 0.434)
  b.box(dark, x + 0.24, 0.302, 0.736, 0.148, 0.261, 0.092)
  for (let row = 0; row < 3; row++) {
    const y = 1.541 - row * 0.266
    for (let j = 0; j < 7; j++) {
      const u = x + (j - 3) * 0.102
      b.add(
        sample,
        [0x5482a2, 0xb3473a, 0x536a38, 0xb69353][(j + row * 2) % 4],
        [u, y, 0.724],
        [0.034, 0.157, 0.043],
      )
      b.box(dark, u, y - 0.102, 0.743, 0.051, 0.018, 0.027)
    }
    b.box(cream, x, y - 0.124, 0.743, 0.768, 0.028, 0.056)
  }
  for (const x of [pitch - 0.26, 3.425]) {
    b.box(rail, x, 2.839, 0.046, 0.314, 0.19, 0.331)
    b.box(0x847864, x, 2.805, 0.218, 0.179, 0.068, 0.018)
  }
}

function arcade(w: World, p: Point[], tex: T.CanvasTexture) {
  w.polygon(annexBase(p))
  // Both elevations use the same NE corner. Positive depth faces the road.
  for (const front of [true, false]) {
    const [x, z] = front ? p[7] : p[6],
      end = front ? p[8] : p[7]
    const length = Math.hypot(end[0] - x, end[1] - z),
      yaw = Math.atan2(z - end[1], end[0] - x)
    const b = new Batch(0, w.mobile)
    const bays = front ? 3 : 7,
      pitch = (length - recess) / bays
    const setBack = front ? recess : 0
    const center = setBack + (length - recess) / 2
    const garageSpan = front ? 0 : pitch
    if (!front) annexGarage(b, pitch)
    b.box(0x202026, center + garageSpan / 2, 1.42, -0.12 - recess, length - recess - garageSpan, 3.41, 0.24)
    b.box(0x696362, length / 2, 3.06, 0.27 - recess / 2, length, 0.26, 0.57 + recess)
    b.box(0xaca999, length / 2, 2.972, 0.56, length, 0.059, 0.048)
    const endWall = front ? length - 0.08 : 0.08
    if (front) b.box(0x645f58, endWall, 1.49, -recess / 2, 0.16, 3.08, recess)
    const accent = front ? 0.35 : length - 0.35
    b.box(0x343334, accent, 1.46, -0.35, 0.7, 3.06, 0.7)
    b.sign(basement, accent, 1.56, 0.006, 0.65, 1.13)
    b.box(0x24304a, accent, 0.53, 0.022, 0.69, 0.29, 0.036)
    if (front)
      w.box(
        x + 0.35 * Math.cos(yaw) - 0.35 * Math.sin(yaw),
        z - 0.35 * Math.sin(yaw) - 0.35 * Math.cos(yaw),
        0.72,
        0.72,
        yaw,
      )
    for (let i = front ? 0 : 1; i < bays; i++) {
      const u = setBack + i * pitch
      const doors = front || i >= 5
      b.sign(entrance, u + pitch / 2, 1.52, 0.018 - recess, pitch - 0.19, 2.68)
      if (doors) {
        b.box(0x151b1d, u + pitch * 0.51, 1.34, 0.035 - recess, pitch * 0.73, 2.59, 0.02)
        for (let m = 0; m < 5; m++)
          b.add(
            bead,
            0x605d4e,
            [u + pitch * 0.51, 0.08 + m * 0.069, 0.056 - recess],
            [pitch * 0.62, 0.029, 0.03],
          )
        for (let m = 0; m < 4; m++)
          b.add(
            bead,
            0xb9a481,
            [u + pitch * 0.5, 2.24 - 0.15 * m, 0.066 - recess],
            [pitch * (0.49 - 0.081 * m), 0.029, 0.044],
            light,
          )
      }
      b.box(0x3c3833, u + pitch / 2, 0.08, 0.07 - recess, pitch, 0.15, 0.152)
      for (let j = 0; j < 5; j++) {
        b.add(jamb, 0x272627, [u + (pitch * j) / 5, 1.47, 0.082 - recess], [0.091, 2.89, 0.142])
        if (!w.mobile)
          b.add(edging, 0xb4b0a0, [u + (pitch * j) / 5 + 0.022, 1.47, 0.155 - recess], [0.018, 2.89, 1])
        if (j === 2 || j === 3)
          b.box(0xcdc6ae, u + (pitch * j) / 5 + 0.07, 1.13, 0.172 - recess, 0.033, 0.58, 0.058)
      }
      b.box(0x25262c, u + pitch * 0.5, 2.37, 0.124 - recess, pitch, 0.087, 0.081)
      b.box(0xffedce, u + pitch * 0.5, 2.9, 0.35, pitch * 0.62, 0.04, 0.075, light)
      b.box(0x787773, u + 0.21, 1.51, 0.124 - recess, 0.425, 3.02, 0.253)
      b.box(0x423f3a, u + 0.21, 0.115, 0.126 - recess, 0.437, 0.23, 0.268)
      if (!front && i < bays - 2) {
        b.box(0x1c2324, u + pitch * 0.5, 2.89, 0.22, pitch - 0.04, 0.69, 0.47)
        if (i === 1 || i === 2) b.sign(optics, u + pitch / 2, 2.88, 0.461, pitch - 0.21, 0.68)
        else b.sign(title, u + pitch / 2, 2.88, 0.461, 3.5, 0.41)
      }
    }
    const span = front ? 9.31 : 10.22,
      start = front ? -0.51 : length - span + 0.51
    b.box(0x212326, start + span / 2, 4.14, 0.249, span, 2.4, 0.56)
    b.sign(front ? tenants : east, start + span / 2, 4.14, 0.537, span - 0.24, 2.29)
    for (const y of [2.99, 5.31]) b.box(0x999890, start + span / 2, y, 0.567, span, 0.07, 0.08)
    if (front) {
      // Barrel vault above the recessed doors, divided into six curved ribs.
      const vaultCenter = (start + span + length) / 2
      for (let j = 0; j < 8; j++) {
        const a = ((j + 0.5) * Math.PI) / 16
        const y = 3.12 + 1.33 * Math.sin(a),
          d = 1.33 * Math.cos(a)
        b.box(j < 4 ? 0x394336 : 0x707761, vaultCenter, y, d, 6.53, 0.275, 0.049, 0, 0, -a)
        for (let i = 0; i <= 6; i++)
          b.box(0xb9b5a1, vaultCenter - 3.26 + 1.087 * i, y, d, 0.067, 0.281, 0.117, 0, 0, -a)
        if (j === 3 || j === 6) b.box(0xbcb8a9, vaultCenter, y, d + 0.043, 6.53, 0.065, 0.059)
      }
      b.box(0x5b5a55, vaultCenter, 2.99, 0.71, 6.72, 0.19, 1.49)
      b.sign(title, vaultCenter, 2.53, 0.21 - recess, 3.78, 0.36)
      for (const u of [vaultCenter - 3.06, vaultCenter + 3.06]) {
        b.box(0x454345, u, 1.32, 0.149 - recess, 1.05, 2.65, 0.31)
        b.sign(u < vaultCenter ? menu : directory, u, 1.42, 0.318 - recess, 1, 2.18)
      }
    }
    finish(w, b, front ? 'Service wall/Annex north' : 'Service wall/Annex east', [x, z], yaw, 0, tex)
    const line = 0.14 - recess
    w.box(
      x + Math.cos(yaw) * center + line * Math.sin(yaw),
      z - Math.sin(yaw) * center + line * Math.cos(yaw),
      length - recess,
      0.28,
      yaw,
    )
  }
}

// Approximate position opposite the station-side footway. The mail box
// belongs to the pavement, outside the walking line and the waiting area.
function postBox(w: World, tex: T.CanvasTexture) {
  const x = 18.23,
    z = 52.49,
    angle = 1.18
  const b = new Batch(0, w.mobile)
  b.box(0x6d6b69, 0, 0.053, 0, 0.69, 0.112, 0.438)
  b.box(0x48454c, 0, 0.241, 0, 0.399, 0.42, 0.29)
  b.box(0xbb2417, 0, 0.933, 0, 0.806, 1.065, 0.458)
  b.box(0xdc311d, 0, 1.461, 0, 0.84, 0.075, 0.489)
  b.box(0xca2516, 0, 1.317, 0.241, 0.841, 0.112, 0.171)
  b.box(0x8f1e16, 0, 0.586, 0.232, 0.009, 0.355, 0.012)
  for (const d of [-0.203, 0.203]) {
    b.box(0x561c19, d, 1.198, 0.245, 0.33, 0.091, 0.059)
    b.box(0xefddd0, d, 1.12, 0.239, 0.311, 0.048, 0.034)
    b.box(0xdf4734, d, 0.754, 0.232, 0.336, 0.011, 0.022)
  }
  b.box(0xebe4da, -0.211, 0.917, 0.241, 0.167, 0.201, 0.033)
  for (const y of [0.953, 1.008]) b.box(0xfff4e2, 0.064, y, 0.236, 0.189, 0.024, 0.023)
  b.box(0xfff4e2, 0.064, 0.897, 0.236, 0.022, 0.111, 0.023)
  w.box(x, z, 0.86, 0.57, angle)
  finish(w, b, 'Service wall/Annex post', [x, z], angle, elevation(x, z), tex)
}
