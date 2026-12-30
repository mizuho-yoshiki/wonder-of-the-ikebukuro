import * as T from 'three'
import { trading } from '../timetable.ts'
import type { World } from '../world.ts'

// Shop-local metres. Start just inside a real rim, stop under the extractor.
// The grill gives off a thinner haze than the noodle boiler.
const hobs = new Map<string, [number, number, number, number, number, number]>([
  ['ramen', [-0.521, 1.398, -3.746, 0.58, 0.621, 0.85]],
  ['soba', [1.866, 1.245, -2.72, 0.617, 0.814, 0.949]],
  ['tsukemen', [0.837, 1.41, -3.022, 0.578, 0.631, 0.845]],
  ['noodles', [0.848, 1.249, -3.715, 0.65, 0.771, 1]],
  ['gyoza', [-1.044, 1.231, -3.543, 0.719, 0.741, 0.79]],
  ['wok', [0.883, 1.178, -2.911, 0.641, 0.789, 0.61]],
  ['curry', [-0.697, 1.305, -2.951, 0.481, 0.793, 0.748]],
  ['skewers', [0.594, 1.221, -2.96, 0.772, 0.763, 0.357]],
  ['charcoal', [0.612, 1.415, -1.977, 0.886, 0.681, 0.414]],
])
const quad = new T.PlaneGeometry()
export function steam(w: World, parent: T.Object3D, key: string, origin: T.Vector3) {
  const site = hobs.get(key)
  if (!site) return
  const [x, y, z, width, height, weight] = site
  const clock = { value: 0 },
    strength = { value: 0 }
  // A single untextured quad per *visible* range, with overlapping
  // translucent curls. No particle allocation, offscreen pass or light.
  const haze = new T.Mesh(
    quad,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: { clock, strength },
      vertexShader: `
      varying vec2 panel;
      void main() {
        panel=uv;
        vec4 view=modelViewMatrix*vec4(0.,0.,0.,1.);
        view.xy+=position.xy*vec2(length(modelViewMatrix[0].xyz),length(modelViewMatrix[1].xyz));
        gl_Position=projectionMatrix*view;
      }`,
      fragmentShader: `
      uniform float clock,strength;
      varying vec2 panel;
      void main(){
        float h=panel.y;
        float column=panel.x-.5;
        float surge=h*7.7-clock*2.6;
        float wind=sin(h*4.3-clock*1.42)*h*.133;
        float a=column+.126+wind+sin(1.6*surge)*.035;
        float b=column-.102+wind*.5+.061*cos(surge+1.6);
        vec2 q=vec2(a,b)/(.117+.176*h);
        vec2 blur=exp(-q*q*1.37);
        float vapour=dot(blur,vec2(.123+.054*sin(surge),.105+.062*cos(surge*1.21)));
        float envelope=smoothstep(0.,.081,h)*(1.-smoothstep(.14,1.,h))*
                       (1.-smoothstep(.35,.5,abs(column)));
        gl_FragColor=vec4(.973,.949,.887,vapour*envelope*strength);
        #include <colorspace_fragment>
      }`,
    }),
  )
  haze.name = 'steam/' + key
  haze.visible = false
  haze.renderOrder = -1
  haze.scale.set(width, height, 1)
  haze.position.set(x, y + height / 2, z)
  parent.add(haze)
  w.tick((t) => {
    if (haze.visible) clock.value = t + x * 2.73
  })
  const end = w.mobile ? 12 : 18
  return (eye: { x: number; z: number }, exposed: boolean) => {
    const sq = (eye.x - origin.x) ** 2 + (eye.z - origin.z) ** 2
    // A reference photograph uses its own trading time. In live play,
    // stop boiling at closing time while the employee draws the shutter.
    const open = w.business?.comparing || trading(key, w.minute)
    const power = exposed && sq < end * end && open ? (w.business?.light(key) ?? 1) : 0
    haze.visible = power > 0
    if (haze.visible) {
      strength.value = power * weight * (1 - T.MathUtils.smoothstep(Math.sqrt(sq), end * 0.63, end))
    }
  }
}
