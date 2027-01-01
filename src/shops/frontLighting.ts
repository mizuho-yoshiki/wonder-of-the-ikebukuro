// The first 3.763 m belong to the corner phone shop, including its
// back wall. The stair runs behind it from the side street (goko.py).
const komachiStair = 'p.x>11.49 && p.z>3.80 && dot(p.xz-vec2(17.92253,0.),vec2(-.528,.849))>4.8'

// Same zone selection on the glazing and the fittings behind it. Distances
// are local Blender metres. p.y is the height above the pavement.
// The west office is on the fourth return, 61.48 m from the
// reference corner, beyond the two general-purpose reflection probes.
const westOffice = 'dot(p.xz,vec2(-.65441,-.75614))+68.30278'
const pubAlong = 'dot(p.xz,vec2(.59954,-.80035))+14.58495'
const pubInside = 'dot(p.xz,vec2(.80035,.59954))'
const pub = `(${pubAlong}>.16 && ${pubAlong}<2.5 && ${pubInside}<3.81 && p.y<3.75)`
export const tenantPower = `
if(look.w==37. && p.x<6.1 && p.y<3.9)power=tenants.x;
if(look.w==37. && p.z>19.92 && p.y<3.45)power=tenants.y;
if(look.w==38. && p.x<3.013 && p.y<3.62)power=tenants.x;
if(look.w==39.){
  if(p.x>=11.948 || p.y>=3.62)power=tenants.z;
  else power=p.x<4.18?tenants.x:tenants.y;
}
if(look.w==40. && ${pub})power=tenants.x;
if(look.w==41.){
  float stair=.32+.46*max(tenants.x,max(tenants.y,tenants.z));
  float frontage=p.x-.0196*p.z;
  if(p.y>3.62)power=stair;
  else if(p.x<8.35)power=tenants.x;
  else if(p.x<9.72)power=stair;
  else if(p.x<11.125)power=tenants.y;
  else if(p.x<13.681)power=tenants.z;
  else if(frontage>19.56)power=stair;
  else if(frontage>17.29)power=tenants.w;
  else if(p.x>13.8 && p.x<14.57 && p.z>.61 && p.z<3.318 && p.y<1.9)power=1.;
}
if(look.w==46. && p.x<2.53)power=tenants.x;
if(look.w==48.){
  if(p.z>12.)power=max(tenants.x,tenants.y);
  else if(p.y>3.58)power=tenants.x;
}
if(look.w==36.){
  if(p.y>11.45)power=.05;
  else if(p.y>7.21)power=tenants.x;
  else if(p.y>3.94)power=p.x<0. && p.z<1.96?tenants.z:tenants.y;
  else if(p.y<-.1 || (p.z<2.39 && (p.x<.03 || p.x<2.416 && p.y<2.58)))power=tenants.z;
  else if(p.x< -1.97 && p.z>7.006 && p.z<9.1 && p.y<2.04)power=tenants.w;
}
if(look.w==35.){
  // Front, lift and Komachi Street doorway share one model. Each of the
  // upper leases keeps its weekday hours after the phone shops close.
  if(p.y>17.02)power=tenants.w;
  else if(p.y>13.76)power=.06; // Unconfirmed 5F, only the common light.
  else if(p.y>10.49)power=tenants.z;
  // The clinic blade on the street column advertises the other side of 3F.
  else if(abs(p.x-15.889)<.11 && p.z<-.25 && abs(p.y-8.587)<1.33)power=tenants.x;
  // Sushi occupies the right side of both floors. End its side
  // frontage on the mullion, not halfway across a pane of glass.
  else if(p.y>3.96 && p.x>10.36 && dot(p.xz-vec2(17.92253,0.),vec2(-.528,.849))<11.301)power=tenants.y;
  else if(p.y>7.22)power=tenants.x;
  else if(p.y<=3.96 && ${komachiStair})power=tenants.y;
  // Keep the two bays of the front lobby off the long 2F side windows.
  else if(p.z<6. && p.x>8.06 && p.x<10.59)power=.27+.55*max(max(tenants.x,tenants.w),max(tenants.y,tenants.z));
  else if(p.z<6. && p.x>5.88 && p.x<=8.06)power=.16;
  else power=shopPhase.y; // Phone shops and assumed 10–19 salon on 2F left.
}
if(look.w==34.){
  if(p.x>9.32 && p.y<3.28)power=tenants.y;
  if(p.y>4.55 && p.y<7.8)power=tenants.x;
}
if(look.w==10. && p.x>10.84 && p.z<7. && p.y<4.71)power=max(power,.46);
if(look.w==24. && p.x<2.155 && p.z>.3 && p.y<5.719)power=.26;
if(look.w==22. && p.x>=4.18 && p.y<3.53)power=p.x<7.51?tenants.x:tenants.y;
if(look.w==20. && p.x>=4.01 && p.x<10.31 && p.y<8.02)power=tenants.x;
// I.TOWER shares a lobby but the second floor belongs to the donut shop.
// The department store shares a portico with a station entrance.
if(look.w==19. && (p.z < 4.31 || p.x>10.68) && p.y<3.915) power=max(.41,power);
if(look.w==1. && p.x>7.68 && p.y<3.61)power=max(power,tenants.x);
if(look.w==5.){
  // The two halves of the au store face different streets.
  float along=dot(p.xz-vec2(26.6834,27.60),vec2(-.878,-.478));
  if(p.y<3.4 && ((p.x>4.56 && p.x<12.76 && p.z<8.8) || (along>22.61 && along<30.58 && p.z>10.)))
    power=tenants.y;
  else if(p.y<3.4)power=tenants.x;
}
if(look.w==6. && p.y<3.78){
  // The first mesh edge is the service lane. Resolve Azalea-dori from
  // the actual angle of edge 5, including the projecting fascia.
  vec2 offset=p.xz-vec2(20.919742,0.);
  float u=dot(offset,vec2(.005164,.999987));
  float d=dot(offset,vec2(-.999987,.005164));
  if(d>8. && u<.4)power=.19;
  else if(u<5.733)power=tenants.y;
  else if(u<9.55)power=d>4.08?power:tenants.x;
  else if(u<13.109)power=tenants.z;
  else power=tenants.w;
}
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
// Keep neighbouring premises independent even when the day rolls over.
if(look.w==11.){
  if(p.y>6.84)power=tenants.w;
  else if(p.y>3.48)power=tenants.z;
  else if(p.x>15.8)power=tenants.y;
  else if(p.x<5.305)power=tenants.x;
  else if(p.x>13.67 || p.x<10.26)power=.57;
}
// Yellow prescription panel over the 24 h shop, not the roof logo.
if(look.w==12. && p.y>=3.73 && p.y<7.73 && p.z>-.31 && p.z<.47 && p.x>2.48 && p.x<8.755)
  power=tenants.z;
if(look.w==12. && p.y<3.73){
  if(p.x<5.1)power=tenants.y;
  else if(p.x>18.235)power=tenants.x;
}
// 1F café uses the site clock (06:45). Only the Italian restaurant
// above it uses w (11:00). y is the 16:00 bar, z the steak counter.
if(look.w==13.){
  if(p.x>16.418)power=tenants.z;
  else if(p.x>11.134 && p.y<6.32)power=tenants.y;
  else if(p.y>3.815)power=tenants.w;
}
if(look.w==30.){
  // Separate leases above the pub. The stairs remain lit under every sign.
  if(p.x>4.66 && p.x<4.944 && p.z<-.283 && p.y>3.913 && p.y<7.044)power=tenants.y;
  else if (p.x<1.414 && p.y<4.01)power=tenants.x;
  else if (p.y>5.611)power=tenants.z;
  else if(p.y>3.8 || p.z<-.71)power=tenants.y;
}
// The service lobby stays lit after the separately let shop closes.
if((look.w==27. && p.x<4.04 && p.y<3.32) ||
   (look.w==28. && p.x>9.74 && p.y<3.84) ||
   (look.w==26. && p.x<1.61 && p.y<3.19))power=.396;
// The hotel frontage is historical. Keep an exterior marker light and
// samples in an unstaffed, dim case without advertising opening hours.
if(look.w==17. && p.y<3.7 && p.z>.01)power*=.23;
if(look.w==15.){
  if(${westOffice}<14.224 && p.y<6.31)power=tenants.x;
  else if(p.x<11.626 && p.z<14.5 && p.y<6.1)power=tenants.y;
  else if(p.x>17.195 && p.y<6.1)power=tenants.z;
  else power=tenants.x;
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
if(look.w==45.){
  // Half a metre apart, but very different colour temperatures: C1b
  // white glazed tiles beside the smoked bronze walls of the hotel.
  bool metro=p.x<6.055;
  lamp=metro?vec3(.916,.969,1.):vec3(1.,.599,.263);
  float rim=abs(p.x-(metro?1.587:7.56));
  spot+=.391+.531*exp(-.86*rim);
  // The flight turns at a lit intermediate landing behind the elevator.
  // Preserve contrast on each tread as daylight falls away under the beam.
  if(metro && h<.47 && p.z>2.79){
    float down=smoothstep(2.79,7.56,p.z);
    float hall=exp(-.61*abs(p.z-8.415));
    lamp=mix(lamp,vec3(1.,.939,.826),down);
    spot+=down*(.478+.329*hall);
    wash+=.226*hall;
  }
  wash+=.294*exp(-2.21*abs(h-2.96)-1.182*abs(p.z))+.136*step(0.,p.z);
}else if(look.w==46.){
  lamp=p.x<2.53?vec3(.829,.903,.93):vec3(1.,.756,.489);
  float caseLight=exp(-1.217*abs(p.x-4.517)-.514*abs(p.z-5.609));
  float cafe=step(2.53,p.x);
  spot+=.22+cafe*(.173+.722*caseLight);
  wash+=cafe*(.31*exp(-2.48*abs(h-2.137)-2.31*abs(p.z-1.038))+.284*caseLight);
}else if(look.w==37.){
  lamp=p.x>6.1?vec3(.971,.986,1.):vec3(1.,.924,.805);
  spot+=.38+.223*exp(-.659*abs(p.z-2.774));
  wash+=.34*exp(-2.761*abs(h-2.32)-2.1*abs(p.z-.597));
}else if(look.w==47.||look.w==48.){
  bool yaji=look.w==48.;
  float bar=abs(p.x-(yaji?1.82:1.895));
  float board=exp(-2.48*abs(h-2.61)-2.18*abs(p.z-.32));
  float seats=exp(-.744*bar-.293*abs(p.z-4.819));
  lamp=yaji?vec3(1.,.748,.39):vec3(1.,.889,.746);
  spot+=.246+.39*seats;
  wash+=.391*board+.30*seats;
}else if(look.w==38.){
  lamp=p.x<3.013?vec3(.855,.896,.941):vec3(1.,.829,.526);
  depth=p.z;
  float rack=smoothstep(2.96,3.14,p.x)*exp(-1.31*abs(p.z-1.25));
  spot+=.281+.52*rack;
  wash+=.284*rack+.193*exp(-2.803*abs(h-2.396)-1.195*abs(p.z));
}else if(look.w==39.){
  lamp=p.x<4.18?vec3(1.,.718,.411):(p.x<11.948?vec3(1.,.861,.617):vec3(.964,.974,1.));
  spot+=.31+.354*exp(-.961*abs(p.z-2.641));
  wash+=.49*exp(-1.878*abs(h-2.709)-2.222*abs(p.z));
}else if(look.w==40.){
  bool tavern=${pub};
  lamp=tavern?vec3(1.,.578,.248):vec3(1.,.87,.705);
  float bayLight=exp(-1.83*abs(depth-1.139));
  spot+=.235+bayLight*.456;
  wash+=.325*bayLight;
}else if(look.w==41.){
  depth=p.z;
  lamp=p.x<9.72?vec3(.947,.965,1.):vec3(1.,.774,.493);
  spot+=.317+.215*exp(-.841*abs(p.z-1.751));
  wash+=.29*exp(-2.96*abs(h-2.54)-2.592*abs(depth));
}else if(look.w==42.){
  lamp=vec3(.835,.921,.986);
  spot-=.052;
  wash+=.221*exp(-2.302*abs(h-1.8)-2.862*abs(depth));
}else if(look.w==43. || look.w==44.){
  if(look.w==43.) depth=min(p.z,dot(p.xz,vec2(.61209,-.79079))+9.37509);
  lamp=look.w==43.?vec3(1.,.754,.395):vec3(1.,.63,.381);
  spot+=.253+.431*exp(-.692*abs(depth-2.517));
  wash+=.242*exp(-1.2*abs(h-2.77)-2.216*abs(depth));
}else if(look.w==36.){
  bool stair=p.x<2.42 && p.z<2.36;
  lamp=stair?vec3(1.,.645,.348):vec3(1.,.842,.609);
  float hatch=abs(p.x-4.41);
  float island=length(vec2(max(0.,abs(p.x-1.245)-1.91),p.z-6.154));
  spot+=stair?.38:.586+.296*exp(-.971*island);
  wash+=stair?.37*exp(-1.066*abs(h-1.17)):.486*exp(-1.461*hatch-.186*abs(p.z-5.296));
}else if(look.w==35.){
  float foyer=step(8.06,p.x)*(1.-step(10.59,p.x));
  float entrance=step(5.88,p.x)*(1.-step(8.06,p.x));
  float side=${komachiStair} ? 1. : 0.;
  lamp=mix(vec3(.969,.984,1.),vec3(1.,.872,.626),max(max(foyer,side),step(4.,h)));
  spot+=(.74+.35*exp(-1.77*abs(p.z-1.857)))*(1.-entrance*.82);
  wash+=.271*exp(-1.93*abs(h-2.617)-1.47*max(depth,0.));
}else if(look.w==30.){
  float lobby=1.-smoothstep(1.31,1.49,p.x);
  lamp=mix(vec3(1.,.716,.427),vec3(1.,.884,.761),lobby);
  spot+=mix(.31,.834,lobby)+.48*exp(-1.33*abs(p.z-1.44));
  wash+=.216*exp(-2.431*abs(h-2.39)-2.34*abs(p.z-.2));
}else if(look.w==31.){
  lamp=vec3(1.,.746,.421);
  float bulbs=abs(mod(p.x+.019,.548)-.274);
  wash+=.693*exp(-3.417*abs(h-2.067)-2.116*abs(p.z+.283)-1.842*bulbs);
  spot+=.561+.39*exp(-.756*abs(p.x-1.162));
}else if(look.w==32.){
  lamp=vec3(1.,.688,.327);
  float hood=length(vec2(min(abs(p.x-.702),abs(p.x-2.55)),min(abs(p.z-1.343),abs(p.z-3.094))));
  spot+=.291+.482*exp(-1.133*hood);
  wash+=.469*exp(-1.612*hood-2.532*abs(h-.981));
}else if(look.w==33.){
  lamp=vec3(1.,.94,.829);
  float ticket=length((p.xz-vec2(3.366,2.36))*vec2(.751,.927));
  spot+=.91+.384*exp(-1.64*ticket);
  wash+=.226*exp(-1.693*abs(h-2.311)-.953*max(0.,depth));
}else if(look.w==34.){
  float lobby=step(9.32,p.x);
  lamp=mix(vec3(1.,.741,.473),vec3(1.,.916,.779),lobby);
  spot+=.592+.475*exp(-.661*abs(p.z-2.2));
  wash+=.374*exp(-.93*abs(h-1.635)-.925*abs(p.z-3.98));
}else if(look.w==23.){
  // East alley. Leave the metalwork and grilles subdued.
  float porch=step(2.29,p.x)*(1.-step(5.87,p.x))*smoothstep(-.81,-.37,p.z);
  spot+=porch*.73*exp(-.59*abs(p.z-1.616));
  wash+=.28*exp(-2.72*abs(h-2.72)-1.41*abs(p.x-4.062));
}else if(look.w==26.){
  lamp=vec3(1.,.762,.442);
  spot+=p.x>1.74 ? .58 : .2;
  wash+=.28*exp(-1.9*abs(h-1.65)-1.35*abs(p.z-1.44));
}else if(look.w==27.){
  lamp=p.x<4.06 ? vec3(1.,.904,.782) : vec3(1.,.634,.239);
  spot+=p.x<4.06 ? .41 : .634*exp(-.442*abs(p.x-9.97));
  wash+=.56*exp(-2.514*abs(h-2.79)-3.58*abs(p.z))*step(4.06,p.x);
}else if(look.w==28.){
  lamp=vec3(1.,.836,.621);
  spot+=(p.x>0.&&p.x<9.722) ? .62 : .35;
  wash+=.64*exp(-2.176*length((p-vec3(2.073,.783,.32))*vec3(.658,.966,2.31)));
}else if(look.w==29.){
  spot+=.68*exp(-.315*abs(p.x-8.624));
  wash+=.339*exp(-2.072*abs(p.z-.034)-.97*abs(h-3.145));
}else if(look.w==25.){
  lamp=vec3(1.,.912,.746);
  spot+=.391+.657*exp(-.692*length((p.xz-vec2(2.566,2.539))*vec2(1.,.47)));
  wash+=.529*exp(-1.97*abs(h-1.761)-2.499*abs(p.z-4.893));
}else if(look.w==24.){
  float lobby=smoothstep(.04,.43,p.z)*(1.-smoothstep(1.48,1.97,p.z));
  float booth=smoothstep(2.14,2.29,p.x)*smoothstep(1.46,1.82,p.z);
  lamp=vec3(1.,.913,.786);
  spot+=lobby*.291+booth*(.53+.51*exp(-1.12*abs(p.z-4.01)));
  wash+=.287*exp(-3.19*abs(h-2.51)-2.88*abs(p.z));
}else if(look.w==21.){
  float entry=smoothstep(2.21,2.58,p.x)*(1.-smoothstep(7.11,7.32,p.x));
  float behind=entry*smoothstep(.202,.464,p.z);
  lamp=vec3(.982,.852,.694);
  float counter=length((p.xz-vec2(4.665,3.093))*vec2(.724,1.241));
  spot+=behind*(.47+.7*exp(-.814*counter));
  wash+=entry*.351*exp(-4.1*abs(h-3.08)-4.4*abs(p.z));
  wash+=behind*.214*exp(-2.27*abs(h-1.74)-1.1*abs(p.z-4.433));
}else if(look.w==22.){
  lamp=vec3(1.,.699,.357);
  if(p.x>4.173){
    spot+=.304*exp(-.644*abs(p.z-1.358));
    wash+=.352*exp(-2.629*abs(h-2.534)-2.98*abs(p.z));
  }
}else if(look.w==20.){
  // Three distinct pools behind the frontage. No blue phone light on the jackets.
  float aisle=1.-smoothstep(3.06,3.42,h);
  if(p.x>10.31){
    lamp=vec3(.882,.957,1.);
    float bar=1.-smoothstep(.42,1.17,abs(mod(p.x-10.81,2.35)-1.175));
    spot+=aisle*(.29+.35*bar*exp(-.18*max(0.,p.z)));
    wash+=.27*exp(-1.92*abs(h-3.3)-3.1*abs(p.z));
  }else if(p.x>=4.01){
    lamp=vec3(1.,.796,.601);
    spot+=aisle*(.157+.46*exp(-.861*abs(p.z-1.21)));
  }else{
    lamp=vec3(.989,.949,.776);
    spot+=.205*aisle;
  }
}else if(look.w==1.){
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
  float along=dot(p.xz-vec2(26.6834,27.60),vec2(-.878,-.478));
  bool mobileBay=(p.x>4.56 && p.x<12.76 && p.z<8.8)||(along>22.61 && along<30.58 && p.z>10.);
  if(mobileBay){
    lamp=vec3(.985,.932,.86);
    spot+=.31+.412*exp(-.51*length(p.xz-vec2(8.771,4.425)));
    wash+=.163*exp(-1.19*abs(h-2.544))*exp(-.49*abs(p.z));
  }else{
    if(p.x>39.33 && p.z<7.427){
      lamp=vec3(1.,.894,.732);
      spot+=.491*exp(-.146*abs(p.z-1.934));
      wash+=.252*exp(-1.766*abs(p.x-39.614)-.676*abs(h-3.212));
    }
    windows*=.16+.84*max(smoothstep(39.1,39.64,p.x),1.-smoothstep(.05,2.4,p.x));
    power=max(power,.19);
  }
}else if(look.w==6.){
  vec2 offset=p.xz-vec2(20.919742,0.);
  float u=dot(offset,vec2(.005164,.999987));
  float d=dot(offset,vec2(-.999987,.005164));
  windows*=.13+.87*smoothstep(1.72,2.72,u);
  if(u<5.733 && d<8.){
    lamp=vec3(1.,.718,.427);
    spot+=.47+.34*exp(-.82*abs(u-2.35))*smoothstep(.82,1.79,d);
    wash+=.294*exp(-2.742*abs(h-3.112)-1.962*abs(d));
  }else if(u<9.55 && u>=5.733){
    lamp=vec3(1.,.916,.743);
    spot+=.413;
  }else if(u>=9.55 && u<13.109){
    lamp=vec3(1.,.708,.429);
    spot+=.198+.86*exp(-1.324*abs(u-11.619));
    wash+=.498*exp(-1.6*abs(u-11.619)-.706*abs(h-1.63)-1.192*abs(d-.17));
  }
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
  float lobby=smoothstep(10.688,11.113,p.x);
  spot+=lobby*(.392+.611*exp(-.523*abs(p.z-3.839)));
  lamp=mix(lamp,vec3(.99,.901,.785),lobby);
  float copyRoom=1.-smoothstep(4.16,5.58,p.x);
  spot+=copyRoom*(.134+.392*exp(-1.06*abs(p.z-5.96)));
  wash+=copyRoom*.549*exp(-2.77*abs(depth-.326)-1.024*abs(h-1.44));
}else if(look.w==11.){
  if(h>3.52){
    windows=1.-smoothstep(6.171,6.54,h);
    lamp=vec3(1.,.638,.341);
    spot+=.49*exp(-.73*abs(h-5.12));
  }else if(p.x>10.25 && p.x<13.69){
    lamp=vec3(1.,.715,.421);
    spot+=.294+.441*exp(-1.52*abs(abs(p.x-11.94)-1.31));
  }else if(p.x<5.306){
    lamp=vec3(1.,.693,.393);
    spot+=.373+.75*exp(-.689*length(p.xz-vec2(2.714,1.416)));
    wash+=.362*exp(-1.621*abs(h-2.151)-.973*abs(p.z-.627));
  }
  else lamp=vec3(1.,.883,.72);
}else if(look.w==12.){
  lamp=vec3(.956, .962,1.);
  if(p.x<5.107)lamp=vec3(1.,.665,.353);
  else if(p.x<18.144){
    spot+=.532+.114*cos(3.87*p.z);
    wash+=.263*exp(-.41*abs(h-1.351)-1.79*abs(p.z));
  }
}else // 1F café uses the site clock (06:45). Only the Italian restaurant
// above it uses w (11:00). y is the 16:00 bar, z the steak counter.
if(look.w==13.){
  if(p.x<11.134){
    lamp=vec3(1.,.723,.443);
    // Three low pendants in either bay; the gap is the automatic door.
    float row=p.x<4.531 ? (p.x-.255)/1.135333 : (p.x-5.465)/1.042667;
    float globe=abs(fract(row)-.5)+max(max(-row,row-3.),0.);
    float pool=exp(-5.137*globe*globe-2.743*abs(p.z-.788));
    float counter=exp(-.685*abs(p.x-7.65)-.581*abs(p.z-4.108));
    spot+=.674*pool+.493*counter;
    wash+=.471*exp(-2.923*abs(h-2.091))*pool;
  }else if(p.x<16.419){
    lamp=vec3(1.,.582,.263);
    spot+=.144+.227*exp(-.591*abs(p.x-13.8));
    float desk=mod(p.z-1.533+.7895,1.579)-.7895;
    spot+=.527*exp(-2.5*desk*desk-1.71*abs(p.x-12.51));
    if(p.x>15.32)lamp=mix(lamp,vec3(.95,.893,.782),.81);
  }else{
    lamp=vec3(1.,.822,.586);
    spot+=.19;
  }
}else if(look.w==14.){
  windows=1.-smoothstep(3.8,4.6,h);
  lamp=vec3(.924,.945,.971);
  spot+=.176;
}else if(look.w==15.){
  // The concrete soffit extends nearly five metres beyond the glass.
  float side=dot(vec3(p.xz,1.),returns[0]);
  float officeWall=${westOffice};
  depth=min(officeWall,min(p.z-4.864,side-.68));
  windows=1.-smoothstep(5.492,6.225,h);
  lamp=vec3(1.,.652,.312);
  if(officeWall<14.224 && p.x>32.){
    lamp=vec3(1.,.821,.601);
    spot+=.329+.41*exp(-.857*abs(officeWall-4.36));
    wash+=.21*exp(-1.377*abs(officeWall-1.389)-.889*abs(h-4.156));
  }else if(p.x>11.621 && p.x<17.184){
    lamp=vec3(1.,.637,.293);
    spot+=.556+.393*exp(-.51*abs(p.x-14.415));
  }else if(p.x<11.621){
    spot+=.207+.51*exp(-.934*abs(p.z-9.376))+.438*exp(-1.572*abs(p.z-6.281));
  }else{
    spot+=.427+.268*exp(-.88*abs(p.z-7.581));
  }
  wash+=.264*exp(-.454*abs(h-3.146)-.641*abs(depth));
  // Recessed spots just under the top lip of the podium. Keep the dark
  // strip glazing between the bands and a falloff down the stone.
  if(h>6.57 && h<32.69 && abs(depth)<6.3 && diffuseColor.r>.31){
    float row=p.z<.31 ? p.x/4.803 : (p.z+.021)/5.276;
    float dist=abs(fract(row)-.5);
    float beam=.178+.864*exp(-34.*dist*dist);
    wash+=1.278*beam*exp(-.251*(32.69-h))*night;
  }
  if(p.z<4.86 && p.x<32.2){
    wash+=.173*(1.-smoothstep(.4,3.,4.864-p.z));
    if(h>5.89)wash+=.16;
  }
}else if(look.w==16.){
  // Warm pools over the sample plinths, lower woven shades over the desks.
  lamp=vec3(1.,.743,.506);
  if(p.x<3.12 && p.z<2.115){
    spot+=.263+.82*exp(-3.11*abs(p.z-.79));
    wash+=.17*exp(-2.41*abs(p.z-.426))*smoothstep(.39,1.3,h);
  }else{
    spot+=.123+.784*exp(-.94*min(length(p.xz-vec2(3.269,3.759)),length(p.xz-vec2(2.39,5.609))));
  }
}else if(look.w==17.){
  depth=min(depth,dot(p.xz,vec2(.99982,-.01892))+5.97621);
  lamp=vec3(.593,.455,.338);
  spot-=.18;
}else if(look.w==19.){
  // A wood-lined, sheltered arcade. Keep the staircase lit after
  // retail closes and leave the pass-through glazing transparent.
  float under = (1.-smoothstep(3.83,4.19,h))*smoothstep(.056,.35,p.z);
  depth=p.z;
  lamp=mix(vec3(1.,.753,.511),vec3(.94,.96,.92),smoothstep(4.22,4.52,p.z));
  windows*=1.-.37*under;
  spot+=under*(.19+.561*max(exp(-1.28*abs(p.z-3.17)),exp(-1.16*abs(p.z-5.62))));
  wash+=under*.285*exp(-2.04*abs(p.z-4.397));
}else if(look.w==18.){
  // Only the side vestibule has public lighting. No illuminated retail
  // band across the piers, even where the glass reflects the other side.
  windows*=1.-smoothstep(1.7,3.84,p.x);
  depth=p.x+2.38;
  spot-=.176;
  wash+=.31*exp(-1.224*abs(p.x+2.34)-.611*abs(h-1.637)-.76*abs(p.z-4.28));
}
interior=windows*smoothstep(-.104,.488,depth);
vec3 lightPos=vec3(bay*floor(p.x/bay)+bay*.5,h>3.6?6.117:2.684,1.704*floor(p.z/1.704)+.852);
vec2 delta=lightPos.xz-p.xz;
keyLight=.624+.368*exp(-1.64*dot(delta,delta))+spot;
fall=.698+.302*smoothstep(.083,.87,h);
wash+=.206*windows*exp(-2.2*abs(depth))*smoothstep(.25,2.34,h);
wash+=.119*exp(-3.28*abs(h-3.073))*(1.-smoothstep(.274,.711,depth));
`

// Streetlamps light the civic building and the Center facade throughout the
// night. Only the bakery's spill compensation depends on closing time.
export const frontFinish = `
if(look.w==36. && p.x>.085 && p.x<6.485 && p.z<-.474 && h>7.487 && h<11.007) {
  // Switch off the pixels at midnight, even while the vending machines stay on.
  ambient=vec3(0.);
  lamps=vec3(0.);
  spec=vec3(.013,.016,.022);
}
// Recesses beside the bright appraisal booth and below the soba shop's
// white curtain. Keep the street-facing letters independent of the shade.
if(look.w==24. && p.x<2.155 && p.z>.141 && p.z<5.37 && p.y<5.719){
  float shade=smoothstep(.141,2.819,p.z);
  ambient*=1.-.751*shade;
  lamps+=vec3(.122,.096,.062)*exp(-1.902*abs(h-4.65)-1.36*abs(p.z-4.14));
  spec*=1.-.69*shade;
}
if(look.w==6. && h<2.85){
  vec2 delta=p.xz-vec2(20.919742,0.);
  float along=dot(delta,vec2(.005164,.999987));
  float inset=dot(delta,vec2(-.999987,.005164));
  if(along>10.074 && along<11.295 && inset>.843){
    float shadow=smoothstep(.843,3.024,inset);
    ambient*=1.-.874*shadow;
    lamps*=1.-.768*shadow;
    spec*=1.-.76*shadow;
    lamps+=power*vec3(.452,.254,.106)*exp(-2.2*abs(h+1.326)-.973*abs(inset-7.016));
  }
}
// Outside the closed bakery the lit lobby spills onto the bronze
// mullions and the first shelves. Retain the unlit pendants, dark rear
// wall and dim upper corners. No borrowed light for the office block.
if(look.w==15. && night>.0 && h<5.1 && p.x<11.83 && p.z>4.27){
  float hall=smoothstep(1.5,12.21,p.x);
  float spill=night*(1.-power)*(1.-smoothstep(5.17,13.7,p.z))*(1.-smoothstep(2.2,5.1,h));
  ambient+=spill*mix(vec3(.04,.052,.069),vec3(.108,.084,.073),hall);
  spec+=spill*mix(vec3(.0019,.0026,.0035),vec3(.0049,.0039,.0034),hall);
}
// Indirect street light remains when a tenant closes. Model that light
// separately from the store circuit so printed signs stay unlit. The
// recessed civic porch faces the pavement, not the retail shop windows.
if (night>.0 && h<4.12 && (look.w==18. || look.w==11.)) {
  float door=look.w==18.?smoothstep(.25,1.57,p.z)*(1.-smoothstep(8.36,10.61,p.z)):1.;
  // South elevation faces the second line of globe lights across the
  // forecourt. Fade over the reveals, including the dark corner tiles.
  float south=.81*(1.-smoothstep(.12,1.98,p.z))*smoothstep(-1.4,.17,p.x);
  float street=look.w==18.?max(south,door*(1.-smoothstep(.18,2.37,p.x))):1.-smoothstep(1.74,4.1,p.z);
  float soft=night*street*(1.-smoothstep(3.46,4.12,h));
  float wall=look.w==18.?max(.08,abs(n.x)):max(.08,abs(n.z));
  float rim=.54+.46*wall;
  ambient+=soft*rim*vec3(.057,.067,.081);
  spec+=soft*vec3(.0042,.0048,.0057)*(.844+.28*wall+.39*wet);
}
if(look.w==18.){
  // Weathered aggregate and discolouration around the feet of the piers.
  // Keep the blue ribbon dark below the reflected skyline.
  float sunlit=1.-night;
  float pixelSize=length(fwidth(storePoint));
  if(finish.y<.08 && surfaceTint.r>surfaceTint.b*1.3 && h>.0){
    float pore=fract(sin(dot(floor(storePoint*116.),vec3(22.17,31.12,43.7)))*413.67);
    ambient*=mix(.91+.18*pore,1.,smoothstep(.002,.023,pixelSize));
    // Broad rain staining under the courses survives the distant view.
    // The finer aggregate is filtered away as footprints get larger.
    float face=dot(p.xz,vec2(.79,.38));
    float veins=.062*sin(9.34*face+1.28*sin(h*4.25))+.047*sin(7.21*h-.87*cos(face*4.11));
    float stain=.973+.045*sin(face*6.618+.074*h)+.036*cos(h*3.41+.913*face);
    ambient*=stain+veins*(1.-smoothstep(.074,.38,pixelSize));
    ambient*=.53+.377*smoothstep(.07,1.92,h);
    if(p.z<.6)ambient*=1.-.58*smoothstep(36.07,38.19,h);
    ambient*=1.-.31*(1.-smoothstep(2.914,3.24,h));
  }
  if(p.x>6.38 && p.x<10.079 && p.z>.39){
    // Central slot runs into deep shadow between two projecting piers.
    ambient*=.315;
    spec*=.286;
  }
  if(p.x<.76 && h<2.78 && p.z>1.7 && p.z<8.24)ambient*=.456+.261*clamp(-p.x/3.5,0.,1.);
  if(h>3.4 && surfaceTint.b>surfaceTint.r*1.49 && (p.x<6.38 || p.x>10.079)){
    spec+=sunlit*vec3(.012,.156,.275)*(.4+.61*smoothstep(.02,.66,ray.y));
  }
  if(finish.y>.51 && h>10.15 && h<28.6 && p.z<10. && p.x>21.){
    spec+=sunlit*vec3(.126,.148,.18)*(.625+.368*cos(ray.y*6.25+ray.z));
  }
}

// IT tower's north and east curtain wall looks up past the opposite
// rooftops. Keep the precast piers and the pale blinds out of the sky.
if(look.w==15. && h>32.89 && h<134. && abs(n.y)<.1 && surfaceTint.b>surfaceTint.r*1.54){
  float clearSky=smoothstep(.14,.72,ray.y);
  vec3 reflection=mix(vec3(.122,.201,.291),vec3(.032,.103,.215),clearSky);
  float panes=.705+.098*sin(ray.z*16.+ray.x*7.)+.091*smoothstep(.04,.167,surfaceTint.g);
  spec+=reflection*panes*(1.-night)*mix(1.,.69,wet);
}
// The illuminated panes are chosen by the authoring scene. Their entire
// opening changes together even on oblique faces.
if(finish.z<-.5){
  vec3 colour=vec3(.574,.436,.277);
  if(look.w==15.){
    // A cool office light and a darker film between the floors.
    colour=mix(vec3(.54,.42,.326),vec3(.487,.531,.554),.5+.49*cos(surfaceTint.b*91.17));
    colour*=1.18-.42*smoothstep(.05,.34,surfaceTint.g);
  }
  // At closing time leave a little light in upper offices, independent
  // of the street tenant. Retail lights keep their own opening hours.
  float office = (look.w==14. || look.w==12. || look.w==15. || look.w==16.) ? .335+.665*power : 1.;
  lamps+=night*colour*office;
}
#ifdef USE_MAP
// The lettering reflected in the brushed ceiling tracks the eye. Sampling
// the same atlas as the retail print avoids a second reflection pass. This
// patch is the only mapped surface at y=6.143 facing straight down.
if(look.w==15. && n.y<-.998 && abs(h-6.143)<.012 && p.z<4.87 && abs(p.x-14.416)<7.43){
  vec3 rr=localPoint(ray);
  vec2 hit=p.xy+rr.xy*((4.58-p.z)/max(.02,rr.z))-vec2(14.416,4.59);
  vec2 pixels=vec2(textureSize(map,0));
  vec2 uv=vMapUv+clamp(hit*vec2(100.,-100.),vec2(-190.,-108.),vec2(190.,108.))/pixels;
  float signlight=textureLod(map,uv,.89).r;
  float weight=(1.-smoothstep(1.775,1.921,abs(hit.x)))*(1.-smoothstep(1.016,1.094,abs(hit.y)))
                *smoothstep(.0,.177,rr.z)*step(.0,4.58-p.z);
  float joint=abs(fract(p.z/1.216+.5)-.5)*1.216;
  // Dull, softly reflecting titanium, interrupted at the panel seams.
  surfaceTint=vec3(.257,.254,.249)*(.72+.28*smoothstep(.002,.013,joint));
  spec+=vec3(.74,.823,.921)*max(0.,signlight-.239)*weight*power*(.419+night*.28);
  spec+=vec3(.036,.061,.118)*smoothstep(.21,1.,rr.z);
}
#endif
// Dark room behind the navy awning. The display and the art wall are
// separately lit, with a narrow shadow under the solid window counters.
if(look.w==13. && h<2.94 && p.x<8.89 && p.z>.17){
  float softShade=1.-.405*smoothstep(.338,1.511,p.z);
  softShade-=.256*exp(-4.511*abs(p.z-.55))*(1.-smoothstep(.777,1.146,h));
  ambient*=softShade;
  lamps*=.816+.248*exp(-.667*abs(p.x-7.336))+.241*smoothstep(7.816,9.16,p.z);
  if(h<1.196)spec*=.786;
}
// Irregular bands of the room run across burnished steel. Transform to
// the counter axis of the return before sampling its pendant lights.
if(look.w==13. && h<3.01 && p.x>11.134){
  bool side=p.x>16.419;
  vec2 axis=vec2(.640003,.768373);
  vec2 local=side?vec2(dot(p.xz-vec2(17.861873,0.),axis),
      dot(p.xz-vec2(17.861873,0.),vec2(-axis.y,axis.x))):p.zx;
  float work=smoothstep(side?3.23:15.291,side?3.512:15.61,local.y);
  float hit=exp(-2.681*abs(h-(side?.966:1.011))-.85*abs(local.y-(side?2.11:14.268)));
  lamps+=hit*vec3(.631,.439,.307)*power;
  if(finish.y>.46 && work>0.){
    vec3 r=localPoint(ray);
    float phase=side?dot(r.xz,axis):r.z;
    float band=.153+.3*exp(-12.*abs(sin(.841*local.x+2.531*phase)));
    spec+=vec3(.786,.844,.942)*power*work*band*(.56+.44*r.y);
    lamps*=vec3(.822,.87,.955);
  }
  if(side){
    // Subtle pools below the four globes, toe shadow and hood over the pass.
    float pool=abs(fract((local.x-4.307)/1.486)-.5);
    float rail=smoothstep(1.63,1.774,local.y)*(1.-smoothstep(2.46,2.661,local.y));
    float brick=smoothstep(2.269,2.61,local.y);
    float down=smoothstep(.2,.88,h);
    ambient*=1.-.58*brick-.271*rail*(1.-down);
    lamps*=1.-.38*brick;
    lamps+=vec3(.788,.546,.263)*exp(-8.*pool*pool)*rail*down*power;
    if(work>.5 && h>1.046){
      lamps+=vec3(.201,.225,.249)*exp(-3.15*abs(h-2.073))*power;
    }
  }else {
    // The entrance lights reach the far partition only indirectly.
    surfaceTint*=1.-.37*smoothstep(6.881,7.842,p.z);
  }
}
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
uniform vec2 sheetPixels,wallLevels;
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
    vec2 coords=vec2(dot(storePoint.xz+t*ray.xz-line.xy,axis),storePoint.y+ray.y*t-wallLevels[i]);
    vec2 local=coords*12./max(region.zw,vec2(1.));
    if(denom<.01||t<=.1||t>=distance||any(lessThan(local,vec2(0.)))||any(greaterThan(local,vec2(1.))))continue;
    vec2 uv=(region.xy+clamp(local*region.zw,vec2(.5),region.zw-.5))/sheetPixels;
    vec3 outside=texture2D(streetAtlas,uv).rgb;
    float edge=min(min(local.x,1.-local.x),min(local.y,1.-local.y));
    // Let the opposite shop develop in the glass with its own wall.
    value=mix(sky,outside*(1.-.776*night),mapped*smoothstep(0.,.048,edge));
    distance=t;
  }
  return value;
}
`
