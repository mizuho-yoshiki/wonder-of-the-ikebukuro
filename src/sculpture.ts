import * as T from 'three'
import type { World } from './world'

// Estimated from the visible silhouettes in Toshima 026 and 027. Metres,
// in the plaza frame. The heel and the collision shape share a transform.
export const pedestal = { x: -19.12, z: -24.3, yaw: 1.98776, width: 1.16, depth: 1.14 }
export function sculpture(w: World) {
  const g = new T.Group()
  g.position.set(pedestal.x, 0, pedestal.z)
  g.rotation.y = pedestal.yaw
  w.box(pedestal.x, pedestal.z, pedestal.width, pedestal.depth, pedestal.yaw)
  const base = new T.Mesh(
    new T.BoxGeometry(pedestal.width, 0.095, pedestal.depth),
    new T.MeshStandardMaterial({ color: 0x474343, roughness: 0.75 }),
  )
  base.position.y = 0.048
  g.add(base)
  const alloy = new T.MeshStandardMaterial({ color: 0x19171c, roughness: 0.36, metalness: 0.59 })
  // The blue sky, bright horizon and reflected lobby strip run across the
  // rounded shoulders. No extra reflection camera or moving light needed.
  const light = { value: 1 }
  w.light((night) => (light.value = night ? 0.54 : 1))
  alloy.onBeforeCompile = (s) => {
    s.uniforms.sheenStrength = light
    s.fragmentShader =
      'uniform float sheenStrength;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 dir = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
      float edge = pow(1.0-clamp(dot(normal, normalize(vViewPosition)),0.,1.), 3.);
      float rim = exp(-pow(abs(dir.y-.05)*6.,2.));
      float lamp = exp(-pow(abs(dir.y+.09)*24.,2.))*smoothstep(-.1,.7,dir.x);
      vec3 reflected = mix(vec3(.011,.010,.013),vec3(.042,.067,.121),smoothstep(.08,.9,dir.y));
      reflected += rim*vec3(.09,.085,.08) + lamp*vec3(.23,.155,.09);
      outgoingLight += reflected * (.34+edge*1.65) * sheenStrength;
      #include <opaque_fragment>
    `,
      )
  }
  // Viewpoint 026 in the sculpture's frame. Moving a section along its
  // line of sight preserves the calibrated silhouette from the theatre.
  const front = new T.Vector3(-14.669 - pedestal.x, 1.56, -28.916 - pedestal.z).applyAxisAngle(
    new T.Vector3(0, 1, 0),
    -pedestal.yaw,
  )
  function fold(shape: T.Shape, depth: number, z: number, tilt: number, twist: number) {
    const geo = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSize: 0.017,
      bevelThickness: 0.02,
      bevelSegments: 3,
      steps: 2,
      curveSegments: 14,
    })
    const p = geo.getAttribute('position')
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j)
      // From the bus promenade the crooked shoulder projects out beyond
      // the stem and the long tip folds back. Preserve the theatre-side outline.
      const shoulder = -0.93 * Math.sin(Math.PI * T.MathUtils.smoothstep(y, 2.17, 4.76))
      const tip = 0.82 * T.MathUtils.smoothstep(y, 4.17, 6.98)
      const back = p.getZ(j) - depth / 2 + z + x * tilt + twist * Math.sin((y - 2.5) * 1.5)
      const fraction = (shoulder + tip) / front.z
      p.setXYZ(
        j,
        x + (front.x - x) * fraction,
        y + (front.y - y) * fraction,
        back + (front.z - back) * fraction,
      )
    }
    geo.computeVertexNormals()
    g.add(new T.Mesh(geo, alloy))
  }
  // Upright with a folded-out shoulder. The second fold passes behind the
  // first, leaving an open U between the long arm and the short diagonal.
  const leg = new T.Shape()
  leg.moveTo(-0.235, 0.08)
  leg.lineTo(-0.235, 2.17)
  leg.bezierCurveTo(-0.24, 2.41, -0.45, 2.49, -0.59, 2.58)
  leg.lineTo(0.04, 3.035)
  leg.bezierCurveTo(0.34, 2.92, 0.336, 2.61, 0.336, 2.37)
  leg.lineTo(0.336, 2.17)
  leg.lineTo(0.336, 0.08)
  leg.closePath()
  fold(leg, 0.72, 0.03, 0.06, 0.045)
  const hook = new T.Shape()
  hook.moveTo(-0.57, 2.61)
  hook.lineTo(0.09, 3.064)
  hook.bezierCurveTo(0.24, 3.16, 0.36, 3.32, 0.43, 3.4)
  hook.bezierCurveTo(-0.17, 2.97, -0.94, 3.38, -0.955, 4.04)
  hook.bezierCurveTo(-0.97, 4.41, -0.79, 4.63, -0.59, 4.89)
  hook.lineTo(0.43, 6.37)
  hook.lineTo(1.01, 5.95)
  hook.lineTo(-0.27, 4.32)
  hook.bezierCurveTo(-0.64, 3.83, -0.22, 3.66, 0.054, 4.076)
  hook.lineTo(0.36, 4.55)
  hook.lineTo(1.38, 3.663)
  hook.bezierCurveTo(0.95, 3.08, 0.69, 2.52, 0.22, 2.55)
  hook.lineTo(-0.25, 2.33)
  hook.closePath()
  fold(hook, 0.56, -0.066, 0.085, 0.1)
  w.batch(g)
}
