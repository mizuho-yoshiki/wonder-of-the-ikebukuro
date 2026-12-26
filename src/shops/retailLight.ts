import * as T from 'three'
import type { World } from '../world.ts'

// Same ordering for GLB materials, procedural storefronts and indoor glass.
// Keep the real lighting independent of wall-clock opening hours (shutter
// animation, staff hold and the fixed time in photograph mode).
export function setShopLight(light: T.Vector4, w: World, power: number) {
  return light.set(w.illumination ?? 0, power, w.wetness ?? 0, w.precipitation ?? 0)
}

// Coefficients are shared by the Blender gallery and the street batches.
// The third component is a weight for the reflection of the light strip,
// not an extra physical clear-coat layer.
export const finishes = {
  alloy: [0.363, 0.83, 0],
  wood: [0.53, 0, 0.18],
  glass: [0.21, 0, 1],
  plastic: [0.32, 0, 0.66],
  tile: [0.44, 0, 0.0],
  felt: [0.94, 0, 0],
  matte: [0.75, 0, 0],
} as const
const parameters = Object.entries(finishes)
  .map(
    ([name, value]) =>
      'const vec3 shop_' + name + '=vec3(' + value.map((k) => k.toFixed(3)).join(',') + ');',
  )
  .join('\n')

// Linear-light finish functions. One broad local emitter and a precomputed
// ambient field instead of a dynamic shadow map for every shelf in town.
export const retailLight = `
${parameters}
float retailNoise(vec2 point){
  vec3 p=fract(vec3(point.xyx)*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float schlickWeight(float u) {
  float a=clamp(1.-u,0.,1.);
  return (a*a)*(a*a)*a;
}
// Cook-Torrance with GGX distribution and height-correlated Smith visibility.
// Clamp the minimum angular width to account for the LED diffuser.
vec3 shopSpec(vec3 base, vec2 finish, vec3 n, vec3 viewDir, vec3 emitter) {
  float roughness=finish.x, metalness=finish.y;
  float nl=clamp(dot(n,emitter),0.,1.);
  float nv=clamp(dot(n,viewDir),.001,1.);
  vec3 h=normalize(viewDir+emitter+vec3(.00001));
  float nh=clamp(dot(n,h),0.,1.);
  float a=max(.105,roughness*roughness), aa=a*a;
  float d=nh*nh*(aa-1.)+1.;
  float D=aa/(3.141593*d*d);
  float V=.5/max(.0001, nl*sqrt(nv*nv*(1.-aa)+aa)+nv*sqrt(nl*nl*(1.-aa)+aa));
  vec3 f0=mix(vec3(.04),base,metalness);
  vec3 F=mix(f0,vec3(1.),schlickWeight(dot(h,viewDir)));
  return D*V*F*nl;
}
float timber(vec2 st) {
  float along=st.x, y=st.y+.006*sin(along*17.);
  float frequency=fwidth(y);
  float rings=.022*cos(y*206.+sin(37.*along))+.016*sin(y*435.+1.23*sin(along*11.));
  rings+=.023*(retailNoise(floor(vec2(y*473.,along*5.)))-.5);
  return rings*(1.-smoothstep(.003,.017,frequency))+.026*sin(y*39.+along*.81)*(1.-smoothstep(.018,.07,frequency));
}
float storefrontFresnel(float facing){
  return .042+.958*schlickWeight(facing);
}
// Panes under a fascia dry from the top down. The cell doesn't swim with
// the camera and is filtered away before it can shimmer at a distance.
vec3 rainBead(vec2 st,float wet){
  vec2 uv=st*vec2(44.,31.);
  vec2 id=floor(uv);
  float factor=retailNoise(id);
  vec2 xy=fract(uv)-vec2(.29,.24)-.46*vec2(factor,retailNoise(id+1.));
  float rad=length(xy*vec2(1.,.81));
  float drop=wet*step(.863,factor)*(1.-smoothstep(.049,.128,rad));
  drop*=1.-smoothstep(.3,.95,max(fwidth(uv.x),fwidth(uv.y)));
  return vec3(xy*drop*4.,drop);
}
`
