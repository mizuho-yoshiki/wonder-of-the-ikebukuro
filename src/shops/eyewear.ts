import * as T from 'three'
import { Batch, metal, light } from './mesh.ts'
import type { World } from '../world'
import type { Point } from '../bounds'
import { coverageMask, facadeBlend } from './opticianLevel.ts'

// Bel Building. Its short diagonal return is a third glazed bay, between the
// two lettered fronts. Keep the survey polygon solid behind the shop windows.
export const glassesCorner = 'cfb5cd6d'
export const glassesParapet = 31.89 // excludes the rooftop penthouse
const materials = new WeakMap<World, T.Material>()
const black = 0x1e1e24,
  trim = 0x474950,
  pale = 0xe2ddd3

function displays(w: World) {
  const cached = materials.get(w)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = w.mobile ? 1024 : 2048
  canvas.height = canvas.width / 2
  const c = canvas.getContext('2d')!
  if (w.mobile) c.scale(0.5, 0.5)
  c.fillStyle = '#1c1c21'
  c.fillRect(0, 0, 2048, 1024)
  c.fillStyle = '#fff'
  c.fillRect(915, 470, 190, 122)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  // A physical light box, frosted lettering and a simple white frame icon.
  for (const row of [0, 1]) {
    c.fillStyle = row ? '#a2a5a6' : '#1c1c21'
    c.fillRect(0, 224 * row, 1270, 224)
    c.fillStyle = row ? '#434550' : '#fff4df'
    c.font = (row ? '138' : 'bold 138') + 'px Arial,sans-serif'
    c.shadowColor = row ? 'transparent' : '#ffa858'
    c.shadowBlur = row ? 0 : 11
    Array.from('OWNDAYS').forEach((ch, j) => c.fillText(ch, 122 + 171 * j, 114 + 224 * row))
  }
  function frames(x: number, y: number, r: number, col: string, k: number) {
    c.strokeStyle = col
    c.lineWidth = r * 0.145
    c.beginPath()
    for (const dx of [-1, 1]) {
      c.moveTo(x + dx * r * 1.19 + r, y)
      c.ellipse(x + dx * r * 1.19, y, r, r * (k % 3 === 0 ? 0.65 : 0.86), 0, 0, Math.PI * 2)
      c.moveTo(x + dx * 2.15 * r, y - 0.4 * r)
      c.lineTo(x + dx * 2.48 * r, y - 0.55 * r)
    }
    c.moveTo(x - r * 0.24, y - 0.3 * r)
    c.quadraticCurveTo(x, y - 0.58 * r, x + r * 0.24, y - 0.3 * r)
    c.stroke()
  }
  c.fillStyle = '#1c1c21'
  c.fillRect(1280, 0, 480, 240)
  c.shadowColor = '#ffbd72'
  c.shadowBlur = 18
  frames(1520, 118, 82, '#fff5e7', 1)
  c.shadowBlur = 0
  c.fillStyle = '#a21c2d'
  c.fillRect(1790, 0, 240, 563)
  c.fillStyle = '#fff4d9'
  c.font = 'bold 75px sans-serif'
  Array.from('ワインの').forEach((ch, i) => c.fillText(ch, 1956, 64 + 84 * i))
  Array.from('酒場').forEach((ch, i) => c.fillText(ch, 1860, 171 + 86 * i))
  c.font = 'bold 39px Georgia'
  c.fillText('Di PUNTO', 1910, 420, 209)
  c.fillRect(1812, 459, 195, 3)
  c.fillText('B1 / B2', 1910, 508, 210)
  // Small frames, labels, warm cove lights and their contact shadows on
  // individual shelves. The two display rows are also used on the near table.
  for (let row = 0; row < 2; row++) {
    const y = 602 + row * 204
    const g = c.createLinearGradient(0, y, 0, y + 204)
    for (const [stop, tint] of [
      [0, '#ad682c'],
      [0.09, '#fff6c2'],
      [0.6, '#ffe6a4'],
      [0.82, '#f4c674'],
      [1, '#bd7e41'],
    ] as const)
      g.addColorStop(stop, tint)
    c.fillStyle = g
    c.fillRect(0, y, 2048, 204)
    for (let i = 0; i < 9; i++) {
      const x = 114 + i * 227
      c.fillStyle = '#c69b61'
      c.fillRect(x - 69, y + 136, 138, 12)
      c.fillStyle = '#fff9d4'
      c.fillRect(x - 69, y + 128, 138, 9)
      frames(
        x,
        y + 91,
        38,
        ['#442e24', '#191924', '#865139', '#594b3f'][(i + row * 2) % 4],
        i + row,
      )
      c.fillStyle = '#fff'
      c.fillRect(x - 39, y + 154, 78, 32)
      c.fillStyle = '#865b39'
      c.fillRect(x - 29, y + 162, 58, 5)
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const mat = new T.MeshBasicMaterial({ vertexColors: true, map })
  const night = { value: 0 },
    power = { value: 1 }
  w.tick(() => {
    night.value = w.illumination
    power.value = w.business.light('glasses')
  })
  mat.customProgramCacheKey = () => 'eyewear'
  mat.onBeforeCompile = (s) => {
    s.uniforms.eNight = night
    s.uniforms.ePower = power
    s.uniforms.belBlend = facadeBlend(w)
    s.vertexShader =
      'attribute float surface, lowerWall; varying float lowerFace; varying vec4 localShop;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlowerFace=lowerWall;localShop=vec4(position,surface);',
      )
    s.fragmentShader =
      coverageMask +
      'uniform float eNight,ePower,belBlend; varying float lowerFace; varying vec4 localShop;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
  #include <color_fragment>
  if(lowerFace>.5 && belBlend>0. && belSample()<belBlend) discard;
  vec3 p=localShop.xyz;
  float f=localShop.w;
  vec3 outdoor=mix(vec3(1.),vec3(.23,.31,.46),eNight);
  vec3 tint=outdoor;
  if(p.y<7.35){
    if(p.z<-.12 || abs(f-3.)<.1 || abs(f-5.)<.1) {
      // Dark glass retains a little warm ambient light after closing.
      tint=mix(.10*outdoor+eNight*vec3(.036,.023,.013),vec3(1.10,.92,.68),ePower);
      if(p.y>4.7)tint*=.54;
      if(p.y<2.42){
        float streak=smoothstep(.85,.96,fract(p.x*.41+p.y*.104));
        tint*=.73+.25*smoothstep(.04,.41,p.y);
        diffuseColor.rgb+=vec3(.042,.05,.063)*(.24+.8*streak);
        if(abs(f-5.)<.1) tint*=1.16;
      }
      if(p.y>2.6 && p.y<4.8 && abs(f-5.)<.1) tint*=1.72;
      if(p.y<2.42 && p.y>.12&&f<.1)tint*=.86+.14*sin(59.*p.y+8.*p.x);
    }else if(p.y>2.4 && p.y<4.94){
      float y=4.94-p.y;
      float spots=abs(fract(p.x/1.32)-.5);
      float glow=(1.-smoothstep(.02,.04+.27*y,spots))*exp(-1.5*y);
      tint+=vec3(7.,5.1,3.5)*ePower*glow;
    }
  }
  if(f>7.8){
    tint*=.83+.23*smoothstep(.06,.94,fract(p.y*.26));
    tint+=.26*step(.73,fract(p.x*.24+p.y*.037));
  }
  diffuseColor.rgb*=tint;`,
      )
  }
  materials.set(w, mat)
  return mat
}

export function eyewear(w: World, a: Point, b: Point, h: number) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    mid = len / 2
  const diagonal = len < 3,
    wide = len > 5
  const g = new Batch(0, w.mobile)
  const wall = (colour: number, y: number, z: number, rise: number, depth: number, k = 0) =>
    g.box(colour, mid, y, z, len + 0.02, rise, depth, k)
  // Concealed side walls stop short of the corner to let the sightlines join.
  wall(0xe2c191, 0.01, -0.91, 0.12, 2)
  wall(0xffe1ae, 2.46, -0.91, 0.1, 1.96)
  wall(0xc99761, 1.25, -1.94, 2.53, 0.12)
  wall(0xffdea4, 2.36, -1.07, 0.049, 1.69, light)
  for (const x of [0, len]) {
    g.box(0x937559, x, 1.22, -1.48, 0.08, 2.48, 0.96)
    g.box(black, x, 3.65, -0.01, 0.245, 7.52, 0.29)
    g.box(0x191c20, x, 0.18, 0.076, 0.27, 0.38, 0.2)
    g.box(pale, x + 0.046, 1.2, 0.147, 0.014, 2.4, 0.016, metal)
  }
  const n = Math.max(1, Math.round(len / 1.95)),
    size = len / n
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * size
    for (let r = 0; r < 6; r++) {
      const y = 0.57 + r * 0.286
      g.sign([0, 602 + 204 * ((j + r) % 2), 2048, 204], x, y, -1.8, size, 0.295)
      g.box(0xffcd84, x, y - 0.141, -1.69, size, 0.046, 0.35)
      g.box(0xffefbd, x, y - 0.16, -1.57, size, 0.014, 0.025, light)
    }
    g.box(0xc09c71, x, 0.24, -1.66, size - 0.03, 0.42, 0.5)
    g.box(0xffdda1, x, 2.16, -1.67, size - 0.026, 0.16, 0.43, light)
    g.box(0xae7d4a, x - size / 2, 1.16, -1.71, 0.053, 2.28, 0.3)
    if (!diagonal && (!wide || j !== 1)) {
      g.box(0xd9af7d, x, 0.392, -0.62, size - 0.23, 0.65, 0.58)
      g.box(0xfff0d6, x, 0.77, -0.62, size - 0.12, 0.095, 0.68)
      g.box(0xfce1a4, x, 0.65, -0.316, size - 0.21, 0.036, 0.03, light)
      for (let k = 0; k < 2; k++) {
        g.sign(
          [0, 602 + 204 * k, 2048, 204],
          x,
          0.91 + k * 0.16,
          -0.42 - k * 0.12,
          size - 0.25,
          0.16,
        )
        g.box(0xffefcd, x, 0.836 + k * 0.16, -0.47 - k * 0.12, size - 0.22, 0.023, 0.17)
      }
    } else {
      for (const d of [-1, 1]) {
        g.box(0x9a9585, x + 0.03 * d, 1.22, 0.018, 0.022, 2.36, 0.049, metal)
        g.box(0xc6b488, x + 0.09 * d, 1.16, 0.094, 0.033, 0.52, 0.055, metal)
        g.box(0xb99975, x + d * 0.48, 0.51, -1.06, 0.57, 1, 0.57)
        g.box(0xffebc8, x + d * 0.48, 1.04, -1.06, 0.61, 0.085, 0.59)
      }
    }
    g.box(0x716763, x - size / 2, 1.2, 0.016, 0.062, 2.41, 0.11, metal)
    g.box(j % 3 === 1 ? 0x805933 : 0x382f30, x, 5.97, -0.32, size + 0.01, 2.06, 0.09)
    for (let k = 0; k < 6; k++)
      g.box(0x67432b, x + (size * (k - 2.5)) / 6, 5.97, -0.216, 0.066, 1.85, 0.083)
    g.box(0xffcb82, x - 0.42 * size, 6, -0.169, 0.04, 1.82, 0.035, light)
  }
  wall(black, 3.73, -0.005, 2.58, 0.172)
  wall(black, 7.06, -0.005, 0.58, 0.17)
  for (const y of [2.42, 4.96, 6.81]) wall(trim, y, 0.05, 0.088, 0.175, metal)
  for (let x = 0.66; x < len; x += 1.32) {
    g.box(0x292b2e, x, 4.97, 0.154, 0.16, 0.1, 0.21)
    g.box(0xffeac6, x, 4.91, 0.217, 0.103, 0.021, 0.089, light)
  }
  if (!diagonal) {
    const width = Math.min(4.64, len - 0.54)
    g.sign([21, 15, 1227, 194], mid, 3.76, 0.087, width, width * 0.179)
    g.sign([1294, 14, 452, 212], 0.6, 2.88, 0.089, 0.71, 0.357)
  }
  const paneCount = Math.ceil(len / 1.45)
  for (let i = 0; i <= paneCount; i++)
    g.box(trim, (len * i) / paneCount, 5.88, 0.036, 0.066, 1.84, 0.083, metal)
  let upperStart = 0,
    lowerVertices = 0
  const height = (h - 7.34) / 7
  for (let level = 0; level < 7; level++) {
    // Keep the upper six floors and neighbouring blade sign on both versions.
    if (level === 1) {
      upperStart = g.indices.length
      lowerVertices = g.position.length / 3
    }
    const y = 7.34 + level * height
    wall(0xbdc4cd, y + height * 0.5, -0.127, height, 0.162)
    wall(level === 0 ? 0xa0a4ad : 0x657481, y + 1.68, -0.007, 2.38, 0.036, level === 0 ? 0 : 8)
    if (!level && !diagonal) g.sign([16, 241, 1234, 189], mid, y + 1.62, 0.019, len - 0.47, 0.91)
    for (let i = 0; i <= paneCount; i++)
      g.box(
        0xc7ced6,
        (len * i) / paneCount,
        y + 1.68,
        0.072,
        i === 0 || i === paneCount ? 0.18 : 0.055,
        2.51,
        0.089,
        metal,
      )
    for (const yy of [0.4, 2.91]) wall(0xe7e4e0, y + yy, 0.041, 0.117, 0.21)
    wall(0x7d858a, y + 0.06, 0.008, 0.046, 0.12)
  }
  if (!wide && !diagonal) {
    g.box(trim, 0.07, 4.84, 0.433, 0.18, 1.91, 0.83)
    for (const d of [-1, 1])
      g.sign([1790, 0, 240, 563], 0.07 + d * 0.096, 4.84, 0.433, 0.78, 1.84, (d * Math.PI) / 2)
    g.box(0xccb2a2, 0.07, 4.84, 0.856, 0.12, 1.85, 0.02)
  }
  const mesh = g.mesh(displays(w))
  const lower = new Uint8Array(g.position.length / 3)
  lower.fill(1, 0, lowerVertices)
  mesh.geometry.setAttribute('lowerWall', new T.BufferAttribute(lower, 1))
  mesh.userData.upperStart = upperStart
  mesh.name = 'bel/' + (wide ? 'park' : diagonal ? 'corner' : 'station')
  mesh.position.set(a[0], 0.17, a[1])
  mesh.rotation.y = Math.atan2(a[1] - b[1], b[0] - a[0])
  w.scene.add(mesh)
}
