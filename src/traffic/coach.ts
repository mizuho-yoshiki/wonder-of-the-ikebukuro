import * as T from 'three'
import { Batch, metal } from '../shops/mesh.ts'

// The wheel assembly is centred on the axle. With the nose pointing along
// local -X, positive Z rotation rolls the tread backwards at road level.
export const tyreRadius = 0.479
export const wheelTurn = (travel: number) => (travel / tyreRadius) % (Math.PI * 2)
export function axles(mobile: boolean) {
  const b = new Batch(0, mobile),
    disc = new T.CylinderGeometry(1, 1, 1, mobile ? 24 : 36)
  const rot = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2)
  for (const side of [-1, 1]) {
    const rim = (c: number, r: number, z: number, d: number, k = 0) =>
      b.add(disc, c, [0, 0, z * side], [r, d, r], k, rot)
    rim(0x101215, tyreRadius, 1.129, 0.208)
    rim(0x212225, 0.463, 1.186, 0.137)
    rim(0x131419, 0.425, 1.215, 0.092)
    rim(0x363639, 0.334, 1.226, 0.08)
    rim(0xc1bcac, 0.307, 1.239, 0.073, metal)
    rim(0x55585a, 0.267, 1.25, 0.06)
    rim(0xb3b4ab, 0.249, 1.26, 0.054, metal)
    rim(0x686658, 0.171, 1.28, 0.04, metal)
    rim(0xbdbdb7, 0.109, 1.299, 0.038, metal)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        co = Math.cos(a),
        si = Math.sin(a)
      b.add(disc, 0x1c2023, [co * 0.211, si * 0.211, side * 1.287], [0.029, 0.012, 0.043], 0, rot)
      b.add(disc, 0xd5d1bc, [co * 0.133, si * 0.133, side * 1.302], [0.016, 0.026, 0.016], metal, rot)
    }
    for (let i = 0; i < 32; i++)
      b.box(
        0x323437,
        0.453 * Math.cos(i * 0.19635),
        0.453 * Math.sin(i * 0.19635),
        side * 1.254,
        0.024,
        0.009,
        0.006,
        0,
        0,
        0,
        i * 0.19635,
      )
    // A valve and unbalanced painted tyre data make low speed motion legible.
    b.box(0xe6dcc7, 0.378, 0, side * 1.264, 0.02, 0.122, 0.008)
    b.box(0x151616, 0.251, 0.075, side * 1.298, 0.048, 0.021, 0.038)
  }
  const first = b.mesh(
    new T.MeshPhongMaterial({ vertexColors: true, shininess: 32, specular: 0x252525 }),
  )
  first.geometry.computeVertexNormals()
  return [-2.718, 2.462].map((x, i) => {
    const wheel = i ? first.clone() : first
    wheel.name = 'bus/axle/' + i
    wheel.position.set(x, tyreRadius, 0)
    return wheel
  })
}
// One inexpensive reflection of a stylised street canyon, evaluated only
// on window glass. The reflected floors move with the viewer and the vehicle.
export function glazing(ambient: () => number, bus = false) {
  const m = new T.MeshPhongMaterial({
    color: 0x607783,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    shininess: 85,
  })
  m.forceSinglePass = true
  const night = { value: 0 }
  m.onBeforeRender = () => {
    night.value = ambient()
  }
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = night
    s.vertexShader =
      'varying vec3 worldPos;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nworldPos=(modelMatrix*vec4(transformed,1.)).xyz;',
      )
    s.fragmentShader =
      'uniform float uNight; varying vec3 worldPos;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   vec3 eye=normalize(worldPos-cameraPosition);
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   vec3 r=reflect(eye,n);
   float grazing=pow(1.-abs(dot(eye,n)),3.);
   float y=r.y*1.3+0.14;
   float x=atan(r.x,r.z)*3.4+dot(worldPos.xz,vec2(.059,.048));
   float row=floor(x);
   float wall=step(y,.38+.49*fract(sin(row*27.92)*902.27));
   vec2 grid=fract(vec2(x*7.,y*12.));
   float pane=smoothstep(.04,.14,grid.x)*(1.-smoothstep(.63,.76,grid.y));
   float lit=step(.73,fract(sin(dot(floor(vec2(x*7.,y*12.)),vec2(53.54,11.7)))*123.43));
   vec3 sky=mix(vec3(.5,.665,.84),vec3(.047,.067,.1),uNight);
   vec3 facade=mix(vec3(.115,.14,.16),vec3(.038,.06,.087),pane)*(1.-.83*uNight)+uNight*lit*pane*vec3(.41,.275,.167);
   vec3 reflected=mix(sky,facade,wall)*smoothstep(-.5,.04,y);
   outgoingLight=.086*outgoingLight+reflected*(.48+grazing*.39)+vec3(.013,.027,.032);
   diffuseColor.a=clamp(${bus ? '.48' : '.62'}+.28*grazing+.11*max(r.y,0.),.39,.93);
   #include <opaque_fragment>`,
      )
  }
  m.customProgramCacheKey = () => (bus ? 'coach-glass' : 'saloon-glass')
  return m
}
export function driver(b: Batch, x: number, y: number, z: number, uniform = false) {
  b.oval(0x1c2932, x, y - 0.31, z, 0.158, 0.235, 0.211, 0, 0, 0, true)
  b.oval(0xb48169, x - 0.048, y, z, 0.112, 0.144, 0.097, 0, 0, 0, true)
  b.oval(0x191b21, x - 0.031, y + 0.065, z, 0.124, 0.108, 0.104, 0, 0, 0, true)
  if (uniform) b.box(0x212c37, x - 0.092, y + 0.102, z, 0.21, 0.031, 0.232)
  for (const s of [-1, 1]) {
    b.rod(0x293747, [x, y - 0.244, z + 0.166 * s], [x - 0.35, y - 0.33, z + s * 0.117], 0.063)
    b.oval(0xb5816b, x - 0.36, y - 0.327, z + s * 0.117, 0.061, 0.041, 0.044)
  }
  b.add(
    new T.TorusGeometry(0.168, 0.017, 5, 15),
    0x222224,
    [x - 0.367, y - 0.372, z],
    [1, 1, 1],
    0,
    [0, 1.13, 0],
  )
}
