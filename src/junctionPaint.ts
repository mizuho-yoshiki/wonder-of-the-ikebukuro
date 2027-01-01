import { paintFork } from './kanameSurface.ts'
import { azaleaYaw, boulevard, northBays, southStops, tubs } from './azaleaPlan.ts'
import * as T from 'three'
import { junctionCrossings } from './junctionPlan.ts'
import { hoods, c9 } from './junctionAccess.ts'
import { corners } from './junctionKerbs.ts'
import type { Point } from './bounds.ts'
import { addresses } from './shops/frontSites.ts'
import { streetHours } from './shops/frontHours.ts'
import { lanternBrackets, lanternReach } from './avenuePlan.ts'

const axes: Point[][] = [
  [
    [-81.15, -163.15],
    [-94.56, -164.86],
    [-118.04, -170.71],
  ],
  [
    [-45.67, -189.41],
    [-38.47, -205.97],
    [-27.36, -230.03],
    [-21.87, -244.03],
    [-5.73, -284.0],
  ],
  [
    [-31.71, -168.32],
    [-20.64, -169.23],
    [3.66, -168.07],
  ],
  [
    [-38.4, -140.68],
    [-25.16, -132.31],
    [2, -116.13],
    [27.01, -101.28],
    [42.36, -92.38],
  ],
  [
    [-69.24, -132.1],
    [-78.42, -110.18],
    [-86.28, -91.22],
  ],
]

export function paintJunction(ctx: CanvasRenderingContext2D, roads: { type: string; p: number[][] }[]) {
  const white = '#dadad0'
  function strip(points: number[][], color = white, width = 0.151) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    for (const [x, z] of points) ctx.lineTo(x, z)
    ctx.stroke()
  }
  ctx.save()
  // One non-zero path per carriageway avoids painting across a corner.
  // Normalise winding so shared overlaps do not punch holes in the mask.
  ctx.beginPath()
  for (const { p, type } of roads) {
    if (!type.startsWith('車') || p.every(([x, z]) => x > 47 || z > -84)) continue
    const positive =
      p.reduce(
        (sum, [x, z], i) => sum + x * p[(i + 1) % p.length][1] - z * p[(i + 1) % p.length][0],
        0,
      ) > 0
    ctx.moveTo(...((positive ? p[0] : p.at(-1)!) as Point))
    for (const [x, z] of positive ? p : [...p].reverse()) ctx.lineTo(x, z)
    ctx.closePath()
  }
  ctx.clip()
  paintFork(ctx)
  for (const [i, line] of axes.entries()) {
    const mizuki = i === 2
    const from = line[0],
      next = line[1]
    const a = Math.atan2(next[1] - from[1], next[0] - from[0])
    if (!mizuki) strip(line, i === 3 ? '#c08c54' : white, 0.145)
    for (const s of [-1, 1]) {
      if (!mizuki) {
        ctx.setLineDash([3.11, 4.32])
        strip(
          line.map(([x, z]) => [x - s * 3.258 * Math.sin(a), z + s * 3.258 * Math.cos(a)]),
          white,
          0.131,
        )
      }
      ctx.setLineDash([])
      const offset = mizuki ? 2.74 : i === 0 ? 7.27 : 6.87
      strip(
        line.map(([x, z]) => [x - s * offset * Math.sin(a), z + s * offset * Math.cos(a)]),
        '#c0c2be',
        0.133,
      )
    }
    if (mizuki) continue
    ctx.save()
    ctx.translate(...from)
    ctx.rotate(a)
    for (const y of [1.671, 4.927]) {
      const x = i === 0 ? 5.17 : 4.58
      ctx.fillStyle = white
      ctx.beginPath()
      for (const [s, t] of [
        [0, 0],
        [1.53, -0.48],
        [1.25, -0.123],
        [4.15, -0.123],
        [4.15, 0.123],
        [1.25, 0.123],
        [1.53, 0.48],
      ])
        ctx.lineTo(x + s, y + t)
      ctx.fill()
    }
    ctx.restore()
  }
  // The loading alley beside SEIMS: the edge paint stops at the
  // transverse herringbone apron rather than running onto the blocks.
  strip(
    [
      [-79.02, -188.62],
      [-78.82, -192.76],
      [-78.16, -201.5],
      [-77.95, -205.64],
    ],
    white,
    0.158,
  )
  strip(
    [
      [-76.14, -189.41],
      [-75.73, -193.4],
      [-75.28, -202.37],
      [-75.04, -205.68],
    ],
    white,
    0.155,
  )
  for (const { stones } of corners) {
    for (const { start, end, low } of stones) {
      if (low) continue
      strip([start, end], '#65676b', 0.57)
    }
  }
  // Hatched triangular road marking east of the wide west zebra.
  const triangle = [
    [-71.33, -162.91],
    [-62.21, -167.8],
    [-64.25, -160.96],
    [-71.33, -162.91],
  ]
  strip(triangle, white, 0.228)
  ctx.save()
  ctx.beginPath()
  for (const [x, z] of triangle) ctx.lineTo(x, z)
  ctx.clip()
  for (let i = 0; i < 6; i++)
    strip(
      [
        [-73.62 + i * 1.49, -159],
        [-67.09 + i * 1.49, -170],
      ],
      white,
      0.47,
    )
  ctx.restore()
  ctx.restore()

  // Directionless occlusion and a few repaired courses. Draw onto the
  // pavement atlas before its guide strips and wetness, never across traffic.
  function contact([x, z]: Point, angle: number, w: number, d: number, strength: number) {
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(-angle)
    ctx.scale(w, d)
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    shade.addColorStop(0, 'rgba(39,32,26,' + strength + ')')
    shade.addColorStop(0.47, 'rgba(44,36,27,' + strength * 0.62 + ')')
    shade.addColorStop(1, 'rgba(47,39,35,0)')
    ctx.fillStyle = shade
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  for (const { at, back, bench, span, yaw, flag, uprights } of southStops) {
    contact(at(span / 2, 0.11), yaw, span * 0.808, 1.089, 0.18)
    for (const u of uprights) contact(at(u, back), yaw, 0.315, 0.383, 0.57)
    contact(flag, yaw, 0.392, 0.393, 0.61)
    contact(at(bench, back - 0.269), yaw, 1.048, 0.481, 0.63)
  }
  for (const { at, uprights, yaw, back, flag } of northBays) {
    for (const u of uprights) contact(at(u, back), yaw, 0.283, 0.297, 0.571)
    contact(flag, yaw, 0.352, 0.442, 0.535)
  }
  for (const p of tubs) contact(p, azaleaYaw, 0.741, 0.56, 0.78)
  ctx.save()
  ctx.translate(...boulevard(0, 0))
  ctx.rotate(-azaleaYaw)
  // Removable precast access panels by the shelters. Leave the strip
  // between stop and kerb continuous, including the shallow side lane.
  for (const [u, d, w, h] of [
    [-32.74, 2.32, 0.89, 0.612],
    [-17.91, 1.54, 0.657, 0.577],
    [5.659, 1.415, 0.756, 0.544],
    [15.61, 2.18, 0.661, 0.729],
    [28.305, 1.13, 0.63, 0.582],
  ]) {
    ctx.fillStyle = '#686967'
    ctx.fillRect(u, d, w, h)
    ctx.fillStyle = '#a19d97'
    ctx.fillRect(u + 0.048, d + 0.045, w - 0.096, h - 0.09)
    ctx.fillStyle = '#4d504e'
    for (const p of [0.12, w - 0.181]) ctx.fillRect(u + p, d + h / 2 - 0.079, 0.069, 0.158)
  }
  ctx.fillStyle = 'rgba(99,85,71,.19)'
  ctx.fillRect(-10.127, 0.084, 4.6, 5.261)
  for (const u of [-10.106, -5.529]) {
    ctx.fillStyle = '#a69e92'
    ctx.fillRect(u - 0.115, 0.226, 0.213, 5.127)
  }
  ctx.restore()

  // Evenly sawn slabs around the escalator thresholds. A darker band of
  // interlocking blocks runs along the two sides of the C7 forecourt.
  for (const { yaw, x, z, width } of hoods) {
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(-yaw)
    ctx.fillStyle = '#93948d'
    ctx.fillRect(-width / 2, -0.04, width, 1.586)
    ctx.fillStyle = '#686b64'
    ctx.fillRect(-width / 2, 1.484, width, 0.105)
    ctx.restore()
  }
}

// Resolve once. If a tenant disappears on a future resurvey, leave just
// that spill dark and keep the rest of the block (and the game) usable.
function schedule(name: string) {
  const site = addresses.find((a) => a.name === name)
  if (!site) {
    console.warn('Missing street lighting address', name)
    return () => 0
  }
  return (minute: number) => streetHours(site, minute)
}
const [wics, sugiyama, tower, center] = ['wics', 'sugiyama', 'tower', 'center'].map(schedule)
export function junctionHours(minute: number, v: T.Vector4) {
  v.set(wics(minute), sugiyama(minute), tower(minute), center(minute))
}
const [veloce, ramen, bookshop, bagshop] = ['veloce', 'sato', 'rikkyo', 'kandaya'].map(schedule)
const [phone, tea] = ['kishino', 'kaneko'].map(schedule)
export function forkHours(minute: number, v: T.Vector4, north: T.Vector2) {
  north.set(phone(minute), tea(minute))
  v.set(veloce(minute), ramen(minute), bookshop(minute), bagshop(minute))
}
export const galleryLight = schedule('stone')
const [curry, yakiniku, yakiton, milano] = ['supper', 'en', 'daio', 'milano'].map(schedule)
export function alleyHours(minute: number, v: T.Vector4) {
  return v.set(curry(minute), yakiniku(minute), yakiton(minute), milano(minute))
}
// Bake only the radii of the pools. The night, weather and trading factors
// are supplied by the game, including the wet street below the light.
export function junctionPools() {
  const c = document.createElement('canvas')
  c.width = 538
  c.height = 240
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.scale(2, 2)
  ctx.translate(213, 220)
  ctx.globalCompositeOperation = 'lighter'
  function glow(x: number, z: number, r: number, tone: string) {
    const gradient = ctx.createRadialGradient(x, z, 0, x, z, r)
    gradient.addColorStop(0, tone)
    gradient.addColorStop(1, '#000')
    ctx.fillStyle = gradient
    ctx.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  for (const { lamps } of corners)
    for (const {
      at: [x, z],
    } of lamps)
      glow(x, z, 6.83, '#0000ae')
  for (const {
    outside: [x, z],
  } of [...hoods, c9])
    glow(x, z, 3.68, '#0000c8')
  for (const pair of junctionCrossings) for (const [x, z] of pair) glow(x, z, 3.72, '#00003b')
  function face(x: number, z: number, u: number, v: number, n: number, tone: string) {
    for (let i = 0; i <= n; i++) glow(x + ((u - x) * i) / n, z + ((v - z) * i) / n, 4.132, tone)
  }
  face(-99.24, -181.91, -83.21, -186.44, 8, '#009c00')
  face(-114.51, -182.16, -106.61, -181.82, 4, '#006100')
  face(-73.24, -189.36, -57.3, -193.53, 8, '#930000')
  face(-91.83, -124.35, -103.57, -148.94, 12, '#910000')
  face(-104.28, -148.74, -150.67, -161.97, 22, '#9c0000')
  face(-41.16, -123.13, -60.74, -117.38, 9, '#009600')
  // Local pools from the pairs of high-contrast windows. The amber
  // hotel and the cool subway bay have separate colour channels.
  face(-153.1, -161.33, -155.09, -153.59, 4, '#0000a5')
  face(-200.79, -205.98, -194.38, -204.28, 3, '#6a0000')
  glow(-190.98, -204.033, 3.916, '#0000ba')
  glow(-184.419, -202.086, 4.34, '#00e800')
  face(-171.63, -198.59, -164.48, -196.53, 4, '#b40000')
  face(-159.51, -194.87, -139.06, -189.88, 9, '#007700')
  glow(-187.399, -174.141, 4.128, '#0000b4')
  face(-172.12, -165.13, -166.96, -162.13, 3, '#007800')
  face(-185.37, -159.23, -192.83, -156.13, 3, '#910000')
  glow(-175.143, -163.209, 3.812, '#000077')
  // The restaurant lane reuses the channels off the eastern edge of the junction.
  // No additional texture, draw or real-time point light. Lamp positions follow
  // the brackets, while the service windows below switch off independently.
  for (const [x, z, dx, dz] of lanternBrackets)
    glow(x + dx * lanternReach, z + dz * lanternReach, 4.31, '#000066')
  for (const x of [42.2, 43.97, 45.58, 47.67]) glow(x, -137.97, 3.54, '#8a0000')
  for (const [x, z] of [
    [40.08, -134.73],
    [40.13, -136.13],
    [41.04, -137.08],
  ])
    glow(x, z, 3.21, '#800000')
  for (const [x, z] of [
    [39.83, -146.34],
    [39.81, -144.85],
    [41.32, -143.18],
    [43.16, -143.14],
  ])
    glow(x, z, 2.98, '#007700')
  for (const z of [-147.6, -149.39, -151.2]) glow(32.84, z, 3.26, '#680000')
  for (const z of [-144.22, -145.84]) glow(32.82, z, 3.32, '#008400')
  for (const z of [-142.32, -140.47]) glow(32.97, z, 3.22, '#7d0000')
  const map = new T.CanvasTexture(c)
  map.flipY = false
  return map
}

export const poolFragment = `
   if(pt.y< -100. && pt.x<56. && pt.x> -213. && pt.y> -220.){
      vec3 pools=texture2D(gosaro,(pt+vec2(213.,220.))/vec2(269.,120.)).rgb;
      vec3 light=vec3(.59,.56,.487)*pools.b;
      if(pt.x< -130. && pt.y< -187.){
        light+=pools.r*vec3(.98,.565,.27)*(pt.x< -180.?forkHours.x:forkHours.y);
        light+=pools.g*(pt.x< -178.?vec3(1.,.47,.131):vec3(.92,.787,.565)*mix(northHours.x,northHours.y,smoothstep(153.3,154.7,-pt.x)));
      }
      else if(pt.x< -163. && pt.y> -173.)light+=pools.g*vec3(.893,.65,.418)*forkHours.w + pools.r*vec3(.943,.804,.668)*forkHours.z;
      else if(pt.x>28. && pt.y> -169.){
        // No 24 h light from the curry counter after 22:00. The other
        // side, New Tomochin, continues to serve through the night.
        if(pt.x>36.52){
          light+=pools.r*vec3(.9,.52,.17)*alleyHours.x + pools.g*vec3(.81,.666,.48);
        }else{
          float en=smoothstep(-145.48,-144.34,pt.y);
          vec3 bar=mix(vec3(.92,.49,.19)*alleyHours.w,vec3(.84,.57,.34)*alleyHours.y,en);
          light+=pools.r*bar+pools.g*vec3(.93,.381,.139)*alleyHours.z;
        }
      }
      else if(pt.y< -169. && pt.x> -128.){
        vec3 display=pt.x< -103. ? vec3(.82,.67,.49)*galleryHour : vec3(.62,.74,.87)*junctionHours.x;
        light+=pools.g*display+pools.r*vec3(.93,.51,.22)*junctionHours.y;
      }
      else light+=pools.g*vec3(.76,.61,.35)*junctionHours.w+pools.r*vec3(.94,.64,.31)*junctionHours.z;
      outgoingLight+=light*night*shade*gravel*(.127+.71*paving)*(1.-.65*wet);
   }
`
