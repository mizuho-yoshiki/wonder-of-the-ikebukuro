import { parasolX, shadeWidth, parasols } from '../cafeDeck.ts'
import { cafeArc } from './openings.ts'

// Offsets in metres in the shop frame, matching the three authoring scenes.
// The game approximates banks of lights with one local field per store.
// Keep identical shader sources for different shops to share compiled programs.
const ringRadius = cafeArc.radius.toFixed(3)
const counter = {
  tint: '1.,.779,.519',
  offset: 0.056,
  spacing: 1.68,
  height: 2.697,
  depth: 1.562,
  worktop: 1.884,
}
export const tracks = {
  tint: '.947,.973,1.',
  first: 3.551,
  spacing: 1.723,
  height: 2.814,
  depth: 1.042,
  repeat: 1.891,
}
const pendant = {
  tint: '1.,.526,.232',
  outer: 2.574,
  inner: 0.753,
  height: 1.937,
  depth: 2.472,
  bar: 3.836,
}

const cafe = `
  lamp=vec3(${counter.tint});
  float r=length(vec2(p.x,p.z+${ringRadius}));
  float side=abs(atan(p.x,p.z+${ringRadius}));
  interior=smoothstep(18.69,19.52,r)*(1.-smoothstep(24.14,25.12,r))*(1.-smoothstep(.333,.403,side));
  float counter=1.-smoothstep(.53,1.56,abs(p.z-${counter.worktop}));
  lightPos=vec3(clamp(floor((p.x+${counter.offset})/${counter.spacing}+.5)*${counter.spacing}-${counter.offset},-3.443,3.305),${counter.height},${counter.depth});
  float spots=exp(-1.78*dot(p.xz-lightPos.xz,p.xz-lightPos.xz));
  float screen=exp(-.994*abs(r-21.876))*smoothstep(2.74,3.03,h);
  float roof=1.-smoothstep(.025,.452,abs(fract(p.x*.822)-.462));
  float shelves=.74+.26*smoothstep(-.688,.3,sin((h-.314)*11.71));
  keyLight=.706+.53*spots+.229*counter+screen*(.492+.498*shelves)+.165*roof;
  wash=.245*exp(-.46*abs(p.z+4.62))*(1.-smoothstep(2.03,2.449,h));
  if(look.z>.5){
    // Winter terrace. Stop at the edge of the canvas and the worktop.
    float along=p.z+${(cafeArc.radius - parasolX).toFixed(3)};
    float lit=exp(-.59*along*along)*(1.-smoothstep(${(parasols[parasols.length - 1] + shadeWidth - 0.1).toFixed(3)},4.26,abs(p.x)));
    wash+=night*lit*(.266+.438*exp(-1.87*abs(h-2.13)))*(1.-smoothstep(2.16,2.35,h));
  }
  wash+=.363*exp(-abs(r-${ringRadius})*1.19)*smoothstep(1.06,3.38,h);
  wash+=.111*exp(-abs(r-25.16)*2.)*(1.-smoothstep(2.1,2.63,h));
  fall=mix(1.,.684+.342*smoothstep(.22,1.3,h),interior);
`
const pharmacy = `
  lamp=vec3(${tracks.tint});
  float depth=min(p.z, .596*p.x+.803*p.z+2.581);
  interior=(1.-smoothstep(2.881,3.12,h))*smoothstep(-.749,.17,depth);
  float tracks=cos((p.x-${tracks.first})*3.646);
  float pools=smoothstep(-.49,1.,tracks);
  float shelf=.847+.153*smoothstep(-.93,.83,cos(22.79*(h-.321)));
  float display=1.-smoothstep(1.83,2.121,h);
  keyLight=(.693+.271*pools+.072*cos(h*2.867-3.981))*mix(1.,shelf,display);
  lightPos=vec3(${tracks.first}+floor((p.x-${tracks.first})/${tracks.spacing}+.5)*${tracks.spacing},${tracks.height},${tracks.depth}+${tracks.repeat}*floor(p.z/${tracks.repeat}));
  wash=.233*exp(-1.85*abs(depth))*smoothstep(.632,2.512,h);
  fall=.724+.276*smoothstep(.111,1.434,h);
`
const izakaya = `
  lamp=vec3(${pendant.tint});
  interior=smoothstep(-.285,.507,p.z);
  float desk=exp(-1.349*abs(p.z-2.33));
  float bar=1.-smoothstep(.0,.631,abs(p.z-${pendant.bar}));
  float lamps=exp(-2.261*abs(abs(abs(p.x)-2.457)-.504));
  lightPos=vec3(sign(p.x)*(abs(p.x)>1.676?${pendant.outer}:${pendant.inner}),${pendant.height},${pendant.depth});
  vec2 delta=p.xz-lightPos.xz;
  float pool=exp(-1.781*dot(delta,delta));
  keyLight=.447+.269*desk+.752*pool+bar*(.655+.124*cos(12.7*h));
  keyLight+=.448*exp(-.91*abs(abs(p.x)-2.666))*exp(-.71*abs(p.z-.913));
  float signWash=exp(-2.633*abs(h-3.35))*(.832+.527*cos(3.511*p.x-.547));
  wash=.668*signWash+.951*lamps*exp(-1.73*abs(h-2.141))*exp(-1.37*abs(p.z+.673));
  wash+=.221*exp(-abs(p.z+.092)*1.72)*smoothstep(.1,1.883,h);
  fall=.574+.426*smoothstep(.066,.959,h);
`
export const storeLighting = `
vec3 lamp,lightPos;
if(modelType<.5){${cafe}} else if(modelType<1.5){${pharmacy}} else {${izakaya}}
`
