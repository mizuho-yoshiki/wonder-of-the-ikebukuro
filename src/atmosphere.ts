import { shopRain } from './pavementWater.ts'
import { entranceShade } from './junctionAccess.ts'
import {
  outfitterShade,
  atOutfitter,
  dryCivic,
  atAnnex,
  dryAnnex,
  officeShade,
  towerCoord,
  belowTower,
  towerSoffit,
  atTower,
} from './shops/junctionSites.ts'
import { elevation } from './pavement'
import { canopyRain } from './theatreCourt'
import { angle } from './district'
import { cafeRoof, parasolGLSL } from './cafeDeck.ts'
import { extraRoofGLSL } from './shelterRoofs.ts'
import { arcadeAt, arcadeLength, arcadeYaw, roofHalf } from './arcadeSteps.ts'
import { booth } from './square.ts'
import { cos, sin, ox, oz } from './nishiike.ts'
import { bays, exits, gateYaw, stationOffset } from './west'
import { officesAt, twilight } from './streetWeather.ts'
import * as T from 'three'
import type { World } from './world'
import type { Weather } from './calendar'
export type { Weather }
const skies = {
  morning: [0xe9c99e, 0x619bcb, 0xffedd0, 0xffcf91, 1.51, 1.84, 0.0058, 0.81, 0, 0],
  day: [0xcddff5, 0x3280d4, 0xe4f1ff, 0xfff2db, 2.05, 2.45, 0.0049, 1, 0, 0],
  dusk: [0x94a9ca, 0x315d94, 0xc2b5af, 0xffbb89, 1.09, 0.32, 0.0053, 0.23, 0.83, 0],
  night: [0x302c34, 0x080d17, 0x928c91, 0xb7d5ff, 0.49, 0.14, 0.006, 0, 1, 0],
  rain: [0x293044, 0x0b1425, 0x9b8da7, 0xb7d5ff, 0.43, 0.155, 0.011, 0, 1, 1],
}
export function atmosphere(
  w: World,
  renderer: T.WebGLRenderer,
  camera: T.PerspectiveCamera,
  shelter: T.DataTexture,
) {
  const sky = new T.HemisphereLight(0xe9f3ff, 0xffeed7, 2.16)
  const sun = new T.DirectionalLight(0xfff3d8, 2.18)
  sun.position.set(-25, 75, -29)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -46,
    right: 46,
    top: 46,
    bottom: -46,
    near: 0.3,
    far: 170,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(w.mobile ? 1024 : 2048)
  sun.shadow.bias = -0.00016
  sun.shadow.normalBias = 0.05
  sun.shadow.radius = 2.4
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFShadowMap
  const fog = new T.FogExp2(0xe4eef8, 0.0055)
  w.scene.fog = fog
  const u = {
    zenith: { value: new T.Color() },
    horizon: { value: fog.color },
    cloud: { value: 0 },
    sunRay: { value: sun.position.clone().normalize() },
  }
  const skybox = new T.Mesh(
    new T.SphereGeometry(440, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: u,
      vertexShader: `varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;uniform vec3 zenith,horizon,sunRay;uniform float cloud;
 float h(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));v+=dot(v,v.yxz+33.33);return fract((v.x+v.y)*v.z);}
 float n(vec2 p){vec2 q=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(q),h(q+vec2(1,0)),f.x),mix(h(q+vec2(0,1)),h(q+1.),f.x),f.y);}
 void main(){vec3 v=normalize(dir);float d=clamp(v.y,0.,1.);float k=pow(d,.6);
 vec3 c=mix(horizon,zenith,smoothstep(.0,1.,k*1.33));
 vec2 p=v.xz/(.19+d)*vec2(2.8,3.9)+5.;float f=0.;
 for(int i=0;i<5;i++){f+=n(p)*pow(.52,float(i+1));p=p*2.12+14.66;}
 float a=clamp(dot(v,sunRay),0.,1.);
 c+=vec3(1.,.88,.62)*cloud*(pow(a,12.)*.48+pow(a,200.)*1.6);
 c=mix(c,vec3(.98,.96,.93)*cloud+.024,smoothstep(.54,.84,f)*smoothstep(.0,.26,d)*.7);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  skybox.renderOrder = -10
  w.scene.add(sun, sun.target, sky, skybox)
  const lights = [
    [-9.5, 5, 13],
    [0, 2, 0],
    [18, 3.2, 2],
    [-37, 4, -10],
  ].map(([x, y, z], i) => {
    const p = new T.PointLight(i === 1 ? 0x85dfff : 0xffc182, 0, i === 1 ? 12 : 19, 2)
    p.position.set(x, y, z)
    w.scene.add(p)
    return p
  })
  w.tick(() => {
    lights[3].intensity = 64 * w.illumination * (0.2 + 0.8 * w.business.light('desk'))
    lights[1].intensity = 45 * w.flow * w.illumination
    lights[2].intensity = w.cafeTrial?.on ? 0 : w.business.light('cafe') * 60 * w.illumination
  })
  const g = new T.BufferGeometry(),
    v = new Float32Array((w.mobile ? 760 : 1850) * 6)
  let seed = 917
  const rng = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  for (let i = 0; i < v.length; i += 6) {
    const x = (rng() - 0.5) * 33,
      y = rng() * 18,
      z = (rng() - 0.5) * 33,
      d = 0.1 + 0.28 * rng()
    v.set([x, y, z, x - 0.034, y + d, z], i)
  }
  g.setAttribute('position', new T.BufferAttribute(v, 3))
  const drops = new T.LineSegments(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time: { value: 0 }, strength: { value: 0 }, roofMask: { value: shelter } },
      vertexShader: `uniform sampler2D roofMask;uniform float time,strength;varying float fade;
 void main(){vec3 p=position;p.y=mod(p.y-time*11.,18.)-1.;p.x+=1.1*sin(time*.91);
 vec4 world=modelMatrix*vec4(p,1.);
 vec2 q=world.xz-vec2(-41.88,-11.97);
 vec2 local=vec2(dot(q,vec2(-${Math.cos(angle)},${Math.sin(angle)})),dot(q,vec2(-${Math.sin(angle)},-${Math.cos(angle)})));
 float r=length(world.xz);
 float a=atan(world.z,world.x);
 vec2 sf=world.xz-vec2(115.08,-107.31);
 vec2 westAxis=vec2(${Math.cos(gateYaw)},${-Math.sin(gateYaw)});
 float u=dot(sf,westAxis),v=dot(sf,vec2(-westAxis.y,westAxis.x));
 vec2 arcadeDelta=world.xz-vec2(${ox},${oz});
 float gameX=dot(arcadeDelta,vec2(${cos},-${sin})),gameZ=dot(arcadeDelta,vec2(${sin},${cos}));
 vec2 arch=world.xz-vec2(${arcadeAt(0, 0).join(',')});
 vec2 along=vec2(${Math.cos(arcadeYaw)},${-Math.sin(arcadeYaw)});
 bool dry=(world.y<3.4&&dot(arch,along)>=0.&&dot(arch,along)<${arcadeLength}&&abs(dot(arch,vec2(-along.y,along.x)))<${roofHalf})||(world.y<3.37&&((gameZ<=0.&&gameZ> -8.8&&abs(gameX+1.25)<4.2)||(gameZ>0.&&gameZ<1.68&&abs(gameX-.87)<6.6)))||
 (world.y<3.35&&((abs(u-${bays[0].u})<4.68&&abs(v-${bays[0].d})<1.53)||
   ${exits.map(([u, d]) => '(abs(u-(' + (u + stationOffset).toFixed(3) + '))<4.21&&abs(v-' + d + ')<1.82)').join('||')}))||
   (world.y<4.5&&abs(u-${booth.u + stationOffset})<1.66&&abs(v-${(booth.d - 0.34).toFixed(3)})<2.38)||
   (u> -5.68&&u<41.42&&v<2.2&&v> -41.&&world.y<4.1)||(min(local.x,local.y)>0.&&max(local.x,local.y)<41.5)||
   (r>18.74&&r<25.2&&a>-.251&&a<.515&&world.y<${cafeRoof})||
   (r>25.1&&r<25.84&&a>-.263&&a<.527&&world.y<2.64)||
   ${canopyRain}||
   ${parasolGLSL}||
   ${extraRoofGLSL};
 if(!dry && world.x < -24. && world.z < -109. && world.y < ${towerSoffit + elevation(...atTower(0, 0))}){
    vec2 apr=${towerCoord('world.xz')};
    dry = ${belowTower};
 }
 ${dryAnnex(elevation(...atAnnex(0, 0)))}
 ${shopRain}
 ${officeShade(elevation(...atTower(0, 0)))}
 ${entranceShade(elevation)}
 ${outfitterShade(elevation(...atOutfitter(0, 0)))}
 if(!dry && world.y<3.133 && world.z< -81. && world.z> -93. && world.x< -65. && world.x> -75.) ${dryCivic}
 vec4 pos=modelViewMatrix*vec4(p,1.);
 fade=dry?0.:strength*.28*smoothstep(.0,.5,p.y)*smoothstep(.35,3.,-pos.z)*(1.-smoothstep(4.,17.,-pos.z));gl_Position=projectionMatrix*pos;}`,
      fragmentShader: `varying float fade;void main(){gl_FragColor=vec4(.72,.84,1.,fade);}`,
    }),
  )
  drops.frustumCulled = false
  w.scene.add(drops)
  w.tick((t) => {
    // The expanded station lies outside the old sky sphere's far plane.
    skybox.position.copy(camera.position)
    const target = sun.target.position
    if (Math.hypot(w.walker.x - target.x, w.walker.z - target.z) > 33) {
      sun.position.sub(target)
      target.set(Math.round(w.walker.x / 24) * 24, 0, Math.round(w.walker.z / 24) * 24)
      sun.position.add(target)
      renderer.shadowMap.needsUpdate = true
    }
    drops.position.set(camera.position.x, 0, camera.position.z)
    drops.material.uniforms.time.value = t
  })
  const temp = new T.Color()
  let last = -1
  const cloudColor = new T.Color()
  return (rain: number, water: number) => {
    const { from, to, t } = twilight(w.minute)
    const a = skies[from],
      b = skies[to]
    const value = (i: number) => a[i] + (b[i] - a[i]) * t
    const night = value(8)
    const haze = Math.max(rain, 0.38 * water)
    const color = (c: T.Color, i: number, overcast: number) => {
      c.setHex(a[i]).lerp(temp.setHex(b[i]), t)
      cloudColor.setHex(overcast).lerp(temp.setHex(skies.rain[i]), night)
      c.lerp(cloudColor, haze)
    }
    color(fog.color, 0, 0xabb7c1)
    color(u.zenith.value, 1, 0x768999)
    color(sky.groundColor, 2, 0xcbd2de)
    color(sun.color, 3, 0xe0ebff)
    sky.color.setHex(0xe4f1ff).lerp(temp.setHex(0x9bbce4), night)
    sky.intensity = value(4) * (1 - 0.15 * haze)
    sun.intensity = value(5) * (1 - 0.89 * haze)
    fog.density = value(6) + 0.005 * haze
    u.cloud.value = value(7) * (1 - 0.77 * haze)
    // Change shadow direction only between broad daylight phases. Station
    // signs and streetlights have a separate circuit from occupied offices.
    const morning = w.minute < 615 && w.minute >= 285
    const evening = w.minute >= 1008 || w.minute < 285
    const state = (morning ? 1 : evening ? 2 : 0) + (night > 0.4 ? 4 : 0) + (rain > 0.05 ? 8 : 0)
    const ray = w.cafeTrial?.sun()
    const key = ray
      ? state + 16 * w.minute + 23040 * (['spring', 'summer', 'autumn', 'winter'].indexOf(w.season) + 1)
      : state
    if (key !== last) {
      if (ray && ray.y > 0) sun.position.copy(ray).multiplyScalar(86)
      else if (morning) sun.position.set(52, 48, 24)
      else if (evening) sun.position.set(-67, 27, -21)
      else sun.position.set(-25, 75, -29)
      u.sunRay.value.copy(ray ?? sun.position).normalize()
      sun.position.add(sun.target.position)
      w.set(night > 0.4, rain > 0.05)
      renderer.shadowMap.needsUpdate = true
      last = key
    }
    lights[0].intensity = 80 * night
    drops.visible = rain > 0.002
    drops.material.uniforms.strength.value = rain
    w.illumination = night
    w.offices = officesAt(w.minute)
    w.precipitation = rain
    w.wetness = water
  }
}
