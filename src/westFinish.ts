import { facade, tobuCenter } from './west.ts'

// The station, the lift doors and the forecourt batches have rigid transforms.
// Transform the camera to each batch's axes once per vertex. This also works
// for the virtual camera used in the wet road pass.
export const toEye = 'varying vec3 toEye;\n'
export const localEye = 'toEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-position;'

// Shared by the window geometry and the filtered reveal / sill shading.
export const wing = {
  pitch: 2.06,
  storey: 3.925,
  rise: 1.152,
  north: -34.92,
  south: 25.94,
  bend: 30.06,
  slope: 0.47,
}
export const finish = {
  pane: 20,
  occupied: 21,
  blind: 22,
  reveal: 23,
  curtain: 24,
  cladding: 25,
  name: 26,
  jr: 27,
  pier: 28,
  trim: 29,
  silverPanel: 31,
}

// Keep the reflected shapes broad and dim. These represent the opposing
// street, not a second camera or a baked photograph of a particular building.
export const reflection = `
float streetLight(vec2 p, vec2 pixel) {
  float block=floor(p.x*.13);
  float height=5.+13.*fract(block*.618+.34);
  vec2 grid=p*vec2(.51,.31);
  vec2 blur=.035+min(pixel*.34,vec2(.48));
  vec2 inset=smoothstep(vec2(.08)-blur,vec2(.08)+blur,abs(fract(grid)-.5));
  float windows=mix(.75,1.-.49*inset.x*inset.y,1.-smoothstep(.3,1.3,max(pixel.x,pixel.y)));
  return mix(windows,1.48,smoothstep(height-.45,height+.45,p.y));
}
`

export const facadeFinish = `
 vec3 eye=normalize(toEye);
 vec3 footprint=fwidth(a);
 float closeUp=1.-smoothstep(.005,.036,length(footprint));
 if(k>${finish.pane - 0.5} && k<${finish.curtain + 0.5}){
   bool central=abs(k-${finish.curtain}.)<.1;
   bool north=a.x<13.;
   bool turn=a.x>${wing.bend} && !central;
   vec2 axis=turn?normalize(vec2(1.,-${wing.slope})):vec2(1.,0.);
   float start=north?${wing.north}:(turn?${wing.bend}:${wing.south});
   float x=dot(a.xz-vec2(start,0.),axis);
   float y=(a.y-7.)/(north?${wing.rise}:1.);
   float h=mod(y-.1,${wing.storey});
   float dx=abs(mod(x,${wing.pitch})-${wing.pitch / 2});
   if(abs(k-${finish.reveal}.)<.1){
     // Soft occlusion under each drip and a thin silver lip at the sill.
     float depth=dot(a.xz-vec2(start,0.),vec2(-axis.y,axis.x));
     float streak=.5+.5*sin(8.*x+sin(3.*x));
     shade=.55+.41*smoothstep(.28,.74,depth);
     shade*=1.-(.22+.12*streak)*(1.-smoothstep(.0,.39,abs(h-3.51)));
     shade*=.84+.16*smoothstep(.0,.2,abs(h-2.88));
     shade+=.18*(1.-smoothstep(.01,.085,abs(h-.089)));
   }else{
     float face=abs(dot(eye.xz,vec2(-axis.y,axis.x)));
     float angle=1.-face;
     float occlusion=central?1.:(1.-smoothstep(.57,.94,dx)*.59)*(.49+.51*smoothstep(.02,.64,2.98-h));
     float strip=1.-smoothstep(.013,.068,abs(dx-.81));
     float blind=1.-step(.1,abs(k-${finish.blind}.));
     float room=1.-step(.1,abs(k-${finish.occupied}.));
     vec2 reflected=vec2(x,a.y)-vec2(dot(eye.xz,axis),eye.y)*19./max(.36,face);
     float glint=streetLight(reflected,vec2(footprint.x+footprint.z,footprint.y)*(1.+19./max(1.,length(toEye))));
     float cool=mix(.008,.042,angle*angle)*glint;
     float drape=.84+.11*cos(17.*x);
     vec3 base=diffuseColor.rgb*(central?.82:.73);
     base*=1.-blind*(1.-drape);
     base+=vec3(.61,.78,1.)*cool*(central?2.7:1.)*(1.+.32*wet);
     if(central){
       // The lower strips reflect the dark shopfronts across the rotary.
       float course=fract((a.y-6.697)/2.226);
       float skyline=smoothstep(.12,.92,glint);
       base*=.54+.28*skyline+.23*smoothstep(.06,.26,course);
       base+=vec3(.016,.022,.028)*smoothstep(.54,.69,course)*skyline;
     }else{
       base+=vec3(.068,.075,.079)*(strip+.65*(1.-smoothstep(.015,.053,abs(h-.36))));
       float delay=fract(dot(floor(vec2(x/${wing.pitch},y/${wing.storey})),vec2(.715,.381)));
       float occupied=.09+.91*smoothstep(delay-.17,delay+.17,offices);
       base+=room*vec3(.246,.189,.116)*dusk*occupied*(.8+.2*cos(6.*x));
     }
     diffuseColor.rgb=base;
     shade=occlusion;
   }
 }
 if(abs(k-${finish.cladding}.)<.1 || abs(k-${finish.name}.)<.1 || abs(k-${finish.jr}.)<.1){
   // Letter masks and masonry use one joint grid across the print edges.
   bool jr=abs(k-${finish.jr}.)<.1;
   vec2 cell=jr?(a.xy-vec2(${facade.jr},4.897))/vec2(1.332,.942):(a.xy-vec2(${tobuCenter},4.161))/vec2(1.103,.717);
   vec2 px=footprint.xy*vec2(.48,.69);
   vec2 joint=1.-smoothstep(vec2(.002),vec2(.009)+px,abs(fract(cell+.5)-.5));
   float seam=max(joint.x,joint.y)*(1.-smoothstep(.04,.16,max(px.x,px.y)));
   float slab=fract(dot(floor(cell),vec2(.371,.743)));
   float fleck=fract(dot(fract(floor(a.xy*318.)*vec2(.136,.793)),vec2(71.63,39.17)));
   float streak=sin(18.*eye.x+1.7*a.x+eye.y*3.4);
   vec3 stone=jr?vec3(.176,.204,.233):vec3(.084,.088,.098);
   stone*=(.88+.16*slab+.26*closeUp*(fleck-.5)+.063*streak)*(1.-.56*seam);
   stone*=.74+.26*smoothstep(0.,.75,(jr?5.88:7.15)-a.y);
   vec3 ink=abs(k-${finish.cladding}.)<.1?vec3(0.):diffuseColor.rgb;
   diffuseColor.rgb=stone*ambient*(1.-smoothstep(.025,.26,max(ink.r,max(ink.g,ink.b)))) + ink*mix(vec3(.94),vec3(1.34,1.27,1.13),dusk);
   ambient=vec3(1.);
   shade=1.;
 }
 if(abs(k-${finish.pier}.)<.1){
   vec2 cell=vec2((a.x+a.z)*1.33,(a.y-.34)/.86);
   vec2 fw=vec2(footprint.x+footprint.z,footprint.y);
   vec2 joint=1.-smoothstep(vec2(.001),vec2(.007)+fw*.63,abs(fract(cell+.5)-.5));
   float fleck=fract(dot(fract(floor(a*187.)*.317),vec3(42.41,13.17,83.99)));
   shade*=.81+.32*closeUp*(fleck-.5)-.39*max(joint.x,joint.y);
   shade*=.76+.24*smoothstep(.31,.64,a.y);
 }
 // The broad satin panels in photo 042 reflect the sky as one soft gradient.
 // Only the narrow rolled edges below them have a sharp highlight.
 if(abs(k-${finish.silverPanel}.)<.1){
   float bay=floor((a.x-(${facade.panel}))/${facade.panelWidth / 12});
   float sky=smoothstep(3.7,7.,a.y-1.6*eye.y);
   shade=.82+.15*sky+.025*cos(4.2*bay);
   diffuseColor.rgb+=vec3(.058,.074,.092)*sky*(1.-abs(eye.z));
 }
 if(abs(k-${finish.trim}.)<.1){
   float shine=.5+.5*sin(12.*eye.x+eye.y*7.+a.y*14.);
   shade*=.72+.58*shine;
   // Expansion joints and a rolled edge underneath the projecting canopy.
   if(a.y<4.12 && a.y>3.74){
     float line=abs(fract((a.x-${tobuCenter})/1.103+.5)-.5);
     shade*=1.-.52*(1.-smoothstep(.002,.01+footprint.x*.55,line))*(1.-smoothstep(.02,.09,footprint.x));
     shade*=.72+.28*smoothstep(1.55,2.42,a.z);
   }
   diffuseColor.rgb+=vec3(.17,.18,.19)*pow(shine,8.);
 }
`

// Restrict the stronger sky reflection to the outer laminated panes. Cab
// windows, sliding door lights and stair screens share the existing batch.
export const outerGlass = 30
export const glassFinish = `
 if(abs(glassSide.w-${outerGlass}.)<.1){
   vec3 sight=normalize(vViewPosition);
   float grazing=1.-clamp(abs(dot(normal,sight)),0.,1.);
   float fresnel=grazing*grazing;
   vec3 ray=inverseTransformDirection(reflect(-sight,normal),viewMatrix);
   vec2 projected=vec2(dot(ray.xz,vec2(.63,-.78)),ray.y)*12.+vec2(glassSide.x+glassSide.z,glassSide.y);
   float strip=streetLight(projected,vec2(.14));
   float sky=smoothstep(.05,.83,ray.y);
   float gloss=.11+.31*fresnel+.16*sky;
   vec3 bounce=mix(vec3(.24,.34,.37),vec3(.54,.73,.91),sky);
   bounce=mix(bounce,vec3(.123,.159,.212),glassNight);
   outgoingLight=mix(outgoingLight,bounce*strip,gloss*(1.+glassWet*.19));
   diffuseColor.a=.185+.35*fresnel+.096*sky;
 }
`
