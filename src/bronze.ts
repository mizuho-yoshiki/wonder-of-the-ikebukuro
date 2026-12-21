import * as T from 'three'
import type { World } from './world'
import { bronze } from './parkBoundary.ts'

// The side view fixes the depth of the step and the bird. Cross-sections
// below follow the front silhouette, in metres above the casting's plinth.
type V = [number, number, number]
type Ring = [...V, number, number]
export function monument(w: World) {
  const g = new T.Group()
  g.position.set(bronze.x, 0, bronze.z)
  g.rotation.y = bronze.yaw
  const granite = document.createElement('canvas')
  granite.width = granite.height = 384
  const c = granite.getContext('2d')!
  const speckle = c.createImageData(384, 384)
  let seed = 971
  for (let i = 0; i < speckle.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const r = seed / 4294967296
    const v = 124 + Math.pow(r, 0.71) * 95 - 17 * Math.cos(i * 1.69)
    speckle.data.set([v + 6, v + 3, v + 4, 255], i)
  }
  c.putImageData(speckle, 0, 0)
  const grain = new T.CanvasTexture(granite)
  grain.colorSpace = T.SRGBColorSpace
  const stone = new T.MeshStandardMaterial({ map: grain, roughness: 0.91 })
  const cu = new T.MeshStandardMaterial({ color: 0x573932, roughness: 0.64, metalness: 0.32 })
  const alloy = new T.MeshStandardMaterial({ color: 0x8f918c, metalness: 0.18, roughness: 0.54 })
  alloy.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 casting;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ncasting=position;',
      )
    shader.fragmentShader =
      'varying vec3 casting;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   vec3 q=casting*vec3(82.,28.,74.);
   float p=sin(q.x+sin(q.z*.5)+q.y)*cos(q.z+sin(q.x*1.7));
   float k=cos(2.*q.y+sin(q.x*4.))*sin(q.z*4.+q.x);
   diffuseColor.rgb *= ((.82+.42*max(0.,dot(normalize(vNormal),vec3(.52,.74,.39))))*(1.+.11*p+.14*k))*mix(vec3(1.,.93,.90),vec3(.57,1.15,1.09),smoothstep(.2,1.1,p+.28*k));
  `,
      )
  }
  function block(m: T.Material, y: number, depth: number, width: number, h: number, d: number) {
    const b = new T.Mesh(new T.BoxGeometry(width, h, d), m)
    b.position.set(0, y, depth)
    g.add(b)
  }
  block(cu, 0.047, 0, 1.24, 0.094, 1.15)
  block(stone, 0.9, 0, 1.22, 1.64, 1.11)
  // Truncated courses below the narrower upper plinth.
  const cap = new T.Mesh(
    new T.CylinderGeometry(0.708, 0.82, 0.067, 4, 1, false, Math.PI / 4),
    stone,
  )
  cap.position.y = 1.748
  cap.scale.set(1.055, 1, 0.961)
  g.add(cap)
  block(stone, 1.847, 0, 1.048, 0.132, 0.964)
  block(alloy, 1.95, 0, 0.913, 0.096, 0.815)
  block(cu, 0.925, 0.556, 0.238, 1.035, 0.036)
  const tag = document.createElement('canvas')
  tag.width = 160
  tag.height = 680
  const t = tag.getContext('2d')!
  t.fillStyle = '#543631'
  t.fillRect(0, 0, 160, 680)
  t.textAlign = 'center'
  t.textBaseline = 'middle'
  t.font = 'bold 105px "Noto Serif CJK JP",serif'
  for (const [j, char] of Array.from('平和の像').entries()) {
    t.fillStyle = '#1e1819'
    t.fillText(char, 84, 114 + j * 154)
    t.fillStyle = '#a17353'
    t.fillText(char, 80, 110 + j * 154)
  }
  const tagMap = new T.CanvasTexture(tag)
  tagMap.colorSpace = T.SRGBColorSpace
  const plaque = new T.Mesh(
    new T.PlaneGeometry(0.222, 1.014),
    new T.MeshStandardMaterial({ map: tagMap }),
  )
  plaque.position.set(0, 0.925, 0.575)
  g.add(plaque)
  const v = (p: Ring | V) => new T.Vector3(p[0], p[1] + 2, p[2])
  const sphere = new T.SphereGeometry(1, 12, 9)
  function form(at: V, size: V, rz = 0, tilt = 0) {
    const mesh = new T.Mesh(sphere, alloy)
    mesh.position.copy(v(at))
    mesh.scale.set(...size)
    mesh.rotation.set(tilt, 0, rz)
    g.add(mesh)
  }
  // Follow the lean of each limb, using elliptical sections instead of
  // intersecting rods at the elbows, calves and wrists.
  function loft(rings: Ring[], n = w.mobile ? 10 : 15) {
    const geo = new T.BufferGeometry(),
      pos: number[] = [],
      ix: number[] = []
    const path = new T.CatmullRomCurve3(rings.map(v))
    const up = new T.Vector3(0, 0, 1)
    for (let j = 0; j <= (rings.length - 1) * 2; j++) {
      const u = j / 2,
        a = rings[Math.floor(u)],
        b = rings[Math.ceil(u)]
      const at = path.getPoint(u / (rings.length - 1)),
        dir = path.getTangent(u / (rings.length - 1))
      const side = dir.clone().cross(up).normalize()
      const front = side.clone().cross(dir)
      for (let i = 0; i < n; i++) {
        const theta = (i * 2 * Math.PI) / n
        const p = at
          .clone()
          .addScaledVector(side, (a[3] + b[3]) * 0.5 * Math.cos(theta))
          .addScaledVector(front, (a[4] + b[4]) * 0.5 * Math.sin(theta))
        pos.push(...p.toArray())
        if (j) {
          const k = j * n + i,
            l = j * n + ((i + 1) % n)
          ix.push(k - n, k, l, l, l - n, k - n)
        }
      }
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setIndex(ix)
    geo.computeVertexNormals()
    g.add(new T.Mesh(geo, alloy))
  }
  for (const s of [-1, 1]) {
    const x = s < 0 ? -0.091 : 0.277,
      z = s < 0 ? 0.087 : -0.084
    form([x, 0.028, z + 0.032], [0.059, 0.036, 0.122], 0, -0.05)
    loft([
      [x, 0.023, z - 0.019, 0.046, 0.068],
      [x, 0.108, z - 0.02, 0.037, 0.042],
      [x - 0.027, 0.285, z - 0.019, 0.062, 0.071],
      [x - 0.046, 0.372, z - 0.022, 0.064, 0.071],
      [x - 0.054, 0.483, z + 0.014, 0.054, 0.063],
      [x - 0.061, 0.535, z + 0.029, 0.064, 0.064],
      [0.102 * s + 0.033, 0.702, z * 0.54 + 0.012, 0.092, 0.094],
      [0.089 * s, 0.887, z * 0.46, 0.103, 0.109],
      [0.086 * s, 0.95, z * 0.42, 0.084, 0.079],
    ])
  }
  loft(
    [
      [-0.009, 0.793, 0, 0.073, 0.075],
      [-0.012, 0.883, 0, 0.156, 0.124],
      [-0.012, 0.95, -0.008, 0.181, 0.133],
      [0.002, 1.073, 0.003, 0.128, 0.098],
      [0.013, 1.176, 0.01, 0.146, 0.117],
      [0.016, 1.262, 0.017, 0.17, 0.142],
      [0.02, 1.347, 0, 0.194, 0.086],
      [0.013, 1.39, -0.005, 0.083, 0.063],
      [0.003, 1.462, 0.002, 0.046, 0.045],
    ],
    20,
  )
  form([0.006, 1.521, 0.017], [0.084, 0.113, 0.091], -0.17, -0.205)
  form([-0.005, 1.554, -0.01], [0.091, 0.103, 0.088], -0.15, -0.13)
  form([0.023, 1.516, 0.105], [0.017, 0.021, 0.016], -0.23, -0.25)
  for (let i = -3; i <= 3; i++)
    form([i * 0.02 - 0.013, 1.523, -0.058 + 0.004 * i * i], [0.027, 0.106, 0.048], -0.12, i * 0.07)
  loft([
    [-0.112, 1.326, -0.001, 0.057, 0.074],
    [-0.167, 1.292, 0.01, 0.065, 0.071],
    [-0.217, 1.201, 0.032, 0.046, 0.052],
    [-0.26, 1.126, 0.06, 0.044, 0.045],
    [-0.315, 1.153, 0.113, 0.043, 0.044],
    [-0.409, 1.246, 0.153, 0.025, 0.031],
  ])
  loft([
    [0.118, 1.32, 0, 0.062, 0.071],
    [0.165, 1.359, 0.005, 0.069, 0.071],
    [0.239, 1.455, 0.022, 0.044, 0.051],
    [0.318, 1.58, 0.039, 0.038, 0.043],
    [0.335, 1.694, 0.06, 0.044, 0.043],
    [0.319, 1.86, 0.092, 0.025, 0.03],
  ])
  for (const high of [true, false]) {
    const x = high ? 0.327 : -0.451,
      y = high ? 1.877 : 1.25,
      z = high ? 0.103 : 0.178
    form([x, y, z], [0.054, 0.023, 0.036], high ? 0.31 : -0.18)
    for (let i = 0; i < 4; i++)
      form(
        [x + (high ? 0.042 : -0.047), y + 0.023, z - 0.023 + i * 0.016],
        [0.01, 0.039, 0.008],
        high ? -0.85 : 1.06,
      )
    form([x - 0.018, y + 0.025, z + 0.027], [0.014, 0.034, 0.012], 0.62)
  }
  // A second dove, wings open, perches on the raised left palm.
  form([0.333, 1.969, 0.101], [0.108, 0.052, 0.044], -0.28)
  form([0.265, 2.014, 0.1], [0.035, 0.044, 0.033], 0.11)
  form([0.227, 2.022, 0.102], [0.024, 0.009, 0.011])
  form([0.447, 1.928, 0.105], [0.064, 0.012, 0.044], -0.29)
  for (const side of [-1, 1]) {
    const low = 0.1 + side * 0.018
    loft(
      [
        [0.339, 1.969, low, 0.065, 0.017],
        [0.373, 2.013, low + side * 0.049, 0.077, 0.022],
        [0.412, 2.081, low + side * 0.109, 0.048, 0.014],
        [0.414, 2.151, low + side * 0.153, 0.005, 0.005],
      ],
      8,
    )
  }
  // Dove on the casting at the planted foot.
  form([-0.26, 0.069, 0.059], [0.105, 0.055, 0.042], 0.35)
  form([-0.254, 0.085, 0.087], [0.087, 0.034, 0.026], 0.45)
  form([-0.184, 0.134, 0.064], [0.034, 0.045, 0.034])
  form([-0.146, 0.143, 0.078], [0.029, 0.008, 0.009], 0.2)
  form([-0.358, 0.035, 0.05], [0.066, 0.014, 0.041], 0.22)
  w.batch(g)
}
