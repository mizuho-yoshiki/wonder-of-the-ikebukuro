import * as T from 'three'
import { coverageMask } from './opticianLevel.ts'
import { retailLight } from './retailLight.ts'

type Lighting = {
  phase: T.Vector4
  atlas: T.Texture
  focus: T.Vector4
  coverage: { value: number }
  pixels: T.Vector2
}

// Specialise by finish so a small price tag never runs the street reflection
// or wood grain calculations. Matching finishes share their compiled program.
// Measurements are in metres after decoding the meshopt quantised matrices.
const vary = 'varying vec3 shopPoint, shopNormal; varying float finishTone;\n'
const vertex = `
#include <begin_vertex>
vec4 point=vec4(position,1.);
vec3 surfaceNormal=normal;
finishTone=.5;
#ifdef USE_INSTANCING
  point=instanceMatrix*point;
  surfaceNormal=mat3(instanceMatrix)*surfaceNormal;
  // Use the transform, not gl_InstanceID. The culling pass repacks visible
  // frames while walking, so the same pair must retain the same tint.
  finishTone=fract(dot(instanceMatrix[3].xyz,vec3(4.271,2.756,3.332)));
#endif
shopPoint=(modelMatrix*point).xyz;
shopNormal=normalize(mat3(modelMatrix)*surfaceNormal);
`
const common =
  vary +
  coverageMask +
  retailLight +
  `
uniform vec4 shopPhase;
uniform vec4 shopFocus;
uniform float belBlend;
uniform vec2 shopPixels;
uniform sampler2D streetAtlas;
// Two 90-degree views per frontage from the game itself. A finite projection
// plane approximates parallax as the walker moves past the glass. The bottom
// half stores the night lighting, with independent wet sheen on the pavement.
vec3 street(vec3 p, vec3 r, float night, vec3 n){
  float side=step(.38,abs(n.x));
  vec2 normal=mix(vec2(.06508,-.99788),vec2(-.78891,-.61451),side);
  vec2 right=vec2(-normal.y,normal.x);
  vec3 origin=mix(vec3(2.67,1.41,-.76),vec3(-3.4,1.41,3.23),side);
  vec3 ray=r+(p-origin)/max(5.,mix(17.,6.,smoothstep(.05,.7,-r.y)));
  float tangent=dot(ray.xz,right);
  float face=step(0.,tangent);
  float forward=max(.004,dot(ray.xz,normal));
  float z=max(.01,forward+abs(tangent));
  vec2 uv=vec2(.5+.5*(tangent+(1.-2.*face)*forward)/z, .5+.7071*ray.y/z);
  uv=clamp(uv,vec2(.008),vec2(.992));
  vec2 at=(vec2(2.*side+face,0.)+uv)*vec2(.25,.5);
  vec3 day=texture2D(streetAtlas,at+vec2(0.,.5)).rgb;
  vec3 evening=texture2D(streetAtlas,at).rgb;
  return mix(day,evening,night)*(1.+.32*shopPhase.z);
}
`

function material(
  { phase, atlas, focus, coverage, pixels }: Lighting,
  kind: number,
  body: string,
  transparent = false,
) {
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent,
    depthWrite: !transparent,
    // The ceiling, lettering and thin lens details include open faces.
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  const tiny = pixels.x > 0
  mat.customProgramCacheKey = () =>
    (transparent ? 'bel-panes-' : 'bel-finish-') + kind + (tiny ? '-detail' : '')
  mat.onBeforeCompile = (s) => {
    s.uniforms.streetAtlas = { value: atlas }
    s.uniforms.shopPhase = { value: phase }
    s.uniforms.shopFocus = { value: focus }
    s.uniforms.belBlend = coverage
    s.uniforms.shopPixels = { value: pixels }
    s.vertexShader = vary + s.vertexShader.replace('#include <begin_vertex>', vertex)
    s.fragmentShader =
      common +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
#include <color_fragment>
if(belBlend<1. && belSample()>=belBlend) discard;
${
  tiny
    ? `
// The measured limit is shared with the CPU. A stationary walker sees a
// stable pattern. The colour and depth of surviving fragments stay intact.
float widthPx=shopFocus.w/max(.001, distance(shopPoint,shopFocus.xyz));
if(widthPx<shopPixels.y && belSample()>=smoothstep(shopPixels.x,shopPixels.y,widthPx)) discard;
`
    : ''
}
const float finish = ${kind}.;
vec3 p=shopPoint-vec3(48.33,.17,-61.65);
vec3 n=normalize(shopNormal);
vec3 viewDir=normalize(cameraPosition-shopPoint);
vec3 reflected=reflect(-viewDir,n);
float facing=abs(dot(n,viewDir));
float night=shopPhase.x;
float power=shopPhase.y;
float wet=shopPhase.z;
${body}
`,
      )
  }
  return mat
}

const opaque = `
vec3 col=diffuseColor.rgb;
vec3 outdoor=mix(vec3(.87,.95,.99),vec3(.275,.325,.5),night);
vec3 indoor=mix(.081*outdoor+vec3(.047,.031,.016), mix(vec3(1.1,1.01,.912),vec3(1.34,.906,.526),night),power);
float orient=.60+.32*max(0.,dot(n,vec3(.32,.86,-.39)))+.11*abs(n.z);
float edge=pow(1.-min(1.,facing),4.);
float ao=.61+.39*smoothstep(.04,.6,p.y);
if(finish<.5){
  // Anodised wall panels. The wash comes from the individual downlights.
  float along=abs(n.x)<.4 ? (p.x-.98)*1.002 : dot(p.xz-vec2(-.98,.6),vec2(-.614,.789));
  float pitch=abs(n.x)<.4 ? 1.504 : 1.608;
  float y=max(0.,5.15-p.y);
  float dx=abs(fract((along-.34)/pitch+.5)-.5)*pitch;
  float cone=(1.-smoothstep(.02,.096+y*.31,dx))*exp(-y*2.44);
  float ledge=1.-.35*exp(-max(0.,5.27-p.y)*9.)*step(p.y,5.27);
  col*=outdoor*(.78+.31*orient)*ao*ledge;
  col+=vec3(.127,.107,.072)*cone*power*step(p.y,5.16)*step(2.47,p.y);
  col+=vec3(.011,.012,.015)*(edge+.054*retailNoise(floor(128.*p.xy)));
}else if(finish<1.5){
  col*=outdoor*orient;
  if(p.y<6.9 && p.x>.98)col+=vec3(.098,.035,.009)*(.39+.61*night)*(.5+.5*sin(p.x*15.27));
  col+=street(p,reflected,night,n)*(.091+.19*edge);
}else if(finish<2.5){
  vec3 metalLight=mix(outdoor,indoor,step(p.y,2.432)*.65);
  col*=metalLight*(.28+.62*orient)*ao;
  float glint=smoothstep(.8,.99,abs(reflected.y+.044));
  vec3 spec=shopSpec(diffuseColor.rgb,shop_alloy.xy,n,viewDir,normalize(vec3(.31,.85,-.41)));
  col+=street(p,reflected,night,n)*(.19+.38*edge)+metalLight*(glint*.23+.15*spec/(1.+spec));
}else if(finish<3.5){
  if(p.y>5.38)indoor=mix(outdoor*.27,vec3(.8,.55,.32),.48+.34*night);
  col*=indoor*1.11;
}else if(finish<4.5){
  col*=mix(outdoor*.65,vec3(1.63,1.42,1.22),power)*(.82+.23*facing);
}else if(finish<5.5){
  col*=mix(outdoor*.095+vec3(.045,.031,.015)*step(p.y,2.5),vec3(1.89,1.58,1.25),power);
}else if(finish<6.5){
  float across=abs(n.x)>.5?p.z:p.x;
  float rear=step(5.1,p.z);
  float period=mix(.22467,.19257,rear);
  float h=fract((p.y-.683)/period);
  float shelf=mix(.49,1.23,smoothstep(.12,.92,h));
  float underLip=.96-.32*smoothstep(.89,1.,h);
  float bayLight=.913+.145*cos(5.57*across);
  col*=indoor*mix(shelf*underLip*bayLight,1.017,.95*abs(n.y));
}else if(finish<7.5){
  vec2 st=vec2(p.x+p.z,p.z-p.x)*3.08;
  if(mod(floor(st.x)+floor(st.y),2.)>.5)st=st.yx;
  float seam=step(.966,fract(st.x));
  float contact=smoothstep(.01,.42,abs(p.z-2.95))*.21+.77;
  col*=indoor*(.69+.066*retailNoise(floor(st))-.053*seam)*contact;
  col+=power*.088*pow(abs(cos(p.x*2.98)),10.);
}else if(finish<8.5){
  float grainY=timber(vec2(p.x+p.z*.24,abs(n.y)>.6?p.z:p.y));
  float occl=.72+.28*smoothstep(.1,.45,p.y);
  float shelf=1.-.26*exp(-abs(p.y-.78)*22.);
  float lamp=exp(-pow(length((p.xz-vec2(2.5,-.1))*vec2(1.2,1.1)),2.));
  lamp+=exp(-pow(length((p.xz-vec2(-2.91,4.7))*vec2(1.2,1.1)),2.));
  float trayShade=1.-.27*smoothstep(.56,.79,p.y)*(1.-step(.809,p.y));
  col*=indoor*(orient+grainY)*occl*shelf*trayShade*(.84+.31*lamp)*vec3(.99,1.05,1.117);
  col+=indoor*(.08*pow(max(0.,dot(reflected,vec3(.24,.97,.03))),14.)+
    .24*shopSpec(diffuseColor.rgb,shop_wood.xy,n,viewDir,normalize(vec3(.24,.97,.03))));
  col+=power*vec3(.045,.027,.011)*smoothstep(.45,.86,p.y);
}else if(finish<9.5){
  // Contact shade and a warm pool immediately below the strip lights.
  float under=.71+.29*smoothstep(.16,.59,p.y);
  vec3 highlight=shopSpec(col,shop_wood.xy,n,viewDir,normalize(vec3(.16,.93,-.26)));
  col=indoor*under*(col*(orient+.22*abs(n.y))+.14*highlight);
}else{
  float glint=pow(max(0.,dot(reflected,vec3(.178,.899,-.4))),12.);
  col*=mix(vec3(.63,.79,1.08),vec3(1.19,.85,.60),finishTone);
  vec3 rim=shopSpec(col,shop_plastic.xy,n,viewDir,normalize(vec3(.21,.85,-.27)));
  col=col*indoor*(.51+.60*orient)+indoor*(.035*edge+.193*glint+.21*rim/(1.+rim));
}
diffuseColor.rgb=col;
`
const types: Record<string, number> = {
  Facade: 0,
  Upper: 1,
  Metal: 2,
  Warm: 3,
  Sign: 4,
  Lamp: 5,
  Globe: 5,
  LED: 5,
  Diffuser: 6,
  Floor: 7,
  Wood: 8,
  Stock: 9,
  Ivy: 9,
  Slip: 9,
}
export function finishShop(light: Lighting, role: string) {
  return material(light, types[role] ?? 10, opaque)
}

const glass = `
float slant=pow(1.-min(1.,facing),3.);
float reflectance=.069+.147*slant+.16*storefrontFresnel(facing)+.115*(1.-power);
float span=dot(p.xz,vec2(.81,-.65));
float drop=0.;
if(finish<.5 && wet>0. && p.y<2.19){
  vec3 bead=rainBead(vec2(span,p.y),wet);
  drop=bead.z;
  reflected.xy+=bead.xy;
}
vec3 sky=street(p,reflected,night,n);
reflectance+=.105*(1.-night)+min(.19,.43*max(sky.r,max(sky.g,sky.b)));
sky=mix(sky,sky*vec3(.77,.88,1.),wet);
if(finish>.5){
  // Interior mirrors catch the lit cabinets and dark dividers behind the
  // counter. No raindrops and only a weak view through the outer window.
  vec3 panel=p+reflected*2.75;
  float joint=smoothstep(.012,.067,abs(fract((panel.x+panel.z)*.88)-.5));
  float glow=.17+.5*smoothstep(.64,.96,fract(panel.y*4.7));
  vec3 display=mix(vec3(.042,.034,.031),vec3(.98,.84,.63)*glow*joint,power);
  diffuseColor=vec4(.18*sky+display,.83);
}else{
  diffuseColor=vec4(sky+.39*drop+.024*vec3(.42,.67,.9),min(.94,reflectance+.18*drop));
}
`
export function finishGlass(light: Lighting, mirror: boolean) {
  return material(light, Number(mirror), glass, true)
}
