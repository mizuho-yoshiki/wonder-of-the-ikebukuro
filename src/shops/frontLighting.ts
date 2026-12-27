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
}

// Same zone selection on the glazing and the fittings behind it. Distances
// are local Blender metres. p.y is the height above the pavement.
export const tenantPower = `
// I.TOWER shares a lobby but the second floor belongs to the donut shop.
if(look.w==1. && p.x>7.68 && p.y<3.61)power=max(power,tenants.x);
if(look.w==7.){
  if(p.x>5.71 && p.y<3.64)power=tenants.y;
  else if(p.x<1.406 && p.y<2.64)power=tenants.x;
  else if(p.x<5.71 && p.y>4.25)power=p.y<8.81?tenants.z:tenants.w;
}
if(look.w==8.){
  if(p.y>4.123)power=tenants.z;
  else if(p.x<2.928){
    if(p.y>2.66 && p.z<.3)power=tenants.y;
    else power=tenants.x;
  }
}
`

// PBR shading is shared with the three benchmark shops. Only the light field
// and the way we look up the opposite side of the street are specific to this set.
// Each little rectangle in a tall building is independent of the ground tenant.
export const frontLight = `
vec3 lamp=mix(vec3(1.,.525,.21),vec3(.98,.962,.881),look.z);
float depth=min(p.z,min(dot(vec3(p.xz,1.),returns[0]),dot(vec3(p.xz,1.),returns[1])));
float windows=1.-smoothstep(2.81,3.55,h);
float spot=0.;
float bay=1.82;
if(look.w==1.){
  // I.TOWER: separate lift hall and second-floor row of globe lights.
  if(h>3.61 && p.z>0.) {
    windows=1.-smoothstep(7.06,7.26,h);
    float globe=length(vec2(mod(p.x-1.+.805,1.61)-.805,h-5.55));
    wash+=.464*exp(-2.318*globe)*exp(-1.216*abs(p.z-.531));
    spot+=.33;
  }else{
    // Brushed fascia receives the spill of the raised letters. The
    // bakery case casts a band of light onto the patterned aisle.
    float fascia=smoothstep(.51,1.04,p.x)*(1.-smoothstep(5.16,5.94,p.x));
    wash+=fascia*.67*exp(-3.7*abs(h-3.204)-3.3*abs(p.z));
    float aisle=smoothstep(1.63,2.18,p.x)*(1.-smoothstep(4.3,4.57,p.x));
    spot+=.21+.438*aisle*(1.-smoothstep(.14,.82,h));
    if(p.x<7.68)lamp=vec3(1.,.793,.541);
  }
  float pastry=smoothstep(4.15,4.51,p.x)*(1.-smoothstep(4.83,5.21,p.x))*
   smoothstep(.72,1.27,p.z)*(1.-smoothstep(4.58,4.77,p.z));
  spot+=pastry*(.75+.29*cos(25.44*(h-.965)))*(1.-smoothstep(1.82,2.03,h));
}else if(look.w==2.){
  // The white strips stop at the service rooms and the restaurant recess.
  float sales=smoothstep(12.68,13.13,p.x)*(1.-smoothstep(25.21,25.77,p.x));
  float chiller=smoothstep(4.07,4.547,p.z)*(1.-smoothstep(2.,2.18,h));
  spot+=sales*(.185+chiller*(.3+.173*cos((h-.472)*21.97)));
  wash+=.262*sales*exp(-3.94*abs(h-2.827))*exp(-3.1*abs(p.z+.2));
  if(p.x>25.65)lamp=vec3(1.,.709,.451);
  if(p.x<12.78)windows*=.24;
  bay=2.317;
}else if(look.w==3.){
  // Exposed bulbs and the projecting paper lantern of the grill.
  float around=exp(-2.5*length(p.xy-vec2(6.511,1.805)));
  float eaves=smoothstep(2.206,2.593,p.x)*(1.-smoothstep(6.334,6.867,p.x));
  wash=.953*around+.911*eaves*exp(-1.76*abs(h-2.361))*exp(-1.552*abs(p.z+.023))*(.895+.203*cos(7.42*p.x));
  float along=exp(-1.71*abs(p.z-.12))*eaves;
  float fixture=.69+.31*cos(7.43*(p.x-2.904));
  wash+=along*(.529*exp(-.864*abs(h-1.21))+1.329*fixture*exp(-1.89*abs(h-2.527)));
  // The white chest coolers and reflective beer kegs catch some of
  // the neutral street light under the warmer hanging lamps.
  float outside=along*(1.-smoothstep(.66,1.735,h));
  lamp=mix(lamp,vec3(.821,.818,.761),outside*.81);
  windows*=.21+.79*eaves;
  bay=1.611;
}else if(look.w==4.){
  // The dark canopy shelters the vehicle court. The inset gate is pale.
  windows=.549*(1.-smoothstep(3.02,3.56,h));
}else if(look.w==5.){
  // Drawn blinds in the vacant section of the long office frontage.
  windows*=.16+.84*smoothstep(39.1,39.64,p.x);
  power=max(power,.24);
}else if(look.w==6.){
  // A bank branch faces the return. The alley gets only the night doorway light.
  windows*=.16+.84*smoothstep(.88,1.89,p.z);
}else if(look.w==7.){
  if(p.x<5.71){
    lamp=vec3(1.,.729,.451);
    float counter=smoothstep(3.22,3.68,p.x)*(1.-smoothstep(4.34,4.67,p.x))*
      smoothstep(.886,1.215,p.z)*(1.-smoothstep(3.783,4.166,p.z));
    spot+=.218+.731*counter*(1.-smoothstep(1.441,1.858,h));
    wash+=.421*exp(-3.108*abs(h-3.644)-3.436*abs(p.z));
  }else{
    spot+=.151;
    lamp=vec3(.987,.954,.838);
  }
}else if(look.w==8.){
  // Downlights over the check-in desk, warmer lobby on the left.
  if(p.x>2.928) {
    float desk=length(p.xz-vec2(3.713,2.069));
    spot+=.157+.661*exp(-1.561*desk);
    wash+=.273*exp(-1.412*abs(p.z-.66)-1.922*abs(h-2.514));
  }else {
    lamp=vec3(1.,.731,.468);
    spot+=.238+.331*exp(-1.71*abs(p.x-.86));
    wash+=.163*exp(-.826*abs(h-1.421))*exp(-1.52*abs(p.z-1.151));
  }
}else if(look.w==9.){
  float counter=length(vec2(p.z-2.29,h-1.03));
  spot+=.707*exp(-1.542*counter);
  wash+=.96*exp(-2.608*length(p-vec3(1.59,1.859,-.374)));
}else if(look.w==10.){
  // Lit workstations on the back wall, diffuse paper light across the splay.
  float copyRoom=1.-smoothstep(4.16,5.58,p.x);
  spot+=copyRoom*(.134+.392*exp(-1.06*abs(p.z-5.96)));
  wash+=copyRoom*.549*exp(-2.77*abs(depth-.326)-1.024*abs(h-1.44));
}
interior=windows*smoothstep(-.104,.488,depth);
vec3 lightPos=vec3(bay*floor(p.x/bay)+bay*.5,h>3.6?6.117:2.684,1.704*floor(p.z/1.704)+.852);
vec2 delta=lightPos.xz-p.xz;
keyLight=.624+.368*exp(-1.64*dot(delta,delta))+spot;
fall=.698+.302*smoothstep(.083,.87,h);
wash+=.206*windows*exp(-2.2*abs(depth))*smoothstep(.25,2.34,h);
wash+=.119*exp(-3.28*abs(h-3.073))*(1.-smoothstep(.274,.711,depth));
`

export const frontFinish = `
// The illuminated panes are chosen by the authoring scene. Their entire
// opening changes together even on oblique faces.
if(finish.z<-.5)lamps+=night*vec3(.574,.436,.277);
// The two rolled kegs catch vertical bands of the lane and hanging lights.
if(look.w==3. && finish.y>.5 && abs(p.x-3.848)<.125 && abs(p.z-.014)<.127 && h<.885){
  vec3 vLocal=localPoint(ray);
  float strip=.072+.276*pow(1.-abs(vLocal.x-.32)*.58,14.);
  float broad=.103*smoothstep(-.58,-.28,-abs(vLocal.x+.68));
  spec+=(strip+broad)*mix(sky,vec3(.96,.824,.661),power*.43);
  surfaceTint*=.63+.32*smoothstep(.10,.45,vLocal.y);
}
if((look.w==1.||look.w==2.) && abs(h-.047)<.009 && n.y>.95 && ray.y>.04){
  vec3 reflected=localPoint(ray);
  vec2 roof=p.xz+reflected.xz*((look.w==1.?2.79:2.43)-h)/ray.y;
  float trim=smoothstep(.082,.614,p.z)*(1.-smoothstep(4.78,5.31,roof.y))*smoothstep(.1,.8,roof.y);
  if(look.w==2.){
    float tubes=min(min(abs(roof.y-1.064),abs(roof.y-2.825)),abs(roof.y-4.321));
    float end=1.-smoothstep(.98,1.139,abs(mod(roof.x-14.287+1.1585,2.317)-1.1585));
    spec+=vec3(.183,.178,.161)*exp(-57.*tubes*tubes)*trim*power*end;
  }else{
    vec2 along=vec2(mod(roof.x+.826,1.71),mod(roof.y+.148,1.516))-vec2(.855,.758);
    spec+=vec3(.102,.066,.041)*exp(-14.*dot(along,along))*trim*power;
  }
}
`

// Two planes from the actual neighbouring lots. A reflection may end at
// the edge of a building. Fade back into sky instead of stretching the edge texel.
export const oppositeStreet = `
uniform sampler2D streetAtlas;
uniform float mapped;
uniform vec4 probes[4];
uniform vec2 sheetPixels;
vec3 reflectStreet(vec3 ray,vec3 n,vec3 p,float night){
  float h=smoothstep(-.245,.548,ray.y);
  vec3 sky=mix(vec3(.184,.16,.148),vec3(.524,.701,.869),h)*(1.-.923*night);
  if(mapped<.001)return sky;
  vec3 value=sky;
  float distance=63.;
  for(int i=0;i<2;i++){
    vec4 line=probes[2*i];
    vec4 region=probes[2*i+1];
    vec2 axis=line.zw;
    vec2 normal=vec2(-axis.y,axis.x);
    float denom=-dot(normal,ray.xz);
    float t=dot(normal,storePoint.xz-line.xy)/max(.0001,denom);
    vec2 coords=vec2(dot(storePoint.xz+t*ray.xz-line.xy,axis),storePoint.y+ray.y*t);
    vec2 local=coords*12./max(region.zw,vec2(1.));
    if(denom<.01||t<=.1||t>=distance||any(lessThan(local,vec2(0.)))||any(greaterThan(local,vec2(1.))))continue;
    vec2 uv=(region.xy+clamp(local*region.zw,vec2(.5),region.zw-.5))/sheetPixels;
    vec3 outside=texture2D(streetAtlas,uv).rgb;
    float edge=min(min(local.x,1.-local.x),min(local.y,1.-local.y));
    value=mix(sky,outside*(1.-.776*night),smoothstep(0.,.048,edge));
    distance=t;
  }
  return value;
}
`
