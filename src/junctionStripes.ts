import { linkedArm } from './junctionPlan.ts'
import { type crosswalks, forkZebra } from './crosswalks.ts'

import { firstFork } from './kanamePlan.ts'
export const sharpZebra = (i: number) => linkedArm(i) || forkZebra(i)

type Marks = ReturnType<typeof crosswalks>
type Mark = Marks[number]
type Run = { first: Mark; pitch: number; count: number }

// The map texture stores only 7.5 texels per metre. Keep the actual
// PLATEAU cuts, not a second set of landing points. Split the rows again
// at discontinuities so that a traffic island always breaks the paint.
export function stripeRuns(marks: Marks) {
  const runs: Run[] = []
  for (const m of marks) {
    if (!sharpZebra(m.i)) continue
    const last = runs.at(-1)
    if (last) {
      const { first: a, count, pitch } = last
      if (m.i === a.i && m.width === a.width && m.depth === a.depth && m.angle === a.angle) {
        const c = Math.cos(m.angle),
          s = Math.sin(m.angle)
        const dx = m.x - a.x,
          dz = m.z - a.z,
          along = dx * c + dz * s
        const spacing = count > 1 ? pitch : along
        if (
          spacing > 0.6 &&
          spacing < 1.22 &&
          Math.abs(along - count * spacing) < 0.0001 &&
          Math.abs(dx * s - dz * c) < 0.0001
        ) {
          last.count++
          last.pitch = spacing
          continue
        }
      }
    }
    runs.push({ first: m, count: 1, pitch: 0 })
  }
  return runs
}

const f = (v: number) => v.toFixed(6)
const pair = (x: number, y: number) => `vec2(${f(x)},${f(y)})`

// Evaluate a small number of spans, including five single stop bars. Use
// world-space filtering at the grazing angle of the player's camera.
// Above one cycle per pixel the coverage tends to the local duty ratio.
// No extra ground mesh, depth bias, draw, texture allocation or sampler.
export function stripeFragment(marks: Marks) {
  const runs = stripeRuns(marks)
  const lines = runs.map(({ first: m, pitch, count }) => {
    const dx = Math.cos(m.angle),
      dz = Math.sin(m.angle)
    const r = (count - 1) * pitch * 0.5
    const center = pair(m.x + r * dx, m.z + r * dz)
    const extent = pair(r + m.width * 0.5, m.depth * 0.5)
    const width =
      count === 1
        ? ''
        : `
      // Same axis, pitch and endpoints as the curb-clipped stripes.
      float d=abs(q.x+${f(r)}-${f(pitch)}*floor((q.x+${f(r + pitch / 2)})/${f(pitch)}));
      float pattern=1.-smoothstep(-w.x,w.x,d-${f(m.width / 2)});
      edge.x*=mix(pattern,${f(m.width / pitch)},smoothstep(.16,.51,w.x));`
    return `{
      mat2 axes=mat2(${pair(dx, -dz)},${pair(dz, dx)});
      vec2 q=axes*(pt-${center});
      vec2 w=clamp((abs(axes*spanX)+abs(axes*spanY))*.54,vec2(.0054),vec2(1.7));
      vec2 edge=1.-smoothstep(-w,w,abs(q)-${extent});
      ${width}
      film=max(film,edge.x*edge.y);
    }`
  })
  if (!lines.length) return ''
  return `
    vec2 spanX=dFdx(pt), spanY=dFdy(pt);
    if(pt.x> -196. && pt.x< -26. && pt.y> -202. && pt.y< -57.){
      float film=0.;
      if(pt.x< -119.){
        ${lines.filter((_, i) => runs[i].first.i >= firstFork).join('\n')}
      }else{
        ${lines.filter((_, i) => runs[i].first.i < firstFork).join('\n')}
      }
      // Aggregate and scattered exposed grains of asphalt, strongest at
      // the tyre tracks. Do not turn the white coating into paving.
      float pores=smoothstep(.71,.97,.66*fine.b+.34*med.g);
      float chalk=.953+.116*(fine.g-.5)-.327*pores*detail;
      paving=mix(paving,vec3(.651,.645,.591)*chalk,film*carriage);
    }
  `
}
