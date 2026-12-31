import { storeLighting, tracks } from './studyLighting.ts'
import * as T from 'three'
import { deckBulb, parasols, parasolX } from '../cafeDeck.ts'
import { cafeArc } from './openings.ts'
import { coverageMask } from './opticianLevel.ts'
import { retailLight } from './retailLight.ts'
import { ringProbes, shopProbes } from './shopProbes.ts'
import { maxStrips, matchColor, matchUniforms } from './frontMatch.ts'
import { frontLight, frontFinish, oppositeStreet, tenantPower } from './frontLighting.ts'
import type { Site } from './study.ts'

// The signed offsets are in the same shop frame as the authoring scene:
// p.x across the shop, p.y height, p.z positive into the shop.
export function studyUniforms(
  site: Pick<Site, 'origin' | 'yaw'> & { name: Site['name'] | 'street' },
  probe: { map: { value: T.Texture | null }; loaded: { value: number } },
) {
  const [x, z] = [site.origin.x, site.origin.z]
  const samples = site.name === 'cafe' ? ringProbes : shopProbes
  return {
    shopPhase: { value: new T.Vector4() },
    tenants: { value: new T.Vector4() },
    anchor: { value: new T.Vector4(x, z, Math.cos(site.yaw), Math.sin(site.yaw)) },
    datum: { value: site.origin.y },
    look: { value: new T.Vector4(0, 1, 0, 0) },
    viewScale: { value: new T.Vector4() },
    modelType: {
      value: site.name === 'cafe' ? 0 : site.name === 'drug' ? 1 : site.name === 'street' ? 3 : 2,
    },
    streetAtlas: probe.map,
    streetRects: { value: new Float32Array(site.name === 'street' ? maxStrips * 12 : 0) },
    streetDetail: { value: 1 },
    returns: { value: [new T.Vector3(0, 0, 500), new T.Vector3(0, 0, 500)] },
    sheetPixels: { value: new T.Vector2() },
    wallLevels: { value: new T.Vector2() },
    mapped: probe.loaded,
    probes: {
      value: samples.map(([u, v, angle]) => new T.Vector4(u, v, Math.sin(angle), -Math.cos(angle))),
    },
  }
}
type Uniforms = ReturnType<typeof studyUniforms>
const varyings = `
varying vec3 storePoint, storeNormal;
`
const vertex = `
#include <begin_vertex>
vec4 atPoint=vec4(position,1.);
vec3 baseNormal=normal;
#ifdef USE_INSTANCING
  atPoint=instanceMatrix*atPoint;
  mat3 basis=mat3(instanceMatrix);
  baseNormal=basis*(baseNormal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
#endif
storePoint=(modelMatrix*atPoint).xyz;
// normalMatrix carries the inverse scale for quantized positions.
storeNormal=normalize((vec4(normalMatrix*baseNormal,0.)*viewMatrix).xyz);
`
const declarations =
  varyings +
  coverageMask +
  retailLight +
  `
uniform vec4 shopPhase,anchor,look,viewScale;
#ifdef STREET_PALETTE
flat varying vec4 finish;
#else
uniform vec4 finish;
#endif
uniform float modelType,datum;
vec3 localPoint(vec3 rel){
 return vec3(dot(rel.xz,vec2(anchor.z,-anchor.w)),rel.y,-dot(rel.xz,anchor.wz));
}
`
const coverage = `
if(look.x<1. && belSample()>=look.x) discard;
if(finish.w>0.){
 float pixels=viewScale.w/max(.001,length(storePoint-viewScale.xyz));
 if(pixels<finish.w*1.8 && belSample()>=smoothstep(finish.w,finish.w*1.8,pixels)) discard;
}
`
const begin = `
vec3 p=localPoint(storePoint-vec3(anchor.x,datum,anchor.y));
vec3 n=normalize(storeNormal);
vec3 v=normalize(cameraPosition-storePoint);
if(dot(n,v)<0.)n=-n;
vec3 norm=localPoint(n);
vec3 ray=reflect(-v,n);
float night=shopPhase.x;
float power=shopPhase.y;
float wet=shopPhase.z;
`
const panes = `
uniform sampler2D streetAtlas;
uniform float mapped;
uniform vec4 probes[4];
vec3 reflectStreet(vec3 ray,vec3 n,vec3 p,float night){
  float h=smoothstep(-.22,.42,ray.y);
  vec3 sky=mix(vec3(.19,.171,.161),vec3(.67,.793,.917),h)*(1.-.91*night);
  if(mapped<.001)return sky;
  int id=modelType>1.5?1:3;
  if(modelType<.5){
    id=(p.x < -.9)?0:1;
    if(abs(n.x)>.74) id=p.x<0.?2:3;
  }
  vec4 origin=probes[id];
  vec3 r=ray+(storePoint-vec3(origin.x,1.58,origin.y))/mix(19.,5.,smoothstep(.12,.68,-ray.y));
  float t=dot(r.xz,vec2(-origin.w,origin.z));
  float f=max(.004,dot(origin.zw,r.xz));
  float side=step(0.,t);
  float d=f+abs(t);
  vec2 uv=vec2(.5+.5*(t+(1.-2.*side)*f)/d,.5+.7071*r.y/d);
  vec2 offset=vec2(2.*mod(float(id),2.)+side,1.-floor(float(id)*.5));
  vec2 tile=.25*(offset+clamp(uv,vec2(.009),vec2(.991)));
  vec3 outside=mix(texture2D(streetAtlas,tile+vec2(0.,.5)).rgb,
                   texture2D(streetAtlas,tile).rgb,night);
  return mix(sky,outside,mapped*smoothstep(.0,.15,f));
}
`
const glass = `
float fresnel=storefrontFresnel(abs(dot(v,n)));
float inside=finish.z;
vec3 bead=vec3(0.);
// Both terms are uniforms. Glass and Case stay in separate draws.
if(wet>.001 && inside<.5){
 vec2 st=vec2(dot(storePoint.xz,vec2(-n.z,n.x)),p.y);
 // The street can still reflect on a sheltered window. Reduce the
 // drops alone, retaining a little splash nearest the ground. Keep
 // rainBead (which uses derivatives) outside the per-pane conditions.
 float exposure=1.;
 if(modelType==3.){
   bool arcade=look.w==19. && p.y<3.8 && p.x<11.11 && p.z>4.21;
   bool podium=look.w==15. && p.y<6.23 && p.z>4.71 && p.z<6.05;
   bool lobby=look.w==18. && p.y<2.83 && p.x<.41 && p.z>1.66 && p.z<9.2;
   if(arcade || podium || lobby) exposure=mix(.19,.035,smoothstep(.04,.64,p.y));
   if(look.w==13. && p.x<8.64 && p.y<2.79) exposure=mix(.6,.12,smoothstep(.27,2.15,p.y));
 }
 bead=rainBead(st,exposure*wet*(1.-.66*smoothstep(.72,2.67,p.y)));
}
vec3 environment=reflectStreet(ray+bead.xxy*.4,norm,p,night);
float upper=1.-smoothstep(0.01,.3,2.78-p.y);
float strip=smoothstep(.92,.995,cos(9.1*ray.x+8.8*ray.y));
vec3 tint=mix(vec3(.258,.319,.357),vec3(.069,.083,.111),night);
vec3 windowTone=mix(tint,environment*(1.+wet*.25),.869)+.192*bead.z;
if(inside>.5)windowTone=mix(tint,vec3(.81,.683,.485),.74*strip*power);
float base=inside>.5?.092:mix(.117,.241,upper);
// The upper triangles face the open sky over the square. Keep the
// reading seats clear and let the roof light take over at twilight.
if(modelType<.5 && inside<.5 && norm.z<-.1){
  float daylight=1.-smoothstep(.07,.77,night);
  float clerestory=daylight*smoothstep(3.34,3.63,p.y);
  vec3 blue=mix(vec3(.413,.527,.661),vec3(.764,.848,.938),smoothstep(.0,.61,ray.y));
  windowTone=mix(windowTone,blue,.59*clerestory);
  base+=clerestory*.427+.109*daylight*upper;
}
if(modelType==3.){
  if(inside<.5){
    // The laminated outside pane has a second faint highlight. Suppress
    // it near eye level after dark so window displays stay readable.
    float daytime=1.-night;
    float gloss=smoothstep(-.21,.29,ray.y);
    float glint=pow(max(.0,1.-abs(ray.y-.182)),19.);
    windowTone+=vec3(.094,.127,.156)*glint*daytime;
    base+=.022+.086*gloss*daytime;
    // The awning occludes the upper sky from the cafe windows. Cooler
    // lower panes soften the daytime view of the counter from the crossing.
    if(look.w==18. && p.z>.768 && p.x>6.297 && p.x<10.128 && p.y>2.976){
      windowTone=mix(vec3(.011,.023,.034),windowTone,.127);
      base+=.158;
    }
    if(look.w==13. && p.x<8.64 && p.y<2.79){
      float covered=smoothstep(.09,.61,ray.y);
      windowTone=mix(windowTone,vec3(.027,.043,.047),(.39+.291*covered)*daytime);
      base+=daytime*(.117+.14*covered);
    }
  }else{
    // A pair of fluorescent tubes in the bakery and chilled cabinets.
    float tube=1.-smoothstep(.005,.029,abs(fract(.188+ray.y*1.64+ray.x*.051)-.5));
    windowTone+=tube*power*vec3(.36,.318,.266);
  }
}
float alpha=min(.796,base+.628*fresnel+.16*bead.z+.029*wet);
diffuseColor=vec4(mix(tint,windowTone,look.y),mix(.17,alpha,look.y));
`
// Broad local light fields are tied to the fitted ceiling and worktops.
// No lamp adds a shadow map, and the moon never lights a shuttered shelf.
// Only the new café has polished tapware, thick bottles and a stone counter.
// Project the existing park probe onto the front glazing in café coordinates.
// Keep the back wall dark and place the warm stripe at the actual menu rail,
// so a turned handle and the shoulder of a bottle respond as you walk past.
const cafeReflection = `
if(look.y>.5){
  vec3 r=localPoint(ray);
  float path=max(.015,p.z+.026*p.x*p.x)/max(.035,-r.z);
  vec2 hit=p.xy+path*r.xy;
  float windowWeight=smoothstep(.01,.30,-r.z)*(1.-smoothstep(5.1,7.1,abs(hit.x)))
    *smoothstep(.09,.35,hit.y)*(1.-smoothstep(3.68,4.27,hit.y));
  float frame=smoothstep(.008,.056,abs(fract(hit.x/1.42+.5)-.5));
  vec3 park=reflectStreet(ray,norm,p,night);
  vec3 lightReturn=mix(park,sky,.35)*(.21+.67*frame);
  float ceiling=1.-smoothstep(.011,.139,abs(p.z+r.z*(2.24-p.y)/max(.014,r.y)-1.63));
  float under=smoothstep(-.62,.25,r.y);
  vec3 room=vec3(.044,.025,.018)*(.24+.76*power)*(.43+.61*under);
  room+=bounce*(.039+.16*under+.64*ceiling*smoothstep(.05,.17,r.y));
  vec3 reflected=mix(room,lightReturn,windowWeight);
  float rim=pow(1.-clamp(dot(n,v),.0,1.),4.);
  if(finish.y>.6){
    vec3 tint=mix(vec3(1.),surfaceTint/max(.09,max(surfaceTint.r,max(surfaceTint.b,surfaceTint.g))),.85);
    lit=.258*lit+reflected*tint*(1.02+.64*rim)+.245*max(spec,vec3(0.));
  }else{
    float gloss=finish.x<.25?.164:.072;
    lit=lit*.86+reflected*(gloss+rim*.41);
  }
}
`
// Warm light below the stone lip. Restrict spill to the actual fluted fascia
// and its back panel. Groove returns and the toe stay dark at night.
const edgeLight = `
  if (abs(p.x+.048)<3.47 && abs(p.z-1.474)<.019 && h<1.062 && h>.235){
    float reveal=smoothstep(.04,.93,-norm.z);
    float strip=exp(-8.7*(1.062-h));
    float ribs=1.-.51*smoothstep(1.463,1.478,p.z);
    lit+=power*vec3(.91,.264,.036)*strip*reveal*ribs*(.22+1.71*colour.r);
  }
`
const solidShader = (street: boolean, polish = false, bar = false) => `
float h=p.y;
float interior=0.;
float floorLift=.51+.49*smoothstep(0.,.473,h);
float keyLight=.78;
float wash=.0;
float fall=1.;
${street ? frontLight : storeLighting}
float nl=clamp(dot(n,normalize(vec3(-.517,.798,.312))),0.,1.);
float outLight=.567+.218*n.y+.336*nl;
vec3 sky=mix(vec3(1.019,1.052,1.101),vec3(.114,.127,.188),night);
vec3 ambient=sky*outLight*mix(1.,.237,interior);
float up=.806+.221*norm.y+.151*max(.0,-norm.z)+.104*dot(norm,normalize(lightPos-p+vec3(.061,.053,.067)));
vec3 lamps=power*lamp*(interior*keyLight*up*fall+wash);
vec3 colour=diffuseColor.rgb;
vec3 surfaceTint=colour;
vec3 bounce=power*lamp;
vec3 spec=vec3(0.);
if(look.y>.5){
  float damp=wet*(1.-interior)*smoothstep(.09,.527,n.y);
  vec2 finishRM=vec2(max(.133,finish.x-.134*damp),finish.y);
  vec3 sourceDir=normalize(lightPos-p+vec3(0.,.03,.051));
  vec3 localEye=localPoint(v);
  spec=shopSpec(colour,finishRM,norm,localEye,sourceDir)*bounce*(.17+.321*interior);
  spec+=shopSpec(colour,finishRM,n,v,normalize(vec3(-.48,.811,.37)))*sky*(.08+.29*(1.-interior));
  float band=pow(max(.0,1.-abs(ray.y-.281)),12.);
  float gleam=.111+.351*band+.37*max(.0,ray.y)+.07*cos(61.*ray.x+5.*ray.z);
  spec+=colour*(gleam-.197)*finish.y*(sky*.511+lamps*.875);
  spec+=mix(lamps,sky,1.-interior)*(.151*damp+.063*(1.-finish.x))*storefrontFresnel(abs(dot(n,v)));
  float scale=length(fwidth(p.xyz));
  float fibre=retailNoise(floor(vec2(p.x+p.z,p.y+p.z)*662.));
  surfaceTint*=1.+(fibre-.5)*.057*(1.-smoothstep(.003,.023,scale));
  // The pharmacy's tiled slab is level with the recessed entrance mats.
  // Restrict the reflection to the slab. Shelves and steps keep their finish.
  if(modelType==1. && abs(h-.061)<.001 && n.y>.96){
    vec2 cell=(p.xz+vec2(.083,.017))/.456;
    vec2 width=max(vec2(.003),fwidth(cell));
    vec2 line=1.-smoothstep(vec2(.003),width+.003,.5-abs(fract(cell)-.5));
    float seam=max(line.x,line.y)*(1.-smoothstep(.035,.18,max(width.x,width.y)));
    surfaceTint*=1.16-.236*seam+.039*(retailNoise(floor(cell))-.5);
    vec2 ceiling=p.xz+localPoint(ray).xz*2.77/max(.08,ray.y);
    float lane=abs(fract((ceiling.x-${tracks.first})/${tracks.spacing}+.5)-.5);
    float stripe=1.-smoothstep(.039,.168,lane);
    spec+=.163*stripe*power*(1.-smoothstep(3.91,5.32,ceiling.y))*(1.-seam);
  }
}else{
  lamps=power*vec3(.814,.786,.731)*interior;
  ambient=sky*(.673+.227*n.y+.169*nl)*mix(1.,.395,interior);
}
${street ? frontFinish : ''}
float lightFactor=finish.z;
vec3 lit=surfaceTint*(ambient+lamps)*floorLift+clamp(spec,-.037,.716);
${polish ? cafeReflection : ''}
${bar ? edgeLight : ''}
// Roll bright paper into the shoulder; retain colour in the white
// packaging, task lights and price labels seen against the sundown sky.
if(look.y>.5){
 vec3 peak=max(vec3(0.),lit-.727);
 lit=min(lit,vec3(.727))+peak/(1.+peak*3.51);
}
if(lightFactor>.0){
  vec3 glow=surfaceTint*mix(vec3(.863,.826,.76),mix(vec3(1.),lamp,.135),look.y);
  lit=mix(lit,glow*(.93+lightFactor*(.411+.439*night)),power*min(1.,lightFactor));
  ${
    street
      ? `// Diffusing acrylic on the five-way shop signs. Keep white letters
  // below clipping even in the illuminated counters of the glyphs.
  if(look.w>=11. || look.w==5.){
    vec3 above=max(vec3(.0),lit-.673);
    lit=min(lit,vec3(.673))+above/(1.+above*3.547);
  }`
      : ''
  }
}
diffuseColor.rgb=max(lit,vec3(.0));
`
const solid = solidShader(false)
const streetSolid = solidShader(true)
const counterSolid = solidShader(false, true)
const barWood = solidShader(false, false, true)
const shade = `
diffuseColor.a=(1.-diffuseColor.r)*.61;
diffuseColor.rgb=vec3(.018,.013,.012);
`

function finishOf(base: T.MeshStandardMaterial) {
  const name = base.name
  const role = name.split('_').at(-1)!
  const glowing = name.startsWith('Upper_')
    ? -1
    : role === 'Glow'
      ? 1.7
      : role === 'Letter'
        ? 1
        : role === 'Lit'
          ? 0.613
          : 0
  return new T.Vector4(
    base.roughness,
    base.metalness,
    role === 'Case' ? 1 : role === 'Glass' ? 0 : glowing,
    role === 'Tag' ? 26 : role === 'Rib' ? 17 : role === 'Fine' ? 21 : 0,
  )
}

export function studyMaterial(
  name: string,
  base: T.MeshStandardMaterial,
  uniforms: Uniforms,
  colors: boolean,
  palette?: T.MeshStandardMaterial[],
  trial?: import('../world.ts').World['cafeTrial'],
  counter = false,
) {
  const role = name.split('_').at(-1)!
  const pane = role === 'Glass' || role === 'Case'
  const ao = role === 'Shade'
  const finish = finishOf(base)
  const threshold = finish.w
  // A filtered coverage mask on the opal face, backed by solid metal letters.
  const diffuser = role === 'Letter' && uniforms.modelType.value === 0 && !!base.map
  const transparent = pane || ao || diffuser
  const m = new T.MeshBasicMaterial({
    map: base.map,
    vertexColors: colors,
    side: diffuser ? T.FrontSide : T.DoubleSide,
    forceSinglePass: true,
    transparent,
    depthWrite: !transparent,
    polygonOffset: ao,
    polygonOffsetFactor: ao ? -1 : 0,
    polygonOffsetUnits: ao ? -1 : 0,
  })
  m.name = name
  const raw = role === 'Oak' || role === 'Twill'
  const street = uniforms.modelType.value === 3
  // Opt in by asset, never by a material name shared by another building.
  const pilot = counter && uniforms.modelType.value === 0
  const bar = pilot && name === 'Oak'
  const polish = pilot && (name === 'Spun_Iron' || name === 'Bottle_Lacquer' || name === 'Stone_Lacquer')
  const body = ao
    ? shade
    : pane
      ? glass
      : street
        ? streetSolid
        : polish
          ? counterSolid
          : bar
            ? barWood
            : solid
  m.customProgramCacheKey = () =>
    (trial ? 'trial-' : street ? 'front-plate-' : 'study-') +
    (palette ? 'fixed-' + palette.length + '-' : '') +
    (diffuser
      ? 'opal'
      : ao
        ? 'foot'
        : pane
          ? 'pane'
          : bar
            ? 'bar'
            : raw
              ? 'grain'
              : polish
                ? 'polish'
                : 'surface')
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.uniforms.finish = { value: finish }
    shader.vertexShader = varyings + shader.vertexShader.replace('#include <begin_vertex>', vertex)
    if (palette) {
      shader.uniforms.finishes = { value: palette.map(finishOf) }
      shader.vertexShader =
        `uniform vec4 finishes[${palette.length}];
      flat varying vec4 finish;
      ` +
        shader.vertexShader.replace(
          '#include <color_vertex>',
          `
        #include <color_vertex>
        finish=finishes[int(color.a*255.+.5)];
        vColor.a=1.;
      `,
        )
    }
    if (diffuser)
      // At the far side of the square an entire cap height fits in a few
      // pixels. Compensate partial coverage there without whitening the
      // bronze returns, filling the counters or changing the close view.
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        float narrow = smoothstep(.032,.201,length(vec2(dFdx(vMapUv.y),dFdy(vMapUv.y))));
        diffuseColor.a = 1. - pow(max(0., 1.-diffuseColor.a), 1.+4.1*narrow);`,
      )
    if (raw)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#ifdef USE_MAP\n diffuseColor.rgb*=mix(vec3(1.),texture2D(map,vMapUv).rgb,look.y);\n#endif',
      )
    shader.fragmentShader =
      (palette ? '#define STREET_PALETTE\n' : '') +
      declarations +
      (street ? 'uniform vec4 tenants;\n' : '') +
      (pane || polish
        ? street
          ? oppositeStreet
          : panes
        : street
          ? 'uniform vec3 returns[2]; uniform sampler2D streetAtlas; uniform float mapped;\n'
          : '') +
      (street ? matchUniforms : '') +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        // Complete the ray projection and sample the atlas before discarding
        // any lanes of the fragment quad. Otherwise some drivers select a
        // coarse grey mip across the interleaved near and far fragments.
        '#include <color_fragment>\n' +
          (street && !ao ? 'vec3 streetDx=dFdx(storePoint), streetDy=dFdy(storePoint);\n' : coverage) +
          begin +
          (street ? tenantPower : '') +
          body +
          (street ? (ao ? 'diffuseColor.a*=streetDetail;' : matchColor + coverage) : ''),
      )
    if (!pane && !ao) trial?.surface(shader)
  }
  return { material: m, threshold }
}

// The four bulbs under each canvas are part of the Blender mesh. Add only
// their optical glow here, in one depth-tested pass during winter lighting.
export function terraceLights(u: Uniforms) {
  const coords: number[] = []
  const { offset, height } = deckBulb
  for (const x of parasols)
    for (const u of [-offset, offset])
      for (const v of [-offset, offset])
        coords.push(x + u, height - 0.023, cafeArc.radius - parasolX + v)
  const lights = lampGlow(u, coords, true)
  lights.name = 'study/cafe/terraceLight'
  return lights
}

export function lampGlow(
  { look, shopPhase, viewScale, streetDetail }: Uniforms,
  coords: number[],
  terrace = false,
) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const material = new T.ShaderMaterial({
    uniforms: { look, shopPhase, viewScale, streetDetail },
    defines: terrace ? { WINTER_TERRACE: 1 } : {},
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      uniform vec4 viewScale;
      varying float energy;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float distanceToLamp=max(.1,length(eye.xyz));
        // Lift the light to the near surface of its glass sphere.
        eye.xyz*=1.-min(.35,.065/distanceToLamp);
        gl_Position=projectionMatrix*eye;
        #ifdef WINTER_TERRACE
        gl_PointSize=clamp(.74*viewScale.w/max(.1,-eye.z),7.,88.);
        #else
        gl_PointSize=clamp(.96*viewScale.w/max(.1,-eye.z),3.,154.);
        #endif
        energy=smoothstep(.39,1.64,distanceToLamp);
      }
    `,
    fragmentShader: `
      uniform vec4 shopPhase,look;
      uniform float streetDetail;
      varying float energy;
      void main(){
        vec2 uv=gl_PointCoord-.5;
        float rr=dot(uv,uv);
        float halo=.31*exp(-23.*rr)+.73*exp(-137.*rr);
        #ifdef WINTER_TERRACE
          gl_FragColor=vec4(1.,.614,.244,halo*energy*look.x*look.z*shopPhase.x*shopPhase.y);
        #else
          float weight=streetDetail*(.34+.66*shopPhase.x)*look.x*shopPhase.y;
          bool streetLight=look.w==3.;
          vec3 tint=streetLight?vec3(1.,.598,.168):vec3(1.,.807,.565);
          gl_FragColor=vec4(tint,halo*energy*weight*(streetLight?.82:.36));
        #endif
      }
    `,
  })
  const lights = new T.Points(geo, material)
  lights.visible = false
  lights.renderOrder = 4
  return lights
}
