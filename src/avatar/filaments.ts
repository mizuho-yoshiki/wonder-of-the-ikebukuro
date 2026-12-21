import * as T from 'three'
import { rng } from './textures'

// One strip for the close undercut, then three densities of longer hair.
// R holds pigment variation, G shifts the glint, B controls its strength.
// Alpha is coverage. The fine ends are separate curves, not a solid wedge.
const W = 160,
  H = 576
const tiles = 12
function comb() {
  const sheet = document.createElement('canvas')
  sheet.width = W * tiles
  sheet.height = H
  const c = sheet.getContext('2d', { willReadFrequently: true })!
  const baseLength = rng(207)
  const random = rng(69274)
  const noise = () => (random() - 0.5) * 2
  for (let tile = 0; tile < tiles; tile++) {
    const base = tile === 0
    const dense = tile < 5
    const fine = tile > 8
    c.save()
    c.translate(tile * W, 0)
    c.beginPath()
    c.rect(0, 0, W, H)
    c.clip()
    if (base) {
      c.fillStyle = '#657276'
      c.fillRect(0, 0, W, H * 0.91)
    }
    const count = base ? 38 : fine ? 7 : dense ? 32 : 21
    // Each family of adjacent fibres bends together. Stray hairs have
    // independent tangents and more variation in length than the core.
    for (let i = 0; i < count; i++) {
      const a = base ? noise() * 1.3 : noise()
      const pivot = a * (fine ? 0.23 : 0.32)
      const bend = noise() * 0.092
      const sweep = noise() * 0.115
      const end = base
        ? 0.935 + 0.056 * baseLength()
        : 0.71 + random() * 0.27 - (0.13 + 0.08 * random()) * a * a
      const gloss = 0.45 + noise() * 0.29
      const tone = 0.47 + noise() * 0.21
      const curve = noise() * 0.23
      const size = fine ? 4 : base ? 17 : dense ? 16 : 10
      const same = random()
      for (let j = 0; j < size; j++) {
        const loose = j < 2
        const jitter = loose ? 0.068 : 0.025
        const root = 0.5 + pivot * 0.77 + noise() * 0.05
        const x1 = 0.5 + pivot + bend + noise() * jitter
        const x2 = 0.5 + pivot - sweep * 0.74 + noise() * jitter
        const tip = 0.5 + pivot * (base ? 1 : 0.38) + sweep + noise() * jitter * 1.6
        const length = base
          ? end - 0.024 * baseLength()
          : Math.min(0.993, end + noise() * (loose ? 0.16 : 0.065))
        const light = Math.max(0.045, Math.min(1, tone + 0.3 * noise() + 0.09 * Math.sin(same * 8 + j)))
        const shine = Math.max(0.03, Math.min(1, gloss + noise() * 0.26))
        const tilt = 0.5 + curve + noise() * 0.21
        c.globalAlpha = 0.68 + 0.31 * random()
        c.strokeStyle =
          'rgb(' +
          Math.round(255 * light) +
          ',' +
          Math.round(255 * tilt) +
          ',' +
          Math.round(255 * shine) +
          ')'
        c.lineWidth = (loose ? 0.48 : 0.67) + random() * (fine ? 1.02 : 1.32)
        c.beginPath()
        c.moveTo(W * root, -12)
        c.bezierCurveTo(W * x1, H * 0.29, W * x2, H * length * 0.73, W * tip, H * length)
        c.stroke()
      }
    }
    // Soften individual hair tips and bury the start of each lock.
    c.globalCompositeOperation = 'destination-in'
    c.globalAlpha = 1
    const fade = c.createLinearGradient(0, 0, 0, H)
    fade.addColorStop(0, base ? '#fff' : '#fff0')
    fade.addColorStop(0.14, '#fff')
    fade.addColorStop(base ? 0.91 : 0.79, '#fff')
    if (!base) fade.addColorStop(0.935, '#fffc')
    fade.addColorStop(1, '#fff0')
    c.fillStyle = fade
    c.fillRect(0, 0, W, H)
    c.restore()
  }
  const texture = new T.CanvasTexture(c.canvas)
  texture.anisotropy = 4
  texture.colorSpace = T.NoColorSpace
  return texture
}

const dyes = new Map<string, T.MeshLambertMaterial>()
let atlas: T.Texture | undefined
export function fibreMaterial(color = '#251e1d') {
  const found = dyes.get(color)
  if (found) return found
  const silk = new T.MeshLambertMaterial({
    map: (atlas ??= comb()),
    vertexColors: true,
    color,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: true,
    alphaTest: 0.044,
    forceSinglePass: true,
  })
  // Keep a single draw. Within it the scalp is first and writes depth;
  // subsequent curved strips blend front to back from root to loose tips.
  silk.name = 'traveler-fibres'
  silk.customProgramCacheKey = () => 'traveler-fibres'
  silk.onBeforeCompile = (shader) => {
    // The shared character batch preserves RGB as floats. For this
    // material it encodes the direction of growth, scaled by occlusion.
    const varying = 'varying vec3 vFibre;\n'
    shader.vertexShader =
      varying +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `
      vColor.rgb = vec3(1.0); // street light spill multiplies this after projection
      vFibre = normalize(mat3(modelViewMatrix) * color.xyz) * length(color.xyz);
    `,
      )
    shader.fragmentShader =
      varying +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
        vec4 bundle = texture2D(map, vMapUv);
        diffuseColor.a *= bundle.a;
        float ao = clamp(length(vFibre),0.1,1.6);
        float tint = (0.15 + 2.7 * bundle.r * bundle.r) * ao;
        diffuseColor.rgb *= tint;
      `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
        // Longitudinal scattering off a cylindrical fibre. Two lobes
        // travel across, rather than along, the strand as the head turns.
        vec3 eye = normalize(vViewPosition);
        vec3 T = normalize(vFibre);
        float gloss = (.13 + 2.15*bundle.b*bundle.b) * ao;
        vec3 outward = normalize(vNormal);
        #if NUM_DIR_LIGHTS > 0
          for (int i=0;i<NUM_DIR_LIGHTS;i++) {
            vec3 L=directionalLights[i].direction;
            vec3 H=normalize(L+eye);
            float d=dot(T,H) + (bundle.g-.5)*.45;
            float a=d-.068;
            float b=d+.19;
            float falloff=pow(clamp(dot(outward,H)*.78+.22,.0,1.),3.);
            vec3 white=vec3(.031,.033,.036)*exp(-a*a*83.);
            vec3 amber=vec3(.012,.010,.008)*exp(-b*b*24.);
            outgoingLight += (white+amber)*gloss*directionalLights[i].color*falloff;
          }
        #endif
        #include <opaque_fragment>
      `,
        )
  }
  dyes.set(color, silk)
  return silk
}

export function fibreU(tile: number, u: number) {
  return (tile + 0.022 + 0.956 * u) / tiles
}
