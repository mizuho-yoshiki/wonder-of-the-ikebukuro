import { Color } from 'three'
import { northPiers as piers } from './junctionSites.ts'

// The lighting key must match across the whole street, even before its
// GLB is loaded. Shelf and sign logic in frontLighting uses these IDs too.
export const storeIndex: Record<string, number> = {
  donut: 1,
  family: 2,
  grill: 3,
  parking: 4,
  azalea: 5,
  bank: 6,
  sandwich: 7,
  stretch: 8,
  supper: 9,
  print: 10,
  center: 11,
  wics: 12,
  sugiyama: 13,
  sumitomo: 14,
  tower: 15,
  stone: 16,
  strix: 17,
  civic: 18,
  westpark: 19,
  bic: 20,
  quick: 21,
  lanes: 22,
  hotel: 23,
  post: 24,
  phone: 25,
  steps: 26,
  offices: 27,
  delivery: 28,
  lodge: 29,
  milano: 30,
  daio: 31,
  en: 32,
  natori: 33,
  arcade: 34,
  goko: 35,
  katsu: 36,
  kishino: 37,
  kaneko: 38,
  sato: 39,
  kandaya: 40,
  rikkyo: 41,
  koban: 42,
  ezawa: 43,
  campus: 44,
  superhotel: 45,
  veloce: 46,
  fukushin: 47,
  yajima: 48,
}

// Reproject the *same* Cycles print through both representations. Reusing
// the mesh builder's clipped rectangles keeps overhangs, recessed entrances,
// side returns and upper tiers aligned, with no extra render pass.
export const maxStrips = 28

export const plateLight = `
// CITY BOARD above 1-19-1. The bus-side strip has the same UV bounds
// and height datum on the impostor and on the mesh's projected view.
vec3 stationScreen(vec3 paint, vec3 baked, vec2 uv, vec4 strip, float h, float on) {
  vec2 local=(uv-strip.xy)/max(strip.zw,vec2(1.e-8));
  if(h>7.487 && h<11.007 && local.x>.013 && local.x<.987 && local.y>0. && local.y<1.)
    return mix(vec3(.013,.016,.022),min(baked*1.27,vec3(.89)),on);
  return paint;
}
vec3 streetPrint(vec3 baked, float h, float evening, float openLight, float tone, float siteKey, float ready) {
  float ground=h < -1.?0.:1.-smoothstep(3.213,4.487,h);
  float bright=smoothstep(.145,.64,dot(baked,vec3(.25,.64,.11)));
  vec3 outside=mix(vec3(1.28,1.321,1.38),vec3(.172,.192,.284),evening);
  float emission=openLight*ground*(.328+.672*bright);
  vec3 lamps=mix(vec3(1.,.628,.358),vec3(1.,.975,.93),tone);
  // IT tower: daylight on the cool precast podium, with blue sky
  // reflected by the recessed curtain wall above the parapet.
  if(siteKey==${storeIndex.tower}. && h>6.55) {
    float glass=smoothstep(32.5,33.1,h);
    vec3 day=mix(vec3(2.61,1.92,1.50),vec3(3.23,2.50,2.09),glass);
    vec3 dusk=mix(vec3(3.14,2.18,1.40),vec3(1.71,1.58,1.34),glass);
    baked*=mix(vec3(1.),mix(day,dusk,evening),smoothstep(6.55,6.95,h));
  }
  // The curved aluminium above the bank starts at +6.04 m. Balance the
  // blue sky cast of the bake but keep the glint on the lower corner.
  if(siteKey==${storeIndex.sumitomo}. && h>6.04) {
    float matte=1.-smoothstep(.146,.46,dot(baked,vec3(.25,.64,.11)));
    vec3 aluminium=mix(vec3(3.08,2.4,1.95),vec3(2.36,1.88,1.5),evening);
    baked*=mix(vec3(1.),aluminium,matte*smoothstep(6.04,6.36,h));
  }
  // Komachi-dori. The Cycles prints of the upper floors face a cool sky.
  // Match the runtime facade in linear light on both sides of the hand-off.
  // The curve fixes black and white, and preserves contrast in bright windows.
  bool office=siteKey==${storeIndex.goko}.;
  if((office && h>4.45) || (siteKey==${storeIndex.katsu}. && h>11.05)){
    // Start above the phone shops and above the top of the station LED.
    float rise=office?smoothstep(4.45,5.36,h):smoothstep(11.05,15.8,h);
    vec3 day=office?vec3(4.55,3.53,2.72):vec3(3.78,2.87,2.16);
    vec3 dusk=office?vec3(3.48,2.65,2.03):vec3(2.65,2.06,1.56);
    vec3 gain=mix(vec3(1.),mix(day,dusk,evening),ready*rise);
    baked=baked*gain/(1.+baked*(gain-1.));
  }
  return baked*(outside+lamps*emission*(.251+.884*evening));
}
`

// The tower's eight columns stand in front of the image of the shop.
// Project figures in metres along the row. Keep the same paint and flat
// lighting as each face of the solid fallback, including the dark foot.
// This runs only while approaching the tower, without another texture or
// a ray test against 32 more faces.
const linear = (paint: number) => new Color(paint).toArray().join(',')
const { shaft, foot } = piers
const pierPrint = `
  if(look.w==${storeIndex.tower}. && h>=${foot.base} && h<=${shaft.top}){
    vec2 axis=vec2(${piers.axis}), rel=storePoint.xz-vec2(${piers.start});
    float along=dot(rel,axis);
    float bay=floor((along-${piers.offset})/${piers.spacing}+.5);
    float t=clamp(bay*${piers.spacing}+${piers.offset},${piers.first},${piers.last});
    bool base=h<=${foot.top};
    vec2 local=vec2(along-t,dot(rel,vec2(axis.y,-axis.x))-(base?
      ${piers.inset + foot.back}:${piers.inset + shaft.back}));
    vec2 size=base?vec2(${foot.width},${foot.depth}):vec2(${shaft.width},${shaft.depth});
    // 8 mm for the cover strip, seams and quantised vertices.
    vec2 edge=abs(local)-.5*size;
    if(max(edge.x,edge.y)<.008){
      float shade=edge.x>edge.y?.61:(local.y>0.?.789:.431);
      vec3 paint=base?vec3(${linear(foot.paint)}):vec3(${linear(shaft.paint)});
      projected=streetPrint(paint*shade,-2.,shopPhase.x,0.,0.,0.,0.);
    }
  }
`

// Only in the transition band. Intersect the eye ray, not the surface
// normal: lettering and balconies may be metres in front of their wall.
// The closest valid strip wins, including when viewing a corner obliquely.
export const matchUniforms =
  plateLight +
  `
uniform float streetDetail;
uniform vec4 streetRects[${maxStrips * 3}];
vec3 streetMatch(vec3 finishColor, vec3 gradX, vec3 gradY) {
  vec3 ray=storePoint-cameraPosition;
  vec2 coord=vec2(0.), dx=coord, dy=coord;
  float nearest=1e6;
  for(int i=0; i<${maxStrips * 3}; i+=3) {
    vec4 a=streetRects[i], b=streetRects[i+1];
    if(b.z<=0.) break;
    vec2 n=vec2(-a.w,a.z), offset=cameraPosition.xz-a.xy;
    float k=dot(n,ray.xz);
    if(abs(k)<1e-5) continue;
    float t=-dot(n,offset)/k;
    if(t<=0. || t>=nearest) continue;
    float s=dot(a.zw,offset+t*ray.xz)*b.z;
    float h=cameraPosition.y+t*ray.y;
    if(s<0. || s>1. || h<b.x || h>b.y) continue;
    vec4 bounds=streetRects[i+2];
    coord=bounds.xy+bounds.zw*vec2(s,(h-b.x)*b.w);
    vec3 X=t*(gradX-ray*dot(n,gradX.xz)/k);
    vec3 Y=t*(gradY-ray*dot(n,gradY.xz)/k);
    dx=vec2(dot(a.zw,X.xz),X.y)*b.zw*bounds.zw;
    dy=vec2(dot(a.zw,Y.xz),Y.y)*b.zw*bounds.zw;
    nearest=t;
  }
  vec3 projected=finishColor;
  if(nearest<1e5){
    vec3 baked=mix(vec3(.324,.304,.27),textureGrad(streetAtlas,coord,dx,dy).rgb,mapped);
    projected=streetPrint(baked,cameraPosition.y+nearest*ray.y-datum,
      shopPhase.x,shopPhase.y,look.z,look.w,mapped);
    if(look.w==${storeIndex.katsu}.)projected=stationScreen(projected,baked,coord,streetRects[2],
       cameraPosition.y+nearest*ray.y-datum,tenants.x);
  }
  float h=storePoint.y-datum;
  ${pierPrint}
  return mix(projected,finishColor,streetDetail);
}
`
export const matchColor = `
if(look.w==${storeIndex.tower}. && p.y>6.55){
  vec3 cool=mix(vec3(.818,.859,.922),vec3(.682,.731,.768),smoothstep(32.5,33.1,p.y));
  diffuseColor.rgb*=mix(vec3(1.),cool,(1.-night)*smoothstep(6.55,6.95,p.y));
}
// The distant layer already has both faces of the projecting boards.
// Projecting flat masonry over the incoming lettering would erase them
// during the transition. Keep the authored print and its tenant light.
if(streetDetail<1.){
  bool board=false;
  if(look.w==${storeIndex.goko}. && p.y>4.){
    bool avenue=p.z<-.25 && p.z> -1.1 &&
      (abs(p.x-15.889)<.11 || (abs(p.x-.85)<.11 && p.y<16.42));
    vec2 delta=p.xz-vec2(17.92253,0.);
    bool side=p.y<6.55 && abs(dot(delta,vec2(-.528,.849))-5.388)<.11 &&
      abs(dot(delta,vec2(-.849,-.528))+.638)<.36;
    board=avenue || side;
  } else if(look.w==${storeIndex.superhotel}. && p.z<-.12){
    board=(abs(p.x-.21)<.11 && abs(p.y-14.127)<4.03) ||
          (abs(p.x-.241)<.11 && abs(p.y-4.169)<.54);
  }
  if(!board) diffuseColor.rgb=streetMatch(diffuseColor.rgb,streetDx,streetDy);
}
`
