import * as T from 'three'
import {
  arcadeAt,
  arcadeBounds,
  arcadeCount,
  arcadeDepth,
  arcadeEnd,
  arcadeHalf,
  arcadeLength,
  arcadeLip,
  arcadeRun,
  arcadeYaw,
  roofHalf,
} from './arcadeSteps.ts'
import { elevation } from './pavement.ts'
import { Batch, light, metal, tile } from './shops/mesh.ts'
import type { World } from './world.ts'

const silver = 0xc7caca,
  stone = 0xf0ebdb,
  shell = 0xfdfbf3,
  trim = 0x555c5d

// One half-resolution sign sheet for the entire entrance. No exit number or
// interchange is known. The narrow column advert is for a fictional print show.
function artwork() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const c = canvas.getContext('2d')!
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 1024, 512)
  c.textAlign = 'center'
  for (const y of [0, 320]) {
    c.fillStyle = '#203842'
    c.fillRect(0, y, 860, 160)
    c.fillStyle = '#f5cf4e'
    c.fillRect(9, y + 9, 142, 142)
    c.fillStyle = '#162834'
    c.font = 'bold 100px sans-serif'
    c.fillText(y ? '↑' : '↓', 80, y + 111)
    c.fillStyle = '#fffef8'
    c.font = 'bold 76px sans-serif'
    c.fillText(y ? '地 上 出 口' : '地 下 入 口', 500, y + 90)
    c.font = 'bold 30px sans-serif'
    c.fillText(y ? 'STREET LEVEL' : 'UNDERGROUND ENTRANCE', 500, y + 134)
  }
  c.fillStyle = '#245265'
  c.fillRect(880, 0, 144, 512)
  c.fillStyle = '#ffd596'
  c.beginPath()
  c.arc(953, 78, 45, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = '#fffdf7'
  c.font = 'bold 57px serif'
  Array.from('東京版画展').forEach((s, i) => c.fillText(s, 953, 195 + i * 62))
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function canopy(b: Batch) {
  const box = b.box.bind(b)
  const mid = arcadeLength / 2
  // Thin folded fascia, a recessed dark joint and a narrower drip edge.
  box(0xadafae, mid, 3.056, 0, arcadeLength, 0.134, roofHalf * 2)
  box(trim, mid, 3.122, 0, arcadeLength - 0.02, 0.052, roofHalf * 2 - 0.02)
  box(0xe2e3df, mid, 3.163, 0, arcadeLength, 0.034, roofHalf * 2, metal)
  box(shell, mid, 2.978, 0, arcadeLength - 0.18, 0.033, 3.46)
  for (let i = 1; i < 10; i++) box(0x898b87, (i * arcadeLength) / 10, 2.956, 0, 0.015, 0.013, 3.42)
  for (const side of [-1, 1]) {
    box(0xecece6, mid, 3.011, side * 1.8, arcadeLength, 0.032, 0.016)
    box(silver, mid, 2.909, side * 1.478, 7.76, 0.102, 0.177)
    for (const x of [0.39, 4.04, 7.71]) {
      box(shell, x, 1.93, side * 1.478, 0.206, 1.902, 0.214)
      box(silver, x, 1.14, side * 1.478, 0.221, 0.186, 0.228, metal)
      box(0xe8e9e3, x, 2.822, side * 1.478, 0.286, 0.078, 0.25)
    }
    for (const x of [2.46, 5.84]) {
      box(trim, x, 2.929, side * 0.67, 1.6, 0.067, 0.21)
      box(0xfff5d9, x, 2.89, side * 0.67, 1.5, 0.04, 0.142, light)
    }
    box(trim, 1.59, 2.783, side * 0.94, 0.038, 0.39, 0.042, metal)
  }
  box(trim, 1.59, 2.352, 0, 0.112, 0.514, 2.65)
  b.sign([0, 0, 1720, 320], 1.532, 2.352, 0, 2.602, 0.475, -Math.PI / 2)
  b.sign([0, 640, 1720, 320], 1.648, 2.352, 0, 2.602, 0.475, Math.PI / 2)
  box(trim, 0.276, 1.881, -1.478, 0.024, 1.13, 0.212)
  b.sign([1760, 0, 288, 1024], 0.26, 1.881, -1.478, 0.197, 1.11, -Math.PI / 2)
}

function walls(b: Batch) {
  const box = b.box.bind(b)
  for (const side of [-1, 1]) {
    const z = side * 1.48
    // Open between posts above the stone coping. Separate joints on each
    // tall panel keep the wall legible when viewed obliquely from the road.
    box(0x8c8a7e, 4.04, 0.505, z, 7.68, 1.02, 0.214)
    box(0xaaa595, 4.04, 0.054, z, 7.68, 0.139, 0.25)
    for (let j = 0; j < 12; j++) {
      const x = 0.52 + j * 0.64
      box(j % 3 ? stone : 0xece7d8, x, 0.558, z, 0.629, 0.857, 0.229)
      box(shell, x, 1.025, z, 0.634, 0.071, 0.258)
    }
    box(0xceccbc, 4.06, -1.702, z, 7.59, 3.411, 0.22, tile)
    // Continuous lower and upper handrails, bent to horizontal returns.
    const rail = side * 1.27
    for (const h of [0.61, 0.865]) {
      const end = arcadeLip + arcadeRun
      const y = h - arcadeDepth
      b.rod(silver, [0.29, h, rail], [arcadeLip, h, rail], 0.027, metal)
      b.rod(silver, [arcadeLip, h, rail], [end, y, rail], 0.027, metal)
      b.rod(silver, [end, y, rail], [end + 0.42, y, rail], 0.027, metal)
      for (let j = 0; j <= 5; j++) {
        const x = arcadeLip + arcadeRun * (j / 5)
        const level = h - arcadeDepth * (j / 5)
        box(trim, x, level - 0.022, side * 1.328, 0.037, 0.056, 0.121, metal)
      }
    }
  }
  box(0x97968d, 7.77, 0.495, 0, 0.216, 1.03, 2.755)
  for (let i = -2; i <= 2; i++) box(stone, 7.77, 0.52, i * 0.548, 0.236, 0.96, 0.54)
  box(shell, 7.77, 1.025, 0, 0.258, 0.071, 2.75)
}

function flight(b: Batch) {
  const box = b.box.bind(b)
  const width = 2 * arcadeHalf
  const tread = arcadeRun / arcadeCount
  const rise = arcadeDepth / arcadeCount
  box(0x615d52, arcadeLip - 0.13, -0.094, 0, 0.26, 0.19, width)
  box(0xe5b53d, arcadeLip - 0.067, 0.007, 0, 0.118, 0.012, width)
  for (let i = -9; i <= 9; i++)
    box(0x26262a, arcadeLip - 0.067, 0.016, i * 0.143, 0.123, 0.008, 0.059, 0, 0.45)
  for (let j = 0; j < arcadeCount; j++) {
    const x = arcadeLip + j * tread
    const y = -rise * (j + 1)
    box(0xb5b2a6, x + tread / 2, y - 0.105, 0, tread + 0.002, 0.21, width + 0.01)
    box(0x52524b, x + tread - 0.039, y + 0.004, 0, 0.055, 0.009, width)
    box(0xdcd9ca, x + tread - 0.013, y + 0.011, 0, 0.009, 0.006, width)
    if (j % 4 === 1)
      for (const side of [-1, 1])
        box(0xffedbf, x + 0.14, y + 0.295, side * 1.357, 0.16, 0.046, 0.031, light)
  }
  // The unverified underground connection ends at a fictional shutter.
  // The soffit covers the last few treads and the return landing.
  const y = -arcadeDepth
  box(0xbdb8a9, arcadeEnd - 0.59, y - 0.08, 0, 1.31, 0.16, width + 0.01, tile)
  box(0x555a57, 6.49, -0.096, 0, 2.514, 0.189, width + 0.01)
  box(0xfff2ce, 6.84, -0.241, 0, 0.246, 0.095, 1.81, light)
  box(0xb8b6ae, arcadeEnd + 0.07, y / 2, 0, 0.14, arcadeDepth, width + 0.04, tile)
  box(trim, arcadeEnd - 0.047, y + 1.185, 0, 0.092, 2.38, 2.439)
  for (let j = 0; j < 26; j++)
    box(0x999e9f, arcadeEnd - 0.09, y + 0.08 + j * 0.088, 0, 0.03, 0.081, 2.32, metal)
  box(0x5c6260, arcadeEnd - 0.1, y + 0.052, 0, 0.075, 0.098, 2.35, metal)
}

export function arcadeStairs(w: World) {
  arcadeBounds(w)
  const b = new Batch(0, w.mobile)
  canopy(b)
  walls(b)
  flight(b)
  const mat = new T.MeshBasicMaterial({ map: artwork(), vertexColors: true })
  const night = { value: 0 }
  w.tick(() => (night.value = w.illumination))
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.night = night
    shader.vertexShader =
      'attribute float surface; varying vec4 part;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n part=vec4(position,surface);',
      )
    shader.fragmentShader =
      'uniform float night; varying vec4 part;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        vec3 p=part.xyz;
        vec3 sky=mix(vec3(1.04,1.03,1.),vec3(.30,.32,.42),night);
        float down=1.-smoothstep(-.85,.3,p.y);
        float grain=fract(dot(fract(floor(p*144.)*vec3(.17,.63,.37)),vec3(1.72,13.87,49.11)));
        vec3 tint=mix(sky,vec3(1.05,1.,.88),down)*(.93+.09*grain);
        tint+=night*vec3(.54,.45,.32)*smoothstep(1.,2.65,p.y)*(1.-smoothstep(2.9,3.1,p.y));
        if(abs(part.w-2.)<.1) tint*=.93+.14*sin(p.y*19.+p.z*5.);
        if(abs(part.w-4.)<.1||abs(part.w-7.)<.1){
          vec2 uv=vec2((p.x+p.z)*2.,p.y*4.);
          vec2 edge=smoothstep(.46-fwidth(uv)*.5,.46+max(fwidth(uv),.002),abs(fract(uv)-.5));
          tint*=1.-.28*max(edge.x,edge.y);
        }
        if(abs(part.w-3.)<.1||abs(part.w-5.)<.1) tint=vec3(1.14,1.1,1.);
        diffuseColor.rgb*=tint;`,
      )
  }
  const mesh = b.mesh(mat)
  const [x, z] = arcadeAt(0, 0)
  mesh.name = '第一西池ビル前の地下階段'
  mesh.position.set(x, elevation(x, z), z)
  mesh.rotation.y = arcadeYaw
  w.scene.add(mesh)
}
