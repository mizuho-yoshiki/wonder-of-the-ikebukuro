import * as T from 'three'
import type { World } from '../world.ts'
import { cone, terraceYaw } from '../cafeDeck.ts'
import { cafeArc, cafeDoorAngle } from '../shops/openings.ts'
import { parkSun } from './sun.ts'
import { cafeService } from '../avatar/cafeService.ts'
import { trading } from '../timetable.ts'

// All three receivers sample the same frame. The floor and passers-by see
// the shop through the curved glazed bays, never through the rear partition.
const c = Math.cos(terraceYaw).toFixed(8)
const s = '(' + Math.sin(terraceYaw).toFixed(8) + ')'
const common = `
uniform vec4 walkLight; // B or D, cafe electricity, evening, daylight
uniform vec3 walkSun;
vec3 cafeLocal(vec3 q){
  return vec3(dot(q.xz,vec2(${s},${c})),q.y,dot(q.xz,vec2(${c},-${s}))-19.);
}
float edgeLight(vec3 p){
  if(abs(p.x)>8. || p.z>0. || p.z< -11.)return 0.;
  vec2 r=vec2(p.x,19.+p.z);
  float a=atan(r.x,r.y), setback=19.-length(r);
  float bay=1.-smoothstep(.307,.394,abs(a));
  // The public door angle is in park coordinates. Rotate into the frame
  // of the timber bays before centring the light that reaches the deck.
  float entry=1.-smoothstep(.72,1.96,abs((a-(${(cafeDoorAngle + terraceYaw).toFixed(8)}))*${cafeArc.radius.toFixed(1)}));
  float jamb=abs(fract((a-(${(cafeArc.start + terraceYaw).toFixed(8)}))/${(cafeArc.span / cafeArc.count).toFixed(8)})-.5);
  float shade=mix(.47,1.,1.-smoothstep(.25,.53,jamb));
  shade=mix(shade,1.,smoothstep(.4,2.45,setback));
  return bay * max(shade,entry) * (.53+.49*entry+.18*sin(26.*a)) *
    exp(-.378*max(0.,setback))*(1.-smoothstep(5.22,9.,setback))*smoothstep(-1.,0.,setback);
}
`
const volume = `
uniform sampler2D cafeField;
uniform vec3 walkCup;
vec2 cafeTile(float k){return vec2(mod(k,8.),floor(k/8.));}
vec3 cafeSample(vec3 p){
  // Two bilinear reads between neighbouring horizontal slices. Clamp
  // each tile to its half texels. No mip leakage into the adjacent floor.
  vec2 q=clamp((p.xz+vec2(8.,6.))*8.,vec2(.5),vec2(127.5,95.5))/vec2(128.,96.);
  float height=clamp(p.y*8.-.5,0.,39.), z=floor(height);
  vec2 size=vec2(1./8.,1./8.);
  vec3 a=texture2D(cafeField,(cafeTile(z)+q)*size).rgb;
  vec3 b=texture2D(cafeField,(cafeTile(min(39.,z+1.))+q)*size).rgb;
  vec3 field=mix(a,b,fract(height))*(255./252.);
  float weight=1.-smoothstep(7.64,7.99,abs(p.x));
  weight*=1.-smoothstep(5.68,5.99,abs(p.z));
  return mix(vec3(.70,.82,.17),field,weight);
}
vec3 contactMap(vec3 p){
  vec2 uv=vec2(-1.);
  if(abs(p.y-.066)<.003 || abs(p.y-.210)<.003){
    uv=vec2((p.x+8.)*32.,480.+(p.z+6.)*24.);
    if(uv.x<.5 || uv.x>511.5 || uv.y<480.5 || uv.y>767.5)return vec3(0.);
  }else if(abs(p.y-1.154)<.003 && abs(p.x)<3.59 && abs(p.z-1.91)<.502){
    uv=vec2(768.+p.x*512./7.2,520.+(p.z-1.91)*80./1.02);
  }else if(abs(p.y-1.14)<.003 && abs(p.x)<3.79 && abs(p.z-4.36)<.45){
    uv=vec2(768.+p.x*512./7.6,600.+(p.z-4.36)*80./.92);
  }else if(abs(p.x-2.415)<.962 && abs(p.z-1.875)<.342){
    float i=step(1.40,p.y);
    if(abs(p.y-1.2205-i*.302)<.003)
      uv=vec2(640.+256.*i+(p.x-2.415)*256./1.93,672.+(p.z-1.875)*64./.69);
  }else if(abs(p.x)<3.79 && abs(p.z-4.49)<.26){
    float i=step(2.,p.y);
    if(abs(p.y-1.7865-i*.424)<.003)
      uv=vec2(768.+p.x*512./7.6,720.+i*32.+(p.z-4.49)*32./.54);
  }
  return uv.x>0.?texture2D(cafeField,uv/vec2(1024.,768.)).rgb:vec3(0.);
}
`
const pools = `
if (walkLight.x > .5) {
  // Positions are extracted and checked by workbench/atelier/cafe_light.py.
  // The adjacent pair contributes continuously to diffuse and glossy bands.
  float k=clamp(floor((p.x+3.448)/2.234),0.,2.);
  vec3 l1=vec3(-3.448+2.234*k,2.633,1.647);
  vec3 l2=l1+vec3(2.234,0.,0.);
  vec3 axis=l1-p;
  float height=smoothstep(-.03,.38,axis.y);
  float radius=.21+.31*max(.0,axis.y);
  float w1=exp(-dot(axis.xz,axis.xz)/(radius*radius));
  axis=l2-p;
  float w2=exp(-dot(axis.xz,axis.xz)/(radius*radius));
  float cone=height*(w1+w2);
  float t=clamp((p.x-l1.x)/2.234,0.,1.);
  lightPos=mix(l1,l2,t*t*(3.-2.*t));
  vec3 direction=normalize(lightPos-p+vec3(.0,.024,.005));
  vec3 field=cafeSample(p+norm*.103);
  float ao=smoothstep(.14,.82,field.g);
  float openSky=smoothstep(.003,.71,field.r);
  float skyPlane=.53+.26*n.y+.28*max(0.,-norm.z);
  float sunLit=walkLight.w*nl*openSky;
  // Existing per-corner shading and the authored shadows under furniture
  // remain. Attenuate the indirect term only, not the emitting surfaces.
  ambient=sky*((.105+openSky*.93)*skyPlane+.49*sunLit)*(.54+.46*ao);
  float wood=.19*smoothstep(.06,.52,field.b)*(.44+.56*ao);
  ambient+=vec3(.91,.57,.29)*wood*(1.-night)*(.25+.75*openSky);
  float menu=(1.-smoothstep(3.04,3.58,abs(p.x+.09)))*
    exp(-2.14*abs(p.z-1.94))*(1.-smoothstep(2.11,2.24,h))*smoothstep(.31,1.18,h);
  float bench=(1.-smoothstep(3.2,3.82,abs(p.x)))*exp(-2.96*abs(p.z-4.19))*
    (1.-smoothstep(2.23,2.49,h))*smoothstep(.77,1.19,h);
  float shelf=smoothstep(2.67,3.05,h)*(1.-smoothstep(4.16,4.43,h))*
    exp(-1.39*abs(length(vec2(p.x,19.+p.z))-21.91));
  float indirect=(.103+field.b*1.27)*(.55+.45*ao);
  float upward=.56+.27*norm.y+.15*max(.0,-norm.z);
  float pool=(.42+.58*max(0.,dot(norm,direction)))*cone;
  float bounceLight=indirect*(.47+upward)+menu*(.28+.19*norm.y)+bench*.54+shelf*.62;
  float outside=edgeLight(p);
  float spill=outside*(.48+.36*smoothstep(-.1,.6,norm.z))*(1.-smoothstep(1.35,3.3,h));
  float stripLight=exp(-4.35*abs(p.z-1.455))*exp(-3.8*abs(h-.97))*(1.-smoothstep(3.41,3.59,abs(p.x)));
  lamp=mix(vec3(1.,.759,.493),vec3(1.,.637,.329),night);
  // Narrow strips in the pastry case and the back-of-house display.
  float caseBand=1.-smoothstep(.87,1.06,abs(p.x-2.413));
  caseBand*=1.-smoothstep(.25,.49,abs(p.z-1.876));
  float lip=exp(-15.*abs(h-1.458))+exp(-15.*abs(h-1.760));
  float tray=caseBand*lip*exp(-3.75*abs(p.z-1.637));
  float wall=(1.-smoothstep(3.43,3.82,abs(p.x)))*exp(-3.81*abs(p.z-4.49));
  float led=wall*(exp(-6.*abs(h-1.718))+exp(-6.*abs(h-2.139)));
  float work=1.-smoothstep(3.3,3.55,abs(p.x));
  float accent=work*exp(-2.1*abs(p.z-1.7))*(.58+.42*max(.0,norm.y));
  float shadow=(1.-.25*accent*(1.-cone));
  // Uplight catches the laminated roof and the upper wooden returns.
  // The dark mullions stay dark. Light below the canvas falls off into the plaza.
  float timber=night*smoothstep(2.27,3.22,h)*(.117+.34*field.b+.112*max(0.,-norm.y));
  lamps=power*lamp*(interior*((bounceLight+pool*1.45)*shadow+stripLight*.89+tray*1.31+led*.95+timber)
          +spill*(.30+.68*night)+wash*(.51+.49*look.z));
  // Existing board-floor lift compensates for ambient-only geometry in A.
  floorLift=mix(floorLift,.71+.29*smoothstep(.0,.49,h),interior);
  if(norm.y>.92){
    vec3 nearField=contactMap(p);
    float contact=clamp(.79*nearField.r+.60*nearField.g,0.,.86);
    float floorPlane=1.-smoothstep(.216,.32,h);
    // Existing furniture decals supply the darkest centre at large scales.
    ambient*=max(.13,1.-contact*(1.-.43*floorPlane)-.39*nearField.b);
    lamps*=1.-contact*(1.-.39*floorPlane);
    if(abs(h-1.154)<.003) {
      vec3 cup=storePoint-walkCup;
      float level=abs(cup.y);
      float r=length(cup.xz)/(.047+.31*level);
      float under=exp(-r*r)*(.81-.68*smoothstep(.0,.11,level))*(1.-smoothstep(.10,.31,level));
      floorLift*=1.-under;
    }
  }
}
`

type Shader = T.WebGLProgramParametersWithUniforms
export function trialLighting(w: World) {
  const walkLight = { value: new T.Vector4(0, 1, 0, 0) }
  const walkSun = { value: new T.Vector3() }
  const walkCup = { value: new T.Vector3(0, -1, 0) }
  const cafeField = { value: null as T.Texture | null }
  let loading: Promise<void> | undefined
  let day = -1,
    season = ''
  let service: ReturnType<typeof cafeService> | undefined
  let cup: T.Group | undefined
  const paper = { value: 0 }
  w.tick(() => {
    if (cup) {
      if (
        (!service?.held && !trading('cafe', w.minute)) ||
        cup.position.distanceToSquared(w.walker) > 43 * 43
      )
        cup.visible = false
      const d = Math.hypot(cup.position.x, cup.position.z)
      paper.value =
        T.MathUtils.smoothstep(d, 18.6, 20.1) * w.business.light('cafe') * (0.26 + 0.32 * w.illumination)
    }
    if (cup?.visible) walkCup.value.copy(cup.position)
    else walkCup.value.set(0, -1, 0)
    walkLight.value.y = w.business.light('cafe')
    walkLight.value.z = w.illumination
  })
  const inject = (source: string, part: string, value: string) => {
    if (!source.includes(part)) throw Error('Missing cafe lighting input ' + part)
    return source.replace(part, value)
  }
  return {
    service: false,
    serve(...args: Parameters<typeof cafeService>) {
      const event = cafeService(...args)
      service = event
      cup = event.cup
      // Match the existing lit paper stacks, including under the awning at
      // night. This common material travels with the cup in the action pair.
      const mesh = cup.children[0] as T.Mesh<T.BufferGeometry, T.MeshLambertMaterial>
      const mat = (mesh.material = mesh.material.clone())
      mat.customProgramCacheKey = () => 'cup-paper'
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.paper = paper
        shader.fragmentShader =
          'uniform float paper;\n' +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          outgoingLight+=paper*diffuseColor.rgb*vec3(1.,.805,.602);
          #include <opaque_fragment>`,
          )
      }
      return event
    },
    get on() {
      return walkLight.value.x > 0.5
    },
    set on(value: boolean) {
      walkLight.value.x = Number(value && cafeField.value !== null)
    },
    prepare() {
      // No texture request in A/C-only sessions. A failed download must
      // never quietly turn a scored B/D into the reference condition.
      return (loading ??= new T.TextureLoader()
        .loadAsync(new URL('../models/cafeLight.png', import.meta.url).href)
        .then((map) => {
          if (map.image.width !== 1024 || map.image.height !== 768) throw Error('light atlas')
          map.flipY = false
          map.generateMipmaps = false
          map.minFilter = T.LinearFilter
          cafeField.value = map
        })
        .catch((e) => {
          loading = undefined
          throw e
        }))
    },
    sun() {
      if (season !== w.season || day !== w.minute) {
        day = w.minute
        season = w.season
        const { x, y, z } = parkSun(w.season, w.minute)
        walkSun.value.set(x, y, z)
        walkLight.value.w = T.MathUtils.smoothstep(y, 0, 0.13)
      }
      return walkSun.value
    },
    // Keep the baseline BRDF, geometry, glass and textures. Only the
    // source and the incident-light terms are replaced for the study.
    surface(shader: Shader) {
      Object.assign(shader.uniforms, { walkLight, walkSun, cafeField, walkCup })
      let text = inject(shader.fragmentShader, 'normalize(vec3(-.517,.798,.312))', 'walkSun')
      text = inject(text, 'normalize(vec3(-.48,.811,.37))', 'walkSun')
      const marker = 'vec3 colour=diffuseColor.rgb;'
      text = inject(text, marker, pools + marker)
      const out = 'diffuseColor.rgb=max(lit,vec3(.0));'
      // Translucent opal has bright faces but the return under a roll stays
      // warm and shaded. The original lightFactor clipped the entire swirl.
      // Apply the same soft shoulder to luminous lettering, not the glazing.
      shader.fragmentShader =
        common +
        volume +
        inject(
          text,
          out,
          `
        if(walkLight.x>.5 && lightFactor>.0 && power>.0){
          vec2 signDelta=storePoint.xz-vec2(${cone[0].toFixed(6)},${cone[1].toFixed(6)});
          if(h<1.3 && dot(signDelta,signDelta)<.064){
            float litSide=.52+.31*norm.y+.17*abs(dot(n,v));
            vec3 opal=surfaceTint*vec3(1.,.873,.665)*(.32+.82*litSide);
            lit=mix(lit,opal,power);
          }
          vec3 excess=max(vec3(.0),lit-.625);
          lit=min(lit,vec3(.625))+excess/(1.+excess*2.97);
        }
        ${out}`,
        )
    },
    pavement(shader: Shader) {
      Object.assign(shader.uniforms, { walkLight, walkSun })
      shader.fragmentShader =
        common +
        inject(
          shader.fragmentShader,
          'parkLights.z*exp(-length(pt-vec2(17.,1.))*.28)',
          '(walkLight.x>.5 ? 1.52*walkLight.y*edgeLight(cafeLocal(plaza)) : parkLights.z*exp(-length(pt-vec2(17.,1.))*.28))',
        )
    },
    pedestrian(shader: Shader, inside: boolean) {
      Object.assign(shader.uniforms, { walkLight, walkSun })
      shader.vertexShader =
        common +
        inject(
          shader.vertexShader,
          '#include <fog_vertex>',
          `
        #include <fog_vertex>
        if(walkLight.x>.5 && spot.x>10. && spot.x<26. && abs(spot.z)<13.){
          vec3 p=cafeLocal(spot);
          vec2 r=vec2(p.x,19.+p.z);
          float room=smoothstep(18.78,19.52,length(r))*(1.-smoothstep(.326,.388,abs(atan(r.x,r.y))))*
            (1.-smoothstep(23.,24.67,length(r)));
          vec3 N=inverseTransformDirection(transformedNormal, viewMatrix);
          vec3 toward=vec3(-${s},.0,-${c})*p.x+vec3(${c},0.,-${s})*(20.66-r.y);
          float facing=max(.0,dot(N,normalize(toward+vec3(.0,2.45-p.y,.0))));
          float through=edgeLight(p)*(.24+.81*facing)*(.20+.80*walkLight.z);
          float key=room*(.44+.71*facing);
          shopBounce=mix(shopBounce,${inside ? '.054' : '.065'},room);
          shopBounce+=walkLight.y*(key+.93*through);
        }`,
        )
    },
  }
}
