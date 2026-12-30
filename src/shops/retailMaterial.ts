import * as T from 'three'
import type { World } from '../world.ts'
import { coverageMask } from './opticianLevel.ts'
import { retailLight, setShopLight } from './retailLight.ts'
import {
  probeFor,
  shopProbes,
  westProbes,
  foodProbes,
  foodKeys,
  foodFrames,
  foodSlots,
} from './shopProbes.ts'
import { diningArt } from './diningArt.ts'
import { productAtlas } from './packaging.ts'

// One clock per frontage. The room and both detail layers follow it even
// while the shelf geometry is unloaded. Dimensions are in frontage space.
// Distances from the glass to the working wall. A recessed bench
// receives much less ambient light below the pass than at working height.
const rooms: Record<string, number> = {
  charcoal: 4.046,
  records: 4.046,
  noodles: 4.046,
  soba: 3.05,
  gyoza: 3.911,
  rice: 3.132,
  bakery: 3.553,
  bottles: 3.553,
  patisserie: 3.298,
  curry: 3.298,
  skewers: 3.298,
  wok: 3.298,
  izakaya: 4.245,
  ramen: 4.245,
  restaurant: 3.7,
  parlor: 3.3,
  tsukemen: 3.31,
}
export function shopLighting(key: string, origin?: { x: number; z: number }, width = 0) {
  const counter = [
    'izakaya',
    'ramen',
    'soya',
    'salon',
    'cellar',
    'belgaube',
    'charcoal',
    'records',
    'skewers',
    'parlor',
    'restaurant',
  ].includes(key)
  const cool = ['tea', 'sushi', 'mart', 'pharmacy', 'matsukiyo', 'game', 'bank', 'hall'].includes(key)
  const pitch =
    key === 'matsukiyo'
      ? 1.723
      : key === 'sushi' || key === 'tea'
        ? 1.781
        : key === 'izakaya'
          ? 1.72
          : key === 'ramen'
            ? 1.338
            : key === 'mart'
              ? 1.429
              : 1.623
  const ledge = key === 'matsukiyo' ? 0.78 : counter || key === 'mart' ? 1.08 : 0.42
  return {
    phase: new T.Vector4(0, 1, 0, 0),
    aisle: new T.Vector4(Number(key === 'matsukiyo'), Number(key === 'game'), width / 2, rooms[key] ?? 0),
    // Colour temperature, spacing of spots, awning reach, underside
    fittings: new T.Vector4(
      cool ? 1 : counter ? 0 : key === 'cafe' ? 0.18 : 0.44,
      pitch,
      ledge,
      key === 'matsukiyo' ? 3.12 : 2.66,
    ),
    probe: probeFor(key, origin),
  }
}
export type ShopLighting = ReturnType<typeof shopLighting>

// A single shader for solid frames, shelves and fixtures. Only the layers
// with stock use the packaging sampler. Keep the small labels attached to
// the goods as they recede — no scaling each component about its own centre.
const vary = `
varying vec4 vShop;
varying vec3 vShopNormal,vShopEye;
`
const vertex = `
#include <begin_vertex>
vShop=vec4(position,surface);
vShopNormal=normal;
vShopEye=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);
`

const finish = `
#include <color_fragment>
vec3 p=vShop.xyz;
float k=vShop.w;
if(k>16.5&&k<19.5) k=k<17.5?5.:(k<18.5?15.:10.);
float occlusion=1.;
if(k>=95.5) k-=64.;
else if(k>=63.5) {
  k-=64.;
  float dist=length(vShopEye);
  if(dist>9.) discard;
  vec2 uv=2.*vMapUv-1.;
  occlusion=1.-.63*(1.-smoothstep(.08,.96,dot(uv,uv)))*(1.-smoothstep(5.,9.,dist));
}
vec3 n=normalize(vShopNormal);
vec3 viewDir=normalize(vShopEye);
vec3 r=reflect(-viewDir,n);
float night=phase.x, power=phase.y, cool=fittings.x;
float room=1.-smoothstep(-.46,.093,p.z);
float h=fittings.w-p.y;
float shelter=step(.0,h)*(1.-smoothstep(.0,.54,fittings.z-p.z+h*-.22));
float wet=phase.z*shelter*(1.-room);
float dx=(fract(p.x/fittings.y+.5)-.5)*fittings.y;
float pool=exp(-dx*dx*mix(5.3,2.3,cool));
float recess=1.-.50*step(.0,h)*exp(-max(.0,h)*3.)*(1.-smoothstep(.0,.63,p.z-fittings.z));
float foot=.54+.46*smoothstep(-.04,.45,p.y);
vec3 street=mix(vec3(.92,.964,1.045),vec3(.29,.342,.485),night);
vec3 ceiling=mix(vec3(1.345,.85,.478),vec3(.993,1.049,1.081),cool);
vec3 lamp=ceiling*power;
vec3 indoor=mix(.13*street,ceiling*(.81+.38*pool+.13*cos(p.y*2.39+1.1)),power);
// A narrow, deeply stocked shop has less bounce beyond the front displays.
float dense = aisle.x;
float stockShade = dense * (1. - .24*smoothstep(-.25,.41,p.z));
indoor*=1.-stockShade*(.095+.31*smoothstep(.96,5.9,-p.z));
// Cabinet tubes cast across the play field. The trim blocks light at
// ankle height and under the console. A warm bounce reaches the ceiling.
if(aisle.w>.0){
  // Low-frequency occlusion at the two side walls, floor and rear
  // corners. Shorter falloff from the pendants over the customer pass.
  float side=1.-smoothstep(.05,.62,aisle.z-abs(p.x));
  float wall=1.-smoothstep(.03,.82,aisle.w+p.z);
  float seam=1.-smoothstep(.0,.47,p.y-.075);
  float overhead=smoothstep(2.26,2.83,p.y);
  float corner=clamp(side+wall+seam+overhead-1.,.0,1.);
  float task=1.-smoothstep(.08,.92,abs(p.y-1.266));
  float pass=1.-smoothstep(.19,1.07,abs(p.z+1.463));
  float apron=1.-smoothstep(.51,1.124,p.y);
  float oak=1.-smoothstep(.0,.26,abs(p.z+1.276));
  float glow=(.079+.35*pool)*task;
  indoor*=max(.25,.747-.269*corner-.188*overhead-.192*apron*(.3+oak)+.063*pool);
  indoor+=lamp*(glow*(.64+.43*pass)+.171*task*wall+.201*max(n.y,.0));
}
if(aisle.y>.5){
  float x=abs(p.x+1.25);
  float cases=smoothstep(2.55,3.,x)*(1.-smoothstep(3.96,4.09,x))*smoothstep(.32,.62,-p.z)*(1.-smoothstep(7.36,7.66,-p.z));
  float field=smoothstep(.766,.949,p.y)*(1.-smoothstep(1.91,2.11,p.y));
  float face=min(1.,abs(n.x)+max(.0,n.y)*.6);
  float post=abs(fract((p.z+.485)/1.77)-.5)*2.;
  float cavity=.44+.66*smoothstep(.0,.83,p.y)-.26*smoothstep(.49,.72,p.y);
  indoor*=mix(vec3(1.09,.934,.80),vec3(cavity),cases);
  indoor+=vec3(.91,.91,.967)*cases*field*(.25+.38*face+.27*post)*power;
  indoor+=vec3(.33,.108,.042)*cases*smoothstep(2.24,2.79,p.y)*power;
  indoor*=1.-.25*cases*(1.-smoothstep(.0,.115,abs(p.y-.79)));
}
vec3 outdoor=street*mix(.84,1.,shelter)*recess;
outdoor+=lamp*(.14+.46*night)*(.27+.73*pool)*smoothstep(.64,2.62,p.y)*(1.-smoothstep(3.6,4.38,p.y));
// The opening admits daylight. Falloff under shelves and at the inner
// edge of the ceiling keeps the lit displays distinct from the shell.
float insideShade=1.-.21*smoothstep(1.9,7.5,-p.z)-.12*smoothstep(2.26,2.77,p.y);
vec3 fill=mix(outdoor,indoor*insideShade,room)*foot;
vec3 albedo=diffuseColor.rgb;
vec3 params=shop_matte;
if(abs(k-1.)<.3){
  vec2 st=abs(n.x)>.55?p.zy:(abs(n.y)>.55?p.xz:p.xy);
  float vein=timber(st);
  albedo*=.954+1.83*vein;
  if(n.y>.9) albedo*=.88+.2*pool;
  params=shop_wood;
  params.x-=vein*1.54;
}else if(abs(k-22.)<.3){
  // Privacy glass: blur the light from each fitting into a broad pool,
  // never draw sharp seats behind it. A fluted face catches the street
  // as one moves. Filter ribs independently of the larger reflection.
  float rib=(vMapUv.x-.5)*8.*49.;
  float ridge=sin(rib*6.2832);
  float fade=1.-smoothstep(.14,.53,fwidth(rib));
  float sheen=smoothstep(.68,.975,abs(r.x+.16*r.z));
  float reflection=.17*sheen+fade*(.038*ridge+.09*pow(max(.0,ridge),6.));
  float beam=.25+.27*pool+.20*smoothstep(.92,2.48,p.y);
  fill=street*(.35+reflection+.174*max(.0,r.y))+lamp*beam;
  params=vec3(.36,.02,.38);
}else if(abs(k-23.)<.3){
  // Split reed blind. Diffuse a fraction of the room light through the
  // gaps and roll away the fibre pattern below a pixel.
  float row=p.y*84.;
  float fade=1.-smoothstep(.14,.61,fwidth(row));
  float gap=smoothstep(.30,.49,abs(fract(row)-.5));
  float straw=retailNoise(vec2(floor(row),floor((p.x+.13)*2.)));
  albedo*=1.+fade*(.18*(straw-.5)+.12-.58*gap);
  fill+=lamp*(.19+.17*pool+.56*fade*gap);
  params=shop_felt;
}else if(abs(k-2.)<.3) {
  params=shop_alloy;
}else if(abs(k-21.)<.3){
  params=vec3(.21,.91,.11);
}else if(abs(k-20.)<.3){
  // Brushed steel reflects a broad fluorescent strip, the dark hood
  // and the warmer counter. Filter the grain on distant saucepans.
  params=vec3(.35,.69,.07);
  float brush=retailNoise(vec2(floor(p.y*570.),floor((p.x+p.z)*8.)))-.5;
  float grain=brush*.17*(1.-smoothstep(.002,.011,fwidth(p.y)));
  float wall=abs(r.x+.12*r.z);
  float streak=1.-smoothstep(.016,.22,abs(wall-.68));
  float lower=smoothstep(-.37,.17,r.y);
  albedo*=.60+.27*lower+grain+.151*sin(9.*wall+.28*p.x);
  fill*=.93+.32*streak;
}else if(abs(k-4.)<.3||abs(k-7.)<.3) {
  vec2 section=k>6.5?vec2(p.z*2.8,p.y*5.6):vec2(p.x*2.8,p.y*5.6+p.z*2.8);
  vec2 width=fwidth(section);
  section.x+=mod(floor(section.y),2.)*.5;
  vec2 seam=abs(fract(section)-.5);
  float join=smoothstep(.463,.496,max(seam.x,seam.y));
  albedo*=1.-.33*join*(1.-smoothstep(.052,.32,max(width.x,width.y)));
  params=shop_tile;
  params.x+=.28*join;
}else if(abs(k-14.)<.3) {
  // Waxed vinyl tiles. Reflect the shop's real strip pitch and tube
  // lengths on the floor, softened by the worn surface.
  vec2 grid = p.xz/.445;
  vec2 edges = abs(fract(grid)-.5);
  float seam=smoothstep(.477,.5,max(edges.x,edges.y))*(1.-smoothstep(.09,.4,length(fwidth(grid))));
  float mottling=retailNoise(floor(p.xz*160.));
  albedo*=.945+.065*retailNoise(floor(grid))+.04*mottling-.21*seam;
  vec2 image=p.xz+r.xz*(2.63-p.y)/max(.04,r.y);
  float across=abs(fract(image.x/fittings.y+.5)-.5);
  float strip=1.-smoothstep(.022,.128,across);
  float ends=smoothstep(-8.1,-7.7,image.y)*(1.-smoothstep(-.63,-.23,image.y));
  float gloss=strip*ends*(.22+.22*mottling)*(1.-smoothstep(.2,1.3,fwidth(image.x)));
  albedo+=power*gloss*(1.-seam)*step(.5,n.y);
  params=shop_tile;
  params.x=.31;
}else if(abs(k-8.)<.3) {
  // Glazed crockery and dark glass. Keep the highlight narrow on the neck.
  params=shop_glass;
}else if(abs(k-9.)<.3||abs(k-33.)<.3) {
  params=shop_plastic;
}else if(abs(k-10.)<.3) {
  // A thin LED film through the coloured fascia.
  albedo*=1.+power*(.28+.41*night);
}else if(abs(k-11.)<.3 || (k>14.5 && k<16.5)){
  params=shop_felt;
  float velvet=pow(1.-clamp(dot(viewDir,n),0.,1.),3.);
  // A view-dependent short nap. Fade the fibres as soon as they
  // become smaller than a pixel; retain the silhouette sheen.
  vec2 nap=p.xy*vec2(388.,443.)+p.zz*312.;
  float visibleTuft=1.-smoothstep(.52,1.35,length(fwidth(nap)));
  albedo*=1.+(.19*retailNoise(floor(nap))-.095)*visibleTuft;
  albedo+=.126*velvet;
  if(k>14.5){
    // Broad folds and a woven check. Filter the two yarn scales
    // independently so the bolt keeps its base colour at a distance.
    vec2 warp=vec2(p.x+.48*p.z+.017*n.x+.004*sin(p.y*19.),p.y+.008*n.y);
    float sideLight=.45+.55*max(0.,dot(n,normalize(vec3(-.65,.50,.57))));
    float fold=sin(warp.x*72.+p.y*2.);
    albedo*=sideLight*(.96+.065*fold+.048*fold*fold);
    if(k>15.5){
      // Flat seat cushions use the two horizontal axes, unlike a hanging textile.
      vec2 cell=(abs(n.y)>.7?p.xz:warp)*13.4;
      vec2 edge=abs(fract(cell)-.5);
      vec2 sel=1.-smoothstep(vec2(.07),vec2(.43),fwidth(cell));
      vec2 check=sel*(1.-smoothstep(.145,.19,edge));
      albedo*=1.-.327*(check.x+check.y);
      vec2 thread=sel*(1.-smoothstep(.008,.032,abs(edge-.283)));
      albedo+=vec3(.083,.055,.029)*(thread.x+thread.y);
    }
  }
}else if(abs(k-12.)<.3){
  // Thin running-bond tile, with the same mortar courses around a reveal.
  vec2 row=vec2((abs(n.x)>.5?p.z:p.x)/.212,p.y/.063);
  float detail=1.-smoothstep(.08,.65,length(fwidth(row)));
  row.x+=.5*mod(floor(row.y),2.);
  vec2 edge=abs(fract(row)-.5);
  float joint=smoothstep(.473,.495,edge.x)+smoothstep(.427,.49,edge.y);
  float clay=retailNoise(floor(row));
  albedo*=1.+detail*(.24*(clay-.5)-.45*min(1.,joint));
  params=shop_tile;
  params.x+=.21*min(1.,joint);

}
if(abs(k-3.)<.3) {
  // Bright emitters are independent of shade and follow the circuit.
  diffuseColor.rgb=albedo*mix(street*.29,vec3(1.81,1.65,1.42),power);
}else if(abs(k-13.)<.3){
  // Back-lit paper with a falloff under the wire hoops. Share the same
  // lighting at the edge of a label and on the unprinted paper behind it.
  float band=p.y*49.;
  float rib=1.-.42*smoothstep(.26,.475,abs(fract(band)-.5))*(1.-smoothstep(.22,.73,fwidth(band)));
  float core=clamp(1.-3.35*abs(p.y-2.03),.15,1.);
  float fibre=.958+.084*retailNoise(floor(vec2(p.x+p.z,p.y)*327.));
  vec3 emission=vec3(1.23,1.62,1.17)+vec3(.97,2.68,.61)*core;
  diffuseColor.rgb=albedo*fibre*rib*mix(street*.59,emission,power)*(.48+.52*abs(dot(n,viewDir)));
}else if(abs(k-5.)<.3){
  // The sign face is printed, including the dark letters.
  diffuseColor.rgb=albedo*mix(street*.41,mix(vec3(1.16,1.061,.92),vec3(1.12),cool),power);
}else{
  float rough=mix(params.x,min(params.x,.265),wet), metalness=params.y, coat=params.z;
  vec3 localLamp=normalize(vec3(-dx,max(.31,h),.69));
  float nl=max(.0,dot(n,localLamp));
  float bounce=.653+.129*n.y+.092*n.z-.077*n.x;
  vec3 diffuseField=fill*(bounce+.22*nl)+lamp*room*.081*nl;
  if(k>=31.5) diffuseField+=lamp*(.226-.149*stockShade);
  vec3 col=albedo*diffuseField;
  if(k>=31.5) {
    // Side walls of grouped packages receive less light than their fronts.
    col*=.94+.072*n.z;
  }
  if(metalness+coat+wet>.01||rough<.6){
    float nv=clamp(dot(viewDir,n),0.,1.);
    vec3 F=mix(mix(vec3(.04),albedo,metalness),vec3(1.),schlickWeight(nv));
    vec3 glint=shopSpec(albedo,vec2(rough,metalness),n,viewDir,localLamp);
    float strip=pow(max(0.,r.y+.02),16.);
    vec3 reflected=fill*(.295+.46*max(.0,r.y)+strip*.58);
    reflected+=lamp*(.14+.7*coat)*smoothstep(.867,.995,abs(r.x))*(1.-rough);
    // Unresolved bounces are baked into the ambient term. A broad
    // emitter has finite brightness even at a grazing camera angle.
    col*=mix(1.-F,vec3(.34),metalness);
    col+=F*reflected*(.43+.39*metalness+.36*wet+.32*coat);
    col+=(.18*street+.55*lamp)*glint/(1.+glint);
    col+=lamp*coat*strip*.145;
    if(abs(k-21.)<.3){
      // Chrome and burnished copper pick up the dark bar and the
      // arched cabinet lighting as the viewer moves around the rail.
      float wall=abs(r.x+.12*r.z);
      float bank=1.-smoothstep(.035,.23,abs(wall-.47));
      float rim=1.-smoothstep(.029,.09,abs(r.y-.326));
      float low=1.-smoothstep(-.46,.0,r.y);
      vec3 image=mix(vec3(.058,.074,.07),vec3(.54,.728,.86),bank);
      image+=rim*ceiling*1.27+vec3(.46,.273,.127)*low;
      col=col*.46+albedo*image*(.07+.81*power);
    }
    if(abs(k-20.)<.3){
      float window=abs(r.x+.12*r.z);
      vec3 reflection=mix(vec3(.26,.17,.084),vec3(.57,.626,.705),smoothstep(-.3,.68,r.y));
      col=col*.763+reflection*(.071+.32*power)*(.31+.66*window+.956*pow(abs(cos(window*7.)),14.));
      col+=lamp*.348*pow(max(0.,1.-abs(r.y-.26)),27.);
    }
  }
  diffuseColor.rgb=col*occlusion;
}
`
export function retailOpaque(
  tex: T.Texture,
  light: ShopLighting,
  detail?: { value: number },
  labels = false,
  mobile = false,
  finer?: { value: number },
  menus = false,
) {
  const mat = new T.MeshBasicMaterial({ vertexColors: true, map: tex })
  mat.customProgramCacheKey = () =>
    'retail-' + Number(!!detail) + '-' + Number(labels) + '-' + Number(!!finer)
  mat.onBeforeCompile = (s) => {
    s.uniforms.phase = { value: light.phase }
    s.uniforms.aisle = { value: light.aisle }
    s.uniforms.fittings = { value: light.fittings }
    if (detail) s.uniforms.detailSize = detail
    if (finer) s.uniforms.fineShare = finer
    // Keep the existing shader variants. Unused samplers use the renderer fallback.
    s.uniforms.diningMap = { value: menus ? diningArt(mobile) : null }
    if (labels) s.uniforms.productMap = { value: productAtlas(mobile) }
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `
       ${detail ? 'if(detailSize<1. && belSample()>=detailSize) discard;' : ''}
       ${finer ? 'if(vShop.w>95.5 && belSample()<fineShare) discard;' : ''}
       // Unprinted glass and enamel have no diffuse texture. Never sample
       // the atlas white patch on a steep bottle shoulder. Minification at
       // UV seams can otherwise pull in pixels of a neighbouring poster.
       // Do not sample a single white texel with zero UV derivatives.
       // On oblique unwrapped meshes this produced black horizontal bands.
       if(vMapUv.x>0. && abs(vShop.w-8.)>.3 && abs(vShop.w-22.)>.3 && (vShop.w<63.5||vShop.w>95.5)) {
         if(vShop.w>16.5&&vShop.w<19.5) diffuseColor*=texture2D(diningMap,vMapUv);
         else ${labels ? 'if(vShop.w>=31.5) diffuseColor*=texture2D(productMap,vMapUv); else' : ''} {
          #include <map_fragment>
         }
       }
      `,
    )
    s.vertexShader =
      vary + 'attribute float surface;\n' + s.vertexShader.replace('#include <begin_vertex>', vertex)
    s.fragmentShader =
      vary +
      retailLight +
      'uniform vec4 phase,fittings; uniform vec4 aisle; uniform sampler2D diningMap;\n' +
      (labels ? 'uniform sampler2D productMap;\n' : '') +
      (finer ? 'uniform float fineShare;\n' : '') +
      (detail ? coverageMask + 'uniform float detailSize;\n' : '') +
      s.fragmentShader.replace('#include <color_fragment>', finish)
  }
  return mat
}

type StreetImage = { map: { value: T.Texture | null }; loaded: { value: number } }
const originalImages = new WeakMap<World, StreetImage>()
const westImages = new WeakMap<World, StreetImage>()
const foodImages = new WeakMap<World, StreetImage>()
export function streetImage(w: World, west: boolean, food: boolean) {
  const images = food ? foodImages : west ? westImages : originalImages
  let probe = images.get(w)
  if (!probe) {
    // Sample the short fade only while a pane is actually drawn. Neither
    // a background animation nor a permanent frame callback is needed.
    const map = { value: null as T.Texture | null }
    let since = 0,
      done = false
    const loaded = {
      get value() {
        if (!map.value) return 0
        if (done) return 1
        const t = (performance.now() - since) / 360
        if (t >= 1) done = true
        return Math.min(1, t)
      },
    }
    probe = { map, loaded }
    images.set(w, probe)
    new T.TextureLoader().load(
      food
        ? new URL('../models/foodStreet.webp', import.meta.url).href
        : west
          ? new URL('../models/westStreet.webp', import.meta.url).href
          : new URL('../models/shopStreet.webp', import.meta.url).href,
      (tex) => {
        tex.colorSpace = T.SRGBColorSpace
        since = performance.now()
        map.value = tex
      },
      undefined,
      () => {
        /* Keep the procedural sky when offline. */
      },
    )
  }
  return probe
}

const paneLight = `
varying vec3 at,ray,norm;
varying float interior;
uniform vec4 phase;
uniform float arcade;
uniform vec4 capture;
uniform vec2 direction;
uniform float rowSize,opposite;
uniform sampler2D probeMap;
uniform float mapped;
vec3 skyline(vec3 r,vec3 at,vec3 fallback){
  vec3 projected=r+(at-vec3(capture.x,1.58,capture.y))/mix(opposite,min(5.,opposite),smoothstep(.1,.7,-r.y));
  float t=dot(projected.xz,vec2(-direction.y,direction.x));
  float forward=max(.004,dot(projected.xz,direction));
  float halfView=step(0.,t);
  float depth=max(.01,forward+abs(t));
  vec2 uv=vec2(.5+.5*(t+(1.-2.*halfView)*forward)/depth,.5+.7071*projected.y/depth);
  vec2 point=(vec2(capture.z+halfView,capture.w)+clamp(uv,vec2(.013),vec2(.987)))*vec2(.25,rowSize);
  vec3 a=texture2D(probeMap,point+vec2(0.,.5)).rgb;
  vec3 b=texture2D(probeMap,point).rgb;
  return mix(fallback,mix(a,b,phase.x),mapped*smoothstep(.0,.15,forward));
}
void main(){
  vec3 d=normalize(ray),n=normalize(norm);
  float facing=abs(dot(n,d));
  float fresnel=storefrontFresnel(facing);
  vec3 r=reflect(d,n);
  float outer=1.-interior;
  vec2 glassUv=vec2(dot(at.xz,vec2(-n.z,n.x)),at.y);
  // phase.z is uniform across the draw: derivatives in rainBead stay
  // defined and dry glass does not pay for noise or droplet filtering.
  vec3 bead=vec3(0.);
  if(phase.z>.001) bead=rainBead(glassUv,outer*phase.z*(1.-smoothstep(.94,2.5,at.y)));
  r.xy+=bead.xy;
  vec3 dusk=mix(vec3(.36,.55,.74),vec3(.07,.102,.165),phase.x);
  vec3 col=dusk*(.49+.5*max(.0,r.y));
  col+=.095*pow(.5+.5*cos(17.*r.z+7.*r.x-6.*r.y),14.);
  if(interior>.5){
    // Chilled cabinets and display cases catch the strip light above them.
    col=mix(vec3(.037,.064,.091),vec3(.201,.269,.33),phase.y);
    col+=phase.y*.83*pow(max(.0,1.-abs(r.y-.432)),51.);
  }else if(mapped>0.){
    col=skyline(r,at,col)*(1.+.22*phase.z);
  }
  float alpha=.061+.37*fresnel+.09*(1.-phase.y)+.056*(1.-phase.x)*outer;
  alpha+=outer*(.136*bead.z+min(.17,.26*max(col.r,max(col.g,col.b))));
  // A shallow, angle-dependent image of the opposite machines, with a
  // softer ceiling strip and a red header. Never sample a street inside.
  if(arcade>.5 && interior>.5){
    float plane=2.08/max(.35,abs(dot(r,n)));
    vec2 hit=glassUv+plane*vec2(dot(r.xz,vec2(-n.z,n.x)),r.y);
    float divider=1.-smoothstep(.018,.097,abs(fract(hit.x/1.77)-.5));
    float hdr=1.-smoothstep(.07,.161,abs(hit.y-2.311));
    float tube=1.-smoothstep(.025,.153,abs(hit.y-2.942));
    float panel=1.-smoothstep(.435,.585,abs(hit.y-1.668));
    col+=phase.y*(vec3(1.53,.13,.056)*hdr+vec3(1.,.97,.91)*(tube*1.16+(.137+.861*divider)*panel));
    alpha+=.022+.034*(divider*panel+hdr);
  }
  gl_FragColor=vec4(col+.34*bead.z,min(.82,alpha));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
export function retailGlass(w: World, lighting: ShopLighting) {
  const index = lighting.probe
  const food = index >= shopProbes.length + westProbes.length
  const west = index >= shopProbes.length && !food
  const id = food ? index - shopProbes.length - westProbes.length : west ? index - shopProbes.length : index
  const cameras = food ? foodProbes : west ? westProbes : shopProbes
  const [x, z, yaw] = cameras[id] ?? [0, 0, 0]
  const slot = food && cameras[id] ? foodSlots.indexOf(foodKeys[id]) : id
  const count = food ? foodFrames.length : cameras.length
  const uniforms = {
    phase: { value: lighting.phase },
    arcade: { value: lighting.aisle.y },
    capture: {
      value: new T.Vector4(x, z, 2 * (slot % 2), count / 2 - 1 - Math.floor(slot / 2)),
    },
    rowSize: { value: 1 / count },
    // Avoid reflecting a far building in the 5.8 m lane. The outside
    // windows of the shops on both sides face each other almost directly.
    opposite: {
      value:
        food &&
        ['charcoal', 'records', 'noodles', 'soba', 'bakery', 'bottles', 'skewers', 'wok'].includes(
          foodKeys[id],
        )
          ? 5.18
          : food && ['parlor', 'tsukemen'].includes(foodKeys[id])
            ? 6.18
            : 19,
    },
    direction: { value: new T.Vector2(Math.sin(yaw), -Math.cos(yaw)) },
    probeMap: { value: null as T.Texture | null },
    mapped: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      attribute float surface;
      varying vec3 at,ray,norm;
      varying float interior;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        at=world.xyz;
        ray=at-cameraPosition;
        norm=normalize(mat3(modelMatrix)*normal);
        interior=surface;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: retailLight + paneLight,
  })
  if (index >= 0)
    mat.onBeforeCompile = (s) => {
      const image = streetImage(w, west, food)
      s.uniforms.probeMap = image.map
      s.uniforms.mapped = image.loaded
    }
  return mat
}
export function staticRetail(w: World, tex: T.Texture) {
  const light = shopLighting('esola')
  w.tick(() => setShopLight(light.phase, w, 1))
  return { fixed: retailOpaque(tex, light), glass: retailGlass(w, light) }
}
