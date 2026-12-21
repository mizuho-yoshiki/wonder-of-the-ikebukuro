import * as T from 'three'
import type { World } from './world'
import { polar } from './cafeDeck.ts'

// The kink halfway up the upper glass reflects the sky above and the low
// terraces below. Shade at the viewing angle, without a second scene render.
export function cafeGlazing(w: World) {
  const glass = new T.MeshPhongMaterial({
    color: 0x7e98a5,
    specular: 0xe1eaf8,
    shininess: 61,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  glass.forceSinglePass = true
  const night = { value: 0 }
  glass.onBeforeRender = () => {
    night.value = w.illumination
  }
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.cafeNight = night
    shader.fragmentShader =
      'uniform float cafeNight;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 eye=normalize(vViewPosition);
      float edge=1.-abs(dot(normal,eye));
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float high=smoothstep(-.12,.32,ray.y);
      float rim=edge*edge;
      vec3 sky=mix(vec3(.44,.647,.884),vec3(.051,.07,.137),cafeNight);
      vec3 shade=mix(vec3(.055,.072,.094),vec3(.024,.017,.026),cafeNight);
      outgoingLight=.15*outgoingLight+mix(shade,sky,high)*(.86+.11*rim);
      diffuseColor.a=clamp(mix(.22,.078,cafeNight)+.45*rim+high*(.12-.069*cafeNight),.07,.79);
      #include <opaque_fragment>`,
      )
  }
  return glass
}

// Pressed 45 cm squares. The broad, dark folded lip shades the narrower
// return below it. This keeps the seams readable from across the street
// after mip filtering without adding a mesh for each plate.
export function cafeCladding() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const c = tile.getContext('2d')!
  const grad = c.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#56565a')
  grad.addColorStop(0.5, '#6b6a6c')
  grad.addColorStop(1, '#56565a')
  c.fillStyle = grad
  c.fillRect(0, 0, 256, 256)
  c.fillStyle = 'rgba(25,23,23,.135)'
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(256, 0)
  c.lineTo(0, 256)
  c.lineTo(256, 256)
  c.fill()
  for (const [dy, width, shade] of [
    [-5, 14, '#444347'],
    [7, 4, '#a7a5a2'],
    [0, 7.3, '#1d1b1d'],
  ] as const) {
    c.strokeStyle = shade
    c.lineWidth = width
    c.beginPath()
    for (const i of [-256, 0, 256]) {
      c.moveTo(i - 22, dy - 22)
      c.lineTo(i + 278, 278 + dy)
      c.moveTo(i - 22, 278 + dy)
      c.lineTo(i + 278, dy - 22)
    }
    c.stroke()
  }
  const map = new T.CanvasTexture(tile)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return new T.MeshStandardMaterial({ map, roughness: 0.58, metalness: 0.2, side: T.DoubleSide })
}

// Single-stroke fabricated capitals on an open rail. The side and the lit
// face have different depths, so the lattice is visible through each letter.
const c = '72 50 20 02 08 2a 5a 78'
const glyphs: Record<string, string> = {
  G: '72 50 20 02 08 2a 5a 78 75 45',
  L: '00 0a 7a',
  O: c + ' 72',
  B: '00 0a 5a 78 76 55 05 55 74 72 50 00',
  A: '0a 30 40 7a/16 66',
  R: '0a 00 50 72 74 56 06/36 7a',
  I: '00 0a',
  N: '0a 00 7a 70',
  C: c,
  F: '0a 00 70/05 55',
  É: '70 00 0a 7a/05 55/3d 5b',
}
export function cafeLetters(parent: T.Group, steel: T.Material, face: T.Material) {
  const sign = new T.Group()
  parent.add(sign)
  const a = -0.146
  const [x, z] = polar(18.66, a)
  sign.position.set(x, 2.978, z)
  sign.rotation.y = -a - Math.PI / 2
  const cube = new T.BoxGeometry()
  const piece = (
    m: T.Material,
    x: number,
    y: number,
    z: number,
    width: number,
    h: number,
    d: number,
    roll = 0,
  ) => {
    const bar = new T.Mesh(cube, m)
    bar.position.set(x, y, z)
    bar.scale.set(width, h, d)
    bar.rotation.z = roll
    sign.add(bar)
  }
  piece(steel, 0, -0.074, -0.051, 2.92, 0.033, 0.043)
  for (const x of [-1.18, -0.21, 0.82, 1.33]) piece(steel, x, -0.196, -0.042, 0.019, 0.284, 0.051)
  let dx = -1.018
  const size = 0.0188
  for (const glyph of 'GLOBAL RING CAFÉ') {
    if (glyph === ' ') {
      dx += 0.091
      continue
    }
    for (const path of glyphs[glyph].split('/')) {
      const points = path.split(' ').map((p) => {
        const x = parseInt(p[0], 16)
        const y = parseInt(p[1], 16)
        return [dx + x * size, (5 - (y > 10 ? y - 14 : y)) * size]
      })
      for (let i = 1; i < points.length; i++) {
        const [u, v] = points[i - 1],
          [p, q] = points[i]
        const roll = Math.atan2(q - v, p - u)
        const len = Math.hypot(p - u, q - v)
        piece(steel, (u + p) / 2, (v + q) / 2, -0.014, len + 0.024, 0.039, 0.061, roll)
        piece(face, (u + p) / 2, (v + q) / 2, 0.022, len + 0.017, 0.026, 0.014, roll)
      }
    }
    dx += glyph === 'I' ? 0.069 : 0.18
  }
  for (const [mat, r, y] of [
    [steel, 0.236, -0.029],
    [face, 0.219, 0.035],
    [steel, 0.144, 0.047],
  ] as const) {
    const disc = new T.Mesh(new T.CylinderGeometry(r, r, 0.038, 32), mat)
    disc.position.set(-1.321, 0.015, y)
    disc.rotation.x = Math.PI / 2
    sign.add(disc)
  }
  for (const d of [-1, 0, 1]) {
    const loop = new T.Mesh(new T.TorusGeometry(0.096, 0.008, 4, 20), face)
    loop.position.set(-1.321, 0.015 + d * 0.038, 0.07)
    loop.scale.y = 0.66
    sign.add(loop)
  }
}
