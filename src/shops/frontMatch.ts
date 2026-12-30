// Reproject the *same* Cycles print through both representations. Reusing
// the mesh builder's clipped rectangles keeps overhangs, recessed entrances,
// side returns and upper tiers aligned, with no extra render pass.
export const maxStrips = 28

export const plateLight = `
vec3 streetPrint(vec3 baked, float h, float evening, float openLight, float tone, bool isTower, bool isBank) {
  float ground=h < -1.?0.:1.-smoothstep(3.213,4.487,h);
  float bright=smoothstep(.145,.64,dot(baked,vec3(.25,.64,.11)));
  vec3 outside=mix(vec3(1.28,1.321,1.38),vec3(.172,.192,.284),evening);
  float emission=openLight*ground*(.328+.672*bright);
  vec3 lamps=mix(vec3(1.,.628,.358),vec3(1.,.975,.93),tone);
  // IT tower: daylight on the cool precast podium, with blue sky
  // reflected by the recessed curtain wall above the parapet.
  if(isTower && h>6.55) {
    float glass=smoothstep(32.5,33.1,h);
    vec3 day=mix(vec3(2.61,1.92,1.50),vec3(3.23,2.50,2.09),glass);
    vec3 dusk=mix(vec3(3.14,2.18,1.40),vec3(1.71,1.58,1.34),glass);
    baked*=mix(vec3(1.),mix(day,dusk,evening),smoothstep(6.55,6.95,h));
  }
  // The curved aluminium above the bank starts at +6.04 m. Balance the
  // blue sky cast of the bake but keep the glint on the lower corner.
  if(isBank && h>6.04) {
    float matte=1.-smoothstep(.146,.46,dot(baked,vec3(.25,.64,.11)));
    vec3 aluminium=mix(vec3(3.08,2.4,1.95),vec3(2.36,1.88,1.5),evening);
    baked*=mix(vec3(1.),aluminium,matte*smoothstep(6.04,6.36,h));
  }
  return baked*(outside+lamps*emission*(.251+.884*evening));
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
vec3 streetMatch(vec3 finishColor) {
  vec3 ray=storePoint-cameraPosition;
  // Differentiate the ray before any strip-dependent branches. Crossing
  // an atlas seam mustn't mix the UV of one shop with the next shop.
  vec3 gradX=dFdx(ray), gradY=dFdy(ray);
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
  if(nearest>1e5) return finishColor;
  vec3 baked=mix(vec3(.324,.304,.27),textureGrad(streetAtlas,coord,dx,dy).rgb,mapped);
  return mix(streetPrint(baked,cameraPosition.y+nearest*ray.y-datum,
    shopPhase.x,shopPhase.y,look.z,look.w==15.,look.w==14.),finishColor,streetDetail);
}
`
export const matchColor = `
if(look.w==15. && p.y>6.55){
  vec3 cool=mix(vec3(.818,.859,.922),vec3(.682,.731,.768),smoothstep(32.5,33.1,p.y));
  diffuseColor.rgb*=mix(vec3(1.),cool,(1.-night)*smoothstep(6.55,6.95,p.y));
}
if(streetDetail<1.) diffuseColor.rgb=streetMatch(diffuseColor.rgb);
`
