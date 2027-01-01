import { towerCoord, belowTower, annexCut, officeCut } from './shops/junctionSites.ts'
import { terrain } from './terrain.ts'
import { reflectedView, ReflectionCadence, waterUV } from './pavementWater.ts'
import { beds as parkBeds, boards as parkBoards } from './parkBoundary.ts'
import {
  alleyHours,
  forkHours,
  galleryLight,
  junctionHours,
  junctionPools,
  paintJunction,
  poolFragment,
} from './junctionPaint.ts'
import { hopePaving } from './owlSites.ts'
import { avenueCut } from './avenuePlan.ts'
import { junctionCut, hoods } from './junctionAccess.ts'
import { arcadeCut } from './arcadeSteps.ts'
import { booth } from './square.ts'
import { parkZ, plazaOutline, plazaBands } from './pavingPlan'
import { paintParkCrossing, paintRotary } from './roadPaint'
import {
  bays,
  beds,
  facade,
  west,
  theatreCrossing,
  stationOffset,
  garage,
  entrance,
  gateYaw,
  stair,
  exits,
  foot,
  subway,
} from './west'
import { drainD, taxiKerb } from './taxiSurface.ts'
import { crossings } from './traffic/network'
import { crosswalks } from './crosswalks.ts'
import { stripeFragment, sharpZebra } from './junctionStripes.ts'
import { forkSetts, aitoriCut } from './kanameSurface.ts'
import { accessCovers, plazaTile, refugeTiles, tactile } from './tactile.ts'
import { lobby } from './atriumLayout.ts'
import { angle, hall, well } from './district'
import { courtCentre, pitch, pier, pierInset, sideCovers } from './theatreCourt'
import { elevation } from './pavement'
import * as T from 'three'
import type { World } from './world'

function surface(
  roads: { p: number[][]; type: string }[],
  marks: ReturnType<typeof crosswalks>,
  local = false,
) {
  const c = document.createElement('canvas')
  c.width = local ? 2048 : 2688
  c.height = local ? 1024 : 2304
  const p = c.getContext('2d')!
  if (local) {
    // A second, tightly cropped map resolves the painted characters and kerbs
    // without quadrupling the resolution of the entire district.
    p.scale(25.6, 25.6)
    p.translate(28, -12)
    p.rotate(gateYaw)
    p.translate(-115.08, 107.31)
  } else {
    p.translate(1584, 1712)
    p.scale(7.5, 7.5)
  }
  const path = (pts: number[][]) => {
    p.beginPath()
    for (const [x, z] of pts) p.lineTo(x, z)
  }
  const stroke = (pts: number[][], w: number, color: string) => {
    path(pts)
    p.lineWidth = w
    p.strokeStyle = color
    p.stroke()
  }
  p.fillStyle = '#a19f9b'
  p.fillRect(-225, -257, 395, 370)
  const arc = (r: number, w: number, color: string) => {
    p.beginPath()
    p.arc(0, 0, r, 0, Math.PI * 2)
    p.lineWidth = w
    p.strokeStyle = color
    p.stroke()
  }
  arc(18.8, 35, '#a09e9b')
  arc(9.2, 17.1, '#c1bdb6')
  arc(16.95, 0.31, '#656364')
  arc(17.32, 0.09, '#82817d')
  for (let i = 0; i < 6; i++) {
    const a = ((i - 0.377) * Math.PI) / 3
    stroke(
      [
        [0, 0],
        [Math.cos(a) * 18.5, Math.sin(a) * 18.5],
      ],
      0.39,
      '#777576',
    )
  }
  arc(8.45, 0.17, '#777676')
  function roadBed() {
    for (const a of roads) {
      path(a.p)
      p.closePath()
      const veh = a.type.startsWith('車')
      p.fillStyle = veh ? '#4b4d51' : '#888788'
      p.fill()
      if (!veh) {
        p.lineWidth = 0.29
        p.strokeStyle = '#bab7ad'
        p.stroke()
      }
    }
  }
  roadBed()
  // Brick bands finish at the rounded eastern corner of the north walk.
  if (!local) {
    p.save()
    path([
      [-21, -71.63],
      [6.1, -72],
      [10.09, -71.28],
      [20.4, -71.35],
      [21.16, -70.86],
      [30.91, -71.09],
      [35.36, -75.54],
      [37.7, -73.4],
      [33.75, -68.68],
      [32.56, -67.5],
      [31.76, -67.35],
      [22.07, -66.97],
      [-21, -67.38],
    ])
    p.closePath()
    p.clip()
    p.fillStyle = '#96928d'
    p.fill()
    for (let j = -5; j < 11; j++) {
      const x = j * 4.08 + 2.1
      stroke(
        [
          [x, -76],
          [x - 0.06, -66],
        ],
        0.12,
        '#756b65',
      )
    }
    stroke(
      [
        [-21, -68.31],
        [8, -68.05],
        [22, -67.93],
        [32, -68.24],
        [37.67, -74.99],
      ],
      0.23,
      '#766d67',
    )
    p.restore()
  }
  // The aerial shows a grey rectangular apron with dark margins abutting
  // a paler, smaller field of setts at the station. Stop at the actual kerb.
  if (!local) {
    for (const bed of parkBeds) {
      const border = bed.map((l) => l[0]).concat(bed.map((l) => l[1]).reverse())
      path(border)
      p.closePath()
      p.lineJoin = 'round'
      for (const [width, col] of [
        [1.43, '#32282112'],
        [0.78, '#231f1c25'],
        [0.27, '#211b1844'],
      ] as const) {
        p.strokeStyle = col
        p.lineWidth = width
        p.stroke()
      }
      p.fillStyle = '#3a362b'
      p.fill()
    }
    for (const { x, z, yaw, width } of Object.values(parkBoards)) {
      const dx = (Math.cos(yaw) * width) / 2,
        dz = (-Math.sin(yaw) * width) / 2
      stroke(
        [
          [x - dx, z - dz],
          [x + dx, z + dz],
        ],
        0.79,
        '#1b17184d',
      )
    }
    // The east approach has two narrow dark edging strips and two rows
    // of larger pavers. Follow the crossing instead of world axes.
    const line = [
      [-40, -35.9],
      [15.76, -35.9],
      [21.57, -37.44],
      [25.44, -40.61],
    ]
    stroke(line, 1.64, '#ada397')
    stroke(
      [
        [-40, -35.06],
        [15.89, -35.06],
        [21.87, -36.66],
        [26.19, -40.21],
      ],
      0.11,
      '#726e66',
    )
    stroke(
      [
        [-40, -36.74],
        [15.62, -36.74],
        [21.27, -38.24],
        [24.84, -41.15],
      ],
      0.11,
      '#726e66',
    )
    stroke(
      [
        [28.33, -30.36],
        [28.47, -13.84],
        [28.62, -10.75],
      ],
      0.15,
      '#6b6964',
    )
    stroke(
      [
        [21.35, 17.23],
        [24.17, 19.37],
        [23.2, 23.81],
        [23.26, 28.42],
        [16.09, 28.79],
      ],
      0.12,
      '#564e49',
    )
    stroke(
      [
        [15.09, 28.76],
        [12.07, 23.97],
      ],
      0.22,
      '#65534b',
    )
  }
  // The darker granite under the park guide follows the round corner of
  // the bus loop. Mark it in the existing slab's unused alpha channel.
  p.save()
  path([
    [19, -40.36],
    [24, -42.11],
    [27.55, -44.54],
    [28.9, -45.6],
    [29.54, -45.56],
    [30.02, -45.03],
    [30.31, -44.51],
    [30.52, -42.15],
    [28.55, -42.12],
    [26.3, -40.78],
    [24.6, -40.1],
    [21, -39.38],
  ])
  p.closePath()
  p.fillStyle = '#656569'
  p.fill()
  p.globalCompositeOperation = 'destination-out'
  p.globalAlpha = 0.5
  p.fill()
  p.restore()
  // Junctions, street edge paint, stop bars, zebra crossings.
  const white = '#d3d3cc'
  // Carry the painted margins and divider through to the bend of the loop.
  for (const z of [-57.49, -54.34, -51.16])
    stroke(
      [
        [-20.31, z - 0.11],
        [18.14, z + 0.41],
      ],
      0.147,
      white,
    )
  // The only opening in the loop markings is by the theatre.
  const [[theatreX]] = theatreCrossing
  for (const [z, step, end, width] of [
    [-49.7, 8, 27, 0.16],
    [-65, 9, 24, 0.14],
  ]) {
    for (let x = -60; x < end; x += step) {
      if (x < theatreX + 3.5 && x + 3.8 > theatreX - 3.5) continue
      stroke(
        [
          [x, z],
          [x + 3.8, z],
        ],
        width,
        white,
      )
    }
  }
  stroke(
    [
      [-58, -42.32],
      [-50.45, -41.73],
      [-34.86, -41.6],
    ],
    0.15,
    white,
  )
  stroke(
    [
      [-27.54, -41.54],
      [12.4, -41.1],
      [16.54, -41.17],
      [19.38, -41.63],
    ],
    0.15,
    white,
  )
  stroke(
    [
      [31.46, parkZ + 3.5],
      [31.84, -26],
      [32.2, 5],
      [31.7, 11],
      [29.52, 21.58],
    ],
    0.12,
    white,
  )
  stroke(
    [
      [-31, 31.1],
      [21, 30.6],
    ],
    0.12,
    white,
  )
  // Lane paint on the newly mapped north-east approach.
  p.setLineDash([3.5, 4.4])
  stroke(
    [
      [39, -68],
      [41.82, -74.57],
    ],
    0.155,
    white,
  )
  stroke(
    [
      [46.44, -80.1],
      [49, -83],
      [60, -91],
      [61.78, -93.6],
    ],
    0.155,
    white,
  )
  stroke(
    [
      [66.24, -99.92],
      [68.42, -101],
      [76.62, -120],
      [86.11, -142],
      [93.15, -161],
    ],
    0.155,
    white,
  )
  p.setLineDash([])
  for (const sign of [-1, 1])
    stroke(
      [
        [68.42 + sign * 3.48, -101],
        [76.62 + sign * 3.48, -120],
        [86.11 + sign * 3.48, -142],
        [93.15 + sign * 3.48, -161],
      ],
      0.13,
      white,
    )
  // The hotel approach shows faded red inlays in the grey paving.
  // Trace the PLATEAU return so the pattern stops at the curved kerb.
  if (!local) {
    p.save()
    path([
      [28.74, 42.89],
      [26.77, 48.7],
      [26.71, 49.64],
      [26.88, 51.21],
      [27.56, 52.83],
      [28.56, 54.17],
      [30.24, 55.38],
      [31.87, 55.99],
      [33.36, 56.13],
      [42.92, 54.71],
      [42.67, 52.65],
      [39.13, 49.48],
      [38.06, 30.85],
      [31.32, 34.34],
    ])
    p.closePath()
    p.clip()
    p.fillStyle = '#9c9590'
    p.fill()
    p.translate(34.38, 49.96)
    p.rotate(0.39)
    for (let i = -6; i <= 6; i++) {
      stroke(
        [
          [-22, 4 * i + 1.83],
          [22, 4 * i + 1.83],
        ],
        0.22,
        '#926f62',
      )
      stroke(
        [
          [4 * i + 2, -22],
          [4 * i + 2, 22],
        ],
        0.22,
        '#926f62',
      )
    }
    p.restore()
  }
  if (!local) paintJunction(p, roads)
  paintRotary(p)
  paintParkCrossing(p)
  for (const { i, x, z, angle, width, depth } of marks) {
    if (sharpZebra(i)) continue
    p.save()
    p.translate(x, z)
    p.rotate(angle)
    p.fillStyle = white
    p.fillRect(-width / 2, -depth / 2, width, depth)
    p.restore()
  }
  // Clip the paving courses to the curved kerb. Both canvases share this
  // pass so the red bands meet without offsets where the detail map fades.
  p.save()
  path(plazaOutline.map(([u, d]) => west(u, d)))
  p.closePath()
  p.clip()
  p.fillStyle = '#bbb2a4'
  p.fill()
  for (const [x, d, u, z, width] of plazaBands) {
    stroke([west(x, d), west(u, z)], width + 0.085, '#9b8475')
    stroke([west(x, d), west(u, z)], width, '#9e7061')
  }
  // Flush stones along the two dropped kerbs, cut to the same outline.
  for (const edge of [plazaOutline.slice(9, 11), plazaOutline.slice(13, 16)]) {
    const line = edge.map(([u, d]) => west(u, d))
    stroke(line, 0.62, '#938679')
    stroke(line, 0.55, '#ccc0aa')
  }
  p.restore()
  // Flush courses at the Hope Center, visible beneath the raised guides.
  for (const { path: line, width } of hopePaving) {
    stroke(line, width + 0.054, '#776055')
    stroke(line, width, '#94685a')
  }
  for (const { x, z, rows } of refugeTiles) {
    p.fillStyle = '#d2b773'
    const h = rows === 7 ? 0.64 : 0.32
    p.fillRect(x - 0.275, z - h / 2, 0.55, h)
  }
  for (const line of tactile) {
    // Weathered buff tiles in the square, more saturated courses in the park.
    stroke(line, 0.36, plazaTile(...line[0]) ? '#ddc999' : '#d2b773')
  }
  for (const [x, z] of accessCovers) {
    p.fillStyle = '#494744'
    p.beginPath()
    p.arc(x, z, 0.349, 0, 7)
    p.fill()
  }
  // Multi-scale staining and contact darkening. No baked direction of light.
  for (const [x, z, r] of [
    [-11, 16, 10],
    [20, 0, 9],
    [-41, -12, 6],
    [-7, 24, 8],
    [-12, -21, 4],
    [14, -21, 3],
  ]) {
    const g = p.createRadialGradient(x, z, 0, x, z, r)
    g.addColorStop(0, '#110f105e')
    g.addColorStop(1, '#110f1000')
    p.fillStyle = g
    p.fillRect(x - r, z - r, r * 2, r * 2)
  }
  // Paint and stop lines have the same asphalt substrate as the road.
  // Preserve their RGB and mask slab joints on the carriageway.
  if (!local) {
    function asphalt() {
      p.save()
      p.globalCompositeOperation = 'destination-out'
      p.globalAlpha = 0.73
      p.fillStyle = '#000'
      for (const a of roads)
        if (a.type.startsWith('車')) {
          path(a.p)
          p.closePath()
          p.fill()
        }
      p.restore()
    }
    asphalt()
    // The playable streets retain their full pitch. Reuse the outer
    // margins for the two long sight lines beyond the walking boundary.
    // Piecewise linear remaps meet at exact pixel boundaries (42,92).
    for (const [west, north] of [
      [true, false],
      [false, true],
      [true, true],
    ]) {
      p.save()
      p.beginPath()
      p.rect(west ? -225 : -205.6, north ? -257 : -216, west ? 19.4 : 380, north ? 41 : 326)
      p.clip()
      p.translate(-205.6, -216)
      p.scale(west ? 0.07 : 1, north ? 0.18 : 1)
      p.translate(205.6, 216)
      p.fillStyle = '#a19f9b'
      p.fillRect(-320, -300, 510, 410)
      roadBed()
      paintJunction(p, roads)
      asphalt()
      p.restore()
    }
  } else {
    // Encode the surveyed outline in the unused alpha of the detail map.
    // The red taxi lane has similar RGB to brick, but is painted asphalt.
    p.save()
    p.globalCompositeOperation = 'destination-out'
    p.globalAlpha = 0.5
    p.fillStyle = '#000'
    path(plazaOutline.map(([u, d]) => west(u, d)))
    p.closePath()
    p.fill()
    p.restore()
  }
  const t = new T.CanvasTexture(c)
  t.flipY = false
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function noise() {
  let s = 436
  const pixels = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < pixels.length; i++) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0
    pixels[i] = s >>> 24
  }
  const t = new T.DataTexture(pixels, 256, 256)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipMapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}
export function ground(w: World, city: any, shelter: T.DataTexture) {
  const rt = new T.WebGLRenderTarget(w.mobile ? 416 : 768, w.mobile ? 320 : 512)
  const mirror = new T.PerspectiveCamera()
  const m = new T.MeshPhongMaterial({ shininess: 12, specular: 0x101116 })
  const marks = crosswalks(city.roads, crossings)
  const uni = {
    flow: { value: 0 },
    laneLights: { value: new T.Vector3() },
    parkLights: { value: new T.Vector3() },
    gosaro: { value: junctionPools() },
    junctionHours: { value: new T.Vector4() },
    alleyHours: { value: new T.Vector4() },
    forkHours: { value: new T.Vector4() },
    northHours: { value: new T.Vector2() },
    galleryHour: { value: 0 },
    eastLights: { value: new T.Vector3() },
    lanes: { value: surface(city.roads, marks, true) },
    slab: { value: surface(city.roads, marks) },
    grain: { value: noise() },
    shelter: { value: shelter },
    shops: { value: new T.Vector3() },
    fall: { value: 0 },
    level: { value: 0 },
    refMap: { value: rt.texture },
    proj: { value: new T.Matrix4() },
    t: { value: 0 },
    night: { value: 0 },
    rain: { value: 0 },
  }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni)
    s.vertexShader =
      'varying vec3 plaza;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nplaza=(modelMatrix*vec4(transformed,1.)).xyz;',
      )
    s.fragmentShader =
      `varying vec3 plaza; uniform sampler2D slab,lanes,grain,refMap,shelter,gosaro; uniform vec4 junctionHours,alleyHours,forkHours; uniform vec2 northHours; uniform float galleryHour; uniform mat4 proj;uniform float t,night,rain,flow,fall,level;uniform vec3 shops,laneLights,parkLights,eastLights;\n` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
   vec2 pt=plaza.xz;
   ${arcadeCut}
   ${junctionCut}
   ${annexCut}
   ${officeCut}
   ${aitoriCut}
   ${avenueCut}
   if(pt.x>74. && pt.y< -44.) {
      vec2 sf=pt-vec2(115.08,-107.31);
      vec2 axis=vec2(${Math.cos(gateYaw)},${-Math.sin(gateYaw)});
      float u=dot(sf,axis)-${stationOffset}, d=dot(sf,vec2(-axis.y,axis.x));
      if(abs(u-${booth.u})<1.483 && abs(d-${exits[1][1]})<1.52)discard;
      float a=u-${entrance.u},b=d-(${entrance.d});
      if(b<${stair.lip.toFixed(2)} && b>${subway.end} && 
         (b<${foot} ? a>${subway.left} && a<${subway.right}:a>${stair.left} && a<${stair.right})) discard;
      ${exits.map(([u, d]) => 'if(abs(u - (' + u.toFixed(2) + '))<3.78 && abs(d-' + d.toFixed(2) + ')<1.432) discard;').join('\n')}
   }
   if(distance(pt,vec2(${well[0]},${well[1]}))<${(lobby.radius + 0.03).toFixed(3)}) discard;
   vec2 roadUV=pt+max(vec2(-205.6,-216.)-pt,vec2(0.))*vec2(.93,.82);
   vec4 mapped=texture2D(slab,(roadUV*7.5+vec2(1584.,1712.))/vec2(2688.,2304.));
   vec3 paving=mapped.rgb;
   vec2 grid=mat2(.794,-.608,.608,.794)*pt*vec2(4.,3.8);
   // Plaza details from the JSCE overhead view and the ward's 019 / 027.
   // Derive antialiasing before the radial seam or the change in brick bond.
   float radial=length(pt);
   vec2 deriv=fwidth(pt);
   float aa=clamp(max(deriv.x,deriv.y),.002,.185);
   if(radial<31. && mapped.a>.86){
     if(radial<17.42 && radial>3.2){
       float angle=atan(pt.y,pt.x)/6.2831853+.5;
       float course=floor(radial*4.);
       float count=12.*floor((course+.5)*.53);
       grid=vec2(angle*count+mod(course,2.)*.5,radial*4.);
       float ringCut=1.-smoothstep(.135,.148+aa,abs(radial-16.95));
       paving=mix(paving,vec3(.076,.074,.082),ringCut*.97);
     }else if(radial>17.42){
       grid=mat2(.794,-.608,.608,.794)*pt*vec2(7.55,5.48);
       grid.x+=.5*mod(floor(grid.y),2.);
     }
   }
   if(pt.x> -43. && pt.x<30. && pt.y< -30.27 && pt.y> -39.9 && mapped.a>.86){
      grid=pt*vec2(2.61,2.52);
      if(pt.y> -34.)grid=pt*vec2(7.6,5.6);
   }
   // Rectangular grey paving along Metropolitan-dori, as seen in the
   // hotel walking guide. Keep the road and yellow strip free of seams.
   if(pt.x>35.9 && pt.x<44. && pt.y> -56. && pt.y< -20. && mapped.a>.86){
      grid=mat2(1.,-.028,.028,1.)*pt*vec2(4.96,8.1);
      grid.x+=.5*mod(floor(grid.y),2.);
      if(paving.r-paving.b<.10)paving*=vec3(.87,.91,.96);
   }
   // Flush inlays, not meshes above the ground. Both stones receive
   // the same rain reflection, except under the cantilever.
   vec2 toCorner = pt-vec2(${hall(0, 0)});
   vec2 theatre = mat2(-${Math.cos(angle)},-${Math.sin(angle)},${Math.sin(angle)},-${Math.cos(angle)}) * toCorner;
   float along=max(theatre.x,theatre.y), recess=min(theatre.x,theatre.y);
   float porch=smoothstep(-.82,.50,recess)*(1.-smoothstep(41.4,41.62,along));
   vec2 delta=theatre-vec2(${courtCentre});
   float distanceToHub=length(delta);
   if(distanceToHub<16.6){
     float ring=abs(mod(distanceToHub+${pitch / 2},${pitch})-${pitch / 2});
     float ringAA=min(.6,max(deriv.x,deriv.y)*.49);
     float band=1.-smoothstep(.344-ringAA,.354+ringAA,ring);
     float ink=1.-smoothstep(.005,.021+aa,abs(ring-.349));
     float grout=1.-smoothstep(.01,.026+aa,abs(fract(distanceToHub*2.47678)-.5));
     float sweep=atan(delta.y,delta.x)/6.2831853+.5;
     float count=12.*max(1.,floor((distanceToHub+.4)/1.42));
     grid=vec2(count*sweep, distanceToHub*(8./${pitch}));
     paving=mix(vec3(.557,.514,.464),vec3(.156,.164,.177),band)*(1.-.43*ink*(1.-smoothstep(.03,.14,aa))-.075*(1.-smoothstep(.025,.13,aa))*grout);
   } else if(recess> -4. && along>0. && along<41.5) grid=theatre*vec2(2.4,2.4);
   // The small square setts share the anti-aliased joints and rain detail.
   if(mapped.a<.75) grid=mat2(.821,.571,-.571,.821)*pt*8.6;
   // East service lane. Follow the PLATEAU kerb, with an inset brick
   // footway and a painted line on the far side that jogs at the doors.
   if(theatre.x>38. && theatre.x<71.3 && theatre.y< -19.0 && theatre.y> -27.15) {
     float u=theatre.x, v=theatre.y;
     float k=-21.35+.0133*(u-45.1);
     if(v>=k && v<k+2.13){
       grid=vec2(u*5.2,(v-k)*10.);
       grid.x+=.5*mod(floor(grid.y),2.);
       paving=vec3(.32,.233,.192);
       if(v<k+.225||v>k+1.89) {
         grid=vec2(u*1.64,(v-k)*4.55);
         paving=vec3(.444,.425,.403);
       } else if(abs(fract(u/7.)-.5)<.023 && v-k<1.75) paving=vec3(.53,.50,.44);
     } else if (v<k) {
       float stripe=abs(v-(-26.55+.91*smoothstep(42.,44.,u)+.013*(u-38.)));
       float paint=1.-smoothstep(.045,.09+min(aa,.15),stripe);
       paving=mix(paving,vec3(.88,.861,.79),paint);
     }
   }
   // C7 and the north corners use small, mottled interlocking stones.
   // Preserve tactile paint, roads and the large flagstones at the lips.
   float setts=0.;
   if(pt.x< -12. && pt.y< -106. && mapped.a>.84 && paving.r-paving.b<.073){
     setts=1.-smoothstep(-137.,-107.,pt.y);
     vec2 blocks=pt.y< -172.?mat2(.96,.28,-.28,.96)*pt:mat2(.96,-.28,.28,.96)*pt;
     vec2 base=blocks*vec2(6.61,6.99);
     vec2 notch=sin(6.2831853*base.yx)*.105;
     grid=base+notch;
     paving=mix(paving,vec3(.362,.321,.271),setts*.75);
     if(pt.x< -80. && pt.x> -101.4 && pt.y< -173.) paving=mix(paving,vec3(.342,.369,.369),.92);
     if(pt.x< -106. && pt.y< -176.){
       // Small ashlar courses run parallel to the hotel entrance. The
       // pale inlay turns perpendicular to the chamfered salon window.
       vec2 salonOrigin=pt-vec2(-123.58,-186.78);
       vec2 salon=vec2(dot(salonOrigin,vec2(.5095,.8604)), dot(salonOrigin,vec2(-.8604,.5095)));
       if(salon.y>0.&&salon.y<6.6&&abs(salon.x)<2.083){
          float border=1.-smoothstep(.29,.303+aa,abs(salon.x));
          paving=mix(vec3(.298,.288,.284),vec3(.50,.394,.331),border);
          grid=salon*vec2(6.72,3.34);
       }else{
          grid=mat2(.962,-.273,.273,.962)*salonOrigin*vec2(4.37,6.15);
          paving=mix(paving,vec3(.286,.289,.294),.78);
       }
     }
   }
   if(pt.x< -12. && pt.y< -50. && mapped.a>.84 && paving.r-paving.b<.073){
     ${hoods
       .map(
         ({ x, z, c, s, width }) => `{
       vec2 n=vec2(${s.toFixed(6)},${c.toFixed(6)}),d=pt-vec2(${x.toFixed(4)},${z.toFixed(4)});
       vec2 lip=vec2(dot(d,vec2(n.y,-n.x)),dot(n,d));
       if(abs(lip.x)<${(width * 0.5).toFixed(3)} && lip.y>0. && lip.y<1.52){
          setts=0.; grid=(lip+vec2(0.,.007))*vec2(2.24,2.);
          paving=mix(paving,vec3(.346,.368,.359),.65);
       }
     }`,
       )
       .join('\n')}
   }
   // The apron is a raised continuation of the pavement across the
   // driveway. Keep the car mask intact for traffic and guide markers.
   float alleyApron=0.;
   if(pt.x< -75.44 && pt.x> -80.52 && pt.y< -182.98 && pt.y> -189.26){
     vec2 q=pt-vec2(-79.59,-188.05);
     float inset=q.x+.108*q.y;
     float width=4.09+.108*q.y-.013*(q.y+1.14);
     vec2 lip=vec2(inset,q.y+.278729*q.x);
     if(lip.x>0. && lip.x<width && lip.y>=0. && lip.y<4.86){
       // A two-cell stretcher alternates orientation every other
       // diagonal. Both halves share the same joint and stone colour.
       vec2 cell=mat2(.707107,.707107,-.707107,.707107)*q/.103;
       vec2 block=floor(cell);
       float course=mod(block.x+block.y,4.);
       vec2 run=course<2.?vec2(1.,0.):vec2(0.,1.);
       vec2 shift=run*mod(course,2.);
       grid=block-shift+(fract(cell)+shift)/(1.+run);
       setts=1.;
       alleyApron=1.;
       vec2 field=abs(lip-vec2(width*.5,2.37));
       float grey=1.-smoothstep(-aa,aa,max(field.x-1.22,field.y-1.34));
       paving=mix(vec3(.348,.189,.161),vec3(.213,.218,.229),grey);
     }
   }
   // Interlocking paving from the Cotti corner to the mouth beside I.TOWER.
   // The inspection covers use the same metre grid as the near façades.
   float laneDrain=0.;
   if(pt.x>32.43 && pt.x<66.19 && pt.y> -159.76 && pt.y< -115.27){
     float northEdge=-159.48-.03975*(pt.x-33.38);
     float westEdge=32.52-.007*(pt.y+149.);
     // Follow the new diagonal of the Oura shopfront, up to its west jamb.
     float lip=pt.y< -137.815 ? 40.524 : clamp(42.435-(pt.y+137.815)*1.446,40.233,42.435);
     bool arm=pt.x>40.43 && pt.y> -143.47 && pt.y< -137.76;
     if(pt.x>westEdge && pt.y>northEdge && (arm||pt.x<=lip) && paving.r-paving.b<.29) {
       vec2 p=pt-vec2(33.43,-143.52);
       // Two adjoining sections of traf_98385a9 / traf_a0cfa17 and the
       // transverse arm traf_09d760f. Kerb slots stop before the junction.
       float left=p.x+.003*p.y;
       float right=pt.y< -143.46 ? 39.56-.007*(pt.y+143.46)-pt.x :
                    (pt.y> -136.74 ? 38.25-pt.x : 1.);
       float kerb=min(left,right);
       vec2 q=p;
       if(pt.x>40.03 && pt.y> -143.47 && pt.y< -136.18){
         q=p.yx;
         float north=pt.y+142.19+.00315*(pt.x-40.98);
         float south=-138.47+.00335*(pt.x-41.12)-pt.y;
         kerb=pt.x>41.19 ? min(north,south) : 1.;
       }
       vec2 bond=q*vec2(5.,10.);
       bond.x+=.5*mod(floor(bond.y),2.);
       float luma=fract(dot(floor(bond),vec2(.415413,.27363)));
       float inset=1.-smoothstep(.075,.106+aa,abs(mod(q.x+.31,1.24)-.62));
       paving=mix(vec3(.195,.191,.182),vec3(.318,.303,.269),.27+.41*luma+.21*inset);
       if(kerb<.22){
         bond=q*vec2(9.,5.);
         paving=kerb<0.?vec3(.252,.247,.234):vec3(.167,.166,.154);
       }
       laneDrain=1.-smoothstep(.032,.049+aa*.24,abs(kerb-.122));
       float slit=(1.-smoothstep(.18,.39,abs(fract(q.y*24.)-.5)))*(1.-smoothstep(.009,.045,aa));
       paving*=1.-laneDrain*(.35+.39*slit);
       grid=bond;
       setts=.72;
       alleyApron=1.;
     }
   }
   ${forkSetts}
   if(pt.x< -84. && pt.y< -109. && pt.y> -164.){
     vec2 apr=${towerCoord('pt')};
     if(${belowTower}){
        setts=0.;
        grid=(apr-vec2(14.416,0.))*vec2(1.045,1.644737);
        paving=vec3(.493,.471,.44);
     }
   }
   float detail=1.-smoothstep(.095,.66,aa*mix(4.,6.4,step(17.42,radial)*step(radial,31.)));
   vec2 edge=abs(fract(grid)-.5);
   float joint=(1.-smoothstep(.465,.5,max(edge.x,edge.y)));
   // Thin joints in the office flags have a physical width.
   // Soften them with distance instead of scaling with the stone.
   if(facadeSeam>.5) {
      float width=max(.005,aa*.91);
      joint=1.-(1.-smoothstep(.0,width,.5-max(edge.x,edge.y)))*min(.74,.010/width);
   }
   vec4 fine=texture2D(grain,pt*.426);
   vec4 med=texture2D(grain,pt*.048);
   vec4 large=texture2D(grain,pt*.0029);
   vec4 stone=texture2D(grain,(floor(grid)+.5)/256.);
   float gravel=.54+.42*fine.r+.28*med.g+.22*large.r;
   float road=smoothstep(.073,.12,paving.r)*smoothstep(.30,.475,mapped.a);
   road=max(road,alleyApron)*(1.-smoothstep(.27,.38,paving.r-paving.b));
   float shade=1.+detail*road*((stone.r-.5)*(.248+.412*setts)-.52*(1.-joint));
   if(radial<32. && mapped.a>.86){
      shade*=.99+.115*(fine.b-.5)+.052*(med.g-.5);
      if(radial>18. && radial<22.8 && pt.y>10. && pt.x>0.) shade*=.96;
   }
   vec2 st=pt-vec2(115.08,-107.31);
   vec2 westAxis=vec2(${Math.cos(gateYaw)},${-Math.sin(gateYaw)});
   float ws=dot(st,vec2(-westAxis.y,westAxis.x));
   float us=dot(st,westAxis);
   vec2 stationPixel=max(vec2(.0001),fwidth(vec2(us,ws)));
   if(us>${garage.back} && us<${garage.lip} && abs(ws-${garage.d})<${garage.half}) discard;
   float taxiRoof=1.-smoothstep(-.21,.24,max(abs(ws-${bays[0].d})-1.53,abs(us-${bays[0].u})-4.68));
   float shadeEdge=1.-smoothstep(.1,.92,max(abs(ws-32.65)-3.23,abs(us+1.8)-13.46));
   vec2 region=(vec2(us,ws)-vec2(-28.,12.))/vec2(80.,40.);
   float crop=1.-smoothstep(.452,.495,max(abs(region.x-.5),abs(region.y-.5)));
   vec4 laneMap=texture2D(lanes,region);
   paving=mix(paving,laneMap.rgb,crop);
   bool onSquare=ws<12. ? mapped.a>.65 : laneMap.a<.75;
   if(ws>25.8&&ws<48.3&&us> -26.9&&us<50.5){
     shade=mix(shade,1.,crop);
     gravel*=.9+.15*med.r+.13*(fine.g-.5);
   }
   // Damp aggregate along the gutter and a worn strip below the door.
   float gutter=laneDrain;
   if(us>${taxiKerb[0].toFixed(3)} && us<${taxiKerb[2].toFixed(3)} && ws>25. && ws<29.){
     float offset=ws-mix(${drainD(taxiKerb[0]).toFixed(3)},${drainD(taxiKerb[2]).toFixed(3)},(us-${taxiKerb[0].toFixed(3)})/${(taxiKerb[2] - taxiKerb[0]).toFixed(3)});
     gutter=(1.-smoothstep(.17,.49,abs(offset)+.12*(med.r-.5)))*(1.-smoothstep(.19,.43,paving.r));
     float asphalt=1.-smoothstep(.126,.21,paving.r);
     gravel+=detail*asphalt*(fine.b-.5)*.39;
     shade*=1.-.28*gutter-.085*asphalt*(1.-smoothstep(.05,.35,abs(offset-1.49)));
   }
   float stationU=us-${stationOffset};
   float roof=(1.-smoothstep(2.02,2.54,ws))*step(-13.5,ws)*step(-19.95,stationU)*step(stationU,26.58);
   float stoneRoughness=0.;
   if(onSquare&&ws>1.02&&ws<31.58&&us> -19.9&&us<58.96&&paving.r>.20&&paving.r<.57){
     vec2 bond=vec2(us,ws)*vec2(4.92,9.12);
     bond.x+=.5*mod(floor(bond.y),2.);
     vec2 fw=stationPixel*vec2(4.92,9.12);
     vec2 joint=(1.-smoothstep(vec2(.009),.021+fw*.52,abs(fract(bond)-.5)))*(1.-smoothstep(vec2(.11),vec2(.92),fw));
     float brick=step(.076,paving.r-paving.g)*step(paving.r,.40);
     // Muted, coarse wash on the square. Preserve the relief of the buff
     // guidance strip even in the bright reflections near the gate.
     shade=mix(shade, .76+.17*large.r, .94);
     float sett=fract(dot(floor(bond),vec2(.383,.769)));
     shade*=1.+brick*(sett-.5)*.17*detail;
     shade*=1.-brick*(.29*max(joint.x,joint.y)+.048*sin(dot(floor(bond),vec2(2.63,4.82)))*detail);
     // Square stone joints meet the grid of half-brick courses.
     vec2 slab=(vec2(us,ws)-vec2(.31,2.12))/vec2(1.05167,1.032);
     vec2 px=stationPixel/vec2(1.05167,1.032);
     vec2 seam=(1.-smoothstep(vec2(.001),.005+.54*px,abs(fract(slab+.5)-.5)))*(1.-smoothstep(vec2(.025),vec2(.21),px));
     float aggregate=sin(dot(floor(slab),vec2(4.412,1.727)));
     shade*=(1.-(1.-brick)*(.24*max(seam.x,seam.y)+.029*aggregate));
     float grit=fract(fine.r*12.+med.g*5.);
     gravel+=detail*((fine.g-.5)*.27+(grit-.5)*.22*(1.-smoothstep(.003,.016,aa)));
     float recess=mix(max(seam.x,seam.y),max(joint.x,joint.y),brick);
     stoneRoughness=.36+.26*brick+.29*recess;
     stoneRoughness+=.17*(med.b-.5);
     if(ws<1.27&&ws>1.12&&stationU> -6.&&stationU<26.48){
       float slot=step(.32,fract(us*23.))*(1.-smoothstep(.009,.038,stationPixel.x));
       shade*=.61-.26*slot;
     }
   }
   shade*=(1.-.42*shadeEdge)*(1.-.33*taxiRoof);
   float bedDist=100.;
   ${beds.map(([x, d, l, w]) => 'bedDist=min(bedDist,max(abs(stationU-(' + x.toFixed(3) + '))-' + (l / 2).toFixed(3) + ',abs(ws-' + d.toFixed(3) + ')-' + (w / 2).toFixed(3) + '));').join('\n')}
   float forecourt=1.-smoothstep(.0,.68,bedDist);
   float canopy=(1.-smoothstep(1.4,1.87,abs(stationU-${booth.u})))*(1.-smoothstep(2.09,2.58,abs(ws-${(booth.d - 0.34).toFixed(3)})));
   ${exits.map(([u, d]) => 'canopy=max(canopy,(1.-smoothstep(3.97,4.49,abs(stationU-(' + u.toFixed(3) + '))))*(1.-smoothstep(1.56,2.08,abs(ws-' + d + '))));').join('\n')}
   shade*=1.-forecourt*.49-canopy*.36;
   float apron=(1.-smoothstep(.0,4.9,ws))*step(-20.4,us)*step(us,45.);
   shade*=1.-.38*apron;
   // Directional contact beneath each canopy and the long stone planter.
   vec2 contact=vec2(us+.85,ws+.61);
   float rows=max(abs(contact.y-7.42)-1.78,min(abs(contact.x+7.03),min(abs(contact.x-13.29),abs(contact.x-26.04)))-4.1);
   float curb=max(abs(contact.y-23.45)-1.67,min(abs(contact.x+6.12),min(abs(contact.x-5.9),abs(contact.x-25.6)))-4.05);
   shade*=.69+.31*smoothstep(-.1,.74,min(rows,curb));
   if(ws>0.&&ws<25.&&us> -19.&&us<44.)paving*=vec3(1.031,1.014,.998);

   if(porch>.0){
     float pierDist=length(vec2(along-${pier},recess-${pierInset}));
     shade*=1.-porch*(.11+.32*smoothstep(.2,3.2,recess)+.42*(1.-smoothstep(.98,1.62,pierDist)));
   }
   if(pt.x< -35.){
     ${sideCovers.map(([l, r, b, t]) => 'porch=max(porch,1.-smoothstep(-.13,.13,max(abs(theatre.x-' + ((l + r) / 2).toFixed(3) + ')-' + ((r - l) / 2).toFixed(3) + ',abs(theatre.y-(' + ((b + t) / 2).toFixed(3) + '))-' + ((t - b) / 2).toFixed(3) + ')));').join('\n')}
   }
   vec2 shelters=texture2D(shelter,${waterUV}).rg;
   float guide=smoothstep(.12,.88,shelters.g);
   // Airborne spray wets a short band inside the outer dripline. The dry
   // core of each roof still excludes the mirror and all ripple rings.
   float exposure=1.-max(max(porch,roof),max(max(canopy,taxiRoof),smoothstep(.24,1.,shelters.r)));
   // Surveyed carriageway alpha separates off-white thermoplastic paint
   // from the light stone paving and the buff tactile tiles.
   float carriage=mix(1.-smoothstep(.37,.79,mapped.a),smoothstep(.64,.91,laneMap.a),crop);
   ${stripeFragment(marks)}
   float paint=(1.-alleyApron)*carriage*smoothstep(.24,.57,min(paving.g,paving.b))*(1.-smoothstep(.05,.20,abs(paving.r-paving.b)));
   // Stable hollows in world space. Aggregate dries first, joints and the
   // gutter at the taxi stop stay wet. No noise threshold that jumps in time.
   float poolNoise=large.b*.55+med.b*.11+large.r*.21+med.r*.13;
   float hollow=smoothstep(.42,.69,poolNoise+.19*gutter);
   float hold=clamp(.08+.71*hollow+.28*gutter+.19*stoneRoughness+.13*(1.-joint)*detail,0.,1.);
   float soak=smoothstep(.71-.63*hold,1.-.37*hold,rain);
   float wet=exposure*(.15*rain+.85*soak)*(1.-.49*guide)*(1.-.56*paint);
   diffuseColor.rgb=paving*shade*gravel*(1.-.54*wet);
  `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
   float r=length(pt);
   if(us> -17. && us<43. && ws>1. && ws<22.){
     float garden=exp(-length(max(abs(vec2(us-2.62,ws-16.47))-vec2(2.31,.75),vec2(0.)))*1.27);
     outgoingLight+=night*gravel*(vec3(.33,.19,.052)*garden + canopy*vec3(.065,.087,.105));
   }
   if(us> -16.&&us<44.&&ws>18.&&ws<48.){
     float stand=exp(-.15*abs(ws-24.)*abs(ws-24.))*(1.-smoothstep(3.,6.,min(abs(us-5.9),min(abs(us+6.12),abs(us-25.6)))));
     float garageLight=exp(-.4*length(vec2(us-11.,ws-32.65)));
     float lamp=exp(-.47*min(distance(vec2(us,ws),vec2(40.30,20.00)),distance(vec2(us,ws),vec2(35.94,28.3))));
     outgoingLight+=night*gravel*(stand*vec3(.117,.093,.07)+lamp*vec3(.22,.145,.064)+garageLight*vec3(.108,.125,.206));
   }
   if(along> -4.&&along<41.5&&recess> -6.&&recess<3.25) {
      float spill=exp(-.29*abs(recess-1.8))*(1.-smoothstep(9.,17.,along));
      float lamps=porch*exp(-2.*abs(recess-1.))*(.5+.5*cos(1.96*(along-2.2)));
      outgoingLight+=night*(.14+.86*shops.z)*vec3(.47,.318,.168)*shade*gravel*(.68*spill+.32*lamps);
   }
   float pool=exp(-abs(r-17.)*.45);
   float light=parkLights.z*exp(-length(pt-vec2(17.,1.))*.28)+exp(-length(pt-vec2(-10.,15.))*.2);
   outgoingLight+=night*(vec3(.18,.25,.36)*flow*exp(-r*.23)+vec3(.46,.28,.119)*(pool*.44+light)*paving*gravel+vec3(.015,.015,.018)*road);
   // Warm paper lanterns, cool strip lights and the ramen awning along the east frontage.
   if(pt.x>43. && pt.x<84. && abs(pt.y+15.)<6.) {
     float laneZ=pt.y+18.+(pt.x-56.)*.0516;
     float redGlow=laneLights.x*exp(-.066*pow(abs(pt.x-59.6),2.));
     float tea=laneLights.y*exp(-.072*pow(abs(pt.x-65.75),2.));
     float noodles=laneLights.z*exp(-.071*pow(abs(pt.x-72.1),2.));
     vec3 shine=vec3(.89,.176,.054)*redGlow+vec3(.64,.41,.18)*tea+vec3(.75,.44,.14)*noodles;
     shine+=vec3(.92,.22,.12)*pow(max(.0,cos((pt.x-49.)*.87)),5.)*.38;
     outgoingLight+=night*gravel*(shine*exp(-.151*pow(abs(laneZ-.6),2.))+.03)*(.75-.48*wet);
   }
   if(stationU> -3.8 && roof>.0){
      vec2 column=vec2(min(abs(stationU-${facade.pillars[1]}),abs(stationU-${facade.pillars[2]})),min(abs(ws+${-facade.frontRow}),abs(ws+${-facade.rearRow})));
      vec2 leftPier=abs(vec2(stationU-${facade.pillars[0]},ws+${-facade.frontRow}));
      float occlusion=smoothstep(.0,1.35,min(length(max(column-vec2(.69,.67),vec2(.0))),length(max(leftPier-vec2(.69,.67),vec2(.0)))));
      float doorlight=exp(-.46*length(max(vec2(stationU-11.1,ws+3.65),vec2(0.))));
      vec3 hall=paving*shade*gravel*vec3(1.01,.984,.898)*(.66+.16*pow(abs(cos(stationU*.864)),4.));
      if(stationU>3.4 && stationU<12.2 && ws> -3.69 && ws<1.08){
        vec2 grid=vec2(stationU,ws)*8.75;
        vec2 line=abs(fract(grid+.5)-.5);
        vec2 border=1.-smoothstep(vec2(.019),fwidth(grid)+.027,line);
        hall=vec3(.768,.737,.699)*shade*gravel*(.58+.24*smoothstep(-3.65,-1.4,ws));
        hall*=1.-.45*max(border.x,border.y)*max(.19,1.-max(fwidth(grid).x,fwidth(grid).y));
        hall*=.75+.25*smoothstep(.0,1.08,abs(stationU-8.21)+.73*abs(ws+2.33));
      }
      hall+=doorlight*vec3(.137,.079,.036)*gravel*shade;
      outgoingLight=mix(outgoingLight,hall*(.47+.53*occlusion),roof*.85);
   }
   if(abs(stationU-8.)<31.&&ws<22.&&ws> -13.5){
     float warmth=(1.-smoothstep(-1.,9.,ws))*(.41+.26*pow(.5+.5*cos(stationU*1.63),4.));
     outgoingLight+=night*gravel*shade*warmth*vec3(.46,.338,.235);
     outgoingLight+=night*gravel*vec3(.082,.106,.151)*exp(-.065*pow(abs(ws-13.),2.))*pow(.5+.5*cos((stationU-8.)*.52),4.);
   }
   if(pt.x>35. && pt.x<43.3 && pt.y> -44. && pt.y< -15.){
     float d=43.18-pt.x;
     float s=pt.y+.018*med.x;
     vec3 lightSpill=parkLights.x*vec3(.93,.33,.086)*(1.-smoothstep(2.22,4.63,abs(s+35.77)));
     lightSpill+=vec3(.58,.74,.85)*(1.-smoothstep(2.52,4.41,abs(s+28.35)));
     lightSpill+=parkLights.y*vec3(1.,.34,.134)*(1.-smoothstep(1.31,3.25,abs(s+21.3)));
     float softness=exp(-.129*d*d)*smoothstep(.025,.62,d)*(.83+.17*cos(s*3.35));
     outgoingLight+=night*lightSpill*softness*gravel*shade*(.21+.87*paving)*(1.-.58*wet);
   }
   if(pt.x>32. && pt.x<44. && pt.y> -14. && pt.y<18.){
     float d=mix(43.68,41.59-(pt.y-11.9)*.27,step(4.,pt.y))-pt.x;
     vec3 signs=eastLights.x*vec3(.99,.24,.076)*(1.-smoothstep(1.87,4.52,abs(pt.y+8.1)));
     signs+=eastLights.y*vec3(.93,.63,.28)*(1.-smoothstep(.89,3.03,abs(pt.y+1.81)));
     signs+=eastLights.z*vec3(.51,.69,.46)*(1.-smoothstep(2.1,4.52,abs(pt.y-11.27)));
     outgoingLight+=night*signs*exp(-.14*d*d)*smoothstep(.04,.75,d)*gravel*shade*(.15+.73*paving)*(1.-.58*wet);
   }
   // Both glazed sides of the chamfered shop and the arcade are separate
   // sources. The screen shuts down independently of the fixed street lights.
   if(pt.x>37. && pt.x<78. && pt.y< -50. && pt.y> -73.){
     vec2 corner=pt-vec2(47.35,-61.05);
     float pane=distance(pt,vec2(49.31,-62.25)+vec2(3.68,.24)*clamp(dot(pt-vec2(49.31,-62.25),vec2(.2706,.01765)),0.,1.));
     pane=min(pane,length(corner-vec2(-4.37,5.61)*clamp(dot(corner,vec2(-.0864,.1109)),0.,1.)));
     pane=min(pane,length(corner-vec2(1.96,-1.2)*clamp(dot(corner,vec2(.371,-.227)),0.,1.)));
     vec2 game=pt-vec2(65.555,-56.98);
     float x=dot(game,vec2(-.9301,-.3673)) + 1.25;
     float d=dot(game,vec2(.3673,-.9301));
     float doors=(1.-smoothstep(2.91,5.38,abs(x)))*exp(-.23*d*d)*smoothstep(-.13,.14,d);
     float store=exp(-.34*pane*pane)*(.84+.16*cos(corner.x*3.1+corner.y*2.77));
     vec3 light=vec3(1.,.58,.205)*(.037+.963*shops.x)*store+vec3(.94,.3,.23)*shops.y*doors;
     outgoingLight+=light*night*(.15+.77*paving)*shade*gravel*(1.-.43*wet);
   }
   ${poolFragment}
   // Light the approaches without concealing ribs or the warning studs.
   outgoingLight+=guide*night*vec3(.042,.029,.009)*gravel;
   outgoingLight+=paint*night*vec3(.144,.142,.132)*gravel;
   if(wet>.002){
     vec4 v=proj*vec4(plaza,1.);
     vec2 uv=v.xy/max(.01,v.w)*.5+.5;
     vec2 bound=.5-abs(uv-.5);
     float puddle=hollow*smoothstep(.06,.58,wet);
     float intact=1.-fall;
     float asphalt=1.-smoothstep(.12,.34,paving.r);
     float tm=fract(t*1.43+stone.b*14.);
     vec2 q=fract(grid)-.26-stone.ga*.48;
     float dp=length(q)-tm*.31;
     vec2 ripple=q*(1.-smoothstep(.01,.043,abs(dp)))*sin(dp*90.)*(1.-tm)*step(.5,stone.b)*detail;
     vec2 warp=(med.xy-.5)*vec2(.014,.073)*(1.-.85*puddle)+(fine.rg-.5)*vec2(.012,.035);
     warp*=1.-.45*intact*puddle;
     warp+=ripple*.087*fall;
     ${w.mobile ? 'warp*=.68;' : ''}
     vec2 pos=clamp(uv+warp,.001,.999);
     vec3 reflected=texture2D(refMap,pos).rgb;
     // Break up the reflected silhouette vertically on rougher stone.
     // The compact target uses the same three taps with less distortion and
     // a slightly wider horizontal footprint to soften sparkling sill edges.
     vec2 scatter=${w.mobile ? 'vec2(.0032,.009)' : 'vec2(.001,.012)'}*(.31+stoneRoughness)*(1.-.79*puddle);
     reflected=mix(reflected,.5*(texture2D(refMap,pos+scatter).rgb+texture2D(refMap,pos-scatter).rgb),${w.mobile ? '.61' : '.49'});
     float facing=clamp((cameraPosition.y-plaza.y)/max(.01,length(cameraPosition-plaza)),.0,1.);
     float spec=(.15+.34*puddle+.126*asphalt+.095*intact*puddle+.08*fall)*(1.-.57*facing);
     spec*=1.-.66*paint;
     spec*=1.-.16*(1.-smoothstep(6.,18.,distanceToHub));
     float strength=spec*wet*(1.-.66*stoneRoughness)*(1.-.8*guide)*gravel*shade;
     outgoingLight+=reflected*strength*smoothstep(.0,.035,min(bound.x,bound.y))*(1.-smoothstep(.04,.38,abs(plaza.y-level)));
   }
   #include <opaque_fragment>
  `,
        )
    w.cafeTrial?.pavement(s)
  }
  const floor = new T.Mesh(terrain(), m)
  floor.name = 'Ground / mapped approaches'
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  w.scene.add(floor)
  w.tick((t) => {
    junctionHours(w.minute, uni.junctionHours.value)
    alleyHours(w.minute, uni.alleyHours.value)
    forkHours(w.minute, uni.forkHours.value, uni.northHours.value)
    uni.galleryHour.value = galleryLight(w.minute)
    uni.flow.value = w.flow
    const on = (key: string) => w.business.light(key)
    uni.parkLights.value.set(on('izakaya'), on('ramen'), on('cafe'))
    uni.laneLights.value.set(on('charcoal'), on('records'), on('noodles'))
    uni.eastLights.value.set(on('gyoza'), on('rice'), on('flowers'))
    uni.shops.value.set(on('glasses'), on('game'), on('desk'))
    uni.fall.value = w.precipitation
    uni.t.value = t
    uni.night.value = w.illumination
    uni.rain.value = w.wetness
  })
  const cadence = new ReflectionCadence()
  let reflectedLight = false,
    reflectedService = false
  return function mirrorPass(renderer: T.WebGLRenderer, cam: T.PerspectiveCamera, t: number) {
    // A frozen comparison has no camera movement or elapsed time to
    // invalidate the old reflection when changing the selected condition.
    const trial = w.cafeTrial
    if (trial && (reflectedLight !== trial.on || reflectedService !== trial.service)) {
      reflectedLight = trial.on
      reflectedService = trial.service
      cadence.invalidate()
    }
    const level = elevation(cam.position.x, cam.position.z)
    if (uni.rain.value <= 0.002 || cam.position.y < level + 0.04) {
      cadence.invalidate()
      return
    }
    if (!cadence.refresh(cam, t, w.mobile)) return
    uni.level.value = level
    reflectedView(mirror, cam, level)
    uni.proj.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    floor.visible = false
    const previous = renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(rt)
      renderer.render(w.scene, mirror)
    } finally {
      renderer.setRenderTarget(previous)
      floor.visible = true
    }
  }
}
