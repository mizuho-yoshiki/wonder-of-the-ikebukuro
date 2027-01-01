import { forkMedian, rikkyoAxis, rikkyoEdge, rikkyoStop } from './kanamePlan.ts'
import { westUV } from './shops/junctionSites.ts'
import type { Point } from './bounds.ts'

// Local metres along the centre of the straight section, positive to
// Kanamecho. The 'keep clear' tapers are between the opposing through
// lanes. Paint is already clipped to the current carriageways by the caller.
export function paintFork(ctx: CanvasRenderingContext2D) {
  const white = '#dadad0'
  function stroke(a: number, b: number, c: number, d: number, width = 0.146) {
    ctx.strokeStyle = white
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(a, b)
    ctx.lineTo(c, d)
    ctx.stroke()
  }
  function hatch(start: number, end: number, width: number) {
    const r = width / 2
    for (const d of [-r, r]) stroke(start, d, end, d)
    ctx.save()
    ctx.beginPath()
    ctx.rect(start, -r, end - start, width)
    ctx.clip()
    for (let x = start - 2; x < end + 2; x += 1.94) stroke(x, -r, x - 1.122, r, 0.371)
    ctx.restore()
  }
  function axis(a: Point, b: Point) {
    ctx.save()
    ctx.translate(...a)
    ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]))
    return Math.hypot(b[1] - a[1], b[0] - a[0])
  }
  // The central island flares out into diagonal stripes. The eastern
  // stop bar is independent of the pedestrian crossings at this fork.
  const run = axis(...forkMedian)
  stroke(0, 0, 8.7, 0)
  for (const d of [-1, 1]) {
    stroke(8.7, 0, 15.6, d * 0.81)
    stroke(0, d * 7.26, run, d * 7.78)
    ctx.setLineDash([2.96, 3.52])
    stroke(0, d * 3.25, run, d * 3.98)
    ctx.setLineDash([])
  }
  hatch(15.6, run, 1.62)
  stroke(run, -0.87, run, -7.72, 0.359)
  ctx.restore()
  const w = axis([-190.326, -190.63], [-284, -218])
  hatch(0.76, 14.24, 1.196)
  for (const d of [-1, 1]) {
    stroke(14.24, d * 0.598, 18, 0)
    ctx.setLineDash([3.08, 4.26])
    stroke(0.72, d * 3.48, w, d * 3.48)
    ctx.setLineDash([])
    stroke(0.72, d * 6.42, w, d * 6.65)
  }
  stroke(18, 0, w, 0)
  ctx.restore()
  // An interrupted hatched line is visible in the ramen shop's night photo.
  axis([-163.122, -182.75], [-184.814, -189.777])
  hatch(0.371, 20.2, 1.143)
  ctx.restore()
  // Single-lane carriageways. Petrol grey gutter outside the white
  // shoulder, without striping the raised alley in front of Sato.
  axis(...rikkyoAxis)
  stroke(rikkyoStop, -rikkyoEdge, rikkyoStop, rikkyoEdge, 0.366)
  for (const d of [-1, 1]) {
    stroke(rikkyoStop, d * rikkyoEdge, 68, d * rikkyoEdge, 0.124)
  }
  ctx.restore()
  stroke(-159.788, -164.29, -160.45, -142.878, 0.123)
  stroke(-163.992, -164.31, -164.969, -140.83, 0.129)
  stroke(-133.751, -190.78, -131.872, -211.87, 0.146)
  stroke(-129.49, -190.78, -127.522, -211.76, 0.146)
}

// Three different courses, in world metres, all shaded by the district
// aggregate, wetness and joint model. No additional canvas or geometry.
export const forkSetts = `
   // Check the original pavement mask, never the interlocking colour
   // already mixed in by the five-way corner. The warmer private strip
   // otherwise loses its large slabs at the edge of PLATEAU's sidewalk.
   // Include the outline between adjacent road polygons (#bab7ad,
   // R-B ~.073 in linear space). Tactile tiles start above .40.
   bool forkWalk=mapped.a>.84 && mapped.r-mapped.b<.10;
   float facadeSeam=0.;
   if(pt.x< -103. && pt.y< -144. && forkWalk){
     vec2 ash=mat2(.96543,-.26067,.26067,.96543)*(pt-vec2(-148.76,-186.99));
     vec2 campus=mat2(.92784,.373,-.373,.92784)*(pt-vec2(-186.2,-169.52));
     if(pt.x< -129. && ash.y<.296){
       // Random small cool grey and charcoal cubes at C1b and Kaneko.
       // The stone headers are continuous across the block, not at each door.
       vec2 sq=ash*7.86;
       grid=sq;
       float row=mod(floor(sq.y),3.);
       grid.x+=.5*row;
       float stripe=step(.84,fract(ash.x*.342));
       float light=fract(dot(floor(grid),vec2(.379243,.727327)));
       paving=mix(vec3(.166,.166,.168),vec3(.37,.387,.403),.37+.51*light+.11*stripe);
       if(row==0.)paving*=.89;
       if(ash.y>-.26)paving=vec3(.344,.335,.327);
       setts=.86;
     }else if(pt.x< -167.4 && campus.y> -4.56){
       // The college street has been re-paved as one narrow lane. Warm
       // elongated pavers and a darker header beside the rain garden.
       grid=campus*vec2(4.32,8.64);
       grid.x+=.5*mod(floor(grid.y),2.);
       paving=mix(vec3(.27,.211,.184),vec3(.364,.319,.271),.5+.31*step(.33,mod(campus.y+1.06,1.62)));
       setts=.77;
     }else if(pt.x> -159.91 && pt.y> -172.7 && pt.y>.273*(pt.x+127.29)-164.56){
       // The tower has silver slabs between two lines of trees. The ribs
       // along the long side follow the curtain wall, including at the return.
       vec2 u=mat2(.9647,-.26335,.26335,.9647)*(pt-vec2(-151.83,-162.51));
       grid=u*vec2(1.31,1.967);
       float gutter=1.-smoothstep(.024,.041+aa,abs(u.y+1.317));
       paving=mix(vec3(.405,.41,.414),vec3(.484,.478,.471),step(-1.32,u.y));
       paving*=1.-.31*gutter;
       setts=.11;
       facadeSeam=1.;
     }
   }
   // At the west return the stone course follows the lobby, and the
   // driveway gets a separate drop kerb. The lane is not parallel to it.
   if(pt.x< -151. && pt.x> -161. && pt.y> -166. && pt.y< -133. && forkWalk) {
     vec2 westSlab=${westUV('pt')};
     if(westSlab.x>0. && westSlab.y<0.) {
       grid=westSlab*vec2(1.46,1.74);
       grid.y+=.5*mod(floor(grid.x),2.);
       setts=.06;
       facadeSeam=1.;
       paving=vec3(.485,.469,.457);
       if(westSlab.x>21.28 && westSlab.x<27.95) {
         grid=westSlab*vec2(.724,1.198);
         paving=vec3(.299,.292,.281);
         facadeSeam=0.;
       }
     }
   }
`

// 逢鳥, only the descending part beyond the landing. PLATEAU clockwise
// edge 0, matching frame(1) in kaname_rikkyo. The street stays solid.
export const aitoriCut = `
  if(pt.x< -184.8 && pt.x> -188. && pt.y> -157.6 && pt.y< -152.8) {
    vec2 s=mat2(-.925436,.378884,.378884,.925436)*(pt-vec2(-186.66337,-157.46361));
    if(s.x>0. && s.x<1.251 && s.y>0. && s.y<4.37) discard;
  }
`
